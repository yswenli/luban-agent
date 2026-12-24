/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WorkspaceGitServiceUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：WorkspaceGitService 测试（读侧 repos/status/diff + 写侧 commit/push/pull/branch/冲突/生成提交信息）：假 IGitRunner 记录命令序列 + 注入工作区根与生成钩子，不真跑 git
*
*****************************************************************************/

using System.Net;
using System.Runtime.InteropServices;
using System.Text;
using LubanAgentWebHost.Services.Git;
using SAEA.MVC;
using SAEA.MVC.Results;

namespace LubanAgent.Tests;

[TestClass]
public class WorkspaceGitServiceUnitTest
{
    private string _root = "";
    private FakeGitRunner _runner = null!;
    private IGitRunner _originalRunner = null!;
    private Func<string, Task<string?>> _originalResolver = null!;
    private Func<string, string, string?, CancellationToken, Task<GitCommitMessageResult?>>? _originalGenerator = null!;
    private Func<string, Task<ActionResult?>>? _originalWriteGuard = null!;
    private Func<string, Task<GitRemoteCredential?>>? _originalCredentials = null!;

    [TestInitialize]
    public void Initialize()
    {
        _root = Path.Combine(Path.GetTempPath(), "luban-wgs-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(_root);
        _runner = new FakeGitRunner();
        _originalRunner = WorkspaceGitService.Runner;
        _originalResolver = WorkspaceGitService.WorkspaceRootResolver;
        _originalGenerator = WorkspaceGitService.MessageGenerator;
        _originalWriteGuard = WorkspaceGitService.WorkspaceWriteGuard;
        _originalCredentials = WorkspaceGitService.RemoteCredentials;
        WorkspaceGitService.Runner = _runner;
        WorkspaceGitService.WorkspaceRootResolver = _ => Task.FromResult<string?>(_root);
        // 默认关闭写守卫：本夹具直调 Core 方法且无 WebApi 请求上下文；守卫用例单独注入
        WorkspaceGitService.WorkspaceWriteGuard = null;
        // 默认关闭凭据解析：避免每个用例多一条 remote get-url 调用；凭据用例单独注入
        WorkspaceGitService.RemoteCredentials = null;
    }

    [TestCleanup]
    public void Cleanup()
    {
        // 静态钩子必须逐个复位，避免用例间串扰
        WorkspaceGitService.Runner = _originalRunner;
        WorkspaceGitService.WorkspaceRootResolver = _originalResolver;
        WorkspaceGitService.MessageGenerator = _originalGenerator;
        WorkspaceGitService.WorkspaceWriteGuard = _originalWriteGuard;
        WorkspaceGitService.RemoteCredentials = _originalCredentials;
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

    // ---- CommitAsync：勾选式提交 ----

    [TestMethod]
    public async Task CommitAsync_MixedStates_AddsUnstagedAndUntrackedThenCommits()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, "M  a.txt\n M b.txt\n?? c.txt\n", "", false),
            _ => new GitRunResult(0, "", "", false),
        };

        var envelope = EnvelopeOf(await WorkspaceGitService.CommitCoreAsync(
            Payload(new GitCommitRequest("ws", "repo1", "feat: x", new[] { "a.txt", "c.txt" }))));

