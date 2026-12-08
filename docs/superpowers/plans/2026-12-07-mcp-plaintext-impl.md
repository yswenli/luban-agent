# MCP 明文凭据放行 — 实施计划

- 设计文档：`docs/superpowers/specs/2026-12-07-mcp-plaintext-design.md`（已审查修正）
- 目标：移除工作区 MCP 明文凭据门禁；Web 设置页支持录入 headers/environment
- 纪律：TDD（先改测试见红 → 改实现见绿）→ 构建 → 测试 → 冒烟 → 通知人工发包
- 范围：只改设计文档 1.3 节列出的文件，不扩面

## 任务 1：临时切换 Core 的 framework 依赖为本地直连

- 文件路径：`luban-agent/LubanAgentCore/LubanAgentCore.csproj`
- 要做的：
  1. 把 `:8-9` 注释改成：
     ```xml
     <!-- TEMP-LOCAL-VERIFY：临时直连 framework 源码验证，验证后由人工发包并改回 PackageReference。 -->
     ```
  2. 把 `:11-14` 四行替换为：
     ```xml
     <!-- TEMP-LOCAL-VERIFY -->
     <ProjectReference Include="..\..\luban-framework\LuBan.AIAgent\LuBan.AIAgent.csproj" />
     <!-- TEMP-LOCAL-VERIFY -->
     <ProjectReference Include="..\..\luban-framework\LuBan.Common\LuBan.Common.csproj" />
     <!-- TEMP-LOCAL-VERIFY -->
     <ProjectReference Include="..\..\luban-framework\LuBan.Logging\LuBan.Logging.csproj" />
     <!-- TEMP-LOCAL-VERIFY -->
     <ProjectReference Include="..\..\luban-framework\LuBan.Orm\LuBan.Orm.csproj" />
     ```
  3. 不动其他 `PackageReference`（尤其 `OpenAI` 与 `Microsoft.*`）。
- 验证：在 `luban-agent/` 执行 `dotnet build LubanAgent.slnx`，应成功（此时 framework 仍是旧代码，构建绿）。

## 任务 2（RED）：反转 framework 的明文拒绝测试

- 文件路径：
  - `luban-framework/LuBan.XTestProject/McpCredentialReferenceUnitTest.cs`
  - `luban-framework/LuBan.XTestProject/McpManageToolGroupUnitTest.cs`
- 要做的：
  1. `McpCredentialReferenceUnitTest.cs`：
     - 文件头 `:15` 的 `*      ② McpConfigSecurityValidator 拒绝明文令牌落盘（敏感头/敏感环境变量/URL 内嵌凭据）；`
       改为 `*      ② McpConfigSecurityValidator 默认放行明文；$credential: 引用仍可用；`
     - 方法 `McpConfigSecurityValidator_敏感头明文应被拒`（方法签名 `:92`，含 `[TestMethod]` 从 `:91` 起）：改名为 `McpConfigSecurityValidator_敏感头明文应放行`；把 `:102-103` 的 `Assert.IsNotNull(error); StringAssert.Contains(error!, "Authorization");` 改为 `Assert.IsNull(error);`；删除 `:105-114` 的"改成凭据引用即通过"整段（它已与明文用例等价，避免重复）。
     - 方法 `McpConfigSecurityValidator_敏感环境变量明文应被拒`（方法签名 `:118`，注意不是 `:117`——那是 `[TestMethod]`）：改名为 `..._敏感环境变量明文应放行`；把 `:128-129` 断言改为 `Assert.IsNull(error);`；删除 `:131-140` 的"非敏感环境变量允许明文字面量"整段（已被明文用例覆盖）。
     - 方法 `McpConfigSecurityValidator_URL内嵌凭据应被拒且不回显明文`（方法签名 `:158`）：改名为 `McpConfigSecurityValidator_URL内嵌凭据应放行`；把 `:168-170` 三行断言改为 `Assert.IsNull(error);`。
     - `McpConfigSecurityValidator_非敏感头允许明文字面量`（方法签名 `:144`）：不动。
     - `$credential:` 解析测试（`:57-88`）：不动。
  2. `McpManageToolGroupUnitTest.cs`：
     - 文件头 `:16` 的 `明文凭据拒绝、覆盖保护与文件名校验。` 改为 `明文凭据放行、覆盖保护与文件名校验。`
     - 方法 `WriteMcpServerAsync_明文令牌应被拒且不落盘` 改名 `WriteMcpServerAsync_明文令牌可落盘`，并把断言改为：
       ```csharp
       Assert.IsTrue(result.IsSuccess, result.Message);
       Assert.IsTrue(File.Exists(ConfigPath(workspace, "demo-remote")), "明文配置应落盘");
       ```
