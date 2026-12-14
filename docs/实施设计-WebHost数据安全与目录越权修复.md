# 实施设计 · WebHost 数据安全与目录越权修复

| 项 | 内容 |
|----|------|
| **文档类型** | 实施设计 / 修复方案 |
| **审查对象** | `luban-agent/LubanAgentWebHost`，及其调用的 `LubanAgentCore`、`LuBan.AIAgent` 路径 |
| **上游设计依据** | 无。本文依据当前代码、代码注释与 `SAEA.MVC 26.12.10.1` 的运行时行为验证整理 |
| **日期** | 2026-12-14 |
| **状态** | 已落码并完成构建/测试；见 §6 |
| **落码前置** | 文档复核通过后再改代码；每项改动必须能对应到本文编号 |

> 行号只用于落码前定位，落码后以符号名为准。

---

## 一、目标与不做什么

### 1.1 目标

1. 任何已登录用户都不能通过 WebHost 接口读取宿主私有文件（数据库、JWT 签名密钥、宿主令牌、用户配置、证书、日志）。
2. 任何已登录用户都不能读取、覆盖或删除其他用户的工作区文件、LLM Wiki 索引、任务会话绑定。
3. 任何已登录用户都不能通过插件、MCP、工具权限模式在宿主进程内执行任意代码；需要管理员的动作必须只对管理员开放。
4. 附件、目录浏览、Git、文件管理、静态资源等入口不能借 `..`、绝对路径、符号链接跳出边界。
5. 所有新增防护必须有自动化测试；不能只依赖前端隐藏按钮。

### 1.2 本轮不做

| 不做的项 | 原因 | 后续归属 |
|----------|------|----------|
| 插件独立进程 / 低权限账户运行 | 需要框架层生命周期与 IPC 重构 | 独立设计 |
| Git 凭据、Provider API Key、云效 PAT 的落盘加密 | 涉及跨平台密钥保护与迁移，改动面大 | 独立设计 |
| 云效连接器按用户隔离 | `CredentialStore` 与连接器是进程单例，背景任务没有现成用户上下文 | 独立设计；本轮先收紧写操作 |
| 项目初始化 / 任务态账本按用户隔离 | `YunxiaoInitService` 是单例且后台任务持续写盘，需重构任务归属 | 独立设计；本轮先记录残余风险 |
| OS 级沙箱 / 容器隔离 | 属于部署方案，不是单点代码修复 | 部署文档 |

> 结论：本轮完成后，仍需要**独立 OS 用户 / 容器**才能把“多用户共用一台宿主”做到强隔离；WebHost 自身不能替代操作系统权限边界。

---

## 二、决策记录

| 编号 | 决策点 | 结论 | 理由 |
|------|--------|------|------|
| D1 | 工作区根默认值 | 改为**按用户隔离**的 `~/.luban-agent/workspaces/<userId>` 与 `~/.luban-agent/repositories/<userId>`；不再默认包含数据根，也不允许普通用户登记父目录 | 父目录下是所有用户的工作区/仓库，登记父目录等于跨用户可见 |
| D2 | 历史配置兼容 | 读取时丢弃“被判定为宿主私有路径”的根目录；旧默认 `~/.luban-agent` 自动退回新默认。旧数据根工作区在 `WorkspaceManager` 查询层隐藏 | 不能让升级后的旧配置/旧记录继续暴露数据根 |
| D3 | 敏感路径防护层级 | 根目录白名单 + 文件 API 二次拒绝 | 防新增接口或旧工作区绕过 |
| D4 | 共享工作区 | 不再提供共享入口：任何用户都不能通过 `ShareExisting=true` 加入他人工区；历史共享记录只保留最早登记者访问 | 当前无所有者审批模型，加入即获得文件读写 |
| D5 | LLM Wiki 工作区 | 创建、查询、检索、清空、重建全部先经过用户作用域的 `GetWorkspaceAsync` | `workspaceId` 是路径哈希，不是秘密 |
| D6 | Web 附件 | 只接受工作区内相对路径；绝对路径必须能换算到当前工作区；拒绝 `file://`、HTTP(S) 与外跳 | 框架附件解析器按“可信前端”设计，WebHost 是多用户入口 |
| D7 | 插件 / MCP | 插件安装升级启停、MCP 增删改全部管理员；MCP 全局读取也管理员 | 插件程序集在宿主进程加载；MCP stdio 直接起进程 |
| D8 | `PermissionMode=bypass` | 非管理员拒绝；Bootstrap 不向非管理员下发该选项 | 工具确认是 UI 交互，不是安全边界 |
| D9 | 视觉伴侣 | 从公开前缀移除，恢复登录态访问 | 面板内容可能含业务信息，token 会进入聊天/日志/Referrer |
| D10 | 目录浏览 | 普通用户只能浏览白名单根内目录；管理员可浏览全盘用于配置根 | 保留管理员配置能力 |
| D11 | 数据根权限 | Linux/macOS 启动时把数据根设为 0700，密钥/发现文件设为 0600 | 防同机其他 OS 用户读取 |
| D12 | 任务会话绑定 | `TaskSession` 增加 `UserId` 并按当前用户过滤；历史空 `UserId` 视为宿主默认用户 | 绑定含工作区/会话标识，不能跨用户可见 |
| D13 | Git 路径 | 仓库根与文件路径都按真实路径（解析链接）后再做前缀判断 | 现有字符串前缀拦不住仓库内符号链接 |
| D14 | 云效写操作 | 仅把 `SaveSettings` 收紧到管理员；`TestConnection` 使用调用方 PAT 且不落盘，保持普通用户可用；任务评论/拆分提交等共享业务保持现状 | 云效业务是多用户共享同一组织，强行管理员会让功能不可用；彻底隔离另行设计 |

> D14 需要在验收时明确告知：非管理员仍可看到/操作共享云效组织的数据，这是**当前产品语义**，不是本轮能修掉的多租户隔离。

---

## 三、修复项

### R1【P0】工作区根默认值与敏感路径拒绝

**现状**

- `WorkspaceRootsStore.DefaultRoot` 为 `AgentHome.Root`。
- `workspace/create` 只判断“在某个根下”，未拒绝数据根。
- `llmwiki/create` 完全不判断根目录。

**变更点**

