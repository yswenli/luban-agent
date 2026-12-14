/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebRuleService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/10
*描述：规则设置业务（浏览器端，文件型条目）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

using LubanAgentCore.Infrastructure.Settings;

using Microsoft.Extensions.DependencyInjection;

/// <summary>
/// 规则设置业务。
/// </summary>
/// <remarks>
/// 与桌面端设置页一致，只暴露文件型条目（<c>rules/&lt;id&gt;.json</c>）：不列内置与 config 自定义规则，也不提供启停。
/// </remarks>
public static class WebRuleService
{
    /// <summary>列出作用域内的规则 Id。</summary>
    /// <param name="scope"><c>global</c> 或工作区标识；缺省按全局。</param>
    /// <returns>规则 Id 数组。</returns>
    public static Task<ActionResult> ListAsync(string? scope) => WebApi.RunGuardedAsync(async () =>
    {
        await using var requestScope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var (root, error) = await SettingsScope
            .ResolveAsync(requestScope.GetRequiredService<IWorkspaceManager>(), scope)
            .ConfigureAwait(false);
        if (error is not null)
        {
            return error;
        }

        var ids = requestScope.GetRequiredService<IRuleManagementService>().ListFileIds(root);

        // 工作区作用域：文件为真源，读取后顺带刷新设置表镜像
        if (root is not null) Mirror(requestScope, scope, root);

        return WebApi.OkJson(new { items = ids });
    });

    /// <summary>读取规则内容。</summary>
    /// <param name="scope"><c>global</c> 或工作区标识。</param>
    /// <param name="key">规则 Id（文件名去扩展名）。</param>
    /// <returns>规则内容；不存在时 404。</returns>
    public static Task<ActionResult> ReadAsync(string? scope, string? key) => WebApi.RunGuardedAsync(async () =>
    {
        if (string.IsNullOrWhiteSpace(key))
        {
            return WebApi.FailJson(400, "key 不能为空");
        }

        await using var requestScope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var (root, error) = await SettingsScope
            .ResolveAsync(requestScope.GetRequiredService<IWorkspaceManager>(), scope)
            .ConfigureAwait(false);
        if (error is not null)
        {
            return error;
        }

        var rule = requestScope.GetRequiredService<IRuleManagementService>().ReadFile(key.Trim(), root);
        return rule is null
            ? WebApi.FailJson(404, "规则不存在")
            : WebApi.OkJson(ToDto(rule));
    });

    /// <summary>保存规则。</summary>
    /// <param name="payload">包装后的 <see cref="RuleSaveRequest"/> JSON。</param>
    /// <returns>保存后的条目键。</returns>
    public static Task<ActionResult> SaveAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<RuleSaveRequest>(payload, out var input) || input is null)
        {
            return WebApi.FailJson(400, "请求体不是合法的 JSON");
        }

        if (string.IsNullOrWhiteSpace(input.Id))
        {
            return WebApi.FailJson(400, "规则 Id 不能为空");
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

        var id = input.Id.Trim();
        requestScope.GetRequiredService<IRuleManagementService>().SaveFile(
            input.OriginalId,
            new CustomRuleConfig
            {
                Id = id,
                Name = input.Name,
                Description = input.Description,
                ActionTypePattern = string.IsNullOrWhiteSpace(input.ActionTypePattern) ? "*" : input.ActionTypePattern.Trim(),
                TargetPattern = string.IsNullOrWhiteSpace(input.TargetPattern) ? "*" : input.TargetPattern.Trim(),
                Action = string.IsNullOrWhiteSpace(input.Action) ? "allow" : input.Action.Trim(),
                Priority = input.Priority,
                Enabled = input.Enabled,
                Content = input.Content,
            },
            root);

        Mirror(requestScope, input.Scope, root);

        return WebApi.OkJson(new SettingsKeyResult(id));
    });

    /// <summary>删除规则。</summary>
    /// <param name="payload">包装后的 <see cref="SettingsKeyRequest"/> JSON。</param>
    /// <returns>空结果。</returns>
    public static Task<ActionResult> DeleteAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<SettingsKeyRequest>(payload, out var input) || input is null)
        {
            return WebApi.FailJson(400, "请求体不是合法的 JSON");
        }

        if (string.IsNullOrWhiteSpace(input.Key))
        {
            return WebApi.FailJson(400, "key 不能为空");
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

        await requestScope.GetRequiredService<IRuleManagementService>()
            .DeleteAsync(input.Key.Trim(), ManagedOrigin.File, root)
            .ConfigureAwait(false);

        Mirror(requestScope, input.Scope, root);

        return WebApi.OkJson();
    });

    /// <summary>全局作用域写文件后把目录内容镜像到设置表（工作区只写 <c>@&lt;id&gt;</c> 镜像）。</summary>
    private static void Mirror(IServiceProvider services, string? scope, string? root)
    {
        var store = services.GetService<ISettingStore>();
        if (store is null) return;

        if (root is null)
        {
            // 全局：镜像失败必须让保存请求失败，Projector 已留标记避免启动时旧库覆盖新文件
            SettingsProjector.MirrorGlobal(store, SettingsProjector.RuleKey, WebApi.UserId);
            return;
        }

        try
        {
            SettingsProjector.MirrorWorkspace(store, SettingsProjector.RuleKey, root, scope!.Trim(), WebApi.UserId);
        }
        catch (Exception ex)
        {
            // 工作区：文件本身已是真源，镜像失败只影响服务端副本，下次读取会重试
            Logger.Warn($"镜像工作区规则设置失败：{ex.Message}");
        }
    }

    private static RuleFileDto ToDto(CustomRuleConfig rule) => new(
        rule.Id,
        rule.Name ?? "",
        rule.Description ?? "",
        rule.ActionTypePattern ?? "*",
        rule.TargetPattern ?? "*",
        rule.Action ?? "allow",
        rule.Priority,
        rule.Enabled,
        rule.Content ?? "");
}