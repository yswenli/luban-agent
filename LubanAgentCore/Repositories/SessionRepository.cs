/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Repositories
*文件名：SessionRepository
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/7/27
*描述：Session 仓储
*
*****************************************************************************/

using LuBan.Common.Data;

namespace LubanAgentCore.Repositories;

/// <summary>
/// 用量视图所需的会话行投影：只含展示与聚合需要的列，
/// 不加载待办 JSON 等大文本列。
/// </summary>
/// <param name="SessionId">会话标识。</param>
/// <param name="Title">会话标题。</param>
/// <param name="TitleTokens">自动命名消耗。</param>
/// <param name="CreateTime">创建时间。</param>
/// <param name="UpdateTime">最近更新时间。</param>
/// <param name="WorkspaceId">所属工作区。</param>
/// <param name="LastInputTokens">当前上下文占用。</param>
/// <param name="ModelName">会话模型名。</param>
/// <param name="Provider">会话供应商。</param>
public sealed record SessionUsageRow(
    string SessionId,
    string? Title,
    int? TitleTokens,
    DateTime CreateTime,
    DateTime? UpdateTime,
    string? WorkspaceId,
    int? LastInputTokens,
    string? ModelName,
    string? Provider);

/// <summary>
/// 用量轮次配对所需的消息行投影：排除思考内容、有序段落、工具调用、附件等大文本列。
/// </summary>
/// <param name="SessionId">会话标识。</param>
/// <param name="Role">消息角色（仅 user / assistant）。</param>
/// <param name="Content">消息正文（user 消息用于轮次名称）。</param>
/// <param name="CreateTime">创建时间。</param>
/// <param name="Tokens">本轮合计 Token。</param>
/// <param name="InputTokens">输入 Token。</param>
/// <param name="CachedInputTokens">输入缓存 Token。</param>
/// <param name="ReasoningTokens">思考 Token。</param>
/// <param name="OutputTokens">输出 Token。</param>
/// <param name="CachedOutputTokens">输出缓存 Token。</param>
/// <param name="LastInputTokens">本轮最近输入 Token。</param>
/// <param name="RequestCount">本轮请求次数。</param>
/// <param name="SubAgentUsage">子智能体用量 JSON。</param>
/// <param name="ModelName">本条消息记录的模型名（仅趋势聚合需要，轮次配对时为 null）。</param>
/// <param name="Provider">本条消息记录的供应商（仅趋势聚合需要，轮次配对时为 null）。</param>
/// <param name="PeakInputTokens">本轮单次请求输入峰值（仅轮次展示需要）。</param>
/// <param name="TrimRequests">本轮触发工具结果裁剪的请求次数（仅轮次展示需要）。</param>
public sealed record SessionUsageMessageRow(
    string SessionId,
    string Role,
    string? Content,
    DateTime CreateTime,
    int? Tokens,
    int? InputTokens,
    int? CachedInputTokens,
    int? ReasoningTokens,
    int? OutputTokens,
    int? CachedOutputTokens,
    int? LastInputTokens,
    int? RequestCount,
    string? SubAgentUsage,
    string? ModelName = null,
    string? Provider = null,
    int? PeakInputTokens = null,
    int? TrimRequests = null);

/// <summary>
/// Session 仓储
/// </summary>
public class SessionRepository : AgentRepository<DbSession>, ISessionWorkspaceQuery, IWorkspaceSharedSessionQuery, IAutoTitleStore, IScheduleSessionBinder
{
    /// <summary>
    /// 创建 Session 仓储实例。
    /// </summary>
    /// <param name="tenantId">租户ID，默认使用系统默认租户</param>
    public SessionRepository(long tenantId = LuBanOrmConst.DefaultTenantId)
        : base(tenantId)
    {
    }

    /// <summary>
    /// 根据会话ID和所属用户获取会话（跨用户不可见）
    /// </summary>
    public async Task<DbSession?> GetBySessionIdAsync(string sessionId, string userId)
    {
        return await GetFirstAsync(s => s.SessionId == sessionId && s.UserId == userId && !s.IsDelete);
    }

    /// <summary>
    /// 取会话绑定的工作区标识（跨用户不可见）。
    /// </summary>
    public async Task<string?> GetSessionWorkspaceIdAsync(string sessionId, string userId)
    {
        if (string.IsNullOrEmpty(sessionId)) return null;

        var session = await GetFirstAsync(
            s => s.SessionId == sessionId && s.UserId == userId && !s.IsDelete);
        return string.IsNullOrWhiteSpace(session?.WorkspaceId) ? null : session!.WorkspaceId;
    }

    /// <summary>
    /// 取绑定到指定工作区的全部会话标识（不按用户过滤）。
    /// </summary>
    /// <remarks>
    /// 工作区可被多个用户共用，<c>WorkspaceId</c> 按路径派生、跨用户相同，故此处不能再按用户过滤。
    /// 会话较多时按 500 个一批切分，避免 SQLite 的 IN 参数上限。
    /// </remarks>
    public async Task<IReadOnlyList<string>> GetAllSessionIdsByWorkspacesAsync(
        IReadOnlyCollection<string> workspaceIds)
    {
        if (workspaceIds.Count == 0) return Array.Empty<string>();

        var result = new List<string>();
        foreach (var chunk in workspaceIds.Chunk(500))
        {
            var ids = chunk.ToList();
            var rows = await AsQueryable()
                .Where(s => s.WorkspaceId != null && ids.Contains(s.WorkspaceId) && !s.IsDelete)
                .Select(s => s.SessionId)
                .ToListAsync()
                .ConfigureAwait(false);
            result.AddRange(rows);
        }

        return result;
    }

    /// <summary>
    /// 判断指定用户是否拥有该会话（不含已软删除的会话；用于消息读写的越权防护）。
    /// </summary>
    /// <remarks>
    /// 软删过滤由 <see cref="IDeletedFilter"/> 表过滤器统一施加，故会话被删除后此处返回 false——
    /// 这正是写入侧需要的语义：删掉的会话不再接受新消息。
    /// <c>ai_session.SessionId</c> 建有唯一索引，故命中索引后过滤 <c>UserId</c>（UserId 无独立索引亦可）。
    /// </remarks>
    public async Task<bool> ExistsForUserAsync(string sessionId, string userId)
    {
        if (string.IsNullOrEmpty(sessionId)) return false;
        return await AnyAsync(s => s.SessionId == sessionId && s.UserId == userId);
    }

