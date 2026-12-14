/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebPetInviteService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/2
*描述：桌宠社交：邀请、接受/拒绝与「一起玩」配对（同宿主内存态）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 邀请与「一起玩」配对通道。
/// </summary>
/// <remarks>
/// 与 <see cref="WebPetPresenceService"/> 同风格：静态类 + 进程内字典，只在同宿主多用户之间生效，
/// 不落库，多实例部署时各实例互相不可见。三份状态都带短 TTL（邀请 60 秒、配对 60 秒、拒绝回执 60 秒），
/// 让「对方没响应」「页面已关闭」这类没人收场的场景自然过期，不必再发拆除消息。
///
/// 约束：每人同时只允许 1 对配对、1 条待接受邀请，发起新邀请会先结束自己进行中的配对并作废自己此前的邀请；
/// 发起方与目标都必须「在线且已取名」的宠物——名字是邀请提示与好友列表的唯一标识，未取名不可邀请也不可发起；
/// 接受方同样要在线，否则会生下一条对方看不见的单边配对。
/// 对外（<see cref="Poll"/>）只给 <see cref="PetHandles"/> 句柄，内部字典仍按登录身份索引，
/// 身份与句柄的换算集中在 <see cref="Invite"/> / <see cref="Respond"/> 的调用方与 <see cref="Poll"/> 的组装处。
/// </remarks>
public static class WebPetInviteService
{
    /// <summary>邀请等待接受的时长。</summary>
    private static readonly TimeSpan InviteTtl = TimeSpan.FromSeconds(60);

    /// <summary>配对持续时长；到期在 <see cref="Poll"/> 里清理。</summary>
    private static readonly TimeSpan PairTtl = TimeSpan.FromSeconds(60);

    /// <summary>拒绝回执保留时长：发起方在窗口内再次邀请会被挡回，避免「拒绝」形同虚设。</summary>
    private static readonly TimeSpan RejectedTtl = TimeSpan.FromSeconds(60);

    /// <summary>邀请配额窗口长度。</summary>
    private static readonly TimeSpan InviteQuotaWindow = TimeSpan.FromMinutes(10);

    /// <summary>单个用户在 <see cref="InviteQuotaWindow"/> 内允许发出的新邀请数。</summary>
    private const int InviteQuotaLimit = 20;

    /// <summary>过期回执保留时长，够发起方下一轮轮询看到一次「已过期」。</summary>
    private static readonly TimeSpan ExpiredNoticeTtl = TimeSpan.FromSeconds(10);

    /// <summary>当前时刻（UTC）。</summary>
    /// <remarks>
    /// 做成可替换的委托仅为测试：邀请 60 秒、配对 60 秒、拒绝回执 60 秒都是真实等待，
    /// 用例里直接推进这个时钟即可验证 TTL，不必 sleep。
    /// <see cref="ResetForTests"/> 会还原成 <see cref="DateTime.UtcNow"/>。
    /// </remarks>
    internal static Func<DateTime> Now = static () => DateTime.UtcNow;

    /// <summary>待接受邀请：(发起人, 被邀请人) → 过期时刻。</summary>
    private static readonly ConcurrentDictionary<(string From, string To), DateTime> Invites = new();

    /// <summary>进行中的配对：配对标识 → 双方与 TTL。</summary>
    private static readonly ConcurrentDictionary<string, PlayPair> Pairs = new(StringComparer.Ordinal);

    /// <summary>拒绝回执：(发起人, 被邀请人) → 过期时刻。</summary>
    private static readonly ConcurrentDictionary<(string From, string To), DateTime> Rejected = new();

    /// <summary>过期回执：(发起人, 被邀请人) → 保留截止时刻。</summary>
    private static readonly ConcurrentDictionary<(string From, string To), DateTime> ExpiredInvites = new();

    /// <summary>邀请配额记录：(发起人, 被邀请人) → 最近一次邀请时刻。</summary>
    /// <remarks>
    /// 以「目标」为键，同一目标在窗口内重复邀请只记一次，刷新待接受邀请不占额度。
    /// </remarks>
    private static readonly ConcurrentDictionary<(string From, string To), DateTime> InviteHistory = new();

    /// <summary>
    /// 配对写入的互斥锁：保证「结束旧配对 + 写新配对」是一个整体。
    /// </summary>
    /// <remarks>
    /// 只在算配对的地方加锁，读路径（<see cref="Poll"/> / <see cref="SweepExpired"/>）不加：
    /// <see cref="ConcurrentDictionary{TKey,TValue}"/> 的枚举本身安全。
    /// 锁内不做 I/O、不调可能抛异常的校验——校验全部前置，锁内只剩字典操作。
    /// </remarks>
    private static readonly object PairGate = new();

