/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Hosting
*文件名：CoreSeams
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/10/26
*描述：按会话绑定的工作区解析（历史会话未绑定时回退当前工作区）。
*
*=================================================
*修改标记
*修改时间：2026/10/26
*修改人： yswenli
*版本号： V1.0.0.0
*描述：按会话绑定的工作区解析（历史会话未绑定时回退当前工作区）。
*
*****************************************************************************/

namespace LubanAgentCore.Hosting;

/// <summary>按会话绑定的工作区解析（历史会话未绑定时回退当前工作区）。</summary>
public sealed class CoreWorkspaceResolver(
    SessionRepository sessionRepository,
    IWorkspaceManager workspaceManager,
    IUserContext userContext) : IAgentWorkspaceResolver
{
    /// <inheritdoc />
    public async Task<WorkspaceDescriptor> ResolveAsync(string sessionId, CancellationToken ct = default)
    {
        var userId = userContext.ResolveUserKey();
        var dbSession = await sessionRepository.GetBySessionIdAsync(sessionId, userId).ConfigureAwait(false);
        var workspaceId = dbSession?.WorkspaceId;

        if (!string.IsNullOrWhiteSpace(workspaceId))
        {
            var ws = await workspaceManager.GetVisibleWorkspaceAsync(workspaceId).ConfigureAwait(false);
            if (ws is not null) return ToDescriptor(ws);
        }

        // 会话未绑定工作区（或绑定的工作区已删除）：不回落进程级指针，直接给出可识别异常。
        // Web 发送接口据此返回 409；CLI/Codex 未归属会话按只读历史处理，不会走到这里。
        throw new InvalidOperationException("会话未绑定工作区");
    }

    /// <summary>产品工作区 → 框架描述。</summary>
    public static WorkspaceDescriptor ToDescriptor(WorkspaceInfo ws)
        => new(ws.WorkspaceId, ws.Name, ws.RootPath, ws.Type) { ReadOnly = ws.IsReadOnly };
}

/// <summary>按工作区类型选 Profile。</summary>
public sealed class CoreAgentProfileResolver(DiContainer services) : IAgentProfileResolver
{
    /// <inheritdoc />
    public IAgentProfile Resolve(WorkspaceDescriptor workspace)
    {
        if (workspace.Type == WorkspaceTypes.LlmWiki)
        {
            return workspace.ReadOnly
                ? ActivatorUtilities.CreateInstance<PublicLlmWikiAgentProfile>(services, workspace)
                : ActivatorUtilities.CreateInstance<LlmWikiAgentProfile>(services, workspace);
        }

        var profile = ActivatorUtilities.CreateInstance<NormalAgentProfile>(services);
        // 以注册表里实际存在的组为基准做排除，框架新增组不会被静默丢掉
        profile.ToolGroupsOverride = ToolPresets.Resolve(
            services.GetService<TokenBudgetOptions>()?.ToolPreset,
            AvailableToolGroups());
        return profile;
    }

    /// <summary>
    /// 注册表里的全部启用组名（不含 opt-in）；注册表不可用时返回 null，由预设使用内置兜底清单。
    /// </summary>
    private IReadOnlyList<string>? AvailableToolGroups()
    {
        try
        {
            var registry = services.GetService<ToolPluginRegistry>();
            if (registry is null) return null;

            var groups = registry.GetPlugins(null)
                .Select(p => p.GroupName)
                .Where(g => !string.IsNullOrWhiteSpace(g))
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToList();
            return groups.Count > 0 ? groups : null;
        }
        catch (Exception ex)
        {
            Logger.Warn("读取工具组清单失败，工具预设回退内置兜底清单", ex);
            return null;
        }
    }
}

/// <summary>插件会话级贡献回放。</summary>
public sealed class PluginSessionExtension : IAgentSessionExtension
{
    /// <inheritdoc />
    public Task ApplyAsync(DiContainer sessionServices, WorkspaceDescriptor workspace, CancellationToken ct = default)
    {
        // 他人公共知识库只读：不向作者目录回放插件贡献（会写 .luban-agent/skills）。
        if (workspace.ReadOnly) return Task.CompletedTask;

        foreach (var contributor in sessionServices.GetServices<IPluginSessionContributor>())
        {
            try { contributor.Contribute(sessionServices); }
            catch (Exception ex) { Logger.Warn("插件会话级贡献回放失败", ex); }
        }
        return Task.CompletedTask;
    }
}

