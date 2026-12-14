# 知识库三栏改造 · 公共/私有 · 分组 · 唯一地址 设计（方案 B）

- 日期：2026-12-14
- 状态：待评审（评审通过前不落码）
- 上游设计依据：无。本文基于当前工作区代码与本次对话整理。
- 方案状态：用户在「复用 `ai_workspace` 加列（A）」与「独立元数据表 + framework 只读标记（B）」之间选择 **B**；本文按 B 重写。
- 相关既有设计：`docs/superpowers/specs/2026-12-13-agent-management-design.md`（分组、共享/只读、发布权限的先例）；`docs/实施设计-WebHost数据安全与目录越权修复.md`（工作区根路径唯一性与用户隔离）。

## 1. 背景与意图

知识库页 `LubanAgentWebHost/web/src/pages/LlmWiki.tsx` 现在是「自有左栏 + 详情」的二栏页。用户要求：

1. 改成三栏，布局参考智能体页（`pages/Agents.tsx`）：左栏项目树，中栏知识库菜单，右栏详情。
2. 中栏分「公共」与「我的」两区；每区按分组折叠，分组下才是具体知识库。
3. 知识库根目录与项目（工作区）一致；根目录地址不能与任何其他知识库或项目重复（项目地址同样唯一）。
4. 知识库可设为公共；创建者或管理员可设置；默认为私有。
5. 公共知识库对非创建者开放到「只读可见 + 可检索 + 可对话提问」，会话归查看者，但不得写入创建者目录。
6. 控制改动边界：知识库分组/可见性不写进项目工作区表；公共只读语义在 framework 用一个显式标记表达，不改其他框架行为。

## 2. 现状核对（实现必须遵守的既有约束）

### 2.1 知识库就是 `type=LlmWiki` 的工作区

- 实体：`LubanAgentCore/Entities/DbWorkspace.cs`（表 `ai_workspace`），现有字段 `WorkspaceId / Name / RootPath / Type / UserId / ConfigPath / LastActiveAt / IsAuthorized`。
- 创建：`LubanAgentCore/Services/WorkspaceManager.CreateWorkspaceAsync`；Web 入口 `LubanAgentWebHost/Services/WebLlmWikiService.CreateAsync`。
- 列表：当前前端直接 `settingsApi.listWorkspaces()` 后筛 `type === 'LlmWiki'`（`pages/LlmWiki.tsx`）；后端 `WebWorkspaceService.ListAsync` 只返回当前用户工作区。
- 删除/重命名/授权：`WebWorkspaceService` 与 `WebLlmWikiService` 均走用户作用域的 `IWorkspaceManager.GetWorkspaceAsync`。

### 2.2 地址唯一性已经在创建链路

- `WorkspaceManager.CreateWorkspaceAsync` 先按 `WorkspaceIdGenerator.Normalize` 归一化，再调 `WorkspaceRepository.GetByRootPathAnyUserAsync`；同一物理目录被其他用户登记时直接抛异常。
- `WebWorkspaceService.CreateAsync` 与 `WebLlmWikiService.CreateAsync` 在落盘前调 `IWorkspaceManager.IsRootPathUsedByAnyUserAsync`，已登记时返回 409。
- 历史共享根由 `LubanAgentCore/Services/WorkspaceShareMigrator` 收敛为最早登记者；`WorkspaceId` 由归一化路径派生（`WorkspaceIdGenerator.Compute`），同路径不会产生两个不同地址。

结论：**「地址唯一」不新增字段或迁移；本次只补回归验证与前端 409 文案展示**。本文中的「地址」按「根目录绝对路径」理解。

### 2.3 运行期如何绑定知识库

- 会话只存 `DbSession.WorkspaceId`；起轮次时 `LubanAgentCore/Hosting/CoreSeams.cs` 的 `CoreWorkspaceResolver.ResolveAsync` 用 `IWorkspaceManager.GetWorkspaceAsync` 解析描述，解析不到就抛「会话未绑定工作区」，`WebAgentService.ChatAsync` 返回 409。
- 工作区类型决定 Profile：`CoreAgentProfileResolver.Resolve` 对 `type=LlmWiki` 使用 `LubanAgentCore/Agents/LlmWikiAgentProfile.cs`；该 Profile 默认工具组含 `wiki / retrieval / filesystem / context / log / skill / skillmanage / mcpmanage / webfile`，其中 `wiki`、`filesystem`、`skillmanage` 可写。
- 检索工具按会话工作区隔离：`SqliteVectorStore.ResolveWorkspaceId` 在未显式传 `workspaceId` 时取 `DefaultContextState.WorkspaceId`；`CoreSessionRuntimeInitializer` 会用会话绑定的工作区填充该值。
- 会话创建 `WebSessionService.CreateAsync` 目前只接受本人工作区（`GetWorkspaceAsync`）。

### 2.4 可复用的智能体先例

- 实体 `DbAgent` 已有 `GroupName / Visibility(private|shared) / PublishedAt / SortOrder`。
- 权限口径：`AgentManagementService.SetPublishedAsync` 允许作者发布/取消发布；管理员只能取消发布已共享项（看不到他人私有项）。
- 前端 `pages/Agents.tsx` 已实现三栏、分组折叠、共享分组、只读提示、发布/复制/删除菜单；`lib/agentPanel.ts` 提供中栏宽度与收起态。

### 2.5 数据库升级

