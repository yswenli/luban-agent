/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：CapabilityEntitySchemaTests
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：能力资产实体字段结构测试
*
*****************************************************************************/

namespace LubanAgent.Tests;

/// <summary>
/// 能力资产实体与基类的字段结构测试：确认归属/可见性字段在基类，
/// 三类专有字段各自独立。
/// </summary>
[TestClass]
public class CapabilityEntitySchemaTests
{
    /// <summary>
    /// 基类必须承载归属、可见性、名称与启用状态，供三类能力共用。
    /// </summary>
    [TestMethod]
    public void 能力基类应带归属与可见性字段()
    {
        var t = typeof(CapabilityEntityBase);

        Assert.IsNotNull(t.GetProperty("OwnerUserId"));
        Assert.IsNotNull(t.GetProperty("Visibility"));
        Assert.IsNotNull(t.GetProperty("Name"));
        Assert.IsNotNull(t.GetProperty("Enabled"));
    }

    /// <summary>
    /// 三类能力各有专有字段，不做压平。
    /// </summary>
    [TestMethod]
    public void 三类能力各有专有字段()
    {
        Assert.IsNotNull(typeof(DbCapabilityRule).GetProperty("Priority"));
        Assert.IsNotNull(typeof(DbCapabilitySkill).GetProperty("PromptTemplate"));
        Assert.IsNotNull(typeof(DbCapabilityMcp).GetProperty("Transport"));
        Assert.IsNotNull(typeof(DbCapabilityMcp).GetProperty("HeadersJson"));
    }

    /// <summary>
    /// 技能附件表承载目录树文件。
    /// </summary>
    [TestMethod]
    public void 技能附件表应有目录树字段()
    {
        var t = typeof(DbCapabilitySkillFile);

        Assert.IsNotNull(t.GetProperty("SkillId"));
        Assert.IsNotNull(t.GetProperty("RelativePath"));
        Assert.IsNotNull(t.GetProperty("Content"));
        Assert.IsNotNull(t.GetProperty("IsBinary"));
    }

    /// <summary>
    /// 子类不得重复声明基类已有的名称字段，避免同名列冲突。
    /// </summary>
    [TestMethod]
    public void 子类不应重复声明基类字段()
    {
        foreach (var type in new[] { typeof(DbCapabilityRule), typeof(DbCapabilitySkill), typeof(DbCapabilityMcp) })
        {
            Assert.IsNull(type.GetProperty("Name", BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly),
                $"{type.Name} 不应重复声明 Name");
            Assert.IsNull(type.GetProperty("Enabled", BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly),
                $"{type.Name} 不应重复声明 Enabled");
        }
    }
}