1. `LubanAgentCore/Infrastructure/WorkspaceRootsStore.cs`
   - 增加：
     - `public static IReadOnlyList<string> DefaultRoots(string? userId = null)`
       - 用户段：`SafeUserSegment(userId)`（非法文件名字符替换为 `_`，空白回落 `default`）。
       - 返回 `[AgentHome.WorkspacesDirectory/<segment>, AgentHome.RepositoriesDirectory/<segment>]`。
     - `public static void EnsureDefaultRoots(string? userId = null)`：`Directory.CreateDirectory` 两个默认根（WebHost 首次列根/建工作区时调用）。
   - `Load(string? userId = null)`：库/文件有配置时用配置，但**按用户过滤**：
     - 根位于 `AgentHome.WorkspacesDirectory`/`RepositoriesDirectory` 下时，只保留第一段等于 `SafeUserSegment(userId)` 的根；
     - 其他显式根（如 `D:\projects`）保留；
     - 过滤后为空 → 回退 `DefaultRoots(userId)`。
   - `LoadCore(string? userId)` 无文件时返回 `DefaultRoots(userId)`。
   - `NormalizeForRead()` **只过滤被禁路径**，不回落默认；`LoadFromSettings` 过滤后为空返回 null，由 `LoadCore` 决定默认值。
   - `NormalizeForSave()` 对每个根调用 `EnsureNotDenied`，抛 `ArgumentException`。
   - `SafeUserSegment(string? userId)`：
     - 空/空白 → `default`；
     - 拒绝 `.`、`..`、空、Windows 保留设备名、尾点/尾空格；
     - 非法文件名字符替换 `_`，截断到 64；
     - **Windows 下统一 `ToUpperInvariant`**（与 `WorkspaceIdGenerator.Normalize` 一致）；所有用户段比较使用 `OrdinalIgnoreCase`（Windows）/`Ordinal`（其他）。
     - 最终路径必须仍在 `AgentHome.WorkspacesDirectory`/`RepositoriesDirectory` 直接子级，否则回落 `default`。
   - `IsDeniedPath(string? path, string? userId = null)`：
     - 入参和所有比较常量都用 `WorkspaceIdGenerator.Normalize` 归一（Windows 统一大写），并用 `WorkspaceSubPath.ResolvePhysicalPath` 解析中间段链接后再比一次。
     - 等于 `AgentHome.Root` → true。
     - 等于 `AgentHome.WorkspacesDirectory` 或 `AgentHome.RepositoriesDirectory`（父目录本身）→ true。按用户的默认根隔离由 `Load(userId)` 完成；`IsDeniedPath` 不再按“第一段是否 userId”判断，避免把旧版 `repositories/<repo>` 误杀；跨用户访问由 `WorkspaceManager` 的 owner 过滤兜底。
     - 位于 `AgentHome.WebHostDirectory`、`AgentHome.UsersDirectory`、`AgentHome.PluginsDirectory`、`AgentHome.ModelsDirectory` 之下 → true。
     - 等于 `AgentHome.DatabasePath`、`LocalMemoryDatabasePath`、`ConfigFile`、`WebHostInfoFile`、`WebHostCertificateFile`、`WorkspaceRootsStore.FilePath` → true；同名 `-wal`/`-shm`/`-journal` 后缀也拒绝。
     - 位于 `AgentHome.Root/logs`、`AgentHome.Root/skills`、`AgentHome.Root/rules`、`AgentHome.Root/mcps` → true。
     - 注意：`ResolvePhysicalPath` 在路径不存在时按“尾段原样拼接”返回，不能因不存在而放行。
   - `IsWithin`/`IsAllowed` 继续使用 `Normalize` 的既有口径；`IsAllowed` 增加可选 `userId` 以复用按用户过滤逻辑。

2. `LubanAgentWebHost/Services/WebWorkspacePathGuard.cs`（新增，internal static）
   - `public static ActionResult? RejectIfNotAllowed(string path, string? userId = null)`：复用原 `RejectIfOutsideRoots` 逻辑，并把 `IsDeniedPath` 同时用于逻辑路径与 `WorkspaceSubPath.ResolvePhysicalPath(path)`。
   - 额外拒绝“直接落在管理员配置的共享根上”的路径（`path == root`）；按用户隔离的默认根（`workspaces/<user>`、`repositories/<user>`）允许直接作为工作区。
   - 403 文案：`目录不在允许的工作区根目录内，或包含宿主私有数据：{path}`。
   - `public static void EnsureDefaultRoots(string? userId = null)`：转调 `WorkspaceRootsStore.EnsureDefaultRoots`。

3. `WebWorkspaceService.cs`
   - `RejectIfOutsideRoots` 改为调用 `WebWorkspacePathGuard.RejectIfNotAllowed(path, WebApi.UserId)`。
   - `BrowseAsync`：先 `EnsureDefaultRoots(WebApi.UserId)`，再用 `WorkspaceRootsStore.IsAllowed(rootText, WorkspaceRootsStore.Load(WebApi.UserId))`；并做 `IsDeniedPath(rootText, WebApi.UserId)`。
   - `RootUsedAsync`：非管理员用 `WorkspaceRootsStore.IsAllowed(rootPath, WorkspaceRootsStore.Load(WebApi.UserId))` 先判断；根外直接 `{ used = false }`；根内才查 `IsRootPathUsedByAnyUserAsync`。
   - `ListRootsAsync` 先 `EnsureDefaultRoots(WebApi.UserId)`，再返回 `WorkspaceRootsStore.Load(WebApi.UserId)`。
   - `CreateAsync`：**先查当前用户既有工作区并复用**；只有需要新建时才调用根守卫。这样管理员调整白名单后，既有工作区仍可 ensure 复用。
   - `ListDirsAsync` 的根列表也先确保默认根存在，并使用 `Load(WebApi.UserId)`。

4. `WebLlmWikiService.cs`
   - `CreateAsync` 先查当前用户 `GetByRootPathAsync(rootPath)`；命中直接返回既有工作区（幂等）。
   - 未命中才 `EnsureDefaultRoots` + `RejectIfNotAllowed(rootPath, WebApi.UserId)`。
   - 若 `IsRootPathUsedByAnyUserAsync(rootPath)` 为真且不是当前用户 → 返回 409（不再提供普通用户共享入口；管理员也不例外，见 R3）。
   - `WorkspaceManager.CreateWorkspaceAsync` 也增加 `IsDeniedPath(fullPath, _userId)` 拒绝，防止 CLI/Codex 绕过 Web 层。

5. `LubanAgentCore/Services/WorkspaceManager.cs`
   - `CreateWorkspaceAsync`：归一化后若 `WorkspaceRootsStore.IsDeniedPath(fullPath, _userId)` → `InvalidOperationException`；若 `fullPath` 位于 `workspaces`/`repositories` 下，第一段必须是 `SafeUserSegment(_userId)`。
   - `GetWorkspaceAsync/GetUserWorkspacesAsync/GetByRootPathAsync/SearchByNameAsync`：过滤 `IsDeniedPath(ws.RootPath, _userId)` 的记录（旧数据根工作区不再返回）。
   - `GetKnownRootPath` 缓存只由过滤后的 `ToWorkspaceInfo` 填充，避免 B 从缓存拿到 A 的根。
   - 这是跨宿主一致的安全底线，不只靠 WebHost。

**测试**

- `WorkspaceRootsSettingsUnitTest`：
  - 默认根按用户隔离，且不包含 `AgentHome.Root`。
  - `IsDeniedPath` 对 DB、`webhost/jwt.key`、`webhost.json`、`users/<id>/config.json`、`workspaces`、`repositories`（父目录）为 true；`workspaces/<user>`、`repositories/<user>`、旧版 `repositories/<repo>` 为 false。
  - 按用户隔离由 `Load("A")` 过滤 `workspaces/B` 验证，不由 `IsDeniedPath` 承担。
  - Windows 大小写混合：`LUBAN_AGENT_HOME=C:\Temp\LUBAN-HOME` 时 `IsDeniedPath(AgentHome.Root/webhost.json)` 为 true。
  - `Save` 传入被禁路径抛 `ArgumentException`。
  - 库内旧默认根 + 文件内 `D:\projects` 时保留 `D:\projects`。
  - 管理员保存了 `workspaces/A` 与 `workspaces/B`：`Load("A")` 只返回 A 的根（或显式共享根），不返回 B 的根。
  - `SafeUserSegment("..")`、`SafeUserSegment("CON")`、`SafeUserSegment("a.")` 不产生逃逸路径。
  - `userId = "Alice"` 时 `Load("Alice")` 与 `CreateWorkspaceAsync` 仍命中 `.../ALICE`（Windows 大小写混合）。
- 新增 `WebWorkspacePathGuardUnitTest`：
  - 数据根、`webhost`、`users`、DB 文件 → 403。
  - `workspaces/<user>`、`repositories/<user>` → 放行。
  - 既有工作区 `rootPath` 不在当前白名单时，`CreateAsync` 复用分支仍放行。
- `WorkspaceEnsureUnitTest` 补 LlmWiki 创建被拒、旧数据根工作区不可见。

> 兼容性提醒：`WorkspaceRootsStore.Load()` 增加可选 `userId` 参数会触及所有调用点；`WorkspaceStartupDefaults.SuggestRootPath()` 仍返回 CLI/Codex 的旧建议目录，WebHost 不使用它，但测试/文档不得把两者混为同一套默认根。`AgentHome.WorkspacesDirectory` 父目录本身被拒绝登记，必须落到 `<userId>` 子目录。

