/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：CapabilityController
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：能力资产（规则/技能/MCP）接口
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// 能力资产接口。归属与可见性判断全部下沉到 <see cref="ICapabilityStore"/>，
/// 本控制器只负责取当前用户身份、管理员判定与错误码映射。
/// </summary>
public sealed class CapabilityController : Controller
{
    /// <summary>读取当前用户可管理/可见的能力条目。</summary>
    /// <param name="kind">类别：rule / skill / mcp。</param>
    /// <param name="owner">管理员视角下按归属用户过滤；留空表示不限。</param>
    /// <returns>条目数组与当前用户是否管理员。</returns>
    [HttpGet("capability/list")]
    public Task<ActionResult> List(string kind, string? owner = null) => WebApi.RunGuardedAsync(async () =>
    {
        if (!CapabilityKind.All.Contains(kind))
        {
            return WebApi.FailJson(400, "未知的能力类别");
        }

        var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);
        var store = new CapabilityStore();
        var items = await store.ListAsync(kind, WebApi.UserId, isAdmin, owner).ConfigureAwait(false);
        return WebApi.OkJson(new { items, isAdmin, currentUserId = WebApi.UserId });
    });

    /// <summary>读取单个能力条目详情。</summary>
    /// <param name="kind">类别。</param>
    /// <param name="id">主键。</param>
    /// <returns>条目；不存在或无权限时 404。</returns>
    [HttpGet("capability/get")]
    public Task<ActionResult> Get(string kind, long id) => WebApi.RunGuardedAsync(async () =>
    {
        if (!CapabilityKind.All.Contains(kind))
        {
            return WebApi.FailJson(400, "未知的能力类别");
        }

        var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);
        var item = await new CapabilityStore().GetAsync(kind, id, WebApi.UserId, isAdmin).ConfigureAwait(false);
        return item is null ? WebApi.FailJson(404, "条目不存在") : WebApi.OkJson(item);
    });

    /// <summary>保存能力条目（新增或更新）。</summary>
    /// <param name="kind">类别。</param>
    /// <param name="payload">包装后的 <see cref="CapabilitySaveRequest"/> JSON。</param>
    /// <returns>保存后的条目。</returns>
    [HttpPost("capability/save")]
    public Task<ActionResult> Save(string kind, string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!CapabilityKind.All.Contains(kind))
        {
            return WebApi.FailJson(400, "未知的能力类别");
        }

        if (!WebApi.TryReadPayload<CapabilitySaveRequest>(payload, out var request))
        {
            return WebApi.FailJson(400, "请求体格式错误");
        }

        var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);
        var saved = await new CapabilityStore().SaveAsync(kind, request, WebApi.UserId, isAdmin).ConfigureAwait(false);
        return WebApi.OkJson(saved);
    });

    /// <summary>删除能力条目（软删除）。</summary>
    /// <param name="kind">类别。</param>
    /// <param name="id">主键。</param>
    /// <returns>成功标记。</returns>
    [HttpPost("capability/delete")]
    public Task<ActionResult> Delete(string kind, long id) => WebApi.RunGuardedAsync(async () =>
    {
        if (!CapabilityKind.All.Contains(kind))
        {
            return WebApi.FailJson(400, "未知的能力类别");
        }

        var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);
        await new CapabilityStore().DeleteAsync(kind, id, WebApi.UserId, isAdmin).ConfigureAwait(false);
        return WebApi.OkJson(new { id });
    });

    /// <summary>列出全部归属用户，供管理员切换视角。</summary>
    /// <returns>用户 id 与显示名数组。</returns>
    [HttpGet("capability/owners")]
    public Task<ActionResult> Owners() => WebApi.RunGuardedAsync(async () =>
    {
        var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);
        if (!isAdmin)
        {
            return WebApi.FailJson(403, "需要管理员权限");
        }

        var owners = await new CapabilityStore().ListOwnersAsync().ConfigureAwait(false);
        return WebApi.OkJson(new { items = owners });
    });

    /// <summary>读取技能附件（仅文本文件，供 Web 端预览与下载）。</summary>
    /// <param name="skillId">技能主键。</param>
    /// <returns>文件列表。</returns>
    [HttpGet("capability/skill/files")]
    public Task<ActionResult> SkillFiles(long skillId) => WebApi.RunGuardedAsync(async () =>
    {
        var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);
        var item = await new CapabilityStore().GetAsync(CapabilityKind.Skill, skillId, WebApi.UserId, isAdmin).ConfigureAwait(false);
        if (item is null)
        {
            return WebApi.FailJson(404, "条目不存在");
        }

        var files = await CapabilityStore.ListSkillFilesAsync(skillId).ConfigureAwait(false);
        return WebApi.OkJson(new { items = files });
    });
}