- 验证：在 `luban-framework/` 执行
  `dotnet test LuBan.XTestProject/LuBan.UnitTestProject.csproj --filter "FullyQualifiedName~Mcp"`
  **预期失败（红灯）**，失败项应恰好是上一步改过的 4 个方法，报"应为 null 但实际有错误"或"文件不存在"。若红灯不符此描述，停下报告，不继续。

## 任务 3（GREEN）：validator 恒放行并更新 schema 描述

- 文件路径：
  - `luban-framework/LuBan.AIAgent/MCP/McpConfigSecurityValidator.cs`
  - `luban-framework/LuBan.AIAgent/Tools/McpManage/McpManageToolGroup.cs`
- 要做的：
  1. `McpConfigSecurityValidator.cs`：
     - 文件头 `:17` 的 `*描述：MCP 配置明文凭据校验 —— 令牌一律走 $credential 引用，禁止落盘` 改为 `*描述：MCP 配置校验入口；凭据引用可选，明文允许，仅保留空值检查。`
     - 类注释 `:23-34` 改为描述"凭据引用可选，明文允许；校验入口保留供调用方兼容"；删掉"令牌一律走 $credential 引用，禁止落盘"的断言。
     - `Validate` 方法体（`:54-82`）替换为：
       ```csharp
       public static string? Validate(McpServerConfig? config)
       {
           if (config is null) return "MCP 配置为空。";
           return null;
       }
       ```
     - 删除私有成员：`SensitiveHeaderHints`（`:38-41`）、`SensitiveEnvironmentHints`（`:44-47`）、`LooksSensitive`（`:90-91`）、`EnumerateUrls`（`:98-105`）、`ContainsEmbeddedCredentials`（`:112-122`）、`Mask`（`:129-139`）。
  2. `McpManageToolGroup.cs` 三处文本（注意 `[Description]` 属性与参数声明行相差 1 行）：
     - `:112`（`<remarks>` 段）：`值支持凭据引用 $credential:<凭据键>，也允许明文；URL 中不建议使用 user:pass@host 形式。`
     - `:144`（`headers` 参数的 `[Description]` 属性，**不是** `:145`）：`HTTP 头，如 {"Authorization":"Bearer $credential:connector:demo:token"}；也允许明文。`
     - `:146`（`environment` 参数的 `[Description]` 属性，**不是** `:147`）：`stdio 进程环境变量，如 {"MYSQL_PASSWORD":"secret"}；也允许明文。`
- 验证：重跑任务 2 的命令，**应全绿**（4 个改过的测试转绿，其余 Mcp 测试保持绿）。

## 任务 4：WebHost 后端 DTO 与保存链路

- 文件路径：
  - `luban-agent/LubanAgentWebHost/Models/SettingsContracts.cs`
  - `luban-agent/LubanAgentWebHost/Services/WebMcpService.cs`
- 要做的：
  1. `SettingsContracts.cs`：
     - `McpFileDto`（`:174-180`）**替换** `:179-180` 两行（`    IReadOnlyList<string> Args,` / `    bool Enabled);`）为：
       ```csharp
           IReadOnlyList<string> Args,
           bool Enabled,
           Dictionary<string, string> Headers,
           Dictionary<string, string> Environment);
       ```
       并在 `:173` 的 `/// <param name="Enabled">是否启用。</param>` 之后补两条：
       ```csharp
       /// <param name="Headers">HTTP 请求头。</param>
       /// <param name="Environment">stdio 环境变量。</param>
       ```
     - `McpSaveRequest`（`:183-208`）在 `Enabled` 属性后追加：
       ```csharp

           /// <summary>HTTP 请求头（可选；不传时沿用原配置）。</summary>
           public Dictionary<string, string>? Headers { get; init; }

           /// <summary>stdio 环境变量（可选；不传时沿用原配置）。</summary>
           public Dictionary<string, string>? Environment { get; init; }
       ```
  2. `WebMcpService.cs`：
     - `:104` 注释改为 `// 表单未提交 headers/environment 时沿用文件里的原值，兼容旧客户端。`
     - `:117-118` 两行替换为：
       ```csharp
                   Headers = input.Headers ?? previous?.Headers ?? new Dictionary<string, string>(),
                   Environment = input.Environment ?? previous?.Environment ?? new Dictionary<string, string>(),
       ```
     - `ToDto`（`:199-205`）的 `return new McpFileDto(` 参数列表在 `config.Enabled` 后追加两个参数：`config.Headers,`、`config.Environment`。
