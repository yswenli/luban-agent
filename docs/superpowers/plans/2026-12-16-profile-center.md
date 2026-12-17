# 个人中心（Profile Center）实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

目标：把 14 个设置页签收敛进独立个人中心页，让规则 / 技能 / MCP 从「进程级共享目录」变为「按用户归属的数据表条目」，并让管理员可跨用户查看管理。

架构：能力资产从文件系统迁入三张规范化表（+ 技能附件表），通过新增 `CapabilityConfigReader : IAppConfigReader` **装饰** `ConfigManager` 接入 framework 已有的「配置加载」通路，**不改 framework**。

注意：framework 的目录扫描**仍在**（`AgentProfileBase` 每次构建 agent 调用 `registry.LoadFromWorkspace(...)`，`SkillLoader.LoadAll` 无条件扫 `~/.luban-agent/skills`），且内置技能由 `BuiltinSkillPack.Sync` + `WorkspaceManager.SyncBuiltinSkillFiles` 以**文件形式**播种。因此：内置条目继续走文件，**只有用户自建条目入库**；迁移删除也只清理用户自建条目，绝不删内置播种文件。

技术栈：.NET 10、SqlSugar（CodeFirst + `EnsureColumn`）、SAEA.MVC、SolidJS + TypeScript、手写 SVG 图表。

上游设计：`luban-agent/docs/superpowers/specs/2026-12-16-profile-center-design.md`（下称「设计」）。

## Global Constraints

- 全部项目目标框架 `net10.0`；改完必须 `cd luban-agent && dotnet build LubanAgent.slnx` 通过。
- 改到 `LubanAgent.Tests` 已覆盖的区域（Skill / Rule 文件后端、Settings VM、NewProject 插件），必须先跑：`dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj`。
- **不得改动 `luban-framework`**：`GlobalLubanAgentPath`、三个 Registry、`IAppConfigReader` 只读不改。若发现必须改，停下报告。
- 不得自行提升任何 csproj 的 `<Version>`，不得发包。
- 凭据类字段（`DbGitCredential.Secret`、MCP `Headers` / `Environment`）不得在列表 / 详情接口中明文下发。
- 能力表名与字段用 snake_case 列名映射（与既有 `ai_*` 表一致），表名前缀 `ai_capability_`。
- 前端新增零第三方依赖，图表用手写 SVG + 主题 CSS 变量。
- 前端路由是 **hash 路由**（`lib/router.ts` 的 `parseHash`），SAEA.MVC 无 SPA 回退，不得引入 history 路由。
- 提交信息中文 + conventional 前缀（`feat:` / `fix:` / `refactor:` / `test:`）。

## Review Focus

- 权限判定必须在**服务端**完成（`CapabilityController` 层），不能只靠前端隐藏按钮。
- 管理员判定统一走既有 `WebApi.RequireAdminAsync()`，不得另造。
- 三类资产的字段映射以 `CustomRuleConfig` / `CustomSkillConfig` / `McpServerConfig` 实际属性为准，不照抄任何表格。

---

## File Structure

### 新增（luban-agent）

| 文件 | 职责 |
|---|---|
| `LubanAgentCore/Entities/CapabilityEntityBase.cs` | 能力条目共享字段：归属、可见性、名称、启用 |
| `LubanAgentCore/Entities/DbCapabilityRule.cs` | 规则专有字段：触发模式、动作、优先级、正文 |
| `LubanAgentCore/Entities/DbCapabilitySkill.cs` | 技能专有字段：分类、提示模板、关键词、示例 |
| `LubanAgentCore/Entities/DbCapabilitySkillFile.cs` | 技能附件（目录树内每个文件一行） |
| `LubanAgentCore/Entities/DbCapabilityMcp.cs` | MCP 专有字段：传输、命令、地址、参数、请求头、环境变量 |
| `LubanAgentCore/Services/Capability/ICapabilityStore.cs` | 三类能力的统一仓储契约（按 kind 分派） |
| `LubanAgentCore/Services/Capability/CapabilityStore.cs` | SqlSugar 实现：列表（含可见性过滤）、读取、保存、删除、枚举用户 |
| `LubanAgentCore/Services/Capability/CapabilityVisibility.cs` | 可见性常量与「能否读 / 能否写」判定 |
| `LubanAgentCore/Configuration/CapabilityConfigReader.cs` | `IAppConfigReader` 的装饰实现：五组非能力成员转发 `ConfigManager`，三个能力集合从表读 |
| `LubanAgentCore/Infrastructure/CapabilityMigration.cs` | `--migrate-capabilities` 的实现：归档 → 写入 → 校验 → 删除 |
| `LubanAgentWebHost/Controllers/CapabilityController.cs` | 新列表 / 读写 / 可见性接口 |
| `LubanAgentWebHost/Models/CapabilityContracts.cs` | 列表项 DTO（含归属、可见性、可写标记，MCP 已脱敏） |
| `LubanAgentWebHost/Models/UsageTrendContracts.cs` | 按天趋势与按模型分布 DTO |
| `LubanAgentWebHost/web/src/pages/Profile/index.tsx` | 个人中心页壳 + 侧栏 |
| `LubanAgentWebHost/web/src/pages/Profile/tabs.ts` | 侧栏单一数据源（替代 `Settings.tsx:35` 的 tabs 数组） |
| `LubanAgentWebHost/web/src/pages/Profile/TrendChart.tsx` | 手写 SVG 折线 / 柱状图 |
| `LubanAgentWebHost/web/src/pages/Profile/CapabilityTable.tsx` | 三张表共用的表壳（列由调用方传入） |
| `LubanAgentWebHost/web/src/lib/capability.ts` | 能力接口客户端（替代 `lib/settings.ts:46-85` 的 `asset/*`） |

### 修改