    /// <summary>
    /// 取会话的归属用户（不受调用身份限制，用于区分「不存在」与「无权访问」）。
    /// </summary>
    /// <param name="sessionId">会话ID。</param>
    /// <returns>归属用户ID；会话不存在或已软删除时返回 null。</returns>
    public async Task<string?> GetOwnerUserIdAsync(string sessionId)
    {
        if (string.IsNullOrEmpty(sessionId)) return null;
        var session = await GetFirstAsync(s => s.SessionId == sessionId && !s.IsDelete);
        return session?.UserId;
    }

    /// <summary>
    /// 获取用户的所有会话
    /// </summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="includeScheduled">是否包含定时任务会话；列表/搜索类调用点传 <c>false</c>。</param>
    public async Task<List<DbSession>> GetUserSessionsAsync(string userId, bool includeScheduled = true)
    {
        var query = AsQueryable()
            .Where(s => s.UserId == userId && !s.IsDelete);

        if (!includeScheduled)
        {
            query = query.Where(s => s.ScheduleTaskId == null || s.ScheduleTaskId == "");
        }

        return await query
            .OrderByDescending(s => s.CreateTime)
            .ToListAsync();
    }

    /// <summary>
    /// 当前用户可见会话的分页列表（DB 级 LIMIT/OFFSET + COUNT）。
    /// </summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="page">页码，从 1 开始。</param>
    /// <param name="pageSize">页容量。</param>
    /// <param name="excludedWorkspaceIds">要排除的知识库工作区标识；用具体数组类型便于 SqlSugar 翻译 IN。</param>
    /// <param name="includeScheduled">是否包含定时任务会话。</param>
    public async Task<PagedList<DbSession>> GetUserSessionPageAsync(
        string userId, int page, int pageSize, string[] excludedWorkspaceIds, bool includeScheduled = true)
    {
        var query = AsQueryable()
            .Where(s => s.UserId == userId && !s.IsDelete);

        if (excludedWorkspaceIds.Length > 0)
        {
            query = query.Where(s => s.WorkspaceId == null || !excludedWorkspaceIds.Contains(s.WorkspaceId));
        }

        if (!includeScheduled)
        {
            query = query.Where(s => s.ScheduleTaskId == null || s.ScheduleTaskId == "");
        }

        return await query
            .OrderByDescending(s => s.UpdateTime ?? s.CreateTime)
            .OrderBy(s => s.SessionId, OrderByType.Asc)
            .ToPagedListAsync(page, pageSize);
    }

    /// <summary>
    /// 获取全部用户的会话（管理员跨用户用量视图用，按创建时间倒序）。
    /// </summary>
    public async Task<List<DbSession>> GetAllSessionsAsync()
    {
        return await AsQueryable()
            .Where(s => !s.IsDelete)
            .OrderByDescending(s => s.CreateTime)
            .ToListAsync();
    }

    /// <summary>
    /// 获取用户全部会话ID（含软删除，用于级联清理消息与 worktree 登记）
    /// </summary>
    /// <remarks>
    /// 用 <c>ClearFilter&lt;IDeletedFilter&gt;()</c> 只绕开软删过滤器：会话行随后由
    /// <see cref="PurgeAllAsync"/> 一并物理删除，若此处漏掉软删会话，其从属数据会永久孤立。
    /// 不用无参 <c>ClearFilter()</c>，避免连其它全局过滤器（租户、数据权限）一起丢掉而扩大清理范围。
    /// </remarks>
    public async Task<List<string>> GetSessionIdsAsync(string userId)
    {
        return await AsQueryable()
            .ClearFilter<IDeletedFilter>()
            .Where(s => s.UserId == userId)
            .Select(s => s.SessionId)
            .ToListAsync();
    }

    /// <summary>
    /// 从给定会话集合中筛出仍然有效的会话ID（排除已软删除）
    /// </summary>
    /// <param name="sessionIds">待检查的会话ID集合。</param>
    /// <returns>仍存在的会话ID；集合为空时返回空列表。</returns>
    public async Task<List<string>> GetActiveSessionIdsAsync(IReadOnlyCollection<string> sessionIds)
    {
        if (sessionIds.Count == 0) return new List<string>();

        var ids = sessionIds.ToList();
        return await AsQueryable()
            .Where(s => ids.Contains(s.SessionId))
            .Select(s => s.SessionId)
            .ToListAsync();
    }

    /// <summary>
    /// 更新会话标题（限所属用户）
    /// </summary>
    public async Task UpdateTitleAsync(string sessionId, string title, string userId)
    {
        await UpdateAsync(s => new DbSession { Title = title }, s => s.SessionId == sessionId && s.UserId == userId);
    }

    /// <summary>
    /// 记录自动命名消耗的 Token（限所属用户）。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <param name="tokens">标题生成消耗。</param>
    public async Task SetTitleTokensAsync(string sessionId, string userId, int tokens)
    {
        if (tokens <= 0) return;
        await UpdateAsync(
            s => new DbSession { TitleTokens = tokens },
            s => s.SessionId == sessionId && s.UserId == userId && !s.IsDelete);
    }

    /// <summary>
    /// 记录当前上下文占用（最近一次真实请求的输入 Token，或手动压缩后的估算）。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <param name="tokens">最近一次请求的输入 Token。</param>
    public async Task SetLastInputTokensAsync(string sessionId, string userId, int tokens)
    {
        if (tokens < 0) return;
        await UpdateAsync(
            s => new DbSession { LastInputTokens = tokens },
            s => s.SessionId == sessionId && s.UserId == userId && !s.IsDelete);
    }

    /// <summary>
    /// 取会话当前标题，以及是否已经有过助手回复（自动命名的「首条消息」判定）。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <returns>会话不存在或已删除时为 null。</returns>
    /// <remarks>
    /// 不用 message_count：用户消息在发送时就落库，MessageCount 在首个 token 时已经是 1，
    /// 按它判断会让每个新会话都被误认成「已有消息」，自动命名永远不会触发。
    /// 中断轮次的助手行同样算「已回复过」。
    /// </remarks>
    public async Task<(string? Title, bool HasAssistantReply)?> GetAutoTitleStateAsync(string sessionId, string userId)
    {
        if (string.IsNullOrEmpty(sessionId)) return null;

        var session = await GetFirstAsync(
            s => s.SessionId == sessionId && s.UserId == userId && !s.IsDelete);
        if (session is null) return null;

        var replies = await Context.Queryable<DbSessionMessage>()
            .Where(m => m.SessionId == sessionId && m.Role == "assistant")
            .CountAsync();

        return (session.Title, replies > 0);
    }

