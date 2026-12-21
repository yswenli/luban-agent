/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebSkillService
*版本号：V1.1.0.0
*唯一标识：精简
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/10
*修改时间：2026/12/21
*描述：技能设置业务（浏览器端，仅保留输入联想与 ZIP 导入）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

using LubanAgentCore.Infrastructure.Settings;

using Microsoft.Extensions.DependencyInjection;

/// <summary>
/// 技能设置业务。
/// </summary>
/// <remarks>
/// 只剩两个动作：<c>skill/loaded</c> 的输入 <c>@</c> 联想与 <c>skill/import</c> 的 ZIP 导入。
/// 文件型条目的列表 / 读取 / 保存 / 删除端点（原 <c>asset/*</c>）已下线，条目的增删改查统一走
/// <c>CapabilityStore</c>（<c>CapabilityController</c> 的 <c>capability/*</c>）。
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

    /// <summary>导入技能 ZIP 包。</summary>
    /// <param name="payload">包装后的 <see cref="SkillImportRequest"/> JSON。</param>
    /// <returns>已导入、被拒与未落盘（非 SKILL.md）的条目。</returns>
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
        var (root, error) = await SettingsScope
            .ResolveAsync(requestScope.GetRequiredService<IWorkspaceManager>(), input.Scope)
            .ConfigureAwait(false);
        if (error is not null)
        {
            return error;
        }

        if (root is null && !await WebApi.RequireAdminAsync())
        {
            return WebApi.FailJson(403, "需要管理员权限");
        }

        using var stream = new MemoryStream(bytes, writable: false);
        SkillImportResult result;
        try
        {
            result = requestScope.GetRequiredService<ISkillManagementService>().ImportZip(stream, root);
        }
        catch (InvalidDataException)
        {
            return WebApi.FailJson(400, "不是有效的 ZIP 包");
        }
        catch (InvalidOperationException ex)
        {
            // 条目数 / 解压总大小超限：属用户输入问题
            return WebApi.FailJson(400, ex.Message);
        }

        Mirror(requestScope, input.Scope, root);

        return WebApi.OkJson(new { imported = result.Imported, skipped = result.Skipped, ignored = result.Ignored });
    });

    /// <summary>全局作用域写文件后把目录内容镜像到设置表（工作区只写 <c>@&lt;id&gt;</c> 镜像）。</summary>
    private static void Mirror(IServiceProvider services, string? scope, string? root)
    {
        var store = services.GetService<ISettingStore>();
        if (store is null) return;

        if (root is null)
        {
            // 全局：镜像失败必须让保存请求失败，Projector 已留标记避免启动时旧库覆盖新文件
            SettingsProjector.MirrorGlobal(store, SettingsProjector.SkillKey, WebApi.UserId);
            return;
        }

        try
        {
            SettingsProjector.MirrorWorkspace(store, SettingsProjector.SkillKey, root, scope!.Trim(), WebApi.UserId);
        }
        catch (Exception ex)
        {
            // 工作区：文件本身已是真源，镜像失败只影响服务端副本，下次读取会重试
            Logger.Warn($"镜像工作区技能设置失败：{ex.Message}");
        }
    }
}
