/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Repositories
*文件名：AuxUsageRepository
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/17
*描述：项目级辅助调用用量仓储
*
*****************************************************************************/

namespace LubanAgentCore.Repositories;

/// <summary>
/// 项目级辅助调用用量仓储：按项目（工作区）记录不绑定会话的模型调用用量。
/// </summary>
public class AuxUsageRepository : AgentRepository<DbAuxUsage>
{
    /// <summary>
    /// 创建仓储。
    /// </summary>
    /// <param name="tenantId">租户ID，默认使用系统默认租户。</param>
    public AuxUsageRepository(long tenantId = LuBanOrmConst.DefaultTenantId)
        : base(tenantId)
    {
    }

    /// <summary>
    /// 追加一行辅助调用用量。
    /// </summary>
    /// <param name="usage">用量记录（CreateTime 为空时补当前时间）。</param>
    public async Task AddAsync(DbAuxUsage usage)
    {
        if (usage.CreateTime == default)
        {
            usage.CreateTime = DateTime.Now;
        }

        await InsertAsync(usage).ConfigureAwait(false);
    }

    /// <summary>
    /// 查询辅助调用用量；按用户与起始时间过滤（均为可选）。
    /// </summary>
    /// <param name="userId">归属用户；为 null 表示全部用户（管理员视角）。</param>
    /// <param name="since">起始时间（含）；为 null 表示不限。</param>
    /// <returns>用量行列表。</returns>
    public async Task<List<DbAuxUsage>> GetAsync(string? userId = null, DateTime? since = null)
    {
        var query = AsQueryable().Where(u => !u.IsDelete);
        if (!string.IsNullOrWhiteSpace(userId))
        {
            var owner = userId;
            query = query.Where(u => u.UserId == owner);
        }

        if (since.HasValue)
        {
            var from = since.Value;
            query = query.Where(u => u.CreateTime >= from);
        }

        return await query.ToListAsync().ConfigureAwait(false);
    }

    /// <summary>
    /// 按工作区（项目）汇总指定用户的辅助调用累计词元。
    /// </summary>
    /// <remarks>聚合下推到 SQL，一次查询覆盖全部项目。</remarks>
    /// <param name="userId">归属用户；为空时返回空映射。</param>
    /// <param name="since">起始时间（含）；为 null 表示不限。</param>
    /// <returns>工作区标识到累计词元的映射；未归属项目的记录不计入。</returns>
    public async Task<Dictionary<string, long>> GetWorkspaceTokenTotalsAsync(string userId, DateTime? since = null)
    {
        var result = new Dictionary<string, long>(StringComparer.Ordinal);
        if (string.IsNullOrWhiteSpace(userId)) return result;

        var query = AsQueryable()
            .Where(u => u.UserId == userId && !u.IsDelete && u.WorkspaceId != "");
        if (since is { } from)
        {
            query = query.Where(u => u.CreateTime >= from);
        }

        var rows = await query
            .GroupBy(u => u.WorkspaceId)
            .Select(u => new
            {
                u.WorkspaceId,
                Tokens = (long?)SqlFunc.AggregateSum((long)u.Tokens)
            })
            .ToListAsync()
            .ConfigureAwait(false);

        foreach (var row in rows)
        {
            if (string.IsNullOrWhiteSpace(row.WorkspaceId)) continue;
            result[row.WorkspaceId] = row.Tokens ?? 0;
        }

        return result;
    }

    /// <summary>
    /// 物理删除指定工作区下当前用户的辅助调用用量（删除项目时级联清理）。
    /// </summary>
    /// <param name="workspaceId">工作区标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <returns>删除行数。</returns>
    public Task<int> DeleteByWorkspaceAsync(string workspaceId, string userId)
        => Context.Deleteable<DbAuxUsage>()
            .Where(u => u.WorkspaceId == workspaceId && u.UserId == userId)
            .ExecuteCommandAsync();
}
