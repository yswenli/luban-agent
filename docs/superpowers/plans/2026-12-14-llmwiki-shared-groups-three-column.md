# 知识库三栏 · 公共/私有 · 分组 · 唯一地址 实施计划（方案 B）

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**工作目录：** 产品仓库 `luban-agent/`；framework 路径相对工作区根 `luban/`。构建/测试/提交默认在 `luban-agent/` 下执行；`web/` 指 `LubanAgentWebHost/web/`。

**Goal:** 知识库页改成「项目栏 | 知识库菜单（公共/我的 + 分组）| 详情」三栏；知识库支持私有/公共（默认私有，作者或管理员可切换）、分组；公共知识库对他人只读可见、可检索、可开会话提问，但不能写入作者目录。

**Architecture:** 新增 `ai_llmwiki_meta` 表存分组/可见性，`ai_workspace` 不改；framework `WorkspaceDescriptor` 只增加 `ReadOnly { get; init; }`；`IWorkspaceManager` 组合两张表提供可见性查询；公共会话由 `PublicLlmWikiAgentProfile` + 产品侧 `retrieval-public` 工具组保证只读；Web 侧新增 `/llmwiki/list|publish|patchMeta|renameGroup`，前端复用智能体页的三栏与分组交互。

**Tech Stack:** .NET 10、SqlSugarCore 5.1.4.222、SAEA.MVC、SolidJS + Vite、MSTest（`LubanAgent.Tests` / `LuBan.XTestProject`）。

**Spec:** `docs/superpowers/specs/2026-12-14-llmwiki-shared-groups-three-column-design.md`（实现前先读；方案 B）。

## Global Constraints

- 目标框架 net10.0；**不新增 NuGet / npm 依赖**。
- framework 只改 `LuBan.AIAgent/Hosting/WorkspaceDescriptor.cs` 的 `ReadOnly` 属性；不改其他 framework 类型。
- framework 版本由人工发包递增：落码期 `LubanAgentCore.csproj` 用 `TEMP-LOCAL-VERIFY` ProjectReference；发包后改回 PackageReference，使用人工发布的版本。
- 测试框架 MSTest；测试不得触发 `LuBanOrm` 静态初始化（仓储/DB 逻辑抽纯函数或用接口假件）；涉及 DB 的验证走手动 HTTP 冒烟。
- 新增/修改界面文案必须同步 `web/src/i18n/locales/` 的 **14 个**语言包（zh-CN 为真源，13 个翻译包缺键会构建失败）。
- 代码与注释用中文；注释不写设计文档编号；跨文件引用写「文件名 + 主题」。
- 公共知识库会话：工具只允许 `retrieval-public` + `context`；不得加载作者 skills/rules/MCP；不得带附件、不得浏览作者目录。
- 管理员只能取消他人已公共项，不能把他人私有项设为公共。
- 同路径跨类型创建返回 409；同类型同路径保持 ensure 幂等。
- 提交信息中文 + conventional 前缀（`feat:` / `fix:` / `test:` / `build:`）。

## Review Focus

1. 非作者调 `index/rebuild/clear/ingest/patchMeta/delete` 必须 404，不能因为“看得见”就获得写权限。（Task 5 + Task 6）
2. 公共会话的工具列表不能出现 `filesystem/wiki/skillmanage/indexDirectory/indexContent`；工具结果与提示词不能出现宿主绝对路径。（Task 4 + Task 6）
3. 公共会话不能加载作者的 `llmwiki-config.json`、skills、rules、MCP；`schemaPath` 越界不得读取。（Task 4）
4. 非作者通过 `workspaceId` 猜他人私有知识库必须 404；公共列表只能返回 `Visibility=public` 的 `LlmWiki`。（Task 3）
5. 旧库升级：新表必须在跳过 CodeFirst 的库上也能建出来；旧知识库默认私有、未分组。（Task 2 + Task 10）
6. framework 发包前后两种依赖形态都必须可构建；不能把临时 ProjectReference 带进最终提交。（Task 1 + Task 10）

---

## File Structure

**framework**

| 文件 | 责任 |
|---|---|
| `luban-framework/LuBan.AIAgent/Hosting/WorkspaceDescriptor.cs` | 增加 `ReadOnly` 初始化属性 |
| `luban-framework/LuBan.XTestProject/WorkspaceDescriptorUnitTest.cs` | 默认 false / 可显式 true |

**LubanAgentCore**

| 文件 | 责任 |
|---|---|
| `LubanAgentCore/Entities/DbLlmWikiMeta.cs` | `ai_llmwiki_meta` 实体 |
| `LubanAgentCore/Models/WorkspaceVisibility.cs` | `private/public` 常量 |
| `LubanAgentCore/Repositories/LlmWikiMetaRepository.cs` | 元数据读写 |
| `LubanAgentCore/Repositories/WorkspaceRepository.cs` | **改**：按多个 id 跨用户取工作区 |
| `LubanAgentCore/Infrastructure/DatabaseInitializer.cs` | **改**：建 `ai_llmwiki_meta` |
| `LubanAgentCore/Services/WorkspaceManager.cs` | **改**：`WorkspaceInfo` 字段、创建/删除元数据、可见性查询、发布/分组 |
| `LubanAgentCore/Agents/LlmWikiAgentProfile.cs` | **改**：可跳过作者配置的构造路径；schema 越界校验 |
| `LubanAgentCore/Agents/PublicLlmWikiAgentProfile.cs` | 公共只读 Profile |
| `LubanAgentCore/Tools/PublicRetrieval/PublicRetrievalToolPlugin.cs` | 只读检索工具组 |
| `LubanAgentCore/Services/Management/LlmWikiManagementService.cs` | **改**：读方法走可见工作区 |
| `LubanAgentCore/Hosting/CoreSeams.cs` | **改**：会话解析用可见工作区；按 `ReadOnly` 选 Profile |
| `LubanAgentCore/Hosting/AgentHostBuilder.cs` | **改**：注册只读检索插件 |
| `LubanAgentCore/Client/HttpWorkspaceManager.cs` | **改**：新接口的远程回落实现 |
| `LubanAgentCore/Protocol/Dtos/LlmWikiDtos.cs` | **改**：创建参数加分组/公开 |
| `LubanAgentCore/Protocol/Dtos/LlmWikiCatalogDtos.cs` | 新：列表/发布/分组 DTO |
| `LubanAgentCore/Protocol/AgentApiRoutes.cs` | **改**：4 条新路由常量 |

**LubanAgentWebHost**

| 文件 | 责任 |
|---|---|
| `Controllers/LlmWikiController.cs` | **改**：4 个新动作 |
| `Services/WebLlmWikiService.cs` | **改**：列表/发布/分组、可见读、路径脱敏、同路径跨类型 |
| `Services/WebSessionService.cs` | **改**：允许公共知识库建会话 |
| `Services/WebAgentService.cs` | **改**：`ReadOnly` 关闭附件/系统提示词/桌宠/待办 |
| `LubanAgentCore/Repositories/AgentUserRepository.cs` | **改**：批量显示名 |
| `LubanAgent.Tests/AgentProtocolUnitTest.cs` | **改**：知识库路由数 13 → 17 |

