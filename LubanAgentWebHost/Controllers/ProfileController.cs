/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：ProfileController
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/17
*描述：个人中心账号信息接口
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// 个人中心账号信息接口。
/// </summary>
public sealed class ProfileController : Controller
{
    /// <summary>
    /// 读取账号概览：资料与名下工作区 / 会话 / 能力资产 / 凭据计数。
    /// </summary>
    /// <param name="owner">管理员视角下指定查看的用户；非管理员传入无效。</param>
    /// <returns>概览 DTO。</returns>
    [HttpGet]
    public Task<ActionResult> Summary(string owner = "") => WebProfileService.SummaryAsync(owner);
}