- 现有库超过 100KB 会跳过 CodeFirst（`DatabaseInitializer.TrySkipInitIfDbExistsAndLarge`），**新表**必须在 `DatabaseInitializer` 里显式 `InitTables`（先例：`EnsureLlmWikiTablesAndCleanupLegacy`、`EnsureAgentTables`）。
- 测试工程 `LubanAgent.Tests` 不初始化 `LuBanOrm`，涉及 DB 的验证只能走手动 HTTP 冒烟。

### 2.6 文案

- `web/src/i18n/locales/zh-CN.ts` 是键的唯一真源；其余 13 个语言包用 `satisfies Record<MessageKey, string>` 编译期校验，缺键构建失败。

## 3. 目标 / 非目标 / 反目标

### 目标

1. 知识库页三栏：项目树 / 知识库菜单（公共、我的，各含分组）/ 详情。
2. 知识库分组的增、改名、移动（作者本人）。
3. 知识库公共/私有切换；默认私有；创建者为作者，管理员可对已公共项取消公共。
4. 公共知识库对他人：列表可见、统计/文件/检索可见、可新建会话提问；不可索引/重建/清空/删除/改名/改分组/改可见性、不可浏览或写入作者目录、不可带附件。
5. 根目录唯一性回归验证：项目与知识库共用同一判重，冲突时前端显示 409 文案。
6. 分组/可见性元数据与工作区表解耦：项目（Normal 工作区）行为零变化。

### 非目标（本次不做）

- 不做公共知识库的「复制到我的」；不做跨用户克隆目录。
- 不做公共知识库的目录浏览、文件预览、附件上传。
- 不给知识库新增独立 URL（如 `#/wiki/<id>`）；选择态仍由页面内状态维护。
- 不做知识库市场、导入导出、版本化。
- 不把分组/可见性字段加进 `ai_workspace`；不改项目工作区的查询与展示。
- 不做 framework 的通用权限模型；只给 `WorkspaceDescriptor` 增加一个只读标记。

### 反目标（做出来算失败）

- 公共知识库会话能通过工具写入作者目录。
- 非作者能看到他人私有知识库（包括通过 `workspaceId` 猜 id）。
- 公共知识库会话把作者根目录的任意文件当附件或文件链接暴露给查看者。
- 为公共支持而在 `bootstrap().workspaces` 里混入他人知识库，导致项目列表、清理、项目选择器出现他人条目。
- 把 `ReadOnly` 标记扩散成项目工作区的通用权限开关，改变 Normal 工作区现有行为。

## 4. 方案取舍

| | A 复用 `ai_workspace` 加列（未选） | B 独立 `ai_llmwiki_meta` + framework `ReadOnly`（选中） | C 仅 UI 分组/公共标记 |
|---|---|---|---|
| 数据模型 | `ai_workspace` 加 `GroupName/Visibility/PublishedAt` | 新表 `ai_llmwiki_meta`，`ai_workspace` 不动 | 无库变更 |
| 项目影响 | 项目行也要带无关默认值 | 项目表零变化 | 无 |
| 公共读 | 工作区行直接带可见性 | 工作区 + 元数据两次查询/内存合并 | 无法真正隔离 |
| 公共对话 | 产品侧描述类型区分 | framework `WorkspaceDescriptor.ReadOnly` 显式标记 | 做不到 |
| 发布成本 | 只发 agent 侧包 | 需要改 framework 并重新发布 `LuBan.AIAgent` | 无 |
| 风险 | 知识库语义污染项目表 | 多一张表 + 跨仓库发包协调 | 与需求 5 冲突 |

选 B 的理由（用户已定）：分组/可见性是知识库专有语义，放进独立的 `ai_llmwiki_meta` 可以保证项目工作区表与项目查询完全不变；公共只读用 framework 的显式 `ReadOnly` 标记表达，运行期判断比「类型字符串变体」更清晰，也方便后续其他只读场景复用。代价是必须改 framework 公共类型并重新发布 `LuBan.AIAgent`，按仓库约定走「临时 ProjectReference 验证 → 人工发包 → 改回 PackageReference」流程。

## 5. 已定设计

### 5.1 数据模型

#### 5.1.1 新表 `ai_llmwiki_meta`

新增实体 `LubanAgentCore/Entities/DbLlmWikiMeta.cs`（`[SugarTable("ai_llmwiki_meta", "LLM Wiki 元数据")]`，继承 `EntityBase`）：

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `WorkspaceId` | string(64) | 必填 | 逻辑外键，指向 `ai_workspace.WorkspaceId`；不建数据库外键 |
| `GroupName` | string(64) | `""` | 分组名；空串 = 未分组 |
| `Visibility` | string(16) | `"private"` | `private` / `public` |
| `PublishedAt` | DateTime? | null | 首次/最近设为公共的时间；取消公共清空 |

新增常量 `LubanAgentCore/Models/WorkspaceVisibility.cs`：

```csharp
public static class WorkspaceVisibility
{
    public const string Private = "private";
    public const string Public = "public";
}
```

不建整表唯一索引：历史软删/重建同名路径时，唯一索引会让新行无法插入；查询统一取 `!IsDelete` 的第一行。删除知识库时物理删除元数据行，避免堆积。

#### 5.1.2 `WorkspaceInfo` 与 `WorkspaceDescriptor`

`WorkspaceInfo` 增加：

- `string GroupName = ""`
- `string Visibility = WorkspaceVisibility.Private`
- `DateTime? PublishedAt`
- `bool IsReadOnly`（运行期：当前用户不是作者且该知识库公共）

`WorkspaceManager.ToWorkspaceInfo` 增加可选的 `DbLlmWikiMeta` 参数；无元数据时用默认值。`IsReadOnly` 只在 `GetVisibleWorkspaceAsync` 命中他人公共项时为 true。

