/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：RuntimeEnvironmentService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/19
*描述：个人中心运行环境检测与安装任务编排
*
*****************************************************************************/

#nullable enable

using System.Text.RegularExpressions;

using LuBan.AIAgent.Infrastructure;
using Microsoft.ML.OnnxRuntime;

namespace LubanAgentWebHost.Services;

/// <summary>
/// 运行环境检测与安装。
/// </summary>
/// <remarks>
/// 检测接口必须无副作用：不下载驱动、不下载浏览器、不下载模型；安装动作只能由管理员显式触发。
/// 任务状态只保存在内存，宿主重启后由前端重新检测。
/// </remarks>
public sealed class RuntimeEnvironmentService
{
    private const string ComponentDriver = "playwright-driver";
    private const string ComponentBrowser = "playwright-browser";
    private const string ComponentModel = "embedding-model";
    private static readonly HashSet<string> InstallableComponents =
        new(StringComparer.OrdinalIgnoreCase) { ComponentDriver, ComponentBrowser, ComponentModel };

    private static readonly TimeSpan JobTtl = TimeSpan.FromMinutes(30);
    private const int MaxJobs = 20;

    private readonly IConfiguration _configuration;
    private readonly object _gate = new();
    private readonly Dictionary<string, InstallJob> _jobs = new(StringComparer.Ordinal);
    private InstallJob? _active;

    /// <summary>创建运行环境服务。</summary>
    public RuntimeEnvironmentService(IConfiguration configuration) => _configuration = configuration;

    /// <summary>
    /// 执行一次只读检测。
    /// </summary>
    /// <param name="cancellationToken">取消令牌。</param>
    /// <returns>检测报告。</returns>
    public async Task<EnvironmentReportDto> CheckAsync(CancellationToken cancellationToken = default)
    {
        var checks = new[]
        {
            CheckHostAsync(),
            CheckSqliteAsync(),
            CheckOnnxAsync(),
            CheckModelAsync(),
            CheckPlaywrightDriverAsync(),
            CheckPlaywrightBrowserAsync(),
            CheckPythonAsync(cancellationToken),
            CheckGitAsync(cancellationToken),
            CheckDiskAsync()
        };

        var items = await Task.WhenAll(checks).ConfigureAwait(false);
        var summary = new EnvironmentSummaryDto(
            items.Length,
            items.Count(item => item.Status == "ok"),
            items.Count(item => item.Status == "warn"),
            items.Count(item => item.Status == "missing"),
            items.Count(item => item.Status == "error"),
            items.Count(item => item.Status == "disabled"));

        return new EnvironmentReportDto(
            HostRuntimeInfo.HostVersion,
            RuntimeInformation.OSDescription,
            RuntimeInformation.ProcessArchitecture.ToString(),
            DateTime.Now,
            items,
            summary);
    }

    /// <summary>
    /// 启动一个安装任务。
    /// </summary>
    /// <param name="component">组件标识。</param>
    /// <returns>启动结果；已有任务运行时返回当前任务。</returns>
    public EnvironmentInstallStartResult StartInstall(string component)
    {
        var normalized = (component ?? string.Empty).Trim().ToLowerInvariant();
        if (!InstallableComponents.Contains(normalized))
        {
            return new EnvironmentInstallStartResult(false, null, null, "unknown-component");
        }

        lock (_gate)
        {
            CleanupLocked();
            if (_active is { IsFinished: false } active)
            {
                return new EnvironmentInstallStartResult(false, null, active.ToDto(), "busy");
            }

            var job = new InstallJob(normalized, Localizer.Locale);
            _jobs[job.JobId] = job;
            _active = job;
            _ = Task.Run(() => RunInstallAsync(job));
            return new EnvironmentInstallStartResult(true, job.ToDto(), null, null);
        }
    }

    /// <summary>读取安装任务状态。</summary>
    /// <param name="jobId">任务标识。</param>
    /// <returns>任务状态；不存在时为 null。</returns>
    public EnvironmentJobDto? GetJob(string? jobId)
    {
        if (string.IsNullOrWhiteSpace(jobId)) return null;
        lock (_gate)
        {
            CleanupLocked();
            return _jobs.TryGetValue(jobId, out var job) ? job.ToDto() : null;
        }
    }

    /// <summary>取消安装任务。</summary>
    /// <param name="jobId">任务标识。</param>
    /// <returns>是否发出取消。</returns>
    public bool Cancel(string? jobId)
    {
        if (string.IsNullOrWhiteSpace(jobId)) return false;
        lock (_gate)
        {
            if (!_jobs.TryGetValue(jobId, out var job) || job.IsFinished) return false;
            job.RequestCancel();
            return true;
        }
    }