---

### R2【P0】文件 API 对宿主私有路径二次拒绝

**现状**

- `WebFileService.Read/Download/List`、`WebFileManageService`、`WebFileEditService` 只校验“在工作区内”。
- 如果工作区根是数据根（旧记录或管理员误配），仍可读/写 `webhost`、`users`、DB。

**变更点**

1. `LubanAgentWebHost/Services/WebFilePath.cs`
   - 不改现有 `TryResolve` 的边界逻辑；调用方统一使用 `WorkspaceRootsStore.IsDeniedPath(fullPath, WebApi.UserId)`，不新增无 userId 的包装。

2. `WebFileService.cs`
   - `ReadAsync`：`TryResolve` 成功后、读取前，若 `WorkspaceRootsStore.IsDeniedPath(fullPath, WebApi.UserId)` → `MessagePage(403, "无法访问", "该路径属于宿主私有数据")`。
   - `DownloadAsync`：同上。
   - `ListAsync`：`TryResolveDirectory` 成功后，对 `directory` 判断；若被禁 → `WebApi.FailJson(403, "该目录属于宿主私有数据")`。
   - `SearchAsync`：根目录或命中路径被禁时跳过；根被禁直接 403。

3. `WebFileManageService.cs`
   - `IsProtected` 增加 `WorkspaceRootsStore.IsDeniedPath(fullPath, WebApi.UserId)`。
   - 这样 rename/move/delete/create 的源与目标都不能落在宿主私有路径。

4. `WebFileEditService.cs`
   - `ReadAsync/SaveAsync` 在 `TryResolve` 后判断被禁 → 403。

5. `WebFileLinkToolPlugin` / `WebFileLink`
   - `WebFileLink.TryBuild` 在 `TryResolveFile` 命中后判断被禁 → 返回“工作区私有路径不可生成链接”。
   - 防止模型把 `webhost.json` 转成可点击链接。

6. `WebAgentsMdService.cs`
   - `InfoAsync/GenerateAsync/SaveAsync` 在拿到 `targetPath` 后判断 `WorkspaceRootsStore.IsDeniedPath(targetPath, WebApi.UserId)` → 403。
   - 防止旧数据根工作区通过生成/保存 AGENTS.md 写入 `~/.luban-agent/webhost.json` 等邻近文件（虽然目标固定为 `AGENTS.md`，但根被禁时必须拒绝）。

7. `WebWorkspaceCacheService.cs`
   - `ScanAsync/CleanAsync` 在解析 `tempPath` 后判断 `WorkspaceRootsStore.IsDeniedPath(tempPath, WebApi.UserId)` → 跳过/403；避免旧数据根工作区清理到宿主日志/密钥目录。
   - 会话引用查询按 `WebApi.UserId` 过滤（R3 第 5 条）。

**测试**

- `WebFileDownloadUnitTest`：数据根工作区读 `webhost.json`/DB → 403。
- `WebFileRenameUnitTest`：目标落在 `webhost/jwt.key` → 403。
- `WebFileEditRouteUnitTest`：保存目标为被禁路径 → 403。
- `WebFileLinkUnitTest`：被禁路径不生成链接。
- `WorkspaceCacheScannerUnitTest`：被禁 temp 不清理。
- 保留现有 `WebFilePathUnitTest` 的 `..`/符号链接用例。

---

### R3【P0】禁止新增共享工作区，并收敛历史共享记录

**现状**

- `WebWorkspaceService.CreateAsync` 在 `ShareExisting=true` 时跳过“已被他人登记”的 409。
- 加入后即可读写该根、写 `.luban-agent` 配置。
- 同一物理根 = 同一 `WorkspaceId`；LLM Wiki 索引只按 `WorkspaceId` 存储，共享时无法区分索引归属。

**变更点**

1. `WebWorkspaceService.CreateAsync`
   - 已存在当前用户记录 → 复用（不变）。
   - 根被其他用户登记：
     - 无论 `ShareExisting` 是否为 true → `409`，文案：`该工作区已被其他用户登记；当前版本不支持共享工作区`。
   - `ShareExisting` 字段保留以兼容旧客户端，但不再产生“加入”效果。

2. `LlmWikiService.CreateAsync`（与 R1 合并）
   - 根被其他用户登记 → 409；不再区分管理员。

3. `WorkspaceManager.CreateWorkspaceAsync`
   - 插入前用 `WorkspaceRepository.GetByRootPathAnyUserAsync(fullPath)` 检查；已被任一用户登记且不是当前用户 → `InvalidOperationException("工作区已被其他用户登记")`。
   - 这样 CLI/Codex 也不能新增跨用户共享根。

4. 历史共享记录收敛（不删用户数据）
   - `WorkspaceRepository` 增加 `GetOwnerUserIdByWorkspaceIdAsync(workspaceId)`：同一 `WorkspaceId` 下按 `CreateTime` 最早、`ThenBy(Id)` 的非删除记录归属。
   - `WorkspaceManager` 所有读取入口都统一 owner 过滤：
     - `GetWorkspaceAsync`：查出当前用户记录后，再核对该 `workspaceId` 的最早归属；不是当前用户 → 返回 null。
     - `GetByRootPathAsync`：同样 owner 过滤，防止 B 通过 `byRootPath` 拿到自己的重复记录。
     - `GetUserWorkspacesAsync/SearchByNameAsync`：过滤掉“当前用户不是最早归属”的记录。
   - `WorkspaceManager.Touch/Rename/Delete`：先 `GetWorkspaceAsync`（owner 过滤）或显式 owner 校验；非 owner 直接拒绝/返回 false。
   - `WebWorkspaceService.DeleteAsync/RenameAsync/TouchAsync`：在调用 manager 前先 `GetWorkspaceAsync` 校验，避免直接拿 `workspaceId` 绕过 owner 过滤。
   - 启动迁移 `WorkspaceShareMigrator`（核心层，`Program` 在 `DatabaseInitializer` 后调用）：
     - 按 `RootPath` 分组，存在多个用户记录时保留最早 `CreateTime` 的记录；
     - 其余记录软删除；
     - 对存在共享记录的 `WorkspaceId` 清理一次 LLM Wiki `file/chunk`（归属无法区分，先清空由 owner 重建），并写日志；
     - 不删除 `.luban-agent`（保留文件，避免误删用户技能/规则）。
   - 迁移后仍可能有竞态/手工数据，`WorkspaceManager` 的 owner 过滤是运行时兜底。
   - `DeleteConfigDirectory` 在删除前检查**包含软删记录**的同 `RootPath` 登记（不能只用 `GetByRootPathAnyUserAsync`，它过滤 `!IsDelete`）；仍有其他登记则跳过配置目录删除（双保险）。
   - `WorkspaceRepository` 增加 `CountOtherRegistrationsIncludingDeletedAsync(rootPath, userId)`：`QueryFilter.Clear<IDeletedFilter>()` 后按 `RootPath` + `UserId != userId` 计数。
   - `WorkspaceShareMigrator` 与 owner 查询都加 `ThenBy(Id)`，保证同一 `CreateTime` 下归属稳定。

5. `WebWorkspaceCacheService.cs` 缓存清理归属
   - `SessionRepository.GetAllSessionIdsByWorkspacesAsync` 增加可选 `string? userId = null`；传入时附加 `s.UserId == userId`。
   - `WebWorkspaceCacheService.ScanAsync/CleanAsync` 传 `WebApi.UserId`，只把当前用户会话的附件视为“被引用”。
   - 历史共享根下，A 的清理不会删除 B 会话的 `temp/uploads`；B 的残留由 B 自己清理（B 已不可访问时作为迁移残余，见残余风险）。
   - `WorkspaceCacheScanner` 只处理 `<root>/.luban-agent/temp`，不触碰其他用户会话文件。

