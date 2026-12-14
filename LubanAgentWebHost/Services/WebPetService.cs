/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebPetService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/2
*描述：桌宠社交：自己档案的读取与名字申请/改名
*
*****************************************************************************/

using LubanAgentCore.PetSocial;

namespace LubanAgentWebHost.Services;

/// <summary>
/// 桌宠档案业务：申请名字、改名、查询自己的档案。
/// </summary>
/// <remarks>
/// 做成静态类而不是注入式服务：SAEA 用 <c>BaseType.FullName == "SAEA.MVC.Controller"</c>
/// 收集控制器，控制器不参与 <c>LubanAgentCore</c> 的内部 DI 容器，
/// 因此业务一律走静态类（与 <see cref="WebPetPresenceService"/> 同风格）。
///
/// 名字合法性与查重规则不在这里重复实现：校验交给 <see cref="PetNames"/>，
/// 占名冲突交给仓储抛 <see cref="InvalidOperationException"/>，本类只负责把它们串起来并回填名字缓存。
/// </remarks>
public static class WebPetService
{
    /// <summary>档案仓储；测试通过 <see cref="SetRepositoryForTests"/> 换成内存实现。</summary>
    private static IPetRepository? _repo;

    /// <summary>正在回源查名字的用户；同一用户并发只查一次库。</summary>
    private static readonly ConcurrentDictionary<string, byte> Warming = new(StringComparer.Ordinal);

    /// <summary>确认「还没有宠物档案」的用户在此时刻之前不再回源查库。</summary>
    /// <remarks>
    /// 未取名的用户每次心跳都会缓存未命中，若不设负缓存就会每 8 秒查一次 SQLite，
    /// 而绝大多数在线用户根本没有宠物档案。查不到后记 60 秒，取名成功时立即清掉。
    /// </remarks>
    private static readonly ConcurrentDictionary<string, DateTime> NoPetUntil = new(StringComparer.Ordinal);

    /// <summary>负缓存有效期：未取名用户最多每分钟回源一次。</summary>
    private static readonly TimeSpan NoPetTtl = TimeSpan.FromSeconds(60);

    /// <summary>
    /// 取仓储：延迟到首次使用才构造真实实现。
    /// </summary>
    /// <remarks>
    /// 不能在静态字段初始化时直接 <c>new PetRepository()</c>：构造会访问 <c>LuBanOrm</c>，
    /// 而测试工程未初始化 ORM，字段初始化先于注入执行会让假仓储无法生效。
    /// 并发首用最多多构造一个实例，无副作用。
    /// </remarks>
    private static IPetRepository Repo => _repo ??= new PetRepository();

    /// <summary>
    /// 替换仓储实现（仅供测试注入内存假仓储）。
    /// </summary>
    /// <param name="repo">仓储实现。</param>
    internal static void SetRepositoryForTests(IPetRepository repo)
        => _repo = repo ?? throw new ArgumentNullException(nameof(repo));

    /// <summary>
    /// 重置进程级静态状态（仅供测试清理）。
    /// </summary>
    /// <remarks>
    /// 仓储引用、进行中的回源标记与负缓存都是静态的，用例之间不清理会互相影响
    /// （例如上一个用例注入的假仓储让下一个用例读不到预期数据）。
    /// </remarks>
    internal static void ResetForTests()
    {
        _repo = null;
        Warming.Clear();
        NoPetUntil.Clear();
    }

