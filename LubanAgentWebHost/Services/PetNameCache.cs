/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Services
*文件名： PetNameCache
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
