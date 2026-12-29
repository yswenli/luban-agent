/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Schedules
*文件名：SchedulePlanner
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：到期任务计划（纯函数，无 IO）：判触发来源、是否跳过、推进后的下次时刻
*
*****************************************************************************/

namespace LubanAgentCore.Services.Schedules;

/// <summary>
/// 单条到期任务的执行计划。
/// </summary>
/// <param name="Task">到期任务。</param>
/// <param name="TriggerKind">触发来源：<c>Scheduled</c> / <c>CatchUp</c>。</param>
/// <param name="Skip">是否因执行中而跳过本次触发。</param>
/// <param name="NextRunAt">推进后的下次执行时刻；一次性任务为 <c>null</c>。</param>
/// <param name="CompleteOnce">是否为一次性任务（终态后须置 <c>Completed</c> 并停用）。</param>
public sealed record SchedulePlanItem(
    DbScheduleTask Task,
    string TriggerKind,
    bool Skip,
    DateTime? NextRunAt,
    bool CompleteOnce);

/// <summary>
/// 到期任务的执行计划。纯函数，便于脱离数据库与后台循环单测。
/// </summary>
public static class SchedulePlanner
{
    /// <summary>
    /// 为到期任务列表生成执行计划。
    /// </summary>
    /// <param name="due">到期任务（已启用、未完成且 <c>NextRunAt &lt;= now</c>）。</param>
    /// <param name="isActive">判断任务是否正在执行（单任务互斥）。</param>
    /// <param name="now">当前服务器本地时间。</param>
    /// <param name="interval">调度轮询间隔（判定补跑的窗口为其两倍）。</param>
    /// <param name="tz">服务器时区。</param>
    /// <returns>与入参一一对应的执行计划。</returns>
    public static IReadOnlyList<SchedulePlanItem> Plan(
        IReadOnlyList<DbScheduleTask> due,
        Func<string, bool> isActive,
        DateTime now,
        TimeSpan interval,
        TimeZoneInfo tz)
    {
        ArgumentNullException.ThrowIfNull(due);
        ArgumentNullException.ThrowIfNull(isActive);
        ArgumentNullException.ThrowIfNull(tz);

        if (due.Count == 0) return Array.Empty<SchedulePlanItem>();

        var window = interval * 2;
        var items = new List<SchedulePlanItem>(due.Count);

        foreach (var task in due)
        {
            // NextRunAt 为空（或晚于当前时间）的任务不应出现在到期清单里；这里仍做一次防御。
            if (task.NextRunAt is not DateTime next || next > now) continue;

            var triggerKind = ScheduleClock.KindOf(now, next, window);
            var skip = isActive(task.TaskId);

            // 跳过与正常触发共用同一套推进口径：Cron 推进到下一次，Once 置终态；
            // 一次性任务被跳过时也必须置终态，否则下一 tick 会再次命中而无限重试。
            var completeOnce = task.TriggerType == ScheduleTriggerTypes.Once;
            var nextRunAt = completeOnce ? null : ScheduleClock.AfterRun(task, now, tz);

            items.Add(new SchedulePlanItem(task, triggerKind, skip, nextRunAt, completeOnce));
        }

        return items;
    }
}