| 文件 | 改动 |
|---|---|
| `LubanAgentCore/Infrastructure/DatabaseInitializer.cs` | 建三张能力表 + 附件表；给 `ai_agent` 加 `RuleKeys`；给 `ai_session_message` 加 `Provider` / `ModelName` |
| `LubanAgentCore/Entities/DbAgent.cs` | 新增 `RuleKeys` |
| `LubanAgentCore/Entities/DbSession.cs` | `DbSessionMessage` 新增 `Provider` / `ModelName` |
| `LubanAgentCore/Configuration/ConfigManager.cs` | 三类自定义配置的读写重定向到能力仓储（保留 `IAppConfigReader` 实现形态） |
| `LubanAgentWebHost/Controllers/SessionController.cs` | 新增 `UsageTrend` / `UsageByModel` |
| `LubanAgentWebHost/web/src/pages/settings/RuleTab.tsx` / `SkillTab.tsx` / `McpTab.tsx` | 去掉 `scope` 参数，改走能力接口（Task 9） |
| `LubanAgentWebHost/web/src/lib/settings.ts` | 删除 `:46-85` 的 `asset/*` 方法，其余保留 |
| `LubanAgentWebHost/web/src/pages/Settings.tsx` | 浮层壳与 tabs 数组迁出后删除 |
| `LubanAgentWebHost/web/src/App.tsx` | 去掉 `SettingsOverlay`，加 `profile` 视图 |
| `LubanAgentWebHost/web/src/lib/router.ts` | `Route` 增 `profile`，保留 `settings` 作兼容重定向 |

### 删除

`LubanAgentWebHost/web/src/pages/Settings.tsx`（浮层壳 + tabs 数组）。其引用的 15 个 Tab 组件保留在 `pages/settings/` 下，仅 `RuleTab` / `SkillTab` / `McpTab` 需要改造，其余 12 个原样搬用。

---

## Task 1: 能力表实体与建表

**Files:**
- Create: `LubanAgentCore/Entities/CapabilityEntityBase.cs`
- Create: `LubanAgentCore/Entities/DbCapabilityRule.cs`
- Create: `LubanAgentCore/Entities/DbCapabilitySkill.cs`
- Create: `LubanAgentCore/Entities/DbCapabilitySkillFile.cs`
- Create: `LubanAgentCore/Entities/DbCapabilityMcp.cs`
- Modify: `LubanAgentCore/Infrastructure/DatabaseInitializer.cs`
- Test: `LubanAgent.Tests/CapabilityEntitySchemaTests.cs`

**Interfaces:**
- Consumes: 框架 `EntityBase`（`Id` / `CreateTime` / `UpdateTime` / `CreateUserId` / `CreateUserName` / `UpdateUserId` / `UpdateUserName` / `IsDelete`）
- Produces: 五个实体类，字段供 Task 2 的仓储直接映射

- [ ] **Step 1: 写失败测试**

```csharp
// LubanAgent.Tests/CapabilityEntitySchemaTests.cs
[TestClass]
public class CapabilityEntitySchemaTests
{
    [TestMethod]
    public void 能力基类应带归属与可见性字段()
    {
        var t = typeof(CapabilityEntityBase);
        Assert.IsNotNull(t.GetProperty("OwnerUserId"));
        Assert.IsNotNull(t.GetProperty("Visibility"));
        Assert.IsNotNull(t.GetProperty("Name"));
        Assert.IsNotNull(t.GetProperty("Enabled"));
    }

    [TestMethod]
    public void 三类能力各有专有字段()
    {
        Assert.IsNotNull(typeof(DbCapabilityRule).GetProperty("Priority"));
        Assert.IsNotNull(typeof(DbCapabilitySkill).GetProperty("PromptTemplate"));
        Assert.IsNotNull(typeof(DbCapabilityMcp).GetProperty("Transport"));
        Assert.IsNotNull(typeof(DbCapabilityMcp).GetProperty("HeadersJson"));
    }
}
```

- [ ] **Step 2: 运行确认失败**

```powershell
cd luban-agent
dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~CapabilityEntitySchemaTests"
```
预期：编译失败（类型不存在）。

- [ ] **Step 3: 写实体**

`CapabilityEntityBase` 继承框架 `EntityBase`，追加：`OwnerUserId`(string)、`Visibility`(string, 默认 `"private"`)、`Name`、`Description`、`Enabled`(bool)。

三个专有实体按各自配置类属性一一对应（表 1）：

| 表 | 专有字段（映射自） |
|---|---|
| `ai_capability_rule` | `ActionTypePattern`、`TargetPattern`、`Action`、`Priority`(int)、`Content`(string?) |
| `ai_capability_skill` | `Category`、`PromptTemplate`、`TriggerKeywordsJson`（`List<string>`）、`ExamplesJson`（`List<string>`） |
| `ai_capability_skill_file` | `SkillId`、`RelativePath`、`Content`、`IsBinary`（目录树文件） |
| `ai_capability_mcp` | `Transport`、`Command`、`Url`、`ArgsJson`（`List<string>`）、`HeadersJson`（`Dictionary<string,string>`）、`EnvironmentJson`（`Dictionary<string,string>`） |

`DbCapabilityRule` 等用 `[SugarTable("ai_capability_rule")]`；List/Dictionary 字段以 `*Json` 列存序列化文本（不建关联表，避免过度规范化）。`Enabled` 与 `Name`/`Description` 已在基类，子类**不要重复声明**。

**必须记录的运行期限定**：`CustomSkillConfig` 只有 `PromptTemplate` / `Examples` / `TriggerKeywords` 三个内容字段，**没有正文字段、没有附件字段**。`SkillRegistry` 消费配置时走 `new CustomSkill(cfg)`，而 `SkillToolGroup` 在 `SourceDirectory` 为空时**不列出附属文件**、提示语退化为「按模板指令执行」。所以 `ai_capability_skill_file` 存的文件**只在 Web 端可见可下载，运行时读不到**——这是保持「不改 framework」的代价，不要把它写成运行时能力。

- [ ] **Step 4: 建表**

在 `LubanAgentCore/Infrastructure/DatabaseInitializer.cs` 中新增**一个**私有方法，并在 `Initialize()` 里 `EnsureAgentTables();`（第 73 行）之后加一行 `EnsureCapabilityTables();`：

