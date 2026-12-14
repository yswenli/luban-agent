/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：AgentSessionTargetUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：会话目标解析单测——显式优先、作者可用默认、非作者默认不适用、知识库项目拒绝。
*
*****************************************************************************/

using LubanAgentCore.Models;
using LubanAgentCore.Services.Agents;

namespace LubanAgent.Tests;

[TestClass]
public class AgentSessionTargetUnitTest
{
    [TestMethod]
    public void Resolve_显式普通项目_优先于默认()
    {
        var target = AgentSessionTarget.Resolve(true,
            new AgentWorkspaceRef("w-explicit", WorkspaceTypes.Normal),
            new AgentWorkspaceRef("w-default", WorkspaceTypes.Normal));

        Assert.AreEqual("w-explicit", target.WorkspaceId);
        Assert.IsTrue(target.ApplyDefaultModel);
        Assert.IsNull(target.ErrorCode);
    }

    [TestMethod]
    public void Resolve_作者无显式_用默认项目()
    {
        var target = AgentSessionTarget.Resolve(true, null,
            new AgentWorkspaceRef("w-default", WorkspaceTypes.Normal));

        Assert.AreEqual("w-default", target.WorkspaceId);
    }

    [TestMethod]
    public void Resolve_非作者_默认项目不适用()
    {
        var target = AgentSessionTarget.Resolve(false, null,
            new AgentWorkspaceRef("w-default", WorkspaceTypes.Normal));

        Assert.IsNull(target.WorkspaceId);
        Assert.AreEqual(AgentSessionTarget.WorkspaceRequired, target.ErrorCode);
        Assert.IsFalse(target.ApplyDefaultModel);
    }

    [TestMethod]
    public void Resolve_知识库项目_直接拒绝()
    {
        var target = AgentSessionTarget.Resolve(true,
            new AgentWorkspaceRef("w-wiki", WorkspaceTypes.LlmWiki), null);

        Assert.AreEqual(AgentSessionTarget.WorkspaceLlmWiki, target.ErrorCode);
    }
}