/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：AgentConfigOverlayUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/23
*描述：配置叠加单测——表内值覆盖文件值、宿主 overrides 覆盖表内值、
*      表内无记录时保持基线配置不变。内存版设置存储，不触碰 LuBanOrm / WebApi 静态宿主。
*
*****************************************************************************/

#nullable enable

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public sealed class AgentConfigOverlayUnitTest
{
    [TestMethod]
    public void Apply_OverridesTakePrecedenceOverDbValue()
    {
        var store = new InMemorySettingStore();
        store.SetGlobal("agent.config", """{"LuBanAgent":{"TokenBudget":{"AuditDirectory":"/stale/path"}}}""", "admin");
        var baseConfig = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["LuBanAgent:TokenBudget:AuditDirectory"] = "/from/file",
            ["LuBanAgent:DefaultModel"] = "deepseek:v4.1flash"
        }).Build();
        var overrides = new Dictionary<string, string?> { ["LuBanAgent:TokenBudget:AuditDirectory"] = "/data/logs" };

        var result = AgentConfigOverlay.Apply(baseConfig, store, overrides);

        Assert.AreEqual("/data/logs", result["LuBanAgent:TokenBudget:AuditDirectory"]);
    }

    [TestMethod]
    public void Apply_DbValueOverridesFileValue()
    {
        var store = new InMemorySettingStore();
        store.SetGlobal("agent.config", """{"LuBanAgent":{"DefaultModel":"other:m1"}}""", "admin");
        var baseConfig = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["LuBanAgent:DefaultModel"] = "deepseek:v4.1flash"
        }).Build();

        var result = AgentConfigOverlay.Apply(baseConfig, store, new Dictionary<string, string?>());

        Assert.AreEqual("other:m1", result["LuBanAgent:DefaultModel"]);
    }

    [TestMethod]
    public void Apply_KeepsBaseWhenStoreEmpty()
    {
        var store = new InMemorySettingStore();
        var baseConfig = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["LuBanAgent:DefaultModel"] = "deepseek:v4.1flash"
        }).Build();

        var result = AgentConfigOverlay.Apply(baseConfig, store, new Dictionary<string, string?>());

        Assert.AreEqual("deepseek:v4.1flash", result["LuBanAgent:DefaultModel"]);
    }
}