**测试**

- `WebWorkspaceSourceUnitTest` / 新增：
  - 普通用户 `ShareExisting=true` 加入他人工区 → 409。
  - 管理员同样请求 → 409（不再有共享入口）。
  - 历史双记录：最早用户可见，后登记用户 `GetWorkspaceAsync`/`GetByRootPathAsync` 为 null、列表不含。
  - 后登记用户 `DeleteAsync/RenameAsync/TouchAsync` → 404/拒绝；`.luban-agent` 与 Wiki 索引仍在（迁移前）。
  - `WorkspaceShareMigrator` 迁移后：仅保留最早记录，重复记录的 Wiki 索引被清空，`.luban-agent` 仍在。
  - 迁移后 A 删除工作区：`.luban-agent` 仍存在（因 B 的软删记录仍计入 `CountOtherRegistrationsIncludingDeletedAsync`）。
  - `WebWorkspaceCacheService`：A 清理共享根时只按 A 的会话计算引用，不删除 B 的 `temp/uploads`。
  - 共享根下最早用户删除 → 只删自己的记录/索引，`.luban-agent` 因仍有其他用户登记而保留（若选择保留）。

---

### R4【P0】LLM Wiki 全部按用户作用域校验

**现状**

- `LlmWikiManagementService.ListFilesAsync/GetStatusAsync/SearchAsync/LintAsync/RebuildAsync/ClearAsync` 只按 `workspaceId`，不校验归属。
- `WebLlmWikiService` 部分动作直接调用，未先 `GetWorkspaceAsync`。

**变更点**

1. `LlmWikiManagementService.cs`
   - 新增私有方法 `RequireWorkspaceAsync(workspaceId)` 已有；把下列方法开头统一改为 `var workspace = await RequireWorkspaceAsync(workspaceId);`，并使用 `workspace.WorkspaceId` 继续：
     - `ListFilesAsync`
     - `GetStatusAsync`
     - `SearchAsync`
     - `LintAsync`
     - `RebuildAsync`
     - `ClearAsync`
   - `ClearAsync` 只删除该用户作用域能解析到的工作区索引。
   - `IndexFilesAsync/StartIndexAsync/PrepareIngestAsync/StartIngestAsync` 已有 `RequireWorkspaceAsync`，保持不变。

2. `WebLlmWikiService.cs`
   - `ListFilesAsync/StatusAsync/SearchAsync/LintAsync/RebuildAsync/ClearAsync` 在调用前先 `CreateRequestScope(WebApi.UserId)` 并 `GetWorkspaceAsync(workspaceId)`；为空 → 404。
   - 统一使用 `WebApi.Query/ payload` 中的 `workspaceId.Trim()`。
   - `DeleteAsync` 先校验工作区属于当前用户，再调用管理服务。

3. `WebLlmWikiService.CreateAsync`
   - R1 已处理根目录；此处补“已有同 root 当前用户记录 → 返回 reused”。
   - 若 `LlmWikiCreateRequest` 无 `ShareExisting` 字段，不新增字段；普通用户遇到他人根直接 409。

**测试**

- `LlmWikiManagementUnitTest`（新增或扩展）：
  - 用户 B 的 `workspaceId` 在用户 A 作用域下 `ListFiles/Status/Search/Lint/Rebuild/Clear` → 404/拒绝。
  - 用户 A 自己正常。
  - 历史共享记录：只有最早登记者可访问；后登记用户即使记录仍在库中也返回 404。
- `WebYunxiaoServiceUnitTest` 不涉及；新增 `WebLlmWikiServiceUnitTest` 可用 fake workspace manager；若无现成 fake，优先测 `LlmWikiManagementService` 的 user-scoped fake。

> 注意：R3 的历史共享收敛是 R4 成立的前提。同一物理根生成同一 `WorkspaceId`，Wiki 表没有 `UserId`；只有保证“每个 `WorkspaceId` 仅一个可见归属”，`RequireWorkspaceAsync` 才能代表索引归属。若产品未来重新启用共享，必须给 Wiki 表增加 `UserId`/归属列，不能只靠 `workspaceId`。

---

### R5【P0】Web 附件来源策略：只允许工作区内绝对路径（含 `@` 引用）

**现状**

- `AgentChatRequest.Attachments` 支持 URL、绝对路径、相对路径；Web 层原样透传。
- `AgentHost` 先经 `AgentAttachmentResolver.Normalize` 把相对路径按**进程 cwd** 转绝对（`LuBan.AIAgent/Hosting/AgentAttachmentResolver.cs:77-86`），再交给 `CoreAttachmentOrchestrator` → `AttachmentService` → `DefaultAttachmentProcessor`；WebHost **不经过** `DefaultAttachmentSourceResolver` 的“相对路径按工作区根”分支。
- `AttachmentService.ParseFileReferences` 对 `@` 绝对路径直接 `Path.GetFullPath` 接受；裸图片路径同样。
- `WebAttachmentService` 上传响应同时返回绝对 `Path` 与相对 `WebPath`。

**变更点**

