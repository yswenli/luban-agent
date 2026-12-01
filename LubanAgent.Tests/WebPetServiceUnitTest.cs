/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： WebPetServiceUnitTest
*描述：桌宠名字规范化与校验的纯逻辑单测（不触达 ORM）
*
*****************************************************************************/

using LubanAgentCore.PetSocial;

namespace LubanAgent.Tests;

/// <summary>
/// 只覆盖 <see cref="PetNames"/> 的纯逻辑：测试工程不初始化 <c>LuBanOrm</c>，
/// 故此处不构造真实仓储，落库行为由构建与手动冒烟验证。
/// </summary>
[TestClass]
public class WebPetServiceUnitTest
{
    [TestMethod]
    public void Normalize_TrimsAndLowercases()
    {
        Assert.AreEqual("tom", PetNames.Normalize(" Tom "));
        Assert.AreEqual("tom", PetNames.Normalize("TOM"));
    }

    [TestMethod]
    public void Normalize_ReturnsEmptyForBlank()
    {
        Assert.AreEqual("", PetNames.Normalize(null));
        Assert.AreEqual("", PetNames.Normalize("   "));
    }

    [TestMethod]
    public void TryValidate_AcceptsTwoCharsAfterTrim()
    {
        Assert.IsTrue(PetNames.TryValidate("ab", out var valid));
        Assert.AreEqual("ab", valid);

        Assert.IsTrue(PetNames.TryValidate("  A1  ", out var trimmed));
        Assert.AreEqual("A1", trimmed, "valid 必须是 trim 后的原样，不转小写");
    }

    [TestMethod]
    public void TryValidate_AcceptsBoundaryLengths()
    {
        Assert.IsTrue(PetNames.TryValidate("甲1", out var two));
        Assert.AreEqual("甲1", two);

        Assert.IsTrue(PetNames.TryValidate("abcdefghij", out var ten));
        Assert.AreEqual("abcdefghij", ten, "10 个字符是合法上界");
    }

    [TestMethod]
    [DataRow("a")]
    [DataRow("abcdefghijk")]
    [DataRow("   ")]
    [DataRow("a\nb")]
    [DataRow("ab\n")]
    public void TryValidate_RejectsInvalidInput(string name)
    {
        Assert.IsFalse(PetNames.TryValidate(name, out var valid), $"「{name}」应判为非法");
        Assert.AreEqual("", valid);
    }

    [TestMethod]
    public void TryValidate_RejectsNull()
    {
        Assert.IsFalse(PetNames.TryValidate(null, out var valid));
        Assert.AreEqual("", valid);
    }
}