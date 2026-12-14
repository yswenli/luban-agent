/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：VisualCompanionUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/1
*描述：视觉伴侣工具集成测试——拉起 node 服务、推送屏幕、复用与停止
*
*****************************************************************************/

namespace LubanAgent.Tests;

using LuBan.AIAgent.Abstractions.Models;
using LubanAgentCore.Tools.VisualCompanion;

/// <summary>
/// 视觉伴侣：服务进程由宿主托管，写 HTML 即可推送到浏览器。
/// </summary>
[TestClass]
public class VisualCompanionUnitTest
{
    private static string NewTempDirectory()
        => Path.Combine(Path.GetTempPath(), "luban-visual-companion-" + Guid.NewGuid().ToString("N"));

    private static void TryDelete(string path)
    {
        try
        {
            if (Directory.Exists(path)) Directory.Delete(path, true);
        }
        catch
        {
            // 测试清理失败不影响结论
        }
    }

    /// <summary>
    /// 真实拉起服务：返回可访问的 url，写入 screen_dir 后立即可 GET 到；同会话重复启动复用实例，停止后进程回收。
    /// </summary>
    [TestMethod]
    public async Task Start_WritesScreen_ReusesAndStops()
    {
        if (VisualCompanionRegistry.ResolveNodeExecutable() is null)
        {
            Assert.Inconclusive("本机未安装 node，跳过视觉伴侣集成测试。");
            return;
        }

        var root = NewTempDirectory();
        var options = new VisualCompanionOptions
        {
            OpenBrowser = false,
            StartTimeoutSeconds = 30
        };

        using var registry = new VisualCompanionRegistry(options);
        try
        {
            var (info, reused) = await registry.StartAsync("test-session", root, Path.Combine(root, "brainstorm"));

            Assert.IsFalse(reused);
            Assert.IsTrue(info.Port > 0, "服务未返回端口");
            StringAssert.StartsWith(info.Url, "http://");
            Assert.IsTrue(Directory.Exists(info.ScreenDirectory), "屏幕目录未创建");
            Assert.IsTrue(Directory.Exists(info.StateDirectory), "状态目录未创建");
            Assert.IsTrue(File.Exists(Path.Combine(info.StateDirectory, "server-info")), "服务未写出 server-info");

            // 同会话重复启动：复用既有实例，不新开进程
            var (again, reusedAgain) = await registry.StartAsync("test-session", root, Path.Combine(root, "brainstorm"));
            Assert.IsTrue(reusedAgain);
            Assert.AreEqual(info.Url, again.Url);
            Assert.AreEqual(info.Pid, again.Pid);

            // 写新屏幕：服务总是返回最新的 HTML
            await File.WriteAllTextAsync(
                Path.Combine(info.ScreenDirectory, "hello.html"), "<h2>hello-visual-companion</h2>");

            using var http = new HttpClient { Timeout = TimeSpan.FromSeconds(10) };
            var html = await http.GetStringAsync(info.Url);
            StringAssert.Contains(html, "hello-visual-companion");

            var stopped = registry.Stop("test-session");
            Assert.IsNotNull(stopped);
            Assert.AreEqual(info.Pid, stopped!.Pid);
            Assert.IsNull(registry.Get("test-session"), "停止后不应再报告运行中");
        }
        finally
        {
            TryDelete(root);
        }
    }

    /// <summary>
    /// 插件契约：分组名为 visual，暴露三个工具名，启用条件与 node 可探测性一致。
    /// </summary>
    [TestMethod]
    public void Plugin_ExposesThreeTools_AndFollowsNodeAvailability()
    {
        var options = new VisualCompanionOptions();
        using var registry = new VisualCompanionRegistry(options);
        var plugin = new VisualCompanionToolPlugin(registry);

        Assert.AreEqual("visual", plugin.GroupName);
        Assert.AreEqual(
            VisualCompanionRegistry.ResolveNodeExecutable() is not null,
            plugin.IsEnabled(new LuBanAgentOptions()),
            "未安装 node 时整组不应注入");

        var names = plugin.GetTools(new DiContainer()).Select(tool => tool.Name).ToArray();
        CollectionAssert.AreEquivalent(
            new[] { "StartVisualCompanion", "StopVisualCompanion", "VisualCompanionStatus" },
            names);
    }