    /// <summary>一对「一起玩」的参与者。</summary>
    /// <param name="A">发起邀请的一方。</param>
    /// <param name="B">接受邀请的一方。</param>
    /// <param name="Expires">配对到期时刻。</param>
    /// <param name="StartedAt">配对建立时刻。</param>
    private sealed record PlayPair(string A, string B, DateTime Expires, DateTime StartedAt);

    /// <summary>
    /// 发起邀请。
    /// </summary>
    /// <remarks>
    /// 同一 (发起人, 被邀请人) 重复发起只刷新过期时间，不会产生重复邀请，也不占配额；
    /// 发起新邀请会作废自己此前发出的其它邀请——每人同时只保留一条待接受邀请。
    /// 拒绝回执未过期前不可再次邀请同一目标，否则「拒绝」没有实际效果。
    /// </remarks>
    /// <param name="from">发起人身份。</param>
    /// <param name="to">被邀请人身份。</param>
    /// <exception cref="ArgumentException">
    /// 发起方离线或未取名、目标为空、是自己、已离线或尚未取名，对方刚拒绝过，或邀请过于频繁。
    /// </exception>
    public static void Invite(string from, string to)
    {
        if (string.IsNullOrWhiteSpace(from))
        {
            throw new ArgumentException("登录身份已失效，请重新登录");
        }

        if (string.IsNullOrWhiteSpace(to))
        {
            throw new ArgumentException("请选择要邀请的宠物");
        }

        // 发起方自己必须在线且已取名：未开启桌宠展示 / 未取名就发不出邀请，
        // 否则对方会收到一条无法回访、也认不出是谁的邀请
        var sender = WebPetPresenceService.GetOnline(from);
        if (sender is null || string.IsNullOrWhiteSpace(sender.Name))
        {
            throw new ArgumentException("请先开启桌宠展示并给宠物取名");
        }

        if (string.Equals(from, to, StringComparison.Ordinal))
        {
            throw new ArgumentException("不能邀请自己");
        }

        var target = WebPetPresenceService.GetOnline(to);
        if (target is null)
        {
            throw new ArgumentException("对方已离线");
        }

        // 未取名的在线宠物同样不可邀请：邀请提示里没有名字，对方也无从判断是谁
        if (string.IsNullOrWhiteSpace(target.Name))
        {
            throw new ArgumentException("对方还没有给宠物取名");
        }

        var now = Now();
        SweepExpired(now);

        // 拒绝回执未过期前直接挡回；过期回执顺手清掉，让下一次邀请正常生效
        if (Rejected.TryGetValue((from, to), out var rejectedUntil))
        {
            if (rejectedUntil > now)
            {
                throw new ArgumentException("对方暂时不想被打扰");
            }

            Rejected.TryRemove((from, to), out _);
        }

        // 同一目标还有效的邀请只刷新 TTL，不重复占配额
        var isRefresh = Invites.TryGetValue((from, to), out var existingUntil) && existingUntil > now;
        if (!isRefresh)
        {
            CheckQuota(from, to, now);
        }

        lock (PairGate)
        {
            // 每人同时仅 1 对：再次发起邀请即结束自己进行中的配对
            EndPairsOf(from);

            // 每人同时仅 1 条待接受邀请：新邀请作废自己此前发出的其它邀请，避免旧目标事后仍能接受
            foreach (var entry in Invites)
            {
                if (string.Equals(entry.Key.From, from, StringComparison.Ordinal)
                    && !entry.Key.Equals((from, to)))
                {
                    Invites.TryRemove(entry.Key, out _);
                }
            }

            Invites[(from, to)] = now + InviteTtl;
        }

        // 重新邀请后旧的「已过期」回执不再成立
        ExpiredInvites.TryRemove((from, to), out _);
    }

