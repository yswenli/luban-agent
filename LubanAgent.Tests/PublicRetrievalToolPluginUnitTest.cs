/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：PublicRetrievalToolPluginUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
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