/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：PetNameCache
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/2
*描述：桌宠名字的内存缓存（在线列表与邀请提示只需名字，避免每次心跳查库）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 桌宠名字的进程内缓存。
/// </summary>
/// <remarks>
/// 名字是低频写入、高频读取的数据：心跳与访友查询每几秒触发一次，
/// 每次都查库没有必要，故在申请/改名与读取自己档案时回填，供在线列表直接取用。
///
/// 只缓存名字，不缓存档案本身——档案的正确性以 <c>ai_pet</c> 表为准，
/// 缓存未命中时由调用方回源查询并回填。
/// 写入口径分两种：申请/改名用 <see cref="Set"/>（覆盖，改名必须生效）；
/// 回源读取用 <see cref="TryAdd"/>（只补空洞，避免慢查询把新名字覆盖回旧名字）。
/// </remarks>
public static class PetNameCache
{
    private static readonly ConcurrentDictionary<string, string> Names =
        new(StringComparer.Ordinal);

    /// <summary>
    /// 写入用户当前宠物名。
    /// </summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="name">宠物名（空串表示无名字）。</param>
    public static void Set(string userId, string name)
    {
        if (string.IsNullOrWhiteSpace(userId))
        {
            return;
        }

        Names[userId] = name ?? "";
    }

    /// <summary>
    /// 仅当缓存中没有该用户时写入名字（回源读取用）。
    /// </summary>
    /// <remarks>
    /// 读路径（查自己档案、心跳回源）必须用本方法而不是 <see cref="Set"/>：
    /// 慢查询可能在用户改名成功并已写入新名字之后才返回，若直接覆盖就把新名字回退成旧名字。
    /// 「只补空洞、不覆盖已有值」即可杜绝这种写回竞争。
    /// </remarks>
    /// <param name="userId">用户标识。</param>
    /// <param name="name">宠物名；空值直接忽略。</param>
    /// <returns>真正写入返回 <c>true</c>；参数为空或已存在返回 <c>false</c>。</returns>
    public static bool TryAdd(string userId, string name)
    {
        if (string.IsNullOrWhiteSpace(userId) || string.IsNullOrWhiteSpace(name))
        {
            return false;
        }

        return Names.TryAdd(userId, name);
    }

    /// <summary>
    /// 读取用户当前宠物名。
    /// </summary>
    /// <param name="userId">用户标识。</param>
    /// <returns>缓存中的名字；未命中或参数为空时返回空串。</returns>
    public static string Get(string userId)
    {
        if (string.IsNullOrWhiteSpace(userId))
        {
            return "";
        }

        return Names.TryGetValue(userId, out var name) ? name : "";
    }

    /// <summary>
    /// 移除用户的缓存条目（删账号时释放）。
    /// </summary>
    /// <param name="userId">用户标识。</param>
    public static void Remove(string userId)
    {
        if (!string.IsNullOrWhiteSpace(userId))
        {
            Names.TryRemove(userId, out _);
        }
    }
}
