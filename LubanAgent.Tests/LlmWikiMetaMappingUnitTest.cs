/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： LlmWikiMetaMappingUnitTest
*描述：知识库元数据到 WorkspaceInfo 的纯映射测试
*
*****************************************************************************/

using LubanAgentCore.Entities;
using LubanAgentCore.Models;
using LubanAgentCore.Services;

namespace LubanAgent.Tests;

[TestClass]
public class LlmWikiMetaMappingUnitTest
{
    [TestMethod]
    public void ApplyMeta_无元数据_默认私有未分组()
    {
        var info = new WorkspaceInfo();
        WorkspaceManager.ApplyMeta(info, null);
        Assert.AreEqual("", info.GroupName);
        Assert.AreEqual(WorkspaceVisibility.Private, info.Visibility);
        Assert.IsNull(info.PublishedAt);
        Assert.IsFalse(info.IsReadOnly);
    }

    [TestMethod]
    public void ApplyMeta_有元数据_映射分组公开时间()
    {
        var published = new DateTime(2026, 12, 14, 10, 0, 0);
        var info = new WorkspaceInfo();
        WorkspaceManager.ApplyMeta(info, new DbLlmWikiMeta
        {
            WorkspaceId = "w",
            GroupName = "规范",
            Visibility = WorkspaceVisibility.Public,
            PublishedAt = published
        });
        Assert.AreEqual("规范", info.GroupName);
        Assert.AreEqual(WorkspaceVisibility.Public, info.Visibility);
        Assert.AreEqual(published, info.PublishedAt);
    }
}