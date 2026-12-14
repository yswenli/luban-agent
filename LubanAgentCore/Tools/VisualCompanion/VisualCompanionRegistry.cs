/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Tools.VisualCompanion
*文件名：VisualCompanionRegistry
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/1
*描述：视觉伴侣服务进程注册表——按会话拉起 node 服务、复用、终止与统一清理
*
*****************************************************************************/

namespace LubanAgentCore.Tools.VisualCompanion;

using System.Diagnostics;
using System.Text;
using System.Text.Json;

/// <summary>
/// 视觉伴侣服务信息（同时是启动与状态工具的返回载荷）。
/// </summary>
/// <param name="Url">浏览器访问地址。</param>
/// <param name="Port">服务端口。</param>
/// <param name="ScreenDirectory">HTML 屏幕文件目录（写新文件即推送到浏览器）。</param>
/// <param name="StateDirectory">状态目录（<c>server-info</c>、<c>events</c> 等）。</param>
/// <param name="Pid">node 进程 ID；面板由宿主自身端口提供时为 null。</param>
/// <param name="StartedAt">启动时刻（UTC）。</param>
public sealed record VisualCompanionInfo(
    string Url,
    int Port,
    string ScreenDirectory,
    string StateDirectory,
    int? Pid,
    DateTimeOffset StartedAt);

/// <summary>
/// 视觉伴侣服务注册表（进程级单例）。
/// <para>
/// 服务进程与工具调用解耦：<c>StartVisualCompanion</c> 只负责拉起并回传连接信息，
/// 进程存活到 <c>StopVisualCompanion</c>、自身空闲超时（30 分钟）或宿主退出。
/// 同一会话重复启动直接返回既有实例，避免端口与目录泄漏。
/// </para>
/// </summary>
public sealed class VisualCompanionRegistry : IVisualCompanionServer, IDisposable
{
    private const string ServerInfoFileName = "server-info";
    private const string ServerStoppedFileName = "server-stopped";

    private static readonly string[] AssetFileNames = ["server.cjs", "frame-template.html", "helper.js"];
    private const string AssetResourcePrefix = "LubanAgentCore.Tools.VisualCompanion.Assets.";

    private readonly object _gate = new();
    private readonly Dictionary<string, VisualCompanionInstance> _instances = new(StringComparer.Ordinal);
    private readonly ConcurrentDictionary<string, SemaphoreSlim> _startGates = new(StringComparer.Ordinal);
    private readonly VisualCompanionOptions _options;
    private bool _disposed;

    /// <summary>
    /// 创建视觉伴侣注册表。
    /// </summary>
    /// <param name="options">视觉伴侣配置。</param>
    public VisualCompanionRegistry(VisualCompanionOptions options)
    {
        _options = options;
    }

