/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentCore.Infrastructure
*文件名： ToolResultBudgetChatClient
*版本号： V1.0.0.0
*创建时间：2026/12/8
*描述：请求侧工具结果预算。单条超长按头尾截断，旧的大结果按阈值清理为占位符；
*      保留最近结果、失败结果与小结果，保证模型仍能定位问题、必要时重新读取。
*
*****************************************************************************/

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
/// 这里在请求发出前做两件事：单条超限截断、旧结果清理。它不减少工具实际产出，只减少后续往返的重发量。
/// </para>
/// <para>
/// 清理只发生在阈值处，且每次至少释放一段可观字符数，避免频繁改动前缀导致缓存反复失效。
/// </para>
/// </remarks>
public sealed class ToolResultBudgetChatClient : IChatClient
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    /// <summary>
    /// 文本结果的失败标记兜底匹配：容忍字段名大小写与冒号两侧空格。
    /// </summary>
    private static readonly Regex FailureFlagPattern = new(
        "\"(isSuccess|success)\"\\s*:\\s*false|\"(userCancelled|stopped|canceled)\"\\s*:\\s*true",
        RegexOptions.IgnoreCase | RegexOptions.NonBacktracking | RegexOptions.CultureInvariant);

    private readonly IChatClient _inner;
    private readonly TokenBudgetOptions _options;

    /// <summary>
    /// 创建工具结果预算装饰器。
    /// </summary>
    /// <param name="inner">被包装的聊天客户端。</param>
    /// <param name="options">预算配置。</param>
    public ToolResultBudgetChatClient(IChatClient inner, TokenBudgetOptions options)
    {
        _inner = inner ?? throw new ArgumentNullException(nameof(inner));
        _options = options ?? throw new ArgumentNullException(nameof(options));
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
    /// 执行截断与清理；没有工具结果时原样返回。
    /// </summary>
    private IReadOnlyList<ChatMessage> Transform(IEnumerable<ChatMessage> source)
    {
        var messages = source as IReadOnlyList<ChatMessage> ?? source.ToList();
        if (!_options.Enabled || !_options.ToolResultBudgetEnabled || messages.Count == 0) return messages;

        var callNames = BuildCallNameMap(messages);
        var results = new List<BudgetedToolResult>();
        var total = 0;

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
                results.Add(new BudgetedToolResult(
                    i,
                    contentIndex,
                    text,
                    IsFailure(functionResult, GetRawText(functionResult.Result)),
                    NameOf(functionResult, callNames)));
                total += text.Length;
            }
        }

        if (results.Count == 0) return messages;

        // 预算必须按「每条工具结果」记账：同一批工具调用会被框架放进同一条 tool 消息，
        // 若按消息整体截断，一次替换会写到该消息的每个结果上，导致多个不同结果变成同一份合并文本。
        var replacements = new Dictionary<(int MessageIndex, int ContentIndex), string>();
        var touchedMessages = new HashSet<int>();

        // 1) 单条结果超限：头尾保留。失败结果同样截断——工具层已把完整输出落盘，
        //    头尾 + 日志路径足以保留错误上下文；此前失败结果永不截断，长任务反复失败会无限累积。
        var maxChars = Math.Max(2_000, _options.ToolResultMaxChars);
        var headChars = Math.Clamp(_options.ToolResultHeadChars, 500, maxChars - 500);
        var tailChars = Math.Clamp(_options.ToolResultTailChars, 0, maxChars - headChars);
        foreach (var result in results)
        {
            if (result.Text.Length <= maxChars) continue;

            var omitted = result.Text.Length - headChars - tailChars;
            var builder = new System.Text.StringBuilder(maxChars + 200);
            builder.Append(result.Text.AsSpan(0, headChars));
            builder.Append("\n\n[... 已截断 ")
                .Append(omitted.ToString("N0"))
                .Append(" 字符，原始 ")
                .Append(result.Text.Length.ToString("N0"))
                .Append(" 字符；如需后续内容，请用 offset/limit 分页读取或重新调用该工具 ...]\n\n");
            if (tailChars > 0) builder.Append(result.Text.AsSpan(result.Text.Length - tailChars));
            replacements[result.Key] = builder.ToString();
            touchedMessages.Add(result.MessageIndex);
            total -= omitted;
        }

        // 2) 总量超阈值：从最旧的大结果开始清理，保留本轮结果、最近 N 条、失败与小结果。
        var trigger = Math.Max(maxChars, _options.ToolResultTriggerChars);
        var clearAtLeast = Math.Max(0, _options.ToolResultClearAtLeastChars);
        var keepRecent = Math.Max(1, _options.ToolResultKeepRecent);
        var keepCurrentTurn = Math.Max(0, _options.ToolResultKeepCurrentTurn);
        var keepSmall = Math.Max(0, _options.ToolResultKeepSmallChars);

        if (total > trigger)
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

            var freed = 0;
            foreach (var result in results)
            {
                if (total <= trigger && freed >= clearAtLeast) break;
                if (protectedResults.Contains(result.Key) || result.Failed) continue;
                if (result.Text.Length < keepSmall) continue;
                if (replacements.ContainsKey(result.Key)) continue;

                var placeholder = $"[上下文预算：已清理 {result.ToolName} 的旧结果，原始 {result.Text.Length:N0} 字符；如仍需要，请重新调用该工具。]";
                total -= result.Text.Length - placeholder.Length;
                freed += result.Text.Length;
                replacements[result.Key] = placeholder;
                touchedMessages.Add(result.MessageIndex);
            }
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

    /// <summary>单个工具结果的预算条目。</summary>
    /// <param name="MessageIndex">所在消息下标。</param>
    /// <param name="ContentIndex">在消息内容中的下标。</param>
    /// <param name="Text">结果正文（用于计量与截断）。</param>
    /// <param name="Failed">是否失败/取消（失败结果不参与旧结果清理）。</param>
    /// <param name="ToolName">工具名（清理占位符展示用）。</param>
    private readonly record struct BudgetedToolResult(
        int MessageIndex,
        int ContentIndex,
        string Text,
        bool Failed,
        string ToolName)
    {
        /// <summary>结果在消息内的唯一定位键。</summary>
        public (int MessageIndex, int ContentIndex) Key => (MessageIndex, ContentIndex);
    }

    /// <summary>从 assistant 的工具调用里收集 callId → 工具名。</summary>
    private static Dictionary<string, string> BuildCallNameMap(IReadOnlyList<ChatMessage> messages)
    {
        var map = new Dictionary<string, string>(StringComparer.Ordinal);
        foreach (var message in messages)
        {
            foreach (var call in message.Contents.OfType<FunctionCallContent>())
            {
                if (!string.IsNullOrEmpty(call.CallId) && !string.IsNullOrEmpty(call.Name))
                {
                    map[call.CallId] = call.Name;
                }
            }
        }
        return map;
    }

    /// <summary>取单条工具结果对应的工具名；未知时返回“工具”。</summary>
    private static string NameOf(FunctionResultContent result, IReadOnlyDictionary<string, string> map)
        => result.CallId is { Length: > 0 } id && map.TryGetValue(id, out var name) ? name : "工具";

    /// <summary>工具结果 JSON 壳里承载正文的字段名（Web 序列化默认 camelCase）。</summary>
    private static readonly string[] PayloadNames = ["data", "Data"];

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