```csharp
private static void EnsureCapabilityTables()
{
    new CapabilityRepository().Context.CodeFirst.InitTables<DbCapabilityRule, DbCapabilitySkill, DbCapabilitySkillFile, DbCapabilityMcp>();
}
```

两处补列**必须用既有锚点，不要另写新方法**：

- `ai_agent` 加 `RuleKeys`：在 `EnsureAgentTables()`（`:460`）的 `new ManagedAgentRepository().Context.CodeFirst.InitTables<DbAgent, DbAgentDraft>();` 之后，照 `EnsureSessionMessageColumns` 的 `EnsureColumn` 形式补一列 `"TEXT NULL"`（该表无现成补列块，需在该方法内新增 `pragma_table_info` 查询 + `EnsureColumn`）。
- `ai_session_message` 加 `Provider` / `ModelName`：在 **`EnsureSessionMessageColumns()`（`:187`）** 里追加两行，紧跟 `:209` 的 `RequestCount` 之后，形式与在列的 `EnsureColumn(context, table, existing, names, nameof(DbSessionMessage.RequestCount), "INTEGER NULL");` 相同，两列均 `"TEXT NULL"`（可空，历史行不回填）。

- [ ] **Step 5: 跑测试与构建**

```powershell
cd luban-agent
dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~CapabilityEntitySchemaTests"
dotnet build LubanAgent.slnx
```

- [ ] **Step 6: 提交**

```powershell
git add -A; git commit -m "feat: 新增能力资产表与实体，补齐 RuleKeys 与轮次模型列"
```

---

## Task 2: 能力仓储与可见性判定

**Files:**
- Create: `LubanAgentCore/Services/Capability/ICapabilityStore.cs`
- Create: `LubanAgentCore/Services/Capability/CapabilityStore.cs`
- Create: `LubanAgentCore/Services/Capability/CapabilityVisibility.cs`
- Test: `LubanAgent.Tests/CapabilityVisibilityTests.cs`

**Interfaces:**
- Consumes: Task 1 的实体
- Produces:
  - `CapabilityVisibility.Public = "public"`、`.Private = "private"`、`.System = "system"`
  - `static bool CanRead(string currentUserId, bool isAdmin, string ownerUserId, string visibility)`
  - `static bool CanWrite(string currentUserId, bool isAdmin, string ownerUserId)`
  - `ICapabilityStore.ListAsync(string kind, string currentUserId, bool isAdmin, string? ownerFilter)`
  - `ICapabilityStore.SaveAsync(string kind, CapabilitySaveRequest req, string currentUserId)`
  - `ICapabilityStore.DeleteAsync(string kind, string id, string currentUserId, bool isAdmin)`
  - `ICapabilityStore.ListOwnersAsync()`（管理员切换器的候选用户）

- [ ] **Step 1: 写失败测试（可见性矩阵）**

覆盖六种组合：本人私有可读可写；他人私有不可读不可写；他人公开可读不可写；系统条目任何人可读不可写（除管理员）；管理员对他人私有可读可写；管理员对系统可读可写。

- [ ] **Step 2: 运行确认失败**

```powershell
dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~CapabilityVisibilityTests"
```

- [ ] **Step 3: 实现判定与仓储**

`CanRead`：`isAdmin` 直通；否则 `ownerUserId == currentUserId || visibility != "private"`。
`CanWrite`：`isAdmin || ownerUserId == currentUserId`。

`CapabilityStore` 用 SqlSugar，`ListAsync` 的过滤在 SQL 层完成（`OwnerUserId == ownerFilter` 或可见性条件），**不得先取全量再内存过滤**——这是管理员跨用户查询与私有隔离的共同基础。

- [ ] **Step 4: 跑测试**

- [ ] **Step 5: 提交** `feat: 能力仓储与可见性判定`

---

## Task 3: 能力配置接入运行时（装饰 ConfigManager）

**Files:**
- Create: `LubanAgentCore/Configuration/CapabilityConfigReader.cs`
- Modify: `LubanAgentCore/Hosting/AgentHostBuilder.cs:223`
- Test: `LubanAgent.Tests/CapabilityConfigReaderTests.cs`

**Interfaces:**
- Consumes: `ICapabilityStore`、`ConfigManager`
- Produces: `CapabilityConfigReader : IAppConfigReader`，构造签名为 `CapabilityConfigReader(ConfigManager inner, ICapabilityStore store)`；`Providers` / `SelectedModel` / `DisabledBuiltinSkills` / `DisabledBuiltinRules` / `DisabledBuiltinMcpClients` **原样转发** `inner`；`CustomSkills` / `CustomRules` / `McpServers` 三个集合从 `store` 读并映射为 `CustomSkillConfig` / `CustomRuleConfig` / `McpServerConfig`。

**为什么必须装饰而不是新写一个精简实现**（这是本任务最容易被做错的地方）：`IAppConfigReader` 共 **8 个必须实现的成员** —— `Providers`、`SelectedModel`、`CustomSkills`、`CustomRules`、`McpServers`、`DisabledBuiltinSkills`、`DisabledBuiltinRules`、`DisabledBuiltinMcpClients`（`Connectors` 有默认实现，返回空集合）。只实现 3 个集合会**编译失败**；若其余返回空，`Providers` 与 `SelectedModel` 变空会**导致模型客户端根本构建不出来**。

- [ ] **Step 1: 写失败测试**

断言三组：① 仓储里有 2 条规则、1 个技能时，`CustomRules.Count == 2`、`CustomSkills.Count == 1`；② 往返保真：写入时带 `Examples = ["a","b"]`、`TriggerKeywords = ["c"]` 的技能，读出后两个 List 长度仍为 2 和 1；带 `Headers = {"k":"v"}`、`Environment = {"E":"1"}`、`Args = ["--x"]` 的 MCP，读出后 `Headers.Count == 1`、`Environment.Count == 1`、`Args.Count == 1`；③ `Providers` 与 `SelectedModel` 与内层 `ConfigManager` **返回完全一致**（转发未被破坏），`DisabledBuiltinSkills` 等三组禁用清单同样一致。

