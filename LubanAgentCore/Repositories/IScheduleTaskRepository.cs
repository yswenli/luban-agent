/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Repositories
*文件名：IScheduleTaskRepository
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：定时任务仓储契约
*
*****************************************************************************/

namespace LubanAgentCore.Repositories;

/// <summary>
/// 定时任务仓储契约。
/// </summary>
/// <remarks>业务服务只依赖此接口，便于脱离数据库做单测。</remarks>
public interface IScheduleTaskRepository
{
    /// <summary>按任务标识取一条（不受归属限制，调用方负责归属校验）。</summary>
    /// <param name="taskId">任务标识。</param>
    /// <returns>任务；不存在或已软删除时为 <c>null</c>。</returns>
    Task<DbScheduleTask?> GetAsync(string taskId);

    /// <summary>列出指定用户的全部任务（按创建时间倒序）。</summary>
    /// <param name="userId">归属用户。</param>
    /// <returns>任务列表。</returns>
    Task<List<DbScheduleTask>> ListByUserAsync(string userId);

    /// <summary>列出到期的任务：已启用、未完成且 <c>NextRunAt &lt;= now</c>（按 <c>NextRunAt</c> 升序）。</summary>
    /// <param name="now">当前服务器本地时间。</param>
    /// <returns>到期任务列表。</returns>
    Task<List<DbScheduleTask>> ListDueAsync(DateTime now);

    /// <summary>新增任务。</summary>
    /// <param name="task">任务实体。</param>
    /// <returns>是否写入成功。</returns>
    Task<bool> InsertAsync(DbScheduleTask task);

    /// <summary>按主键更新任务（含 null 列）。</summary>
    /// <param name="task">带主键的任务实体。</param>
    /// <returns>是否更新到行。</returns>
    Task<bool> UpdateAsync(DbScheduleTask task);

    /// <summary>软删除指定用户的任务。</summary>
    /// <param name="taskId">任务标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <returns>是否命中并删除。</returns>
    Task<bool> LogicDeleteAsync(string taskId, string userId);
}
