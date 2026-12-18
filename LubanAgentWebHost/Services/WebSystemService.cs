/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebSystemService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/10
*描述：系统业务：健康检查 / 首屏引导 / 斜杠命令清单
*
*****************************************************************************/

using EnumCodeType = LuBan.Common.Models.EnumCodeType;
using LubanAgentWebHost.I18n;

namespace LubanAgentWebHost.Services;

/// <summary>
/// 系统业务。
/// </summary>
public static class WebSystemService
{
    /// <summary>
    /// 健康检查。
    /// </summary>
    /// <remarks>
    /// 免令牌校验（客户端启动器在拿到令牌前就要探测端口），但仍受全站门禁的路径白名单保护；
    /// 不返回用户标识等身份信息，不触发用户初始化——避免探测被初始化耗时拖长、
    /// 也不让初始化失败拖垮端口就绪判定。
    /// </remarks>
    /// <returns>宿主信息。</returns>
    public static Task<ActionResult> HealthAsync() => WebApi.RunGuardedAsync(
        () => Task.FromResult(WebApi.OkJson(new HealthDto(
            "ok",
            HostRuntimeInfo.HostVersion,
            DateTime.Now))),
        requireToken: false,
        ensureUser: false);

    /// <summary>
    /// 浏览器端首屏数据：工作区、供应商与模型、权限模式、附件与确认策略。
    /// </summary>
    /// <returns>引导数据。</returns>
    public static Task<ActionResult> BootstrapAsync() => WebApi.RunGuardedAsync(async () =>
    {
        var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);
        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);

        var workspaceManager = scope.GetRequiredService<IWorkspaceManager>();
        var workspaces = await workspaceManager.GetListedWorkspacesAsync().ConfigureAwait(false);

        var providerService = scope.GetRequiredService<IProviderModelManagementService>();
        var providers = new List<ProviderSummaryDto>();
        foreach (var provider in await providerService.GetProvidersAsync().ConfigureAwait(false))
        {
            var models = await providerService.GetModelsAsync(provider.Name).ConfigureAwait(false);
            providers.Add(new ProviderSummaryDto(
                provider.Name,
                string.IsNullOrWhiteSpace(provider.DisplayName) ? provider.Name : provider.DisplayName!,
                models));
        }

        var (providerId, modelId) = providerService.GetSelection();
        var profile = providerId is null || modelId is null
            ? null
            : await providerService.GetModelProfileAsync(providerId, modelId).ConfigureAwait(false);

        var attachments = scope.GetRequiredService<AttachmentService>();

