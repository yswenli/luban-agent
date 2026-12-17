/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WorkspaceGitIntegrationUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：Git 管理页签真实仓库集成冒烟（真跑 git：仓库发现 / 状态 / diff / 提交 / 切分支 / 冲突解决全流程），
*
*      每个用例在独立临时目录里建真实仓库、测后清理；git 不可用时用例 Inconclusive 而非伪造通过
*
*****************************************************************************/

using System.Text;
using System.Text.Json.Nodes;
using LubanAgentWebHost.Services.Git;
using SAEA.MVC.Results;

namespace LubanAgent.Tests;

/// <summary>
/// Git 管理页签的真实 git 集成冒烟。
/// </summary>
/// <remarks>
/// <para>
/// 与 <see cref="WorkspaceGitServiceUnitTest"/>（假 <see cref="IGitRunner"/>，不真跑 git）互补：
/// 这里把 <see cref="WorkspaceGitService.Runner"/> 注入真实的 <see cref="GitRunner"/>，
/// 只替换工作区根解析（指向本次临时根）与提交信息生成（置 null，不触发 LLM 真调用），
/// 验证「git 真实输出」到「服务 DTO / 响应壳」的整条通路。
/// </para>
/// <para>
/// 临时仓库自带 <c>user.email</c>/<c>user.name</c>/<c>core.autocrlf=false</c>/<c>commit.gpgsign=false</c>，
/// 避免受开发机全局 git 配置（尤其 Windows 的 autocrlf 换行转换）影响断言；
/// 不创建任何远端，<c>push</c>/<c>pull</c> 不在本次冒烟范围内。
/// </para>
/// <para>
/// 开发机未安装 git 时每个用例走 <see cref="Assert.Inconclusive(string)"/>（环境原因）；
/// 其余任何失败都必须是真实失败，不得用 Inconclusive 掩盖。
/// </para>
/// </remarks>
[TestClass]
[DoNotParallelize]
public class WorkspaceGitIntegrationUnitTest
{
    /// <summary>单条 git 命令超时。</summary>
    private static readonly TimeSpan GitTimeout = TimeSpan.FromSeconds(30);

    /// <summary>本次用例的临时工作区根。</summary>
    private string _root = "";

    private IGitRunner _originalRunner = null!;
    private Func<string, Task<string?>> _originalResolver = null!;
    private Func<string, string, string?, CancellationToken, Task<GitCommitMessageResult?>>? _originalGenerator = null!;
    private Func<string, Task<ActionResult?>>? _originalWriteGuard = null!;

    /// <summary>环境是否具备 git（<c>git --version</c> 探测结果）。</summary>
    private bool _gitAvailable;

