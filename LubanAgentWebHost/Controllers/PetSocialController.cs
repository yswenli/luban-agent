/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Controllers
*文件名： PetSocialController
*描述：桌宠社交：邀请、接受/拒绝与一起玩轮询接口
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// 桌宠社交接口：邀请在线宠物一起玩。
/// </summary>
/// <remarks>
/// 只做路由透传与状态码映射，业务在 <see cref="WebPetInviteService"/>。
/// 全部动作都要求登录态——邀请按 <see cref="WebApi.UserId"/> 归属，
/// 公开页面在该属性上会回退成宿主身份，不做登录校验会让匿名请求落进同一个邀请人。
/// </remarks>
public sealed class PetSocialController : Controller
{
    /// <summary>
    /// 发起邀请。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="InviteRequest"/> JSON。</param>
    /// <returns>空结果；句柄无法解析、目标为空、是自己、离线或未取名时 400。</returns>
    [HttpPost]
    public Task<ActionResult> Invite(string payload) => WebApi.RunGuardedAsync(() =>
    {
        if (!WebApi.TryReadPayload<InviteRequest>(payload, out var request) || request is null)
        {
            return Task.FromResult(WebApi.FailJson(400, "请求内容格式不正确"));
        }

        // 句柄只在本进程内有效：解析不到说明对方已下线或宿主重启过，按「不在线」回 400
        var to = PetHandles.Resolve(request.ToHandle);
        if (to is null)
        {
            return Task.FromResult(WebApi.FailJson(400, "宠物不在线"));
        }

        try
        {
            WebPetInviteService.Invite(WebApi.UserId, to);
            return Task.FromResult(WebApi.OkJson());
        }
        catch (ArgumentException ex)
        {
            // 校验文案由服务给出（离线/未取名/邀自己），可直接展示给用户
            return Task.FromResult(WebApi.FailJson(400, ex.Message));
        }
    });

    /// <summary>
    /// 接受或拒绝收到的邀请。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="RespondRequest"/> JSON。</param>
    /// <returns>空结果；句柄无法解析、邀请不存在或已过期时 409。</returns>
    [HttpPost]
    public Task<ActionResult> Respond(string payload) => WebApi.RunGuardedAsync(() =>
    {
        if (!WebApi.TryReadPayload<RespondRequest>(payload, out var request) || request is null)
        {
            return Task.FromResult(WebApi.FailJson(400, "请求内容格式不正确"));
        }

        // 句柄解析不到与「邀请已过期」对调用方是同一件事：都说明这条邀请已经不能再处理
        var from = PetHandles.Resolve(request.FromHandle);
        if (from is null)
        {
            return Task.FromResult(WebApi.FailJson(409, "邀请不存在或已过期"));
        }

        try
        {
            WebPetInviteService.Respond(WebApi.UserId, from, request.Accept);
            return Task.FromResult(WebApi.OkJson());
        }
        catch (InvalidOperationException)
        {
            return Task.FromResult(WebApi.FailJson(409, "邀请不存在或已过期"));
        }
        catch (ArgumentException)
        {
            return Task.FromResult(WebApi.FailJson(400, "请求内容格式不正确"));
        }
    });

    /// <summary>
    /// 轮询当前用户的社交状态。
    /// </summary>
    /// <returns>收到的邀请、我发出的邀请与进行中的配对；自己离线时三项皆空。</returns>
    [HttpGet]
    public Task<ActionResult> Poll() => WebApi.RunGuardedAsync(() =>
        Task.FromResult(WebApi.OkJson(WebPetInviteService.Poll(WebApi.UserId))));

    /// <summary>
    /// 结束当前用户的社交往来：退掉所有配对，并清掉两个方向的待接受邀请。
    /// </summary>
    /// <returns>空结果。</returns>
    [HttpPost]
    public Task<ActionResult> Stop() => WebApi.RunGuardedAsync(() =>
    {
        WebPetInviteService.Stop(WebApi.UserId);
        return Task.FromResult(WebApi.OkJson());
    });
}
