# Agent 管理（实体 · 对话创建 · 分组与用量）实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**工作目录：** 所有路径相对产品仓库 `luban-agent/`（构建/测试/提交都在该目录下执行；`web/` 指 `LubanAgentWebHost/web/`）。

**Goal:** 在 Web 端新增「Agent 管理」整页：可分组、可命名、可由对话创建的一等 Agent，能关联能力、从 Agent 开会话，并按会话统计使用次数与 token。

**Architecture:** 新增 `ai_agent` / `ai_agent_draft` 两张表与会话列 `ai_session.AgentId`；Agent 定义通过 `AgentRunRequest.SystemPrompt` 在 Web 端注入，不改框架；创建对话走独立的非流式草稿接口（不建隐藏工作区）；前端是一个自有左栏的整页（复用 `SideResizer` 与 `.home-body` 结构）。

**Tech Stack:** .NET 10、SqlSugarCore 5.1.4.222、SAEA.MVC、SolidJS + Vite、MSTest（`LubanAgent.Tests`）。

**Spec:** `docs/superpowers/specs/2026-12-13-agent-management-design.md`（实现前先读一遍；视觉稿 `docs/superpowers/specs/2026-12-13-agent-management-mockup.html`）

## Global Constraints

- 目标框架 net10.0；**不新增 NuGet / npm 依赖**；不改 `luban-framework` 源码、不升包版本。需要框架能力时停下来报告，不自行扩框架。
- 测试框架 MSTest；**测试不得触发 `LuBanOrm` 静态初始化**（仓储用接口假件、逻辑抽纯函数），跑法：`dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~<类名>"`。
- 代码注释用中文；注释不写设计文档编号；跨文件引用写「文件名 + 主题」。
- 新增界面文案必须同步 `LubanAgentWebHost/web/src/i18n/locales/` 的 **14 个**语言包（zh-CN + 13），否则 `npm run i18n:check` / 构建失败。
- Agent 会话只允许 `Normal` 工作区；`LlmWiki` 必须被拦。
- 共享 Agent 不套用作者的 `DefaultWorkspaceId` 与 `Provider/ModelName`。
- 草稿模型输出解析失败不得抛 500：降级为纯文本回复并保留上一版草稿。
- 提交信息中文 + conventional 前缀（`feat:` / `fix:` / `test:`）。

## Review Focus

1. 模型返回带解释文字 / 代码围栏 / 非法 JSON 时，草稿卡不能崩、旧草稿不能丢。（Task 1）
2. 共享 Agent 指向作者的默认项目或本地没有的供应商时，他人开会话不能越权、也不能起不来。（Task 3 + Task 5）
3. Agent 软删后同名重建：查重不得把已删行算进去。（Task 4 的仓储契约 + Task 5 的查重调用）
4. 绕过前端直接调 `startSession` 或在知识库会话里绑 Agent 时，检索硬约束不能被顶掉。（Task 2 + Task 3）
5. 旧数据库升级：新表/新列缺失不能让启动失败，也不能 `no such column`。（Task 4 实现 + Task 11 用旧库冒烟）

---

## File Structure

**后端（LubanAgentCore）**

| 文件 | 责任 |
|---|---|
| `Models/AgentDraft.cs` | 草稿数据、目录快照、解析结果（纯数据） |
| `Services/Agents/AgentDraftParser.cs` | 模型输出 → 草稿（解析 / 合并 / 裁剪 / 告警） |
| `Services/Agents/AgentPromptComposer.cs` | 基础人设 / Agent 角色 / 桌宠 / 待办的固定拼装顺序 |
| `Services/Agents/AgentSessionTarget.cs` | 谁在用、用哪个项目、套不套默认模型（纯规则） |
| `Entities/DbAgent.cs` | `DbAgent` + `DbAgentDraft` 实体 |
| `Repositories/ManagedAgentRepository.cs` | `IManagedAgentRepository` + SqlSugar 实现（含用量聚合、最近会话） |
| `Repositories/ManagedAgentDraftRepository.cs` | `IManagedAgentDraftRepository` + 实现 |
| `Services/Management/AgentManagementService.cs` | CRUD / 可见性 / 发布 / 复制 / 分组 / 详情 |
| `Services/Management/AgentCatalogService.cs` | 技能 / MCP / 连接器目录（全局 + 工作区） |
| `Services/Agents/AgentDraftService.cs` | 草稿对话编排（模型缝、消息持久化、finish） |
| `Infrastructure/DatabaseInitializer.cs` | 建表 + 补列（幂等） |
| `Hosting/AgentHostBuilder.cs` | 注册仓储与服务 |

**后端（LubanAgentWebHost）**

| 文件 | 责任 |
|---|---|
| `Models/AgentContracts.cs` | 请求 / 响应 DTO |
| `Controllers/AgentsController.cs` | `/agents/*` |
| `Controllers/AgentDraftController.cs` | `/agentDraft/*` |
| `Services/WebAgentManagementService.cs` | 鉴权、项目解析、开会话、管理员判定 |
| `Services/WebAgentDraftService.cs` | 草稿接口的模型实现与响应映射 |
| `Services/WebAgentService.cs` | **改**：每轮拼装 Agent 角色块 |

**前端**

| 文件 | 责任 |
|---|---|
| `web/src/lib/types.ts` | Agent 相关类型 |
| `web/src/lib/agents.ts` | API 封装 |
| `web/src/lib/agentPanel.ts` | Agent 列表宽度 / 收起（独立于项目栏） |
| `web/src/lib/router.ts` | `#/agents`、`#/agents/new`、`#/agents/a/<id>` |
| `web/src/App.tsx` | 新视图的 `Match` |
| `web/src/lib/documentTitle.ts` | 标题 |
| `web/src/components/ProjectSidebar.tsx` | 左栏入口 |
| `web/src/components/Icons.tsx` | `agents` 图标 |
| `web/src/pages/Agents.tsx` | 页面壳（左栏 + 右栏） |
| `web/src/pages/agents/AgentFields.tsx` | 字段编辑器（草稿卡与编辑表单共用） |
| `web/src/pages/agents/AgentDetail.tsx` | 详情 |
| `web/src/pages/agents/AgentDraftView.tsx` | 对话创建 |
| `web/src/styles.css` | `.agents-*` 与窄屏 |