**前端**

| 文件 | 责任 |
|---|---|
| `web/src/lib/types.ts` | `LlmWikiBase` |
| `web/src/lib/wiki.ts` | list/publish/patchMeta/renameGroup；create 参数 |
| `web/src/stores/app.ts` | `visibleWikiBases`、`workspaceName/wikiWorkspaceIds/readonlyWikiWorkspaceIds` |
| `web/src/lib/wikiPanel.ts` | 知识库中栏宽度/收起（独立 localStorage） |
| `web/src/pages/LlmWiki.tsx` | 三栏页面、公共/我的分区、分组、详情、弹窗 |
| `web/src/pages/Chat.tsx` | 公共知识库会话禁用附件/文件面板 |
| `web/src/styles.css` | `.wiki-*` 与窄屏 |
| `web/src/i18n/locales/*.ts` | 14 个语言包新增键 |

**测试**

`WorkspaceVisibilityPolicyUnitTest.cs`、`LlmWikiMetaMappingUnitTest.cs`、`PublicLlmWikiProfileUnitTest.cs`、`LlmWikiPathMapperUnitTest.cs`、`PublicRetrievalToolPluginUnitTest.cs`，以及修改 `ManagementServiceUnitTest.cs`、`AgentProtocolUnitTest.cs`。

---

### Task 1: framework `ReadOnly` 标记与临时 ProjectReference

**Files:**
- Modify: `../luban-framework/LuBan.AIAgent/Hosting/WorkspaceDescriptor.cs`
- Create: `../luban-framework/LuBan.XTestProject/WorkspaceDescriptorUnitTest.cs`
- Modify: `LubanAgentCore/LubanAgentCore.csproj`

**Interfaces:**
- Produces: `WorkspaceDescriptor.ReadOnly { get; init; }`，默认 false；4 参主构造不变。

- [ ] **Step 1: 写失败测试**

```csharp
using LuBan.AIAgent.Hosting;

namespace LuBan.XTestProject;

[TestClass]
public class WorkspaceDescriptorUnitTest
{
    [TestMethod]
    public void ReadOnly_默认false_可显式置true()
    {
        var normal = new WorkspaceDescriptor("w", "W", @"C:\w", "LlmWiki");
        Assert.IsFalse(normal.ReadOnly);

        var readOnly = normal with { ReadOnly = true };
        Assert.IsTrue(readOnly.ReadOnly);
    }
}
```

- [ ] **Step 2: 运行并确认失败**

Run: `cd luban-framework && dotnet test LuBan.XTestProject/LuBan.UnitTestProject.csproj --filter "FullyQualifiedName~WorkspaceDescriptorUnitTest"`
Expected: 编译失败，提示 `WorkspaceDescriptor` 不包含 `ReadOnly`。

- [ ] **Step 3: 加属性**

```csharp
public sealed record WorkspaceDescriptor(string Id, string Name, string RootPath, string Type)
{
    /// <summary>本次运行是否只能读取该工作区；默认 false。</summary>
    public bool ReadOnly { get; init; }
}
```

- [ ] **Step 4: 运行测试**

Run: 同 Step 2。
Expected: PASS。

- [ ] **Step 5: 临时 ProjectReference**

把 `LubanAgentCore.csproj` 中：

```xml
<PackageReference Include="LuBan.AIAgent" Version="..." />
```

改为：

```xml
<!-- TEMP-LOCAL-VERIFY：framework ReadOnly 未发包前直连源码 -->
<ProjectReference Include="..\..\luban-framework\LuBan.AIAgent\LuBan.AIAgent.csproj" />
```

- [ ] **Step 6: 构建 Core**

Run: `cd luban-agent && dotnet build LubanAgentCore/LubanAgentCore.csproj`
Expected: 成功。

- [ ] **Step 7: 提交（两个仓库分别提交）**

```bash
cd luban-framework
git add LuBan.AIAgent/Hosting/WorkspaceDescriptor.cs LuBan.XTestProject/WorkspaceDescriptorUnitTest.cs
git commit -m "feat: WorkspaceDescriptor 增加只读标记"

cd ../luban-agent
git add LubanAgentCore/LubanAgentCore.csproj
git commit -m "build: 临时直连 framework 验证只读标记"
```

---

### Task 2: 元数据实体、仓储、建表、映射

**Files:**
- Create: `LubanAgentCore/Entities/DbLlmWikiMeta.cs`
- Create: `LubanAgentCore/Models/WorkspaceVisibility.cs`
- Create: `LubanAgentCore/Repositories/LlmWikiMetaRepository.cs`
- Modify: `LubanAgentCore/Infrastructure/DatabaseInitializer.cs`
- Modify: `LubanAgentCore/Services/WorkspaceManager.cs`（`WorkspaceInfo` 字段 + `ApplyMeta` + `LlmWikiMetaRepository` 字段）
- Test: `LubanAgent.Tests/LlmWikiMetaMappingUnitTest.cs`

**Interfaces:**
- Produces:
  - `WorkspaceVisibility.Private = "private"`、`Public = "public"`。
  - `WorkspaceInfo.GroupName`、`Visibility`、`PublishedAt`、`IsReadOnly`。
  - `LlmWikiMetaRepository.GetByWorkspaceIdAsync / GetByWorkspaceIdsAsync / GetPublicAsync / UpsertAsync / UpdateGroupAsync / UpdateVisibilityAsync / RenameGroupAsync / DeleteByWorkspaceAsync`。
  - `WorkspaceManager.ApplyMeta(WorkspaceInfo info, DbLlmWikiMeta? meta)`（internal static，纯映射）。

- [ ] **Step 1: 写失败测试**

```csharp
using LubanAgentCore.Entities;
using LubanAgentCore.Models;
using LubanAgentCore.Services;

namespace LubanAgent.Tests;

[TestClass]
public class LlmWikiMetaMappingUnitTest
{
    [TestMethod]
    public void ApplyMeta_无元数据_默认私有未分组()
    {
        var info = new WorkspaceInfo();
        WorkspaceManager.ApplyMeta(info, null);
        Assert.AreEqual("", info.GroupName);
        Assert.AreEqual(WorkspaceVisibility.Private, info.Visibility);
        Assert.IsNull(info.PublishedAt);
        Assert.IsFalse(info.IsReadOnly);
    }

    [TestMethod]
    public void ApplyMeta_有元数据_映射分组公开时间()
    {
        var published = new DateTime(2026, 12, 14, 10, 0, 0);
        var info = new WorkspaceInfo();
        WorkspaceManager.ApplyMeta(info, new DbLlmWikiMeta
        {
            WorkspaceId = "w",
            GroupName = "规范",
            Visibility = WorkspaceVisibility.Public,
            PublishedAt = published
        });
        Assert.AreEqual("规范", info.GroupName);
        Assert.AreEqual(WorkspaceVisibility.Public, info.Visibility);
        Assert.AreEqual(published, info.PublishedAt);
    }
}
```

