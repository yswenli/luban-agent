/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WorkspaceCacheGuardUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/23
*描述：缓存清理「运行中会话」守卫的范围口径：单工作区只认本工作区会话，全量才认全部会话
*****************************************************************************/

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class WorkspaceCacheGuardUnitTest
{
    [TestMethod]
    public void SelectGuardSessionIds_AllWorkspaces_UsesAllSessions()
    {
        var all = new[] { "ws-a-s1", "ws-a-s2", "ws-b-s1" };
        var scoped = new[] { "ws-a-s1", "ws-a-s2" };

        var result = WebWorkspaceCacheService.SelectGuardSessionIds(allWorkspaces: true, all, scoped);

        CollectionAssert.AreEquivalent(all, result);
    }

    [TestMethod]
    public void SelectGuardSessionIds_SingleWorkspace_ExcludesOtherWorkspaceSessions()
    {
        // all 是当前用户跨全部工作区的会话；scoped 是按目标工作区过滤后的会话。
        // 单工作区清理的守卫只能取 scoped，不能把别的工作区在跑的轮次算进来。
        var all = new[] { "ws-a-s1", "ws-a-s2", "ws-b-s1" };
        var scoped = new[] { "ws-a-s1", "ws-a-s2" };

        var result = WebWorkspaceCacheService.SelectGuardSessionIds(allWorkspaces: false, all, scoped);

        CollectionAssert.AreEquivalent(scoped, result);
        CollectionAssert.DoesNotContain(result, "ws-b-s1");
    }
}
