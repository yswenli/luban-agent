/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： PublicRetrievalToolPluginUnitTest
*描述：公共只读检索工具组的暴露面测试
*
*****************************************************************************/

using LubanAgentCore.Tools.PublicRetrieval;

namespace LubanAgent.Tests;

[TestClass]
public class PublicRetrievalToolPluginUnitTest
{
    [TestMethod]
    public void 只读工具组_名字与optin()
    {
        var plugin = new PublicRetrievalToolPlugin();
        Assert.AreEqual("retrieval-public", plugin.GroupName);
        Assert.IsTrue(plugin.IsOptIn);
    }

    [TestMethod]
    public void 只读工具组_不暴露索引写工具()
    {
        var methods = typeof(PublicRetrievalToolGroup)
            .GetMethods(System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.Instance)
            .Where(m => m.DeclaringType == typeof(PublicRetrievalToolGroup))
            .Select(m => m.Name)
            .ToList();

        CollectionAssert.Contains(methods, nameof(PublicRetrievalToolGroup.SearchCodeAsync));
        CollectionAssert.Contains(methods, nameof(PublicRetrievalToolGroup.GetIndexStatsAsync));
        CollectionAssert.DoesNotContain(methods, "IndexDirectoryAsync");
        CollectionAssert.DoesNotContain(methods, "IndexContentAsync");
    }
}