    /// <summary>
    /// 接受或拒绝收到的邀请。
    /// </summary>
    /// <remarks>
    /// 接受时建立配对并结束双方原有的其它配对；拒绝只留一条短 TTL 的回执给发起方看。
    /// 发起人或接受方已离线时按「邀请已失效」处理，不建立配对——否则会拿到一条对方根本不在场的单边配对。
    /// 配对建立后顺带清掉双方之间残留的反向邀请，避免双方各自再接受一次、同一个玩闹动作触发两遍。
    /// </remarks>
    /// <param name="userId">被邀请人（当前登录身份）。</param>
    /// <param name="from">邀请发起人。</param>
    /// <param name="accept"><c>true</c> 接受；<c>false</c> 拒绝。</param>
    /// <exception cref="InvalidOperationException">邀请不存在或已过期，或接受方自己尚未开启桌宠展示。</exception>
    public static void Respond(string userId, string from, bool accept)
    {
        if (string.IsNullOrWhiteSpace(userId))
        {
            throw new ArgumentException("登录身份已失效，请重新登录");
        }

        var now = Now();
        if (string.IsNullOrWhiteSpace(from)
            || !Invites.TryRemove((from, userId), out var expires)
            || expires <= now)
        {
            throw new InvalidOperationException("邀请不存在或已过期");
        }

        if (!accept)
        {
            Rejected[(from, userId)] = now + RejectedTtl;
            return;
        }

        // 接受方自己也必须在线且已取名：否则会生下一条只有发起方看得见的单边配对
        var me = WebPetPresenceService.GetOnline(userId);
        if (me is null || string.IsNullOrWhiteSpace(me.Name))
        {
            throw new InvalidOperationException("请先开启桌宠展示并给宠物取名");
        }

        // 发起人已离线：不接受，避免生下一条只有接受方存在的单边配对
        if (WebPetPresenceService.GetOnline(from) is null)
        {
            throw new InvalidOperationException("邀请已失效");
        }

        lock (PairGate)
        {
            EndPairsOf(from);
            EndPairsOf(userId);
            Pairs[Guid.NewGuid().ToString("N")] = new PlayPair(from, userId, now + PairTtl, now);
        }

        // 配对建立后清掉双方残留的反向邀请，避免同一段关系被接受两次、玩闹动作触发两遍
        Invites.TryRemove((userId, from), out _);
    }

    /// <summary>
    /// 拉取当前用户的社交状态（前端每 8 秒轮询一次）。
    /// </summary>
    /// <remarks>
    /// 顺带清理过期条目，使整套状态不需要独立的后台定时器。
    /// 自己已离线时一律返回空：关掉桌宠后不该再被旧邀请打扰，也不该继续持有配对。
    /// 配对里对方已离线时不再下发（离线即拆对），但条目本身留到 TTL 到期再删，
    /// 避免双方心跳抖动一下就把配对拆掉；同理，发起方已离线或名字为空的邀请也不再下发
    /// （对方已不可能接受，留着只会让弹窗卡片挂到 TTL 结束）。
    /// </remarks>
    /// <param name="userId">当前登录身份。</param>
    /// <returns>收到的邀请、我发出的邀请与进行中的配对；自己离线时三项皆空。</returns>
    public static PollDto Poll(string userId)
    {
        if (string.IsNullOrWhiteSpace(userId))
        {
            throw new ArgumentException("登录身份已失效，请重新登录");
        }

        if (WebPetPresenceService.GetOnline(userId) is null)
        {
            return new PollDto(new List<InviteDto>(), new List<OutgoingDto>(), new List<PlayDto>());
        }

        var now = Now();
        SweepExpired(now);

        var invites = new List<InviteDto>();
        var outgoing = new List<OutgoingDto>();
        var plays = new List<PlayDto>();

        foreach (var entry in Invites)
        {
            if (entry.Value <= now)
            {
                continue;
            }

            var (from, to) = entry.Key;
            if (string.Equals(to, userId, StringComparison.Ordinal))
            {
                // 发起方已离线或名字被清空：接受方已不可能接受这条邀请，不必再下发
                var sender = WebPetPresenceService.GetOnline(from);
                if (sender is null || string.IsNullOrWhiteSpace(sender.Name))
                {
                    continue;
                }

                invites.Add(new InviteDto(PetHandles.For(from), sender.Name, sender.Species, entry.Value));
            }
            else if (string.Equals(from, userId, StringComparison.Ordinal))
            {
                outgoing.Add(new OutgoingDto(PetHandles.For(to), "waiting"));
            }
        }

        foreach (var entry in Rejected)
        {
            if (entry.Value <= now || !string.Equals(entry.Key.From, userId, StringComparison.Ordinal))
            {
                continue;
            }

            outgoing.Add(new OutgoingDto(PetHandles.For(entry.Key.To), "rejected"));
        }

        // 过期回执：仅在没有重新发出有效邀请时下发，避免同一目标同时出现「等待中」与「已过期」
        foreach (var entry in ExpiredInvites)
        {
            if (entry.Value <= now || !string.Equals(entry.Key.From, userId, StringComparison.Ordinal))
            {
                continue;
            }

            if (Invites.TryGetValue(entry.Key, out var live) && live > now)
            {
                continue;
            }

            outgoing.Add(new OutgoingDto(PetHandles.For(entry.Key.To), "expired"));
        }

        foreach (var entry in Pairs)
        {
            var pair = entry.Value;
            if (pair.Expires <= now)
            {
                continue;
            }

            var other = string.Equals(pair.A, userId, StringComparison.Ordinal)
                ? pair.B
                : string.Equals(pair.B, userId, StringComparison.Ordinal) ? pair.A : null;
            if (other is null)
            {
                continue;
            }

            var partner = WebPetPresenceService.GetOnline(other);
            if (partner is null)
            {
                continue;
            }

            var role = string.Equals(pair.A, userId, StringComparison.Ordinal) ? "inviter" : "invitee";
            plays.Add(new PlayDto(
                entry.Key,
                PetHandles.For(other),
                ReadName(other, partner),
                partner.Species,
                role,
                partner.Breed,
                pair.StartedAt));
        }

        // 稳定排序，前端可直接按顺序渲染
        invites.Sort(static (a, b) => string.CompareOrdinal(a.FromHandle, b.FromHandle));
        outgoing.Sort(static (a, b) => string.CompareOrdinal(a.ToHandle, b.ToHandle));
        plays.Sort(static (a, b) => string.CompareOrdinal(a.PartnerHandle, b.PartnerHandle));

        return new PollDto(invites, outgoing, plays);
    }

