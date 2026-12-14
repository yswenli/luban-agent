/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WorkspaceGitScannerUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：WorkspaceGitScanner 仓库发现纯函数（DFS/深度上限/目录跳过）
*
*****************************************************************************/

using LubanAgentWebHost.Services.Git;

namespace LubanAgent.Tests;

[TestClass]
public class WorkspaceGitScannerUnitTest
{
    private string _root = "";

    [TestInitialize]
    public void Initialize()
    {
        _root = Path.Combine(Path.GetTempPath(), "luban-workspace-git-scanner-" + Guid.NewGuid().ToString("N"));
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

    /// <summary>在工作区根下造出带 .git 目录的仓库，返回其相对路径。</summary>
    private string MakeRepoDir(string relative)
    {
        var dir = Path.Combine(_root, relative);
        Directory.CreateDirectory(Path.Combine(dir, ".git"));
        return relative.Replace('\\', '/');
    }

    /// <summary>在工作区根下造出 .git 为文件形态（worktree）的仓库。</summary>
    private string MakeRepoFile(string relative)
    {
        var dir = Path.Combine(_root, relative);
        Directory.CreateDirectory(dir);
        File.WriteAllText(Path.Combine(dir, ".git"), "gitdir: ../.git/worktrees/" + relative);
        return relative.Replace('\\', '/');
    }

    [TestMethod]
    public void Discover_FlatRepos_ReturnsSortedRelativePaths()
    {
        // 故意先造 b 再造 a，验证结果仍按 ordinal 排序
        MakeRepoDir("b");
        MakeRepoDir("a");

        var repos = WorkspaceGitScanner.Discover(_root);

        CollectionAssert.AreEqual(new[] { "a", "b" }, repos.ToArray());
    }

    [TestMethod]
    public void Discover_NestedRepos_ContinuesDrillDown()
    {
        // 方案 A：命中仓库后继续下钻，发现嵌套子仓库
        MakeRepoDir(Path.Combine("a", "b"));
        MakeRepoDir("a");

        var repos = WorkspaceGitScanner.Discover(_root);

        CollectionAssert.AreEqual(new[] { "a", "a/b" }, repos.ToArray());
    }

    [TestMethod]
    public void Discover_SkippedDirectoryNames_WholeSubtreeSkipped()
    {
        MakeRepoDir(Path.Combine("node_modules", "x"));
        MakeRepoDir(Path.Combine("bin", "y"));
        MakeRepoDir(Path.Combine("obj", "y"));
        MakeRepoDir(Path.Combine(".venv", "z"));
        MakeRepoDir(Path.Combine("target", "t"));
        MakeRepoDir(Path.Combine("dist", "d"));
        MakeRepoDir(Path.Combine("node_modules", "x", "deep"));
        MakeRepoDir("keep");

        var repos = WorkspaceGitScanner.Discover(_root);

        CollectionAssert.AreEqual(new[] { "keep" }, repos.ToArray());
    }

    [TestMethod]
    public void Discover_MaxDepth_DepthBeyondLimitNotFound()
    {
        // maxDepth=3：depth 2 的 d1/d2 被发现，depth 3 的 d1/d2/d3 不被发现
        MakeRepoDir(Path.Combine("d1", "d2", "d3"));
        MakeRepoDir(Path.Combine("d1", "d2"));

        var repos = WorkspaceGitScanner.Discover(_root, maxDepth: 3);

        CollectionAssert.AreEqual(new[] { "d1/d2" }, repos.ToArray());
    }

    [TestMethod]
    public void Discover_RootIsRepo_PlusSubRepo_ReturnsDotAndSub()
    {
        MakeRepoDir(".");
        MakeRepoDir("sub");

        var repos = WorkspaceGitScanner.Discover(_root);

        CollectionAssert.AreEqual(new[] { ".", "sub" }, repos.ToArray());
    }

    [TestMethod]
    public void Discover_DotGitFileForm_CountsAsRepository()
    {
        // worktree / submodule 的 .git 是文件而非目录
        MakeRepoFile("wt");

        var repos = WorkspaceGitScanner.Discover(_root);

        CollectionAssert.AreEqual(new[] { "wt" }, repos.ToArray());
    }

    [TestMethod]
    public void Discover_MissingOrBlankRoot_ReturnsEmpty()
    {
        Assert.AreEqual(0, WorkspaceGitScanner.Discover(Path.Combine(_root, "missing")).Count);

        foreach (var root in new string?[] { null, "", "   " })
        {
            Assert.AreEqual(0, WorkspaceGitScanner.Discover(root).Count);
        }
    }
}