1. 新增 `LubanAgentWebHost/Services/WebAttachmentSourcePolicy.cs`（internal static）
   - `public static bool TryNormalize(IReadOnlyList<string>? sources, string workspaceRoot, string? userId, out List<string> absolutePaths, out string error)`
   - `public static bool IsAllowedAbsolute(string? fullPath, string workspaceRoot, string? userId)`：供 `@` 引用和裸图片过滤器复用。
   - 规则：
     - 空/空白项跳过。
     - `http://`、`https://`、其他 scheme、`file://` → 拒绝，错误：`Web 端附件只接受工作区内文件`。
     - 绝对路径：`Path.GetFullPath` 后，`WebFilePath.IsWithin(workspaceRoot, full)`、`WorkspaceRootsStore.IsDeniedPath(full, userId)` 任一失败 → 拒绝；若文件/目录已存在，用 `WebFilePath.TryGetRelative(workspaceRoot, full, out relative)` + `WebFilePath.TryResolveEntry(workspaceRoot, relative, ...)`（**不用**带 `wiki/` 回落的 `TryResolve`）确认真实路径仍在根内；不存在时只保留词法边界，交给框架 fail-soft。失败统一错误：`附件路径不在当前工作区内`。
     - 相对路径：统一 `\` → `/`，去掉连续 `./`；`Path.IsPathRooted`、含 `:`、任一段为 `..` → 拒绝；再 `Path.Combine(workspaceRoot, relative)` → `Path.GetFullPath`，走与绝对路径相同的边界/真实路径/被禁判断。
     - **输出绝对路径**（不是相对路径），因为 `AgentAttachmentResolver` 会把相对路径按 cwd 解析，相对路径会断。

2. 新增 `LubanAgentWebHost/Services/WebAttachmentOrchestrator.cs`（scoped，实现 `IAgentAttachmentOrchestrator`）
   - 依赖：`AttachmentService`、`IModelCapabilityGate`。
   - **不再依赖 `DefaultContextState`**：`ExtractReferences` 直接返回 `(input, Array.Empty<string>())`，因为 `@` 解析已由 `WebAgentService` 在拿到工作区根后前置完成（步骤 4）。这样不会在 `AgentHost` 解析工作区之前误用空/共享根。
   - `ProcessAsync(paths)`：调 `AttachmentService.ProcessWithDiagnosticsAsync`（路径已由 Web 层校验为安全绝对路径）。
   - `Validate`：复用 `IModelCapabilityGate`。
   - `CreateProbe`：委托 `IModelCapabilityGate.CreateProbe(modelId, hasImage)`。
   - 在 `Program.cs` 用 `services.ReplaceScoped<IAgentAttachmentOrchestrator, WebAttachmentOrchestrator>()` 覆盖默认 `CoreAttachmentOrchestrator`。

3. `LubanAgentCore/Services/AttachmentService.cs`
   - `ParseFileReferences` 增加可选参数 `Func<string,bool>? isAllowed = null`；解析出 `resolved` 后、`File.Exists` 前判断；不允许则 `continue`（保留原文，不剥离引用）。
   - `FindBareImageMentions` 增加可选参数 `Func<string,bool>? isAllowed = null`；返回前过滤。
   - 默认 null，CLI/Codex 行为不变。

4. `WebAgentService.cs`
   - `SendAsync`/`ChatAsync` **在 `probe` scope 内、构造 `AgentRunRequest` 之前**：
     - 已有 `workspace.RootPath`（`Chat` 从 `IAgentWorkspaceResolver` 解析；`Send` 用同一方式解析，或 `ISessionWorkspaceQuery + IWorkspaceManager`）。
     - 调 `AttachmentService.ParseFileReferences(input.Prompt, out var strippedPrompt, workspace.RootPath, p => WebAttachmentSourcePolicy.IsAllowedAbsolute(p, workspace.RootPath, WebApi.UserId))`。
     - 调 `AttachmentService.FindBareImageMentions(strippedPrompt, workspace.RootPath, p => ...)`，只保留允许项并 `StripBareImageMentions`。
     - 调 `WebAttachmentSourcePolicy.TryNormalize(input.Attachments, workspace.RootPath, WebApi.UserId, out var uiPaths, out var error)`；失败 400（SSE 头之前）。
     - 合并 `uiPaths + referenced + bareImagePaths`，按绝对路径去重。
     - `request.Input = strippedPrompt`；`request.AttachmentPaths = mergedAbsolutePaths`；`request.Attachments = []`。
     - `handle.SetPendingUserInput(strippedPrompt)` 使用剥离后的文本，保持历史与模型一致。
   - 删除纯 Trim 的 `NormalizeAttachments`。
   - `WebAttachmentOrchestrator.ExtractReferences` 因此无需再解析；`AgentAttachmentResolver` 仍会把 `AttachmentPaths` 原样保留（绝对路径）。

5. `WebAttachmentService.cs`
   - 响应 `AcceptedAttachmentDto.Path` 继续保留（兼容旧前端）；前端应优先 `WebPath`；后端策略会把绝对 `Path` 校验为工作区内绝对路径，旧前端回传也安全。

6. `DefaultAttachmentSourceResolver` 不改：桌面/CLI 仍按“可信前端”使用；WebHost 在入口处拦截。

**测试**

- 新增 `WebAttachmentSourcePolicyUnitTest`：
  - 工作区内绝对路径 → 保留绝对；
  - 工作区外绝对路径 → 拒绝；
  - `WebPath` 相对路径 → 转工作区内绝对；
  - `../../x.json` → 拒绝；
  - `http://...` / `file://...` → 拒绝；
  - 正常相对路径 → 保留绝对。
- 新增 `WebAttachmentOrchestratorUnitTest`：
  - `@C:\...\webhost.json` → 不进入路径、正文保留；
  - `@workspace/ok.png` → 进入路径；
  - 裸图片 `C:\...\other.png` 在工作区外 → 不进入路径；
  - 工作区内裸图片 → 进入路径。
- 集成测试（若环境可跑）：上传附件后用**绝对 `Path`** 与 `WebPath` 各跑一轮 `AgentHost.RunStreamingAsync`，断言 `AttachmentAddedEvent` 数量正确，防止 cwd 解析回归。

---

### R6【P0】插件 / MCP / bypass / 全局连接设置权限收紧

**现状**

- `WebPluginService` 所有管理动作无管理员校验。
- `WebMcpService` 仅全局作用域写操作要求管理员。
- `PermissionMode=bypass` 从 Bootstrap 下发给所有人，Chat 直接采用。
- `WebYunxiaoService.SaveSettings` 无管理员校验，写入的是全局 `CredentialStore`。
- `WebProviderService` 是**按用户**配置（`ConfigManager.GetDefaultConfigPath(userId)`），不需要管理员；但需要在文档中明确它不是全局配置，避免误改。

**变更点**

1. `WebPluginService.cs`
   - `InstallAsync/UpgradeAsync/SetEnabledAsync/UninstallAsync` 开头统一：
     ```csharp
     if (!await WebApi.RequireAdminAsync()) return WebApi.FailJson(403, "需要管理员权限");
     ```
   - `ListAsync` 保持登录可读；`PluginListDto.Root` 非管理员返回空串，避免泄露数据根路径。

2. `WebMcpService.cs`
   - `ListAsync/ReadAsync`：`root is null` 且非管理员 → 403（全局 MCP 可能含 headers/env 凭据）。
   - `SaveAsync/DeleteAsync`：无论全局还是工作区，非管理员 → 403。
   - 保留工作区 MCP 读取给工作区所有者。

3. `WebAgentService.cs`
   - `ChatAsync` **在 `probe` scope 内、`Runs.StartAsync` 之前**完成：
     ```csharp
     var requestedMode = ParsePermissionMode(input.PermissionMode);
     if (requestedMode == ToolPermissionMode.BypassPermissions && !await WebApi.RequireAdminAsync())
         return WebApi.FailJson(403, "bypass 模式仅管理员可用");
     ```
   - 把 `requestedMode` 捕获到 `Runs.StartAsync` 回调内使用；不要在后台轮次里调用 `WebApi.RequireAdminAsync`（此时无 `HttpContext`）。
   - `SendAsync` 使用 `ToolPermissionMode.Default`，不变。

4. `WebSystemService.cs`
   - `BootstrapAsync` 先 `var isAdmin = await WebApi.RequireAdminAsync();`
   - `PermissionModes` 过滤 `ToolPermissionMode.BypassPermissions`（非管理员不下发）；把过滤抽成 `internal static IReadOnlyList<PermissionModeDto> FilterPermissionModes(bool isAdmin)` 便于测试。
   - `HostRuntimeInfo.ToDto(settings, includeDataDirectory: isAdmin)`；非管理员 `DataDirectory` 返回空串。

5. `HostRuntimeInfo.cs`
   - `ToDto(WebHostSettings settings, bool includeDataDirectory = true)`；`DataDirectory` 为空时返回空串。
   - 401 页仍使用 `HostRuntimeInfo.DataDirectory` 的内部静态值，不受影响。

6. `WebYunxiaoService.cs`
   - `SaveSettingsAsync` 开头 `RequireAdminAsync`，非管理员 403；其余读/业务接口保持当前共享语义（见 D14 与残余风险）。

**测试**

- 权限判断尽量抽成纯函数：
  - `WebSystemService.FilterPermissionModes(false)` 不含 `bypass`；`true` 含。
  - `WebAgentService.IsBypassAllowed(mode, isAdmin)`（新增 internal）验证。
- `WebPluginService` / `WebMcpService` / `WebYunxiaoService` 的 HTTP 级 403 需要当前 HttpContext，纯单元测试成本高；至少做静态审查 + 构建，并在验收中手动/集成验证。
- `WebAgentService.ChatAsync` 的非法附件/bypass 必须在 SSE 头之前返回 400/403（见 R5 测试）。

---

### R7【P1】网关公开前缀做 dot-segment 归一

**现状**

- `WebAccessGate.NormalizePath` 只去查询串、尾斜杠。
- `/assets/../workspace/list` 被当作公开路径；`SAEA.MVC` 路由取最后两段，命中 `WorkspaceController.List`。

**变更点**

