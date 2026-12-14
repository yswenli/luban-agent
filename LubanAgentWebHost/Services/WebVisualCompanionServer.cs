/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebVisualCompanionServer
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/1
*描述：视觉伴侣的 Web 宿主实现——复用宿主端口出面板，不拉起本地 node 进程
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 视觉伴侣的 Web 宿主实现（进程级单例）。
/// </summary>
/// <remarks>
/// <para>
/// 与 node 实现（<c>VisualCompanionRegistry</c>）的差别只在外壳：这里不拉进程、不占端口，
/// 只登记「会话键 → 目录 + 面板令牌」，面板页由 <c>VisualCompanionController</c> 经宿主自身
/// HTTP 端口提供。服务器部署时返回的 url 就是用户此刻访问宿主用的地址，不会是服务器上的
/// <c>localhost</c>。
/// </para>
/// <para>
/// 面板令牌只用于把请求映射回某个会话的目录，不承担鉴权：全站访问门禁照常要求登录，
/// 面板页、屏幕页与点击回写都在登录态下访问。
/// </para>
/// </remarks>
public sealed class WebVisualCompanionServer : IVisualCompanionServer
{
    /// <summary>屏幕目录名（相对 brainstorm 目录）。</summary>
    private const string ContentFolderName = "content";

    /// <summary>状态目录名（相对 brainstorm 目录）。</summary>
    private const string StateFolderName = "state";

    /// <summary>用户点击事件文件名（位于状态目录）。</summary>
    internal const string EventsFileName = "events";

    /// <summary>面板服务停止标记文件名（位于状态目录，与 node 实现同名）。</summary>
    internal const string StoppedFileName = "server-stopped";

    private readonly object _gate = new();
    private readonly Dictionary<string, VisualCompanionPanel> _bySessionKey = new(StringComparer.Ordinal);
    private readonly Dictionary<string, VisualCompanionPanel> _byToken = new(StringComparer.Ordinal);
    private readonly Func<string?> _baseAddressProvider;

    /// <summary>
    /// 创建 Web 宿主实现：面板地址取当前回合的宿主基地址，缺失时回落到局域网入口地址。
    /// </summary>
    public WebVisualCompanionServer() : this(ResolveBaseAddress)
    {
    }

    /// <summary>
    /// 创建 Web 宿主实现并指定地址来源（单测用）。
    /// </summary>
    /// <param name="baseAddressProvider">返回形如 <c>http://192.168.3.215:18080</c> 的基地址；无可用地址时返回 null。</param>
    internal WebVisualCompanionServer(Func<string?> baseAddressProvider)
        => _baseAddressProvider = baseAddressProvider ?? throw new ArgumentNullException(nameof(baseAddressProvider));

    /// <inheritdoc />
    /// <remarks>Web 宿主始终可用：面板是宿主自身的页面，不依赖 Node.js。</remarks>
    public bool IsAvailable => true;

    /// <inheritdoc />
    public Task<(VisualCompanionInfo Info, bool Reused)> StartAsync(
        string sessionKey, string assetDirectory, string brainstormDirectory,
        CancellationToken cancellationToken = default, string? ownerUserId = null)
    {
        if (string.IsNullOrWhiteSpace(sessionKey)) sessionKey = "(default)";
        if (string.IsNullOrWhiteSpace(brainstormDirectory))
        {
            throw new InvalidOperationException("无法确定视觉伴侣的工作目录（会话上下文缺失）。");
        }

        cancellationToken.ThrowIfCancellationRequested();

        var rootDirectory = Path.GetFullPath(brainstormDirectory);
        var contentDirectory = Path.Combine(rootDirectory, ContentFolderName);
        var stateDirectory = Path.Combine(rootDirectory, StateFolderName);

        lock (_gate)
        {
            if (_bySessionKey.TryGetValue(sessionKey, out var existing))
            {
                // 用户可能换了访问地址（局域网 IP / 反代域名）：复用实例但按当前地址刷新 url
                var refreshed = existing.Info with { Url = BuildPanelUrl(existing.Token, existing.Info.Port) };
                existing.Info = refreshed;
                return Task.FromResult<(VisualCompanionInfo, bool)>((refreshed, true));
            }

            Directory.CreateDirectory(contentDirectory);
            Directory.CreateDirectory(stateDirectory);

            var port = ResolvePort();
            var token = WebHostAccess.CreateToken();
            var startedAt = DateTimeOffset.UtcNow;
            var info = new VisualCompanionInfo(
                BuildPanelUrl(token, port),
                port,
                contentDirectory,
                stateDirectory,
                Pid: null,
                startedAt);

            var panel = new VisualCompanionPanel(token, rootDirectory, contentDirectory, stateDirectory, info)
            {
                SessionKey = sessionKey,
                OwnerUserId = ownerUserId,
                LastScreenName = FindNewestScreenName(contentDirectory)
            };

            _bySessionKey[sessionKey] = panel;
            _byToken[token] = panel;

            Logger.Info($"视觉伴侣（Web 面板）已就绪: {info.Url} 会话={sessionKey}");
            return Task.FromResult<(VisualCompanionInfo, bool)>((info, false));
        }
    }

