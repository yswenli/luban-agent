/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：CapabilityController
*版本号：V1.2.0.0
*唯一标识：精简
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*修改时间：2026/12/30
*描述：能力接口（条目型 capability/* 与技能动作 skill/*）；内置技能/规则已 seed 进表，随普通条目返回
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
/// 技能 / 规则 / MCP 动作（<c>skill/*</c>、<c>rule/*</c>、<c>mcp/*</c>）：<c>skill/loaded</c> 供输入 <c>@</c> 时列出当前会话可用技能，
/// <c>skill/import</c> / <c>skill/export</c> 技能 ZIP 导入导出、<c>rule/import</c> / <c>rule/export</c> 规则 JSON 导入导出、
/// <c>mcp/import</c> / <c>mcp/export</c> MCP 声明导入导出（<see cref="CapabilityPackageService"/>）；
/// <c>mcp/loaded</c> 列出可手动引用的 MCP 服务器（<see cref="WebMcpService"/>）。
/// </description></item>
/// </list>
/// <para>
/// 文件型条目的读写端点（原 <c>asset/*</c>，按 <c>kind</c> 分派到技能/规则/MCP 的
/// <c>Web*Service</c>）已随 <c>CapabilityStore</c> 条目化下线；写入口只剩技能 / 规则 / MCP 的导入导出
/// （文件只作搬运载体，落点仍是能力表，见 <see cref="CapabilityPackageService"/>）。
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

        // 内置技能/规则已由启动时 seed 进表（Source=builtin），随普通条目一起返回，不再拼接只读投影。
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

        if (request!.Id < 0)
        {
            // 负值主键只代表内置条目：没有写入口，按「新增」落库会把内置能力复制成用户条目
            return WebApi.FailJson(400, "内置条目不可修改");
        }

        var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);

        // 内置条目：管理员只能改启停（Enabled 全局生效），普通用户只读；内容一律保留原值。
        var existing = request.Id > 0
            ? await new CapabilityStore().GetAsync(kind, request.Id, WebApi.UserId, isAdmin).ConfigureAwait(false)
            : null;

        if (existing is not null && string.Equals(
                existing.Extra.TryGetValue("source", out var source) ? source?.ToString() : null,
                CapabilityAssetSource.Builtin, StringComparison.OrdinalIgnoreCase))
        {
            if (!isAdmin)
            {
                return WebApi.FailJson(403, "内置条目只读，仅管理员可调整启停");
            }

            request.Name = existing.Name;
            request.Description = existing.Description;
            request.Visibility = existing.Visibility;
            request.OwnerUserId = existing.OwnerUserId;
            request.Extra = existing.Extra.ToDictionary(x => x.Key, x => x.Value?.ToString());
        }

        var saved = await new CapabilityStore().SaveAsync(kind, request, WebApi.UserId, isAdmin).ConfigureAwait(false);
        await NotifyChangeAsync(kind, saved.Name).ConfigureAwait(false);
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

        if (id < 0)
        {
            return WebApi.FailJson(400, "内置条目不可删除");
        }

        var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);

        var existing = await new CapabilityStore().GetAsync(kind, id, WebApi.UserId, isAdmin).ConfigureAwait(false);
        if (existing is not null && string.Equals(
                existing.Extra.TryGetValue("source", out var source) ? source?.ToString() : null,
                CapabilityAssetSource.Builtin, StringComparison.OrdinalIgnoreCase))
        {
            return WebApi.FailJson(400, "内置条目不可删除，如需停用请关闭启用开关");
        }

        await new CapabilityStore().DeleteAsync(kind, id, WebApi.UserId, isAdmin).ConfigureAwait(false);
        await NotifyChangeAsync(kind, existing?.Name).ConfigureAwait(false);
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

    // ---------------- 技能动作：skill/* ----------------

    /// <summary>列出输入 <c>@</c> 时可选的技能（当前会话可用技能）。</summary>
    /// <param name="sessionId">会话标识；草稿会话为空，此时按 <paramref name="workspaceId"/> 或当前工作区解析。</param>
    /// <param name="workspaceId">草稿会话所属工作区；<paramref name="sessionId"/> 为空时使用。</param>
    /// <returns>已启用技能数组（含内置、自定义与工作区文件技能）。</returns>
    [HttpGet("skill/loaded")]
    public Task<ActionResult> SkillLoaded(string? sessionId, string? workspaceId) =>
        WebSkillService.LoadedAsync(sessionId, workspaceId);

    /// <summary>列出输入 <c>@</c> 时可选的 MCP 服务器（当前会话可用，已启用）。</summary>
    /// <param name="sessionId">会话标识；草稿会话为空，此时按 <paramref name="workspaceId"/> 或当前工作区解析。</param>
    /// <param name="workspaceId">草稿会话所属工作区；<paramref name="sessionId"/> 为空时使用。</param>
    /// <returns>已启用 MCP 服务器数组（connected 仅作状态提示，未连接也可见可提及）。</returns>
    [HttpGet("mcp/loaded")]
    public Task<ActionResult> McpLoaded(string? sessionId, string? workspaceId) =>
        WebMcpService.LoadedAsync(sessionId, workspaceId);

    /// <summary>导入技能 ZIP 包。</summary>
    /// <param name="payload">包装后的 <see cref="SkillImportRequest"/> JSON。</param>
    /// <returns>导入与跳过的目录名。</returns>
    [HttpPost("skill/import")]
    public Task<ActionResult> SkillImport(string payload) => WebSkillService.ImportAsync(payload);

    /// <summary>导出当前用户的全部技能为 ZIP（Base64）。</summary>
    /// <returns>ZIP 内容的 Base64 与建议文件名。</returns>
    [HttpGet("skill/export")]
    public Task<ActionResult> SkillExport() => WebSkillService.ExportAsync();

    /// <summary>导入 MCP 声明 JSON（<c>mcpServers</c> 结构或数组）。</summary>
    /// <param name="payload">包装后的 <c>{ json }</c>。</param>
    /// <returns>已导入与被改名的条目。</returns>
    [HttpPost("mcp/import")]
    public Task<ActionResult> McpImport(string payload) => WebMcpService.ImportAsync(payload);

    /// <summary>导出当前用户的 MCP 声明（<c>mcpServers</c> 结构）。</summary>
    /// <returns>JSON 文本与建议文件名。</returns>
    [HttpGet("mcp/export")]
    public Task<ActionResult> McpExport() => WebMcpService.ExportAsync();

    /// <summary>导入规则 JSON（<c>{"rules":[...]}</c> 或数组）。</summary>
    /// <param name="payload">包装后的 <c>{ json }</c>。</param>
    /// <returns>已导入与被改名的条目。</returns>
    [HttpPost("rule/import")]
    public Task<ActionResult> RuleImport(string payload) => WebRuleService.ImportAsync(payload);

    /// <summary>导出当前用户的规则（不含内置规则）。</summary>
    /// <returns>JSON 文本与建议文件名。</returns>
    [HttpGet("rule/export")]
    public Task<ActionResult> RuleExport() => WebRuleService.ExportAsync();

    /// <summary>写表成功后刷新已加载会话（免重启热生效）。</summary>
    private static async Task NotifyChangeAsync(string kind, string? name)
    {
        if (kind is not (CapabilityKind.Skill or CapabilityKind.Rule or CapabilityKind.Mcp))
        {
            return;
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        scope.GetService<ICapabilityChangeNotifier>()?.Notify(kind, name);
    }
}
