/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services
*文件名：SessionBootstrap
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/16
*描述：宿主侧会话引导——为指定工作区确保存在活动会话，供需要会话载体的宿主显式补建
*
*****************************************************************************/

namespace LubanAgentCore.Services;

/// <summary>
/// 宿主侧会话引导。
/// </summary>
/// <remarks>
/// 工作区选中态归各宿主自己保存（<c>CliWorkspaceSelection</c> / <c>CodexWorkspaceSelection</c>），
/// 核心层不再维护「当前工作区」，也不再在切换时恢复会话。
/// CLI / 桌面端进入工作区后立刻需要会话载体（对话区、页脚统计、会话槽位绑定），
/// 由各自选中态服务按工作区列出会话后恢复，没有时用本类的默认标题补建；
/// Web 宿主不需要——未指定会话的对话请求由服务端按需新建。
/// </remarks>
public static class SessionBootstrap
{
    /// <summary>补建会话时使用的默认标题。</summary>
    public const string DefaultSessionTitle = "新会话";

    /// <summary>
    /// 确保当前活动会话存在：已有则原样返回，没有则为指定工作区新建一条。
    /// </summary>
    /// <param name="sessions">会话管理器（本地实现或远程客户端实现）。</param>
    /// <param name="workspaceId">新会话归属的工作区标识。</param>
    /// <param name="title">新会话标题；空白时取 <see cref="DefaultSessionTitle"/>。</param>
    /// <returns>当前活动会话。</returns>
    public static async Task<SessionInfo> EnsureAsync(
        ISessionManager sessions, string workspaceId, string? title = null)
    {
        ArgumentNullException.ThrowIfNull(sessions);
        ArgumentException.ThrowIfNullOrWhiteSpace(workspaceId);

        var current = sessions.CurrentSession;
        if (current is not null && !string.IsNullOrWhiteSpace(current.SessionId))
        {
            return current;
        }

        return await sessions.CreateSessionAsync(
            string.IsNullOrWhiteSpace(title) ? DefaultSessionTitle : title,
            workspaceId).ConfigureAwait(false);
    }
}
