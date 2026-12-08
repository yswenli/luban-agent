# MCP 工作区配置支持明文凭据 — 设计

## 结论

对话里创建工作区 MCP 失败的根因是写入前门禁拦截明文凭据；本次按已确认决策移除该门禁，并补齐 Web 设置页的环境变量/请求头录入能力。改动跨 `luban-framework`（`LuBan.AIAgent`）与 `luban-agent`（`LubanAgentCore` / `LubanAgentWebHost`）。

## 1. 根因与范围

### 1.1 根因（已核，只读诊断）

| 环节 | 依据 |
| --- | --- |
| 对话创建走框架工具 `WriteMcpServerAsync`，落盘前调 `McpConfigSecurityValidator.Validate` | `McpManageToolGroup.cs:205-207` |
| 敏感头/环境变量含明文即返回错误，不落盘 | `McpConfigSecurityValidator.cs:54-82`（错误在 `:63`、`:71`） |
| URL 内嵌 `user:pass@host` 亦拒绝 | `McpConfigSecurityValidator.cs:74-79`、`:112-122` |
| opencode 样例 `MYSQL_PASSWORD: "!!!testuser_readonly!!!"` 为明文，必被拒 | `.opencode/opencode.jsonc`（用户提供的现场文件） |
| 现场 `.luban-agent/mcps/` 目录空，从未落盘 | `KarXT-MGQH/.luban-agent/mcps/`（用户工作区） |
| 门禁仅此一处调用；Web 设置页不经过它 | Grep `McpConfigSecurityValidator.Validate` 全仓仅 1 处 |
| Web 设置页的真实缺口是表单无 headers/environment 字段 | `WebMcpService.cs:104-118`、`SettingsContracts.cs:183-208` |

已排除：reload 链路本身正常——`McpManageToolGroup.cs:249-250` 触发，`AgentHost.cs:382-383` 回合收尾消费，`AgentProfileBase.cs:99-102` 下轮重建时重新加载并连接；工作区根在 `SessionRuntimeManager.cs:97` 正确设置。

### 1.2 已确认的决策

| 决策点 | 选择 |
| --- | --- |
| 开关形态 | 不设开关，默认即允许明文 |
| 放行范围 | 敏感环境变量、敏感请求头、URL 内嵌凭据三类全放开 |
| 改动路径 | 对话工具路径 + Web 设置页 |
| framework 依赖 | 临时切 `TEMP-LOCAL-VERIFY` 直连源码验证；验证后通知人工发包 |
| validator 处置 | 保留类与 `Validate` 签名，方法体恒放行，删失效私有成员（2.1 推荐方案） |
| 前端录入形态 | 请求头/环境变量用 `KEY=VALUE` 逐行文本，复用 `AreaField`（2.3 推荐方案） |
| i18n 文案 | 14 个语言包全部补齐键，非中文包先填英文占位（2.3 推荐方案） |
| 验证工作区 | 冒烟用新建临时工作区，不写 `KarXT-MGQH` 现场目录 |

### 1.3 不在范围（不扩面）

- **连接器侧** `ConnectorSettingsSecurityValidator.cs` 与 `WorkspaceConnectorConfigWriter.cs` 同口径校验保持不变；本次只改 MCP。
- `$credential:` 引用解析（`CredentialValueResolver.cs`）保留可用，既有引用配置继续生效；只是不再强制。
- 不改 MCP 连接测试、工具列举、前端确认弹窗、i18n 之外的页面。

## 2. 详细设计

### 2.1 framework：取消明文门禁

**文件**：`luban-framework/LuBan.AIAgent/MCP/McpConfigSecurityValidator.cs`

保留 public 类与 `Validate(McpServerConfig?)` 签名（避免破坏框架包的其它消费者），把方法体改为只做空值检查、恒返回 `null`；随方法失效的私有成员一并删除：

```csharp
public static string? Validate(McpServerConfig? config)
{
    if (config is null) return "MCP 配置为空。";
    return null;
}
```

删除：`SensitiveHeaderHints`、`SensitiveEnvironmentHints`、`LooksSensitive`、`EnumerateUrls`、`ContainsEmbeddedCredentials`、`Mask`。

