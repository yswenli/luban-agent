/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： WorkspaceRootsSettingsUnitTest
*描述：工作区根目录接入全局设置表单测（库优先读取）
*
*****************************************************************************/

namespace LubanAgent.Tests;

using LubanAgentCore.Infrastructure;

[TestClass]
public class WorkspaceRootsSettingsUnitTest
{
    [TestMethod]
    public void LoadPrefersGlobalSettingOverFile()
    {
        var store = new InMemorySettingStore();
        store.SetGlobal(WorkspaceRootsStore.SettingKey, "[\"D:\\\\db-root\"]", "admin");
        WorkspaceRootsStore.Initialize(store);

        try
        {
            var roots = WorkspaceRootsStore.Load();

            Assert.AreEqual(1, roots.Count);
            Assert.AreEqual(
                WorkspaceIdGenerator.Normalize(@"D:\db-root"),
                roots[0],
                "库内根目录应优先于配置文件");
        }
        finally
        {
            WorkspaceRootsStore.Initialize(null);
        }
    }

    [TestMethod]
    public void LoadFallsBackWhenGlobalSettingIsInvalid()
    {
        var store = new InMemorySettingStore();
        store.SetGlobal(WorkspaceRootsStore.SettingKey, "not-json", "admin");
        WorkspaceRootsStore.Initialize(store);

        try
        {
            var roots = WorkspaceRootsStore.Load();

            Assert.IsTrue(roots.Count >= 1, "非法库值应回落到配置文件/默认根目录");
        }
        finally
        {
            WorkspaceRootsStore.Initialize(null);
        }
    }
}
