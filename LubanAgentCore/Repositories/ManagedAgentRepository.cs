/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Repositories
*文件名：ManagedAgentRepository
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：AI Agent 仓储（列表、查重、软删、分组重命名、用量与最近会话）
*
*****************************************************************************/

namespace LubanAgentCore.Repositories;

/// <summary>
/// 单个 Agent 的用量聚合行。
/// </summary>
/// <param name="AgentId">Agent 标识。</param>
/// <param name="Sessions">关联会话数（未软删除）。</param>
/// <param name="Turns">关联会话中 <c>role=user</c> 的消息条数。</param>
/// <param name="Tokens">关联会话累计 Token 之和。</param>
public sealed record AgentUsageRow(string AgentId, int Sessions, int Turns, long Tokens);

/// <summary>
/// Agent 的最近会话行。
/// </summary>
/// <param name="SessionId">会话标识。</param>
/// <param name="Title">会话标题。</param>
/// <param name="UpdatedAt">最近更新时间。</param>
/// <param name="TotalTokens">会话累计 Token。</param>
public sealed record AgentSessionRow(string SessionId, string? Title, DateTime? UpdatedAt, int TotalTokens);

/// <summary>
/// AI Agent 仓储契约。
/// </summary>
/// <remarks>管理服务只依赖此接口，便于脱离数据库做单测。</remarks>
public interface IManagedAgentRepository
{
    /// <summary>
    /// 列出对指定用户可见的 Agent：自己的全部 + 他人已共享的。
    /// </summary>
    /// <param name="userId">当前用户。</param>
    /// <returns>按分组名、组内排序值、更新时间排序的 Agent 列表。</returns>
    Task<List<DbAgent>> ListVisibleAsync(string userId);

    /// <summary>
    /// 按 Agent 标识取一条（不受归属限制，调用方负责可见性判断）。
    /// </summary>
    /// <param name="agentId">Agent 标识。</param>
    /// <returns>Agent；不存在或已软删除时为 <c>null</c>。</returns>
    Task<DbAgent?> GetAsync(string agentId);

    /// <summary>
    /// 判断同一用户同一分组内是否已有同名 Agent（不含已软删除行）。
    /// </summary>
    /// <param name="userId">归属用户。</param>
    /// <param name="groupName">分组名；空串表示未分组。</param>
    /// <param name="name">待查名称。</param>
    /// <param name="excludeAgentId">更新场景下排除自身；新建时传 <c>null</c>。</param>
    /// <returns>已存在同名时返回 <c>true</c>。</returns>
    Task<bool> IsNameTakenAsync(string userId, string groupName, string name, string? excludeAgentId);

    /// <summary>
    /// 新增 Agent。
    /// </summary>
    /// <param name="agent">Agent 实体。</param>
    /// <returns>是否写入成功。</returns>
    Task<bool> InsertAsync(DbAgent agent);

    /// <summary>
    /// 按主键更新 Agent。
    /// </summary>
    /// <param name="agent">带主键的 Agent 实体。</param>
    /// <returns>是否更新到行。</returns>
    Task<bool> UpdateAsync(DbAgent agent);

    /// <summary>
    /// 软删除指定用户自己的 Agent。
    /// </summary>
    /// <param name="agentId">Agent 标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <returns>是否命中并删除。</returns>
    Task<bool> LogicDeleteAsync(string agentId, string userId);

    /// <summary>
    /// 批量重命名指定用户的分组。
    /// </summary>
    /// <param name="userId">归属用户。</param>
    /// <param name="fromGroupName">原分组名。</param>
    /// <param name="toGroupName">新分组名；空串表示移到未分组。</param>
    /// <returns>受影响的行数。</returns>
    Task<int> RenameGroupAsync(string userId, string fromGroupName, string toGroupName);

    /// <summary>
    /// 批量聚合多个 Agent 的用量。
    /// </summary>
    /// <param name="agentIds">Agent 标识集合。</param>
    /// <returns>每个入参 Agent 一行（无数据时为 0）；入参为空时返回空列表。</returns>
    Task<IReadOnlyList<AgentUsageRow>> GetUsageAsync(IReadOnlyCollection<string> agentIds);

