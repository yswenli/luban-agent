/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： WorkspaceGitServiceUnitTest
*描述：WorkspaceGitService 读侧（repos/status/diff）测试：假 IGitRunner 记录命令序列 + 注入工作区根，不真跑 git
*
*****************************************************************************/

using System.Net;
using System.Runtime.InteropServices;
using System.Text;
using LubanAgentWebHost.Services.Git;
using SAEA.MVC.Results;

namespace LubanAgent.Tests;

[TestClass]
public class WorkspaceGitServiceUnitTest
{
    private string _root = "";
    private FakeGitRunner _runner = null!;
    private IGitRunner _originalRunner = null!;
    private Func<string, Task<string?>> _originalResolver = null!;

    [TestInitialize]
    public void Initialize()
    {
        _root = Path.Combine(Path.GetTempPath(), "luban-wgs-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(_root);
        _runner = new FakeGitRunner();
        _originalRunner = WorkspaceGitService.Runner;
        _originalResolver = WorkspaceGitService.WorkspaceRootResolver;
        WorkspaceGitService.Runner = _runner;
        WorkspaceGitService.WorkspaceRootResolver = _ => Task.FromResult<string?>(_root);
    }

    [TestCleanup]
    public void Cleanup()
    {
        WorkspaceGitService.Runner = _originalRunner;
        WorkspaceGitService.WorkspaceRootResolver = _originalResolver;
        try
        {
            Directory.Delete(_root, recursive: true);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            // 临时目录清理失败不影响断言结论
        }
    }

    // ---- StatusAsync：四分区映射 ----

    [TestMethod]
    public async Task StatusAsync_PorcelainOutput_MapsFourSections()
    {
        var repoRoot = CreateRepo("repo1");
        _runner.Responder = (_, args) => args.SequenceEqual(new[] { "status", "--porcelain" })
            ? new GitRunResult(0, "M  a.txt\n M b.txt\n?? c.txt\nUU d.txt\nMM e.txt\n", "", false)
            : throw new InvalidOperationException("意外的命令：" + string.Join(' ', args));

        var dto = DataOf<GitStatusDto>(await WorkspaceGitService.StatusCoreAsync("ws", "repo1"));

        // Staged：a（M）+ e（MM 复合态，Partial=true）
        Assert.AreEqual(2, dto.Staged.Count);
        Assert.AreEqual("a.txt", dto.Staged[0].Path);
        Assert.AreEqual("M", dto.Staged[0].State);
        Assert.IsTrue(dto.Staged[0].Staged);
        Assert.IsFalse(dto.Staged[0].Unstaged);
        Assert.IsFalse(dto.Staged[0].Partial);
        Assert.AreEqual("e.txt", dto.Staged[1].Path);
        Assert.AreEqual("MM", dto.Staged[1].State);
        Assert.IsTrue(dto.Staged[1].Staged);
        Assert.IsTrue(dto.Staged[1].Unstaged);
        Assert.IsTrue(dto.Staged[1].Partial);

        // Unstaged：b（ M）+ e（MM 同条目再出一条）
        Assert.AreEqual(2, dto.Unstaged.Count);
        Assert.AreEqual("b.txt", dto.Unstaged[0].Path);
        Assert.AreEqual("M", dto.Unstaged[0].State);
        Assert.IsFalse(dto.Unstaged[0].Staged);
        Assert.IsTrue(dto.Unstaged[0].Unstaged);
        Assert.AreEqual("e.txt", dto.Unstaged[1].Path);
        Assert.IsTrue(dto.Unstaged[1].Partial);

        // Untracked：c（?? 取 U）
        Assert.AreEqual(1, dto.Untracked.Count);
        Assert.AreEqual("c.txt", dto.Untracked[0].Path);
        Assert.AreEqual("U", dto.Untracked[0].State);
        Assert.IsTrue(dto.Untracked[0].Untracked);
        Assert.IsFalse(dto.Untracked[0].Staged);
        Assert.IsFalse(dto.Untracked[0].Unstaged);

        // Conflicts：d（UU 取双字母，只进冲突区）
        Assert.AreEqual(1, dto.Conflicts.Count);
        Assert.AreEqual("d.txt", dto.Conflicts[0].Path);
        Assert.AreEqual("UU", dto.Conflicts[0].State);
        Assert.IsTrue(dto.Conflicts[0].Unmerged);
        Assert.IsFalse(dto.Conflicts[0].Untracked);

        // 调用参数与仓库根（解析后的绝对根）
        Assert.AreEqual(1, _runner.Calls.Count);
        CollectionAssert.AreEqual(new[] { "status", "--porcelain" }, _runner.Calls[0].Args);
        Assert.AreEqual(Path.TrimEndingDirectorySeparator(Path.GetFullPath(repoRoot)), _runner.Calls[0].RepoRoot);
    }

    // ---- DiffAsync：tracked / staged / untracked / binary ----

    [TestMethod]
    public async Task DiffAsync_TrackedUnstaged_RunsPlainDiffAndAnnotates()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, " M a.txt\n", "", false),
            "diff" => new GitRunResult(0, SampleDiff(), "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var dto = DataOf<GitDiffDto>(await WorkspaceGitService.DiffCoreAsync("ws", "repo1", "a.txt", staged: false));

        Assert.IsFalse(dto.Binary);
        Assert.AreEqual(1, dto.Added);
        Assert.AreEqual(1, dto.Removed);
        Assert.AreEqual(4, dto.Lines.Count);
        CollectionAssert.AreEqual(new[] { "hunk", "ctx", "del", "add" }, dto.Lines.Select(l => l.Kind).ToArray());
        Assert.IsNull(dto.Lines[2].NewNo);
        Assert.AreEqual(2, dto.Lines[2].OldNo);
        Assert.IsNull(dto.Lines[3].OldNo);
        Assert.AreEqual(2, dto.Lines[3].NewNo);

        Assert.AreEqual(2, _runner.Calls.Count);
        CollectionAssert.AreEqual(new[] { "status", "--porcelain", "--", "a.txt" }, _runner.Calls[0].Args);
        CollectionAssert.AreEqual(new[] { "diff", "--", "a.txt" }, _runner.Calls[1].Args);
    }

