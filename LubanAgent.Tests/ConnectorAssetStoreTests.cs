/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：ConnectorAssetStoreTests
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/17
*描述：连接器资产存储的纯函数规则（名称、归属、参数序列化、凭据键归一）
*
*****************************************************************************/

namespace LubanAgent.Tests;

/// <summary>
/// 连接器资产存储规则测试：不触达数据库，只验证静态校验与归一化逻辑。
/// </summary>
[TestClass]
public class ConnectorAssetStoreTests
{
    [TestMethod]
    public void 实例名只接受字母开头的合法字符且不超过六十四位()
    {
        ConnectorAssetStore.ValidateName("myConn");
        ConnectorAssetStore.ValidateName("a.b_c-1");
        ConnectorAssetStore.ValidateName("a" + new string('x', 63));

        Assert.ThrowsExactly<ArgumentException>(() => ConnectorAssetStore.ValidateName(null));
        Assert.ThrowsExactly<ArgumentException>(() => ConnectorAssetStore.ValidateName("   "));
        Assert.ThrowsExactly<ArgumentException>(() => ConnectorAssetStore.ValidateName("1abc"));
        Assert.ThrowsExactly<ArgumentException>(() => ConnectorAssetStore.ValidateName("my conn"));
        Assert.ThrowsExactly<ArgumentException>(() => ConnectorAssetStore.ValidateName("my:conn"));
        Assert.ThrowsExactly<ArgumentException>(() => ConnectorAssetStore.ValidateName("a" + new string('x', 64)));
    }

    [TestMethod]
    public void 非管理员只能管理自己的连接器()
    {
        var (owner, visibility) = ConnectorAssetStore.ResolveOwnership(
            new ConnectorAssetSaveRequest { Name = "myconn", Provider = "p" }, "alice", false, null);
        Assert.AreEqual("alice", owner);
        Assert.AreEqual(CapabilityVisibility.Private, visibility);

        Assert.ThrowsExactly<UnauthorizedAccessException>(() => ConnectorAssetStore.ResolveOwnership(
            new ConnectorAssetSaveRequest { Name = "myconn", Provider = "p", OwnerUserId = "bob" }, "alice", false, null));
    }

    [TestMethod]
    public void 非管理员不能设置系统可见性()
    {
        Assert.ThrowsExactly<UnauthorizedAccessException>(() => ConnectorAssetStore.ResolveOwnership(
            new ConnectorAssetSaveRequest
            {
                Name = "myconn",
                Provider = "p",
                Visibility = CapabilityVisibility.System
            },
            "alice",
            false,
            null));
    }

    [TestMethod]
    public void 管理员可以代管任意归属与系统可见性()
    {
        var (owner, visibility) = ConnectorAssetStore.ResolveOwnership(
            new ConnectorAssetSaveRequest
            {
                Name = "myconn",
                Provider = "p",
                OwnerUserId = " bob ",
                Visibility = "SYSTEM"
            },
            "admin",
            true,
            null);
        Assert.AreEqual("bob", owner);
        Assert.AreEqual(CapabilityVisibility.System, visibility);

        var (fallbackOwner, fallbackVisibility) = ConnectorAssetStore.ResolveOwnership(
            new ConnectorAssetSaveRequest { Name = "myconn", Provider = "p", Visibility = "unknown" },
            "admin",
            true,
            null);
        Assert.AreEqual("admin", fallbackOwner);
        Assert.AreEqual(CapabilityVisibility.Private, fallbackVisibility);
    }

    [TestMethod]
    public void 已有条目保持原归属不被借保存改归属()
    {
        var (owner, visibility) = ConnectorAssetStore.ResolveOwnership(
            new ConnectorAssetSaveRequest
            {
                Name = "myconn",
                Provider = "p",
                OwnerUserId = "carol",
                Visibility = CapabilityVisibility.Public
            },
            "admin",
            true,
            "alice");
        Assert.AreEqual("alice", owner);
        Assert.AreEqual(CapabilityVisibility.Public, visibility);
    }

    [TestMethod]
    public void 参数为空返回空且按忽略大小写序列化()
    {
        Assert.IsNull(ConnectorAssetStore.SerializeSettings(null));
        Assert.IsNull(ConnectorAssetStore.SerializeSettings(new Dictionary<string, string?>()));

        var json = ConnectorAssetStore.SerializeSettings(new Dictionary<string, string?>
        {
            [" organizationId "] = "org-1",
            ["   "] = "ignored",
            ["endpoint"] = null
        });

        Assert.IsNotNull(json);
        var parsed = ConnectorAssetStore.DeserializeSettings(json);
        Assert.AreEqual("org-1", parsed["OrganizationId"]);
        Assert.AreEqual("org-1", parsed["organizationid"]);
        Assert.IsNull(parsed["endpoint"]);
        Assert.IsFalse(parsed.ContainsKey("   "));
    }

    [TestMethod]
    public void 疑似令牌的明文参数字段拒绝落盘()
    {
        var ex = Assert.ThrowsExactly<ArgumentException>(() => ConnectorAssetStore.SerializeSettings(
            new Dictionary<string, string?> { ["token"] = "plain-token" }));
        StringAssert.Contains(ex.Message, "token");

        // 凭据引用放行
        var json = ConnectorAssetStore.SerializeSettings(new Dictionary<string, string?>
        {
            ["token"] = "$credential:connector:myconn:token",
            ["organizationId"] = "org-1"
        });
        Assert.IsNotNull(json);
        var parsed = ConnectorAssetStore.DeserializeSettings(json);
        Assert.AreEqual("$credential:connector:myconn:token", parsed["token"]);
    }

    [TestMethod]
    public void 非法参数Json反序列化为空字典()
    {
        Assert.AreEqual(0, ConnectorAssetStore.DeserializeSettings(null).Count);
        Assert.AreEqual(0, ConnectorAssetStore.DeserializeSettings("   ").Count);
        Assert.AreEqual(0, ConnectorAssetStore.DeserializeSettings("{not-json").Count);
    }

    [TestMethod]
    public void 凭据键必须匹配当前连接器实例名且归一化为小写()
    {
        Assert.AreEqual(
            "connector:myconn:token",
            ConnectorAssetStore.NormalizeCredentialKey(" Connector:MyConn:Token ", "MyConn"));
        Assert.AreEqual(
            "connector:myconn:organizationid",
            ConnectorAssetStore.NormalizeCredentialKey("connector:myconn:organizationId", "myconn"));

        Assert.ThrowsExactly<ArgumentException>(() =>
            ConnectorAssetStore.NormalizeCredentialKey("connector:other:token", "myconn"));
        Assert.ThrowsExactly<ArgumentException>(() =>
            ConnectorAssetStore.NormalizeCredentialKey("myconn_token", "myconn"));
        Assert.ThrowsExactly<ArgumentException>(() =>
            ConnectorAssetStore.NormalizeCredentialKey("connector:myconn", "myconn"));
        Assert.ThrowsExactly<ArgumentException>(() =>
            ConnectorAssetStore.NormalizeCredentialKey("connector:myconn:", "myconn"));
    }
}
