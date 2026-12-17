/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：CapabilityAssetController
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/10
*描述：能力资产接口（技能/规则/MCP，均为浏览器端文件型条目）
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// 能力资产接口：技能、规则、MCP 三类文件型条目的统一读写入口。
/// </summary>
/// <remarks>
/// 三者的动作签名同构（list/read/save/delete），仅存储后端不同，
/// 因此用 <c>kind</c> 查询参数分派到 <see cref="WebSkillService"/>、
/// <see cref="WebRuleService"/>、<see cref="WebMcpService"/>，
/// 只做路由透传，不承载业务。
/// <para>
/// <c>kind</c> 走 query 而非写进 payload，是为了不改动
/// <see cref="SkillSaveRequest"/>、<see cref="RuleSaveRequest"/>、
/// <see cref="McpSaveRequest"/>、<see cref="SettingsKeyRequest"/> 这些既有 DTO。
/// </para>
/// <para>
/// <c>Loaded</c> 与 <c>Import</c> 是技能独有动作，保持 <c>/skill/*</c> 短路径不变。
/// </para>
/// <para>
/// 与桌面端设置页一致：只暴露文件型条目，不列内置与 config 自定义项，也不提供启停。
/// </para>
/// </remarks>
public sealed class CapabilityAssetController : Controller
{
    /// <summary>技能。</summary>
    private const string KindSkill = "skill";

    /// <summary>规则。</summary>
    private const string KindRule = "rule";

    /// <summary>MCP 服务。</summary>
    private const string KindMcp = "mcp";

    /// <summary>列出作用域内的能力资产。</summary>
    /// <param name="kind">资产类型：<c>skill</c> / <c>rule</c> / <c>mcp</c>。</param>
    /// <param name="scope"><c>global</c> 或工作区标识；缺省按全局。</param>
    /// <returns>条目摘要数组；kind 非法时 400。</returns>
    [HttpGet("asset/list")]
    public Task<ActionResult> List(string? kind, string? scope) => kind?.ToLowerInvariant() switch
    {
        KindSkill => WebSkillService.ListAsync(scope),
        KindRule => WebRuleService.ListAsync(scope),
        KindMcp => WebMcpService.ListAsync(scope),
        _ => UnknownKind(),
    };

    /// <summary>读取能力资产内容。</summary>
    /// <param name="kind">资产类型：<c>skill</c> / <c>rule</c> / <c>mcp</c>。</param>
    /// <param name="scope"><c>global</c> 或工作区标识。</param>
    /// <param name="key">条目键（技能为目录名，规则与 MCP 为文件名去扩展名）。</param>
    /// <returns>条目内容；不存在时 404，kind 非法时 400。</returns>
    [HttpGet("asset/read")]
    public Task<ActionResult> Read(string? kind, string? scope, string? key) => kind?.ToLowerInvariant() switch
    {
        KindSkill => WebSkillService.ReadAsync(scope, key),
        KindRule => WebRuleService.ReadAsync(scope, key),
        KindMcp => WebMcpService.ReadAsync(scope, key),
        _ => UnknownKind(),
    };

    /// <summary>保存能力资产。</summary>
    /// <param name="kind">资产类型：<c>skill</c> / <c>rule</c> / <c>mcp</c>。</param>
    /// <param name="payload">包装后的对应 SaveRequest JSON。</param>
    /// <returns>保存后的条目键；kind 非法时 400。</returns>
    [HttpPost("asset/save")]
    public Task<ActionResult> Save(string? kind, string payload) => kind?.ToLowerInvariant() switch
    {
        KindSkill => WebSkillService.SaveAsync(payload),
        KindRule => WebRuleService.SaveAsync(payload),
        KindMcp => WebMcpService.SaveAsync(payload),
        _ => UnknownKind(),
    };

    /// <summary>删除能力资产。</summary>
    /// <param name="kind">资产类型：<c>skill</c> / <c>rule</c> / <c>mcp</c>。</param>
    /// <param name="payload">包装后的 <see cref="SettingsKeyRequest"/> JSON。</param>
    /// <returns>空结果；kind 非法时 400。</returns>
    [HttpPost("asset/delete")]
    public Task<ActionResult> Delete(string? kind, string payload) => kind?.ToLowerInvariant() switch
    {
        KindSkill => WebSkillService.DeleteAsync(payload),
        KindRule => WebRuleService.DeleteAsync(payload),
        KindMcp => WebMcpService.DeleteAsync(payload),
        _ => UnknownKind(),
    };

    /// <summary>列出输入 <c>@</c> 时可选的技能（当前会话可用技能）。</summary>
    /// <param name="sessionId">会话标识；草稿会话为空，此时按 <paramref name="workspaceId"/> 或当前工作区解析。</param>
    /// <param name="workspaceId">草稿会话所属工作区；<paramref name="sessionId"/> 为空时使用。</param>
    /// <returns>已启用技能数组（含内置、自定义与工作区文件技能）。</returns>
    [HttpGet("skill/loaded")]
    public Task<ActionResult> Loaded(string? sessionId, string? workspaceId) =>
        WebSkillService.LoadedAsync(sessionId, workspaceId);

    /// <summary>导入技能 ZIP 包。</summary>
    /// <param name="payload">包装后的 <see cref="SkillImportRequest"/> JSON。</param>
    /// <returns>导入与跳过的目录名。</returns>
    [HttpPost("skill/import")]
    public Task<ActionResult> Import(string payload) => WebSkillService.ImportAsync(payload);

    /// <summary>kind 缺失或超出约定取值。</summary>
    private static Task<ActionResult> UnknownKind() =>
        Task.FromResult(WebApi.FailJson(400, "kind 必须为 skill、rule 或 mcp"));
}