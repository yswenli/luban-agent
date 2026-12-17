/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：ProfileSummaryUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/17
*描述：账号概览接口的视角归一规则
*
*****************************************************************************/

namespace LubanAgent.Tests;

[TestClass]
public class ProfileSummaryUnitTest
{
    [TestMethod]
    public void 非管理员传入他人归属仍只看自己()
    {
        Assert.AreEqual(
            "alice",
            LubanAgentWebHost.Services.WebProfileService.ResolveTargetUserId("alice", false, "bob"));
    }

    [TestMethod]
    public void 管理员可按归属查看他人()
    {
        Assert.AreEqual(
            "bob",
            LubanAgentWebHost.Services.WebProfileService.ResolveTargetUserId("admin", true, "bob"));
        Assert.AreEqual(
            "bob",
            LubanAgentWebHost.Services.WebProfileService.ResolveTargetUserId("admin", true, "  bob  "));
    }

    [TestMethod]
    public void 未指定归属或空白时查看自己()
    {
        Assert.AreEqual(
            "admin",
            LubanAgentWebHost.Services.WebProfileService.ResolveTargetUserId("admin", true, null));
        Assert.AreEqual(
            "alice",
            LubanAgentWebHost.Services.WebProfileService.ResolveTargetUserId("alice", true, "   "));
    }

    [TestMethod]
    public void 仅管理员且未指定归属时进入全部用户范围()
    {
        Assert.IsTrue(LubanAgentWebHost.Services.WebProfileService.IsAllOwnerScope(true, null));
        Assert.IsTrue(LubanAgentWebHost.Services.WebProfileService.IsAllOwnerScope(true, "  "));
        Assert.IsFalse(LubanAgentWebHost.Services.WebProfileService.IsAllOwnerScope(true, "bob"));
        Assert.IsFalse(LubanAgentWebHost.Services.WebProfileService.IsAllOwnerScope(false, null));
        Assert.IsFalse(LubanAgentWebHost.Services.WebProfileService.IsAllOwnerScope(false, "bob"));
    }
}