1. `LubanAgentWebHost/Hosting/WebAccessGate.cs`
   - `NormalizePath` 保持 `null/空白 → ""`（现有测试）。
   - 顺序：
     1. 原始串 `Trim`，先按**原始** `?` 去查询串（`%3F` 不在这里当分隔符）。
     2. 最多解码 3 次 `Uri.UnescapeDataString`，失败保留当前串；解码到稳定或达到上限。
     3. `\` → `/`；按 `/` 分段，忽略空段与 `.`；`..` 弹栈（栈空时忽略）。
     4. 重新拼成 `/a/b`；根返回 `/`。
     5. 若归一化后的路径仍包含 `%2e`/`%2f`/`%5c`（不区分大小写），或包含 `?`、`#`、控制字符，按“非公开”处理（安全兜底）。
   - 注意：归一化只用于**鉴权判断**；不要修改 `Request.Url` 或路由输入。
   - `IsPublic` 与 `Decide` 继续使用归一化结果。

2. `WebAccessGateUnitTest`
   - 新增用例：
     - `NormalizePath(null) == ""`（保留）；
     - `/assets/../workspace/list` → 非公开；
     - `/assets/%2e%2e/workspace/list` → 非公开；
     - `/assets/%252e%252e/workspace/list` → 非公开；
     - `/assets/x%3F/../../workspace/list` → 非公开；
     - `/assets/..%2fworkspace/list` → 非公开；
     - `/assets/app.js`、`/e/abc`、`/`、`/index.html` 仍公开；
     - `/visualcompanion/panel` → 非公开（R8）。

3. 不在本轮把“所有 Action 必须 Guard”做成编译期约束；但 R7 之后，网关仍是第一道，Action Guard 保留为第二道。

> 仍建议动态验证一次 SAEA 的真实路由/二次解码行为（本轮不依赖它作为唯一防线：R7 归一化 + Action Guard 双层）。

---

### R8【P1】视觉伴侣恢复登录态 + 面板归属校验

**现状**

- `/visualcompanion/` 在 `AnyMethodPrefixes` 中无条件公开。
- 控制器 `requireToken:false`；`FindPanel(token)` 只按 token 定位，不校验面板归属。

**变更点**

1. `WebAccessGate.cs`
   - 删除 `AnyMethodPrefixes` 中的 `/visualcompanion/`（数组可保留为空）。
   - 控制器改为 `requireToken:true`、`ensureUser:false`；网关已要求登录，Action 再确认登录凭据。

2. `IVisualCompanionServer.StartAsync` 在 **`CancellationToken` 之后**增加可选参数 `string? ownerUserId = null`；`VisualCompanionToolGroup` 用命名参数 `ownerUserId: sessionContext?.UserId` 传入；`VisualCompanionRegistry` 忽略该参数（CLI/Codex 仍按本机用户）。同步更新 `LubanAgent.Tests/VisualCompanionUnitTest.CapturingServer` 及其它实现。
   - `VisualCompanionPanel` 增加 `OwnerUserId` 与 `SessionKey`；`StartAsync` 创建 panel 时写入。
   - `FindPanel` 仍按 token 返回；归属判断放控制器。

3. `VisualCompanionController.cs`
   - 新增 `internal static bool CanAccessPanel(string? ownerUserId, string viewerUserId, bool isBearer)`：
     - `isBearer`（宿主固定令牌/管理员）→ true；
     - `ownerUserId` 为空 → false（不再把无 owner 的面板交给默认用户）；
     - 否则 `ownerUserId == viewerUserId`。
   - 控制器动作先 `FindPanel`，再按 `CanAccessPanel(panel.OwnerUserId, WebApi.UserId, WebApi.IsBearerRequest)` 判断；不允许统一 404。
   - `Panel/Screen/File` 响应加 `Referrer-Policy: no-referrer`；`Choice` 仅归属用户可写。
   - 旧数据中没有 `OwnerUserId` 的面板（进程内重启即消失）按不可访问处理；重新启动即可恢复。

4. `VisualCompanionPages.BuildPanelPage` 不改；token 仍在 URL，但已绑定登录用户与创建者。

**测试**

- `WebAccessGateUnitTest`：`/visualcompanion/panel` GET/POST 均不公开。
- 新增 `VisualCompanionOwnershipUnitTest`：`CanAccessPanel` 的 owner/viewer/bearer/空 owner 组合。
- `WebVisualCompanionUnitTest` 检查 `SessionKey`/`OwnerUserId` 写入 panel、token 解析不受影响。
- 动态验证一次沙箱 iframe（`allow-scripts` 无 `allow-same-origin`）内 `Screen/File` 请求是否携带 Cookie；若不带 Cookie，需让屏幕页与外壳页同源但改为 `srcdoc` 或调整 sandbox，不能靠关闭鉴权解决。

---

### R9【P1】目录浏览限制 + 路径 oracle 收敛

**现状**

- `WorkspaceController.Dirs` → `WebWorkspaceService.ListDirsAsync` 可列任意绝对路径的目录。
- `RootUsedAsync` 可对任意路径返回“是否已被任一用户登记”的布尔值。

**变更点**

1. `WebWorkspaceService.ListDirsAsync`
   - `path` 为空：
     - 管理员：返回盘符根（现状）。
     - 非管理员：`EnsureDefaultRoots(WebApi.UserId)` 后返回 `WorkspaceRootsStore.Load(WebApi.UserId)` 中**存在**的根目录项（`{ name = 目录名, path = 根 }`），不暴露盘符。
   - `path` 非空：
     - 管理员：允许（仍拒绝不存在的路径）。
     - 非管理员：`full` 必须 `WorkspaceRootsStore.IsAllowed(full, roots, WebApi.UserId)` 且 `!IsDeniedPath(full, WebApi.UserId)`；否则 403。
   - 方法从同步 `RunGuardedAsync(() => ...)` 改为 async，以等待 `RequireAdminAsync`。

2. `WebWorkspaceService.RootUsedAsync`
   - 管理员：保持现状。
   - 非管理员：路径不在自己可见的白名单根内时直接返回 `{ used = false }`（不暴露其他路径的登记状态）；在根内才查询。
   - 这保留“新建前提示”能力，同时消除全盘 oracle。

3. `WebWorkspaceService.BrowseAsync`
   - 增加 `IsDeniedPath(rootText, WebApi.UserId)` 与 `ResolvePhysicalPath(rootText)` 拒绝；其余保持。

**测试**

- 新增 `WebWorkspaceDirectoryUnitTest`（或扩 `WorkspaceEnsureUnitTest`）：
  - 非管理员根外路径 → 403；
  - 非管理员根内路径 → 200；
  - 空路径返回配置根而非盘符，且过滤不存在目录；
  - 非管理员对根外路径 `RootUsed` 返回 false；
  - 管理员仍可看盘符。

---

### R10【P2】数据根与敏感文件权限

**现状**

- `AgentHome.EnsureRoot` 只建目录。
- `JwtTokenService.LoadOrCreate`、`WebHostDiscovery.Write` 按默认权限写文件。

**变更点**

1. `LubanAgentCore/Infrastructure/AgentHome.cs`
   - `EnsureRoot`：
     - `Directory.CreateDirectory(Root);`
     - `ApplyPrivatePermissions(Root, directory: true);`
   - 新增 `internal static void ApplyPrivatePermissions(string path, bool directory)`：
     - 非 Windows 时 `File.SetUnixFileMode(path, directory ? UnixFileMode.UserRead | UnixFileMode.UserWrite | UnixFileMode.UserExecute : UnixFileMode.UserRead | UnixFileMode.UserWrite)`；`IOException/UnauthorizedAccessException` 只记日志不阻断。
     - 测试可直接传临时路径，避免 chmod 真实 `~/.luban-agent`。

2. `LubanAgentCore/Security/JwtTokenService.cs`
   - 写入或读取已有文件后：`AgentHome.ApplyPrivatePermissions(path, directory: false)`；失败只记日志/忽略。

3. `LubanAgentCore/Client/WebHostDiscovery.cs`
   - `File.Move` 后：`AgentHome.ApplyPrivatePermissions(path, directory: false)`。

4. `Program.cs` 的 `EnsureDataRootWritable` 已调用 `AgentHome.EnsureRoot`，无需重复。

