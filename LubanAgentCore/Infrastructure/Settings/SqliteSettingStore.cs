/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Infrastructure.Settings
*文件名：SqliteSettingStore
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：SQLite 设置存储（全局 / 用户分区，写入串行化）
*
*****************************************************************************/

namespace LubanAgentCore.Infrastructure.Settings;

/// <summary>
/// SQLite 设置存储：进程内串行化写操作，避免「读→插/改」并发造成同键重复行。
/// </summary>
public sealed class SqliteSettingStore : ISettingStore
{
    /// <summary>写操作进程锁（同键 upsert 非原子，必须串行）。</summary>
    private static readonly object Sync = new();

    private readonly ISettingBackend _backend;

    /// <summary>使用默认的 SQLite 后端（按需取独立连接）。</summary>
    public SqliteSettingStore()
        : this(new SqlSugarSettingBackend())
    {
    }

    /// <summary>指定底层后端（测试可传内存实现）。</summary>
    /// <param name="backend">设置持久化后端。</param>
    public SqliteSettingStore(ISettingBackend backend)
        => _backend = backend;

    /// <inheritdoc />
    public string? GetGlobal(string key)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(key);
        return _backend.GetGlobal(key);
    }

    /// <inheritdoc />
    public void SetGlobal(string key, string value, string updateUser)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(key);
        ArgumentNullException.ThrowIfNull(value);
        lock (Sync)
        {
            _backend.UpsertGlobal(key, value, updateUser);
        }
    }

    /// <inheritdoc />
    public string? GetUser(string userId, string key)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);
        ArgumentException.ThrowIfNullOrWhiteSpace(key);
        return _backend.GetUser(userId, key);
    }

    /// <inheritdoc />
    public void SetUser(string userId, string key, string value)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);
        ArgumentException.ThrowIfNullOrWhiteSpace(key);
        ArgumentNullException.ThrowIfNull(value);
        lock (Sync)
        {
            _backend.UpsertUser(userId, key, value);
        }
    }

    /// <inheritdoc />
    public IReadOnlyDictionary<string, string> GetAllUser(string userId)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);
        return _backend.GetAllUser(userId);
    }
}

/// <summary>
/// 基于仓储的 SQLite 后端。
/// </summary>
public sealed class SqlSugarSettingBackend : ISettingBackend
{
    private readonly GlobalSettingRepository _globals = new();
    private readonly UserSettingRepository _users = new();

    /// <inheritdoc />
    public string? GetGlobal(string key)
        => _globals.GetByKeyAsync(key).GetAwaiter().GetResult()?.Value;

    /// <inheritdoc />
    public void UpsertGlobal(string key, string value, string updateUser)
        => _globals.UpsertAsync(key, value, updateUser).GetAwaiter().GetResult();

    /// <inheritdoc />
    public string? GetUser(string userId, string key)
        => _users.GetByUserAsync(userId, key).GetAwaiter().GetResult()?.Value;

    /// <inheritdoc />
    public void UpsertUser(string userId, string key, string value)
        => _users.UpsertAsync(userId, key, value).GetAwaiter().GetResult();

    /// <inheritdoc />
    public IReadOnlyDictionary<string, string> GetAllUser(string userId)
        => _users.ListByUserAsync(userId)
            .GetAwaiter()
            .GetResult()
            .ToDictionary(s => s.SettingKey, s => s.Value, StringComparer.Ordinal);
}
