/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Repositories
*文件名：UserSettingRepository
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：用户设置仓储（按用户 + 设置键唯一）
*
*****************************************************************************/

namespace LubanAgentCore.Repositories;

/// <summary>
/// 用户设置仓储：按用户与设置键读写。
/// </summary>
public class UserSettingRepository : AgentRepository<DbUserSetting>
{
    /// <summary>创建仓储。</summary>
    /// <param name="tenantId">租户ID，默认使用系统默认租户。</param>
    public UserSettingRepository(long tenantId = LuBanOrmConst.DefaultTenantId)
        : base(tenantId)
    {
    }

    /// <summary>按用户与设置键查值。</summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="key">设置键。</param>
    /// <returns>设置行；不存在时为 <c>null</c>。</returns>
    public Task<DbUserSetting?> GetByUserAsync(string userId, string key)
        => GetFirstAsync(s => !s.IsDelete && s.UserId == userId && s.SettingKey == key);

    /// <summary>列出某个用户的全部设置。</summary>
    /// <param name="userId">用户标识。</param>
    /// <returns>设置行列表。</returns>
    public Task<List<DbUserSetting>> ListByUserAsync(string userId)
        => AsQueryable()
            .Where(s => !s.IsDelete && s.UserId == userId)
            .ToListAsync();

    /// <summary>
    /// 新增或覆盖同一用户同一设置键的值。
    /// </summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="key">设置键。</param>
    /// <param name="value">设置值（JSON 文本）。</param>
    /// <returns>保存后的设置行。</returns>
    public async Task<DbUserSetting> UpsertAsync(string userId, string key, string value)
    {
        var existing = await GetByUserAsync(userId, key).ConfigureAwait(false);
        if (existing is null)
        {
            var created = new DbUserSetting
            {
                UserId = userId,
                SettingKey = key,
                Value = value,
                CreateTime = DateTime.Now,
            };
            await InsertAsync(created).ConfigureAwait(false);
            return created;
        }

        existing.Value = value;
        existing.UpdateTime = DateTime.Now;
        await UpdateAsync(existing).ConfigureAwait(false);
        return existing;
    }
}
