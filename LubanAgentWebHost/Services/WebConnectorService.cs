/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebConnectorService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/17
*描述：连接器实例（资产化）Web 业务：列表 / 保存 / 删除 / 测试连接
*
*****************************************************************************/

using LuBan.AIAgent.Connectors;

using LubanAgentCore.Security;

namespace LubanAgentWebHost.Services;

/// <summary>
/// 连接器实例 Web 业务。归属与可见性判定下沉到 <see cref="IConnectorAssetStore"/>，
/// 本类只做视角归一、错误码映射与测试连接。
/// </summary>
public static class WebConnectorService
{
    /// <summary>
    /// 列出已注册的连接器提供方（下拉选项）。
    /// </summary>
    /// <returns><c>{ items: [{ key, displayName }] }</c>。</returns>
    public static Task<ActionResult> ProvidersAsync() => WebApi.RunGuardedAsync(() =>
    {
        var factories = Factories;
        var items = factories.ProviderKeys
            .OrderBy(x => x, StringComparer.OrdinalIgnoreCase)
            .Select(key => new ConnectorProviderDto(key, ResolveDisplayName(factories, key)))
            .ToList();
        return Task.FromResult(WebApi.OkJson(new { items }));
    });

    /// <summary>
    /// 列出连接器实例：普通用户看本人 + 公开 + 内置；管理员可看全部（可按归属过滤）。
    /// </summary>
    /// <param name="owner">管理员视角下按归属用户过滤；留空表示不限；非管理员传入无效。</param>
    /// <returns><c>{ items: ConnectorListItemDto[] }</c>。</returns>
    public static Task<ActionResult> ListAsync(string? owner = null) => WebApi.RunGuardedAsync(async () =>
    {
        var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);
        var ownerFilter = isAdmin ? owner?.Trim() : null;
        var items = await CreateStore().ListAsync(WebApi.UserId, isAdmin, ownerFilter).ConfigureAwait(false);
        var factories = Factories;
        return WebApi.OkJson(new { items = items.Select(x => ToDto(x, factories)).ToList() });
    });

    /// <summary>
    /// 保存连接器实例：写资产行 + 归属用户凭据；返回保存后的条目。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="ConnectorSaveRequest"/> JSON。</param>
    /// <returns>保存后的 <see cref="ConnectorListItemDto"/>。</returns>
    public static Task<ActionResult> SaveAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<ConnectorSaveRequest>(payload, out var input) || input is null)
        {
            return WebApi.FailJson(400, "请求体不合法");
        }

        var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);
        // 非管理员传入的 owner 归一到本人；管理员指向不存在的用户提前 404
        var (failure, targetOwner) = await WebProfileService
            .ResolveOwnerAsync(isAdmin ? input.OwnerUserId : null)
            .ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        var request = new ConnectorAssetSaveRequest
        {
            Id = input.Id,
            Name = input.Name ?? string.Empty,
            Provider = input.Provider ?? string.Empty,
            Description = input.Description,
            Enabled = input.Enabled,
            Visibility = input.Visibility,
            OwnerUserId = isAdmin ? targetOwner : WebApi.UserId,
            Settings = input.Settings,
            Credentials = input.Credentials
        };

        try
        {
            var saved = await CreateStore().SaveAsync(request, WebApi.UserId, isAdmin).ConfigureAwait(false);
            return WebApi.OkJson(ToDto(saved, Factories));
        }
        catch (UnauthorizedAccessException ex)
        {
            return WebApi.FailJson(403, ex.Message);
        }
        catch (KeyNotFoundException ex)
        {
            return WebApi.FailJson(404, ex.Message);
        }
        catch (ArgumentException ex)
        {
            return WebApi.FailJson(400, ex.Message);
        }
    });

    /// <summary>
    /// 删除连接器实例：软删资产行并清理归属用户 <c>connector:&lt;name&gt;:*</c> 凭据。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="ConnectorDeleteRequest"/> JSON。</param>
    /// <returns><c>{ deleted: true }</c>。</returns>
    public static Task<ActionResult> DeleteAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<ConnectorDeleteRequest>(payload, out var input) || input is null || input.Id <= 0)
        {
            return WebApi.FailJson(400, "连接器 id 不合法");
        }

        var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);
        try
        {
            await CreateStore().DeleteAsync(input.Id, WebApi.UserId, isAdmin).ConfigureAwait(false);
            return WebApi.OkJson(new { deleted = true });
        }
        catch (UnauthorizedAccessException ex)
        {
            return WebApi.FailJson(403, ex.Message);
        }
        catch (KeyNotFoundException ex)
        {
            return WebApi.FailJson(404, ex.Message);
        }
    });

    /// <summary>
    /// 测试连接：临时构造连接器并初始化一次，不复用 <c>ConnectorInstanceHost</c> 缓存，
    /// 结果反映当前保存的参数与归属用户凭据。仅 <c>CanWrite</c> 可调。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="ConnectorTestRequest"/> JSON。</param>
    /// <returns><see cref="ConnectorTestResultDto"/>。</returns>
    public static Task<ActionResult> TestAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<ConnectorTestRequest>(payload, out var input) || input is null)
        {
            return WebApi.FailJson(400, "请求体不合法");
        }

        var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);
        var store = CreateStore();

        ConnectorAssetItem? asset;
        if (input.Id > 0)
        {
            asset = await store.GetAsync(input.Id, WebApi.UserId, isAdmin).ConfigureAwait(false);
            if (asset is null)
            {
                return WebApi.FailJson(404, "连接器不存在");
            }

            if (!asset.CanWrite)
            {
                return WebApi.FailJson(403, "无权测试该连接器");
            }
        }
        else
        {
            // 草稿测试依赖资产行归属解析凭据：仅当同名资产行已存在时可用
            var name = input.Name?.Trim() ?? string.Empty;
            if (name.Length == 0)
            {
                return WebApi.FailJson(400, "连接器实例名不能为空");
            }

            var (failure, targetOwner) = await WebProfileService
                .ResolveOwnerAsync(isAdmin ? input.OwnerUserId : null)
                .ConfigureAwait(false);
            if (failure is not null)
            {
                return failure;
            }

            var visible = await store
                .ListAsync(WebApi.UserId, isAdmin, isAdmin ? targetOwner : null)
                .ConfigureAwait(false);
            asset = visible.FirstOrDefault(x => string.Equals(x.Name, name, StringComparison.OrdinalIgnoreCase));
            if (asset is null)
            {
                return WebApi.FailJson(400, "请先保存连接器后再测试");
            }

            if (!asset.CanWrite)
            {
                return WebApi.FailJson(403, "无权测试该连接器");
            }
        }

        var provider = input.Id > 0
            ? asset.Provider
            : (!string.IsNullOrWhiteSpace(input.Provider) ? input.Provider!.Trim() : asset.Provider);

        Dictionary<string, string?> settings;
        if (input.Id > 0)
        {
            settings = asset.Settings;
        }
        else if (input.Settings is { Count: > 0 })
        {
            try
            {
                // 与保存同口径校验草稿参数（疑似令牌须为 $credential 引用）
                var normalizedJson = ConnectorAssetStore.SerializeSettings(input.Settings);
                settings = ConnectorAssetStore.DeserializeSettings(normalizedJson);
            }
            catch (ArgumentException ex)
            {
                return WebApi.FailJson(400, ex.Message);
            }
        }
        else
        {
            settings = asset.Settings;
        }

        var factories = Factories;
        if (!factories.TryGet(provider, out var registration))
        {
            return WebApi.FailJson(400, WebApi.L("err.connector.unknownProvider", provider));
        }

        var host = WebApi.Runtime.GetRequiredSingleton<ConnectorInstanceHost>();
        var configuration = WebApi.Runtime.GetRequiredSingleton<IConfiguration>();
        IConnector? connector = null;
        try
        {
            connector = registration.Factory(new ConnectorBuildContext
            {
                Name = asset.Name,
                ProviderKey = registration.ProviderKey,
                Services = host.Root,
                Settings = new ConnectorSettings(settings),
                Configuration = configuration
            });

            await connector.InitializeAsync().ConfigureAwait(false);
            var mcpCount = connector.McpExposures.Count;
            return WebApi.OkJson(new ConnectorTestResultDto(true, mcpCount, $"连接成功，暴露 {mcpCount} 个 MCP"));
        }
        catch (Exception ex)
        {
            // 原始异常可能含连接串、路径等内部细节：只写日志，回传端用安全文案
            AgentWebRuntime.Log($"连接器测试失败（{asset.Name}）：{ex}");
            return WebApi.OkJson(new ConnectorTestResultDto(false, 0, WebApi.SafeErrorMessage(ex)));
        }
        finally
        {
            if (connector is not null)
            {
                try
                {
                    await connector.DisposeAsync().ConfigureAwait(false);
                }
                catch (Exception ex)
                {
                    AgentWebRuntime.Log($"释放测试连接器失败（{asset.Name}）：{ex}");
                }
            }
        }
    });

    private static ConnectorFactoryRegistry Factories
        => WebApi.Runtime.GetRequiredSingleton<ConnectorFactoryRegistry>();

    private static ConnectorAssetStore CreateStore()
        => new(
            Factories,
            WebApi.Runtime.GetRequiredSingleton<UserContextRegistry>(),
            WebApi.Runtime.GetRequiredSingleton<ConnectorAssetOwnerLookup>());

    private static string ResolveDisplayName(ConnectorFactoryRegistry factories, string providerKey)
        => factories.TryGet(providerKey, out var registration) && !string.IsNullOrWhiteSpace(registration.DisplayName)
            ? registration.DisplayName!
            : providerKey;

    private static ConnectorListItemDto ToDto(ConnectorAssetItem item, ConnectorFactoryRegistry factories)
        => new(
            item.Id,
            item.Name,
            item.Provider,
            ResolveDisplayName(factories, item.Provider),
            item.Description,
            item.Enabled,
            item.Visibility,
            item.OwnerUserId,
            item.OwnerUserName,
            item.CanWrite,
            item.Settings,
            item.CredentialKeys);
}
