/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：CapabilityConfigReaderTests
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：能力配置读取器测试
*
*****************************************************************************/

namespace LubanAgent.Tests;

/// <summary>
/// 装饰器必须把三类能力集合改为读存储，其余成员原样转发。
/// </summary>
[TestClass]
public class CapabilityConfigReaderTests
{
    /// <summary>
    /// 存储里的规则与技能条数应如实反映到配置集合。
    /// </summary>
    [TestMethod]
    public void 能力集合来自存储()
    {
        var store = new FakeCapabilityStore
        {
            Items =
            {
                new CapabilityListItem { Enabled = true, Id = 1, Kind = CapabilityKind.Rule, Name = "r1", Extra = Extra(("priority", "100")) },
                new CapabilityListItem { Enabled = true, Id = 2, Kind = CapabilityKind.Rule, Name = "r2", Extra = Extra(("priority", "50")) },
                new CapabilityListItem { Enabled = true, Id = 3, Kind = CapabilityKind.Skill, Name = "s1", Extra = Extra() }
            }
        };

        var reader = new CapabilityConfigReader(new FakeInnerReader(), store, "alice", false);

        Assert.AreEqual(2, reader.CustomRules.Count);
        Assert.AreEqual(1, reader.CustomSkills.Count);
        Assert.AreEqual(0, reader.McpServers.Count);
    }

    /// <summary>
    /// 技能的示例与触发词是列表，往返后长度不变。
    /// </summary>
    [TestMethod]
    public void 技能列表字段往返保真()
    {
        var store = new FakeCapabilityStore
        {
            Items =
            {
                new CapabilityListItem
                {
                    Enabled = true,
                    Id = 10,
                    Kind = CapabilityKind.Skill,
                    Name = "s1",
                    Extra = Extra(("examples", """["a","b"]"""), ("triggerKeywords", """["c"]"""))
                }
            }
        };

        var reader = new CapabilityConfigReader(new FakeInnerReader(), store, "alice", false);
        var skill = reader.CustomSkills.Single();

        Assert.AreEqual(2, skill.Examples.Count);
        Assert.AreEqual(1, skill.TriggerKeywords.Count);
        Assert.AreEqual("a", skill.Examples[0]);
    }

    /// <summary>
    /// MCP 的参数、请求头、环境变量往返后条数不变。
    /// </summary>
    [TestMethod]
    public void mcp字典字段往返保真()
    {
        var store = new FakeCapabilityStore
        {
            Items =
            {
                new CapabilityListItem
                {
                    Enabled = true,
                    Id = 20,
                    Kind = CapabilityKind.Mcp,
                    Name = "m1",
                    Extra = Extra(("args", """["--x"]"""), ("headers", """{"k":"v"}"""), ("environment", """{"E":"1"}"""))
                }
            }
        };

        var reader = new CapabilityConfigReader(new FakeInnerReader(), store, "alice", false);
        var mcp = reader.McpServers.Single();

        Assert.AreEqual(1, mcp.Args.Count);
        Assert.AreEqual(1, mcp.Headers.Count);
        Assert.AreEqual(1, mcp.Environment.Count);
        Assert.AreEqual("--x", mcp.Args[0]);
    }

    /// <summary>
    /// 供应商、选中模型必须原样转发；内置停用清单改由能力表提供（空表即空清单），MCP 停用清单仍转发。
    /// </summary>
    [TestMethod]
    public void 非能力成员原样转发()
    {
        var inner = new FakeInnerReader();
        var reader = new CapabilityConfigReader(inner, new FakeCapabilityStore(), "alice", false);

        Assert.AreEqual(inner.Providers.Count, reader.Providers.Count);
        Assert.AreEqual(inner.Providers[0].Name, reader.Providers[0].Name);
        Assert.AreEqual(inner.SelectedModel, reader.SelectedModel);
        Assert.AreEqual(0, reader.DisabledBuiltinSkills.Count, "内置技能停用清单以能力表为准");
        Assert.AreEqual(0, reader.DisabledBuiltinRules.Count, "内置规则停用清单以能力表为准");
        CollectionAssert.AreEqual(inner.DisabledBuiltinMcpClients, reader.DisabledBuiltinMcpClients);
    }

    /// <summary>
    /// 空存储不得抛异常，返回空集合。
    /// </summary>
    [TestMethod]
    public void 空存储返回空集合()
    {
        var reader = new CapabilityConfigReader(new FakeInnerReader(), new FakeCapabilityStore(), "alice", false);

        Assert.AreEqual(0, reader.CustomRules.Count);
        Assert.AreEqual(0, reader.CustomSkills.Count);
        Assert.AreEqual(0, reader.McpServers.Count);
    }