    /// <summary>
    /// 结束该用户的社交往来（关闭桌宠展示 / 退出登录时调用）。
    /// </summary>
    /// <remarks>
    /// 结束其参与的所有配对，并清掉其作为发起方与接收方的待接受邀请，
    /// 避免对方仍看到一条永远等不到响应的邀请。拒绝回执与配额记录不受影响。
    /// </remarks>
    /// <param name="userId">用户标识；为空时忽略。</param>
    public static void Stop(string userId)
    {
        if (string.IsNullOrWhiteSpace(userId))
        {
            return;
        }

        lock (PairGate)
        {
            EndPairsOf(userId);
            RemoveInvitesOf(userId);
        }
    }

    /// <summary>
    /// 清除某用户的全部社交状态（账号注销时调用）。
    /// </summary>
    /// <remarks>
    /// 与 <see cref="Stop"/> 的区别：这里连拒绝回执、过期回执与邀请配额记录一起清掉，
    /// 账号删除后同一标识重新注册不会继承旧状态。
    /// </remarks>
    /// <param name="userId">用户标识；为空时忽略。</param>
    internal static void PurgeUser(string userId)
    {
        if (string.IsNullOrWhiteSpace(userId))
        {
            return;
        }

        lock (PairGate)
        {
            EndPairsOf(userId);
            RemoveInvitesOf(userId);
        }

        foreach (var entry in Rejected)
        {
            if (Involves(entry.Key, userId))
            {
                Rejected.TryRemove(entry.Key, out _);
            }
        }

        foreach (var entry in ExpiredInvites)
        {
            if (Involves(entry.Key, userId))
            {
                ExpiredInvites.TryRemove(entry.Key, out _);
            }
        }

        foreach (var entry in InviteHistory)
        {
            if (Involves(entry.Key, userId))
            {
                InviteHistory.TryRemove(entry.Key, out _);
            }
        }
    }

    /// <summary>
    /// 清空全部状态（仅供测试，避免进程级静态字典跨用例泄漏）。
    /// </summary>
    internal static void ResetForTests()
    {
        Invites.Clear();
        Pairs.Clear();
        Rejected.Clear();
        ExpiredInvites.Clear();
        InviteHistory.Clear();
        Now = static () => DateTime.UtcNow;
    }

    /// <summary>
    /// 把一条待接受邀请直接置为已过期（仅供测试，避免用例真等 60 秒）。
    /// </summary>
    /// <param name="from">邀请发起人。</param>
    /// <param name="to">被邀请人。</param>
    internal static void ExpireInviteForTests(string from, string to)
    {
        if (!Invites.TryRemove((from, to), out _))
        {
            return;
        }

        ExpiredInvites[(from, to)] = Now() + ExpiredNoticeTtl;
    }

