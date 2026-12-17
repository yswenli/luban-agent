/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Client
*文件名：HttpWorkspaceManager
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/9
*描述：IWorkspaceManager 的 HTTP 实现（工作区数据在 WebHost 侧，本地缓存根路径）
*
*****************************************************************************/

namespace LubanAgentCore.Client;

/// <summary>
/// 工作区管理的 HTTP 实现。
/// </summary>
/// <remarks>
/// <para>
/// 需要人工确认的两步——授权（<see cref="EnsureAuthorizedAsync"/>）与配置目录初始化
/// （<see cref="EnsureConfigDirectoryAsync"/>）——在服务端各有一个动作承接，客户端只负责
/// 弹窗确认后再转发，避免「本地以为授权了、服务端仍拒绝」的状态分叉。
/// </para>
/// <para>
/// 不再维护任何「当前工作区」镜像：选中态由各宿主自己保存，服务端只记录最近活跃时间。
/// <see cref="GetKnownRootPath"/> 是同步接口，基于本地列表缓存返回，不发起网络请求。
/// </para>
/// </remarks>
public sealed class HttpWorkspaceManager(AgentServerClient client) : IWorkspaceManager
{
    private readonly ConcurrentDictionary<string, string> _knownRoots = new(StringComparer.OrdinalIgnoreCase);

    /// <summary>授权提示；未设置时按拒绝处理（与本地实现同口径）。</summary>
    public Func<WorkspaceInfo, Task<bool>>? AuthorizationPrompt { get; set; }

    /// <inheritdoc />
    public async Task<WorkspaceInfo> CreateWorkspaceAsync(
        string rootPath,
        string? name = null,
        string type = WorkspaceTypes.Normal,
        string? groupName = null,
        bool isPublic = false)
    {
        var workspace = await client.PostAsync<WorkspaceDto>(
            AgentApiRoutes.Workspace.Create,
            new WorkspaceCreateRequest
            {
                RootPath = rootPath,
                Name = name,
                Type = type,
                GroupName = groupName,
                IsPublic = isPublic
            })
            .ConfigureAwait(false);

        Register(workspace);
        return ToInfo(workspace);
    }

    /// <inheritdoc />
    public async Task TouchAsync(string workspaceId)
    {
        await client.PostAsync(
            AgentApiRoutes.Workspace.Touch,
            new WorkspaceIdRequest { WorkspaceId = workspaceId })
            .ConfigureAwait(false);
    }

    /// <inheritdoc />
    public async Task<IEnumerable<WorkspaceInfo>> GetUserWorkspacesAsync()
    {
        var workspaces = await client
            .GetAsync<List<WorkspaceDto>>(AgentApiRoutes.Workspace.List)
            .ConfigureAwait(false);

        foreach (var workspace in workspaces)
        {
            Register(workspace);
        }

        return workspaces.Select(ToInfo).ToList();
    }

    /// <inheritdoc />
    public async Task<IReadOnlyList<WorkspaceInfo>> GetListedWorkspacesAsync()
        => (await GetUserWorkspacesAsync().ConfigureAwait(false)).ToList();

    /// <inheritdoc />
    /// <remarks>远程客户端不支持切换工作区共享状态，统一返回 null。</remarks>
    public Task<WorkspaceInfo?> SetWorkspaceVisibilityAsync(string workspaceId, bool isPublic, bool isAdmin)
        => Task.FromResult<WorkspaceInfo?>(null);

    /// <inheritdoc />
    public async Task<WorkspaceInfo?> GetWorkspaceAsync(string workspaceId)
    {
        if (string.IsNullOrWhiteSpace(workspaceId))
        {
            return null;
        }

        var workspaces = await GetUserWorkspacesAsync().ConfigureAwait(false);
        return workspaces.FirstOrDefault(w => string.Equals(w.WorkspaceId, workspaceId, StringComparison.Ordinal));
    }

    /// <inheritdoc />
    public Task<WorkspaceInfo?> GetVisibleWorkspaceAsync(string workspaceId)
        => GetWorkspaceAsync(workspaceId);

    /// <inheritdoc />
    public async Task<IReadOnlyList<WorkspaceInfo>> GetVisibleLlmWikisAsync()
        => (await GetUserWorkspacesAsync().ConfigureAwait(false))
            .Where(w => string.Equals(w.Type, WorkspaceTypes.LlmWiki, StringComparison.Ordinal))
            .ToList();

    /// <inheritdoc />
    public Task<WorkspaceInfo?> UpdateLlmWikiGroupAsync(string workspaceId, string groupName)
        => Task.FromResult<WorkspaceInfo?>(null);

    /// <inheritdoc />
    public Task<WorkspaceInfo?> SetLlmWikiVisibilityAsync(string workspaceId, bool isPublic, bool isAdmin)
        => Task.FromResult<WorkspaceInfo?>(null);

    /// <inheritdoc />
    public Task<int> RenameLlmWikiGroupAsync(string fromGroup, string toGroup)
        => Task.FromResult(0);