    private async Task RunInstallAsync(InstallJob job)
    {
        try
        {
            switch (job.Component)
            {
                case ComponentDriver:
                    job.Phase = JobL(job, "environment.job.driver");
                    await PlaywrightDriverResolver.EnsureDriverAsync(job.Cancellation.Token).ConfigureAwait(false);
                    job.Report(JobL(job, "environment.job.driverDone"));
                    break;
                case ComponentBrowser:
                    var browser = _configuration.GetSection("LuBanAgent:Tools:Browser").Get<BrowserToolOptions>()
                        ?? new BrowserToolOptions();
                    job.Phase = JobL(job, "environment.job.browser", browser.Engine);
                    await PlaywrightDriverResolver.InstallBrowsersAsync(
                        browser.Engine,
                        new Progress<string>(job.Report),
                        job.Cancellation.Token).ConfigureAwait(false);
                    job.Report(JobL(job, "environment.job.browserDone"));
                    break;
                case ComponentModel:
                    await InstallModelAsync(job, job.Cancellation.Token).ConfigureAwait(false);
                    break;
            }

            job.Succeed();
        }
        catch (OperationCanceledException) when (job.Cancellation.IsCancellationRequested)
        {
            job.Canceled();
        }
        catch (Exception ex)
        {
            Logger.Error("运行环境安装失败", ex, job.Component);
            job.Fail(ex.Message);
        }
    }

    private async Task InstallModelAsync(InstallJob job, CancellationToken cancellationToken)
    {
        var retrieval = _configuration.GetSection("LuBanAgent:Tools:Retrieval").Get<RetrievalToolOptions>()
            ?? new RetrievalToolOptions();
        var spec = EmbeddingModelCatalog.Find(retrieval.ModelId)
            ?? throw new InvalidOperationException(JobL(job, "environment.error.modelUnknown", retrieval.ModelId));
        var manager = new ModelManager(spec);
        var downloadUrl = _configuration["LuBanAgent:Tools:Retrieval:DownloadUrl"];
        job.Phase = JobL(job, "environment.job.model", spec.ModelId);
        var ok = await manager.EnsureModelAsync(
            job.Report,
            cancellationToken,
            downloadUrl,
            retrieval.AutoDownload).ConfigureAwait(false);
        if (!ok)
        {
            throw new InvalidOperationException(JobL(job, "environment.error.modelInstallFailed", spec.ModelId));
        }
    }

    private Task<EnvironmentItemDto> CheckHostAsync()
    {
        var item = new EnvironmentItemDto(
            "host",
            "host",
            "ok",
            L("environment.item.host.title"),
            RuntimeInformation.FrameworkDescription,
            "net10.0",
            L("environment.item.host.detail", RuntimeInformation.ProcessArchitecture),
            null,
            null,
            null,
            false);
        return Task.FromResult(item);
    }

    private Task<EnvironmentItemDto> CheckSqliteAsync()
    {
        var state = SqliteRuntime.GetState();
        var path = SqliteRuntime.ResolvedPath;
        if (state.Ok)
        {
            return Task.FromResult(new EnvironmentItemDto(
                "sqlite-native",
                "storage",
                "ok",
                L("environment.item.sqlite.title"),
                state.Version,
                "3.53.x",
                L("environment.item.sqlite.ok"),
                path,
                null,
                null,
                false));
        }

        return Task.FromResult(new EnvironmentItemDto(
            "sqlite-native",
            "storage",
            "error",
            L("environment.item.sqlite.title"),
            null,
            "3.53.x",
            L("environment.item.sqlite.loadFailed", DescribeException(state.Failure)),
            path,
            null,
            null,
            false));
    }

