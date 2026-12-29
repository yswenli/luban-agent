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

using LubanAgentCore.Agents;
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

    [TestMethod]
    public void Compose_配置前缀_拼在默认人设之前且保留规则()
    {
        var text = AgentPromptComposer.Compose(null, "PET", null, null, null, true, "配置前缀")!;

        // 精确到拼接样式：前缀 + 两个换行 + 完整默认人设 + 各追加段
        var defaultPersona = new NormalAgentProfile().SystemPrompt;
        StringAssert.StartsWith(text, $"配置前缀\n\n{defaultPersona}\n\nPET");
        StringAssert.Contains(text, "你是一个智能助手");
        StringAssert.Contains(text, "## 待办清单（强制）");
        Assert.IsTrue(text.IndexOf("配置前缀", StringComparison.Ordinal)
            < text.IndexOf("你是一个智能助手", StringComparison.Ordinal));
        Assert.IsTrue(text.IndexOf("你是一个智能助手", StringComparison.Ordinal)
            < text.IndexOf("PET", StringComparison.Ordinal));
    }

    [TestMethod]
    public void Compose_有基础人设时配置前缀不生效()
    {
        var text = AgentPromptComposer.Compose("BASE", null, null, null, null, true, "配置前缀")!;

        Assert.AreEqual("BASE", text);
    }

    [TestMethod]
    public void Compose_配置前缀为空_沿用默认人设()
    {
        var text = AgentPromptComposer.Compose(null, "PET", null, null, null, true, null)!;

        // 未配置前缀时不能多出空行：默认人设后直接接追加段
        StringAssert.StartsWith(text, $"{new NormalAgentProfile().SystemPrompt}\n\nPET");
    }

    [TestMethod]
    public void Compose_配置前缀为空白_等同未配置()
    {
        var text = AgentPromptComposer.Compose(null, "PET", null, null, null, true, "   \n  ")!;

        StringAssert.StartsWith(text, $"{new NormalAgentProfile().SystemPrompt}\n\nPET");
        Assert.IsFalse(text.Contains("\n\n\n", StringComparison.Ordinal), "空白前缀不应产生额外空行");
    }

    [TestMethod]
    public void Compose_全空且带配置前缀_仍返回null()
    {
        // 没有可追加段时返回 null，由 Profile 的 PrependConfiguredSystemPrompt 决定是否加前缀；
        // 若此处自行拼装前缀，框架会把它当完整人设而绕过 Profile 默认人设。
        Assert.IsNull(AgentPromptComposer.Compose(null, null, null, null, null, true, "配置前缀"));
    }
}