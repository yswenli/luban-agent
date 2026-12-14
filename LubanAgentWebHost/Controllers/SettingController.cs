/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：SettingController
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：用户级设置接口
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

using LubanAgentCore.Infrastructure.Settings;

using Microsoft.Extensions.DependencyInjection;

/// <summary>
/// 用户级设置接口。
/// </summary>
/// <remarks>
/// 只做路由与参数透传，业务在 <see cref="WebSettingService"/>；
/// 读写范围限定为当前登录用户自己的设置键。
/// </remarks>
public sealed class SettingController : Controller
{
    /// <summary>读取当前用户的全部设置。</summary>
    /// <returns>设置项数组。</returns>
    [HttpGet("setting/user/all")]
    public Task<ActionResult> UserAll() => WebApi.RunGuardedAsync(async () =>
    {
        await using var requestScope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var items = WebSettingService.List(
            requestScope.GetRequiredService<ISettingStore>(),
            WebApi.UserId);
        return WebApi.OkJson(new { items });
    });

    /// <summary>保存当前用户的单个设置。</summary>
    /// <param name="payload">包装后的 <see cref="UserSettingSaveRequest"/> JSON。</param>
    /// <returns>保存后的设置键。</returns>
    [HttpPost("setting/user/save")]
    public Task<ActionResult> UserSave(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        await using var requestScope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var (error, key) = WebSettingService.Save(
            requestScope.GetRequiredService<ISettingStore>(),
            WebApi.UserId,
            payload);

        return error is null
            ? WebApi.OkJson(new { key })
            : WebApi.FailJson(400, error);
    });
}
