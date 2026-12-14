/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：SettingStoreUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：设置存储单测（全局/用户键隔离、同键覆盖、并发互不覆盖）
*
*****************************************************************************/

namespace LubanAgent.Tests;

using LubanAgentCore.Infrastructure.Settings;

[TestClass]
public class SettingStoreUnitTest
{
    [TestMethod]
    public void GlobalAndUserKeysAreIsolated()
    {
        var store = new SqliteSettingStore(new InMemorySettingBackend());
        store.SetGlobal("workspace.roots", "[\"D:\\\\ws\"]", "admin");
        store.SetUser("u1", "workspace.roots", "[\"D:\\\\mine\"]");
        Assert.AreEqual("[\"D:\\\\ws\"]", store.GetGlobal("workspace.roots"));
        Assert.AreEqual("[\"D:\\\\mine\"]", store.GetUser("u1", "workspace.roots"));
        Assert.IsNull(store.GetUser("u2", "workspace.roots"));
    }

    [TestMethod]
    public void SetOverwritesSameKeyWithoutTouchingOthers()
    {
        var store = new SqliteSettingStore(new InMemorySettingBackend());
        store.SetUser("u1", "notify.kinds", "{\"done\":true}");
        store.SetUser("u1", "pet.settings", "{\"scale\":1}");
        store.SetUser("u1", "notify.kinds", "{\"done\":false}");
        Assert.AreEqual("{\"done\":false}", store.GetUser("u1", "notify.kinds"));
        Assert.AreEqual("{\"scale\":1}", store.GetUser("u1", "pet.settings"));
    }

    [TestMethod]
    public void ConcurrentUserWritesDoNotLoseOtherKeys()
    {
        var store = new SqliteSettingStore(new InMemorySettingBackend());

        Parallel.For(0, 50, i => store.SetUser("u1", "k" + i, i.ToString()));

        for (var i = 0; i < 50; i++)
        {
            Assert.AreEqual(i.ToString(), store.GetUser("u1", "k" + i), "键 k" + i + " 被并发写入覆盖或丢失");
        }
    }
}

/// <summary>
/// 内存实现的后端，仅用于单测（测试工程不初始化 LuBanOrm）。
/// </summary>
internal sealed class InMemorySettingBackend : ISettingBackend
{
    private readonly Dictionary<string, string> _globals = new(StringComparer.Ordinal);
    private readonly Dictionary<(string UserId, string Key), string> _users = new();

    public string? GetGlobal(string key)
        => _globals.TryGetValue(key, out var value) ? value : null;

    public void UpsertGlobal(string key, string value, string updateUser)
        => _globals[key] = value;

    public string? GetUser(string userId, string key)
        => _users.TryGetValue((userId, key), out var value) ? value : null;

    public void UpsertUser(string userId, string key, string value)
        => _users[(userId, key)] = value;

    public IReadOnlyDictionary<string, string> GetAllUser(string userId)
        => _users
            .Where(kv => kv.Key.UserId == userId)
            .ToDictionary(kv => kv.Key.Key, kv => kv.Value, StringComparer.Ordinal);
}