    [TestInitialize]
    public void Initialize()
    {
        _root = Path.Combine(Path.GetTempPath(), "luban-git-it-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(_root);

        // 静态钩子先存原值，再按集成冒烟口径注入
        _originalRunner = WorkspaceGitService.Runner;
        _originalResolver = WorkspaceGitService.WorkspaceRootResolver;
        _originalGenerator = WorkspaceGitService.MessageGenerator;
        _originalWriteGuard = WorkspaceGitService.WorkspaceWriteGuard;

        WorkspaceGitService.Runner = new GitRunner();
        WorkspaceGitService.WorkspaceRootResolver = _ => Task.FromResult<string?>(_root);
        WorkspaceGitService.MessageGenerator = null;
        // 集成冒烟直调 Core 方法且无 WebApi 请求上下文：关闭默认写守卫（否则每个写用例都会触发 403）
        WorkspaceGitService.WorkspaceWriteGuard = null;

        _gitAvailable = ProbeGit();
    }

    [TestCleanup]
    public void Cleanup()
    {
        // 静态钩子逐个复位（含 MessageGenerator 恢复原默认实现），避免与其它用例串扰
        WorkspaceGitService.Runner = _originalRunner;
        WorkspaceGitService.WorkspaceRootResolver = _originalResolver;
        WorkspaceGitService.MessageGenerator = _originalGenerator;
        WorkspaceGitService.WorkspaceWriteGuard = _originalWriteGuard;

        DeleteTempRoot(_root);
    }

    // ---- A. 仓库发现 + 状态 + diff ----

    /// <summary>A1：工作区扫描能发现真实仓库，响应 JSON 里带仓库相对路径。</summary>
    [TestMethod]
    public async Task ReposCoreAsync_RealRepo_DiscoversRepoA()
    {
        EnsureGit();
        await CreateDirtyRepoAAsync();

        var result = await WorkspaceGitService.ReposCoreAsync("ws-smoke");

        // 响应 JSON 原文即含仓库相对路径（前端按 root 定位）
        var body = JsonBody(result);
        StringAssert.Contains(body, "repo-a");

        var repos = DataOf<List<GitRepoDto>>(result);
        var repo = repos.Single(item => item.Root == "repo-a");

        // a.txt 已修改 + b.txt 未跟踪 = 2 条变更；无上游故 ahead/behind 为 null
        Assert.AreEqual(2, repo.ChangeCount);
        Assert.AreEqual(0, repo.ConflictCount);
        Assert.IsFalse(repo.HasUpstream);
        Assert.IsNull(repo.Ahead);
        Assert.IsNull(repo.Behind);
        Assert.IsFalse(string.IsNullOrWhiteSpace(repo.Branch));

        // JsonNode 视角同样能取到 root 字段（camelCase 传输口径）
        var roots = JsonNode.Parse(body)!["data"]!.AsArray()
            .Select(item => item!["root"]!.GetValue<string>())
            .ToList();
        CollectionAssert.Contains(roots, "repo-a");
    }

    /// <summary>A2：真实 porcelain 输出按四分区落位（未跟踪 b.txt、未暂存 a.txt）。</summary>
    [TestMethod]
    public async Task StatusCoreAsync_DirtyRepo_MapsUntrackedAndUnstaged()
    {
        EnsureGit();
        await CreateDirtyRepoAAsync();

        var status = DataOf<GitStatusDto>(await WorkspaceGitService.StatusCoreAsync("ws-smoke", "repo-a"));

        Assert.AreEqual(1, status.Untracked.Count);
        Assert.AreEqual("b.txt", status.Untracked[0].Path);
        Assert.IsTrue(status.Untracked[0].Untracked);
        Assert.AreEqual("U", status.Untracked[0].State);

        Assert.AreEqual(1, status.Unstaged.Count);
        Assert.AreEqual("a.txt", status.Unstaged[0].Path);
        Assert.IsTrue(status.Unstaged[0].Unstaged);
        Assert.AreEqual("M", status.Unstaged[0].State);

        Assert.AreEqual(0, status.Staged.Count);
        Assert.AreEqual(0, status.Conflicts.Count);
    }

    /// <summary>A3：未跟踪文件走 <c>diff --no-index</c> 通路，产出 add 行且新行号从 1 起。</summary>
    [TestMethod]
    public async Task DiffCoreAsync_UntrackedFile_NoIndexPathWithNewLineNumbers()
    {
        EnsureGit();
        await CreateDirtyRepoAAsync();

        var diff = DataOf<GitDiffDto>(await WorkspaceGitService.DiffCoreAsync("ws-smoke", "repo-a", "b.txt", staged: false));

        Assert.IsFalse(diff.Binary);
        Assert.IsTrue(diff.Lines.Count > 0, "未跟踪文件的 diff 行不应为空");
        Assert.AreEqual(1, diff.Added);
        Assert.AreEqual(0, diff.Removed);

        Assert.IsTrue(diff.Lines.Any(line => line.Kind == "hunk"), "缺少 hunk 头行");
        var addLines = diff.Lines.Where(line => line.Kind == "add").ToList();
        Assert.AreEqual(1, addLines.Count);
        Assert.AreEqual("x", addLines[0].Text);
        Assert.AreEqual(1, addLines[0].NewNo, "未跟踪文件的新行号应从 1 起");
        Assert.IsNull(addLines[0].OldNo);
    }

    // ---- B. 提交 ----

    /// <summary>B：勾选式提交真实落库，日志含提交信息且工作区变干净。</summary>
    [TestMethod]
    public async Task CommitCoreAsync_CheckedPaths_CommitsAndLeavesCleanTree()
    {
        EnsureGit();
        var repo = await CreateDirtyRepoAAsync();

        var envelope = EnvelopeOf(await WorkspaceGitService.CommitCoreAsync(
            Payload(new GitCommitRequest("ws-smoke", "repo-a", "feat: 冒烟", new[] { "a.txt", "b.txt" }))));

        Assert.IsTrue(envelope.Success, envelope.Message);

        var log = (await GitAsync(repo, "log", "--oneline")).StdOut;
        StringAssert.Contains(log, "feat: 冒烟");

        var porcelain = (await GitAsync(repo, "status", "--porcelain")).StdOut;
        Assert.AreEqual(string.Empty, porcelain.Trim(), "提交后不应残留未提交变更：" + porcelain);
    }

    // ---- C. 分支切换（仅本地） ----

    /// <summary>C1：分支列表含当前分支；切到预建的本地分支后 HEAD 真的换了。</summary>
    [TestMethod]
    public async Task BranchesCoreAsync_ThenCheckout_SwitchesRealBranch()
    {
        EnsureGit();
        var repo = await CreateRepoAsync("repo-a", "a.txt", "line1\n", "init");
        var current = (await GitAsync(repo, "branch", "--show-current")).StdOut.Trim();
        Assert.IsFalse(string.IsNullOrEmpty(current), "init 后应处于某个分支上");

        var branches = DataOf<List<GitBranchDto>>(await WorkspaceGitService.BranchesCoreAsync("ws-smoke", "repo-a"));
        Assert.AreEqual(1, branches.Count(branch => branch.Current));
        Assert.IsTrue(branches.Any(branch => branch.Name == current && branch.Current), "分支列表里缺当前分支");

        // 只测本地分支切换：预建一个同起点分支
        await GitAsync(repo, "branch", "feature-x");

        var envelope = EnvelopeOf(await WorkspaceGitService.CheckoutCoreAsync(
            Payload(new GitCheckoutRequest("ws-smoke", "repo-a", "feature-x"))));

        Assert.IsTrue(envelope.Success, envelope.Message);
        var switched = (await GitAsync(repo, "branch", "--show-current")).StdOut.Trim();
        Assert.AreEqual("feature-x", switched);
    }

    /// <summary>C2：切不存在的分支失败（400），且 HEAD 不变。</summary>
    [TestMethod]
    public async Task CheckoutCoreAsync_UnknownBranch_Fails400()
    {
        EnsureGit();
        var repo = await CreateRepoAsync("repo-a", "a.txt", "line1\n", "init");
        var current = (await GitAsync(repo, "branch", "--show-current")).StdOut.Trim();

        var envelope = EnvelopeOf(await WorkspaceGitService.CheckoutCoreAsync(
            Payload(new GitCheckoutRequest("ws-smoke", "repo-a", "no-such-branch"))));

        Assert.IsFalse(envelope.Success);
        Assert.AreEqual(400, envelope.Code);
        StringAssert.Contains(envelope.Message!, "分支不存在");
        Assert.AreEqual(current, (await GitAsync(repo, "branch", "--show-current")).StdOut.Trim());
    }

    // ---- D + E. 冲突解决全流程 + 提交门禁 ----

    /// <summary>
    /// D/E：真实 merge 冲突 → 提交被 409 拦下 → 冲突块读取 → 取 theirs 写回
    /// → <c>mark</c> 暂存，全流程走真实 git。
    /// </summary>
    [TestMethod]
    public async Task ConflictFlow_RealMerge_ResolvesTheirsThenMarksStaged()
    {
        EnsureGit();
        var repo = await CreateRepoAsync("repo-a", "a.txt", "base\n", "init");
        var main = (await GitAsync(repo, "branch", "--show-current")).StdOut.Trim();
        Assert.IsFalse(string.IsNullOrEmpty(main));

        // 两条分支改同一行 → 必然冲突
        await GitAsync(repo, "checkout", "-b", "side");
        await File.WriteAllTextAsync(Path.Combine(repo, "a.txt"), "side-line\n");
        await GitAsync(repo, "add", "--", "a.txt");
        await GitAsync(repo, "commit", "-m", "side change");

        await GitAsync(repo, "checkout", main);
        await File.WriteAllTextAsync(Path.Combine(repo, "a.txt"), "main-line\n");
        await GitAsync(repo, "add", "--", "a.txt");
        await GitAsync(repo, "commit", "-m", "main change");

        var merge = await GitRawAsync(repo, "merge", "side");
        Assert.AreNotEqual(0, merge.ExitCode, "同一行双侧修改应产生真实合并冲突（非 0 退出）");
        var porcelainAfterMerge = (await GitAsync(repo, "status", "--porcelain")).StdOut;
        StringAssert.Contains(porcelainAfterMerge, "UU a.txt");

        // E：冲突未解决时提交必须被拦（409）
        var gate = EnvelopeOf(await WorkspaceGitService.CommitCoreAsync(
            Payload(new GitCommitRequest("ws-smoke", "repo-a", "feat: 冲突中提交", new[] { "a.txt" }))));
        Assert.IsFalse(gate.Success);
        Assert.AreEqual(409, gate.Code);
        StringAssert.Contains(gate.Message!, "未解决冲突");

        // D1：状态四分区把 a.txt 归到冲突区
        var status = DataOf<GitStatusDto>(await WorkspaceGitService.StatusCoreAsync("ws-smoke", "repo-a"));
        var conflicted = status.Conflicts.Single(entry => entry.Path == "a.txt");
        Assert.IsTrue(conflicted.Unmerged);
        Assert.AreEqual("UU", conflicted.State);

        // D2：冲突块读取（两侧文本必然不同，两侧标签至少有一个可解析）
        var detail = DataOf<GitConflictDetailDto>(await WorkspaceGitService.ConflictCoreAsync("ws-smoke", "repo-a", "a.txt"));
        Assert.IsTrue(detail.Blocks.Count >= 1, "应至少切出 1 个冲突块");
        var block = detail.Blocks[0];
        Assert.IsTrue(block.Ours.Count >= 1);
        Assert.IsTrue(block.Theirs.Count >= 1);
        Assert.AreNotEqual(block.Ours[0].Text, block.Theirs[0].Text);
        Assert.IsTrue(detail.OursBranch is not null || detail.TheirsRef is not null, "两侧标签至少应解析出一个");

        // D3：取 theirs 写回，文件里不再残留冲突标记
        var resolve = EnvelopeOf(await WorkspaceGitService.ResolveConflictCoreAsync(
            Payload(new GitConflictResolveRequest("ws-smoke", "repo-a", "a.txt", 0, "theirs"))));
        Assert.IsTrue(resolve.Success, resolve.Message);
        Assert.AreEqual(0, DataOf<RemainingPayload>(resolve).Remaining);

        var merged = await File.ReadAllTextAsync(Path.Combine(repo, "a.txt"));
        Assert.IsFalse(merged.Contains("<<<<<<<", StringComparison.Ordinal), "残留开始标记：" + merged);
        Assert.IsFalse(merged.Contains("=======", StringComparison.Ordinal), "残留分隔标记：" + merged);
        Assert.IsFalse(merged.Contains(">>>>>>>", StringComparison.Ordinal), "残留结束标记：" + merged);
        StringAssert.Contains(merged, "side-line");

        // D4：mark → 该文件真的进了暂存区（porcelain 首列为 M）
        var finish = EnvelopeOf(await WorkspaceGitService.FinishConflictCoreAsync(
            Payload(new GitConflictFinishRequest("ws-smoke", "repo-a", "a.txt", "mark"))));
        Assert.IsTrue(finish.Success, finish.Message);

        var porcelain = (await GitAsync(repo, "status", "--porcelain")).StdOut;
        var entryLine = porcelain.Split('\n')
            .Select(line => line.TrimEnd('\r'))
            .FirstOrDefault(line => line.Contains("a.txt", StringComparison.Ordinal));
        Assert.IsNotNull(entryLine, "status 输出里找不到 a.txt：" + porcelain);
        Assert.IsTrue(entryLine.StartsWith("M ", StringComparison.Ordinal), "预期已暂存，实际：" + entryLine);
        Assert.IsFalse(porcelain.Contains("UU a.txt", StringComparison.Ordinal), "冲突条目应已消失：" + porcelain);
    }

    // ---- 仓库与 git 执行辅助 ----

    /// <summary>
    /// 删除临时工作区根：git 的松散对象是只读文件（Windows 上「只读」文件不可删除），
    /// 先递归清除只读属性再删；进程句柄未释放导致的失败一律忽略，不污染断言结论。
    /// </summary>
    private static void DeleteTempRoot(string root)
    {
        if (string.IsNullOrWhiteSpace(root) || !Directory.Exists(root))
        {
            return;
        }

        try
        {
            foreach (var file in Directory.EnumerateFiles(root, "*", SearchOption.AllDirectories))
            {
                try
                {
                    File.SetAttributes(file, FileAttributes.Normal);
                }
                catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
                {
                    // 单个文件属性改不动就跳过，最终整体删除可能仍成功
                }
            }

            Directory.Delete(root, recursive: true);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            // Windows 上 git 句柄尚未释放时目录可能删不掉；临时目录残留不影响断言结论
        }
    }

    /// <summary>探测环境是否装了 git（不可用时用例走 Inconclusive）。</summary>
    private bool ProbeGit()
    {
        try
        {
            var result = new GitRunner()
                .RunAsync(_root, new[] { "--version" }, TimeSpan.FromSeconds(5))
                .GetAwaiter()
                .GetResult();
            return result.ExitCode == 0
                && result.StdOut.Contains("git version", StringComparison.OrdinalIgnoreCase);
        }
        catch (GitNotFoundException)
        {
            return false;
        }
    }

    /// <summary>git 不可用即判环境原因（仅此一处允许 Inconclusive）。</summary>
    private void EnsureGit()
    {
        if (!_gitAvailable)
        {
            Assert.Inconclusive("环境原因：未安装 git");
        }
    }

    /// <summary>
    /// 建 <c>&lt;临时根&gt;/repo-a</c> 真实仓库并做首个提交；提交身份与换行策略写入仓库本地配置，
    /// 避免受开发机全局配置影响。
    /// </summary>
    private async Task<string> CreateRepoAsync(string relative, string fileName, string content, string commitMessage)
    {
        var repoRoot = Path.Combine(_root, relative);
        Directory.CreateDirectory(repoRoot);
        await GitAsync(repoRoot, "init");
        await GitAsync(repoRoot, "config", "user.email", "smoke@luban.test");
        await GitAsync(repoRoot, "config", "user.name", "Luban Smoke");
        await GitAsync(repoRoot, "config", "core.autocrlf", "false");
        await GitAsync(repoRoot, "config", "commit.gpgsign", "false");
        await File.WriteAllTextAsync(Path.Combine(repoRoot, fileName), content);
        await GitAsync(repoRoot, "add", "--", fileName);
        await GitAsync(repoRoot, "commit", "-m", commitMessage);
        return repoRoot;
    }

    /// <summary>A/B 用例的公共现场：<c>a.txt</c> 已提交后追加一行，<c>b.txt</c> 保持未跟踪。</summary>
    private async Task<string> CreateDirtyRepoAAsync()
    {
        var repoRoot = await CreateRepoAsync("repo-a", "a.txt", "line1\n", "init");
        await File.WriteAllTextAsync(Path.Combine(repoRoot, "a.txt"), "line1\nline2\n");
        await File.WriteAllTextAsync(Path.Combine(repoRoot, "b.txt"), "x\n");
        return repoRoot;
    }

    /// <summary>跑一条不校验退出码的 git 命令（用于「预期失败」的场景，如 merge 冲突）。</summary>
    private static Task<GitRunResult> GitRawAsync(string repoRoot, params string[] args)
        => new GitRunner().RunAsync(repoRoot, args, GitTimeout);

    /// <summary>跑一条必须成功的 git 命令，失败即断言失败（附 stderr 便于定位）。</summary>
    private static async Task<GitRunResult> GitAsync(string repoRoot, params string[] args)
    {
        var result = await GitRawAsync(repoRoot, args);
        Assert.AreEqual(0, result.ExitCode, $"git {string.Join(' ', args)} 失败（{result.ExitCode}）：{result.StdErr}");
        return result;
    }

    // ---- 断言辅助（与 WorkspaceGitServiceUnitTest 同一口径） ----

    /// <summary>把入参对象压成 <c>payload</c> 内层 JSON（与前端 <c>JSON.stringify(body)</c> 同形）。</summary>
    private static string Payload<T>(T request) => AgentApiJson.Serialize(request);

    /// <summary>取响应体原文（<see cref="JsonResult"/> 的 UTF-8 字节）。</summary>
    private static string JsonBody(ActionResult result)
    {
        Assert.IsTrue(result is JsonResult, $"期望 JsonResult，实际 {result.GetType().Name}");
        return Encoding.UTF8.GetString(((JsonResult)result).Content);
    }

    private static ApiEnvelope EnvelopeOf(ActionResult result)
    {
        var body = JsonBody(result);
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

    /// <summary>冲突解决响应的 <c>{ remaining }</c> 载荷。</summary>
    private sealed record RemainingPayload(int Remaining);
}
