/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Repositories
*文件名：WorkspaceRepository
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/7/31
*描述：工作区仓储
*
*****************************************************************************/

namespace LubanAgentCore.Repositories;

/// <summary>
/// 工作区仓储
/// </summary>
public class WorkspaceRepository : AgentRepository<DbWorkspace>
{
    /// <summary>
    /// 创建工作区仓储实例。
    /// </summary>
    /// <param name="tenantId">租户ID，默认使用系统默认租户</param>
    public WorkspaceRepository(long tenantId = LuBanOrmConst.DefaultTenantId)
        : base(tenantId)
    {
    }

    /// <summary>
    /// 按根路径查找当前用户未删除的工作区（同路径跨用户各持一行，故须按用户过滤）
    /// </summary>
    public async Task<DbWorkspace?> GetByRootPathAsync(string rootPath, string userId)
    {
        // 归一化后再比较：库中 RootPath 已由 WorkspaceManager 归一化写入，
        // 此处同步归一化入参，避免尾斜杠/大小写差异导致漏命中而重复建工作区
        var normalized = WorkspaceIdGenerator.Normalize(rootPath);
        return await GetFirstAsync(w => w.RootPath == normalized && w.UserId == userId && !w.IsDelete);
    }

    /// <summary>
    /// 按根路径查找任一用户登记的工作区（不含当前用户过滤，用于「目录已被他人使用」提示）。
    /// </summary>
    /// <param name="rootPath">根路径；内部与写入侧做同样的归一化。</param>
    /// <returns>任意用户的工作区；不存在时返回 null。</returns>
    public async Task<DbWorkspace?> GetByRootPathAnyUserAsync(string rootPath)
    {
        var normalized = WorkspaceIdGenerator.Normalize(rootPath);
        return await GetFirstAsync(w => w.RootPath == normalized && !w.IsDelete);
    }

    /// <summary>
    /// 按工作区ID查找当前用户的工作区
    /// </summary>
    public async Task<DbWorkspace?> GetByWorkspaceIdAsync(string workspaceId, string userId)
    {
        return await GetFirstAsync(w => w.WorkspaceId == workspaceId && w.UserId == userId && !w.IsDelete);
    }

    /// <summary>
    /// 按工作区ID集合跨用户取记录（不含软删）；同一 id 有历史重复时由调用方取最早一条。
    /// </summary>
    /// <param name="workspaceIds">工作区ID集合。</param>
    /// <returns>工作区记录列表。</returns>
    public async Task<List<DbWorkspace>> GetByWorkspaceIdsAnyUserAsync(IReadOnlyCollection<string> workspaceIds)
    {
        var ids = workspaceIds.Where(id => !string.IsNullOrWhiteSpace(id)).Distinct(StringComparer.Ordinal).ToList();
        if (ids.Count == 0) return new List<DbWorkspace>();

        return await AsQueryable()
            .Where(w => ids.Contains(w.WorkspaceId) && !w.IsDelete)
            .ToListAsync();
    }

    /// <summary>
    /// 按工作区ID取最早登记者（历史共享根归属）；同秒创建时按主键稳定排序。
    /// </summary>
    /// <param name="workspaceId">工作区ID。</param>
    /// <returns>最早的非删除记录；不存在时 null。</returns>
    public async Task<DbWorkspace?> GetOwnerRecordAsync(string workspaceId)
    {
        var records = await AsQueryable()
            .Where(w => w.WorkspaceId == workspaceId && !w.IsDelete)
            .ToListAsync();
        return records
            .OrderBy(w => w.CreateTime)
            .ThenBy(w => w.Id)
            .FirstOrDefault();
    }

    /// <summary>
    /// 统计同一 RootPath 下除指定用户外的登记（**包含软删记录**）。
    /// </summary>
    /// <remarks>
    /// 共享历史迁移会把后来者软删；删除配置目录时仍必须看到这些记录，避免删掉他人的技能/规则。
    /// </remarks>
    public async Task<bool> HasOtherRegistrationsIncludingDeletedAsync(string rootPath, string userId)
    {
        var normalized = WorkspaceIdGenerator.Normalize(rootPath);
        var db = Context.CopyNew();
        db.QueryFilter.Clear<IDeletedFilter>();
        return await db.Queryable<DbWorkspace>()
            .Where(w => w.RootPath == normalized && w.UserId != userId)
            .AnyAsync();
    }

    /// <summary>取全部工作区记录（含软删），供共享根迁移使用。</summary>
    public async Task<List<DbWorkspace>> GetAllIncludingDeletedAsync()
    {
        var db = Context.CopyNew();
        db.QueryFilter.Clear<IDeletedFilter>();
        return await db.Queryable<DbWorkspace>().ToListAsync();
    }

