/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：AgentConfigServiceUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/23
*描述：智能体全局配置的读取与首次 seed 单测——缺省需 seed、缺省时写入、
*      已有配置不被覆盖。内存版设置存储，不触碰 LuBanOrm / WebApi 静态宿主。
*
*****************************************************************************/

#nullable enable

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public sealed class AgentConfigServiceUnitTest
{
    [TestMethod]
    public void NeedsSeed_TrueWhenAbsent()
    {
        var store = new InMemorySettingStore();
        Assert.IsTrue(AgentConfigService.NeedsSeed(store));
    }

    [TestMethod]
    public void Seed_WritesWhenAbsent()
    {
        var store = new InMemorySettingStore();
        AgentConfigService.Seed(store, """{"MaxToolLoopIterations":5000}""", "system");
        Assert.AreEqual("""{"MaxToolLoopIterations":5000}""", AgentConfigService.Read(store));
    }

    [TestMethod]
    public void Seed_DoesNotOverwriteExisting()
    {
        var store = new InMemorySettingStore();
        store.SetGlobal(AgentConfigService.SettingKey, """{"MaxToolLoopIterations":1}""", "admin");
        AgentConfigService.Seed(store, """{"MaxToolLoopIterations":5000}""", "system");
        Assert.AreEqual("""{"MaxToolLoopIterations":1}""", AgentConfigService.Read(store));
    }

    [TestMethod]
    public void Save_RejectsInvalidJsonAndDoesNotWrite()
    {
        var store = new InMemorySettingStore();
        var (error, saved) = AgentConfigService.Save(store, "{oops", "admin");
        Assert.IsNotNull(error);
        Assert.IsNull(saved);
        Assert.IsNull(AgentConfigService.Read(store));
    }

    [TestMethod]
    public void Save_RejectsValidationFailureAndDoesNotWrite()
    {
        var store = new InMemorySettingStore();
        // 自定义 Provider 未配 BaseUrl —— 校验必须拦住且不落库
        var (error, saved) = AgentConfigService.Save(
            store, """{"Models":[{"Provider":"mygw","Model":"m1","ApiKey":"k"}]}""", "admin");
        Assert.IsNotNull(error);
        Assert.IsNull(saved);
        Assert.IsNull(AgentConfigService.Read(store));
    }

    [TestMethod]
    public void Save_WritesNormalizedJson()
    {
        var store = new InMemorySettingStore();
        var payload = """
        {"LuBanAgent":{"DefaultModel":"deepseek:v4.1flash","Models":[{"Provider":"deepseek","Model":"v4.1flash","ApiKey":"k"}]}}
        """;
        var (error, saved) = AgentConfigService.Save(store, payload, "admin");
        Assert.IsNull(error);
        Assert.IsNotNull(saved);
        Assert.IsFalse(saved!.Contains("LuBanAgent"));
        Assert.AreEqual(saved, AgentConfigService.Read(store));
    }
}
