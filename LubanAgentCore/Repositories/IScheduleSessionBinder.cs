/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Repositories
*文件名：IScheduleSessionBinder
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：定时任务与会话标记的绑定契约
*
*****************************************************************************/

namespace LubanAgentCore.Repositories;

/// <summary>
/// 定时任务与会话标记的绑定契约。
/// </summary>
/// <remarks>定时任务服务只依赖此最小接口，便于脱离数据库做单测。</remarks>
public interface IScheduleSessionBinder
{
    /// <summary>写入会话的定时任务标记（限所属用户）；null 写空串。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <param name="taskId">定时任务标识；null 写空串。</param>
    /// <returns>是否命中并更新了该会话。</returns>
    Task<bool> SetScheduleTaskIdAsync(string sessionId, string userId, string? taskId);

    /// <summary>清除指定任务名下全部会话的定时任务标记。</summary>
    /// <param name="userId">归属用户。</param>
    /// <param name="taskId">定时任务标识。</param>
    /// <returns>受影响行数。</returns>
    Task<int> ClearScheduleTaskIdByTaskAsync(string userId, string taskId);
}
