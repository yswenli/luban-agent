/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：McpMarketController
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：MCP 市场接口（官方 Registry 检索，只读，落库仍走 capability/save）
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// MCP 市场接口。
/// </summary>
/// <remarks>
/// <para>
/// 只有一个端点：服务端出站查官方 Registry，把条目摊成仓库的字段口径后交给抽屉预览。
/// 浏览器不直连注册表；mcpservers.org 只作外链入口，不当数据源（整站被 Cloudflare 挑战拦住）。
/// </para>
/// <para>
/// 这里不写库：用户确认后前端仍走既有 <c>POST /capability/save?kind=mcp</c>，避免出现第二个写入口。
/// </para>
/// </remarks>
public sealed class McpMarketController : Controller
{
    /// <summary>检索官方 MCP Registry。</summary>
    /// <param name="q">检索词，空表示浏览全量列表。</param>
    /// <param name="limit">每页条数，归一为 1..50（默认 30）。</param>
    /// <param name="cursor">上一页返回的游标，空表示第一页。</param>
    /// <returns><c>{ items, nextCursor }</c>；上游不可用时 503。</returns>
    [HttpGet("mcp/market/search")]
    public Task<ActionResult> Search(string? q = null, int limit = 30, string? cursor = null)
        => WebApi.RunGuardedAsync(() => GuardAsync(async scoped =>
        {
            var page = await scoped.SearchAsync(q, limit, cursor).ConfigureAwait(false);
            return WebApi.OkJson(new { items = page.Items, nextCursor = page.NextCursor });
        }));

    /// <summary>在请求作用域里取注册表客户端并执行，把已知异常翻译成错误码。</summary>
    /// <param name="action">动作。</param>
    /// <returns>动作结果。</returns>
    private static async Task<ActionResult> GuardAsync(Func<McpRegistryClient, Task<ActionResult>> action)
    {
        try
        {
            await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
            return await action(scope.GetRequiredService<McpRegistryClient>()).ConfigureAwait(false);
        }
        catch (McpMarketUnavailableException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
    }
}