    /// <summary>
    /// 取指定 Agent 下当前用户自己的最近会话。
    /// </summary>
    /// <param name="agentId">Agent 标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <param name="limit">最多返回条数。</param>
    /// <returns>按更新时间倒序的会话行。</returns>
    Task<IReadOnlyList<AgentSessionRow>> GetRecentSessionsAsync(string agentId, string userId, int limit);

    /// <summary>
    /// 批量取用户的显示名（共享 Agent 展示作者用）。
    /// </summary>
    /// <param name="userIds">用户标识集合。</param>
    /// <returns>用户标识到显示名的映射；显示名为空时回退登录名。</returns>
    Task<IReadOnlyDictionary<string, string>> GetOwnerNamesAsync(IReadOnlyCollection<string> userIds);
}

/// <summary>
/// AI Agent 仓储。
/// </summary>
public class ManagedAgentRepository : AgentRepository<DbAgent>, IManagedAgentRepository
{
    /// <summary>SQLite 单条 IN 查询的参数上限保护。</summary>
    private const int InChunkSize = 500;

    /// <summary>
    /// 创建 Agent 仓储实例。
    /// </summary>
    /// <param name="tenantId">租户ID，默认使用系统默认租户。</param>
    public ManagedAgentRepository(long tenantId = LuBanOrmConst.DefaultTenantId)
        : base(tenantId)
    {
    }

    /// <inheritdoc />
    public Task<List<DbAgent>> ListVisibleAsync(string userId)
        => AsQueryable()
            .Where(a => (a.UserId == userId || a.Visibility == "shared") && !a.IsDelete)
            .OrderBy(a => a.GroupName)
            .OrderBy(a => a.SortOrder)
            .OrderBy(a => a.UpdateTime, OrderByType.Desc)
            .ToListAsync();

    /// <inheritdoc />
    public Task<DbAgent?> GetAsync(string agentId)
        => GetFirstAsync(a => a.AgentId == agentId && !a.IsDelete);

    /// <inheritdoc />
    public async Task<bool> IsNameTakenAsync(
        string userId, string groupName, string name, string? excludeAgentId)
    {
        var query = AsQueryable()
            .Where(a => a.UserId == userId && a.GroupName == groupName && a.Name == name && !a.IsDelete);

        // 新建时无排除项；不能直接把 null 写进比较，SQL 里 agent_id <> NULL 恒为 NULL，会把所有行都放过。
        if (!string.IsNullOrEmpty(excludeAgentId))
        {
            query = query.Where(a => a.AgentId != excludeAgentId);
        }

        return await query.AnyAsync().ConfigureAwait(false);
    }

    /// <inheritdoc />
    public new Task<bool> InsertAsync(DbAgent agent) => base.InsertAsync(agent);

    /// <inheritdoc />
    public new Task<bool> UpdateAsync(DbAgent agent) => base.UpdateAsync(agent);

    /// <inheritdoc />
    public Task<bool> LogicDeleteAsync(string agentId, string userId)
        => base.LogicDeleteAsync(a => a.AgentId == agentId && a.UserId == userId);

    /// <inheritdoc />
    public Task<int> RenameGroupAsync(string userId, string fromGroupName, string toGroupName)
        => Context.Updateable<DbAgent>()
            .SetColumns(a => a.GroupName == toGroupName)
            .SetColumns(a => a.UpdateTime == DateTime.Now)
            .Where(a => a.UserId == userId && a.GroupName == fromGroupName)
            .ExecuteCommandAsync();

