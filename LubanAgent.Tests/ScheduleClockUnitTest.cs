/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：ScheduleClockUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：定时任务时间计算单测（纯函数，不碰数据库）
*
*****************************************************************************/

using LubanAgentCore.Entities;
using LubanAgentCore.Services.Schedules;

namespace LubanAgent.Tests;

[TestClass]
public class ScheduleClockUnitTest
{
    /// <summary>固定 UTC+8 时区，避免用例依赖机器时区。</summary>
    private static readonly TimeZoneInfo Utc8 =
        TimeZoneInfo.CreateCustomTimeZone("utc+8-test", TimeSpan.FromHours(8), "UTC+8", "UTC+8");

    [TestMethod]
    public void NextCron_每天9点_0859得当天_0900得次日()
    {
        var now = new DateTime(2026, 12, 28, 8, 59, 0);
        Assert.AreEqual(new DateTime(2026, 12, 28, 9, 0, 0), ScheduleClock.NextCron("0 9 * * *", now, Utc8));

        var atNine = new DateTime(2026, 12, 28, 9, 0, 0);
        Assert.AreEqual(new DateTime(2026, 12, 29, 9, 0, 0), ScheduleClock.NextCron("0 9 * * *", atNine, Utc8));
    }

    [TestMethod]
    public void NextCron_每6小时_跨日边界()
    {
        var now = new DateTime(2026, 12, 28, 20, 10, 0);
        Assert.AreEqual(new DateTime(2026, 12, 29, 0, 0, 0), ScheduleClock.NextCron("0 */6 * * *", now, Utc8));
    }

    [TestMethod]
    public void NextCron_工作日0845_周五0900得下周一()
    {
        var now = new DateTime(2026, 12, 25, 9, 0, 0);
        Assert.AreEqual(new DateTime(2026, 12, 28, 8, 45, 0), ScheduleClock.NextCron("45 8 * * 1-5", now, Utc8));
    }

    [TestMethod]
    public void NextCron_非法表达式抛FormatException_6段被拒()
    {
        Assert.ThrowsExactly<FormatException>(() => ScheduleClock.NextCron("not a cron", DateTime.Now, Utc8));
        Assert.IsFalse(ScheduleClock.IsValidCron("0 0 9 * * *"));
        Assert.ThrowsExactly<FormatException>(() => ScheduleClock.NextCron("0 0 9 * * *", DateTime.Now, Utc8));
    }

    [TestMethod]
    public void KindOf_窗口内外()
    {
        var now = new DateTime(2026, 12, 28, 10, 0, 0);
        Assert.AreEqual("Scheduled", ScheduleClock.KindOf(now, now.AddSeconds(-20), TimeSpan.FromSeconds(60)));
        Assert.AreEqual("CatchUp", ScheduleClock.KindOf(now, now.AddHours(-1), TimeSpan.FromSeconds(60)));
    }

    [TestMethod]
    public void IsDue_停用_已完成_未到期_均为false()
    {
        var now = new DateTime(2026, 12, 28, 10, 0, 0);
        static DbScheduleTask Make(DateTime? next) => new()
        {
            TriggerType = "Cron", Cron = "0 9 * * *", Enabled = true, Completed = false, NextRunAt = next,
        };

        Assert.IsTrue(ScheduleClock.IsDue(Make(now.AddMinutes(-1)), now));

        var disabled = Make(now.AddMinutes(-1));
        disabled.Enabled = false;
        Assert.IsFalse(ScheduleClock.IsDue(disabled, now));

        var done = Make(now.AddMinutes(-1));
        done.Completed = true;
        Assert.IsFalse(ScheduleClock.IsDue(done, now));

        Assert.IsFalse(ScheduleClock.IsDue(Make(null), now));
        Assert.IsFalse(ScheduleClock.IsDue(Make(now.AddMinutes(1)), now));

        var onceFuture = new DbScheduleTask
        {
            TriggerType = "Once", RunAt = now.AddMinutes(5), Enabled = true, Completed = false,
            NextRunAt = now.AddMinutes(-1),
        };
        Assert.IsFalse(ScheduleClock.IsDue(onceFuture, now));
    }

    [TestMethod]
    public void AfterRun_Cron得下次_Once得null()
    {
        var now = new DateTime(2026, 12, 28, 10, 0, 0);
        var cron = new DbScheduleTask { TriggerType = "Cron", Cron = "0 9 * * *" };
        Assert.AreEqual(new DateTime(2026, 12, 29, 9, 0, 0), ScheduleClock.AfterRun(cron, now, Utc8));

        var once = new DbScheduleTask { TriggerType = "Once", RunAt = now };
        Assert.IsNull(ScheduleClock.AfterRun(once, now, Utc8));
    }

    [TestMethod]
    public void NextFor_新建Cron不返回过去()
    {
        var now = new DateTime(2026, 12, 28, 10, 0, 0);
        var next = ScheduleClock.NextFor("Cron", "0 9 * * *", null, now, Utc8);
        Assert.IsTrue(next > now);
        Assert.AreEqual(new DateTime(2026, 12, 29, 9, 0, 0), next);
    }
}
