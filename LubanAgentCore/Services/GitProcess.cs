/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*机器名称：WALLE
*Author：yswenli
*命名空间：LubanAgentCore.Services
*文件名： GitProcess
*版本号： V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/10/10
*描述：git 命令薄封装，统一参数拼接、编码与错误处理
*
*****************************************************************************/

namespace LubanAgentCore.Services;

using System.ComponentModel;

/// <summary>
/// git 命令薄封装：基于 <see cref="ProcessRunner"/> 执行 git，统一 UTF-8 编码与失败抛错。
/// </summary>
public sealed class GitProcess(ProcessRunner runner)
{
    private readonly ProcessRunner _runner = runner ?? throw new ArgumentNullException(nameof(runner));

    /// <summary>
    /// 在指定目录执行 git，返回原始结果（不因非零退出码抛错）。
    /// </summary>
    /// <param name="workingDir">工作目录。</param>
    /// <param name="args">git 子命令与参数。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>进程执行结果。</returns>
    public Task<ProcessResult> RunRawAsync(string workingDir, IReadOnlyList<string> args, CancellationToken ct = default)
        => _runner.RunAsync(
            "git",
            arguments: "",
            workingDir: workingDir,
            stdin: null,
            timeoutMs: 120000,
            cancellationToken: ct,
            argumentList: args,
            outputEncoding: Encoding.UTF8);

    /// <summary>
    /// 在指定目录执行 git，非零退出码时抛 <see cref="InvalidOperationException"/>，返回标准输出。
    /// </summary>
    /// <param name="workingDir">工作目录。</param>
    /// <param name="args">git 子命令与参数。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>标准输出（未裁剪）。</returns>
    public async Task<string> RunAsync(string workingDir, IReadOnlyList<string> args, CancellationToken ct = default)
    {
        var result = await RunRawAsync(workingDir, args, ct).ConfigureAwait(false);
        if (result.ExitCode != 0)
        {
            var detail = string.IsNullOrWhiteSpace(result.StandardError) ? result.StandardOutput : result.StandardError;
            throw new InvalidOperationException(
                $"git {string.Join(' ', args)} 失败（exit={result.ExitCode}）：{detail.Trim()}");
        }
        return result.StandardOutput;
    }

    /// <summary>
    /// 执行 git，并按需注入 HTTPS 凭据。
    /// </summary>
    /// <remarks>
    /// <para>
    /// 凭据不拼进 URL、不进命令行参数、不写日志：只写进一次性临时 git 配置的
    /// <c>http.&lt;url&gt;.extraHeader</c>（Basic 认证头），配置路径通过
    /// <c>GIT_CONFIG_GLOBAL</c> 交给子进程，命令结束后删除临时目录（见 <see cref="GitCredentialScope"/>）。
    /// </para>
    /// <para>
    /// 注入凭据时同时用 <c>-c credential.helper=</c> 清空凭据助手，并设
    /// <c>GIT_TERMINAL_PROMPT=0</c>，保证认证失败立刻返回而不是弹窗或等待输入。
    /// </para>
    /// </remarks>
    /// <param name="workingDir">工作目录（必须已存在）。</param>
    /// <param name="args">git 子命令与参数。</param>
    /// <param name="url">仓库地址解析结果；为空表示不注入凭据。</param>
    /// <param name="userName">凭据用户名。</param>
    /// <param name="secret">凭据密码 / 令牌。</param>
    /// <param name="timeoutMs">超时时间（毫秒）。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>执行结果（不因非零退出码抛错）。</returns>
    public async Task<GitExecResult> RunWithCredentialAsync(
        string workingDir,
        IReadOnlyList<string> args,
        GitUrlInfo? url,
        string? userName,
        string? secret,
        int timeoutMs,
        CancellationToken ct = default)
    {
        var effectiveArgs = new List<string>(args);
        using var credential = await GitCredentialScope
            .CreateAsync(url, userName, secret, ct)
            .ConfigureAwait(false);

        if (credential is not null)
        {
            effectiveArgs.InsertRange(0, ["-c", "credential.helper="]);
        }

        return await ExecuteAsync(
                workingDir,
                effectiveArgs,
                credential?.ConfigPath,
                userName,
                secret,
                timeoutMs,
                ct)
            .ConfigureAwait(false);
    }

