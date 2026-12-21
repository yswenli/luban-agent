/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Infrastructure
*文件名：TurnBudgetState
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/19
*描述：回合预算计数状态与纯函数阈值判定。状态由 TokenBudgetScope 以 AsyncLocal 持有，
*      每个 turn 作用域（AutoNameAgentHost 进入）新建，compaction/title 等辅助作用域各自独立。
*
*****************************************************************************/

using LubanAgentCore.Configuration;

namespace LubanAgentCore.Infrastructure;

/// <summary>回合预算触发级别。</summary>
public enum TurnBudgetLevel
{
    /// <summary>未达软阈值。</summary>
    None = 0,

    /// <summary>达到软阈值（软提醒）。</summary>
    Soft = 1,

    /// <summary>达到硬阈值（硬收敛）。</summary>
    Hard = 2
}

/// <summary>
/// 最近一次请求 <see cref="ToolResultBudgetChatClient"/> Transform 阶段的工具结果裁剪统计。
/// 由工具结果预算装饰器写入 <see cref="TurnBudgetState.LastTrim"/>，内层审计读取后落到 llm-audit 行。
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
/// 单回合（turn）累计的请求 / 工具调用计数。
/// </summary>
/// <remarks>
/// 计数只在 <c>purpose=turn</c> 的模型请求上更新；compaction/title 等辅助调用不计入。
/// 工具调用数按本次请求消息历史中、最后一条 user 消息之后的 <c>FunctionCallContent</c> 估算：
/// 正常路径历史完整，该值即本回合累计调用数；压缩/裁剪会让历史调用数下降，此时取峰值避免计数回退。
/// </remarks>
public sealed class TurnBudgetState
{
    /// <summary>本回合模型请求次数（仅 turn 计数）。</summary>
    public int Requests { get; set; }

    /// <summary>本回合累计工具调用数（历史 FunctionCallContent 峰值，只增不减）。</summary>
    public int ToolCalls { get; set; }

    /// <summary>本回合已注入提醒的最高级别；用于同级别只注入一次、Soft→Hard 升级可再注入。</summary>
    public TurnBudgetLevel InjectedLevel { get; set; } = TurnBudgetLevel.None;

    /// <summary>本回合首次进入时间（UTC）。</summary>
    public DateTimeOffset StartedAt { get; set; } = DateTimeOffset.UtcNow;

    /// <summary>最近一次请求的工具结果裁剪统计；无回合作用域时始终为 <see cref="ToolTrimStats.None"/>。</summary>
    public ToolTrimStats LastTrim { get; set; } = ToolTrimStats.None;

    /// <summary>最近一次注入预算提醒（soft/hard，含重复提醒）时的请求序号；用于按间隔重复提醒。</summary>
    public int LastReminderRequest { get; set; }

    /// <summary>连续「单工具薄往返」请求计数：最近一条助手消息只带 1 个工具调用时 +1，否则清零。</summary>
    public int ConsecutiveSingleToolRequests { get; set; }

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
        Requests++;
        if (turnToolCallCount > ToolCalls)
        {
            ToolCalls = turnToolCallCount;
        }
    }

    /// <summary>当前级别是否允许注入：仅当高于已注入级别（None→Soft→Hard）时注入，同级别不重复。</summary>
    public bool ShouldInject(TurnBudgetLevel level) => level > InjectedLevel;

    /// <summary>记录已注入的提醒级别（只升不降）。</summary>
    public void MarkInjected(TurnBudgetLevel level)
    {
        if (level > InjectedLevel)
        {
            InjectedLevel = level;
        }
    }
}

/// <summary>
/// 提额增量（纯值，由守卫从 <see cref="TurnBudgetOverrideGrant"/> 映射；Evaluate 不判时间/次数，
/// 有效性由 <see cref="TurnBudgetOverrideRegistry.TryGet"/> 保证）。
/// </summary>
public sealed record TurnBudgetOverride(int ExtraRequests, int ExtraToolCalls);

/// <summary>回合预算阈值判定（纯函数，便于单元测试与影子审计复用）。</summary>
public static class TurnBudgetPolicy
{
    /// <summary>
    /// 按 OR 规则判定级别：请求数或工具数任一达到硬阈值即 Hard；否则任一达到软阈值即 Soft；否则 None。
    /// </summary>
    public static TurnBudgetLevel Evaluate(
        TurnBudgetState? state,
        TurnBudgetOptions? options,
        TurnBudgetOverride? overrideGrant = null)
    {
        if (state is null || options is null || !options.Enabled)
        {
            return TurnBudgetLevel.None;
        }

        // #14-b2 提额增量仅在 ExtendThreshold 模式由守卫传入；null/0 表示不提额。
        var extraRequests = overrideGrant?.ExtraRequests ?? 0;
        var extraToolCalls = overrideGrant?.ExtraToolCalls ?? 0;

        var hardRequestThreshold = options.HardRequests > 0 ? options.HardRequests + extraRequests : 0;
        var hardToolThreshold = options.HardToolCalls > 0 ? options.HardToolCalls + extraToolCalls : 0;
        var hardByRequests = hardRequestThreshold > 0 && state.Requests >= hardRequestThreshold;
        var hardByTools = hardToolThreshold > 0 && state.ToolCalls >= hardToolThreshold;
        if (hardByRequests || hardByTools)
        {
            return TurnBudgetLevel.Hard;
        }

        var softRequestThreshold = options.SoftRequests > 0 ? options.SoftRequests + extraRequests : 0;
        var softToolThreshold = options.SoftToolCalls > 0 ? options.SoftToolCalls + extraToolCalls : 0;
        var softByRequests = softRequestThreshold > 0 && state.Requests >= softRequestThreshold;
        var softByTools = softToolThreshold > 0 && state.ToolCalls >= softToolThreshold;
        if (softByRequests || softByTools)
        {
            return TurnBudgetLevel.Soft;
        }

        return TurnBudgetLevel.None;
    }
}
