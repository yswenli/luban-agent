/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：SkillCatalogServiceUnitTest
*版本号：V1.1.0.0
*唯一标识：改写
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/23
*修改时间：2026/12/30
*描述：`@` 技能候选取数口径单测——能力资产以数据表为唯一真源：
*
*      1) 取数只读注册表的 config 桶（表），会话 / 工作区差异不再影响清单；
*      2) 内置标记按表里 Source=builtin 判定（Config 模式下代码内置不进注册表）。
*
*****************************************************************************/

namespace LubanAgent.Tests;

[TestClass]
public class SkillCatalogServiceUnitTest
{
    [TestMethod]
    public async Task ListAvailableAsync_ReturnsTableSkills_ForAnySession()
    {
        var service = NewService();

        foreach (var sessionId in new[] { null, "", "sess-a", "sess-unknown" })
        {
            var items = await service.ListAvailableAsync(sessionId);
            var ids = items.Select(s => s.Id).ToList();

            CollectionAssert.Contains(ids, "table-skill",
                $"sessionId={sessionId ?? "<null>"} 应返回表内技能（与会话无关）");
            CollectionAssert.Contains(ids, "stub-builtin", "表内内置技能同样可见");
        }
    }

    [TestMethod]
    public async Task ListAvailableAsync_MarksBuiltinByTableSource()
    {
        var items = await NewService().ListAvailableAsync("sess-a");

        Assert.IsTrue(items.Single(s => s.Id == "stub-builtin").IsBuiltin, "Source=builtin 的行应标记 IsBuiltin");
        Assert.IsFalse(items.Single(s => s.Id == "table-skill").IsBuiltin, "用户来源的技能不应标记内置");
    }

    private static SkillCatalogService NewService()
    {
        var reader = new StubConfigReader();
        reader.Skills.Add(new CustomSkillConfig
        {
            Id = "stub-builtin",
            Name = "Stub 内置技能",
            Description = "测试用内置技能",
            Category = "测试",
            PromptTemplate = "正文"
        });
        reader.Skills.Add(new CustomSkillConfig
        {
            Id = "table-skill",
            Name = "表内用户技能",
            Description = "用户来源",
            Category = "custom",
            PromptTemplate = "正文"
        });

        var registry = new SkillRegistry([], reader);

        var store = new StubCapabilityStore();
        store.Items.Add(new CapabilityListItem
        {
            Id = 1,
            Kind = CapabilityKind.Skill,
            Name = "Stub 内置技能",
            Enabled = true,
            Extra = new Dictionary<string, object?>
            {
                ["source"] = CapabilityAssetSource.Builtin,
                ["assetKey"] = "stub-builtin"
            }
        });
        store.Items.Add(new CapabilityListItem
        {
            Id = 2,
            Kind = CapabilityKind.Skill,
            Name = "表内用户技能",
            Enabled = true,
            Extra = new Dictionary<string, object?>
            {
                ["source"] = CapabilityAssetSource.User,
                ["assetKey"] = "table-skill"
            }
        });

        return new SkillCatalogService(registry, new StubUserContext(), store);
    }

    private sealed class StubCapabilityStore : ICapabilityStore
    {
        public List<CapabilityListItem> Items { get; } = [];

        public Task<List<CapabilityListItem>> ListAsync(
            string kind, string currentUserId, bool isAdmin, string? ownerFilter,
            CancellationToken ct = default, bool desensitize = true)
            => Task.FromResult(Items.Where(x => x.Kind == kind).ToList());

        public Task<CapabilityListItem?> GetAsync(string kind, long id, string currentUserId, bool isAdmin, CancellationToken ct = default)
            => throw new NotSupportedException();

        public Task<CapabilityListItem> SaveAsync(string kind, CapabilitySaveRequest request, string currentUserId, bool isAdmin, CancellationToken ct = default)
            => throw new NotSupportedException();

        public Task DeleteAsync(string kind, long id, string currentUserId, bool isAdmin, CancellationToken ct = default)
            => throw new NotSupportedException();

        public Task<List<CapabilityOwnerInfo>> ListOwnersAsync(CancellationToken ct = default)
            => throw new NotSupportedException();

        public Task SaveSkillFilesAsync(long skillId, IReadOnlyList<CapabilitySkillFileInput> files, CancellationToken ct = default)
            => throw new NotSupportedException();
    }

    private sealed class StubConfigReader : IAppConfigReader
    {
        public List<CustomSkillConfig> Skills { get; } = [];

        public List<ProviderConfigData> Providers => [];

        public string? SelectedModel => null;

        public List<CustomSkillConfig> CustomSkills => Skills;

        public List<CustomRuleConfig> CustomRules => [];

        public List<McpServerConfig> McpServers => [];

        public List<ConnectorConfig> Connectors => [];

        public List<string> DisabledBuiltinSkills => [];

        public List<string> DisabledBuiltinRules => [];

        public List<string> DisabledBuiltinMcpClients => [];
    }

    private sealed class StubUserContext : LuBan.AIAgent.Abstractions.IUserContext
    {
        public string? UserId => "unit-test-user";
    }
}
