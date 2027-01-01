/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Repositories
*文件名：SubAgentUsageRepository
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2027/1/2
*描述：子智能体用量台账仓储：按（会话 + 调用标识）整体替换，回合归属查询
*
*****************************************************************************/

using LuBan.AIAgent.Sessions;

namespace LubanAgentCore.Repositories;

/// <summary>
/// 子智能体用量台账仓储：逐次上报整体替换为最新累计值，支持按回合开始键取回本轮全部派发。
/// </summary>
public class SubAgentUsageRepository : AgentRepository<DbSubAgentUsage>
{
    /// <summary>
    /// 创建仓储。
    /// </summary>
    /// <param name="tenantId">租户ID，默认使用系统默认租户。</param>
    public SubAgentUsageRepository(long tenantId = LuBanOrmConst.DefaultTenantId)
        : base(tenantId)
    {
    }

    /// <summary>
    /// 单调保护判定：新快照是否应覆盖已存台账行。
    /// </summary>
    /// <param name="newRequestCount">新快照请求次数。</param>
    /// <param name="existingRequestCount">已存请求次数。</param>
    /// <param name="newTotalTokens">新快照合计 Token。</param>
    /// <param name="existingTotalTokens">已存合计 Token。</param>
    /// <returns>应覆盖时返回 true。</returns>
    /// <remarks>
    /// 上报走 fire-and-forget，乱序到达时旧快照不得覆盖新快照：
    /// 请求次数更多，或次数相同且合计不回退，才允许覆盖。
    /// </remarks>
    internal static bool ShouldAdvance(int newRequestCount, int existingRequestCount, int newTotalTokens, int existingTotalTokens)
        => newRequestCount > existingRequestCount
           || (newRequestCount == existingRequestCount && newTotalTokens >= existingTotalTokens);

    /// <summary>
    /// 整体替换式记账：存在同（会话 + 调用标识）行且新快照不落后时更新，否则插入。
    /// </summary>
    /// <param name="sessionId">归属会话。</param>
    /// <param name="record">用量快照（累计值）。</param>
    /// <remarks>
    /// 上报走 fire-and-forget，乱序到达时旧快照不得覆盖新快照：以请求次数做单调保护，
    /// 相同请求次数时按合计 Token 不回退判定。调用方持有锁串行化同一会话的写入。
    /// </remarks>
    public async Task UpsertAsync(string sessionId, SubAgentUsageRecord record)
    {
        var turnTicks = record.TurnStartedAt.Ticks;
        var existing = await AsQueryable()
            .Where(u => u.SessionId == sessionId && u.CallId == record.CallId && !u.IsDelete)
            .FirstAsync()
            .ConfigureAwait(false);

        if (existing is null)
        {
            await InsertAsync(new DbSubAgentUsage
            {
                SessionId = sessionId,
                CallId = record.CallId ?? "",
                Name = record.Name,
                TurnStartedAtTicks = turnTicks,
                InputTokens = record.InputTokens,
                CachedInputTokens = record.CachedInputTokens,
                ReasoningTokens = record.ReasoningTokens,
                OutputTokens = record.OutputTokens,
                TotalTokens = record.TotalTokens,
                RequestCount = record.RequestCount,
                CreateTime = DateTime.Now
            }).ConfigureAwait(false);
            return;
        }

        // 单调保护：只前进不回退（请求次数更多，或次数相同且合计更大）
        if (!ShouldAdvance(record.RequestCount, existing.RequestCount, record.TotalTokens, existing.TotalTokens)) return;

        existing.Name = record.Name ?? existing.Name;
        existing.TurnStartedAtTicks = turnTicks;
        existing.InputTokens = record.InputTokens;
        existing.CachedInputTokens = record.CachedInputTokens;
        existing.ReasoningTokens = record.ReasoningTokens;
        existing.OutputTokens = record.OutputTokens;
        existing.TotalTokens = record.TotalTokens;
        existing.RequestCount = record.RequestCount;
        existing.UpdateTime = DateTime.Now;
        await UpdateAsync(existing).ConfigureAwait(false);
    }

    /// <summary>
    /// 取归属指定回合的全部子智能体用量明细。
    /// </summary>
    /// <param name="sessionId">归属会话。</param>
    /// <param name="turnStartedAt">回合开始时刻（与写入侧同源值，按 Ticks 精确匹配）。</param>
    /// <returns>明细列表（按首报顺序近似排序）；无记录时为空列表。</returns>
    public async Task<List<SubAgentUsageDetails>> GetByTurnAsync(string sessionId, DateTime turnStartedAt)
    {
        var ticks = turnStartedAt.Ticks;
        var rows = await AsQueryable()
            .Where(u => u.SessionId == sessionId
                        && u.TurnStartedAtTicks == ticks
                        && !u.IsDelete)
            .OrderBy(u => u.Id)
            .ToListAsync()
            .ConfigureAwait(false);

        return rows.Select(row => new SubAgentUsageDetails(
            row.CallId,
            row.Name,
            row.InputTokens,
            row.CachedInputTokens,
            row.ReasoningTokens,
            row.OutputTokens,
            row.TotalTokens,
            row.RequestCount)).ToList();
    }

    /// <summary>
    /// 物理删除指定会话集合的台账行（删除会话/工作区时级联清理）。
    /// </summary>
    /// <param name="sessionIds">会话标识集合。</param>
    /// <returns>删除行数。</returns>
    public Task<int> PurgeBySessionIdsAsync(IReadOnlyCollection<string> sessionIds)
        => Context.Deleteable<DbSubAgentUsage>()
            .Where(u => sessionIds.Contains(u.SessionId))
            .ExecuteCommandAsync();
}
