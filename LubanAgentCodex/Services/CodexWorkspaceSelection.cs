/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentCodex.Services
*文件名： CodexWorkspaceSelection
*描述：Codex 宿主级工作区选中态。只保存「当前选中的工作区」，不再维护进程级指针。
*
*****************************************************************************/

namespace LubanAgentCodex.Services;

/// <summary>
/// Codex 宿主级工作区选中态。
/// </summary>
/// <remarks>
/// 工作区的「当前」概念已从核心层删除，改由桌面端自己保存：侧栏、页脚、设置窗与管理窗
/// 统一读本单例；切换时只做 <see cref="IWorkspaceManager.TouchAsync"/>（刷新最近活跃），
/// 并恢复该工作区的最近会话（没有则补建），保证对话区与会话槽位始终有载体。
/// </remarks>
public sealed class CodexWorkspaceSelection
{
    private WorkspaceInfo? _selected;

    /// <summary>选中项变更（参数为新的选中工作区；未选中时为 null）。</summary>
    public event Action<WorkspaceInfo?>? Changed;

    /// <summary>当前选中的工作区；未选中时为 null。</summary>
    public WorkspaceInfo? Selected => _selected;

    /// <summary>当前选中的工作区ID；未选中时为 null。</summary>
    public string? WorkspaceId => _selected?.WorkspaceId;

    /// <summary>当前选中工作区的根目录；未选中时为 null。</summary>
    public string? RootPath => _selected?.RootPath;

    /// <summary>
    /// 切换选中工作区：刷新最近活跃，并恢复该工作区最近会话（没有则补建）。
    /// </summary>
    /// <param name="workspaces">工作区管理器。</param>
    /// <param name="sessions">会话管理服务（按工作区列出/切换/新建）。</param>
    /// <param name="workspace">目标工作区。</param>
    /// <returns>切换后成为当前会话的会话。</returns>
    public async Task<SessionInfo> SelectAsync(
        IWorkspaceManager workspaces,
        IChatSessionService sessions,
        WorkspaceInfo workspace)
    {
        ArgumentNullException.ThrowIfNull(workspaces);
        ArgumentNullException.ThrowIfNull(sessions);
        ArgumentNullException.ThrowIfNull(workspace);

        await workspaces.TouchAsync(workspace.WorkspaceId);

        // 按更新时间倒序，首条即最近会话；没有会话时补建，避免沿用上一个工作区的当前会话
        var list = await sessions.ListAsync(workspace.WorkspaceId);
        SessionInfo current;
        if (list.Count > 0)
        {
            current = list[0];
            await sessions.SwitchAsync(current.SessionId);
        }
        else
        {
            current = await sessions.CreateAsync(SessionBootstrap.DefaultSessionTitle, workspace.WorkspaceId);
        }

        Set(workspace);
        return current;
    }

    /// <summary>
    /// 直接设置选中项（不触发会话恢复，供已经完成会话恢复的调用方使用）。
    /// </summary>
    /// <param name="workspace">选中的工作区；null 表示清空选中。</param>
    public void Set(WorkspaceInfo? workspace)
    {
        _selected = workspace;
        Changed?.Invoke(workspace);
    }
}