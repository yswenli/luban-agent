/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：CapabilityVisibilityTests
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：能力资产可见性判定矩阵测试
*
*****************************************************************************/

namespace LubanAgent.Tests;

/// <summary>
/// 可见性判定矩阵：公开非本人只读，私有仅本人，系统条目非管理员只读。
/// </summary>
[TestClass]
public class CapabilityVisibilityTests
{
    private const string Owner = "alice";
    private const string Other = "bob";
    private const string Admin = "yswenli";

    /// <summary>
    /// 本人私有条目可读可写。
    /// </summary>
    [TestMethod]
    public void 本人私有可读可写()
    {
        Assert.IsTrue(CapabilityVisibility.CanRead(Owner, false, Owner, CapabilityVisibility.Private));
        Assert.IsTrue(CapabilityVisibility.CanWrite(Owner, false, Owner));
    }

    /// <summary>
    /// 他人私有条目不可读不可写。
    /// </summary>
    [TestMethod]
    public void 他人私有不可读不可写()
    {
        Assert.IsFalse(CapabilityVisibility.CanRead(Other, false, Owner, CapabilityVisibility.Private));
        Assert.IsFalse(CapabilityVisibility.CanWrite(Other, false, Owner));
    }

    /// <summary>
    /// 他人公开条目可读不可写。
    /// </summary>
    [TestMethod]
    public void 他人公开可读不可写()
    {
        Assert.IsTrue(CapabilityVisibility.CanRead(Other, false, Owner, CapabilityVisibility.Public));
        Assert.IsFalse(CapabilityVisibility.CanWrite(Other, false, Owner));
    }

    /// <summary>
    /// 系统条目对普通用户可读不可写。
    /// </summary>
    [TestMethod]
    public void 系统条目普通用户可读不可写()
    {
        Assert.IsTrue(CapabilityVisibility.CanRead(Other, false, Admin, CapabilityVisibility.System));
        Assert.IsFalse(CapabilityVisibility.CanWrite(Other, false, Admin));
    }

    /// <summary>
    /// 管理员对他人私有条目可读可写。
    /// </summary>
    [TestMethod]
    public void 管理员对他人私有可读可写()
    {
        Assert.IsTrue(CapabilityVisibility.CanRead(Admin, true, Owner, CapabilityVisibility.Private));
        Assert.IsTrue(CapabilityVisibility.CanWrite(Admin, true, Owner));
    }

    /// <summary>
    /// 管理员对系统条目可读可写。
    /// </summary>
    [TestMethod]
    public void 管理员对系统条目可读可写()
    {
        Assert.IsTrue(CapabilityVisibility.CanRead(Admin, true, Admin, CapabilityVisibility.System));
        Assert.IsTrue(CapabilityVisibility.CanWrite(Admin, true, Admin));
    }

    /// <summary>
    /// 公开与系统都算公开可见，私有不算。
    /// </summary>
    [TestMethod]
    public void 公开判定包含系统条目()
    {
        Assert.IsTrue(CapabilityVisibility.IsOpen(CapabilityVisibility.Public));
        Assert.IsTrue(CapabilityVisibility.IsOpen(CapabilityVisibility.System));
        Assert.IsFalse(CapabilityVisibility.IsOpen(CapabilityVisibility.Private));
    }
}