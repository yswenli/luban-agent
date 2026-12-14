/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：AgentPromptComposerUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：系统提示词拼装单测——固定顺序、全空返回 null、不支持 Agent 时忽略角色块、
*
*      缺基础人设时用默认人设打底。
*
*****************************************************************************/

using LubanAgentCore.Services.Agents;

namespace LubanAgent.Tests;

[TestClass]
public class AgentPromptComposerUnitTest
{
    [TestMethod]
    public void Compose_固定顺序_基础到角色到桌宠到待办()
    {
        var text = AgentPromptComposer.Compose("BASE", "PET", "TODO", "发布巡检", "盯发布", true)!;

        var role = text.IndexOf("## 你的角色（Agent：发布巡检）", StringComparison.Ordinal);
        Assert.IsTrue(text.IndexOf("BASE", StringComparison.Ordinal) < role);
        Assert.IsTrue(role < text.IndexOf("PET", StringComparison.Ordinal));
        Assert.IsTrue(text.IndexOf("PET", StringComparison.Ordinal) < text.IndexOf("TODO", StringComparison.Ordinal));
        StringAssert.Contains(text, "盯发布");
    }

    [TestMethod]
    public void Compose_什么都不追加_返回null()
        => Assert.IsNull(AgentPromptComposer.Compose(null, null, null, null, null, true));

    [TestMethod]
    public void Compose_不允许Agent时忽略角色块()
    {
        var text = AgentPromptComposer.Compose("BASE", null, null, "发布巡检", "盯发布", false)!;

        Assert.AreEqual("BASE", text);
    }

    [TestMethod]
    public void Compose_有Agent但无基础人设_用默认人设打底()
    {
        var text = AgentPromptComposer.Compose(null, null, null, "A", "D", true)!;

        StringAssert.Contains(text, "你是一个智能助手");
        StringAssert.Contains(text, "## 你的角色（Agent：A）");
    }
}