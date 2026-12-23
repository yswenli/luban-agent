/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：AgentConfigRealDataUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/23
*描述：以库内真实 agent.config 形态（无顶层 Models）驱动的校验与保存回归单测。
*      锁死：配置节不携带 Models 时保存必须能通过校验，不被「缺少 Models」拦下。
*
*****************************************************************************/

#nullable enable

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public sealed class AgentConfigRealDataUnitTest
{
    /// <summary>
    /// 库内 seed 下来的真实形态：有 DefaultModel 与 Providers，没有顶层 Models。
    /// </summary>
    private const string RealShape = """
    {"DefaultModel":"deepseek:v4.1flash","MaxToolLoopIterations":"5000","ConcurrentToolInvocation":"True","Session":{"IdleUnloadMinutes":"30"},"Providers":{"kimi":{"DisplayName":"Kimi (Moonshot)","Models":""}}}
    """;

    [TestMethod]
    public void Validate_AcceptsRealStoredShapeWithoutModels()
    {
        Assert.IsNull(AgentConfigJson.Validate(RealShape));
    }

    [TestMethod]
    public void Save_AcceptsRealStoredShape()
    {
        var store = new InMemorySettingStore();
        store.SetGlobal(AgentConfigService.SettingKey, RealShape, "system");

        var (error, _) = AgentConfigService.Save(store, RealShape, "admin");

        Assert.IsNull(error, "库内真实形态的配置必须能保存，否则配置页整页不可用");
    }

    [TestMethod]
    public void Save_RoundTripsRealStoredShape()
    {
        var store = new InMemorySettingStore();
        store.SetGlobal(AgentConfigService.SettingKey, RealShape, "system");

        var (error, saved) = AgentConfigService.Save(store, RealShape, "admin");

        Assert.IsNull(error);
        Assert.AreEqual(saved, AgentConfigService.Read(store));
        // 归一化后不应引入外层包装
        Assert.IsFalse(saved!.Contains("LuBanAgent", StringComparison.Ordinal));
    }
}
