/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： WebPetPresenceServiceUnitTest
*描述：桌宠访友在线注册表的上报、查询与入参校验
*
*****************************************************************************/

using LubanAgentWebHost.Models;
using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

/// <summary>
/// 在线注册表是进程级静态状态，测试之间必须互不干扰，因此每个用例使用独立的 userId，
/// 并在结束时显式 <see cref="WebPetPresenceService.Leave"/> 清理自己写入的条目。
/// </summary>
[TestClass]
public class WebPetPresenceServiceUnitTest
{
    private static string NewUser(string tag) => $"test-{tag}-{Guid.NewGuid():N}";

    private static PetPresenceReportRequest Report(
        string species = "cat",
        double scale = 1,
        double x = 10,
        double y = 20,
        string mood = "idle",
        string action = "sit")
        => new(species, scale, x, y, mood, action);

    [TestMethod]
    public void Report_ThenQuery_ReturnsFriendForOtherUser()
    {
        var me = NewUser("me");
        var other = NewUser("other");
        try
        {
            WebPetPresenceService.Report(other, Report());
            var result = WebPetPresenceService.Query(me);

            Assert.IsTrue(result.Friends.Any(f => f.UserId == other), "应能在好友列表里看到另一个用户");
            Assert.IsFalse(result.Friends.Any(f => f.UserId == me), "结果不能包含自己");
            Assert.IsTrue(result.OnlineCount >= 1);
        }
        finally
        {
            WebPetPresenceService.Leave(me);
            WebPetPresenceService.Leave(other);
        }
    }

    [TestMethod]
    public void Query_ExcludesSelf()
    {
        var me = NewUser("self");
        try
        {
            WebPetPresenceService.Report(me, Report());
            var result = WebPetPresenceService.Query(me);

            Assert.IsFalse(result.Friends.Any(f => f.UserId == me), "查询结果必须排除自己");
        }
        finally
        {
            WebPetPresenceService.Leave(me);
        }
    }

    [TestMethod]
    public void Report_ClampsScaleIntoRange()
    {
        var me = NewUser("scale");
        try
        {
            var low = WebPetPresenceService.Report(me, Report(scale: 0.01));
            Assert.AreEqual(0.1, low.Scale, 1e-9, "低于下限应夹到 0.1");

            var high = WebPetPresenceService.Report(me, Report(scale: 999));
            Assert.AreEqual(5, high.Scale, 1e-9, "高于上限应夹到 5");
        }
        finally
        {
            WebPetPresenceService.Leave(me);
        }
    }

    [TestMethod]
    public void Report_RejectsUnknownSpecies()
    {
        var me = NewUser("species");
        try
        {
            var result = WebPetPresenceService.Report(me, Report(species: "dragon"));
            Assert.AreEqual("cat", result.Species, "未知物种应回落成 cat");

            var dog = WebPetPresenceService.Report(me, Report(species: "DOG"));
            Assert.AreEqual("dog", dog.Species);
        }
        finally
        {
            WebPetPresenceService.Leave(me);
        }
    }

    [TestMethod]
    [DataRow("idle")]
    [DataRow("focus")]
    [DataRow("angry-2")]
    [DataRow("under_score")]
    public void Report_KeepsWellFormedTokens(string mood)
    {
        var me = NewUser("mood");
        try
        {
            var result = WebPetPresenceService.Report(me, Report(mood: mood));
            Assert.AreEqual(mood, result.Mood);
        }
        finally
        {
            WebPetPresenceService.Leave(me);
        }
    }

    [TestMethod]
    [DataRow("<script>")]
    [DataRow("has space")]
    [DataRow("中文")]
    public void Report_FallsBackOnMalformedTokens(string mood)
    {
        var me = NewUser("badmood");
        try
        {
            var result = WebPetPresenceService.Report(me, Report(mood: mood));
            Assert.AreEqual("idle", result.Mood, "非法标识应回落默认值，避免把任意文本带进前端");
        }
        finally
        {
            WebPetPresenceService.Leave(me);
        }
    }

    [TestMethod]
    public void Report_RejectsOverlongToken()
    {
        var me = NewUser("longmood");
        try
        {
            var result = WebPetPresenceService.Report(me, Report(mood: new string('a', 40)));
            Assert.AreEqual("idle", result.Mood, "超长标识应回落默认值");
        }
        finally
        {
            WebPetPresenceService.Leave(me);
        }
    }

    [TestMethod]
    public void Report_ClampsNonFiniteCoordinates()
    {
        var me = NewUser("coord");
        try
        {
            var result = WebPetPresenceService.Report(me, Report(x: double.NaN, y: -50));
            Assert.AreEqual(0, result.X, "NaN 应回落 0");
            Assert.AreEqual(0, result.Y, "负坐标应夹到 0");
        }
        finally
        {
            WebPetPresenceService.Leave(me);
        }
    }

    [TestMethod]
    public void Leave_RemovesEntry()
    {
        var me = NewUser("leave");
        var other = NewUser("watcher");
        try
        {
            WebPetPresenceService.Report(me, Report());
            Assert.IsTrue(WebPetPresenceService.Query(other).Friends.Any(f => f.UserId == me));

            WebPetPresenceService.Leave(me);
            Assert.IsFalse(
                WebPetPresenceService.Query(other).Friends.Any(f => f.UserId == me),
                "下线后不应再出现在好友列表里");
        }
        finally
        {
            WebPetPresenceService.Leave(me);
            WebPetPresenceService.Leave(other);
        }
    }

    [TestMethod]
    public void Report_IsIdempotentPerUser()
    {
        var me = NewUser("idem");
        var other = NewUser("watch2");
        try
        {
            WebPetPresenceService.Report(me, Report(x: 1));
            WebPetPresenceService.Report(me, Report(x: 2));
            WebPetPresenceService.Report(me, Report(x: 3));

            var mine = WebPetPresenceService.Query(other).Friends.Where(f => f.UserId == me).ToList();
            Assert.HasCount(1, mine, "同一用户重复上报应只保留最新一条");
            Assert.AreEqual(3, mine[0].X);
        }
        finally
        {
            WebPetPresenceService.Leave(me);
            WebPetPresenceService.Leave(other);
        }
    }

    [TestMethod]
    public void Query_ThrowsForBlankUserId()
    {
        Assert.ThrowsExactly<ArgumentException>(() => WebPetPresenceService.Query(" "));
    }

    [TestMethod]
    public void Report_ThrowsForBlankUserId()
    {
        Assert.ThrowsExactly<ArgumentException>(() => WebPetPresenceService.Report("", Report()));
    }
}