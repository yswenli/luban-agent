/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Infrastructure
*文件名：ToolResultBudgetChatClient
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：请求侧工具结果预算。单条超长优先全文落盘、上下文只留头尾与路径，落盘不可用时按头尾截断；
*
*      预算统一按 token 估算记账（中日韩 1 字 1 token，其余 4 字符 1 token）。
*      同一文件同一区间的重复 Read 只保留最新结果，旧结果压成一行指针。
*      旧的大结果按阈值清理为占位符；保留最近结果、失败结果与小结果，保证模型仍能定位问题、必要时重新读取。
*      本轮结果另有独立总量上限：超限时落盘项只留预览与路径、大结果换占位符、小结果换无路径占位符。
*
*****************************************************************************/

using System.Runtime.CompilerServices;
using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace LubanAgentCore.Infrastructure;

/// <summary>
/// 工具结果预算装饰器。
/// </summary>
/// <remarks>
/// <para>
/// 工具结果会随每一步工具调用不断累积，而每次往返都要重发全部历史结果，成本近似按步数平方增长。
/// 这里在请求发出前做两件事：单条超限落盘（不可用时截断）、旧结果清理。它不减少工具实际产出，只减少后续往返的重发量。
/// </para>
/// <para>
/// 清理只发生在阈值处，且每次至少释放一段可观字符数，避免频繁改动前缀导致缓存反复失效。
/// </para>
/// </remarks>
public sealed class ToolResultBudgetChatClient : IChatClient
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    /// <summary>落盘壳回写时的序列化选项：中文保持原样，不转成 <c>\uXXXX</c>。</summary>
    private static readonly JsonSerializerOptions SpillJsonOptions = new(JsonSerializerDefaults.Web)
    {
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping
    };

    /// <summary>当前轮压总量时，已落盘结果保留的预览字符数。</summary>
    private const int CurrentTurnSpillPreviewChars = 1_000;

    /// <summary>
    /// 当前轮受保护结果在硬上限仍被突破时降级为头尾截断，保留的头/尾字符数。
    /// 必须远小于单条上限，否则替换文本比原文还长，压缩不生效。
    /// </summary>
    private const int ProtectedResultHeadChars = 1_000;

    /// <summary>当前轮受保护结果降级时保留的尾部字符数（常含错误收尾）。</summary>
    private const int ProtectedResultTailChars = 500;

    /// <summary>
    /// 文本结果的失败标记兜底匹配：容忍字段名大小写与冒号两侧空格。
    /// </summary>
    private static readonly Regex FailureFlagPattern = new(
        "\"(isSuccess|success)\"\\s*:\\s*false|\"(userCancelled|stopped|canceled)\"\\s*:\\s*true",
        RegexOptions.IgnoreCase | RegexOptions.NonBacktracking | RegexOptions.CultureInvariant);

    private readonly IChatClient _inner;
    private readonly TokenBudgetOptions _options;
    private readonly Func<string?>? _workspaceRoot;
    private readonly Func<CancellationToken, ValueTask<ContextBudget?>>? _sessionBudget;

    /// <summary>落盘根目录解析失败只提示一次，避免每个请求刷日志。</summary>
    private static int _spillRootWarned;

    /// <summary>
    /// 创建工具结果预算装饰器。
    /// </summary>
    /// <param name="inner">被包装的聊天客户端。</param>
    /// <param name="options">预算配置。</param>
    /// <param name="workspaceRoot">会话工作区根目录提供器；返回空表示不落盘，超限结果退回头尾截断。</param>
    /// <param name="sessionBudget">会话生效上下文预算提供器（token 口径）；返回 null 时退回固定配置值。</param>
    public ToolResultBudgetChatClient(
        IChatClient inner,
        TokenBudgetOptions options,
        Func<string?>? workspaceRoot = null,
        Func<CancellationToken, ValueTask<ContextBudget?>>? sessionBudget = null)
    {
        _inner = inner ?? throw new ArgumentNullException(nameof(inner));
        _options = options ?? throw new ArgumentNullException(nameof(options));
        _workspaceRoot = workspaceRoot;
        _sessionBudget = sessionBudget;
    }

    /// <inheritdoc />
    public async Task<ChatResponse> GetResponseAsync(
        IEnumerable<ChatMessage> messages,
        ChatOptions? options = null,
        CancellationToken cancellationToken = default)
    {
        var sessionBudget = await ResolveSessionBudgetAsync(cancellationToken).ConfigureAwait(false);
        return await _inner.GetResponseAsync(Transform(messages, sessionBudget), options, cancellationToken).ConfigureAwait(false);
    }

    /// <inheritdoc />
    public async IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(
        IEnumerable<ChatMessage> messages,
        ChatOptions? options = null,
        [EnumeratorCancellation] CancellationToken cancellationToken = default)
    {
        var sessionBudget = await ResolveSessionBudgetAsync(cancellationToken).ConfigureAwait(false);
        await foreach (var update in _inner.GetStreamingResponseAsync(Transform(messages, sessionBudget), options, cancellationToken).ConfigureAwait(false))
        {
            yield return update;
        }
    }

    /// <summary>解析会话生效上下文预算；未注入或解析失败时返回 null（退回固定配置值）。</summary>
    private async ValueTask<ContextBudget?> ResolveSessionBudgetAsync(CancellationToken ct)
    {
        if (_sessionBudget is null) return null;
        try
        {
            return await _sessionBudget(ct).ConfigureAwait(false);
        }
        catch (OperationCanceledException)
        {
            throw;
        }
        catch
        {
            return null;
        }
    }

    /// <inheritdoc />
    public object? GetService(Type serviceType, object? serviceKey = null)
        => _inner.GetService(serviceType, serviceKey);

    /// <inheritdoc />
    public void Dispose() => _inner.Dispose();

    /// <summary>
    /// 执行截断与清理；没有工具结果时原样返回。
    /// </summary>
    /// <param name="source">待发送消息。</param>
    /// <param name="sessionBudget">会话生效上下文预算（token 口径）；null 表示退回固定配置值。</param>
    private IReadOnlyList<ChatMessage> Transform(IEnumerable<ChatMessage> source, ContextBudget? sessionBudget)
    {
        var messages = source as IReadOnlyList<ChatMessage> ?? source.ToList();
        // 每次请求都先清零裁剪统计：外层审计据此记录本次请求是否触发裁剪/释放量（trimEvents/trimFreedTokens）
        var turnState = TokenBudgetScope.TurnMetrics;
        if (turnState is not null) turnState.LastTrim = ToolTrimStats.None;
        if (!_options.Enabled || messages.Count == 0) return messages;

        // 参数预算：Write/Edit 的正文放在 assistant 的 FunctionCallContent.Arguments 里，
        // 结果预算（只看 ChatRole.Tool）管不到它。一次 Write 2.4 万字符，后续每次请求都要重发约 1 万 token。
        if (_options.ToolArgumentBudgetEnabled) messages = ShrinkToolCallArguments(messages);

        if (!_options.ToolResultBudgetEnabled) return messages;

        var callInfo = BuildCallInfoMap(messages);
        var results = new List<BudgetedToolResult>();

        for (var i = 0; i < messages.Count; i++)
        {
            if (messages[i].Role != ChatRole.Tool) continue;

            for (var contentIndex = 0; contentIndex < messages[i].Contents.Count; contentIndex++)
            {
                if (messages[i].Contents[contentIndex] is not FunctionResultContent functionResult) continue;
                // 计量与截断只看 payload（data）正文：整段 JSON 里的引号/换行/反斜杠转义
                // 会让长度虚增（极端文件可达 1.5 倍），按原文计量会把正常结果误判成超长。
                // 失败判定仍用原文，因为 isSuccess/userCancelled 在 JSON 壳上。
                var text = GetDisplayText(functionResult.Result);
                var rawText = GetRawText(functionResult.Result);
                results.Add(new BudgetedToolResult(
                    i,
                    contentIndex,
                    functionResult.CallId,
                    text,
                    rawText,
                    IsFailure(functionResult, rawText),
                    NameOf(functionResult, callInfo),
                    ReadKeyOf(functionResult.CallId, callInfo),
                    EstimateTokens(text)));
            }
        }

        if (results.Count == 0) return messages;

        // 预算必须按「每条工具结果」记账：同一批工具调用会被框架放进同一条 tool 消息，
        // 若按消息整体截断，一次替换会写到该消息的每个结果上，导致多个不同结果变成同一份合并文本。
        var replacements = new Dictionary<(int MessageIndex, int ContentIndex), string>();
        var touchedMessages = new HashSet<int>();
        /** 本次 Transform 所有替换累计释放的 token（估算），供审计记录 trimFreedTokens。 */
        var freedTokens = 0;

        // 记录已成功落盘的结果：本轮回写时可直接改写成更短的「预览 + 路径」。
        var spilledResults = new Dictionary<(int MessageIndex, int ContentIndex), ToolResultSpillResult>();

        // 预算统一按 token 估算记账（中日韩 1 字 1 token，其余 4 字符 1 token）：
        // 字符数只用于截断时的切片长度，不再作为预算阈值，避免中文与代码/JSON 被同一阈值误伤。
        int Replace(BudgetedToolResult result, string replacement)
        {
            var delta = EstimateTokens(replacement) - EstimateTokens(CurrentText(result, replacements));
            if (delta < 0) freedTokens += -delta;
            replacements[result.Key] = replacement;
            touchedMessages.Add(result.MessageIndex);
            return delta;
        }

        int TotalTokens()
        {
            var sum = 0;
            foreach (var result in results)
            {
                sum += EstimateTokens(CurrentText(result, replacements));
            }

            return sum;
        }

        // 0) 同一文件同一区间的重复 Read：只保留最新结果，旧结果压成一行指针，
        //    避免模型重读同一页时新旧结果重复占用预算、互相挤占后被压成占位符。
        var latestByReadKey = new Dictionary<string, (int MessageIndex, int ContentIndex)>(StringComparer.OrdinalIgnoreCase);
        foreach (var result in results)
        {
            if (result.ReadKey is not null && !result.Failed)
            {
                latestByReadKey[result.ReadKey] = result.Key;
            }
        }

        var superseded = new HashSet<(int MessageIndex, int ContentIndex)>();
        foreach (var result in results)
        {
            if (result.ReadKey is null || result.Failed) continue;
            if (latestByReadKey[result.ReadKey] == result.Key) continue;
            Replace(result, $"[上下文预算：同一文件的较早读取结果已被后续读取取代（{result.ToolName}），以最新读取结果为准。]");
            superseded.Add(result.Key);
        }

        var total = TotalTokens();

        // 阈值口径说明：会话上下文预算（模型窗口/档位/压缩阈值）全部是 token 数，
        // 这里用同一口径的 EstimateTokens 记账后按百分比派生，不能用字符长度去比窗口数。
        var maxTokens = Math.Max(200, _options.ToolResultMaxTokens);
        var headChars = Math.Max(0, _options.ToolResultHeadChars);
        var tailChars = Math.Max(0, _options.ToolResultTailChars);
        var spillStore = CreateSpillStore();
        var spillThreshold = Math.Max(0, _options.ToolResultSpillThresholdTokens);
        var trigger = Math.Max(maxTokens, _options.ToolResultTriggerTokens);
        var currentTurnMax = _options.ToolResultCurrentTurnMaxTokens;

        // 生效的“会话压缩阈值”：优先用会话上下文预算；预算解析不到（作用域缺失/尚未落库）时
        // 不再直接退回固定的 60k/32k 收紧口径，而是按兜底窗口派生（未知应放宽，见 TokenBudgetOptions 注释）。
        var effectiveThreshold = 0;
        if (sessionBudget is { Threshold: > 0 } budget)
        {
            effectiveThreshold = budget.Threshold;
        }
        else if (_options.ToolResultUnknownBudgetWindowTokens > 0)
        {
            effectiveThreshold = ResolveUnknownBudgetThreshold(_options.ToolResultUnknownBudgetWindowTokens);
        }

        if (effectiveThreshold > 0)
        {
            // 压缩阈值已是 min(选中档位, 窗口-留白) 的 token 数
            var threshold = effectiveThreshold;
            if (_options.ToolResultCurrentTurnPercent > 0)
            {
                var percent = Math.Clamp(_options.ToolResultCurrentTurnPercent, 1, 100);
                var raw = (int)Math.Min(int.MaxValue, (long)threshold * percent / 100);
                var floor = Math.Max(0, _options.ToolResultCurrentTurnMinTokens);
                var ceiling = Math.Max(floor, _options.ToolResultCurrentTurnCeilingTokens);
                // 动态上限不能超过会话自身可用预算
                currentTurnMax = Math.Min(Math.Clamp(raw, floor, ceiling), threshold);
                // 小窗口下单条上限/落盘线不应高于本轮总上限，否则单条就吃光整轮预算
                if (currentTurnMax > 0)
                {
                    maxTokens = Math.Min(maxTokens, currentTurnMax);
                    spillThreshold = Math.Min(spillThreshold, maxTokens);
                }
            }

            if (_options.ToolResultTriggerPercent > 0)
            {
                var percent = Math.Clamp(_options.ToolResultTriggerPercent, 1, 100);
                var raw = (int)Math.Min(int.MaxValue, (long)threshold * percent / 100);
                trigger = Math.Max(maxTokens, raw);
            }
        }

        // 总量触发线不应低于本轮硬上限，否则本轮结果会先被历史清理规则改写
        if (currentTurnMax > 0)
        {
            trigger = Math.Max(trigger, currentTurnMax);
        }

        // 1) 单条结果超限：优先落盘，只留头尾 + 路径；落盘不可用时退回头尾截断。
        //    失败结果同样处理——全文已落盘，头尾 + 路径足以保留错误上下文；此前失败结果永不截断，
        //    长任务反复失败会无限累积。
        foreach (var result in results)
        {
            if (superseded.Contains(result.Key)) continue;
            // 落盘触发线只看 ToolResultSpillThresholdTokens（通常小于单条上限），
            // 不能挂在 ToolResultMaxTokens 上，否则阈值更小的配置永远不会落盘。
            if (spillStore is not null && result.Tokens > spillThreshold)
            {
                var spilled = spillStore.TrySpill(result.CallId, result.Text);
                if (spilled is not null)
                {
                    var spilledText = BuildSpilledReplacement(
                        result.RawText, spilled, _options.ToolResultSpillHeadChars, _options.ToolResultSpillTailChars);
                    total += Replace(result, spilledText);
                    spilledResults[result.Key] = spilled;
                    continue;
                }
            }

            if (result.Tokens <= maxTokens) continue;

            var truncated = BuildTruncatedReplacement(result.Text, headChars, tailChars);
            // 头尾按字符切片、上限按 token 记账：配置的头尾长度可能大于该文本可释放额度，
            // 非净收益的替换保持原样，避免截断反而把结果变长。
            if (EstimateTokens(truncated) >= result.Tokens) continue;
            total += Replace(result, truncated);
        }

        // 2) 总量超阈值：从最旧的大结果开始清理，保留本轮结果、最近 N 条、失败与小结果。
        var clearAtLeast = Math.Max(0, _options.ToolResultClearAtLeastTokens);
        var keepRecent = Math.Max(1, _options.ToolResultKeepRecent);
        var keepCurrentTurn = Math.Max(0, _options.ToolResultKeepCurrentTurn);
        var keepSmall = Math.Max(0, _options.ToolResultKeepSmallTokens);

        // 最后一条用户消息的位置：之后的结果都属于「本轮」，是模型当前的推理依据。
        var lastUser = -1;
        for (var i = messages.Count - 1; i >= 0; i--)
        {
            if (messages[i].Role == ChatRole.User)
            {
                lastUser = i;
                break;
            }
        }

        if (total > trigger)
        {
            // 本轮（最后一条用户消息之后）的结果是模型当前的推理依据：
            // 同一轮并发读 5–8 个文件时，只保护「最近 3 条」会把本轮较早的结果清掉，
            // 模型不得不重读，比多留几条更贵。按 12 条上限保护，超出才开始清最早的。
            var protectedResults = new HashSet<(int MessageIndex, int ContentIndex)>();
            // 没有 user 消息（历史重建等场景）时按"最近 N 条"处理，否则会把全部结果都保护起来、
            // 清理彻底失效。
            if (keepCurrentTurn > 0 && lastUser >= 0)
            {
                foreach (var result in results.Where(r => r.MessageIndex > lastUser).TakeLast(keepCurrentTurn))
                {
                    protectedResults.Add(result.Key);
                }
            }
            foreach (var result in results.TakeLast(keepRecent))
            {
                protectedResults.Add(result.Key);
            }

            // 先规划、后一次性应用：满足最小释放比例才真正改写，避免「只裁几条、把大段前缀缓存废掉」。
            // 清理顺序分两趟：先清「上一轮及更早」的结果（回合边界，前缀本来就变了，改写不额外损失缓存）；
            // 历史清完仍超线才动本轮结果——本轮结果被改写会让后续每次往返重发新前缀，是长回合最大的隐形开销。
            var cleanupOrder = _options.ToolResultTrimOldestFirst ? results : Enumerable.Reverse(results);
            var planned = new List<(BudgetedToolResult Result, string Placeholder)>();
            var plannedKeys = new HashSet<(int MessageIndex, int ContentIndex)>();
            var plannedFreed = 0;
            for (var pass = 0; pass < 2; pass++)
            {
                // 第二趟（本轮结果）只在历史清完仍超线时才允许：历史已压到线下就不再动本轮
                if (pass == 1 && total - plannedFreed <= trigger) break;
                var allowCurrentTurn = pass == 1;

                foreach (var result in cleanupOrder)
                {
                    if (total - plannedFreed <= trigger && plannedFreed >= clearAtLeast) break;
                    if (protectedResults.Contains(result.Key) || result.Failed) continue;
                    if (superseded.Contains(result.Key)) continue;
                    if (result.Tokens < keepSmall) continue;
                    if (replacements.ContainsKey(result.Key)) continue;
                    if (!allowCurrentTurn && lastUser >= 0 && result.MessageIndex > lastUser) continue;
                    if (!plannedKeys.Add(result.Key)) continue;

                    var placeholder = $"[上下文预算：已清理 {result.ToolName} 的旧结果，原始 {result.Tokens:N0} tokens；如仍需要，请重新调用该工具。]";
                    var before = EstimateTokens(CurrentText(result, replacements));
                    // 替换没有净收益（占位符不比原文短）时跳过，避免把总量算小
                    if (EstimateTokens(placeholder) >= before) continue;
                    planned.Add((result, placeholder));
                    plannedFreed += before;
                }
            }

            // 触发线的固定比例作为最小释放门槛（宿主配置 25）：释放量不够就本次不裁，等累积到值得打断一次缓存再裁
            var minReleasePercent = Math.Clamp(_options.ToolResultTrimMinReleasePercent, 0, 100);
            var minRelease = minReleasePercent > 0
                ? (int)Math.Min(int.MaxValue, (long)trigger * minReleasePercent / 100)
                : 0;
            if (plannedFreed >= minRelease)
            {
                foreach (var (result, placeholder) in planned)
                {
                    total += Replace(result, placeholder);
                }
            }
        }

        // 3) 当前轮硬上限：独立于 ToolResultTriggerTokens，阈值很高时也必须生效。
        //    历史清理看的是总量阈值，单轮并发读几十个文件足以把上下文顶爆；
        //    本轮结果也不能像旧结果那样一律清空：先换占位符/短预览，最后才把受保护的最近结果降级为头尾截断。
        if (currentTurnMax > 0)
        {
            var turnResults = lastUser >= 0
                ? results.Where(r => r.MessageIndex > lastUser).ToList()
                : results.ToList();
            var turnTotal = 0;
            foreach (var result in turnResults)
            {
                turnTotal += EstimateTokens(CurrentText(result, replacements));
            }

            if (turnTotal > currentTurnMax)
            {
                // 只压到刚好不超限会让下一步又立刻超限，每次都重写本轮尾部、前缀缓存反复失效；
                // 因此设水位线（上限的 ToolResultCurrentTurnTargetPercent%，默认 60），批量压到位再停手。
                var targetPercent = Math.Clamp(_options.ToolResultCurrentTurnTargetPercent, 1, 100);
                var turnTarget = Math.Max(1, (int)((long)currentTurnMax * targetPercent / 100));

                // 最近 KeepCurrentTurn 条仍受保护；但硬上限优先，保护条数 ≥ 本轮条数时也不整条丢弃，
                // 而是在压完其他结果后降级为头尾截断，模型至少还能看到本轮证据。
                var protect = Math.Min(keepCurrentTurn, turnResults.Count);
                var candidates = turnResults.Take(turnResults.Count - protect).ToList();
                var protectedResults = turnResults.Skip(turnResults.Count - protect).ToList();
                var protectedKeys = protectedResults.Select(r => r.Key).ToHashSet();

                // 从最新朝最旧压：改动尽量贴近本轮末尾，稳定前缀保持不变，缓存命中最大。
                // 成功候选先压到水位线；失败结果（错误上下文）与受保护的最近结果只在硬上限仍被突破时才动，
                // 受保护结果只降级为小头尾、不整条省略；唯一例外是已落盘结果——它在本轮改写成
                // 更短的预览 + 路径（路径可补读全文），同样保留证据。
                var successCandidates = candidates.Where(r => !r.Failed).Reverse().ToList();
                var lastResort = candidates.Where(r => r.Failed).Reverse()
                    .Concat(protectedResults.Where(r => !r.Failed).Reverse())
                    .Concat(protectedResults.Where(r => r.Failed).Reverse())
                    .ToList();

                // 先规划、后一次性应用：与总量清理共用「最小释放比例」守卫。
                // 否则每次只压掉刚好超线的少量结果，下一步又超线，形成每步改写前缀的挤牙膏循环。
                var planned = new List<(BudgetedToolResult Result, string Replacement)>();
                var plannedKeys = new HashSet<(int MessageIndex, int ContentIndex)>();
                var plannedFreed = 0;

                void Plan(BudgetedToolResult result, bool isProtected)
                {
                    if (superseded.Contains(result.Key) || !plannedKeys.Add(result.Key)) return;
                    var current = CurrentText(result, replacements);
                    string replacement;
                    if (spilledResults.TryGetValue(result.Key, out var spill))
                    {
                        replacement = BuildSpilledReplacement(result.RawText, spill, CurrentTurnSpillPreviewChars, 0);
                    }
                    else if (isProtected)
                    {
                        // 受保护的最近结果：只压成小头尾截断，不整条省略。
                        replacement = BuildTruncatedReplacement(
                            result.Text, ProtectedResultHeadChars, ProtectedResultTailChars);
                    }
                    else
                    {
                        replacement = BuildCurrentTurnPlaceholder(result, keepSmall);
                    }

                    // 替换没有净收益（例如小结果本身就更短、头尾长度接近正文）时保持原样。
                    var delta = EstimateTokens(replacement) - EstimateTokens(current);
                    if (delta >= 0) return;

                    planned.Add((result, replacement));
                    turnTotal += delta;
                    plannedFreed += -delta;
                }

                foreach (var result in successCandidates)
                {
                    if (turnTotal <= turnTarget) break;
                    Plan(result, isProtected: false);
                }

                foreach (var result in lastResort)
                {
                    if (turnTotal <= currentTurnMax) break;
                    Plan(result, isProtected: protectedKeys.Contains(result.Key));
                }

                var minReleasePercent = Math.Clamp(_options.ToolResultTrimMinReleasePercent, 0, 100);
                var minRelease = minReleasePercent > 0
                    ? (int)Math.Min(int.MaxValue, (long)currentTurnMax * minReleasePercent / 100)
                    : 0;
                // 真实会话压缩阈值才是硬线：currentTurnMax 只是本轮软上限，有会话预算时可容忍暂时略超，
                // 等累计到能一次性释放够多再改写前缀；只有逼近会话阈值时才必须立即压。
                var hardCap = effectiveThreshold > 0 ? effectiveThreshold : currentTurnMax;
                if (planned.Count > 0 && (plannedFreed >= minRelease || turnTotal > hardCap))
                {
                    foreach (var (result, replacement) in planned)
                    {
                        total += Replace(result, replacement);
                    }
                }
            }
        }

        if (turnState is not null)
        {
            turnState.LastTrim = replacements.Count == 0
                ? ToolTrimStats.None
                : new ToolTrimStats(replacements.Count, freedTokens);
        }

        if (replacements.Count == 0) return messages;

        var rebuilt = new List<ChatMessage>(messages.Count);
        for (var i = 0; i < messages.Count; i++)
        {
            if (!touchedMessages.Contains(i))
            {
                rebuilt.Add(messages[i]);
                continue;
            }

            var contents = new List<AIContent>(messages[i].Contents.Count);
            for (var contentIndex = 0; contentIndex < messages[i].Contents.Count; contentIndex++)
            {
                var content = messages[i].Contents[contentIndex];
                contents.Add(content is FunctionResultContent functionResult
                    && replacements.TryGetValue((i, contentIndex), out var replacement)
                        ? new FunctionResultContent(functionResult.CallId, replacement)
                        : content);
            }

            rebuilt.Add(new ChatMessage(messages[i].Role, contents)
            {
                AuthorName = messages[i].AuthorName,
                MessageId = messages[i].MessageId,
                CreatedAt = messages[i].CreatedAt,
                AdditionalProperties = messages[i].AdditionalProperties
            });
        }

        return rebuilt;
    }

    /// <summary>
    /// 预算未知时按兜底窗口派生压缩阈值：与 <see cref="CompactionOptions"/> 默认口径一致
    /// （窗口 15% 留白、下限 16000 token、留白最多占窗口一半）。
    /// </summary>
    internal static int ResolveUnknownBudgetThreshold(int windowTokens)
    {
        var buffer = (int)Math.Max((long)windowTokens * 15 / 100, 16_000);
        buffer = Math.Min(buffer, Math.Max(1, windowTokens / 2));
        return Math.Max(1, windowTokens - buffer);
    }

    /// <summary>参数预算只处理「会写入大段正文」的工具。</summary>
    private static readonly string[] ShrinkableToolNames = ["Write", "Edit", "MultiEdit", "BatchEdit"];

    /// <summary>参数预算只处理正文类参数（<c>old_string</c> 承担定位语义，不压）。</summary>
    private static readonly string[] ShrinkableArgumentNames = ["content", "new_string", "newString"];

    /// <summary>
    /// 压缩已执行成功的写文件工具调用参数：把正文换成「已写入 + 路径 + 长度」的占位符。
    /// </summary>
    /// <param name="messages">待发送消息。</param>
    /// <returns>压缩后的消息列表；没有可压缩项时原样返回。</returns>
    /// <remarks>
    /// <para>
    /// 工具结果有预算，但「模型自己发出的参数」没有：Write 的整篇正文会随 assistant 消息留在上下文里，
    /// 写完之后每一次请求都重新计费（实测单次 2.4 万字符 ≈ 每次多 1 万 token）。
    /// </para>
    /// <para>
    /// 只压<b>已成功</b>的调用：失败时正文正是模型对照排错的依据。正文已在磁盘上，占位符保留路径，
    /// 需要回看时用 Read 即可，信息没有真正丢失。
    /// </para>
    /// </remarks>
    private IReadOnlyList<ChatMessage> ShrinkToolCallArguments(IReadOnlyList<ChatMessage> messages)
    {
        if (_options.ToolArgumentKeepChars <= 0) return messages;

        // 先收集「已有非失败结果」的调用：只有它们的内容确定已落到磁盘
        var completed = new HashSet<string>(StringComparer.Ordinal);
        foreach (var message in messages)
        {
            foreach (var result in message.Contents.OfType<FunctionResultContent>())
            {
                if (string.IsNullOrEmpty(result.CallId)) continue;
                if (!IsFailure(result, GetRawText(result.Result))) completed.Add(result.CallId);
            }
        }

        if (completed.Count == 0) return messages;

        var plan = new Dictionary<(int MessageIndex, int ContentIndex), IDictionary<string, object?>>();
        for (var i = 0; i < messages.Count; i++)
        {
            var contents = messages[i].Contents;
            for (var c = 0; c < contents.Count; c++)
            {
                if (contents[c] is not FunctionCallContent call) continue;
                if (call.CallId is not { Length: > 0 } callId || !completed.Contains(callId)) continue;
                if (TryBuildShrunkArguments(call, out var shrunk)) plan[(i, c)] = shrunk;
            }
        }

        if (plan.Count == 0) return messages;

        var rebuilt = new List<ChatMessage>(messages.Count);
        for (var i = 0; i < messages.Count; i++)
        {
            var message = messages[i];
            List<AIContent>? contents = null;
            for (var c = 0; c < message.Contents.Count; c++)
            {
                if (!plan.TryGetValue((i, c), out var shrunk)) continue;
                var call = (FunctionCallContent)message.Contents[c];
                contents ??= new List<AIContent>(message.Contents);
                contents[c] = new FunctionCallContent(call.CallId, call.Name, shrunk);
            }

            rebuilt.Add(contents is null
                ? message
                : new ChatMessage(message.Role, contents)
                {
                    AuthorName = message.AuthorName,
                    MessageId = message.MessageId,
                    CreatedAt = message.CreatedAt,
                    AdditionalProperties = message.AdditionalProperties
                });
        }

        return rebuilt;
    }

    /// <summary>
    /// 尝试构造压缩后的参数表。
    /// </summary>
    /// <param name="call">工具调用。</param>
    /// <param name="shrunk">压缩后的参数表；无净收益时为 null。</param>
    /// <returns>是否产生压缩。</returns>
    private bool TryBuildShrunkArguments(FunctionCallContent call, out IDictionary<string, object?> shrunk)
    {
        shrunk = null!;

        if (call.Arguments is not { Count: > 0 } arguments) return false;
        if (!ShrinkableToolNames.Contains(call.Name, StringComparer.OrdinalIgnoreCase)) return false;

        var path = GetArgumentString(arguments, "path");
        IDictionary<string, object?>? copy = null;

        foreach (var pair in arguments)
        {
            if (!ShrinkableArgumentNames.Contains(pair.Key, StringComparer.OrdinalIgnoreCase)) continue;
            if (!TryGetStringValue(pair.Value, out var text)) continue;
            if (text.Length < _options.ToolArgumentKeepChars) continue;

            var placeholder = BuildArgumentPlaceholder(path, text.Length);
            if (EstimateTokens(text) - EstimateTokens(placeholder) < _options.ToolArgumentMinSaveTokens) continue;

            copy ??= new Dictionary<string, object?>(arguments, StringComparer.Ordinal);
            copy[pair.Key] = placeholder;
        }

        // 数组型参数：MultiEdit/BatchEdit 的正文在 edits[].newString 里，只看顶层字符串会漏掉它们，
        // 于是这两个工具「写完就忘」从未真正生效。
        foreach (var pair in arguments)
        {
            if (!TryShrinkNestedArray(pair.Value, path, out var rewritten)) continue;
            copy ??= new Dictionary<string, object?>(arguments, StringComparer.Ordinal);
            copy[pair.Key] = rewritten;
        }

        if (copy is null) return false;

        shrunk = copy;
        return true;
    }

    /// <summary>嵌套在数组元素里的正文类字段（编辑操作的 <c>newString</c>）。</summary>
    private static readonly string[] ShrinkableNestedArgumentNames = ["newString", "new_string", "content"];

    /// <summary>
    /// 尝试压缩数组型参数里各元素的正文（<c>edits[].newString</c>）。
    /// </summary>
    /// <param name="value">参数值，通常是 <see cref="JsonElement"/> 的数组。</param>
    /// <param name="defaultPath">同一次调用的顶层路径（MultiEdit）；BatchEdit 逐元素取自己的 path。</param>
    /// <param name="rewritten">重写后的元素列表；无可压缩项时为 null。</param>
    /// <returns>是否产生压缩。</returns>
    /// <remarks>
    /// 只处理「基本类型字段」构成的对象数组（编辑操作正是这种形状）。遇到嵌套对象/数组时整体放弃，
    /// 不做半转换——宁可少省 token，也不能把参数改成语义不同的形状。
    /// </remarks>
    private bool TryShrinkNestedArray(object? value, string? defaultPath, out object? rewritten)
    {
        rewritten = null;
        if (value is not JsonElement { ValueKind: JsonValueKind.Array } array) return false;

        List<Dictionary<string, object?>>? items = null;
        var changed = false;

        foreach (var element in array.EnumerateArray())
        {
            if (element.ValueKind != JsonValueKind.Object) return false;

            var item = MaterializeObject(element);
            if (item is null) return false;

            var itemPath = FindString(item, "path") ?? defaultPath;
            foreach (var name in ShrinkableNestedArgumentNames)
            {
                var key = item.Keys.FirstOrDefault(k => string.Equals(k, name, StringComparison.OrdinalIgnoreCase));
                if (key is null || !TryGetStringValue(item[key], out var text)) continue;
                if (text.Length < _options.ToolArgumentKeepChars) continue;

                var placeholder = BuildArgumentPlaceholder(itemPath, text.Length);
                if (EstimateTokens(text) - EstimateTokens(placeholder) < _options.ToolArgumentMinSaveTokens) continue;

                item[key] = placeholder;
                changed = true;
            }

            (items ??= new List<Dictionary<string, object?>>(array.GetArrayLength())).Add(item);
        }

        if (!changed) return false;

        rewritten = items;
        return true;
    }

    /// <summary>把 JSON 对象元素转成可重新序列化的字典；含嵌套对象/数组时返回 null（放弃压缩）。</summary>
    private static Dictionary<string, object?>? MaterializeObject(JsonElement element)
    {
        var result = new Dictionary<string, object?>(StringComparer.Ordinal);
        foreach (var property in element.EnumerateObject())
        {
            object? simplified;
            switch (property.Value.ValueKind)
            {
                case JsonValueKind.String:
                    simplified = property.Value.GetString();
                    break;
                case JsonValueKind.True:
                    simplified = true;
                    break;
                case JsonValueKind.False:
                    simplified = false;
                    break;
                case JsonValueKind.Null:
                    simplified = null;
                    break;
                case JsonValueKind.Number:
                    simplified = property.Value.TryGetInt64(out var integer) ? integer : property.Value.GetDouble();
                    break;
                default:
                    return null;
            }

            result[property.Name] = simplified;
        }

        return result;
    }

    /// <summary>按字段名读字符串值（大小写不敏感）。</summary>
    private static string? FindString(Dictionary<string, object?> item, string name)
    {
        var key = item.Keys.FirstOrDefault(k => string.Equals(k, name, StringComparison.OrdinalIgnoreCase));
        return key is not null && TryGetStringValue(item[key], out var text) ? text : null;
    }

    /// <summary>
    /// 生成参数占位符：保留「写到哪、写了多长」两个模型复述任务时需要的锚点。
    /// </summary>
    /// <param name="path">同一次调用里的目标路径；取不到时用通用措辞。</param>
    /// <param name="chars">被省略的正文长度（字符）。</param>
    private static string BuildArgumentPlaceholder(string? path, int chars)
        => string.IsNullOrWhiteSpace(path)
            ? $"[参数预算：正文 {chars:N0} 字符已随调用写入，已从上下文省略；需要回看请用 Read 读取目标文件。]"
            : $"[参数预算：正文 {chars:N0} 字符已写入 {path}，已从上下文省略；需要回看请用 Read 读取该文件。]";

    /// <summary>把参数值解释为字符串；只处理字符串与 JSON 字符串，其它类型一律不动。</summary>
    private static bool TryGetStringValue(object? value, out string text)
    {
        switch (value)
        {
            case string s:
                text = s;
                return true;
            case JsonElement { ValueKind: JsonValueKind.String } element:
                text = element.GetString() ?? string.Empty;
                return true;
            default:
                text = string.Empty;
                return false;
        }
    }

    /// <summary>单个工具结果的预算条目。</summary>
    /// <param name="MessageIndex">所在消息下标。</param>
    /// <param name="ContentIndex">在消息内容中的下标。</param>
    /// <param name="CallId">工具调用标识（落盘文件名前缀）。</param>
    /// <param name="Text">结果正文（用于计量与截断）。</param>
    /// <param name="RawText">结果原始文本（识别 JSON 壳）。</param>
    /// <param name="Failed">是否失败/取消（失败结果不参与旧结果清理）。</param>
    /// <param name="ToolName">工具名（清理占位符展示用）。</param>
    /// <param name="ReadKey">Read 的「路径 + offset + limit」定位键；非 Read 或参数缺失时为 null。</param>
    /// <param name="Tokens">结果正文的估算 token 数。</param>
    private readonly record struct BudgetedToolResult(
        int MessageIndex,
        int ContentIndex,
        string? CallId,
        string Text,
        string RawText,
        bool Failed,
        string ToolName,
        string? ReadKey,
        int Tokens)
    {
        /// <summary>结果在消息内的唯一定位键。</summary>
        public (int MessageIndex, int ContentIndex) Key => (MessageIndex, ContentIndex);
    }

    /// <summary>取该结果当前实际写进上下文的文本（已被替换过的取替换值）。</summary>
    private static string CurrentText(
        BudgetedToolResult result,
        Dictionary<(int MessageIndex, int ContentIndex), string> replacements)
        => replacements.TryGetValue(result.Key, out var replacement) ? replacement : result.Text;

    /// <summary>按与上下文压缩一致的口径估算 token 数。</summary>
    private static int EstimateTokens(string? text) => ContextCompactor.EstimateTokens(text);

    /// <summary>
    /// 当前轮超限时的占位符：失败结果保留失败语义；小结果给无路径提示，重读成本低于占位提示。
    /// 带上工具名与原始 token 数，模型才知道该重新调用哪个工具。
    /// </summary>
    private static string BuildCurrentTurnPlaceholder(BudgetedToolResult result, int keepSmallTokens)
    {
        var tokens = result.Tokens.ToString("N0");
        if (result.Failed)
        {
            return $"[上下文预算：本轮失败的工具结果已省略（{result.ToolName}，原始 {tokens} tokens）；如需错误详情，请重新调用该工具。]";
        }

        return result.Tokens < keepSmallTokens
            ? $"[上下文预算：本轮工具结果内容较小、已省略（{result.ToolName}，原始 {tokens} tokens）。]"
            : $"[上下文预算：本轮工具结果已省略（{result.ToolName}，原始 {tokens} tokens）；如需内容，请重新调用该工具。]";
    }

    /// <summary>
    /// 生成「头 + 截断提示 + 尾」的内联替换文本。
    /// </summary>
    /// <param name="text">结果正文。</param>
    /// <param name="headChars">保留的头部字符数；超过正文长度时按正文夹取。</param>
    /// <param name="tailChars">保留的尾部字符数；超过剩余正文长度时按剩余长度夹取。</param>
    private static string BuildTruncatedReplacement(string text, int headChars, int tailChars)
    {
        // 调用方传来的头尾长度按单条上限夹取，可能超过本条正文（受保护短结果走这里），
        // 必须先按文本长度夹取，否则 AsSpan 越界直接抛异常、整次请求失败。
        headChars = Math.Clamp(headChars, 0, text.Length);
        tailChars = Math.Clamp(tailChars, 0, text.Length - headChars);
        var omitted = text.Length - headChars - tailChars;
        var builder = new StringBuilder(headChars + tailChars + 200);
        builder.Append(text.AsSpan(0, headChars));
        builder.Append("\n\n[... 已截断 ")
            .Append(omitted.ToString("N0"))
            .Append(" 字符，原始 ")
            .Append(text.Length.ToString("N0"))
            .Append(" 字符；如需后续内容，请用 offset/limit 分页读取或重新调用该工具 ...]\n\n");
        if (tailChars > 0) builder.Append(text.AsSpan(text.Length - tailChars));
        return builder.ToString();
    }

    /// <summary>工具调用信息：工具名与 Read 的重复读取定位键。</summary>
    /// <param name="Name">工具名。</param>
    /// <param name="ReadKey">Read 的「路径 + offset + limit」键；非 Read 或参数缺失时为 null。</param>
    private readonly record struct ToolCallInfo(string Name, string? ReadKey);

    /// <summary>从 assistant 的工具调用里收集 callId → 工具名与 Read 定位键。</summary>
    private static Dictionary<string, ToolCallInfo> BuildCallInfoMap(IReadOnlyList<ChatMessage> messages)
    {
        var map = new Dictionary<string, ToolCallInfo>(StringComparer.Ordinal);
        foreach (var message in messages)
        {
            foreach (var call in message.Contents.OfType<FunctionCallContent>())
            {
                if (!string.IsNullOrEmpty(call.CallId) && !string.IsNullOrEmpty(call.Name))
                {
                    map[call.CallId] = new ToolCallInfo(call.Name, BuildReadKey(call));
                }
            }
        }
        return map;
    }

    /// <summary>取单条工具结果对应的工具名；未知时返回“工具”。</summary>
    private static string NameOf(FunctionResultContent result, IReadOnlyDictionary<string, ToolCallInfo> map)
        => result.CallId is { Length: > 0 } id && map.TryGetValue(id, out var info) ? info.Name : "工具";

    /// <summary>取单条工具结果对应的 Read 定位键；未知或非 Read 时返回 <c>null</c>。</summary>
    private static string? ReadKeyOf(string? callId, IReadOnlyDictionary<string, ToolCallInfo> map)
        => callId is { Length: > 0 } id && map.TryGetValue(id, out var info) ? info.ReadKey : null;

    /// <summary>
    /// Read 的「同一文件同一区间」定位键：路径 + offset + limit。
    /// 只按路径会误把同一文件的不同分页当成重复读取；参数缺失时放弃去重，宁可不处理也不误伤。
    /// </summary>
    private static string? BuildReadKey(FunctionCallContent call)
    {
        if (!string.Equals(call.Name, "Read", StringComparison.OrdinalIgnoreCase)) return null;
        if (call.Arguments is null || call.Arguments.Count == 0) return null;

        var path = GetArgumentString(call.Arguments, "path");
        if (string.IsNullOrWhiteSpace(path)) return null;

        var offset = Math.Max(1, GetArgumentInt(call.Arguments, "offset") ?? 1);
        var limit = Math.Max(0, GetArgumentInt(call.Arguments, "limit") ?? 0);
        return path.Trim().Replace('\\', '/') + "|" + offset + "|" + limit;
    }

    /// <summary>读取工具调用参数字符串；属性名不区分大小写。</summary>
    private static string? GetArgumentString(IEnumerable<KeyValuePair<string, object?>> arguments, string name)
    {
        foreach (var pair in arguments)
        {
            if (!string.Equals(pair.Key, name, StringComparison.OrdinalIgnoreCase)) continue;
            return pair.Value switch
            {
                string text => text,
                JsonElement { ValueKind: JsonValueKind.String } element => element.GetString(),
                null => null,
                _ => pair.Value.ToString()
            };
        }

        return null;
    }

    /// <summary>读取工具调用参数整数；属性名不区分大小写。</summary>
    private static int? GetArgumentInt(IEnumerable<KeyValuePair<string, object?>> arguments, string name)
    {
        foreach (var pair in arguments)
        {
            if (!string.Equals(pair.Key, name, StringComparison.OrdinalIgnoreCase)) continue;
            switch (pair.Value)
            {
                case int value:
                    return value;
                case long value:
                    return (int)Math.Clamp(value, int.MinValue, int.MaxValue);
                case JsonElement { ValueKind: JsonValueKind.Number } element when element.TryGetInt32(out var parsed):
                    return parsed;
                case string text when int.TryParse(text, out var parsed):
                    return parsed;
                default:
                    return null;
            }
        }

        return null;
    }

    /// <summary>工具结果 JSON 壳里承载正文的字段名（Web 序列化默认 camelCase）。</summary>
    private static readonly string[] PayloadNames = ["data", "Data"];

    /// <summary>按当前工作区根创建落盘存储；未开启或拿不到根目录时返回 <c>null</c>。</summary>
    private ToolResultSpillStore? CreateSpillStore()
    {
        if (!_options.ToolResultSpillEnabled) return null;

        try
        {
            var root = _workspaceRoot?.Invoke();
            return string.IsNullOrWhiteSpace(root) ? null : new ToolResultSpillStore(root);
        }
        catch (Exception ex)
        {
            // 工作区提供器异常不能影响模型请求；只提示一次（不记正文/路径），退化为不落盘
            if (Interlocked.Exchange(ref _spillRootWarned, 1) == 0)
            {
                Logger.Debug("工具结果落盘根目录解析失败，本次退化为头尾截断", ex);
            }
            return null;
        }
    }

    /// <summary>
    /// 生成落盘后的内联替换文本：JSON 对象壳只替换 <c>data</c>，其余字段原样保留。
    /// </summary>
    /// <param name="rawText">结果原始文本（用于识别 JSON 壳）。</param>
    /// <param name="spill">落盘结果。</param>
    /// <param name="headChars">保留的头部字符数。</param>
    /// <param name="tailChars">保留的尾部字符数。</param>
    private string BuildSpilledReplacement(
        string rawText, ToolResultSpillResult spill, int headChars, int tailChars)
    {
        var shell = TryParseShell(rawText, out var payload, out var payloadName);
        var inline = BuildSpilledInline(payload, spill, headChars, tailChars);
        if (shell is null || payloadName is null) return inline;

        try
        {
            shell[payloadName] = JsonValue.Create(inline);
            return shell.ToJsonString(SpillJsonOptions);
        }
        catch (InvalidOperationException)
        {
            return inline;
        }
    }

    /// <summary>构造「头 + 落盘路径提示 + 尾」的内联文本。</summary>
    /// <remarks>落盘文件位于临时目录，随时可能被清理，提示里必须说明并给出重新调用工具的办法。</remarks>
    private static string BuildSpilledInline(
        string text, ToolResultSpillResult spill, int headChars, int tailChars)
    {
        headChars = Math.Clamp(headChars, 0, text.Length);
        tailChars = Math.Clamp(tailChars, 0, text.Length - headChars);
        var builder = new StringBuilder(headChars + tailChars + 512);
        builder.Append(text.AsSpan(0, headChars));
        builder.Append("\n\n[... 全文已落盘：")
            .Append(spill.TextPath)
            .Append("（精确内容见 ")
            .Append(spill.RawPath)
            .Append("）；原始 ")
            .Append(spill.OriginalChars.ToString("N0"))
            .Append(" 字符；如需后续内容，请用 Read 的 offset/limit 读取 .txt。该文件属于临时目录，可能已被清理；如不存在请重新调用工具 ...]\n\n");
        if (tailChars > 0) builder.Append(text.AsSpan(text.Length - tailChars));
        return builder.ToString();
    }

    /// <summary>
    /// 识别工具结果的 JSON 对象壳；成功时返回可改写的数据节点、正文与正文所在字段名。
    /// </summary>
    /// <remarks>
    /// 壳是 <c>ToolResult&lt;T&gt;</c> 序列化后的 <c>{isSuccess,message,data}</c>。只替换 data，
    /// 失败/取消标记才能保留；不是对象壳或没有 data 时按纯文本处理。
    /// </remarks>
    private static JsonObject? TryParseShell(string rawText, out string payload, out string? payloadName)
    {
        payload = rawText;
        payloadName = null;

        var trimmed = rawText.AsSpan().TrimStart();
        if (trimmed.Length == 0 || trimmed[0] != '{') return null;

        JsonObject shell;
        try
        {
            if (JsonNode.Parse(rawText) is not JsonObject parsed) return null;
            shell = parsed;
        }
        catch (JsonException)
        {
            return null;
        }

        foreach (var name in PayloadNames)
        {
            if (!shell.TryGetPropertyValue(name, out var data) || data is null) continue;

            // data 是字符串时按字符串处理，对象/数组时按其 JSON 文本处理
            payload = data is JsonValue value && value.TryGetValue<string>(out var text)
                ? text
                : data.ToJsonString(SpillJsonOptions);
            payloadName = name;
            break;
        }

        return payloadName is null ? null : shell;
    }

    /// <summary>
    /// 取工具结果的正文（用于计量与截断）。
    /// </summary>
    /// <remarks>
    /// 框架工具返回 <c>ToolResult&lt;T&gt;</c>，序列化后是 <c>{isSuccess,message,data}</c>。
    /// 直接按整段 JSON 计量会把转义字符也算进去（引号、反斜杠、换行各占 2 字符），
    /// 极端文件可膨胀到 1.5 倍，让 20000 字符的正常结果被外层当成 30000 再截一次。
    /// </remarks>
    internal static string GetDisplayText(object? result)
    {
        if (result is JsonElement { ValueKind: JsonValueKind.Object } element)
        {
            foreach (var name in PayloadNames)
            {
                if (element.TryGetProperty(name, out var payload) && payload.ValueKind == JsonValueKind.String)
                {
                    return payload.GetString() ?? string.Empty;
                }
            }
            return element.GetRawText();
        }
        return GetRawText(result);
    }

    /// <summary>把工具结果转成原始文本（失败判定用）。</summary>
    internal static string GetRawText(object? result)
    {
        switch (result)
        {
            case null:
                return string.Empty;
            case string text:
                return text;
            case JsonElement element:
                return element.GetRawText();
            case JsonNode node:
                return node.ToJsonString();
            default:
                try
                {
                    return JsonSerializer.Serialize(result, result.GetType(), JsonOptions);
                }
                catch
                {
                    return result.ToString() ?? string.Empty;
                }
        }
    }

    /// <summary>
    /// 判断结果是否失败/取消；失败结果永不清理。
    /// </summary>
    /// <remarks>
    /// 先按 JSON 结构读 <c>isSuccess</c>/<c>userCancelled</c>/<c>stopped</c>，兼容字段名与空格差异；
    /// 结果不是 JSON 或字段缺失时，再退回字面匹配。误判「失败」为成功会清掉错误上下文，
    /// 所以两种判定只要有一处命中失败就按失败处理。
    /// </remarks>
    private static bool IsFailure(FunctionResultContent result, string text)
    {
        if (result.Exception is not null) return true;

        if (text.Length == 0) return false;

        if (TryReadFailureFlags(text) is { } jsonFailure && jsonFailure) return true;

        return FailureFlagPattern.IsMatch(text);
    }

    /// <summary>
    /// 按 JSON 结构读失败标记；不是 JSON 对象或没有相关字段时返回 <c>null</c>。
    /// </summary>
    private static bool? TryReadFailureFlags(string text)
    {
        var trimmed = text.AsSpan().TrimStart();
        if (trimmed.Length == 0 || trimmed[0] != '{') return null;

        try
        {
            using var document = JsonDocument.Parse(text);
            var root = document.RootElement;
            if (root.ValueKind != JsonValueKind.Object) return null;

            // 取消/停止优先：这类结果必须原样保留
            if (ReadBoolean(root, true, "userCancelled", "stopped", "canceled") is true) return true;

            // isSuccess=false 即失败
            if (ReadBoolean(root, false, "isSuccess") is true) return true;
            if (ReadBoolean(root, false, "success") is true) return true;

            // 字段存在且为成功：明确不是失败
            if (ReadBoolean(root, false, "isSuccess") is false) return false;
            if (ReadBoolean(root, false, "success") is false) return false;

            return null;
        }
        catch (JsonException)
        {
            return null;
        }
    }

    /// <summary>读取指定属性名下的布尔值（大小写不敏感）；不存在时返回 null。</summary>
    private static bool? ReadBoolean(JsonElement root, bool expected, params string[] names)
    {
        foreach (var property in root.EnumerateObject())
        {
            if (!names.Contains(property.Name, StringComparer.OrdinalIgnoreCase)) continue;
            if (property.Value.ValueKind is not (JsonValueKind.True or JsonValueKind.False)) continue;
            return property.Value.GetBoolean() == expected;
        }
        return null;
    }
}