> 字段口径（来自框架配置类的真实定义，不要自创）：`CustomRuleConfig` = `Id`/`Name`/`Description`/`ActionTypePattern`/`TargetPattern`/`Action`/`Priority`/`Enabled`/`Content`，**没有 `Examples`**；`CustomSkillConfig` = `Id`/`Name`/`Description`/`Category`/`PromptTemplate`/`Examples`/`TriggerKeywords`/`Enabled`；`McpServerConfig` = `Name`/`Description`/`Transport`/`Command`/`Args`/`Url`/`Headers`/`Environment`/`Enabled`，**没有 `Id`**（Id 由实体自生）。

- [ ] **Step 2: 运行确认失败**

- [ ] **Step 3: 实现装饰类**

三个能力集合把实体映射回配置类，List 字段从 `*Json` 反序列化；其余成员直接 `inner.Xxx`。

- [ ] **Step 4: 注册替换（单行改动）**

`LubanAgentCore/Hosting/AgentHostBuilder.cs:223` 现在是：

```csharp
services.AddScoped<IAppConfigReader>(sp => sp.GetRequiredService<ConfigManager>());
```

改为 `sp => new CapabilityConfigReader(sp.GetRequiredService<ConfigManager>(), sp.GetRequiredService<ICapabilityStore>())`。**`ConfigManager` 本身保持注册不动**——`:225` 还把同一实例绑给了 `IConnectorConfigWriter`，`:191` 也直接取 `ConfigManager`，动它会连带影响连接器配置写入。

- [ ] **Step 5: 跑测试 + 构建**

Run: `dotnet build LubanAgent.slnx` 然后 `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~CapabilityConfigReader"`
Expected: 构建成功，新测试全绿。

- [ ] **Step 6: 提交** `feat: 能力配置改由数据表提供，运行时读取走 CapabilityConfigReader`

---

## Task 4: 迁移命令（归档→写入→校验→删除）

**Files:**
- Create: `LubanAgentCore/Infrastructure/CapabilityMigration.cs`
- Modify: `LubanAgentWebHost/Program.cs`（新增一次性命令行开关；该文件当前无参数解析，需自行添加，且不影响正常启动路径）
- Test: `LubanAgent.Tests/CapabilityMigrationTests.cs`

**Interfaces:**
- Consumes: `ICapabilityStore`、`ConfigManager`
- Produces: `CapabilityMigration.RunAsync(CancellationToken ct)` → 返回报告（归档路径、写入条数、校验结果、删除条数）

**迁移的数据源必须认清**（这是本任务最容易做错的地方）：用户自建条目**不存在 `rules/`、`mcps/` 目录**——实测 `~/.luban-agent` 下只有 `skills/`。规则与 MCP 的写路径是 `ConfigManager.AddCustomRule`（`ConfigManager.cs:762`）/ `AddMcpServer`（`:832`），落到 `users/<userId>/config.json` 的 `CustomRules` / `McpServers` 数组；技能是 `AddCustomSkill`（`:692`）落到 `CustomSkills`。`RuleManagementService.cs:147` 的 `_config.AddCustomRule(rule)` 是唯一写入口，`ManagedOrigin.Config` 即「自建」。

因此迁移分两类来源：
1. `config.json` 的 `CustomRules` / `CustomSkills` / `McpServers` 三个数组 → 直接映射入库；
2. `skills/` 目录（`ManagedOrigin.File`）→ 读目录树入库。

- [ ] **Step 1: 写失败测试（用临时目录 + 临时 config.json 造样本）**

造 `config.json` 含 2 条 `CustomRules`、1 条 `CustomSkills`、1 条 `McpServers`；另造 1 个技能目录（`SKILL.md` + `scripts/run.py`）。跑迁移后断言：表内规则 2 条、技能 2 条（配置 1 + 目录 1）、MCP 1 条；技能附件 2 行；归档 zip 存在；重复执行不新增。

另加两条反向断言：① **内置播种目录不参与迁移，迁移后文件仍在**；② 迁移后 `config.json` 里三个数组已清空（否则运行时 `ConfigManager` 仍会返回旧条目，造成双份）。

- [ ] **Step 2: 运行确认失败**

- [ ] **Step 3: 实现四阶段**

1. **归档**：把 `skills/` 目录 + 每个用户的 `config.json` 三个数组导出成 `<workspace>/capability-archive-<时间戳>.zip`，附 `mapping.json`（原路径/原 Id → 新记录 Id）；
2. **写入**：逐条写入能力表，归属由你确认的内置管理员 `yswenli`（`UserAuthService.cs:36`），`Visibility = "system"`；
3. **校验**：表内条数 == 归档清单条数；每条 `Name` 非空；技能附件逐个可读；
4. **删除**：仅在校验通过后删除 `skills/` 下已入库的用户条目文件，并清空 `config.json` 三个数组。任一步失败即中止，**不删除、不清空**。

**幂等**：以 `Name` + `Kind` + `OwnerUserId` 作存在性判断，已存在则跳过写入。

- [ ] **Step 4: 跑测试**

- [ ] **Step 5: 提交** `feat: 能力资产迁移命令，归档校验后才删除原文件`

---

## Task 5: 能力接口（列表 / 读写 / 可见性）

**Files:**
- Create: `LubanAgentWebHost/Controllers/CapabilityController.cs`
- Create: `LubanAgentWebHost/Models/CapabilityContracts.cs`
- Modify: `LubanAgentCore/Services/Management/*`（三个管理服务改为走仓储，保留既有接口形态供旧调用方使用）
- Test: `LubanAgent.Tests/CapabilityControllerPermissionTests.cs`

