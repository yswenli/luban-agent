/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：AgentConfigService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/23
*描述：智能体全局配置在设置表中的读取、首次 seed 与保存（校验 → 写库）。
*
*****************************************************************************/

#nullable enable

namespace LubanAgentWebHost.Services;

using LubanAgentCore.Infrastructure.Settings;

/// <summary>
/// 智能体全局配置的仓储层：负责「读取」「首次 seed」与「保存」（归一化 + 校验后写库），自身不做校验与合并。
/// </summary>
/// <remarks>
/// <para>
/// 配置以 JSON 文本原样存放在设置表的全局键 <see cref="SettingKey"/> 下；
/// 值的归一化、深合并与校验由 <see cref="AgentConfigJson"/> 承担。
/// </para>
/// <para>
/// <see cref="ISettingStore"/> 不做权限判断，调用方需自行完成管理员校验。
/// </para>
/// </remarks>
public static class AgentConfigService
{
    /// <summary>
    /// 智能体全局配置在设置表中的全局键名。
    /// </summary>
    public const string SettingKey = "agent.config";

    /// <summary>
    /// 读取表内的智能体配置原文。
    /// </summary>
    /// <param name="store">设置存储。</param>
    /// <returns>表内原始 JSON 文本；无记录时返回 <c>null</c>。</returns>
    /// <exception cref="ArgumentNullException"><paramref name="store"/> 为 null。</exception>
    public static string? Read(ISettingStore store)
    {
        ArgumentNullException.ThrowIfNull(store);

        return store.GetGlobal(SettingKey);
    }

    /// <summary>
    /// 表内是否还需要写入初始配置。
    /// </summary>
    /// <param name="store">设置存储。</param>
    /// <returns>表内没有 <see cref="SettingKey"/> 记录时返回 <c>true</c>，否则返回 <c>false</c>。</returns>
    /// <exception cref="ArgumentNullException"><paramref name="store"/> 为 null。</exception>
    public static bool NeedsSeed(ISettingStore store)
    {
        ArgumentNullException.ThrowIfNull(store);

        return store.GetGlobal(SettingKey) is null;
    }

    /// <summary>
    /// 首次 seed：表内没有配置时写入初始值，已有配置时原样保留、不覆盖。
    /// </summary>
    /// <param name="store">设置存储。</param>
    /// <param name="seedJson">初始配置 JSON 文本（原样写入，不做归一化）。</param>
    /// <param name="updateUser">更新人。</param>
    /// <exception cref="ArgumentNullException"><paramref name="store"/> 为 null。</exception>
    /// <remarks>
    /// 「已有即不覆盖」是硬约束：用户在界面上改过的配置不能在重启时被初始值冲掉。
    /// </remarks>
    public static void Seed(ISettingStore store, string seedJson, string updateUser)
    {
        ArgumentNullException.ThrowIfNull(store);

        if (!NeedsSeed(store)) return;

        store.SetGlobal(SettingKey, seedJson, updateUser);
    }

    /// <summary>
    /// 保存智能体全局配置：归一化 → 校验 → 通过后写库。
    /// </summary>
    /// <param name="store">设置存储。</param>
    /// <param name="rawPayload">
    /// 请求体里的 JSON 原文；容忍 <c>{"LuBanAgent":{...}}</c> 包装与裸节 <c>{...}</c> 两种写法。
    /// </param>
    /// <param name="updateUser">更新人。</param>
    /// <returns>
    /// 成功返回 <c>(null, 规范化后的裸节 JSON)</c>；失败返回 <c>(错误文案, null)</c>。
    /// </returns>
    /// <exception cref="ArgumentNullException"><paramref name="store"/> 为 null。</exception>
    /// <remarks>
    /// 失败一律不写库：非法 JSON 与校验不通过的配置都不能覆盖用户已有的合法配置。
    /// 落库值是归一化后的裸节 JSON（不含外层 <c>LuBanAgent</c> 包装），保证库内格式单一。
    /// </remarks>
    public static (string? Error, string? SavedJson) Save(ISettingStore store, string rawPayload, string updateUser)
    {
        ArgumentNullException.ThrowIfNull(store);

        var normalized = AgentConfigJson.Normalize(rawPayload);
        if (normalized is null) return ("配置不是合法 JSON", null);

        var error = AgentConfigJson.Validate(normalized);
        if (error is not null) return (error, null);

        store.SetGlobal(SettingKey, normalized, updateUser);

        return (null, normalized);
    }
}