    /// <summary>
    /// 运行时必须拿明文：装饰器读取存储时不得脱敏，否则 MCP 参数会变成 ******。
    /// 这是「运行期 MCP 拿到脱敏值导致启动失败」的回归测试。
    /// </summary>
    [TestMethod]
    public void 运行时读取不脱敏()
    {
        var store = new FakeCapabilityStore
        {
            Items =
            {
                new CapabilityListItem
                {
                    Enabled = true,
                    Id = 21,
                    Kind = CapabilityKind.Mcp,
                    Name = "m1",
                    Extra = Extra(("args", """["--x"]"""), ("headers", """{"k":"v"}"""))
                }
            }
        };

        var reader = new CapabilityConfigReader(new FakeInnerReader(), store, "alice", false);
        _ = reader.McpServers;

        Assert.AreEqual(false, store.LastDesensitize, "运行时读取必须请求明文");
    }

    private static Dictionary<string, object?> Extra(params (string Key, object? Value)[] pairs)
        => pairs.ToDictionary(x => x.Key, x => x.Value);

    /// <summary>
    /// 未注入连接器资产存储时，连接器集合原样沿用内层声明。
    /// </summary>
    [TestMethod]
    public void 未注入连接器资产时沿用内层声明()
    {
        var inner = new FakeInnerReader();
        var reader = new CapabilityConfigReader(inner, new FakeCapabilityStore(), "alice", false);

        Assert.AreEqual(inner.Connectors.Count, reader.Connectors.Count);
        Assert.AreEqual("Shared", reader.Connectors[0].Name);
    }

    /// <summary>
    /// 连接器资产合并：以资产行为准覆盖同名声明，并补齐内层没有的条目；只取当前用户可见的启用条目。
    /// </summary>
    [TestMethod]
    public void 连接器资产合并覆盖同名并补齐()
    {
        var inner = new FakeInnerReader();
        var connectors = new FakeConnectorStore
        {
            VisibleConfigs =
            {
                new ConnectorConfig
                {
                    Name = "Shared",
                    Provider = "aliyunDevOps",
                    Enabled = true,
                    Settings = new Dictionary<string, string?> { ["organizationId"] = "org-asset" }
                },
                new ConnectorConfig
                {
                    Name = "extra",
                    Provider = "aliyunDevOps",
                    Enabled = true
                }
            }
        };

        var reader = new CapabilityConfigReader(inner, new FakeCapabilityStore(), "alice", false, connectors);
        var merged = reader.Connectors;

        Assert.AreEqual("alice", connectors.LastUserId);
        Assert.AreEqual(3, merged.Count);
        Assert.AreEqual(1, merged.Count(x => string.Equals(x.Name, "fileconn", StringComparison.OrdinalIgnoreCase)));
        var shared = merged.Single(x => string.Equals(x.Name, "Shared", StringComparison.OrdinalIgnoreCase));
        Assert.AreEqual("aliyunDevOps", shared.Provider);
        Assert.AreEqual("org-asset", shared.Settings["organizationId"]);
        Assert.IsTrue(merged.Any(x => x.Name == "extra"));
    }

    /// <summary>
    /// 资产存储返回空时原样返回内层声明（不改变既有行为）。
    /// </summary>
    [TestMethod]
    public void 连接器资产为空时原样返回内层声明()
    {
        var inner = new FakeInnerReader();
        var reader = new CapabilityConfigReader(inner, new FakeCapabilityStore(), "alice", false, new FakeConnectorStore());

        Assert.AreEqual(inner.Connectors.Count, reader.Connectors.Count);
        Assert.AreEqual("Shared", reader.Connectors[0].Name);
    }

