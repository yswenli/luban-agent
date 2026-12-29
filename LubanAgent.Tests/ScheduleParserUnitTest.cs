/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：ScheduleParserUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：定时任务草稿解析与提示词单测
*
*****************************************************************************/

using LubanAgentCore.Models;
using LubanAgentCore.Services.Schedules;

namespace LubanAgent.Tests;

[TestClass]
public class ScheduleParserUnitTest
{
    private static readonly DateTime Now = new(2026, 12, 28, 10, 0, 0);

    private static ScheduleDraftCatalog Catalog() => new(["a1", "a2"], ["w1", "w2"]);

    [TestMethod]
    public void Parse_带围栏与解释文字_仍解析()
    {
        const string raw = "好的：\n```json\n{\"reply\":\"已生成\",\"draft\":{\"name\":\"发布巡检\",\"prompt\":\"检查发布\",\"triggerType\":\"Cron\",\"cron\":\"0 9 * * *\"}}\n```";
        var turn = ScheduleParser.Parse(raw, ScheduleDraftData.Empty, Catalog(), Now);

        Assert.AreEqual("已生成", turn.Reply);
        Assert.AreEqual("发布巡检", turn.Draft.Name);
        Assert.AreEqual("0 9 * * *", turn.Draft.Cron);
        Assert.AreEqual(0, turn.Warnings.Count);
    }

    [TestMethod]
    public void Parse_非法JSON_保留旧草稿并告警()
    {
        var previous = ScheduleDraftData.Empty with { Name = "旧名" };
        var turn = ScheduleParser.Parse("这不是 JSON", previous, Catalog(), Now);

        Assert.AreEqual("旧名", turn.Draft.Name);
        Assert.AreEqual("这不是 JSON", turn.Reply);
        CollectionAssert.Contains(turn.Warnings.ToList(), "配置解析失败");
    }

    [TestMethod]
    public void Parse_缺字段沿用旧值()
    {
        var previous = ScheduleDraftData.Empty with { Name = "旧名", AgentId = "a1", Prompt = "旧指令" };
        var turn = ScheduleParser.Parse("{\"reply\":\"ok\",\"draft\":{\"name\":\"新名\"}}", previous, Catalog(), Now);

        Assert.AreEqual("新名", turn.Draft.Name);
        Assert.AreEqual("a1", turn.Draft.AgentId);
        Assert.AreEqual("旧指令", turn.Draft.Prompt);
    }

    [TestMethod]
    public void Parse_清单外的Agent与工作区_回退旧值并告警()
    {
        var previous = ScheduleDraftData.Empty with { AgentId = "a1", WorkspaceId = "w1" };
        const string raw = "{\"reply\":\"ok\",\"draft\":{\"agentId\":\"不存在\",\"workspaceId\":\"不存在\"}}";
        var turn = ScheduleParser.Parse(raw, previous, Catalog(), Now);

        Assert.AreEqual("a1", turn.Draft.AgentId);
        Assert.AreEqual("w1", turn.Draft.WorkspaceId);
        Assert.AreEqual(2, turn.Warnings.Count);
    }

    [TestMethod]
    public void Parse_清单外且旧值也不可用_置null并告警()
    {
        var previous = ScheduleDraftData.Empty with { AgentId = "也不在清单" };
        const string raw = "{\"reply\":\"ok\",\"draft\":{\"agentId\":\"不存在\"}}";
        var turn = ScheduleParser.Parse(raw, previous, Catalog(), Now);

        Assert.IsNull(turn.Draft.AgentId);
        Assert.AreEqual(1, turn.Warnings.Count);
    }

    [TestMethod]
    public void Parse_一次性_过去时间丢弃并告警()
    {
        const string raw = "{\"reply\":\"ok\",\"draft\":{\"triggerType\":\"Once\",\"runAt\":\"2020-01-01T09:00\"}}";
        var turn = ScheduleParser.Parse(raw, ScheduleDraftData.Empty, Catalog(), Now);

        Assert.IsNull(turn.Draft.RunAt);
        Assert.IsTrue(turn.Warnings.Count > 0);
    }

    [TestMethod]
    public void Parse_Once时cron强制null_Cron时runAt强制null()
    {
        const string raw = "{\"reply\":\"ok\",\"draft\":{\"triggerType\":\"Once\",\"cron\":\"0 9 * * *\",\"runAt\":\"2026-12-29T09:00\"}}";
        var turn = ScheduleParser.Parse(raw, ScheduleDraftData.Empty, Catalog(), Now);

        Assert.AreEqual("Once", turn.Draft.TriggerType);
        Assert.IsNull(turn.Draft.Cron);
        Assert.AreEqual("2026-12-29T09:00", turn.Draft.RunAt);
    }

    [TestMethod]
    public void Parse_超长截断并告警()
    {
        var raw = "{\"reply\":\"ok\",\"draft\":{\"prompt\":\"" + new string('a', 9000) + "\"}}";
        var turn = ScheduleParser.Parse(raw, ScheduleDraftData.Empty, Catalog(), Now);

        Assert.AreEqual(ScheduleParser.MaxPromptLength, turn.Draft.Prompt.Length);
        Assert.IsTrue(turn.Warnings.Count > 0);
    }

    [TestMethod]
    public void Prompt_含当前时间与清单()
    {
        var text = SchedulePrompt.Build([("a1", "发布巡检", "盯发布")], [("w1", "luban-agent")], Now);
        StringAssert.Contains(text, "2026-12-28 10:00");
        StringAssert.Contains(text, "发布巡检");
        StringAssert.Contains(text, "luban-agent");
    }
}