- [ ] **Step 2: 运行并确认失败**

Run: `cd luban-agent && dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~LlmWikiMetaMappingUnitTest"`
Expected: 编译失败（`WorkspaceVisibility` / `ApplyMeta` 不存在）。

- [ ] **Step 3: 实现实体与常量**

`DbLlmWikiMeta` 继承 `EntityBase`，`[SugarTable("ai_llmwiki_meta", "LLM Wiki 元数据")]`，字段：

```csharp
[SugarColumn(ColumnDescription = "工作区ID", Length = 64, IsNullable = false)]
public string WorkspaceId { get; set; } = "";

[SugarColumn(ColumnDescription = "分组名", Length = 64, IsNullable = false)]
public string GroupName { get; set; } = "";

[SugarColumn(ColumnDescription = "可见性", Length = 16, IsNullable = false)]
public string Visibility { get; set; } = WorkspaceVisibility.Private;

[SugarColumn(ColumnDescription = "发布时间", IsNullable = true)]
public DateTime? PublishedAt { get; set; }
```

- [ ] **Step 4: 实现仓储与建表**

`LlmWikiMetaRepository : AgentRepository<DbLlmWikiMeta>`：

- `GetByWorkspaceIdAsync`：`GetFirstAsync(m => m.WorkspaceId == workspaceId && !m.IsDelete)`。
- `GetByWorkspaceIdsAsync`：`AsQueryable().Where(m => ids.Contains(m.WorkspaceId) && !m.IsDelete).ToListAsync()`。
- `GetPublicAsync`：`Visibility == WorkspaceVisibility.Public && !IsDelete`。
- `UpsertAsync`：按 `WorkspaceId` 查现有行；有则更新 `GroupName/Visibility/PublishedAt/UpdateTime`，无则 `InsertAsync`。
- `UpdateGroupAsync/UpdateVisibilityAsync/RenameGroupAsync`：按 id（集合）更新；`RenameGroupAsync` 只更新传入 id 集合。
- `DeleteByWorkspaceAsync`：`Context.Deleteable<DbLlmWikiMeta>().Where(m => m.WorkspaceId == workspaceId).ExecuteCommandAsync()`。

`DatabaseInitializer.Initialize` 增加：

```csharp
EnsureLlmWikiMetaTable();
```

方法体：

```csharp
private static void EnsureLlmWikiMetaTable()
{
    try
    {
        new LlmWikiMetaRepository().Context.CodeFirst.InitTables<DbLlmWikiMeta>();
    }
    catch (Exception ex)
    {
        Logger.Error("初始化 LLM Wiki 元数据表失败", ex);
    }
}
```

- [ ] **Step 5: 实现 `WorkspaceInfo` 字段与 `ApplyMeta`**

`WorkspaceInfo` 增加 `GroupName = ""`、`Visibility = WorkspaceVisibility.Private`、`PublishedAt`、`IsReadOnly = false`。`ApplyMeta` 写分组/可见性/发布时间，不碰 `IsReadOnly`。

- [ ] **Step 6: 运行测试**

Run: 同 Step 2。
Expected: PASS。

- [ ] **Step 7: 构建**

Run: `dotnet build LubanAgent.slnx`
Expected: 成功。

- [ ] **Step 8: 提交**

```bash
git add LubanAgentCore/Entities/DbLlmWikiMeta.cs LubanAgentCore/Models/WorkspaceVisibility.cs LubanAgentCore/Repositories/LlmWikiMetaRepository.cs LubanAgentCore/Infrastructure/DatabaseInitializer.cs LubanAgentCore/Services/WorkspaceManager.cs LubanAgent.Tests/LlmWikiMetaMappingUnitTest.cs
git commit -m "feat: 新增知识库元数据表与分组/可见性模型"
```

---

### Task 3: 可见性策略、Manager 新接口、HTTP 回落

**Files:**
- Modify: `LubanAgentCore/Services/WorkspaceManager.cs`
- Modify: `LubanAgentCore/Repositories/WorkspaceRepository.cs`
- Modify: `LubanAgentCore/Client/HttpWorkspaceManager.cs`
- Modify: `LubanAgentCore/Protocol/Dtos/WorkspaceDtos.cs`
- Test: `LubanAgent.Tests/WorkspaceVisibilityPolicyUnitTest.cs`
- Modify: `LubanAgent.Tests/ManagementServiceUnitTest.cs`（FakeWorkspaceManager 补新方法/签名）
- Modify: `LubanAgent.Tests/SkillCatalogServiceUnitTest.cs`（同上）

**Interfaces:**
- Produces:
  - `IWorkspaceManager.CreateWorkspaceAsync(string rootPath, string? name = null, string type = WorkspaceTypes.Normal, string? groupName = null, bool isPublic = false)`
  - `Task<WorkspaceInfo?> GetVisibleWorkspaceAsync(string workspaceId)`
  - `Task<IReadOnlyList<WorkspaceInfo>> GetVisibleLlmWikisAsync()`
  - `Task<WorkspaceInfo?> UpdateLlmWikiGroupAsync(string workspaceId, string groupName)`
  - `Task<WorkspaceInfo?> SetLlmWikiVisibilityAsync(string workspaceId, bool isPublic, bool isAdmin)`
  - `Task<int> RenameLlmWikiGroupAsync(string fromGroup, string toGroup)`
  - `WorkspaceRepository.GetByWorkspaceIdsAnyUserAsync(IReadOnlyCollection<string>)`
  - `WorkspaceManager.CanReadPublicLlmWiki(DbWorkspace ws, DbLlmWikiMeta? meta, string userId)`（internal static，纯策略）。

- [ ] **Step 1: 写失败测试**

```csharp
using LubanAgentCore.Entities;
using LubanAgentCore.Models;
using LubanAgentCore.Services;

namespace LubanAgent.Tests;

[TestClass]
public class WorkspaceVisibilityPolicyUnitTest
{
    private static DbWorkspace Wiki(string userId) => new()
    {
        WorkspaceId = "w",
        UserId = userId,
        Type = WorkspaceTypes.LlmWiki,
        RootPath = @"C:\kb"
    };

    [TestMethod]
    public void 他人公共知识库_可读()
        => Assert.IsTrue(WorkspaceManager.CanReadPublicLlmWiki(
            Wiki("owner"),
            new DbLlmWikiMeta { WorkspaceId = "w", Visibility = WorkspaceVisibility.Public },
            "viewer"));

    [TestMethod]
    public void 他人私有知识库_不可读()
        => Assert.IsFalse(WorkspaceManager.CanReadPublicLlmWiki(
            Wiki("owner"),
            new DbLlmWikiMeta { WorkspaceId = "w", Visibility = WorkspaceVisibility.Private },
            "viewer"));

    [TestMethod]
    public void 普通工作区即使公共_也不可读()
        => Assert.IsFalse(WorkspaceManager.CanReadPublicLlmWiki(
            new DbWorkspace { WorkspaceId = "w", UserId = "owner", Type = WorkspaceTypes.Normal, RootPath = @"C:\p" },
            new DbLlmWikiMeta { WorkspaceId = "w", Visibility = WorkspaceVisibility.Public },
            "viewer"));
}
```

