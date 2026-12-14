/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：AgentConfigErrorUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
*描述：配置类错误契约单测。
*
*      锁死「未选模型 / 模型格式错误 / Provider 不存在」抛 AgentConfigException，
*      且宿主统一异常文案转换原样回传该 Message，不再压成兜底文案。
*
*****************************************************************************/

using LubanAgentWebHost.Hosting;

namespace LubanAgent.Tests;

[TestClass]
public class AgentConfigErrorUnitTest
{
    private string _tempDir = null!;
    private ConfigManager _config = null!;

    [TestInitialize]
    public void Setup()
    {
        _tempDir = Path.Combine(Path.GetTempPath(), "luban-agent-config-error-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(_tempDir);
        _config = new ConfigManager(Path.Combine(_tempDir, "config.json"), new ProviderService(new ProviderCache()));
    }

    [TestCleanup]
    public void Cleanup()
    {
        try
        {
            if (Directory.Exists(_tempDir)) Directory.Delete(_tempDir, true);
        }
        catch
        {
            // 临时目录清理失败不影响断言结果
        }
    }

    [TestMethod]
    public void 未选中模型时抛配置类错误()
    {
        var ex = Assert.ThrowsExactly<AgentConfigException>(() => _config.CreateChatClient());

        Assert.AreEqual("请先选择模型", ex.Message);
    }

    [TestMethod]
    public void 模型格式错误时抛配置类错误()
    {
        _config.SetSelectedModel("badmodel");

        var ex = Assert.ThrowsExactly<AgentConfigException>(() => _config.CreateChatClient());

        StringAssert.Contains(ex.Message, "模型格式错误");
    }

    [TestMethod]
    public void Provider不存在时抛配置类错误()
    {
        _config.SetSelectedModel("missing:gpt-4o");

        var ex = Assert.ThrowsExactly<AgentConfigException>(() => _config.CreateChatClient());

        StringAssert.Contains(ex.Message, "Provider 'missing' 不存在");
    }

    [TestMethod]
    public void 配置类错误文案原样回传()
    {
        Assert.AreEqual("请先选择模型",
            WebApi.SafeErrorMessage(new AgentConfigException("请先选择模型")));
    }

    [TestMethod]
    public void 被包装的配置类错误文案仍原样回传()
    {
        var wrapped = new InvalidOperationException("回合收尾失败", new AgentConfigException("请先选择模型"));

        Assert.AreEqual("请先选择模型", WebApi.SafeErrorMessage(wrapped));
    }
}