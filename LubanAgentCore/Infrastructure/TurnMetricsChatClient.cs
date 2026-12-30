/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Infrastructure
*文件名：TurnMetricsChatClient
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/22
*描述：回合计量观察者。累加 TurnMetrics（请求/工具调用/token/上下文存活结果），
*      达到软预算阈值时在请求末尾注入收尾提醒，达硬上限时触发熔断；不裁剪工具，也不依赖审计开关。
*
*****************************************************************************/

using System.Runtime.CompilerServices;

namespace LubanAgentCore.Infrastructure;

/// <summary>
/// 回合计量观察者：模型调用的必经点，只更新 <see cref="TokenBudgetScope.TurnMetrics"/>。
/// </summary>
/// <remarks>
/// <para>
/// 与审计层解耦：审计文件可以关闭（<c>TokenBudgetOptions.AuditEnabled=false</c>），
/// 但重复 Read 短路依赖的 <see cref="TurnMetrics.LiveToolCallIds"/> 仍需按请求更新。
/// </para>
/// <para>
/// 只统计 <c>purpose=turn</c>（或未标注用途）的调用；compaction/title 等辅助调用
/// 走各自独立的回合计量，不混入主对话。
/// </para>
/// </remarks>
public sealed class TurnMetricsChatClient : IChatClient
{
    private readonly IChatClient _inner;
    private readonly bool _trackLiveToolResults;
    private readonly Configuration.TokenBudgetOptions? _options;

    /// <summary>本实例是否已触发过单回合上限熔断（每轮只报一次）。</summary>
    private int _limitBreached;

    /// <summary>上次检查上限所针对的轮次计量；换轮次即重置熔断标志。</summary>
    private TurnMetrics? _limitScope;

    /// <summary>上次检查上限时计量实例的代次；自动续跑复用同一实例但代次自增，同样要重置熔断标志。</summary>
    private int _limitGeneration;

    /// <summary>阶段收敛提醒当前绑定的轮次计量。</summary>
    private TurnMetrics? _stageCheckpointMetrics;

    /// <summary>阶段收敛提醒当前绑定的计量代次。</summary>
    private int _stageCheckpointGeneration = -1;

    /// <summary>上次注入阶段提醒时的工具调用数，用于冷却。</summary>
    private int _lastStageCheckpointToolCalls;

    /// <summary>当前执行尝试已注入的阶段提醒次数。</summary>
    private int _stageCheckpointReminderCount;

    /// <summary>创建回合计量观察者。</summary>
    /// <param name="inner">被包装的聊天客户端。</param>
    /// <param name="trackLiveToolResults">
    /// 是否维护 <see cref="TurnMetrics.LiveToolCallIds"/>；仅在启用重复 Read 短路时需要，
    /// 关闭时省去每次请求对全部工具结果的扫描。
    /// </param>
    /// <param name="options">预算配置；提供单回合上限阈值，null 时不做上限熔断。</param>
    public TurnMetricsChatClient(IChatClient inner, bool trackLiveToolResults = true, Configuration.TokenBudgetOptions? options = null)
    {
        _inner = inner ?? throw new ArgumentNullException(nameof(inner));
        _trackLiveToolResults = trackLiveToolResults;
        _options = options;
    }

    /// <inheritdoc />
    public async Task<ChatResponse> GetResponseAsync(
        IEnumerable<ChatMessage> messages,
        ChatOptions? options = null,
        CancellationToken cancellationToken = default)
    {
        var prepared = AppendSoftReminder(messages as IReadOnlyList<ChatMessage> ?? messages.ToList());
        var list = prepared.Messages;
        try
        {
            var response = await _inner.GetResponseAsync(list, options, cancellationToken).ConfigureAwait(false);
            CommitStageCheckpoint(prepared.StagePending);
            Observe(list, response.Usage);
            return response;
        }
        catch
        {
            Observe(list, null);
            throw;
        }
    }

    /// <inheritdoc />
    public async IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(
        IEnumerable<ChatMessage> messages,
        ChatOptions? options = null,
        [EnumeratorCancellation] CancellationToken cancellationToken = default)
    {
        var prepared = AppendSoftReminder(messages as IReadOnlyList<ChatMessage> ?? messages.ToList());
        var list = prepared.Messages;
        UsageDetails? usage = null;
        var completed = false;
        try
        {
            await foreach (var update in _inner
                               .GetStreamingResponseAsync(list, options, cancellationToken)
                               .WithCancellation(cancellationToken)
                               .ConfigureAwait(false))
            {
                foreach (var content in update.Contents)
                {
                    if (content is UsageContent usageContent) usage = usageContent.Details;
                }

                yield return update;
            }

            completed = true;
        }
        finally
        {
            if (completed) CommitStageCheckpoint(prepared.StagePending);
            Observe(list, usage);
        }
    }