- [ ] **Step 2: 运行并确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~WorkspaceVisibilityPolicyUnitTest"`
Expected: 编译失败（`CanReadPublicLlmWiki` 不存在）。

- [ ] **Step 3: 实现策略与查询**

- `CanReadPublicLlmWiki`：`ws.Type == LlmWiki && meta is { Visibility: Public } && ws.UserId != userId`。
- `GetVisibleWorkspaceAsync`：本人 `GetByWorkspaceIdAsync` + `IsAccessibleAsync` + meta；否则 `GetOwnerRecordAsync` + `CanReadPublicLlmWiki` + `WorkspaceRootsStore.IsDeniedPath(root, _userId)`；命中时 `IsReadOnly = true`。
- `GetVisibleLlmWikisAsync`：本人 `GetUserWorkspacesAsync` 过滤 `LlmWiki`，按 id 取 meta；公共用 `GetPublicAsync` + `GetByWorkspaceIdsAnyUserAsync`，过滤 `CanReadPublicLlmWiki` 与重复 id（取最早 `CreateTime`）；合并后按 `PublishedAt` 倒序、名称排序。
- `UpdateLlmWikiGroupAsync`：本人记录；`metaRepo.UpsertAsync` 后返回 `ToWorkspaceInfo(ws, meta)`。
- `SetLlmWikiVisibilityAsync`：本人双向；管理员用 `GetOwnerRecordAsync` 取作者行，仅当作者行 `LlmWiki` 且当前 meta 为 public 时允许改 private；写 meta。
- `RenameLlmWikiGroupAsync`：本人 `LlmWiki` id 集合；`metaRepo.RenameGroupAsync(ids, to)`；返回行数。
- `CreateWorkspaceAsync`：创建 workspace 后，`type == LlmWiki` 时 `metaRepo.UpsertAsync`（分组/可见性/发布时间）；异常只 `Logger.Warn`，不阻断建库。
- `DeleteWorkspaceAsync`：清理索引后 `metaRepo.DeleteByWorkspaceAsync`，异常只警告。
- `HttpWorkspaceManager`：`GetVisibleWorkspaceAsync => GetWorkspaceAsync`；`GetVisibleLlmWikisAsync => GetUserWorkspacesAsync().Where(Type==LlmWiki)`；其余 `null` / `0`。
- `WorkspaceDtos.WorkspaceCreateRequest` 增加 `string? GroupName`、`bool IsPublic`；`HttpWorkspaceManager.CreateWorkspaceAsync` 透传。

- [ ] **Step 4: 补测试假件**

`ManagementServiceUnitTest.FakeWorkspaceManager`、`SkillCatalogServiceUnitTest.FakeWorkspaceManager` 增加新接口成员与 5 参 `CreateWorkspaceAsync`；`GetVisible...` 默认回落各自现有的 `GetWorkspaceAsync`。

- [ ] **Step 5: 运行策略测试与构建**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~WorkspaceVisibilityPolicyUnitTest"`
Expected: PASS。
Run: `dotnet build LubanAgent.slnx`
Expected: 成功。

- [ ] **Step 6: 提交**

```bash
git add LubanAgentCore/Services/WorkspaceManager.cs LubanAgentCore/Repositories/WorkspaceRepository.cs LubanAgentCore/Client/HttpWorkspaceManager.cs LubanAgentCore/Protocol/Dtos/WorkspaceDtos.cs LubanAgent.Tests/WorkspaceVisibilityPolicyUnitTest.cs LubanAgent.Tests/ManagementServiceUnitTest.cs LubanAgent.Tests/SkillCatalogServiceUnitTest.cs
git commit -m "feat: 知识库可见性查询与元数据读写的用户边界"
```

---

### Task 4: 只读 Profile、只读检索插件、WorkSpace 描述符

**Files:**
- Modify: `LubanAgentCore/Agents/LlmWikiAgentProfile.cs`
- Create: `LubanAgentCore/Agents/PublicLlmWikiAgentProfile.cs`
- Create: `LubanAgentCore/Tools/PublicRetrieval/PublicRetrievalToolPlugin.cs`
- Modify: `LubanAgentCore/Hosting/AgentHostBuilder.cs`
- Modify: `LubanAgentCore/Hosting/CoreSeams.cs`
- Test: `LubanAgent.Tests/PublicLlmWikiProfileUnitTest.cs`
- Test: `LubanAgent.Tests/PublicRetrievalToolPluginUnitTest.cs`

**Interfaces:**
- Produces:
  - `LlmWikiAgentProfile(WorkspaceDescriptor workspace)` 与 `protected LlmWikiAgentProfile(WorkspaceDescriptor workspace, bool loadWorkspaceConfig)`。
  - `PublicLlmWikiAgentProfile(WorkspaceDescriptor workspace)`，`ToolGroups => ["retrieval-public", "context"]`，`RetrievalMode => null`。
  - `PublicRetrievalToolPlugin`：`GroupName = "retrieval-public"`、`IsOptIn = true`、只注册 `SearchCodeAsync/GetIndexStatsAsync`。
  - `CoreWorkspaceResolver.ToDescriptor(WorkspaceInfo ws)` 返回 `WorkspaceDescriptor { ReadOnly = ws.IsReadOnly }`。
  - `CoreAgentProfileResolver` 对 `Type == LlmWiki && ReadOnly` 返回 `PublicLlmWikiAgentProfile`。

- [ ] **Step 1: 写失败测试**

```csharp
using LuBan.AIAgent.Configuration;
using LuBan.AIAgent.Hosting;
using Microsoft.Extensions.DependencyInjection;
using LubanAgentCore.Agents;
using LubanAgentCore.Hosting;
using LubanAgentCore.Models;

namespace LubanAgent.Tests;

[TestClass]
public class PublicLlmWikiProfileUnitTest
{
    [TestMethod]
    public void 公共Profile_只保留只读工具组()
    {
        var profile = new PublicLlmWikiAgentProfile(
            new WorkspaceDescriptor("w", "W", @"C:\kb", WorkspaceTypes.LlmWiki) { ReadOnly = true });

        CollectionAssert.AreEqual(new[] { "retrieval-public", "context" }, profile.ToolGroups);
        Assert.IsNull(profile.RetrievalMode);
    }

    [TestMethod]
    public void 解析器_只读标识选择公共Profile()
    {
        using var provider = new ServiceCollection().BuildServiceProvider();
        var resolver = new CoreAgentProfileResolver(provider.AsDiContainer());

        var readOnly = resolver.Resolve(new WorkspaceDescriptor("w", "W", @"C:\kb", WorkspaceTypes.LlmWiki) { ReadOnly = true });
        var owner = resolver.Resolve(new WorkspaceDescriptor("w", "W", @"C:\kb", WorkspaceTypes.LlmWiki));

        Assert.IsInstanceOfType(readOnly, typeof(PublicLlmWikiAgentProfile));
        Assert.IsInstanceOfType(owner, typeof(LlmWikiAgentProfile));
        Assert.IsFalse(owner is PublicLlmWikiAgentProfile);
    }
}
```

