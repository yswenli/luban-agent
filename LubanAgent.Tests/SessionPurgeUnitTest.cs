/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：SessionPurgeUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/18
*描述：单会话物理清理的范围判定单测——
*
*      ① 空会话标识不做任何删除；
*      ② 会话不属于当前用户时不做任何删除；
*      ③ 命中时先清消息/worktree，再删会话行，且顺序与参数正确。
*      纯逻辑，不触碰 LuBanOrm / WebApi 静态宿主。
*
*****************************************************************************/

using LubanAgentCore.Services;

namespace LubanAgent.Tests;

[TestClass]
public class SessionPurgeUnitTest
{
    [TestMethod]
    public async Task EmptySessionId_DoesNothing()
    {
        var calls = new List<string>();

        var deleted = await SessionDataPurger.PurgeSessionCoreAsync(
            "   ",
            "user-a",
            (_, _) => { calls.Add("exists"); return Task.FromResult(true); },
            _ => { calls.Add("children"); return Task.CompletedTask; },
            (_, _) => { calls.Add("session"); return Task.CompletedTask; });

        Assert.IsFalse(deleted);
        Assert.AreEqual(0, calls.Count);
    }

    [TestMethod]
    public async Task NotOwnedSession_DoesNothing()
    {
        var calls = new List<string>();

        var deleted = await SessionDataPurger.PurgeSessionCoreAsync(
            "session-x",
            "user-a",
            (_, _) => { calls.Add("exists"); return Task.FromResult(false); },
            _ => { calls.Add("children"); return Task.CompletedTask; },
            (_, _) => { calls.Add("session"); return Task.CompletedTask; });

        Assert.IsFalse(deleted);
        CollectionAssert.AreEqual(new List<string> { "exists" }, calls);
    }

    [TestMethod]
    public async Task OwnedSession_PurgesChildrenBeforeSessionRow()
    {
        var calls = new List<string>();
        IReadOnlyCollection<string>? purgedChildren = null;
        string? purgedUser = null;

        var deleted = await SessionDataPurger.PurgeSessionCoreAsync(
            "session-a",
            "user-a",
            (sessionId, userId) =>
            {
                calls.Add($"exists:{sessionId}:{userId}");
                return Task.FromResult(true);
            },
            ids => { calls.Add("children"); purgedChildren = ids; return Task.CompletedTask; },
            (sessionId, userId) => { calls.Add("session"); purgedUser = $"{sessionId}:{userId}"; return Task.CompletedTask; });

        Assert.IsTrue(deleted);
        CollectionAssert.AreEqual(
            new List<string> { "exists:session-a:user-a", "children", "session" },
            calls);
        CollectionAssert.AreEqual(new List<string> { "session-a" }, purgedChildren?.ToArray());
        Assert.AreEqual("session-a:user-a", purgedUser);
    }
}
