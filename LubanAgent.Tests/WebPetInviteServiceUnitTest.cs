/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： WebPetInviteServiceUnitTest
*描述：桌宠邀请通道：邀请可见性、接受/拒绝、离线拆对与入参校验
*
*****************************************************************************/

using LubanAgentWebHost.Models;
using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

/// <summary>
/// 邀请通道与 <see cref="WebPetPresenceService"/>、<see cref="PetNameCache"/> 共用进程级静态状态，
/// 因此每个用例使用独立 userId，结束时下线、清名字缓存并清空邀请/配对字典。
/// </summary>
/// <remarks>
/// 邀请要求目标「在线且已取名」，而在线状态里的名字是在上报那一刻从缓存读入的，
/// 所以必须先 <see cref="PetNameCache.Set"/> 再 <see cref="WebPetPresenceService.Report"/>。
/// </remarks>
[TestClass]
public class WebPetInviteServiceUnitTest
{
    private static string NewUser(string tag) => $"test-invite-{tag}-{Guid.NewGuid():N}";

    private static PetPresenceReportRequest Report(string species = "cat")
        => new(species, 1, 0, 0, "idle", "sit");

    /// <summary>让用户以指定名字/物种上线（先写名字缓存，再上报心跳）。</summary>
    private static void Online(string userId, string name, string species = "cat")
    {
        PetNameCache.Set(userId, name);
        WebPetPresenceService.Report(userId, Report(species));
    }

    /// <summary>下线、清名字缓存并清空邀请/配对，避免静态状态跨用例泄漏。</summary>
    private static void Cleanup(params string[] userIds)
    {
        foreach (var id in userIds)
        {
            WebPetPresenceService.Leave(id);
            PetNameCache.Remove(id);
        }

        WebPetInviteService.ResetForTests();
    }

    [TestMethod]
    public void Invite_IsVisibleToTargetAndWaitingForSender()
    {
        var sender = NewUser("sender");
        var target = NewUser("target");
        try
        {
            Online(sender, "阿黄");
            Online(target, "小白", "dog");

            WebPetInviteService.Invite(sender, target);

            var targetPoll = WebPetInviteService.Poll(target);
            Assert.HasCount(1, targetPoll.Invites, "被邀请人应看到一条待接受邀请");
            Assert.AreEqual(sender, targetPoll.Invites[0].FromUserId);
            Assert.AreEqual("阿黄", targetPoll.Invites[0].Name, "邀请应带发起人宠物名");
            Assert.AreEqual("cat", targetPoll.Invites[0].Species);
            Assert.IsEmpty(targetPoll.Outgoing);
            Assert.IsEmpty(targetPoll.Plays, "接受之前不应产生配对");

            var senderPoll = WebPetInviteService.Poll(sender);
            Assert.IsEmpty(senderPoll.Invites, "发起人不应看到自己发出的邀请");
            Assert.HasCount(1, senderPoll.Outgoing);
            Assert.AreEqual(target, senderPoll.Outgoing[0].ToUserId);
            Assert.AreEqual("waiting", senderPoll.Outgoing[0].State);
        }
        finally
        {
            Cleanup(sender, target);
        }
    }

    [TestMethod]
    public void Accept_CreatesPairForBothSides()
    {
        var sender = NewUser("sender");
        var target = NewUser("target");
        try
        {
            Online(sender, "阿黄");
            Online(target, "小白", "dog");
            WebPetInviteService.Invite(sender, target);

            WebPetInviteService.Respond(target, sender, true);

            var senderPoll = WebPetInviteService.Poll(sender);
            var targetPoll = WebPetInviteService.Poll(target);

            Assert.HasCount(1, senderPoll.Plays, "发起人应看到配对");
            Assert.HasCount(1, targetPoll.Plays, "接受方应看到配对");

            var senderPlay = senderPoll.Plays[0];
            var targetPlay = targetPoll.Plays[0];
            Assert.AreEqual(senderPlay.PairId, targetPlay.PairId, "双方拿到的应是同一个配对");
            Assert.AreEqual(target, senderPlay.UserId, "发起人看到的是对方");
            Assert.AreEqual("小白", senderPlay.Name);
            Assert.AreEqual("dog", senderPlay.Species, "物种应取对方上报值");
            Assert.AreEqual("inviter", senderPlay.Role);
            Assert.AreEqual(sender, targetPlay.UserId, "接受方看到的是对方");
            Assert.AreEqual("阿黄", targetPlay.Name);
            Assert.AreEqual("invitee", targetPlay.Role);

            Assert.IsEmpty(senderPoll.Outgoing, "配对照建立后不应再有等待中的邀请");
            Assert.IsEmpty(targetPoll.Invites, "已处理的邀请应被移除");
        }
        finally
        {
            Cleanup(sender, target);
        }
    }

    [TestMethod]
    public void Reject_LeavesNoPairAndReportsRejected()
    {
        var sender = NewUser("sender");
        var target = NewUser("target");
        try
        {
            Online(sender, "阿黄");
            Online(target, "小白");
            WebPetInviteService.Invite(sender, target);

            WebPetInviteService.Respond(target, sender, false);

            var senderPoll = WebPetInviteService.Poll(sender);
            Assert.IsEmpty(senderPoll.Plays, "拒绝不应建立配对");
            Assert.HasCount(1, senderPoll.Outgoing);
            Assert.AreEqual(target, senderPoll.Outgoing[0].ToUserId);
            Assert.AreEqual("rejected", senderPoll.Outgoing[0].State, "发起人应看到被拒绝");

            Assert.IsEmpty(WebPetInviteService.Poll(target).Invites, "已处理的邀请应被移除");
        }
        finally
        {
            Cleanup(sender, target);
        }
    }

