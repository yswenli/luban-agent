/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentCore.Infrastructure
*文件名： TokenBudgetScope
*版本号： V1.0.0.0
*创建时间：2026/12/8
*描述：以 AsyncLocal 传递当前回合的会话标识。审计、预算等装饰器在 ProviderRouter
*      创建出的客户端上也能拿到会话，从而把 token 归因到具体会话。
*
*****************************************************************************/

namespace LubanAgentCore.Infrastructure;

/// <summary>
/// 当前回合的会话作用域。
/// </summary>
/// <remarks>
/// <para>
/// 装饰器挂在两处：宿主默认 <c>IChatClient</c> 与按模型路由的 <c>ProviderRouter</c>。
/// 前者能从 DI 拿到 <c>ISessionContext</c>，后者是 per-user 长生命周期对象，拿不到会话。
/// 回合入口写入 AsyncLocal 后，两条链路都能读到同一个会话标识。
/// </para>
/// <para>
/// AsyncLocal 随 ExecutionContext 流转，自动命名等后台任务继承的是发起回合的会话。
/// </para>
/// </remarks>
public static class TokenBudgetScope
{
    private static readonly AsyncLocal<string?> Current = new();

    /// <summary>当前回合的会话标识；不在回合内时为 null。</summary>
    public static string? SessionId => Current.Value;

    /// <summary>
    /// 进入一个会话作用域；释放时恢复上一层。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <returns>作用域；必须 <c>using</c>。</returns>
    public static IDisposable Enter(string? sessionId) => new Scope(sessionId);

    private sealed class Scope : IDisposable
    {
        private readonly string? _previous;

        public Scope(string? sessionId)
        {
            _previous = Current.Value;
            Current.Value = string.IsNullOrWhiteSpace(sessionId) ? null : sessionId;
        }

        public void Dispose() => Current.Value = _previous;
    }
}
