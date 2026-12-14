/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WebFileRenameUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
*描述：仅大小写不同的重命名：两段式改名必须真正改掉磁盘上的大小写
*
*****************************************************************************/

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class WebFileRenameUnitTest
{
    private string _root = null!;

    [TestInitialize]
    public void Setup()
    {
        _root = Path.Combine(Path.GetTempPath(), $"luban-webrename-{Guid.NewGuid():N}");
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
    public void RenameCaseOnly_File_ChangesStoredCaseAndKeepsContent()
    {
        var source = Path.Combine(_root, "readme.md");
        var target = Path.Combine(_root, "README.md");
        File.WriteAllText(source, "hello");

        WebFileManageService.RenameCaseOnly(source, target, isDirectory: false);

        var files = Directory.GetFiles(_root);
        Assert.AreEqual(1, files.Length, "原名与临时名都不应残留");
        Assert.AreEqual("README.md", Path.GetFileName(files[0]), "磁盘上的大小写必须真正改变");
        Assert.AreEqual("hello", File.ReadAllText(files[0]), "改名不能丢内容");
    }

    [TestMethod]
    public void RenameCaseOnly_Directory_ChangesStoredCaseAndKeepsChildren()
    {
        var source = Directory.CreateDirectory(Path.Combine(_root, "docs")).FullName;
        var target = Path.Combine(_root, "DOCS");
        File.WriteAllText(Path.Combine(source, "guide.md"), "body");

        WebFileManageService.RenameCaseOnly(source, target, isDirectory: true);

        var directories = Directory.GetDirectories(_root);
        Assert.AreEqual(1, directories.Length, "原名与临时名都不应残留");
        Assert.AreEqual("DOCS", Path.GetFileName(directories[0]), "磁盘上的大小写必须真正改变");
        Assert.AreEqual("body", File.ReadAllText(Path.Combine(directories[0], "guide.md")));
    }
}