**测试**

`LubanAgent.Tests/AgentDraftParserUnitTest.cs`、`AgentPromptComposerUnitTest.cs`、`AgentSessionTargetUnitTest.cs`、`AgentManagementServiceUnitTest.cs`、`AgentCatalogServiceUnitTest.cs`、`AgentDraftServiceUnitTest.cs`。

---

### Task 1: 草稿数据与解析器

**Files:**
- Create: `LubanAgentCore/Models/AgentDraft.cs`
- Create: `LubanAgentCore/Services/Agents/AgentDraftParser.cs`
- Test: `LubanAgent.Tests/AgentDraftParserUnitTest.cs`

**Interfaces:**
- Produces:
  - `public sealed record AgentDraftData(string Name, string GroupName, string Description, string Definition, string? Provider, string? ModelName, string? DefaultWorkspaceId, IReadOnlyList<string> SkillKeys, IReadOnlyList<string> McpKeys, IReadOnlyList<string> ConnectorKeys)`，静态 `AgentDraftData.Empty`。
  - `public sealed record AgentDraftCatalog(IReadOnlyList<string> SkillKeys, IReadOnlyList<string> McpKeys, IReadOnlyList<string> ConnectorKeys, IReadOnlyList<string> WorkspaceIds)`。
  - `public sealed record AgentDraftTurn(string Reply, AgentDraftData Draft, IReadOnlyList<string> Warnings)`。
  - `public static AgentDraftTurn AgentDraftParser.Parse(string raw, AgentDraftData previous, AgentDraftCatalog catalog)`；常量 `MaxDefinitionLength = 8000`、`MaxNameLength = 64`、`MaxDescriptionLength = 200`。

- [ ] **Step 1: 写失败测试**

```csharp
using LubanAgentCore.Models;
using LubanAgentCore.Services.Agents;

namespace LubanAgent.Tests;

[TestClass]
public class AgentDraftParserUnitTest
{
    private static AgentDraftCatalog Catalog() =>
        new(["code-review"], ["gitlab-mcp"], ["yunxiao"], ["ws-1"]);

    [TestMethod]
    public void Parse_带解释文字与围栏_仍解析并合并()
    {
        const string raw = "好的：\n```json\n{\"reply\":\"已起草\",\"draft\":{\"name\":\"发布巡检\",\"definition\":\"盯发布\"}}\n```";
        var turn = AgentDraftParser.Parse(raw, AgentDraftData.Empty, Catalog());

        Assert.AreEqual("已起草", turn.Reply);
        Assert.AreEqual("发布巡检", turn.Draft.Name);
        Assert.AreEqual("盯发布", turn.Draft.Definition);
    }

    [TestMethod]
    public void Parse_非法JSON_保留旧草稿并告警()
    {
        var previous = AgentDraftData.Empty with { Name = "旧名" };
        var turn = AgentDraftParser.Parse("这不是 JSON", previous, Catalog());

        Assert.AreEqual("旧名", turn.Draft.Name);
        Assert.AreEqual("这不是 JSON", turn.Reply);
        Assert.IsTrue(turn.Warnings.Count > 0);
    }

    [TestMethod]
    public void Parse_未知能力key_丢弃并告警()
    {
        const string raw = "{\"reply\":\"ok\",\"draft\":{\"skillKeys\":[\"code-review\",\"不存在\"]}}";
        var turn = AgentDraftParser.Parse(raw, AgentDraftData.Empty, Catalog());

        CollectionAssert.AreEqual(new[] { "code-review" }, turn.Draft.SkillKeys.ToArray());
        Assert.IsTrue(turn.Warnings.Count > 0);
    }

    [TestMethod]
    public void Parse_缺字段沿用上一版_空数组清空能力()
    {
        var previous = AgentDraftData.Empty with { Description = "旧描述", SkillKeys = ["code-review"] };
        var turn = AgentDraftParser.Parse("{\"reply\":\"ok\",\"draft\":{\"skillKeys\":[]}}", previous, Catalog());

        Assert.AreEqual("旧描述", turn.Draft.Description);
        Assert.AreEqual(0, turn.Draft.SkillKeys.Count);
    }

    [TestMethod]
    public void Parse_无围栏但前后有解释文字_截取JSON对象()
    {
        const string raw = "我先说明一下：{\"reply\":\"ok\",\"draft\":{\"name\":\"巡检\"}} 以上是草稿。";
        var turn = AgentDraftParser.Parse(raw, AgentDraftData.Empty, Catalog());

        Assert.AreEqual("巡检", turn.Draft.Name);
    }

    [TestMethod]
    public void Parse_超长定义_截断到上限()
    {
        var raw = "{\"reply\":\"ok\",\"draft\":{\"definition\":\"" + new string('a', 9000) + "\"}}";
        var turn = AgentDraftParser.Parse(raw, AgentDraftData.Empty, Catalog());

        Assert.AreEqual(AgentDraftParser.MaxDefinitionLength, turn.Draft.Definition.Length);
    }
}
```

- [ ] **Step 2: 跑测试确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~AgentDraftParserUnitTest"`
Expected: 编译失败（`AgentDraftParser` / `AgentDraftData` 不存在）。

- [ ] **Step 3: 实现解析器**

要点：先 `Trim`，若以 ``` 开头则剥掉首行围栏与结尾围栏（用 `IndexOf("```")` 两次定位，不依赖语言标记）；剥完仍解析失败时，再尝试截取首个 `{` 到最后一个 `}` 之间的子串。两轮都失败 → `new AgentDraftTurn(raw.Trim(), previous, ["草稿解析失败"])`。成功则逐字段合并：`reply` 缺失用空串；草稿字段为 `null`/缺失沿用 `previous`；数组字段存在即覆盖（空数组合法）。合并后按 `catalog` 过滤三个 key 数组（丢弃项写入 warnings），`DefaultWorkspaceId` 不在 `catalog.WorkspaceIds` 时置 null 并告警；名称/分组/描述/定义按上限截断（截断也写告警，避免静默）。

- [ ] **Step 4: 跑测试确认通过**

Run: 同 Step 2。Expected: PASS（5 个）。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentCore/Models/AgentDraft.cs LubanAgentCore/Services/Agents/AgentDraftParser.cs LubanAgent.Tests/AgentDraftParserUnitTest.cs
git commit -m "feat: 增加 Agent 草稿数据与解析器"
```

