/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Infrastructure
*文件名：TurnMetrics
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/22
*描述：单回合的 token / 请求 / 工具调用计量。只做观测，不参与任何拦截、裁剪或提醒决策。
*      状态由 TokenBudgetScope 以 AsyncLocal 持有；每个作用域独立计量（compaction/title 各自分开）。
*
*****************************************************************************/

namespace LubanAgentCore.Infrastructure;

/// <summary>
/// 最近一次请求 <see cref="ToolResultBudgetChatClient"/> Transform 阶段的工具结果裁剪统计。
/// 由工具结果预算装饰器写入 <see cref="TurnMetrics.LastTrim"/>，内层审计读取后落到审计行。
/// </summary>
/// <param name="Replacements">本次请求被替换/清理的工具结果条数。</param>
/// <param name="FreedTokens">替换累计释放的估算 token 数。</param>
public readonly record struct ToolTrimStats(int Replacements, int FreedTokens)
{
    /// <summary>本次请求未发生裁剪。</summary>
    public static readonly ToolTrimStats None = new(0, 0);
}

/// <summary>重复读取缓存的锚点：最近一次真实读取该区间的调用标识与文件指纹（修改时间 + 字节长度）。</summary>
/// <param name="CallId">锚点工具调用标识（指向上下文中仍可见的读取结果所在消息）。</param>
/// <param name="Fingerprint">文件指纹（<c>LastWriteTimeUtc.Ticks:Length</c>）；不一致说明文件已变更，不能短路。</param>
public readonly record struct ReadCacheEntry(string CallId, string Fingerprint);

/// <summary>
/// 单回合（turn）累计的请求 / 工具调用 / token 计量。
/// </summary>
/// <remarks>
/// 计数只在 <c>purpose=turn</c> 的模型请求上更新；compaction/title 等辅助调用不计入。
/// 工具调用数按本次请求消息历史中、最后一条 user 消息之后的 <c>FunctionCallContent</c> 估算：
/// 正常路径历史完整，该值即本回合累计调用数；压缩/裁剪会让历史调用数下降，此时取峰值避免计数回退。
/// token 累计只用供应商返回的 usage 计量；没有 usage 的请求不计入 token，但计入请求数。
/// </remarks>
public sealed class TurnMetrics
{
    private readonly object _gate = new();
    private int _generation;

    /// <summary>
    /// 计量代次：每次 <see cref="Reset"/> 自增。上游（单回合熔断标志）据此识别「同一实例已进入新一轮」，
    /// 自动续跑复用同一份轮次计量实例，不能只靠引用比较判断换轮。
    /// </summary>
    public int Generation => Volatile.Read(ref _generation);

    /// <summary>本回合模型请求次数（仅 turn 计数）。</summary>
    public int Requests { get; private set; }

    /// <summary>本回合累计工具调用数（历史 FunctionCallContent 峰值，只增不减）。</summary>
    public int ToolCalls { get; private set; }

    /// <summary>本回合供应商返回 usage 的请求数（token 累计只来自这些请求）。</summary>
    public int MeasuredRequests { get; private set; }

    /// <summary>本回合累计输入 token（供应商 usage）。</summary>
    public long InputTokens { get; private set; }

    /// <summary>本回合累计输出 token（供应商 usage）。</summary>
    public long OutputTokens { get; private set; }

    /// <summary>本回合累计思考（reasoning）token（供应商 usage）。</summary>
    public long ReasoningTokens { get; private set; }

    /// <summary>本回合最近一次请求的输入 token（当前上下文占用）。</summary>
    public long LastInputTokens { get; private set; }

    /// <summary>本回合单次请求的输入 token 峰值（上下文贴顶信号）。</summary>
    public long PeakInputTokens { get; private set; }

    /// <summary>本回合累计缓存命中 token（供应商 usage，可为空）。</summary>
    public long CachedTokens { get; private set; }

    /// <summary>本回合触发过工具结果裁剪的请求次数（上下文前缀被改写的信号）。</summary>
    public int TrimRequests { get; private set; }

    /// <summary>本回合裁剪累计释放的估算 token 数。</summary>
    public int TrimFreedTokens { get; private set; }

    /// <summary>本回合累计总 token（供应商 usage）。</summary>
    public long TotalTokens { get; private set; }

    /// <summary>本执行尝试已注入的阶段收敛提醒次数；只用于审计与诊断。</summary>
    public int StageCheckpointReminders { get; private set; }

    /// <summary>本回合首次进入时间（UTC）。</summary>
    public DateTimeOffset StartedAt { get; set; } = DateTimeOffset.UtcNow;

    private volatile bool _stopRequested;

