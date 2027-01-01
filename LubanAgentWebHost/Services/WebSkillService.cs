/****************************************************************************
  _           ____                ______                     __          __        _
 | |         |  _ \              |  ____|                    \ \        / /       | |
 | |     _   _| |_) | __ _ _ __   | |__ _ __ __ _ _ __ ___   __\ \  /\  / /__ _ __| | __
 | |    | | | |  _ < / _` | '_ \  |  __| '__/ _` | '_ ` _ \ / _ \ \/  \/ / _ \| '__| |/ /
 | |___ | |_| | |_) | (_| | | | |_| |  | | | (_| | | | | | |  __/\  /\  / (_) | |  |   <
 |______\__,_|____/ \__,_|_| |_(_)_|  |_|  \__,_|_| |_| |_|\___| \/  \/ \___/|_|  |_|\_\

*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebSkillService
*版本号：V1.2.0.0
*唯一标识：精简
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/10
*修改时间：2026/12/30
*描述：技能设置业务（浏览器端，仅保留输入联想与 ZIP 导入导出）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

using LubanAgentCore.Services.Management;

using Microsoft.Extensions.DependencyInjection;

/// <summary>
/// 技能设置业务。
/// </summary>
/// <remarks>
/// 只剩三个动作：<c>skill/loaded</c> 的输入 <c>@</c> 联想、<c>skill/import</c> 的 ZIP 导入与导出。
/// 文件型条目的列表 / 读取 / 保存 / 删除端点（原 <c>asset/*</c>）已下线，条目统一走
/// <c>CapabilityStore</c>（<c>CapabilityController</c> 的 <c>capability/*</c>）。
/// 导入落在能力表（<see cref="CapabilityPackageService"/>），不再写工作区 / 全局技能目录。
/// </remarks>
public static class WebSkillService
{
    /// <summary>列出输入 <c>@</c> 时可选的技能（当前会话可用技能）。</summary>
    /// <param name="sessionId">会话标识；草稿会话为空，此时按 <paramref name="workspaceId"/> 或当前工作区解析。</param>
    /// <param name="workspaceId">草稿会话所属工作区；<paramref name="sessionId"/> 为空时使用。</param>
    /// <returns>已启用技能数组（含内置、自定义与工作区文件技能）。</returns>
    public static Task<ActionResult> LoadedAsync(string? sessionId, string? workspaceId = null) =>
        WebApi.RunGuardedAsync(async () =>
    {
        await using var requestScope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var skills = await requestScope.GetRequiredService<ISkillCatalogService>()
            .ListAvailableAsync(sessionId, workspaceId, default)
            .ConfigureAwait(false);

        var items = skills
            .Select(s => new AvailableSkillDto(s.Id, s.Name, s.Description, s.Category, s.IsBuiltin))
            .ToList();
        return WebApi.OkJson(new { items });
    });

    /// <summary>导入技能 ZIP 包（解析标准目录结构后写入能力表，不覆盖同名条目）。</summary>
    /// <param name="payload">包装后的 <see cref="SkillImportRequest"/> JSON。</param>
    /// <returns>已导入、被改名、被跳过的条目。</returns>
    public static Task<ActionResult> ImportAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<SkillImportRequest>(payload, out var input) || input is null)
        {
            return WebApi.FailJson(400, "请求体不是合法的 JSON");
        }

        if (string.IsNullOrWhiteSpace(input.ContentBase64))
        {
            return WebApi.FailJson(400, "ZIP 内容不能为空");
        }

        byte[] bytes;
        try
        {
            bytes = Convert.FromBase64String(input.ContentBase64);
        }
        catch (FormatException)
        {
            return WebApi.FailJson(400, "ZIP 内容不是合法的 Base64");
        }

        await using var requestScope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);

        using var stream = new MemoryStream(bytes, writable: false);
        CapabilityImportResult result;
        try
        {
            result = await requestScope.GetRequiredService<CapabilityPackageService>()
                .ImportSkillsZipAsync(stream, WebApi.UserId)
                .ConfigureAwait(false);
        }
        catch (InvalidDataException)
        {
            return WebApi.FailJson(400, "不是有效的 ZIP 包");
        }
        catch (InvalidOperationException ex)
        {
            return WebApi.FailJson(400, ex.Message);
        }

        return WebApi.OkJson(new
        {
            imported = result.Imported,
            renamed = result.Renamed,
            skipped = result.Skipped,
            ignored = result.Ignored
        });
    });

    /// <summary>导出当前用户的全部技能为 ZIP（Base64 返回）。</summary>
    /// <returns>ZIP 内容的 Base64 与建议文件名。</returns>
    public static Task<ActionResult> ExportAsync() => WebApi.RunGuardedAsync(async () =>
    {
        await using var requestScope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var bytes = await requestScope.GetRequiredService<CapabilityPackageService>()
            .ExportSkillsZipAsync(WebApi.UserId)
            .ConfigureAwait(false);

        return WebApi.OkJson(new
        {
            fileName = $"skills-{DateTime.Now:yyyyMMdd-HHmmss}.zip",
            contentBase64 = Convert.ToBase64String(bytes)
        });
    });
}
