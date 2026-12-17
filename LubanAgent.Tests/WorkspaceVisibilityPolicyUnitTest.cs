/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WorkspaceVisibilityPolicyUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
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

    private static DbWorkspace Normal(string userId, string visibility) => new()
    {
        WorkspaceId = "w",
        UserId = userId,
        Type = WorkspaceTypes.Normal,
        Visibility = visibility,
        RootPath = @"C:\p"
    };

    [TestMethod]
    public void 他人公开普通工作区_可读()
        => Assert.IsTrue(WorkspaceManager.CanReadSharedNormalWorkspace(
            Normal("owner", WorkspaceVisibility.Public), "viewer"));

    [TestMethod]
    public void 他人私有普通工作区_不可读()
        => Assert.IsFalse(WorkspaceManager.CanReadSharedNormalWorkspace(
            Normal("owner", WorkspaceVisibility.Private), "viewer"));

    [TestMethod]
    public void 本人公开普通工作区_不按共享判定()
        => Assert.IsFalse(WorkspaceManager.CanReadSharedNormalWorkspace(
            Normal("owner", WorkspaceVisibility.Public), "owner"));

    [TestMethod]
    public void 他人公开知识库_不按普通工作区共享判定()
        => Assert.IsFalse(WorkspaceManager.CanReadSharedNormalWorkspace(
            new DbWorkspace
            {
                WorkspaceId = "w",
                UserId = "owner",
                Type = WorkspaceTypes.LlmWiki,
                Visibility = WorkspaceVisibility.Public,
                RootPath = @"C:\kb"
            },
            "viewer"));

    [TestMethod]
    public void WorkspaceDto_默认可见性私有且只读为否()
    {
        var dto = new WorkspaceDto("w", "n", @"C:\p", "Normal", "u", null, null, true, false);

        Assert.IsNull(dto.Visibility);
        Assert.IsFalse(dto.IsReadOnly);
    }

    [TestMethod]
    public void WorkspaceVisibilityRequest_字段往返()
    {
        var request = new WorkspaceVisibilityRequest { WorkspaceId = "w", IsPublic = true };

        Assert.AreEqual("w", request.WorkspaceId);
        Assert.IsTrue(request.IsPublic);
        Assert.IsFalse(new WorkspaceVisibilityRequest().IsPublic);
    }

    [TestMethod]
    public void 写守卫文案_与设计一致()
    {
        Assert.AreEqual("共享工作区仅创建者或管理员可修改", LubanAgentWebHost.Services.WebWorkspaceWriteGuard.SharedReadOnlyMessage);
        Assert.AreEqual("共享工作区仅可查看", LubanAgentWebHost.Services.WebWorkspaceWriteGuard.SharedViewOnlyMessage);
    }
}