同步更新两处注释：文件头 `:17` 的 `*描述：MCP 配置明文凭据校验 —— 令牌一律走 $credential 引用，禁止落盘`，以及类注释 `:23-34`；都改为"凭据引用可选、明文允许"，不再声称"凭据不落盘"。

`McpManageToolGroup.cs:205-207` 的调用点保留不变（继续走 `Validate`，语义变为始终通过），避免改动工具流程、`WriteMcpServerAsync` 签名与确认链路。三处描述文本同步改掉"会被拒绝/禁止明文"：`:112`（`<remarks>` 段）、`:144`（`headers` 参数的 `[Description]` 属性）、`:146`（`environment` 参数的 `[Description]` 属性）。注意 `[Description]` 在 `:144`/`:146`，参数声明在 `:145`/`:147`——要改的是前者。这三处会出现在模型看到的工具 schema 里，不改会继续误导模型不敢写明文。

> 备选实现（不推荐）：直接删掉 `McpManageToolGroup.cs:205-207` 调用、validator 类原样不动。改动更小，但留下一个"仍在校验明文却无人调用"的误导性类，且未来别处若调用它行为会不一致。

### 2.2 WebHost 后端：DTO 与保存链路

**文件 1**：`LubanAgentWebHost/Models/SettingsContracts.cs`

- `McpSaveRequest`（`:183-208`）新增两个可选字段。类型用 `Dictionary<string,string>?` 而非 `IReadOnlyDictionary`：System.Text.Json 对 `Dictionary` 的反序列化确定支持，且与 `McpServerConfig.Headers/Environment` 的实际类型（`Dictionary<string,string>`，`McpServerConfig.cs:83,92`）一致，省去转换：
  ```csharp
  public Dictionary<string, string>? Headers { get; init; }
  public Dictionary<string, string>? Environment { get; init; }
  ```
- `McpFileDto`（`:174-180`）是位置记录（positional record），在主构造器参数列表末尾追加两个参数（读回显用），类型同样用 `Dictionary<string,string>`：
  ```csharp
  IReadOnlyList<string> Args,
  bool Enabled,
  Dictionary<string, string> Headers,
  Dictionary<string, string> Environment);
  ```
  注意是**替换** `:179-180` 两行（`IReadOnlyList<string> Args,\n    bool Enabled);`），不是插入。同步在 `:173` 后补两条 `<param>` 注释。全仓 `new McpFileDto(...)` 仅 `WebMcpService.cs:199` 一处（Grep 已核），同步改这一处即可。

**JSON 命名已核**：`AgentApiJson.cs:28` 用 `JsonSerializerDefaults.Web`（camelCase + 大小写不敏感），前端传 `headers`/`environment` 会正确绑定到 DTO 的 `Headers`/`Environment`，回显输出也是 camelCase，无需额外配置。

**文件 2**：`LubanAgentWebHost/Services/WebMcpService.cs`

- `SaveAsync`（`:104-120`）：去掉"沿用 previous"的注释与取值，改为表单值优先；表单未提交时沿用旧值，保证旧客户端不丢数据：
  ```csharp
  Headers = input.Headers ?? previous?.Headers ?? new Dictionary<string, string>(),
  Environment = input.Environment ?? previous?.Environment ?? new Dictionary<string, string>(),
  ```
- `ToDto`（`:189-206`）：返回里追加 `config.Headers`、`config.Environment`。

**说明**：此路径本就不调用 `McpConfigSecurityValidator`，无需为其加"放行"改动。

### 2.3 WebHost 前端：表单与类型

**文件 1**：`LubanAgentWebHost/web/src/lib/types.ts`（`:241-248`）

`McpFile` 追加：
```ts
headers: Record<string, string>;
environment: Record<string, string>;
```

**文件 2**：`LubanAgentWebHost/web/src/pages/settings/McpTab.tsx`

- `empty()`（`:10-17`）补 `headers: {}, environment: {}`。
- 表单（`:133-165`）在"启动参数"之后加两块 `AreaField`，沿用 `args` 的逐行输入方式（`KEY=VALUE` 一行一条）：