    [TestMethod]
    public async Task DiffAsync_TrackedStaged_AddsCachedFlag()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, "M  a.txt\n", "", false),
            "diff" => new GitRunResult(0, SampleDiff(), "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        DataOf<GitDiffDto>(await WorkspaceGitService.DiffCoreAsync("ws", "repo1", "a.txt", staged: true));

        Assert.AreEqual(2, _runner.Calls.Count);
        CollectionAssert.AreEqual(new[] { "diff", "--cached", "--", "a.txt" }, _runner.Calls[1].Args);
    }

    [TestMethod]
    public async Task DiffAsync_Untracked_UsesNoIndexWithNullDevice()
    {
        CreateRepo("repo1");
        var nullDevice = RuntimeInformation.IsOSPlatform(OSPlatform.Windows) ? "NUL" : "/dev/null";
        var expectedFull = Path.TrimEndingDirectorySeparator(Path.GetFullPath(Path.Combine(_root, "repo1", "x.txt")));
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, "?? x.txt\n", "", false),
            "diff" => new GitRunResult(1, "--- /dev/null\n+++ b/x.txt\n@@ -0,0 +1 @@\n+hello\n", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var dto = DataOf<GitDiffDto>(await WorkspaceGitService.DiffCoreAsync("ws", "repo1", "x.txt", staged: false));

        Assert.IsFalse(dto.Binary);
        Assert.AreEqual(1, dto.Added);
        Assert.AreEqual(0, dto.Removed);
        Assert.AreEqual(2, _runner.Calls.Count);
        CollectionAssert.AreEqual(
            new[] { "diff", "--no-index", "--", nullDevice, expectedFull },
            _runner.Calls[1].Args);
    }

    [TestMethod]
    public async Task DiffAsync_BinaryOutput_ReturnsBinaryDto()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, " M img.bin\n", "", false),
            "diff" => new GitRunResult(0, "Binary files a/img.bin and b/img.bin differ\n", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var dto = DataOf<GitDiffDto>(await WorkspaceGitService.DiffCoreAsync("ws", "repo1", "img.bin", staged: false));

        Assert.IsTrue(dto.Binary);
        Assert.AreEqual(0, dto.Lines.Count);
        Assert.AreEqual(0, dto.Added);
        Assert.AreEqual(0, dto.Removed);
    }

    // ---- ReposAsync：仓库列表 ----

    [TestMethod]
    public async Task ReposAsync_TwoRepos_CollectsStatusBranchAndUpstream()
    {
        CreateRepo("repo1");
        CreateRepo(Path.Combine("sub", "repo2"));
        _runner.Responder = (repoRoot, args) =>
        {
            var isRepo1 = repoRoot.EndsWith("repo1", StringComparison.Ordinal);
            return args[0] switch
            {
                "status" => isRepo1
                    ? new GitRunResult(0, "M  x.txt\n?? y.txt\n", "", false)
                    : new GitRunResult(0, "UU c.txt\n", "", false),
                "branch" => isRepo1
                    ? new GitRunResult(0, "main\n", "", false)
                    : new GitRunResult(0, "\n", "", false),
                "rev-list" => isRepo1
                    ? new GitRunResult(0, "1\t3\n", "", false)
                    : new GitRunResult(128, "", "fatal: no upstream branch", false),
                _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
            };
        };

        var repos = DataOf<List<GitRepoDto>>(await WorkspaceGitService.ReposCoreAsync("ws"));

        Assert.AreEqual(2, repos.Count);

        var repo1 = repos.Single(r => r.Root == "repo1");
        Assert.AreEqual("main", repo1.Branch);
        Assert.AreEqual(3, repo1.Ahead);
        Assert.AreEqual(1, repo1.Behind);
        Assert.IsTrue(repo1.HasUpstream);
        Assert.AreEqual(2, repo1.ChangeCount);
        Assert.AreEqual(0, repo1.ConflictCount);

        var repo2 = repos.Single(r => r.Root == "sub/repo2");
        Assert.IsNull(repo2.Branch);
        Assert.IsNull(repo2.Ahead);
        Assert.IsNull(repo2.Behind);
        Assert.IsFalse(repo2.HasUpstream);
        Assert.AreEqual(1, repo2.ChangeCount);
        Assert.AreEqual(1, repo2.ConflictCount);

        // 每仓库三条命令：status / branch / rev-list
        Assert.AreEqual(6, _runner.Calls.Count);
        CollectionAssert.AreEqual(new[] { "rev-list", "--left-right", "--count", "@{u}...HEAD" }, _runner.Calls[2].Args);
    }

    // ---- 非法路径与 workspaceId 解析 ----

    [TestMethod]
    public async Task StatusAsync_EscapingRepo_Fails400()
    {
        var envelope = EnvelopeOf(await WorkspaceGitService.StatusCoreAsync("ws", "../x"));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "仓库路径不合法或不存在");
        Assert.AreEqual(0, _runner.Calls.Count);
    }

    [TestMethod]
    public async Task ReposAsync_BlankWorkspaceId_Fails400()
    {
        var envelope = EnvelopeOf(await WorkspaceGitService.ReposCoreAsync(" "));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
    }

    [TestMethod]
    public async Task ReposAsync_NoRootPath_Fails404()
    {
        WorkspaceGitService.WorkspaceRootResolver = _ => Task.FromResult<string?>(null);

        var envelope = EnvelopeOf(await WorkspaceGitService.ReposCoreAsync("ws"));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(404, envelope.Code);
    }

    [TestMethod]
    public async Task StatusAsync_GitNotFound_Fails503()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, _) => throw new GitNotFoundException("找不到 git 可执行文件");

        var envelope = EnvelopeOf(await WorkspaceGitService.StatusCoreAsync("ws", "repo1"));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(503, envelope.Code);
        StringAssert.Contains(envelope.Message!, "找不到 git");
    }

    // ---- 辅助 ----

    /// <summary>造一个含 <c>.git</c> 的仓库目录，返回其绝对路径。</summary>
    private string CreateRepo(string relative)
    {
        var full = Path.Combine(_root, relative);
        Directory.CreateDirectory(Path.Combine(full, ".git"));
        return full;
    }

    private static string SampleDiff()
        => "diff --git a/a.txt b/a.txt\n"
           + "index 111..222 100644\n"
           + "--- a/a.txt\n"
           + "+++ b/a.txt\n"
           + "@@ -1,2 +1,2 @@\n"
           + " ctx\n"
           + "-old\n"
           + "+new\n";

    private static ApiEnvelope EnvelopeOf(ActionResult result)
    {
        Assert.IsTrue(result is JsonResult, $"期望 JsonResult，实际 {result.GetType().Name}");
        var body = Encoding.UTF8.GetString(((JsonResult)result).Content);
        var envelope = AgentApiJson.Deserialize<ApiEnvelope>(body);
        Assert.IsNotNull(envelope, "响应壳反序列化失败：" + body);
        return envelope!;
    }

    private static T DataOf<T>(ActionResult result)
    {
        var envelope = EnvelopeOf(result);
        Assert.IsTrue(envelope.Success, $"期望成功，实际 {envelope.Code}：{envelope.Message}");
        var data = envelope.GetData<T>();
        Assert.IsNotNull(data, "data 载荷缺失");
        return data!;
    }

    /// <summary>假 git 执行器：记录 (repoRoot, args) 调用序列并按预设回结果，不真跑 git。</summary>
    private sealed class FakeGitRunner : IGitRunner
    {
        public List<(string RepoRoot, string[] Args)> Calls { get; } = new();

        public Func<string, IReadOnlyList<string>, GitRunResult> Responder { get; set; }
            = (_, _) => new GitRunResult(0, "", "", false);

        public Task<GitRunResult> RunAsync(string repoRoot, IReadOnlyList<string> args, TimeSpan timeout, CancellationToken ct = default)
        {
            var copied = args.ToArray();
            Calls.Add((repoRoot, copied));
            return Task.FromResult(Responder(repoRoot, copied));
        }
    }
}