- 验证：`dotnet build LubanAgent.slnx` 成功。

## 任务 5：前端类型、表单与 i18n

- 文件路径：
  - `luban-agent/LubanAgentWebHost/web/src/lib/types.ts`
  - `luban-agent/LubanAgentWebHost/web/src/pages/settings/McpTab.tsx`
  - `luban-agent/LubanAgentWebHost/web/src/i18n/locales/*.ts`（14 个文件）
- 要做的：
  1. `types.ts` 的 `McpFile`（`:241-248`）在 `enabled` 后追加：
     ```ts
     headers: Record<string, string>;
     environment: Record<string, string>;
     ```
  2. `McpTab.tsx`：
     - 顶部（`import` 之后）加解析函数：
       ```ts
       /** KEY=VALUE 逐行解析；忽略空行与无 = 的行。 */
       const parseEntries = (text: string): Record<string, string> => {
         const result: Record<string, string> = {};
         for (const line of text.split(/\r?\n/)) {
           const trimmed = line.trim();
           if (!trimmed) continue;
           const eq = trimmed.indexOf('=');
           if (eq <= 0) continue;
           result[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
         }
         return result;
       };
       /** 反向序列化，供 AreaField 回显。 */
       const formatEntries = (entries: Record<string, string> | undefined): string =>
         Object.entries(entries ?? {}).map(([k, v]) => `${k}=${v}`).join('\n');
       ```
     - `empty()`（`:10-17`）在 `enabled: true,` 后追加 `headers: {},`、`environment: {},`。
     - `createEffect` 之前（`:71` 的 `patch` 之后）加两个显式函数（不用联合类型 key，避免 `patch` 泛型 `McpFile[K]` 在 union key 下的类型推断风险）：
       ```ts
       const patchHeaders = (text: string) => patch('headers', parseEntries(text));
       const patchEnvironment = (text: string) => patch('environment', parseEntries(text));
       ```
     - 表单 `:164` 的 `CheckField` 之前、`Show when={form().transport === 'stdio'}` 区块之后，插入：
       ```tsx
       <AreaField
         label={t('mcp.headers')}
         value={formatEntries(form().headers)}
         rows={3}
         wide
         mono
         hint={t('mcp.headersHint')}
         onInput={(v) => patchHeaders(v)}
       />
       <AreaField
         label={t('mcp.environment')}
         value={formatEntries(form().environment)}
         rows={3}
         wide
         mono
         hint={t('mcp.environmentHint')}
         onInput={(v) => patchEnvironment(v)}
       />
       ```
     - 不动 `save()`、`open()`、`reload()`——它们已用 `{...form()}` / `{...empty(), ...data}` 自动带上新字段。
  3. i18n：14 个语言包（`check.mjs:13-24` 的 `LOCALES` 数组）各加 4 个键，中文包填中文、其余填英文：
     ```ts
       'mcp.headers': '请求头',
       'mcp.headersHint': '一行一条，格式 KEY=VALUE',
       'mcp.environment': '环境变量',
       'mcp.environmentHint': '一行一条，格式 KEY=VALUE',
       ```
     英文包对应 `Request headers` / `One per line, format KEY=VALUE` / `Environment variables` / `One per line, format KEY=VALUE`。
- 验证：在 `luban-agent/LubanAgentWebHost/web/` 执行 `npm run i18n:check` 与 `npm run build`，均应通过。若 `node_modules` 缺失导致失败，记为环境原因并报告，不自行安装依赖。

## 任务 6：framework 全量构建与测试

