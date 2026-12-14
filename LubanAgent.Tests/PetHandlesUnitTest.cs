/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：PetHandlesUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/2
*描述：桌宠对外句柄的稳定性、唯一性与反向解析
*
*****************************************************************************/

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

/// <summary>
/// 句柄映射是进程级静态状态（正向缓存 + 随机密钥），用例结束统一 <see cref="PetHandles.ResetForTests"/>，
/// 避免不同用例之间互相看到对方的句柄。
/// </summary>
[TestClass]
public class PetHandlesUnitTest
{
    private static string NewUser(string tag) => $"test-handle-{tag}-{Guid.NewGuid():N}";

    [TestCleanup]
    public void Cleanup()
    {
        PetHandles.ResetForTests();
    }

    [TestMethod]
    public void For_SameUser_ReturnsSameHandle()
    {
        var user = NewUser("same");
        Assert.AreEqual(PetHandles.For(user), PetHandles.For(user), "同一身份的句柄必须稳定，否则前端邀请会打到不存在的目标");
    }

    [TestMethod]
    public void For_DifferentUsers_ReturnDifferentHandles()
    {
        var first = PetHandles.For(NewUser("a"));
        var second = PetHandles.For(NewUser("b"));

        Assert.AreNotEqual(first, second, "不同身份不能共用同一句柄");
    }

    [TestMethod]
    public void For_DoesNotLeakUserId()
    {
        var user = NewUser("secret");
        var handle = PetHandles.For(user);

        Assert.IsFalse(string.IsNullOrEmpty(handle));
        Assert.AreNotEqual(user, handle, "句柄不能等于登录身份（登录身份即登录名）");
        Assert.IsFalse(handle.Contains(user, StringComparison.Ordinal), "句柄里不能出现身份原文");
    }

    [TestMethod]
    public void Resolve_RoundTripsHandle()
    {
        var user = NewUser("roundtrip");
        Assert.AreEqual(user, PetHandles.Resolve(PetHandles.For(user)), "句柄应能换回原身份");
    }

    [TestMethod]
    public void Resolve_ReturnsNullForUnknownOrEmpty()
    {
        Assert.IsNull(PetHandles.Resolve(null), "空句柄应返回 null");
        Assert.IsNull(PetHandles.Resolve(""), "空串应返回 null");
        Assert.IsNull(PetHandles.Resolve(new string('0', 10)), "未签发的句柄应返回 null");
    }

    [TestMethod]
    public void For_ReturnsEmptyForEmptyUser()
    {
        Assert.AreEqual("", PetHandles.For(""), "空身份不签发句柄");
    }

    [TestMethod]
    public void ResetForTests_ClearsMapping()
    {
        var user = NewUser("reset");
        var handle = PetHandles.For(user);

        PetHandles.ResetForTests();

        Assert.IsNull(PetHandles.Resolve(handle), "ResetForTests 后旧句柄不应再解析出身份");
        Assert.AreEqual(handle, PetHandles.For(user), "密钥保留，同一身份重新取句柄仍得到同一前缀");
    }
}