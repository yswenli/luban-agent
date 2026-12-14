/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：InMemorySettingStore
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：设置存储的内存实现（测试用，不触碰 LuBanOrm）
*
*****************************************************************************/

namespace LubanAgent.Tests;

using LubanAgentCore.Infrastructure.Settings;

/// <summary>
/// 内存版设置存储：仅用于单测。
/// </summary>
internal sealed class InMemorySettingStore : ISettingStore
{
    private readonly object _sync = new();
    private readonly Dictionary<string, string> _globals = new(StringComparer.Ordinal);
    private readonly Dictionary<(string UserId, string Key), string> _users = new();

    public string? GetGlobal(string key)
    {
        lock (_sync)
        {
            return _globals.TryGetValue(key, out var value) ? value : null;
        }
    }

    public void SetGlobal(string key, string value, string updateUser)
    {
        lock (_sync)
        {
            _globals[key] = value;
        }
    }

    public string? GetUser(string userId, string key)
    {
        lock (_sync)
        {
            return _users.TryGetValue((userId, key), out var value) ? value : null;
        }
    }

    public void SetUser(string userId, string key, string value)
    {
        lock (_sync)
        {
            _users[(userId, key)] = value;
        }
    }

    public IReadOnlyDictionary<string, string> GetAllUser(string userId)
    {
        lock (_sync)
        {
            return _users
                .Where(kv => kv.Key.UserId == userId)
                .ToDictionary(kv => kv.Key.Key, kv => kv.Value, StringComparer.Ordinal);
        }
    }
}