**测试**

- `AgentHomeUnitTest` 使用 `Path.GetTempPath()` 下的临时目录/文件调用 `ApplyPrivatePermissions`，非 Windows 断言 0700/0600；Windows 跳过。
- `JwtTokenService` 测试：文件不存在时创建，存在时读出；权限断言仅在非 Windows 执行。
- 不触碰真实的 `AgentHome.Root`。

---

### R11【P1】TaskSession 按用户隔离

**现状**

- `TaskSession` 无 `UserId`；`TaskSessionStore` 全局按 `WorkItemId` 唯一。
- 任意用户可读/覆盖任何工作项的绑定，返回 `WorkspaceId`/`SessionId`。

**变更点**

1. `TaskSession.cs`（`Services/TaskDetail/TaskSessionStore.cs` 内）
   - 增加 `public string UserId { get; set; } = string.Empty;`

2. `TaskSessionStore`
   - `GetAsync(string? workitemId, string? userId = null)`：
     - effective = `string.IsNullOrWhiteSpace(userId) ? LocalUserDefaults.DefaultUserId : userId.Trim()`；
     - 记录 `UserId` 为空按 `LocalUserDefaults.DefaultUserId`；
     - 只返回 `workitemId` 与 effective 都匹配的记录。
   - `ListAsync(string? userId = null)`：
     - `null` 仅用于内部/测试，返回全部记录（现有测试 `TaskSessionUnitTest` 依赖）；
     - Web 层必须传 `WebApi.UserId`，只返回自己的记录。
   - `UpsertAsync` **按 `(WorkItemId, effectiveUserId)` 定位**；没有则新增，有则覆盖同用户记录。不得只按 `WorkItemId` 替换。

3. `TaskSessionService`
   - 保留现有无 userId 的重载（内部用 `LocalUserDefaults.DefaultUserId`，兼容测试/单用户调用）。
   - 新增 `GetAsync(string? workitemId, string userId, CancellationToken)`。
   - 新增 `SaveAsync(TaskSession? session, string userId, CancellationToken)`：
     - 服务端强制 `session.UserId = userId`，不信任 payload。
     - 其余校验不变。

4. `WebYunxiaoService.TaskSessionAsync/TaskSessionSaveAsync`
   - 传 `WebApi.UserId`。

**测试**

- `TaskSessionUnitTest`：
  - 用户 A 保存，用户 B 查询 → null；
  - 用户 A 查询 → 命中；
  - 用户 B 保存同一 `WorkItemId` 不覆盖 A 的记录；
  - 历史空 `UserId` 记录只对 `LocalUserDefaults.DefaultUserId` 可见；
  - Save 时 payload 伪造 `UserId` 被覆盖。
- 现有 `SaveAsync(input)`/`GetAsync("task-1")` 调用通过重载继续工作。

---

### R12【P2】Git 路径真实路径校验

**现状**

- `GitPathGuard.TryResolveWithin` 只做 `Path.GetFullPath` + 字符串前缀，不解析符号链接。

**变更点**

1. `LubanAgentWebHost/Services/Git/GitPathGuard.cs`
   - `TryResolveWithin`：
     - `rootFull = Path.GetFullPath(root)`（逻辑路径，用于返回/兼容）；
     - `logicalResolved = Path.GetFullPath(Path.Combine(root, normalized))`；
     - `physicalRoot = WorkspaceSubPath.ResolvePhysicalPath(rootFull)`；
     - `physicalResolved = WorkspaceSubPath.ResolvePhysicalPath(logicalResolved)`；
     - 边界判断用 `physicalRoot`/`physicalResolved`；返回值仍为 `logicalResolved`，保持现有调用方与测试的路径契约。
   - 需要 `using LubanAgentCore.Services;`。

2. 不改 `WorkspaceGitService` 的调用方式；`TryResolveRepo` 得到逻辑仓库根，symlink 指向真实路径的边界由 `physicalResolved` 判定。

**测试**

- `GitPathGuardUnitTest` 增加：
  - 普通路径通过；返回值仍是逻辑绝对路径（现有断言不破坏）；
  - `../`、绝对路径拒绝（现有）；
  - 若当前平台支持创建目录符号链接，创建 `root/link -> 外部目录`，`TryResolveRepo(root, "link")` 必须拒绝；不支持时跳过（`Assert.Inconclusive`）。
  - `TryResolveFilePath` 对不存在路径仍返回逻辑绝对路径。

---

### R13【P2】其他低风险项

1. `WebSessionService.CreateAsync`
   - 在 `CreateSessionAsync` 前用 `IWorkspaceManager.GetWorkspaceAsync(workspaceId)` 校验存在且属于当前用户；失败 404。
   - 避免创建绑定到他人工作区的脏会话。

2. `WebFileSearchService`
   - 根目录被 `IsDeniedPath` 拒绝时 403；目前根来自工作区，R2 已覆盖文件 API。

3. `WebWorkspaceService.VerifyGit/CreateAsync`
   - `IsSafeGitUrl` 目前允许 `file://`；本轮**保持**，但在 WebHost 的 `VerifyGitAsync` 与 `CreateAsync` **两个入口**都增加“`file://` 仅管理员可用”；普通用户返回 403。
   - 管理员仍可校验/克隆本地仓库；验收需覆盖两个入口。

4. `Program.cs`
   - 启动日志 `listening on 0.0.0.0` 保留；部署文档提示默认监听全网的暴露面。

5. `appsettings.json`
   - `DebugMode` 是否改 false：**本轮不改**。这是开发者调试开关；在验收说明中提示生产部署应设 false，避免工具调用参数进日志。

6. `WebProviderService`
   - **不加管理员门禁**：`ConfigManager` 按用户隔离（`ConfigManager.GetDefaultConfigPath(userId)`），Provider/API Key 是用户自己的配置，不属于跨用户数据。
   - 文档复核时确认这一点，避免误伤正常用户配置。

7. `WebYunxiaoService.SaveSettingsAsync`
   - 见 R6：管理员门禁。
   - `TestConnectionAsync`：普通用户必须显式提供 PAT；`pat` 为空时返回 400，不再回退已存共享 PAT。管理员可按现状回退共享 PAT。
   - 同步更新 `YunxiaoTestConnectionRequest` 注释、前端连接表单（未填 PAT 时不发 `pat:null`）与现有测试，避免正常用户被 400 误伤。
   - 这样普通用户既不能写入全局凭据，也不能借探活通道使用共享 PAT。

**测试**

- `WebSessionService.CreateAsync` 绑定他人工作区 → 404（可用 fake `IWorkspaceManager`）。
- `WebFileSearchUnitTest` 被禁根 → 403。
- `WebWorkspaceSourceUnitTest` 普通用户 `file://` → 403；管理员 → 放行。

---

## 四、实施顺序

1. R1 + R2：工作区根与文件 API 双重防护（P0 最高）。
2. R5：附件来源策略（P0，独立于根目录）。
3. R6：插件/MCP/bypass 管理员门禁（P0）。
4. R3 + R4：共享工作区与 LLM Wiki 归属（P0/P1）。
5. R7 + R8 + R9：网关、视觉伴侣、目录浏览。
6. R10 + R11 + R12 + R13：权限、任务会话、Git、低风险收尾。
7. 跑测试：`dotnet build LubanAgent.slnx`、`dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj`；如时间允许再跑框架测试。

---

## 五、验收标准

