/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebProviderService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/10
*描述：供应商与模型业务（浏览器端目前只用到「全局模型选择」读写）
*
*****************************************************************************/

using LuBan.AIAgent.Configuration.Providers;

namespace LubanAgentWebHost.Services;

/// <summary>
/// 供应商与模型业务。
/// </summary>
public static class WebProviderService
{
    /// <summary>读取全局模型选择。</summary>
    /// <param name="owner">管理员代管时指定查看的用户；普通用户或本人留空。</param>
    /// <returns><c>{ providerId, modelId }</c>；未设置时两者为 null。</returns>
    public static Task<ActionResult> SelectionAsync(string? owner = null) => WebApi.RunGuardedAsync(async () =>
    {
        var (failure, targetUserId) = await WebProfileService.ResolveOwnerAsync(owner).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(targetUserId);
        var (providerId, modelId) = scope.GetRequiredService<IProviderModelManagementService>().GetSelection();
        return WebApi.OkJson(new ModelSelectionDto(providerId, modelId));
    });

    /// <summary>
    /// 拉取指定供应商的可用模型。
    /// </summary>
    /// <remarks>
    /// 与桌面端设置页「刷新模型」同一入口：有 API Key 时向远端刷新并写入该用户缓存，失败自动回落本地列表；
    /// 没有只读缓存接口可用，所以首屏 bootstrap 拿到的模型可能是空的（缓存未建），由前端在需要时调用本接口补齐。
    /// </remarks>
    /// <param name="providerId">供应商名（即 <c>ProviderConfig.Name</c>）。</param>
    /// <param name="owner">管理员代管时指定查看的用户；普通用户或本人留空。</param>
    /// <returns><c>{ providerId, models }</c>。</returns>
    public static Task<ActionResult> ModelsAsync(string? providerId, string? owner = null) => WebApi.RunGuardedAsync(async () =>
    {
        if (string.IsNullOrWhiteSpace(providerId))
        {
            return WebApi.FailJson(400, "providerId 不能为空");
        }

        var (failure, targetUserId) = await WebProfileService.ResolveOwnerAsync(owner).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(targetUserId);
        var models = await scope.GetRequiredService<IProviderModelManagementService>()
            .RefreshModelsAsync(providerId.Trim())
            .ConfigureAwait(false);
        return WebApi.OkJson(new { providerId = providerId.Trim(), models });
    });