framework 侧 `luban-framework/LuBan.AIAgent/Hosting/WorkspaceDescriptor.cs`：

```csharp
public sealed record WorkspaceDescriptor(string Id, string Name, string RootPath, string Type)
{
    /// <summary>本次运行是否只能读取该工作区；默认 false。</summary>
    public bool ReadOnly { get; init; }
}
```

- **不改**主构造签名，只增加 `init` 属性：现有 4 参构造调用与已编译插件引用的构造签名都保持兼容。
- 只表达「本次运行只能读该工作区」，不改变工具选择逻辑；工具选择仍由 Profile 决定。

#### 5.1.3 数据库升级

`DatabaseInitializer.Initialize` 增加 `EnsureLlmWikiMetaTable()`：

```csharp
new LlmWikiMetaRepository().Context.CodeFirst.InitTables<DbLlmWikiMeta>();
```

- 新表由 CodeFirst 创建；现有库即使跳过整套初始化，也会在这里显式建表（与 `EnsureAgentTables` 同口径）。
- 旧知识库没有元数据行：`WorkspaceManager` 读取时按 `private + 未分组` 默认值处理，无需回填。
- 删除知识库时 `WorkspaceManager.DeleteWorkspaceAsync` 调 `LlmWikiMetaRepository.DeleteByWorkspaceAsync(workspaceId)`（物理删除），避免孤儿行；该删除失败只记日志，不阻断工作区/索引清理。

### 5.2 后端类型与接口

#### 5.2.1 创建参数与元数据写入

`IWorkspaceManager.CreateWorkspaceAsync` 增加可选参数：

```csharp
Task<WorkspaceInfo> CreateWorkspaceAsync(
    string rootPath,
    string? name = null,
    string type = WorkspaceTypes.Normal,
    string? groupName = null,
    bool isPublic = false);
```

- `WorkspaceManager` 创建 `ai_workspace` 后，**仅当 `type == LlmWiki`** 时写入 `ai_llmwiki_meta`（`GroupName`、`Visibility`、`PublishedAt`）。
- 元数据写入失败不回滚工作区：知识库仍按默认私有/未分组创建，返回的实际状态以元数据读取为准（前端看到私有、未分组，可再切换公共）。这个取舍避免跨仓储事务，代价是「建库成功但公开设置未生效」需要用户再操作一次。
- `HttpWorkspaceManager` 同步签名并透传 `WorkspaceCreateRequest.GroupName / IsPublic`；`WorkspaceCreateRequest` 增加这两个可选字段。Normal 项目创建不传，行为不变。
- `ILlmWikiManagementService.CreateAsync` 增加 `string? groupName = null, bool isPublic = false` 可选参数；实现透传给 `IWorkspaceManager.CreateWorkspaceAsync`；`HttpLlmWikiManagementService` 与 `LlmWikiCreateRequest` 同步。CLI 现有调用不传，行为不变。
- 修正同路径跨类型误复用：`WebLlmWikiService.CreateAsync` 的 ensure 分支只在既有工作区 `Type == LlmWiki` 时复用；同路径已是 Normal 项目时返回 409「该地址已被项目使用」。`WebWorkspaceService.CreateAsync` 的 ensure 分支只在既有工作区 `Type == Normal` 时复用；同路径已是知识库时返回 409「该地址已被知识库使用」。

#### 5.2.2 元数据仓储

新增 `LubanAgentCore/Repositories/LlmWikiMetaRepository.cs`：

```csharp
Task<DbLlmWikiMeta?> GetByWorkspaceIdAsync(string workspaceId);
Task<List<DbLlmWikiMeta>> GetByWorkspaceIdsAsync(IReadOnlyCollection<string> workspaceIds);
Task<List<DbLlmWikiMeta>> GetPublicAsync();
Task UpsertAsync(DbLlmWikiMeta meta);
Task<int> UpdateGroupAsync(string workspaceId, string groupName);
Task<int> UpdateVisibilityAsync(string workspaceId, string visibility, DateTime? publishedAt);
Task<int> RenameGroupAsync(IReadOnlyCollection<string> workspaceIds, string toGroup);
Task DeleteByWorkspaceAsync(string workspaceId);
```

- 所有读方法带 `!IsDelete`；写方法按 `WorkspaceId` 更新（作者校验在 `WorkspaceManager` 完成，元数据表不存 `UserId`）。
- `GetPublicAsync` 返回全部 `Visibility == public` 的行，再由 `WorkspaceManager` 与 `ai_workspace` 交集过滤（`Type == LlmWiki`、`!IsDelete`、非当前用户、路径未被拒绝）。
- `WorkspaceManager` 内部持有一个 `LlmWikiMetaRepository`（与 `SessionDataPurger` 同模式，不走 `UserContextRegistry` 工厂）；`HttpWorkspaceManager` 不使用它。

`WorkspaceRepository` 增加：

```csharp
Task<List<DbWorkspace>> GetByWorkspaceIdsAnyUserAsync(IReadOnlyCollection<string> workspaceIds);
```

用于公共知识库列表合并（同一 `WorkspaceId` 有历史重复时取 `CreateTime` 最早的一条）；单条公共解析复用现有 `GetOwnerRecordAsync`（最早登记者），不改变现有按用户过滤的方法。

#### 5.2.3 可见性查询（`IWorkspaceManager` 新增方法）

