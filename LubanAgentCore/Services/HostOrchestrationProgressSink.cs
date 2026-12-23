/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services
*文件名：HostOrchestrationProgressSink
*版本号：V2.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/9/23
*描述：宿主编排进度出口：把框架编排进度转成 UI 无关的 OrchestrationProgressEvent 供宿主订阅。
*
*****************************************************************************/

using LuBan.AIAgent.Hosting;
using LuBan.AIAgent.Orchestration;
using LuBan.AIAgent.Orchestration.Models;

namespace LubanAgentCore.Services;

/// <summary>
/// 宿主编排进度出口（单例）。编排由工具调用触发、执行在 <c>FunctionInvokingChatClient</c> 内部，
/// 进度不经对话流，故宿主每轮对话期间订阅直接接收。
/// </summary>
/// <remarks>
/// <para>
/// 两种宿主形态共用本类，但入口不同：
/// <list type="bullet">
/// <item>单会话宿主（CLI）：直接注册为 <see cref="IOrchestrationProgressSink"/>，框架在任一线程
/// <see cref="Publish"/> 后由全局 <see cref="Progress"/> 事件送出，界面订阅该事件即可。</item>
/// <item>多会话宿主（Web）：接口改由 <see cref="SessionScopedOrchestrationProgressSink"/> 承担，
/// 它在<b>会话运行时作用域</b>里读会话标识后调 <see cref="PublishForSession"/>，
/// 订阅方用 <see cref="Subscribe"/> 按会话接收。</item>
/// </list>
/// </para>
/// <para>
/// 之所以不能像过去那样把本类按作用域注册：框架在<b>会话运行时作用域</b>里解析接口，
/// 而宿主订阅方在<b>每轮对话作用域</b>里，按作用域注册会让两侧各拿一份互不相通的实例，进度被静默丢弃。
/// </para>
/// </remarks>
public sealed class HostOrchestrationProgressSink : IOrchestrationProgressSink
{
    private readonly object _gate = new();
    private readonly Dictionary<string, Action<OrchestrationProgressEvent>> _bySession = new(StringComparer.Ordinal);

    /// <summary>编排进度事件（不区分会话；可能来自并行节点线程）。单会话宿主订阅此项。</summary>
    public event Action<OrchestrationProgressEvent>? Progress;

    /// <summary>
    /// 按会话订阅编排进度；返回的句柄释放即退订（可重复释放）。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="handler">进度处理方。</param>
    /// <returns>退订句柄。</returns>
    public IDisposable Subscribe(string sessionId, Action<OrchestrationProgressEvent> handler)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(sessionId);
        ArgumentNullException.ThrowIfNull(handler);

        lock (_gate)
        {
            _bySession[sessionId] = _bySession.TryGetValue(sessionId, out var existing) ? existing + handler : handler;
        }

        return new Unsubscriber(() => Remove(sessionId, handler));
    }

    /// <inheritdoc/>
    public void Publish(OrchestrationProgress progress)
        => Dispatch(OrchestrationProgressEvent.From(progress), sessionId: null);

    /// <summary>
    /// 投递一条归属于指定会话的进度（供 <see cref="SessionScopedOrchestrationProgressSink"/> 使用）。
    /// </summary>
    /// <param name="sessionId">会话标识；为空时只送全局事件。</param>
    /// <param name="progress">进度事件。</param>
    internal void PublishForSession(string? sessionId, OrchestrationProgressEvent progress)
        => Dispatch(progress, sessionId);

    /// <summary>
    /// 由传输层补投一次进度事件。
    /// </summary>
    /// <remarks>
    /// 远程模式下编排在服务端执行，客户端本进程没有 <see cref="IOrchestrationProgressSink"/> 的生产者，
    /// 由 HTTP/SSE 客户端收到进度帧后经本方法转成本地 <see cref="Progress"/> 事件。
    /// </remarks>
    /// <param name="progress">已还原的进度事件。</param>
    public void Raise(OrchestrationProgressEvent progress) => Dispatch(progress, sessionId: null);

    private void Dispatch(OrchestrationProgressEvent progress, string? sessionId)
    {
        if (progress is null)
        {
            return;
        }

        // 会话归属明确时只送该会话的订阅方，不并上全局事件：
        // 全局订阅方（单会话宿主的界面）没有按会话过滤的能力，并上就会看到别的会话的进度
        Action<OrchestrationProgressEvent>? handler;
        if (string.IsNullOrWhiteSpace(sessionId))
        {
            handler = Progress;
        }
        else
        {
            lock (_gate)
            {
                _bySession.TryGetValue(sessionId, out var scoped);
                handler = scoped;
            }
        }

        if (handler is null)
        {
            return;
        }

        // 逐个订阅方调用：多播委托里前一个抛异常会截断后面的，逐条包住才互不影响
        foreach (var target in handler.GetInvocationList().Cast<Action<OrchestrationProgressEvent>>())
        {
            try
            {
                target(progress);
            }
            catch (Exception ex)
            {
                // 订阅方（UI）异常不应打断编排执行
                Logger.Warn($"编排进度事件处理失败: {ex.Message}");
            }
        }
    }

    private void Remove(string sessionId, Action<OrchestrationProgressEvent> handler)
    {
        lock (_gate)
        {
            if (!_bySession.TryGetValue(sessionId, out var current))
            {
                return;
            }

            if (Delegate.Remove(current, handler) is { } remaining)
            {
                _bySession[sessionId] = (Action<OrchestrationProgressEvent>)remaining;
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