`PublicRetrievalToolPluginUnitTest` 断言 `GroupName == "retrieval-public"`、`IsOptIn == true`，并通过反射断言插件类型只声明 `SearchCodeAsync/GetIndexStatsAsync` 两个公开工具候选方法。

- [ ] **Step 2: 运行并确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~PublicLlmWikiProfileUnitTest|FullyQualifiedName~PublicRetrievalToolPluginUnitTest"`
Expected: 编译失败（类型不存在）。

- [ ] **Step 3: 实现 `LlmWikiAgentProfile` 构造路径**

把现有构造改为：

```csharp
public LlmWikiAgentProfile(WorkspaceDescriptor workspace) : this(workspace, loadWorkspaceConfig: true) { }

protected LlmWikiAgentProfile(WorkspaceDescriptor workspace, bool loadWorkspaceConfig)
{
    _workspace = workspace;
    _systemPrompt = "你是一个 LLM Wiki 知识库问答专家，维护并基于 wiki 知识库回答问题。优先使用 wiki 工具检索与沉淀知识；wiki 无相关内容时再回落原始资料。";
    _toolGroups = new[] { "wiki", "retrieval", "filesystem", "context", "log", "skill", "skillmanage", "mcpmanage", "webfile" };
    if (!loadWorkspaceConfig) return;

    LoadLlmWikiConfig();
    _systemPrompt = $"{_systemPrompt}\n\n{WikiDefaults.Schema}";
    if (_wiki.SchemaPath != null)
    {
        var schemaFile = Path.Combine(_workspace.RootPath, _wiki.SchemaPath);
        if (WorkspaceManager.IsWithin(schemaFile, _workspace.RootPath) && File.Exists(schemaFile))
            _systemPrompt = $"{_systemPrompt}\n\n{File.ReadAllText(schemaFile)}";
    }
    _systemPrompt = $"{_systemPrompt}\n\n{RetrievalHardRules}";
}
```

- [ ] **Step 4: 实现公共 Profile**

按设计文档 §5.3.2 的 `PublicLlmWikiAgentProfile`：重写 `CreateAgentAsync`，不调用任何 `LoadFromWorkspace/ConnectAllAsync/BuildFullPrompt`；`PublicPrompt` 固定提示词；`BuildToolOptions` 关闭 `Skill.CatalogEnabled` 与 `Wiki.Enabled`；`RetrievalMode` 为 null；`cancellationToken` 透传。

- [ ] **Step 5: 实现只读检索插件**

`PublicRetrievalToolPlugin`：

- `GroupName => "retrieval-public"`，`IsOptIn => true`，`IsEnabled(options) => options.Tools.Retrieval.Enabled`。
- `GetTools` 取 `IRetrievalService`、`DefaultContextState`、`IWorkspaceManager`；无 `IRetrievalService` 返回空。
- 工具组对象只暴露：
  - `SearchCodeAsync(string query, int topK = 5)`：调 `_service.SearchAsync`，把绝对 `FilePath` 相对化；
  - `GetIndexStatsAsync()`：返回文件/切块计数。
- 在 `AgentHostBuilder` 注册 `services.AddScoped<ILuBanToolPlugin, PublicRetrievalToolPlugin>();`。

- [ ] **Step 6: 改 `CoreSeams`**

`CoreWorkspaceResolver.ResolveAsync` 改用 `GetVisibleWorkspaceAsync`；`ToDescriptor` 用对象初始化器写 `ReadOnly = ws.IsReadOnly`。`CoreAgentProfileResolver` 按 `workspace.ReadOnly` 选择公共/普通 Profile。

- [ ] **Step 7: 运行测试**

Run: 同 Step 2。
Expected: PASS。

- [ ] **Step 8: 构建**

Run: `dotnet build LubanAgent.slnx`
Expected: 成功。

- [ ] **Step 9: 提交**

```bash
git add LubanAgentCore/Agents/LlmWikiAgentProfile.cs LubanAgentCore/Agents/PublicLlmWikiAgentProfile.cs LubanAgentCore/Tools/PublicRetrieval/PublicRetrievalToolPlugin.cs LubanAgentCore/Hosting/AgentHostBuilder.cs LubanAgentCore/Hosting/CoreSeams.cs LubanAgent.Tests/PublicLlmWikiProfileUnitTest.cs LubanAgent.Tests/PublicRetrievalToolPluginUnitTest.cs
git commit -m "feat: 公共知识库只读 Profile 与只读检索工具组"
```

---

### Task 5: 知识库读方法走可见工作区

**Files:**
- Modify: `LubanAgentCore/Services/Management/LlmWikiManagementService.cs`
- Modify: `LubanAgent.Tests/ManagementServiceUnitTest.cs`

**Interfaces:**
- Produces: 读方法（`ListFilesAsync/SearchAsync/GetStatusAsync/LintAsync`）使用 `GetVisibleWorkspaceAsync`；写方法继续使用 `GetWorkspaceAsync`。

- [ ] **Step 1: 写失败测试**

在 `ManagementServiceUnitTest` 增加：

```csharp
[TestMethod]
public async Task 读方法_允许可见公共工作区()
{
    var workspaces = new FakeWorkspaceManager();
    workspaces.AddVisible(new WorkspaceInfo { WorkspaceId = "w", RootPath = @"C:\kb", Type = WorkspaceTypes.LlmWiki, IsReadOnly = true });
    var svc = NewWikiService(workspaces: workspaces);

    var files = await svc.ListFilesAsync("w");
    Assert.IsNotNull(files);
}

[TestMethod]
public async Task 写方法_拒绝仅可见公共工作区()
{
    var workspaces = new FakeWorkspaceManager();
    workspaces.AddVisible(new WorkspaceInfo { WorkspaceId = "w", RootPath = @"C:\kb", Type = WorkspaceTypes.LlmWiki, IsReadOnly = true });
    var svc = NewWikiService(workspaces: workspaces);

    await Assert.ThrowsExceptionAsync<InvalidOperationException>(() => svc.ClearAsync("w"));
}
```

按现有测试辅助方法补 `FakeWorkspaceManager.AddVisible` 与 `GetVisibleWorkspaceAsync`。

- [ ] **Step 2: 运行并确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~读方法_允许可见公共工作区|FullyQualifiedName~写方法_拒绝仅可见公共工作区"`
Expected: 读方法测试失败（当前只用 `GetWorkspaceAsync`）。

- [ ] **Step 3: 改 `LlmWikiManagementService`**

增加：

```csharp
private async Task<WorkspaceInfo> RequireReadableWorkspaceAsync(string workspaceId)
    => await _workspaces.GetVisibleWorkspaceAsync(workspaceId)
       ?? throw new InvalidOperationException($"找不到工作区: {workspaceId}");
```