    /// <summary>
    /// 仅当标题仍是默认值时覆盖标题（限所属用户）。
    /// </summary>
    /// <remarks>
    /// 条件写在 UPDATE 的 WHERE 里而不是先查后写：生成主题耗时期间用户可能已经手动改名，
    /// 条件更新保证自动命名永远不会盖掉用户起的名字。
    /// </remarks>
    /// <returns>是否命中并更新了该会话。</returns>
    public async Task<bool> UpdateTitleIfDefaultAsync(
        string sessionId, string userId, IReadOnlyList<string> defaultTitles, string title)
    {
        if (string.IsNullOrEmpty(sessionId) || string.IsNullOrWhiteSpace(title) || defaultTitles.Count == 0)
        {
            return false;
        }

        var defaults = defaultTitles.ToList();
        return await UpdateAsync(
            s => new DbSession { Title = title },
            s => s.SessionId == sessionId && s.UserId == userId && !s.IsDelete
                 && s.Title != null && defaults.Contains(s.Title!));
    }

    /// <summary>
    /// 取会话单独选定的模型（限所属用户）。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <returns>供应商与模型标识；会话不存在或未单独选择时两者均为 null。</returns>
    public async Task<(string? Provider, string? ModelName)> GetModelAsync(string sessionId, string userId)
    {
        if (string.IsNullOrEmpty(sessionId)) return (null, null);

        var session = await GetFirstAsync(s => s.SessionId == sessionId && s.UserId == userId && !s.IsDelete);
        return session is null ? (null, null) : (session.Provider, session.ModelName);
    }

    /// <summary>
    /// 写入会话单独选定的模型（限所属用户）。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <param name="provider">供应商标识。</param>
    /// <param name="modelName">模型标识。</param>
    /// <returns>是否命中并更新了该会话。</returns>
    public async Task<bool> UpdateModelAsync(string sessionId, string userId, string provider, string modelName)
    {
        return await UpdateAsync(
            s => new DbSession { Provider = provider, ModelName = modelName },
            s => s.SessionId == sessionId && s.UserId == userId && !s.IsDelete);
    }

    /// <summary>
    /// 写入会话来源 Agent（限所属用户）；null 写空串，表示不是从 Agent 打开的会话。
    /// </summary>
    /// <remarks>
    /// 不写 NULL：显式 SET NULL 依赖 ORM 对 null 列的处理，空串哨兵能保证「清除关联」真的落库；
    /// 读取侧用 <c>IsNullOrEmpty</c> 判断。
    /// </remarks>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <param name="agentId">来源 Agent 标识；null 写空串。</param>
    /// <returns>是否命中并更新了该会话。</returns>
    public async Task<bool> SetAgentIdAsync(string sessionId, string userId, string? agentId)
    {
        var value = agentId ?? string.Empty;
        return await UpdateAsync(
            s => new DbSession { AgentId = value },
            s => s.SessionId == sessionId && s.UserId == userId && !s.IsDelete);
    }

    /// <summary>
    /// 写入会话的定时任务标记（限所属用户）；null 写空串，表示会话回归普通列表。
    /// </summary>
    /// <remarks>
    /// 与 <see cref="SetAgentIdAsync"/> 同口径：不写 NULL，空串哨兵保证「清除关联」真的落库。
    /// </remarks>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <param name="taskId">定时任务标识；null 写空串。</param>
    /// <returns>是否命中并更新了该会话。</returns>
    public async Task<bool> SetScheduleTaskIdAsync(string sessionId, string userId, string? taskId)
    {
        var value = taskId ?? string.Empty;
        return await UpdateAsync(
            s => new DbSession { ScheduleTaskId = value },
            s => s.SessionId == sessionId && s.UserId == userId && !s.IsDelete);
    }

    /// <summary>
    /// 清除指定任务名下全部会话的定时任务标记（删除任务时让会话回归普通列表）。
    /// </summary>
    /// <param name="userId">归属用户。</param>
    /// <param name="taskId">定时任务标识。</param>
    /// <returns>受影响行数。</returns>
    public async Task<int> ClearScheduleTaskIdByTaskAsync(string userId, string taskId)
    {
        if (string.IsNullOrEmpty(taskId)) return 0;
        return await Context.Updateable<DbSession>()
            .SetColumns(s => s.ScheduleTaskId == string.Empty)
            .SetColumns(s => s.UpdateTime == DateTime.Now)
            .Where(s => s.UserId == userId && s.ScheduleTaskId == taskId && !s.IsDelete)
            .ExecuteCommandAsync();
    }

    /// <summary>
    /// 取会话单独选定的生成参数（限所属用户）。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <returns>思考强度与上下文档位；会话不存在或未单独选择时为 null。</returns>
    public async Task<(string? ReasoningEffort, int? ContextTier)> GetGenerationSettingsAsync(
        string sessionId,
        string userId)
    {
        if (string.IsNullOrEmpty(sessionId)) return (null, null);

        var session = await GetFirstAsync(s => s.SessionId == sessionId && s.UserId == userId && !s.IsDelete);
        if (session is null) return (null, null);

        // 落库用空串 / 0 表示「未覆盖」，读到即还原成 null，调用方无需区分两种「空」
        return (
            string.IsNullOrWhiteSpace(session.ReasoningEffort) ? null : session.ReasoningEffort,
            session.ContextTier is > 0 ? session.ContextTier : null);
    }

    /// <summary>
    /// 写入会话单独选定的生成参数（限所属用户）；传 null 即清除该覆盖。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <param name="reasoningEffort">思考强度枚举名；null 表示跟随全局默认。</param>
    /// <param name="contextTier">上下文预算档位（token）；null 表示跟随全局默认。</param>
    /// <returns>是否命中并更新了该会话。</returns>
    public async Task<bool> UpdateGenerationSettingsAsync(
        string sessionId,
        string userId,
        string? reasoningEffort,
        int? contextTier)
    {
        // 空值不写 NULL 而写空串 / 0：显式 SET NULL 依赖 ORM 对 null 列的处理，
        // 用非空哨兵值才能保证「清除覆盖」这一步真的落库。
        return await UpdateAsync(
            s => new DbSession
            {
                ReasoningEffort = reasoningEffort ?? string.Empty,
                ContextTier = contextTier ?? 0
            },
            s => s.SessionId == sessionId && s.UserId == userId && !s.IsDelete);
    }

    /// <summary>
    /// 软删除会话（限所属用户）
    /// </summary>
    public async Task SoftDeleteAsync(string sessionId, string userId)
    {
        await LogicDeleteAsync(s => s.SessionId == sessionId && s.UserId == userId);
    }