        return WebApi.OkJson(new BootstrapDto(
            WebApi.UserId,
            HostRuntimeInfo.HostVersion,
            workspaces.Select(WorkspaceMapping.ToDto).ToList(),
            providers,
            providerId is null && modelId is null ? null : new ModelSelectionDto(providerId, modelId),
            FilterPermissionModes(isAdmin),
            BuildReasoningEfforts(profile?.Reasoning),
            ContextTiers.FromWindow(profile?.ContextWindow),
            profile?.ContextWindow,
            new AttachmentPolicyDto(
                attachments.SupportedExtensions.ToList(),
                AttachmentService.MaxAttachmentsPerMessage,
                WebAttachmentLimits.UndecodableExtensions,
                WebAttachmentLimits.ImageExtensions,
                // 与框架 DefaultAttachmentProcessor 的阈值保持一致：文本 10MB 上限、图片 5MB / 2000px 触发缩放
                WebAttachmentLimits.MaxTextBytes,
                5L * 1024 * 1024,
                2000,
                WebAttachmentLimits.MaxImageBytes,
                WebAttachmentLimits.MaxImagePixels),
            new ConfirmationPolicyDto(
                scope.GetService<IToolConfirmationBroker>()?.TimeoutSeconds
                    // 与框架 LuBanAgentOptions.Confirmation.TimeoutSeconds 的默认值一致
                    ?? 60),
            providerId is null || modelId is null
                ? null
                : scope.GetModelCapabilityService().TryGetVision($"{providerId}:{modelId}"),
            HostRuntimeInfo.ToDto(WebApi.Runtime.Settings, includeDataDirectory: isAdmin)));
    });

    /// <summary>
    /// 过滤权限模式：非管理员不下发 bypass。
    /// </summary>
    /// <param name="isAdmin">是否管理员。</param>
    /// <returns>可选模式。</returns>
    internal static IReadOnlyList<PermissionModeDto> FilterPermissionModes(bool isAdmin)
        => Enum.GetValues<ToolPermissionMode>()
            .Where(mode => isAdmin || mode != ToolPermissionMode.BypassPermissions)
            .Select(mode => new PermissionModeDto(
                PermissionModeRules.ToKey(mode),
                Localizer.T(DisplayKey(mode))))
            .ToList();

    /// <summary>
    /// 权限模式的界面文案键：复用前端词表里已有的四组模式标签，不再单开一套。
    /// </summary>
    /// <param name="mode">权限模式。</param>
    /// <returns>词表键。</returns>
    private static string DisplayKey(ToolPermissionMode mode) => mode switch
    {
        ToolPermissionMode.Plan => "permission.planMode",
        ToolPermissionMode.AcceptEdits => "permission.acceptEditsMode",
        ToolPermissionMode.BypassPermissions => "permission.bypassMode",
        _ => "permission.defaultMode"
    };

    /// <summary>
    /// 浏览器端可选思考档位：未知只给「跟随模型」，明确不支持给空集合（不出控件），
    /// 其余在「跟随模型」之后追加模型可选项。
    /// </summary>
    internal static IReadOnlyList<string> BuildReasoningEfforts(IReadOnlyList<string>? reasoning)
    {
        if (reasoning is null) return [string.Empty];
        if (reasoning.Count == 0) return [];

        var options = new List<string> { string.Empty };
        options.AddRange(reasoning);
        return options;
    }

    /// <summary>
    /// 浏览器端斜杠命令清单（过滤掉 CLI 专属命令与「退出程序」）。
    /// </summary>
    /// <returns>命令清单。</returns>
    public static Task<ActionResult> CommandsAsync() => WebApi.RunGuardedAsync(() =>
    {
        var commands = new CommandCatalog().All
            .ExcludeRemoved(command => command.Name)
            .Where(command => command.Supports(SlashCommandClient.Codex))
            .Where(command => !string.Equals(command.Name, "/exit", StringComparison.OrdinalIgnoreCase))
            .Select(command => new WebCommandDto(
                command.Name,
                command.Aliases,
                Localizer.T(command.Description),
                Localizer.T(command.Category),
                Localizer.T(command.Usage),
                WebCommandAction(command.Name)))
            .ToList();

        return Task.FromResult(WebApi.OkJson(commands));
    });

    /// <summary>
    /// 仓库 README 原文（浏览器端「帮助」弹窗直接渲染）。
    /// </summary>
    /// <remarks>
    /// 文件随构建拷到输出根目录，前端不再维护第二份帮助文档；读取失败只回「文件不存在」，
    /// 不回传本机绝对路径。不触发用户初始化：帮助内容与工作区状态无关。
    /// </remarks>
    /// <returns>Markdown 原文。</returns>
    public static Task<ActionResult> ReadmeAsync() => WebApi.RunGuardedAsync(
        async () =>
        {
            var path = Path.Combine(AppContext.BaseDirectory, "README.md");
            if (!File.Exists(path))
            {
                return WebApi.FailJson(404, "未找到 README.md：请重新构建 LubanAgentWebHost");
            }

            var markdown = await File.ReadAllTextAsync(path, Encoding.UTF8).ConfigureAwait(false);
            return WebApi.OkJson(new ReadmeDto(markdown));
        },
        ensureUser: false);

    /// <summary>
    /// 入口二维码（PNG）：浏览器端「关于」弹窗展示，手机扫码直接打开本实例。
    /// </summary>
    /// <remarks>
    /// 基地址取自当前请求的 <c>Host</c> / <c>X-Forwarded-Host</c>，二维码因此与用户此刻看到的
    /// 页面地址同源——经反向代理用域名访问时就是该域名，不再固定编码本机网卡地址。
    /// 手机上的 <c>127.0.0.1</c> 指向手机自己，所以请求来源是环回地址时仍回落到局域网地址。
    /// 图片由 <see cref="CodeUtil"/> 生成；地址只含宿主进程内登记的短码（<c>/e/{code}</c>），
    /// 打开后由宿主换回带令牌的地址，二维码因此只需编码 40 个字符，模块数明显少于直接编码令牌。
    /// 响应走 SAEA 的 <c>FileResult</c>，自带 <c>Cache-Control: no-cache</c>：
    /// 短码与会话令牌同时到期，浏览器每次打开弹窗都重新取图，不会留住旧码。
    /// </remarks>
    /// <returns>PNG 图片流。</returns>
    public static Task<ActionResult> EntryQrAsync() => WebApi.RunGuardedAsync(
        async () =>
        {
            var runtime = WebApi.Runtime;
            var settings = runtime.Settings;
            // 与终端入口一致按「保持登录」签发：扫码后的浏览器休眠超过短令牌寿命也不掉线
            var entry = await runtime.Auth.CreateEntryTokenAsync(WebApi.UserId, rememberMe: true).ConfigureAwait(false);
            var code = runtime.EntryLinks.Register(entry.Token, entry.ExpiresAt);
            var baseAddress = WebRequestAddress.ResolveForPhone(
                WebApi.Request,
                settings.Port,
                settings.UseHttps);
            var entryUrl = WebHostAccess.BuildCodeEntryUrl(baseAddress, code);

            var stream = CodeUtil.Write(entryUrl, EnumCodeType.QRCode, EntryQrSize, EntryQrSize);
            return new FileResult(stream, "image/png", HttpStatusCode.OK);
        },
        ensureUser: false);

    /// <summary>
    /// 最新版本检查：读 GitHub 的 Latest Release 与当前版本比较。
    /// </summary>
    /// <remarks>
    /// 只给「关于」弹窗用，不触发用户初始化；网络异常一律按「没有新版本」处理，
    /// 由 <see cref="UpdateChecker"/> 负责超时与缓存。
    /// </remarks>
    /// <returns>当前版本、最新版本与下载地址。</returns>
    public static Task<ActionResult> UpdateCheckAsync() => WebApi.RunGuardedAsync(
        async () => WebApi.OkJson(await UpdateChecker.CheckAsync().ConfigureAwait(false)),
        ensureUser: false);

    /// <summary>
    /// 浏览器会话状态：前端定时心跳，顺带让门禁把续期后的新令牌滑回 Cookie。
    /// </summary>
    /// <remarks>不触发用户初始化：只读会话状态，与工作区无关。</remarks>
    /// <returns>令牌与整个会话的到期时刻。</returns>
    public static Task<ActionResult> SessionAsync() => WebApi.RunGuardedAsync(
        () =>
        {
            var auth = WebApi.Runtime.Auth;
            var claims = WebApi.CurrentClaims;
            var lifetime = claims is { RememberMe: true } ? auth.RememberLifetime : auth.TokenLifetime;
            var now = auth.Now;
            var expires = claims?.ExpiresAt ?? now + lifetime;

            // 门禁在令牌过半（勾选保持登录时每次请求）已换新：心跳回报的到期时刻要与之一致，
            // 否则前端会误判即将过期
            if (expires - now <= lifetime / 2)
            {
                expires = now + lifetime;
            }

            return Task.FromResult(WebApi.OkJson(new WebSessionDto(
                expires - lifetime / 2,
                expires,
                lifetime.TotalSeconds)));
        },
        ensureUser: false);

    /// <summary>
    /// 取当前入口地址：只给持固定令牌的运维命令 <c>LubanAgentWebHost --url</c>（<c>--token</c> 为兼容别名）。
    /// </summary>
    /// <remarks>
    /// 宿主身份对应账号的短期登录令牌在这里现签，终端打印的地址不会因上次的令牌已过期而失效；
    /// 但仍只认 <c>Authorization: Bearer</c>，不接受浏览器 Cookie——否则拿到 Cookie 的人可以无限取新地址。
    /// </remarks>
    /// <returns>入口地址与令牌到期时刻。</returns>
    public static Task<ActionResult> EntryUrlAsync() => WebApi.RunAsync(async () =>
    {
        var runtime = WebApi.Runtime;
        if (!WebHostAccess.IsBearerAuthorized(WebApi.Header("Authorization"), runtime.Settings.Token))
        {
            return WebApi.FailJson(401, "需要宿主令牌：Authorization: Bearer <令牌>");
        }

        var settings = runtime.Settings;
        try
        {
            // 与终端入口一致：入口地址本身就是凭据，按「保持登录」签发，页面休眠也不掉线
            var entry = await runtime.Auth.CreateEntryTokenAsync(runtime.UserId, rememberMe: true).ConfigureAwait(false);
            var code = runtime.EntryLinks.Register(entry.Token, entry.ExpiresAt);
            var lanUrls = WebHostAccess.BuildLanCodeEntryUrls(settings.Port, code, settings.UseHttps);
            return WebApi.OkJson(new WebEntryUrlDto(
                lanUrls[0],
                WebHostAccess.BuildLocalCodeEntryUrl(settings.Port, code, settings.UseHttps),
                entry.ExpiresAt,
                lanUrls));
        }
        catch (AuthException ex)
        {
            return WebApi.FailJson(ex.Code, WebApi.L(ex.Message, ex.Args));
        }
    });

    /// <summary>二维码图片边长（像素）：弹窗里按 180px 显示，留足余量给高分屏。</summary>
    private const int EntryQrSize = 480;

    /// <summary>命令名到前端动作标识的映射；前端只认识这些动词。</summary>
    /// <param name="name">命令名（含 /）。</param>
    /// <returns>动作标识。</returns>
    private static string WebCommandAction(string name) => name switch
    {
        "/help" => "action:help",
        "/clear" => "action:clearMessages",
        "/mode" => "action:cyclePermissionMode",
        "/stats" => "action:showSessionStats",
        "/session" => "action:openSessionList",
        "/work" => "action:focusWorkspaces",
        "/llmwiki" => "action:openLlmWiki",
        "/provider" => "openSettings:provider",
        "/model" => "openSettings:model",
        "/skill" => "openSettings:skill",
        "/rule" => "openSettings:rule",
        "/mcp" => "openSettings:mcp",
        _ => "action:none"
    };
}