---

### Task 2: 系统提示词拼装顺序

**Files:**
- Create: `LubanAgentCore/Services/Agents/AgentPromptComposer.cs`
- Test: `LubanAgent.Tests/AgentPromptComposerUnitTest.cs`

**Interfaces:**
- Produces: `public static string? AgentPromptComposer.Compose(string? userSystem, string? petSection, string? todoDirective, string? agentName, string? agentDefinition, bool allowAgent)`。
- 约定：全部为空且不需要追加时返回 `null`（沿用 Profile 默认人设）；追加顺序固定为 `基础 → ## 你的角色（Agent：{name}） → 桌宠 → 待办`；`allowAgent=false` 时完全忽略 Agent 参数。

- [ ] **Step 1: 写失败测试**

```csharp
using LubanAgentCore.Services.Agents;

namespace LubanAgent.Tests;

[TestClass]
public class AgentPromptComposerUnitTest
{
    [TestMethod]
    public void Compose_固定顺序_基础到角色到桌宠到待办()
    {
        var text = AgentPromptComposer.Compose("BASE", "PET", "TODO", "发布巡检", "盯发布", true)!;

        var role = text.IndexOf("## 你的角色（Agent：发布巡检）", StringComparison.Ordinal);
        Assert.IsTrue(text.IndexOf("BASE", StringComparison.Ordinal) < role);
        Assert.IsTrue(role < text.IndexOf("PET", StringComparison.Ordinal));
        Assert.IsTrue(text.IndexOf("PET", StringComparison.Ordinal) < text.IndexOf("TODO", StringComparison.Ordinal));
        StringAssert.Contains(text, "盯发布");
    }

    [TestMethod]
    public void Compose_什么都不追加_返回null()
        => Assert.IsNull(AgentPromptComposer.Compose(null, null, null, null, null, true));

    [TestMethod]
    public void Compose_不允许Agent时忽略角色块()
    {
        var text = AgentPromptComposer.Compose("BASE", null, null, "发布巡检", "盯发布", false)!;

        Assert.AreEqual("BASE", text);
    }

    [TestMethod]
    public void Compose_有Agent但无基础人设_用默认人设打底()
    {
        var text = AgentPromptComposer.Compose(null, null, null, "A", "D", true)!;

        StringAssert.Contains(text, "你是一个智能助手");
        StringAssert.Contains(text, "## 你的角色（Agent：A）");
    }
}
```

- [ ] **Step 2: 跑测试确认失败**
- [ ] **Step 3: 实现 `Compose`**

用 `new NormalAgentProfile().SystemPrompt` 作为基础人设兜底（与 `WebAgentService.ChatAsync` 现有分支一致）；段与段之间统一 `\n\n`。`allowAgent && !string.IsNullOrWhiteSpace(agentDefinition)` 时才追加角色块，名称取 `agentName` 或空串。
- [ ] **Step 4: 跑测试确认通过**
- [ ] **Step 5: 提交**

```bash
git commit -m "feat: 增加 Agent 系统提示词拼装"
```

---

### Task 3: 会话目标解析

**Files:**
- Create: `LubanAgentCore/Services/Agents/AgentSessionTarget.cs`
- Test: `LubanAgent.Tests/AgentSessionTargetUnitTest.cs`

**Interfaces:**
- Produces:
  - `public sealed record AgentWorkspaceRef(string WorkspaceId, string Type, string Name = "", string RootPath = "")`。
  - `public sealed record AgentSessionTarget(string? WorkspaceId, bool ApplyDefaultModel, string? ErrorCode)`。
  - `public static AgentSessionTarget AgentSessionTarget.Resolve(bool callerIsOwner, AgentWorkspaceRef? requested, AgentWorkspaceRef? agentDefault)`；错误码常量 `WorkspaceRequired = "workspace_required"`、`WorkspaceLlmWiki = "workspace_llm_wiki"`。
  - `public interface IAgentWorkspaceLookup`：`Task<AgentWorkspaceRef?> GetAsync(string userId, string workspaceId)`、`Task<IReadOnlyList<AgentWorkspaceRef>> ListAsync(string userId)`（Task 8 用 `IWorkspaceManagementService` + 工作区仓储实现）。与 `AgentSessionTarget.cs` 同文件。

规则：显式 `requested` 优先；任何选中的工作区 `Type == WorkspaceTypes.LlmWiki` → `workspace_llm_wiki`；无显式时只有 owner 能用 `agentDefault`（也必须非 LlmWiki），否则 `workspace_required`；`ApplyDefaultModel = callerIsOwner`。

- [ ] **Step 1: 写失败测试**

```csharp
using LubanAgentCore.Models;
using LubanAgentCore.Services.Agents;

namespace LubanAgent.Tests;

[TestClass]
public class AgentSessionTargetUnitTest
{
    [TestMethod]
    public void Resolve_显式普通项目_优先于默认()
    {
        var target = AgentSessionTarget.Resolve(true,
            new AgentWorkspaceRef("w-explicit", WorkspaceTypes.Normal),
            new AgentWorkspaceRef("w-default", WorkspaceTypes.Normal));

        Assert.AreEqual("w-explicit", target.WorkspaceId);
        Assert.IsTrue(target.ApplyDefaultModel);
        Assert.IsNull(target.ErrorCode);
    }

    [TestMethod]
    public void Resolve_作者无显式_用默认项目()
    {
        var target = AgentSessionTarget.Resolve(true, null,
            new AgentWorkspaceRef("w-default", WorkspaceTypes.Normal));

        Assert.AreEqual("w-default", target.WorkspaceId);
    }

    [TestMethod]
    public void Resolve_非作者_默认项目不适用()
    {
        var target = AgentSessionTarget.Resolve(false, null,
            new AgentWorkspaceRef("w-default", WorkspaceTypes.Normal));

        Assert.IsNull(target.WorkspaceId);
        Assert.AreEqual(AgentSessionTarget.WorkspaceRequired, target.ErrorCode);
        Assert.IsFalse(target.ApplyDefaultModel);
    }

    [TestMethod]
    public void Resolve_知识库项目_直接拒绝()
    {
        var target = AgentSessionTarget.Resolve(true,
            new AgentWorkspaceRef("w-wiki", WorkspaceTypes.LlmWiki), null);

        Assert.AreEqual(AgentSessionTarget.WorkspaceLlmWiki, target.ErrorCode);
    }
}
```