    /// <summary>
    /// 内置停用清单按 AssetKey（=内置 Id）返回，不能用展示名，否则框架比对不到、停用不生效。
    /// </summary>
    [TestMethod]
    public void 内置停用清单按资产键返回()
    {
        var store = new FakeCapabilityStore();
        store.Items.Add(new CapabilityListItem
        {
            Id = 11,
            Kind = CapabilityKind.Rule,
            Name = "路径访问规则",
            Enabled = false,
            Extra = new Dictionary<string, object?>
            {
                ["source"] = CapabilityAssetSource.Builtin,
                ["assetKey"] = "path-access"
            }
        });
        store.Items.Add(new CapabilityListItem
        {
            Id = 12,
            Kind = CapabilityKind.Skill,
            Name = "头脑风暴",
            Enabled = false,
            Extra = new Dictionary<string, object?>
            {
                ["source"] = CapabilityAssetSource.Builtin,
                ["assetKey"] = "brainstorming"
            }
        });

        var reader = new CapabilityConfigReader(new FakeInnerReader(), store, "alice", false);

        CollectionAssert.AreEqual(new[] { "path-access" }, reader.DisabledBuiltinRules);
        CollectionAssert.AreEqual(new[] { "brainstorming" }, reader.DisabledBuiltinSkills);
    }

    private sealed class FakeConnectorStore : IConnectorAssetStore
    {
        public List<ConnectorConfig> VisibleConfigs { get; } = [];

        /// <summary>最近一次装配可见配置时传入的用户 id。</summary>
        public string? LastUserId { get; private set; }

        public List<ConnectorConfig> ListVisibleConfigs(string currentUserId)
        {
            LastUserId = currentUserId;
            return VisibleConfigs;
        }

        public Task<List<ConnectorAssetItem>> ListAsync(string currentUserId, bool isAdmin, string? ownerFilter, CancellationToken ct = default)
            => throw new NotSupportedException();

        public Task<ConnectorAssetItem?> GetAsync(long id, string currentUserId, bool isAdmin, CancellationToken ct = default)
            => throw new NotSupportedException();

        public Task<ConnectorAssetItem> SaveAsync(ConnectorAssetSaveRequest request, string currentUserId, bool isAdmin, CancellationToken ct = default)
            => throw new NotSupportedException();

        public Task DeleteAsync(long id, string currentUserId, bool isAdmin, CancellationToken ct = default)
            => throw new NotSupportedException();
    }

    private sealed class FakeCapabilityStore : ICapabilityStore
    {
        public List<CapabilityListItem> Items { get; } = [];

        /// <summary>最近一次列表调用传入的脱敏开关，用于断言运行时取明文。</summary>
        public bool? LastDesensitize { get; private set; }

        public Task<List<CapabilityListItem>> ListAsync(string kind, string currentUserId, bool isAdmin, string? ownerFilter, CancellationToken ct = default, bool desensitize = true)
        {
            LastDesensitize = desensitize;
            return Task.FromResult(Items.Where(x => x.Kind == kind).ToList());
        }

        public Task<CapabilityListItem?> GetAsync(string kind, long id, string currentUserId, bool isAdmin, CancellationToken ct = default)
            => Task.FromResult(Items.FirstOrDefault(x => x.Kind == kind && x.Id == id));

        public Task<CapabilityListItem> SaveAsync(string kind, CapabilitySaveRequest request, string currentUserId, bool isAdmin, CancellationToken ct = default)
            => throw new NotSupportedException();

        public Task DeleteAsync(string kind, long id, string currentUserId, bool isAdmin, CancellationToken ct = default)
            => throw new NotSupportedException();

        public Task SaveSkillFilesAsync(long skillId, IReadOnlyList<CapabilitySkillFileInput> files, CancellationToken ct = default)
            => Task.CompletedTask;

        public Task<List<CapabilityOwnerInfo>> ListOwnersAsync(CancellationToken ct = default)
            => Task.FromResult(new List<CapabilityOwnerInfo>());
    }

    private sealed class FakeInnerReader : IAppConfigReader
    {
        public List<ProviderConfigData> Providers { get; } =
        [
            new ProviderConfigData { Name = "openai", ApiKey = "k", Endpoint = "https://x", Models = ["gpt"] }
        ];

        public string? SelectedModel => "openai:gpt";

        public List<CustomSkillConfig> CustomSkills => [];

        public List<CustomRuleConfig> CustomRules => [];

        public List<McpServerConfig> McpServers => [];

        public List<ConnectorConfig> Connectors { get; } =
        [
            new ConnectorConfig
            {
                Name = "Shared",
                Provider = "fileProvider",
                Enabled = true,
                Settings = new Dictionary<string, string?> { ["organizationId"] = "org-file" }
            },
            new ConnectorConfig
            {
                Name = "fileconn",
                Provider = "p1",
                Enabled = true
            }
        ];

        public List<string> DisabledBuiltinSkills => ["a"];

        public List<string> DisabledBuiltinRules => ["b"];

        public List<string> DisabledBuiltinMcpClients => ["c"];
    }
}