    /// <summary>切换全局模型选择。</summary>
    /// <param name="payload">包装后的 <see cref="ModelSelectRequest"/> JSON。</param>
    /// <returns>切换后的选择。</returns>
    public static Task<ActionResult> SelectAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<ModelSelectRequest>(payload, out var input) || input is null)
        {
            return WebApi.FailJson(400, "请求体不是合法的 JSON");
        }

        if (string.IsNullOrWhiteSpace(input.ProviderId) || string.IsNullOrWhiteSpace(input.ModelId))
        {
            return WebApi.FailJson(400, "providerId / modelId 不能为空");
        }

        // 管理员代管他人时写入目标用户的默认选择，不能改到管理员自己的 selection()
        var (failure, targetUserId) = await WebProfileService.ResolveOwnerAsync(input.OwnerUserId).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(targetUserId);
        var service = scope.GetRequiredService<IProviderModelManagementService>();
        await service.SetSelectionAsync(input.ProviderId.Trim(), input.ModelId.Trim()).ConfigureAwait(false);
        var (providerId, modelId) = service.GetSelection();
        return WebApi.OkJson(new ModelSelectionDto(providerId, modelId));
    });

    /// <summary>
    /// 内置供应商预设清单（下拉选择用）。
    /// </summary>
    /// <remarks>
    /// 顺序即框架预设表顺序（内置项之后是「自定义」）；基址优先取宿主端点配置，其次框架内置默认地址。
    /// </remarks>
    /// <returns><c>{ items: [{ name, displayName, baseUrl, editableBaseUrl, isCustom, warning }] }</c>。</returns>
    public static Task<ActionResult> PresetsAsync() => WebApi.RunGuardedAsync(() =>
    {
        var items = ProviderCatalog.All
            .Select(preset =>
            {
                var baseUrl = ResolvePresetBaseUrl(preset);
                return new ProviderPresetDto(
                    preset.Name,
                    preset.DisplayName,
                    baseUrl,
                    // 无预设地址的内置项（Claude / Gemini 需经第三方代理）也必须自填端点，否则只读空值会让该供应商无法配置
                    preset.NeedCustomEndpoint || baseUrl.Length == 0,
                    string.Equals(preset.Name, ProviderCatalog.Custom.Name, StringComparison.Ordinal),
                    preset.Warning);
            })
            .ToList();

        return Task.FromResult(WebApi.OkJson(new { items }));
    });

    /// <summary>取内置预设的基址：宿主端点配置优先，其次框架内置默认地址；都没有时返回空串（该供应商须由用户自填端点）。</summary>
    /// <param name="preset">预设项。</param>
    /// <returns>基址；未知供应商返回空串。</returns>
    private static string ResolvePresetBaseUrl(ProviderPreset preset)
    {
        if (preset.NeedCustomEndpoint)
        {
            return preset.DefaultUrl;
        }

        try
        {
            var endpoints = ProviderHelper.GetEndpoints(preset.Name);
            if (endpoints.Count > 0 && !string.IsNullOrWhiteSpace(endpoints[0].Url))
            {
                return endpoints[0].Url!;
            }
        }
        catch (InvalidOperationException)
        {
            // ProviderHelper 未初始化时退回静态默认表
        }

        return ProviderDefaults.GetDefaultBaseUrl(preset.Name) ?? string.Empty;
    }

    /// <summary>
    /// 列出供应商（API Key 掩码）。
    /// </summary>
    /// <param name="owner">管理员代管时指定查看的用户；普通用户或本人留空。</param>
    /// <returns>供应商清单。</returns>
    public static Task<ActionResult> ListAsync(string? owner = null) => WebApi.RunGuardedAsync(async () =>
    {
        var (failure, targetUserId) = await WebProfileService.ResolveOwnerAsync(owner).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(targetUserId);
        var service = scope.GetRequiredService<IProviderModelManagementService>();
        var (selectedProvider, _) = service.GetSelection();
        var providers = await service.GetProvidersAsync().ConfigureAwait(false);

        var items = providers
            .OrderBy(p => p.Name, StringComparer.OrdinalIgnoreCase)
            .Select(p => new ProviderListItemDto(
                p.Name,
                string.IsNullOrWhiteSpace(p.DisplayName) ? p.Name : p.DisplayName!,
                p.BaseUrl,
                SecretMasker.MaskApiKey(p.ApiKey),
                p.NetworkTimeoutSeconds,
                p.CustomModels.ToList(),
                string.Equals(selectedProvider, p.Name, StringComparison.OrdinalIgnoreCase)))
            .ToList();
        return WebApi.OkJson(new { items });
    });

    /// <summary>
    /// 新建或更新供应商。
    /// </summary>
    /// <remarks>
    /// 与桌面端设置页同一语义：同名只更新密钥与基址，显示名 / 超时 / 自定义模型按表单差值落盘；
    /// <see cref="ProviderSaveRequest.ApiKey"/> 留空表示沿用已有密钥（新建时不接受留空）。
    /// 提交 <see cref="ProviderSaveRequest.OriginalName"/> 且与新标识不同时按重命名处理，此时密钥同样可留空。
    /// </remarks>
    /// <param name="payload">包装后的 <see cref="ProviderSaveRequest"/> JSON。</param>
    /// <returns>保存后的供应商项（密钥仍为掩码）。</returns>
    public static Task<ActionResult> SaveAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<ProviderSaveRequest>(payload, out var input) || input is null)
        {
            return WebApi.FailJson(400, "请求体不是合法的 JSON");
        }

        var name = input.Name.Trim().ToLowerInvariant();
        if (string.IsNullOrEmpty(name))
        {
            return WebApi.FailJson(400, "Name 不能为空");
        }

        var originalName = string.IsNullOrWhiteSpace(input.OriginalName)
            ? null
            : input.OriginalName.Trim().ToLowerInvariant();
        var apiKey = input.ApiKey?.Trim() ?? string.Empty;
        var baseUrl = string.IsNullOrWhiteSpace(input.BaseUrl) ? null : input.BaseUrl.Trim();

        var (failure, targetUserId) = await WebProfileService.ResolveOwnerAsync(input.OwnerUserId).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(targetUserId);
        var config = scope.GetRequiredService<ConfigManager>();

        // 标识改动即重命名：按前端带来的原标识定位现有供应商，避免被当成「新建」而误判 API Key 必填。
        // 原标识已不存在（并发删除等）时退回按新标识判定，与未传原标识的行为一致。
        if (originalName is not null && originalName != name && config.GetProvider(originalName) is not null)
        {
            if (config.GetProvider(name) is not null)
            {
                return WebApi.FailJson(400, $"供应商 '{name}' 已存在");
            }

            config.RenameProvider(originalName, name);
        }

        var existing = config.GetProvider(name);
        if (existing is null && string.IsNullOrEmpty(apiKey))
        {
            return WebApi.FailJson(400, "新建供应商时 API Key 不能为空");
        }

        if (!string.IsNullOrEmpty(apiKey))
        {
            config.AddProvider(name, apiKey, baseUrl);
        }
        else
        {
            existing!.BaseUrl = baseUrl;
        }

        var provider = config.GetProvider(name)!;
        provider.DisplayName = string.IsNullOrWhiteSpace(input.DisplayName) ? null : input.DisplayName.Trim();
        provider.NetworkTimeoutSeconds = input.NetworkTimeoutSeconds > 0 ? input.NetworkTimeoutSeconds : null;

        if (input.CustomModels is not null)
        {
            var desired = input.CustomModels
                .Where(m => !string.IsNullOrWhiteSpace(m))
                .Select(m => m.Trim())
                .Distinct(StringComparer.Ordinal)
                .ToList();
            foreach (var model in desired.Where(m => !provider.CustomModels.Contains(m)).ToList())
            {
                config.AddCustomModel(name, model);
            }

            foreach (var model in provider.CustomModels.Where(m => !desired.Contains(m)).ToList())
            {
                config.RemoveCustomModel(name, model);
            }
        }

        config.Save();

        var (selectedProvider, _) = scope.GetRequiredService<IProviderModelManagementService>().GetSelection();
        return WebApi.OkJson(new ProviderListItemDto(
            provider.Name,
            string.IsNullOrWhiteSpace(provider.DisplayName) ? provider.Name : provider.DisplayName!,
            provider.BaseUrl,
            SecretMasker.MaskApiKey(provider.ApiKey),
            provider.NetworkTimeoutSeconds,
            provider.CustomModels.ToList(),
            string.Equals(selectedProvider, provider.Name, StringComparison.OrdinalIgnoreCase)));
    });

    /// <summary>删除供应商；当前模型属于该供应商时一并清空选择。</summary>
    /// <param name="payload">包装后的 <see cref="ProviderDeleteRequest"/> JSON。</param>
    /// <returns>空结果。</returns>
    public static Task<ActionResult> DeleteAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<ProviderDeleteRequest>(payload, out var input) || input is null)
        {
            return WebApi.FailJson(400, "请求体不是合法的 JSON");
        }

        if (string.IsNullOrWhiteSpace(input.Name))
        {
            return WebApi.FailJson(400, "Name 不能为空");
        }

        var (failure, targetUserId) = await WebProfileService.ResolveOwnerAsync(input.OwnerUserId).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(targetUserId);
        await scope.GetRequiredService<IProviderModelManagementService>()
            .DeleteProviderAsync(input.Name.Trim().ToLowerInvariant())
            .ConfigureAwait(false);
        return WebApi.OkJson();
    });
}