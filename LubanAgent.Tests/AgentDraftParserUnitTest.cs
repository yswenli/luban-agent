/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：AgentDraftParserUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：草稿解析器单测——围栏/解释文字容错、非法 JSON 降级、字段合并、
*
*      目录过滤与超长截断。
*
*****************************************************************************/

using LubanAgentCore.Models;
using LubanAgentCore.Services.Agents;

namespace LubanAgent.Tests;

[TestClass]
public class AgentDraftParserUnitTest
{
    private static AgentDraftCatalog Catalog() =>
        new(["code-review"], ["gitlab-mcp"], ["yunxiao"], ["ws-1"]);

    [TestMethod]
    public void Parse_带解释文字与围栏_仍解析并合并()
    {
        const string raw = "好的：\n```json\n{\"reply\":\"已起草\",\"draft\":{\"name\":\"发布巡检\",\"definition\":\"盯发布\"}}\n```";
        var turn = AgentDraftParser.Parse(raw, AgentDraftData.Empty, Catalog());

        Assert.AreEqual("已起草", turn.Reply);
        Assert.AreEqual("发布巡检", turn.Draft.Name);
        Assert.AreEqual("盯发布", turn.Draft.Definition);
    }

    [TestMethod]
    public void Parse_非法JSON_保留旧草稿并告警()
    {
        var previous = AgentDraftData.Empty with { Name = "旧名" };
        var turn = AgentDraftParser.Parse("这不是 JSON", previous, Catalog());

        Assert.AreEqual("旧名", turn.Draft.Name);
        Assert.AreEqual("这不是 JSON", turn.Reply);
        Assert.IsTrue(turn.Warnings.Count > 0);
    }

    [TestMethod]
    public void Parse_未知能力key_丢弃并告警()
    {
        const string raw = "{\"reply\":\"ok\",\"draft\":{\"skillKeys\":[\"code-review\",\"不存在\"]}}";
        var turn = AgentDraftParser.Parse(raw, AgentDraftData.Empty, Catalog());

        CollectionAssert.AreEqual(new[] { "code-review" }, turn.Draft.SkillKeys.ToArray());
        Assert.IsTrue(turn.Warnings.Count > 0);
    }

    [TestMethod]
    public void Parse_缺字段沿用上一版_空数组清空能力()
    {
        var previous = AgentDraftData.Empty with { Description = "旧描述", SkillKeys = ["code-review"] };
        var turn = AgentDraftParser.Parse("{\"reply\":\"ok\",\"draft\":{\"skillKeys\":[]}}", previous, Catalog());

        Assert.AreEqual("旧描述", turn.Draft.Description);
        Assert.AreEqual(0, turn.Draft.SkillKeys.Count);
    }

    [TestMethod]
    public void Parse_无围栏但前后有解释文字_截取JSON对象()
    {
        const string raw = "我先说明一下：{\"reply\":\"ok\",\"draft\":{\"name\":\"巡检\"}} 以上是草稿。";
        var turn = AgentDraftParser.Parse(raw, AgentDraftData.Empty, Catalog());

        Assert.AreEqual("巡检", turn.Draft.Name);
    }

    [TestMethod]
    public void Parse_超长定义_截断到上限()
    {
        var raw = "{\"reply\":\"ok\",\"draft\":{\"definition\":\"" + new string('a', 9000) + "\"}}";
        var turn = AgentDraftParser.Parse(raw, AgentDraftData.Empty, Catalog());

        Assert.AreEqual(AgentDraftParser.MaxDefinitionLength, turn.Draft.Definition.Length);
    }
}