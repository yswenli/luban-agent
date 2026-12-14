/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： PublicLlmWikiProfileUnitTest
*描述：公共知识库只读 Profile 的工具组与解析器选择测试
*
*****************************************************************************/

using LubanAgentCore.Agents;
using LubanAgentCore.Hosting;
using LubanAgentCore.Models;

namespace LubanAgent.Tests;

[TestClass]
public class PublicLlmWikiProfileUnitTest
{
    [TestMethod]
    public void 公共Profile_只保留只读工具组()
    {
        var profile = new PublicLlmWikiAgentProfile(
            new WorkspaceDescriptor("w", "W", @"C:\kb", WorkspaceTypes.LlmWiki) { ReadOnly = true });

        CollectionAssert.AreEqual(new[] { "retrieval-public", "context" }, profile.ToolGroups);
        Assert.IsNull(profile.RetrievalMode);
    }

    [TestMethod]
    public void 解析器_只读标识选择公共Profile()
    {
        using var provider = new ServiceCollection().BuildServiceProvider();
        var resolver = new CoreAgentProfileResolver(provider.AsDiContainer());

        var readOnly = resolver.Resolve(new WorkspaceDescriptor("w", "W", @"C:\kb", WorkspaceTypes.LlmWiki) { ReadOnly = true });
        var owner = resolver.Resolve(new WorkspaceDescriptor("w", "W", @"C:\kb", WorkspaceTypes.LlmWiki));

        Assert.IsInstanceOfType(readOnly, typeof(PublicLlmWikiAgentProfile));
        Assert.IsInstanceOfType(owner, typeof(LlmWikiAgentProfile));
        Assert.IsFalse(owner is PublicLlmWikiAgentProfile);
    }
}