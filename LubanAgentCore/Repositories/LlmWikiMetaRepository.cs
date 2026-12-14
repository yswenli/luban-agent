/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Repositories
*文件名：LlmWikiMetaRepository
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：LLM Wiki 知识库元数据仓储（分组、可见性、发布时间）
*
*****************************************************************************/

namespace LubanAgentCore.Repositories;

/// <summary>
/// 知识库元数据仓储。
/// </summary>
public class LlmWikiMetaRepository : AgentRepository<DbLlmWikiMeta>
{
    /// <summary>
    /// 创建知识库元数据仓储实例。
    /// </summary>
    /// <param name="tenantId">租户ID，默认使用系统默认租户。</param>
    public LlmWikiMetaRepository(long tenantId = LuBanOrmConst.DefaultTenantId) : base(tenantId) { }

    /// <summary>按工作区标识取元数据。</summary>
    /// <param name="workspaceId">知识库工作区标识。</param>
    /// <returns>元数据；不存在或已删除时为 null。</returns>
    public async Task<DbLlmWikiMeta?> GetByWorkspaceIdAsync(string workspaceId)
    {
        if (string.IsNullOrWhiteSpace(workspaceId)) return null;
        return await GetFirstAsync(m => m.WorkspaceId == workspaceId && !m.IsDelete);
    }

    /// <summary>批量取元数据。</summary>
    /// <param name="workspaceIds">工作区标识集合。</param>
    /// <returns>元数据列表。</returns>
    public async Task<List<DbLlmWikiMeta>> GetByWorkspaceIdsAsync(IReadOnlyCollection<string> workspaceIds)
    {
        var ids = workspaceIds.Where(id => !string.IsNullOrWhiteSpace(id)).Distinct(StringComparer.Ordinal).ToList();
        if (ids.Count == 0) return new List<DbLlmWikiMeta>();

        return await AsQueryable()
            .Where(m => ids.Contains(m.WorkspaceId) && !m.IsDelete)
            .ToListAsync();
    }

    /// <summary>取全部公共知识库元数据。</summary>
    /// <returns>公共元数据列表。</returns>
    public async Task<List<DbLlmWikiMeta>> GetPublicAsync()
    {
        return await AsQueryable()
            .Where(m => m.Visibility == LubanAgentCore.Models.WorkspaceVisibility.Public && !m.IsDelete)
            .ToListAsync();
    }

    /// <summary>插入或更新一条元数据（按 WorkspaceId 幂等）。</summary>
    /// <param name="meta">元数据实体。</param>
    public async Task UpsertAsync(DbLlmWikiMeta meta)
    {
        var existing = await GetByWorkspaceIdAsync(meta.WorkspaceId).ConfigureAwait(false);
        if (existing is null)
        {
            meta.CreateTime = meta.CreateTime == default ? DateTime.Now : meta.CreateTime;
            await InsertAsync(meta).ConfigureAwait(false);
            return;
        }

        existing.GroupName = meta.GroupName;
        existing.Visibility = meta.Visibility;
        existing.PublishedAt = meta.PublishedAt;
        existing.UpdateTime = DateTime.Now;
        await UpdateAsync(existing).ConfigureAwait(false);
    }

    /// <summary>更新分组名。</summary>
    /// <param name="workspaceId">知识库工作区标识。</param>
    /// <param name="groupName">分组名；空串表示未分组。</param>
    /// <returns>受影响行数。</returns>
    public Task<bool> UpdateGroupAsync(string workspaceId, string groupName)
        => UpdateAsync(
            m => new DbLlmWikiMeta { GroupName = groupName, UpdateTime = DateTime.Now },
            m => m.WorkspaceId == workspaceId && !m.IsDelete);

    /// <summary>更新可见性与发布时间。</summary>
    /// <param name="workspaceId">知识库工作区标识。</param>
    /// <param name="visibility">可见性。</param>
    /// <param name="publishedAt">发布时间；取消公共时为 null。</param>
    /// <returns>受影响行数。</returns>
    public Task<bool> UpdateVisibilityAsync(string workspaceId, string visibility, DateTime? publishedAt)
        => UpdateAsync(
            m => new DbLlmWikiMeta { Visibility = visibility, PublishedAt = publishedAt, UpdateTime = DateTime.Now },
            m => m.WorkspaceId == workspaceId && !m.IsDelete);

    /// <summary>批量重命名分组。</summary>
    /// <param name="workspaceIds">要改的工作区标识集合。</param>
    /// <param name="toGroup">目标分组名；空串表示未分组。</param>
    /// <returns>受影响行数。</returns>
    public async Task<int> RenameGroupAsync(IReadOnlyCollection<string> workspaceIds, string toGroup)
    {
        var ids = workspaceIds.Where(id => !string.IsNullOrWhiteSpace(id)).Distinct(StringComparer.Ordinal).ToList();
        if (ids.Count == 0) return 0;

        var db = Context;
        return await db.Updateable<DbLlmWikiMeta>()
            .SetColumns(m => new DbLlmWikiMeta { GroupName = toGroup, UpdateTime = DateTime.Now })
            .Where(m => ids.Contains(m.WorkspaceId) && !m.IsDelete)
            .ExecuteCommandAsync();
    }

    /// <summary>物理删除工作区的元数据，避免孤儿行。</summary>
    /// <param name="workspaceId">知识库工作区标识。</param>
    public async Task DeleteByWorkspaceAsync(string workspaceId)
    {
        if (string.IsNullOrWhiteSpace(workspaceId)) return;

        var db = Context;
        db.QueryFilter.Clear<IDeletedFilter>();
        await db.Deleteable<DbLlmWikiMeta>()
            .Where(m => m.WorkspaceId == workspaceId)
            .ExecuteCommandAsync();
    }
}