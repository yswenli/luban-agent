/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WebFileMergeUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
*描述：目录覆盖时的合并：同名文件覆盖、独有内容保留、类型冲突拒绝
*
*****************************************************************************/

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class WebFileMergeUnitTest
{
    private string _root = null!;

    [TestInitialize]
    public void Setup()
    {
        _root = Path.Combine(Path.GetTempPath(), $"luban-webmerge-{Guid.NewGuid():N}");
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
            // 清理失败不影响断言结论
        }
    }

    [TestMethod]
    public void CollectConflicts_ListsSameNamedFilesOnly()
    {
        var source = Directory.CreateDirectory(Path.Combine(_root, "source")).FullName;
        var target = Directory.CreateDirectory(Path.Combine(_root, "target")).FullName;

        File.WriteAllText(Path.Combine(source, "same.txt"), "new");
        File.WriteAllText(Path.Combine(source, "only-source.txt"), "new");
        File.WriteAllText(Path.Combine(target, "same.txt"), "old");
        File.WriteAllText(Path.Combine(target, "only-target.txt"), "old");

        var conflicts = WebFileMerge.CollectConflicts(source, target);

        CollectionAssert.AreEqual(new[] { "same.txt" }, conflicts.ToArray());
    }

    [TestMethod]
    public void CollectConflicts_RecursesIntoSharedSubdirectories()
    {
        var source = Directory.CreateDirectory(Path.Combine(_root, "source", "sub")).FullName;
        var target = Directory.CreateDirectory(Path.Combine(_root, "target", "sub")).FullName;

        File.WriteAllText(Path.Combine(source, "a.txt"), "new");
        File.WriteAllText(Path.Combine(target, "a.txt"), "old");
        Directory.CreateDirectory(Path.Combine(source, "deep"));
        Directory.CreateDirectory(Path.Combine(target, "deep"));

        var conflicts = WebFileMerge.CollectConflicts(
            Path.Combine(_root, "source"),
            Path.Combine(_root, "target"));

        CollectionAssert.AreEqual(new[] { "sub/a.txt" }, conflicts.ToArray());
    }

    [TestMethod]
    public void CollectConflicts_FileAgainstDirectory_Throws()
    {
        var source = Directory.CreateDirectory(Path.Combine(_root, "source")).FullName;
        var target = Directory.CreateDirectory(Path.Combine(_root, "target", "same")).FullName;

        File.WriteAllText(Path.Combine(source, "same"), "file");
        _ = target;

        Assert.ThrowsExactly<InvalidOperationException>(
            () => WebFileMerge.CollectConflicts(source, Path.Combine(_root, "target")));
    }

    [TestMethod]
    public void MoveInto_MergesContentAndDeletesSource()
    {
        var source = Directory.CreateDirectory(Path.Combine(_root, "source")).FullName;
        var target = Directory.CreateDirectory(Path.Combine(_root, "target")).FullName;

        File.WriteAllText(Path.Combine(source, "same.txt"), "new");
        File.WriteAllText(Path.Combine(source, "only-source.txt"), "new");
        File.WriteAllText(Path.Combine(target, "same.txt"), "old");
        File.WriteAllText(Path.Combine(target, "only-target.txt"), "old");
        Directory.CreateDirectory(Path.Combine(source, "brand-new"));
        File.WriteAllText(Path.Combine(source, "brand-new", "nested.txt"), "nested");

        var moved = WebFileMerge.MoveInto(source, target);

        Assert.IsFalse(Directory.Exists(source), "合并完成后源目录必须删除");
        Assert.AreEqual("new", File.ReadAllText(Path.Combine(target, "same.txt")));
        Assert.AreEqual("old", File.ReadAllText(Path.Combine(target, "only-target.txt")));
        Assert.AreEqual("nested", File.ReadAllText(Path.Combine(target, "brand-new", "nested.txt")));
        Assert.AreEqual(2, moved);
    }

    [TestMethod]
    public void MoveInto_DirectoryAgainstExistingFile_Throws()
    {
        var source = Directory.CreateDirectory(Path.Combine(_root, "source", "same")).FullName;
        var target = Directory.CreateDirectory(Path.Combine(_root, "target")).FullName;

        File.WriteAllText(Path.Combine(target, "same"), "file");
        _ = source;

        Assert.ThrowsExactly<InvalidOperationException>(
            () => WebFileMerge.MoveInto(Path.Combine(_root, "source"), target));
    }
}