`ListFilesAsync/SearchAsync/GetStatusAsync/LintAsync` 改用它；`IndexFilesAsync/StartIndexAsync/RebuildAsync/StartRebuildAsync/PrepareIngestAsync/StartIngestAsync/ClearAsync` 保持 `RequireWorkspaceAsync`。

- [ ] **Step 4: 运行测试**

Run: 同 Step 2。
Expected: PASS。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentCore/Services/Management/LlmWikiManagementService.cs LubanAgent.Tests/ManagementServiceUnitTest.cs
git commit -m "feat: 知识库读操作按可见工作区放行"
```

---

### Task 6: Web 接口、DTO、路径脱敏、会话/对话只读

**Files:**
- Create: `LubanAgentCore/Protocol/Dtos/LlmWikiCatalogDtos.cs`
- Modify: `LubanAgentCore/Protocol/Dtos/LlmWikiDtos.cs`
- Modify: `LubanAgentCore/Services/Management/ILlmWikiManagementService.cs`
- Modify: `LubanAgentCore/Services/Management/LlmWikiManagementService.cs`
- Modify: `LubanAgentCore/Client/HttpLlmWikiManagementService.cs`
- Modify: `LubanAgentCore/Protocol/AgentApiRoutes.cs`
- Modify: `LubanAgentWebHost/Controllers/LlmWikiController.cs`
- Modify: `LubanAgentWebHost/Services/WebLlmWikiService.cs`
- Modify: `LubanAgentWebHost/Services/WebWorkspaceService.cs`
- Modify: `LubanAgentWebHost/Services/WebSessionService.cs`
- Modify: `LubanAgentWebHost/Services/WebAgentService.cs`
- Modify: `LubanAgentCore/Repositories/AgentUserRepository.cs`
- Create: `LubanAgentWebHost/Services/WikiPathMapper.cs`
- Test: `LubanAgent.Tests/LlmWikiPathMapperUnitTest.cs`
- Modify: `LubanAgent.Tests/AgentProtocolUnitTest.cs`

**Interfaces:**
- Produces:
  - `LlmWikiBaseDto`、`LlmWikiPublishRequest`、`LlmWikiPatchMetaRequest`、`LlmWikiRenameGroupRequest`、`LlmWikiGroupRenamedDto`。
  - `LlmWikiCreateRequest.GroupName / IsPublic`。
  - `AgentApiRoutes.LlmWiki.List / Publish / PatchMeta / RenameGroup`。
  - `WikiPathMapper.Relative(string root, string path)`（纯函数）。
  - `WebLlmWikiService.ListAsync/PublishAsync/PatchMetaAsync/RenameGroupAsync`。

- [ ] **Step 1: 写路径映射失败测试**

```csharp
using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class LlmWikiPathMapperUnitTest
{
    [TestMethod]
    public void 根内绝对路径_转相对并统一斜杠()
        => Assert.AreEqual("wiki/index.md", WikiPathMapper.Relative(@"C:\kb", @"C:\kb\wiki\index.md"));

    [TestMethod]
    public void 越界绝对路径_回落文件名()
        => Assert.AreEqual("secret.txt", WikiPathMapper.Relative(@"C:\kb", @"C:\other\secret.txt"));

    [TestMethod]
    public void 已是相对路径_原样保留()
        => Assert.AreEqual("wiki/index.md", WikiPathMapper.Relative(@"C:\kb", "wiki/index.md"));
}
```

- [ ] **Step 2: 运行并确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~LlmWikiPathMapperUnitTest"`
Expected: 编译失败（类型不存在）。

- [ ] **Step 3: 实现 DTO、路由、控制器**

按设计文档 §5.2.4 加 DTO 与 4 条路由；`LlmWikiController` 增加：

```csharp
[HttpGet] public Task<ActionResult> List() => WebLlmWikiService.ListAsync();
[HttpPost] public Task<ActionResult> Publish(string payload) => WebLlmWikiService.PublishAsync(payload);
[HttpPost] public Task<ActionResult> PatchMeta(string payload) => WebLlmWikiService.PatchMetaAsync(payload);
[HttpPost] public Task<ActionResult> RenameGroup(string payload) => WebLlmWikiService.RenameGroupAsync(payload);
```

- [ ] **Step 4: 实现 `WikiPathMapper`**

```csharp
internal static class WikiPathMapper
{
    public static string Relative(string root, string path)
    {
        if (!Path.IsPathFullyQualified(path)) return path.Replace('\\', '/').TrimStart('/');
        var rel = Path.GetRelativePath(root, path).Replace('\\', '/');
        return rel.StartsWith("..", StringComparison.Ordinal) ? Path.GetFileName(path) : rel;
    }
}
```

测试工程已 `InternalsVisibleTo` 引用 WebHost，可直接测 `internal` 类。

- [ ] **Step 4b: 扩展知识库创建参数**

`ILlmWikiManagementService.CreateAsync` 增加 `string? groupName = null, bool isPublic = false`（放在 `CancellationToken ct` 之前）；`LlmWikiManagementService` 透传给 `IWorkspaceManager.CreateWorkspaceAsync`；`HttpLlmWikiManagementService` 与 `LlmWikiCreateRequest` 同步字段。CLI 现有两参调用不变。

- [ ] **Step 5: 实现 `WebLlmWikiService` 新端点**

- `ListAsync`：`GetVisibleLlmWikisAsync` + `AgentUserRepository.GetDisplayNamesAsync`；映射 `LlmWikiBaseDto`；非作者 `RootPath = null`。
- `CreateAsync`：请求读 `GroupName/IsPublic`，传 `ILlmWikiManagementService.CreateAsync`；ensure 分支只在 `Type == LlmWiki` 时复用，Normal 同路径返回 409；返回仍为 `WorkspaceDto`。
- `PublishAsync`：`RequireAdminAsync`；`SetLlmWikiVisibilityAsync`；返回 `LlmWikiBaseDto`。
- `PatchMetaAsync`：本人；`Name` 走 `RenameWorkspaceAsync`，`GroupName` 走 `UpdateLlmWikiGroupAsync`；返回 `LlmWikiBaseDto`。
- `RenameGroupAsync`：本人；返回 `{ renamed }`。
- 读端点（`listFiles/search/status/lint`）用 `GetVisibleWorkspaceAsync`；写端点保持 `OwnsWorkspaceAsync`。
- `ListFiles/Search` 用 `WikiPathMapper.Relative` 映射 DTO（字段与前端类型一致）。

- [ ] **Step 6: 改 `WebSessionService` / `WebWorkspaceService` / `WebAgentService`**

