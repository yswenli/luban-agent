/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Repositories
*文件名：ScheduleTaskRepository
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：定时任务仓储
*
*****************************************************************************/

namespace LubanAgentCore.Repositories;

/// <summary>
/// 定时任务仓储。
/// </summary>
public class ScheduleTaskRepository : AgentRepository<DbScheduleTask>, IScheduleTaskRepository
{
    /// <summary>
    /// 创建定时任务仓储实例。
    /// </summary>
    /// <param name="tenantId">租户ID，默认使用系统默认租户。</param>
    public ScheduleTaskRepository(long tenantId = LuBanOrmConst.DefaultTenantId)
        : base(tenantId)
    {
    }

    /// <inheritdoc />
    public Task<DbScheduleTask?> GetAsync(string taskId)
        => GetFirstAsync(t => t.TaskId == taskId && !t.IsDelete);

    /// <inheritdoc />
    public Task<List<DbScheduleTask>> ListByUserAsync(string userId)
        => AsQueryable()
            .Where(t => t.UserId == userId && !t.IsDelete)
            .OrderBy(t => t.CreateTime, OrderByType.Desc)
            .ToListAsync();

    /// <inheritdoc />
    public Task<List<DbScheduleTask>> ListDueAsync(DateTime now)
        => AsQueryable()
            .Where(t => t.Enabled && !t.Completed && t.NextRunAt != null && t.NextRunAt <= now)
            .OrderBy(t => t.NextRunAt)
            .ToListAsync();

    /// <inheritdoc />
    public new Task<bool> InsertAsync(DbScheduleTask task) => base.InsertAsync(task);

    /// <inheritdoc />
    public new Task<bool> UpdateAsync(DbScheduleTask task) => base.UpdateAsync(task, ignoreNull: false);

    /// <inheritdoc />
    public Task<bool> LogicDeleteAsync(string taskId, string userId)
        => base.LogicDeleteAsync(t => t.TaskId == taskId && t.UserId == userId);
}
