/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：GitIgnoreRuleUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/10
*描述：.gitignore 追加规则测试
*
*****************************************************************************/

using System.Text;
using LubanAgentWebHost.Services.Git;

namespace LubanAgent.Tests;

[TestClass]
public class GitIgnoreRuleUnitTest
{
    private string _path = "";

    [TestInitialize]
    public void Initialize()
    {
        _path = Path.Combine(Path.GetTempPath(), "luban-ignore-" + Guid.NewGuid().ToString("N") + ".gitignore");
    }

    [TestCleanup]
    public void Cleanup()
    {
        if (File.Exists(_path))
        {
            File.Delete(_path);
        }
    }

    [TestMethod]
    public void Append_NewFile_WritesRuleWithNewline()
    {
        Assert.IsTrue(GitIgnoreRule.Append(_path, "/bin/"));
        Assert.AreEqual("/bin/\n", File.ReadAllText(_path));
    }

    [TestMethod]
    public void Append_ExistingWithoutTrailingNewline_AddsSeparator()
    {
        File.WriteAllText(_path, "obj/", new UTF8Encoding(false));

        Assert.IsTrue(GitIgnoreRule.Append(_path, "/dist/"));

        var lines = File.ReadAllText(_path).Replace("\r\n", "\n").Split('\n');
        CollectionAssert.AreEqual(new[] { "obj/", "/dist/", "" }, lines);
    }

    [TestMethod]
    public void Append_DuplicateRule_DoesNotChangeFile()
    {
        File.WriteAllText(_path, "/dist/\n", new UTF8Encoding(false));

        Assert.IsFalse(GitIgnoreRule.Append(_path, "/dist/"));

        Assert.AreEqual("/dist/\n", File.ReadAllText(_path));
    }
}