    /// <inheritdoc />
    public object? GetService(Type serviceType, object? serviceKey = null)
        => _inner.GetService(serviceType, serviceKey);

    /// <inheritdoc />
    public void Dispose() => _inner.Dispose();

    /// <summary>累加一次调用的计量；非 turn 用途或不在回合内时跳过。</summary>
    private void Observe(IReadOnlyList<ChatMessage> messages, UsageDetails? usage)
    {
        var purpose = TokenBudgetScope.Purpose;
        if (!string.IsNullOrWhiteSpace(purpose)
            && !string.Equals(purpose, "turn", StringComparison.Ordinal))
        {
            return;
        }

        var metrics = TokenBudgetScope.TurnMetrics;
        if (metrics is null) return;

        var toolCalls = CountTurnToolCalls(messages);
        metrics.ObserveRequest(toolCalls);
        if (_trackLiveToolResults)
        {
            metrics.LiveToolCallIds = CollectLiveToolCallIds(messages);
        }

        if (usage is not null)
        {
            metrics.ObserveTokens(
                usage.InputTokenCount,
                usage.OutputTokenCount,
                usage.CachedInputTokenCount,
                usage.TotalTokenCount,
                usage.ReasoningTokenCount);
        }

        // 轮次级累计：主智能体与子智能体的每个 turn 作用域都并入同一轮次，
        // 供中断收尾补写用量；与外层工具结果预算写入的裁剪统计一并累计。
        var run = TokenBudgetScope.RunMetrics;
        if (run is not null && !ReferenceEquals(run, metrics))
        {
            run.ObserveRequest(toolCalls);
            if (usage is not null)
            {
                run.ObserveTokens(
                    usage.InputTokenCount,
                    usage.OutputTokenCount,
                    usage.CachedInputTokenCount,
                    usage.TotalTokenCount,
                    usage.ReasoningTokenCount);
            }
        }

        run?.ObserveTrim(metrics.LastTrim);

        // 客户端实例跨轮复用：换了轮次计量就把熔断标志清零，否则上限只对第一次触发的轮次生效；
        // 自动续跑复用同一份计量实例但代次自增，也必须按代次重新判定。
        var observed = run ?? metrics;
        if (!ReferenceEquals(observed, _limitScope) || _limitGeneration != observed.Generation)
        {
            _limitScope = observed;
            _limitGeneration = observed.Generation;
            Volatile.Write(ref _limitBreached, 0);
        }

        CheckRunLimit(observed);
    }

    /// <summary>
    /// 软预算提醒：达到常规上限的软阈值后，在下一次请求末尾追加一条收尾提醒，不中断对话。
    /// </summary>
    /// <remarks>
    /// 追加在消息列表末尾，不改动前部历史，供应商前缀缓存仍然命中；提醒只作用于本次请求副本，
    /// 不写入会话历史，因此不会随轮次累积成多条重复提醒。
    /// </remarks>
    private (IReadOnlyList<ChatMessage> Messages, StageCheckpointPending? StagePending) AppendSoftReminder(IReadOnlyList<ChatMessage> messages)
    {
        var options = _options;
        if (options is null) return (messages, null);

        var purpose = TokenBudgetScope.Purpose;
        if (!string.IsNullOrWhiteSpace(purpose)
            && !string.Equals(purpose, "turn", StringComparison.Ordinal))
        {
            return (messages, null);
        }

        var observed = TokenBudgetScope.RunMetrics ?? TokenBudgetScope.TurnMetrics;
        if (observed is null) return (messages, null);

        var reminders = new List<string>(2);
        var stageReminder = TryBuildStageCheckpointReminder(options, observed, out var stagePending);
        if (!string.IsNullOrWhiteSpace(stageReminder))
        {
            reminders.Add(stageReminder);
        }

        if (options.RunSoftBudgetEnabled)
        {
            var percent = Math.Clamp(options.RunSoftThresholdPercent, 1, 100);
            var softRequests = Math.Max(1, (long)Math.Max(1, options.RunMaxRequests) * percent / 100);
            var softInput = Math.Max(1, (long)Math.Max(1, options.RunMaxInputTokens) * percent / 100);
            if (observed.Requests >= softRequests || observed.InputTokens >= softInput)
            {
                reminders.Add($"[预算提醒] 本轮已发起 {observed.Requests} 次模型请求、累计输入约 {observed.InputTokens / 1000}K token，"
                              + "已进入低预算区间。请优先整理已有证据并输出阶段性结论与下一步待办，避免发起新的大范围探索。");
            }
        }

        if (reminders.Count == 0) return (messages, null);

        var result = new List<ChatMessage>(messages.Count + 1);
        result.AddRange(messages);
        result.Add(new ChatMessage(ChatRole.User, string.Join("\n\n", reminders)));
        return (result, stagePending);
    }