    /// <summary>
    /// 查询当前用户的桌宠档案。
    /// </summary>
    /// <param name="userId">当前登录身份。</param>
    /// <returns>档案；尚未取名为 <c>null</c>。</returns>
    public static async Task<PetMineDto?> GetMine(string userId)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);

        var pet = await Repo.GetByUserIdAsync(userId).ConfigureAwait(false);
        if (pet is null)
        {
            return null;
        }

        // 命中即回填：在线列表靠这份缓存展示名字，避免心跳路径反复查库。
        // 用 TryAdd 而非 Set：本方法可能比一次改名慢，覆盖会把新名字回退成旧名字。
        PetNameCache.TryAdd(userId, pet.Name);

        // 读取层归一化旧狗品种；不写数据库，下一次 Claim 成功时再物理更新。
        if (!PetProfile.TryResolve(pet.Species, pet.Breed, pet.Species, pet.Breed,
                out var normalizedSpecies, out var normalizedBreed))
        {
            normalizedSpecies = pet.Species == PetProfile.Dog ? PetProfile.Dog : PetProfile.Cat;
            normalizedBreed = normalizedSpecies == PetProfile.Dog
                ? PetProfile.DefaultDogBreed
                : PetProfile.DefaultCatBreed;
        }

        return new PetMineDto(pet.Name, normalizedSpecies, normalizedBreed);
    }

    /// <summary>
    /// 缓存未命中时回源一次，把名字补进 <see cref="PetNameCache"/>。
    /// </summary>
    /// <remarks>
    /// 心跳路径不等待这次查询：缓存里已有名字直接返回，未命中先按未取名上报，
    /// 查完由下一轮心跳带上（最多晚一个轮询周期）。宿主重启后缓存为空的场景靠它自愈，
    /// 不必等用户打开设置页。
    ///
    /// 查询失败一律吞掉——测试工程没有初始化 ORM，真实仓储构造即抛异常，
    /// 异常若漏到未观察任务会把宿主带崩；失败时保持未取名，下次心跳再试。
    ///
    /// 查不到档案时写入 60 秒负缓存（见 <see cref="NoPetUntil"/>）：未取名用户占在线人数的多数，
    /// 否则每次心跳都会为同一个「确实没有档案」的结论查一次库。
    /// </remarks>
    /// <param name="userId">要补名字的用户标识。</param>
    internal static async Task WarmNameAsync(string userId)
    {
        if (string.IsNullOrWhiteSpace(userId) || !string.IsNullOrEmpty(PetNameCache.Get(userId)))
        {
            return;
        }

        // 刚确认过没有档案的用户，负缓存期内不再回源
        if (NoPetUntil.TryGetValue(userId, out var noPetUntil))
        {
            if (noPetUntil > DateTime.UtcNow)
            {
                return;
            }

            NoPetUntil.TryRemove(userId, out _);
        }

        // 同一用户的心跳可能并发进来，只让第一个真正查库
        if (!Warming.TryAdd(userId, 0))
        {
            return;
        }

        try
        {
            // Repo 的惰性构造也在 try 内：没有 ORM 时构造就会抛，必须一并吞掉
            var pet = await Repo.GetByUserIdAsync(userId).ConfigureAwait(false);
            if (pet is not null)
            {
                PetNameCache.TryAdd(userId, pet.Name);
                NoPetUntil.TryRemove(userId, out _);
            }
            else
            {
                NoPetUntil[userId] = DateTime.UtcNow + NoPetTtl;
            }
        }
        catch
        {
            /* 查询失败保持未取名，下次心跳再试 */
        }
        finally
        {
            Warming.TryRemove(userId, out _);
        }
    }

    /// <summary>
    /// 申请名字或改名。
    /// </summary>
    /// <param name="userId">当前登录身份。</param>
    /// <param name="name">用户输入的名字（原样展示，查重按小写键）。</param>
    /// <param name="species">宠物种类；空表示沿用已有值或默认值。</param>
    /// <param name="breed">宠物品种；空表示沿用已有值或默认值。</param>
    /// <returns>保存后的档案。</returns>
    /// <exception cref="ArgumentException">名字为空、长度不合法、含不可见字符，或种类/品种不合法。</exception>
    /// <exception cref="InvalidOperationException">名字已被其他用户占用。</exception>
    public static async Task<PetMineDto> Claim(string userId, string name, string? species = null, string? breed = null)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);

        if (!PetNames.TryValidate(name, out var valid))
        {
            throw new ArgumentException("名字不合法", nameof(name));
        }

        // 冲突由仓储抛 InvalidOperationException，控制器据此映射 409，此处不吞不转
        var saved = await Repo.UpsertAsync(userId, valid, species, breed).ConfigureAwait(false);
        PetNameCache.Set(userId, saved.Name);

        // 取名成功即解除「没有档案」的负缓存
        NoPetUntil.TryRemove(userId, out _);
        return new PetMineDto(saved.Name, saved.Species, saved.Breed);
    }
}