        Assert.IsTrue(envelope.Success, envelope.Message);
        // a.txt 已暂存（planner 的 add 条件为「未跟踪或未暂存」）故无需 add；b.txt 未勾选且未暂存故无 restore
        CollectionAssert.AreEqual(
            new[] { "status --porcelain", "add -- c.txt", "commit -m feat: x" },
            _runner.Calls.Select(c => string.Join(' ', c.Args)).ToArray());
    }

    [TestMethod]
    public async Task CommitAsync_UnstagedCheckedPaths_AddsEachPathThenCommits()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, " M a.txt\n?? c.txt\n", "", false),
            _ => new GitRunResult(0, "", "", false),
        };

        var envelope = EnvelopeOf(await WorkspaceGitService.CommitCoreAsync(
            Payload(new GitCommitRequest("ws", "repo1", "feat: x", new[] { "a.txt", "c.txt" }))));

        Assert.IsTrue(envelope.Success, envelope.Message);
        CollectionAssert.AreEqual(
            new[] { "status --porcelain", "add -- a.txt", "add -- c.txt", "commit -m feat: x" },
            _runner.Calls.Select(c => string.Join(' ', c.Args)).ToArray());
    }

    [TestMethod]
    public async Task CommitAsync_UncheckedStagedPath_RestoresStagedBeforeCommit()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, "D  d.txt\n M e.txt\n", "", false),
            _ => new GitRunResult(0, "", "", false),
        };

        var envelope = EnvelopeOf(await WorkspaceGitService.CommitCoreAsync(
            Payload(new GitCommitRequest("ws", "repo1", "chore: y", new[] { "e.txt" }))));

        Assert.IsTrue(envelope.Success, envelope.Message);
        CollectionAssert.AreEqual(
            new[] { "status --porcelain", "add -- e.txt", "restore --staged -- d.txt", "commit -m chore: y" },
            _runner.Calls.Select(c => string.Join(' ', c.Args)).ToArray());
    }

    [TestMethod]
    public async Task CommitAsync_BlankMessage_Fails400()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, "M  a.txt\n", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var envelope = EnvelopeOf(await WorkspaceGitService.CommitCoreAsync(
            Payload(new GitCommitRequest("ws", "repo1", "  ", new[] { "a.txt" }))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "提交信息");
        // 空说明在跑 git 前即拦下，不产生任何 git 调用（更不会有写操作）
        Assert.AreEqual(0, _runner.Calls.Count);
    }

    [TestMethod]
    public async Task CommitAsync_UnmergedEntries_Fails409()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, "UU x.txt\n", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var envelope = EnvelopeOf(await WorkspaceGitService.CommitCoreAsync(
            Payload(new GitCommitRequest("ws", "repo1", "feat: x", new[] { "x.txt" }))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(409, envelope.Code);
        StringAssert.Contains(envelope.Message!, "未解决冲突");
        Assert.AreEqual(1, _runner.Calls.Count);
    }

    [TestMethod]
    public async Task CommitAsync_InvalidPayload_Fails400()
    {
        var envelope = EnvelopeOf(await WorkspaceGitService.CommitCoreAsync(null));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        Assert.AreEqual(0, _runner.Calls.Count);
    }

    [TestMethod]
    public async Task CommitAsync_CommitStepFails_Fails400WithStderr()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, "?? c.txt\n", "", false),
            "add" => new GitRunResult(0, "", "", false),
            "commit" => new GitRunResult(1, "", "fatal: empty ident name", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var envelope = EnvelopeOf(await WorkspaceGitService.CommitCoreAsync(
            Payload(new GitCommitRequest("ws", "repo1", "feat: x", new[] { "c.txt" }))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "git commit 失败");
        StringAssert.Contains(envelope.Message!, "empty ident");
    }

    // ---- PushAsync / PullAsync ----

    [TestMethod]
    public async Task PushAsync_Failure_Fails400WithStderr()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "push" => new GitRunResult(128, "", "fatal: no upstream", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var envelope = EnvelopeOf(await WorkspaceGitService.PushCoreAsync(
            Payload(new GitRepoRequest("ws", "repo1"))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "fatal");
    }

    [TestMethod]
    public async Task PushAsync_Success_ReturnsPushed()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, _) => new GitRunResult(0, "", "", false);

        var data = DataOf<FlagPayload>(await WorkspaceGitService.PushCoreAsync(
            Payload(new GitRepoRequest("ws", "repo1"))));

        Assert.IsTrue(data.Pushed);
        CollectionAssert.AreEqual(new[] { "push" }, _runner.Calls[0].Args);
    }

    [TestMethod]
    public async Task PullAsync_ConflictAfterPull_ReturnsConflictPaths()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "pull" => new GitRunResult(0, "", "", false),
            "status" => new GitRunResult(0, "UU x.txt\n M y.txt\n", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var data = DataOf<ConflictsPayload>(await WorkspaceGitService.PullCoreAsync(
            Payload(new GitRepoRequest("ws", "repo1"))));

        CollectionAssert.AreEqual(new[] { "x.txt" }, data.Conflicts.ToArray());
        CollectionAssert.AreEqual(new[] { "pull", "--no-rebase" }, _runner.Calls[0].Args);
    }

    [TestMethod]
    public async Task PullAsync_Failure_Fails400WithStderr()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "pull" => new GitRunResult(1, "", "fatal: x", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var envelope = EnvelopeOf(await WorkspaceGitService.PullCoreAsync(
            Payload(new GitRepoRequest("ws", "repo1"))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "fatal");
    }

    [TestMethod]
    public async Task PullAsync_SavedHttpsCredential_RunsWithCredential()
    {
        CreateRepo("repo1");
        var url = new GitUrlInfo(
            "https://codeup.aliyun.com/tjc/TJCES/TJCES-Mixed.git",
            GitUrlKind.Https,
            "https",
            "codeup.aliyun.com",
            443,
            null);
        WorkspaceGitService.RemoteCredentials = _ => Task.FromResult<GitRemoteCredential?>(
            new GitRemoteCredential(url, "tjc-dev", "token"));
        _runner.Responder = (_, args) => args[0] switch
        {
            "pull" => new GitRunResult(0, "", "", false),
            "status" => new GitRunResult(0, "", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        DataOf<ConflictsPayload>(await WorkspaceGitService.PullCoreAsync(
            Payload(new GitRepoRequest("ws", "repo1"))));

        Assert.AreEqual(1, _runner.CredentialCalls.Count);
        CollectionAssert.AreEqual(new[] { "pull", "--no-rebase" }, _runner.CredentialCalls[0].Args);
        Assert.AreEqual("tjc-dev", _runner.CredentialCalls[0].UserName);
        Assert.AreEqual("https://codeup.aliyun.com/tjc/TJCES/TJCES-Mixed.git", _runner.CredentialCalls[0].Url.Url);
        CollectionAssert.AreEqual(new[] { "status", "--porcelain" }, _runner.Calls[0].Args);
    }

    [TestMethod]
    public async Task PushAsync_SavedHttpsCredential_RunsWithCredential()
    {
        CreateRepo("repo1");
        var url = new GitUrlInfo(
            "https://codeup.aliyun.com/tjc/TJCES/TJCES-Mixed.git",
            GitUrlKind.Https,
            "https",
            "codeup.aliyun.com",
            443,
            null);
        WorkspaceGitService.RemoteCredentials = _ => Task.FromResult<GitRemoteCredential?>(
            new GitRemoteCredential(url, "tjc-dev", "token"));
        _runner.Responder = (_, _) => new GitRunResult(0, "", "", false);

        DataOf<FlagPayload>(await WorkspaceGitService.PushCoreAsync(
            Payload(new GitRepoRequest("ws", "repo1"))));

        Assert.AreEqual(1, _runner.CredentialCalls.Count);
        CollectionAssert.AreEqual(new[] { "push" }, _runner.CredentialCalls[0].Args);
        Assert.AreEqual(0, _runner.Calls.Count);
    }

    [TestMethod]
    public async Task PullAsync_NoCredentialPromptError_AppendsCredentialHint()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "pull" => new GitRunResult(
                128,
                "",
                "fatal: could not read Username for 'https://codeup.aliyun.com': No such device or address",
                false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var envelope = EnvelopeOf(await WorkspaceGitService.PullCoreAsync(
            Payload(new GitRepoRequest("ws", "repo1"))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "设置 → Git 凭据");
    }

    [TestMethod]
    public async Task PullAsync_WithCredentialAuthFailure_AppendsInvalidCredentialHint()
    {
        CreateRepo("repo1");
        var url = new GitUrlInfo(
            "https://codeup.aliyun.com/tjc/TJCES/TJCES-Mixed.git",
            GitUrlKind.Https,
            "https",
            "codeup.aliyun.com",
            443,
            null);
        WorkspaceGitService.RemoteCredentials = _ => Task.FromResult<GitRemoteCredential?>(
            new GitRemoteCredential(url, "tjc-dev", "stale-token"));
        _runner.Responder = (_, args) => args[0] switch
        {
            "pull" => new GitRunResult(128, "", "remote: HTTP Basic: Access denied", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var envelope = EnvelopeOf(await WorkspaceGitService.PullCoreAsync(
            Payload(new GitRepoRequest("ws", "repo1"))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "无效或已过期");
        Assert.AreEqual(1, _runner.CredentialCalls.Count);
    }

    // ---- BranchesAsync / CheckoutAsync ----

    [TestMethod]
    public async Task BranchesAsync_ParsesCurrentFlagAndSkipsBlankNames()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "branch" => new GitRunResult(0, "develop\t*\nmain\t \n\t \n", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var branches = DataOf<List<GitBranchDto>>(await WorkspaceGitService.BranchesCoreAsync("ws", "repo1"));

        Assert.AreEqual(2, branches.Count);
        Assert.AreEqual("develop", branches[0].Name);
        Assert.IsTrue(branches[0].Current);
        Assert.AreEqual("main", branches[1].Name);
        Assert.IsFalse(branches[1].Current);
        CollectionAssert.AreEqual(
            new[] { "branch", "--format=%(refname:short)\t%(HEAD)" },
            _runner.Calls[0].Args);
    }

    [TestMethod]
    public async Task CheckoutAsync_IllegalBranchName_Fails400WithoutRunnerCalls()
    {
        CreateRepo("repo1");

        var envelope = EnvelopeOf(await WorkspaceGitService.CheckoutCoreAsync(
            Payload(new GitCheckoutRequest("ws", "repo1", "foo; rm -rf"))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "分支名不合法");
        Assert.AreEqual(0, _runner.Calls.Count);
    }

    [TestMethod]
    public async Task CheckoutAsync_UnknownBranch_Fails400()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "branch" => new GitRunResult(0, "develop\t*\nmain\t \n", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var envelope = EnvelopeOf(await WorkspaceGitService.CheckoutCoreAsync(
            Payload(new GitCheckoutRequest("ws", "repo1", "nope"))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "分支不存在");
    }

    [TestMethod]
    public async Task CheckoutAsync_KnownBranch_RunsCheckout()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "branch" => new GitRunResult(0, "develop\t*\nmain\t \n", "", false),
            "checkout" => new GitRunResult(0, "Switched to branch 'main'\n", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var data = DataOf<FlagPayload>(await WorkspaceGitService.CheckoutCoreAsync(
            Payload(new GitCheckoutRequest("ws", "repo1", "main"))));

        Assert.IsTrue(data.Ok);
        CollectionAssert.AreEqual(new[] { "checkout", "main" }, _runner.Calls[^1].Args);
    }

    // ---- ResolveConflictAsync：冲突解决写回 ----

    [TestMethod]
    public async Task ResolveConflictAsync_TheirsSide_WritesBackWithoutMarkers()
    {
        var repoRoot = CreateRepo("repo1");
        var file = Path.Combine(repoRoot, "conf.txt");
        await File.WriteAllTextAsync(file, "line1\n<<<<<<< HEAD\nours\n=======\ntheirs\n>>>>>>> feature\ntail\n");

        var envelope = EnvelopeOf(await WorkspaceGitService.ResolveConflictCoreAsync(
            Payload(new GitConflictResolveRequest("ws", "repo1", "conf.txt", 0, "theirs"))));

        Assert.IsTrue(envelope.Success, envelope.Message);
        var written = await File.ReadAllTextAsync(file);
        Assert.IsFalse(written.Contains("<<<<<<<", StringComparison.Ordinal));
        Assert.IsFalse(written.Contains("=======", StringComparison.Ordinal));
        Assert.IsFalse(written.Contains(">>>>>>>", StringComparison.Ordinal));
        StringAssert.Contains(written, "theirs");
        Assert.IsFalse(written.Contains("ours", StringComparison.Ordinal));
        Assert.AreEqual(0, DataOf<RemainingPayload>(envelope).Remaining);
    }

    [TestMethod]
    public async Task ResolveConflictAsync_BlockIndexOutOfRange_Fails400()
    {
        var repoRoot = CreateRepo("repo1");
        await File.WriteAllTextAsync(
            Path.Combine(repoRoot, "conf.txt"),
            "<<<<<<< HEAD\nours\n=======\ntheirs\n>>>>>>> feature\n");

        var envelope = EnvelopeOf(await WorkspaceGitService.ResolveConflictCoreAsync(
            Payload(new GitConflictResolveRequest("ws", "repo1", "conf.txt", 5, "ours"))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "冲突块序号越界");
    }

    [TestMethod]
    public async Task ResolveConflictAsync_BrokenMarkers_Fails400()
    {
        var repoRoot = CreateRepo("repo1");
        // 缺结束标记 >>>>>>>
        await File.WriteAllTextAsync(
            Path.Combine(repoRoot, "conf.txt"),
            "<<<<<<< HEAD\nours\n=======\ntheirs\n");

        var envelope = EnvelopeOf(await WorkspaceGitService.ResolveConflictCoreAsync(
            Payload(new GitConflictResolveRequest("ws", "repo1", "conf.txt", 0, "ours"))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "冲突标记不完整");
    }

    // ---- ConflictAsync：冲突块读取（按块左右对比的数据源）----

    [TestMethod]
    public async Task ConflictAsync_TwoBlocks_ReturnsBothSidesAndLabels()
    {
        var repoRoot = CreateRepo("repo1");
        await File.WriteAllTextAsync(
            Path.Combine(repoRoot, "conf.txt"),
            "head\n<<<<<<< HEAD\nours1\nours2\n=======\ntheirs1\n>>>>>>> feature\nmid\n<<<<<<< HEAD\nours3\n=======\ntheirs3\n>>>>>>> feature\ntail\n");
        _runner.Responder = (_, args) => args switch
        {
            ["branch", "--show-current"] => new GitRunResult(0, "develop\n", "", false),
            ["name-rev", "--name-only", "MERGE_HEAD"] => new GitRunResult(0, "origin/develop~2\n", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var dto = DataOf<GitConflictDetailDto>(await WorkspaceGitService.ConflictCoreAsync("ws", "repo1", "conf.txt"));

        Assert.AreEqual("conf.txt", dto.Path);
        Assert.AreEqual("develop", dto.OursBranch);
        Assert.AreEqual("origin/develop~2", dto.TheirsRef);
        Assert.AreEqual(2, dto.Blocks.Count);

        // 第一块：第 2 行起，我们侧两行、传入侧一行
        Assert.AreEqual(2, dto.Blocks[0].StartLine);
        Assert.AreEqual(2, dto.Blocks[0].Ours.Count);
        Assert.AreEqual("ours1", dto.Blocks[0].Ours[0].Text);
        Assert.AreEqual("ours2", dto.Blocks[0].Ours[1].Text);
        Assert.AreEqual("ctx", dto.Blocks[0].Ours[0].Kind);
        Assert.IsNull(dto.Blocks[0].Ours[0].OldNo);
        Assert.IsNull(dto.Blocks[0].Ours[0].NewNo);
        Assert.AreEqual(1, dto.Blocks[0].Theirs.Count);
        Assert.AreEqual("theirs1", dto.Blocks[0].Theirs[0].Text);
        Assert.AreEqual("ctx", dto.Blocks[0].Theirs[0].Kind);

        // 第二块：第 9 行起
        Assert.AreEqual(9, dto.Blocks[1].StartLine);
        Assert.AreEqual(1, dto.Blocks[1].Ours.Count);
        Assert.AreEqual("ours3", dto.Blocks[1].Ours[0].Text);
        Assert.AreEqual("theirs3", dto.Blocks[1].Theirs[0].Text);
    }

    [TestMethod]
    public async Task ConflictAsync_NameRevFails_TheirsRefNullAndStillOk()
    {
        var repoRoot = CreateRepo("repo1");
        await File.WriteAllTextAsync(
            Path.Combine(repoRoot, "conf.txt"),
            "<<<<<<< HEAD\nours\n=======\ntheirs\n>>>>>>> feature\n");
        _runner.Responder = (_, args) => args[0] switch
        {
            "branch" => new GitRunResult(0, "develop\n", "", false),
            "name-rev" => new GitRunResult(128, "", "fatal: no such ref", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var dto = DataOf<GitConflictDetailDto>(await WorkspaceGitService.ConflictCoreAsync("ws", "repo1", "conf.txt"));

        Assert.AreEqual("develop", dto.OursBranch);
        Assert.IsNull(dto.TheirsRef);
        Assert.AreEqual(1, dto.Blocks.Count);
        // 两次 name-rev 都试过（MERGE_HEAD → REBASE_HEAD 兜底）
        Assert.IsTrue(_runner.Calls.Any(c => c.Args.SequenceEqual(new[] { "name-rev", "--name-only", "MERGE_HEAD" })));
        Assert.IsTrue(_runner.Calls.Any(c => c.Args.SequenceEqual(new[] { "name-rev", "--name-only", "REBASE_HEAD" })));
    }

    [TestMethod]
    public async Task ConflictAsync_NoMarkers_ReturnsEmptyBlocks()
    {
        var repoRoot = CreateRepo("repo1");
        await File.WriteAllTextAsync(Path.Combine(repoRoot, "plain.txt"), "no conflict here\n");
        _runner.Responder = (_, args) => args[0] switch
        {
            "branch" => new GitRunResult(0, "", "", false),
            "name-rev" => new GitRunResult(128, "", "fatal: no such ref", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var dto = DataOf<GitConflictDetailDto>(await WorkspaceGitService.ConflictCoreAsync("ws", "repo1", "plain.txt"));

        Assert.AreEqual(0, dto.Blocks.Count);
        Assert.IsNull(dto.OursBranch);
        Assert.IsNull(dto.TheirsRef);
    }

    [TestMethod]
    public async Task ConflictAsync_BrokenMarkers_Fails400()
    {
        var repoRoot = CreateRepo("repo1");
        // 缺结束标记 >>>>>>>
        await File.WriteAllTextAsync(
            Path.Combine(repoRoot, "conf.txt"),
            "<<<<<<< HEAD\nours\n=======\ntheirs\n");

        var envelope = EnvelopeOf(await WorkspaceGitService.ConflictCoreAsync("ws", "repo1", "conf.txt"));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "冲突标记不完整");
    }

    [TestMethod]
    public async Task ConflictAsync_PathEscapesRepo_Fails400()
    {
        CreateRepo("repo1");

        var envelope = EnvelopeOf(await WorkspaceGitService.ConflictCoreAsync("ws", "repo1", "../x.txt"));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "文件路径不合法");
    }

    [TestMethod]
    public async Task ConflictAsync_MissingFile_Fails400()
    {
        CreateRepo("repo1");

        var envelope = EnvelopeOf(await WorkspaceGitService.ConflictCoreAsync("ws", "repo1", "nope.txt"));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "文件不存在");
    }

    // ---- FinishConflictAsync：标记已解决 / 中止合并 ----

    [TestMethod]
    public async Task FinishConflictAsync_Mark_StagesFile()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "add" => new GitRunResult(0, "", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var data = DataOf<FlagPayload>(await WorkspaceGitService.FinishConflictCoreAsync(
            Payload(new GitConflictFinishRequest("ws", "repo1", "a.txt", "mark"))));

        Assert.IsTrue(data.Ok);
        CollectionAssert.AreEqual(new[] { "add", "--", "a.txt" }, _runner.Calls[0].Args);
    }

    [TestMethod]
    public async Task FinishConflictAsync_Abort_RebaseInProgress_RunsRebaseAbort()
    {
        var repoRoot = CreateRepo("repo1");
        Directory.CreateDirectory(Path.Combine(repoRoot, ".git", "rebase-merge"));
        _runner.Responder = (_, _) => new GitRunResult(0, "", "", false);

        var data = DataOf<FlagPayload>(await WorkspaceGitService.FinishConflictCoreAsync(
            Payload(new GitConflictFinishRequest("ws", "repo1", "a.txt", "abort"))));

        Assert.IsTrue(data.Ok);
        CollectionAssert.AreEqual(new[] { "rebase", "--abort" }, _runner.Calls[0].Args);
    }

    [TestMethod]
    public async Task FinishConflictAsync_Abort_NoRebaseDir_RunsMergeAbort()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, _) => new GitRunResult(0, "", "", false);

        var data = DataOf<FlagPayload>(await WorkspaceGitService.FinishConflictCoreAsync(
            Payload(new GitConflictFinishRequest("ws", "repo1", "a.txt", "abort"))));

        Assert.IsTrue(data.Ok);
        CollectionAssert.AreEqual(new[] { "merge", "--abort" }, _runner.Calls[0].Args);
    }

    [TestMethod]
    public async Task FinishConflictAsync_UnknownAction_Fails400()
    {
        CreateRepo("repo1");

        var envelope = EnvelopeOf(await WorkspaceGitService.FinishConflictCoreAsync(
            Payload(new GitConflictFinishRequest("ws", "repo1", "a.txt", "explode"))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "未知操作");
    }

    // ---- GenerateMessageAsync：LLM 生成提交信息 ----

    [TestMethod]
    public async Task GenerateMessageAsync_GeneratorInjected_ReturnsMessage()
    {
        CreateRepo("repo1");
        string? capturedDiff = null;
        WorkspaceGitService.MessageGenerator = (diff, _, _, _) =>
        {
            capturedDiff = diff;
            return Task.FromResult<GitCommitMessageResult?>(new GitCommitMessageResult("feat: 测试", null));
        };
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, " M a.txt\n?? c.txt\n", "", false),
            "diff" => new GitRunResult(0, "@@ -1 +1 @@\n-old\n+new\n", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var data = DataOf<MessagePayload>(await WorkspaceGitService.GenerateMessageCoreAsync(
            Payload(new GitGenerateMessageRequest("ws", "repo1", new[] { "a.txt" })),
            CancellationToken.None));

        Assert.AreEqual("feat: 测试", data.Message);
        StringAssert.Contains(capturedDiff!, "@@ -1 +1 @@");
        // 摘要含 diff --stat 与 diff 两次调用
        Assert.IsTrue(_runner.Calls.Any(c => c.Args.SequenceEqual(new[] { "diff", "--stat", "--", "a.txt" })));
        Assert.IsTrue(_runner.Calls.Any(c => c.Args.SequenceEqual(new[] { "diff", "--", "a.txt" })));
    }

    [TestMethod]
    public async Task GenerateMessageAsync_NoGenerator_Fails503()
    {
        CreateRepo("repo1");
        WorkspaceGitService.MessageGenerator = null;

        var envelope = EnvelopeOf(await WorkspaceGitService.GenerateMessageCoreAsync(
            Payload(new GitGenerateMessageRequest("ws", "repo1", null)),
            CancellationToken.None));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(503, envelope.Code);
        StringAssert.Contains(envelope.Message!, "模型能力未就绪");
    }

    [TestMethod]
    public async Task GenerateMessageAsync_UnknownPath_Fails400()
    {
        CreateRepo("repo1");
        WorkspaceGitService.MessageGenerator = (_, _, _, _) => Task.FromResult<GitCommitMessageResult?>(
            new GitCommitMessageResult("feat: x", null));
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, " M a.txt\n", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var envelope = EnvelopeOf(await WorkspaceGitService.GenerateMessageCoreAsync(
            Payload(new GitGenerateMessageRequest("ws", "repo1", new[] { "nope.txt" })),
            CancellationToken.None));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
    }

    // ---- UndoAsync：未跟踪 / 索引新增 / 已跟踪 ----

    [TestMethod]
    public async Task UndoAsync_UntrackedFile_DeletesFile()
    {
        var repoRoot = CreateRepo("repo1");
        var file = Path.Combine(repoRoot, "new.txt");
        File.WriteAllText(file, "x");
        _runner.Responder = (_, args) => args[0] == "status"
            ? new GitRunResult(0, "?? new.txt\n", "", false)
            : throw new InvalidOperationException("意外的命令：" + string.Join(' ', args));

        var envelope = EnvelopeOf(await WorkspaceGitService.UndoCoreAsync(
            Payload(new GitFileRequest("ws", "repo1", "new.txt"))));

        Assert.IsTrue(envelope.Success);
        Assert.IsFalse(File.Exists(file));
        Assert.AreEqual(1, _runner.Calls.Count);
    }

    [TestMethod]
    public async Task UndoAsync_IndexAddedFile_RestoresThenDeletes()
    {
        var repoRoot = CreateRepo("repo1");
        var file = Path.Combine(repoRoot, "added.txt");
        File.WriteAllText(file, "x");
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, "A  added.txt\n", "", false),
            "restore" => new GitRunResult(0, "", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var envelope = EnvelopeOf(await WorkspaceGitService.UndoCoreAsync(
            Payload(new GitFileRequest("ws", "repo1", "added.txt"))));

        Assert.IsTrue(envelope.Success);
        Assert.IsFalse(File.Exists(file));
        CollectionAssert.AreEqual(new[] { "restore", "--staged", "--", "added.txt" }, _runner.Calls[1].Args);
    }

    [TestMethod]
    public async Task UndoAsync_TrackedFile_RestoresFromHead()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, " M a.txt\n", "", false),
            "restore" => new GitRunResult(0, "", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var envelope = EnvelopeOf(await WorkspaceGitService.UndoCoreAsync(
            Payload(new GitFileRequest("ws", "repo1", "a.txt"))));

        Assert.IsTrue(envelope.Success);
        CollectionAssert.AreEqual(
            new[] { "restore", "--source=HEAD", "--staged", "--worktree", "--", "a.txt" },
            _runner.Calls[1].Args);
    }

    [TestMethod]
    public async Task UndoAsync_NoChange_Fails400()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] == "status"
            ? new GitRunResult(0, "", "", false)
            : throw new InvalidOperationException("意外的命令：" + string.Join(' ', args));

        var envelope = EnvelopeOf(await WorkspaceGitService.UndoCoreAsync(
            Payload(new GitFileRequest("ws", "repo1", "a.txt"))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "该文件已无未提交变更");
    }

    // ---- IgnoreAsync：已跟踪 / 未跟踪 ----

    [TestMethod]
    public async Task IgnoreAsync_TrackedFile_RunsRmCachedAndWritesRule()
    {
        var repoRoot = CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, " M a.txt\n", "", false),
            "ls-files" => new GitRunResult(0, "a.txt\n", "", false),
            "rm" => new GitRunResult(0, "", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var envelope = EnvelopeOf(await WorkspaceGitService.IgnoreCoreAsync(
            Payload(new GitFileRequest("ws", "repo1", "a.txt"))));

        Assert.IsTrue(envelope.Success);
        CollectionAssert.AreEqual(new[] { "rm", "--cached", "-f", "--", "a.txt" }, _runner.Calls[2].Args);
        StringAssert.Contains(File.ReadAllText(Path.Combine(repoRoot, ".gitignore")), "/a.txt");
    }

    [TestMethod]
    public async Task IgnoreAsync_UntrackedFile_OnlyWritesRule()
    {
        var repoRoot = CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, "?? new.txt\n", "", false),
            "ls-files" => new GitRunResult(1, "", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var envelope = EnvelopeOf(await WorkspaceGitService.IgnoreCoreAsync(
            Payload(new GitFileRequest("ws", "repo1", "new.txt"))));

        Assert.IsTrue(envelope.Success);
        Assert.AreEqual(2, _runner.Calls.Count);
        StringAssert.Contains(File.ReadAllText(Path.Combine(repoRoot, ".gitignore")), "/new.txt");
    }

    [TestMethod]
    public async Task IgnoreAsync_GitIgnoreItself_Fails400()
    {
        CreateRepo("repo1");

        var envelope = EnvelopeOf(await WorkspaceGitService.IgnoreCoreAsync(
            Payload(new GitFileRequest("ws", "repo1", ".gitignore"))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        Assert.AreEqual(0, _runner.Calls.Count);
    }

    [TestMethod]
    public async Task UndoAsync_ConflictEntry_Fails400()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] == "status"
            ? new GitRunResult(0, "UU a.txt\n", "", false)
            : throw new InvalidOperationException("意外的命令：" + string.Join(' ', args));

        var envelope = EnvelopeOf(await WorkspaceGitService.UndoCoreAsync(
            Payload(new GitFileRequest("ws", "repo1", "a.txt"))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "未解决冲突");
        Assert.AreEqual(1, _runner.Calls.Count);
    }

    [TestMethod]
    public async Task UndoAsync_RenameEntry_Fails400()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] == "status"
            ? new GitRunResult(0, "R  old.txt -> new.txt\n", "", false)
            : throw new InvalidOperationException("意外的命令：" + string.Join(' ', args));

        var envelope = EnvelopeOf(await WorkspaceGitService.UndoCoreAsync(
            Payload(new GitFileRequest("ws", "repo1", "new.txt"))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "重命名");
        Assert.AreEqual(1, _runner.Calls.Count);
    }

    [TestMethod]
    public async Task UndoAsync_PathspecMatchesMultiple_Fails400()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] == "status"
            ? new GitRunResult(0, " M dir/a.txt\n M dir/b.txt\n", "", false)
            : throw new InvalidOperationException("意外的命令：" + string.Join(' ', args));

        var envelope = EnvelopeOf(await WorkspaceGitService.UndoCoreAsync(
            Payload(new GitFileRequest("ws", "repo1", "dir"))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "只能撤销单个文件");
    }

    [TestMethod]
    public async Task IgnoreAsync_ConflictFile_Fails400()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, "UU a.txt\n", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var envelope = EnvelopeOf(await WorkspaceGitService.IgnoreCoreAsync(
            Payload(new GitFileRequest("ws", "repo1", "a.txt"))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "未解决冲突");
        Assert.AreEqual(1, _runner.Calls.Count);
    }

    // ---- LogAsync：单文件历史 ----

    [TestMethod]
    public async Task LogAsync_ParsesCommits()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] == "log"
            ? new GitRunResult(0, "abc\u001fabc\u001fAlice\u001f2026-12-10T10:00:00+08:00\u001ffeat: x\u001e", "", false)
            : throw new InvalidOperationException("意外的命令：" + string.Join(' ', args));

        var commits = DataOf<List<GitCommitDto>>(await WorkspaceGitService.LogCoreAsync("ws", "repo1", "a.txt"));

        Assert.AreEqual(1, commits.Count);
        Assert.AreEqual("abc", commits[0].ShortHash);
        Assert.AreEqual("feat: x", commits[0].Subject);
        CollectionAssert.AreEqual(
            new[] { "log", "--follow", "--max-count=50", "--pretty=format:%H%x1f%h%x1f%an%x1f%aI%x1f%s%x1e", "--", "a.txt" },
            _runner.Calls[0].Args);
    }

    // ---- LogRepoCoreAsync：仓库级分页历史 ----

    [TestMethod]
    public async Task LogRepoCoreAsync_ParsesPageAndTotal()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "rev-list" => new GitRunResult(0, "42\n", "", false),
            "log" => new GitRunResult(
                0,
                "abc123\u001fabc\u001fAlice\u001f2026-12-10T10:00:00+08:00\u001ffeat: x\u001fHEAD -> develop\u001fparent1\u001e" +
                "def456\u001fdef\u001fBob\u001f2026-12-09T10:00:00+08:00\u001ffix: y\u001f\u001fparent2\u001e",
                "",
                false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var page = DataOf<GitCommitLogPageDto>(await WorkspaceGitService.LogRepoCoreAsync("ws", "repo1", 30, 30, null));

        Assert.AreEqual(42, page.Total);
        Assert.AreEqual(2, page.Commits.Count);
        Assert.AreEqual("develop", page.Commits[0].Refs![0]);
        CollectionAssert.AreEqual(new[] { "parent1" }, page.Commits[0].Parents!.ToArray());
        CollectionAssert.AreEqual(new[] { "rev-list", "--count", "HEAD" }, _runner.Calls[0].Args);
        CollectionAssert.AreEqual(
            new[] { "log", "--skip=30", "--max-count=30", "--pretty=format:%H%x1f%h%x1f%an%x1f%aI%x1f%s%x1f%D%x1f%P%x1e" },
            _runner.Calls[1].Args);
    }

    // ---- CommitFilesCoreAsync：单次提交文件清单 ----

    [TestMethod]
    public async Task CommitFilesCoreAsync_MergesNameStatusAndNumstat()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args switch
        {
            ["diff-tree", "--no-commit-id", "--name-status", "-r", "-M", "abc123"] =>
                new GitRunResult(0, "M\ta.txt\nR\told.txt\tnew.txt\nD\tb.txt\nA\timg.bin\n", "", false),
            ["diff-tree", "--no-commit-id", "--numstat", "-r", "-M", "abc123"] =>
                new GitRunResult(0, "5\t3\ta.txt\n2\t1\tnew.txt\n-\t-\timg.bin\n", "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        var files = DataOf<List<GitCommitFileDto>>(await WorkspaceGitService.CommitFilesCoreAsync("ws", "repo1", "abc123"));

        Assert.AreEqual(4, files.Count);
        var modified = files.Single(f => f.Path == "a.txt");
        Assert.AreEqual("M", modified.Status);
        Assert.AreEqual(".txt", modified.Ext);
        Assert.AreEqual(5, modified.Added);
        Assert.AreEqual(3, modified.Removed);

        var renamed = files.Single(f => f.Path == "new.txt");
        Assert.AreEqual("R", renamed.Status);
        Assert.AreEqual(2, renamed.Added);
        Assert.AreEqual(1, renamed.Removed);

        var deleted = files.Single(f => f.Path == "b.txt");
        Assert.AreEqual("D", deleted.Status);
        Assert.AreEqual(0, deleted.Added);
        Assert.AreEqual(0, deleted.Removed);

        var binary = files.Single(f => f.Path == "img.bin");
        Assert.AreEqual("A", binary.Status);
        Assert.AreEqual(0, binary.Added);
        Assert.AreEqual(0, binary.Removed);
    }

    [TestMethod]
    public async Task CommitFilesCoreAsync_InvalidHash_Fails400WithoutRunnerCalls()
    {
        CreateRepo("repo1");

        var envelope = EnvelopeOf(await WorkspaceGitService.CommitFilesCoreAsync("ws", "repo1", "abc; rm -rf"));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        Assert.AreEqual(0, _runner.Calls.Count);
    }

    // ---- DiffAsync：base=head ----

    [TestMethod]
    public async Task DiffAsync_BaseHead_RunsDiffHead()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, " M a.txt\n", "", false),
            "diff" => new GitRunResult(0, SampleDiff(), "", false),
            _ => throw new InvalidOperationException("意外的命令：" + string.Join(' ', args)),
        };

        DataOf<GitDiffDto>(await WorkspaceGitService.DiffCoreAsync("ws", "repo1", "a.txt", staged: false, baseRef: "head"));

        CollectionAssert.AreEqual(new[] { "diff", "HEAD", "--", "a.txt" }, _runner.Calls[1].Args);
    }

    // ---- 写守卫：共享只读工作区拒绝写、读不受限 ----

    [TestMethod]
    public async Task WriteCore_WorkspaceWriteGuardRejects_ReturnsGuardFailure()
    {
        CreateRepo("repo1");
        WorkspaceGitService.WorkspaceWriteGuard = _ => Task.FromResult<ActionResult?>(
            LubanAgentWebHost.Hosting.WebApi.FailJson(
                403, LubanAgentWebHost.Services.WebWorkspaceWriteGuard.SharedReadOnlyMessage));

        var envelope = EnvelopeOf(await WorkspaceGitService.CommitCoreAsync(
            Payload(new GitCommitRequest("ws", "repo1", "feat: x", new[] { "a.txt" }))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(403, envelope.Code);
        StringAssert.Contains(envelope.Message!, "共享工作区仅创建者或管理员可修改");
        Assert.AreEqual(0, _runner.Calls.Count);
    }

    [TestMethod]
    public async Task WriteCore_WorkspaceWriteGuardReceivesTrimmedWorkspaceId()
    {
        CreateRepo("repo1");
        string? seen = null;
        WorkspaceGitService.WorkspaceWriteGuard = id =>
        {
            seen = id;
            return Task.FromResult<ActionResult?>(null);
        };
        _runner.Responder = (_, args) => args[0] switch
        {
            "status" => new GitRunResult(0, "M  a.txt\n", "", false),
            _ => new GitRunResult(0, "", "", false),
        };

        var envelope = EnvelopeOf(await WorkspaceGitService.CommitCoreAsync(
            Payload(new GitCommitRequest(" ws ", "repo1", "feat: x", new[] { "a.txt" }))));

        Assert.IsTrue(envelope.Success, envelope.Message);
        Assert.AreEqual("ws", seen);
    }

    [TestMethod]
    public async Task ReadCore_WorkspaceWriteGuardNotConsulted()
    {
        CreateRepo("repo1");
        _runner.Responder = (_, args) => args.SequenceEqual(new[] { "status", "--porcelain" })
            ? new GitRunResult(0, "M  a.txt\n", "", false)
            : throw new InvalidOperationException("意外的命令：" + string.Join(' ', args));
        WorkspaceGitService.WorkspaceWriteGuard = _ => throw new InvalidOperationException("读操作不应触发写守卫");

        var dto = DataOf<GitStatusDto>(await WorkspaceGitService.StatusCoreAsync("ws", "repo1"));

        Assert.AreEqual(1, dto.Staged.Count);
    }

    // ---- 辅助 ----

    /// <summary>把入参对象压成 <c>payload</c> 内层 JSON（与前端 <c>JSON.stringify(body)</c> 同形）。</summary>
    private static string Payload<T>(T request) => AgentApiJson.Serialize(request);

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

    private static T DataOf<T>(ApiEnvelope envelope)
    {
        var data = envelope.GetData<T>();
        Assert.IsNotNull(data, "data 载荷缺失");
        return data!;
    }

    /// <summary>写侧响应的 <c>{ ok: true }</c> / <c>{ committed/pushed: true }</c> 载荷。</summary>
    private sealed record FlagPayload(bool Ok, bool Committed, bool Pushed);

    /// <summary>pull 响应的 <c>{ conflicts: [...] }</c> 载荷。</summary>
    private sealed record ConflictsPayload(List<string> Conflicts);

    /// <summary>冲突解决响应的 <c>{ remaining }</c> 载荷。</summary>
    private sealed record RemainingPayload(int Remaining);

    /// <summary>生成提交信息响应的 <c>{ message }</c> 载荷。</summary>
    private sealed record MessagePayload(string Message);

    /// <summary>假 git 执行器：记录 (repoRoot, args) 调用序列并按预设回结果，不真跑 git。</summary>
    private sealed class FakeGitRunner : IGitRunner
    {
        public List<(string RepoRoot, string[] Args)> Calls { get; } = new();

        public List<(string RepoRoot, string[] Args, GitUrlInfo Url, string UserName, string Secret)> CredentialCalls { get; } = new();

        public Func<string, IReadOnlyList<string>, GitRunResult> Responder { get; set; }
            = (_, _) => new GitRunResult(0, "", "", false);

        public Task<GitRunResult> RunAsync(string repoRoot, IReadOnlyList<string> args, TimeSpan timeout, CancellationToken ct = default)
        {
            var copied = args.ToArray();
            Calls.Add((repoRoot, copied));
            return Task.FromResult(Responder(repoRoot, copied));
        }

        public Task<GitRunResult> RunWithCredentialAsync(
            string repoRoot,
            IReadOnlyList<string> args,
            TimeSpan timeout,
            GitUrlInfo url,
            string userName,
            string secret,
            CancellationToken ct = default)
        {
            var copied = args.ToArray();
            CredentialCalls.Add((repoRoot, copied, url, userName, secret));
            return Task.FromResult(Responder(repoRoot, copied));
        }
    }
}
