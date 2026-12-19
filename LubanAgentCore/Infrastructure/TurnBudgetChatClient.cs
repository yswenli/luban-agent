/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Infrastructure
*文件名：TurnBudgetChatClient
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/19
*描述：方案二回合预算守卫的 IChatClient 装饰器。Shadow 模式只做回合请求/工具计数、阈值判定与
*      独立审计，绝不修改 messages/options；#14-a 起 Soft/Hard 模式可在请求末尾追加一次收敛/最终
*      提醒（新建列表、不改原消息、按级别去重）；#14-b1 起 Hard 且 HardToolClipEnabled=true 时可
*      Clone 裁剪 tools（默认关，Soft/Shadow 不裁）；跨 turn 提额/灰度白名单在 #14-b2 实现。
*
*****************************************************************************/

using System.Diagnostics;
using System.Runtime.CompilerServices;
using System.Text.Json;
using LubanAgentCore.Configuration;

namespace LubanAgentCore.Infrastructure;

/// <summary>
/// 回合预算守卫装饰器：挂在 <see cref="TokenBudgetPipeline"/> 审计层之外，
/// 同时覆盖默认 Scoped 链与 ProviderRouter 链（两条链都经 Pipeline.Wrap）。
/// </summary>
/// <remarks>
/// 计数状态取自 <see cref="TokenBudgetScope.TurnBudget"/>（AsyncLocal，每个 turn 作用域新建），
/// 因此 ProviderRouter 这类 per-user 长生命周期客户端也不会跨会话串计数。
/// </remarks>
public sealed class TurnBudgetChatClient : IChatClient
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        // 审计 JSONL 仅写本地文件、不嵌入 HTML：放宽编码器，让中文与 “+” 等字符原样落盘，便于肉眼与脚本检索。
        Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping
    };
    private static readonly object WriteLock = new();
    private static int _writeWarned;

    private readonly IChatClient _inner;
    private readonly TurnBudgetOptions _options;
    private readonly Func<string?>? _sessionId;
    private readonly TurnBudgetOverrideRegistry? _overrideRegistry;

    /// <summary>创建回合预算守卫装饰器。</summary>
    /// <param name="inner">被包装的聊天客户端。</param>
    /// <param name="options">回合预算配置。</param>
    /// <param name="sessionId">会话标识提供器（可空；为空时回退 TokenBudgetScope.SessionId）。</param>
    /// <param name="overrideRegistry">跨 turn 提额 Registry（#14-b2，可空；为空时不支持提额）。</param>
    public TurnBudgetChatClient(
        IChatClient inner,
        TurnBudgetOptions options,
        Func<string?>? sessionId = null,
        TurnBudgetOverrideRegistry? overrideRegistry = null)
    {
        _inner = inner ?? throw new ArgumentNullException(nameof(inner));
        _options = options ?? throw new ArgumentNullException(nameof(options));
        _sessionId = sessionId;
        _overrideRegistry = overrideRegistry;
    }

    /// <inheritdoc />
    public async Task<ChatResponse> GetResponseAsync(
        IEnumerable<ChatMessage> messages,
        ChatOptions? options = null,
        CancellationToken cancellationToken = default)
    {
        var list = messages as IReadOnlyList<ChatMessage> ?? messages.ToList();
        var audit = Observe(list, options);
        var outgoing = BuildOutgoingMessages(list, audit);
        var outgoingOptions = BuildOutgoingOptions(options, audit);
        var stopwatch = Stopwatch.StartNew();
        try
        {
            var response = await _inner.GetResponseAsync(outgoing, outgoingOptions, cancellationToken).ConfigureAwait(false);
            stopwatch.Stop();
            Write(audit, stopwatch.ElapsedMilliseconds, response.FinishReason?.ToString(), stream: false);
            return response;
        }
        catch (Exception ex)
        {
            stopwatch.Stop();
            Write(audit, stopwatch.ElapsedMilliseconds, "error:" + ex.GetType().Name, stream: false);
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
        var audit = Observe(list, options);
        var outgoing = BuildOutgoingMessages(list, audit);
        var outgoingOptions = BuildOutgoingOptions(options, audit);
        var stopwatch = Stopwatch.StartNew();
        string? finish = null;

        // 迭代器方法中含 yield return 的 try 块不能带 catch（CS1626），故流式异常不在此细分类型：
        // 异常会经 finally 写一条 finish="stream-ended" 的审计后继续向上抛；非流式路径有精确 error: 标记。
        try
        {
            await foreach (var update in _inner
                               .GetStreamingResponseAsync(outgoing, outgoingOptions, cancellationToken)
                               .WithCancellation(cancellationToken)
                               .ConfigureAwait(false))
            {
                if (update.FinishReason is { } reason)
                {
                    finish = reason.ToString();
                }

                yield return update;
            }
        }
        finally
        {
            stopwatch.Stop();
            Write(audit, stopwatch.ElapsedMilliseconds, finish ?? "stream-ended", stream: true);
        }
    }

    /// <inheritdoc />
    public object? GetService(Type serviceType, object? serviceKey = null)
        => _inner.GetService(serviceType, serviceKey);

    /// <inheritdoc />
    public void Dispose() => _inner.Dispose();

    /// <summary>
    /// 计数并判定级别。返回 null 表示本次请求不纳入回合预算（总开关关 / 非 turn 用途 / 回合作用域缺失）。
    /// </summary>
    private TurnBudgetAudit? Observe(IReadOnlyList<ChatMessage> messages, ChatOptions? options)
    {
        if (!_options.Enabled)
        {
            return null;
        }

        // 仅统计显式标记为 turn 的模型请求；压缩（compaction）、自动命名（title）等辅助调用不占用 turn 预算。
        // 不做 null→"turn" 回退：未进入 turn 作用域（Purpose 为空）时一律不计数，避免误伤后台/其他调用。
        // 常量模式匹配同时完成 null 排除与非空流分析；生产 purpose 均为小写常量（turn/compaction/title）。
        var purpose = TokenBudgetScope.Purpose;
        if (purpose is not "turn")
        {
            return null;
        }

        var state = TokenBudgetScope.TurnBudget;
        if (state is null)
        {
            // 显式 turn 但计数状态缺失（理论上 turn 必经 AutoNameAgentHost.Enter，Enter 会同时建 state）：安全降级。
            return null;
        }

        var turnToolCalls = CountTurnToolCalls(messages);
        state.ObserveRequest(turnToolCalls);
        var toolsSchema = options?.Tools?.Count ?? 0;
        var sessionId = _sessionId?.Invoke() ?? TokenBudgetScope.SessionId;
        var userId = TokenBudgetScope.UserId;
        var workspaceId = TokenBudgetScope.WorkspaceId;

        // #14-b2 灰度白名单：Global 直接放行；Whitelist 未命中会话/用户/工作区时强制 Shadow。
        var configuredMode = _options.EffectiveMode;
        var (mode, rolloutHit) = ResolveRollout(configuredMode, sessionId, userId, workspaceId);

        // 先按原始阈值判定以识别 Hard 收敛点；跨 turn 提额 grant 仅在该点介入。
        var rawLevel = TurnBudgetPolicy.Evaluate(state, _options);

        // #14-b2 D1：Hard 收敛点查询有效提额 grant（未过期、未超次数）。
        TurnBudgetOverrideGrant? grant = null;
        if (_overrideRegistry is not null
            && mode == TurnBudgetInterventionMode.Hard
            && rawLevel == TurnBudgetLevel.Hard)
        {
            _overrideRegistry.TryGet(sessionId, out grant);
        }

        var level = rawLevel;
        if (grant is not null && _options.OverrideMode == TurnBudgetOverrideMode.ExtendThreshold)
        {
            // 放宽阈值：用增量重算级别，使本 turn 不易再触 Hard；应用一次 grant。
            var evaluateOverride = new TurnBudgetOverride(grant.ExtraRequests, grant.ExtraToolCalls);
            level = TurnBudgetPolicy.Evaluate(state, _options, evaluateOverride);
            _overrideRegistry?.MarkUsed(sessionId);
        }
        // SkipClip 模式不在此放宽阈值（level 保持 Hard），由 DecideClip 跳过裁剪并计数。

        // 干预决策：Shadow 不注入；Soft 只注入一次软提醒；Hard 软提醒先行、达硬阈值再升级硬提醒。
        var intervention = DecideIntervention(mode, level, state);
        if (intervention is not null)
        {
            state.MarkInjected(intervention.Level);
        }

        // #14-b1：Hard 且显式开启裁剪时按模式裁剪 tools（默认关；Soft/Shadow 不裁）。
        // #14-b2：SkipClip 提额命中时跳过本次裁剪（DecideClip 内 MarkUsed）。
        var clip = DecideClip(mode, level, options, grant);

        return new TurnBudgetAudit(
            _sessionId?.Invoke() ?? TokenBudgetScope.SessionId,
            purpose,
            state.Requests,
            state.ToolCalls,
            toolsSchema,
            level,
            mode == TurnBudgetInterventionMode.Shadow,
            DateTimeOffset.Now,
            intervention?.Type,
            intervention?.Instruction,
            intervention?.InjectedAt,
            clip?.Mode.ToString().ToLowerInvariant(),
            clip?.ToolsKept ?? 0,
            clip?.ToolsDropped ?? 0,
            rolloutHit,
            grant is not null,
            grant?.Source,
            grant is null ? null : $"+{grant.ExtraRequests}/+{grant.ExtraToolCalls}",
            grant?.ExpiresAt.ToString("O"),
            _options.OverrideMode.ToString().ToLowerInvariant());
    }

    /// <summary>
    /// 按干预模式与当前级别决定本次是否注入提醒。同级别只注入一次；Hard 模式允许 Soft→Hard 升级再注入。
    /// 提醒注入与工具裁剪（#14-b1，默认关）相互独立：裁剪由 <see cref="DecideClip"/> 单独决策。
    /// </summary>
    private InterventionDecision? DecideIntervention(
        TurnBudgetInterventionMode mode, TurnBudgetLevel level, TurnBudgetState state)
    {
        if (mode == TurnBudgetInterventionMode.Shadow || level == TurnBudgetLevel.None)
        {
            return null;
        }

        var now = DateTimeOffset.Now;

        if (mode == TurnBudgetInterventionMode.Soft)
        {
            // Soft 模式：无论当前是 Soft 还是 Hard，都只注入一次软提醒，避免同文案重复追加。
            if (state.InjectedLevel >= TurnBudgetLevel.Soft)
            {
                return null;
            }

            return new InterventionDecision(TurnBudgetLevel.Soft, "soft-reminder", _options.SoftReminderInstruction, now);
        }

        // Hard 模式：Soft 阶段注入软提醒；升到 Hard 且尚未注入硬提醒时再注入最终提醒。
        if (level == TurnBudgetLevel.Hard)
        {
            if (state.InjectedLevel >= TurnBudgetLevel.Hard)
            {
                return null;
            }

            return new InterventionDecision(TurnBudgetLevel.Hard, "hard-reminder", _options.HardFinalInstruction, now);
        }

        if (state.InjectedLevel >= TurnBudgetLevel.Soft)
        {
            return null;
        }

        return new InterventionDecision(TurnBudgetLevel.Soft, "soft-reminder", _options.SoftReminderInstruction, now);
    }

    /// <summary>
    /// 构造发给内层的消息列表：需要注入时新建列表并在末尾追加一条 User 角色提醒（不改原列表、不复用原集合）。
    /// 选 User 角色而非末尾 System，是为兼容各类 OpenAI 兼容网关（个别 provider 不接受末尾 system）；
    /// 文案以“【回合预算提醒】”开头，模型可识别为运行时约束而非真实用户提问。
    /// </summary>
    private static IReadOnlyList<ChatMessage> BuildOutgoingMessages(IReadOnlyList<ChatMessage> source, TurnBudgetAudit? audit)
    {
        if (audit?.InterventionInstruction is not { Length: > 0 } instruction)
        {
            return source;
        }

        var rebuilt = new List<ChatMessage>(source.Count + 1);
        rebuilt.AddRange(source);
        rebuilt.Add(new ChatMessage(ChatRole.User, instruction));
        return rebuilt;
    }

    /// <summary>
    /// 决定本次请求是否裁剪工具（#14-b1）。仅当 HardToolClipEnabled 打开、干预模式为 Hard、当前级别为 Hard
    /// 且本次确实携带工具时才产出计划；Soft/Shadow/开关关/无工具均返回 null（原样透传）。
    /// b2 将在本方法最前面加入“有效提额 grant 命中则跳过裁剪”的判断。
    /// </summary>
    private ClipPlan? DecideClip(
        TurnBudgetInterventionMode mode,
        TurnBudgetLevel level,
        ChatOptions? chatOptions,
        TurnBudgetOverrideGrant? grant)
    {
        if (!_options.HardToolClipEnabled
            || mode != TurnBudgetInterventionMode.Hard
            || level != TurnBudgetLevel.Hard)
        {
            return null;
        }

        var tools = chatOptions?.Tools;
        if (tools is not { Count: > 0 })
        {
            return null;
        }

        // #14-b2 SkipClip：用户提额命中且模式为跳过裁剪时，本次不裁工具并消耗一次 grant。
        if (grant is not null && _options.OverrideMode == TurnBudgetOverrideMode.SkipClip)
        {
            _overrideRegistry?.MarkUsed(grant.SessionId);
            return null;
        }

        switch (_options.HardToolClipMode)
        {
            case TurnBudgetClipMode.Empty:
                return new ClipPlan(TurnBudgetClipMode.Empty, 0, tools.Count);

            case TurnBudgetClipMode.ReadOnly:
                var allowed = ResolveReadOnlyAllowList(_options);
                var kept = FilterReadOnlyTools(tools, allowed);
                return new ClipPlan(TurnBudgetClipMode.ReadOnly, kept.Count, tools.Count - kept.Count);

            default:
                return null; // None：不裁剪
        }
    }

    /// <summary>
    /// 按裁剪计划构造发给内层的 <see cref="ChatOptions"/> 副本：绝不修改调用方传入的原 options（#14-a 契约）。
    /// 无裁剪计划时原样返回；ReadOnly 过滤 Tools 并设 Auto，Empty 清空 Tools 并设 None。
    /// </summary>
    private ChatOptions? BuildOutgoingOptions(ChatOptions? source, TurnBudgetAudit? audit)
    {
        if (source is null || audit?.ClipMode is not { Length: > 0 } clipMode)
        {
            return source;
        }

        var clone = source.Clone();

        if (string.Equals(clipMode, "empty", StringComparison.OrdinalIgnoreCase))
        {
            clone.Tools = [];
            clone.ToolMode = ChatToolMode.None;
            return clone;
        }

        if (string.Equals(clipMode, "readonly", StringComparison.OrdinalIgnoreCase))
        {
            var allowed = ResolveReadOnlyAllowList(_options);
            clone.Tools = FilterReadOnlyTools(source.Tools!, allowed);
            clone.ToolMode = ChatToolMode.Auto;
            return clone;
        }

        return source;
    }

    /// <summary>
    /// #14-b2 灰度白名单：Global 直接放行；Whitelist 按 会话→用户→工作区 顺序匹配，
    /// 任一命中返回对应维度；均未命中强制 Shadow（即使全局配 Hard）。
    /// </summary>
    private (TurnBudgetInterventionMode Mode, string RolloutHit) ResolveRollout(
        TurnBudgetInterventionMode configuredMode,
        string? sessionId,
        string? userId,
        string? workspaceId)
    {
        if (_options.RolloutMode != TurnBudgetRolloutMode.Whitelist)
        {
            return (configuredMode, "global");
        }

        if (MatchesRollout(_options.AllowedSessionIds, sessionId))
        {
            return (configuredMode, "session");
        }

        if (MatchesRollout(_options.AllowedUserIds, userId))
        {
            return (configuredMode, "user");
        }

        if (MatchesRollout(_options.AllowedWorkspaceIds, workspaceId))
        {
            return (configuredMode, "workspace");
        }

        return (TurnBudgetInterventionMode.Shadow, "none");
    }

    private static bool MatchesRollout(string[]? allowed, string? value)
        => allowed is { Length: > 0 }
           && !string.IsNullOrWhiteSpace(value)
           && allowed.Any(a => string.Equals(a?.Trim(), value.Trim(), StringComparison.OrdinalIgnoreCase));

    /// <summary>只读白名单：配置非空用配置，否则用内置保守候选。</summary>
    private static string[] ResolveReadOnlyAllowList(TurnBudgetOptions options)
        => options.HardReadOnlyTools is { Length: > 0 } configured
            ? configured
            : TurnBudgetOptions.DefaultHardReadOnlyTools;

    /// <summary>按工具名（大小写不敏感）过滤只读白名单；保留 AITool 引用，不复制工具对象。</summary>
    private static List<AITool> FilterReadOnlyTools(IList<AITool> tools, string[] allowed)
        => tools
            .Where(tool => tool.Name is { Length: > 0 } name
                && allowed.Contains(name, StringComparer.OrdinalIgnoreCase))
            .ToList();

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

    /// <summary>写一行回合预算影子审计；失败只告警一次，绝不影响主流程。</summary>
    private void Write(TurnBudgetAudit? audit, long elapsedMs, string? finish, bool stream)
    {
        if (audit is null || !_options.AuditEnabled)
        {
            return;
        }

        try
        {
            var directory = Path.IsPathRooted(_options.AuditDirectory)
                ? _options.AuditDirectory
                : Path.Combine(AppContext.BaseDirectory, _options.AuditDirectory);
            Directory.CreateDirectory(directory);
            var path = Path.Combine(directory, $"turn-budget-audit-{DateTimeOffset.Now:yyyyMMdd}.jsonl");

            var line = JsonSerializer.Serialize(new
            {
                ts = audit.Ts,
                session = audit.Session,
                purpose = audit.Purpose,
                requests = audit.Requests,
                toolCalls = audit.ToolCalls,
                toolsSchema = audit.ToolsSchema,
                level = audit.Level.ToString().ToLowerInvariant(),
                shadow = audit.Shadow,
                // 实际是否注入提醒（Shadow 恒 false）；interventionType 为 none/soft-reminder/hard-reminder。
                intervened = audit.InterventionType is not null,
                interventionType = audit.InterventionType ?? "none",
                injectedAt = audit.InjectedAt?.ToString("O"),
                // #14-b1 工具裁剪：toolsClipped 表示本次是否实际裁剪；clipMode 为 none/readonly/empty。
                toolsClipped = audit.ClipMode is not null,
                clipMode = audit.ClipMode ?? "none",
                toolsKept = audit.ToolsKept,
                toolsDropped = audit.ToolsDropped,
                // #14-b2 灰度与提额：rolloutHit=global/session/user/workspace/none；override* 记录跨 turn 提额。
                rolloutHit = audit.RolloutHit ?? "global",
                overrideGranted = audit.OverrideGranted,
                overrideSource = audit.OverrideSource,
                overrideExtra = audit.OverrideExtra,
                overrideExpiresAt = audit.OverrideExpiresAt,
                overrideMode = audit.OverrideMode ?? "none",
                softRequests = _options.SoftRequests,
                softToolCalls = _options.SoftToolCalls,
                hardRequests = _options.HardRequests,
                hardToolCalls = _options.HardToolCalls,
                stream,
                ms = elapsedMs,
                finish
            }, JsonOptions);

            lock (WriteLock)
            {
                AppendWithRetry(path, line + Environment.NewLine);
            }
        }
        catch (Exception ex)
        {
            if (Interlocked.Exchange(ref _writeWarned, 1) == 0)
            {
                Logger.Warn("回合预算审计写入失败（后续不再提示）", ex);
            }
        }
    }

    /// <summary>追加一行；多进程共用同一文件时按共享写打开，短暂冲突重试三次。</summary>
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

    /// <summary>单次请求的回合预算审计快照。</summary>
    private sealed record TurnBudgetAudit(
        string? Session,
        string Purpose,
        int Requests,
        int ToolCalls,
        int ToolsSchema,
        TurnBudgetLevel Level,
        bool Shadow,
        DateTimeOffset Ts,
        string? InterventionType,
        string? InterventionInstruction,
        DateTimeOffset? InjectedAt,
        string? ClipMode,
        int ToolsKept,
        int ToolsDropped,
        string? RolloutHit,
        bool OverrideGranted,
        string? OverrideSource,
        string? OverrideExtra,
        string? OverrideExpiresAt,
        string? OverrideMode);

    /// <summary>本次请求的注入决策（级别、审计类型、提醒文案、注入时间）。</summary>
    private sealed record InterventionDecision(
        TurnBudgetLevel Level,
        string Type,
        string Instruction,
        DateTimeOffset InjectedAt);

    /// <summary>本次请求的工具裁剪计划（模式、保留/剔除数量）。</summary>
    private sealed record ClipPlan(TurnBudgetClipMode Mode, int ToolsKept, int ToolsDropped);
}