    /// <summary>
    /// 把一条拒绝回执直接置为已过期（仅供测试，避免用例真等 60 秒）。
    /// </summary>
    /// <param name="from">被拒绝的发起人。</param>
    /// <param name="to">拒绝方。</param>
    internal static void ExpireRejectForTests(string from, string to)
    {
        if (Rejected.ContainsKey((from, to)))
        {
            Rejected[(from, to)] = Now() - TimeSpan.FromSeconds(1);
        }
    }

    /// <summary>
    /// 取展示用宠物名：优先心跳窗口内的名字，缺失时回落到名字缓存。
    /// </summary>
    /// <remarks>
    /// 心跳组装 DTO 时读缓存，改名后若还没上报过一轮，DTO 里的名字仍是旧值或空；
    /// 缓存由申请/改名即时回填，因此空名字时以缓存为准。
    /// </remarks>
    /// <param name="userId">目标用户标识。</param>
    /// <param name="online">该用户当前在线状态；离线为 <c>null</c>。</param>
    private static string ReadName(string userId, PetPresenceDto? online)
        => string.IsNullOrWhiteSpace(online?.Name) ? PetNameCache.Get(userId) : online!.Name;

    /// <summary>统计并记入邀请配额；超出窗口内上限时抛异常。</summary>
    /// <param name="from">发起人身份。</param>
    /// <param name="to">被邀请人身份。</param>
    /// <param name="now">当前时刻。</param>
    /// <exception cref="ArgumentException">窗口内新邀请数已达上限。</exception>
    private static void CheckQuota(string from, string to, DateTime now)
    {
        var windowStart = now - InviteQuotaWindow;
        var recent = 0;
        foreach (var entry in InviteHistory)
        {
            // 顺手清掉滑出窗口的记录，使字典规模与活跃用户数同量级
            if (entry.Value <= windowStart)
            {
                InviteHistory.TryRemove(entry.Key, out _);
                continue;
            }

            if (string.Equals(entry.Key.From, from, StringComparison.Ordinal))
            {
                recent++;
            }
        }

        if (recent >= InviteQuotaLimit)
        {
            throw new ArgumentException("邀请太频繁，请稍后再试");
        }

        InviteHistory[(from, to)] = now;
    }

    /// <summary>结束某个用户参与的所有配对（每人同时仅 1 对）。</summary>
    /// <param name="userId">用户标识。</param>
    private static void EndPairsOf(string userId)
    {
        foreach (var entry in Pairs)
        {
            if (string.Equals(entry.Value.A, userId, StringComparison.Ordinal)
                || string.Equals(entry.Value.B, userId, StringComparison.Ordinal))
            {
                Pairs.TryRemove(entry.Key, out _);
            }
        }
    }

    /// <summary>移除与该用户相关的待接受邀请（发起方与接收方两个方向）。</summary>
    /// <param name="userId">用户标识。</param>
    private static void RemoveInvitesOf(string userId)
    {
        foreach (var entry in Invites)
        {
            if (Involves(entry.Key, userId))
            {
                Invites.TryRemove(entry.Key, out _);
            }
        }
    }

    /// <summary>判断一条 (发起人, 被邀请人) 记录是否涉及该用户。</summary>
    /// <param name="key">记录键。</param>
    /// <param name="userId">用户标识。</param>
    private static bool Involves((string From, string To) key, string userId)
        => string.Equals(key.From, userId, StringComparison.Ordinal)
            || string.Equals(key.To, userId, StringComparison.Ordinal);

    /// <summary>清掉邀请、配对、拒绝回执与过期回执里已过期的条目。</summary>
    /// <param name="now">当前时刻。</param>
    private static void SweepExpired(DateTime now)
    {
        foreach (var entry in Invites)
        {
            if (entry.Value <= now)
            {
                // 先留一条「已过期」回执给发起方看到，再删邀请
                ExpiredInvites[entry.Key] = now + ExpiredNoticeTtl;
                Invites.TryRemove(entry.Key, out _);
            }
        }

        foreach (var entry in Pairs)
        {
            if (entry.Value.Expires <= now)
            {
                Pairs.TryRemove(entry.Key, out _);
            }
        }

        foreach (var entry in Rejected)
        {
            if (entry.Value <= now)
            {
                Rejected.TryRemove(entry.Key, out _);
            }
        }

        foreach (var entry in ExpiredInvites)
        {
            if (entry.Value <= now)
            {
                ExpiredInvites.TryRemove(entry.Key, out _);
            }
        }
    }
}