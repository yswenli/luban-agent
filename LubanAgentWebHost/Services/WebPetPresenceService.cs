/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Services
*文件名： WebPetPresenceService
*描述：桌宠访友：同宿主在线宠物注册表与查询
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 桌宠在线注册表。
/// </summary>
/// <remarks>
/// 做成静态类而不是注入式服务：SAEA 用 <c>BaseType.FullName == "SAEA.MVC.Controller"</c>
/// 收集控制器，控制器不参与 <c>LubanAgentCore</c> 的内部 DI 容器，
/// 因此业务一律走静态类（与 <see cref="WebFileService"/> 同风格）。
///
/// 作用域是「同宿主多用户」：注册表只在当前进程内存里，多实例部署时各实例互相不可见。
/// 身份取登录态 <see cref="WebApi.UserId"/>——公开页面在该属性上会回退成宿主身份，
/// 因此查询前必须确认请求带登录态，否则未登录请求会被当成同一个用户。
/// </remarks>
public static class WebPetPresenceService
{
    /// <summary>超过该时长没有心跳的宠物视为离线。</summary>
    private static readonly TimeSpan OnlineWindow = TimeSpan.FromSeconds(45);

    /// <summary>猫/狗合法品种白名单，与 PetProfile 及前端 catSkins 保持一致。</summary>
    private static readonly HashSet<string> CatBreedIds =
        new(StringComparer.Ordinal) { "black", "white", "tabby", "golden", "calico" };
    private static readonly HashSet<string> DogBreedIds =
        new(StringComparer.Ordinal) { "pomeranian", "husky", "golden", "german", "tugou" };

    /// <summary>清理过期条目的最小间隔，避免每次查询都全表扫描。</summary>
    private static readonly TimeSpan SweepInterval = TimeSpan.FromSeconds(30);

    private static readonly ConcurrentDictionary<string, PetPresenceDto> Online =
        new(StringComparer.Ordinal);

    private static long _lastSweepTicks = DateTime.UtcNow.Ticks;