| 区块 | label key | hint key | 解析 |
| --- | --- | --- | --- |
| 请求头 | `mcp.headers` | `mcp.headersHint` | `split(/\r?\n/)` → 首个 `=` 拆分，空行忽略 |
| 环境变量 | `mcp.environment` | `mcp.environmentHint` | 同上 |

- `open()`（`:30-41`）已有 `{ ...empty(), ...data }` 展开，DTO 补字段后自动回填。
- 保存链路 `settingsApi.saveMcp({ ...form() })`（`:82`）自动带上新字段。

**文件 3**：`LubanAgentWebHost/web/src/i18n/locales/*.ts`

`zh-CN.ts`（`:443-459` 段）新增 4 个键：`mcp.headers`、`mcp.headersHint`、`mcp.environment`、`mcp.environmentHint`（中文文案）；其余 13 个语言包按 `check.mjs:13-24` 的键一致性要求同步补齐，**值统一填英文占位**（如 `Request headers`），不用中文——与已确认决策一致。共 14 个包（含 zh-CN，`check.mjs:13-24` 的 `LOCALES` 数组已核）。

### 2.4 测试（连带改动，不新增范围）

| 文件 | 现状 | 改法 |
| --- | --- | --- |
| `LuBan.XTestProject/McpCredentialReferenceUnitTest.cs` | 3 个测试断言明文被拒：`:92-112`（敏感头）、`:117-141`（敏感环境变量）、`:158-170`（URL 内嵌）；另有 `:144-156` 非敏感头允许明文，本就通过 | 3 个测试改为断言 `Validate` 返回 `null` 并改名（去掉"应被拒"）；`:144-156` 不动；`$credential:` 解析测试（`:57-88`）不动；文件头注释 `:15` 同步改 |
| `LuBan.XTestProject/McpManageToolGroupUnitTest.cs:143-161` | `WriteMcpServerAsync_明文令牌应被拒且不落盘` | 改为"明文令牌可落盘"，断言文件存在；`:71-97` 凭据引用测试保留；文件头注释 `:16` 同步改 |
| `LubanAgent.Tests/` | 未发现 MCP 明文断言、`McpSaveRequest`/`McpFileDto`/`WebMcpService` 引用（Grep 已核） | 不改 |

> 两个测试文件都在 `LuBan.XTestProject/` 目录；该目录两个 csproj 均无 `<Compile>` 显式指令、默认包含全部 `.cs`，所以 `LuBan.UnitTestProject.csproj`（sln 挂载的那个）会编译它们。按 AGENTS.md 只跑 `LuBan.UnitTestProject.csproj`，不跑遗留的 `LuBan.XTestProject.csproj`。

> 按 TDD 纪律：先改测试为期望行为并确认红灯，再改实现转绿。

### 2.5 依赖形态（临时直连）

**文件**：`luban-agent/LubanAgentCore/LubanAgentCore.csproj`

把 `:11-14` 的四个 `LuBan.*` `PackageReference` 改为指向 `..\..\luban-framework\<项目>\<项目>.csproj` 的 `ProjectReference`，并加 `<!-- TEMP-LOCAL-VERIFY -->` 注释。四个项目路径已核存在：`LuBan.AIAgent`、`LuBan.Common`、`LuBan.Logging`、`LuBan.Orm`。同步更新 `:8-9` 的注释（"四个包必须同版本"在直连后失效）。

**不需要改的项目**：`LubanAgentCli`、`LubanAgentCodex`、`LubanAgent.Plugin.NewProject` 都没有直接引用 `LuBan.*` 包（Grep 已核），经 Core 传递即可。`LubanAgent.Tests.csproj:38`、`LubanAgentWebHost.csproj:38` 已通过 `ProjectReference` 引用 Core，framework 改动会传递。

验证完成后**通知人工发包**，由人工改回 `PackageReference` 并提升版本；我不自行发包、不自行回退版本。

## 3. 验收标准

