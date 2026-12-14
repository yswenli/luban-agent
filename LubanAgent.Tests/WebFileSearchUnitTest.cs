/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WebFileSearchUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/7
*描述：项目管理器文件搜索的匹配打分与视图树组装
*
*****************************************************************************/

using System.Reflection;
using LubanAgentWebHost.Controllers;
using LubanAgentWebHost.Services;
using SAEA.MVC.Attributes;

namespace LubanAgent.Tests;

[TestClass]
public class WebFileSearchUnitTest
{
    private const string FileName = "live_speaker_replay.sql";

    [TestMethod]
    public void Score_ExactName_ReturnsFour()
    {
        Assert.AreEqual(4, new WebFileNameMatcher("LIVE_SPEAKER_REPLAY.SQL").Score(FileName));
    }

    [TestMethod]
    public void Score_Prefix_ReturnsThree()
    {
        Assert.AreEqual(3, new WebFileNameMatcher("LiVe").Score(FileName));
    }

    [TestMethod]
    public void Score_WordBoundary_ReturnsTwo()
    {
        Assert.AreEqual(2, new WebFileNameMatcher("SPEAKER").Score(FileName));
    }

    [TestMethod]
    public void Score_Subsequence_ReturnsOne()
    {
        var matcher = new WebFileNameMatcher("lsply");
        Assert.AreEqual(1, matcher.Score(FileName));
        Assert.IsTrue(matcher.Matches(FileName));
    }

    [TestMethod]
    [DataRow("replay_speaker_live.sql")]
    [DataRow("abc")]
    [DataRow("zzz")]
    public void Score_NoSubsequence_ReturnsZero(string name)
    {
        Assert.AreEqual(0, new WebFileNameMatcher("lsply").Score(name));
    }

    [TestMethod]
    public void Score_IsCaseInsensitive()
    {
        var lower = new WebFileNameMatcher("lsply");
        var upper = new WebFileNameMatcher("LSPLY");
        Assert.AreEqual(lower.Score(FileName), upper.Score(FileName));
    }

    [TestMethod]
    public void Score_Over64Characters_UsesSinglePassFallback()
    {
        var pattern = new string('a', 65);
        Assert.AreEqual(1, new WebFileNameMatcher(pattern).Score("b" + new string('a', 100)));
        Assert.AreEqual(0, new WebFileNameMatcher(pattern).Score(new string('a', 64)));
    }

    [TestMethod]
    public void Build_CreatesAncestorChain_AndSortsByScore()
    {
        var roots = WebFileSearchTree.Build([
            new WebFileSearchHit("a/b/c.sql", "c.sql", "file", 1),
            new WebFileSearchHit("a/b/d.cs", "d.cs", "file", 4),
            new WebFileSearchHit("x.txt", "x.txt", "file", 2),
        ]);

        Assert.AreEqual(2, roots.Count);
        Assert.AreEqual("x.txt", roots[0].Name);
        Assert.AreEqual(2, roots[0].Score);
        Assert.AreEqual("a", roots[1].Name);
        Assert.AreEqual(0, roots[1].Score);

        var dir = roots[1].Children.Single();
        Assert.AreEqual("a/b", dir.Path);
        Assert.AreEqual("dir", dir.Type);
        CollectionAssert.AreEqual(new[] { "d.cs", "c.sql" }, dir.Children.Select(node => node.Name).ToArray());
    }

    [TestMethod]
    public void Build_AncestorHit_KeepsHighestScore()
    {
        var roots = WebFileSearchTree.Build([
            new WebFileSearchHit("a", "a", "dir", 2),
            new WebFileSearchHit("a/b.txt", "b.txt", "file", 1),
        ]);

        var dir = roots.Single();
        Assert.AreEqual(2, dir.Score);
        Assert.AreEqual("b.txt", dir.Children.Single().Name);
    }

    [TestMethod]
    public void Limits_MatchApprovedValues()
    {
        Assert.AreEqual(200, WebFileSearchService.MaxResults);
        Assert.AreEqual(1_000_000, WebFileSearchService.MaxVisited);
    }

    [TestMethod]
    public void SearchRoute_IsGetWithExpectedParameters()
    {
        var method = typeof(FileController).GetMethod("Search");
        Assert.IsNotNull(method, "FileController 缺少 Search 动作，前端请求会落到 404。");
        Assert.IsNotNull(method.GetCustomAttribute<HttpGetAttribute>(), "Search 必须走 GET：前端按查询串传参。");
        CollectionAssert.AreEquivalent(
            new[] { "workspaceId", "query", "showIgnored" },
            method.GetParameters().Select(parameter => parameter.Name).ToArray());
    }
}