- 非管理员：
  - `workspace/create` 的 `rootPath = ~/.luban-agent`、`~/.luban-agent/workspaces`、`~/.luban-agent/repositories`、`~/.luban-agent/webhost`、`users`、DB 路径 → 403。
  - `llmwiki/create` 同样 403。
  - `file/read|download` 访问上述路径 → 403。
  - `agent/chat` 附件传工作区外绝对路径、`file://`、`http://` → 400；正文 `@工作区外文件` 不进入附件且原文保留。
  - `plugin/install|enable|uninstall` → 403。
  - `asset/save?kind=mcp` → 403。
  - `agent/chat` 的 `permissionMode=bypass` → 403；Bootstrap 不返回 bypass。
  - `visualcompanion/panel` 未登录 → 401；登录用户 A 拿用户 B 的 token → 404。
  - `workspace/dirs?path=C:\` → 403（非管理员）；`workspace/rootUsed?rootPath=<根外>` → `used:false`。
  - 旧数据根工作区不会出现在 `workspace/list`，`workspace/get` 也取不到。
- 管理员：管理能力保持（插件、MCP、工作区根、盘符浏览、`file://` Git）；但管理员也不能用 `file://`/HTTP 附件（R5 对所有 Web 用户生效）。
- 跨用户：
  - 用户 B 用用户 A 的 `workspaceId` 调 `llmwiki/listFiles|status|search|clear` → 404。
  - 用户 B 用用户 A 的 `workitemId` 查 TaskSession → `null`；保存同 `workitemId` 不覆盖 A。
  - 用户 B 用 `ShareExisting=true` 加入 A 的工作区 → 409。
  - 历史共享记录：只有最早登记者可见/可删；后登记用户不可见、不能清索引。
- 既有功能：
  - 文件预览/下载正常文件仍可用。
  - 上传附件后回传 `WebPath`，聊天可正常带图/文本。
  - 普通用户自己的 MCP 读取仍可用（写入需管理员）。
  - 管理员仍可配置工作区根、插件、MCP。
- 测试：`dotnet build` 成功；`dotnet test LubanAgent.Tests` 通过（环境原因失败需单独标注）。

---

## 六、实施记录

### 6.1 已落码

- R1：`WorkspaceRootsStore` 默认根按用户隔离、`IsDeniedPath`、`SafeUserSegment`、`Load(userId)`；`WorkspaceManager` 创建/查询/删除/重命名/触碰均接入白名单与 owner 过滤；`WorkspaceShareMigrator` 启动收敛历史共享根。
- R2：`WebFileService`/`WebFileManageService`/`WebFileEditService`/`WebFileSearchService`/`WebFileLink`/`WebAgentsMdService`/`WebWorkspaceCacheService` 接入宿主私有路径拒绝。
- R3：`ShareExisting` 不再允许加入他人工区；`WorkspaceRepository` 增加 owner/含软删登记查询；迁移软删重复记录并清空无法区分归属的 Wiki 索引；删除配置目录前检查含软删的其他登记。
- R4：`LlmWikiManagementService` 的 List/Status/Search/Lint/Rebuild/Clear 统一 `RequireWorkspaceAsync`；Web 层 `WebLlmWikiService` 所有带 workspaceId 的动作先校验归属。
- R5：新增 `WebAttachmentSourcePolicy`、`WebAttachmentOrchestrator`；`WebAgentService.Send/Chat` 在 probe 内前置解析 `@`/裸图片/UI 附件，输出工作区内绝对路径；`AttachmentService` 增加可选路径 predicate。
- R6：插件 install/upgrade/enable/uninstall、MCP 读写/增删改、`SaveSettings` 管理员门禁；`bypass` 非管理员拒绝且 Bootstrap 不下发；Provider 保持按用户配置；非管理员看不到数据根/插件根。
- R7：`WebAccessGate.NormalizePath` 多重解码 + dot-segment 归一；`WebAccessGateUnitTest` 覆盖 `/assets/../`、双重编码、`%3F`。
- R8：视觉伴侣移出公开前缀、`requireToken` 恢复、面板记录 `OwnerUserId`、控制器归属校验、`Referrer-Policy: no-referrer`。
- R9：`ListDirs` 非管理员只返回/浏览自身白名单根；`RootUsed` 对根外路径返回 false；`Browse` 校验物理路径与私有路径。
- R10：`AgentHome.ApplyPrivatePermissions`、JWT key、`webhost.json` Unix 0600、数据根 0700。
- R11：`TaskSession.UserId`、按用户 Get/List/Upsert、服务端强制写当前用户；`WebYunxiaoService` 传 `WebApi.UserId`。
- R12：`GitPathGuard` 用物理路径做边界判断，仍返回逻辑路径。
- R13：`WebSessionService.CreateAsync` 校验工作区归属；`file://` 在 Create/Verify 两个入口都仅管理员；非管理员 `TestConnection` 必须显式 PAT。

### 6.2 验证结果

- `dotnet build LubanAgent.slnx`：**0 错误**。
- `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj`：**失败 0，通过 1470，跳过 1，总计 1471**。
  - 跳过 1 条为 Windows 上的 Unix 权限断言（`AgentHome.ApplyPrivatePermissions`），符合预期。
- 新增/更新的测试覆盖：`WorkspaceRootsSecurityUnitTest`、`WebAttachmentSourcePolicyUnitTest`、`VisualCompanionOwnershipUnitTest`、`WebSystemPermissionUnitTest`、`TaskSessionUnitTest` 用户隔离、`WebAccessGateUnitTest` 编码/点段、`AgentHomeUnitTest` 权限 seam。
- 未做端到端 HTTP 冒烟：插件/MCP/云效的 403 依赖真实 `HttpContext`，已做静态审查与构建；部署前建议按验收清单逐条手测。

### 6.3 实施中发现并修正的偏差

- `AttachmentService` 的实际通路是 `CoreAttachmentOrchestrator` → `AttachmentService`，不经过 `DefaultAttachmentSourceResolver`；因此 R5 改为 `WebAgentService` 前置解析并输出绝对路径，`WebAttachmentOrchestrator` 不再解析 `@`。
- `WorkspaceShareMigrator` 软删重复记录后，`GetByRootPathAnyUserAsync` 会过滤软删记录；删除配置目录改用 `CountOtherRegistrationsIncludingDeletedAsync`，保证迁移后仍保留共享 `.luban-agent`。
- 历史共享根的 Wiki 索引无法按 `WorkspaceId` 区分归属；迁移选择**清空一次**，由最早登记者重建，并在残余风险中声明。
- 默认根改为 `workspaces/<user>`、`repositories/<user>`，因此旧 `~/.luban-agent` 工作区在查询层被隐藏；需要用户在新根下重新建项目（文件本身保留）。

---

## 七、残余风险（本轮不解决）

1. **共享云效组织数据**：非管理员仍可使用全局 PAT 读取/操作同一个云效组织；这是当前产品语义，不是多租户隔离。彻底解决需要“每用户凭据 + 每用户连接器实例 + 后台任务携带用户上下文”。
2. **项目初始化 / 任务态账本**：`yunxiao-init-tasks.json`、`yunxiao-project-init.json` 仍为全局文件；含工作区/会话标识。彻底解决需要任务归属改造。
3. **插件进程内加载**：即使只有管理员能安装，恶意/被投毒的管理员插件仍是宿主完全控制；需要进程隔离。
4. **数据落盘加密**：Git 凭据、Provider API Key、云效 PAT 仍未加密；依赖 OS 账户/磁盘保护。
5. **工具执行没有 OS 沙箱**：普通用户自己的 Agent 仍可在自己确认后读写工作区外文件；这是产品能力，不是本轮能关闭的。多用户强隔离必须使用独立 OS 用户/容器。

---

## 七、复核记录

| 日期 | 复核人 | 结论 | 修改 |
|------|--------|------|------|
| 2026-12-14 | 独立审查代理（3 轮） | 已复核，进入落码 | 修正了大小写归一、附件前置解析/绝对路径、`@` 引用、默认根按用户、历史共享迁移、面板归属、Unix 权限写法、R6 编译与时序等问题 |
| 2026-12-14 | 实施 + 全量测试 | 已落码，构建 0 错误、测试 1470 通过 / 1 跳过 | 见 §6.2 |