- [ ] **Step 2: 跑测试确认失败**
- [ ] **Step 3: 实现 `Resolve`**（按上面规则，纯计算）
- [ ] **Step 4: 跑测试确认通过**
- [ ] **Step 5: 提交**

```bash
git commit -m "feat: 增加 Agent 会话目标解析"
```

---

### Task 4: 实体、建表/补列与仓储

**Files:**
- Modify: `LubanAgentCore/Entities/DbSession.cs`
- Create: `LubanAgentCore/Entities/DbAgent.cs`
- Create: `LubanAgentCore/Repositories/ManagedAgentRepository.cs`
- Create: `LubanAgentCore/Repositories/ManagedAgentDraftRepository.cs`
- Modify: `LubanAgentCore/Infrastructure/DatabaseInitializer.cs`
- Modify: `LubanAgentCore/Hosting/AgentHostBuilder.cs`

**Interfaces:**
- Produces:
  - `DbAgent`：`AgentId`（唯一）、`UserId`、`GroupName`（空串=未分组）、`Name`、`Description`、`Definition`、`SkillKeys`/`McpKeys`/`ConnectorKeys`（text，JSON 数组）、`DefaultWorkspaceId`、`Provider`、`ModelName`、`Visibility`、`PublishedAt`、`SortOrder`；继承 `EntityBase`。
  - `DbAgentDraft`：`DraftId`、`UserId`、`Messages`（text）、`Draft`（text）、`TotalTokens`。
  - `DbSession.AgentId`（`string?`，64，可空）。
  - `public interface IManagedAgentRepository`：`ListVisibleAsync(userId)`、`GetAsync(agentId)`、`IsNameTakenAsync(userId, groupName, name, excludeAgentId)`、`InsertAsync`、`UpdateAsync`、`LogicDeleteAsync(agentId, userId)`、`RenameGroupAsync(userId, from, to)`、`GetUsageAsync(agentIds)`、`GetRecentSessionsAsync(agentId, userId, limit)`、`GetOwnerNamesAsync(userIds)`。
  - `public interface IManagedAgentDraftRepository`：`GetAsync(draftId, userId)`、`InsertAsync`、`UpdateAsync`、`DeleteAsync(draftId, userId)`、`DeleteExpiredAsync(userId, before)`。
  - `SessionRepository` 新增 `Task<bool> SetAgentIdAsync(string sessionId, string userId, string? agentId)`（照 `UpdateModelAsync` 的 `UpdateAsync` 写法）。

**注意命名冲突：** `LubanAgentCore/Repositories/AgentRepository.cs` 已有通用基类 `AgentRepository<TEntity>`，**不要复用或覆盖该文件**。新仓储命名为 `ManagedAgentRepository : AgentRepository<DbAgent>, IManagedAgentRepository`、`ManagedAgentDraftRepository : AgentRepository<DbAgentDraft>, IManagedAgentDraftRepository`。

- [ ] **Step 1: 加实体与列**

`DbAgent` 用 `[SugarTable("ai_agent", "AI Agent")]`；`AgentId` 照 `DbSession.SessionId` 写 `UniqueGroupNameList = new[] { "agent_id_unique" }`；text 列用 `ColumnDataType = "text"`。`DbSession` 在 `ContextTier` 后追加 `AgentId`。

- [ ] **Step 2: 初始化器补表与列**

在 `DatabaseInitializer.Initialize()` 的 `EnsureSettingTables();` 之后调用 `EnsureAgentTables();`；新增私有方法：

```csharp
private static void EnsureAgentTables()
{
    try { new ManagedAgentRepository().Context.CodeFirst.InitTables<DbAgent, DbAgentDraft>(); }
    catch (Exception ex) { Logger.Error("创建 Agent 表失败", ex); }
}
```

在 `EnsureSessionColumns()` 内追加 `EnsureColumn(context, table, existing, names, nameof(DbSession.AgentId), "TEXT NULL");`。

- [ ] **Step 3: 写仓储接口与实现**

`ManagedAgentRepository` 继承现有基类 `AgentRepository<DbAgent>`（`GetFirstAsync`、`Context.Updateable` 都能直接用），只实现 `IManagedAgentRepository`。`IsNameTakenAsync` 的谓词必须 `!a.IsDelete`；`GetUsageAsync` 用 SqlSugar 联表聚合：`Queryable<DbSession, DbSessionMessage>((s, m) => new JoinQueryInfos(JoinType.Left, s.SessionId == m.SessionId))`，按 `s.AgentId` 分组，`SqlFunc.AggregateCount(s.SessionId)` 得会话数、`SqlFunc.AggregateSum(s.TotalTokens)` 得 token、`SqlFunc.AggregateCount(m.Id)` 得轮次，并在 `Where` 里限定 `m.Role == "user"` 的计数口径（先例：`SessionRepository.GetSummaryCountsAsync` 的 `SqlFunc.AggregateCount` 用法）。`GetRecentSessionsAsync` 返回 `AgentSessionRow(SessionId, Title, UpdateTime, TotalTokens)`。仓储层声明两个结果 record：`public sealed record AgentUsageRow(string AgentId, int Sessions, int Turns, long Tokens)`、`public sealed record AgentSessionRow(string SessionId, string? Title, DateTime? UpdatedAt, int TotalTokens)`。