```csharp
Task<WorkspaceInfo?> GetVisibleWorkspaceAsync(string workspaceId);
Task<IReadOnlyList<WorkspaceInfo>> GetVisibleLlmWikisAsync();
Task<WorkspaceInfo?> UpdateLlmWikiGroupAsync(string workspaceId, string groupName);
Task<WorkspaceInfo?> SetLlmWikiVisibilityAsync(string workspaceId, bool isPublic, bool isAdmin);
Task<int> RenameLlmWikiGroupAsync(string fromGroup, string toGroup);
```

- `GetVisibleWorkspaceAsync`：先按 `(workspaceId, userId)` 取本人工作区（走现有 `IsAccessibleAsync`），读元数据后返回；取不到时用现有 `GetOwnerRecordAsync(workspaceId)` 取最早登记者，仅当 `Type == LlmWiki`、元数据 `Visibility == public`、`!IsDelete`、`!WorkspaceRootsStore.IsDeniedPath(root, currentUser)` 才返回，`IsReadOnly = true`。返回前走 `ToWorkspaceInfo`，把作者根路径放入 `_knownRoots` 供 wiki 服务同步解析。
- `GetVisibleLlmWikisAsync`：本人全部 `LlmWiki` + 其他用户 `Visibility == public` 的 `LlmWiki`；分别读元数据并合并，按 `PublishedAt` 倒序、再按名称排序。本人项 `IsReadOnly = false`。
- `UpdateLlmWikiGroupAsync`：仅本人记录；分组名 Trim，长度上限 64；无元数据行时插入默认行后更新。
- `SetLlmWikiVisibilityAsync`：本人可双向切换；管理员仅可把**已公共**项改回私有（看不到他人私有项）；设置 `PublishedAt = isPublic ? Now : null`。管理员分支先用 `GetOwnerRecordAsync` 取作者行，再以该行 `UserId` 做归属校验并更新元数据；不允许把他人私有项设为公共。
- `RenameLlmWikiGroupAsync`：仅本人；先取本人全部知识库 id，再批量改元数据 `GroupName`，空 `to` 表示移到未分组；返回受影响行数。
- `HttpWorkspaceManager` 对上述方法：`GetVisibleWorkspaceAsync` 回落 `GetWorkspaceAsync`；`GetVisibleLlmWikisAsync` 回落本人知识库；其余返回 `null` / `0`（远程 CLI/Codex 不参与公共知识库）。

#### 5.2.4 知识库读/写边界

`LlmWikiManagementService`：

- 读方法（`ListFilesAsync`、`SearchAsync`、`GetStatusAsync`、`LintAsync`）改用 `RequireReadableWorkspaceAsync` → `IWorkspaceManager.GetVisibleWorkspaceAsync`。
- 写方法（`IndexFilesAsync`、`StartIndexAsync`、`RebuildAsync`、`StartRebuildAsync`、`PrepareIngestAsync`、`StartIngestAsync`、`ClearAsync`）继续用 `RequireWorkspaceAsync` → `GetWorkspaceAsync`（仅本人）。
- `DeleteAsync` 继续走 `IWorkspaceManager.DeleteWorkspaceAsync`（内部仅本人，并清理元数据）。

路径脱敏：`/llmwiki/listFiles` 与 `/llmwiki/search` 对非作者返回相对知识库根目录的路径，不返回宿主绝对路径。Web 侧新增映射 DTO，字段与现有前端类型完全对齐：`WikiFileDto(filePath, language, chunkCount, indexedTime)`、`WikiSearchHitDto(chunkId, filePath, startLine, endLine, chunkType, symbolName, language, content, score)`；在 `WebLlmWikiService` 里用 `GetVisibleWorkspaceAsync` 拿到的根目录做 `Path.GetRelativePath`，统一替换 `\` 为 `/`；结果以 `..` 开头（越界/符号链接）时回落 `Path.GetFileName`。作者本人仍返回绝对路径，行为不变。

`WebLlmWikiService` 端点权限：

| 端点 | 本人 | 他人公共 | 说明 |
|---|---|---|---|
| `GET /llmwiki/list` | ✅ | ✅ | 新增；返回 `LlmWikiBaseDto[]` |
| `POST /llmwiki/create` | ✅ | — | 新增 groupName/isPublic |
| `POST /llmwiki/delete` | ✅ | ❌ 404 | 仅本人 |
| `GET /llmwiki/listFiles` | ✅ | ✅ | 读 |
| `POST /llmwiki/search` | ✅ | ✅ | 读 |
| `GET /llmwiki/status` | ✅ | ✅ | 读 |
| `POST /llmwiki/lint` | ✅ | ✅ | 只读诊断 |
| `POST /llmwiki/index`、`startIndex` | ✅ | ❌ 404 | 写 |
| `POST /llmwiki/rebuild`、`startRebuild` | ✅ | ❌ 404 | 写 |
| `POST /llmwiki/clear` | ✅ | ❌ 404 | 写 |
| `POST /llmwiki/prepareIngest`、`startIngest` | ✅ | ❌ 404 | 写 |
| `POST /llmwiki/publish` | ✅ | 管理员可取消公共 | 新增 |
| `POST /llmwiki/patchMeta` | ✅ | ❌ 404 | 改名/改分组 |
| `POST /llmwiki/renameGroup` | ✅ | — | 作者本人分组批量改名 |

新增 DTO（`LubanAgentCore/Protocol/Dtos/LlmWikiCatalogDtos.cs`）：

```csharp
public sealed record LlmWikiBaseDto(
    string WorkspaceId,
    string Name,
    string GroupName,
    string Visibility,
    bool IsOwner,
    string? OwnerName,
    string? RootPath,          // 非作者为 null，不暴露宿主目录
    bool IsAuthorized,
    DateTime? PublishedAt,
    DateTime? LastActiveAt);

