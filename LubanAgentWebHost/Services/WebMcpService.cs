/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebMcpService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/25
*描述：MCP 输入联想业务（浏览器端，仅保留 @ 面板的已连接 MCP 清单）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// MCP 输入联想业务。
/// </summary>
/// <remarks>
/// 只承载 <c>mcp/loaded</c>：列出输入 <c>@</c> 时可手动引用的 MCP 服务器，
/// 数据源为会话 / 工作区作用域的 <see cref="IMcpCatalogService"/>，仅含已启用且已连接项。
/// </remarks>
public static class WebMcpService
{
    /// <summary>列出输入 <c>@</c> 时可选的 MCP 服务器（当前会话可用）。</summary>
    /// <param name="sessionId">会话标识；草稿会话为空，此时按 <paramref name="workspaceId"/> 或当前工作区解析。</param>
    /// <param name="workspaceId">草稿会话所属工作区；<paramref name="sessionId"/> 为空时使用。</param>
    /// <returns>已启用且已连接的 MCP 服务器数组。</returns>
    public static Task<ActionResult> LoadedAsync(string? sessionId, string? workspaceId = null) =>
        WebApi.RunGuardedAsync(async () =>
    {
        await using var requestScope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var mcps = await requestScope.GetRequiredService<IMcpCatalogService>()
            .ListLoadedAsync(sessionId, workspaceId, default)
            .ConfigureAwait(false);

        var items = mcps
            .Select(m => new AvailableMcpDto(m.Id, m.Name, m.Description, m.IsBuiltin))
            .ToList();
        return WebApi.OkJson(new { items });
    });
}
