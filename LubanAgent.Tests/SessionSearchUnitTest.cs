/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：SessionSearchUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/11
*描述：会话搜索的文本规则（智能大小写、命中计数、上下文片段）
*
*****************************************************************************/

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class SessionSearchUnitTest
{
    [TestMethod]
    public void IsCaseSensitive_查询含大写时区分()
    {
        Assert.IsTrue(SessionSearchText.IsCaseSensitive("HEAD"));
        Assert.IsFalse(SessionSearchText.IsCaseSensitive("head"));
        Assert.IsFalse(SessionSearchText.IsCaseSensitive("暂存区"));
        Assert.IsTrue(SessionSearchText.IsCaseSensitive("git HEAD"));
    }

    [TestMethod]
    public void Contains_智能大小写()
    {
        const string text = "HEAD = c8ed950，ahead of origin/main by 26";

        Assert.IsTrue(SessionSearchText.Contains(text, "HEAD"));
        Assert.IsTrue(SessionSearchText.Contains(text, "head"));
        Assert.IsTrue(SessionSearchText.Contains(text, "ahead"));
        Assert.IsFalse(SessionSearchText.Contains("ahead of origin", "HEAD"));
        Assert.IsFalse(SessionSearchText.Contains(text, "不存在"));
    }

    [TestMethod]
    public void CountOccurrences_非重叠计数()
    {
        Assert.AreEqual(3, SessionSearchText.CountOccurrences("git add git commit git", "git"));
        Assert.AreEqual(2, SessionSearchText.CountOccurrences("HEAD ahead", "head"));
        Assert.AreEqual(1, SessionSearchText.CountOccurrences("HEAD ahead", "HEAD"));
        Assert.AreEqual(0, SessionSearchText.CountOccurrences("暂存区为空", "git"));
    }

    [TestMethod]
    public void Snippet_保留上下文并压平换行()
    {
        const string text = "第一行 git add\n第二行 git commit\n第三行 git push";
        var snippet = SessionSearchText.Snippet(text, "commit");

        StringAssert.Contains(snippet, "commit");
        Assert.IsFalse(snippet.Contains('\n'), "片段里的换行应压成空格");
    }

    [TestMethod]
    public void Snippet_去掉行内代码反引号与加粗标记()
    {
        var snippet = SessionSearchText.Snippet("执行 `git add` 与 **git commit** 之后", "git");

        Assert.IsFalse(snippet.Contains('`'));
        Assert.IsFalse(snippet.Contains("**"));
        StringAssert.Contains(snippet, "git");
    }

    [TestMethod]
    public void Snippet_长文本两端补省略号()
    {
        var text = new string('a', 40) + "needle" + new string('b', 90);
        var snippet = SessionSearchText.Snippet(text, "needle");

        StringAssert.StartsWith(snippet, "…");
        StringAssert.EndsWith(snippet, "…");
        StringAssert.Contains(snippet, "needle");
    }

    [TestMethod]
    public void Snippet_未命中时截取头部()
    {
        var snippet = SessionSearchText.Snippet(new string('x', 100), "needle");

        StringAssert.EndsWith(snippet, "…");
        Assert.AreEqual(SessionSearchText.SnippetAfter + 1, snippet.Length);
    }
}