1. `dotnet build LuBan.FrameWork.sln` 通过；`dotnet test LuBan.XTestProject/LuBan.UnitTestProject.csproj --filter "FullyQualifiedName~Mcp"` 通过。
2. `dotnet build LubanAgent.slnx` 通过；`dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj` 通过（失败项须区分环境原因）。
3. `npm run i18n:check` 通过；`npm run build` 通过（若 node_modules 缺失，记为环境原因）。
4. 冒烟：在示例工作区用 `WriteMcpServerAsync` 写入含明文 `MYSQL_PASSWORD` 的 stdio MCP → 文件落盘到 `.luban-agent/mcps/<name>.json` → 下一轮对话 MCP 工具可用（验证 reload 闭环）；Web 设置页保存含 environment 的 MCP → 重开表单字段回显。

## 4. 审查记录（2026-12-07）

初稿 4 个疑问已由用户全部按推荐拍板，决策已并入 1.2 节。深度审查修正如下：

| # | 初稿错误/遗漏 | 修正 |
| --- | --- | --- |
| 1 | 称 `McpCredentialReferenceUnitTest` 有 4 个"明文被拒"测试 | 实为 3 个；第 4 个 `非敏感头允许明文` 本就通过，不动 |
| 2 | `McpFileDto` 未说明是 positional record、未核构造点 | 已注明；`new McpFileDto(...)` 全仓仅 1 处 |
| 3 | 两个测试文件的 csproj 包含关系未核实 | 已核：两 csproj 均无 `<Compile>` 指令，默认全包含；只跑 sln 挂载的 `LuBan.UnitTestProject.csproj` |
| 4 | DTO 字段类型写作 `IReadOnlyDictionary` | 改为 `Dictionary<string,string>?`：JSON 反序列化确定支持，且与 `McpServerConfig` 实际类型一致 |
| 5 | 未核 Cli/Codex/Plugin 是否需联动改依赖 | 已核：三者不直接引用 `LuBan.*`，无需改 |
| 6 | `AgentHost.cs` reload 行号写 `:381-382` | 更正为 `:382-383` |
| 7 | i18n 文案与决策表矛盾（中文 vs 英文占位） | 统一为英文占位；包数 14 已核 `check.mjs` |
| 8 | "待确认疑问"章节遗留 | 改为审查记录；决策见 1.2 |
| 9 | 漏改 `WriteMcpServerAsync` 工具 schema 里 `headers`/`environment` 参数的"值禁止明文令牌"描述 | 已补入 2.1；`#145`/`#147` 两处 Description 同步改，否则模型仍被误导 |
| 10 | 未核测试组确认服务是否阻断落盘 | 已核：`ManageToolSupport.cs:64-65` 确认服务为 null 直接放行；`CreateGroup()` 传 null，测试 TDD 步骤可执行 |
| 11 | 漏改 validator 文件头 `:17` 的"禁止落盘"描述 | 已补入 2.1 |
| 12 | `[Description]` 行号写错（写 `:145`/`:147`） | 实际在 `:144`/`:146`（`:145`/`:147` 是参数声明行），已更正 |
| 13 | `McpFileDto` 追加参数写法含糊（写成"插入"） | 明确为替换 `:179-180` 两行并补 `<param>` 注释 |
| 14 | 未核 JSON 命名策略 | 已核：`AgentApiJson.cs:28` 用 `JsonSerializerDefaults.Web`，camelCase 双向兼容 |
| 15 | 测试项目是否真引用 framework 源码未核 | 已核：`LuBan.UnitTestProject.csproj:93` 是 `ProjectReference` 到 `LuBan.AIAgent.csproj`，framework 改动即时生效，红灯/绿灯步骤可执行 |
| 16 | 冒烟测试设计不可行 | `StubCredentialStore` / `CreateGroup()` 是 private 成员跨类不可访问；且 `McpManageToolGroup` 构造函数第 4 位是 `reloadTrigger` 非确认服务。计划任务 8 已改为自建最小 `ICredentialStore`、前三位必传其余省略 |

**未实际运行的验证**：以上均为静态代码核对（Grep/Read），未执行任何构建或测试；构建/测试结果以实施阶段的实跑输出为准。
