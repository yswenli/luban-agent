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
*创建时间：2026/11/10
*描述：MCP 设置业务（浏览器端，文件型条目）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

using LubanAgentCore.Infrastructure.Settings;

using Microsoft.Extensions.DependencyInjection;

/// <summary>
/// MCP 设置业务。
/// </summary>
/// <remarks>
/// 与桌面端设置页一致，只暴露文件型条目（<c>mcps/&lt;name&gt;.json</c>）：不提供连接测试与工具列举。
/// </remarks>
public static class WebMcpService
{
    /// <summary>列出作用域内的 MCP 服务名。</summary>
    /// <param name="scope"><c>global</c> 或工作区标识；缺省按全局。</param>
    /// <returns>服务名数组。</returns>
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

        if (root is null && !await WebApi.RequireAdminAsync().ConfigureAwait(false))
        {
            return WebApi.FailJson(403, "需要管理员权限");
        }

        var ids = requestScope.GetRequiredService<IMcpManagementService>().ListFileIds(root);

        // 工作区作用域：文件为真源，读取后顺带刷新设置表镜像
        if (root is not null) Mirror(requestScope, scope, root);

        return WebApi.OkJson(new { items = ids });
    });

    /// <summary>读取 MCP 配置。</summary>
    /// <param name="scope"><c>global</c> 或工作区标识。</param>
    /// <param name="key">服务名（文件名去扩展名）。</param>
    /// <returns>MCP 配置；不存在时 404。</returns>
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

        if (root is null && !await WebApi.RequireAdminAsync().ConfigureAwait(false))
        {
            return WebApi.FailJson(403, "需要管理员权限");
        }

        var config = requestScope.GetRequiredService<IMcpManagementService>().ReadFile(key.Trim(), root);
        return config is null ? WebApi.FailJson(404, "MCP 配置不存在") : WebApi.OkJson(ToDto(config));
    });

    /// <summary>保存 MCP 配置。</summary>
    /// <param name="payload">包装后的 <see cref="McpSaveRequest"/> JSON。</param>
    /// <returns>保存后的条目键。</returns>
    public static Task<ActionResult> SaveAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<McpSaveRequest>(payload, out var input) || input is null)
        {
            return WebApi.FailJson(400, "请求体不是合法的 JSON");
        }

        if (string.IsNullOrWhiteSpace(input.Name))
        {
            return WebApi.FailJson(400, "服务名不能为空");
        }

        if (!await WebApi.RequireAdminAsync().ConfigureAwait(false))
        {
            return WebApi.FailJson(403, "需要管理员权限");
        }

        await using var requestScope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var (root, error) = await SettingsScope
            .ResolveAsync(requestScope.GetRequiredService<IWorkspaceManager>(), input.Scope)
            .ConfigureAwait(false);
        if (error is not null)
        {
            return error;
        }

        var name = input.Name.Trim();
        var transport = string.IsNullOrWhiteSpace(input.Transport) ? "stdio" : input.Transport.Trim().ToLowerInvariant();
        var target = input.Target.Trim();

        var service = requestScope.GetRequiredService<IMcpManagementService>();
        // 表单未提交 headers/environment 时沿用文件里的原值，兼容旧客户端。
        var previous = string.IsNullOrWhiteSpace(input.OriginalId) ? null : service.ReadFile(input.OriginalId.Trim(), root);
        service.SaveFile(
            input.OriginalId,
            new McpServerConfig
            {
                Name = name,
                Description = input.Description,
                Transport = transport,
                Command = transport == "stdio" ? target : "",
                Url = transport == "stdio" ? "" : target,
                Args = input.Args is null ? new List<string>() : input.Args.Where(a => !string.IsNullOrWhiteSpace(a)).Select(a => a.Trim()).ToList(),
                Enabled = input.Enabled,
                Headers = input.Headers ?? previous?.Headers ?? new Dictionary<string, string>(),
                Environment = input.Environment ?? previous?.Environment ?? new Dictionary<string, string>(),
            },
            root);

        Mirror(requestScope, input.Scope, root);

        return WebApi.OkJson(new SettingsKeyResult(name));
    });

    /// <summary>删除 MCP 配置。</summary>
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

        if (!await WebApi.RequireAdminAsync().ConfigureAwait(false))
        {
            return WebApi.FailJson(403, "需要管理员权限");
        }

        await using var requestScope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var (root, error) = await SettingsScope
            .ResolveAsync(requestScope.GetRequiredService<IWorkspaceManager>(), input.Scope)
            .ConfigureAwait(false);
        if (error is not null)
        {
            return error;
        }

        await requestScope.GetRequiredService<IMcpManagementService>()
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
            SettingsProjector.MirrorGlobal(store, SettingsProjector.McpKey, WebApi.UserId);
            return;
        }

        try
        {
            SettingsProjector.MirrorWorkspace(store, SettingsProjector.McpKey, root, scope!.Trim(), WebApi.UserId);
        }
        catch (Exception ex)
        {
            // 工作区：文件本身已是真源，镜像失败只影响服务端副本，下次读取会重试
            Logger.Warn($"镜像工作区 MCP 设置失败：{ex.Message}");
        }
    }

    private static McpFileDto ToDto(McpServerConfig config)
    {
        var transport = string.IsNullOrWhiteSpace(config.Transport) ? "stdio" : config.Transport.Trim().ToLowerInvariant();
        var target = transport == "stdio" ? config.Command : config.Url;
        if (string.IsNullOrWhiteSpace(target) && config.Args.Count > 0)
        {
            // 历史写法把 URL 塞进了 Args[0]
            target = config.Args[0];
        }

        return new McpFileDto(
            config.Name,
            config.Description,
            transport,
            target ?? "",
            transport == "stdio" ? config.Args : Array.Empty<string>(),
            config.Enabled,
            config.Headers,
            config.Environment);
    }
}