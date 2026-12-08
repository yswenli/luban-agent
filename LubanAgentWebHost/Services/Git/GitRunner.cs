/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Services.Git
*文件名： GitRunner
*描述：Git 管理页签的 git 进程调用封装（ArgumentList 防注入/异步读取 256KB 截断/超时杀进程树）
*
*****************************************************************************/

using System.ComponentModel;
using System.Diagnostics;
using System.Text;

namespace LubanAgentWebHost.Services.Git;

/// <summary>
/// 找不到 git 可执行文件时抛出（可执行名不存在或不在 PATH 中）。
/// </summary>
public sealed class GitNotFoundException : Exception
{
    /// <summary>
    /// 以指定消息构造异常。
    /// </summary>
    /// <param name="message">提示消息。</param>
    public GitNotFoundException(string message) : base(message)
    {
    }
}

/// <summary>
/// <see cref="IGitRunner"/> 默认实现：真实启动 git 子进程执行命令。
/// </summary>
/// <remarks>
/// <para>
/// 安全与健壮性约定：
/// <c>ProcessStartInfo.ArgumentList</c> 逐项传参（严禁字符串拼接进 <c>Arguments</c>），
/// 参数不经 shell 解析、不会被拆解或注入；
/// </para>
/// <para>
/// stdout/stderr 异步并行读取，各最多保留 256KB（超出部分丢弃并置 <see cref="GitRunResult.Truncated"/>，
/// 但仍持续读空管道避免子进程写阻塞）；
/// </para>
/// <para>
/// 超时（<c>timeout</c>）杀掉整个进程树后返回 <c>ExitCode=-1</c>、stderr 追加「git 命令超时」；
/// 外部 <see cref="CancellationToken"/> 取消同样杀进程树但抛 <see cref="OperationCanceledException"/>（与超时区分）；
/// </para>
/// <para>
/// 找不到可执行文件（<see cref="Win32Exception"/>）抛 <see cref="GitNotFoundException"/>。
/// </para>
/// </remarks>
public sealed class GitRunner : IGitRunner
{
    /// <summary>stdout/stderr 各自最多保留的字符数（256KB）。</summary>
    private const int MaxOutputChars = 256 * 1024;

    /// <summary>管道读取缓冲大小。</summary>
    private const int ReadBufferChars = 8192;

    /// <summary>
    /// 可执行文件名，默认 <c>git</c>。<b>仅测试用</b>替换（注入可控命令或不存在的文件名），不做公共抽象。
    /// </summary>
    internal string ExecutableFileName { get; set; } = "git";

    /// <inheritdoc />
    public async Task<GitRunResult> RunAsync(string repoRoot, IReadOnlyList<string> args, TimeSpan timeout, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(repoRoot))
        {
            throw new ArgumentException("仓库根目录不能为空。", nameof(repoRoot));
        }

        ArgumentNullException.ThrowIfNull(args);
        foreach (var arg in args)
        {
            if (string.IsNullOrWhiteSpace(arg))
            {
                throw new ArgumentException("git 参数不能为空。", nameof(args));
            }
        }

        var startInfo = new ProcessStartInfo
        {
            FileName = ExecutableFileName,
            UseShellExecute = false,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            CreateNoWindow = true,
        };

        // git 全局开关：在指定仓库根下执行；逐项 Add 保证含空格/引号的路径不被拆解
        startInfo.ArgumentList.Add("-C");
        startInfo.ArgumentList.Add(repoRoot);
        foreach (var arg in args)
        {
            startInfo.ArgumentList.Add(arg);
        }

        Process process;
        try
        {
            process = Process.Start(startInfo) ?? throw new InvalidOperationException("进程启动失败。");
        }
        catch (Win32Exception)
        {
            throw new GitNotFoundException("未找到 git 命令，请先安装 Git for Windows 或配置 PATH。");
        }

        using (process)
        {
            // 先起异步读取再等待退出，避免子进程写满管道缓冲后互相死锁
            var stdOutTask = ReadCappedAsync(process.StandardOutput);
            var stdErrTask = ReadCappedAsync(process.StandardError);

            var timedOut = false;
            using (var timeoutCts = CancellationTokenSource.CreateLinkedTokenSource(ct))
            {
                timeoutCts.CancelAfter(timeout);
                try
                {
                    await process.WaitForExitAsync(timeoutCts.Token).ConfigureAwait(false);
                }
                catch (OperationCanceledException)
                {
                    TryKillTree(process);
                    await DrainQuietlyAsync(stdOutTask, stdErrTask).ConfigureAwait(false);
                    if (ct.IsCancellationRequested)
                    {
                        // 外部取消：与超时区分，向上抛取消异常
                        throw new OperationCanceledException("git 命令已取消。", ct);
                    }

                    timedOut = true;
                }
            }

            var stdOut = await stdOutTask.ConfigureAwait(false);
            var stdErr = await stdErrTask.ConfigureAwait(false);

            if (timedOut)
            {
                var timeoutMessage = string.IsNullOrEmpty(stdErr.Text) ? "git 命令超时" : stdErr.Text + Environment.NewLine + "git 命令超时";
                return new GitRunResult(-1, stdOut.Text, timeoutMessage, stdOut.Truncated || stdErr.Truncated);
            }

            return new GitRunResult(process.ExitCode, stdOut.Text, stdErr.Text, stdOut.Truncated || stdErr.Truncated);
        }
    }

    /// <summary>
    /// 异步读取流内容，最多保留 <see cref="MaxOutputChars"/> 字符；
    /// 超出部分丢弃但继续读空管道（避免子进程阻塞），并标记截断。
    /// </summary>
    private static async Task<(string Text, bool Truncated)> ReadCappedAsync(StreamReader reader)
    {
        var builder = new StringBuilder();
        var buffer = new char[ReadBufferChars];
        var truncated = false;

        while (true)
        {
            var read = await reader.ReadAsync(buffer.AsMemory(), CancellationToken.None).ConfigureAwait(false);
            if (read <= 0)
            {
                break;
            }

            if (builder.Length < MaxOutputChars)
            {
                var take = Math.Min(read, MaxOutputChars - builder.Length);
                builder.Append(buffer, 0, take);
                truncated |= take < read;
            }
            else
            {
                truncated = true;
            }
        }

        return (builder.ToString(), truncated);
    }

    /// <summary>杀掉整个进程树（进程可能已退出，吞掉收尾异常）。</summary>
    private static void TryKillTree(Process process)
    {
        try
        {
            process.Kill(entireProcessTree: true);
        }
        catch (Exception ex) when (ex is InvalidOperationException or Win32Exception)
        {
            // 进程已退出或无法终止时忽略，收尾以管道 EOF 为准
        }
    }

    /// <summary>等待输出读取收尾，吞掉取消/读取异常，避免任务悬挂。</summary>
    private static async Task DrainQuietlyAsync(
        Task<(string Text, bool Truncated)> stdOutTask,
        Task<(string Text, bool Truncated)> stdErrTask)
    {
        try
        {
            await Task.WhenAll(stdOutTask, stdErrTask).ConfigureAwait(false);
        }
        catch (Exception ex) when (ex is IOException or ObjectDisposedException or InvalidOperationException)
        {
            // 输出流随进程被杀而关闭，读取异常不影响取消语义
        }
    }
}
