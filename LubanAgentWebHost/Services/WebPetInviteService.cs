/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Services
*文件名： WebPetInviteService
*描述：桌宠社交：邀请、接受/拒绝与「一起玩」配对（同宿主内存态）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 邀请与「一起玩」配对通道。
/// </summary>
/// <remarks>
/// 与 <see cref="WebPetPresenceService"/> 同风格：静态类 + 进程内字典，只在同宿主多用户之间生效，
/// 不落库，多实例部署时各实例互相不可见。三份状态都带短 TTL（邀请 30 秒、配对 60 秒、拒绝回执 10 秒），
/// 让「对方没响应」「页面已关闭」这类没人收场的场景自然过期，不必再发拆除消息。
///
/// 约束：每人同时只允许 1 对配对，发起新邀请会先结束自己进行中的配对；
/// 发起方与目标都必须「在线且已取名」的宠物——名字是邀请提示与好友列表的唯一标识，未取名不可邀请也不可发起。
/// </remarks>
public static class WebPetInviteService
{
    /// <summary>邀请等待接受的时长。</summary>
    private static readonly TimeSpan InviteTtl = TimeSpan.FromSeconds(30);

    /// <summary>配对持续时长；到期在 <see cref="Poll"/> 里清理。</summary>
    private static readonly TimeSpan PairTtl = TimeSpan.FromSeconds(60);

    /// <summary>拒绝回执保留时长，够发起方下一轮轮询看到一次「被拒绝」。</summary>
    private static readonly TimeSpan RejectedTtl = TimeSpan.FromSeconds(10);

    /// <summary>待接受邀请：(发起人, 被邀请人) → 过期时刻。</summary>
    private static readonly ConcurrentDictionary<(string From, string To), DateTime> Invites = new();

    /// <summary>进行中的配对：配对标识 → 双方与 TTL。</summary>
    private static readonly ConcurrentDictionary<string, PlayPair> Pairs = new(StringComparer.Ordinal);

    /// <summary>拒绝回执：(发起人, 被邀请人) → 过期时刻。</summary>
    private static readonly ConcurrentDictionary<(string From, string To), DateTime> Rejected = new();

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
    /// 同一 (发起人, 被邀请人) 重复发起只刷新过期时间，不会产生重复邀请；
    /// 发起人此前被同一目标拒绝过的回执会一并清掉，避免轮询里同时出现「等待中」与「已拒绝」。
    /// </remarks>
    /// <param name="from">发起人身份。</param>
    /// <param name="to">被邀请人身份。</param>
    /// <exception cref="ArgumentException">发起方离线或未取名、目标为空、是自己、已离线或尚未取名。</exception>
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

        var now = DateTime.UtcNow;
        SweepExpired(now);

        // 每人同时仅 1 对：再次发起邀请即结束自己进行中的配对
        lock (PairGate)
        {
            EndPairsOf(from);
        }

        Rejected.TryRemove((from, to), out _);
        Invites[(from, to)] = now + InviteTtl;
    }

    /// <summary>
    /// 接受或拒绝收到的邀请。
    /// </summary>
    /// <remarks>
    /// 接受时建立配对并结束双方原有的其它配对；拒绝只留一条短 TTL 的回执给发起方看。
    /// 发起人已离线时按「邀请已失效」处理，不建立配对——否则接受方会拿到一条对方根本不在场的单边配对。
    /// 配对建立后顺带清掉双方之间残留的反向邀请，避免双方各自再接受一次、同一个玩闹动作触发两遍。
    /// </remarks>
    /// <param name="userId">被邀请人（当前登录身份）。</param>
    /// <param name="from">邀请发起人。</param>
    /// <param name="accept"><c>true</c> 接受；<c>false</c> 拒绝。</param>
    /// <exception cref="InvalidOperationException">邀请不存在或已过期。</exception>
    public static void Respond(string userId, string from, bool accept)
    {
        if (string.IsNullOrWhiteSpace(userId))
        {
            throw new ArgumentException("登录身份已失效，请重新登录");
        }

        var now = DateTime.UtcNow;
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
    /// 配对里对方已离线时不再下发（离线即拆对），但条目本身留到 TTL 到期再删，
    /// 避免双方心跳抖动一下就把配对拆掉；同理，发起方已离线或名字为空的邀请也不再下发
    /// （对方已不可能接受，留着只会让弹窗卡片挂到 TTL 结束）。
    /// </remarks>
    /// <param name="userId">当前登录身份。</param>
    /// <returns>收到的邀请、我发出的邀请与进行中的配对。</returns>
    public static PollDto Poll(string userId)
    {
        if (string.IsNullOrWhiteSpace(userId))
        {
            throw new ArgumentException("登录身份已失效，请重新登录");
        }

        var now = DateTime.UtcNow;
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

                invites.Add(new InviteDto(from, sender.Name, sender.Species));
            }
            else if (string.Equals(from, userId, StringComparison.Ordinal))
            {
                outgoing.Add(new OutgoingDto(to, "waiting"));
            }
        }

        foreach (var entry in Rejected)
        {
            if (entry.Value <= now || !string.Equals(entry.Key.From, userId, StringComparison.Ordinal))
            {
                continue;
            }

            outgoing.Add(new OutgoingDto(entry.Key.To, "rejected"));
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
                other,
                ReadName(other, partner),
                partner.Species,
                role,
                pair.StartedAt));
        }

        // 稳定排序，前端可直接按顺序渲染
        invites.Sort(static (a, b) => string.CompareOrdinal(a.FromUserId, b.FromUserId));
        outgoing.Sort(static (a, b) => string.CompareOrdinal(a.ToUserId, b.ToUserId));
        plays.Sort(static (a, b) => string.CompareOrdinal(a.UserId, b.UserId));

        return new PollDto(invites, outgoing, plays);
    }

    /// <summary>
    /// 清空全部状态（仅供测试，避免进程级静态字典跨用例泄漏）。
    /// </summary>
    internal static void ResetForTests()
    {
        Invites.Clear();
        Pairs.Clear();
        Rejected.Clear();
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

    /// <summary>清掉邀请、配对与拒绝回执里已过期的条目。</summary>
    /// <param name="now">当前时刻。</param>
    private static void SweepExpired(DateTime now)
    {
        foreach (var entry in Invites)
        {
            if (entry.Value <= now)
            {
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
    }
}
