/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Infrastructure
*文件名：TokenBudgetScope
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：以 AsyncLocal 传递当前回合的会话标识、工具输出根目录与用途。审计、预算等装饰器
*
*      在 ProviderRouter 创建出的客户端上也能拿到会话，从而把 token 归因到具体会话；
*      工具结果装饰器据此把溢出的结果落到会话工作区。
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
    private static readonly AsyncLocal<string?> CurrentSessionId = new();
    private static readonly AsyncLocal<string?> CurrentToolOutputRoot = new();
    private static readonly AsyncLocal<string?> CurrentPurpose = new();
    private static readonly AsyncLocal<Configuration.ContextBudget?> CurrentContextBudget = new();

    /// <summary>当前回合的会话标识；不在回合内时为 null。</summary>
    public static string? SessionId => CurrentSessionId.Value;

    /// <summary>
    /// 当前回合的工具输出根目录；工具结果溢出时写到该目录下。不在回合内时为 null。
    /// </summary>
    public static string? ToolOutputRoot => CurrentToolOutputRoot.Value;

    /// <summary>当前回合的用途（如 turn / compaction）；不在回合内时为 null。</summary>
    public static string? Purpose => CurrentPurpose.Value;

    /// <summary>
    /// 当前回合生效的上下文预算（token 口径：含选中档位与压缩阈值）；未解析时为 null。
    /// 工具结果预算据此按比例派生本轮上限。
    /// </summary>
    public static Configuration.ContextBudget? SessionContextBudget => CurrentContextBudget.Value;

    /// <summary>
    /// 进入一个会话作用域；释放时恢复上一层。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="toolOutputRoot">工具输出根目录；空白按 null 处理。</param>
    /// <param name="purpose">用途；空白按 null 处理。</param>
    /// <param name="contextBudget">会话生效上下文预算（token 口径）；未解析时为 null。</param>
    /// <returns>作用域；必须 <c>using</c>。</returns>
    public static IDisposable Enter(
        string? sessionId,
        string? toolOutputRoot = null,
        string? purpose = null,
        Configuration.ContextBudget? contextBudget = null)
        => new Scope(sessionId, toolOutputRoot, purpose, contextBudget);

    private sealed class Scope : IDisposable
    {
        private readonly string? _previousSessionId;
        private readonly string? _previousToolOutputRoot;
        private readonly string? _previousPurpose;
        private readonly Configuration.ContextBudget? _previousContextBudget;

        public Scope(string? sessionId, string? toolOutputRoot, string? purpose, Configuration.ContextBudget? contextBudget)
        {
            _previousSessionId = CurrentSessionId.Value;
            _previousToolOutputRoot = CurrentToolOutputRoot.Value;
            _previousPurpose = CurrentPurpose.Value;
            _previousContextBudget = CurrentContextBudget.Value;

            CurrentSessionId.Value = Normalize(sessionId);
            CurrentToolOutputRoot.Value = Normalize(toolOutputRoot);
            CurrentPurpose.Value = Normalize(purpose);
            CurrentContextBudget.Value = contextBudget;
        }

        public void Dispose()
        {
            CurrentSessionId.Value = _previousSessionId;
            CurrentToolOutputRoot.Value = _previousToolOutputRoot;
            CurrentPurpose.Value = _previousPurpose;
            CurrentContextBudget.Value = _previousContextBudget;
        }

        private static string? Normalize(string? value)
            => string.IsNullOrWhiteSpace(value) ? null : value;
    }
}
