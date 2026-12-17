/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Repositories
*文件名：CapabilityRepository
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：能力资产表仓储
*
*****************************************************************************/

namespace LubanAgentCore.Repositories;

/// <summary>
/// 规则能力表仓储。
/// </summary>
public class CapabilityRuleRepository : AgentRepository<DbCapabilityRule>
{
}

/// <summary>
/// 技能能力表仓储。
/// </summary>
public class CapabilitySkillRepository : AgentRepository<DbCapabilitySkill>
{
}

/// <summary>
/// 技能附件表仓储。
/// </summary>
public class CapabilitySkillFileRepository : AgentRepository<DbCapabilitySkillFile>
{
}

/// <summary>
/// MCP 能力表仓储。
/// </summary>
public class CapabilityMcpRepository : AgentRepository<DbCapabilityMcp>
{
}

/// <summary>
/// 连接器资产表仓储。实例名是运行时 MCP 名与凭据键（connector:&lt;name&gt;:*）的地址，
/// 唯一性按忽略大小写判定。
/// </summary>
public class CapabilityConnectorRepository : AgentRepository<DbCapabilityConnector>
{
    /// <summary>按主键取未删除条目。</summary>
    /// <param name="id">主键。</param>
    public async Task<DbCapabilityConnector?> GetByIdAsync(long id)
        => await Context.Queryable<DbCapabilityConnector>()
            .Where(x => x.Id == id && !x.IsDelete)
            .FirstAsync()
            .ConfigureAwait(false);

    /// <summary>按实例名取未删除条目（忽略大小写）。</summary>
    /// <param name="name">实例名。</param>
    public async Task<DbCapabilityConnector?> GetByNameAsync(string name)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            return null;
        }

        var trimmed = name.Trim();
        var rows = await Context.Queryable<DbCapabilityConnector>()
            .Where(x => !x.IsDelete)
            .ToListAsync()
            .ConfigureAwait(false);
        return rows.FirstOrDefault(x => string.Equals(x.Name, trimmed, StringComparison.OrdinalIgnoreCase));
    }

    /// <summary>列出某归属用户的全部未删除条目。</summary>
    /// <param name="ownerUserId">归属用户 id。</param>
    public async Task<List<DbCapabilityConnector>> ListByOwnerAsync(string ownerUserId)
        => await Context.Queryable<DbCapabilityConnector>()
            .Where(x => x.OwnerUserId == ownerUserId && !x.IsDelete)
            .OrderBy(x => x.Id, OrderByType.Desc)
            .ToListAsync()
            .ConfigureAwait(false);

    /// <summary>列出对指定用户可见的未删除条目（本人 + 公开 + 系统内置）。</summary>
    /// <param name="userId">当前用户 id。</param>
    public async Task<List<DbCapabilityConnector>> ListVisibleAsync(string userId)
        => await Context.Queryable<DbCapabilityConnector>()
            .Where(x => !x.IsDelete
                && (x.OwnerUserId == userId
                    || x.Visibility == CapabilityVisibility.Public
                    || x.Visibility == CapabilityVisibility.System))
            .OrderBy(x => x.Id, OrderByType.Desc)
            .ToListAsync()
            .ConfigureAwait(false);

    /// <summary>实例名是否已存在（全局唯一、忽略大小写）。</summary>
    /// <param name="name">待校验的实例名。</param>
    /// <param name="excludeId">排除的主键（更新自身时传入）。</param>
    public async Task<bool> ExistsNameAsync(string name, long excludeId = 0)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            return false;
        }

        var trimmed = name.Trim();
        var names = await Context.Queryable<DbCapabilityConnector>()
            .Where(x => !x.IsDelete && x.Id != excludeId)
            .Select(x => x.Name)
            .ToListAsync()
            .ConfigureAwait(false);
        return names.Any(x => string.Equals(x, trimmed, StringComparison.OrdinalIgnoreCase));
    }
}