    /// <inheritdoc />
    public VisualCompanionInfo? Stop(string sessionKey)
    {
        if (string.IsNullOrWhiteSpace(sessionKey)) sessionKey = "(default)";

        lock (_gate)
        {
            if (!_bySessionKey.Remove(sessionKey, out var panel)) return null;
            _byToken.Remove(panel.Token);
            TryWriteStopped(panel.StateDirectory);
            Logger.Info($"视觉伴侣（Web 面板）已终止: 会话={sessionKey}");
            return panel.Info;
        }
    }

    /// <inheritdoc />
    public VisualCompanionInfo? Get(string sessionKey)
    {
        if (string.IsNullOrWhiteSpace(sessionKey)) sessionKey = "(default)";

        lock (_gate)
        {
            return _bySessionKey.TryGetValue(sessionKey, out var panel) ? panel.Info : null;
        }
    }

    /// <summary>
    /// 按面板令牌查找实例（供控制器路由请求）。
    /// </summary>
    /// <param name="token">面板令牌（url 里的 <c>token</c> 参数）。</param>
    /// <returns>运行中的面板；令牌无效或服务已停止返回 null。</returns>
    internal VisualCompanionPanel? FindPanel(string? token)
    {
        if (string.IsNullOrWhiteSpace(token)) return null;

        lock (_gate)
        {
            return _byToken.TryGetValue(token.Trim(), out var panel) ? panel : null;
        }
    }

    /// <summary>
    /// 取当前最新屏幕文件，并在屏幕切换时清空上一屏的点击事件。
    /// </summary>
    /// <param name="panel">面板实例。</param>
    /// <returns>最新 HTML 文件的绝对路径；没有任何屏幕返回 null。</returns>
    internal string? NewestScreen(VisualCompanionPanel panel)
    {
        var path = FindNewestScreen(panel.ContentDirectory);
        if (path is null) return null;

        var name = Path.GetFileName(path);
        lock (panel.Sync)
        {
            if (string.Equals(panel.LastScreenName, name, StringComparison.OrdinalIgnoreCase))
            {
                return path;
            }

            panel.LastScreenName = name;
            // 新屏幕意味着上一屏的选择已过期：与 node 实现一致，清空事件文件
            TryDelete(panel.EventsPath);
        }

        return path;
    }

    /// <summary>
    /// 取版本快照（前端轮询据此决定是否刷新屏幕页）。
    /// </summary>
    /// <param name="panel">面板实例。</param>
    /// <returns>版本串、文件名与字节数；没有屏幕时版本为 <c>empty</c>。</returns>
    internal VisualCompanionSnapshot Snapshot(VisualCompanionPanel panel)
    {
        var path = NewestScreen(panel);
        if (path is null) return new VisualCompanionSnapshot("empty", null, 0);

        var file = new FileInfo(path);
        return new VisualCompanionSnapshot(
            $"{file.Name}:{file.LastWriteTimeUtc.Ticks}",
            file.Name,
            file.Exists ? file.Length : 0);
    }

    /// <summary>
    /// 追加一条用户交互事件（一行 JSON，与 node 实现同格式）。
    /// </summary>
    /// <param name="panel">面板实例。</param>
    /// <param name="jsonLine">已序列化的事件 JSON（不含换行）。</param>
    internal void AppendEvent(VisualCompanionPanel panel, string jsonLine)
    {
        lock (panel.Sync)
        {
            Directory.CreateDirectory(panel.StateDirectory);
            File.AppendAllText(panel.EventsPath, jsonLine + "\n", new UTF8Encoding(false));
        }
    }

    /// <summary>
    /// 取当前回合的宿主基地址；回合作用域缺失时回落到局域网入口地址。
    /// </summary>
    private static string? ResolveBaseAddress()
    {
        var scoped = WebFileLinkScope.CurrentBaseAddress;
        if (!string.IsNullOrWhiteSpace(scoped)) return scoped.Trim();

        var runtime = AgentWebRuntime.Current;
        if (runtime is null) return null;

        return WebHostAccess.BuildBaseAddress(
            WebHostAccess.GetPreferredLanHost(),
            runtime.Settings.Port,
            runtime.Settings.UseHttps);
    }

