/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：GitRunnerUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：GitRunner 进程封装（退出码透传/超时/截断/防注入/找不到 git）包装逻辑测试，不真跑 git
*
*****************************************************************************/

using System.Diagnostics;
using System.Text;
using LubanAgentWebHost.Services.Git;

namespace LubanAgent.Tests;

[TestClass]
public class GitRunnerUnitTest
{
    private string _root = "";

    [TestInitialize]
    public void Initialize()
    {
        _root = Path.Combine(Path.GetTempPath(), "luban-git-runner-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(_root);
    }

    [TestCleanup]
    public void Cleanup()
    {
        try
        {
            Directory.Delete(_root, recursive: true);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            // 临时目录清理失败不影响断言结论
        }
    }

    /// <summary>
    /// 造一个受控的假「git」批处理（Windows 下 .cmd 可直接作为 Process 文件名启动），
    /// 用于不依赖真实 git 的包装逻辑验证；返回的路径注入 <see cref="GitRunner.ExecutableFileName"/>。
    /// </summary>
    private string WriteFakeCommand(string body)
    {
        var path = Path.Combine(_root, "fake-git-" + Guid.NewGuid().ToString("N") + ".cmd");
        File.WriteAllText(path, body + "\r\n");
        return path;
    }

    private static GitRunner CreateRunner(string executableFileName) => new() { ExecutableFileName = executableFileName };

    // ---- 正常退出码与 stdout ----

    [TestMethod]
    public async Task RunAsync_ExitZero_CapturesStdOut()
    {
        var runner = CreateRunner(WriteFakeCommand("@echo hello"));

        var result = await runner.RunAsync(_root, new[] { "status" }, TimeSpan.FromSeconds(30));

        Assert.AreEqual(0, result.ExitCode);
        StringAssert.Contains(result.StdOut, "hello");
        Assert.IsFalse(result.Truncated);
        Assert.AreEqual("", result.StdErr.Trim());
    }

    [TestMethod]
    public async Task RunAsync_PrependsDashCAndRepoRoot()
    {
        // 假命令把前三个 argv 逐个打出来，验证 -C <repoRoot> 在 args 之前、且路径未被拆解
        var runner = CreateRunner(WriteFakeCommand("@echo [%~1][%~2][%~3]"));

        var result = await runner.RunAsync(_root, new[] { "status" }, TimeSpan.FromSeconds(30));

        Assert.AreEqual(0, result.ExitCode);
        StringAssert.Contains(result.StdOut, "[-C]");
        var normalized = result.StdOut.Replace('/', Path.DirectorySeparatorChar);
        StringAssert.Contains(normalized, "[" + _root + "]");
        StringAssert.Contains(result.StdOut, "[status]");
    }

    // ---- 非 0 退出码透传 ----

    [TestMethod]
    public async Task RunAsync_PlainOutput_IsNotSanitized()
    {
        // 无凭据的 read 类命令（log/diff/show）输出的是用户真实内容，不能因为像 URL 内嵌凭据被改写
        var runner = CreateRunner(WriteFakeCommand("@echo https://user:pw@example.com/x"));

        var result = await runner.RunAsync(_root, new[] { "log" }, TimeSpan.FromSeconds(30));

        Assert.AreEqual(0, result.ExitCode);
        StringAssert.Contains(result.StdOut, "https://user:pw@example.com/x");
    }

    [TestMethod]
    public async Task RunWithCredentialAsync_InjectsHelperResetAndGlobalConfig()
    {
        // 假命令回显完整命令行与 GIT_CONFIG_GLOBAL 指向的临时配置内容，
        // 验证「-c credential.helper=」在最前、一次性 gitconfig 在子进程内可见且输出已脱敏
        // （cmd 的 %1..%9 会吞掉参数尾部的 '='，故用 %* 取完整命令行）
        var runner = CreateRunner(WriteFakeCommand(
            "@echo %*" + "\r\n" +
            "@type \"%GIT_CONFIG_GLOBAL%\""));

        var url = new GitUrlInfo(
            "https://codeup.aliyun.com/tjc/x.git",
            GitUrlKind.Https,
            "https",
            "codeup.aliyun.com",
            443,
            null);
        var result = await runner.RunWithCredentialAsync(
            _root,
            new[] { "pull" },
            TimeSpan.FromSeconds(30),
            url,
            "tjc-dev",
            "token-123");

        Assert.AreEqual(0, result.ExitCode);
        StringAssert.Contains(result.StdOut, "-c credential.helper= -C");
        StringAssert.Contains(result.StdOut, "[http \"https://codeup.aliyun.com/\"]");
        // 子进程确实读到了注入的 Basic 头（base64 在回显时已被脱敏）
        StringAssert.Contains(result.StdOut, "extraHeader = Authorization: Basic ");
        var basic = Convert.ToBase64String(Encoding.UTF8.GetBytes("tjc-dev:token-123"));
        Assert.IsFalse(result.StdOut.Contains(basic, StringComparison.Ordinal), "凭据头回显时必须被脱敏");
    }

    [TestMethod]
    public async Task RunAsync_NonZeroExitCode_IsPassedThrough()
    {
        var runner = CreateRunner(WriteFakeCommand("@exit /b 3"));

        var result = await runner.RunAsync(_root, Array.Empty<string>(), TimeSpan.FromSeconds(30));

        Assert.AreEqual(3, result.ExitCode);
    }

    // ---- 超时 ----

    [TestMethod]
    public async Task RunAsync_Timeout_KillsProcessAndReturnsMinusOne()
    {
        var runner = CreateRunner(WriteFakeCommand("@ping -n 30 127.0.0.1 >nul"));
        var sw = Stopwatch.StartNew();

        var result = await runner.RunAsync(_root, Array.Empty<string>(), TimeSpan.FromMilliseconds(500));

        sw.Stop();
        Assert.AreEqual(-1, result.ExitCode);
        StringAssert.Contains(result.StdErr, "超时");
        Assert.IsTrue(sw.Elapsed < TimeSpan.FromSeconds(15), $"超时后应立即返回，实际耗时 {sw.Elapsed}。");
    }

    // ---- 输出截断 ----

    [TestMethod]
    public async Task RunAsync_LargeOutput_MarksTruncatedAndCapsLength()
    {
        // 每行约 32 字节 × 20000 行 ≈ 640KB，超过 256KB 上限
        var runner = CreateRunner(WriteFakeCommand(
            "@for /L %%i in (1,1,20000) do @echo xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"));

        var result = await runner.RunAsync(_root, Array.Empty<string>(), TimeSpan.FromSeconds(60));

        Assert.AreEqual(0, result.ExitCode);
        Assert.IsTrue(result.Truncated, "超出 256KB 的输出应标记 Truncated。");
        Assert.IsTrue(result.StdOut.Length <= 256 * 1024 + 1024,
            $"StdOut 应截断在 256KB 附近，实际 {result.StdOut.Length} 字符。");
    }

    // ---- 找不到可执行文件 ----

    [TestMethod]
    public async Task RunAsync_MissingExecutable_ThrowsGitNotFound()
    {
        var runner = CreateRunner("definitely-not-exist-xyz");

        var ex = await Assert.ThrowsExactlyAsync<GitNotFoundException>(
            () => runner.RunAsync(_root, new[] { "status" }, TimeSpan.FromSeconds(30)));

        StringAssert.Contains(ex.Message, "git");
    }

    // ---- 参数含空格/元字符不被拆解、不经 shell ----

    [TestMethod]
    public async Task RunAsync_ArgWithSpaces_PassedAsSingleArgument()
    {
        // %3/%4 是 -C、repoRoot 之后的首个/次个实参；若被拆解则会打成 [a][b]
        var runner = CreateRunner(WriteFakeCommand("@echo [%~3][%~4]"));

        var result = await runner.RunAsync(_root, new[] { "a b", "c d" }, TimeSpan.FromSeconds(30));

        Assert.AreEqual(0, result.ExitCode);
        StringAssert.Contains(result.StdOut, "[a b][c d]");
    }

    [TestMethod]
    public async Task RunAsync_ArgWithShellMetachar_NotInjected()
    {
        // 延迟展开保证 `&` 不被 cmd 解析；若参数被 shell 拆解/拼接，输出里不会出现完整原文
        var runner = CreateRunner(WriteFakeCommand(
            "@setlocal EnableDelayedExpansion" + "\r\n" +
            "@set \"X=%~3\"" + "\r\n" +
            "@echo([!X!]"));

        var result = await runner.RunAsync(_root, new[] { "a b & echo PWNED" }, TimeSpan.FromSeconds(30));

        Assert.AreEqual(0, result.ExitCode);
        StringAssert.Contains(result.StdOut, "a b & echo PWNED");
    }

    // ---- 外部取消（区别于超时）----

    [TestMethod]
    public async Task RunAsync_ExternalCancellation_ThrowsOperationCanceled()
    {
        var runner = CreateRunner(WriteFakeCommand("@ping -n 30 127.0.0.1 >nul"));
        using var cts = new CancellationTokenSource(TimeSpan.FromMilliseconds(200));

        var sw = Stopwatch.StartNew();
        await Assert.ThrowsExactlyAsync<OperationCanceledException>(
            () => runner.RunAsync(_root, Array.Empty<string>(), TimeSpan.FromSeconds(30), cts.Token));
        sw.Stop();

        Assert.IsTrue(sw.Elapsed < TimeSpan.FromSeconds(15), $"取消后应立即返回，实际耗时 {sw.Elapsed}。");
    }

    // ---- 入参校验 ----

    [TestMethod]
    public async Task RunAsync_BlankRepoRoot_ThrowsArgumentException()
    {
        var runner = CreateRunner(WriteFakeCommand("@echo hello"));

        await Assert.ThrowsExactlyAsync<ArgumentException>(
            () => runner.RunAsync("  ", new[] { "status" }, TimeSpan.FromSeconds(30)));
    }

    [TestMethod]
    public async Task RunAsync_NullArgs_ThrowsArgumentNullException()
    {
        var runner = CreateRunner(WriteFakeCommand("@echo hello"));

        await Assert.ThrowsExactlyAsync<ArgumentNullException>(
            () => runner.RunAsync(_root, null!, TimeSpan.FromSeconds(30)));
    }

    [TestMethod]
    public async Task RunAsync_BlankArgItem_ThrowsArgumentException()
    {
        var runner = CreateRunner(WriteFakeCommand("@echo hello"));

        await Assert.ThrowsExactlyAsync<ArgumentException>(
            () => runner.RunAsync(_root, new[] { "status", " " }, TimeSpan.FromSeconds(30)));
    }
}
