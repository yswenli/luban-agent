/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WorkspaceRootsSecurityUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：工作区根白名单/宿主私有路径安全边界
*
*****************************************************************************/

using LubanAgentCore.Infrastructure;

namespace LubanAgent.Tests;

[TestClass]
public class WorkspaceRootsSecurityUnitTest
{
    [TestMethod]
    public void DefaultRoots_ArePerUserAndNotDataRoot()
    {
        var roots = WorkspaceRootsStore.DefaultRoots("Alice");

        Assert.AreEqual(2, roots.Count);
        Assert.IsTrue(roots.All(root => !string.Equals(
            root, WorkspaceIdGenerator.Normalize(AgentHome.Root), StringComparison.OrdinalIgnoreCase)));
        Assert.IsTrue(roots.Any(root => root.Contains(WorkspaceRootsStore.SafeUserSegment("Alice"), StringComparison.OrdinalIgnoreCase)));
    }

    [TestMethod]
    public void SafeUserSegment_RejectsTraversalAndReservedNames()
    {
        Assert.AreEqual("default", WorkspaceRootsStore.SafeUserSegment(".."));
        Assert.AreEqual("default", WorkspaceRootsStore.SafeUserSegment("."));
        Assert.AreEqual("default", WorkspaceRootsStore.SafeUserSegment("CON"));
        Assert.AreEqual("default", WorkspaceRootsStore.SafeUserSegment("   "));
        Assert.AreNotEqual("..", WorkspaceRootsStore.SafeUserSegment(".."));
    }

    [TestMethod]
    [DataRow("luban-ai-agent.db")]
    [DataRow("webhost/jwt.key")]
    [DataRow("webhost.json")]
    [DataRow("users/someone/config.json")]
    [DataRow("logs/app.log")]
    public void IsDeniedPath_RejectsHostPrivateFiles(string relative)
    {
        var path = Path.Combine(AgentHome.Root, relative.Replace('/', Path.DirectorySeparatorChar));
        Assert.IsTrue(WorkspaceRootsStore.IsDeniedPath(path), path);
    }

    [TestMethod]
    public void IsDeniedPath_AllowsLegacyRepositoryAndPerUserRoots()
    {
        var roots = WorkspaceRootsStore.DefaultRoots("Alice");
        foreach (var root in roots)
        {
            Assert.IsFalse(WorkspaceRootsStore.IsDeniedPath(root, "Alice"), root);
        }

        // 旧版 git 克隆目录 repositories/<repo> 不是按用户分层，不能被用户段规则误杀。
        var legacy = Path.Combine(AgentHome.RepositoriesDirectory, "legacy-repo");
        Assert.IsFalse(WorkspaceRootsStore.IsDeniedPath(legacy, "Alice"));
    }

    [TestMethod]
    public void IsDeniedPath_RejectsDefaultRootParents()
    {
        Assert.IsTrue(WorkspaceRootsStore.IsDeniedPath(AgentHome.WorkspacesDirectory));
        Assert.IsTrue(WorkspaceRootsStore.IsDeniedPath(AgentHome.RepositoriesDirectory));
    }
}