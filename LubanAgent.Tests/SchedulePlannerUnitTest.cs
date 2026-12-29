/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：SchedulePlannerUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：定时任务到期计划纯函数单测
*
*****************************************************************************/

using LubanAgentCore.Entities;
using LubanAgentCore.Services.Schedules;

namespace LubanAgent.Tests;

[TestClass]
public class SchedulePlannerUnitTest
{
    /// <summary>固定 UTC+8 时区，避免用例依赖机器时区。</summary>
    private static readonly TimeZoneInfo Utc8 =
        TimeZoneInfo.CreateCustomTimeZone("utc+8-test", TimeSpan.FromHours(8), "UTC+8", "UTC+8");

    private static DbScheduleTask Cron(string id, DateTime next) => new()
    {
        TaskId = id, TriggerType = "Cron", Cron = "0 9 * * *", Enabled = true, Completed = false, NextRunAt = next,
    };

    [TestMethod]
    public void Plan_正常到期_推进NextRunAt并按窗口判CatchUp()
    {
        var now = new DateTime(2026, 12, 28, 9, 0, 5);
        var fresh = Cron("t1", now.AddSeconds(-5));
        var stale = Cron("t2", now.AddHours(-3));

        var plan = SchedulePlanner.Plan([fresh, stale], _ => false, now, TimeSpan.FromSeconds(30), Utc8);

        var first = plan.Single(p => p.Task.TaskId == "t1");
        Assert.AreEqual("Scheduled", first.TriggerKind);
        Assert.AreEqual(new DateTime(2026, 12, 29, 9, 0, 0), first.NextRunAt);

        var second = plan.Single(p => p.Task.TaskId == "t2");
        Assert.AreEqual("CatchUp", second.TriggerKind);
        Assert.IsFalse(second.Skip);
    }

    [TestMethod]
    public void Plan_执行中_Cron跳过并推进_CatchUp窗口合并为一条()
    {
        var now = new DateTime(2026, 12, 28, 9, 0, 5);
        var task = Cron("t1", now.AddHours(-3));

        var plan = SchedulePlanner.Plan([task], id => id == "t1", now, TimeSpan.FromSeconds(30), Utc8);

        var item = plan.Single();
        Assert.IsTrue(item.Skip);
        Assert.AreEqual("CatchUp", item.TriggerKind);
        Assert.AreEqual(new DateTime(2026, 12, 29, 9, 0, 0), item.NextRunAt);
    }

    [TestMethod]
    public void Plan_一次性到期未执行_计划终态_执行中跳过也置终态()
    {
        var now = new DateTime(2026, 12, 28, 9, 0, 5);
        DbScheduleTask Once() => new()
        {
            TaskId = "o1", TriggerType = "Once", RunAt = now.AddMinutes(-1), Enabled = true, Completed = false,
            NextRunAt = now.AddMinutes(-1),
        };

        var run = SchedulePlanner.Plan([Once()], _ => false, now, TimeSpan.FromSeconds(30), Utc8).Single();
        Assert.IsFalse(run.Skip);
        Assert.IsTrue(run.CompleteOnce);
        Assert.IsNull(run.NextRunAt);

        var skipped = SchedulePlanner.Plan([Once()], _ => true, now, TimeSpan.FromSeconds(30), Utc8).Single();
        Assert.IsTrue(skipped.Skip);
        Assert.IsTrue(skipped.CompleteOnce);
    }
}