    /// <summary>
    /// 在当前系统上定位 node 可执行文件。
    /// </summary>
    /// <param name="configured">显式配置路径；为空时自动探测。</param>
    /// <returns>可执行文件绝对路径；找不到返回 null。</returns>
    public static string? ResolveNodeExecutable(string? configured = null)
    {
        if (!string.IsNullOrWhiteSpace(configured))
        {
            return File.Exists(configured) ? configured : null;
        }

        var fromEnvironment = Environment.GetEnvironmentVariable("LUBAN_NODE_PATH");
        if (!string.IsNullOrWhiteSpace(fromEnvironment) && File.Exists(fromEnvironment))
        {
            return fromEnvironment;
        }

        var executableNames = OperatingSystem.IsWindows()
            ? new[] { "node.exe" }
            : new[] { "node" };

        var pathVariable = Environment.GetEnvironmentVariable("PATH") ?? string.Empty;
        foreach (var directory in pathVariable.Split(Path.PathSeparator, StringSplitOptions.RemoveEmptyEntries))
        {
            foreach (var name in executableNames)
            {
                try
                {
                    var candidate = Path.Combine(directory.Trim(), name);
                    if (File.Exists(candidate)) return candidate;
                }
                catch
                {
                    // 非法 PATH 片段直接跳过
                }
            }
        }

        if (OperatingSystem.IsWindows())
        {
            foreach (var root in new[]
                     {
                         Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),
                         Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),
                         Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData)
                     })
            {
                if (string.IsNullOrWhiteSpace(root)) continue;
                var candidate = Path.Combine(root, "nodejs", "node.exe");
                if (File.Exists(candidate)) return candidate;
            }
        }

        return null;
    }

    /// <inheritdoc />
    public bool IsAvailable => ResolveNodeExecutable(_options.NodePath) is not null;

    /// <summary>
    /// 启动（或复用）指定会话的视觉伴侣服务。
    /// </summary>
    /// <param name="sessionKey">会话键（用于隔离实例）。</param>
    /// <param name="assetDirectory">释放服务脚本的目录（通常为会话临时目录）。</param>
    /// <param name="brainstormDirectory">服务的内容与状态目录（<c>content/</c>、<c>state/</c> 在其下创建）。</param>
    /// <param name="cancellationToken">取消令牌；取消会终止本次启动（用户在状态条上停止该工具）。</param>
    /// <returns>服务信息与是否为复用既有实例。</returns>
    /// <exception cref="InvalidOperationException">宿主退出中、未找到 node、或服务启动失败（消息可直接回传模型）。</exception>
    /// <remarks>
    /// 等 <c>server-info</c> 落盘的轮询在<b>全局锁外</b>执行：这个等待最长可达
    /// <see cref="VisualCompanionOptions.StartTimeoutSeconds"/> × <see cref="VisualCompanionOptions.StartAttempts"/>，
    /// 持全局锁会把其它会话的 <see cref="Stop"/> / <see cref="Get"/> 一起拖住。
    /// 同一会话的并发启动用独立的会话级闸门串行化，不同会话互不阻塞。
    /// </remarks>
    public async Task<(VisualCompanionInfo Info, bool Reused)> StartAsync(
        string sessionKey, string assetDirectory, string brainstormDirectory,
        CancellationToken cancellationToken = default, string? ownerUserId = null)
    {
        if (string.IsNullOrWhiteSpace(sessionKey)) sessionKey = "(default)";
        if (string.IsNullOrWhiteSpace(assetDirectory) || string.IsNullOrWhiteSpace(brainstormDirectory))
        {
            throw new InvalidOperationException("无法确定视觉伴侣的工作目录（会话上下文缺失）。");
        }

        var gate = _startGates.GetOrAdd(sessionKey, _ => new SemaphoreSlim(1, 1));
        await gate.WaitAsync(cancellationToken).ConfigureAwait(false);
        try
        {
            string nodePath;
            string scriptDirectory;
            string contentDirectory;
            string stateDirectory;

            lock (_gate)
            {
                if (_disposed)
                {
                    throw new InvalidOperationException("宿主正在退出，无法启动视觉伴侣。");
                }

                if (_instances.TryGetValue(sessionKey, out var existing))
                {
                    if (existing.IsRunning) return (existing.Info, true);

                    // 进程已自行退出：清掉旧实例后重新拉起
                    _instances.Remove(sessionKey);
                    existing.Dispose();
                }

                nodePath = ResolveNodeExecutable(_options.NodePath)
                    ?? throw new InvalidOperationException(
                        "未找到 node 可执行文件。请安装 Node.js，或在 LuBanAgent:VisualCompanion:NodePath 指定路径。");

                scriptDirectory = Path.Combine(assetDirectory, "visual-companion", "scripts");
                ReleaseAssets(scriptDirectory);

                contentDirectory = Path.Combine(brainstormDirectory, "content");
                stateDirectory = Path.Combine(brainstormDirectory, "state");
                Directory.CreateDirectory(contentDirectory);
                Directory.CreateDirectory(stateDirectory);

                // 上次非优雅退出会留下 server-info：先清掉，避免误读旧端口
                TryDelete(Path.Combine(stateDirectory, ServerInfoFileName));
                TryDelete(Path.Combine(stateDirectory, ServerStoppedFileName));
            }

            var attempts = Math.Max(1, _options.StartAttempts);
            string? lastError = null;
            for (var attempt = 1; attempt <= attempts; attempt++)
            {
                cancellationToken.ThrowIfCancellationRequested();

                var instance = Spawn(nodePath, scriptDirectory, brainstormDirectory);
                try
                {
                    var info = await WaitForServerAsync(
                            instance, contentDirectory, stateDirectory, cancellationToken)
                        .ConfigureAwait(false);
                    instance.Info = info;

                    var registered = false;
                    lock (_gate)
                    {
                        if (!_disposed)
                        {
                            _instances[sessionKey] = instance;
                            registered = true;
                        }
                    }

                    if (!registered)
                    {
                        // 等待期间宿主开始退出：不登记、不留孤儿进程
                        instance.Dispose();
                        throw new InvalidOperationException("宿主正在退出，无法启动视觉伴侣。");
                    }

                    Logger.Info($"视觉伴侣已启动: {info.Url} pid={info.Pid} 会话={sessionKey}");
                    return (info, false);
                }
                catch (OperationCanceledException)
                {
                    // 用户停止该工具：终止刚拉起的进程，不再重试
                    instance.Dispose();
                    throw;
                }
                catch (InvalidOperationException ex)
                {
                    lastError = ex.Message;
                    instance.Dispose();
                    TryDelete(Path.Combine(stateDirectory, ServerInfoFileName));
                    Logger.Warn($"视觉伴侣启动失败（第 {attempt} 次）: {ex.Message}");
                }
            }

            throw new InvalidOperationException(lastError ?? "视觉伴侣启动失败。");
        }
        finally
        {
            gate.Release();
        }
    }

    /// <summary>
    /// 终止指定会话的视觉伴侣服务。
    /// </summary>
    /// <param name="sessionKey">会话键。</param>
    /// <returns>被终止的实例信息；没有运行中的实例时返回 null。</returns>
    public VisualCompanionInfo? Stop(string sessionKey)
    {
        if (string.IsNullOrWhiteSpace(sessionKey)) sessionKey = "(default)";

        lock (_gate)
        {
            if (!_instances.Remove(sessionKey, out var instance)) return null;
            var info = instance.Info;
            instance.Dispose();
            Logger.Info($"视觉伴侣已终止: 会话={sessionKey}");
            return info;
        }
    }

    /// <summary>
    /// 查询指定会话的视觉伴侣服务。
    /// </summary>
    /// <param name="sessionKey">会话键。</param>
    /// <returns>运行中的实例信息；未运行返回 null。</returns>
    public VisualCompanionInfo? Get(string sessionKey)
    {
        if (string.IsNullOrWhiteSpace(sessionKey)) sessionKey = "(default)";

        lock (_gate)
        {
            return _instances.TryGetValue(sessionKey, out var instance) && instance.IsRunning
                ? instance.Info
                : null;
        }
    }

    private VisualCompanionInstance Spawn(string nodePath, string scriptDirectory, string brainstormDirectory)
    {
        var startInfo = new ProcessStartInfo
        {
            FileName = nodePath,
            WorkingDirectory = scriptDirectory,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            RedirectStandardInput = false,
            UseShellExecute = false,
            CreateNoWindow = true,
            StandardOutputEncoding = Encoding.UTF8,
            StandardErrorEncoding = Encoding.UTF8
        };
        startInfo.ArgumentList.Add("server.cjs");
        startInfo.Environment["BRAINSTORM_DIR"] = brainstormDirectory;
        startInfo.Environment["BRAINSTORM_HOST"] = _options.BindHost;
        startInfo.Environment["BRAINSTORM_URL_HOST"] = _options.UrlHost;
        // 宿主退出后服务应在 60 秒内自行退出，避免留下孤儿进程
        startInfo.Environment["BRAINSTORM_OWNER_PID"] = Environment.ProcessId.ToString();

        var process = new Process { StartInfo = startInfo };
        try
        {
            process.Start();
        }
        catch (Exception ex)
        {
            process.Dispose();
            throw new InvalidOperationException($"视觉伴侣服务启动失败：{ex.Message}");
        }

        var diagnostics = new StringBuilder();
        var instance = new VisualCompanionInstance(process, diagnostics);
        _ = PumpAsync(process.StandardOutput, diagnostics, "out");
        _ = PumpAsync(process.StandardError, diagnostics, "err");
        return instance;
    }

    private async Task<VisualCompanionInfo> WaitForServerAsync(
        VisualCompanionInstance instance, string contentDirectory, string stateDirectory,
        CancellationToken cancellationToken)
    {
        var infoPath = Path.Combine(stateDirectory, ServerInfoFileName);
        var timeout = TimeSpan.FromSeconds(Math.Max(3, _options.StartTimeoutSeconds));
        var deadline = DateTimeOffset.UtcNow + timeout;

        while (DateTimeOffset.UtcNow < deadline)
        {
            cancellationToken.ThrowIfCancellationRequested();

            if (!instance.IsRunning)
            {
                throw new InvalidOperationException(
                    $"视觉伴侣服务启动后立即退出（exitCode={instance.ExitCode?.ToString() ?? "?"}）。{instance.DescribeDiagnostics()}");
            }

            var json = TryReadAllText(infoPath);
            if (json is not null)
            {
                if (TryParseInfo(json, contentDirectory, stateDirectory, instance.Pid, out var info))
                {
                    if (_options.OpenBrowser) TryOpenBrowser(info!.Url);
                    return info;
                }
            }

            await Task.Delay(100, cancellationToken).ConfigureAwait(false);
        }

        throw new InvalidOperationException(
            $"视觉伴侣服务在 {timeout.TotalSeconds:F0} 秒内未就绪。{instance.DescribeDiagnostics()}");
    }

    private static bool TryParseInfo(
        string json, string contentDirectory, string stateDirectory, int pid, out VisualCompanionInfo info)
    {
        info = null!;
        try
        {
            using var document = JsonDocument.Parse(json);
            var root = document.RootElement;

            var url = root.TryGetProperty("url", out var urlElement) ? urlElement.GetString() : null;
            var port = root.TryGetProperty("port", out var portElement) && portElement.TryGetInt32(out var parsedPort)
                ? parsedPort
                : 0;

            if (string.IsNullOrWhiteSpace(url) || port <= 0) return false;

            var screen = root.TryGetProperty("screen_dir", out var screenElement)
                ? screenElement.GetString()
                : null;
            var state = root.TryGetProperty("state_dir", out var stateElement)
                ? stateElement.GetString()
                : null;

            info = new VisualCompanionInfo(
                url!,
                port,
                string.IsNullOrWhiteSpace(screen) ? contentDirectory : screen!,
                string.IsNullOrWhiteSpace(state) ? stateDirectory : state!,
                pid,
                DateTimeOffset.UtcNow);
            return true;
        }
        catch (JsonException)
        {
            // 文件还在写入：下一轮再读
            return false;
        }
    }

    private static string? TryReadAllText(string path)
    {
        try
        {
            return File.Exists(path) ? File.ReadAllText(path) : null;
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

    private static void ReleaseAssets(string scriptDirectory)
    {
        Directory.CreateDirectory(scriptDirectory);
        var assembly = typeof(VisualCompanionRegistry).Assembly;

        foreach (var fileName in AssetFileNames)
        {
            var target = Path.Combine(scriptDirectory, fileName);
            var resourceName = AssetResourcePrefix + fileName;
            using var stream = assembly.GetManifestResourceStream(resourceName);
            if (stream is null)
            {
                throw new InvalidOperationException($"视觉伴侣资源缺失：{fileName}");
            }

            using var buffer = new MemoryStream();
            stream.CopyTo(buffer);
            var bytes = buffer.ToArray();

            // 内容一致时不重写（进程可能正持有该文件）；仅比长度会在等长改动时留下旧脚本
            try
            {
                if (File.Exists(target) && File.ReadAllBytes(target).AsSpan().SequenceEqual(bytes)) continue;
            }
            catch (IOException)
            {
                continue;
            }
            catch (UnauthorizedAccessException)
            {
                continue;
            }

            File.WriteAllBytes(target, bytes);
        }
    }

    private static async Task PumpAsync(StreamReader reader, StringBuilder diagnostics, string channel)
    {
        var chunk = new char[2048];
        try
        {
            while (true)
            {
                var read = await reader.ReadAsync(chunk, 0, chunk.Length).ConfigureAwait(false);
                if (read <= 0) break;

                lock (diagnostics)
                {
                    if (diagnostics.Length > 8192) diagnostics.Remove(0, diagnostics.Length - 8192);
                    diagnostics.Append('[').Append(channel).Append("] ")
                        .Append(chunk, 0, read).Append('\n');
                }
            }
        }
        catch
        {
            // 进程被终止时读取结束，无需报告
        }
    }

    private static void TryOpenBrowser(string url)
    {
        try
        {
            var startInfo = OperatingSystem.IsWindows()
                ? new ProcessStartInfo(url) { UseShellExecute = true }
                : new ProcessStartInfo("xdg-open") { ArgumentList = { url }, UseShellExecute = false };
            using var process = Process.Start(startInfo);
        }
        catch (Exception ex)
        {
            Logger.Warn($"视觉伴侣自动打开浏览器失败（{url}）：{ex.Message}");
        }
    }

    private static void TryDelete(string path)
    {
        try
        {
            if (File.Exists(path)) File.Delete(path);
        }
        catch
        {
            // 文件被占用时忽略
        }
    }

    /// <summary>宿主退出时终止所有视觉伴侣服务。</summary>
    public void Dispose()
    {
        VisualCompanionInstance[] instances;
        lock (_gate)
        {
            if (_disposed) return;
            _disposed = true;
            instances = _instances.Values.ToArray();
            _instances.Clear();
        }

        foreach (var instance in instances)
        {
            try { instance.Dispose(); } catch { }
        }

        // 会话闸门不在这里释放：Dispose 可能发生在某个 StartAsync 仍持有闸门时，
        // 释放后它的 finally 里的 Release 会抛 ObjectDisposedException，盖掉真正的启动结果。
        // SemaphoreSlim 不持有 OS 句柄（未用 AvailableWaitHandle 时），随注册表一起被回收即可。
        _startGates.Clear();
    }

    /// <summary>单个会话的服务进程与诊断输出。</summary>
    private sealed class VisualCompanionInstance : IDisposable
    {
        private readonly Process _process;

        public VisualCompanionInstance(Process process, StringBuilder diagnostics)
        {
            _process = process;
            Diagnostics = diagnostics;
            // 先占位，实际信息在服务就绪后由 WaitForServer 回填
            Info = new VisualCompanionInfo(string.Empty, 0, string.Empty, string.Empty, process.Id, DateTimeOffset.UtcNow);
        }

        public StringBuilder Diagnostics { get; }

        public VisualCompanionInfo Info { get; set; }

        public int Pid => _process.Id;

        public int? ExitCode
        {
            get
            {
                try
                {
                    return _process.HasExited ? _process.ExitCode : null;
                }
                catch
                {
                    return null;
                }
            }
        }

        public bool IsRunning
        {
            get
            {
                try
                {
                    return !_process.HasExited;
                }
                catch
                {
                    return false;
                }
            }
        }

        public string DescribeDiagnostics()
        {
            lock (Diagnostics)
            {
                var text = Diagnostics.ToString().Trim();
                return string.IsNullOrEmpty(text) ? "（无输出）" : $"服务输出：{text}";
            }
        }

        public void Dispose()
        {
            try
            {
                if (!_process.HasExited) _process.Kill(entireProcessTree: true);
            }
            catch
            {
                // 已退出或无权限
            }

            try
            {
                if (!_process.HasExited) _process.WaitForExit(3000);
            }
            catch
            {
                // 忽略
            }

            try { _process.Dispose(); } catch { }
        }
    }
}