    [TestMethod]
    public void Accept_ThrowsWhenSenderWentOffline()
    {
        var sender = NewUser("sender");
        var target = NewUser("target");
        try
        {
            Online(sender, "阿黄");
            Online(target, "小白");
            WebPetInviteService.Invite(sender, target);

            WebPetPresenceService.Leave(sender);

            // 发起人已离线：不能建立只有接受方存在的单边配对
            Assert.ThrowsExactly<InvalidOperationException>(
                () => WebPetInviteService.Respond(target, sender, true));
            Assert.IsEmpty(WebPetInviteService.Poll(target).Plays, "发起人离线时不应产生配对");
        }
        finally
        {
            Cleanup(sender, target);
        }
    }

    [TestMethod]
    public void Plays_DropWhenPartnerGoesOffline()
    {
        var sender = NewUser("sender");
        var target = NewUser("target");
        try
        {
            Online(sender, "阿黄");
            Online(target, "小白");
            WebPetInviteService.Invite(sender, target);
            WebPetInviteService.Respond(target, sender, true);
            Assert.HasCount(1, WebPetInviteService.Poll(sender).Plays);

            WebPetPresenceService.Leave(target);

            Assert.IsEmpty(
                WebPetInviteService.Poll(sender).Plays,
                "对方离线即拆对，不能继续下发配合对方已不在场的配对");
        }
        finally
        {
            Cleanup(sender, target);
        }
    }

    [TestMethod]
    public void Invite_Twice_KeepsOnlyOneWaitingEntry()
    {
        var sender = NewUser("sender");
        var target = NewUser("target");
        try
        {
            Online(sender, "阿黄");
            Online(target, "小白");

            WebPetInviteService.Invite(sender, target);
            WebPetInviteService.Invite(sender, target);

            Assert.HasCount(1, WebPetInviteService.Poll(target).Invites, "重复邀请只刷新，不叠加");
            Assert.HasCount(1, WebPetInviteService.Poll(sender).Outgoing);
        }
        finally
        {
            Cleanup(sender, target);
        }
    }

    [TestMethod]
    public void Invite_EndsOwnPreviousPair()
    {
        var first = NewUser("first");
        var second = NewUser("second");
        var newcomer = NewUser("newcomer");
        try
        {
            Online(first, "甲");
            Online(second, "乙");
            Online(newcomer, "丙");

            WebPetInviteService.Invite(first, second);
            WebPetInviteService.Respond(second, first, true);
            Assert.HasCount(1, WebPetInviteService.Poll(first).Plays);

            WebPetInviteService.Invite(first, newcomer);

            Assert.IsEmpty(WebPetInviteService.Poll(first).Plays, "每人同时仅 1 对，新邀请应结束旧配对");
            Assert.IsEmpty(WebPetInviteService.Poll(second).Plays, "旧配对对另一方同样应结束");
            Assert.HasCount(1, WebPetInviteService.Poll(newcomer).Invites);
        }
        finally
        {
            Cleanup(first, second, newcomer);
        }
    }

    [TestMethod]
    public void Invite_RejectsSelf()
    {
        var me = NewUser("self");
        try
        {
            Online(me, "自己");
            Assert.ThrowsExactly<ArgumentException>(() => WebPetInviteService.Invite(me, me));
        }
        finally
        {
            Cleanup(me);
        }
    }

    [TestMethod]
    public void Invite_RejectsBlankTarget()
    {
        var me = NewUser("blank");
        try
        {
            Online(me, "自己");
            Assert.ThrowsExactly<ArgumentException>(() => WebPetInviteService.Invite(me, ""));
            Assert.ThrowsExactly<ArgumentException>(() => WebPetInviteService.Invite(me, "   "));
        }
        finally
        {
            Cleanup(me);
        }
    }

    [TestMethod]
    public void Invite_RejectsOfflineTarget()
    {
        var me = NewUser("me");
        var offline = NewUser("offline");
        try
        {
            Online(me, "自己");
            PetNameCache.Set(offline, "离线宠物");

            // 离线目标不可邀请，即使名字缓存里还有名字
            Assert.ThrowsExactly<ArgumentException>(() => WebPetInviteService.Invite(me, offline));
        }
        finally
        {
            Cleanup(me, offline);
        }
    }

    [TestMethod]
    public void Invite_RejectsUnnamedOnlineTarget()
    {
        var me = NewUser("me");
        var unnamed = NewUser("unnamed");
        try
        {
            Online(me, "自己");
            // 只上报心跳、不写名字缓存：在线但 Name 为空的宠物
            WebPetPresenceService.Report(unnamed, Report());

            // 未取名的在线宠物不可邀请
            Assert.ThrowsExactly<ArgumentException>(() => WebPetInviteService.Invite(me, unnamed));
        }
        finally
        {
            Cleanup(me, unnamed);
        }
    }

    [TestMethod]
    public void Respond_ThrowsWhenInviteMissing()
    {
        var me = NewUser("me");
        var ghost = NewUser("ghost");
        try
        {
            Online(me, "自己");

            // 「不存在或已过期」两种入参都要报同一异常
            Assert.ThrowsExactly<InvalidOperationException>(() => WebPetInviteService.Respond(me, ghost, true));
            Assert.ThrowsExactly<InvalidOperationException>(() => WebPetInviteService.Respond(me, "", false));
        }
        finally
        {
            Cleanup(me, ghost);
        }
    }
}