    private Task<EnvironmentItemDto> CheckOnnxAsync()
    {
        var retrieval = _configuration.GetSection("LuBanAgent:Tools:Retrieval").Get<RetrievalToolOptions>()
            ?? new RetrievalToolOptions();
        if (!retrieval.Enabled)
        {
            return Task.FromResult(new EnvironmentItemDto(
                "onnx-native",
                "inference",
                "disabled",
                L("environment.item.onnx.title"),
                null,
                null,
                L("environment.item.onnx.disabled"),
                null,
                null,
                null,
                false));
        }

        var local = NativeRuntimeBootstrap.FindLocalOnnxRuntime();
        var managedVersion = typeof(InferenceSession).Assembly.GetName().Version?.ToString(3) ?? "1.32.x";
        if (local is not null)
        {
            try
            {
                using var options = new Microsoft.ML.OnnxRuntime.SessionOptions();
                var nativeVersion = RuntimeInformation.IsOSPlatform(OSPlatform.Windows)
                    ? FileVersionInfo.GetVersionInfo(local).FileVersion
                    : null;
                return Task.FromResult(new EnvironmentItemDto(
                    "onnx-native",
                    "inference",
                    "ok",
                    L("environment.item.onnx.title"),
                    nativeVersion ?? managedVersion,
                    managedVersion,
                    L("environment.item.onnx.ok"),
                    local,
                    null,
                    null,
                    false));
            }
            catch (Exception ex)
            {
                return Task.FromResult(new EnvironmentItemDto(
                    "onnx-native",
                    "inference",
                    "error",
                    L("environment.item.onnx.title"),
                    null,
                    managedVersion,
                    L("environment.item.onnx.loadFailed", DescribeException(ex)),
                    local,
                    null,
                    null,
                    false));
            }
        }

        var systemPath = RuntimeInformation.IsOSPlatform(OSPlatform.Windows)
            ? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.System), "onnxruntime.dll")
            : null;
        if (systemPath is not null && File.Exists(systemPath))
        {
            var systemVersion = FileVersionInfo.GetVersionInfo(systemPath).FileVersion;
            return Task.FromResult(new EnvironmentItemDto(
                "onnx-native",
                "inference",
                "error",
                L("environment.item.onnx.title"),
                systemVersion,
                managedVersion,
                L("environment.item.onnx.systemFallback", systemVersion ?? "1.17.x", managedVersion),
                systemPath,
                null,
                null,
                false));
        }

        return Task.FromResult(new EnvironmentItemDto(
            "onnx-native",
            "inference",
            "error",
            L("environment.item.onnx.title"),
            null,
            managedVersion,
            L("environment.item.onnx.missing"),
            null,
            null,
            null,
            false));
    }

    private Task<EnvironmentItemDto> CheckModelAsync()
    {
        var retrieval = _configuration.GetSection("LuBanAgent:Tools:Retrieval").Get<RetrievalToolOptions>()
            ?? new RetrievalToolOptions();
        if (!retrieval.Enabled)
        {
            return Task.FromResult(new EnvironmentItemDto(
                "embedding-model",
                "inference",
                "disabled",
                L("environment.item.model.title"),
                null,
                null,
                L("environment.item.model.disabled"),
                null,
                null,
                null,
                false));
        }

        var spec = EmbeddingModelCatalog.Find(retrieval.ModelId);
        if (spec is null)
        {
            return Task.FromResult(new EnvironmentItemDto(
                "embedding-model",
                "inference",
                "error",
                L("environment.item.model.title"),
                retrieval.ModelId,
                null,
                L("environment.error.modelUnknown", retrieval.ModelId),
                null,
                null,
                null,
                false));
        }

        var manager = new ModelManager(spec);
        var ready = manager.IsModelReady();
        var hasLocalPackage = manager.ZipPathCandidates.Any(File.Exists);
        var canDownload = retrieval.AutoDownload
            && !string.IsNullOrWhiteSpace(_configuration["LuBanAgent:Tools:Retrieval:DownloadUrl"]);
        var canInstall = hasLocalPackage || canDownload;
        var status = ready ? "ok" : canInstall ? "missing" : "error";
        var detail = ready
            ? L("environment.item.model.ready", spec.ModelId)
            : canInstall
                ? L("environment.item.model.missing", spec.ModelId)
                : L("environment.item.model.unavailable", spec.ModelId);
        return Task.FromResult(new EnvironmentItemDto(
            "embedding-model",
            "inference",
            status,
            L("environment.item.model.title"),
            ready ? spec.ModelId : null,
            $"{spec.Dimension} 维",
            detail,
            manager.ModelDirectory,
            !ready && canInstall ? "install-model" : null,
            !ready && canInstall ? L("environment.action.installModel") : null,
            !ready && canInstall));
    }

    private Task<EnvironmentItemDto> CheckPlaywrightDriverAsync()
    {
        var browser = _configuration.GetSection("LuBanAgent:Tools:Browser").Get<BrowserToolOptions>()
            ?? new BrowserToolOptions();
        if (!browser.Enabled)
        {
            return Task.FromResult(new EnvironmentItemDto(
                "playwright-driver",
                "browser",
                "disabled",
                L("environment.item.driver.title"),
                null,
                null,
                L("environment.item.browser.disabled"),
                null,
                null,
                null,
                false));
        }

        var root = PlaywrightDriverResolver.TryGetExistingDriverRoot();
        return Task.FromResult(new EnvironmentItemDto(
            "playwright-driver",
            "browser",
            root is null ? "missing" : "ok",
            L("environment.item.driver.title"),
            PlaywrightDriverResolver.PlaywrightVersion,
            PlaywrightDriverResolver.PlaywrightVersion,
            root is null
                ? L("environment.item.driver.missing")
                : L("environment.item.driver.ok"),
            root,
            root is null ? "install-driver" : null,
            root is null ? L("environment.action.installDriver") : null,
            root is null));
    }

    private Task<EnvironmentItemDto> CheckPlaywrightBrowserAsync()
    {
        var browser = _configuration.GetSection("LuBanAgent:Tools:Browser").Get<BrowserToolOptions>()
            ?? new BrowserToolOptions();
        if (!browser.Enabled)
        {
            return Task.FromResult(new EnvironmentItemDto(
                "playwright-browser",
                "browser",
                "disabled",
                L("environment.item.browser.title"),
                null,
                null,
                L("environment.item.browser.disabled"),
                null,
                null,
                null,
                false));
        }

        var driver = PlaywrightDriverResolver.TryGetExistingDriverRoot();
        if (driver is null)
        {
            return Task.FromResult(new EnvironmentItemDto(
                "playwright-browser",
                "browser",
                "unknown",
                L("environment.item.browser.title"),
                null,
                null,
                L("environment.item.browser.driverMissing"),
                null,
                null,
                null,
                false));
        }

        try
        {
            var state = PlaywrightDriverResolver.GetBrowserState(browser.Engine, browser.Headless);
            var missing = state.MissingPaths.Count == 0
                ? null
                : string.Join("；", state.MissingPaths);
            return Task.FromResult(new EnvironmentItemDto(
                "playwright-browser",
                "browser",
                state.Installed ? "ok" : "missing",
                L("environment.item.browser.title"),
                state.Installed ? state.BrowserVersion : null,
                state.Revision is null ? null : $"{browser.Engine}-{state.Revision}",
                state.Installed
                    ? L("environment.item.browser.ok", state.BrowserVersion ?? string.Empty)
                    : L("environment.item.browser.missing", missing ?? string.Empty),
                state.ExecutablePath ?? state.DriverRoot,
                state.Installed ? null : "install-browser",
                state.Installed ? null : L("environment.action.installBrowser"),
                !state.Installed));
        }
        catch (Exception ex)
        {
            return Task.FromResult(new EnvironmentItemDto(
                "playwright-browser",
                "browser",
                "error",
                L("environment.item.browser.title"),
                null,
                null,
                L("environment.item.browser.loadFailed", DescribeException(ex)),
                driver,
                null,
                null,
                false));
        }
    }

    private async Task<EnvironmentItemDto> CheckPythonAsync(CancellationToken cancellationToken)
    {
        var script = _configuration.GetSection("LuBanAgent:Tools:Script").Get<ScriptToolOptions>()
            ?? new ScriptToolOptions();
        if (!script.Enabled)
        {
            return new EnvironmentItemDto(
                "python",
                "toolchain",
                "disabled",
                L("environment.item.python.title"),
                null,
                null,
                L("environment.item.python.disabled"),
                null,
                null,
                null,
                false);
        }

        var configured = string.IsNullOrWhiteSpace(script.PythonPath) ? "python" : script.PythonPath.Trim();
        var candidates = new[] { configured, "python3", "python" }
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
        ProcessResult? chosen = null;
        var used = configured;
        foreach (var candidate in candidates)
        {
            var probe = await RunProcessAsync(candidate, new[] { "--version" }, TimeSpan.FromSeconds(3), cancellationToken)
                .ConfigureAwait(false);
            if (probe.ExitCode == 0)
            {
                chosen = probe;
                used = candidate;
                break;
            }
        }

        if (chosen is null)
        {
            return new EnvironmentItemDto(
                "python",
                "toolchain",
                "warn",
                L("environment.item.python.title"),
                null,
                configured,
                L("environment.item.python.missing", configured),
                null,
                null,
                null,
                false);
        }

        var version = ExtractVersion(chosen.Output + "\n" + chosen.Error) ?? used;
        var executable = await RunProcessAsync(
            used,
            new[] { "-c", "import sys; print(sys.executable)" },
            TimeSpan.FromSeconds(3),
            cancellationToken).ConfigureAwait(false);
        var actualPath = FirstLine(executable.Output) ?? used;
        var pip = await RunProcessAsync(
            used,
            new[] { "-m", "pip", "--version" },
            TimeSpan.FromSeconds(3),
            cancellationToken).ConfigureAwait(false);
        var pipVersion = pip.ExitCode == 0 ? ExtractPipVersion(pip.Output + "\n" + pip.Error) : null;
        var configuredOk = string.Equals(used, configured, StringComparison.OrdinalIgnoreCase);

        return new EnvironmentItemDto(
            "python",
            "toolchain",
            configuredOk ? "ok" : "warn",
            L("environment.item.python.title"),
            version,
            configured,
            configuredOk
                ? L("environment.item.python.ok", pipVersion is null ? L("environment.item.python.pipMissing") : $"pip {pipVersion}")
                : L("environment.item.python.fallback", configured, used),
            actualPath,
            null,
            null,
            false);
    }

    private async Task<EnvironmentItemDto> CheckGitAsync(CancellationToken cancellationToken)
    {
        var probe = await RunProcessAsync("git", new[] { "--version" }, TimeSpan.FromSeconds(3), cancellationToken)
            .ConfigureAwait(false);
        return probe.ExitCode == 0
            ? new EnvironmentItemDto(
                "git",
                "toolchain",
                "ok",
                L("environment.item.git.title"),
                FirstLine(probe.Output),
                "2.x",
                L("environment.item.git.ok"),
                null,
                null,
                null,
                false)
            : new EnvironmentItemDto(
                "git",
                "toolchain",
                "warn",
                L("environment.item.git.title"),
                null,
                "2.x",
                L("environment.item.git.missing"),
                null,
                null,
                null,
                false);
    }

    private Task<EnvironmentItemDto> CheckDiskAsync()
    {
        try
        {
            var root = Path.GetPathRoot(Path.GetFullPath(AgentHome.Root));
            var drive = string.IsNullOrWhiteSpace(root) ? null : new DriveInfo(root);
            var freeGb = drive is null ? 0 : drive.AvailableFreeSpace / 1024d / 1024d / 1024d;
            var status = freeGb >= 2 ? "ok" : freeGb >= 0.5 ? "warn" : "error";
            return Task.FromResult(new EnvironmentItemDto(
                "disk",
                "toolchain",
                status,
                L("environment.item.disk.title"),
                L("environment.item.disk.free", freeGb.ToString("F1", CultureInfo.InvariantCulture)),
                L("environment.item.disk.expected"),
                status == "ok"
                    ? L("environment.item.disk.ok")
                    : L("environment.item.disk.low"),
                AgentHome.Root,
                null,
                null,
                false));
        }
        catch (Exception ex)
        {
            return Task.FromResult(new EnvironmentItemDto(
                "disk",
                "toolchain",
                "unknown",
                L("environment.item.disk.title"),
                null,
                null,
                L("environment.item.disk.unknown", DescribeException(ex)),
                AgentHome.Root,
                null,
                null,
                false));
        }
    }

    private static async Task<ProcessResult> RunProcessAsync(
        string fileName,
        IReadOnlyList<string> arguments,
        TimeSpan timeout,
        CancellationToken cancellationToken)
    {
        var startInfo = new ProcessStartInfo(fileName)
        {
            UseShellExecute = false,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            CreateNoWindow = true
        };
        foreach (var argument in arguments)
        {
            startInfo.ArgumentList.Add(argument);
        }

        try
        {
            using var process = new Process { StartInfo = startInfo };
            if (!process.Start())
            {
                return new ProcessResult(-1, string.Empty, "进程启动失败");
            }

            var stdout = process.StandardOutput.ReadToEndAsync(cancellationToken);
            var stderr = process.StandardError.ReadToEndAsync(cancellationToken);
            using var timeoutCts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
            timeoutCts.CancelAfter(timeout);
            try
            {
                await process.WaitForExitAsync(timeoutCts.Token).ConfigureAwait(false);
            }
            catch (OperationCanceledException)
            {
                try { process.Kill(entireProcessTree: true); } catch { }
                return new ProcessResult(-1, await stdout.ConfigureAwait(false), await stderr.ConfigureAwait(false));
            }

            return new ProcessResult(
                process.ExitCode,
                await stdout.ConfigureAwait(false),
                await stderr.ConfigureAwait(false));
        }
        catch (Exception ex)
        {
            return new ProcessResult(-1, string.Empty, ex.Message);
        }
    }

    private static string? FirstLine(string? value)
        => value?.Split(new[] { '\r', '\n' }, StringSplitOptions.RemoveEmptyEntries)
            .Select(line => line.Trim())
            .FirstOrDefault(line => line.Length > 0);

    private static string? ExtractVersion(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return null;
        var match = Regex.Match(value, @"\d+\.\d+(?:\.\d+)?");
        return match.Success ? match.Value : FirstLine(value);
    }

    private static string? ExtractPipVersion(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return null;
        var match = Regex.Match(value, @"pip\s+([0-9][^\s]*)", RegexOptions.IgnoreCase);
        return match.Success ? match.Groups[1].Value : FirstLine(value);
    }

    private static string DescribeException(Exception? exception)
    {
        if (exception is null) return string.Empty;
        var messages = new List<string>();
        var current = exception;
        for (var depth = 0; current is not null && depth < 4; depth++)
        {
            messages.Add($"{current.GetType().Name}: {current.Message}");
            current = current.InnerException;
        }

        return string.Join(" → ", messages);
    }

    private static string L(string key, params object?[] args) => WebApi.L(key, args);

    /// <summary>后台任务不能依赖请求上下文，按启动时捕获的语言渲染。</summary>
    private static string JobL(InstallJob job, string key, params object?[] args)
        => Localizer.Render(key, job.Locale, args);

    private void CleanupLocked()
    {
        var cutoff = DateTime.Now - JobTtl;
        foreach (var pair in _jobs.ToList())
        {
            if (pair.Value.IsFinished && pair.Value.FinishedAt is { } finished && finished < cutoff)
            {
                _jobs.Remove(pair.Key);
            }
        }

        if (_jobs.Count <= MaxJobs) return;
        foreach (var pair in _jobs
                     .Where(pair => pair.Value.IsFinished)
                     .OrderBy(pair => pair.Value.FinishedAt)
                     .Take(_jobs.Count - MaxJobs))
        {
            _jobs.Remove(pair.Key);
        }
    }

    private sealed record ProcessResult(int ExitCode, string Output, string Error);

    private sealed class InstallJob
    {
        public InstallJob(string component, string locale)
        {
            Component = component;
            Locale = locale;
            Phase = Localizer.Render("environment.job.queued", locale);
        }

        public string JobId { get; } = Guid.NewGuid().ToString("N");
        public string Component { get; }
        public string Locale { get; }
        public DateTime StartedAt { get; } = DateTime.Now;
        public DateTime? FinishedAt { get; private set; }
        public string State { get; private set; } = "running";
        public int? Percent { get; private set; }
        public string? Phase { get; set; }
        public string? Message { get; private set; }
        public string? Error { get; private set; }
        public bool IsFinished => State is "succeeded" or "failed" or "canceled";
        public CancellationTokenSource Cancellation { get; } = new();

        public void Report(string? line)
        {
            if (string.IsNullOrWhiteSpace(line)) return;
            Message = line.Trim();
            Phase = Message;
            var match = Regex.Match(Message, @"(\d{1,3})%");
            if (match.Success && int.TryParse(match.Groups[1].Value, out var percent))
            {
                Percent = Math.Clamp(percent, 0, 100);
            }
        }

        public void RequestCancel() => Cancellation.Cancel();

        public void Succeed()
        {
            State = "succeeded";
            Percent = 100;
            FinishedAt = DateTime.Now;
        }

        public void Fail(string error)
        {
            State = "failed";
            Error = error;
            FinishedAt = DateTime.Now;
        }

        public void Canceled()
        {
            State = "canceled";
            FinishedAt = DateTime.Now;
        }

        public EnvironmentJobDto ToDto()
            => new(JobId, Component, State, Percent, Phase, Message, Error, StartedAt, FinishedAt);
    }
}

/// <summary>安装任务启动结果。</summary>
/// <param name="Started">是否成功启动。</param>
/// <param name="Job">新任务。</param>
/// <param name="ActiveJob">冲突时的当前任务。</param>
/// <param name="ErrorCode">失败原因码。</param>
public sealed record EnvironmentInstallStartResult(
    bool Started,
    EnvironmentJobDto? Job,
    EnvironmentJobDto? ActiveJob,
    string? ErrorCode);