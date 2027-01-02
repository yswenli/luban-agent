/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：SessionHistoryProjectorUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/9
*描述：Web 历史投影单测——assistant 有 segments 时不再重复下发 content/thinking/toolCalls
*
*****************************************************************************/

using LuBan.AIAgent.Sessions;
using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class SessionHistoryProjectorUnitTest
{
    [TestMethod]
    public void Assistant有Segments时Web投影去掉重复思考与工具调用()
    {
        var message = NewMessage("assistant", "正文", "思考", "[]", "[{\"kind\":\"text\",\"text\":\"正文\"}]");

        var dto = SessionHistoryProjector.Project(message, webView: true);

        Assert.AreEqual("正文", dto.Content);
        Assert.IsNull(dto.Thinking);
        Assert.IsNull(dto.ToolCalls);
        Assert.AreEqual(message.Segments, dto.Segments);
    }

    [TestMethod]
    public void User消息Web投影保留正文且不携带Segments()
    {
        var message = NewMessage("user", "问题", null, null, "[{\"kind\":\"text\",\"text\":\"问题\"}]");

        var dto = SessionHistoryProjector.Project(message, webView: true);

        Assert.AreEqual("问题", dto.Content);
        Assert.IsNull(dto.Thinking);
        Assert.IsNull(dto.ToolCalls);
        Assert.IsNull(dto.Segments);
    }

    [TestMethod]
    public void Assistant无Segments时Web投影回退旧字段()
    {
        var message = NewMessage("assistant", "正文", "思考", "[{\"name\":\"shell\"}]", null);

        var dto = SessionHistoryProjector.Project(message, webView: true);

        Assert.AreEqual("正文", dto.Content);
        Assert.AreEqual("思考", dto.Thinking);
        Assert.AreEqual(message.ToolCalls, dto.ToolCalls);
        Assert.IsNull(dto.Segments);
    }

    [TestMethod]
    public void Legacy视图保留全部旧字段()
    {
        var message = NewMessage("assistant", "正文", "思考", "[{\"name\":\"shell\"}]", "[{\"kind\":\"text\",\"text\":\"正文\"}]");

        var dto = SessionHistoryProjector.Project(message, webView: false);

        Assert.AreEqual("正文", dto.Content);
        Assert.AreEqual("思考", dto.Thinking);
        Assert.AreEqual(message.ToolCalls, dto.ToolCalls);
        Assert.AreEqual(message.Segments, dto.Segments);
    }

    [TestMethod]
    public void Skill消息Web投影裁成轻量回执且不下发PromptTemplate()
    {
        var prompt = new string('P', 9000);
        var message = NewMessage("skill", $"{{\"Id\":\"frontend-design\",\"Name\":\"Frontend Design\",\"PromptTemplate\":\"{prompt}\"}}",
            null, null, null);

        var projected = SessionHistoryProjector.Project([message], webView: true);

        Assert.AreEqual(1, projected.Count);
        Assert.AreEqual("skill", projected[0].Role);
        Assert.IsFalse(projected[0].Content!.Contains(prompt));
        StringAssert.Contains(projected[0].Content, "\"id\":\"frontend-design\"");
        StringAssert.Contains(projected[0].Content, "\"name\":\"Frontend Design\"");
        Assert.IsNull(projected[0].Segments);
    }

    [TestMethod]
    public void Skill消息Legacy视图仍过滤()
    {
        var message = NewMessage("skill", "{\"Id\":\"frontend-design\"}", null, null, null);

        var projected = SessionHistoryProjector.Project([message], webView: false);

        Assert.AreEqual(0, projected.Count);
    }

    private static SessionMessage NewMessage(
        string role,
        string content,
        string? thinking,
        string? toolCalls,
        string? segments) => new()
    {
        Id = 1,
        SessionId = "s1",
        Role = role,
        Content = content,
        Thinking = thinking,
        ToolCalls = toolCalls,
        Segments = segments,
        Tokens = 1,
        DurationMs = 2,
        Status = null,
        CreatedAt = new DateTime(2026, 12, 9, 0, 0, 0, DateTimeKind.Utc)
    };
}