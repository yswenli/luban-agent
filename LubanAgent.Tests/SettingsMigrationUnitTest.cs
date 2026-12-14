/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：SettingsMigrationUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：旧配置迁移到设置表单测（幂等、不覆盖已改值）
*
*****************************************************************************/

namespace LubanAgent.Tests;

using LubanAgentCore.Infrastructure.Settings;

[TestClass]
public class SettingsMigrationUnitTest
{
    private string _root = "";

    [TestInitialize]
    public void Setup()
    {
        _root = Path.Combine(Path.GetTempPath(), "luban-settings-migrate-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(_root);
    }

    [TestCleanup]
    public void Cleanup()
    {
        try
        {
            if (Directory.Exists(_root))
                Directory.Delete(_root, recursive: true);
        }
        catch (IOException)
        {
            // 清理失败不影响断言结论
        }
    }

    [TestMethod]
    public void MigrateImportsEachUserConfigOnce()
    {
        WriteUserConfig("u1", "{\"Providers\":[{\"Name\":\"a\",\"ApiKey\":\"k\"}],\"SelectedModel\":\"a:m\"}");

        var store = new InMemorySettingStore();
        SettingsMigrator.Migrate(store, _root);
        SettingsMigrator.Migrate(store, _root);

        var providers = store.GetUser("u1", "provider.list");
        Assert.IsNotNull(providers);
        StringAssert.Contains(providers, "\"a\"");
        Assert.AreEqual("\"a:m\"", store.GetUser("u1", "provider.selected"));
        Assert.AreEqual(
            1,
            Directory.GetFiles(Path.Combine(_root, "users", "u1"), "*" + SettingsMigrator.BackupSuffix).Length,
            "重复迁移只保留一份备份");
    }

    [TestMethod]
    public void MigrateDoesNotOverwriteExistingSetting()
    {
        WriteUserConfig("u1", "{\"Providers\":[{\"Name\":\"a\",\"ApiKey\":\"k\"}]}");

        var store = new InMemorySettingStore();
        store.SetUser("u1", "provider.list", "[{\"Name\":\"kept\"}]");

        SettingsMigrator.Migrate(store, _root);

        Assert.AreEqual("[{\"Name\":\"kept\"}]", store.GetUser("u1", "provider.list"), "已存在的键不得被旧文件覆盖");
    }

    [TestMethod]
    public void MigrateImportsWorkspaceRoots()
    {
        File.WriteAllText(
            Path.Combine(_root, "workspace-roots.json"),
            "{\"roots\":[\"D:\\\\ws\"]}");

        var store = new InMemorySettingStore();
        SettingsMigrator.Migrate(store, _root);

        var roots = store.GetGlobal("workspace.roots");
        Assert.IsNotNull(roots);
        StringAssert.Contains(roots, "ws");
        Assert.IsTrue(File.Exists(Path.Combine(_root, "workspace-roots.json" + SettingsMigrator.BackupSuffix)));
    }

    private void WriteUserConfig(string userId, string json)
    {
        var dir = Path.Combine(_root, "users", userId);
        Directory.CreateDirectory(dir);
        File.WriteAllText(Path.Combine(dir, "config.json"), json);
    }
}
