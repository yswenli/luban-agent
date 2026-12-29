/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：GitLogParserUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/10
*描述：git log 输出解析测试
*
*****************************************************************************/

using LubanAgentWebHost.Services.Git;

namespace LubanAgent.Tests;

[TestClass]
public class GitLogParserUnitTest
{
    [TestMethod]
    public void Parse_TwoRecords_ReturnsFields()
    {
        var output = "abc123\u001fabc\u001fAlice\u001f2026-12-10T10:00:00+08:00\u001ffeat: x\u001e"
                   + "def456\u001fdef\u001fBob\u001f2026-12-09T09:00:00+08:00\u001ffix: y\u001e";

        var entries = GitLogParser.Parse(output);

        Assert.AreEqual(2, entries.Count);
        Assert.AreEqual("abc123", entries[0].Hash);
        Assert.AreEqual("abc", entries[0].ShortHash);
        Assert.AreEqual("Alice", entries[0].Author);
        Assert.AreEqual("2026-12-10T10:00:00+08:00", entries[0].Date);
        Assert.AreEqual("feat: x", entries[0].Subject);
        Assert.AreEqual("def456", entries[1].Hash);
    }

    [TestMethod]
    public void Parse_SevenFields_ParsesRefsAndParents()
    {
        var output = "abc123\u001fabc\u001fAlice\u001f2026-12-10T10:00:00+08:00\u001ffeat: x\u001fHEAD -> develop, origin/main\u001fparent1 parent2\u001e";

        var entries = GitLogParser.Parse(output);

        Assert.AreEqual(1, entries.Count);
        CollectionAssert.AreEqual(new[] { "develop", "origin/main" }, entries[0].Refs.ToArray());
        CollectionAssert.AreEqual(new[] { "parent1", "parent2" }, entries[0].Parents.ToArray());
        Assert.AreEqual(string.Empty, entries[0].Body);
    }

    [TestMethod]
    public void Parse_EightFields_ParsesBodyWithNewlines()
    {
        var body = "feat: 标题\n\n- 要点一\n- 要点二";
        var output = "abc123\u001fabc\u001fAlice\u001f2026-12-10T10:00:00+08:00\u001ffeat: 标题"
                   + "\u001fHEAD -> develop\u001fparent1\u001f" + body + "\u001e";

        var entries = GitLogParser.Parse(output);

        Assert.AreEqual(1, entries.Count);
        CollectionAssert.AreEqual(new[] { "develop" }, entries[0].Refs.ToArray());
        CollectionAssert.AreEqual(new[] { "parent1" }, entries[0].Parents.ToArray());
        Assert.AreEqual(body, entries[0].Body);
    }

    [TestMethod]
    public void Parse_FiveFields_LeavesRefsParentsEmpty()
    {
        var output = "abc123\u001fabc\u001fAlice\u001f2026-12-10T10:00:00+08:00\u001ffeat: x\u001e";

        var entries = GitLogParser.Parse(output);

        Assert.AreEqual(1, entries.Count);
        Assert.AreEqual(0, entries[0].Refs.Count);
        Assert.AreEqual(0, entries[0].Parents.Count);
    }

    [TestMethod]
    public void Parse_EmptyOrBlank_ReturnsEmpty()
    {
        Assert.AreEqual(0, GitLogParser.Parse(null).Count);
        Assert.AreEqual(0, GitLogParser.Parse("  \r\n").Count);
    }

    [TestMethod]
    public void Parse_MalformedRecord_SkipsIt()
    {
        var output = "only-three\u001ffields\u001fhere\u001e"
                   + "abc\u001fabc\u001fAlice\u001f2026-12-10T10:00:00+08:00\u001fok\u001e";

        var entries = GitLogParser.Parse(output);

        Assert.AreEqual(1, entries.Count);
        Assert.AreEqual("ok", entries[0].Subject);
    }
}