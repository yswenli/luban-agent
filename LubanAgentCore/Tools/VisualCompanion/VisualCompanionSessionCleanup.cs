/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Tools.VisualCompanion
*文件名：VisualCompanionSessionCleanup
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/1
*描述：会话卸载时终止该会话的视觉伴侣面板
*
*****************************************************************************/

namespace LubanAgentCore.Tools.VisualCompanion;

/// <summary>
/// 会话卸载时终止该会话的视觉伴侣面板。
/// </summary>
/// <remarks>
/// 终端/桌面的 node 服务只在宿进程退出（看门狗 60 秒）或自身空闲 30 分钟时自退；
/// Web 宿主的面板虽不占进程，但会话删除后其 token 与目录映射没有继续保留的理由。
/// 会话键与会话标识取自同一个会话上下文，保证停掉的是本会话启动的那个实例。
/// </remarks>
public sealed class VisualCompanionSessionCleanup : ISessionResourceCleanup
{
    private readonly IVisualCompanionServer _server;
    private readonly ISessionContext? _sessionContext;

    /// <summary>创建清理钩子。</summary>
    /// <param name="server">面板服务提供方（进程级单例）。</param>
    /// <param name="sessionContext">会话上下文（用于还原实例隔离键）。</param>
    public VisualCompanionSessionCleanup(
        IVisualCompanionServer server, ISessionContext? sessionContext = null)
    {
        _server = server ?? throw new ArgumentNullException(nameof(server));
        _sessionContext = sessionContext;
    }

    /// <inheritdoc />
    public void Cleanup(string sessionId)
    {
        var stopped = _server.Stop(VisualCompanionSessionKey.Resolve(_sessionContext));
        if (stopped is not null)
        {
            Logger.Info($"会话卸载：视觉伴侣已终止（会话 {sessionId}）");
        }
    }
}