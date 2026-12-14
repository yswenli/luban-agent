/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Infrastructure
*文件名：RecallRelocationChatClient
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：把每轮变化的记忆召回从历史前部移到本轮用户消息之前，让「摘要 + 历史」
*
*      成为稳定前缀，避免召回内容变化导致整段历史缓存失效。
*
*****************************************************************************/

namespace LubanAgentCore.Infrastructure;

/// <summary>
/// 记忆召回重排装饰器。
/// </summary>
/// <remarks>
/// 框架 <c>MemoryRecallRule</c> 会把召回以 System 消息插在历史之前（正文以
/// <c>[记忆上下文]</c> 开头）。该位置每轮都变，等于把后面的历史缓存全部作废。
/// 这里把召回移到本轮用户消息之前；文本型用户消息直接并入开头，多模态消息则
/// 在其前面插入一条独立的 user 消息，避免破坏图片/附件。
/// </remarks>
public sealed class RecallRelocationChatClient : IChatClient
{
    private const string RecallMarker = "[记忆上下文]";

    private readonly IChatClient _inner;
    private readonly bool _enabled;

    /// <summary>
    /// 创建召回重排装饰器。
    /// </summary>
    /// <param name="inner">被包装的聊天客户端。</param>
    /// <param name="enabled">是否启用；关闭时原样透传。</param>
    public RecallRelocationChatClient(IChatClient inner, bool enabled)
    {
        _inner = inner ?? throw new ArgumentNullException(nameof(inner));
        _enabled = enabled;
    }

    /// <inheritdoc />
    public Task<ChatResponse> GetResponseAsync(
        IEnumerable<ChatMessage> messages,
        ChatOptions? options = null,
        CancellationToken cancellationToken = default)
        => _inner.GetResponseAsync(Transform(messages), options, cancellationToken);

    /// <inheritdoc />
    public IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(
        IEnumerable<ChatMessage> messages,
        ChatOptions? options = null,
        CancellationToken cancellationToken = default)
        => _inner.GetStreamingResponseAsync(Transform(messages), options, cancellationToken);

    /// <inheritdoc />
    public object? GetService(Type serviceType, object? serviceKey = null)
        => _inner.GetService(serviceType, serviceKey);

    /// <inheritdoc />
    public void Dispose() => _inner.Dispose();

    /// <summary>
    /// 执行重排；没有召回、没有用户消息或已经处于尾部时原样返回。
    /// </summary>
    private IReadOnlyList<ChatMessage> Transform(IEnumerable<ChatMessage> source)
    {
        var messages = source as IReadOnlyList<ChatMessage> ?? source.ToList();
        if (!_enabled || messages.Count == 0) return messages;

        var recallIndexes = new List<int>();
        for (var i = 0; i < messages.Count; i++)
        {
            if (IsRecall(messages[i])) recallIndexes.Add(i);
        }

        if (recallIndexes.Count == 0) return messages;

        var lastUserIndex = LastUserIndex(messages);
        if (lastUserIndex < 0) return messages;

        // 已经在用户消息前一条：不重复搬运，避免每轮都重建消息列表。
        if (recallIndexes.Count == 1 && recallIndexes[0] == lastUserIndex - 1) return messages;

        var recallText = string.Join(
            "\n\n",
            recallIndexes.Select(i => messages[i].Text).Where(t => !string.IsNullOrWhiteSpace(t)));
        if (string.IsNullOrWhiteSpace(recallText)) return messages;

        var rest = new List<ChatMessage>(messages.Count - recallIndexes.Count);
        for (var i = 0; i < messages.Count; i++)
        {
            if (IsRecall(messages[i])) continue;
            rest.Add(messages[i]);
        }

        var userIndex = LastUserIndex(rest);
        if (userIndex < 0) return messages;

        var user = rest[userIndex];
        if (user.Contents.All(c => c is TextContent))
        {
            // 文本消息：把召回并入开头，保持单条 user 消息，兼容只接受单个 system 的端点。
            var userText = user.Text;
            var merged = string.IsNullOrWhiteSpace(userText)
                ? recallText
                : recallText + "\n\n---\n\n" + userText;

            rest[userIndex] = new ChatMessage(ChatRole.User, merged)
            {
                AuthorName = user.AuthorName,
                MessageId = user.MessageId,
                CreatedAt = user.CreatedAt,
                AdditionalProperties = user.AdditionalProperties
            };
        }
        else
        {
            // 多模态消息：不拆分原有内容，在其前面单插一条 user 召回消息。
            rest.Insert(userIndex, new ChatMessage(ChatRole.User, recallText + "\n\n（以上为记忆上下文，仅供参考）"));
        }

        return rest;
    }

    /// <summary>判断是否为记忆召回消息。</summary>
    private static bool IsRecall(ChatMessage message)
        => message.Role == ChatRole.System
           && message.Contents.OfType<TextContent>().Any(t => t.Text.StartsWith(RecallMarker, StringComparison.Ordinal));

    /// <summary>最后一条用户消息的下标；没有返回 -1。</summary>
    private static int LastUserIndex(IReadOnlyList<ChatMessage> messages)
    {
        for (var i = messages.Count - 1; i >= 0; i--)
        {
            if (messages[i].Role == ChatRole.User) return i;
        }
        return -1;
    }
}