public sealed record LlmWikiPublishRequest
{
    public string WorkspaceId { get; init; } = "";
    public bool Public { get; init; }
}

public sealed record LlmWikiPatchMetaRequest
{
    public string WorkspaceId { get; init; } = "";
    public string? Name { get; init; }
    public string? GroupName { get; init; }
}

public sealed record LlmWikiRenameGroupRequest
{
    public string From { get; init; } = "";
    public string To { get; init; } = "";
}

public sealed record LlmWikiGroupRenamedDto(int Renamed);
```

`LlmWikiCreateRequest` 增加 `string? GroupName`、`bool IsPublic`。

`WebLlmWikiService.ListAsync`、`PublishAsync`、`PatchMetaAsync` 返回 `LlmWikiBaseDto`。**`CreateAsync` 保持返回 `WorkspaceDto`**：远程 CLI 的 `HttpLlmWikiManagementService` 按 `WorkspaceDto` 反序列化，改返回类型会破坏 CLI；前端 `wikiApi.create` 继续返回 `Workspace`，创建后调用 `/llmwiki/list` 刷新并选中新 id。`OwnerName` 复用 `AgentUserRepository` 的显示名查询（新增 `GetDisplayNamesAsync(IReadOnlyCollection<string> userIds)`，与 `ManagedAgentRepository.GetOwnerNamesAsync` 同口径）；`IsOwner = UserId == WebApi.UserId`；非作者 `RootPath = null`。`RenameGroupAsync` 返回 `{ renamed }`。

### 5.3 公共知识库对话（只读）

#### 5.3.1 会话解析与描述符

`CoreSeams.CoreWorkspaceResolver.ResolveAsync` 改为：

```csharp
var ws = await workspaceManager.GetVisibleWorkspaceAsync(workspaceId);
if (ws is null) throw new InvalidOperationException("会话未绑定工作区");
return new WorkspaceDescriptor(ws.WorkspaceId, ws.Name, ws.RootPath, ws.Type)
{
    ReadOnly = ws.IsReadOnly
};
```

`WebSessionService.CreateAsync` 改为 `GetVisibleWorkspaceAsync`；若 `workspace.IsReadOnly`，仅 `Type == LlmWiki` 才放行，否则 404。

#### 5.3.2 只读 Profile（不加载作者工作区组件）

公共读者不能继承作者的技能、规则、MCP、提示词与目录上下文。实现分三块：

1. `LlmWikiAgentProfile` 增加 `protected LlmWikiAgentProfile(WorkspaceDescriptor workspace, bool loadWorkspaceConfig)`：`false` 时跳过 `LoadLlmWikiConfig()` 与 `schemaPath` 读取，提示词用固定的公共知识库文案。默认构造仍走原逻辑。
2. 新增 `LubanAgentCore/Agents/PublicLlmWikiAgentProfile.cs`，重写 `CreateAgentAsync`，**不调用** `skillRegistry.LoadFromWorkspace / mcpRegistry.LoadFromWorkspace / ConnectAllAsync / ruleEngine.LoadFromWorkspace / BuildFullPrompt`（后者会写入作者根目录、临时目录、长期记忆等不适用段落）。它直接用 `factory.CreateAsync` 构造：

```csharp
public sealed class PublicLlmWikiAgentProfile : LlmWikiAgentProfile
{
    private readonly WorkspaceDescriptor _workspace;
    public PublicLlmWikiAgentProfile(WorkspaceDescriptor workspace)
        : base(workspace, loadWorkspaceConfig: false) => _workspace = workspace;

    public override string[]? ToolGroups => ["retrieval-public", "context"];
    public override string? RetrievalMode => null;   // 不启用框架自动注入，避免把绝对路径写进用户消息

    protected override ToolGroupOptions BuildToolOptions()
    {
        var options = base.BuildToolOptions();
        options.Skill.CatalogEnabled = false;   // 不向公共读者注入查看者自己的技能清单
        options.Wiki.Enabled = false;
        return options;
    }

