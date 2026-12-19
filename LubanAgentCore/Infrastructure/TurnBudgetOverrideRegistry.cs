/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Infrastructure
*文件名：TurnBudgetOverrideRegistry
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/19
*描述：#14-b2 D1 跨 turn 用户提额的会话级内存 Registry（DI 单例）。用户在 Hard 收敛后点“继续”
*      会发起新 turn，turn 级 TurnBudgetState 会重建，故提额授权保存在会话级字典中，带 TTL 与
*      每 grant 应用次数上限；重启失效（首期可接受），命中/应用由 TurnBudgetChatClient 写守卫审计。
*
*****************************************************************************/

using LubanAgentCore.Configuration;

namespace LubanAgentCore.Infrastructure;

/// <summary>
/// 跨 turn 的用户提额授权（#14-b2 D1）。
/// </summary>
public sealed class TurnBudgetOverrideGrant
{
    /// <summary>所属会话 ID。</summary>
    public required string SessionId { get; init; }

    /// <summary>授权写入时间（UTC）。</summary>
    public required DateTimeOffset GrantedAt { get; init; }

    /// <summary>过期时间（UTC）；过期后 TryGet 返回 false。</summary>
    public required DateTimeOffset ExpiresAt { get; init; }

    /// <summary>本次提额增加的请求数。</summary>
    public required int ExtraRequests { get; init; }

    /// <summary>本次提额增加的工具调用数。</summary>
    public required int ExtraToolCalls { get; init; }

    /// <summary>来源（user/api 等），用于审计。</summary>
    public required string Source { get; init; }

    /// <summary>提额生效方式（ExtendThreshold/SkipClip）。</summary>
    public required string OverrideMode { get; init; }

    /// <summary>已被守卫应用的次数（跨 turn 累计，达 OverrideMaxPerTurn 后失效）。
    /// 用公开字段而非属性，以便 <see cref="Interlocked.Increment(ref int)"/> 原子递增。</summary>
    public int UsedCount;
}

/// <summary>
/// 会话级提额 Registry（#14-b2 D1）：DI 单例，<c>ConcurrentDictionary&lt;sessionId, grant&gt;</c>，
/// 带 TTL 与每 grant 应用次数上限；线程安全，惰性过期（不做后台定时器）。
/// </summary>
public sealed class TurnBudgetOverrideRegistry
{
    private readonly ConcurrentDictionary<string, TurnBudgetOverrideGrant> _grants =
        new(StringComparer.OrdinalIgnoreCase);

    private readonly TurnBudgetOptions _options;
    private readonly Func<DateTimeOffset> _clock;

    /// <summary>创建 Registry；<paramref name="clock"/> 仅用于单元测试控制时间，生产默认 UTC 时钟。</summary>
    public TurnBudgetOverrideRegistry(TurnBudgetOptions options, Func<DateTimeOffset>? clock = null)
    {
        _options = options ?? throw new ArgumentNullException(nameof(options));
        _clock = clock ?? (() => DateTimeOffset.UtcNow);
    }

    /// <summary>
    /// 为会话写入/覆盖一个提额 grant。会话为空或 <see cref="TurnBudgetOptions.AllowUserOverride"/>=false 时返回 null（不写入）。
    /// 客户端请求的增量会被 clamp 到配置上限；TTL 取 <see cref="TurnBudgetOptions.OverrideTtlMinutes"/>（&lt;=0 兜底 30 分钟）。
    /// </summary>
    public TurnBudgetOverrideGrant? Grant(
        string? sessionId,
        int? requestedExtraRequests,
        int? requestedExtraToolCalls,
        string? source)
    {
        if (string.IsNullOrWhiteSpace(sessionId) || !_options.AllowUserOverride)
        {
            return null;
        }

        var extraRequests = ClampExtra(requestedExtraRequests, _options.OverrideExtraRequests);
        var extraToolCalls = ClampExtra(requestedExtraToolCalls, _options.OverrideExtraToolCalls);
        var ttlMinutes = _options.OverrideTtlMinutes > 0 ? _options.OverrideTtlMinutes : 30;
        var now = _clock();

        var grant = new TurnBudgetOverrideGrant
        {
            SessionId = sessionId,
            GrantedAt = now,
            ExpiresAt = now.AddMinutes(ttlMinutes),
            ExtraRequests = extraRequests,
            ExtraToolCalls = extraToolCalls,
            Source = string.IsNullOrWhiteSpace(source) ? "user" : source.Trim(),
            OverrideMode = _options.OverrideMode.ToString(),
            UsedCount = 0
        };

        // 同会话重复“继续”：覆盖为最新授权（刷新 TTL/增量/来源，计数归零）。
        _grants[sessionId] = grant;
        return grant;
    }

    /// <summary>
    /// 读取会话当前有效 grant：不存在、已过期或应用次数耗尽均返回 false（惰性移除过期项）。
    /// 本方法不递增 UsedCount；实际应用后由 <see cref="MarkUsed"/> 计数。
    /// </summary>
    public bool TryGet(string? sessionId, out TurnBudgetOverrideGrant? grant)
    {
        grant = null;
        if (string.IsNullOrWhiteSpace(sessionId))
        {
            return false;
        }

        if (!_grants.TryGetValue(sessionId, out var existing) || existing is null)
        {
            return false;
        }

        if (existing.ExpiresAt <= _clock())
        {
            _grants.TryRemove(sessionId, out _);
            return false;
        }

        var maxPerTurn = _options.OverrideMaxPerTurn <= 0 ? 1 : _options.OverrideMaxPerTurn;
        if (existing.UsedCount >= maxPerTurn)
        {
            return false;
        }

        grant = existing;
        return true;
    }

    /// <summary>记录 grant 被守卫实际应用一次（线程安全递增）。</summary>
    public void MarkUsed(string? sessionId)
    {
        if (string.IsNullOrWhiteSpace(sessionId) ||
            !_grants.TryGetValue(sessionId, out var grant) || grant is null)
        {
            return;
        }

        Interlocked.Increment(ref grant.UsedCount);
    }

    /// <summary>移除指定会话的 grant（测试或显式撤销用）。</summary>
    public bool Remove(string? sessionId)
        => !string.IsNullOrWhiteSpace(sessionId) && _grants.TryRemove(sessionId, out _);

    private static int ClampExtra(int? requested, int configuredMax)
    {
        var max = configuredMax > 0 ? configuredMax : 0;
        if (requested is null or <= 0)
        {
            return max; // 客户端未指定或非法时用配置默认增量
        }

        return Math.Min(requested.Value, max);
    }
}