    /// <inheritdoc />
    /// <remarks>
    /// 会话数与 Token 只按 <c>ai_session</c> 分组聚合一次；轮次需要按消息角色过滤，
    /// 若与会话表联表后直接 <c>COUNT(session_id)</c>，会话行会被消息行放大、Token 也会重复累加。
    /// 因此把两张表分别聚合后按 AgentId 合并，避免错误的合计口径。
    /// </remarks>
    public async Task<IReadOnlyList<AgentUsageRow>> GetUsageAsync(IReadOnlyCollection<string> agentIds)
    {
        var ids = agentIds
            .Where(id => !string.IsNullOrEmpty(id))
            .Distinct(StringComparer.Ordinal)
            .ToList();
        if (ids.Count == 0) return Array.Empty<AgentUsageRow>();

        var sessions = new Dictionary<string, (int Sessions, long Tokens)>(StringComparer.Ordinal);
        var turns = new Dictionary<string, int>(StringComparer.Ordinal);

        foreach (var chunk in ids.Chunk(InChunkSize))
        {
            var part = chunk.ToList();

            var sessionRows = await Context.Queryable<DbSession>()
                .Where(s => s.AgentId != null && part.Contains(s.AgentId) && !s.IsDelete)
                .GroupBy(s => s.AgentId)
                .Select(s => new
                {
                    AgentId = s.AgentId!,
                    Sessions = SqlFunc.AggregateCount(s.SessionId),
                    Tokens = SqlFunc.AggregateSum(s.TotalTokens)
                })
                .ToListAsync()
                .ConfigureAwait(false);

            foreach (var row in sessionRows)
            {
                sessions[row.AgentId] = (row.Sessions, (long)row.Tokens);
            }

            var turnRows = await Context.Queryable<DbSession, DbSessionMessage>(
                    (s, m) => new JoinQueryInfos(JoinType.Left, s.SessionId == m.SessionId))
                .Where((s, m) => s.AgentId != null && part.Contains(s.AgentId)
                    && !s.IsDelete && m.Role == "user" && !m.IsDelete)
                .GroupBy((s, m) => s.AgentId)
                .Select((s, m) => new
                {
                    AgentId = s.AgentId!,
                    Turns = SqlFunc.AggregateCount(m.Id)
                })
                .ToListAsync()
                .ConfigureAwait(false);

            foreach (var row in turnRows)
            {
                turns[row.AgentId] = row.Turns;
            }
        }

        return ids
            .Select(id =>
            {
                sessions.TryGetValue(id, out var usage);
                turns.TryGetValue(id, out var turnCount);
                return new AgentUsageRow(id, usage.Sessions, turnCount, usage.Tokens);
            })
            .ToList();
    }

    /// <inheritdoc />
    public async Task<IReadOnlyList<AgentSessionRow>> GetRecentSessionsAsync(
        string agentId, string userId, int limit)
    {
        if (string.IsNullOrEmpty(agentId) || limit <= 0) return Array.Empty<AgentSessionRow>();

        var rows = await Context.Queryable<DbSession>()
            .Where(s => s.AgentId == agentId && s.UserId == userId && !s.IsDelete)
            .OrderBy(s => s.UpdateTime, OrderByType.Desc)
            .Take(limit)
            .Select(s => new { s.SessionId, s.Title, s.UpdateTime, s.TotalTokens })
            .ToListAsync()
            .ConfigureAwait(false);

        return rows
            .Select(s => new AgentSessionRow(s.SessionId, s.Title, s.UpdateTime, s.TotalTokens))
            .ToList();
    }

    /// <inheritdoc />
    public async Task<IReadOnlyDictionary<string, string>> GetOwnerNamesAsync(
        IReadOnlyCollection<string> userIds)
    {
        var ids = userIds
            .Where(id => !string.IsNullOrEmpty(id))
            .Distinct(StringComparer.Ordinal)
            .ToList();
        if (ids.Count == 0) return new Dictionary<string, string>(StringComparer.Ordinal);

        var result = new Dictionary<string, string>(StringComparer.Ordinal);
        foreach (var chunk in ids.Chunk(InChunkSize))
        {
            var part = chunk.ToList();
            var users = await Context.Queryable<DbAgentUser>()
                .Where(u => part.Contains(u.UserId) && !u.IsDelete)
                .Select(u => new { u.UserId, u.UserName, u.DisplayName })
                .ToListAsync()
                .ConfigureAwait(false);

            foreach (var user in users)
            {
                result[user.UserId] = string.IsNullOrWhiteSpace(user.DisplayName)
                    ? user.UserName
                    : user.DisplayName!;
            }
        }

        return result;
    }
}