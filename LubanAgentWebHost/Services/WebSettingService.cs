/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebSettingService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：用户级设置的读写业务
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

using LubanAgentCore.Infrastructure.Settings;

/// <summary>
/// 用户级设置业务：只读写当前用户自己的键，不做管理员判断。
/// </summary>
public static class WebSettingService
{
    /// <summary>列出用户的全部设置，按键排序。</summary>
    /// <param name="store">设置存储。</param>
    /// <param name="userId">用户标识。</param>
    /// <returns>设置项列表；无记录时为空列表。</returns>
    public static IReadOnlyList<UserSettingItemDto> List(ISettingStore store, string userId)
    {
        ArgumentNullException.ThrowIfNull(store);

        return store.GetAllUser(userId)
            .OrderBy(kv => kv.Key, StringComparer.Ordinal)
            .Select(kv => new UserSettingItemDto(kv.Key, kv.Value))
            .ToList();
    }

    /// <summary>保存单个用户设置。</summary>
    /// <param name="store">设置存储。</param>
    /// <param name="userId">用户标识。</param>
    /// <param name="payload">请求体 JSON（<see cref="UserSettingSaveRequest"/>）。</param>
    /// <returns>失败时 <c>Error</c> 为文案、<c>Key</c> 为 null；成功时相反。</returns>
    public static (string? Error, string? Key) Save(ISettingStore store, string userId, string payload)
    {
        ArgumentNullException.ThrowIfNull(store);

        if (!WebApi.TryReadPayload<UserSettingSaveRequest>(payload, out var input) || input is null)
        {
            return ("请求体不是合法的 JSON", null);
        }

        if (string.IsNullOrWhiteSpace(input.Key))
        {
            return ("key 不能为空", null);
        }

        var key = input.Key.Trim();
        try
        {
            store.SetUser(userId, key, input.Value ?? string.Empty);
        }
        catch (ArgumentException)
        {
            return ("key 不合法", null);
        }

        return (null, key);
    }
}