    private int ResolvePort()
    {
        if (Uri.TryCreate(_baseAddressProvider(), UriKind.Absolute, out var address) && address.Port > 0)
        {
            return address.Port;
        }

        return AgentWebRuntime.Current?.Settings.Port ?? 0;
    }

    private string BuildPanelUrl(string token, int port)
    {
        var baseAddress = _baseAddressProvider()?.Trim().TrimEnd('/');
        if (string.IsNullOrWhiteSpace(baseAddress))
        {
            baseAddress = port > 0 ? $"http://127.0.0.1:{port}" : "http://127.0.0.1";
        }

        return $"{baseAddress}/visualcompanion/panel?token={Uri.EscapeDataString(token)}";
    }

    private static string? FindNewestScreenName(string contentDirectory)
        => FindNewestScreen(contentDirectory) is { } path ? Path.GetFileName(path) : null;

    private static string? FindNewestScreen(string contentDirectory)
    {
        try
        {
            if (!Directory.Exists(contentDirectory)) return null;

            FileInfo? newest = null;
            foreach (var path in Directory.EnumerateFiles(contentDirectory, "*.html", SearchOption.TopDirectoryOnly))
            {
                var candidate = new FileInfo(path);
                if (newest is null
                    || candidate.LastWriteTimeUtc > newest.LastWriteTimeUtc
                    || (candidate.LastWriteTimeUtc == newest.LastWriteTimeUtc
                        && string.CompareOrdinal(candidate.Name, newest.Name) > 0))
                {
                    newest = candidate;
                }
            }

            return newest?.FullName;
        }
        catch (IOException)
        {
            return null;
        }
        catch (UnauthorizedAccessException)
        {
            return null;
        }
    }

    private static void TryWriteStopped(string stateDirectory)
    {
        try
        {
            Directory.CreateDirectory(stateDirectory);
            var payload = AgentApiJson.Serialize(new
            {
                reason = "stopped",
                timestamp = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()
            });
            File.WriteAllText(
                Path.Combine(stateDirectory, StoppedFileName),
                payload + "\n",
                new UTF8Encoding(false));
        }
        catch (IOException)
        {
            // 目录被删/被占用时不影响停止结果
        }
        catch (UnauthorizedAccessException)
        {
            // 同上
        }
    }

    private static void TryDelete(string path)
    {
        try
        {
            if (File.Exists(path)) File.Delete(path);
        }
        catch (IOException)
        {
            // 文件被占用时忽略
        }
        catch (UnauthorizedAccessException)
        {
            // 无权限时忽略
        }
    }
}

/// <summary>
/// 一个运行中的视觉伴侣面板（Web 宿主实现）。
/// </summary>
internal sealed class VisualCompanionPanel
{
    /// <summary>创建面板实例。</summary>
    public VisualCompanionPanel(
        string token, string rootDirectory, string contentDirectory, string stateDirectory,
        VisualCompanionInfo info)
    {
        Token = token;
        RootDirectory = rootDirectory;
        ContentDirectory = contentDirectory;
        StateDirectory = stateDirectory;
        Info = info;
    }

    /// <summary>面板令牌（url 查询参数，映射请求到本实例）。</summary>
    public string Token { get; }

    /// <summary>内容与状态目录的父目录。</summary>
    public string RootDirectory { get; }

    /// <summary>创建该面板的会话键（真实会话 ID 或回退键）。</summary>
    public string SessionKey { get; set; } = "";

    /// <summary>面板创建者用户；Web 端归属校验用，CLI/Codex 可为空。</summary>
    public string? OwnerUserId { get; set; }

    /// <summary>屏幕 HTML 目录。</summary>
    public string ContentDirectory { get; }

    /// <summary>状态目录（<c>events</c>、<c>server-stopped</c>）。</summary>
    public string StateDirectory { get; }

    /// <summary>用户在浏览器上的点击事件文件路径。</summary>
    public string EventsPath => Path.Combine(StateDirectory, WebVisualCompanionServer.EventsFileName);

    /// <summary>对外连接信息（复用时按当前访问地址刷新 url）。</summary>
    public VisualCompanionInfo Info { get; set; }

    /// <summary>最近一次对外提供的屏幕文件名；用于识别「新屏幕」并清空上一屏事件。</summary>
    public string? LastScreenName { get; set; }

    /// <summary>版本/事件读写的实例级互斥（避免轮询与点击互相踩）。</summary>
    public object Sync { get; } = new();
}

/// <summary>
/// 屏幕版本快照。
/// </summary>
/// <param name="Version">版本串（文件名 + 修改时间）。</param>
/// <param name="FileName">屏幕文件名；没有屏幕为 null。</param>
/// <param name="Bytes">文件字节数。</param>
internal sealed record VisualCompanionSnapshot(string Version, string? FileName, long Bytes);