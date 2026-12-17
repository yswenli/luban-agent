/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services
*文件名：WorkspaceManager
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/7/31
*描述：工作区管理服务，管理工作区生命周期、授权、配置加载
*
*****************************************************************************/

namespace LubanAgentCore.Services;

using LubanAgentCore.Skills;

/// <summary>
/// 工作区信息
/// </summary>
public class WorkspaceInfo
{
    /// <summary>
    /// 工作区ID
    /// </summary>
    public string WorkspaceId { get; set; } = "";

    /// <summary>
    /// 显示名
    /// </summary>
    public string Name { get; set; } = "";

    /// <summary>
    /// 根目录绝对路径
    /// </summary>
    public string RootPath { get; set; } = "";

    /// <summary>
    /// 工作区类型：Normal | LlmWiki
    /// </summary>
    public string Type { get; set; } = WorkspaceTypes.Normal;

    /// <summary>
    /// 归属用户
    /// </summary>
    public string? UserId { get; set; }

    /// <summary>
    /// 配置目录相对路径（.luban-agent）
    /// </summary>
    public string? ConfigPath { get; set; }

    /// <summary>
    /// 最后活跃时间
    /// </summary>
    public DateTime? LastActiveAt { get; set; }

    /// <summary>
    /// 是否已授权访问根目录
    /// </summary>
    public bool IsAuthorized { get; set; }

    /// <summary>
    /// 知识库分组名；空串表示未分组。非知识库忽略此字段。
    /// </summary>
    public string GroupName { get; set; } = "";

    /// <summary>
    /// 可见性：private / public。普通工作区来自 <c>ai_workspace.Visibility</c>，知识库来自元数据。
    /// </summary>
    public string Visibility { get; set; } = WorkspaceVisibility.Private;

    /// <summary>
    /// 首次/最近设为公共的时间；私有或非知识库为 null。
    /// </summary>
    public DateTime? PublishedAt { get; set; }

    /// <summary>
    /// 本次读取是否为他人公共知识库（运行期只读标记，不持久化）。
    /// </summary>
    public bool IsReadOnly { get; set; }
}

/// <summary>
/// 工作区管理接口
/// </summary>
public interface IWorkspaceManager
{
    /// <summary>
    /// 创建工作区
    /// </summary>
    /// <param name="rootPath">根目录路径</param>
    /// <param name="name">显示名（可选；空白时普通工作区取目录名，LLM Wiki 取 <see cref="WorkspaceManager.DefaultLlmWikiName"/>）</param>
    /// <param name="type">工作区类型：Normal | LlmWiki</param>
    /// <param name="groupName">知识库分组名（仅 LlmWiki 生效）</param>
    /// <param name="isPublic">是否公共（仅 LlmWiki 生效；普通工作区恒创建为私有，创建后经 <see cref="SetWorkspaceVisibilityAsync"/> 共享）</param>
    /// <returns>工作区信息</returns>
    Task<WorkspaceInfo> CreateWorkspaceAsync(
        string rootPath,
        string? name = null,
        string type = WorkspaceTypes.Normal,
        string? groupName = null,
        bool isPublic = false);

    /// <summary>
    /// 标记工作区为最近活跃：确保配置目录存在并刷新 <see cref="WorkspaceInfo.LastActiveAt"/>。
    /// </summary>
    /// <remarks>
    /// 只承载「最近使用」语义，不再恢复会话、不再维护任何进程级选中指针；
    /// 宿主（CLI / Codex / Web）各自保存自己的选中态。
    /// </remarks>
    /// <param name="workspaceId">工作区ID</param>
    Task TouchAsync(string workspaceId);

    /// <summary>
    /// 获取当前用户的全部工作区
    /// </summary>
    Task<IEnumerable<WorkspaceInfo>> GetUserWorkspacesAsync();

    /// <summary>
    /// 当前用户可见的工作区列表：本人可访问 + 他人公开的普通工作区（<see cref="WorkspaceInfo.IsReadOnly"/> = true）。
    /// </summary>
    Task<IReadOnlyList<WorkspaceInfo>> GetListedWorkspacesAsync();

    /// <summary>
    /// 切换普通工作区共享可见性：创建者双向；管理员仅可取消他人已公开的共享；其余返回 null。
    /// </summary>
    /// <param name="workspaceId">工作区ID。</param>
    /// <param name="isPublic">true 设为公开共享，false 设为私有。</param>
    /// <param name="isAdmin">当前用户是否管理员。</param>
    /// <returns>更新后的工作区；无权或不存在时返回 null。</returns>
    Task<WorkspaceInfo?> SetWorkspaceVisibilityAsync(string workspaceId, bool isPublic, bool isAdmin);

    /// <summary>
    /// 按工作区ID获取工作区信息（用于按会话自身绑定的工作区解析，避免依赖进程级“当前工作区”）。
    /// </summary>
    /// <param name="workspaceId">工作区ID</param>
    /// <returns>工作区信息；不存在或ID为空时返回 null。</returns>
    Task<WorkspaceInfo?> GetWorkspaceAsync(string workspaceId);

    /// <summary>
    /// 按根目录取当前用户的工作区（创建前判重、按路径切换工作区时使用）。
    /// </summary>
    /// <param name="rootPath">根目录路径；内部做与创建时一致的归一化。</param>
    /// <returns>工作区信息；不存在或路径为空时返回 null。</returns>
    Task<WorkspaceInfo?> GetByRootPathAsync(string rootPath);

    /// <summary>
    /// 判断任意用户是否已登记该根目录（跨用户判重，用于「此工作区已被使用」提示）。
    /// </summary>
    /// <param name="rootPath">根目录路径；内部做与创建时一致的归一化。</param>
    /// <returns>已被任一用户登记时返回 true；路径为空或未登记返回 false。</returns>
    Task<bool> IsRootPathUsedByAnyUserAsync(string rootPath);

    /// <summary>
    /// 按名称片段模糊搜索当前用户的工作区。
    /// </summary>
    /// <param name="keyword">名称关键字。</param>
    /// <returns>匹配的工作区；关键字为空时返回空集合。</returns>
    Task<IReadOnlyList<WorkspaceInfo>> SearchByNameAsync(string keyword);

    /// <summary>
    /// 确保工作区已授权
    /// </summary>
    /// <param name="workspace">工作区信息</param>
    /// <returns>是否授权成功</returns>
    Task<bool> EnsureAuthorizedAsync(WorkspaceInfo workspace);

    /// <summary>
    /// 确保工作区配置目录存在（不加载配置到内存，配置由 AgentProfile 按需加载）
    /// </summary>
    /// <param name="workspace">工作区信息</param>
    Task EnsureConfigDirectoryAsync(WorkspaceInfo workspace);