    /// <summary>执行子进程并收集输出；超时/取消时杀掉整棵进程树。</summary>
    private static async Task<GitExecResult> ExecuteAsync(
        string workingDir,
        IReadOnlyList<string> args,
        string? configPath,
        string? userName,
        string? secret,
        int timeoutMs,
        CancellationToken ct)
    {
        var startInfo = new ProcessStartInfo
        {
            FileName = "git",
            WorkingDirectory = workingDir,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            RedirectStandardInput = false,
            UseShellExecute = false,
            CreateNoWindow = true,
            StandardOutputEncoding = Encoding.UTF8,
            StandardErrorEncoding = Encoding.UTF8,
        };

        foreach (var argument in args)
        {
            startInfo.ArgumentList.Add(argument);
        }

        if (configPath is not null)
        {
            startInfo.Environment["GIT_CONFIG_GLOBAL"] = configPath;
        }

        startInfo.Environment["GIT_TERMINAL_PROMPT"] = "0";
        startInfo.Environment["GCM_INTERACTIVE"] = "Never";

        using var process = new Process { StartInfo = startInfo };
        try
        {
            process.Start();
        }
        catch (Win32Exception ex)
        {
            return new GitExecResult(-1, string.Empty, $"git 无法启动：{ex.Message}", false);
        }

        var stdoutTask = process.StandardOutput.ReadToEndAsync(ct);
        var stderrTask = process.StandardError.ReadToEndAsync(ct);

        using var timeoutCts = CancellationTokenSource.CreateLinkedTokenSource(ct);
        timeoutCts.CancelAfter(timeoutMs);
        var timedOut = false;
        try
        {
            await process.WaitForExitAsync(timeoutCts.Token).ConfigureAwait(false);
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested)
        {
            timedOut = true;
            KillProcessTree(process);
            try { await process.WaitForExitAsync(CancellationToken.None).ConfigureAwait(false); } catch { }
        }
        catch (OperationCanceledException)
        {
            KillProcessTree(process);
            throw;
        }

        var stdout = GitCredentialScope.Sanitize(await SafeReadAsync(stdoutTask), userName, secret);
        var stderr = GitCredentialScope.Sanitize(await SafeReadAsync(stderrTask), userName, secret);
        return new GitExecResult(process.ExitCode, stdout, stderr, timedOut);
    }

    /// <summary>读取输出流；进程被杀导致的读取异常按空串处理。</summary>
    private static async Task<string> SafeReadAsync(Task<string> task)
    {
        try
        {
            return await task.ConfigureAwait(false);
        }
        catch (Exception ex) when (ex is IOException or ObjectDisposedException or OperationCanceledException)
        {
            return string.Empty;
        }
    }

    /// <summary>杀掉进程树；失败忽略。</summary>
    private static void KillProcessTree(Process process)
    {
        try
        {
            if (!process.HasExited)
            {
                process.Kill(entireProcessTree: true);
            }
        }
        catch (Exception ex) when (ex is InvalidOperationException or Win32Exception or NotSupportedException)
        {
            // 进程已退出或无权终止：忽略
        }
    }
}

/// <summary>
/// git 执行结果（含是否超时），供调用方做错误归类。
/// </summary>
/// <param name="ExitCode">退出码。</param>
/// <param name="StandardOutput">标准输出（已脱敏）。</param>
/// <param name="StandardError">标准错误（已脱敏）。</param>
/// <param name="TimedOut">是否因超时被终止。</param>
public sealed record GitExecResult(int ExitCode, string StandardOutput, string StandardError, bool TimedOut)
{
    /// <summary>是否执行成功。</summary>
    public bool Succeeded => ExitCode == 0 && !TimedOut;
}