/// <summary>连接器工作区启用。</summary>
public sealed class ConnectorSessionExtension : IAgentSessionExtension
{
    /// <inheritdoc />
    public async Task ApplyAsync(DiContainer sessionServices, WorkspaceDescriptor workspace, CancellationToken ct = default)
    {
        // 他人公共知识库只读：不加载作者连接器，避免触发作者凭据/外部进程。
        if (workspace.ReadOnly) return;

        var connectors = sessionServices.GetService<ConnectorRegistry>();
        if (connectors is null) return;

        try
        {
            connectors.LoadFromWorkspace(workspace.RootPath);
            await connectors.ApplyEnabledAsync(workspace.RootPath, ct).ConfigureAwait(false);
        }
        catch (Exception ex) { Logger.Warn("连接器工作区启用失败", ex); }
    }
}

/// <summary>用户解析：包产品的本地默认用户。</summary>
public sealed class CoreAgentUserResolver : IAgentUserResolver
{
    /// <inheritdoc />
    public string ResolveUserId(DiContainer services)
        => services.GetService<IUserContext>()?.UserId is { Length: > 0 } id
            ? id
            : LocalUserDefaults.DefaultUserId;
}

/// <summary>视觉能力门禁：按用户能力缓存判定能否携带图片，并在首次带图调用时回填能力。</summary>
public sealed class VisionModelCapabilityGate : IModelCapabilityGate
{
    private readonly AttachmentService _attachments;
    private readonly DiContainer _services;

    /// <summary>创建门禁。</summary>
    /// <param name="attachments">产品附件服务（持有视觉判定逻辑）。</param>
    /// <param name="services">当前会话作用域，用于取用户能力缓存。</param>
    public VisionModelCapabilityGate(AttachmentService attachments, DiContainer services)
    {
        _attachments = attachments;
        _services = services;
    }

    /// <inheritdoc />
    public bool CanAttach(string modelId, IReadOnlyList<ProcessedAttachment> attachments)
        => _attachments.CanAttach(modelId, attachments);

    /// <inheritdoc />
    public string GetUnsupportedMessage(string modelId, IReadOnlyList<ProcessedAttachment> attachments)
        => _attachments.GetUnsupportedMessage(modelId, attachments);

    /// <inheritdoc />
    public IModelCapabilityProbe? CreateProbe(string modelId, bool hasImage)
        => VisionCapabilityProbe.Create(modelId, hasImage, _services.GetModelCapabilityCache());
}

/// <summary>附件编排：复用产品的 <see cref="AttachmentService"/>（含 @ 引用解析）。</summary>
public sealed class CoreAttachmentOrchestrator(
    AttachmentService attachments,
    IModelCapabilityGate gate) : IAgentAttachmentOrchestrator
{
    /// <inheritdoc />
    public (string Text, IReadOnlyList<string> Paths) ExtractReferences(string input)
    {
        var paths = new List<string>(attachments.ParseFileReferences(input, out var remainingText));

        // 裸图片路径兜底：真机上「路径 + 问题」不会命中 @引用（用户不知道要加 @），
        // 若不在这里识别，模型只会拿到文本路径并改用 ReadFile 读二进制。
        var mentions = attachments.FindBareImageMentions(remainingText);
        if (mentions.Count > 0)
        {
            remainingText = AttachmentService.StripBareImageMentions(remainingText, mentions);
            foreach (var mention in mentions)
            {
                if (!paths.Contains(mention.Path, StringComparer.OrdinalIgnoreCase))
                    paths.Add(mention.Path);
            }
        }

        return (remainingText, paths);
    }

    /// <inheritdoc />
    public Task<AttachmentProcessingResult> ProcessAsync(
        IReadOnlyList<string> paths, CancellationToken ct = default)
        => attachments.ProcessWithDiagnosticsAsync(paths, generateThumbnails: false, ct);

    /// <inheritdoc />
    public string? Validate(string modelId, IReadOnlyList<ProcessedAttachment> attachments)
        => attachments.Count == 0 || gate.CanAttach(modelId, attachments)
            ? null
            : gate.GetUnsupportedMessage(modelId, attachments);

    /// <inheritdoc />
    public IModelCapabilityProbe? CreateProbe(string modelId, bool hasImage)
        => gate.CreateProbe(modelId, hasImage);
}