    /// <summary>
    /// 不指定项目目录时，mockup 目录按会话隔离在会话临时目录下，两个会话互不覆盖。
    /// </summary>
    [TestMethod]
    public async Task Start_WithoutProject_IsolatesBrainstormDirectoryPerSession()
    {
        var root = NewTempDirectory();
        try
        {
            var temp = Path.Combine(root, "temp");
            var server = new CapturingServer();
            var groupA = new VisualCompanionToolGroup(
                new FakeSessionContext("session-a", temp, @"D:\ws"), server, confirmationService: null);
            var groupB = new VisualCompanionToolGroup(
                new FakeSessionContext("session-b", temp, @"D:\ws"), server, confirmationService: null);

            var first = await groupA.StartVisualCompanionAsync();
            var second = await groupB.StartVisualCompanionAsync();

            Assert.IsTrue(first.IsSuccess, first.Message);
            Assert.IsTrue(second.IsSuccess, second.Message);
            Assert.AreEqual(
                Path.Combine(temp, "visualcompanion", "session-a", "brainstorm"),
                server.BrainstormDirectories[0]);
            Assert.AreEqual(
                Path.Combine(temp, "visualcompanion", "session-b", "brainstorm"),
                server.BrainstormDirectories[1]);
        }
        finally
        {
            TryDelete(root);
        }
    }

    /// <summary>
    /// 没有会话标识时会话键回落到工作区根（含冒号、分隔符），必须清洗成单段目录名。
    /// </summary>
    /// <remarks>
    /// 断言不写死清洗结果：非法字符集随平台变化（Windows 含冒号，Unix 不含），
    /// 只校验「单段 + 不含非法字符」，Windows 上再核对具体形态。
    /// </remarks>
    [TestMethod]
    public async Task Start_WithoutSessionId_SanitizesWorkspaceRootIntoSingleSegment()
    {
        var root = NewTempDirectory();
        try
        {
            var temp = Path.Combine(root, "temp");
            var server = new CapturingServer();
            var group = new VisualCompanionToolGroup(
                new FakeSessionContext(null, temp, @"D:\ws\demo"), server, confirmationService: null);

            var result = await group.StartVisualCompanionAsync();

            Assert.IsTrue(result.IsSuccess, result.Message);
            var brainstorm = server.BrainstormDirectories[0];
            var sessionDirectory = Path.GetDirectoryName(brainstorm)!;
            var segment = Path.GetFileName(sessionDirectory);
            Assert.AreEqual(Path.Combine(temp, "visualcompanion", segment, "brainstorm"), brainstorm);
            Assert.IsFalse(
                segment.IndexOfAny(Path.GetInvalidFileNameChars()) >= 0,
                $"目录名仍含非法字符：{segment}");
            Assert.IsFalse(segment.Contains('\\') || segment.Contains('/'), $"目录名含分隔符：{segment}");
            if (OperatingSystem.IsWindows())
            {
                Assert.AreEqual("D__ws_demo", segment);
            }
        }
        finally
        {
            TryDelete(root);
        }
    }

    /// <summary>
    /// 超过保留期的会话目录在启动时清理，当前会话目录即使同样陈旧也必须保留。
    /// </summary>
    [TestMethod]
    public async Task Start_PrunesExpiredSessionDirectories_ButKeepsCurrent()
    {
        var root = NewTempDirectory();
        try
        {
            var temp = Path.Combine(root, "temp");
            var sessions = Path.Combine(temp, "visualcompanion");
            var stale = PrepareSessionDirectory(sessions, "stale-session", DateTime.UtcNow.AddDays(-30));
            var current = PrepareSessionDirectory(sessions, "current-session", DateTime.UtcNow.AddDays(-30));

            var server = new CapturingServer();
            var group = new VisualCompanionToolGroup(
                new FakeSessionContext("current-session", temp, @"D:\ws"), server, confirmationService: null);

            var result = await group.StartVisualCompanionAsync();

            Assert.IsTrue(result.IsSuccess, result.Message);
            Assert.IsFalse(Directory.Exists(stale), "超过保留期的会话目录应被清理");
            Assert.IsTrue(Directory.Exists(current), "当前会话目录必须保留，即使它同样陈旧");
        }
        finally
        {
            TryDelete(root);
        }
    }