**Interfaces:**
- Consumes: `ICapabilityStore`、`WebApi.RequireAdminAsync()`
- Produces:
  - `GET capability/{kind}/list?owner=` → `CapabilityListItemDto[]`（`Id`、`Name`、`Description`、`OwnerUserId`、`OwnerDisplayName`、`Visibility`、`Enabled`、`CanWrite`）
  - `GET capability/{kind}/read?id=` → 详情（MCP 的 `Headers` / `Environment` 脱敏）
  - `POST capability/{kind}/save`
  - `POST capability/{kind}/delete`
  - `POST capability/{kind}/visibility`（改公开 / 私有）
  - `GET capability/owners` → 管理员切换器候选

- [ ] **Step 1: 写失败测试**

四条断言：普通用户列表看不到他人私有条目；`read` 他人私有返回 403/404；他人公开条目 `CanWrite == false` 且 `save` 被拒；MCP 详情不含明文令牌。

- [ ] **Step 2–4: 实现控制器与脱敏**

`kind` ∈ `rule | skill | mcp`，其余 400。所有判定走服务端。脱敏：`Headers` / `Environment` 的值替换为 `"***"`，只保留键名。

- [ ] **Step 5: 跑测试 + 构建**

- [ ] **Step 6: 提交** `feat: 能力接口支持可见性与管理员跨用户查询`

---

## Task 6: 用量聚合接口与轮次模型记录

**Files:**
- Create: `LubanAgentWebHost/Models/UsageTrendContracts.cs`
- Modify: `LubanAgentWebHost/Services/WebSessionService.cs`（新增两个查询方法，紧邻 `UsageOverviewAsync`）
- Modify: `LubanAgentWebHost/Controllers/SessionController.cs`（新增两个路由）
- Modify: `LubanAgentCore/Services/SessionManager.cs:239-261`（`AddMessageCoreAsync` 里给 `DbSessionMessage` 补 `Provider` / `ModelName`）
- Test: `LubanAgent.Tests/UsageTrendTests.cs`

**Interfaces:**
- Produces:
  - `GET session/UsageTrend?days=30` → `{ date: string; inputTokens: number; outputTokens: number }[]`
  - `GET session/UsageByModel?days=30` → `{ model: string; provider: string; tokens: number }[]`

**Provider / Model 取值的真实来源**（本任务唯一的实现难点）：`Luban.AIAgent.Sessions.TurnUsageDetails` 是**框架 record，没有 Provider / Model 字段**，且不改框架是全局约束。可行路径是：`AddMessageCoreAsync`（`SessionManager.cs:209`）已持有 `sessionId` 与 `_sessionRepo`，用 `_sessionRepo.GetBySessionIdAsync(sessionId, _userId)`（`SessionRepository.cs:36`）回查该会话的 `Provider` / `ModelName` 并落到消息行。**不要**试图给 `TurnUsageDetails` 加字段。

- [ ] **Step 1: 写失败测试**

造 3 天各 2 条 assistant 消息，断言趋势返回 3 个点且数值等于对应日合计；`Provider` / `ModelName` 为空的历史数据归入 `unknown` 分组而不报错。

- [ ] **Step 2: 运行确认失败**

- [ ] **Step 3: 实现聚合查询**

按 `ai_session.UserId` 过滤、按 `date(ai_session_message.CreateTime)` 分组。**turn 口径直接复用现有逻辑，不要另造**：`WebSessionService.ToSessionUsage(session, messages)` 决定哪些消息算一个 turn、哪些 token 列参与合计；`UsageOverviewAsync`（`WebSessionService.cs:623`）用它汇总。新查询照 `:628-640` 的模式取 `SessionRepository` / `SessionMessageRepository`，避免 SQL 里重写一遍口径。

- [ ] **Step 4: 补 Provider / ModelName 写入**

在 `SessionManager.AddMessageCoreAsync` 构造 `DbSessionMessage` 处（`:239-261`），填入 `Provider = session.Provider`、`ModelName = session.ModelName`。

**取会话对象的方式要顺手改掉冗余查询**：该方法 `:213` 现在调用 `_sessionRepo.ExistsForUserAsync(sessionId, _userId)`，只返回 bool。改为 `var session = await _sessionRepo.GetBySessionIdAsync(sessionId, _userId);`，`session is null` 即越权/不存在，走原 `:216-236` 的未持久化返回分支。这样一次查询同时完成越权校验与取 Provider/Model，不增加数据库往返。返回分支（`:216-236`）是 `SessionMessage` 而非实体，**不要**给它加这两个字段。

- [ ] **Step 5: 跑测试**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~UsageTrend"`
Expected: PASS。

- [ ] **Step 6: 提交** `feat: 用量按天趋势与按模型分布接口，轮次记录供应商与模型`

---

## Task 7: 路由与侧栏骨架

**Files:**
- Create: `LubanAgentWebHost/web/src/pages/Profile/tabs.ts`
- Create: `LubanAgentWebHost/web/src/pages/Profile/index.tsx`
- Modify: `LubanAgentWebHost/web/src/lib/router.ts`（`Route` 类型 + `parseHash` + `isOverlay` 三处）
- Modify: `LubanAgentWebHost/web/src/App.tsx`（`:24` 的 `SettingsOverlay` 导入、`:64` 首启跳转、`:80` 视图选择、`:87-89` `settingsTab`、`:146` 渲染）

**Interfaces:**
- Consumes: 现有 `pages/settings/*` 下 15 个 Tab 组件
- Produces:
  - `tabs.ts`: `ProfileTab { id: string; label: string; group: 'model' | 'personal' | 'credential' | 'capability' | 'env' | 'admin'; adminOnly?: boolean }`，数组顺序即侧栏顺序
  - `router.ts`: `Route` 增 `{ name: 'profile'; tab: string }`，`#/profile/:tab`
  - `openProfile(tab?)` 导出，替代 `openSettings`

- [ ] **Step 1: 写 tabs.ts**

六个分组，顺序：`model`（供应商、模型）→ `personal`（账号、词元用量）→ `credential`（Git 凭据、连接器）→ `capability`（规则、技能、MCP）→ `env`（工作区、通知、桌宠、数据）→ `admin`（用户、邀请码、Root，`adminOnly: true`）。