    /// <summary>
    /// 增加消息计数（限所属用户）
    /// </summary>
    public async Task IncrementMessageCountAsync(string sessionId, int tokens, string userId)
    {
        await Context.Updateable<DbSession>()
            .SetColumns(s => s.MessageCount == s.MessageCount + 1)
            .SetColumns(s => s.TotalTokens == s.TotalTokens + tokens)
            .SetColumns(s => s.UpdateTime == DateTime.Now)
            .Where(s => s.SessionId == sessionId && s.UserId == userId)
            .ExecuteCommandAsync();
    }

    /// <summary>
    /// 物理删除指定用户的全部会话
    /// </summary>
    public async Task DeleteAllAsync(string userId)
    {
        await Context.Deleteable<DbSession>().Where(s => s.UserId == userId).ExecuteCommandAsync();
    }

    /// <summary>
    /// 物理删除指定用户的全部会话（含此前已软删除的会话）
    /// </summary>
    /// <param name="userId">归属用户。</param>
    /// <returns>删除的行数。</returns>
    public async Task<int> PurgeAllAsync(string userId)
    {
        var db = Context;
        db.QueryFilter.Clear<IDeletedFilter>();
        return await db.Deleteable<DbSession>()
            .Where(s => s.UserId == userId)
            .ExecuteCommandAsync();
    }

    /// <summary>
    /// 判断指定用户是否拥有该会话（含已软删除的记录；用于物理清理前的归属校验）。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <returns>存在该用户会话（含软删）时为 true。</returns>
    public async Task<bool> ExistsForUserIncludingDeletedAsync(string sessionId, string userId)
    {
        if (string.IsNullOrWhiteSpace(sessionId)) return false;

        var db = Context.CopyNew();
        db.QueryFilter.Clear<IDeletedFilter>();
        return await db.Queryable<DbSession>()
            .Where(s => s.SessionId == sessionId && s.UserId == userId)
            .AnyAsync();
    }

    /// <summary>
    /// 物理删除单个会话（限所属用户，含此前已软删除的同 ID 记录）。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <returns>删除的行数。</returns>
    public async Task<int> PurgeBySessionIdAsync(string sessionId, string userId)
    {
        if (string.IsNullOrWhiteSpace(sessionId)) return 0;

        var db = Context;
        db.QueryFilter.Clear<IDeletedFilter>();
        return await db.Deleteable<DbSession>()
            .Where(s => s.SessionId == sessionId && s.UserId == userId)
            .ExecuteCommandAsync();
    }

    /// <summary>
    /// 仅累加 Token（用于摘要消息：token 计入，消息数不计；限所属用户）
    /// </summary>
    public async Task IncrementTokenCountAsync(string sessionId, int tokens, string userId)
    {
        await Context.Updateable<DbSession>()
            .SetColumns(s => s.TotalTokens == s.TotalTokens + tokens)
            .SetColumns(s => s.UpdateTime == DateTime.Now)
            .Where(s => s.SessionId == sessionId && s.UserId == userId)
            .ExecuteCommandAsync();
    }

    /// <summary>
    /// 获取工作区下当前用户的所有会话
    /// </summary>
    /// <param name="workspaceId">工作区标识。</param>
    /// <param name="userId">归属用户。</param>
    public Task<List<DbSession>> GetByWorkspaceAsync(string workspaceId, string userId)
        => GetByWorkspaceAsync(workspaceId, userId, includeScheduled: true);

    /// <summary>
    /// 获取工作区下当前用户的所有会话（可选择是否包含定时任务会话）。
    /// </summary>
    /// <param name="workspaceId">工作区标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <param name="includeScheduled">是否包含定时任务会话。</param>
    public async Task<List<DbSession>> GetByWorkspaceAsync(string workspaceId, string userId, bool includeScheduled)
    {
        // 如果工作区ID为空，返回空列表，避免查询所有工作区的会话
        if (string.IsNullOrEmpty(workspaceId))
            return new List<DbSession>();

        var query = AsQueryable()
            .Where(s => s.WorkspaceId == workspaceId && s.UserId == userId && !s.IsDelete);

        if (!includeScheduled)
        {
            query = query.Where(s => s.ScheduleTaskId == null || s.ScheduleTaskId == "");
        }

        return await query
            .OrderByDescending(s => s.UpdateTime)
            .ToListAsync();
    }

    /// <summary>
    /// 获取工作区下当前用户的最近活跃会话
    /// </summary>
    public async Task<DbSession?> GetLatestSessionAsync(string workspaceId, string userId)
    {
        // 无会话时返回 null（而非 FirstAsync 抛异常），调用方据此创建默认会话
        var list = await AsQueryable()
            .Where(s => s.WorkspaceId == workspaceId && s.UserId == userId && !s.IsDelete)
            .OrderByDescending(s => s.UpdateTime)
            .Take(1)
            .ToListAsync();
        return list.Count > 0 ? list[0] : null;
    }

    /// <summary>
    /// 按标题和工作区查找当前用户的会话
    /// </summary>
    public async Task<DbSession?> GetByTitleAndWorkspaceAsync(string title, string workspaceId, string userId)
    {
        return await GetFirstAsync(s =>
            s.Title != null && s.Title.Contains(title) &&
            s.WorkspaceId == workspaceId && s.UserId == userId && !s.IsDelete);
    }

    /// <summary>
    /// 取工作区下当前用户的全部会话ID（含此前已软删除的会话）
    /// </summary>
    /// <remarks>
    /// 消息与 worktree 记录只带 SessionId，删除工作区时要先按工作区取 ID；
    /// 用 <c>ClearFilter&lt;IDeletedFilter&gt;()</c> 只绕开软删过滤器（不清其它全局过滤器），
    /// 连同此前单独删除过的会话一起清掉。
    /// </remarks>
    public async Task<List<string>> GetAllSessionIdsByWorkspaceAsync(string workspaceId, string userId)
    {
        if (string.IsNullOrWhiteSpace(workspaceId)) return new List<string>();

        return await AsQueryable()
            .ClearFilter<IDeletedFilter>()
            .Where(s => s.WorkspaceId == workspaceId && s.UserId == userId)
            .Select(s => s.SessionId)
            .ToListAsync();
    }

    /// <summary>
    /// 物理删除工作区下当前用户的全部会话（含此前已软删除的会话）
    /// </summary>
    public async Task<int> PurgeByWorkspaceAsync(string workspaceId, string userId)
    {
        if (string.IsNullOrWhiteSpace(workspaceId)) return 0;

        var db = Context;
        db.QueryFilter.Clear<IDeletedFilter>();
        return await db.Deleteable<DbSession>()
            .Where(s => s.WorkspaceId == workspaceId && s.UserId == userId)
            .ExecuteCommandAsync();
    }

