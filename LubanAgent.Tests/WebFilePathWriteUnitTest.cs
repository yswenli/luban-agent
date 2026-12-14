/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WebFilePathWriteUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
*描述：工作区写侧路径解析：条目解析、写入目标解析与条目名校验
*
*****************************************************************************/

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class WebFilePathWriteUnitTest
{
    private string _root = null!;

    [TestInitialize]
    public void Setup()
    {
        _root = Path.Combine(Path.GetTempPath(), $"luban-webpath-write-{Guid.NewGuid():N}");
        Directory.CreateDirectory(Path.Combine(_root, "docs"));
        File.WriteAllText(Path.Combine(_root, "README.md"), "# root");
        File.WriteAllText(Path.Combine(_root, "docs", "guide.md"), "# guide");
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
            // 清理失败不影响断言结论
        }
    }

    [TestMethod]
    public void TryResolveEntry_DistinguishesFileAndDirectory()
    {
        Assert.IsTrue(WebFilePath.TryResolveEntry(_root, "docs/guide.md", out var file, out var fileIsDirectory));
        Assert.AreEqual(Path.Combine(_root, "docs", "guide.md"), file);
        Assert.IsFalse(fileIsDirectory);

        Assert.IsTrue(WebFilePath.TryResolveEntry(_root, "docs", out var directory, out var dirIsDirectory));
        Assert.AreEqual(Path.Combine(_root, "docs"), directory);
        Assert.IsTrue(dirIsDirectory);
    }

    [TestMethod]
    public void TryResolveEntry_RootBlankOrMissing_ReturnsFalse()
    {
        // 根目录不能作为「条目」交给改名 / 删除，否则一次请求就能把整个工作区挪走
        Assert.IsFalse(WebFilePath.TryResolveEntry(_root, "", out _, out _));
        Assert.IsFalse(WebFilePath.TryResolveEntry(_root, "   ", out _, out _));
        Assert.IsFalse(WebFilePath.TryResolveEntry(_root, "missing.md", out _, out _));
    }

    [TestMethod]
    public void TryResolveEntry_ParentTraversal_ReturnsFalse()
    {
        Assert.IsFalse(WebFilePath.TryResolveEntry(_root, "../outside.md", out var full, out _));
        Assert.AreEqual(string.Empty, full);
    }

    [TestMethod]
    public void TryResolveForWrite_MissingLeafUnderExistingDir_ReturnsCandidate()
    {
        Assert.IsTrue(WebFilePath.TryResolveForWrite(_root, "docs/new.md", out var full));
        Assert.AreEqual(Path.Combine(_root, "docs", "new.md"), full);

        // 根下新建：父目录为空串，同样合法
        Assert.IsTrue(WebFilePath.TryResolveForWrite(_root, "new.md", out var rootFull));
        Assert.AreEqual(Path.Combine(_root, "new.md"), rootFull);
    }

    [TestMethod]
    public void TryResolveForWrite_MissingParent_ReturnsFalse()
    {
        Assert.IsFalse(WebFilePath.TryResolveForWrite(_root, "missing/new.md", out var full));
        Assert.AreEqual(string.Empty, full);
    }

    [TestMethod]
    public void TryResolveForWrite_InvalidLeaf_ReturnsFalse()
    {
        // 冒号在 Windows 上是数据流 / 盘符，问号与竖线是保留字符
        Assert.IsFalse(WebFilePath.TryResolveForWrite(_root, "docs/a:b.md", out _));
        Assert.IsFalse(WebFilePath.TryResolveForWrite(_root, "docs/a?.md", out _));
        Assert.IsFalse(WebFilePath.TryResolveForWrite(_root, "docs/a|b.md", out _));
        Assert.IsFalse(WebFilePath.TryResolveForWrite(_root, "docs/", out _));
    }

    [TestMethod]
    public void TryResolveForWrite_ParentTraversal_ReturnsFalse()
    {
        Assert.IsFalse(WebFilePath.TryResolveForWrite(_root, "../evil.md", out _));
        Assert.IsFalse(WebFilePath.TryResolveForWrite(_root, "docs/../evil.md", out _));
    }

    [TestMethod]
    public void IsValidEntryName_AcceptsOrdinaryNames()
    {
        Assert.IsTrue(WebFilePath.IsValidEntryName("README.md"));
        Assert.IsTrue(WebFilePath.IsValidEntryName("新建 目录"));
        Assert.IsTrue(WebFilePath.IsValidEntryName(".gitignore"));
        Assert.IsTrue(WebFilePath.IsValidEntryName("a.b.c"));
    }

    [TestMethod]
    public void IsValidEntryName_RejectsSeparatorsAndTraversal()
    {
        Assert.IsFalse(WebFilePath.IsValidEntryName(null));
        Assert.IsFalse(WebFilePath.IsValidEntryName("   "));
        Assert.IsFalse(WebFilePath.IsValidEntryName("."));
        Assert.IsFalse(WebFilePath.IsValidEntryName(".."));
        Assert.IsFalse(WebFilePath.IsValidEntryName("a/b"));
        Assert.IsFalse(WebFilePath.IsValidEntryName(@"a\b"));
    }

    [TestMethod]
    public void IsValidEntryName_RejectsWindowsReservedForms()
    {
        Assert.IsFalse(WebFilePath.IsValidEntryName("CON"));
        Assert.IsFalse(WebFilePath.IsValidEntryName("con.txt"));
        Assert.IsFalse(WebFilePath.IsValidEntryName("LPT1.log"));
        // 结尾的点和空格会被 Win32 自动裁掉，造成「建完却找不到」
        Assert.IsFalse(WebFilePath.IsValidEntryName("name."));
        Assert.IsFalse(WebFilePath.IsValidEntryName("name "));
        Assert.IsFalse(WebFilePath.IsValidEntryName("bad:name"));
    }

    [TestMethod]
    public void IsInsideWorkspace_DetectsEscapes()
    {
        Assert.IsTrue(WebFilePath.IsInsideWorkspace(_root, Path.Combine(_root, "README.md")));
        Assert.IsTrue(WebFilePath.IsInsideWorkspace(_root, Path.Combine(_root, "not-created", "a.md")));
        Assert.IsFalse(WebFilePath.IsInsideWorkspace(_root, Path.Combine(_root + "-other", "a.md")));
        Assert.IsFalse(WebFilePath.IsInsideWorkspace(_root, Path.GetPathRoot(_root)!));
    }

    [TestMethod]
    public void IsProtectedEntry_GuardsRootConfigDirectoryAndGit()
    {
        const string config = ".luban-agent";

        Assert.IsTrue(WebFilePath.IsProtectedEntry(_root, config, _root), "工作区根本身不能改名 / 删除");
        Assert.IsTrue(WebFilePath.IsProtectedEntry(_root, config, Path.Combine(_root, ".luban-agent")));
        Assert.IsTrue(WebFilePath.IsProtectedEntry(_root, config, Path.Combine(_root, ".luban-agent", "skills", "a.md")));
        Assert.IsTrue(WebFilePath.IsProtectedEntry(_root, config, Path.Combine(_root, ".git")));
        Assert.IsTrue(WebFilePath.IsProtectedEntry(_root, config, Path.Combine(_root, ".git", "HEAD")));

        Assert.IsFalse(WebFilePath.IsProtectedEntry(_root, config, Path.Combine(_root, "README.md")));
        Assert.IsFalse(WebFilePath.IsProtectedEntry(_root, config, Path.Combine(_root, "docs")));
        // 只是前缀相同不算：.gitignore、.luban-agent-notes 都是普通条目
        Assert.IsFalse(WebFilePath.IsProtectedEntry(_root, config, Path.Combine(_root, ".gitignore")));
        Assert.IsFalse(WebFilePath.IsProtectedEntry(_root, config, Path.Combine(_root, ".luban-agent-notes")));

        // 保护范围跟着实际配置目录走：配置目录不叫 .luban-agent 时，同名普通目录不算受保护
        Assert.IsFalse(WebFilePath.IsProtectedEntry(_root, ".my-agent", Path.Combine(_root, ".luban-agent")));
        Assert.IsTrue(WebFilePath.IsProtectedEntry(_root, ".my-agent", Path.Combine(_root, ".my-agent", "temp")));

        // 配置目录未配置时按默认值 .luban-agent 处理
        Assert.IsTrue(WebFilePath.IsProtectedEntry(_root, null, Path.Combine(_root, ".luban-agent", "temp")));

        // 参数缺失无法判定：宁拒不放
        Assert.IsTrue(WebFilePath.IsProtectedEntry(null, config, Path.Combine(_root, "README.md")));
        Assert.IsTrue(WebFilePath.IsProtectedEntry(_root, config, null));
    }
}