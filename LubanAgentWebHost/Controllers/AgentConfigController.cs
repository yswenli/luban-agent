/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：AgentConfigController
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/23
*描述：智能体全局配置接口（管理员可见），只做路由、鉴权与参数透传。
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

using LubanAgentCore.Infrastructure.Settings;

using Microsoft.Extensions.DependencyInjection;

/// <summary>
/// 智能体全局配置接口：读取与保存设置表中的全局配置。
/// </summary>
/// <remarks>
/// <para>
/// 只做路由、鉴权与参数透传，业务在 <see cref="AgentConfigService"/>；
/// 归一化、校验与写库由服务层与 <see cref="AgentConfigJson"/> 承担。
/// </para>
/// <para>
/// 两个端点均要求管理员身份：<see cref="ISettingStore"/> 不做权限判断，
/// 因此非管理员一律在进入业务前被 403 拦下。
/// </para>
/// </remarks>
public sealed class AgentConfigController : Controller
{
    /// <summary>读取智能体全局配置原文。</summary>
    /// <returns>表内配置 JSON 文本（无记录时为 <c>null</c>）。</returns>
    /// <remarks>非管理员返回 403。</remarks>
    [HttpGet("setting/agent-config")]
    public Task<ActionResult> Get() => WebApi.RunGuardedAsync(async () =>
    {
        // 管理员校验依赖请求上下文（Cookie JWT / 宿主固定令牌），无法自动化测试，
        // 403 分支为人工验证项：非管理员访问必须返回 403。
        if (!await WebApi.RequireAdminAsync().ConfigureAwait(false))
        {
            return WebApi.FailJson(403, "需要管理员权限");
        }

        await using var requestScope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var json = AgentConfigService.Read(requestScope.GetRequiredService<ISettingStore>());

        return WebApi.OkJson(new { json });
    });

    /// <summary>保存智能体全局配置：校验通过才写库。</summary>
    /// <param name="payload">请求体里的配置 JSON 原文（容忍 <c>{"LuBanAgent":{...}}</c> 包装与裸节两种写法）。</param>
    /// <returns>成功返回 <c>{ saved: true }</c>；校验失败返回 400 与错误文案；非管理员返回 403。</returns>
    /// <remarks>
    /// 失败一律不写库；<c>updateUser</c> 取当前登录用户 <see cref="WebApi.UserId"/>。
    /// 403 分支依赖请求上下文，无自动化测试，需人工验证。
    /// </remarks>
    [HttpPost("setting/agent-config/save")]
    public Task<ActionResult> Save(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        // 管理员校验依赖请求上下文（Cookie JWT / 宿主固定令牌），无法自动化测试，
        // 403 分支为人工验证项：以非管理员账号 POST 本端点必须返回 403 且库内值不变。
        if (!await WebApi.RequireAdminAsync().ConfigureAwait(false))
        {
            return WebApi.FailJson(403, "需要管理员权限");
        }

        await using var requestScope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var (error, _) = AgentConfigService.Save(
            requestScope.GetRequiredService<ISettingStore>(),
            payload,
            WebApi.UserId);

        return error is null
            ? WebApi.OkJson(new { saved = true })
            : WebApi.FailJson(400, error);
    });
}
