/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Repositories
*文件名：IScheduleRunRepository
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：定时任务执行记录仓储契约
*
*****************************************************************************/

namespace LubanAgentCore.Repositories;

/// <summary>
/// 定时任务执行记录仓储契约。
/// </summary>
/// <remarks>业务服务只依赖此接口，便于脱离数据库做单测。</remarks>
public interface IScheduleRunRepository
{
    /// <summary>按执行记录标识取一条。</summary>
    /// <param name="runId">执行记录标识。</param>
    /// <returns>执行记录；不存在或已软删除时为 <c>null</c>。</returns>
    Task<DbScheduleRun?> GetAsync(string runId);

    /// <summary>列出任务最近若干条执行记录（按开始时间倒序）。</summary>
    /// <param name="taskId">任务标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <param name="limit">最多返回条数。</param>
    /// <returns>执行记录列表。</returns>
    Task<List<DbScheduleRun>> ListByTaskAsync(string taskId, string userId, int limit = 50);

    /// <summary>取最近一条已确定会话且未被跳过的执行记录（复用会话时查找）。</summary>
    /// <param name="taskId">任务标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <returns>最近可用记录；无则 <c>null</c>。</returns>
    Task<DbScheduleRun?> GetLatestWithSessionAsync(string taskId, string userId);

    /// <summary>判断该任务是否有运行中的执行记录。</summary>
    /// <param name="taskId">任务标识。</param>
    /// <returns>存在 <c>Running</c> 记录时为 <c>true</c>。</returns>
    Task<bool> HasRunningAsync(string taskId);

    /// <summary>列出全部运行中的执行记录（未软删），供宿主启动时收敛残留的中断轮次。</summary>
    /// <returns>状态为 <c>Running</c> 的执行记录列表。</returns>
    Task<List<DbScheduleRun>> ListRunningAsync();

    /// <summary>新增执行记录。</summary>
    /// <param name="run">执行记录实体。</param>
    /// <returns>是否写入成功。</returns>
    Task<bool> InsertAsync(DbScheduleRun run);

    /// <summary>按主键更新执行记录（含 null 列）。</summary>
    /// <param name="run">带主键的执行记录实体。</param>
    /// <returns>是否更新到行。</returns>
    Task<bool> UpdateAsync(DbScheduleRun run);

    /// <summary>软删除指定任务的全部执行记录。</summary>
    /// <param name="taskId">任务标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <returns>受影响行数。</returns>
    Task<int> SoftDeleteByTaskAsync(string taskId, string userId);
}
