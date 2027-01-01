/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebRuleService
*版本号：V1.0.0.0
*唯一标识：新建
*当前用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：规则 JSON 导入导出（文件只作搬运载体，落点仍是能力表）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

using LubanAgentCore.Services.Management;

using Microsoft.Extensions.DependencyInjection;

/// <summary>
/// 规则导入导出。
/// </summary>
/// <remarks>
/// 规则以能力表为唯一真源；导入不覆盖既有条目与内置规则，同名自动改名。
/// </remarks>
public static class WebRuleService
{
    /// <summary>导入规则 JSON（<c>{"rules":[...]}</c> 或数组）。</summary>
    /// <param name="payload">包装后的 <see cref="RuleImportRequest"/> JSON。</param>
    /// <returns>已导入与被改名的条目。</returns>
    public static Task<ActionResult> ImportAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<RuleImportRequest>(payload, out var input) || input is null
            || string.IsNullOrWhiteSpace(input.Json))
        {
            return WebApi.FailJson(400, "请求体缺少规则 JSON");
        }

        await using var requestScope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);

        CapabilityImportResult result;
        try
        {
            result = await requestScope.GetRequiredService<CapabilityPackageService>()
                .ImportRulesJsonAsync(input.Json, WebApi.UserId)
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

    /// <summary>导出当前用户的规则（不含内置规则）。</summary>
    /// <returns>JSON 文本与建议文件名。</returns>
    public static Task<ActionResult> ExportAsync() => WebApi.RunGuardedAsync(async () =>
    {
        await using var requestScope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var json = await requestScope.GetRequiredService<CapabilityPackageService>()
            .ExportRulesJsonAsync(WebApi.UserId)
            .ConfigureAwait(false);

        return WebApi.OkJson(new
        {
            fileName = $"rules-{DateTime.Now:yyyyMMdd-HHmmss}.json",
            content = json
        });
    });
}

/// <summary>规则导入请求。</summary>
public sealed record RuleImportRequest(string? Json);
