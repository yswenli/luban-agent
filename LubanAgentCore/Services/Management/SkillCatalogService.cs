/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management
*文件名：SkillCatalogService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/23
*描述：当前会话可用技能查询实现（会话工作区 + SkillRegistry 合并视图）。
*
*=================================================
*修改标记
*修改时间：2026/11/23
*修改人： yswenli
*版本号： V1.0.0.0
*描述：当前会话可用技能查询实现（会话工作区 + SkillRegistry 合并视图）。
*
*****************************************************************************/

namespace LubanAgentCore.Services.Management;

/// <summary>
/// 当前会话可用技能查询实现。
/// </summary>
/// <remarks>
/// 与 Agent 构建时的口径一致：先 <see cref="SkillRegistry.LoadFromWorkspace"/>
/// （方法内部会重建合并视图，可重复调用），再读 <see cref="SkillRegistry.GetAll"/>。
/// 因此结果天然排除已禁用的内置 / 自定义技能，并包含工作区与用户级文件技能。
/// </remarks>
public sealed class SkillCatalogService(
    SkillRegistry registry,
    IWorkspaceManager workspaces,
    ISessionWorkspaceQuery sessionWorkspaceQuery,
    IUserContext userContext) : ISkillCatalogService
{
    /// <inheritdoc />
    public async Task<IReadOnlyList<AvailableSkillItem>> ListAvailableAsync(
        string? sessionId = null,
        string? workspaceId = null,
        CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();

        var workspaceRoot = await ResolveWorkspaceRootAsync(sessionId, workspaceId, ct).ConfigureAwait(false);

        // 无工作区时只保留 config 自定义 + 内置技能（与 SkillRegistry 构造后的初始状态一致）
        if (!string.IsNullOrWhiteSpace(workspaceRoot))
        {
            registry.LoadFromWorkspace(workspaceRoot);
        }

        var items = new List<AvailableSkillItem>();
        foreach (var skill in registry.GetAll())
        {
            items.Add(new AvailableSkillItem(
                skill.Id,
                skill.Name,
                skill.Description,
                skill.Category,
                registry.IsBuiltin(skill.Id)));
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
                // 会话工作区解析失败不应让 @ 弹层整体失败：按未绑定处理，只返回全局技能
                Logger.Warn($"解析会话工作区失败（sessionId={sessionId}），按未绑定处理: {ex.Message}");
            }
        }

        ct.ThrowIfCancellationRequested();
        return null;
    }
}