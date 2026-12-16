# 个人中心（Profile Center）实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

目标：把 14 个设置页签收敛进独立个人中心页，让规则 / 技能 / MCP 从「进程级共享目录」变为「按用户归属的数据表条目」，并让管理员可跨用户查看管理。

架构：能力资产从文件系统迁入三张规范化表（+ 技能附件表），通过新增 `DatabaseConfigReader : IAppConfigReader` 接入 framework 已有的「配置加载」通路，**不改 framework**。运行时不再扫描 `~/.luban-agent/skills|rules|mcps` 目录。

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
| `LubanAgentCore/Configuration/DatabaseConfigReader.cs` | `IAppConfigReader` 实现，从能力表读三类配置 |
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
        Assert.IsNotNull(typeof(DbCapabilityMcp).GetProperty("Headers"));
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
| `ai_capability_rule` | `ActionTypePattern`、`TargetPattern`、`Action`、`Priority`(int)、`Content`（来自 `CustomRuleConfig`） |
| `ai_capability_skill` | `Category`、`PromptTemplate`、`TriggerKeywordsJson`、`ExamplesJson`（来自 `CustomSkillConfig` 的三个 List） |
| `ai_capability_skill_file` | `SkillId`、`RelativePath`、`Content`、`IsBinary`（目录树文件） |
| `ai_capability_mcp` | `Transport`、`Command`、`Url`、`ArgsJson`、`HeadersJson`、`EnvironmentJson`（来自 `McpServerConfig`） |

`AiCapabilityRule` 等用 `[SugarTable("ai_capability_rule")]`；List 字段以 `*Json` 列存序列化文本（不建关联表，避免过度规范化）。

- [ ] **Step 4: 建表**

在 `DatabaseInitializer` 中沿用既有 `EnsureColumn` / `InitTables<T>()` 模式追加四张表；同时给 `ai_agent` 加 `RuleKeys`、给 `ai_session_message` 加 `Provider` 与 `ModelName`（两列可空，避免历史行迁移）。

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

## Task 3: DatabaseConfigReader 接入运行时

**Files:**
- Create: `LubanAgentCore/Configuration/DatabaseConfigReader.cs`
- Modify: `LubanAgentCore/Configuration/ConfigManager.cs`
- Modify: 按用户 DI 注册处（`AgentHostBuilder` 或 `UserContextRegistry` 中注册 `IAppConfigReader` 的位置，实施时以实际为准）
- Test: `LubanAgent.Tests/DatabaseConfigReaderTests.cs`

**Interfaces:**
- Consumes: `ICapabilityStore`
- Produces: `DatabaseConfigReader` 实现框架 `IAppConfigReader` 的三个集合属性：`CustomSkills`（`List<CustomSkillConfig>`）、`CustomRules`（`List<CustomRuleConfig>`）、`McpServers`（`List<McpServerConfig>`）

- [ ] **Step 1: 写失败测试**

断言：仓储里有 2 条规则、1 个技能时，`CustomRules.Count == 2`、`CustomSkills.Count == 1`；且 List 型字段（`Examples` / `Args`）反序列化后长度正确。

- [ ] **Step 2: 运行确认失败**

- [ ] **Step 3: 实现**

把实体映射回三个配置类，List 字段从 `*Json` 反序列化。`ConfigManager` 的三类自定义配置读写改为委托仓储，**但保持 `IAppConfigReader` 的公开形态不变**——三个 Registry 不认识仓储，只认识接口。

- [ ] **Step 4: 注册替换（单行改动）**

`LubanAgentCore/Hosting/AgentHostBuilder.cs:223` 现在是：

```csharp
services.AddScoped<IAppConfigReader>(sp => sp.GetRequiredService<ConfigManager>());
```

改为指向 `DatabaseConfigReader`。**`ConfigManager` 本身保持注册不动**——`:225` 还把同一实例绑给了 `IConnectorConfigWriter`，`:191` 也直接 `GetRequiredService<ConfigManager>()`，动它会连带影响连接器配置写入。

- [ ] **Step 5: 跑测试 + 构建**

- [ ] **Step 6: 提交** `feat: 能力配置改由数据表提供，运行时读取走 DatabaseConfigReader`

---

## Task 4: 迁移命令（归档→写入→校验→删除）

**Files:**
- Create: `LubanAgentCore/Infrastructure/CapabilityMigration.cs`
- Modify: 程序入口（`LubanAgentWebHost/Program.cs` 的参数解析，实施时以实际入口为准）
- Test: `LubanAgent.Tests/CapabilityMigrationTests.cs`

**Interfaces:**
- Consumes: `ICapabilityStore`
- Produces: `CapabilityMigration.RunAsync(string targetUserId, CancellationToken ct)` → 返回报告（归档路径、写入条数、校验结果、删除条数）

- [ ] **Step 1: 写失败测试（用临时目录造样本）**

造 2 个 `*.json` 规则、1 个技能目录（内含 `SKILL.md` + `scripts/run.py`）、1 个 mcp json；跑迁移后断言：表内条数 = 4 条（技能按 1 条 + 附件 2 行）、归档 zip 存在、原目录已空、重复执行不新增。

- [ ] **Step 2: 运行确认失败**

- [ ] **Step 3: 实现四阶段**

