/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Services
*文件名： WebPetService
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

        // 命中即回填：在线列表靠这份缓存展示名字，避免心跳路径反复查库
        PetNameCache.Set(userId, pet.Name);
        return new PetMineDto(pet.Name);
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
    /// </remarks>
    /// <param name="userId">要补名字的用户标识。</param>
    internal static async Task WarmNameAsync(string userId)
    {
        if (string.IsNullOrWhiteSpace(userId) || !string.IsNullOrEmpty(PetNameCache.Get(userId)))
        {
            return;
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
                PetNameCache.Set(userId, pet.Name);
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
    /// <returns>保存后的档案。</returns>
    /// <exception cref="ArgumentException">名字为空、超长或含控制字符。</exception>
    /// <exception cref="InvalidOperationException">名字已被其他用户占用。</exception>
    public static async Task<PetMineDto> Claim(string userId, string name)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);

        if (!PetNames.TryValidate(name, out var valid))
        {
            throw new ArgumentException("名字不合法", nameof(name));
        }

        // 冲突由仓储抛 InvalidOperationException，控制器据此映射 409，此处不吞不转
        var saved = await Repo.UpsertAsync(userId, valid).ConfigureAwait(false);
        PetNameCache.Set(userId, saved.Name);
        return new PetMineDto(saved.Name);
    }
}
