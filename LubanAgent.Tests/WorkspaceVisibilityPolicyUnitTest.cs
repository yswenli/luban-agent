/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： WorkspaceVisibilityPolicyUnitTest
*描述：公共知识库可见性纯策略测试
*
*****************************************************************************/

using LubanAgentCore.Entities;
using LubanAgentCore.Models;
using LubanAgentCore.Services;

namespace LubanAgent.Tests;

[TestClass]
public class WorkspaceVisibilityPolicyUnitTest
{
    private static DbWorkspace Wiki(string userId) => new()
    {
        WorkspaceId = "w",
        UserId = userId,
        Type = WorkspaceTypes.LlmWiki,
        RootPath = @"C:\kb"
    };

    [TestMethod]
    public void 他人公共知识库_可读()
        => Assert.IsTrue(WorkspaceManager.CanReadPublicLlmWiki(
            Wiki("owner"),
            new DbLlmWikiMeta { WorkspaceId = "w", Visibility = WorkspaceVisibility.Public },
            "viewer"));

    [TestMethod]
    public void 他人私有知识库_不可读()
        => Assert.IsFalse(WorkspaceManager.CanReadPublicLlmWiki(
            Wiki("owner"),
            new DbLlmWikiMeta { WorkspaceId = "w", Visibility = WorkspaceVisibility.Private },
            "viewer"));

    [TestMethod]
    public void 普通工作区即使公共_也不可读()
        => Assert.IsFalse(WorkspaceManager.CanReadPublicLlmWiki(
            new DbWorkspace { WorkspaceId = "w", UserId = "owner", Type = WorkspaceTypes.Normal, RootPath = @"C:\p" },
            new DbLlmWikiMeta { WorkspaceId = "w", Visibility = WorkspaceVisibility.Public },
            "viewer"));
}