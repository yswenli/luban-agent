/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：ScheduleController
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：定时任务接口：列表 / 详情 / 保存 / 删除 / 启停 / 立即执行 / 执行记录 / 对话创建解析
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// 定时任务接口。
/// </summary>
/// <remarks>
/// 只做路由透传，业务在 <see cref="WebScheduleService"/>，领域逻辑在 <see cref="IScheduleService"/>。
/// </remarks>
public sealed class ScheduleController : Controller
{
    /// <summary>列出当前用户的定时任务。</summary>
    /// <returns><c>{ items, serverUtcOffsetMinutes }</c>。</returns>
    [HttpGet]
    public Task<ActionResult> List() => WebScheduleService.ListAsync();

    /// <summary>取定时任务详情。</summary>
    /// <param name="taskId">任务标识。</param>
    /// <returns>任务详情。</returns>
    [HttpGet]
    public Task<ActionResult> Detail(string? taskId) => WebScheduleService.DetailAsync(taskId);

    /// <summary>新建或编辑定时任务。</summary>
    /// <param name="payload">包装后的 <see cref="ScheduleSaveRequest"/> JSON。</param>
    /// <returns><c>{ taskId }</c>。</returns>
    [HttpPost]
    public Task<ActionResult> Save(string payload) => WebScheduleService.SaveAsync(payload);

    /// <summary>删除定时任务。</summary>
    /// <param name="payload">包装后的 <see cref="ScheduleTaskIdRequest"/> JSON。</param>
    /// <returns><c>{ deleted: true }</c>。</returns>
    [HttpPost]
    public Task<ActionResult> Delete(string payload) => WebScheduleService.DeleteAsync(payload);

    /// <summary>启用或停用定时任务。</summary>
    /// <param name="payload">包装后的 <see cref="ScheduleToggleRequest"/> JSON。</param>
    /// <returns>更新后的任务摘要。</returns>
    [HttpPost]
    public Task<ActionResult> Toggle(string payload) => WebScheduleService.ToggleAsync(payload);

    /// <summary>立即执行一次定时任务。</summary>
    /// <param name="payload">包装后的 <see cref="ScheduleTaskIdRequest"/> JSON。</param>
    /// <returns><c>{ runId }</c>。</returns>
    [HttpPost]
    public Task<ActionResult> RunNow(string payload) => WebScheduleService.RunNowAsync(payload);

    /// <summary>列出任务的执行记录与统计。</summary>
    /// <param name="taskId">任务标识。</param>
    /// <returns><c>{ items, total, success, failed, avgDurationMs }</c>。</returns>
    [HttpGet]
    public Task<ActionResult> Runs(string? taskId) => WebScheduleService.RunsAsync(taskId);

    /// <summary>对话创建定时任务：解析本轮输入并结合上一版草稿返回配置。</summary>
    /// <param name="payload">包装后的 <see cref="ScheduleParseRequest"/> JSON。</param>
    /// <returns><c>{ reply, draft, warnings }</c>。</returns>
    [HttpPost]
    public Task<ActionResult> Parse(string payload) => WebScheduleService.ParseAsync(payload);
}
