/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：ConfigSettingsSyncUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：供应商/模型配置与用户设置表同步单测
*
*****************************************************************************/

namespace LubanAgent.Tests;

using LubanAgentCore.Infrastructure.Settings;

[TestClass]
public class ConfigSettingsSyncUnitTest
{
    private string _tempDir = "";

    [TestInitialize]
    public void Setup()
    {
        _tempDir = Path.Combine(Path.GetTempPath(), "luban-config-sync-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(_tempDir);
    }

    [TestCleanup]
    public void Cleanup()
    {
        try
        {
            Directory.Delete(_tempDir, true);
        }
        catch
        {
            // 临时目录清理失败不影响断言
        }
    }

    [TestMethod]
    public void DbProviderListOverridesFileOnLoad()
    {
        var store = new InMemorySettingStore();
        store.SetUser("u1", "provider.list", "[{\"Name\":\"a\",\"ApiKey\":\"k\"}]");
        var path = Path.Combine(_tempDir, "config.json");
        File.WriteAllText(path, "{\"Providers\":[{\"Name\":\"b\",\"ApiKey\":\"old\"}],\"Integrations\":{\"x\":\"y\"}}");

        var config = new ConfigManager(path, null, store, "u1");
        config.Load();

        Assert.AreEqual("a", config.Providers.Single().Name, "库内供应商应覆盖文件中的旧值");
        StringAssert.Contains(File.ReadAllText(path), "\"x\"", "迁移落盘不得丢失 Integrations");
    }

    [TestMethod]
    public void SaveWritesDbAndKeepsConnectorsInFile()
    {
        var store = new InMemorySettingStore();
        var path = Path.Combine(_tempDir, "config.json");
        File.WriteAllText(path, "{\"Connectors\":[{\"Name\":\"keep\"}]}");

        var config = new ConfigManager(path, null, store, "u1");
        config.Load();
        config.AddProvider("p", "k", null);

        StringAssert.Contains(File.ReadAllText(path), "keep", "connectors 仍由 config.json 承载");
        StringAssert.Contains(store.GetUser("u1", "provider.list")!, "p", "供应商应回写用户设置表");
    }
}