- [ ] **Step 4: 注册**

`AgentHostBuilder` 里 `services.AddSingleton<ManagedAgentRepository>();`、`AddSingleton<ManagedAgentDraftRepository>();` 并 `AddSingleton<IManagedAgentRepository>(sp => sp.GetRequiredService<ManagedAgentRepository>());`（草稿同理）。

- [ ] **Step 5: 构建**

Run: `dotnet build LubanAgent.slnx`
Expected: 成功，无警告升级为错误。

- [ ] **Step 6: 提交**

```bash
git commit -m "feat: 增加 Agent 实体、建表与仓储"
```

---

### Task 5: Agent 管理服务

**Files:**
- Create: `LubanAgentCore/Services/Management/Models/AgentModels.cs`
- Create: `LubanAgentCore/Services/Management/IAgentCatalogService.cs`（`AgentCatalog` + 接口）
- Create: `LubanAgentCore/Services/Management/IAgentManagementService.cs`
- Create: `LubanAgentCore/Services/Management/AgentManagementService.cs`
- Create: `LubanAgentCore/Services/Agents/IAgentModelLookup.cs`
- Test: `LubanAgent.Tests/AgentManagementServiceUnitTest.cs`

**Interfaces:**
- Produces:
  - `AgentUsage(int Turns, int Sessions, long Tokens)`；`AgentCapability(string Key, string Name, string State)`（State：`enabled`/`disabled`/`missing`/`author-only`）。
  - `AgentSummary(string AgentId, string Name, string GroupName, string Description, string Visibility, bool IsOwner, string? OwnerName, AgentUsage Usage)`。
  - `AgentSessionRef(string SessionId, string Title, DateTime? UpdatedAt, int TotalTokens)`。
  - `AgentDetail(AgentSummary Summary, string Definition, string? Provider, string? ModelName, string? DefaultWorkspaceId, IReadOnlyList<AgentCapability> Skills, IReadOnlyList<AgentCapability> Mcps, IReadOnlyList<AgentCapability> Connectors, IReadOnlyList<AgentSessionRef> RecentSessions)`。
  - `SaveAgentCommand(string? AgentId, string Name, string GroupName, string Description, string Definition, string? Provider, string? ModelName, string? DefaultWorkspaceId, IReadOnlyList<string> SkillKeys, IReadOnlyList<string> McpKeys, IReadOnlyList<string> ConnectorKeys)`；`SaveAgentResult(string AgentId, IReadOnlyList<string> Warnings)`。
  - `public sealed class AgentNameConflictException : Exception`。
  - `public sealed record AgentCatalog(IReadOnlyList<AgentCapability> Skills, IReadOnlyList<AgentCapability> Mcps, IReadOnlyList<AgentCapability> Connectors)` 与 `public interface IAgentCatalogService { Task<AgentCatalog> GetAsync(string? workspaceRoot, CancellationToken ct = default); }`（Task 6 只提供实现）。
  - `IAgentManagementService`：`ListAsync(userId)`、`GetDetailAsync(userId, agentId)`、`SaveAsync(userId, command)`、`DeleteAsync(userId, agentId, isAdmin)`、`SetPublishedAsync(userId, agentId, shared, isAdmin)`、`CopyAsync(userId, agentId)`、`RenameGroupAsync(userId, from, to)`。
  - 新增两个小缝：`IAgentWorkspaceLookup`（Task 3 定义）与 `IAgentModelLookup { Task<bool> ExistsAsync(string? provider, string? modelName); }`（供复制 / 保存时校验默认值与清空不可用项）。

- [ ] **Step 1: 写失败测试（假仓储）**

```csharp
using LubanAgentCore.Entities;
using LubanAgentCore.Repositories;
using LubanAgentCore.Services.Agents;
using LubanAgentCore.Services.Management;
using LubanAgentCore.Services.Management.Models;

namespace LubanAgent.Tests;

[TestClass]
public class AgentManagementServiceUnitTest
{
    private static AgentManagementService Create(FakeRepo repo) =>
        new(repo, FakeCatalog.Empty, new FakeWorkspaceLookup(), new FakeModelLookup());

    [TestMethod]
    public async Task Save_同名_抛冲突()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent { AgentId = "a1", UserId = "u1", Name = "发布巡检", GroupName = "" });
        var svc = Create(repo);

        await Assert.ThrowsExactlyAsync<AgentNameConflictException>(() =>
            svc.SaveAsync("u1", new SaveAgentCommand(null, "发布巡检", "", "", "定义", null, null, null, [], [], [])));
    }

    [TestMethod]
    public async Task List_只含自己的与共享的()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent { AgentId = "mine", UserId = "u1", Name = "我的" });
        repo.Rows.Add(new DbAgent { AgentId = "shared", UserId = "u2", Name = "共享", Visibility = "shared" });
        repo.Rows.Add(new DbAgent { AgentId = "private", UserId = "u2", Name = "他人私有" });

        var list = await Create(repo).ListAsync("u1");

        CollectionAssert.AreEquivalent(new[] { "mine", "shared" }, list.Select(x => x.AgentId).ToArray());
        Assert.IsFalse(list.Single(x => x.AgentId == "shared").IsOwner);
    }

    [TestMethod]
    public async Task Copy_清空不可用的项目与模型并追加副本序号()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent
        {
            AgentId = "a1", UserId = "u2", Name = "共享", Visibility = "shared",
            DefaultWorkspaceId = "w-other", Provider = "p-local", ModelName = "m-local"
        });
        repo.Rows.Add(new DbAgent { AgentId = "a2", UserId = "u1", Name = "共享 副本" });
        var svc = Create(repo);

        var copy = await svc.CopyAsync("u1", "a1");

        Assert.AreEqual("共享 副本 2", copy!.Name);
        Assert.IsNull(repo.Rows.Single(x => x.AgentId == copy.AgentId).DefaultWorkspaceId);
        Assert.IsNull(repo.Rows.Single(x => x.AgentId == copy.AgentId).ModelName);
    }

    [TestMethod]
    public async Task Publish_非作者的私有_不可见()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent { AgentId = "a1", UserId = "u1", Name = "x" });

        Assert.IsNull(await Create(repo).SetPublishedAsync("u2", "a1", true, false));
        Assert.IsNull(await Create(repo).SetPublishedAsync("u2", "a1", true, true), "管理员也不能替别人发布私有 Agent");
    }
}
```

