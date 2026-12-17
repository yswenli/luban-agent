/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：CredentialStoreOwnerRoutingTests
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/17
*描述：连接器凭据按归属用户路由（CredentialStore.ConfigFor）
*
*****************************************************************************/

using LubanAgentCore.Security;

namespace LubanAgent.Tests;

/// <summary>
/// 连接器凭据归属路由测试：connector:&lt;实例名&gt;:&lt;字段&gt; 读写归属用户配置，
/// 非连接器键与无资产行的键回落默认用户；全部用临时配置与假归属查询，不触真实用户目录。
/// </summary>
[TestClass]
public class CredentialStoreOwnerRoutingTests
{
    private string _tempDir = "";

    [TestInitialize]
    public void Setup()
    {
        _tempDir = Path.Combine(Path.GetTempPath(), "luban-connector-routing-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(_tempDir);
    }

    [TestCleanup]
    public void Cleanup()
    {
        try
        {
            if (Directory.Exists(_tempDir))
            {
                Directory.Delete(_tempDir, recursive: true);
            }
        }
        catch
        {
            // 清理失败不影响断言结果
        }
    }

    [TestMethod]
    public async Task 连接器键按归属用户读写且不影响默认用户()
    {
        var defaultConfig = new ConfigManager(Path.Combine(_tempDir, "default.json"));
        var ownerConfig = new ConfigManager(Path.Combine(_tempDir, "alice.json"));
        var configs = new Dictionary<string, ConfigManager>(StringComparer.Ordinal)
        {
            [LocalUserDefaults.DefaultUserId] = defaultConfig,
            ["alice"] = ownerConfig
        };

        var store = new CredentialStore(
            new UserContextRegistry(new DiContainer()),
            NullCredentialKeyAliases.Instance,
            new FakeOwnerLookup(("myconn", "alice")),
            userId => configs[userId]);

        await store.SetAsync("connector:MyConn:Token", "  secret-a  ");

        Assert.AreEqual("secret-a", ownerConfig.GetIntegration("connector:myconn:token"));
        Assert.IsNull(defaultConfig.GetIntegration("connector:myconn:token"));
        Assert.AreEqual("secret-a", await store.GetAsync("connector:MYCONN:token"));
        Assert.IsTrue(store.Contains("connector:myconn:token"));
    }

    [TestMethod]
    public async Task 非连接器键与无资产行的键回落默认用户()
    {
        var defaultConfig = new ConfigManager(Path.Combine(_tempDir, "default.json"));
        var ownerConfig = new ConfigManager(Path.Combine(_tempDir, "alice.json"));
        var configs = new Dictionary<string, ConfigManager>(StringComparer.Ordinal)
        {
            [LocalUserDefaults.DefaultUserId] = defaultConfig,
            ["alice"] = ownerConfig
        };

        var store = new CredentialStore(
            new UserContextRegistry(new DiContainer()),
            NullCredentialKeyAliases.Instance,
            new FakeOwnerLookup(("myconn", "alice")),
            userId => configs[userId]);

        await store.SetAsync("git:example.com:user", "pwd");
        await store.SetAsync("connector:unknown:token", "other");

        Assert.AreEqual("pwd", defaultConfig.GetIntegration("git:example.com:user"));
        Assert.IsNull(ownerConfig.GetIntegration("git:example.com:user"));
        Assert.AreEqual("other", defaultConfig.GetIntegration("connector:unknown:token"));
        Assert.IsNull(ownerConfig.GetIntegration("connector:unknown:token"));
    }

    [TestMethod]
    public async Task 删除值后归属用户配置同步移除()
    {
        var defaultConfig = new ConfigManager(Path.Combine(_tempDir, "default.json"));
        var ownerConfig = new ConfigManager(Path.Combine(_tempDir, "alice.json"));
        var configs = new Dictionary<string, ConfigManager>(StringComparer.Ordinal)
        {
            [LocalUserDefaults.DefaultUserId] = defaultConfig,
            ["alice"] = ownerConfig
        };

        var store = new CredentialStore(
            new UserContextRegistry(new DiContainer()),
            NullCredentialKeyAliases.Instance,
            new FakeOwnerLookup(("myconn", "alice")),
            userId => configs[userId]);

        await store.SetAsync("connector:myconn:token", "secret-a");
        await store.SetAsync("connector:myconn:token", null);

        Assert.IsNull(ownerConfig.GetIntegration("connector:myconn:token"));
        Assert.IsFalse(store.Contains("connector:myconn:token"));
    }

    [TestMethod]
    public void 凭据键拆分实例名只认连接器规范键()
    {
        Assert.IsTrue(ConnectorAssetOwnerLookup.TryResolveConnectorName("connector:myconn:token", out var name));
        Assert.AreEqual("myconn", name);

        Assert.IsTrue(ConnectorAssetOwnerLookup.TryResolveConnectorName("connector:MyConn:organizationId", out name));
        Assert.AreEqual("myconn", name);

        Assert.IsFalse(ConnectorAssetOwnerLookup.TryResolveConnectorName("git:example.com:user", out _));
        Assert.IsFalse(ConnectorAssetOwnerLookup.TryResolveConnectorName("myconn_token", out _));
        Assert.IsFalse(ConnectorAssetOwnerLookup.TryResolveConnectorName("connector:myconn", out _));
        Assert.IsFalse(ConnectorAssetOwnerLookup.TryResolveConnectorName("connector:myconn:", out _));
        Assert.IsFalse(ConnectorAssetOwnerLookup.TryResolveConnectorName("connector::token", out _));
        Assert.IsFalse(ConnectorAssetOwnerLookup.TryResolveConnectorName(null, out _));
    }

    [TestMethod]
    public void 无资产行的查找返回空且不触达数据库()
    {
        var lookup = new ConnectorAssetOwnerLookup();

        Assert.IsNull(lookup.FindOwnerByKey("git:example.com:user"));
        Assert.IsNull(lookup.FindOwnerByName(""));
    }

    [TestMethod]
    public void 归属查询按实例名缓存且失效后重查()
    {
        var lookup = new FakeQueryOwnerLookup(("MyConn", "alice"));

        Assert.AreEqual("alice", lookup.FindOwnerByKey("connector:myconn:token"));
        Assert.AreEqual("alice", lookup.FindOwnerByKey("connector:MYCONN:other"));
        Assert.AreEqual(1, lookup.QueryCount);

        lookup.Invalidate("myconn");
        Assert.AreEqual("alice", lookup.FindOwnerByName("MyConn"));
        Assert.AreEqual(2, lookup.QueryCount);
    }

    [TestMethod]
    public void 归属查询无资产行的空结果也缓存()
    {
        var lookup = new FakeQueryOwnerLookup();

        Assert.IsNull(lookup.FindOwnerByName("demo"));
        Assert.IsNull(lookup.FindOwnerByKey("connector:demo:token"));
        Assert.AreEqual(1, lookup.QueryCount);
    }

    [TestMethod]
    public void 容器可解析带归属查询的凭据存储()
    {
        var services = new DiContainer();
        services.AddSingleton(new UserContextRegistry(new DiContainer()));
        services.AddSingleton(new ConnectorAssetOwnerLookup());
        services.AddSingleton<CredentialStore>();

        using var provider = services.Build(validateScopes: false, validateOnBuild: false);
        var resolved = provider.GetRequiredService<CredentialStore>();

        Assert.IsNotNull(resolved);
    }

    /// <summary>
    /// 内存假归属查询：只覆盖实例名到归属用户的映射，不触达数据库。
    /// </summary>
    private sealed class FakeOwnerLookup : ConnectorAssetOwnerLookup
    {
        private readonly Dictionary<string, string> _owners;

        public FakeOwnerLookup(params (string Name, string Owner)[] pairs)
        {
            _owners = pairs.ToDictionary(x => x.Name, x => x.Owner, StringComparer.OrdinalIgnoreCase);
        }

        public override string? FindOwnerByName(string? connectorName)
            => connectorName is not null && _owners.TryGetValue(connectorName, out var owner) ? owner : null;
    }

    /// <summary>
    /// 覆盖查库缝的假归属查询：记录真实查询次数，用于验证缓存命中与失效。
    /// </summary>
    private sealed class FakeQueryOwnerLookup : ConnectorAssetOwnerLookup
    {
        private readonly Dictionary<string, string> _owners;

        public FakeQueryOwnerLookup(params (string Name, string Owner)[] pairs)
        {
            _owners = pairs.ToDictionary(x => x.Name, x => x.Owner, StringComparer.OrdinalIgnoreCase);
        }

        /// <summary>查库次数。</summary>
        public int QueryCount { get; private set; }

        protected override string? QueryOwner(string connectorName)
        {
            QueryCount++;
            return _owners.TryGetValue(connectorName, out var owner) ? owner : null;
        }
    }
}