    /// <summary>
    /// 删除工作区：物理清理会话、消息、LLM Wiki 索引与工作区记录，并删除根目录下的 .luban-agent。
    /// </summary>
    /// <remarks>
    /// 统一入口，避免各宿主各自实现导致语义分叉（曾出现宿主 A 走物理删除、宿主 B 走逻辑删除，
    /// 且遗漏清理 llmwiki_file/llmwiki_chunk 而残留孤儿索引的情况）。
    /// 工作区/知识库根目录及用户文件保留，只清理 Agent 配置目录与数据库记录。
    /// </remarks>
    /// <param name="workspaceId">工作区ID</param>
    /// <returns>是否执行了删除；工作区ID 为空时返回 false。</returns>
    Task<bool> DeleteWorkspaceAsync(string workspaceId);

    /// <summary>
    /// 重命名工作区（仅改显示名，不涉及目录移动）。
    /// </summary>
    /// <param name="workspaceId">工作区ID</param>
    /// <param name="name">新的显示名</param>
    /// <returns>是否执行了重命名；工作区ID 或名称为空白时返回 false。</returns>
    Task<bool> RenameWorkspaceAsync(string workspaceId, string name);

    /// <summary>
    /// 按工作区ID取已加载过的根路径；未知或空ID返回 null（同步，供 wiki 等同步接口使用）。
    /// </summary>
    /// <param name="workspaceId">工作区ID</param>
    string? GetKnownRootPath(string? workspaceId);

    /// <summary>
    /// 按工作区ID取当前用户可见的工作区：本人工作区，或他人已公共的知识库（只读）。
    /// </summary>
    /// <param name="workspaceId">工作区ID。</param>
    /// <returns>可见工作区；不存在或不可见时返回 null。</returns>
    Task<WorkspaceInfo?> GetVisibleWorkspaceAsync(string workspaceId);

    /// <summary>
    /// 取当前用户可见的全部知识库：本人全部 + 他人公共。
    /// </summary>
    /// <returns>可见知识库列表。</returns>
    Task<IReadOnlyList<WorkspaceInfo>> GetVisibleLlmWikisAsync();

    /// <summary>更新本人知识库的分组。</summary>
    /// <param name="workspaceId">知识库工作区ID。</param>
    /// <param name="groupName">分组名；空串表示未分组。</param>
    /// <returns>更新后的工作区；不存在或非本人时返回 null。</returns>
    Task<WorkspaceInfo?> UpdateLlmWikiGroupAsync(string workspaceId, string groupName);

    /// <summary>设置知识库可见性。</summary>
    /// <param name="workspaceId">知识库工作区ID。</param>
    /// <param name="isPublic">true 设为公共，false 设为私有。</param>
    /// <param name="isAdmin">当前用户是否管理员。</param>
    /// <returns>更新后的工作区；无权或不存在时返回 null。</returns>
    Task<WorkspaceInfo?> SetLlmWikiVisibilityAsync(string workspaceId, bool isPublic, bool isAdmin);

    /// <summary>重命名本人知识库分组。</summary>
    /// <param name="fromGroup">原分组名。</param>
    /// <param name="toGroup">目标分组名；空串表示未分组。</param>
    /// <returns>受影响行数。</returns>
    Task<int> RenameLlmWikiGroupAsync(string fromGroup, string toGroup);
}

/// <summary>
/// 工作区管理服务，管理工作区生命周期、授权、配置加载。
/// 注：实例由 <see cref="LubanAgentCore.Configuration.UserContextRegistry"/> 按用户手动构造（per-user 单例），
/// 不走容器自动注入，故不实现任何 DI 生命周期标记。
/// </summary>
public class WorkspaceManager : IWorkspaceManager
{
    /// <summary>
    /// LLM Wiki 知识库未显式指定名称时的默认显示名
    /// </summary>
    public const string DefaultLlmWikiName = "llmwiki";

    private readonly WorkspaceRepository _repo;
    private readonly LlmWikiMetaRepository _meta = new();
    private readonly BuiltinSkillCatalog _builtinSkills;
    private readonly BuiltinRuleCatalog _builtinRules;
    private readonly string _userId;

    /// <summary>
    /// 已知工作区根路径缓存（工作区ID → 根路径），用于同步解析非当前工作区。
    /// 在 <see cref="ToWorkspaceInfo"/>（创建/切换/列举工作区）时写入。
    /// </summary>
    private readonly System.Collections.Concurrent.ConcurrentDictionary<string, string> _knownRoots =
        new(StringComparer.OrdinalIgnoreCase);

    /// <summary>
    /// 按工作区ID取已加载过的根路径；未知或空ID返回 null。
    /// 供 <see cref="Agents.WorkspaceWikiContext.WorkspaceRootFor"/> 这类同步接口使用（避免 sync-over-async）。
    /// </summary>
    public string? GetKnownRootPath(string? workspaceId)
        => string.IsNullOrEmpty(workspaceId) ? null
            : _knownRoots.TryGetValue(workspaceId, out var root) ? root : null;

    /// <summary>
    /// 判断一条工作区记录是否可作为「他人公共知识库」被当前用户读取。
    /// </summary>
    /// <param name="ws">工作区记录。</param>
    /// <param name="meta">知识库元数据；可为 null。</param>
    /// <param name="userId">当前用户。</param>
    /// <returns>可读返回 true。</returns>
    internal static bool CanReadPublicLlmWiki(DbWorkspace ws, DbLlmWikiMeta? meta, string userId)
        => string.Equals(ws.Type, WorkspaceTypes.LlmWiki, StringComparison.Ordinal)
           && meta is { Visibility: WorkspaceVisibility.Public }
           && !string.Equals(ws.UserId, userId, StringComparison.Ordinal);

    /// <summary>
    /// 判断一条工作区记录是否可作为「他人共享的普通工作区」被当前用户只读访问。
    /// </summary>
    /// <param name="ws">工作区记录。</param>
    /// <param name="userId">当前用户。</param>
    /// <returns>可读返回 true。</returns>
    internal static bool CanReadSharedNormalWorkspace(DbWorkspace ws, string userId)
        => string.Equals(ws.Type, WorkspaceTypes.Normal, StringComparison.Ordinal)
           && string.Equals(ws.Visibility, WorkspaceVisibility.Public, StringComparison.Ordinal)
           && !string.Equals(ws.UserId, userId, StringComparison.Ordinal);