（同文件补 `FakeRepo : IManagedAgentRepository`、`FakeWorkspaceLookup : IAgentWorkspaceLookup`、`FakeModelLookup : IAgentModelLookup`、`FakeCatalog : IAgentCatalogService`：`FakeWorkspaceLookup` 只认 `w-own`，`FakeModelLookup` 只认 `p-own/m-own`，`FakeCatalog` 返回空目录。）

- [ ] **Step 2: 跑测试确认失败**
- [ ] **Step 3: 实现服务**

规则按 spec §5.5：`Save` 新建时 `SortOrder = 同组最大值 + 1`；更新只允许 owner；`DefaultWorkspaceId` 非空时必须能通过 `IAgentWorkspaceLookup.GetAsync(userId, …)` 取到（取不到抛 `ArgumentException`）；未知能力 key 由目录校验后丢弃并写入 `Warnings`；`Visibility` 默认 `private`；`SetPublishedAsync` 发布只允许 owner，取消发布允许 owner 或管理员；`Copy` 生成 `Visibility=private`、`GroupName=""`、同名追加 `副本 N`；复制时用两个 lookup 清空不可用的 `DefaultWorkspaceId` / `Provider+ModelName`。`GetDetailAsync` 对他人私有返回 `null`；用量里 `IsOwner` 与 `Visibility` 决定展示（共享的合计全站、会话列表只查本人）。

构造依赖：`IManagedAgentRepository`、`IAgentCatalogService`、`IAgentWorkspaceLookup`、`IAgentModelLookup`。分组重命名与删除都走 `RenameGroupAsync(userId, from, to)`（删除 = `to` 传空串，成员落到未分组）。详情里的能力状态用「当前查看者的目录」判定：存了但查看者目录里没有、且查看者不是作者 → `author-only`；目录里有但条目停用 → `disabled`；目录里没有且是作者 → `missing`。

- [ ] **Step 4: 跑测试确认通过**
- [ ] **Step 5: 提交**

```bash
git commit -m "feat: 增加 Agent 管理服务"
```

---

### Task 6: 能力目录服务

**Files:**
- Create: `LubanAgentCore/Services/Management/AgentCatalogService.cs`
- Test: `LubanAgent.Tests/AgentCatalogServiceUnitTest.cs`

**Interfaces:**
- Consumes: `IAgentCatalogService` / `AgentCatalog` / `AgentCapability`（Task 5 定义）。
- Produces: `public sealed class AgentCatalogService(ISkillManagementService skills, IMcpManagementService mcps, IConnectorManagementService connectors) : IAgentCatalogService`。
- 依赖：`ISkillManagementService.ListAsync(workspaceRoot)`、`IMcpManagementService.ListAsync(workspaceRoot)`、`IConnectorManagementService.ListAsync(workspaceRoot)`。

- [ ] **Step 1: 写失败测试**

用三个假管理服务返回固定条目，断言：`workspaceRoot=null` 时只调全局（假件记录入参）；传入根时三条都带根；`ConnectorStatus.State` 映射到 `enabled`/`disabled`。

- [ ] **Step 2: 跑测试确认失败**
- [ ] **Step 3: 实现**

Skill 的 key 用 `SkillListItem.Id`，名称用 `SkillListItem.Name`；MCP 用 `McpInfo.Name`；连接器用 `ConnectorStatus.Name`。状态映射固定为：
- Skill：`IsEnabled ? "enabled" : "disabled"`。
- MCP：`IsEnabled && IsConnected ? "enabled" : "disabled"`。
- Connector：`State == ConnectorState.Enabled ? "enabled" : "disabled"`。
`workspaceRoot=null` 时把 null 原样传给三个管理服务（它们的契约就是「只合并全局与 config」），不要自己拼全局路径。
- [ ] **Step 4: 跑测试确认通过**
- [ ] **Step 5: 提交**

```bash
git commit -m "feat: 增加 Agent 能力目录服务"
```

---

### Task 7: 草稿对话服务

**Files:**
- Create: `LubanAgentCore/Services/Agents/AgentDraftService.cs`
- Test: `LubanAgent.Tests/AgentDraftServiceUnitTest.cs`

**Interfaces:**
- Produces:
  - `public sealed record AgentDraftMessage(string Role, string Content)`；`AgentDraftCompletion(string Text, int Tokens)`。
  - `public interface IAgentDraftModel { Task<AgentDraftCompletion> CompleteAsync(string systemPrompt, IReadOnlyList<AgentDraftMessage> messages, CancellationToken ct = default); }`。
  - `public interface IAgentDraftService`：`StartAsync(userId)` → `AgentDraftStart(DraftId, Reply, Draft)`；`ChatAsync(userId, draftId, message)` → `AgentDraftTurn`；`FinishAsync(userId, draftId)` → `SaveAgentResult?`。
  - 异常：`AgentDraftNotFoundException`、`AgentDraftIncompleteException`（消息面向用户）。
  - 构造依赖：`IManagedAgentDraftRepository`、`IAgentDraftModel`、`IAgentCatalogService`、`IAgentManagementService`、`IAgentWorkspaceLookup`（草稿里的默认项目要换算成工作区根，才能取该作用域的目录；附给模型的可选项目清单也来自这里，并过滤 `LlmWiki`）。

- [ ] **Step 1: 写失败测试**

用假 `IManagedAgentDraftRepository`、假 `IAgentDraftModel`（返回固定 JSON）、假 `IAgentCatalogService`、真实 `AgentDraftParser`，覆盖：`StartAsync` 不调模型且返回固定开场白；`ChatAsync` 追加 user/assistant 消息并累计 token；`FinishAsync` 名称/定义为空抛 `AgentDraftIncompleteException` 且草稿未删；成功时调用管理服务保存并删除草稿。

