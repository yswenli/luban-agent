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
*描述：回合计量观察者。只累加 TurnMetrics（请求/工具调用/token/上下文存活结果），
*      不修改消息、不裁剪工具、不注入提醒，也不依赖审计开关。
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

    /// <summary>创建回合计量观察者。</summary>
    /// <param name="inner">被包装的聊天客户端。</param>
    /// <param name="trackLiveToolResults">
    /// 是否维护 <see cref="TurnMetrics.LiveToolCallIds"/>；仅在启用重复 Read 短路时需要，
    /// 关闭时省去每次请求对全部工具结果的扫描。
    /// </param>
    public TurnMetricsChatClient(IChatClient inner, bool trackLiveToolResults = true)
    {
        _inner = inner ?? throw new ArgumentNullException(nameof(inner));
        _trackLiveToolResults = trackLiveToolResults;
    }

    /// <inheritdoc />
    public async Task<ChatResponse> GetResponseAsync(
        IEnumerable<ChatMessage> messages,
        ChatOptions? options = null,
        CancellationToken cancellationToken = default)
    {
        var list = messages as IReadOnlyList<ChatMessage> ?? messages.ToList();
        try
        {
            var response = await _inner.GetResponseAsync(list, options, cancellationToken).ConfigureAwait(false);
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
        var list = messages as IReadOnlyList<ChatMessage> ?? messages.ToList();
        UsageDetails? usage = null;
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
        }
        finally
        {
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

        metrics.ObserveRequest(CountTurnToolCalls(messages));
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
                usage.TotalTokenCount);
        }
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
