/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services
*文件名：HostSubAgentActivitySink
*版本号：V2.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/2
*描述：宿主 Task 子智能体活动总线：把框架上报的思考/正文/工具调用按会话分发给 Web 会话
*
*****************************************************************************/

using LuBan.AIAgent.Orchestration.Models;

namespace LubanAgentCore.Services;

/// <summary>
/// 宿主 Task 子智能体活动总线（单例）。
/// </summary>
/// <remarks>
/// <para>
/// 子智能体活动在 TaskSubAgent 工具调用内部产生，不经对话流，只能靠外部出口转成 SSE 帧。
/// 总线本身<b>不</b>实现 <c>ISubAgentActivitySink</c>：框架是在<b>会话运行时作用域</b>里构建 Agent 并解析该接口的，
/// 而宿主的订阅方在<b>每轮对话作用域</b>里；若把一个按作用域创建的对象直接当作订阅目标，
/// 发布方与订阅方会各拿一份互不相通的实例，活动被静默丢弃（弹窗里只剩「已派发，等待首个动作…」）。
/// 因此发布侧走 <see cref="SessionScopedSubAgentActivitySink"/> 转发，两侧都落到本单例。
/// </para>
/// <para>
/// 会话归属由转发器在<b>会话运行时作用域</b>内读 <c>ISessionContext.SessionId</c> 决定，
/// 该值在作用域建立时即写入，不依赖 AsyncLocal 是否随异步链传递，同一进程内多会话并发不会串流。
/// </para>
/// </remarks>
public sealed class HostSubAgentActivitySink
{
    private readonly object _gate = new();
    private readonly Dictionary<string, Action<string, NodeActivityItem>> _bySession = new(StringComparer.Ordinal);
    private int _warnedMissingSession;

    /// <summary>
    /// 按会话订阅子智能体活动；返回的句柄释放即退订（可重复释放）。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="handler">处理方：参数为发起该子智能体的 TaskSubAgent 工具调用标识与活动条目。</param>
    /// <returns>退订句柄。</returns>
    public IDisposable Subscribe(string sessionId, Action<string, NodeActivityItem> handler)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(sessionId);
        ArgumentNullException.ThrowIfNull(handler);

        lock (_gate)
        {
            _bySession[sessionId] = _bySession.TryGetValue(sessionId, out var existing) ? existing + handler : handler;
        }

        return new Unsubscriber(() => Remove(sessionId, handler));
    }

    /// <summary>
    /// 投递一条活动给指定会话的订阅方。
    /// </summary>
    /// <param name="sessionId">会话标识；为空表示无法归属，直接丢弃并告警。</param>
    /// <param name="callId">发起该子智能体的 TaskSubAgent 工具调用标识。</param>
    /// <param name="activity">活动条目。</param>
    internal void Publish(string? sessionId, string callId, NodeActivityItem activity)
    {
        if (activity is null)
        {
            return;
        }

        if (string.IsNullOrWhiteSpace(sessionId))
        {
            // 归不到会话就不能猜投：猜投会把 A 会话的子智能体明细串到 B 会话的弹窗里。
            // 告警只发一次：活动是高频增量，装配出错时逐条打日志会淹没现场
            if (Interlocked.Exchange(ref _warnedMissingSession, 1) == 0)
            {
                Logger.Warn("子智能体活动缺少会话标识，已丢弃（后续同类活动不再告警）");
            }

            return;
        }

        Action<string, NodeActivityItem>? targets;
        lock (_gate)
        {
            _bySession.TryGetValue(sessionId, out targets);
        }

        if (targets is null)
        {
            // 无人订阅是常态：宿主未打开该会话，或活动在订阅建立前到达
            return;
        }

        // 逐个订阅方调用：多播委托里前一个抛异常会截断后面的，逐条包住才互不影响
        foreach (var target in targets.GetInvocationList().Cast<Action<string, NodeActivityItem>>())
        {
            try
            {
                target(callId ?? string.Empty, activity);
            }
            catch (Exception ex)
            {
                // 订阅方（UI）异常不应打断子智能体执行
                Logger.Warn($"子智能体活动事件处理失败: {ex.Message}");
            }
        }
    }

    private void Remove(string sessionId, Action<string, NodeActivityItem> handler)
    {
        lock (_gate)
        {
            if (!_bySession.TryGetValue(sessionId, out var current))
            {
                return;
            }

            if (Delegate.Remove(current, handler) is { } remaining)
            {
                _bySession[sessionId] = (Action<string, NodeActivityItem>)remaining;
            }
            else
            {
                _bySession.Remove(sessionId);
            }
        }
    }

    private sealed class Unsubscriber(Action dispose) : IDisposable
    {
        private Action? _dispose = dispose;

        public void Dispose() => Interlocked.Exchange(ref _dispose, null)?.Invoke();
    }
}