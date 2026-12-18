/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Security
*文件名：LoginLockoutPolicy
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/27
*描述：登录失败计数与锁定规则（纯函数，便于单测）
*
*****************************************************************************/

namespace LubanAgentCore.Security;

/// <summary>
/// 登录失败锁定规则：连续失败达到阈值后锁定固定时长。
/// </summary>
/// <remarks>
/// 只对已存在账号计数；未知用户名不落任何状态，避免把锁定状态变成用户名字典探测通道。
/// 锁定到期后从零重新计数，避免「到期后再错一次又锁 30 分钟」。
/// </remarks>
public static class LoginLockoutPolicy
{
    /// <summary>触发锁定的连续失败次数。</summary>
    public const int MaxFailedAttempts = 5;

    /// <summary>每次触发的锁定时长。</summary>
    public static readonly TimeSpan LockoutDuration = TimeSpan.FromMinutes(30);

    /// <summary>凭据错误时的统一文案（不区分用户名不存在与密码错误）。</summary>
    public const string InvalidCredentialsMessage = "用户名或密码错误";

    /// <summary>管理员人工锁定的提示文案。</summary>
    public const string ManualLockedMessage = "账号已被管理员锁定，请联系管理员解锁";

    /// <summary>自动锁定的提示文案模板（<c>{minutes}</c> 为剩余分钟）。</summary>
    public const string LockedTemplate = "密码错误次数过多，账号已锁定，请在 {minutes} 分钟后重试，或联系管理员解锁";

    /// <summary>人工锁定写入的到期时间：远晚于自动锁定时长，用于与自动锁定区分。</summary>
    /// <param name="nowUtc">当前时间（UTC）。</param>
    /// <returns>100 年后的到期时间。</returns>
    public static DateTime ManualLockUntil(DateTime nowUtc) => nowUtc.AddYears(100);

    /// <summary>
    /// 账号是否处于管理员人工锁定。
    /// </summary>
    /// <remarks>自动锁定最长 <see cref="LockoutDuration"/>；到期时间超过「当前时间 + 锁定时长」即判定为人工锁定。</remarks>
    /// <param name="lockedUntil">锁定到期时间（UTC）；为空表示未锁定。</param>
    /// <param name="nowUtc">当前时间（UTC）。</param>
    /// <returns>属于人工锁定返回 true。</returns>
    public static bool IsManuallyLocked(DateTime? lockedUntil, DateTime nowUtc)
        => lockedUntil is { } until && until > nowUtc.Add(LockoutDuration);

    /// <summary>账号是否处于锁定期内。</summary>
    /// <param name="lockedUntil">锁定到期时间（UTC）；为空表示未锁定。</param>
    /// <param name="nowUtc">当前时间（UTC）。</param>
    /// <returns>仍在锁定期内返回 true。</returns>
    public static bool IsLocked(DateTime? lockedUntil, DateTime nowUtc)
        => lockedUntil is { } until && until > nowUtc;

    /// <summary>锁定剩余时长；未锁定返回 <see cref="TimeSpan.Zero"/>。</summary>
    /// <param name="lockedUntil">锁定到期时间（UTC）。</param>
    /// <param name="nowUtc">当前时间（UTC）。</param>
    /// <returns>剩余时长。</returns>
    public static TimeSpan RemainingLockout(DateTime? lockedUntil, DateTime nowUtc)
        => IsLocked(lockedUntil, nowUtc) ? lockedUntil!.Value - nowUtc : TimeSpan.Zero;

    /// <summary>锁定剩余分钟数（向上取整，未锁定时为 0）。</summary>
    /// <param name="lockedUntil">锁定到期时间（UTC）。</param>
    /// <param name="nowUtc">当前时间（UTC）。</param>
    /// <returns>剩余分钟数。</returns>
    public static int RemainingMinutes(DateTime? lockedUntil, DateTime nowUtc)
    {
        var remaining = RemainingLockout(lockedUntil, nowUtc);
        return remaining <= TimeSpan.Zero ? 0 : Math.Max(1, (int)Math.Ceiling(remaining.TotalMinutes));
    }

    /// <summary>本次失败后应写入的锁定到期时间。</summary>
    /// <param name="failedCount">本次失败后的失败次数。</param>
    /// <param name="lockedUntil">当前锁定到期时间（UTC）。</param>
    /// <param name="nowUtc">当前时间（UTC）。</param>
    /// <returns>新的锁定到期时间；未触发锁定或锁定已到期时为 <c>null</c>。</returns>
    public static DateTime? NextLockedUntil(int failedCount, DateTime? lockedUntil, DateTime nowUtc)
    {
        if (IsLocked(lockedUntil, nowUtc))
        {
            return lockedUntil;
        }

        // 只在「本次失败刚好达到阈值」时落锁：计数由登录流程在锁定到期后清零，重计不会一错又锁
        return failedCount == MaxFailedAttempts ? nowUtc + LockoutDuration : null;
    }

    /// <summary>锁定期的提示文案：人工锁定给出专用文案，自动锁定含剩余分钟数。</summary>
    /// <param name="lockedUntil">锁定到期时间（UTC）。</param>
    /// <param name="nowUtc">当前时间（UTC）。</param>
    /// <returns>可直接展示给用户的文案。</returns>
    public static string BuildLockedMessage(DateTime? lockedUntil, DateTime nowUtc)
    {
        var template = BuildLockedTemplate(lockedUntil, nowUtc, out var args);
        return args.Length == 0
            ? template
            : template.Replace("{minutes}", Convert.ToString(args[0], CultureInfo.InvariantCulture), StringComparison.Ordinal);
    }

    /// <summary>
    /// 锁定期的提示文案模板 + 占位符实参。
    /// </summary>
    /// <remarks>
    /// 数字不进源文：多国语言词表按「中文源文 → 键」匹配，拼好数字的句子对不上词条，
    /// 这里把模板与分钟数分开交给宿主按请求语言渲染。
    /// </remarks>
    /// <param name="lockedUntil">锁定到期时间（UTC）。</param>
    /// <param name="nowUtc">当前时间（UTC）。</param>
    /// <param name="args">占位符实参；人工锁定时为空数组。</param>
    /// <returns>文案模板（人工锁定时为完整文案）。</returns>
    public static string BuildLockedTemplate(DateTime? lockedUntil, DateTime nowUtc, out object?[] args)
    {
        if (IsManuallyLocked(lockedUntil, nowUtc))
        {
            args = [];
            return ManualLockedMessage;
        }

        args = [Math.Max(1, RemainingMinutes(lockedUntil, nowUtc))];
        return LockedTemplate;
    }
}