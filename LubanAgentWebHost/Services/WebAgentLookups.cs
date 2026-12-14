/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebAgentLookups
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：Agent 服务的两个 Web 侧查询缝：当前用户的工作区清单与默认模型可用性
*
*****************************************************************************/

using LubanAgentCore.Services.Agents;

namespace LubanAgentWebHost.Services;

/// <summary>
/// 按用户查询工作区：转发 <see cref="IWorkspaceManagementService.ListAsync"/>。
/// </summary>
/// <remarks>
/// 该管理服务本身按当前请求用户过滤，故 <c>userId</c> 参数只保留接口形状，不再二次过滤。
/// </remarks>
public sealed class WebAgentWorkspaceLookup : IAgentWorkspaceLookup
{
    private readonly IWorkspaceManagementService _workspaces;

    /// <summary>
    /// 创建工作区查询。
    /// </summary>
    /// <param name="workspaces">工作区管理服务（作用域已绑定当前用户）。</param>
    public WebAgentWorkspaceLookup(IWorkspaceManagementService workspaces)
    {
        _workspaces = workspaces ?? throw new ArgumentNullException(nameof(workspaces));
    }

    /// <inheritdoc />
    public async Task<AgentWorkspaceRef?> GetAsync(string userId, string workspaceId)
    {
        EnsureCurrentUser(userId);
        if (string.IsNullOrWhiteSpace(workspaceId))
            return null;

        var items = await ListAsync(userId).ConfigureAwait(false);
        return items.FirstOrDefault(w => string.Equals(w.WorkspaceId, workspaceId, StringComparison.Ordinal));
    }

    /// <inheritdoc />
    public async Task<IReadOnlyList<AgentWorkspaceRef>> ListAsync(string userId)
    {
        EnsureCurrentUser(userId);
        var items = await _workspaces.ListAsync().ConfigureAwait(false);
        return items
            .Select(w => new AgentWorkspaceRef(w.WorkspaceId, w.Type, w.Name, w.RootPath))
            .ToList();
    }

    /// <summary>
    /// 该实现只能查询当前请求用户的工作区；传入他人标识会让「解析作者默认项目」的误用静默成功。
    /// </summary>
    private static void EnsureCurrentUser(string userId)
    {
        if (!string.Equals(userId, WebApi.UserId, StringComparison.Ordinal))
            throw new InvalidOperationException("Agent 工作区查询只能针对当前登录用户");
    }
}

/// <summary>
/// 判断默认模型是否存在于当前用户的供应商配置中。
/// </summary>
public sealed class WebAgentModelLookup : IAgentModelLookup
{
    private readonly IProviderModelManagementService _providers;

    /// <summary>
    /// 创建模型可用性查询。
    /// </summary>
    /// <param name="providers">供应商 / 模型管理服务（作用域已绑定当前用户）。</param>
    public WebAgentModelLookup(IProviderModelManagementService providers)
    {
        _providers = providers ?? throw new ArgumentNullException(nameof(providers));
    }

    /// <inheritdoc />
    public async Task<bool> ExistsAsync(string? provider, string? modelName)
    {
        var providerId = string.IsNullOrWhiteSpace(provider) ? null : provider.Trim();
        var model = string.IsNullOrWhiteSpace(modelName) ? null : modelName.Trim();

        // 两者都为空表示跟随全局，没有具体默认值需要校验
        if (providerId is null)
            return model is null;

        // 只给了模型没有供应商：无法判断归属，按不可用处理
        if (model is null)
            return false;

        var providers = await _providers.GetProvidersAsync().ConfigureAwait(false);
        var target = providers.FirstOrDefault(
            p => string.Equals(p.Name, providerId, StringComparison.OrdinalIgnoreCase));
        if (target is null)
            return false;

        var models = await _providers.GetModelsAsync(target.Name).ConfigureAwait(false);
        return models.Any(m => string.Equals(m, model, StringComparison.Ordinal));
    }
}