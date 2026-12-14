/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：GitPathGuardUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：GitPathGuard 路径校验纯函数（防逃逸/仓库根校验）
*
*****************************************************************************/

using LubanAgentWebHost.Services.Git;

namespace LubanAgent.Tests;

[TestClass]
public class GitPathGuardUnitTest
{
    private string _root = "";

    [TestInitialize]
    public void Initialize()
    {
        _root = Path.Combine(Path.GetTempPath(), "luban-git-path-guard-" + Guid.NewGuid().ToString("N"));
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

    /// <summary>在工作区根下造出带 .git 目录的仓库，返回其绝对路径。</summary>
    private string MakeRepoDir(string relative)
    {
        var dir = Path.Combine(_root, relative);
        Directory.CreateDirectory(Path.Combine(dir, ".git"));
        return dir;
    }

    // ---- TryResolveRepo ----

    [TestMethod]
    public void TryResolveRepo_RelativePath_ResolvesRepoRoot()
    {
        MakeRepoDir(Path.Combine("team", "repo"));

        var ok = GitPathGuard.TryResolveRepo(_root, "team/repo", out var repoRoot);

        Assert.IsTrue(ok);
        Assert.AreEqual(Path.GetFullPath(Path.Combine(_root, "team", "repo")), repoRoot);
    }

    [TestMethod]
    public void TryResolveRepo_BackslashSeparators_AreNormalized()
    {
        MakeRepoDir(Path.Combine("team", "repo"));

        var ok = GitPathGuard.TryResolveRepo(_root, "team\\repo", out var repoRoot);

        Assert.IsTrue(ok);
        Assert.AreEqual(Path.GetFullPath(Path.Combine(_root, "team", "repo")), repoRoot);
    }

    [TestMethod]
    public void TryResolveRepo_WorktreeDotGitFile_Succeeds()
    {
        // worktree / submodule 的 .git 是文件而非目录
        var dir = Path.Combine(_root, "repo1");
        Directory.CreateDirectory(dir);
        File.WriteAllText(Path.Combine(dir, ".git"), "gitdir: ../.git/worktrees/repo1");

        var ok = GitPathGuard.TryResolveRepo(_root, "repo1", out var repoRoot);

        Assert.IsTrue(ok);
        Assert.AreEqual(Path.GetFullPath(dir), repoRoot);
    }

    [TestMethod]
    public void TryResolveRepo_RootDotSegment_ResolvesWorkspaceRoot()
    {
        // 工作区根本身就是仓库
        MakeRepoDir(".");

        var ok = GitPathGuard.TryResolveRepo(_root, ".", out var repoRoot);

        Assert.IsTrue(ok);
        Assert.AreEqual(Path.GetFullPath(_root), repoRoot);
    }

    [TestMethod]
    public void TryResolveRepo_RootEmptySegments_ResolvesWorkspaceRoot()
    {
        // 空段 / . 段归一后同样指向根目录
        MakeRepoDir(".");

        var ok = GitPathGuard.TryResolveRepo(_root, "./", out var repoRoot);

        Assert.IsTrue(ok);
        Assert.AreEqual(Path.GetFullPath(_root), repoRoot);
    }

    [TestMethod]
    public void TryResolveRepo_ParentSegments_Fail()
    {
        MakeRepoDir("b");

        foreach (var relative in new[] { "..", "../x", "a/../../b" })
        {
            var ok = GitPathGuard.TryResolveRepo(_root, relative, out var repoRoot);

            Assert.IsFalse(ok, $"应拒绝：{relative}");
            Assert.AreEqual(string.Empty, repoRoot);
        }
    }

    [TestMethod]
    public void TryResolveRepo_AbsolutePaths_Fail()
    {
        foreach (var relative in new[] { "/etc", "C:/x", "\\\\server\\x" })
        {
            var ok = GitPathGuard.TryResolveRepo(_root, relative, out var repoRoot);

            Assert.IsFalse(ok, $"应拒绝：{relative}");
            Assert.AreEqual(string.Empty, repoRoot);
        }
    }

    [TestMethod]
    public void TryResolveRepo_BlankOrNull_Fail()
    {
        foreach (var relative in new string?[] { null, "", "   " })
        {
            var ok = GitPathGuard.TryResolveRepo(_root, relative, out var repoRoot);

            Assert.IsFalse(ok);
            Assert.AreEqual(string.Empty, repoRoot);
        }

        Assert.IsFalse(GitPathGuard.TryResolveRepo(null, "repo1", out var blankRoot));
        Assert.AreEqual(string.Empty, blankRoot);
        Assert.IsFalse(GitPathGuard.TryResolveRepo("  ", "repo1", out blankRoot));
        Assert.AreEqual(string.Empty, blankRoot);
    }

    [TestMethod]
    public void TryResolveRepo_NotARepo_Fail()
    {
        Directory.CreateDirectory(Path.Combine(_root, "plain"));

        var ok = GitPathGuard.TryResolveRepo(_root, "plain", out var repoRoot);

        Assert.IsFalse(ok);
        Assert.AreEqual(string.Empty, repoRoot);
    }

    // ---- TryResolveFilePath ----

    [TestMethod]
    public void TryResolveFilePath_RelativeFile_ResolvesFullPath()
    {
        var dir = Path.Combine(_root, "src");
        Directory.CreateDirectory(dir);
        var file = Path.Combine(dir, "main.cs");
        File.WriteAllText(file, "// demo");

        var ok = GitPathGuard.TryResolveFilePath(_root, "src/main.cs", out var fullPath);

        Assert.IsTrue(ok);
        Assert.AreEqual(Path.GetFullPath(file), fullPath);
    }

    [TestMethod]
    public void TryResolveFilePath_BackslashSeparators_AreNormalized()
    {
        var dir = Path.Combine(_root, "src");
        Directory.CreateDirectory(dir);
        var file = Path.Combine(dir, "main.cs");
        File.WriteAllText(file, "// demo");

        var ok = GitPathGuard.TryResolveFilePath(_root, "src\\main.cs", out var fullPath);

        Assert.IsTrue(ok);
        Assert.AreEqual(Path.GetFullPath(file), fullPath);
    }

    [TestMethod]
    public void TryResolveFilePath_SingleSegmentFileName_Resolves()
    {
        var file = Path.Combine(_root, "readme.md");
        File.WriteAllText(file, "# demo");

        var ok = GitPathGuard.TryResolveFilePath(_root, "readme.md", out var fullPath);

        Assert.IsTrue(ok);
        Assert.AreEqual(Path.GetFullPath(file), fullPath);
    }

    [TestMethod]
    public void TryResolveFilePath_MissingFile_Resolves()
    {
        // diff 场景允许指向尚不存在的文件
        var ok = GitPathGuard.TryResolveFilePath(_root, "src/not-yet.txt", out var fullPath);

        Assert.IsTrue(ok);
        Assert.AreEqual(Path.GetFullPath(Path.Combine(_root, "src", "not-yet.txt")), fullPath);
    }

    [TestMethod]
    public void TryResolveFilePath_ParentSegments_Fail()
    {
        foreach (var relative in new[] { "..", "a/../../b" })
        {
            var ok = GitPathGuard.TryResolveFilePath(_root, relative, out var fullPath);

            Assert.IsFalse(ok, $"应拒绝：{relative}");
            Assert.AreEqual(string.Empty, fullPath);
        }
    }

    [TestMethod]
    public void TryResolveFilePath_AbsolutePaths_Fail()
    {
        foreach (var relative in new[] { "/etc", "C:/x", "\\\\server\\x" })
        {
            var ok = GitPathGuard.TryResolveFilePath(_root, relative, out var fullPath);

            Assert.IsFalse(ok, $"应拒绝：{relative}");
            Assert.AreEqual(string.Empty, fullPath);
        }
    }

    [TestMethod]
    public void TryResolveFilePath_BlankOrNull_Fail()
    {
        foreach (var relative in new string?[] { null, "", "   " })
        {
            var ok = GitPathGuard.TryResolveFilePath(_root, relative, out var fullPath);

            Assert.IsFalse(ok);
            Assert.AreEqual(string.Empty, fullPath);
        }

        Assert.IsFalse(GitPathGuard.TryResolveFilePath(null, "a.txt", out var blankRoot));
        Assert.AreEqual(string.Empty, blankRoot);
    }
}
