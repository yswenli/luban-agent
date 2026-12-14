/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WebPetPresenceServiceUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
*描述：桌宠访友在线注册表的上报、查询与入参校验
*
*****************************************************************************/

using LubanAgentWebHost.Models;
using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

/// <summary>
/// 在线注册表与宠物名缓存都是进程级静态状态，测试之间必须互不干扰，因此每个用例使用独立的 userId，
/// 并在结束时显式 <see cref="WebPetPresenceService.Leave"/> 下线、<see cref="PetNameCache.Remove"/> 清名字。
/// </summary>
/// <remarks>
/// 未取名的宠物不进好友列表（也无法被邀请），所以凡期望出现在 <c>friends</c> 里的用户，
/// 必须先 <see cref="PetNameCache.Set"/> 一个名字。
/// </remarks>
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
        string action = "sit",
        string? breed = null)
        => new(species, scale, x, y, mood, action, breed);

    /// <summary>下线并清掉名字缓存，避免静态状态跨用例泄漏。</summary>
    private static void Cleanup(params string[] userIds)
    {
        foreach (var id in userIds)
        {
            WebPetPresenceService.Leave(id);
            PetNameCache.Remove(id);
        }
    }

    [TestMethod]
    public void Report_ThenQuery_ReturnsFriendForOtherUser()
    {
        var me = NewUser("me");
        var other = NewUser("other");
        try
        {
            PetNameCache.Set(other, "咪咪");
            var reported = WebPetPresenceService.Report(other, Report());
            Assert.AreEqual("咪咪", reported.Name, "上报结果应带上缓存里的宠物名");

            var result = WebPetPresenceService.Query(me);
            var friend = result.Friends.Single(f => f.Handle == PetHandles.For(other));

            Assert.AreEqual("咪咪", friend.Name, "好友列表应带名字");
            Assert.AreEqual("cat", friend.Species);
            Assert.IsFalse(string.IsNullOrEmpty(friend.Handle), "好友必须带对外句柄，前端靠它发起邀请");
            Assert.AreNotEqual(other, friend.Handle, "句柄不能等于登录身份（登录身份即登录名）");
            Assert.IsFalse(result.Friends.Any(f => f.Handle == PetHandles.For(me)), "结果不能包含自己");
            Assert.IsTrue(result.OnlineCount >= 1);
        }
        finally
        {
            Cleanup(me, other);
        }
    }

    [TestMethod]
    public void Query_ExcludesSelf()
    {
        var me = NewUser("self");
        try
        {
            PetNameCache.Set(me, "自己");
            WebPetPresenceService.Report(me, Report());
            var result = WebPetPresenceService.Query(me);

            Assert.IsFalse(
                result.Friends.Any(f => f.Handle == PetHandles.For(me)),
                "查询结果必须排除自己");
            Assert.IsFalse(result.Friends.Any(f => f.Name == "自己"), "查询结果不能包含自己的宠物名");
        }
        finally
        {
            Cleanup(me);
        }
    }

    [TestMethod]
    public void Query_ExcludesUnnamedPetFromFriends()
    {
        var me = NewUser("viewer");
        var unnamed = NewUser("noname");
        var named = NewUser("named");
        try
        {
            WebPetPresenceService.Report(unnamed, Report());
            PetNameCache.Set(named, "汪汪");
            WebPetPresenceService.Report(named, Report());

            var result = WebPetPresenceService.Query(me);

            Assert.IsFalse(
                result.Friends.Any(f => f.Handle == PetHandles.For(unnamed)),
                "未取名的宠物不进好友列表，否则会邀请到没有名字的宠物");
            Assert.IsTrue(
                result.Friends.Any(f => f.Handle == PetHandles.For(named)),
                "已取名的在线宠物应出现在好友列表里");
            Assert.IsTrue(result.OnlineCount >= 2, "在线总数仍统计未取名的在线宠物");
        }
        finally
        {
            Cleanup(me, unnamed, named);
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
            Cleanup(me);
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
            Cleanup(me);
        }
    }

    [TestMethod]
    public void Report_DogCoat_KeepsBreed()
    {
        var me = NewUser("dog-coat");
        try
        {
            PetNameCache.Set(me, "汪汪");
            var result = WebPetPresenceService.Report(me, Report(species: "dog", breed: "black_white"));

            Assert.AreEqual("dog", result.Species);
            Assert.AreEqual("black_white", result.Breed);
        }
        finally
        {
            Cleanup(me);
        }
    }

    [TestMethod]
    [DataRow("pomeranian")]
    [DataRow("husky")]
    [DataRow("golden")]
    [DataRow("german")]
    [DataRow("tugou")]
    [DataRow("not-a-real-coat")]
    public void Report_LegacyOrInvalidDogBreed_FallsBackToCream(string breed)
    {
        var me = NewUser("dog-legacy");
        try
        {
            var result = WebPetPresenceService.Report(me, Report(species: "dog", breed: breed));

            Assert.AreEqual("dog", result.Species);
            Assert.AreEqual("cream", result.Breed);
        }
        finally
        {
            Cleanup(me);
        }
    }

    [TestMethod]
    public void Report_CatWithDogBreed_FallsBackToTabby()
    {
        var me = NewUser("cross-species");
        try
        {
            var result = WebPetPresenceService.Report(me, Report(species: "cat", breed: "black_white"));

            Assert.AreEqual("cat", result.Species);
            Assert.AreEqual("tabby", result.Breed);
        }
        finally
        {
            Cleanup(me);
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
            Cleanup(me);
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
            Cleanup(me);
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
            Cleanup(me);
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
            Cleanup(me);
        }
    }

    [TestMethod]
    public void Leave_RemovesEntry()
    {
        var me = NewUser("leave");
        var other = NewUser("watcher");
        try
        {
            PetNameCache.Set(me, "小黄");
            WebPetPresenceService.Report(me, Report());
            Assert.IsTrue(WebPetPresenceService.Query(other).Friends.Any(f => f.Handle == PetHandles.For(me)));

            WebPetPresenceService.Leave(me);
            Assert.IsFalse(
                WebPetPresenceService.Query(other).Friends.Any(f => f.Handle == PetHandles.For(me)),
                "下线后不应再出现在好友列表里");
        }
        finally
        {
            Cleanup(me, other);
        }
    }

    [TestMethod]
    public void Report_IsIdempotentPerUser()
    {
        var me = NewUser("idem");
        var other = NewUser("watch2");
        try
        {
            PetNameCache.Set(me, "多多");
            WebPetPresenceService.Report(me, Report(x: 1));
            WebPetPresenceService.Report(me, Report(x: 2));
            WebPetPresenceService.Report(me, Report(x: 3));

            var mine = WebPetPresenceService.Query(other).Friends
                .Where(f => f.Handle == PetHandles.For(me))
                .ToList();
            Assert.HasCount(1, mine, "同一用户重复上报应只保留一条");
        }
        finally
        {
            Cleanup(me, other);
        }
    }

    [TestMethod]
    public void IsOnline_And_GetOnline_FollowReportAndLeave()
    {
        var me = NewUser("online");
        try
        {
            Assert.IsFalse(WebPetPresenceService.IsOnline(me), "未上报前应视为离线");
            Assert.IsNull(WebPetPresenceService.GetOnline(me));

            PetNameCache.Set(me, "泡泡");
            WebPetPresenceService.Report(me, Report());

            Assert.IsTrue(WebPetPresenceService.IsOnline(me), "上报后应在线");
            var online = WebPetPresenceService.GetOnline(me);
            Assert.IsNotNull(online);
            Assert.AreEqual("泡泡", online!.Name, "邀请流程取对方名字依赖这里");
            Assert.AreEqual("cat", online.Species);

            WebPetPresenceService.Leave(me);

            Assert.IsFalse(WebPetPresenceService.IsOnline(me), "下线后应视为离线");
            Assert.IsNull(WebPetPresenceService.GetOnline(me));
        }
        finally
        {
            Cleanup(me);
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