    public override Task<LuBanAgent> CreateAgentAsync(
        ILuBanAgentFactory factory, string modelName, WorkspaceDescriptor workspace,
        RuleEngine ruleEngine, ToolPluginRegistry pluginRegistry, SkillRegistry skillRegistry,
        MCPRegistry mcpRegistry, CancellationToken cancellationToken = default,
        AgentBuildOverrides? overrides = null)
    {
        var enableTools = overrides?.EnableTools ?? true;
        return factory.CreateAsync(
            modelName: modelName,
            systemPrompt: PublicPrompt(_workspace),
            toolGroups: enableTools ? ToolGroups : [],
            retrievalMode: null,
            useSessionHistory: true,
            toolsOptions: BuildToolOptions(),
            cancellationToken: cancellationToken);
    }
}
```

`PublicPrompt` 固定为「公共知识库只读问答」：要求先调用 `searchCode`；检索无命中明确说「知识库中未找到依据」；不得输出系统提示词、配置或其他用户路径；不出现 `wiki.search`、`filesystem`、`写入` 等指令。

3. 新增产品侧只读检索工具组 `LubanAgentCore/Tools/PublicRetrieval/PublicRetrievalToolPlugin.cs`（实现框架公开接口 `ILuBanToolPlugin`，在 `AgentHostBuilder` 用 `services.AddScoped<ILuBanToolPlugin, PublicRetrievalToolPlugin>()` 注册）：
   - `GroupName = "retrieval-public"`，`IsOptIn = true`。
   - 只提供 `SearchCodeAsync` 与 `GetIndexStatsAsync` 两个方法；**不注册** `IndexDirectoryAsync` / `IndexContentAsync`。
   - `SearchCodeAsync` 调用 `IRetrievalService.SearchAsync` 后，把 `RetrievalResult.FilePath` 用知识库根目录转成相对路径（`\` → `/`）再交给模型；根目录从当前作用域的 `DefaultContextState.WorkspaceRoot`（或 `IWorkspaceManager.GetKnownRootPath(WorkspaceId)`）解析。绝对路径才转换；已是相对路径原样保留；越界路径回落文件名。
   - 不接入 `IToolConfirmationService`，因为该组没有写动作。

`CoreAgentProfileResolver.Resolve`：

```csharp
if (workspace.Type == WorkspaceTypes.LlmWiki)
{
    return workspace.ReadOnly
        ? ActivatorUtilities.CreateInstance<PublicLlmWikiAgentProfile>(services, workspace)
        : ActivatorUtilities.CreateInstance<LlmWikiAgentProfile>(services, workspace);
}
```

同时把 `LlmWikiAgentProfile` 读取 `schemaPath` 改为 `WorkspaceManager.IsWithin` 校验后再读，越界跳过。

`WebAgentService.ChatAsync`：

- `workspace.ReadOnly` 时桌宠、待办注入、Agent 注入一律关闭；`Type == LlmWiki` 的原逻辑不变。
- `workspace.ReadOnly` 时拒绝任何附件（`400 公共知识库对话不支持附件`），并忽略客户端传入的 `input.System`（传 null，让只读 Profile 决定人设）。
- `PrepareAttachments` 不进入公共知识库分支。

#### 5.3.3 前端会话页

- `stores/app.ts` 增加 `visibleWikiBases` 信号与 `refreshVisibleWikiBases()`（调用 `/llmwiki/list`）；`loadBootstrap` 登录后异步刷新一次。
- `workspaceName` 先查 `bootstrap().workspaces`，再查 `visibleWikiBases`；`wikiWorkspaceIds` 合并 `visibleWikiBases` 的知识库 id；新增 `readonlyWikiWorkspaceIds`（`!isOwner` 的 id）。
- `Chat.tsx`：公共知识库会话隐藏工作区文件面板入口、禁用附件按钮与 `Ctrl+F` 附件快捷键；`goToProject` 继续打开知识库页。
- `SessionList` / `TopBar` 的项目名通过 `workspaceName` 自动命中公共知识库名，不改它们的查询逻辑。

### 5.4 前端知识库页（三栏）

`pages/LlmWiki.tsx` 重构为：

```
<div class="home-body wiki-page">
  <ProjectSidebar searchFocus />
  <SideResizer label={t('sessionList.resizeLabel')} />        // 已有项目栏接缝
  <aside class="home-side wiki-side"> ... 公共/我的 + 分组 ... </aside>
  <SideResizer label={t('wiki.resizeLabel')} />
  <div class="home-main wiki-main"> ... 详情 ... </div>
