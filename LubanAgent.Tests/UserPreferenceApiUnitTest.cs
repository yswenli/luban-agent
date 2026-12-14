/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：UserPreferenceApiUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：用户级设置读写业务单测
*
*****************************************************************************/

namespace LubanAgent.Tests;

using LubanAgentWebHost.Services;

[TestClass]
public class UserPreferenceApiUnitTest
{
    [TestMethod]
    public void SaveThenListUserSettingRoundTrips()
    {
        var store = new InMemorySettingStore();

        var (error, key) = WebSettingService.Save(
            store,
            "u1",
            "{\"key\":\"notify.kinds\",\"value\":\"{\\\"done\\\":true}\"}");

        Assert.IsNull(error);
        Assert.AreEqual("notify.kinds", key);

        var all = WebSettingService.List(store, "u1");
        Assert.AreEqual(1, all.Count);
        Assert.AreEqual("notify.kinds", all[0].Key);
        StringAssert.Contains(all[0].Value, "\"done\":true");
    }

    [TestMethod]
    public void SaveRejectsEmptyKey()
    {
        var store = new InMemorySettingStore();

        var (error, key) = WebSettingService.Save(store, "u1", "{\"key\":\"  \",\"value\":\"x\"}");

        Assert.IsNotNull(error);
        Assert.IsNull(key);
    }

    [TestMethod]
    public void ListIsLimitedToTheGivenUser()
    {
        var store = new InMemorySettingStore();
        store.SetUser("u1", "pet.settings", "{\"scale\":1}");
        store.SetUser("u2", "pet.settings", "{\"scale\":2}");

        var all = WebSettingService.List(store, "u1");

        Assert.AreEqual(1, all.Count);
        StringAssert.Contains(all[0].Value, "\"scale\":1");
    }
}