- 验证（在 `luban-framework/` 执行）：
  - `dotnet build LuBan.FrameWork.sln` 应成功
  - `dotnet test LuBan.XTestProject/LuBan.UnitTestProject.csproj --filter "FullyQualifiedName~Mcp"` 应全绿
  - 若出现与本次无关的环境失败（如外部服务），如实记录输出，不归咎于代码

## 任务 7：产品侧构建与测试

- 验证（在 `luban-agent/` 执行）：
  - `dotnet build LubanAgent.slnx` 应成功
  - `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj` 应通过（失败项区分环境原因）

## 任务 8：冒烟验证（新建临时工作区，不碰现场目录）

- 要做的：在框架测试项目新增一个临时冒烟测试文件 `luban-framework/LuBan.XTestProject/McpPlaintextSmokeTest.cs`（任务 9 收尾时删除该文件，不留在交付物里）。**不能复用** `McpManageToolGroupUnitTest.CreateGroup()` 与 `StubCredentialStore`——两者都是该测试类的 private 成员，跨类不可访问；需在新文件内自建一个最小 `ICredentialStore` 实现（可只实现 `GetAsync` 返回 null、`SetAsync` 返回 `Task.CompletedTask`，其余成员按接口补齐）。
- 搭建 `McpManageToolGroup` 时按构造函数**实际参数顺序**（`McpManageToolGroup.cs:83-91`）：`(MCPRegistry registry, McpManageToolOptions options, McpOptions mcpOptions, IAgentReloadTrigger? reloadTrigger = null, IMcpConfigValueResolver? resolver = null, IToolConfirmationService? confirmationService = null, ...)`。前三位必传，其余全部省略即可（确认服务为 null → 不阻断落盘，`ManageToolSupport.cs:64-65`）。
- 用 `WriteMcpServerAsync` 写入：
  ```csharp
  await group.WriteMcpServerAsync(
      name: "smoke-db", command: "npx", args: null, transport: "stdio",
      description: null, overwrite: false, workspaceRoot: tempWorkspace,
      url: null, headers: null,
      environment: new Dictionary<string, string>
      {
          ["MYSQL_HOST"] = "127.0.0.1",
          ["MYSQL_PASSWORD"] = "!!!testuser_readonly!!!"
      });
  ```
  然后三条断言：
  1. `File.Exists(Path.Combine(tempWorkspace, ".luban-agent", "mcps", "smoke-db.json"))` 为 true
  2. 读回文件内容，`StringAssert.Contains(json, "!!!testuser_readonly!!!")`（证明明文落盘）
  3. `new MCPRegistry(...).LoadFromWorkspace(tempWorkspace)` 后 `registry.Get("smoke-db")` 非 null（证明可加载）
- 验证：`dotnet test LuBan.XTestProject/LuBan.UnitTestProject.csproj --filter "FullyQualifiedName~McpPlaintextSmokeTest"` 应通过，并打印临时工作区路径。Web 设置页回显以任务 4/5 的代码审查 + 任务 7 构建通过为准（本任务不启动浏览器）。
- 清理：任务 9 删除 `McpPlaintextSmokeTest.cs`；临时工作区保留供复查，不删除。

## 任务 9：清理冒烟测试文件与收尾通知

- 要做的：
  1. 删除 `luban-framework/LuBan.XTestProject/McpPlaintextSmokeTest.cs`（临时验证文件，不进交付物）。
  2. 汇总所有构建/测试/冒烟的实际输出与退出码。
  3. 明确通知：**framework 改动尚未发包**，`LubanAgentCore.csproj` 仍是 `TEMP-LOCAL-VERIFY` 直连状态；需人工发包后改回 `PackageReference` 并提升版本。
  4. 按 superpowers 收尾流程给出选项：保留改动待人工发包 / 生成 PR / 丢弃。
- 不做：不执行 `git push`、不自行发包、不改包版本、不删除临时工作区目录。

## 风险与边界

- 明文落盘到工作区配置文件是本计划的**明确目标**，不再视为安全违规；但凭据管理、连接器侧校验不受影响。
- `McpConfigSecurityValidator` 保留 public API，若 framework 有其他消费者（Grep 全仓仅 1 处调用，但外部包消费者不可见），其行为变更需由人工发包时评估。
- 前端字段回显依赖 `McpFileDto` 的 2 个新参数与 `McpFile` 的 2 个新字段严格同名；任务 4/5 改完后需核对 JSON 序列化往返。
