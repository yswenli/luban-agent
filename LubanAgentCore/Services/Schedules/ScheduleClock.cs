/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Schedules
*文件名：ScheduleClock
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：定时任务时间计算（纯函数，无 IO）
*
*****************************************************************************/

using Cronos;

namespace LubanAgentCore.Services.Schedules;

/// <summary>
/// 定时任务触发类型常量。
/// </summary>
public static class ScheduleTriggerTypes
{
    /// <summary>按 cron 表达式重复触发。</summary>
    public const string Cron = "Cron";

    /// <summary>到指定时间执行一次。</summary>
    public const string Once = "Once";
}

/// <summary>
/// 定时任务执行状态常量。
/// </summary>
public static class ScheduleRunStatus
{
    /// <summary>运行中。</summary>
    public const string Running = "Running";

    /// <summary>成功结束。</summary>
    public const string Success = "Success";

    /// <summary>失败结束。</summary>
    public const string Failed = "Failed";

    /// <summary>因冲突被跳过。</summary>
    public const string Skipped = "Skipped";
}

/// <summary>
/// 定时任务触发来源常量。
/// </summary>
public static class ScheduleTriggerKinds
{
    /// <summary>按计划触发。</summary>
    public const string Scheduled = "Scheduled";

    /// <summary>手动立即执行。</summary>
    public const string Manual = "Manual";

    /// <summary>进程离线补跑。</summary>
    public const string CatchUp = "CatchUp";
}

/// <summary>
/// 定时任务时间计算（纯静态函数，无 IO；入参带当前时间与时区，便于单测）。
/// </summary>
public static class ScheduleClock
{
    /// <summary>
    /// 计算 cron 表达式在 <paramref name="now"/> 之后的下一次触发时刻。
    /// </summary>
    /// <param name="cron">5 段 cron 表达式（分 时 日 月 周）。</param>
    /// <param name="now">当前服务器本地时间。</param>
    /// <param name="tz">服务器时区。</param>
    /// <returns>下一次触发时刻（<see cref="DateTimeKind.Unspecified"/>）；表达式无解时为 <c>null</c>。</returns>
    /// <exception cref="FormatException">表达式无法解析或不是 5 段。</exception>
    public static DateTime? NextCron(string cron, DateTime now, TimeZoneInfo tz)
    {
        var expression = ParseCron(cron);
        var nowOffset = ToOffset(now, tz);
        var next = expression.GetNextOccurrence(nowOffset, tz);
        return next is null ? null : DateTime.SpecifyKind(next.Value.LocalDateTime, DateTimeKind.Unspecified);
    }

    /// <summary>
    /// 判断 cron 表达式是否合法（必须为 5 段：分 时 日 月 周）。
    /// </summary>
    /// <param name="cron">cron 表达式。</param>
    /// <returns>合法返回 <c>true</c>。</returns>
    public static bool IsValidCron(string cron)
    {
        try
        {
            _ = ParseCron(cron);
            return true;
        }
        catch (FormatException)
        {
            return false;
        }
    }

    /// <summary>
    /// 计算新建 / 编辑 / 启用时的下次执行时刻。
    /// </summary>
    /// <param name="triggerType"><see cref="ScheduleTriggerTypes"/> 中的值。</param>
    /// <param name="cron">cron 表达式（<c>Cron</c> 时必填）。</param>
    /// <param name="runAt">一次性执行时间（<c>Once</c> 时必填）。</param>
    /// <param name="now">当前服务器本地时间。</param>
    /// <param name="tz">服务器时区。</param>
    /// <returns>下次执行时刻。</returns>
    public static DateTime NextFor(string triggerType, string? cron, DateTime? runAt, DateTime now, TimeZoneInfo tz)
    {
        if (string.Equals(triggerType, ScheduleTriggerTypes.Once, StringComparison.Ordinal))
        {
            return runAt ?? throw new FormatException("缺少一次性执行时间");
        }

        return NextCron(cron ?? string.Empty, now, tz)
            ?? throw new FormatException("cron 表达式没有未来触发时刻");
    }

    /// <summary>
    /// 判定触发来源：距计划时刻超过一个窗口即为离线补跑。
    /// </summary>
    /// <param name="now">当前服务器本地时间。</param>
    /// <param name="due">计划执行时刻。</param>
    /// <param name="window">判定窗口（通常为轮询间隔的两倍）。</param>
    /// <returns><see cref="ScheduleTriggerKinds.CatchUp"/> 或 <see cref="ScheduleTriggerKinds.Scheduled"/>。</returns>
    public static string KindOf(DateTime now, DateTime due, TimeSpan window)
        => now - due > window ? ScheduleTriggerKinds.CatchUp : ScheduleTriggerKinds.Scheduled;

    /// <summary>
    /// 判断任务此刻是否到期：已启用、未完成、<c>NextRunAt</c> 不晚于当前时间；
    /// 一次性任务还要求 <c>RunAt</c> 已到。
    /// </summary>
    /// <param name="task">任务实体。</param>
    /// <param name="now">当前服务器本地时间。</param>
    /// <returns>到期返回 <c>true</c>。</returns>
    public static bool IsDue(DbScheduleTask task, DateTime now)
    {
        if (!task.Enabled || task.Completed) return false;
        if (task.NextRunAt is not DateTime next || next > now) return false;
        if (string.Equals(task.TriggerType, ScheduleTriggerTypes.Once, StringComparison.Ordinal))
        {
            return task.RunAt is DateTime runAt && runAt <= now;
        }

        return true;
    }

    /// <summary>
    /// 触发后的下次执行时刻：<c>Cron</c> 取下一次 cron 触发，<c>Once</c> 为 <c>null</c>。
    /// </summary>
    /// <param name="task">任务实体。</param>
    /// <param name="now">当前服务器本地时间。</param>
    /// <param name="tz">服务器时区。</param>
    /// <returns>下次执行时刻；一次性任务为 <c>null</c>。</returns>
    public static DateTime? AfterRun(DbScheduleTask task, DateTime now, TimeZoneInfo tz)
    {
        if (string.Equals(task.TriggerType, ScheduleTriggerTypes.Once, StringComparison.Ordinal))
        {
            return null;
        }

        return NextCron(task.Cron ?? string.Empty, now, tz);
    }

    /// <summary>解析 5 段 cron 表达式；不合法统一抛 <see cref="FormatException"/>。</summary>
    private static CronExpression ParseCron(string? cron)
    {
        if (string.IsNullOrWhiteSpace(cron))
            throw new FormatException("cron 表达式不能为空");

        try
        {
            return CronExpression.Parse(cron.Trim(), CronFormat.Standard);
        }
        catch (CronFormatException ex)
        {
            throw new FormatException(ex.Message, ex);
        }
    }

    /// <summary>把本地时间按给定时区换算为带偏移的 <see cref="DateTimeOffset"/>。</summary>
    private static DateTimeOffset ToOffset(DateTime now, TimeZoneInfo tz)
    {
        var unspecified = DateTime.SpecifyKind(now, DateTimeKind.Unspecified);
        return new DateTimeOffset(unspecified, tz.GetUtcOffset(unspecified));
    }
}
