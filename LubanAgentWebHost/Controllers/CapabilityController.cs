/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：CapabilityController
*版本号：V1.1.0.0
*唯一标识：合并
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*修改时间：2026/12/21
*描述：能力接口（条目型 capability/* 与文件型 asset/*、skill/*）
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// 能力接口总入口，承载两族端点：
/// <list type="bullet">
/// <item><description>
/// 条目型（<c>capability/*</c>）：规则/技能/MCP 的结构化条目，归属与可见性判断下沉到
/// <see cref="ICapabilityStore"/>，本控制器只负责取当前用户身份、管理员判定与错误码映射。
/// </description></item>
/// <item><description>
/// 文件型（<c>asset/*</c>、<c>skill/*</c>）：原 <c>CapabilityAssetController</c>，三者的动作签名同构
/// （list/read/save/delete），仅存储后端不同，因此用 <c>kind</c> 查询参数分派到
/// <see cref="WebSkillService"/>、<see cref="WebRuleService"/>、<see cref="WebMcpService"/>，
/// 只做路由透传，不承载业务。路由路径保持不变，避免影响既有调用方。
/// </description></item>
/// </list>
/// <para>
/// <c>kind</c> 走 query 而非写进 payload，是为了不改动
/// <see cref="SkillSaveRequest"/>、<see cref="RuleSaveRequest"/>、
/// <see cref="McpSaveRequest"/>、<see cref="SettingsKeyRequest"/> 这些既有 DTO。
/// </para>
/// <para>
/// <c>skill/loaded</c> 与 <c>skill/import</c> 是技能独有动作，保持 <c>/skill/*</c> 短路径不变。
/// 文件型条目与桌面端设置页一致：只暴露文件型条目，不列内置与 config 自定义项，也不提供启停。
/// </para>
/// </summary>
public sealed class CapabilityController : Controller
{
    // ---------------- 条目型：capability/* ----------------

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

    // ---------------- 文件型：asset/* ----------------

    /// <summary>列出作用域内的能力资产。</summary>
    /// <param name="kind">资产类型：<c>skill</c> / <c>rule</c> / <c>mcp</c>。</param>
    /// <param name="scope"><c>global</c> 或工作区标识；缺省按全局。</param>
    /// <returns>条目摘要数组；kind 非法时 400。</returns>
    [HttpGet("asset/list")]
    public Task<ActionResult> AssetList(string? kind, string? scope) => kind?.ToLowerInvariant() switch
    {
        CapabilityKind.Skill => WebSkillService.ListAsync(scope),
        CapabilityKind.Rule => WebRuleService.ListAsync(scope),
        CapabilityKind.Mcp => WebMcpService.ListAsync(scope),
        _ => UnknownAssetKind(),
    };

    /// <summary>读取能力资产内容。</summary>
    /// <param name="kind">资产类型：<c>skill</c> / <c>rule</c> / <c>mcp</c>。</param>
    /// <param name="scope"><c>global</c> 或工作区标识。</param>
    /// <param name="key">条目键（技能为目录名，规则与 MCP 为文件名去扩展名）。</param>
    /// <returns>条目内容；不存在时 404，kind 非法时 400。</returns>
    [HttpGet("asset/read")]
    public Task<ActionResult> AssetRead(string? kind, string? scope, string? key) => kind?.ToLowerInvariant() switch
    {
        CapabilityKind.Skill => WebSkillService.ReadAsync(scope, key),
        CapabilityKind.Rule => WebRuleService.ReadAsync(scope, key),
        CapabilityKind.Mcp => WebMcpService.ReadAsync(scope, key),
        _ => UnknownAssetKind(),
    };

    /// <summary>保存能力资产。</summary>
    /// <param name="kind">资产类型：<c>skill</c> / <c>rule</c> / <c>mcp</c>。</param>
    /// <param name="payload">包装后的对应 SaveRequest JSON。</param>
    /// <returns>保存后的条目键；kind 非法时 400。</returns>
    [HttpPost("asset/save")]
    public Task<ActionResult> AssetSave(string? kind, string payload) => kind?.ToLowerInvariant() switch
    {
        CapabilityKind.Skill => WebSkillService.SaveAsync(payload),
        CapabilityKind.Rule => WebRuleService.SaveAsync(payload),
        CapabilityKind.Mcp => WebMcpService.SaveAsync(payload),
        _ => UnknownAssetKind(),
    };

    /// <summary>删除能力资产。</summary>
    /// <param name="kind">资产类型：<c>skill</c> / <c>rule</c> / <c>mcp</c>。</param>
    /// <param name="payload">包装后的 <see cref="SettingsKeyRequest"/> JSON。</param>
    /// <returns>空结果；kind 非法时 400。</returns>
    [HttpPost("asset/delete")]
    public Task<ActionResult> AssetDelete(string? kind, string payload) => kind?.ToLowerInvariant() switch
    {
        CapabilityKind.Skill => WebSkillService.DeleteAsync(payload),
        CapabilityKind.Rule => WebRuleService.DeleteAsync(payload),
        CapabilityKind.Mcp => WebMcpService.DeleteAsync(payload),
        _ => UnknownAssetKind(),
    };

    // ---------------- 技能独有动作：skill/* ----------------

    /// <summary>列出输入 <c>@</c> 时可选的技能（当前会话可用技能）。</summary>
    /// <param name="sessionId">会话标识；草稿会话为空，此时按 <paramref name="workspaceId"/> 或当前工作区解析。</param>
    /// <param name="workspaceId">草稿会话所属工作区；<paramref name="sessionId"/> 为空时使用。</param>
    /// <returns>已启用技能数组（含内置、自定义与工作区文件技能）。</returns>
    [HttpGet("skill/loaded")]
    public Task<ActionResult> SkillLoaded(string? sessionId, string? workspaceId) =>
        WebSkillService.LoadedAsync(sessionId, workspaceId);

    /// <summary>导入技能 ZIP 包。</summary>
    /// <param name="payload">包装后的 <see cref="SkillImportRequest"/> JSON。</param>
    /// <returns>导入与跳过的目录名。</returns>
    [HttpPost("skill/import")]
    public Task<ActionResult> SkillImport(string payload) => WebSkillService.ImportAsync(payload);

    /// <summary>文件型资产的 kind 缺失或超出约定取值。</summary>
    private static Task<ActionResult> UnknownAssetKind() =>
        Task.FromResult(WebApi.FailJson(400, "kind 必须为 skill、rule 或 mcp"));
}
