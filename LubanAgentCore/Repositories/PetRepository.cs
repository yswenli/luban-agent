/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Repositories
*文件名：PetRepository
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/2
*描述：用户桌宠档案仓储（一人一只，名字按小写键唯一）
*
*****************************************************************************/

using LubanAgentCore.PetSocial;

namespace LubanAgentCore.Repositories;

/// <summary>
/// 用户桌宠档案仓储抽象：供业务层注入/替换（测试可用内存实现）。
/// </summary>
public interface IPetRepository
{
    /// <summary>按用户查桌宠档案。</summary>
    /// <param name="userId">用户标识。</param>
    /// <returns>档案；不存在时为 <c>null</c>。</returns>
    Task<DbPet?> GetByUserIdAsync(string userId);

    /// <summary>申请或改名：名字被他人占用时抛异常。</summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="name">用户输入的名字（原样展示）。</param>
    /// <param name="species">宠物种类；空表示沿用已有值或默认值。</param>
    /// <param name="breed">宠物品种；空表示沿用已有值或默认值。</param>
    /// <returns>保存后的档案。</returns>
    Task<DbPet> UpsertAsync(string userId, string name, string? species = null, string? breed = null);

    /// <summary>判断名字是否已被除指定用户之外的人占用。</summary>
    /// <param name="nameKey">名字查重键（trim + 小写）。</param>
    /// <param name="exceptUserId">排除的用户标识（通常是当前用户）。</param>
    /// <returns>被占用返回 <c>true</c>。</returns>
    Task<bool> IsNameKeyTakenAsync(string nameKey, string exceptUserId);

    /// <summary>按用户硬删除档案（删账号时释放名字）。</summary>
    /// <param name="userId">用户标识。</param>
    /// <returns>删除的行数。</returns>
    Task<int> DeleteByUserAsync(string userId);
}

/// <summary>
/// 用户桌宠档案仓储（SQLite 实现）。
/// </summary>
public class PetRepository : AgentRepository<DbPet>, IPetRepository
{
    /// <summary>创建仓储。</summary>
    /// <param name="tenantId">租户ID，默认使用系统默认租户。</param>
    public PetRepository(long tenantId = LuBanOrmConst.DefaultTenantId)
        : base(tenantId)
    {
    }

    /// <inheritdoc />
    public Task<DbPet?> GetByUserIdAsync(string userId)
        => GetFirstAsync(p => !p.IsDelete && p.UserId == userId);

    /// <inheritdoc />
    public Task<bool> IsNameKeyTakenAsync(string nameKey, string exceptUserId)
    {
        var key = PetNames.Normalize(nameKey);
        return AnyAsync(p => !p.IsDelete && p.NameKey == key && p.UserId != exceptUserId);
    }

    /// <inheritdoc />
    public async Task<DbPet> UpsertAsync(string userId, string name, string? species = null, string? breed = null)
    {
        if (!PetNames.TryValidate(name, out var valid))
        {
            throw new ArgumentException("名字不合法", nameof(name));
        }

        var existing = await GetByUserIdAsync(userId).ConfigureAwait(false);

        // 种类/品种允许旧调用方只传名字：空值沿用已有档案，再退回默认值。
        if (!PetProfile.TryResolve(species, breed, existing?.Species, existing?.Breed, out var validSpecies, out var validBreed))
        {
            throw new ArgumentException("种类或品种不合法", nameof(species));
        }

        var nameKey = PetNames.Normalize(valid);

        // 应用层先查重给出明确提示；并发同名由 NameKey 唯一索引兜底。
        if (await IsNameKeyTakenAsync(nameKey, userId).ConfigureAwait(false))
        {
            throw new InvalidOperationException("名字已被占用");
        }

        if (existing is null)
        {
            // CreateTime 由 ORM 写入钩子统一赋值，实体上不必再写一遍
            var created = new DbPet
            {
                UserId = userId,
                Name = valid,
                NameKey = nameKey,
                Species = validSpecies,
                Breed = validBreed,
            };
            await AsNameConflictAsync(InsertAsync(created)).ConfigureAwait(false);
            return created;
        }

        existing.Name = valid;
        existing.NameKey = nameKey;
        existing.Species = validSpecies;
        existing.Breed = validBreed;
        // UpdateTime 由 ORM 更新钩子统一赋值
        await AsNameConflictAsync(UpdateAsync(existing)).ConfigureAwait(false);
        return existing;
    }

    /// <inheritdoc />
    public Task<int> DeleteByUserAsync(string userId)
        => Context.Deleteable<DbPet>()
            .Where(p => p.UserId == userId)
            .ExecuteCommandAsync();

    /// <summary>
    /// 把写入时撞 <c>ux_ai_pet_namekey</c> 唯一索引的数据库异常翻译成业务约定异常。
    /// </summary>
    /// <remarks>
    /// 应用层查重与真正写入之间仍有并发窗口（两个用户同时申请同一名字），
    /// 此时由数据库唯一索引兜底；上层只识别 <see cref="InvalidOperationException"/>（映射 409），
    /// 故此处统一翻译，避免并发场景退化成 500。
    /// </remarks>
    /// <param name="writeTask">插入或更新操作的任务。</param>
    /// <returns>原任务。</returns>
    internal static async Task AsNameConflictAsync(Task writeTask)
    {
        try
        {
            await writeTask.ConfigureAwait(false);
        }
        catch (Exception ex) when (IsNameKeyConflict(ex))
        {
            throw new InvalidOperationException("名字已被占用", ex);
        }
    }

    /// <summary>
    /// 判断异常是否为 <c>NameKey</c> 唯一约束冲突（SqlSugar 会按层包装底层 SqliteException）。
    /// </summary>
    private static bool IsNameKeyConflict(Exception ex)
    {
        for (Exception? current = ex; current is not null; current = current.InnerException)
        {
            var message = current.Message;
            if (message.Contains("ux_ai_pet_namekey", StringComparison.OrdinalIgnoreCase)
                || message.Contains("UNIQUE", StringComparison.OrdinalIgnoreCase))
            {
                return true;
            }
        }
        return false;
    }
}
