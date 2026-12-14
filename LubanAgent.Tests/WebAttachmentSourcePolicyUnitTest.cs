/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WebAttachmentSourcePolicyUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：Web 附件来源只允许工作区内文件，输出绝对路径
*
*****************************************************************************/

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class WebAttachmentSourcePolicyUnitTest
{
    private string _root = null!;

    [TestInitialize]
    public void Initialize()
    {
        _root = Path.Combine(Path.GetTempPath(), "luban-attach-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(_root);
    }

    [TestCleanup]
    public void Cleanup()
    {
        try { Directory.Delete(_root, recursive: true); } catch { }
    }

    [TestMethod]
    public void TryNormalize_AbsoluteInsideWorkspace_KeepsAbsolute()
    {
        var file = Path.Combine(_root, "a.txt");
        File.WriteAllText(file, "ok");

        Assert.IsTrue(WebAttachmentSourcePolicy.TryNormalize([file], _root, "u1", out var paths, out var error), error);
        CollectionAssert.AreEqual(new[] { file }, paths);
    }

    [TestMethod]
    public void TryNormalize_RelativeInsideWorkspace_ConvertsToAbsolute()
    {
        var file = Path.Combine(_root, "a.txt");
        File.WriteAllText(file, "ok");

        Assert.IsTrue(WebAttachmentSourcePolicy.TryNormalize(["a.txt"], _root, "u1", out var paths, out var error), error);
        Assert.AreEqual(Path.GetFullPath(file), paths[0]);
    }

    [TestMethod]
    public void TryNormalize_RejectsOutsideAbsolute()
    {
        var outside = Path.Combine(Path.GetTempPath(), "luban-outside-" + Guid.NewGuid().ToString("N") + ".txt");
        File.WriteAllText(outside, "x");
        try
        {
            Assert.IsFalse(WebAttachmentSourcePolicy.TryNormalize([outside], _root, "u1", out _, out _));
        }
        finally
        {
            File.Delete(outside);
        }
    }

    [TestMethod]
    [DataRow("../x.txt")]
    [DataRow("../../x.txt")]
    [DataRow("http://127.0.0.1/a.json")]
    [DataRow("file:///C:/Windows/win.ini")]
    public void TryNormalize_RejectsTraversalAndRemote(string source)
        => Assert.IsFalse(WebAttachmentSourcePolicy.TryNormalize([source], _root, "u1", out _, out _));
}