    /// <summary>
    /// 构造长任务阶段收敛提醒；达到工具调用密度阈值时返回文案和待提交状态。
    /// 该提醒只影响本次请求副本，不触发熔断；请求成功后才提交冷却与审计计数。
    /// </summary>
    private string? TryBuildStageCheckpointReminder(
        Configuration.TokenBudgetOptions options,
        TurnMetrics observed,
        out StageCheckpointPending? pending)
    {
        pending = null;
        if (!options.StageCheckpointEnabled || options.StageCheckpointMaxReminders <= 0) return null;

        // 必须先处理计量实例/代次切换，再判断最大次数；否则自动续跑 Reset 后旧计数会错误拦截新尝试。
        EnsureStageCheckpointScope(observed);
        if (_stageCheckpointReminderCount >= options.StageCheckpointMaxReminders) return null;

        var toolCallsThreshold = Math.Max(1, options.StageCheckpointToolCalls);
        var repeatToolCalls = Math.Max(1, options.StageCheckpointRepeatToolCalls);
        var isFirstReminder = _stageCheckpointReminderCount == 0;
        if (observed.ToolCalls < toolCallsThreshold)
        {
            return null;
        }

        if (!isFirstReminder
            && observed.ToolCalls - _lastStageCheckpointToolCalls < repeatToolCalls)
        {
            return null;
        }

        pending = new StageCheckpointPending(
            observed,
            observed.ToolCalls,
            _stageCheckpointReminderCount + 1);

        return $"[阶段收敛提醒] 本轮已累计 {observed.ToolCalls} 次工具调用、{observed.Requests} 次模型请求，"
               + $"累计输入约 {observed.InputTokens:N0} token。请先完成当前阶段闭环，再继续扩大探索：\n"
               + "1. 用 TodoWrite 更新任务状态，明确已完成项、当前项和剩余项；\n"
               + "2. 用简短阶段摘要记录改动文件、关键路径/行号、已执行命令与验证结果、未决风险，不要复述大段文件内容；\n"
               + "3. 若调研或实现阶段已经闭环，优先输出阶段结论并结束本轮，等待用户确认后再进入下一阶段；若用户已授权连续实施，可继续下一阶段，但应先更新待办；\n"
               + "4. 若当前阶段已完成且历史上下文较大，可在确认不会丢失未完成编辑和关键命令输出后，调用 CompactContext 归档已完成历史；不要在编辑中途压缩；\n"
               + "5. 后续避免重复的全库 Grep 和同范围 Read；优先复用已获得的路径、行号和结果，大输出继续落盘后只读取摘要。";
    }

    /// <summary>请求成功后提交阶段提醒冷却状态和审计计数。</summary>
    private void CommitStageCheckpoint(StageCheckpointPending? pending)
    {
        if (pending is null) return;

        _stageCheckpointMetrics = pending.Metrics;
        _stageCheckpointGeneration = pending.Metrics.Generation;
        _lastStageCheckpointToolCalls = pending.LastToolCalls;
        _stageCheckpointReminderCount = pending.ReminderCount;
        pending.Metrics.RecordStageCheckpoint();
    }

    /// <summary>切换计量实例或自动续跑代次时，清空阶段提醒冷却状态。</summary>
    private void EnsureStageCheckpointScope(TurnMetrics observed)
    {
        if (ReferenceEquals(_stageCheckpointMetrics, observed)
            && _stageCheckpointGeneration == observed.Generation)
        {
            return;
        }

        _stageCheckpointMetrics = observed;
        _stageCheckpointGeneration = observed.Generation;
        _lastStageCheckpointToolCalls = 0;
        _stageCheckpointReminderCount = 0;
    }

    /// <summary>一次已构造、等待模型请求成功后提交的阶段提醒状态。</summary>
    private sealed record StageCheckpointPending(TurnMetrics Metrics, int LastToolCalls, int ReminderCount);

