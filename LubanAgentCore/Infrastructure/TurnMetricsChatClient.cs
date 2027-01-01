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
*      达到软预算阈值时在请求末尾注入收尾提醒，达硬上限时触发熔断；不改写历史消息。
*      另带「无新证据收敛」守卫：连续多次工具调用重复访问同一批目录且无正文时，
*      下一次请求剥离工具并要求直接给结论，仍然调用工具则按单回合上限收口。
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

    /// <summary>无新证据收敛守卫当前绑定的轮次计量。</summary>
    private TurnMetrics? _convergeMetrics;

    /// <summary>无新证据收敛守卫当前绑定的计量代次。</summary>
    private int _convergeGeneration = -1;

    /// <summary>本代次是否已进入强制收口（下一次请求剥离工具、要求直接给结论）。</summary>
    private bool _convergeArmed;

    /// <summary>进入强制收口时的历史工具调用数；后续请求超过它说明模型无视强制收口又调用了工具。</summary>
    private int _convergeArmedToolCalls;

    /// <summary>本代次是否已上报过「强制收口后仍不收敛」的熔断，避免重复上报。</summary>
    private bool _convergeBreachNotified;

    /// <summary>工具调用参数里的路径片段：带分隔符的路径，或常见源码/配置扩展名的裸文件名。</summary>
    private static readonly Regex EvidencePathPattern = new(
        @"[A-Za-z]:[\\/][^\s""'<>|,;)\]]*|(?:[A-Za-z0-9_.\-]+[\\/])+[A-Za-z0-9_.\-*]+|[A-Za-z0-9_\-]+\.(?:cs|csproj|json|ts|tsx|js|jsx|md|txt|ya?ml|xml|html|css|py|sh|ps1|sql|slnx?|props|targets)",
        RegexOptions.CultureInvariant | RegexOptions.IgnoreCase);

    /// <summary>会改动工作区的工具：本回合出现过这些调用就按实施类任务处理，不再强制收口。</summary>
    private static readonly HashSet<string> WorkspaceMutatingTools = new(StringComparer.OrdinalIgnoreCase)
    {
        "Write", "Edit", "MultiEdit", "BatchEdit", "WriteSpreadsheet"
    };

    /// <summary>明显的进度/交互类工具：不算检索证据，不推进路径集合，但会重置连续无证据计数。</summary>
    private static readonly HashSet<string> ProgressTools = new(StringComparer.OrdinalIgnoreCase)
    {
        "TodoWrite", "AskUserQuestion", "CompactContext", "MemorySave", "KillShell", "BashOutput"
    };

    /// <summary>按完整文件路径记键的读取类工具：同目录换文件算新证据，重复读同一文件才算无新证据。</summary>
    private static readonly HashSet<string> FileScopedReadTools = new(StringComparer.OrdinalIgnoreCase)
    {
        "Read", "ReadSpreadsheet"
    };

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
        ThrowIfRunLimitStopRequested();
        var prepared = AppendSoftReminder(messages as IReadOnlyList<ChatMessage> ?? messages.ToList());
        var list = prepared.Messages;
        try
        {
            var response = await _inner.GetResponseAsync(
                list, StripToolsForForceConclude(options, prepared.ForceConclude), cancellationToken).ConfigureAwait(false);
            CommitStageCheckpoint(prepared.StagePending);
            Observe(list, response.Usage);
            if (prepared.ForceConclude && response.Messages.Any(ContainsToolCall))
            {
                BreakForNoConvergence(prepared.NoEvidenceStreak);
            }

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
        ThrowIfRunLimitStopRequested();
        var prepared = AppendSoftReminder(messages as IReadOnlyList<ChatMessage> ?? messages.ToList());
        var list = prepared.Messages;
        UsageDetails? usage = null;
        var completed = false;
        var violatedForceConclude = false;
        try
        {
            await foreach (var update in _inner
                               .GetStreamingResponseAsync(list, StripToolsForForceConclude(options, prepared.ForceConclude), cancellationToken)
                               .WithCancellation(cancellationToken)
                               .ConfigureAwait(false))
            {
                foreach (var content in update.Contents)
                {
                    if (content is UsageContent usageContent) usage = usageContent.Details;
                    // 模型客户端已剥离工具却仍吐出工具调用：记为违约，流结束后按单回合上限收口
                    if (prepared.ForceConclude && content is FunctionCallContent) violatedForceConclude = true;
                }

                yield return update;
            }

            completed = true;
        }
        finally
        {
            if (completed)
            {
                CommitStageCheckpoint(prepared.StagePending);
                if (violatedForceConclude) BreakForNoConvergence(prepared.NoEvidenceStreak);
            }

            Observe(list, usage);
        }
    }

    /// <inheritdoc />
    public object? GetService(Type serviceType, object? serviceKey = null)
        => _inner.GetService(serviceType, serviceKey);

    /// <inheritdoc />
    public void Dispose() => _inner.Dispose();

    /// <summary>
    /// 单回合收口软停检查：熔断触发后主智能体的下一次模型请求出站前抛出，中止主管线。
    /// </summary>
    /// <remarks>
    /// 子智能体管线豁免（<c>ToolConfirmationContext.IsInSubAgentScope</c>）：收口宽限期内
    /// 允许在途子智能体继续收尾并返回结果；其最终产物经工具结果/活动快照落入收口轮次。
    /// 非 turn 用途（compaction/title 等辅助调用）不属本轮管线，同样跳过。
    /// </remarks>
    private static void ThrowIfRunLimitStopRequested()
    {
        var purpose = TokenBudgetScope.Purpose;
        if (!string.IsNullOrWhiteSpace(purpose)
            && !string.Equals(purpose, "turn", StringComparison.Ordinal))
        {
            return;
        }

        if (ToolConfirmationContext.IsInSubAgentScope) return;
        if (TokenBudgetScope.RunMetrics is { StopRequested: true })
        {
            throw new RunLimitStopException();
        }
    }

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
    private PreparedRequest AppendSoftReminder(IReadOnlyList<ChatMessage> messages)
    {
        var options = _options;
        if (options is null) return new PreparedRequest(messages, null, false, 0);

        var purpose = TokenBudgetScope.Purpose;
        if (!string.IsNullOrWhiteSpace(purpose)
            && !string.Equals(purpose, "turn", StringComparison.Ordinal))
        {
            return new PreparedRequest(messages, null, false, 0);
        }

        var observed = TokenBudgetScope.RunMetrics ?? TokenBudgetScope.TurnMetrics;
        if (observed is null) return new PreparedRequest(messages, null, false, 0);

        var reminders = new List<string>(3);
        var stageReminder = TryBuildStageCheckpointReminder(options, observed, out var stagePending);
        if (!string.IsNullOrWhiteSpace(stageReminder))
        {
            reminders.Add(stageReminder);
        }

        var (forceConclude, noEvidenceStreak) = EvaluateNoEvidenceConvergence(options, messages, observed);
        if (forceConclude)
        {
            reminders.Add($"[强制收口] 本轮已连续 {noEvidenceStreak} 次工具调用没有带来新证据（反复检索同一批文件/目录），且尚未输出任何结论。"
                          + "现已禁止继续调用工具：请立即基于已有证据直接输出最终答复，写清结论、依据（文件与位置）与建议；不要再检索、不要等待补充信息。");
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

        if (reminders.Count == 0) return new PreparedRequest(messages, stagePending, false, noEvidenceStreak);

        var result = new List<ChatMessage>(messages.Count + 1);
        result.AddRange(messages);
        result.Add(new ChatMessage(ChatRole.User, string.Join("\n\n", reminders)));
        return new PreparedRequest(result, stagePending, forceConclude, noEvidenceStreak);
    }

    /// <summary>
    /// 无新证据收敛判定：同一回合内尚未输出正文、未写入文件，且连续多次工具调用只重复访问已看过的目录/文件时，
    /// 返回 <c>ForceConclude=true</c>，由调用方剥离工具并要求模型直接给结论。
    /// </summary>
    /// <remarks>
    /// 判定按整段历史重算（无状态），因此上下文被裁剪/压缩后也能与当前真实历史保持一致；
    /// 判定结果本身只影响本次请求副本，不写入会话历史。已经强制收口但模型仍发起了新的工具调用时，
    /// 按单回合上限收口，由轮次入口落结论卡。
    /// </remarks>
    private (bool ForceConclude, int NoEvidenceStreak) EvaluateNoEvidenceConvergence(
        Configuration.TokenBudgetOptions options,
        IReadOnlyList<ChatMessage> messages,
        TurnMetrics observed)
    {
        EnsureConvergeScope(observed);
        var (toolCalls, streak, sawText, sawMutation) = ScanTurnProgress(messages);

        if (_convergeArmed && toolCalls > _convergeArmedToolCalls)
        {
            BreakForNoConvergence(streak);
            return (true, streak);
        }

        if (!options.NoEvidenceConvergeEnabled || sawMutation || sawText)
        {
            return (false, 0);
        }

        if (_convergeArmed) return (true, streak);

        var threshold = Math.Max(1, options.NoEvidenceConvergeCalls);
        if (streak < threshold) return (false, streak);

        _convergeArmed = true;
        _convergeArmedToolCalls = toolCalls;
        return (true, streak);
    }

    /// <summary>切换计量实例或自动续跑代次时重置无新证据收敛状态。</summary>
    private void EnsureConvergeScope(TurnMetrics observed)
    {
        if (ReferenceEquals(_convergeMetrics, observed)
            && _convergeGeneration == observed.Generation)
        {
            return;
        }

        _convergeMetrics = observed;
        _convergeGeneration = observed.Generation;
        _convergeArmed = false;
        _convergeArmedToolCalls = 0;
        _convergeBreachNotified = false;
    }

    /// <summary>
    /// 扫描最后一条 user 消息之后的回合进展：工具调用总数、连续无新证据次数、是否已输出正文、是否发生过写入。
    /// 「新证据」= 访问了本回合此前没碰过的目录/文件，或调用了写入/进度类工具；检索类调用按**目录**归并
    /// （同一目录下换文件名、换检索模式都算重复），读取类调用按**完整文件路径**记键（同目录换文件算新证据，重复读同文件不算）。
    /// </summary>
    private static (int ToolCalls, int Streak, bool SawText, bool SawMutation) ScanTurnProgress(IReadOnlyList<ChatMessage> messages)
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

        var seenDirs = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var seenFiles = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var toolCalls = 0;
        var streak = 0;
        var sawText = false;
        var sawMutation = false;

        for (var i = lastUser + 1; i < messages.Count; i++)
        {
            var message = messages[i];
            if (message.Role == ChatRole.Assistant && !string.IsNullOrWhiteSpace(message.Text))
            {
                sawText = true;
                streak = 0;
            }

            foreach (var call in message.Contents.OfType<FunctionCallContent>())
            {
                toolCalls++;
                var name = call.Name ?? string.Empty;
                if (WorkspaceMutatingTools.Contains(name))
                {
                    sawMutation = true;
                    streak = 0;
                    continue;
                }

                if (ProgressTools.Contains(name))
                {
                    streak = 0;
                    continue;
                }

                var fileScoped = FileScopedReadTools.Contains(name);
                var keys = ExtractEvidenceKeys(call.Arguments, fileScoped);
                if (keys.Count == 0)
                {
                    // 未携带路径的调用（如构建、执行脚本）可能正在产生新信息，不能算无证据
                    streak = 0;
                    continue;
                }

                var seen = fileScoped ? seenFiles : seenDirs;
                if (keys.All(seen.Contains))
                {
                    streak++;
                }
                else
                {
                    foreach (var key in keys) seen.Add(key);
                    streak = 0;
                }
            }
        }

        return (toolCalls, streak, sawText, sawMutation);
    }

    /// <summary>从工具入参里提取证据键：读取类工具按完整文件路径记键，检索类按目录归并（裸文件名保留自身作为键）。</summary>
    private static HashSet<string> ExtractEvidenceKeys(IDictionary<string, object?>? arguments, bool fileScoped)
    {
        var result = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        if (arguments is null || arguments.Count == 0) return result;

        var strings = new List<string>(4);
        foreach (var value in arguments.Values) CollectArgumentStrings(value, strings, 0);

        foreach (var text in strings)
        {
            if (string.IsNullOrEmpty(text)) continue;
            foreach (Match match in EvidencePathPattern.Matches(text))
            {
                var key = NormalizeEvidenceKey(match.Value, fileScoped);
                if (!string.IsNullOrEmpty(key)) result.Add(key);
            }
        }

        return result;
    }

    /// <summary>递归收集参数值里的字符串（兼容原始值与 JsonElement 两种载体）。</summary>
    private static void CollectArgumentStrings(object? value, List<string> sink, int depth)
    {
        if (value is null || depth > 4) return;
        switch (value)
        {
            case string text:
                sink.Add(text);
                break;
            case JsonElement element:
                switch (element.ValueKind)
                {
                    case JsonValueKind.String:
                        sink.Add(element.GetString() ?? string.Empty);
                        break;
                    case JsonValueKind.Array:
                        foreach (var item in element.EnumerateArray()) CollectArgumentStrings(item, sink, depth + 1);
                        break;
                    case JsonValueKind.Object:
                        foreach (var property in element.EnumerateObject()) CollectArgumentStrings(property.Value, sink, depth + 1);
                        break;
                }
                break;
            case IDictionary<string, object?> map:
                foreach (var item in map.Values) CollectArgumentStrings(item, sink, depth + 1);
                break;
            case System.Collections.IEnumerable list:
                foreach (var item in list) CollectArgumentStrings(item, sink, depth + 1);
                break;
        }
    }

    /// <summary>
    /// 把路径片段归一为证据键：<paramref name="fileScoped"/> 为 true 时保留完整路径（读取类工具的文件级键）；
    /// 否则归并为「目录键」——文件路径/通配路径取所在目录，目录保留自身，裸文件名按文件名归并。
    /// </summary>
    private static string NormalizeEvidenceKey(string token, bool fileScoped)
    {
        var normalized = token.Replace('\\', '/').Trim().TrimEnd('/');
        if (normalized.Length == 0) return string.Empty;
        if (fileScoped) return normalized;
        var lastSlash = normalized.LastIndexOf('/');
        var lastSegment = lastSlash >= 0 ? normalized[(lastSlash + 1)..] : normalized;
        var fileLike = lastSegment.Contains('*')
                       || Regex.IsMatch(lastSegment, @"^[^./\\][^/\\]*\.[A-Za-z0-9]{1,8}$", RegexOptions.CultureInvariant);
        return fileLike && lastSlash >= 0 ? normalized[..lastSlash] : normalized;
    }

    /// <summary>强制收口时剥离全部工具：模型无法再发起工具调用，只能直接输出文本结论。</summary>
    private static ChatOptions? StripToolsForForceConclude(ChatOptions? options, bool forceConclude)
    {
        if (!forceConclude || options?.Tools is not { Count: > 0 }) return options;
        var cloned = options.Clone();
        cloned.Tools = null;
        return cloned;
    }

    /// <summary>判断消息里是否含工具调用内容。</summary>
    private static bool ContainsToolCall(ChatMessage message)
        => message.Contents.Any(content => content is FunctionCallContent);

    /// <summary>强制收口后模型仍不收敛：按单回合上限收口（每代次只上报一次）。</summary>
    private void BreakForNoConvergence(int streak)
    {
        if (_convergeBreachNotified) return;
        _convergeBreachNotified = true;
        TokenBudgetScope.RunLimitBreaker?.Invoke(
            $"已连续 {Math.Max(1, streak)} 次工具调用没有带来新证据，强制收口后仍未给出结论");
    }

    /// <summary>本次请求的预处理结果。</summary>
    /// <param name="Messages">发给内层客户端的消息副本（可能末尾追加了提醒）。</param>
    /// <param name="StagePending">阶段提醒的待提交状态；null 表示未注入。</param>
    /// <param name="ForceConclude">本次请求是否处于强制收口（需剥离工具、要求直接给结论）。</param>
    /// <param name="NoEvidenceStreak">当前连续无新证据的工具调用次数。</param>
    private readonly record struct PreparedRequest(
        IReadOnlyList<ChatMessage> Messages,
        StageCheckpointPending? StagePending,
        bool ForceConclude,
        int NoEvidenceStreak);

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
