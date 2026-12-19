/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：EnvironmentController
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/19
*描述：个人中心运行环境检测与安装接口
*
*****************************************************************************/

#nullable enable

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// 运行环境接口。
/// </summary>
/// <remarks>
/// 检测接口只读且不查库（SQLite 故障时仍可诊断自身）；安装/取消接口需要完整管理员校验。
/// </remarks>
public sealed class EnvironmentController : Controller
{
    /// <summary>读取运行环境报告。</summary>
    /// <returns>检测报告。</returns>
    [HttpGet("system/environment")]
    public Task<ActionResult> Status() => WebApi.RunAsync(async () =>
    {
        if (!WebApi.RequireAdminByClaims())
        {
            return WebApi.FailJson(403, WebApi.L("environment.error.adminOnly"));
        }

        var service = WebApi.Runtime.GetRequiredSingleton<RuntimeEnvironmentService>();
        return WebApi.OkJson(await service.CheckAsync().ConfigureAwait(false));
    });

    /// <summary>启动安装任务。</summary>
    /// <param name="payload">包装后的 <see cref="EnvironmentInstallRequest"/> JSON。</param>
    /// <returns>新任务标识。</returns>
    [HttpPost("system/environment/install")]
    public Task<ActionResult> Install(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!await WebApi.RequireAdminAsync().ConfigureAwait(false))
        {
            return WebApi.FailJson(403, WebApi.L("environment.error.adminOnly"));
        }

        if (!WebApi.TryReadPayload<EnvironmentInstallRequest>(payload, out var request) || request is null)
        {
            return WebApi.FailJson(400, WebApi.L("environment.error.invalidRequest"));
        }

        var service = WebApi.Runtime.GetRequiredSingleton<RuntimeEnvironmentService>();
        var result = service.StartInstall(request.Component);
        if (result.Started && result.Job is not null)
        {
            return WebApi.OkJson(new { jobId = result.Job.JobId });
        }

        return result.ErrorCode == "busy"
            ? WebApi.FailJson(409, WebApi.L("environment.error.busy"), new { jobId = result.ActiveJob?.JobId })
            : WebApi.FailJson(400, WebApi.L("environment.error.unknownComponent", request.Component));
    });

    /// <summary>读取安装任务状态。</summary>
    /// <param name="jobId">任务标识。</param>
    /// <returns>任务状态。</returns>
    [HttpGet("system/environment/job")]
    public Task<ActionResult> Job(string? jobId) => WebApi.RunAsync(() =>
    {
        if (!WebApi.RequireAdminByClaims())
        {
            return Task.FromResult(WebApi.FailJson(403, WebApi.L("environment.error.adminOnly")));
        }

        var service = WebApi.Runtime.GetRequiredSingleton<RuntimeEnvironmentService>();
        var job = service.GetJob(jobId);
        return Task.FromResult(job is null
            ? WebApi.FailJson(404, WebApi.L("environment.error.jobGone"))
            : WebApi.OkJson(job));
    });

    /// <summary>取消安装任务。</summary>
    /// <param name="payload">包装后的 <see cref="EnvironmentJobRequest"/> JSON。</param>
    /// <returns>是否发出取消。</returns>
    [HttpPost("system/environment/cancel")]
    public Task<ActionResult> Cancel(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!await WebApi.RequireAdminAsync().ConfigureAwait(false))
        {
            return WebApi.FailJson(403, WebApi.L("environment.error.adminOnly"));
        }

        if (!WebApi.TryReadPayload<EnvironmentJobRequest>(payload, out var request) || request is null)
        {
            return WebApi.FailJson(400, WebApi.L("environment.error.invalidRequest"));
        }

        var service = WebApi.Runtime.GetRequiredSingleton<RuntimeEnvironmentService>();
        return service.Cancel(request.JobId)
            ? WebApi.OkJson(new { canceled = true })
            : WebApi.FailJson(404, WebApi.L("environment.error.jobGone"));
    });
}