- [ ] **Step 2: 跑测试确认失败**
- [ ] **Step 3: 实现**

`StartAsync` 生成 `DraftId = Guid.NewGuid().ToString("N")`，写一行空草稿；系统指令固定在服务端（澄清优先、只输出 JSON、只从目录取值、`definition` 不超过 4000 字）。`ChatAsync` 先 `DeleteExpiredAsync(userId, DateTime.Now.AddDays(-7))`，载入草稿、追加用户消息、调用模型、用 `AgentDraftParser.Parse` 合并、把 assistant 原文与草稿落库、累加 `TotalTokens`；上下文只保留最近 40 条且总字符不超过 24k。`FinishAsync` 用 `SaveAsync`（`AgentId=null`）落库后删除草稿；`AgentDraftIncompleteException` 不清草稿。
- [ ] **Step 4: 跑测试确认通过**
- [ ] **Step 5: 提交**

```bash
git commit -m "feat: 增加 Agent 草稿对话服务"
```

---

### Task 8: WebHost 接口与提示词接线

**Files:**
- Create: `LubanAgentWebHost/Models/AgentContracts.cs`
- Create: `LubanAgentWebHost/Controllers/AgentsController.cs`
- Create: `LubanAgentWebHost/Controllers/AgentDraftController.cs`
- Create: `LubanAgentWebHost/Services/WebAgentManagementService.cs`
- Create: `LubanAgentWebHost/Services/WebAgentDraftService.cs`
- Create: `LubanAgentWebHost/Services/WebAgentLookups.cs`
- Modify: `LubanAgentWebHost/Services/WebAgentService.cs`
- Modify: `LubanAgentWebHost/Program.cs`（注册 `IAgentCatalogService`、`IAgentManagementService`、`IAgentDraftService`、`IAgentDraftModel`、`IAgentWorkspaceLookup`、`IAgentModelLookup`）

**Interfaces:**
- 契约：`AgentListResponse(IReadOnlyList<AgentSummary> Items)`、`AgentSaveRequest`、`AgentIdRequest`、`AgentPublishRequest`、`AgentStartSessionRequest`、`AgentDraftStartResponse`、`AgentDraftChatRequest`、`AgentDraftChatResponse`、`AgentCatalogResponse`；响应统一 `WebApi.OkJson` / `FailJson`。
- 路由与 spec §5.2 一致；`AgentsController` 只透传。

- [ ] **Step 1: 写契约与控制器**

`[HttpPost]` 动作名：`Save`、`Delete`、`Publish`、`Copy`、`StartSession`；`[HttpGet]`：`List`、`Detail`、`Catalog`。草稿：`Start`、`Chat`、`Finish`。全部 `WebApi.RunGuardedAsync`。

- [ ] **Step 2: 实现 `WebAgentManagementService`**

`WebApi.UserId` 注入；`startSession`：取 agent → owner 判定 → 解析请求/默认工作区（`IAgentWorkspaceLookup.GetAsync` 拿 `WorkspaceId + Type`）→ `AgentSessionTarget.Resolve` → 错误码映射 400 → `ISessionManager.CreateSessionAsync(agent.Name, workspaceId)` → `SessionRepository.SetAgentIdAsync` → 仅 owner 写默认模型。`delete` / `unpublish` 用 `WebApi.RequireAdminAsync()`。

- [ ] **Step 2b: 实现 `WebAgentLookups` 并在 `Program.cs` 注册**

`WebAgentWorkspaceLookup`：`ListAsync(userId)` 转发 `IWorkspaceManagementService.ListAsync()` 并映射成 `AgentWorkspaceRef`；`GetAsync` 在列表里找 id。`WebAgentModelLookup`：用 `IProviderModelManagementService.GetProvidersAsync/GetModelsAsync` 判断 provider + model 是否存在。**这六个注册全部放 `Program.cs` 的 `services` 配置块**（与 `WebFileLinkToolPlugin` 同一处）：`IAgentWorkspaceLookup`、`IAgentModelLookup`、`IAgentCatalogService`、`IAgentManagementService`、`IAgentDraftService`、`IAgentDraftModel`。不放进 `AgentHostBuilder`：管理/草稿服务依赖 Web 侧实现，CLI/Codex 容器没有它们。

- [ ] **Step 3: 提示词接线**

`ChatAsync` 的 probe scope 内取 `DbAgent`（`SessionRepository.GetBySessionIdAsync` → `AgentId`），把现有 pet/todo 拼装替换为：

```csharp
var petSection = pet is null ? null : PetPromptSection.Build(pet);
var todoDirective = shouldInjectTodo ? TodoEnforcementDirective : null;
string? systemPrompt = AgentPromptComposer.Compose(
    input.System, petSection, todoDirective,
    agent?.Name, agent?.Definition,
    allowAgent: workspace.Type == WorkspaceTypes.Normal);
```

行为必须与现状等价：无 Agent 时输出与原来完全一致；`allowAgent=false` 时忽略 Agent。
- [ ] **Step 4: 实现 `WebAgentDraftModel`（放 `WebAgentDraftService.cs` 里）**

实现 `IAgentDraftModel`：请求 scope 取 `IProviderRouter` + `IAgentModelSelection`，`ResolveQualifiedModelNameAsync(null)`，`GetResponseAsync`（参考 `WebAgentService.OptimizeAsync`），`ChatResponse.Usage` 有值时返回 token 合计；未选模型抛 `InvalidOperationException("尚未选择模型…")` → 503。
- [ ] **Step 5: 构建与测试**

Run: `dotnet build LubanAgent.slnx`、`dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj`
Expected: 通过。
- [ ] **Step 6: 提交**

```bash
git commit -m "feat: 增加 Agent 管理接口与会话提示词注入"
```

---

### Task 9: 前端数据层与路由接线

