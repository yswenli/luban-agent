/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：CapabilityStoreValidateTests
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：能力资产保存前置校验测试
*
*****************************************************************************/

namespace LubanAgent.Tests;

/// <summary>
/// 保存前置校验：直接测真实实现，不用假 store 复制逻辑。
/// </summary>
[TestClass]
public class CapabilityStoreValidateTests
{
    /// <summary>
    /// 非管理员指定他人归属必须被拒绝。
    /// </summary>
    [TestMethod]
    public void 非管理员不能创建他人条目()
    {
        AssertEx.ThrowsSync<UnauthorizedAccessException>(() => CapabilityStore.ValidateSave(
            new CapabilitySaveRequest { Name = "x", OwnerUserId = "bob" }, "alice", false));
    }

    /// <summary>
    /// 非管理员不能设系统可见性。
    /// </summary>
    [TestMethod]
    public void 非管理员不能设置系统可见性()
    {
        AssertEx.ThrowsSync<UnauthorizedAccessException>(() => CapabilityStore.ValidateSave(
            new CapabilitySaveRequest { Name = "x", Visibility = CapabilityVisibility.System }, "alice", false));
    }

    /// <summary>
    /// 名称必填。
    /// </summary>
    [TestMethod]
    public void 空名称被拒绝()
    {
        AssertEx.ThrowsSync<ArgumentException>(() => CapabilityStore.ValidateSave(
            new CapabilitySaveRequest { Name = "   " }, "alice", false));
    }

    /// <summary>
    /// 未指定归属时默认归当前用户。
    /// </summary>
    [TestMethod]
    public void 未指定归属默认当前用户()
    {
        var (owner, visibility) = CapabilityStore.ValidateSave(
            new CapabilitySaveRequest { Name = "x" }, "alice", false);

        Assert.AreEqual("alice", owner);
        Assert.AreEqual(CapabilityVisibility.Private, visibility);
    }

    /// <summary>
    /// 未知可见性一律归一为私有，避免脏值写入。
    /// </summary>
    [TestMethod]
    public void 未知可见性归一为私有()
    {
        var (_, visibility) = CapabilityStore.ValidateSave(
            new CapabilitySaveRequest { Name = "x", Visibility = "whatever" }, "alice", false);

        Assert.AreEqual(CapabilityVisibility.Private, visibility);
    }

    /// <summary>
    /// 管理员可代他人创建系统条目。
    /// </summary>
    [TestMethod]
    public void 管理员可代他人创建系统条目()
    {
        var (owner, visibility) = CapabilityStore.ValidateSave(
            new CapabilitySaveRequest { Name = "sys", OwnerUserId = "bob", Visibility = CapabilityVisibility.System },
            "yswenli",
            true);

        Assert.AreEqual("bob", owner);
        Assert.AreEqual(CapabilityVisibility.System, visibility);
    }
}