**每个 id 只出现一次**——这是设计 §11 验收第 2 条。

> 前端无单测基建（`package.json` 只有 `dev` / `build`），因此前端三个任务**不写单元测试**，验证方式是 `npm run build` + 目视核对。不要写「先写失败测试」的空步骤。

- [ ] **Step 2: 路由改造**

`parseHash` 增加 `^\/profile(?:\/([^/?#]+))?` 分支，缺省 `tab = 'model'`。保留 `settings` 解析但重定向到 `profile`，避免旧书签 404。`isOverlay` 移除 `settings`。

- [ ] **Step 3: 构建与手动核对**

```powershell
cd luban-agent/LubanAgentWebHost/web
npm run build
```
启动后打开 `#/profile/model`，确认六个分组渲染、条目无重复。

- [ ] **Step 5: 提交** `feat: 个人中心路由与侧栏骨架，设置页签迁出浮层`

---

## Task 8: 账号与用量页

**Files:**
- Create: `LubanAgentWebHost/web/src/pages/Profile/TrendChart.tsx`
- Create: `LubanAgentWebHost/web/src/pages/Profile/UsageTab.tsx`
- Modify: `LubanAgentWebHost/web/src/lib/usage.ts`（已存在，追加两个查询函数，**不新建文件**）
- Modify: `LubanAgentWebHost/web/src/pages/Profile/tabs.ts`（挂到 `personal` 组）

**Interfaces:**
- Consumes: `GET session/UsageTrend`、`GET session/UsageByModel`、既有 `UsageOverview`
- Produces: `TrendChart` 组件，props `{ points: { label: string; value: number }[]; mode: 'line' | 'bar' }`

- [ ] **Step 1: 写 TrendChart**

手写 SVG：`<svg viewBox>` + `<polyline>`（折线）/ `<rect>`（柱状），颜色用 `var(--accent, currentColor)` 等既有主题变量（清单见 `web/src/styles.css` 的 `:root`），**不引入任何图表库**。空数据时渲染「暂无数据」而非空屏（设计 §11 验收第 7 条）。宽度用 `viewBox` + `preserveAspectRatio` 自适应容器。

- [ ] **Step 2: 写 UsageTab**

上方两张图（近 30 天趋势、按模型分布）+ 下方既有会话列表。账号信息块直接复用 `web/src/pages/settings/AccountTab.tsx`（**不要重写**，该组件已有完整实现）。

- [ ] **Step 3: 构建与目视核对**

`npm run build`，打开 `#/profile/usage`：新用户（无数据）显示空态不报错；有数据时折线点数与后端返回一致。

- [ ] **Step 4: 提交** `feat: 个人中心用量页，手写 SVG 趋势与模型分布图`

---

## Task 9: 改造三张能力表（复用既有 Tab 组件，去掉 scope）

**Files:**
- Create: `LubanAgentWebHost/web/src/lib/capability.ts`
- Create: `LubanAgentWebHost/web/src/pages/Profile/CapabilityTable.tsx`
- Modify: `LubanAgentWebHost/web/src/pages/settings/RuleTab.tsx`（183 行，现签名 `props: { scope: string; readOnly?: boolean }`）
- Modify: `LubanAgentWebHost/web/src/pages/settings/SkillTab.tsx`（270 行，同签名）
- Modify: `LubanAgentWebHost/web/src/pages/settings/McpTab.tsx`（220 行，同签名）

文件**就地保留在 `pages/settings/`**，不移动——移动会连带改 `Settings.tsx` 的导入，而该文件在 Task 11 会被删除，白做一次。

**Interfaces:**
- Consumes: `GET capability/{kind}/list|read`、`POST capability/{kind}/save|delete|visibility`、`GET capability/owners`
- Produces: 三个 Tab 的新签名 `props: { owner?: string; readOnly?: boolean }` —— **`scope` 参数删除**

- [ ] **Step 1: 写 capability.ts 客户端**

替换三个 Tab 里的 `settingsApi.listRules/listSkills/listMcps/read*/save*/delete*` 调用。`settingsApi` 中 `asset/*` 相关方法在三个 Tab 迁完后即可删除（先确认无其它调用方，Task 11 Step 1 的检索一并覆盖）。

- [ ] **Step 2: 逐个改造三个 Tab**

- `RuleTab`：`props.scope` 三处（`:68` 的依赖、`:85` 保存、`:103` 删除）改为不带 scope；列表项类型从 `RuleFile` 换成 `CapabilityListItem`；
- `SkillTab`：同上，另注意它是唯一有「列表 + 编辑器」双态的（`SettingsEntry`），列改为名称 / 描述 / 分类 / 启用 / 归属 / 可见性；
- `McpTab`：同上；表单里 `Headers` / `Environment` 编辑时若后端返回脱敏值，需保持原值语义（编辑不回写 `***`）——**这点必须在 Step 3 目视验证**。

**列集合按设计 D3 保持三者不同**，共用部分只抽 `CapabilityTable`（表壳）、归属单元格、可见性徽章、只读徽章。

- [ ] **Step 3: 构建并逐页目视核对**

```powershell
cd luban-agent/LubanAgentWebHost/web
npm run build
```
三页列集合互不相同；`CanWrite === false` 的行显示「只读」；MCP 编辑已有条目时，脱敏字段不会被 `***` 覆盖原值。

- [ ] **Step 4: 提交** `refactor: 三个能力 Tab 改为按归属访问，去除作用域参数`

---

## Task 10: 管理员切换器

**Files:**
- Modify: `LubanAgentWebHost/web/src/pages/Profile/index.tsx`（内部实现，无独立页面）
- Modify: `LubanAgentWebHost/web/src/lib/capability.ts`

**Interfaces:**
- Consumes: `GET capability/owners`、当前用户 `isAdmin`

- [ ] **Step 1: 实现切换器**