    /// <summary>
    /// 单回合上限检查：常规阈值或极端硬兜底超限时通知轮次入口收口。
    /// </summary>
    /// <remarks>
    /// 长跑回合的成本按步数近似平方增长（每步都要重发全部历史），一轮几百次请求会把预算吃光，
    /// 且模型在超长回合里更容易跑偏。收口后由轮次入口落一张结论卡，下一轮从同一工作区继续。
    /// 三条判定彼此独立，任何一条开启都会生效：常规熔断（<see cref="Configuration.TokenBudgetOptions.RunLimitEnabled"/>）、
    /// 极端硬兜底（<see cref="Configuration.TokenBudgetOptions.RunHardLimitEnabled"/>），
    /// 以及软阈值提前收口（<see cref="Configuration.TokenBudgetOptions.RunSoftCheckpointEnabled"/>）。
    /// 软阈值收口<b>不受</b>常规熔断开关门控：放宽上限（关常熔断）不该连带关掉「到软阈值就换干净上下文续跑」这条保护。
    /// </remarks>
    private void CheckRunLimit(TurnMetrics metrics)
    {
        var options = _options;
        if (options is null) return;

        var softCheckpoint = options.RunSoftCheckpointEnabled
                             && options.RunAutoContinueEnabled
                             && TokenBudgetScope.RunLimitBreaker is not null;
        if (!options.RunLimitEnabled && !options.RunHardLimitEnabled && !softCheckpoint) return;
        if (Interlocked.Exchange(ref _limitBreached, 1) == 1) return;

        var maxRequests = Math.Max(1, options.RunMaxRequests);
        var maxInputTokens = Math.Max(1, options.RunMaxInputTokens);
        var multiplier = Math.Max(1, options.RunHardLimitMultiplier);
        var hardRequests = (int)Math.Min(int.MaxValue, (long)maxRequests * multiplier);
        var hardInputTokens = (int)Math.Min(int.MaxValue, (long)maxInputTokens * multiplier);

        string? reason = null;
        if (options.RunLimitEnabled && metrics.Requests >= maxRequests)
        {
            reason = $"本轮模型请求已达 {metrics.Requests} 次（上限 {maxRequests}）";
        }
        else if (options.RunLimitEnabled && metrics.InputTokens >= maxInputTokens)
        {
            reason = $"本轮累计输入已达 {metrics.InputTokens / 10_000} 万 token（上限 {maxInputTokens / 10_000} 万）";
        }
        else if (options.RunHardLimitEnabled && metrics.Requests >= hardRequests)
        {
            reason = $"本轮模型请求已达 {metrics.Requests} 次（极端兜底上限 {hardRequests}）";
        }
        else if (options.RunHardLimitEnabled && metrics.InputTokens >= hardInputTokens)
        {
            reason = $"本轮累计输入已达 {metrics.InputTokens / 10_000} 万 token（极端兜底上限 {hardInputTokens / 10_000} 万）";
        }
        else if (softCheckpoint)
        {
            // 软阈值提前收口：不等撞上硬上限，直接用新一轮的干净上下文续跑，
            // 避免在超大上下文里继续按步重发（每步成本随上下文线性放大）。
            var softPercent = Math.Clamp(options.RunSoftThresholdPercent, 1, 100);
            var softRequests = Math.Max(1, (long)maxRequests * softPercent / 100);
            var softInputTokens = Math.Max(1, (long)maxInputTokens * softPercent / 100);
            if (metrics.Requests >= softRequests)
            {
                reason = $"本轮模型请求已达 {metrics.Requests} 次（软阈值 {softPercent}%），触发单回合收口";
            }
            else if (metrics.InputTokens >= softInputTokens)
            {
                reason = $"本轮累计输入已达 {metrics.InputTokens / 10_000} 万 token（软阈值 {softPercent}%），触发单回合收口";
            }
        }

        if (reason is null)
        {
            // 未超限：允许下一次请求重新检查
            Volatile.Write(ref _limitBreached, 0);
            return;
        }

        TokenBudgetScope.RunLimitBreaker?.Invoke(reason);
    }

    /// <summary>统计最后一条 user 消息之后的 FunctionCallContent 数量（本回合已发生的工具调用）。</summary>
    private static int CountTurnToolCalls(IReadOnlyList<ChatMessage> messages)
    {
        var lastUser = -1;
        for (var i = messages.Count - 1; i >= 0; i--)
        {
            if (messages[i].Role == ChatRole.User)
            {
                lastUser = i;
                break;
            }
        }

        var count = 0;
        for (var i = lastUser + 1; i < messages.Count; i++)
        {
            count += messages[i].Contents.OfType<FunctionCallContent>().Count();
        }

        return count;
    }

    /// <summary>
    /// 收集本次请求中结果仍完整留在上下文的工具调用标识（未被上下文预算替换成占位/指针）。
    /// </summary>
    private static HashSet<string> CollectLiveToolCallIds(IReadOnlyList<ChatMessage> messages)
    {
        var live = new HashSet<string>(StringComparer.Ordinal);
        foreach (var message in messages)
        {
            foreach (var result in message.Contents.OfType<FunctionResultContent>())
            {
                if (string.IsNullOrEmpty(result.CallId)) continue;
                var text = ToolResultBudgetChatClient.GetDisplayText(result.Result);
                if (!text.StartsWith("[上下文预算：", StringComparison.Ordinal))
                {
                    live.Add(result.CallId);
                }
            }
        }

        return live;
    }
}
