/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Git
*文件名：GitRunner
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：Git 管理页签的 git 进程调用封装（ArgumentList 防注入/异步读取 256KB 截断/超时杀进程树）
*
*****************************************************************************/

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
    public Task<GitRunResult> RunAsync(string repoRoot, IReadOnlyList<string> args, TimeSpan timeout, CancellationToken ct = default)
        => RunCoreAsync(repoRoot, args, timeout, null, null, null, ct);

    /// <inheritdoc />
    public async Task<GitRunResult> RunWithCredentialAsync(
        string repoRoot,
        IReadOnlyList<string> args,
        TimeSpan timeout,
        GitUrlInfo url,
        string userName,
        string secret,
        CancellationToken ct = default)
    {
        using var credential = await GitCredentialScope
            .CreateAsync(url, userName, secret, ct)
            .ConfigureAwait(false);

        return await RunCoreAsync(repoRoot, args, timeout, credential, userName, secret, ct).ConfigureAwait(false);
    }

    /// <summary>执行子进程；<paramref name="credential"/> 非 null 时注入一次性 git 配置与凭据助手清空。</summary>
    private async Task<GitRunResult> RunCoreAsync(
        string repoRoot,
        IReadOnlyList<string> args,
        TimeSpan timeout,
        GitCredentialScope? credential,
        string? userName,
        string? secret,
        CancellationToken ct)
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

        // 凭据注入：先清空凭据助手（否则可能读环境里的其它助手），再走 -C 与子命令
        if (credential is not null)
        {
            startInfo.ArgumentList.Add("-c");
            startInfo.ArgumentList.Add("credential.helper=");
            startInfo.Environment["GIT_CONFIG_GLOBAL"] = credential.ConfigPath;
            startInfo.Environment["GIT_TERMINAL_PROMPT"] = "0";
            startInfo.Environment["GCM_INTERACTIVE"] = "Never";
        }

        // 非 ASCII 路径按原始 UTF-8 输出：关闭 core.quotePath，避免中文/韩文路径被转成八进制转义（\345\207\257…）
        startInfo.ArgumentList.Add("-c");
        startInfo.ArgumentList.Add("core.quotePath=false");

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
            // 只有注入凭据时才脱敏：无凭据的 read 类命令（log/diff/show）输出的是用户真实内容，
            // 不能因为看起来像 URL 内嵌凭据就被改写
            var stdOutText = credential is null ? stdOut.Text : GitCredentialScope.Sanitize(stdOut.Text, userName, secret);
            var stdErrText = credential is null ? stdErr.Text : GitCredentialScope.Sanitize(stdErr.Text, userName, secret);

            if (timedOut)
            {
                var timeoutMessage = string.IsNullOrEmpty(stdErrText) ? "git 命令超时" : stdErrText + Environment.NewLine + "git 命令超时";
                return new GitRunResult(-1, stdOutText, timeoutMessage, stdOut.Truncated || stdErr.Truncated);
            }

            return new GitRunResult(process.ExitCode, stdOutText, stdErrText, stdOut.Truncated || stdErr.Truncated);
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