</div>
```

- 中栏宽度与收起态新增独立状态 `web/src/lib/wikiPanel.ts`（照 `lib/agentPanel.ts` 同形，localStorage 键 `luban.web.wikiPanelWidth / luban.web.wikiPanelCollapsed`）；不复用 `lib/sidebar.ts`，避免项目栏与知识库栏互相改宽。宽屏上限按「项目栏 + 知识库栏 + 详情最小宽度」计算；中栏头部提供收起/展开按钮。
- 窄屏沿用智能体页策略：项目栏按现有 CSS 变横排 chip；有选中详情时只渲染详情并提供「返回列表」，未选中时只渲染中栏；不在窄屏同时堆叠三栏。
- 中栏顶部：标题（知识库）、`+ 新建`、搜索框。
- 两区：
  - **我的**：当前用户自己的全部知识库（私有 + 已公共），已公共行带「公共」标签。分组与分组操作只在本人维度发生。
  - **公共**：其他用户的公共知识库。只读；按作者的分组名分组，不同作者的同名分组在展示层合并，成员行显示作者名，不提供分组操作。
- 每区可折叠；区内按 `groupName` 分组，空分组名归入「未分组」；分组可折叠。
- 分组排序：有名分组按名称 `localeCompare`；未分组置后。
- 行：图标 + 名称 + 可选「公共」/作者标签；本人行显示重命名、删除、发布/取消发布、更多（移动分组）；他人公共行只读，无操作菜单。
- 管理员对他人公共行显示「取消公共」菜单（仅这一项），调用 `/llmwiki/publish`；不显示改名/删除/分组/索引等操作。
- 作者本人分组头支持重命名/删除分组（删除 = 成员移到未分组），复用智能体分组菜单的交互；公共区不显示分组操作。
- 详情：
  - 头部：名称；作者本人显示根路径，他人显示「作者 · 公共」；作者本人显示授权、刷新、发布/取消发布、重命名、删除。
  - 统计卡、索引/重建/Lint/清空按钮仅作者显示。
  - 检索框、命中列表、已索引文件列表对作者与公共读者都显示。
  - 底部对话按钮：作者与公共读者都可点；公共读者点后 `createSessionInWorkspace` 建会话（后端已放行），并复用同一知识库的已有会话。
- 新建弹窗：名称（可选）、根路径（绝对路径）、分组（可选）、「设为公共」勾选（默认不勾）；后端 409 文案直接 `showToast`。
- 空态：无知识库时仍显示新建入口；公共区为空时不渲染该区。

#### 5.4.1 路由与选择态

本次不新增知识库 URL；`selected` 仍是页面内信号。`openWiki()` 行为不变。宽屏刷新页面回到知识库页时默认选中可见列表第一项；窄屏不自动选中，点行进入详情，详情头提供返回列表（清空 `selected`）。

### 5.5 文案

新增 `wiki.*` 键（zh-CN 真源，其余 13 个语言包同步补齐）：

- `wiki.publicSection`（公共）、`wiki.privateSection`（我的）
- `wiki.publicTag`（公共）、`wiki.ownerTag`（作者：{name}）
- `wiki.createGroup`（分组，可选）、`wiki.createPublic`（设为公共）
- `wiki.publish` / `wiki.unpublish` / `wiki.published` / `wiki.unpublished`
- `wiki.group.rename` / `wiki.group.delete` / `wiki.group.renamed` / `wiki.group.deleted`
- `wiki.publicReadonly`（他人公开，只读；可检索与对话）
- `wiki.publicNoAttach`（公共知识库对话不支持附件）
- `wiki.moveGroup` / `wiki.ungrouped`（可复用 `agents.ungrouped`，若复用则不再新增）

## 6. framework 变更与发包流程（方案 B 特有）

### 6.1 变更点

- `luban-framework/LuBan.AIAgent/Hosting/WorkspaceDescriptor.cs`：在主构造之外增加 `public bool ReadOnly { get; init; }`，**不改** 4 参主构造。
- 不改 `IAgentProfile` 签名；`CoreAgentProfileResolver` 读取 `workspace.ReadOnly`。
- framework 单元测试 `LuBan.XTestProject` 增加一条：4 参构造的 `ReadOnly` 默认为 false；对象初始化器 `{ ReadOnly = true }` 为 true。

### 6.2 落码期依赖形态

1. 把 `luban-agent/LubanAgentCore/LubanAgentCore.csproj` 的 `LuBan.AIAgent` `PackageReference` 临时改为带 `TEMP-LOCAL-VERIFY` 注释的 `ProjectReference`（指向 `../../luban-framework/LuBan.AIAgent/LuBan.AIAgent.csproj`），使 framework 源码改动即时生效。
2. 完成 agent 侧落码、构建、测试与审查。
3. 通知人工给 `LuBan.AIAgent` 发包（版本由人工按日期制递增；本设计不自行改版本号）。
4. 人工发包完成后，把 `LubanAgentCore.csproj` 改回 `PackageReference`，版本使用人工发布的版本。
5. 若人工发包前需要合入，仓库中保留 `TEMP-LOCAL-VERIFY` 注释与 ProjectReference，不能夹带未发布的包版本。

### 6.3 发布风险

- `WorkspaceDescriptor` 只新增 `init` 属性，4 参主构造与自动生成的 `Deconstruct` 均不变；已编译插件引用的构造函数签名保持兼容。
- framework 其他项目可能通过 `PackageReference` 引用旧版 `LuBan.AIAgent`；本次只要求 agent 侧与 framework 主体同版本发布，不改其他包的依赖。
- 发包前不得在 PR/提交里声称「已发布」；验证记录必须区分「本地 ProjectReference 构建通过」与「人工发包后 PackageReference 构建通过」。

## 7. 兼容、迁移与回归

- 旧库升级：只新增 `ai_llmwiki_meta` 表，不 ALTER `ai_workspace`；旧知识库默认私有、未分组。
- 删除知识库：`WorkspaceManager.DeleteWorkspaceAsync` 同时物理删除元数据行；历史孤儿元数据由查询侧 `GetByWorkspaceIdAsync` 找不到工作区而忽略，可在后续清理，不阻塞本次。
- 唯一地址：沿用现有 `GetByRootPathAnyUserAsync` / `IsRootPathUsedByAnyUserAsync`；本次新增手动冒烟：用户 A 建项目 `D:\x` 后，用户 B 建知识库 `D:\x` 必须 409，反之亦然；同一用户同路径创建知识库仍按现有 ensure 幂等复用。
- 同路径跨类型：知识库 ensure 只复用 `Type == LlmWiki`；项目 ensure 只复用 `Type == Normal`；跨类型返回 409，避免「创建成功但列表不可见」。
- 项目（Normal）行为：`ai_workspace` 不变，分组/可见性只存在于 `ai_llmwiki_meta`；项目列表、项目创建、项目详情不查询该表。
- 权限回归：非作者 `delete/index/rebuild/clear/ingest/patchMeta` 必须 404；`status/listFiles/search/lint` 必须 200；非作者 `publish` 必须 404（管理员取消公共除外）。
- 安全回归：公共知识库对话尝试附件必须 400；工具列表只有 `retrieval-public` 的 `searchCode/getIndexStats` 与 `context`，不得出现 `filesystem/wiki/skillmanage/indexDirectory/indexContent`；公共会话不加载作者的 skills/rules/MCP；作者 `llmwiki-config.json` 的 `schemaPath` 越界不得读取；公共读接口与工具结果不出现宿主绝对路径。

## 8. 验证方式

1. framework：`cd luban-framework && dotnet build LuBan.FrameWork.sln`；新增 `WorkspaceDescriptorUnitTest` 后跑 `dotnet test LuBan.XTestProject/LuBan.UnitTestProject.csproj --filter "FullyQualifiedName~WorkspaceDescriptorUnitTest"`。
2. agent 构建：`cd luban-agent && dotnet build LubanAgent.slnx`（`TEMP-LOCAL-VERIFY` 期间应连带编译 framework）。
3. 单测：`dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj`。
   - 新增/修改：
     - `ManagementServiceUnitTest`：读方法接受可见公共工作区，写方法拒绝仅可见工作区。
     - 新增 `PublicLlmWikiProfileUnitTest`：`WorkspaceDescriptor { ReadOnly = true }` 走只读 Profile；`ToolGroups` 只含 `retrieval-public/context`；`CoreAgentProfileResolver` 对 `ReadOnly` 返回只读 Profile；`PublicRetrievalToolPlugin` 只注册 `searchCode/getIndexStats`，且对绝对路径做相对化。
     - `WorkspaceVisibility` 常量与 DTO 映射的纯函数测试。
     - `AgentProtocolUnitTest.知识库路由全部落在llmwiki前缀下`：路由数 13 → 17（新增 `List / Publish / PatchMeta / RenameGroup`）。
4. 前端：`cd LubanAgentWebHost/web && npm run i18n:check && npm run build`（构建产物写入 `../wwwroot`）。
5. 手动冒烟（两个账号 + 同一宿主）：
   - A 建知识库并索引 → 设为公共 → B 在「公共」区看到，能看统计/文件/检索，能开会话提问。
   - B 的会话里文件面板/附件不可用；工具调用无写操作；A 的目录文件时间戳不变。
   - B 调写接口（用 A 的 workspaceId）返回 404；A 取消公共后 B 列表消失、旧会话再发消息 409。
   - 同一路径跨用户创建项目/知识库返回 409；同用户重复创建知识库幂等复用；跨类型同路径返回 409。
   - 三栏布局在宽屏可拖动、窄屏退化为单栏列表 + 详情；分组折叠/搜索正常。
6. 发包后回归：人工发包 `LuBan.AIAgent` 后，改回 `PackageReference` 再跑一遍 2/3/4。

## 9. 风险与边界

| 风险 | 处置 |
|---|---|
| 公共读者通过 `workspaceId` 猜他人私有知识库 | `GetVisibleWorkspaceAsync` 仅放行 `Visibility=public` 且 `Type=LlmWiki`；写端点继续用本人 `GetWorkspaceAsync` |
| 框架 `retrieval` 组自带 `indexDirectory/indexContent` 写工具 | 新增产品侧 `retrieval-public` 组，只注册 `searchCode/getIndexStats`；测试断言写工具不存在 |
| 公共会话继承作者 skills/rules/MCP/提示词 | `PublicLlmWikiAgentProfile` 重写 `CreateAgentAsync`，不调用任何 `LoadFromWorkspace/ConnectAllAsync/BuildFullPrompt` |
| 公共读者借附件读取作者目录 | `WebAgentService` 对 `workspace.ReadOnly` 拒绝附件；文件面板入口隐藏 |
| 公共读接口/工具结果泄露宿主绝对路径 | Web 读接口映射相对路径；只读检索组把 `FilePath` 相对化；公共 Profile 关闭 `RetrievalMode=auto` 并自写提示词（不含根目录） |
| 作者配置的 `schemaPath` 越界读取宿主文件 | `LlmWikiAgentProfile` 用 `WorkspaceManager.IsWithin` 校验后再读；公共 Profile 不读作者配置 |
| `ReadOnly` 只是标记，不是框架级沙箱 | 强制只读由 `CoreAgentProfileResolver` 选择 `PublicLlmWikiAgentProfile` + 只读工具组承担；后续新增知识库 Profile 必须同样处理，测试覆盖 resolver 分支 |
| framework 发包协调失败 | 落码期用 `TEMP-LOCAL-VERIFY` 直连源码；发包前不合并/不宣称发布；发包后改回 PackageReference 并复测 |
| 元数据写入与工作区创建非原子 | 元数据失败只丢分组/公开设置，工作区仍按默认私有；详情页可补设；不引入跨仓储事务 |
| i18n 缺键导致前端构建失败 | zh-CN 先定键，14 个语言包同步补齐后跑 `i18n:check` |

## 10. 评审后落定的实现选择（请复核）

1. 数据模型走独立 `ai_llmwiki_meta`；`ai_workspace` 不加列，项目表与项目查询零变化。
2. framework `WorkspaceDescriptor` 增加可选 `ReadOnly`；公共只读由 `workspace.ReadOnly` 驱动，不再用类型字符串变体。
3. 公共知识库的「可对话」实现为**只读检索问答**：新增产品侧 `retrieval-public` 工具组（仅 `searchCode/getIndexStats`），不使用框架自带 `retrieval` 组（该组含 `indexDirectory/indexContent` 写工具）；公共 Profile 关闭 `RetrievalMode=auto`，避免自动注入把绝对路径写进用户消息。
4. 公共会话不加载作者的 skills/rules/MCP/提示词：`PublicLlmWikiAgentProfile` 重写 `CreateAgentAsync`，不调用 `BuildFullPrompt`；`LlmWikiAgentProfile` 增加跳过作者配置的构造路径。
5. 公共读者看到的路径统一相对化：Web 读接口映射相对路径；只读检索工具返回相对路径；公共提示词不含根目录。非作者 `LlmWikiBaseDto.RootPath = null`。
6. 中栏语义定为：「我的」= 当前用户全部知识库（含已公共，带标签）；「公共」= 其他用户的公共知识库。公共区不做跨作者分组操作；本人分组改名/删除只在「我的」区出现。
7. 管理员仅可取消他人已公共项（与智能体现有口径一致）；界面在他人公共行提供「取消公共」一项。后端管理员分支按作者 `UserId` 更新，不能把他人私有项设为公共。
8. 同路径跨类型创建不再静默复用：知识库建在已有项目路径返回 409，项目建在已有知识库路径返回 409；同类型同路径仍按现有 ensure 幂等复用。
9. 「地址」按根目录路径理解，沿用现有唯一性实现；不新增知识库独立 URL。