- `WebWorkspaceService.CreateAsync`：ensure 分支只在既有 `Type == Normal` 时复用；同路径已是知识库返回 409；创建调用透传 `GroupName/IsPublic`（Normal 忽略）。
- `WebSessionService.CreateAsync`：`GetVisibleWorkspaceAsync`；`workspace.IsReadOnly` 时仅 `Type == LlmWiki` 放行。
- `WebAgentService.ChatAsync`：`workspace.ReadOnly` 时在 `PrepareAttachments` 之前返回 400；`AgentPromptComposer.Compose` 的 `input.System` 传 null；桌宠/待办/Agent 注入按 `ReadOnly` 关闭（`Type == LlmWiki` 现有分支保留）。

- [ ] **Step 7: 更新 `AgentProtocolUnitTest`**

知识库路由数从 13 改为 17，注释同步为「17 条：原 13 + List/Publish/PatchMeta/RenameGroup」。

- [ ] **Step 8: 运行测试与构建**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~LlmWikiPathMapperUnitTest|FullyQualifiedName~AgentProtocolUnitTest"`
Expected: PASS。
Run: `dotnet build LubanAgent.slnx`
Expected: 成功。

- [ ] **Step 9: 提交**

```bash
git add LubanAgentCore/Protocol/Dtos/LlmWikiCatalogDtos.cs LubanAgentCore/Protocol/Dtos/LlmWikiDtos.cs LubanAgentCore/Protocol/AgentApiRoutes.cs LubanAgentCore/Services/Management/ILlmWikiManagementService.cs LubanAgentCore/Services/Management/LlmWikiManagementService.cs LubanAgentCore/Client/HttpLlmWikiManagementService.cs LubanAgentCore/Repositories/AgentUserRepository.cs LubanAgentWebHost/Controllers/LlmWikiController.cs LubanAgentWebHost/Services/WebLlmWikiService.cs LubanAgentWebHost/Services/WebWorkspaceService.cs LubanAgentWebHost/Services/WebSessionService.cs LubanAgentWebHost/Services/WebAgentService.cs LubanAgentWebHost/Services/WikiPathMapper.cs LubanAgent.Tests/LlmWikiPathMapperUnitTest.cs LubanAgent.Tests/AgentProtocolUnitTest.cs
git commit -m "feat: 知识库公共列表、发布、分组接口与只读会话边界"
```

---

### Task 7: 前端数据层与 14 语言包

**Files:**
- Modify: `web/src/lib/types.ts`
- Modify: `web/src/lib/wiki.ts`
- Modify: `web/src/stores/app.ts`
- Modify: `web/src/i18n/locales/zh-CN.ts`
- Modify: `web/src/i18n/locales/az.ts` … `zh-TW.ts`（共 13 个）

**Interfaces:**
- Produces:
  - `LlmWikiBase { workspaceId, name, groupName, visibility, isOwner, ownerName, rootPath?, isAuthorized, publishedAt?, lastActiveAt? }`
  - `wikiApi.list/publish/patchMeta/renameGroup`；`create(rootPath, name?, groupName?, isPublic?)` 返回 `Workspace`。
  - `visibleWikiBases`、`refreshVisibleWikiBases`、`setVisibleWikiBases`、`readonlyWikiWorkspaceIds`。
  - `workspaceName` 回落 `visibleWikiBases`；`wikiWorkspaceIds` 合并可见知识库。

- [ ] **Step 1: 加类型与 API**

`types.ts` 加 `LlmWikiBase`；`wiki.ts` 加：

```ts
list: (): Promise<LlmWikiBase[]> => get<LlmWikiBase[]>('/llmwiki/list') ?? [],
publish: (workspaceId: string, isPublic: boolean): Promise<LlmWikiBase> => post('/llmwiki/publish', { workspaceId, public: isPublic }),
patchMeta: (workspaceId: string, name: string | null, groupName: string | null): Promise<LlmWikiBase> => post('/llmwiki/patchMeta', { workspaceId, name, groupName }),
renameGroup: (from: string, to: string): Promise<number> => post<{ renamed: number }>('/llmwiki/renameGroup', { from, to }).then(v => v?.renamed ?? 0),
create: (rootPath: string, name?: string, groupName?: string, isPublic?: boolean) => post<Workspace>('/llmwiki/create', { rootPath, name: name?.trim() || null, groupName: groupName?.trim() || null, isPublic: isPublic === true }),
```

- [ ] **Step 2: 改 store**

`app.ts` 新增 `const [visibleWikiBases, setVisibleWikiBases] = createSignal<LlmWikiBase[]>([])` 与 `refreshVisibleWikiBases()`；`loadBootstrap` 成功后 `void refreshVisibleWikiBases()`。`workspaceName` 先查 bootstrap，再查 visible；`wikiWorkspaceIds` 合并 visible 的 id；新增 `readonlyWikiWorkspaceIds`（`!isOwner`）。

- [ ] **Step 3: 加 i18n 键**

在 `zh-CN.ts` 增加设计文档 §5.5 的键；其余 13 个语言包补齐同键（非中文可用英文短句，先保证 `i18n:check` 通过）。

- [ ] **Step 4: 验证**

Run: `cd LubanAgentWebHost/web && npm run i18n:check && npm run build`
Expected: 成功。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentWebHost/web/src/lib/types.ts LubanAgentWebHost/web/src/lib/wiki.ts LubanAgentWebHost/web/src/stores/app.ts LubanAgentWebHost/web/src/i18n/locales
git commit -m "feat: 知识库公共列表类型、API 与可见目录状态"
```

---

### Task 8: 知识库三栏页面与样式

**Files:**
- Create: `web/src/lib/wikiPanel.ts`
- Modify: `web/src/pages/LlmWiki.tsx`
- Modify: `web/src/styles.css`

**Interfaces:**
- Produces: 三栏页面；公共/我的分区；分组折叠；详情动作；新建弹窗；窄屏列表/详情切换。
- Consumes: Task 7 的 `LlmWikiBase`、`wikiApi`、`visibleWikiBases`；`ProjectSidebar`、`SideResizer`。

- [ ] **Step 1: 建 `wikiPanel.ts`**

照 `lib/agentPanel.ts` 实现独立宽度/收起：

- 键：`luban.web.wikiPanelWidth`、`luban.web.wikiPanelCollapsed`。
- 常量：`WIKI_PANEL_MIN_WIDTH = 240`、`WIKI_PANEL_DEFAULT_WIDTH = 300`、`WIKI_PANEL_MAX_RATIO = 0.45`、`DETAIL_MIN_WIDTH = 560`。
- 导出 `wikiPanelWidth/wikiPanelCollapsed/wikiPanelTarget/maxWikiPanelWidth/syncWikiPanelWidth/toggleWikiPanelCollapsed`。

- [ ] **Step 2: 重构 `LlmWiki.tsx`**

- 移除对 `sidebarCollapsed/sideWidth` 的依赖；改用 `wikiPanel`。
- 结构：`ProjectSidebar` + 项目栏 `SideResizer` + 中栏 + `SideResizer` + 详情。
- `bases` 改为 `LlmWikiBase[]`；`reload` 用 `wikiApi.list()` 并 `setVisibleWikiBases`。
- 分区：
  - `mine`：`bases.filter(b => b.isOwner)`；公共项带 `wiki.publicTag`。
  - `public`：`bases.filter(b => !b.isOwner)`；按 `groupName` 分组；行显示 `ownerName`。
- 分组：`groupName || t('wiki.ungrouped')`；有名分组 `localeCompare`，未分组置后；折叠状态 `collapsedSections/collapsedGroups`。
- 行操作：本人菜单（重命名/移动分组/发布/取消发布/删除）；他人公共仅管理员菜单（取消公共）；公共区不显示分组操作。
- 详情：本人显示根路径、授权、索引/重建/Lint/清空、重命名/删除；他人隐藏这些，显示作者/公共标签、统计、文件、检索、对话。
- 新建弹窗：名称、根路径、分组、设为公共（默认不勾）；创建后 `reload(newId)`。
- 窄屏：`narrow()` 且有选中时只渲染详情并给返回；无选中只渲染中栏；不在窄屏堆叠三栏。
- 删除/分组冲突/发布都用现有 `Dialog` 组件。

- [ ] **Step 3: 样式**

`styles.css` 增加 `.wiki-page`、`.wiki-side`、`.wiki-tree`、`.wiki-group`、`.wiki-group-head`、`.wiki-row`、`.wiki-section` 等；复用 `.home-side/.home-main` 尺寸与 `SideResizer`；760px 断点只渲染中栏或详情。

- [ ] **Step 4: 验证**

Run: `cd LubanAgentWebHost/web && npm run build`
Expected: 成功。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentWebHost/web/src/lib/wikiPanel.ts LubanAgentWebHost/web/src/pages/LlmWiki.tsx LubanAgentWebHost/web/src/styles.css
git commit -m "feat: 知识库三栏页面与公共/我的分组菜单"
```