    /// <summary>
    /// 当前用户的全局聚合统计
    /// </summary>
    /// <remarks>
    /// 聚合全部下推到 SQL：不再把会话行整行取回内存累加，命中
    /// <c>ix_ai_session_user_create_time</c> 后只回一行结果。
    /// </remarks>
    public async Task<(int sessions, int messages, long tokens, DateTime? earliest)> GetGlobalStatsAsync(DateTime? since, string userId)
    {
        var query = AsQueryable().Where(s => s.UserId == userId && !s.IsDelete);
        if (since.HasValue)
            query = query.Where(s => s.CreateTime >= since.Value);

        var rows = await query
            .Select(s => new
            {
                Sessions = SqlFunc.AggregateCount(s.SessionId),
                // 可空承接：空集时 SQLite 的 SUM 返回 NULL，直接映射进非空 int/long 会抛异常
                Messages = (int?)SqlFunc.AggregateSum(s.MessageCount),
                Tokens = (long?)SqlFunc.AggregateSum((long)s.TotalTokens),
                // 可空承接：空集时 SQLite 的 MIN 可能不给 NULL，用可空类型避免映射异常
                Earliest = (DateTime?)SqlFunc.AggregateMin(s.CreateTime)
            })
            .ToListAsync()
            .ConfigureAwait(false);

        if (rows.Count == 0)
        {
            return (0, 0, 0, null);
        }

        var row = rows[0];
        // default(DateTime) 是 MIN 在空集上的另一种落值形态，一并归一成 null：
        // 否则会话跨度的分母会被算成「从公元 1 年至今」，日均 Token 直接失真
        var earliest = row.Earliest is { } value && value != default(DateTime) ? value : (DateTime?)null;
        return (row.Sessions, row.Messages ?? 0, row.Tokens ?? 0, earliest);
    }

    /// <summary>
    /// 取单个会话的用量行投影，同时带出归属用户（一次查询完成鉴权与取数）。
    /// </summary>
    /// <remarks>
    /// 归属校验与用量取行原本各查一次 <c>ai_session</c>，此处合并为一次；
    /// 列投影与 <see cref="GetUsageSessionsAsync"/> 一致，不加载待办 JSON 等大文本列。
    /// </remarks>
    /// <param name="sessionId">会话标识。</param>
    /// <returns>会话标识、归属用户与用量列；会话不存在或已软删除时返回 null。</returns>
    public async Task<(string? OwnerUserId, SessionUsageRow Row)?> GetUsageSessionWithOwnerAsync(string sessionId)
    {
        if (string.IsNullOrEmpty(sessionId)) return null;

        var rows = await AsQueryable()
            .Where(s => s.SessionId == sessionId && !s.IsDelete)
            .Select(s => new
            {
                s.UserId,
                s.SessionId,
                s.Title,
                s.TitleTokens,
                s.CreateTime,
                s.UpdateTime,
                s.WorkspaceId,
                s.LastInputTokens,
                s.ModelName,
                s.Provider
            })
            .Take(1)
            .ToListAsync()
            .ConfigureAwait(false);

        if (rows.Count == 0) return null;

        var row = rows[0];
        return (row.UserId, new SessionUsageRow(
            row.SessionId,
            row.Title,
            row.TitleTokens,
            row.CreateTime,
            row.UpdateTime,
            row.WorkspaceId,
            row.LastInputTokens,
            row.ModelName,
            row.Provider));
    }

