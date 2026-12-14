/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCli.Services
*文件名：CliWorkspaceSelection
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/28
*描述：CLI 宿主级工作区选中态。只保存「当前选中的工作区」，不再维护进程级指针。
*
*****************************************************************************/

namespace LubanAgentCli.Services;

/// <summary>
/// CLI 宿主级工作区选中态。
/// </summary>
/// <remarks>
/// 工作区的「当前」概念已从核心层删除，改由各宿主自己保存：
/// CLI 用本单例承载侧栏/命令共用的选中项，切换时只做
/// <see cref="IWorkspaceManagementService.TouchAsync"/>（刷新最近活跃）并恢复该工作区最近会话；
/// 没有会话时补建一条，保证对话区、页脚与会话槽位始终有载体。
/// </remarks>
public sealed class CliWorkspaceSelection
{
    private WorkspaceInfo? _selected;

    /// <summary>选中项变更（参数为新的工作区ID；未选中时为 null）。</summary>
    public event Action<string?>? Changed;

    /// <summary>当前选中的工作区ID；未选中时为 null。</summary>
    public string? WorkspaceId => _selected?.WorkspaceId;

    /// <summary>当前选中工作区的根目录；未选中时为 null。</summary>
    public string? RootPath => _selected?.RootPath;

    /// <summary>当前选中的工作区；未选中时为 null。</summary>
    public WorkspaceInfo? Selected => _selected;

    /// <summary>
    /// 切换选中工作区：刷新最近活跃，并恢复该工作区最近会话（没有则补建）。
    /// </summary>
    /// <param name="workspaces">工作区管理服务。</param>
    /// <param name="sessions">会话管理服务（按工作区列出/切换/新建）。</param>
    /// <param name="workspace">目标工作区。</param>
    public async Task SelectAsync(
        IWorkspaceManagementService workspaces,
        IChatSessionService sessions,
        WorkspaceInfo workspace)
    {
        ArgumentNullException.ThrowIfNull(workspaces);
        ArgumentNullException.ThrowIfNull(sessions);
        ArgumentNullException.ThrowIfNull(workspace);

        await workspaces.TouchAsync(workspace.WorkspaceId);

        // 按更新时间倒序，首条即最近会话；没有会话时补建，避免沿用上一个工作区的当前会话
        var list = await sessions.ListAsync(workspace.WorkspaceId);
        if (list.Count > 0)
        {
            await sessions.SwitchAsync(list[0].SessionId);
        }
        else
        {
            await sessions.CreateAsync(SessionBootstrap.DefaultSessionTitle, workspace.WorkspaceId);
        }

        Set(workspace);
    }

    /// <summary>
    /// 直接设置选中项（不触发会话恢复，供已经完成会话恢复的调用方使用）。
    /// </summary>
    /// <param name="workspace">选中的工作区；null 表示清空选中。</param>
    public void Set(WorkspaceInfo? workspace)
    {
        _selected = workspace;
        Changed?.Invoke(workspace?.WorkspaceId);
    }
}