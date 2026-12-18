/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：SessionPageUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*创建人：yswenli
*创建时间：2026/12/18
*描述：会话分页契约：PagedList 的页码/总数/末页标记与 JSON 字段口径
*
*****************************************************************************/

using System.Text.Json;

using LuBan.Common.Data;

using LubanAgentCore.Protocol;

namespace LubanAgent.Tests;

[TestClass]
public class SessionPageUnitTest
{
    [TestMethod]
    public void ToPagedList_第一页有更多()
    {
        var items = Enumerable.Range(1, 12).ToList();
        var page = items.ToPagedList(41, 1, 12);

        Assert.AreEqual(1, page.Page);
        Assert.AreEqual(12, page.PageSize);
        Assert.AreEqual(41, page.Total);
        Assert.AreEqual(4, page.TotalPages);
        Assert.IsFalse(page.HasPrevPage);
        Assert.IsTrue(page.HasNextPage);
    }

    [TestMethod]
    public void ToPagedList_中间页前后都有()
    {
        var page = new[] { 1, 2 }.ToList().ToPagedList(41, 2, 12);

        Assert.IsTrue(page.HasPrevPage);
        Assert.IsTrue(page.HasNextPage);
    }

    [TestMethod]
    public void ToPagedList_末页无更多()
    {
        var page = new[] { 1, 2, 3, 4, 5 }.ToList().ToPagedList(41, 4, 12);

        Assert.IsTrue(page.HasPrevPage);
        Assert.IsFalse(page.HasNextPage);
    }

    [TestMethod]
    public void ToPagedList_空结果仍保留总数()
    {
        var page = new List<int>().ToPagedList(0, 1, 12);

        Assert.AreEqual(0, page.Total);
        Assert.AreEqual(0, page.TotalPages);
        Assert.IsFalse(page.HasNextPage);
        Assert.AreEqual(0, page.Items.Count());
    }

    [TestMethod]
    public void PagedList_序列化字段为camelCase供前端消费()
    {
        var page = new[] { 1 }.ToList().ToPagedList(1, 1, 12);
        var json = AgentApiJson.Serialize(page);
        using var doc = JsonDocument.Parse(json);
        var root = doc.RootElement;

        Assert.IsTrue(root.TryGetProperty("page", out _));
        Assert.IsTrue(root.TryGetProperty("pageSize", out _));
        Assert.IsTrue(root.TryGetProperty("total", out _));
        Assert.IsTrue(root.TryGetProperty("totalPages", out _));
        Assert.IsTrue(root.TryGetProperty("items", out _));
        Assert.IsTrue(root.TryGetProperty("hasPrevPage", out _));
        Assert.IsTrue(root.TryGetProperty("hasNextPage", out _));
        Assert.IsFalse(root.TryGetProperty("Page", out _), "不应出现 PascalCase 字段");
    }

    [TestMethod]
    public void ListPage_路由常量与控制器动作一致()
    {
        Assert.AreEqual("/session/listPage", AgentApiRoutes.Session.ListPage);
    }
}
