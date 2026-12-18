/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：DeleteOwnershipScopeUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/18
*描述：删除会话/工作区的归属判定单测——
*
*      ① 资源不存在：拒绝且不产生目标归属用户；
*      ② 本人：允许，按本人建作用域；
*      ③ 他人且非管理员：拒绝，不产生目标归属用户；
*      ④ 管理员：可代删他人，按真实归属用户建作用域。
*      纯计算，不触碰 LuBanOrm / WebApi 静态宿主。
*
*****************************************************************************/

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class DeleteOwnershipScopeUnitTest
{
    private const string Self = "user-a";
    private const string Other = "user-b";

    [TestMethod]
    public void MissingOwner_IsNotFound()
    {
        foreach (var owner in new string?[] { null, "", "   " })
        {
            var scope = DeleteOwnershipScope.Resolve(owner, Self, isAdmin: false);

            Assert.AreEqual(DeleteOwnershipOutcome.NotFound, scope.Outcome);
            Assert.IsNull(scope.TargetUserId);
        }
    }

    [TestMethod]
    public void OwnedBySelf_IsAllowedWithSelfScope()
    {
        var scope = DeleteOwnershipScope.Resolve(Self, Self, isAdmin: false);

        Assert.AreEqual(DeleteOwnershipOutcome.Allowed, scope.Outcome);
        Assert.AreEqual(Self, scope.TargetUserId);
    }

    [TestMethod]
    public void OwnedByOther_IsForbiddenForNonAdmin()
    {
        var scope = DeleteOwnershipScope.Resolve(Other, Self, isAdmin: false);

        Assert.AreEqual(DeleteOwnershipOutcome.Forbidden, scope.Outcome);
        Assert.IsNull(scope.TargetUserId);
    }

    [TestMethod]
    public void OwnedByOther_IsAllowedForAdminWithOwnerScope()
    {
        var scope = DeleteOwnershipScope.Resolve(Other, Self, isAdmin: true);

        Assert.AreEqual(DeleteOwnershipOutcome.Allowed, scope.Outcome);
        Assert.AreEqual(Other, scope.TargetUserId, "代删时必须按真实归属用户建作用域");
    }

    [TestMethod]
    public void MissingOwner_IsNotFoundEvenForAdmin()
    {
        var scope = DeleteOwnershipScope.Resolve(null, Self, isAdmin: true);

        Assert.AreEqual(DeleteOwnershipOutcome.NotFound, scope.Outcome);
        Assert.IsNull(scope.TargetUserId);
    }

    [TestMethod]
    public void SelfAdmin_StillUsesSelfScope()
    {
        var scope = DeleteOwnershipScope.Resolve(Self, Self, isAdmin: true);

        Assert.AreEqual(DeleteOwnershipOutcome.Allowed, scope.Outcome);
        Assert.AreEqual(Self, scope.TargetUserId);
    }

    [TestMethod]
    public void OwnerWhitespace_IsTrimmed()
    {
        var scope = DeleteOwnershipScope.Resolve($"  {Other}  ", Self, isAdmin: true);

        Assert.AreEqual(DeleteOwnershipOutcome.Allowed, scope.Outcome);
        Assert.AreEqual(Other, scope.TargetUserId);
    }
}