    /// <summary>保留期内的其它会话目录不被清理（避免误删近期内容）。</summary>
    [TestMethod]
    public async Task Start_KeepsRecentSessionDirectories()
    {
        var root = NewTempDirectory();
        try
        {
            var temp = Path.Combine(root, "temp");
            var sessions = Path.Combine(temp, "visualcompanion");
            var recent = PrepareSessionDirectory(sessions, "recent-session", DateTime.UtcNow.AddDays(-1));

            var server = new CapturingServer();
            var group = new VisualCompanionToolGroup(
                new FakeSessionContext("current-session", temp, @"D:\ws"), server, confirmationService: null);

            var result = await group.StartVisualCompanionAsync();

            Assert.IsTrue(result.IsSuccess, result.Message);
            Assert.IsTrue(Directory.Exists(recent), "保留期内的会话目录不应被清理");
        }
        finally
        {
            TryDelete(root);
        }
    }

    /// <summary>造一个会话目录（<c>brainstorm/content</c> 下放一个屏幕文件）并回拨其写入时间。</summary>
    /// <param name="sessionsRoot">会话目录根。</param>
    /// <param name="sessionName">会话目录名。</param>
    /// <param name="stampUtc">目录内文件的写入时间。</param>
    /// <returns>会话目录绝对路径。</returns>
    private static string PrepareSessionDirectory(string sessionsRoot, string sessionName, DateTime stampUtc)
    {
        var directory = Path.Combine(sessionsRoot, sessionName);
        var content = Path.Combine(directory, "brainstorm", "content");
        Directory.CreateDirectory(content);
        var screen = Path.Combine(content, "screen.html");
        File.WriteAllText(screen, "<div>mockup</div>");
        File.SetLastWriteTimeUtc(screen, stampUtc);
        Directory.SetLastWriteTimeUtc(Path.Combine(directory, "brainstorm"), stampUtc);
        Directory.SetLastWriteTimeUtc(directory, stampUtc);
        return directory;
    }

    /// <summary>记录工具传入的 brainstorm 目录，供路径断言（不拉进程）。</summary>
    private sealed class CapturingServer : IVisualCompanionServer
    {
        public List<string> BrainstormDirectories { get; } = [];

        public bool IsAvailable => true;

        public Task<(VisualCompanionInfo Info, bool Reused)> StartAsync(
            string sessionKey, string assetDirectory, string brainstormDirectory,
            CancellationToken cancellationToken = default, string? ownerUserId = null)
        {
            BrainstormDirectories.Add(brainstormDirectory);
            var info = new VisualCompanionInfo(
                "http://localhost/visualcompanion",
                1,
                Path.Combine(brainstormDirectory, "content"),
                Path.Combine(brainstormDirectory, "state"),
                Pid: null,
                DateTimeOffset.UtcNow);
            return Task.FromResult<(VisualCompanionInfo, bool)>((info, false));
        }

        public VisualCompanionInfo? Stop(string sessionKey) => null;

        public VisualCompanionInfo? Get(string sessionKey) => null;
    }

    /// <summary>最小会话上下文：只提供目录推导需要的两项。</summary>
    private sealed class FakeSessionContext(
        string? sessionId, string tempDirectory, string effectiveRoot) : ISessionContext
    {
        public string? SessionId => sessionId;

        public string EffectiveRoot => effectiveRoot;

        public WorktreeSession? ActiveWorktree => null;

        public IReadOnlyList<string> AllowedRoots => [effectiveRoot];

        public string ResolveTempDirectory() => tempDirectory;

        public bool IsWithinEffectiveRoot(string path) => true;
    }
}