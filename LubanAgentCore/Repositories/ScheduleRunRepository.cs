/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Repositories
*文件名：ScheduleRunRepository
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：定时任务执行记录仓储
*
*****************************************************************************/

namespace LubanAgentCore.Repositories;

/// <summary>
/// 定时任务执行记录仓储。
/// </summary>
public class ScheduleRunRepository : AgentRepository<DbScheduleRun>, IScheduleRunRepository
{
    /// <summary>
    /// 创建执行记录仓储实例。
    /// </summary>
    /// <param name="tenantId">租户ID，默认使用系统默认租户。</param>
    public ScheduleRunRepository(long tenantId = LuBanOrmConst.DefaultTenantId)
        : base(tenantId)
    {
    }

    /// <inheritdoc />
    public Task<DbScheduleRun?> GetAsync(string runId)
        => GetFirstAsync(r => r.RunId == runId && !r.IsDelete);

    /// <inheritdoc />
    public Task<List<DbScheduleRun>> ListByTaskAsync(string taskId, string userId, int limit = 50)
        => AsQueryable()
            .Where(r => r.TaskId == taskId && r.UserId == userId && !r.IsDelete)
            .OrderBy(r => r.StartedAt, OrderByType.Desc)
            .Take(limit)
            .ToListAsync();

    /// <inheritdoc />
    public async Task<DbScheduleRun?> GetLatestWithSessionAsync(string taskId, string userId)
    {
        var rows = await AsQueryable()
            .Where(r => r.TaskId == taskId && r.UserId == userId && !r.IsDelete
                && r.SessionId != null && r.SessionId != "" && r.Status != "Skipped")
            .OrderBy(r => r.StartedAt, OrderByType.Desc)
            .Take(1)
            .ToListAsync()
            .ConfigureAwait(false);
        return rows.Count > 0 ? rows[0] : null;
    }

    /// <inheritdoc />
    public Task<bool> HasRunningAsync(string taskId)
        => AsQueryable()
            .Where(r => r.TaskId == taskId && r.Status == "Running" && !r.IsDelete)
            .AnyAsync();

    /// <inheritdoc />
    public Task<List<DbScheduleRun>> ListRunningAsync()
        => AsQueryable()
            .Where(r => r.Status == "Running" && !r.IsDelete)
            .ToListAsync();

    /// <inheritdoc />
    public new Task<bool> InsertAsync(DbScheduleRun run) => base.InsertAsync(run);

    /// <inheritdoc />
    public new Task<bool> UpdateAsync(DbScheduleRun run) => base.UpdateAsync(run, ignoreNull: false);

    /// <inheritdoc />
    public Task<int> SoftDeleteByTaskAsync(string taskId, string userId)
        => Context.Updateable<DbScheduleRun>()
            .SetColumns(r => r.IsDelete == true)
            .SetColumns(r => r.UpdateTime == DateTime.Now)
            .Where(r => r.TaskId == taskId && r.UserId == userId && !r.IsDelete)
            .ExecuteCommandAsync();
}