---

### Task 9: 公共知识库会话的 Chat 只读处理

**Files:**
- Modify: `web/src/pages/Chat.tsx`
- Modify: `web/src/styles.css`（如需禁用态样式）

**Interfaces:**
- Consumes: `readonlyWikiWorkspaceIds`、`visibleWikiBases`、`workspaceName`。
- Produces: 公共知识库会话隐藏文件面板入口、禁用附件/快捷方式、提示不可用。

- [ ] **Step 1: 计算只读会话**

```ts
const readonlyWorkspace = () => readonlyWikiWorkspaceIds().has(session()?.workspaceId ?? '');
```

- [ ] **Step 2: 禁用入口**

- 「+」按钮、附件快捷键 `Ctrl+F`、粘贴/拖拽 `addFiles` 在 `readonlyWorkspace()` 时早退并 `showToast(t('wiki.publicNoAttach'), 'info')`。
- 「查看工作区」按钮在 `readonlyWorkspace()` 时隐藏；若面板已打开，effect 关闭并卸载。
- `agentMenuAllowed` / `todoPanelEnabled` 已由 `wikiWorkspaceIds` 覆盖，确认公共 id 在其中。

- [ ] **Step 3: 验证**

Run: `cd LubanAgentWebHost/web && npm run build`
Expected: 成功。

- [ ] **Step 4: 提交**

```bash
git add LubanAgentWebHost/web/src/pages/Chat.tsx LubanAgentWebHost/web/src/styles.css
git commit -m "feat: 公共知识库会话禁用附件与目录面板"
```

---

### Task 10: 全量验证、手动冒烟与 framework 发包收尾

**Files:**
- Modify: `LubanAgentCore/LubanAgentCore.csproj`（发包后改回）
- 无产品代码新增

- [ ] **Step 1: framework 构建与测试**

Run: `cd luban-framework && dotnet build LuBan.FrameWork.sln && dotnet test LuBan.XTestProject/LuBan.UnitTestProject.csproj --filter "FullyQualifiedName~WorkspaceDescriptorUnitTest"`
Expected: 成功。

- [ ] **Step 2: agent 构建与测试**

Run: `cd luban-agent && dotnet build LubanAgent.slnx && dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj`
Expected: 成功；若失败，先排查本次改动，不接受“环境原因”以外的结论。

- [ ] **Step 3: 前端验证**

Run: `cd LubanAgentWebHost/web && npm run i18n:check && npm run build`
Expected: 成功。

- [ ] **Step 4: 手动 HTTP 冒烟（两账号）**

1. A 建知识库并索引 → 设为公共 → B 在「公共」区看到，能看统计/文件/检索，能开会话提问。
2. B 的公共会话无文件面板/附件；工具调用无写操作；A 的目录文件时间戳不变。
3. B 用 A 的 workspaceId 调 `delete/index/rebuild/clear/prepareIngest/patchMeta` → 404。
4. A 取消公共 → B 列表消失；B 的旧会话再发消息 → 409（`CoreWorkspaceResolver` 解析不到）。
5. 用户 A 建项目 `D:\x` 后 B 建知识库 `D:\x` → 409；A 建知识库后 B 建项目同路径 → 409。
6. 三栏宽屏拖动、窄屏列表/详情切换、分组折叠/搜索、管理员取消公共。

记录每步结果；失败项写明接口与响应。

- [ ] **Step 5: 通知人工发 framework 包**

告诉人工：`LuBan.AIAgent` 的 `WorkspaceDescriptor.ReadOnly` 已改并本地验证；请按日期制递增版本并发布到 nexus3。**不要自行改版本号/发包。**

- [ ] **Step 6: 发包后改回 PackageReference 并复测**

把 `LubanAgentCore.csproj` 的 `TEMP-LOCAL-VERIFY` ProjectReference 改回：

```xml
<PackageReference Include="LuBan.AIAgent" Version="<人工发布的版本>" />
```

重跑 Step 2 与 Step 3。提交：

```bash
git add LubanAgentCore/LubanAgentCore.csproj
git commit -m "build: 知识库只读标记改用已发布 framework 版本"
```

---

## Self-Review

- **Spec coverage：**
  - 独立 `ai_llmwiki_meta`、分组/可见性/发布时间 → Task 2。
  - 可见性查询、发布、分组、管理员取消公共 → Task 3。
  - framework `ReadOnly` + 公共只读 Profile/工具组 → Task 1 + Task 4。
  - 读/写边界、路径脱敏、同路径跨类型 → Task 5 + Task 6。
  - 三栏 UI、公共/我的、分组、详情、新建 → Task 8。
  - 会话只读（附件/文件面板）→ Task 6 + Task 9。
  - i18n 14 包 → Task 7。
  - 地址唯一与旧库升级验证 → Task 10。
- **类型一致性：** `WorkspaceDescriptor.ReadOnly`（framework）→ `CoreWorkspaceResolver` 写入 → `CoreAgentProfileResolver`/`WebAgentService` 读取；`WorkspaceInfo.IsReadOnly` → `ToDescriptor`；`LlmWikiBaseDto` 字段与前端 `LlmWikiBase` 对齐。
- **未覆盖项：** 数据库真实行行为、Web 静态服务的端到端权限无法在现有 MSTest 中直接覆盖，放在 Task 10 手动冒烟；framework 发包后的 PackageReference 复测单独成步。