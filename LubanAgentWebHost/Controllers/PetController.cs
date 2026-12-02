/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Controllers
*文件名： PetController
*描述：桌宠名字申请/改名与自己的档案查询接口
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// 桌宠档案接口：查询自己的档案、申请名字或改名。
/// </summary>
/// <remarks>
/// 只做路由透传与状态码映射，业务在 <see cref="WebPetService"/>。
/// 全部动作都要求登录态——档案按 <see cref="WebApi.UserId"/> 归属，
/// 公开页面在该属性上会回退成宿主身份，不做登录校验会让匿名请求写到同一条档案上。
/// </remarks>
public sealed class PetController : Controller
{
    /// <summary>
    /// 查询自己的桌宠档案。
    /// </summary>
    /// <returns>档案；尚未取名时 data 为 null。</returns>
    [HttpGet]
    public Task<ActionResult> Mine() => WebApi.RunGuardedAsync(async () =>
        WebApi.OkJson(await WebPetService.GetMine(WebApi.UserId).ConfigureAwait(false)));

    /// <summary>
    /// 申请名字或改名。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="PetClaimRequest"/> JSON。</param>
    /// <returns>保存后的档案；名字/种类/品种非法 400、被占用 409。</returns>
    [HttpPost]
    public Task<ActionResult> Claim(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<PetClaimRequest>(payload, out var request) || request is null)
        {
            return WebApi.FailJson(400, "请求内容格式不正确");
        }

        try
        {
            var mine = await WebPetService.Claim(WebApi.UserId, request.Name ?? "", request.Species, request.Breed).ConfigureAwait(false);
            return WebApi.OkJson(mine);
        }
        catch (InvalidOperationException)
        {
            return WebApi.FailJson(409, "名字已被占用");
        }
        catch (ArgumentException)
        {
            return WebApi.FailJson(400, "名字或品种不合法");
        }
    });
}
