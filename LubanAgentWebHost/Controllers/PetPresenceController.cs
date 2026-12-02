/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Controllers
*文件名： PetPresenceController
*描述：桌宠访友在线状态接口
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// 桌宠访友接口：同宿主多用户之间的宠物互访。
/// </summary>
/// <remarks>
/// 只做路由透传，业务在 <see cref="WebPetPresenceService"/>。
/// 全部动作都要求登录态——<see cref="WebApi.UserId"/> 在公开页面上会回退成宿主身份，
/// 不做登录校验会让所有未登录访问挤进同一条在线记录。
/// </remarks>
public sealed class PetPresenceController : Controller
{
    /// <summary>
    /// 上报当前宠物状态（心跳）。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="PetPresenceReportRequest"/> JSON。</param>
    /// <returns>本次上报落库后的宠物状态。</returns>
    [HttpPost]
    public Task<ActionResult> Report(string payload) => WebApi.RunGuardedAsync(() =>
    {
        if (!WebApi.TryReadPayload<PetPresenceReportRequest>(payload, out var request) || request is null)
        {
            return Task.FromResult(WebApi.FailJson(400, "请求内容格式不正确"));
        }

        var current = WebPetPresenceService.Report(WebApi.UserId, request);
        return Task.FromResult(WebApi.OkJson(current));
    });

    /// <summary>
    /// 查询同宿主内的其它在线宠物。
    /// </summary>
    /// <returns>好友列表（身份只以 <see cref="PetHandles"/> 句柄给出）与在线总数。</returns>
    [HttpGet]
    public Task<ActionResult> Friends() => WebApi.RunGuardedAsync(() =>
        Task.FromResult(WebApi.OkJson(WebPetPresenceService.Query(WebApi.UserId))));

    /// <summary>
    /// 主动下线。
    /// </summary>
    /// <returns>空结果。</returns>
    [HttpPost]
    public Task<ActionResult> Leave() => WebApi.RunGuardedAsync(() =>
    {
        WebPetPresenceService.Leave(WebApi.UserId);
        return Task.FromResult(WebApi.OkJson());
    });
}