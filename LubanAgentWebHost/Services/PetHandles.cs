/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：PetHandles
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/2
*描述：桌宠对外句柄：把用户身份映射成不可反推的短标识
*
*****************************************************************************/

using System.Security.Cryptography;

namespace LubanAgentWebHost.Services;

/// <summary>
/// 桌宠对外句柄。
/// </summary>
/// <remarks>
/// 好友列表、邀请与配对这些要过网络的数据一律只带句柄，不带登录身份
/// （登录身份等于小写登录名，暴露出去等于把账号名告诉同宿主的其它用户）。
/// 句柄是「进程密钥 + HMAC-SHA256(身份)」的十六进制前缀，因此：
/// <list type="bullet">
/// <item>不可反推：没有密钥就无法从短前缀枚举出身份；</item>
/// <item>进程内稳定：同一进程内同一身份总是同一个句柄，前端可拿它做列表复用与邀请路由；</item>
/// <item>进程级：进程重启后密钥重新生成，同一身份会换一个新句柄，仅用于展示与邀请路由，不做持久化标识。</item>
/// </list>
/// 正向映射按需缓存（句柄 → 身份），反向解析（邀请、应答时把句柄换回身份）只查这份缓存。
/// 前缀长度 10 位（40 bit）在同宿主（几十人量级）内碰撞概率可忽略；真撞上时按 12 / 14 位逐级加长，
/// 由于是对同一份摘要取更长前缀，加长结果确定且稳定。
/// </remarks>
public static class PetHandles
{
    /// <summary>进程级随机密钥：仅本进程有效，重启即换。</summary>
    private static readonly byte[] Secret = RandomNumberGenerator.GetBytes(32);

    /// <summary>前缀长度候选：先 10 位，碰撞时依次加长到 12 / 14 位。</summary>
    private static readonly int[] HandleLengths = [10, 12, 14];

    /// <summary>句柄 → 身份。既是正向结果的缓存，也是反向解析的唯一依据。</summary>
    private static readonly ConcurrentDictionary<string, string> Owners = new(StringComparer.Ordinal);

    /// <summary>
    /// 取身份对应的对外句柄。
    /// </summary>
    /// <param name="userId">登录身份（即登录名）。空值返回空串。</param>
    /// <returns>本进程内稳定、不可反推的短句柄。</returns>
    public static string For(string userId)
    {
        if (string.IsNullOrEmpty(userId))
        {
            return "";
        }

        var hex = Convert.ToHexStringLower(HMACSHA256.HashData(Secret, Encoding.UTF8.GetBytes(userId)));

        foreach (var length in HandleLengths)
        {
            var handle = hex[..length];
            if (Owners.TryAdd(handle, userId))
            {
                return handle;
            }

            // 已被占用：若占用者就是自己，直接复用（同一身份的重复调用走这里）
            if (Owners.TryGetValue(handle, out var owner)
                && string.Equals(owner, userId, StringComparison.Ordinal))
            {
                return handle;
            }
        }

        // 三级前缀都撞上属于极罕见情况：退回完整摘要，保证同一身份仍拿到稳定且唯一的句柄
        if (!Owners.TryAdd(hex, userId)
            && Owners.TryGetValue(hex, out var fullOwner)
            && !string.Equals(fullOwner, userId, StringComparison.Ordinal))
        {
            // 完整摘要仍然撞上（实际不可能）：此时说明密钥层面的假设已失效，直接抛出让调用方暴露问题
            throw new InvalidOperationException("宠物句柄生成失败");
        }

        return hex;
    }

    /// <summary>
    /// 把句柄换回身份。
    /// </summary>
    /// <param name="handle">对外句柄。</param>
    /// <returns>本进程内签发过的句柄对应身份；空值或未知句柄返回 <c>null</c>。</returns>
    public static string? Resolve(string? handle)
    {
        if (string.IsNullOrEmpty(handle))
        {
            return null;
        }

        return Owners.TryGetValue(handle, out var userId) ? userId : null;
    }

    /// <summary>
    /// 清空反向索引（仅供测试，避免进程级静态字典跨用例泄漏）。密钥保留，句柄仍由同一份摘要算出，只是要重新缓存。
    /// </summary>
    internal static void ResetForTests()
    {
        Owners.Clear();
    }
}