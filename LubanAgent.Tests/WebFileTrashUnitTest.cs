/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WebFileTrashUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
*描述：工作区删除的回收落点：目录取法与文件名格式
*
*****************************************************************************/

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class WebFileTrashUnitTest
{
    [TestMethod]
    public void ResolveDirectory_UsesConfiguredOrDefaultDirectory()
    {
        var root = Path.Combine(Path.GetTempPath(), "ws");

        Assert.AreEqual(
            Path.Combine(root, ".luban-agent", "temp"),
            WebFileTrash.ResolveDirectory(root, null));
        Assert.AreEqual(
            Path.Combine(root, ".luban-agent", "temp"),
            WebFileTrash.ResolveDirectory(root, "  "));
        Assert.AreEqual(
            Path.Combine(root, ".my-agent", "temp"),
            WebFileTrash.ResolveDirectory(root, " .my-agent "));
    }

    [TestMethod]
    public void BuildPath_KeepsTimestampTokenAndOriginalName()
    {
        var root = Path.Combine(Path.GetTempPath(), "ws");
        var source = Path.Combine(root, "docs", "guide.md");
        var now = new DateTimeOffset(2026, 11, 30, 9, 8, 7, 654, TimeSpan.Zero);

        var trash = WebFileTrash.BuildPath(root, ".luban-agent", source, now, "abcd1234");

        Assert.AreEqual(
            Path.Combine(root, ".luban-agent", "temp", "20261130-090807-654-abcd1234-guide.md"),
            trash);
    }

    [TestMethod]
    public void BuildPath_LongName_IsTruncatedButKeepsExtension()
    {
        var root = Path.Combine(Path.GetTempPath(), "ws");
        var name = new string('a', 160) + ".md";
        var source = Path.Combine(root, name);

        var trash = WebFileTrash.BuildPath(root, null, source, DateTimeOffset.UnixEpoch, "token000");

        var fileName = Path.GetFileName(trash);
        Assert.IsTrue(fileName.EndsWith(".md", StringComparison.Ordinal), "截断必须保留扩展名");
        Assert.IsTrue(fileName.Length <= "19700101-000000-000-token000-".Length + 100);
    }

    [TestMethod]
    public void BuildPath_SameInstantDifferentTokens_DoNotCollide()
    {
        var root = Path.Combine(Path.GetTempPath(), "ws");
        var source = Path.Combine(root, "a.txt");
        var now = DateTimeOffset.UnixEpoch;

        var first = WebFileTrash.BuildPath(root, null, source, now, "aaaaaaaa");
        var second = WebFileTrash.BuildPath(root, null, source, now, "bbbbbbbb");

        Assert.AreNotEqual(first, second);
    }
}