**Files:**
- Modify: `web/src/lib/types.ts`
- Create: `web/src/lib/agents.ts`
- Create: `web/src/lib/agentPanel.ts`
- Modify: `web/src/lib/router.ts`
- Modify: `web/src/App.tsx`
- Modify: `web/src/lib/documentTitle.ts`
- Modify: `web/src/components/ProjectSidebar.tsx`
- Modify: `web/src/components/Icons.tsx`

**Interfaces:**
- `Route` 新增 `{ name: 'agents'; agentId?: string; creating?: boolean }`。
- `router.ts` 新增 `openAgents(agentId?: string)`、`openNewAgent()`，并导出 `agentHash(route)`（`closeOverlay` 与页面跳转共用）。
- `agents.ts` 导出：`listAgents()`、`getAgent(agentId)`、`saveAgent(body)`、`deleteAgent(agentId)`、`publishAgent(agentId, shared)`、`copyAgent(agentId)`、`startAgentSession(agentId, workspaceId?)`、`getAgentCatalog(workspaceId?)`、`startAgentDraft()`、`chatAgentDraft(draftId, message)`、`finishAgentDraft(draftId)`。
- `agentPanel.ts` 导出 `agentPanelWidth/agentPanelCollapsed` 与 setter/persist（形状照 `lib/sidebar.ts`，localStorage 键 `luban.web.agentPanelWidth` / `luban.web.agentPanelCollapsed`）。

- [ ] **Step 1: 类型与 API**（按 Task 5/8 的 JSON 形状）
- [ ] **Step 2: 路由**：`parseHash` 依次匹配 `#/agents/new`、`#/agents/a/<id>`、`#/agents`；`closeOverlay()` 增加 agents 分支回 `#/agents`（带 agentId 时回详情）。
- [ ] **Step 3: 接入**：`App.tsx` 的 `Switch` 增加 `<Match when={view().name === 'agents'}><AgentsPage /></Match>`（Task 10 提供组件）；`documentTitle` 对 agents 返回固定标题；`ProjectSidebar` 在「知识库」前加 side-link（`openAgents()`）；`Icons` 增加 `agents`。
- [ ] **Step 4: 构建**

Run: `cd LubanAgentWebHost/web && npm run build`
Expected: 成功（Task 10 的组件不存在时先放最小占位，Task 10 替换）。

- [ ] **Step 5: 提交**

```bash
git commit -m "feat: 前端接入 Agent 路由与数据层"
```

---

### Task 10: Agent 页面（列表 / 详情 / 对话创建）

**Files:**
- Create: `web/src/pages/Agents.tsx`
- Create: `web/src/pages/agents/AgentFields.tsx`
- Create: `web/src/pages/agents/AgentDetail.tsx`
- Create: `web/src/pages/agents/AgentDraftView.tsx`
- Create: `web/src/pages/agents/AgentProjectPicker.tsx`
- Modify: `web/src/styles.css`
- Modify: `web/src/i18n/locales/*.ts`（14 个）

- [ ] **Step 1: 文案与样式**：先加 `agents.*` 键（zh-CN 为真源，其余 13 个补同值英文/本地化），再写 `.agents-*` 样式（沿用 `--accent`/`--radius`/`--surface-side`）。窄屏沿用 760px 断点，二栏折叠成「列表 / 详情」两态。Run: `node src/i18n/check.mjs`，Expected: PASS。
- [ ] **Step 2: 页面壳**：`Agents.tsx` 按 `route()` 决定右栏（`creating` → 草稿、`agentId` → 详情、否则空态或首个 Agent）；左栏分组树 + 搜索（名称/分组/描述）+ 新建按钮 + 「共享」虚拟组；接 `agentPanel.ts` 的 `ResizeTarget` 与 `SideResizer`。
- [ ] **Step 3: 详情**：统计卡（turns/sessions/tokens/平均）、定义块、能力 chips（`author-only` 显示「作者环境能力」）、最近会话、操作（开始对话/编辑/复制/发布/删除）；「开始对话」缺项目时用一个极简项目选择弹层（`Dialog` + 单选列表，过滤 `LLM_WIKI_TYPE`；不要复用 `NewProjectWizard`），成功后 `refreshSessions()` 再 `openSession`。
- [ ] **Step 4: 草稿对话**：消息列表 + `AgentFields` 草稿卡 + 输入框；等待时禁用；解析 `warnings` 显示为提示；保存成功刷新列表并跳详情；字段级校验（名称/定义必填）在卡上标红。
- [ ] **Step 5: 编辑**：详情「编辑」切到 `AgentFields` 表单模式，保存调 `saveAgent`（带 `agentId`），成功后刷新。
- [ ] **Step 6: 构建**

Run: `cd LubanAgentWebHost/web && npm run build && node src/i18n/check.mjs`
Expected: 成功。
- [ ] **Step 7: 提交**

```bash
git commit -m "feat: 增加 Agent 管理页面"
```

---

### Task 11: 全量验证与冒烟

**Files:** 无新增；只跑验证与修复发现的问题。

- [ ] **Step 1: 后端构建与测试**

Run（在产品仓库根 `luban-agent/`）: `dotnet build LubanAgent.slnx`、`dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj`
Expected: 全部通过；若环境缺外部服务导致既有集成测试失败，记录失败用例并说明是环境原因。

- [ ] **Step 2: 前端构建与文案校验**

Run: `cd LubanAgentWebHost/web && npm run build && node src/i18n/check.mjs`
Expected: 成功。

- [ ] **Step 3: 手工冒烟（按 spec §7）**

1. 新建：两三轮对话 → 草稿卡随对话更新 → 保存 → 左栏出现并跳详情。
2. 详情统计非零；定义/能力与保存一致。
3. 开始对话，问「你是谁、要做什么」，回答体现 Agent 定义；桌宠开启时待办规则仍生效。
4. 发布/取消发布、复制、管理员取消发布。
5. 用旧数据库文件启动一次，确认建表与补列成功、无 `no such column`。
6. 用超长/非法模型输出（可临时改假模型）确认草稿不崩。

- [ ] **Step 4: 提交修复（如有）**

```bash
git commit -m "fix: Agent 管理冒烟问题修复"
```