    /// <summary>
    /// 按工作区（项目）汇总指定用户的会话累计词元。
    /// </summary>
    /// <remarks>
    /// 聚合下推到 SQL（<c>GROUP BY workspace_id</c>），一次查询覆盖全部项目，
    /// 不经会话列表分页，不会因条数上限截断。
    /// </remarks>
    /// <param name="userId">归属用户；为空时返回空映射。</param>
    /// <param name="since">最近活跃时间下限（按 <c>UpdateTime ?? CreateTime</c>）；null 表示不限制。</param>
    /// <returns>工作区标识到累计词元的映射；没有会话的项目不出现在结果里。</returns>
    public async Task<Dictionary<string, long>> GetWorkspaceTokenTotalsAsync(string userId, DateTime? since = null)
    {
        var result = new Dictionary<string, long>(StringComparer.Ordinal);
        if (string.IsNullOrWhiteSpace(userId)) return result;

        var query = AsQueryable().Where(s => s.UserId == userId && !s.IsDelete && s.WorkspaceId != null);
        if (since is { } from)
        {
            query = query.Where(s => (s.UpdateTime ?? s.CreateTime) >= from);
        }

        var rows = await query
            .GroupBy(s => s.WorkspaceId)
            .Select(s => new
            {
                s.WorkspaceId,
                Tokens = (long?)SqlFunc.AggregateSum((long)s.TotalTokens)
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
    /// 取用量视图所需的会话行投影（不含待办 JSON 等大文本列）。
    /// </summary>
    /// <param name="userId">按用户过滤；null 表示全部用户（管理员视角）。</param>
    /// <param name="since">最近活跃时间下限（按 <c>UpdateTime ?? CreateTime</c>）；null 表示不限制。</param>
    /// <returns>只包含用量展示所需列的会话行。</returns>
    public async Task<List<SessionUsageRow>> GetUsageSessionsAsync(string? userId, DateTime? since)
    {
        var query = AsQueryable().Where(s => !s.IsDelete);
        if (!string.IsNullOrEmpty(userId))
        {
            query = query.Where(s => s.UserId == userId);
        }

        if (since is { } from)
        {
            query = query.Where(s => (s.UpdateTime ?? s.CreateTime) >= from);
        }

        var rows = await query
            .Select(s => new
            {
                s.SessionId,
                s.Title,
                s.TitleTokens,
                s.CreateTime,
                s.UpdateTime,
                s.WorkspaceId,
                s.LastInputTokens,
                s.ModelName,
                s.Provider
            })
            .ToListAsync()
            .ConfigureAwait(false);

        var result = new List<SessionUsageRow>(rows.Count);
        foreach (var row in rows)
        {
            result.Add(new SessionUsageRow(
                row.SessionId,
                row.Title,
                row.TitleTokens,
                row.CreateTime,
                row.UpdateTime,
                row.WorkspaceId,
                row.LastInputTokens,
                row.ModelName,
                row.Provider));
        }

        return result;
    }
}

/// <summary>
/// Session 消息仓储
/// </summary>
public class SessionMessageRepository : AgentRepository<DbSessionMessage>, ISessionMessageQuery, ISessionAttachmentQuery
{
    /// <summary>
    /// 创建 Session 消息仓储实例。
    /// </summary>
    /// <param name="tenantId">租户ID，默认使用系统默认租户</param>
    public SessionMessageRepository(long tenantId = LuBanOrmConst.DefaultTenantId)
        : base(tenantId)
    {
    }

    /// <summary>
    /// 获取会话的第一条用户消息预览（用于列表展示）
    /// </summary>
    public async Task<Dictionary<string, string>> GetFirstUserMessagePreviewAsync(IEnumerable<string> sessionIds, int maxLength = 60)
    {
        var ids = sessionIds.ToList();
        if (ids.Count == 0) return new Dictionary<string, string>();

        var messages = await Context.Queryable<DbSessionMessage>()
            .Where(m => ids.Contains(m.SessionId) && m.Role == "user" && !m.IsDelete)
            .OrderBy(m => m.CreateTime)
            .Select(m => new { m.SessionId, m.Content })
            .ToListAsync();

        var result = new Dictionary<string, string>();
        foreach (var msg in messages)
        {
            if (!result.ContainsKey(msg.SessionId))
            {
                var preview = msg.Content.Length > maxLength
                    ? msg.Content.Substring(0, maxLength) + "..."
                    : msg.Content;
                preview = preview.Replace("\n", " ").Replace("\r", "");
                result[msg.SessionId] = preview;
            }
        }
        return result;
    }

    /// <summary>
    /// 批量统计各会话的压缩次数（`summary` 消息条数）。
    /// </summary>
    /// <remarks>
    /// 会话列表只展示是否压缩过，不关心摘要正文；按 500 个一批切分，避免 SQLite 的 IN 参数上限。
    /// 消息行没有用户列，调用方须先按用户过滤出会话标识再传入。
    /// </remarks>
    /// <param name="sessionIds">会话标识集合。</param>
    /// <returns>会话标识到压缩次数的映射；没有压缩记录的会话不出现在结果里。</returns>
    public async Task<Dictionary<string, int>> GetSummaryCountsAsync(IReadOnlyCollection<string> sessionIds)
    {
        if (sessionIds.Count == 0) return new Dictionary<string, int>();

        var result = new Dictionary<string, int>(StringComparer.Ordinal);
        foreach (var chunk in sessionIds.Chunk(500))
        {
            var ids = chunk.ToList();
            var rows = await Context.Queryable<DbSessionMessage>()
                .Where(m => ids.Contains(m.SessionId) && m.Role == "summary" && !m.IsDelete)
                .GroupBy(m => m.SessionId)
                .Select(m => new { m.SessionId, Count = SqlFunc.AggregateCount(m.Id) })
                .ToListAsync()
                .ConfigureAwait(false);

            foreach (var row in rows)
            {
                result[row.SessionId] = row.Count;
            }
        }

        return result;
    }

    /// <summary>
    /// 批量取会话消息的附件元数据 JSON（仅未删除消息、附件列非空）。
    /// </summary>
    /// <remarks>
    /// 会话较多时按 500 个一批切分，避免 SQLite 的 IN 参数上限；消息行没有用户列，
    /// 调用方须先按用户过滤出会话标识再传入。
    /// </remarks>
    public async Task<IReadOnlyList<string>> GetAttachmentsJsonAsync(IReadOnlyCollection<string> sessionIds)
    {
        if (sessionIds.Count == 0) return Array.Empty<string>();

        var result = new List<string>();
        foreach (var chunk in sessionIds.Chunk(500))
        {
            var ids = chunk.ToList();
            var rows = await Context.Queryable<DbSessionMessage>()
                .Where(m => ids.Contains(m.SessionId) && !m.IsDelete && m.Attachments != null)
                .Select(m => m.Attachments!)
                .ToListAsync()
                .ConfigureAwait(false);
            result.AddRange(rows);
        }

        return result;
    }

    /// <summary>
    /// 批量取多个会话在指定时间之后的助手消息用量行，按 (会话标识, 消息) 顺序返回。
    /// </summary>
    /// <remarks>
    /// 用于用量趋势聚合：一次查询覆盖全部会话，避免逐会话往返。
    /// 调用方须先按用户过滤出会话标识再传入。<paramref name="since"/> 为 null 时不限时间（全历史）。
    /// 只投影聚合需要的列：正文、思考内容、有序段落、工具调用、附件等大文本列一律不取。
    /// </remarks>
    public async Task<List<SessionUsageMessageRow>> GetUsageMessagesAsync(
        IReadOnlyCollection<string> sessionIds,
        DateTime? since)
    {
        if (sessionIds.Count == 0) return [];

        var result = new List<SessionUsageMessageRow>();
        foreach (var chunk in sessionIds.Chunk(500))
        {
            var ids = chunk.ToList();
            var query = Context.Queryable<DbSessionMessage>()
                .Where(m => ids.Contains(m.SessionId)
                    && !m.IsDelete
                    && m.Role == "assistant");
            if (since is { } from)
            {
                query = query.Where(m => m.CreateTime >= from);
            }

            var rows = await query
                .Select(m => new
                {
                    m.SessionId,
                    m.Role,
                    m.CreateTime,
                    m.Tokens,
                    m.InputTokens,
                    m.CachedInputTokens,
                    m.ReasoningTokens,
                    m.OutputTokens,
                    m.CachedOutputTokens,
                    m.LastInputTokens,
                    m.RequestCount,
                    m.SubAgentUsage,
                    m.ModelName,
                    m.Provider
                })
                .ToListAsync()
                .ConfigureAwait(false);

            foreach (var row in rows)
            {
                result.Add(new SessionUsageMessageRow(
                    row.SessionId,
                    row.Role,
                    null,
                    row.CreateTime,
                    row.Tokens,
                    row.InputTokens,
                    row.CachedInputTokens,
                    row.ReasoningTokens,
                    row.OutputTokens,
                    row.CachedOutputTokens,
                    row.LastInputTokens,
                    row.RequestCount,
                    row.SubAgentUsage,
                    row.ModelName,
                    row.Provider));
            }
        }

        return result;
    }

    /// <summary>
    /// 批量取多个会话的轮次配对行（user + assistant），按 (会话标识, 创建时间, 主键) 正序。
    /// </summary>
    /// <remarks>
    /// 用于逐会话轮次用量：一次查询取代逐会话往返，且排除思考内容、有序段落、
    /// 工具调用、附件等大文本列。正文随行返回——<c>user</c> 消息的正文是轮次名称的来源。
    /// <paramref name="since"/> 按消息创建时间截断窗口；null 表示全历史。
    /// </remarks>
    /// <param name="sessionIds">已按用户过滤的会话标识。</param>
    /// <param name="since">消息时间下限；null 表示不限制。</param>
    /// <returns>轮次配对行（按会话分组、时间正序）。</returns>
    public async Task<List<SessionUsageMessageRow>> GetUsageTurnRowsAsync(
        IReadOnlyCollection<string> sessionIds,
        DateTime? since)
    {
        if (sessionIds.Count == 0) return [];

        var result = new List<SessionUsageMessageRow>();
        foreach (var chunk in sessionIds.Chunk(500))
        {
            var ids = chunk.ToList();
            var query = Context.Queryable<DbSessionMessage>()
                .Where(m => ids.Contains(m.SessionId)
                    && !m.IsDelete
                    && (m.Role == "user" || m.Role == "assistant"));
            if (since is { } from)
            {
                query = query.Where(m => m.CreateTime >= from);
            }

            var rows = await query
                .OrderBy(m => m.SessionId, OrderByType.Asc)
                .OrderBy(m => m.CreateTime, OrderByType.Asc)
                .OrderBy(m => m.Id, OrderByType.Asc)
                .Select(m => new
                {
                    m.SessionId,
                    m.Role,
                    m.Content,
                    m.CreateTime,
                    m.Tokens,
                    m.InputTokens,
                    m.CachedInputTokens,
                    m.ReasoningTokens,
                    m.OutputTokens,
                    m.CachedOutputTokens,
                    m.LastInputTokens,
                    m.RequestCount,
                    m.PeakInputTokens,
                    m.TrimRequests,
                    m.SubAgentUsage
                })
                .ToListAsync()
                .ConfigureAwait(false);

            foreach (var row in rows)
            {
                result.Add(new SessionUsageMessageRow(
                    row.SessionId,
                    row.Role,
                    row.Content,
                    row.CreateTime,
                    row.Tokens,
                    row.InputTokens,
                    row.CachedInputTokens,
                    row.ReasoningTokens,
                    row.OutputTokens,
                    row.CachedOutputTokens,
                    row.LastInputTokens,
                    row.RequestCount,
                    row.SubAgentUsage,
                    PeakInputTokens: row.PeakInputTokens,
                    TrimRequests: row.TrimRequests));
            }
        }

        return result;
    }

    /// <summary>
    /// 按主键取一条消息。
    /// </summary>
    /// <param name="id">消息主键。</param>
    /// <returns>消息行；不存在时为 null。</returns>
    public async Task<DbSessionMessage?> GetMessageByIdAsync(long id)
    {
        return await GetFirstAsync(m => m.Id == id);
    }

    /// <summary>
    /// 取会话里「待收尾」的用户消息（最新一条）。
    /// </summary>
    /// <remarks>
    /// 发送即落库的用户行带 pending 状态：收尾时由这里找到并就地补全，而不是再插一行，
    /// 否则历史里同一句提问会出现两条。
    /// </remarks>
    /// <param name="sessionId">会话标识。</param>
    /// <returns>待收尾的提问行；没有时为 null。</returns>
    public async Task<DbSessionMessage?> GetPendingUserMessageAsync(string sessionId)
    {
        return await AsQueryable()
            .Where(m => m.SessionId == sessionId
                && m.Role == "user"
                && m.Status == Services.SessionManager.PendingUserMessageStatus)
            .OrderBy(m => m.Id, OrderByType.Desc)
            .FirstAsync();
    }

    /// <summary>
    /// 把「发送即落库」的提问行转正：清掉待收尾状态，并补全 token 与附件。
    /// </summary>
    /// <remarks>
    /// 正文不参与更新：发送时写入的就是用户看到的那句，收尾换成「剥离 @ 引用后的版本」会让
    /// 历史在刷新前后跳一次字。状态写空串而不是 NULL（显式 SET NULL 依赖 ORM 对 null 列的处理）。
    /// </remarks>
    /// <param name="id">消息主键。</param>
    /// <param name="tokens">Token 数；null 表示不更新。</param>
    /// <param name="attachments">附件 JSON；空表示不更新。</param>
    public async Task FinalizeUserMessageAsync(long id, int? tokens, string? attachments)
    {
        var update = Context.Updateable<DbSessionMessage>()
            .SetColumns(m => m.Status == string.Empty)
            .Where(m => m.Id == id);

        if (tokens.HasValue)
        {
            update = update.SetColumns(m => m.Tokens == tokens.Value);
        }

        if (!string.IsNullOrEmpty(attachments))
        {
            update = update.SetColumns(m => m.Attachments == attachments);
        }

        await update.ExecuteCommandAsync();
    }

    /// <summary>
    /// 清掉会话里遗留的待收尾状态（新提问进来之前调用）。
    /// </summary>
    /// <remarks>
    /// 上一轮在收尾前就没了（进程退出、轮次中心异常）：这些行不会再等到收尾写入，
    /// 留在 pending 状态就永远进不了模型上下文，等于用户那句话在下一轮被无视。
    /// </remarks>
    /// <param name="sessionId">会话标识。</param>
    public async Task FinalizePendingUserMessagesAsync(string sessionId)
    {
        await Context.Updateable<DbSessionMessage>()
            .SetColumns(m => m.Status == string.Empty)
            .Where(m => m.SessionId == sessionId
                && m.Role == "user"
                && m.Status == Services.SessionManager.PendingUserMessageStatus)
            .ExecuteCommandAsync();
    }

    /// <summary>
    /// 获取会话消息
    /// </summary>
    /// <remarks>按创建时间正序，同一毫秒内按自增主键兜底：中断轮次的用户消息与助手消息是连写的，不能靠时间区分先后。</remarks>
    public async Task<List<DbSessionMessage>> GetSessionMessagesAsync(string sessionId, int? limit = null)
    {
        var query = AsQueryable()
            .Where(m => m.SessionId == sessionId)
            .OrderBy(m => m.CreateTime, OrderByType.Asc)
            .OrderBy(m => m.Id, OrderByType.Asc);

        if (limit.HasValue)
        {
            query = query.Take(limit.Value);
        }

        return await query.ToListAsync();
    }

    /// <summary>
    /// 获取会话最近 N 条消息（时间倒序取 N 条后反转为正序）。
    /// </summary>
    public async Task<List<DbSessionMessage>> GetLatestMessagesAsync(string sessionId, int count)
    {
        var messages = await AsQueryable()
            .Where(m => m.SessionId == sessionId)
            .OrderBy(m => m.CreateTime, OrderByType.Desc)
            .OrderBy(m => m.Id, OrderByType.Desc)
            .Take(count)
            .ToListAsync();

        messages.Reverse();
        return messages;
    }

    /// <summary>
    /// 按正文关键词检索会话消息（仅未删除的 user / assistant），按时间倒序最多返回 <paramref name="maxRows"/> 条。
    /// </summary>
    /// <remarks>
    /// SQL 侧用 LIKE 粗筛：SQLite 对 ASCII 默认不区分大小写，精确的大小写规则由调用方二次过滤；
    /// 会话标识按 400 个一批切分，避免 SQLite 的 IN 参数上限。
    /// </remarks>
    /// <param name="sessionIds">已按用户过滤的会话标识。</param>
    /// <param name="keyword">非空关键词。</param>
    /// <param name="maxRows">最多取多少条，避免把整个消息表读进内存。</param>
    /// <returns>命中的消息（时间倒序）。</returns>
    public async Task<List<DbSessionMessage>> SearchContentAsync(
        IReadOnlyCollection<string> sessionIds,
        string keyword,
        int maxRows)
    {
        if (sessionIds.Count == 0 || string.IsNullOrWhiteSpace(keyword) || maxRows <= 0)
        {
            return [];
        }

        var rows = new List<DbSessionMessage>();
        foreach (var chunk in sessionIds.Chunk(400))
        {
            var remaining = maxRows - rows.Count;
            if (remaining <= 0) break;

            var ids = chunk.ToList();
            var chunkRows = await AsQueryable()
                .Where(m => ids.Contains(m.SessionId)
                    && !m.IsDelete
                    && (m.Role == "user" || m.Role == "assistant")
                    && m.Content.Contains(keyword))
                .OrderBy(m => m.CreateTime, OrderByType.Desc)
                .OrderBy(m => m.Id, OrderByType.Desc)
                .Take(remaining)
                .ToListAsync()
                .ConfigureAwait(false);

            rows.AddRange(chunkRows);
        }

        return rows
            .OrderByDescending(m => m.CreateTime)
            .ThenByDescending(m => m.Id)
            .Take(maxRows)
            .ToList();
    }

    /// <summary>
    /// 获取会话的一页历史消息：按 Id 倒序取 <paramref name="take"/> 条后反转为正序。
    /// </summary>
    /// <remarks>
    /// 游标用 Id（Snowflake，落库顺序与时间一致）：<paramref name="beforeId"/> 为空表示取最近一页，
    /// 否则取严格早于该 Id 的更早一页。调用方传 <c>limit + 1</c> 判断是否还有更早消息。
    /// </remarks>
    public async Task<List<DbSessionMessage>> GetMessagePageAsync(string sessionId, long? beforeId, int take)
    {
        var query = AsQueryable().Where(m => m.SessionId == sessionId);
        if (beforeId.HasValue)
        {
            query = query.Where(m => m.Id < beforeId.Value);
        }

        var messages = await query
            .OrderBy(m => m.Id, OrderByType.Desc)
            .Take(take)
            .ToListAsync();

        messages.Reverse();
        return messages;
    }

    /// <summary>
    /// 清除会话消息
    /// </summary>
    public async Task ClearMessagesAsync(string sessionId)
    {
        await DeleteAsync(m => m.SessionId == sessionId);
    }

    /// <summary>
    /// 物理删除多个会话的全部消息（含软删标记的消息）
    /// </summary>
    /// <param name="sessionIds">会话ID集合。</param>
    /// <returns>删除的行数。</returns>
    public async Task<int> PurgeBySessionIdsAsync(IReadOnlyCollection<string> sessionIds)
    {
        if (sessionIds.Count == 0) return 0;

        var ids = sessionIds.ToList();
        var db = Context;
        db.QueryFilter.Clear<IDeletedFilter>();
        return await db.Deleteable<DbSessionMessage>()
            .Where(m => ids.Contains(m.SessionId))
            .ExecuteCommandAsync();
    }

    /// <summary>
    /// 获取会话消息统计
    /// </summary>
    public async Task<(int total, int userMsgs, int assistantMsgs, int totalTokens)> GetStatsAsync(string sessionId)
    {
        var stats = await AsQueryable()
            .Where(m => m.SessionId == sessionId)
            .GroupBy(m => m.Role)
            .Select(m => new
            {
                Role = m.Role,
                Count = SqlFunc.AggregateCount(m.Id),
                Tokens = SqlFunc.AggregateSum(m.Tokens ?? 0)
            })
            .ToListAsync();

        int total = 0;
        int userMsgs = 0;
        int assistantMsgs = 0;
        int totalTokens = 0;

        foreach (var stat in stats)
        {
            if (stat.Role == "skill" || stat.Role == "qa")
                continue;   // Skill 上下文记录与 qa 留痕不计入消息数与 token 统计

            totalTokens += stat.Tokens;

            if (stat.Role == "summary")
                continue;   // 摘要不计入消息数

            total += stat.Count;
            if (stat.Role == "user")
                userMsgs = stat.Count;
            else if (stat.Role == "assistant")
                assistantMsgs = stat.Count;
        }

        return (total, userMsgs, assistantMsgs, totalTokens);
    }

    /// <summary>
    /// 获取会话活跃消息（未压缩，含摘要消息）
    /// </summary>
    /// <remarks>按创建时间正序，同一毫秒内按自增主键兜底：中断轮次的用户消息与助手消息是连写的，不能靠时间区分先后。</remarks>
    public async Task<List<DbSessionMessage>> GetActiveMessagesAsync(string sessionId)
    {
        return await AsQueryable()
            .Where(m => m.SessionId == sessionId && !m.IsCompacted)
            .OrderBy(m => m.CreateTime, OrderByType.Asc)
            .OrderBy(m => m.Id, OrderByType.Asc)
            .ToListAsync();
    }

    /// <summary>
    /// 标记消息为已压缩
    /// </summary>
    public async Task MarkCompactedAsync(string sessionId, IEnumerable<long> ids)
    {
        await Context.Updateable<DbSessionMessage>()
            .SetColumns(m => m.IsCompacted == true)
            .Where(m => m.SessionId == sessionId && ids.Contains(m.Id))
            .ExecuteCommandAsync();
    }

    /// <summary>
    /// 按会话ID集合物理删除消息（限当前用户的会话集合）
    /// </summary>
    public async Task DeleteBySessionIdsAsync(IEnumerable<string> sessionIds)
    {
        var ids = sessionIds.ToList();
        if (ids.Count == 0) return;

        await Context.Deleteable<DbSessionMessage>()
            .Where(m => ids.Contains(m.SessionId))
            .ExecuteCommandAsync();
    }
}