侧栏顶部渲染「管理员视角 · 查看：<下拉>」；仅在 `isAdmin` 为真时出现。切换后把 `owner` 传给三个能力列表请求。下拉默认「我的」，选中他人后所有能力表进入「管理」态（`CanWrite` 由后端返回，前端不自行推断权限）。

- [ ] **Step 2: 手动核对**

管理员切换到另一用户：列表内容变化；对他人私有条目可编辑，写后 `UpdateUserName` 为当前管理员。普通用户登录看不到该切换器。

- [ ] **Step 3: 提交** `feat: 管理员跨用户视角切换器`

---

## Task 11: 删除设置浮层

**Files:**
- Modify: `LubanAgentWebHost/web/src/App.tsx`
- Delete: 设置浮层相关导出
- Modify: `LubanAgentWebHost/web/src/lib/router.ts`

- [ ] **Step 1: 查全引用**

```powershell
cd luban-agent/LubanAgentWebHost/web/src
Get-ChildItem -Recurse -Include *.ts,*.tsx | Select-String -Pattern 'openSettings|SettingsOverlay|settingsTab|asset/'
```
`asset/` 的命中项应只剩 `lib/settings.ts` 里的客户端方法，一并删除（三个能力 Tab 已在 Task 9 迁走）；`openSettings` 逐处改成 `openProfile('<对应页签>')`。

- [ ] **Step 2: 删除浮层壳与齿轮按钮**

`App.tsx:24` 导入、`:80` 的 `route.name === 'settings'` 分支、`:87-89` 的 `settingsTab`、`:146` 的渲染全部移除。旧 hash `#/settings/account` 由 Task 7 的重定向接管。

- [ ] **Step 3: 全局搜索确认唯一入口**

设计 §11 验收第 1 条：除个人中心外无第二个设置入口。

- [ ] **Step 4: 构建并手动冒烟**

`npm run build` → 打开首页确认齿轮消失、`#/profile` 可直达、旧 `#/settings/account` 自动跳转。

- [ ] **Step 5: 提交** `refactor: 移除设置浮层，设置入口收敛到个人中心`

---

## Task 12: 回归与文档同步

**Files:**
- Modify: `LubanAgent.Tests/` 中受影响的既有测试
- Modify: `luban-agent/docs/superpowers/specs/2026-12-16-profile-center-design.md`（若实施中发现与设计不符，回改并以代码为准）

- [ ] **Step 1: 跑全量测试**

```powershell
cd luban-agent
dotnet build LubanAgent.slnx
dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj
```

**预期会失败的只有这两处，且原因已查实：**

| 测试文件 | 失败原因 | 处理 |
|---|---|---|
| `BuiltinSkillPackUnitTest.cs:241-262` | 断言 `BuiltinSkillPack.Sync` 播种的目录能被 `SkillLoader` 识别 | **不应失败**：本设计保留文件播种与目录扫描（见 Global Constraints）；若失败说明改坏了，回滚而非改测试 |
| `WorktreesSkillSessionFlowUnitTest.cs:44-49,102` | 走 `BuiltinSkillPack.Sync` → `registry.LoadFromWorkspace` 断言内置技能可用 | 同上，**不应失败** |
| `McpConnectorManagementUnitTest.cs:233` | 全仓唯一直接 `new McpManagementService(...)` 处 | 仅当构造签名变化时改参数 |
| `SkillRuleFileBackendUnitTest.cs` | 只测 `SaveFile` / `ReadFile` / `ListFileIds` 文件后端方法 | **保留这些方法即不会失败**；若为干净而删除，需同步改本测试 |

因此**不要把「预期失败」当默认预期**：先跑一遍，按实际输出逐条处理。若出现上表以外的失败，说明改动外溢，停下来报告。

- [ ] **Step 2: 跑迁移并核对验收**

在本地库执行 `--migrate-capabilities`，按设计 §11 的 10 条逐条核对，重点：表内条数 = 归档清单条数、重启后列表内容与迁移前一一对应、MCP 接口无明文令牌。

- [ ] **Step 3: 提交** `test: 能力资产入库后的测试回归`

---

## 决策覆盖

设计 §3 的 12 条决策逐条落到任务，实施时不得漏项：

| 决策 | 内容 | 落点 |
|---|---|---|
| D1 | 独立个人中心页 + 左侧竖排导航 | Task 7 |
| D2 | 14 个页签并入，删除设置按钮与浮层 | Task 7、Task 11 |
| D3 | 规则 / 技能 / MCP 三张独立表，列各不相同 | Task 9 |
| D4 | 去掉全局 / 工作区分组与 `scope` 参数 | Task 9（去 `scope`）、Task 7（tabs 无作用域） |
| D5 | 「模型接入」置顶 | Task 7 Step 2 |
| D6 | 手写 SVG，随主题变量 | Task 8 Step 1 |
| D7 | 公开 / 私有，系统默认算公开 | Task 2（`CapabilityVisibility`）、Task 9（徽章） |
| D8 | 补按天聚合接口 + 每轮记录供应商与模型 | Task 6 |
| D9 | 存量条目归内置管理员，标「系统默认 · 公开」 | Task 4 Step 3 第二阶段 |
| D10 | 能力资产入库（三张表 + 附件表） | Task 1、Task 2 |
| D11 | `CapabilityConfigReader` 装饰 `ConfigManager` 换掉能力三集合的来源，不改 framework | Task 3 |
| D12 | 用户自建条目入库后删除其源文件；**内置播种文件保留、目录扫描保留** | Task 4 Step 3 第四阶段 |

**D12 的实际行为**：只删除「用户自建条目」的源文件；`BuiltinSkillPack` / `WorkspaceManager.SyncBuiltinSkillFiles` 播种的内置条目**必须保留**，因为 framework 的 `SkillLoader.LoadAll` 会无条件扫描 `~/.luban-agent/skills`、`AgentProfileBase` 每次构建 agent 都会 `LoadFromWorkspace`。所以目录扫描**不会也不能停**，界面上的条目数 = 表内用户条目 + 目录内内置条目，两者按 `Source` 区分显示（设计 §11 验收第 9 条）。

