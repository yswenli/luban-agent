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
*描述：MCP 输入联想业务（浏览器端，@ 面板的已启用 MCP 清单，含未连接项）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// MCP 输入联想业务。
/// </summary>
/// <remarks>
/// 只承载 <c>mcp/loaded</c>：列出输入 <c>@</c> 时可手动引用的 MCP 服务器，
/// 数据源为会话 / 工作区作用域的 <see cref="IMcpCatalogService"/>，含已启用项与连接状态。
/// </remarks>
public static class WebMcpService
{
    /// <summary>列出输入 <c>@</c> 时可选的 MCP 服务器（当前会话可用）。</summary>
    /// <param name="sessionId">会话标识；草稿会话为空，此时按 <paramref name="workspaceId"/> 或当前工作区解析。</param>
    /// <param name="workspaceId">草稿会话所属工作区；<paramref name="sessionId"/> 为空时使用。</param>
    /// <returns>已启用的 MCP 服务器数组（含连接状态）。</returns>
    public static Task<ActionResult> LoadedAsync(string? sessionId, string? workspaceId = null) =>
        WebApi.RunGuardedAsync(async () =>
    {
        await using var requestScope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var mcps = await requestScope.GetRequiredService<IMcpCatalogService>()
            .ListLoadedAsync(sessionId, workspaceId, default)
            .ConfigureAwait(false);

        var items = mcps
            .Select(m => new AvailableMcpDto(m.Id, m.Name, m.Description, m.IsBuiltin, m.Connected))
            .ToList();
        return WebApi.OkJson(new { items });
    });

    /// <summary>导入 MCP 声明 JSON（<c>mcpServers</c> 结构或数组），同名自动改名，不覆盖既有条目。</summary>
    /// <param name="payload">包装后的 <c>{ json: "..." }</c>。</param>
    /// <returns>已导入与被改名的条目。</returns>
    public static Task<ActionResult> ImportAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<McpImportRequest>(payload, out var input) || input is null
            || string.IsNullOrWhiteSpace(input.Json))
        {
            return WebApi.FailJson(400, "请求体缺少 MCP 声明 JSON");
        }

        await using var requestScope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);

        CapabilityImportResult result;
        try
        {
            result = await requestScope.GetRequiredService<CapabilityPackageService>()
                .ImportMcpJsonAsync(input.Json, WebApi.UserId)
                .ConfigureAwait(false);
        }
        catch (JsonException)
        {
            return WebApi.FailJson(400, "不是合法的 JSON");
        }
        catch (InvalidOperationException ex)
        {
            return WebApi.FailJson(400, ex.Message);
        }

        return WebApi.OkJson(new { imported = result.Imported, renamed = result.Renamed });
    });

    /// <summary>导出当前用户的 MCP 声明（<c>mcpServers</c> 结构）。</summary>
    /// <returns>JSON 文本与建议文件名。</returns>
    public static Task<ActionResult> ExportAsync() => WebApi.RunGuardedAsync(async () =>
    {
        await using var requestScope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var json = await requestScope.GetRequiredService<CapabilityPackageService>()
            .ExportMcpJsonAsync(WebApi.UserId)
            .ConfigureAwait(false);

        return WebApi.OkJson(new
        {
            fileName = $"mcp-{DateTime.Now:yyyyMMdd-HHmmss}.json",
            content = json
        });
    });
}

/// <summary>MCP 导入请求。</summary>
public sealed record McpImportRequest(string? Json);
