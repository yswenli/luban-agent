/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Repositories
*文件名：GlobalSettingRepository
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：全局设置仓储
*
*****************************************************************************/

namespace LubanAgentCore.Repositories;

/// <summary>
/// 全局设置仓储：按设置键读写。
/// </summary>
public class GlobalSettingRepository : AgentRepository<DbGlobalSetting>
{
    /// <summary>创建仓储。</summary>
    /// <param name="tenantId">租户ID，默认使用系统默认租户。</param>
    public GlobalSettingRepository(long tenantId = LuBanOrmConst.DefaultTenantId)
        : base(tenantId)
    {
    }

    /// <summary>按设置键查值。</summary>
    /// <param name="key">设置键。</param>
    /// <returns>设置行；不存在时为 <c>null</c>。</returns>
    public Task<DbGlobalSetting?> GetByKeyAsync(string key)
        => GetFirstAsync(s => !s.IsDelete && s.SettingKey == key);

    /// <summary>
    /// 新增或覆盖同一设置键的值。
    /// </summary>
    /// <param name="key">设置键。</param>
    /// <param name="value">设置值（JSON 文本）。</param>
    /// <param name="updateUser">更新人。</param>
    /// <returns>保存后的设置行。</returns>
    public async Task<DbGlobalSetting> UpsertAsync(string key, string value, string updateUser)
    {
        var existing = await GetByKeyAsync(key).ConfigureAwait(false);
        if (existing is null)
        {
            var created = new DbGlobalSetting
            {
                SettingKey = key,
                Value = value,
                UpdateBy = updateUser,
                CreateTime = DateTime.Now,
            };
            await InsertAsync(created).ConfigureAwait(false);
            return created;
        }

        existing.Value = value;
        existing.UpdateBy = updateUser;
        existing.UpdateTime = DateTime.Now;
        await UpdateAsync(existing).ConfigureAwait(false);
        return existing;
    }
}