    /// <summary>
    /// 判断路径是否在工作区根目录内。
    /// 供工具确认回调使用，判断文件操作是否需要确认。
    /// </summary>
    /// <param name="path">要检查的路径。</param>
    /// <param name="rootPath">工作区根目录；为空时返回 false。</param>
    /// <returns>路径在根目录子树内（含根本身）返回 true，否则返回 false。</returns>
    internal static bool IsWithin(string path, string? rootPath)
    {
        if (string.IsNullOrEmpty(rootPath) || string.IsNullOrEmpty(path))
            return false;

        try
        {
            var fullPath = Path.GetFullPath(path);
            var root = Path.GetFullPath(rootPath)
                .TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);

            // 解析符号链接/junction 到真实目标，防止工作区内的链接逃逸到根目录外
            fullPath = ResolveLinkTarget(fullPath) ?? fullPath;
            root = ResolveLinkTarget(root) ?? root;

            return fullPath.StartsWith(root + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase)
                || fullPath.Equals(root, StringComparison.OrdinalIgnoreCase);
        }
        catch
        {
            return false;
        }
    }

    /// <summary>
    /// 若路径存在且为符号链接/junction，返回其最终真实目标路径；否则返回 null。
    /// </summary>
    private static string? ResolveLinkTarget(string fullPath)
    {
        try
        {
            FileSystemInfo? info = File.Exists(fullPath)
                ? new FileInfo(fullPath)
                : Directory.Exists(fullPath) ? new DirectoryInfo(fullPath) : null;
            if (info?.LinkTarget == null) return null;
            var resolved = info.ResolveLinkTarget(returnFinalTarget: true);
            return resolved?.FullName.TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
        }
        catch
        {
            return null;
        }
    }

    /// <summary>
    /// 授权确认委托。由 UI 层设置（启动向导或命令执行时）。
    /// 如果未设置，默认拒绝授权。
    /// 在启动期间设置一次，之后在任何工作区操作之前完成。
    /// </summary>
    public Func<WorkspaceInfo, Task<bool>>? AuthorizationPrompt { get; set; }

    /// <summary>
    /// 创建 WorkspaceManager 实例（绑定用户）
    /// </summary>
    /// <param name="userId">归属用户标识。</param>
    public WorkspaceManager(
        string userId,
        WorkspaceRepository repo,
        BuiltinSkillCatalog builtinSkills,
        BuiltinRuleCatalog builtinRules)
    {
        _userId = string.IsNullOrWhiteSpace(userId) ? LubanAgentCore.Hosting.LocalUserDefaults.DefaultUserId : userId;
        _repo = repo;
        _builtinSkills = builtinSkills;
        _builtinRules = builtinRules;
    }

    /// <summary>
    /// 创建工作区（内部含路径唯一性校验，避免 TOCTOU 竞态）
    /// </summary>
    /// <remarks><paramref name="isPublic"/> 仅对 <see cref="WorkspaceTypes.LlmWiki"/> 生效（写入知识库元数据）；
    /// 普通工作区创建时恒为私有，共享需在创建后经 <see cref="SetWorkspaceVisibilityAsync"/> 由创建者切换。</remarks>
    public async Task<WorkspaceInfo> CreateWorkspaceAsync(
        string rootPath,
        string? name = null,
        string type = WorkspaceTypes.Normal,
        string? groupName = null,
        bool isPublic = false)
    {
        // 归一化后再入库：去除末尾分隔符、解析符号链接、统一大小写，
        // 避免同一目录因写法差异（尾斜杠/大小写）被登记为多个工作区
        var fullPath = WorkspaceIdGenerator.Normalize(rootPath);
        var normalizedGroup = (groupName ?? string.Empty).Trim();
        if (normalizedGroup.Length > 64)
        {
            throw new ArgumentException("分组名不能超过 64 字", nameof(groupName));
        }

        if (WorkspaceRootsStore.IsDeniedPath(fullPath, _userId))
        {
            throw new InvalidOperationException($"目录包含宿主私有数据，不能作为工作区：{rootPath}");
        }

        // 跨用户唯一：同一物理目录只允许一个用户登记；历史共享记录由 WorkspaceShareMigrator 收敛。
        var usedByAnyUser = await _repo.GetByRootPathAnyUserAsync(fullPath);
        if (usedByAnyUser is not null && !string.Equals(usedByAnyUser.UserId, _userId, StringComparison.Ordinal))
        {
            throw new InvalidOperationException($"工作区已被其他用户登记: {usedByAnyUser.Name} ({usedByAnyUser.RootPath})");
        }

        // 内部唯一性校验（防止绕过 WorkCommand 的调用方造成重复）
        var existing = await _repo.GetByRootPathAsync(fullPath, _userId);
        if (existing != null)
        {
            throw new InvalidOperationException($"工作区已存在: {existing.Name} ({existing.RootPath})");
        }

        var ws = new DbWorkspace
        {
            // 由路径派生而非随机生成：同一目录在 CLI/GUI 等不同宿主数据库中恒得同一ID，
            // 保证共享的长期记忆库能跨宿主命中
            WorkspaceId = WorkspaceIdGenerator.Compute(fullPath),
            // 显示名取原始目录名（保留大小写），避免深链归一化后界面/系统提示词里全是全大写路径；
            // 知识库不指定名称时统一用默认名（多个知识库可同名，按 RootPath 唯一）
            Name = string.IsNullOrWhiteSpace(name)
                ? (type == WorkspaceTypes.LlmWiki ? DefaultLlmWikiName : WorkspaceIdGenerator.SuggestName(rootPath))
                : name,
            RootPath = fullPath,
            Type = type,
            UserId = _userId,
            IsAuthorized = false,
            ConfigPath = ".luban-agent",
            CreateTime = DateTime.Now,
            IsDelete = false
        };
        await _repo.InsertAsync(ws);
        EnsureConfigDirectory(ws.RootPath, type);

        var info = ToWorkspaceInfo(ws);
        if (type == WorkspaceTypes.LlmWiki)
        {
            try
            {
                var meta = new DbLlmWikiMeta
                {
                    WorkspaceId = ws.WorkspaceId,
                    GroupName = normalizedGroup,
                    Visibility = isPublic ? WorkspaceVisibility.Public : WorkspaceVisibility.Private,
                    PublishedAt = isPublic ? DateTime.Now : null,
                    CreateTime = DateTime.Now
                };
                await _meta.UpsertAsync(meta).ConfigureAwait(false);
                ApplyMeta(info, meta);
            }
            catch (Exception ex)
            {
                // 元数据只是分组/公开设置，失败时仍按默认私有、未分组返回。
                Logger.Warn($"写入知识库元数据失败: {ws.WorkspaceId}", ex);
            }
        }

        return info;
    }

    /// <summary>
    /// 标记工作区为最近活跃：确保配置目录存在并刷新 LastActiveAt。
    /// </summary>
    public async Task TouchAsync(string workspaceId)
    {
        // 加载工作区（工作区根由每会话的 ISessionContext 承载，不注入任何进程级状态）
        var ws = await _repo.GetByWorkspaceIdAsync(workspaceId, _userId);
        if (ws == null) throw new InvalidOperationException($"工作区不存在: {workspaceId}");
        if (!await IsAccessibleAsync(ws)) throw new InvalidOperationException($"工作区不可访问: {workspaceId}");

        var info = ToWorkspaceInfo(ws);

        // 确保配置目录存在
        await EnsureConfigDirectoryAsync(info);

        // 更新 LastActiveAt
        await _repo.UpdateLastActiveAtAsync(workspaceId, _userId);
    }

    /// <summary>
    /// 确保工作区已授权
    /// </summary>
    public async Task<bool> EnsureAuthorizedAsync(WorkspaceInfo workspace)
    {
        bool confirmed;
        if (AuthorizationPrompt is not null)
        {
            confirmed = await AuthorizationPrompt(workspace);
        }
        else
        {
            Logger.Warn("AuthorizationPrompt delegate not set, defaulting to denied");
            confirmed = false;
        }

        if (!confirmed)
        {
            return false;
        }

        await _repo.UpdateAuthorizationAsync(workspace.WorkspaceId, true, _userId);
        workspace.IsAuthorized = true;

        return true;
    }

    /// <summary>
    /// 确保工作区配置目录存在（不加载配置到内存，配置由 AgentProfile 按需加载）
    /// </summary>
    public Task EnsureConfigDirectoryAsync(WorkspaceInfo workspace)
    {
        if (workspace.ConfigPath != null)
        {
            // 无论目录是否存在，都调用 EnsureConfigDirectory 确保内置内容已初始化
            try
            {
                EnsureConfigDirectory(workspace.RootPath, workspace.Type);
            }
            catch (Exception ex)
            {
                Logger.Error($"无法在工作区目录创建配置文件夹", ex);
            }

            // 清理超过 24 小时的工作区临时文件
            try { TempDirectory.Cleanup(TimeSpan.FromDays(1)); }
            catch { }
        }
        return Task.CompletedTask;
    }

    /// <summary>
    /// 获取当前用户的全部工作区
    /// </summary>
    public async Task<IEnumerable<WorkspaceInfo>> GetUserWorkspacesAsync()
    {
        var list = await _repo.GetUserWorkspacesAsync(_userId);
        var accessible = new List<WorkspaceInfo>(list.Count);
        var wikiIds = list
            .Where(ws => string.Equals(ws.Type, WorkspaceTypes.LlmWiki, StringComparison.Ordinal))
            .Select(ws => ws.WorkspaceId)
            .ToList();
        var metas = wikiIds.Count == 0
            ? new Dictionary<string, DbLlmWikiMeta>(StringComparer.Ordinal)
            : (await _meta.GetByWorkspaceIdsAsync(wikiIds).ConfigureAwait(false))
                .GroupBy(m => m.WorkspaceId, StringComparer.Ordinal)
                .ToDictionary(g => g.Key, g => g.First(), StringComparer.Ordinal);

        foreach (var ws in list)
        {
            if (await IsAccessibleAsync(ws))
            {
                var info = ToWorkspaceInfo(ws);
                ApplyMeta(info, metas.GetValueOrDefault(ws.WorkspaceId));
                accessible.Add(info);
            }
        }

        return accessible;
    }

    /// <summary>
    /// 当前用户可见的工作区列表：本人可访问 + 他人公开的普通工作区（只读）。
    /// </summary>
    /// <remarks>
    /// 共享只读条目只用于列表展示与只读访问，不改变 <see cref="GetUserWorkspacesAsync"/> 的「仅本人」语义。
    /// </remarks>
    /// <returns>按最近活跃时间倒序的可见工作区。</returns>
    public async Task<IReadOnlyList<WorkspaceInfo>> GetListedWorkspacesAsync()
    {
        var own = (await GetUserWorkspacesAsync().ConfigureAwait(false)).ToList();
        var result = new List<WorkspaceInfo>(own);
        var ids = own.Select(ws => ws.WorkspaceId).ToHashSet(StringComparer.Ordinal);

        var sharedRows = await _repo.GetPublicNormalWorkspacesAsync(_userId).ConfigureAwait(false);
        foreach (var ws in sharedRows)
        {
            if (!ids.Add(ws.WorkspaceId)) continue;
            if (!CanReadSharedNormalWorkspace(ws, _userId)) continue;
            if (WorkspaceRootsStore.IsDeniedPath(ws.RootPath, _userId)) continue;

            var info = ToWorkspaceInfo(ws);
            info.IsReadOnly = true;
            result.Add(info);
        }

        return result
            .OrderByDescending(ws => ws.LastActiveAt ?? DateTime.MinValue)
            .ToList();
    }

    /// <summary>
    /// 按工作区ID获取工作区信息（用于按会话自身绑定的工作区解析，避免依赖进程级“当前工作区”）。
    /// </summary>
    /// <param name="workspaceId">工作区ID</param>
    /// <returns>工作区信息；不存在或ID为空时返回 null。</returns>
    public async Task<WorkspaceInfo?> GetWorkspaceAsync(string workspaceId)
    {
        if (string.IsNullOrWhiteSpace(workspaceId)) return null;
        var ws = await _repo.GetByWorkspaceIdAsync(workspaceId, _userId);
        if (ws is not null && await IsAccessibleAsync(ws)) return ToWorkspaceInfo(ws);

        // 未命中本人登记时回退「他人公开的普通工作区」（只读）；不回退知识库（知识库走 GetVisibleWorkspaceAsync）
        var owner = await _repo.GetOwnerRecordAsync(workspaceId).ConfigureAwait(false);
        if (owner is null || !CanReadSharedNormalWorkspace(owner, _userId)) return null;
        if (WorkspaceRootsStore.IsDeniedPath(owner.RootPath, _userId)) return null;

        var shared = ToWorkspaceInfo(owner);
        shared.IsReadOnly = true;
        return shared;
    }

    /// <summary>
    /// 按根目录取当前用户的工作区（路径归一化与创建时一致）。
    /// </summary>
    /// <param name="rootPath">根目录路径。</param>
    /// <returns>工作区信息；不存在或路径为空时返回 null。</returns>
    public async Task<WorkspaceInfo?> GetByRootPathAsync(string rootPath)
    {
        if (string.IsNullOrWhiteSpace(rootPath)) return null;

        var fullPath = WorkspaceIdGenerator.Normalize(rootPath);
        var ws = await _repo.GetByRootPathAsync(fullPath, _userId);
        if (ws is null || !await IsAccessibleAsync(ws)) return null;
        return ToWorkspaceInfo(ws);
    }

    /// <summary>
    /// 按名称片段模糊搜索当前用户的工作区。
    /// </summary>
    /// <param name="keyword">名称关键字。</param>
    /// <returns>匹配的工作区；关键字为空时返回空集合。</returns>
    public async Task<IReadOnlyList<WorkspaceInfo>> SearchByNameAsync(string keyword)
    {
        if (string.IsNullOrWhiteSpace(keyword)) return Array.Empty<WorkspaceInfo>();

        var list = await _repo.SearchByNameAsync(keyword.Trim(), _userId);
        var result = new List<WorkspaceInfo>(list.Count);
        foreach (var ws in list)
        {
            if (await IsAccessibleAsync(ws))
            {
                result.Add(ToWorkspaceInfo(ws));
            }
        }

        return result;
    }

    /// <summary>
    /// 判断任意用户是否已登记该根目录（跨用户判重）。
    /// </summary>
    /// <param name="rootPath">根目录路径。</param>
    /// <returns>已被任一用户登记时返回 true。</returns>
    public async Task<bool> IsRootPathUsedByAnyUserAsync(string rootPath)
    {
        if (string.IsNullOrWhiteSpace(rootPath)) return false;

        var ws = await _repo.GetByRootPathAnyUserAsync(rootPath);
        return ws is not null;
    }

    /// <summary>
    /// 删除工作区：物理清理会话、消息、LLM Wiki 索引与工作区记录，并删除根目录下的 .luban-agent。
    /// </summary>
    /// <remarks>
    /// 保留工作区/知识库根目录以及其中用户自己的文件，只清理 Agent 自己写下的配置目录；
    /// 清理顺序固定为：消息/worktree → 会话 → LLM Wiki 文件/切块 → 工作区记录 → .luban-agent。
    /// 目录删除失败只记日志、不阻断数据库清理，避免被占用的文件卡住整次删除。
    /// </remarks>
    /// <param name="workspaceId">工作区ID</param>
    /// <returns>是否执行了删除；工作区ID 为空时返回 false。</returns>
    public async Task<bool> DeleteWorkspaceAsync(string workspaceId)
    {
        if (string.IsNullOrWhiteSpace(workspaceId)) return false;

        var workspace = await _repo.GetByWorkspaceIdAsync(workspaceId, _userId);
        if (workspace is null || !await IsAccessibleAsync(workspace)) return false;

        // 会话级联清理（消息 → worktree 登记 → 会话行，含此前单独删过的会话）与清理会话数据共用同一实现
        await new SessionDataPurger().PurgeWorkspaceAsync(workspaceId, _userId);

        // 项目级辅助调用用量随项目一并清理，避免删除后留下孤立统计
        await new AuxUsageRepository().DeleteByWorkspaceAsync(workspaceId, _userId).ConfigureAwait(false);

        var wikiFileRepo = new LlmWikiFileRepository();
        var wikiChunkRepo = new LlmWikiChunkRepository();
        await wikiFileRepo.DeleteByWorkspaceAsync(workspaceId);
        await wikiChunkRepo.DeleteByWorkspaceAsync(workspaceId);

        await _repo.PurgeByWorkspaceAsync(workspaceId, _userId);

        try
        {
            await _meta.DeleteByWorkspaceAsync(workspaceId).ConfigureAwait(false);
        }
        catch (Exception ex)
        {
            Logger.Warn($"删除知识库元数据失败: {workspaceId}", ex);
        }

        // 只删 Agent 配置目录，工作区/知识库根目录及用户文件原样保留。
        // 历史共享根即使已经迁移软删，也必须看到其他登记并保留配置目录。
        if (!await _repo.HasOtherRegistrationsIncludingDeletedAsync(workspace.RootPath, _userId))
        {
            DeleteConfigDirectory(workspace?.RootPath);
        }

        return true;
    }

    /// <summary>
    /// 删除工作区根目录下的 Agent 配置目录（.luban-agent），保留根目录及其它文件。
    /// </summary>
    /// <remarks>
    /// 删除失败（编辑器/索引进程占用文件等）只记警告并返回，不阻断数据库清理；
    /// 目标目录名做二次校验，避免根路径异常时误删其它目录。
    /// </remarks>
    /// <param name="rootPath">工作区根目录。</param>
    internal static void DeleteConfigDirectory(string? rootPath)
    {
        if (string.IsNullOrWhiteSpace(rootPath)) return;

        try
        {
            var configDir = Path.GetFullPath(Path.Combine(rootPath, ".luban-agent"));
            var dirName = Path.GetFileName(
                configDir.TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar));

            if (!string.Equals(dirName, ".luban-agent", StringComparison.OrdinalIgnoreCase))
            {
                Logger.Warn($"跳过配置目录删除：目标不是 .luban-agent。path={configDir}");
                return;
            }

            if (!Directory.Exists(configDir)) return;

            Directory.Delete(configDir, recursive: true);
        }
        catch (Exception ex)
        {
            Logger.Warn($"删除工作区配置目录失败，已继续清理数据库。rootPath={rootPath}", ex);
        }
    }

    /// <summary>
    /// 重命名工作区：仅更新显示名，不移动工作区目录。
    /// </summary>
    /// <param name="workspaceId">工作区ID</param>
    /// <param name="name">新的显示名</param>
    /// <returns>是否执行了重命名；工作区ID 或名称为空白时返回 false。</returns>
    public async Task<bool> RenameWorkspaceAsync(string workspaceId, string name)
    {
        if (string.IsNullOrWhiteSpace(workspaceId)) return false;
        if (string.IsNullOrWhiteSpace(name)) return false;

        var workspace = await _repo.GetByWorkspaceIdAsync(workspaceId, _userId);
        if (workspace is null || !await IsAccessibleAsync(workspace)) return false;

        await _repo.UpdateNameAsync(workspaceId, name.Trim(), _userId);

        return true;
    }

    /// <summary>
    /// 初始化配置目录
    /// </summary>
    private void EnsureConfigDirectory(string rootPath, string type)
    {
        var configDir = Path.Combine(rootPath, ".luban-agent");
        Directory.CreateDirectory(configDir);
        
        var skillsDir = Path.Combine(configDir, "skills");
        var rulesDir = Path.Combine(configDir, "rules");
        var mcpsDir = Path.Combine(configDir, "mcps");
        var tempDir = Path.Combine(configDir, "temp");
        
        Directory.CreateDirectory(skillsDir);
        Directory.CreateDirectory(rulesDir);
        Directory.CreateDirectory(mcpsDir);
        Directory.CreateDirectory(tempDir);

        // 同步内置 Skills：目录为空时全量播种；已存在时只刷新未被用户改动过的旧副本
        // 先播 superpowers 技能包（整树多文件），再播旧的单文件硬编码技能；
        // 技能包已包含同名 Id（如 brainstorming）时跳过硬编码版本，避免两层清单互相覆盖。
        BuiltinSkillPack.Sync(skillsDir);
        var packedSkillIds = BuiltinSkillPack.SkillIds;
        SyncBuiltinSkillFiles(
            skillsDir,
            _builtinSkills.All.Where(skill => !packedSkillIds.Contains(skill.Id)));

        // 如果 rules 目录为空，写入内置 rules
        if (!Directory.EnumerateFileSystemEntries(rulesDir).Any())
        {
            WriteBuiltinRules(rulesDir);
        }

        if (type == WorkspaceTypes.LlmWiki)
        {
            var wikiConfigPath = Path.Combine(configDir, "llmwiki-config.json");
            if (!File.Exists(wikiConfigPath))
            {
                // 模板仅包含 LlmWikiAgentProfile.LoadLlmWikiConfig 实际消费的键：
                // agentProfile.{systemPrompt,toolGroups}、wiki.{enabled,schemaPath,topK,includeRaw}、
                // retrieval.{defaultTopK,maxResultChars}。systemPrompt 与 LlmWikiAgentProfile 的默认值保持一致。
                var defaultLlmWikiConfig = @"{
  ""agentProfile"": {
    ""systemPrompt"": ""你是一个 LLM Wiki 知识库问答专家，维护并基于 wiki 知识库回答问题。优先使用 wiki 工具检索与沉淀知识；wiki 无相关内容时再回落原始资料。"",
    ""toolGroups"": [""wiki"", ""retrieval"", ""filesystem"", ""context""],
    ""mcpServers"": []
  },
  ""wiki"": {
    ""enabled"": true,
    ""schemaPath"": ""wiki/SCHEMA.md"",
    ""topK"": 8,
    ""includeRaw"": true
  },
  ""retrieval"": {
    ""defaultTopK"": 5,
    ""maxResultChars"": 8000
  }
}";
                File.WriteAllText(wikiConfigPath, defaultLlmWikiConfig);
            }
        }
    }

    /// <summary>
    /// 记录是否对当前用户可见：不在宿主私有路径内，且是该 WorkspaceId 的最早登记者。
    /// </summary>
    /// <param name="ws">当前用户的记录。</param>
    /// <returns>可见返回 true。</returns>
    private async Task<bool> IsAccessibleAsync(DbWorkspace ws)
    {
        if (string.IsNullOrWhiteSpace(ws.RootPath) || WorkspaceRootsStore.IsDeniedPath(ws.RootPath, _userId))
        {
            return false;
        }

        var owner = await _repo.GetOwnerRecordAsync(ws.WorkspaceId);
        return owner is null
            || string.Equals(owner.UserId, _userId, StringComparison.Ordinal);
    }

    /// <summary>
    /// 按工作区ID取当前用户可见的工作区：本人工作区，或他人已公共的知识库（只读）。
    /// </summary>
    /// <param name="workspaceId">工作区ID。</param>
    /// <returns>可见工作区；不存在或不可见时返回 null。</returns>
    public async Task<WorkspaceInfo?> GetVisibleWorkspaceAsync(string workspaceId)
    {
        if (string.IsNullOrWhiteSpace(workspaceId)) return null;

        var own = await _repo.GetByWorkspaceIdAsync(workspaceId, _userId).ConfigureAwait(false);
        if (own is not null && await IsAccessibleAsync(own).ConfigureAwait(false))
        {
            var ownMeta = await _meta.GetByWorkspaceIdAsync(workspaceId).ConfigureAwait(false);
            var ownInfo = ToWorkspaceInfo(own);
            ApplyMeta(ownInfo, ownMeta);
            return ownInfo;
        }

        var owner = await _repo.GetOwnerRecordAsync(workspaceId).ConfigureAwait(false);
        if (owner is null) return null;

        // 他人共享的普通工作区（只读）
        if (CanReadSharedNormalWorkspace(owner, _userId))
        {
            if (WorkspaceRootsStore.IsDeniedPath(owner.RootPath, _userId)) return null;
            var shared = ToWorkspaceInfo(owner);
            shared.IsReadOnly = true;
            return shared;
        }

        var meta = await _meta.GetByWorkspaceIdAsync(workspaceId).ConfigureAwait(false);
        if (!CanReadPublicLlmWiki(owner, meta, _userId)) return null;
        if (WorkspaceRootsStore.IsDeniedPath(owner.RootPath, _userId)) return null;

        var info = ToWorkspaceInfo(owner);
        ApplyMeta(info, meta);
        info.IsReadOnly = true;
        return info;
    }

    /// <summary>
    /// 取当前用户可见的全部知识库：本人全部 + 他人公共。
    /// </summary>
    /// <returns>可见知识库列表。</returns>
    public async Task<IReadOnlyList<WorkspaceInfo>> GetVisibleLlmWikisAsync()
    {
        var own = (await GetUserWorkspacesAsync().ConfigureAwait(false))
            .Where(ws => string.Equals(ws.Type, WorkspaceTypes.LlmWiki, StringComparison.Ordinal))
            .ToList();

        var result = new List<WorkspaceInfo>(own);
        var ownIds = own.Select(ws => ws.WorkspaceId).ToHashSet(StringComparer.Ordinal);

        var publicMetas = await _meta.GetPublicAsync().ConfigureAwait(false);
        var candidates = publicMetas
            .Where(m => !ownIds.Contains(m.WorkspaceId))
            .ToList();
        if (candidates.Count == 0) return result;

        var rows = await _repo.GetByWorkspaceIdsAnyUserAsync(candidates.Select(m => m.WorkspaceId).ToList())
            .ConfigureAwait(false);
        var owners = rows
            .GroupBy(ws => ws.WorkspaceId, StringComparer.Ordinal)
            .ToDictionary(
                g => g.Key,
                g => g.OrderBy(ws => ws.CreateTime).ThenBy(ws => ws.Id).First(),
                StringComparer.Ordinal);
        var metaById = candidates
            .GroupBy(m => m.WorkspaceId, StringComparer.Ordinal)
            .ToDictionary(g => g.Key, g => g.First(), StringComparer.Ordinal);

        foreach (var (id, meta) in metaById)
        {
            if (!owners.TryGetValue(id, out var ws)) continue;
            if (!CanReadPublicLlmWiki(ws, meta, _userId)) continue;
            if (WorkspaceRootsStore.IsDeniedPath(ws.RootPath, _userId)) continue;

            var info = ToWorkspaceInfo(ws);
            ApplyMeta(info, meta);
            info.IsReadOnly = true;
            result.Add(info);
        }

        return result
            .OrderByDescending(ws => ws.PublishedAt ?? DateTime.MinValue)
            .ThenBy(ws => ws.Name, StringComparer.OrdinalIgnoreCase)
            .ToList();
    }

    /// <summary>更新本人知识库的分组。</summary>
    /// <param name="workspaceId">知识库工作区ID。</param>
    /// <param name="groupName">分组名；空串表示未分组。</param>
    /// <returns>更新后的工作区；不存在或非本人时返回 null。</returns>
    public async Task<WorkspaceInfo?> UpdateLlmWikiGroupAsync(string workspaceId, string groupName)
    {
        if (string.IsNullOrWhiteSpace(workspaceId)) return null;

        var ws = await _repo.GetByWorkspaceIdAsync(workspaceId, _userId).ConfigureAwait(false);
        if (ws is null
            || !string.Equals(ws.Type, WorkspaceTypes.LlmWiki, StringComparison.Ordinal)
            || !await IsAccessibleAsync(ws).ConfigureAwait(false))
        {
            return null;
        }

        var group = (groupName ?? string.Empty).Trim();
        if (group.Length > 64) throw new ArgumentException("分组名不能超过 64 字", nameof(groupName));

        var meta = await _meta.GetByWorkspaceIdAsync(workspaceId).ConfigureAwait(false)
            ?? new DbLlmWikiMeta { WorkspaceId = workspaceId, CreateTime = DateTime.Now };
        meta.GroupName = group;
        await _meta.UpsertAsync(meta).ConfigureAwait(false);

        var info = ToWorkspaceInfo(ws);
        ApplyMeta(info, meta);
        return info;
    }

    /// <summary>设置知识库可见性。</summary>
    /// <param name="workspaceId">知识库工作区ID。</param>
    /// <param name="isPublic">true 设为公共，false 设为私有。</param>
    /// <param name="isAdmin">当前用户是否管理员。</param>
    /// <returns>更新后的工作区；无权或不存在时返回 null。</returns>
    public async Task<WorkspaceInfo?> SetLlmWikiVisibilityAsync(string workspaceId, bool isPublic, bool isAdmin)
    {
        if (string.IsNullOrWhiteSpace(workspaceId)) return null;

        var own = await _repo.GetByWorkspaceIdAsync(workspaceId, _userId).ConfigureAwait(false);
        if (own is not null
            && string.Equals(own.Type, WorkspaceTypes.LlmWiki, StringComparison.Ordinal)
            && await IsAccessibleAsync(own).ConfigureAwait(false))
        {
            return await SetVisibilityCoreAsync(own, isPublic).ConfigureAwait(false);
        }

        // 管理员只能取消他人已公共项，不能把他人私有项设为公共。
        if (!isAdmin || isPublic) return null;

        var owner = await _repo.GetOwnerRecordAsync(workspaceId).ConfigureAwait(false);
        if (owner is null || !string.Equals(owner.Type, WorkspaceTypes.LlmWiki, StringComparison.Ordinal))
            return null;

        var existing = await _meta.GetByWorkspaceIdAsync(workspaceId).ConfigureAwait(false);
        if (existing is null
            || !string.Equals(existing.Visibility, WorkspaceVisibility.Public, StringComparison.Ordinal))
        {
            return null;
        }

        return await SetVisibilityCoreAsync(owner, isPublic: false).ConfigureAwait(false);
    }

    private async Task<WorkspaceInfo> SetVisibilityCoreAsync(DbWorkspace ws, bool isPublic)
    {
        var meta = await _meta.GetByWorkspaceIdAsync(ws.WorkspaceId).ConfigureAwait(false)
            ?? new DbLlmWikiMeta { WorkspaceId = ws.WorkspaceId, CreateTime = DateTime.Now };
        meta.Visibility = isPublic ? WorkspaceVisibility.Public : WorkspaceVisibility.Private;
        meta.PublishedAt = isPublic ? DateTime.Now : null;
        await _meta.UpsertAsync(meta).ConfigureAwait(false);

        var info = ToWorkspaceInfo(ws);
        ApplyMeta(info, meta);
        return info;
    }

    /// <summary>
    /// 切换普通工作区共享可见性：创建者双向；管理员仅可取消他人已公开的共享；其余返回 null。
    /// </summary>
    /// <param name="workspaceId">工作区ID。</param>
    /// <param name="isPublic">true 设为公开共享，false 设为私有。</param>
    /// <param name="isAdmin">当前用户是否管理员。</param>
    /// <returns>更新后的工作区；无权或不存在时返回 null。</returns>
    public async Task<WorkspaceInfo?> SetWorkspaceVisibilityAsync(string workspaceId, bool isPublic, bool isAdmin)
    {
        if (string.IsNullOrWhiteSpace(workspaceId)) return null;

        var own = await _repo.GetByWorkspaceIdAsync(workspaceId, _userId).ConfigureAwait(false);
        if (own is not null
            && string.Equals(own.Type, WorkspaceTypes.Normal, StringComparison.Ordinal)
            && await IsAccessibleAsync(own).ConfigureAwait(false))
        {
            var visibility = isPublic ? WorkspaceVisibility.Public : WorkspaceVisibility.Private;
            await _repo.UpdateVisibilityAsync(own.WorkspaceId, visibility, _userId).ConfigureAwait(false);
            own.Visibility = visibility;
            return ToWorkspaceInfo(own);
        }

        // 管理员只能取消他人已公开的共享，不能把他人私有项设为公开。
        if (!isAdmin || isPublic) return null;

        var owner = await _repo.GetOwnerRecordAsync(workspaceId).ConfigureAwait(false);
        if (owner is null
            || !string.Equals(owner.Type, WorkspaceTypes.Normal, StringComparison.Ordinal)
            || !string.Equals(owner.Visibility, WorkspaceVisibility.Public, StringComparison.Ordinal)
            || string.IsNullOrWhiteSpace(owner.UserId))
        {
            return null;
        }

        await _repo.UpdateVisibilityAsync(owner.WorkspaceId, WorkspaceVisibility.Private, owner.UserId)
            .ConfigureAwait(false);
        owner.Visibility = WorkspaceVisibility.Private;
        return ToWorkspaceInfo(owner);
    }

    /// <summary>重命名本人知识库分组。</summary>
    /// <param name="fromGroup">原分组名。</param>
    /// <param name="toGroup">目标分组名；空串表示未分组。</param>
    /// <returns>受影响行数。</returns>
    public async Task<int> RenameLlmWikiGroupAsync(string fromGroup, string toGroup)
    {
        var from = (fromGroup ?? string.Empty).Trim();
        var to = (toGroup ?? string.Empty).Trim();
        if (from.Length == 0) throw new ArgumentException("原分组名不能为空", nameof(fromGroup));
        if (from.Length > 64 || to.Length > 64) throw new ArgumentException("分组名不能超过 64 字");
        if (string.Equals(from, to, StringComparison.Ordinal)) return 0;

        var ids = (await GetVisibleLlmWikisAsync().ConfigureAwait(false))
            .Where(ws => !ws.IsReadOnly && string.Equals(ws.GroupName, from, StringComparison.Ordinal))
            .Select(ws => ws.WorkspaceId)
            .ToList();
        return ids.Count == 0
            ? 0
            : await _meta.RenameGroupAsync(ids, to).ConfigureAwait(false);
    }

    /// <summary>
    /// 把知识库元数据映射到工作区信息；无元数据时保持默认私有、未分组。
    /// </summary>
    /// <param name="info">工作区信息。</param>
    /// <param name="meta">知识库元数据；可为 null。</param>
    internal static void ApplyMeta(WorkspaceInfo info, DbLlmWikiMeta? meta)
    {
        if (meta is null) return;

        info.GroupName = meta.GroupName;
        info.Visibility = meta.Visibility;
        info.PublishedAt = meta.PublishedAt;
    }

    /// <summary>
    /// 转换为 WorkspaceInfo
    /// </summary>
    private WorkspaceInfo ToWorkspaceInfo(DbWorkspace ws)
    {
        if (!string.IsNullOrEmpty(ws.WorkspaceId) && !string.IsNullOrEmpty(ws.RootPath))
            _knownRoots[ws.WorkspaceId] = ws.RootPath;

        return new WorkspaceInfo
        {
            WorkspaceId = ws.WorkspaceId,
            Name = ws.Name,
            RootPath = ws.RootPath,
            Type = ws.Type,
            UserId = ws.UserId,
            ConfigPath = ws.ConfigPath,
            LastActiveAt = ws.LastActiveAt,
            IsAuthorized = ws.IsAuthorized,
            Visibility = string.IsNullOrWhiteSpace(ws.Visibility) ? WorkspaceVisibility.Private : ws.Visibility
        };
    }

    /// <summary>内置 Skill 播种清单的文件名：记录每个目录上次由宿主写入的内容哈希。</summary>
    private const string BuiltinSkillSeedManifest = ".seeded.json";

    /// <summary>
    /// 同步内置 Skills 到目录：缺失且无删除记录的补写；未被用户改动过的旧副本按当前内置内容刷新。
    /// </summary>
    /// <remarks>
    /// 以 <c>.seeded.json</c> 记录播种时的内容哈希，用于区分「用户改过的副本」与「宿主播种的过期副本」：
    /// 仅当文件内容仍等于记录哈希时才允许覆盖；清单缺该 id 时（升级前播种、无清单），
    /// 退回比较 frontmatter —— 与当前内置逐字一致才视为播种副本，否则按用户内容保留。
    /// 清单已记录某个 id 但目录已被删除时不再补写（视为用户主动删除）。
    /// </remarks>
    /// <param name="skillsDir">技能根目录（<c>.luban-agent/skills</c>）。</param>
    /// <param name="skills">内置技能集合。</param>
    internal static void SyncBuiltinSkillFiles(string skillsDir, IEnumerable<ISkill> skills)
    {
        var manifestPath = Path.Combine(skillsDir, BuiltinSkillSeedManifest);
        var manifestExists = File.Exists(manifestPath);
        var recorded = ReadSkillSeedManifest(manifestPath);
        var next = new Dictionary<string, string>(recorded, StringComparer.OrdinalIgnoreCase);
        var changed = false;

        foreach (var skill in skills)
        {
            try
            {
                var skillDir = Path.Combine(skillsDir, skill.Id);
                var skillFile = Path.Combine(skillDir, "SKILL.md");
                var content = FormatSkillMd(skill);
                var contentHash = HashSkillContent(content);

                if (!File.Exists(skillFile))
                {
                    // 清单已记录过该 id 且文件不存在 → 用户主动删除，不补写
                    if (manifestExists && recorded.ContainsKey(skill.Id)) continue;

                    Directory.CreateDirectory(skillDir);
                    File.WriteAllText(skillFile, content);
                    next[skill.Id] = contentHash;
                    changed = true;
                    continue;
                }

                var fileHash = HashSkillContent(File.ReadAllText(skillFile));
                if (string.Equals(fileHash, contentHash, StringComparison.Ordinal))
                {
                    // 已是最新内置内容：补记哈希（首次迁移或清单丢失时也能建立基线）
                    if (!string.Equals(recorded.GetValueOrDefault(skill.Id), contentHash, StringComparison.Ordinal))
                    {
                        next[skill.Id] = contentHash;
                        changed = true;
                    }
                    continue;
                }

                // 与记录不一致 → 用户改过；无记录（老工作区）时按 frontmatter 判断是否为播种副本
                if (recorded.TryGetValue(skill.Id, out var seedHash))
                {
                    if (!string.Equals(seedHash, fileHash, StringComparison.Ordinal))
                    {
                        continue;
                    }
                }
                else if (!HasBuiltinFrontmatter(File.ReadAllText(skillFile), skill))
                {
                    // 升级前播种的旧副本没有清单；frontmatter 与新内置不一致即视为用户内容，保留
                    continue;
                }

                File.WriteAllText(skillFile, content);
                next[skill.Id] = contentHash;
                changed = true;
            }
            catch (Exception ex)
            {
                Logger.Error($"写入内置 Skill 失败: {skill.Id}", ex);
            }
        }

        if (changed) WriteSkillSeedManifest(manifestPath, next);
    }

    private static Dictionary<string, string> ReadSkillSeedManifest(string path)
    {
        try
        {
            if (!File.Exists(path)) return new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);

            var map = JsonSerializer.Deserialize(File.ReadAllText(path), ConfigJsonContext.Default.DictionaryStringString);
            return map is null
                ? new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
                : new Dictionary<string, string>(map, StringComparer.OrdinalIgnoreCase);
        }
        catch (Exception ex)
        {
            // 清单损坏按「无记录」处理：既有文件一律保留，不冒覆盖用户改动的风险
            Logger.Error($"读取内置 Skill 播种清单失败: {path}", ex);
            return new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        }
    }

    private static void WriteSkillSeedManifest(string path, Dictionary<string, string> hashes)
    {
        try
        {
            var ordered = hashes
                .OrderBy(kv => kv.Key, StringComparer.OrdinalIgnoreCase)
                .ToDictionary(kv => kv.Key, kv => kv.Value, StringComparer.OrdinalIgnoreCase);
            File.WriteAllText(path, JsonSerializer.Serialize(ordered, ConfigJsonContext.Default.DictionaryStringString));
        }
        catch (Exception ex)
        {
            Logger.Error($"写入内置 Skill 播种清单失败: {path}", ex);
        }
    }

    private static string HashSkillContent(string content)
        => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(content)));

    /// <summary>
    /// 将内置 Rules 写入目录（JSON 格式）。
    /// 内置规则含硬编码逻辑无法完整序列化，写出的 JSON 仅作参考文档（Enabled=false 不生效），
    /// 避免用户禁用内置规则后工作区副本以通配 allow 语义顶替进 merged。
    /// </summary>
    private void WriteBuiltinRules(string rulesDir)
    {
        foreach (var rule in _builtinRules.All)
        {
            try
            {
                var ruleFile = Path.Combine(rulesDir, $"{rule.Id}.json");
                var config = new CustomRuleConfig
                {
                    Id = rule.Id,
                    Name = rule.Name,
                    Description = rule.Description,
                    Priority = rule.Priority,
                    Enabled = false,
                    ActionTypePattern = "*",
                    TargetPattern = "*",
                    Action = "allow"
                };

                var json = JsonSerializer.Serialize(config, ConfigJsonOptions.Pretty.GetTypeInfo(typeof(CustomRuleConfig)));
                File.WriteAllText(ruleFile, json);
            }
            catch (Exception ex)
            {
                Logger.Error($"写入内置 Rule 失败: {rule.Id}", ex);
            }
        }
    }

    /// <summary>
    /// 格式化 Skill 为 SKILL.md 格式
    /// </summary>
    private static string FormatSkillMd(ISkill skill)
    {
        var sb = new StringBuilder();
        AppendSkillFrontmatter(sb, skill);
        sb.AppendLine();
        sb.AppendLine(skill.PromptTemplate);
        
        return sb.ToString();
    }

    /// <summary>内置 Skill 渲染出的 frontmatter 块（含首尾 <c>---</c> 与行尾换行）。</summary>
    private static string FormatSkillFrontmatter(ISkill skill)
    {
        var sb = new StringBuilder();
        AppendSkillFrontmatter(sb, skill);
        return sb.ToString();
    }

    /// <summary>文件 frontmatter 是否与当前内置渲染结果逐字一致（识别升级前无清单的播种副本）。</summary>
    private static bool HasBuiltinFrontmatter(string fileText, ISkill skill)
        => NormalizeNewlines(fileText).StartsWith(NormalizeNewlines(FormatSkillFrontmatter(skill)), StringComparison.Ordinal);

    /// <summary>换行归一：跨平台/跨次写入的 CRLF 与 LF 差异不应被误判成内容不同。</summary>
    private static string NormalizeNewlines(string text)
        => text.Replace("\r\n", "\n").Replace('\r', '\n');

    private static void AppendSkillFrontmatter(StringBuilder sb, ISkill skill)
    {
        sb.AppendLine("---");
        sb.AppendLine($"name: {skill.Name}");
        sb.AppendLine($"description: {skill.Description}");
        sb.AppendLine($"category: {skill.Category}");

        if (skill.TriggerKeywords.Any())
        {
            sb.AppendLine($"triggers: {string.Join(", ", skill.TriggerKeywords)}");
        }

        sb.AppendLine("---");
    }
}