1. **归档**：把 `skills` / `rules` / `mcps` 三个目录打成 `<workspace>/capability-archive-<时间戳>.zip`，并在 zip 内附 `mapping.json`（原相对路径 → 新记录 Id）；
2. **写入**：逐条写入能力表，归属 `targetUserId`，可见性 `system`；
3. **校验**：表内条数 == 归档清单条数；每条 `Name` 非空；技能附件逐个可读；
4. **删除**：仅在校验通过后删除原文件。任一步失败即中止，**不删除**。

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
- Modify: `LubanAgentWebHost/Controllers/SessionController.cs`
- Modify: 会话写消息处（写入 `Provider` / `ModelName`，实施时以实际落库点为准）
- Test: `LubanAgent.Tests/UsageTrendTests.cs`

**Interfaces:**
- Produces:
  - `GET session/UsageTrend?days=30` → `{ date: string; inputTokens: number; outputTokens: number }[]`
  - `GET session/UsageByModel?days=30` → `{ model: string; provider: string; tokens: number }[]`

- [ ] **Step 1: 写失败测试**

造 3 天各 2 条 assistant 消息，断言趋势返回 3 个点且数值等于对应日合计；`Provider` / `ModelName` 为空的历史数据归入 `unknown` 分组而不报错。

- [ ] **Step 2: 运行确认失败**

- [ ] **Step 3: 实现**

按 `ai_session.UserId` 过滤、按 `date(ai_session_message.CreateTime)` 分组；`Role = 'assistant'` 口径与现有 `UsageOverviewAsync` 对齐（实施时读该方法确认，不另造口径）。新增两列的写入点补上当前 Provider / Model。

- [ ] **Step 4: 跑测试**

- [ ] **Step 5: 提交** `feat: 用量按天趋势与按模型分布接口，轮次记录供应商与模型`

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

- [ ] **Step 1: 写失败测试**

前端无单测基建，改为**构建期校验**：`tabs.ts` 里写一个恒假断言不可行，因此本任务的验证方式是下面的 Step 4 手动核对 + `tsc` 通过。若仓库已有前端测试则补一条「tabs 中 id 唯一」的用例（实施时确认 `web` 目录是否有测试脚本）。

- [ ] **Step 2: 写 tabs.ts**

六个分组，顺序：`model`（供应商、模型）→ `personal`（账号、词元用量）→ `credential`（Git 凭据、连接器）→ `capability`（规则、技能、MCP）→ `env`（工作区、通知、桌宠、数据）→ `admin`（用户、邀请码、Root，`adminOnly: true`）。

**每个 id 只出现一次**——这是设计 §11 验收第 2 条。

- [ ] **Step 3: 路由改造**

`parseHash` 增加 `^\/profile(?:\/([^/?#]+))?` 分支，缺省 `tab = 'model'`。保留 `settings` 解析但重定向到 `profile`，避免旧书签 404。`isOverlay` 移除 `settings`。

- [ ] **Step 4: 构建与手动核对**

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
- Create: `LubanAgentWebHost/web/src/lib/usage.ts`（若无则新建，有则扩）
- Modify: `LubanAgentWebHost/web/src/pages/Profile/tabs.ts`

**Interfaces:**
- Consumes: `GET session/UsageTrend`、`GET session/UsageByModel`、既有 `UsageOverview`
- Produces: `TrendChart` 组件，props `{ points: { label: string; value: number }[]; mode: 'line' | 'bar' }`

- [ ] **Step 1: 写 TrendChart**

手写 SVG：`<svg viewBox>` + `<polyline>`（折线）/ `<rect>`（柱状），颜色用 `var(--accent, currentColor)` 等既有主题变量，**不引入任何图表库**。空数据时渲染「暂无数据」而非空屏（设计 §11 验收第 7 条）。宽度用 `viewBox` + `preserveAspectRatio` 自适应容器。

- [ ] **Step 2: 写 UsageTab**

上方两张图（近 30 天趋势、按模型分布）+ 下方既有会话列表。账号信息块复用现有 `account` 页签内容。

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
- Move: 三个 Tab 文件到 `pages/Profile/tabs/`（或就地保留并改导入路径，实施时二选一，不要两处并存）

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
- Modify: `LubanAgentWebHost/web/src/pages/Profile/index.tsx`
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
Skill / Rule 文件后端与 Settings VM 相关测试预计失败——因为存储从文件改为表，逐个改到通过。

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
| D11 | `DatabaseConfigReader` 替换持久化，不改 framework | Task 3 |
| D12 | 入库后删除目录文件 + 停目录扫描 | Task 4 Step 3 第四阶段、Task 12 Step 2 |

**D12 的「停目录扫描」需要特别注意**：`SkillRegistry` / `RuleEngine` / `MCPRegistry` 现在同时读目录和配置两路。迁移完成后要确认没有任何路径再走目录分支，否则条目会重复（设计 §11 验收第 9 条）。验证方式是迁移后重启服务，比较三个列表条数与归档清单。

---

## Verification

全部任务完成后，按设计 §11 逐条验证。不可跳过的四条（前三条无需运行即可自查，第四条必须实跑）：

1. 全局搜索「设置」入口，只剩个人中心一个（Task 11 Step 3 的检索命令）。
2. 侧栏任意条目全页只出现一次（Task 7 Step 2 的 tabs 数组）。
3. 普通用户请求 `capability/rule/read?id=<他人私有>` 返回 403/404（Task 5 的测试）。
4. `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj` 全绿，且迁移后重启服务列表无重复条目（Task 12 Step 1–2）。

**未运行时不得声称通过。** 环境缺失导致的失败须标明「环境原因」。