    /// <summary>
    /// 单回合收口软停标志：熔断触发后置位，主智能体管线在下一次模型请求出站前据此中止；
    /// 子智能体管线按 <c>ToolConfirmationContext.IsInSubAgentScope</c> 豁免，享受宽限期继续收尾。
    /// </summary>
    /// <remarks>
    /// 标志挂在轮次级共享计量上而不是 AsyncLocal：熔断回调所在的异步上下文与后续工具执行不同源，
    /// AsyncLocal 写入无法回传到主管线；轮次计量实例跨主/子智能体作用域共享，写一次全局可见。
    /// </remarks>
    public bool StopRequested => _stopRequested;

    /// <summary>置位软停标志；只置不清，清零由 <see cref="Reset"/> 在自动续跑时统一完成。</summary>
    public void RequestGracefulStop() => _stopRequested = true;

    /// <summary>最近一次请求的工具结果裁剪统计；无回合作用域时始终为 <see cref="ToolTrimStats.None"/>。</summary>
    public ToolTrimStats LastTrim { get; set; } = ToolTrimStats.None;

    /// <summary>
    /// 最近一次模型请求中「结果仍完整留在上下文里」的工具调用标识集合
    /// （结果不是被上下文预算替换的占位/指针）。重复 Read 短路据此判断锚点结果是否还在上下文。
    /// </summary>
    public HashSet<string> LiveToolCallIds { get; set; } = new(StringComparer.Ordinal);

    /// <summary>
    /// 本回合已真实读取过的文件区间缓存（键：规范化路径|offset|limit），供重复 Read 短路。
    /// 键并发访问（同轮并行工具调用），故用并发字典。
    /// </summary>
    public ConcurrentDictionary<string, ReadCacheEntry> ReadCache { get; } = new(StringComparer.Ordinal);

    /// <summary>
    /// 记录一次模型请求，并按本回合历史工具调用快照更新计数。
    /// </summary>
    /// <param name="turnToolCallCount">最后一条 user 消息之后的 FunctionCallContent 数量。</param>
    public void ObserveRequest(int turnToolCallCount)
    {
        lock (_gate)
        {
            Requests++;
            if (turnToolCallCount > ToolCalls)
            {
                ToolCalls = turnToolCallCount;
            }
        }
    }

    /// <summary>
    /// 记录一次供应商 usage。usage 为空（供应商未返回）时只保留请求计数，不臆造 token。
    /// </summary>
    /// <param name="inputTokens">输入 token。</param>
    /// <param name="outputTokens">输出 token。</param>
    /// <param name="cachedTokens">缓存命中 token。</param>
    /// <param name="totalTokens">总 token。</param>
    /// <param name="reasoningTokens">思考 token。</param>
    public void ObserveTokens(long? inputTokens, long? outputTokens, long? cachedTokens, long? totalTokens, long? reasoningTokens = null)
    {
        lock (_gate)
        {
            MeasuredRequests++;
            var input = inputTokens ?? 0;
            InputTokens += input;
            ReasoningTokens += reasoningTokens ?? 0;
            OutputTokens += outputTokens ?? 0;
            CachedTokens += cachedTokens ?? 0;
            TotalTokens += totalTokens ?? (inputTokens ?? 0) + (outputTokens ?? 0);
            // 当前上下文占用 = 最近一次请求的输入；峰值用于识别「上下文贴顶后仍在长跑」的回合
            if (input > 0)
            {
                LastInputTokens = input;
                if (input > PeakInputTokens) PeakInputTokens = input;
            }
        }
    }

    /// <summary>
    /// 记录一次请求的裁剪统计（工具结果预算在请求发出前改写前缀时累加）。
    /// </summary>
    /// <param name="trim">本次请求的裁剪统计。</param>
    public void ObserveTrim(ToolTrimStats trim)
    {
        if (trim.Replacements <= 0) return;

        lock (_gate)
        {
            TrimRequests++;
            TrimFreedTokens += Math.Max(0, trim.FreedTokens);
        }
    }

    /// <summary>记录一次阶段收敛提醒注入；仅用于审计与诊断。</summary>
    public void RecordStageCheckpoint()
    {
        lock (_gate)
        {
            StageCheckpointReminders++;
        }
    }

    /// <summary>
    /// 清零本轮累计并推进 <see cref="Generation"/>，用于单回合上限触发自动续跑后的新一轮计量。
    /// 已建立的重复读取缓存（<see cref="ReadCache"/>）保留：续跑仍在同一工作区、同一任务上。
    /// </summary>
    public void Reset()
    {
        lock (_gate)
        {
            Requests = 0;
            ToolCalls = 0;
            MeasuredRequests = 0;
            InputTokens = 0;
            OutputTokens = 0;
            ReasoningTokens = 0;
            LastInputTokens = 0;
            PeakInputTokens = 0;
            CachedTokens = 0;
            TrimRequests = 0;
            TrimFreedTokens = 0;
            TotalTokens = 0;
            StageCheckpointReminders = 0;
            StartedAt = DateTimeOffset.UtcNow;
            LastTrim = ToolTrimStats.None;
            LiveToolCallIds = new HashSet<string>(StringComparer.Ordinal);
            _stopRequested = false;
            Interlocked.Increment(ref _generation);
        }
    }
}