---

## Verification

全部任务完成后，按设计 §11 逐条验证。不可跳过的四条（前三条无需运行即可自查，第四条必须实跑）：

1. 全局搜索「设置」入口，只剩个人中心一个（Task 11 Step 3 的检索命令）。
2. 侧栏任意条目全页只出现一次（Task 7 Step 2 的 tabs 数组）。
3. 普通用户请求 `capability/rule/read?id=<他人私有>` 返回 403/404（Task 5 的测试）。
4. `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj` 全绿，且迁移后重启服务列表无重复条目（Task 12 Step 1–2）。

**未运行时不得声称通过。** 环境缺失导致的失败须标明「环境原因」。

---

## 实施结果与偏差（执行完成后追加）

12 个任务全部完成，提交序列（按 git log 实序，新→旧）：Task 11 `1af48adf`、Task 10 `acde9c4e`、Task 9 `896e81a9`、产物 `a7b35efa`、Task 8 `4f76fd86`、Task 7 `83421110`、Task 6 `fc671c51`、Task 5 `0bd8e565`、Task 4 `2ab19650`、Task 3 `53112199`、Task 2 `59a21e55`、Task 1 `1a6be9ac`。

### 验证结果（实测，非推断）

- `dotnet build LubanAgent.slnx -c Release -p:PluginPackageDir=<临时目录>`：**0 错误 / 0 警告**，退出码 0。
  - 说明：默认 Debug 输出目录被运行中的 `LubanAgentWebHost` 占用（`LubanAgentCore.dll` 与插件 dll 的拷贝目标），且 `LubanAgent.Plugin.YunXiao` 的 `StagePluginPackage` 目标会写入运行期插件目录 `~/.luban-agent/webhost/plugins/com.tjces.yunxiao/lib/`。二者都属**环境占用**，非代码缺陷。改用 Release 配置隔离输出、并用 csproj 已预留的 `PluginPackageDir` 属性把铺包重定向到临时目录后，构建干净通过。
- `dotnet test LubanAgent.Tests -c Release`：**1607 通过 / 0 失败 / 1 跳过 / 共 1608**，耗时 28 秒。
  - 计划原先预判「Skill / Rule 文件后端与 NewProject 插件测试会失败」，实测**没有失败**——本方案不改 framework、不停目录扫描，那批测试走的是原有文件夹通路。
- 前端：`npx tsc --noEmit` 0 错误；`npm run i18n:check` 通过（14 个语言包键集合一致）；`npm run build` 退出码 0。

### 与原计划的偏差

1. **Task 1 Step 4 改入口**：计划用 `CapabilityRepository`（Task 2 才创建），实际改用 `ManagedAgentRepository().Context`，与既有 8 个 `Ensure*` 方法一致；`CapabilityRepository` 留给 Task 2。
2. **能力配置接入是装饰而非替换**：`IAppConfigReader` 有 8 个必实现成员。新建一个只实现三个集合的读取器会让 `Providers` / `SelectedModel` 变空、模型客户端构建不出来。实际写成 `CapabilityConfigReader(ConfigManager inner, ICapabilityStore store, userId, isAdmin)`，非能力成员原样转发。
3. **`isAdmin` 在 DI 工厂内固定传 `false`**：运行时只需读到「本人 + 公开 + 系统」的条目；管理员跨用户视角只在 Web 接口层生效。已写入代码注释。
4. **按天聚合抽成纯函数**：`DailyUsageAggregator`（WebHost 内静态类），消息 token 列是 `Tokens` 而非 `TotalTokens`（后者只在 `ai_session` 上）。
5. **`NormalizeDays("0")` 返回 30 而非 1**：空值 / 0 / 负数统一视为「未指定」。
6. **前端路由改名 `settings` → `profile`**：`parseHash` 同时识别 `#/settings/*` 与 `#/profile/*`，旧收藏不 404。`openSettings` 保留为兼容别名——宠物意图协议里的 `openSettings:` 动作串是**协议字面量**，不能改。
7. **计划里的 `pages/Profile/tabs.ts` 位置**：先误写为 `lib/profileTabs.ts`，已删除，只保留一处定义。
8. **删除页面**：`pages/Settings.tsx` 被 `pages/Profile/index.tsx` 取代后删除；侧栏齿轮入口移除，入口收敛到 TopBar 用户菜单。

### 执行中发现并修复的真实缺陷

**`CapabilityStore.RestoreSecret` 整串比较导致凭据丢失。** 界面回显的是**逐键脱敏**的 JSON（如 `{"Authorization":"******"}`），整串与 `SecretMask` 永不相等，保存时会把 `******` 写回库，**每保存一次就毁掉一次真实凭据**。已改为逐键合并：值为 `******` 的键沿用原值，改动过的键生效。补了两条回归测试。

### 已知遗留（未处理，属范围外）

- **`CapabilityAssetController`（`asset/*`）仍在后端**，前端调用方已全部移除（`web/src` 内对 `asset/list|read|save|delete` 的引用为 0）。它现在是冗余的第二套能力入口 —— 删除属计划外改动，未擅自执行。
  - 注意它**不能整体删除**：同一控制器还承载 `/skill/loaded`，该端点仍有唯一在用的前端调用方 `web/src/lib/settings.ts`（SKILL 候选列表）。若日后清理，只能移除 `asset/*` 四个透传端点及配套的 `WebSkillService`/`WebRuleService`/`WebMcpService`（三者仅被此控制器引用，未在 `Program.cs` 注册）。
- **`LubanAgent.Plugin.NewProject` 不在本工作树**（目录里是 `LubanAgent.Plugin.YunXiao`），因此未单独构建该插件。
- **技能附件仅 Web 端可见**：`SkillToolGroup` 在 `SourceDirectory` 为空时不列附属文件，配置型技能运行时读不到脚本，这是「不改 framework」的既定代价。
- **连接器页只读**：`connector/*` 无 CRUD 接口，页面只说明文件位置，不伪造列表。
