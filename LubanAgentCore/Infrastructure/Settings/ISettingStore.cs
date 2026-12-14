/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Infrastructure.Settings
*文件名：ISettingStore
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：设置存储抽象（全局 / 用户分区）
*
*****************************************************************************/

namespace LubanAgentCore.Infrastructure.Settings;

/// <summary>
/// 设置存储：全局级与用户级分区，值为 JSON 文本（原样存取）。
/// </summary>
/// <remarks>
/// 全局级写入必须由调用方先完成管理员校验；本接口不做权限判断。
/// 读方法对不存在的键返回 <c>null</c>。
/// </remarks>
public interface ISettingStore
{
    /// <summary>读取全局设置。</summary>
    /// <param name="key">设置键。</param>
    /// <returns>设置值；不存在时为 <c>null</c>。</returns>
    string? GetGlobal(string key);

    /// <summary>写入全局设置（覆盖同键）。</summary>
    /// <param name="key">设置键。</param>
    /// <param name="value">设置值（JSON 文本）。</param>
    /// <param name="updateUser">更新人。</param>
    void SetGlobal(string key, string value, string updateUser);

    /// <summary>读取某个用户的设置。</summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="key">设置键。</param>
    /// <returns>设置值；不存在时为 <c>null</c>。</returns>
    string? GetUser(string userId, string key);

    /// <summary>写入某个用户的设置（覆盖同键）。</summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="key">设置键。</param>
    /// <param name="value">设置值（JSON 文本）。</param>
    void SetUser(string userId, string key, string value);

    /// <summary>读取某个用户的全部设置。</summary>
    /// <param name="userId">用户标识。</param>
    /// <returns>设置键与值的映射；无记录时为空字典。</returns>
    IReadOnlyDictionary<string, string> GetAllUser(string userId);
}

/// <summary>
/// 设置存储的底层持久化后端（供测试替换为内存实现）。
/// </summary>
public interface ISettingBackend
{
    /// <summary>读取全局设置。</summary>
    string? GetGlobal(string key);

    /// <summary>新增或覆盖全局设置。</summary>
    void UpsertGlobal(string key, string value, string updateUser);

    /// <summary>读取用户设置。</summary>
    string? GetUser(string userId, string key);

    /// <summary>新增或覆盖用户设置。</summary>
    void UpsertUser(string userId, string key, string value);

    /// <summary>读取用户全部设置。</summary>
    IReadOnlyDictionary<string, string> GetAllUser(string userId);
}
