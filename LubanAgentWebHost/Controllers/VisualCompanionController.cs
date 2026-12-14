/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：VisualCompanionController
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/1
*描述：视觉伴侣面板路由——外壳页、屏幕页、资源、版本轮询与点击回写
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// 视觉伴侣面板接口（经宿主自身端口提供，不额外起服务）。
/// </summary>
/// <remarks>
/// <para>
/// 路由形状：<c>/visualcompanion/{action}?token=...</c>。SAEA 只按
/// <c>/{controller}/{action}</c> 派发，控制器名去掉 <c>Controller</c> 并小写，故入口是
/// <c>/visualcompanion/panel</c>。
/// </para>
/// <para>
/// 全站门禁在路由前执行，但面板地址自带随机 <c>token</c>（地址即凭据）：免登录即可打开与点选，
/// <c>token</c> 仍只用于定位会话目录，不承担登录鉴权。屏幕页在 <c>sandbox="allow-scripts"</c>（无 <c>allow-same-origin</c>）的 iframe 里运行，
/// 模型产出的 HTML 无法直接调用宿主接口。
/// </para>
/// </remarks>
public sealed class VisualCompanionController : Controller
{
    private const string HtmlContentType = "text/html; charset=utf-8";

    /// <summary>单个资源文件上限（字节）：mockup 里的图片/字体不该超过这个量级。</summary>
    private const long MaxAssetBytes = 25 * 1024 * 1024;

    /// <summary>
    /// 面板外壳页：顶栏 + 沙箱 iframe + 版本轮询与点击回写。
    /// </summary>
    /// <param name="token">面板令牌（<c>StartVisualCompanion</c> 返回的 url 里带）。</param>
    /// <returns>HTML 页面；令牌无效时 404。</returns>
    [HttpGet]
    public Task<ActionResult> Panel(string? token) => WebApi.RunGuardedAsync(async () =>
    {
        var panel = await FindOwnedPanelAsync(token).ConfigureAwait(false);
        return panel is null
            ? Missing()
            : Html(VisualCompanionPages.BuildPanelPage(panel.Token));
    }, ensureUser: false);

    /// <summary>
    /// 屏幕页：最新 HTML 文件（片段套外壳模板）并注入点击助手。
    /// </summary>
    /// <param name="token">面板令牌。</param>
    /// <returns>HTML 页面；还没有屏幕时返回等待页。</returns>
    [HttpGet]
    public Task<ActionResult> Screen(string? token) => WebApi.RunGuardedAsync(async () =>
    {
        var panel = await FindOwnedPanelAsync(token).ConfigureAwait(false);
        if (panel is null) return Missing();

        var path = Server.NewestScreen(panel);
        if (path is null) return Html(VisualCompanionPages.BuildWaitingPage());

        string raw;
        try
        {
            raw = System.IO.File.ReadAllText(path);
        }
        catch (IOException)
        {
            return Html(VisualCompanionPages.BuildWaitingPage());
        }
        catch (UnauthorizedAccessException)
        {
            return Html(VisualCompanionPages.BuildWaitingPage());
        }

        var html = VisualCompanionPages.BuildScreen(
            raw,
            VisualCompanionAssets.ReadText("frame-template.html"),
            VisualCompanionAssets.ReadText("helper.js"));
        return Html(html);
    }, ensureUser: false);

    /// <summary>
    /// 版本轮询：返回最新屏幕的版本串，前端据此决定是否刷新 iframe。
    /// </summary>
    /// <param name="token">面板令牌。</param>
    /// <returns>版本串、文件名与字节数；服务已停止时 404。</returns>
    [HttpGet]
    public Task<ActionResult> Version(string? token) => WebApi.RunGuardedAsync(async () =>
    {
        var panel = await FindOwnedPanelAsync(token).ConfigureAwait(false);
        if (panel is null) return WebApi.FailJson(404, "视觉伴侣未运行");

        var snapshot = Server.Snapshot(panel);
        return WebApi.OkJson(new
        {
            version = snapshot.Version,
            file = snapshot.FileName,
            bytes = snapshot.Bytes
        });
    }, ensureUser: false);

    /// <summary>
    /// 屏幕引用的本地资源（图片、字体、样式等）。
    /// </summary>
    /// <param name="token">面板令牌。</param>
    /// <param name="name">内容目录下的文件名单段（不接受路径分隔符）。</param>
    /// <returns>文件流；不存在或越界时 404。</returns>
    /// <remarks>
    /// 动作名必须是 <c>File</c> 才能映射到 <c>/visualcompanion/file</c>；
    /// 与 <see cref="Controller.File(string, string)"/> 同名但签名不同，故显式 <c>new</c>。
    /// </remarks>
    [HttpGet]
    public new Task<ActionResult> File(string? token, string? name) => WebApi.RunGuardedAsync(async () =>
    {
        var panel = await FindOwnedPanelAsync(token).ConfigureAwait(false);
        if (panel is null) return Missing();

        var path = ResolveContentFile(panel.ContentDirectory, name);
        if (path is null) return Missing();

        try
        {
            var file = new FileInfo(path);
            if (!file.Exists || file.Length > MaxAssetBytes) return Missing();

            WebApi.Response.Headers["Referrer-Policy"] = "no-referrer";
            return new FileResult(
                new MemoryStream(System.IO.File.ReadAllBytes(path)),
                VisualCompanionPages.ContentTypeFor(path),
                HttpStatusCode.OK);
        }
        catch (IOException)
        {
            return Missing();
        }
        catch (UnauthorizedAccessException)
        {
            return Missing();
        }
    }, ensureUser: false);