    /// <summary>软删除单条记录（迁移重复共享根）。</summary>
    public Task<bool> SoftDeleteByIdAsync(long id)
        => UpdateAsync(w => new DbWorkspace { IsDelete = true, UpdateTime = DateTime.Now }, w => w.Id == id);

    /// <summary>
    /// 在当前用户工作区内按名称模糊查找
    /// </summary>
    public async Task<List<DbWorkspace>> SearchByNameAsync(string name, string userId)
    {
        return await AsQueryable()
            .Where(w => w.Name.Contains(name) && w.UserId == userId && !w.IsDelete)
            .OrderByDescending(w => w.LastActiveAt)
            .ToListAsync();
    }

    /// <summary>
    /// 获取用户的所有工作区
    /// </summary>
    public async Task<List<DbWorkspace>> GetUserWorkspacesAsync(string userId)
    {
        return await AsQueryable()
            .Where(w => w.UserId == userId && !w.IsDelete)
            .OrderByDescending(w => w.LastActiveAt)
            .ToListAsync();
    }

    /// <summary>
    /// 更新授权状态
    /// </summary>
    public async Task UpdateAuthorizationAsync(string workspaceId, bool authorized, string userId)
    {
        await UpdateAsync(w => new DbWorkspace { IsAuthorized = authorized, UpdateTime = DateTime.Now },
            w => w.WorkspaceId == workspaceId && w.UserId == userId);
    }

    /// <summary>
    /// 更新工作区可见性（只更新该用户自己的登记行）。
    /// </summary>
    /// <param name="workspaceId">工作区ID。</param>
    /// <param name="visibility">目标可见性：private | public。</param>
    /// <param name="userId">登记用户。</param>
    /// <returns>受影响行数大于 0 返回 true。</returns>
    public Task<bool> UpdateVisibilityAsync(string workspaceId, string visibility, string userId)
        => UpdateAsync(w => new DbWorkspace { Visibility = visibility, UpdateTime = DateTime.Now },
            w => w.WorkspaceId == workspaceId && w.UserId == userId);

    /// <summary>
    /// 取他人已公开的普通工作区（可按用户排除本人登记）。
    /// </summary>
    /// <param name="excludeUserId">排除的归属用户；为空表示不排除。</param>
    /// <returns>公开的普通工作区记录，按最近活跃倒序。</returns>
    public async Task<List<DbWorkspace>> GetPublicNormalWorkspacesAsync(string? excludeUserId)
    {
        var query = AsQueryable()
            .Where(w => !w.IsDelete
                && w.Type == WorkspaceTypes.Normal
                && w.Visibility == WorkspaceVisibility.Public);
        if (!string.IsNullOrWhiteSpace(excludeUserId))
        {
            query = query.Where(w => w.UserId != excludeUserId);
        }

        return await query
            .OrderByDescending(w => w.LastActiveAt)
            .ToListAsync();
    }

    /// <summary>
    /// 更新最后活跃时间
    /// </summary>
    public async Task UpdateLastActiveAtAsync(string workspaceId, string userId)
    {
        await UpdateAsync(w => new DbWorkspace { LastActiveAt = DateTime.Now, UpdateTime = DateTime.Now },
            w => w.WorkspaceId == workspaceId && w.UserId == userId);
    }

    /// <summary>
    /// 更新工作区显示名
    /// </summary>
    /// <param name="workspaceId">工作区ID</param>
    /// <param name="name">新的显示名</param>
    /// <param name="userId">所属用户</param>
    public async Task UpdateNameAsync(string workspaceId, string name, string userId)
    {
        await UpdateAsync(w => new DbWorkspace { Name = name, UpdateTime = DateTime.Now },
            w => w.WorkspaceId == workspaceId && w.UserId == userId);
    }

    /// <summary>
    /// 物理删除工作区记录（含此前已软删除的同路径记录）
    /// </summary>
    /// <param name="workspaceId">工作区ID</param>
    /// <param name="userId">所属用户</param>
    /// <returns>删除的行数。</returns>
    public async Task<int> PurgeByWorkspaceAsync(string workspaceId, string userId)
    {
        if (string.IsNullOrWhiteSpace(workspaceId)) return 0;

        var db = Context;
        db.QueryFilter.Clear<IDeletedFilter>();
        return await db.Deleteable<DbWorkspace>()
            .Where(w => w.WorkspaceId == workspaceId && w.UserId == userId)
            .ExecuteCommandAsync();
    }
}
