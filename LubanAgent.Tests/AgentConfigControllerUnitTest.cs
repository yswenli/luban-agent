/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：AgentConfigControllerUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/23
*描述：AgentConfigController 配套单测——配置键稳定性与保存往返。
*      内存版设置存储，不触碰 LuBanOrm / WebApi 静态宿主。
*      注意：控制器的 403 管理员分支依赖请求上下文，无法自动化测试，属人工验证项。
*
*****************************************************************************/

#nullable enable

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public sealed class AgentConfigControllerUnitTest
{
    [TestMethod]
    public void SettingKey_IsStable()
    {
        Assert.AreEqual("agent.config", AgentConfigService.SettingKey);
    }

    [TestMethod]
    public void Save_PayloadRoundTripThroughService()
    {
        var store = new InMemorySettingStore();
        var payload = """
        {"DefaultModel":"deepseek:v4.1flash","Models":[{"Provider":"deepseek","Model":"v4.1flash","ApiKey":"k"}]}
        """;
        var (error, _) = AgentConfigService.Save(store, payload, "admin");
        Assert.IsNull(error);
        Assert.IsNotNull(AgentConfigService.Read(store));
    }
}