    /// <summary>
    /// 点击回写：把用户在画面上点选的选项追加到会话状态目录的 <c>events</c>。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="VisualCompanionChoiceRequest"/> JSON。</param>
    /// <returns>是否已记录；令牌无效或服务已停止时 404。</returns>
    [HttpPost]
    public Task<ActionResult> Choice(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<VisualCompanionChoiceRequest>(payload, out var request) || request is null)
        {
            return WebApi.FailJson(400, "选择内容格式不正确");
        }

        var panel = await FindOwnedPanelAsync(request.Token).ConfigureAwait(false);
        if (panel is null) return WebApi.FailJson(404, "视觉伴侣未运行");

        var line = AgentApiJson.Serialize(new
        {
            type = string.IsNullOrWhiteSpace(request.Type) ? "click" : request.Type,
            choice = request.Choice,
            text = request.Text,
            id = request.Id,
            timestamp = request.Timestamp ?? DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()
        });

        try
        {
            Server.AppendEvent(panel, line);
        }
        catch (IOException)
        {
            return WebApi.FailJson(500, "无法写入选择记录");
        }
        catch (UnauthorizedAccessException)
        {
            return WebApi.FailJson(500, "无法写入选择记录");
        }

        return WebApi.OkJson(new { recorded = true });
    }, ensureUser: false);

    /// <summary>当前进程的视觉伴侣实现（根容器单例，不建用户作用域）。</summary>
    private static WebVisualCompanionServer Server => WebApi.Runtime.GetRequiredSingleton<WebVisualCompanionServer>();

    /// <summary>按 token 查找面板并校验归属；不允许统一 404。</summary>
    private static async Task<VisualCompanionPanel?> FindOwnedPanelAsync(string? token)
    {
        var panel = Server.FindPanel(token);
        if (panel is null) return null;

        return CanAccessPanel(panel.OwnerUserId, WebApi.UserId, WebApi.IsBearerRequest)
            ? panel
            : null;
    }

    /// <summary>面板归属判定：宿主令牌/管理员放行；其余必须与创建者一致。</summary>
    /// <param name="ownerUserId">面板创建者。</param>
    /// <param name="viewerUserId">当前请求用户。</param>
    /// <param name="isBearer">是否宿主固定令牌。</param>
    /// <returns>允许访问返回 true。</returns>
    internal static bool CanAccessPanel(string? ownerUserId, string viewerUserId, bool isBearer)
    {
        if (isBearer)
        {
            return true;
        }

        return !string.IsNullOrWhiteSpace(ownerUserId)
            && string.Equals(ownerUserId, viewerUserId, StringComparison.Ordinal);
    }

    /// <summary>
    /// 把资源名解析为内容目录内的绝对路径。
    /// </summary>
    /// <param name="contentDirectory">内容目录绝对路径。</param>
    /// <param name="name">资源文件名（只接受单段，含分隔符或越界一律拒绝）。</param>
    /// <returns>可读文件路径；不存在或越界返回 null。</returns>
    internal static string? ResolveContentFile(string contentDirectory, string? name)
    {
        if (string.IsNullOrWhiteSpace(name)) return null;

        var requested = name.Trim();
        if (requested.Contains('/') || requested.Contains('\\')) return null;

        var fileName = Path.GetFileName(requested);
        if (fileName.Length == 0 || !string.Equals(fileName, requested, StringComparison.Ordinal)) return null;

        var root = Path.GetFullPath(contentDirectory);
        var path = Path.GetFullPath(Path.Combine(root, fileName));
        var prefix = root.EndsWith(Path.DirectorySeparatorChar)
            ? root
            : root + Path.DirectorySeparatorChar;
        if (!path.StartsWith(prefix, StringComparison.OrdinalIgnoreCase)) return null;

        return System.IO.File.Exists(path) ? path : null;
    }

    private static ActionResult Html(string html)
    {
        WebApi.Response.Headers["Referrer-Policy"] = "no-referrer";
        return new ContentResult(html, Encoding.UTF8, HtmlContentType) { Status = HttpStatusCode.OK };
    }

    private static ActionResult Missing()
        => new ContentResult("not found", Encoding.UTF8, WebFileKinds.TextContentType) { Status = HttpStatusCode.NotFound };
}