    /// <summary>
    /// 上报当前宠物状态（心跳）。
    /// </summary>
    /// <remarks>
    /// 前端每 8 秒调一次；页面隐藏时前端会主动停掉轮询，所以 45 秒窗口足够覆盖一次丢包。
    /// 名字只读 <see cref="PetNameCache"/>，不等待查库：心跳频率高，且缓存由申请/改名流程回填。
    /// 缓存未命中（宿主重启后还没人查过档案）时发起一次回源，本轮先按未取名上报，
    /// 查完由下一轮心跳带上——未取名会被排除在好友列表外，晚一拍不影响正确性。
    /// </remarks>
    /// <param name="userId">当前登录身份。</param>
    /// <param name="request">上报内容。</param>
    /// <returns>本次上报落库后的宠物状态。</returns>
    public static PetPresenceDto Report(string userId, PetPresenceReportRequest request)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);
        ArgumentNullException.ThrowIfNull(request);

        var name = PetNameCache.Get(userId);
        if (string.IsNullOrEmpty(name))
        {
            // 不 await：心跳路径不查库；回源内部吞掉异常并自行去重
            _ = WebPetService.WarmNameAsync(userId);
        }

        var now = DateTime.UtcNow;
        var current = new PetPresenceDto(
            userId,
            name,
            ReadSpecies(request.Species),
            ClampScale(request.Scale),
            ClampCoordinate(request.X),
            ClampCoordinate(request.Y),
            ReadToken(request.Mood, "idle"),
            ReadToken(request.Action, "sit"),
            ReadBreed(request.Breed, ReadSpecies(request.Species)),
            now);

        Online[userId] = current;
        SweepExpired(now);
        return current;
    }

    /// <summary>
    /// 查询同宿主内的其它在线宠物。
    /// </summary>
    /// <remarks>
    /// 只有已取名的宠物会出现在 <paramref name="userId"/> 的 <c>friends</c> 里；
    /// 未取名的宠物无法被邀请，因此不进列表。在线总数仍统计所有在线条目（含未取名与自己）。
    /// 别人身份一律以 <see cref="PetHandles"/> 句柄给出，不下发登录身份。
    /// </remarks>
    /// <param name="userId">当前登录身份；结果里不会包含该身份自己的宠物。</param>
    /// <returns>好友列表与在线总数。</returns>
    public static PetFriendsDto Query(string userId)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);
        SweepExpired(DateTime.UtcNow);

        var friends = new List<PetFriendDto>();
        var onlineCount = 0;
        foreach (var pair in Online)
        {
            if (DateTime.UtcNow - pair.Value.UpdatedAt > OnlineWindow)
            {
                continue;
            }

            onlineCount++;
            if (string.IsNullOrEmpty(pair.Value.Name))
            {
                continue;
            }

            if (!string.Equals(pair.Key, userId, StringComparison.Ordinal))
            {
                friends.Add(new PetFriendDto(
                    PetHandles.For(pair.Key),
                    pair.Value.Name,
                    pair.Value.Species,
                    pair.Value.Breed));
            }
        }

        // 稳定排序，便于前端做增量对比
        friends.Sort(static (a, b) => string.CompareOrdinal(a.Handle, b.Handle));
        return new PetFriendsDto(friends, onlineCount);
    }

    /// <summary>
    /// 判断用户的宠物当前是否在线（45 秒心跳窗口内）。
    /// </summary>
    /// <param name="userId">目标用户标识。</param>
    /// <returns>在线为 <c>true</c>；未上报、已下线或心跳过期均为 <c>false</c>。</returns>
    public static bool IsOnline(string userId) => GetOnline(userId) is not null;

    /// <summary>
    /// 取用户当前在线的宠物状态。
    /// </summary>
    /// <param name="userId">目标用户标识。</param>
    /// <returns>45 秒心跳窗口内的宠物状态；未上报、已下线或心跳过期时返回 <c>null</c>。</returns>
    public static PetPresenceDto? GetOnline(string userId)
    {
        if (string.IsNullOrWhiteSpace(userId) || !Online.TryGetValue(userId, out var current))
        {
            return null;
        }

        return DateTime.UtcNow - current.UpdatedAt <= OnlineWindow ? current : null;
    }

    /// <summary>主动下线（页面关闭或关闭桌宠时调用）。</summary>
    /// <param name="userId">当前登录身份。</param>
    public static void Leave(string userId)
    {
        if (!string.IsNullOrWhiteSpace(userId))
        {
            Online.TryRemove(userId, out _);
        }
    }

    /// <summary>清除过期条目。</summary>
    /// <param name="now">当前时刻。</param>
    private static void SweepExpired(DateTime now)
    {
        var last = Interlocked.Read(ref _lastSweepTicks);
        if (now.Ticks - last < SweepInterval.Ticks)
        {
            return;
        }

        // 多线程同时进来时只让一个真正扫描，其余直接返回
        if (Interlocked.CompareExchange(ref _lastSweepTicks, now.Ticks, last) != last)
        {
            return;
        }

        foreach (var pair in Online)
        {
            if (now - pair.Value.UpdatedAt > OnlineWindow)
            {
                Online.TryRemove(pair.Key, out _);
            }
        }
    }

    /// <summary>物种只接受 cat / dog，其它一律按 cat。</summary>
    private static string ReadSpecies(string? value) =>
        string.Equals(value, "dog", StringComparison.OrdinalIgnoreCase) ? "dog" : "cat";

    /// <summary>缩放夹到 0.1~5，与前端滑杆范围一致。</summary>
    private static double ClampScale(double value) =>
        double.IsFinite(value) ? Math.Clamp(value, 0.1, 5) : 1;

    /// <summary>坐标限制在合理视口范围内，防止异常值把好友甩出屏幕。</summary>
    private static double ClampCoordinate(double value) =>
        double.IsFinite(value) ? Math.Clamp(value, 0, 20000) : 0;

    /// <summary>
    /// 品种 id 校验：必须在所属物种的白名单内（与 PetProfile.TryResolve 的口径一致），
    /// 非法值回退到该物种默认品种。跨种类品种会在对方渲染时拿不到外观配置，故在这里挡掉。
    /// </summary>
    private static string ReadBreed(string? value, string species)
    {
        var isDog = string.Equals(species, "dog", StringComparison.Ordinal);
        var fallback = isDog ? "pomeranian" : "tabby";
        var normalized = (value ?? "").Trim().ToLowerInvariant();
        if (normalized.Length == 0 || normalized.Length > 40)
        {
            return fallback;
        }

        foreach (var ch in normalized)
        {
            if (!char.IsAsciiLetterOrDigit(ch) && ch != '-' && ch != '_')
            {
                return fallback;
            }
        }

        // 与前端 CAT_BREEDS / DOG_BREEDS 及 PetProfile 白名单保持一致
        var allowed = isDog ? DogBreedIds : CatBreedIds;
        return allowed.Contains(normalized) ? normalized : fallback;
    }

    /// <summary>情绪/动作标识只允许短横线小写字母与数字，过滤掉注入类字符。</summary>
    private static string ReadToken(string? value, string fallback)
    {
        if (string.IsNullOrWhiteSpace(value) || value.Length > 32)
        {
            return fallback;
        }

        foreach (var ch in value)
        {
            if (!char.IsAsciiLetterOrDigit(ch) && ch != '-' && ch != '_')
            {
                return fallback;
            }
        }

        return value;
    }
}