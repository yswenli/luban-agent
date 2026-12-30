/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Infrastructure
*文件名：LlmCallAuditChatClient
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：每次模型调用落一行 JSONL 审计：输入/输出/缓存 token、工具数、各类字符数、
*
*      前缀哈希。只记元数据，不记正文；用于量化省了多少、定位缓存失效原因。
*
*****************************************************************************/

using System.Diagnostics;
using System.Runtime.CompilerServices;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;

namespace LubanAgentCore.Infrastructure;

/// <summary>
/// 模型调用审计装饰器。
/// </summary>
/// <remarks>
/// 放在预算/召回装饰器的最内层，看到的是最终发给供应商的消息，因此前缀哈希与
/// 实际请求一致。写文件失败只告警一次，绝不影响主流程。
/// </remarks>
public sealed class LlmCallAuditChatClient : IChatClient
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);
    private static readonly object WriteLock = new();
    private static int _writeWarned;

    private readonly IChatClient _inner;
    private readonly TokenBudgetOptions _options;
    private readonly Func<string?>? _sessionId;
    private readonly Func<string?>? _model;
    private int _sequence;

    /// <summary>
    /// 创建审计装饰器。
    /// </summary>
    /// <param name="inner">被包装的聊天客户端。</param>
    /// <param name="options">预算配置。</param>
    /// <param name="sessionId">会话标识提供器（可空）。</param>
    /// <param name="model">实际路由模型标识提供器（如 provider:model；可空，为空时退回 ChatOptions.ModelId）。</param>
    public LlmCallAuditChatClient(
        IChatClient inner,
        TokenBudgetOptions options,
        Func<string?>? sessionId = null,
        Func<string?>? model = null)
    {
        _inner = inner ?? throw new ArgumentNullException(nameof(inner));
        _options = options ?? throw new ArgumentNullException(nameof(options));
        _sessionId = sessionId;
        _model = model;
    }

    /// <inheritdoc />
    public async Task<ChatResponse> GetResponseAsync(
        IEnumerable<ChatMessage> messages,
        ChatOptions? options = null,
        CancellationToken cancellationToken = default)
    {
        var list = messages as IReadOnlyList<ChatMessage> ?? messages.ToList();
        var snapshot = Snapshot(list, options);
        var stopwatch = Stopwatch.StartNew();
        try
        {
            var response = await _inner.GetResponseAsync(list, options, cancellationToken).ConfigureAwait(false);
            stopwatch.Stop();
            Write(snapshot, response.Usage, response.FinishReason?.ToString(), stopwatch.ElapsedMilliseconds, stream: false,
                thinkingChars: CountThinkingChars(response.Messages));
            return response;
        }
        catch (Exception ex)
        {
            stopwatch.Stop();
            Write(snapshot, null, "error:" + ex.GetType().Name, stopwatch.ElapsedMilliseconds, stream: false, thinkingChars: 0);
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
        var snapshot = Snapshot(list, options);
        var stopwatch = Stopwatch.StartNew();
        UsageDetails? usage = null;
        string? finish = null;
        // 思考正文累计字符数：思考 token 占比高（本会话 62.7%），需要和最终正文对比来评估“想得多、答得少”
        var thinkingChars = 0;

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
                    else if (content is TextReasoningContent reasoning && !string.IsNullOrEmpty(reasoning.Text))
                    {
                        thinkingChars += reasoning.Text.Length;
                    }
                }

                if (update.FinishReason is { } reason) finish = reason.ToString();
                yield return update;
            }
        }
        finally
        {
            stopwatch.Stop();
            Write(snapshot, usage, finish ?? "stream-ended", stopwatch.ElapsedMilliseconds, stream: true, thinkingChars);
        }
    }

    /// <summary>非流式响应里累计思考正文的字符数。</summary>
    private static int CountThinkingChars(IEnumerable<ChatMessage>? messages)
    {
        if (messages is null) return 0;
        var total = 0;
        foreach (var message in messages)
        {
            foreach (var content in message.Contents)
            {
                if (content is TextReasoningContent reasoning && !string.IsNullOrEmpty(reasoning.Text))
                {
                    total += reasoning.Text.Length;
                }
            }
        }

        return total;
    }

    /// <inheritdoc />
    public object? GetService(Type serviceType, object? serviceKey = null)
        => _inner.GetService(serviceType, serviceKey);

    /// <inheritdoc />
    public void Dispose() => _inner.Dispose();

    /// <summary>记录调用前的请求画像。</summary>
    private RequestSnapshot Snapshot(IReadOnlyList<ChatMessage> messages, ChatOptions? options)
    {
        var systemChars = 0;
        var historyChars = 0;
        var toolChars = 0;
        // 供应商不返回 usage 时用同一文本估算兜底：与上下文压缩的估算口径一致
        var estimatedTokens = 0;
        // 已落盘的工具结果：看到落盘标记就计数，用来区分“落盘没接上”和“优化不生效”
        var spilled = 0;
        var spilledChars = 0;
        // 工具调用参数（如 Edit 的 old_string/new_string、Write 的整文件内容）也是每轮重复回放的输入，
        // 单独计量才能解释「historyChars 不大但输入很大」这类画像。
        var callArgChars = 0;

        foreach (var message in messages)
        {
            if (message.Role == ChatRole.System)
            {
                var text = message.Text ?? string.Empty;
                systemChars += text.Length;
                estimatedTokens += ContextCompactor.EstimateTokens(text);
            }
            else if (message.Role == ChatRole.Tool)
            {
                foreach (var result in message.Contents.OfType<FunctionResultContent>())
                {
                    // 与工具结果预算同一口径取正文：JSON 壳的转义不应计入 token 画像
                    var text = ToolResultBudgetChatClient.GetDisplayText(result.Result);
                    toolChars += text.Length;
                    estimatedTokens += ContextCompactor.EstimateTokens(text);
                    if (IsSpilledText(text))
                    {
                        spilled++;
                        spilledChars += text.Length;
                    }
                }
            }
            else
            {
                var text = message.Text ?? string.Empty;
                historyChars += text.Length;
                estimatedTokens += ContextCompactor.EstimateTokens(text);

                if (message.Role == ChatRole.Assistant)
                {
                    foreach (var call in message.Contents.OfType<FunctionCallContent>())
                    {
                        if (call.Arguments is null || call.Arguments.Count == 0) continue;
                        foreach (var value in call.Arguments.Values)
                        {
                            callArgChars += value switch
                            {
                                null => 0,
                                string s => s.Length,
                                JsonElement element => element.GetRawText().Length,
                                _ => value.ToString()?.Length ?? 0
                            };
                        }
                    }
                }
            }
        }

        var toolNames = options?.Tools?.Select(t => t.Name).Where(n => !string.IsNullOrEmpty(n)).ToList()
                        ?? [];

        // 工具定义本身就是每轮固定前缀的一部分：不记字符量就无法评估合并/排序的收益。
        var toolsChars = 0;
        if (options?.Tools is { } tools)
        {
            foreach (var tool in tools)
            {
                try
                {
                    if (tool is AIFunction function)
                    {
                        toolsChars += function.Name?.Length ?? 0;
                        toolsChars += function.Description?.Length ?? 0;
                        var schema = function.JsonSchema;
                        if (schema.ValueKind != JsonValueKind.Undefined)
                        {
                            toolsChars += schema.GetRawText().Length;
                        }
                    }
                    else
                    {
                        toolsChars += tool.Name?.Length ?? 0;
                    }
                }
                catch
                {
                    // 单个工具 schema 取不到不影响整行审计
                }
            }
        }

        return new RequestSnapshot(
            Interlocked.Increment(ref _sequence),
            options?.ModelId ?? string.Empty,
            systemChars,
            historyChars,
            toolChars,
            toolNames.Count,
            toolsChars,
            estimatedTokens,
            options?.Instructions?.Length ?? 0,
            toolNames,
            spilled,
            spilledChars,
            PrefixHash(messages),
            Hash(string.Join("|", toolNames)),
            callArgChars);
    }

    /// <summary>是否为已落盘的工具结果：内联文本带落盘标记或落盘目录名。</summary>
    private static bool IsSpilledText(string text)
        => text.Contains("全文已落盘", StringComparison.Ordinal)
           || text.Contains("tool-output", StringComparison.Ordinal);

    /// <summary>前缀哈希：排除最后一条 user（本轮提问/召回），只覆盖稳定前缀。</summary>
    private static string PrefixHash(IReadOnlyList<ChatMessage> messages)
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

        var builder = new StringBuilder();
        var limit = 300_000;
        for (var i = 0; i < messages.Count && builder.Length < limit; i++)
        {
            if (i == lastUser) continue;
            builder.Append(messages[i].Role.Value).Append(':');
            var text = messages[i].Text;
            if (!string.IsNullOrEmpty(text))
            {
                var take = Math.Min(text.Length, Math.Max(0, limit - builder.Length));
                builder.Append(text, 0, take);
            }
            builder.Append('\n');
        }
        return Hash(builder.ToString());
    }

    /// <summary>SHA256 前 12 位十六进制。</summary>
    private static string Hash(string text)
    {
        if (string.IsNullOrEmpty(text)) return string.Empty;
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(text));
        return Convert.ToHexString(bytes, 0, 6).ToLowerInvariant();
    }

    /// <summary>写一行 JSONL；失败只告警一次。</summary>
    private void Write(RequestSnapshot snapshot, UsageDetails? usage, string? finish, long elapsedMs, bool stream, int thinkingChars)
    {
        if (!_options.Enabled || !_options.AuditEnabled) return;

        try
        {
            var directory = Path.IsPathRooted(_options.AuditDirectory)
                ? _options.AuditDirectory
                : Path.Combine(AppContext.BaseDirectory, _options.AuditDirectory);
            Directory.CreateDirectory(directory);
            var path = Path.Combine(directory, $"llm-audit-{DateTimeOffset.Now:yyyyMMdd}.jsonl");

            // 会话标识来源：注入提供器（Scoped 链）> AsyncLocal 回合作用域 > 缺失
            var injectedSession = _sessionId?.Invoke();
            var ambientSession = TokenBudgetScope.SessionId;
            var scopeSource = !string.IsNullOrWhiteSpace(injectedSession)
                ? "injected"
                : !string.IsNullOrWhiteSpace(ambientSession) ? "ambient" : "missing";
            var purpose = TokenBudgetScope.Purpose ?? "turn";
            // 作用域完整 = 至少拿到了会话标识或调用用途（摘要/命名等辅助调用有 purpose，属正常）
            var scope = scopeSource != "missing" || !string.IsNullOrWhiteSpace(TokenBudgetScope.Purpose) ? "ok" : "missing";
            // 实际路由模型：LuBanChatClient 按 provider:model 取目标客户端而不经自身 IChatClient 方法，
            // ChatOptions.ModelId 恒为空，因此优先用构造时注入的模型提供器
            var model = _model?.Invoke();
            if (string.IsNullOrWhiteSpace(model)) model = snapshot.Model;
            // 本轮工具结果预算刚做的裁剪（由外层 ToolResultBudgetChatClient 写回，经 TurnMetrics 传递）
            var lastTrim = TokenBudgetScope.TurnMetrics?.LastTrim ?? ToolTrimStats.None;

            // 回合计量由 TurnMetricsChatClient 在请求返回后累加；审计只读累计值，不重复计数
            var isTurn = string.Equals(purpose, "turn", StringComparison.Ordinal);
            var turn = isTurn ? TokenBudgetScope.TurnMetrics : null;
            var stageMetrics = TokenBudgetScope.RunMetrics ?? turn;

            var input = usage is null ? snapshot.EstimatedInputTokens : usage.InputTokenCount;
            var output = usage?.OutputTokenCount;

            var line = JsonSerializer.Serialize(new
            {
                ts = DateTimeOffset.Now,
                // 优先用构造时注入的会话提供器；ProviderRouter 等长生命周期链路回退到回合作用域
                session = injectedSession ?? ambientSession,
                // 调用用途：回合内默认 turn，摘要/命名等辅助调用各自标注
                purpose,
                // 作用域诊断：missing 表示本次调用既无注入会话也无回合作用域
                scope,
                scopeSource,
                seq = snapshot.Sequence,
                model,
                stream,
                // 无 usage 时 input 为文本估算值，output 留空，避免把估算当成供应商真实计量
                input,
                output,
                cached = usage?.CachedInputTokenCount,
                reasoning = usage?.ReasoningTokenCount,
                total = usage?.TotalTokenCount,
                usageEstimated = usage is null,
                // 回合累计（token 口径）：只观测，不参与任何拦截
                turnRequests = turn?.Requests,
                turnToolCalls = turn?.ToolCalls,
                turnInput = turn?.InputTokens,
                turnOutput = turn?.OutputTokens,
                turnTotal = turn?.TotalTokens,
                stageReminders = stageMetrics?.StageCheckpointReminders ?? 0,
                tools = snapshot.ToolsCount,
                toolNames = snapshot.ToolNames,
                toolsChars = snapshot.ToolsChars,
                instructionsChars = snapshot.InstructionsChars,
                systemChars = snapshot.SystemChars,
                historyChars = snapshot.HistoryChars,
                toolResultChars = snapshot.ToolResultChars,
                callArgChars = snapshot.CallArgChars,
                // 思考正文累计字符数：思考 token 占输出大头，需要与最终正文体积对照评估“想得多、答得少”
                thinkingChars,
                // 本次请求前工具结果预算裁剪次数与释放字符数（区分“没超预算”与“裁剪没生效”）
                trimEvents = lastTrim.Replacements,
                trimFreedChars = lastTrim.FreedTokens,
                // 已落盘的结果条数与占位字符量：>0 说明落盘真的接上了
                spilled = snapshot.Spilled,
                spilledChars = snapshot.SpilledChars,
                prefix = snapshot.PrefixHash,
                toolsHash = snapshot.ToolsHash,
                ms = elapsedMs,
                finish
            }, JsonOptions);

            lock (WriteLock)
            {
                AppendWithRetry(path, line + Environment.NewLine);
            }

            // 回合级 token 审计：一行一次请求，最后一行的 turn 累计即本回合总量；只记录，不干预
            if (turn is not null)
            {
                WriteTurnTokenRow(directory, turn, snapshot, injectedSession ?? ambientSession, purpose, scope, scopeSource,
                    model, stream, input, output, usage, lastTrim, elapsedMs, finish);
            }

            // 作用域缺失独立诊断：即使有回合计量（例如会话为空但存在 turn 作用域），也要留下归因缺口证据
            if (scope == "missing")
            {
                WriteScopeGap(directory, injectedSession, ambientSession, purpose, model, stream);
            }
        }
        catch (Exception ex)
        {
            if (Interlocked.Exchange(ref _writeWarned, 1) == 0)
            {
                Logger.Warn("LLM 审计写入失败（后续不再提示）", ex);
            }
        }
    }

    /// <summary>写一行回合级 token 审计；字段只含计量，不含正文，也不参与任何决策。</summary>
    private void WriteTurnTokenRow(
        string directory,
        TurnMetrics turn,
        RequestSnapshot snapshot,
        string? session,
        string purpose,
        string scope,
        string scopeSource,
        string? model,
        bool stream,
        long? input,
        long? output,
        UsageDetails? usage,
        ToolTrimStats lastTrim,
        long elapsedMs,
        string? finish)
    {
        var path = Path.Combine(directory, $"turn-token-audit-{DateTimeOffset.Now:yyyyMMdd}.jsonl");
        var line = JsonSerializer.Serialize(new
        {
            ts = DateTimeOffset.Now,
            eventName = "turn-request",
            session,
            purpose,
            scope,
            scopeSource,
            seq = snapshot.Sequence,
            model,
            stream,
            requests = turn.Requests,
            toolCalls = turn.ToolCalls,
            tools = snapshot.ToolsCount,
            input,
            output,
            cached = usage?.CachedInputTokenCount,
            reasoning = usage?.ReasoningTokenCount,
            total = usage?.TotalTokenCount,
            usageEstimated = usage is null,
            turnInput = turn.InputTokens,
            turnOutput = turn.OutputTokens,
            turnCached = turn.CachedTokens,
            turnTotal = turn.TotalTokens,
            turnMeasured = turn.MeasuredRequests,
            stageReminders = (TokenBudgetScope.RunMetrics ?? turn).StageCheckpointReminders,
            trimEvents = lastTrim.Replacements,
            trimFreedChars = lastTrim.FreedTokens,
            ms = elapsedMs,
            finish
        }, JsonOptions);
        lock (WriteLock)
        {
            AppendWithRetry(path, line + Environment.NewLine);
        }
    }

    /// <summary>写一条作用域缺失诊断行；每缺失一次写一行，便于定位是哪条链丢了会话。</summary>
    private void WriteScopeGap(string directory, string? injectedSession, string? ambientSession, string purpose, string? model, bool stream)
    {
        var path = Path.Combine(directory, $"turn-token-audit-{DateTimeOffset.Now:yyyyMMdd}.jsonl");
        var line = JsonSerializer.Serialize(new
        {
            ts = DateTimeOffset.Now,
            eventName = "scope-gap",
            session = injectedSession ?? ambientSession,
            purpose,
            model,
            stream,
            reason = "no-session-scope"
        }, JsonOptions);
        lock (WriteLock)
        {
            AppendWithRetry(path, line + Environment.NewLine);
        }
    }

    /// <summary>
    /// 追加一行；多进程共用同一文件时按共享写打开，短暂冲突重试三次。
    /// </summary>
    private static void AppendWithRetry(string path, string content)
    {
        for (var attempt = 1; ; attempt++)
        {
            try
            {
                using var stream = new FileStream(path, FileMode.Append, FileAccess.Write, FileShare.ReadWrite);
                using var writer = new StreamWriter(stream, Encoding.UTF8);
                writer.Write(content);
                return;
            }
            catch (IOException) when (attempt < 3)
            {
                Thread.Sleep(20 * attempt);
            }
        }
    }

    /// <summary>请求画像。</summary>
    private readonly record struct RequestSnapshot(
        int Sequence,
        string Model,
        int SystemChars,
        int HistoryChars,
        int ToolResultChars,
        int ToolsCount,
        int ToolsChars,
        int EstimatedInputTokens,
        int InstructionsChars,
        IReadOnlyList<string> ToolNames,
        int Spilled,
        int SpilledChars,
        string PrefixHash,
        string ToolsHash,
        int CallArgChars);
}