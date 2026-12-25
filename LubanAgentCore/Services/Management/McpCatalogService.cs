/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management
*文件名：McpCatalogService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/25
*描述：当前会话可用 MCP 服务器查询实现（会话工作区 + 管理服务合并视图）。
*
*****************************************************************************/

namespace LubanAgentCore.Services.Management;

/// <summary>
/// 当前会话可用 MCP 服务器查询实现。
/// </summary>
/// <remarks>
/// 工作区根解析与 <see cref="SkillCatalogService"/> 同口径：草稿态按显式工作区，
/// 其余只认会话绑定的工作区，解析不到返回 null（只保留全局来源）。
/// 取数后仅保留「已启用且已连接」的 MCP 服务器。
/// </remarks>
public sealed class McpCatalogService(
    IMcpManagementService mcps,
    IWorkspaceManager workspaces,
    ISessionWorkspaceQuery sessionWorkspaceQuery,
    IUserContext userContext) : IMcpCatalogService
{
    /// <inheritdoc />
    public async Task<IReadOnlyList<AvailableMcpItem>> ListLoadedAsync(
        string? sessionId = null,
        string? workspaceId = null,
        CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();

        var workspaceRoot = await ResolveWorkspaceRootAsync(sessionId, workspaceId, ct).ConfigureAwait(false);

        var allMcps = await mcps.ListAsync(workspaceRoot, ct).ConfigureAwait(false);

        var items = new List<AvailableMcpItem>();
        foreach (var mcp in allMcps)
        {
            if (!mcp.IsEnabled || !mcp.IsConnected)
            {
                continue;
            }

            items.Add(new AvailableMcpItem(
                mcp.Name,
                mcp.Name,
                mcp.Description,
                mcp.IsBuiltin));
        }

        return items;
    }

    /// <summary>
    /// 解析本次查询应使用的工作区根目录：草稿态按显式工作区，其余只认会话绑定的工作区，解析不到返回 null（只保留全局来源）。
    /// </summary>
    private async Task<string?> ResolveWorkspaceRootAsync(string? sessionId, string? workspaceId, CancellationToken ct)
    {
        // 草稿会话服务端尚不存在：优先按显式工作区（仅本人可见且非只读）解析根目录
        if (!string.IsNullOrWhiteSpace(workspaceId))
        {
            var visible = await workspaces.GetVisibleWorkspaceAsync(workspaceId.Trim()).ConfigureAwait(false);
            if (visible is not null && !visible.IsReadOnly && !string.IsNullOrWhiteSpace(visible.RootPath))
            {
                return visible.RootPath;
            }
        }

        if (!string.IsNullOrWhiteSpace(sessionId))
        {
            try
            {
                var boundWorkspaceId = await sessionWorkspaceQuery
                    .GetSessionWorkspaceIdAsync(sessionId.Trim(), userContext.ResolveUserKey())
                    .ConfigureAwait(false);

                if (!string.IsNullOrWhiteSpace(boundWorkspaceId))
                {
                    var workspace = await workspaces.GetWorkspaceAsync(boundWorkspaceId).ConfigureAwait(false);
                    if (!string.IsNullOrWhiteSpace(workspace?.RootPath))
                    {
                        return workspace.RootPath;
                    }
                }
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                // 会话工作区解析失败不应让 @ 弹层整体失败：按未绑定处理，只返回全局 MCP
                Logger.Warn($"解析会话工作区失败（sessionId={sessionId}），按未绑定处理: {ex.Message}");
            }
        }

        ct.ThrowIfCancellationRequested();
        return null;
    }
}
