/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WebPetInviteServiceUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/2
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

    /// <summary>本用例上过线的 userId，供 <see cref="CleanupStatics"/> 兜底清理。</summary>
    private readonly List<string> _usedUserIds = [];

    /// <summary>让用户以指定名字/物种上线（先写名字缓存，再上报心跳）。</summary>
    private void Online(string userId, string name, string species = "cat")
    {
        _usedUserIds.Add(userId);
        PetNameCache.Set(userId, name);
        WebPetPresenceService.Report(userId, Report(species));
    }

    /// <summary>
    /// 兜底清理所有参与用例的静态状态：在线记录、名字缓存、邀请/配对/拒绝回执、句柄映射与测试时钟。
    /// </summary>
    /// <remarks>
    /// 各用例已在 <c>finally</c> 里精确清理过；这里防的是断言失败抛出后直接跳出用例、
    /// 留下在线记录或邀请让后续用例看到幽灵宠物。清理都是幂等的。
    /// </remarks>
    [TestCleanup]
    public void CleanupStatics()
    {
        foreach (var id in _usedUserIds)
        {
            WebPetPresenceService.Leave(id);
            PetNameCache.Remove(id);
        }

        _usedUserIds.Clear();
        WebPetInviteService.ResetForTests();
        PetHandles.ResetForTests();
    }

    /// <summary>
    /// 把社交服务的「当前时刻」推到 <paramref name="offset"/> 之后（相对真实时间，不真等）。
    /// </summary>
    /// <remarks>
    /// 只替换 <see cref="WebPetInviteService"/> 的时钟：在线窗口仍按真实时间判定，
    /// 因此推进 60 秒验证配对 TTL 时双方依旧在线，不会被「对方已离线」提前拆对。
    /// </remarks>
    /// <param name="offset">相对当前时刻的前推量。</param>
    private static void AdvanceClock(TimeSpan offset)
    {
        var at = DateTime.UtcNow + offset;
        WebPetInviteService.Now = () => at;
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
            Assert.AreEqual(PetHandles.For(sender), targetPoll.Invites[0].FromHandle, "邀请应带发起人的对外句柄");
            Assert.IsFalse(string.IsNullOrEmpty(targetPoll.Invites[0].FromHandle), "句柄非空才能回发应答");
            Assert.AreNotEqual(sender, targetPoll.Invites[0].FromHandle, "句柄不能等于登录身份");
            Assert.AreEqual("阿黄", targetPoll.Invites[0].Name, "邀请应带发起人宠物名");
            Assert.AreEqual("cat", targetPoll.Invites[0].Species);
            Assert.IsEmpty(targetPoll.Outgoing);
            Assert.IsEmpty(targetPoll.Plays, "接受之前不应产生配对");

            var senderPoll = WebPetInviteService.Poll(sender);
            Assert.IsEmpty(senderPoll.Invites, "发起人不应看到自己发出的邀请");
            Assert.HasCount(1, senderPoll.Outgoing);
            Assert.AreEqual(PetHandles.For(target), senderPoll.Outgoing[0].ToHandle);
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
            Assert.AreEqual(PetHandles.For(target), senderPlay.PartnerHandle, "发起人看到的是对方句柄");
            Assert.IsFalse(string.IsNullOrEmpty(senderPlay.PartnerHandle));
            Assert.AreNotEqual(target, senderPlay.PartnerHandle, "句柄不能等于登录身份");
            Assert.AreEqual("小白", senderPlay.Name);
            Assert.AreEqual("dog", senderPlay.Species, "物种应取对方上报值");
            Assert.AreEqual("inviter", senderPlay.Role);
            Assert.AreEqual(PetHandles.For(sender), targetPlay.PartnerHandle, "接受方看到的是对方句柄");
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
            Assert.AreEqual(PetHandles.For(target), senderPoll.Outgoing[0].ToHandle);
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

    /// <summary>
    /// 发起方自己必须「在线且已取名」：未开桌宠展示 / 未取名的用户发不出邀请，
    /// 否则对方会收到一条无法回访、也认不出是谁的邀请。
    /// </summary>
    [TestMethod]
    public void Invite_RejectsSenderNotReady()
    {
        var offline = NewUser("offline-sender");
        var unnamed = NewUser("unnamed-sender");
        var target = NewUser("target");
        try
        {
            // 只写了名字缓存、从未上报心跳：发起方不在线
            PetNameCache.Set(offline, "离线发起人");
            Online(target, "小白");

            var offlineError = Assert.ThrowsExactly<ArgumentException>(
                () => WebPetInviteService.Invite(offline, target));
            StringAssert.Contains(offlineError.Message, "请先开启桌宠展示并给宠物取名");

            // 在线但未取名：邀请提示里没有名字，同样不可发起
            WebPetPresenceService.Report(unnamed, Report());
            Assert.ThrowsExactly<ArgumentException>(() => WebPetInviteService.Invite(unnamed, target));
        }
        finally
        {
            Cleanup(offline, unnamed, target);
        }
    }

    /// <summary>
    /// 发起方离线后，接受方不应再拿到这条「能发不能收」的邀请：
    /// 服务端已不可能接受，留在列表里只会让弹窗挂到 TTL 结束。
    /// </summary>
    [TestMethod]
    public void Poll_DropsInviteAfterSenderGoesOffline()
    {
        var sender = NewUser("sender");
        var target = NewUser("target");
        try
        {
            Online(sender, "阿黄");
            Online(target, "小白");
            WebPetInviteService.Invite(sender, target);
            Assert.HasCount(1, WebPetInviteService.Poll(target).Invites, "发起方在线时应看到邀请");

            WebPetPresenceService.Leave(sender);

            Assert.IsEmpty(
                WebPetInviteService.Poll(target).Invites,
                "发起方已离线，接受方不可能接受，不应再下发这条邀请");
        }
        finally
        {
            Cleanup(sender, target);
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

    /// <summary>
    /// 接受方自己也必须在线并已取名：关掉桌宠展示后再接受，会生下一条对方看不见的单边配对。
    /// </summary>
    [TestMethod]
    public void Respond_ThrowsWhenResponderWentOffline()
    {
        var sender = NewUser("sender");
        var target = NewUser("target");
        try
        {
            Online(sender, "阿黄");
            Online(target, "小白");
            WebPetInviteService.Invite(sender, target);

            WebPetPresenceService.Leave(target);

            var error = Assert.ThrowsExactly<InvalidOperationException>(
                () => WebPetInviteService.Respond(target, sender, true));
            StringAssert.Contains(error.Message, "请先开启桌宠展示并给宠物取名");
            Assert.IsEmpty(
                WebPetInviteService.Poll(sender).Plays,
                "接受方离线时不应产生只有发起方存在的单边配对");
        }
        finally
        {
            Cleanup(sender, target);
        }
    }

    /// <summary>
    /// 自己离线时轮询一律空：关掉桌宠展示后不该再被旧邀请打扰，也不该继续持有配对。
    /// </summary>
    [TestMethod]
    public void Poll_ReturnsEmptyWhenCallerOffline()
    {
        var sender = NewUser("sender");
        var target = NewUser("target");
        try
        {
            Online(sender, "阿黄");
            Online(target, "小白");
            WebPetInviteService.Invite(sender, target);
            WebPetInviteService.Respond(target, sender, true);

            WebPetPresenceService.Leave(target);

            var poll = WebPetInviteService.Poll(target);
            Assert.IsEmpty(poll.Invites);
            Assert.IsEmpty(poll.Outgoing);
            Assert.IsEmpty(poll.Plays, "自己已离线，不应再拿到配对");
        }
        finally
        {
            Cleanup(sender, target);
        }
    }

    /// <summary>
    /// 拒绝后 60 秒内不可再邀请同一目标，否则「拒绝」只是一次无效果的提示。
    /// </summary>
    [TestMethod]
    public void Invite_BlockedAfterReject()
    {
        var sender = NewUser("sender");
        var target = NewUser("target");
        try
        {
            Online(sender, "阿黄");
            Online(target, "小白");
            WebPetInviteService.Invite(sender, target);
            WebPetInviteService.Respond(target, sender, false);

            var error = Assert.ThrowsExactly<ArgumentException>(
                () => WebPetInviteService.Invite(sender, target));
            StringAssert.Contains(error.Message, "对方暂时不想被打扰");
        }
        finally
        {
            Cleanup(sender, target);
        }
    }

    /// <summary>
    /// 拒绝回执过期后应恢复可邀请，否则一次拒绝会永久拉黑。
    /// </summary>
    [TestMethod]
    public void Invite_AllowedAgainAfterRejectExpires()
    {
        var sender = NewUser("sender");
        var target = NewUser("target");
        try
        {
            Online(sender, "阿黄");
            Online(target, "小白");
            WebPetInviteService.Invite(sender, target);
            WebPetInviteService.Respond(target, sender, false);

            WebPetInviteService.ExpireRejectForTests(sender, target);
            WebPetInviteService.Invite(sender, target);

            Assert.HasCount(1, WebPetInviteService.Poll(target).Invites, "回执过期后应可再次邀请");
        }
        finally
        {
            Cleanup(sender, target);
        }
    }

    /// <summary>
    /// 对同一目标的重复邀请只刷新 TTL，不占配额、不抛「太频繁」，仍然只有一条等待条目。
    /// </summary>
    [TestMethod]
    public void Invite_RefreshSameTargetStillAllowed()
    {
        var sender = NewUser("sender");
        var target = NewUser("target");
        try
        {
            Online(sender, "阿黄");
            Online(target, "小白");

            WebPetInviteService.Invite(sender, target);
            WebPetInviteService.Invite(sender, target);

            var senderPoll = WebPetInviteService.Poll(sender);
            Assert.HasCount(1, senderPoll.Outgoing);
            Assert.AreEqual("waiting", senderPoll.Outgoing[0].State);
        }
        finally
        {
            Cleanup(sender, target);
        }
    }

    /// <summary>
    /// 每人同时只保留一条待接受邀请：新邀请作废自己此前发出的其它邀请。
    /// </summary>
    [TestMethod]
    public void Invite_ClearsOwnOtherPendingInvites()
    {
        var sender = NewUser("sender");
        var first = NewUser("first");
        var second = NewUser("second");
        try
        {
            Online(sender, "阿黄");
            Online(first, "甲");
            Online(second, "乙");

            WebPetInviteService.Invite(sender, first);
            WebPetInviteService.Invite(sender, second);

            var senderPoll = WebPetInviteService.Poll(sender);
            Assert.HasCount(1, senderPoll.Outgoing);
            Assert.AreEqual(PetHandles.For(second), senderPoll.Outgoing[0].ToHandle);
            Assert.IsEmpty(WebPetInviteService.Poll(first).Invites, "旧目标的邀请应被作废");
            Assert.HasCount(1, WebPetInviteService.Poll(second).Invites);
        }
        finally
        {
            Cleanup(sender, first, second);
        }
    }

    /// <summary>
    /// 单个用户在窗口内可发的邀请有上限，超出发起会被告知稍后再试。
    /// </summary>
    [TestMethod]
    public void Invite_RejectsWhenQuotaExceeded()
    {
        var sender = NewUser("quota-sender");
        var targets = new List<string>();
        try
        {
            Online(sender, "阿黄");
            for (var i = 0; i < 20; i++)
            {
                var target = NewUser($"quota-{i}");
                targets.Add(target);
                Online(target, $"宠物{i}");
                WebPetInviteService.Invite(sender, target);
            }

            var overflow = NewUser("quota-overflow");
            targets.Add(overflow);
            Online(overflow, "溢出的宠物");

            var error = Assert.ThrowsExactly<ArgumentException>(
                () => WebPetInviteService.Invite(sender, overflow));
            StringAssert.Contains(error.Message, "邀请太频繁，请稍后再试");
        }
        finally
        {
            Cleanup([sender, .. targets]);
        }
    }

    /// <summary>
    /// Stop 结束该用户全部配对，并清掉两个方向的待接受邀请。
    /// </summary>
    [TestMethod]
    public void Stop_EndsPairAndClearsInvites()
    {
        var me = NewUser("me");
        var partner = NewUser("partner");
        var incoming = NewUser("incoming");
        var later = NewUser("later");
        try
        {
            Online(me, "阿黄");
            Online(partner, "小白");
            Online(incoming, "路人");
            Online(later, "后来者");

            WebPetInviteService.Invite(me, partner);
            WebPetInviteService.Respond(partner, me, true);
            WebPetInviteService.Invite(incoming, me);
            Assert.HasCount(1, WebPetInviteService.Poll(me).Plays);
            Assert.HasCount(1, WebPetInviteService.Poll(me).Invites);

            WebPetInviteService.Stop(me);

            Assert.IsEmpty(WebPetInviteService.Poll(me).Plays, "Stop 后自己的配对应结束");
            Assert.IsEmpty(WebPetInviteService.Poll(partner).Plays, "配对对另一方同样应结束");
            Assert.IsEmpty(WebPetInviteService.Poll(me).Invites, "别人发来的邀请应被清掉");
            Assert.IsEmpty(WebPetInviteService.Poll(incoming).Outgoing, "发起方不应再看到等待中的邀请");

            // 第二个方向：自己发出的邀请同样要清掉
            WebPetInviteService.Invite(me, later);
            Assert.HasCount(1, WebPetInviteService.Poll(later).Invites);

            WebPetInviteService.Stop(me);

            Assert.IsEmpty(WebPetInviteService.Poll(me).Outgoing, "Stop 后自己发出的邀请应被清掉");
            Assert.IsEmpty(WebPetInviteService.Poll(later).Invites);
        }
        finally
        {
            Cleanup(me, partner, incoming, later);
        }
    }

    /// <summary>
    /// 邀请到期后，发起方应看到一次「已过期」，而不是静默消失。
    /// </summary>
    [TestMethod]
    public void Poll_EmitsExpiredForExpiredInvite()
    {
        var sender = NewUser("sender");
        var target = NewUser("target");
        try
        {
            Online(sender, "阿黄");
            Online(target, "小白");
            WebPetInviteService.Invite(sender, target);

            WebPetInviteService.ExpireInviteForTests(sender, target);

            var senderPoll = WebPetInviteService.Poll(sender);
            Assert.IsEmpty(senderPoll.Plays);
            Assert.HasCount(1, senderPoll.Outgoing);
            Assert.AreEqual(PetHandles.For(target), senderPoll.Outgoing[0].ToHandle);
            Assert.AreEqual("expired", senderPoll.Outgoing[0].State);
            Assert.IsEmpty(WebPetInviteService.Poll(target).Invites, "过期邀请不应再下发给目标");
        }
        finally
        {
            Cleanup(sender, target);
        }
    }

    /// <summary>
    /// 接受新邀请时，双方各自的旧配对都要结束——否则 A 那边会一直挂着一段已经不存在的关系。
    /// </summary>
    [TestMethod]
    public void Respond_AcceptEndsBothPreviousPairs()
    {
        var a = NewUser("pair-a");
        var b = NewUser("pair-b");
        var c = NewUser("pair-c");
        try
        {
            Online(a, "甲");
            Online(b, "乙");
            Online(c, "丙");

            WebPetInviteService.Invite(a, b);
            WebPetInviteService.Respond(b, a, true);
            Assert.HasCount(1, WebPetInviteService.Poll(a).Plays, "先建立 A-B 配对");

            // C 邀请 B：只结束 C 自己的配对，A-B 暂时不动
            WebPetInviteService.Invite(c, b);
            Assert.HasCount(1, WebPetInviteService.Poll(a).Plays, "邀请阶段不应拆掉对方的旧配对");

            WebPetInviteService.Respond(b, c, true);

            Assert.IsEmpty(
                WebPetInviteService.Poll(a).Plays,
                "B 接受 C 后，旧配对 A-B 对 A 也应结束（对方不会再来了）");

            var bPoll = WebPetInviteService.Poll(b);
            var cPoll = WebPetInviteService.Poll(c);
            Assert.HasCount(1, bPoll.Plays, "B 应当只剩与 C 的配对");
            Assert.HasCount(1, cPoll.Plays, "C 应当看到与 B 的配对");
            Assert.AreEqual(cPoll.Plays[0].PairId, bPoll.Plays[0].PairId, "双方拿到的是同一个配对");
            Assert.AreEqual(PetHandles.For(b), cPoll.Plays[0].PartnerHandle);
            Assert.AreEqual(PetHandles.For(c), bPoll.Plays[0].PartnerHandle);
            Assert.AreEqual("invitee", bPoll.Plays[0].Role, "B 这次是接受方");
            Assert.AreEqual("inviter", cPoll.Plays[0].Role);
        }
        finally
        {
            Cleanup(a, b, c);
        }
    }

    /// <summary>
    /// 双方互发邀请时，接受一次就必须消费掉这段关系的两条邀请：
    /// 反向邀请留着会让同一段关系被接受第二次，玩闹动作触发两遍。
    /// </summary>
    [TestMethod]
    public void Respond_ClearsReverseInvite_NoDoubleAccept()
    {
        var a = NewUser("reverse-a");
        var b = NewUser("reverse-b");
        try
        {
            Online(a, "甲");
            Online(b, "乙");

            WebPetInviteService.Invite(a, b);
            WebPetInviteService.Invite(b, a);
            Assert.HasCount(1, WebPetInviteService.Poll(a).Invites, "A 应收到 B 的邀请");
            Assert.HasCount(1, WebPetInviteService.Poll(b).Invites, "B 应收到 A 的邀请");

            WebPetInviteService.Respond(b, a, true);

            Assert.IsEmpty(WebPetInviteService.Poll(a).Invites, "配对建立后反向邀请应被清掉");
            Assert.HasCount(1, WebPetInviteService.Poll(a).Plays, "双方只应有一段配对");
            Assert.HasCount(1, WebPetInviteService.Poll(b).Plays, "双方只应有一段配对");

            // 反向邀请已被消费：同一条关系不能再接受一次
            Assert.ThrowsExactly<InvalidOperationException>(
                () => WebPetInviteService.Respond(b, a, true));
            Assert.HasCount(1, WebPetInviteService.Poll(b).Plays, "重复接受不能叠加第二个配对");
        }
        finally
        {
            Cleanup(a, b);
        }
    }

    /// <summary>
    /// 拒绝回执 TTL 到期后恢复可邀请：一次拒绝只挡住一段有限时间，不是永久拉黑。
    /// </summary>
    [TestMethod]
    public void Invite_ReinviteAfterRejectExpires()
    {
        var sender = NewUser("reject-sender");
        var target = NewUser("reject-target");
        try
        {
            Online(sender, "阿黄");
            Online(target, "小白");
            WebPetInviteService.Invite(sender, target);
            WebPetInviteService.Respond(target, sender, false);

            var blocked = Assert.ThrowsExactly<ArgumentException>(
                () => WebPetInviteService.Invite(sender, target));
            StringAssert.Contains(blocked.Message, "对方暂时不想被打扰", "拒绝回执有效期内应挡回");

            // 推进真实时间越过 60 秒拒绝回执窗口（不用 hook、不真等）
            AdvanceClock(TimeSpan.FromSeconds(61));

            WebPetInviteService.Invite(sender, target);

            Assert.HasCount(1, WebPetInviteService.Poll(target).Invites, "回执到期后应能再次邀请");
            Assert.AreEqual(
                "waiting",
                WebPetInviteService.Poll(sender).Outgoing.Single().State,
                "重新邀请后发起方应看到等待中，而不是上一次的拒绝");
        }
        finally
        {
            Cleanup(sender, target);
        }
    }

    /// <summary>
    /// 发起人名字被清空后，这条邀请已认不出是谁，接受方不该再看到它。
    /// </summary>
    /// <remarks>
    /// 心跳只读名字缓存，故清缓存后让该用户重新上报一次，在线记录里的名字就变成空串——
    /// 这正是「用户改了名 / 名字缓存被清理但还没回源」时的真实中间态。
    /// </remarks>
    [TestMethod]
    public void Poll_SkipsInviteWhenSenderNameCleared()
    {
        var sender = NewUser("noname-sender");
        var target = NewUser("noname-target");
        try
        {
            Online(sender, "阿黄");
            Online(target, "小白");
            WebPetInviteService.Invite(sender, target);
            Assert.HasCount(1, WebPetInviteService.Poll(target).Invites, "名字还在时应能看到邀请");

            PetNameCache.Remove(sender);
            WebPetPresenceService.Report(sender, Report());

            Assert.IsEmpty(
                WebPetInviteService.Poll(target).Invites,
                "发起人名字为空，接受方认不出是谁，不应再下发这条邀请");
            Assert.AreEqual(
                "waiting",
                WebPetInviteService.Poll(sender).Outgoing.Single().State,
                "邀请本身仍在等接受，只是不再展示给认不出人的接受方");
        }
        finally
        {
            Cleanup(sender, target);
        }
    }

    /// <summary>
    /// 邀请 60 秒未处理自动作废，且发起方能看到一次「已过期」，过期回执 10 秒后消失。
    /// </summary>
    [TestMethod]
    public void Invite_ExpiresAfterTtl()
    {
        var sender = NewUser("ttl-sender");
        var target = NewUser("ttl-target");
        try
        {
            Online(sender, "阿黄");
            Online(target, "小白");
            WebPetInviteService.Invite(sender, target);

            var live = WebPetInviteService.Poll(target).Invites;
            Assert.HasCount(1, live, "目标应收到待接受邀请");
            var remaining = live[0].ExpiresAt - DateTime.UtcNow;
            Assert.IsTrue(remaining > TimeSpan.FromSeconds(59) && remaining <= TimeSpan.FromSeconds(60), "邀请应携带约 60 秒后的绝对到期时刻供倒计时使用");

            AdvanceClock(TimeSpan.FromSeconds(61));

            Assert.IsEmpty(WebPetInviteService.Poll(target).Invites, "超过 60 秒的邀请不应再下发给目标");

            var outgoing = WebPetInviteService.Poll(sender).Outgoing;
            Assert.HasCount(1, outgoing, "发起方应看到一次过期回执");
            Assert.AreEqual("expired", outgoing[0].State);
            Assert.AreEqual(PetHandles.For(target), outgoing[0].ToHandle);

            // 过期回执只保留 10 秒，够看到一次即可
            AdvanceClock(TimeSpan.FromSeconds(72));
            Assert.IsEmpty(WebPetInviteService.Poll(sender).Outgoing, "过期回执到期后应消失，不能一直挂着");
        }
        finally
        {
            Cleanup(sender, target);
        }
    }

    /// <summary>
    /// 配对 60 秒后到期，双方都不再看到「一起玩」；到期由轮询顺带清理，不需要后台定时器。
    /// </summary>
    [TestMethod]
    public void Pair_ExpiresAfterTtl()
    {
        var sender = NewUser("pairttl-sender");
        var target = NewUser("pairttl-target");
        try
        {
            Online(sender, "阿黄");
            Online(target, "小白");
            WebPetInviteService.Invite(sender, target);
            WebPetInviteService.Respond(target, sender, true);
            Assert.HasCount(1, WebPetInviteService.Poll(sender).Plays);

            AdvanceClock(TimeSpan.FromSeconds(61));

            Assert.IsEmpty(WebPetInviteService.Poll(sender).Plays, "配对 TTL 到期后发起方不应再看到一起玩");
            Assert.IsEmpty(WebPetInviteService.Poll(target).Plays, "配对 TTL 到期后接受方同样不应看到");
        }
        finally
        {
            Cleanup(sender, target);
        }
    }
}