    /// <inheritdoc />
    public async Task<bool> EnsureAuthorizedAsync(WorkspaceInfo workspace)
    {
        ArgumentNullException.ThrowIfNull(workspace);

        if (workspace.IsAuthorized)
        {
            return true;
        }

        if (AuthorizationPrompt is null)
        {
            Logger.Warn("AuthorizationPrompt delegate not set, defaulting to denied");
            return false;
        }

        if (!await AuthorizationPrompt(workspace).ConfigureAwait(false))
        {
            return false;
        }

        var authorized = await client.PostAsync<WorkspaceDto>(
            AgentApiRoutes.Workspace.Authorize,
            new WorkspaceIdRequest { WorkspaceId = workspace.WorkspaceId })
            .ConfigureAwait(false);

        var updated = ToInfo(authorized);
        workspace.IsAuthorized = updated.IsAuthorized;
        Register(authorized);

        return updated.IsAuthorized;
    }

    /// <inheritdoc />
    public async Task EnsureConfigDirectoryAsync(WorkspaceInfo workspace)
    {
        ArgumentNullException.ThrowIfNull(workspace);

        var ensured = await client.PostAsync<WorkspaceDto>(
            AgentApiRoutes.Workspace.EnsureConfig,
            new WorkspaceIdRequest { WorkspaceId = workspace.WorkspaceId })
            .ConfigureAwait(false);

        Register(ensured);
    }

    /// <inheritdoc />
    public async Task<bool> DeleteWorkspaceAsync(string workspaceId)
    {
        if (string.IsNullOrWhiteSpace(workspaceId))
        {
            return false;
        }

        try
        {
            await client.PostAsync(
                AgentApiRoutes.Workspace.Delete,
                new WorkspaceIdRequest { WorkspaceId = workspaceId })
                .ConfigureAwait(false);
        }
        catch (AgentServerException ex) when (ex.IsNotFound)
        {
            return false;
        }

        _knownRoots.TryRemove(workspaceId, out _);

        return true;
    }

    /// <inheritdoc />
    public async Task<WorkspaceInfo?> GetByRootPathAsync(string rootPath)
    {
        if (string.IsNullOrWhiteSpace(rootPath))
        {
            return null;
        }

        var workspace = await client.GetOrNullAsync<WorkspaceDto>(
            AgentApiRoutes.Workspace.ByRootPath,
            new Dictionary<string, string?> { ["rootPath"] = rootPath })
            .ConfigureAwait(false);

        if (workspace is null)
        {
            return null;
        }

        Register(workspace);
        return ToInfo(workspace);
    }

    /// <inheritdoc />
    public async Task<bool> IsRootPathUsedByAnyUserAsync(string rootPath)
    {
        if (string.IsNullOrWhiteSpace(rootPath))
        {
            return false;
        }

        var result = await client.GetOrNullAsync<WorkspaceRootUsedDto>(
            AgentApiRoutes.Workspace.RootUsed,
            new Dictionary<string, string?> { ["rootPath"] = rootPath })
            .ConfigureAwait(false);

        return result?.Used ?? false;
    }

    /// <inheritdoc />
    public async Task<IReadOnlyList<WorkspaceInfo>> SearchByNameAsync(string keyword)
    {
        if (string.IsNullOrWhiteSpace(keyword))
        {
            return Array.Empty<WorkspaceInfo>();
        }

        var workspaces = await client.GetAsync<List<WorkspaceDto>>(
            AgentApiRoutes.Workspace.Search,
            new Dictionary<string, string?> { ["keyword"] = keyword })
            .ConfigureAwait(false);

        foreach (var workspace in workspaces)
        {
            Register(workspace);
        }

        return workspaces.Select(ToInfo).ToList();
    }

    /// <inheritdoc />
    public async Task<bool> RenameWorkspaceAsync(string workspaceId, string name)
    {
        if (string.IsNullOrWhiteSpace(workspaceId) || string.IsNullOrWhiteSpace(name))
        {
            return false;
        }

        try
        {
            await client.PostAsync(
                AgentApiRoutes.Workspace.Rename,
                new WorkspaceRenameRequest { WorkspaceId = workspaceId, Name = name })
                .ConfigureAwait(false);
        }
        catch (AgentServerException ex) when (ex.IsNotFound)
        {
            return false;
        }

        return true;
    }

    /// <inheritdoc />
    public string? GetKnownRootPath(string? workspaceId)
        => string.IsNullOrEmpty(workspaceId)
            ? null
            : _knownRoots.TryGetValue(workspaceId, out var root) ? root : null;

    private void Register(WorkspaceDto workspace)
    {
        if (!string.IsNullOrWhiteSpace(workspace.RootPath))
        {
            _knownRoots[workspace.WorkspaceId] = workspace.RootPath;
        }
    }

    private static WorkspaceInfo ToInfo(WorkspaceDto workspace) => new()
    {
        WorkspaceId = workspace.WorkspaceId,
        Name = workspace.Name,
        RootPath = workspace.RootPath,
        Type = workspace.Type,
        UserId = workspace.UserId,
        ConfigPath = workspace.ConfigPath,
        LastActiveAt = workspace.LastActiveAt,
        IsAuthorized = workspace.IsAuthorized,
        Visibility = string.IsNullOrWhiteSpace(workspace.Visibility) ? WorkspaceVisibility.Private : workspace.Visibility,
        IsReadOnly = workspace.IsReadOnly
    };
}