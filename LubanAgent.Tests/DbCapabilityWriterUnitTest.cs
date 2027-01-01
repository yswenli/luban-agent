/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：DbCapabilityWriterUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：工具写入 MCP → 能力表 → 运行时配置读取（个人中心与 @ 面板同源）
*
*****************************************************************************/

namespace LubanAgent.Tests;

using LuBan.AIAgent.Configuration;
using LubanAgentCore.Configuration;
using LubanAgentCore.Models;
using LubanAgentCore.Services.Management;

/// <summary>
/// <see cref="DbCapabilityWriter"/> 的 MCP 写入与读回。
/// </summary>
[TestClass]
public class DbCapabilityWriterUnitTest
{
    /// <summary>
    /// 工具写入的 MCP 必须落成能力表行，并能被 <see cref="CapabilityConfigReader"/> 读成运行时配置，
    /// 否则个人中心列表与 <c>@</c> 候选都看不到。
    /// </summary>
    [TestMethod]
    public async Task 工具写入的MCP可被配置读取器读回()
    {
        var store = new CapturingStore();
        var writer = new DbCapabilityWriter(
            store,
            new FakeUserContext("alice"),
            new FakeNotifier());

        var result = await writer.WriteMcpServerAsync(new McpServerConfig
        {
            Name = "mysql-probe",
            Description = "只读查询",
            Transport = "stdio",
            Command = "npx",
            Args = ["-y", "@modelcontextprotocol/server-mysql"],
            Environment = new Dictionary<string, string> { ["MYSQL_URL"] = "mysql://localhost/db" }
        }, overwrite: false, workspaceRoot: null);

        Assert.IsTrue(result.IsSuccess, result.Message);
        Assert.AreEqual(1, store.Items.Count);

        var reader = new CapabilityConfigReader(new FakeInnerReader(), store, "alice", false);
        var config = reader.McpServers.Single();

        Assert.AreEqual("mysql-probe", config.Name);
        Assert.AreEqual("stdio", config.Transport);
        Assert.AreEqual("npx", config.Command);
        CollectionAssert.AreEqual(new[] { "-y", "@modelcontextprotocol/server-mysql" }, config.Args);
        Assert.AreEqual("mysql://localhost/db", config.Environment["MYSQL_URL"]);
        Assert.IsTrue(config.Enabled);
        Assert.AreEqual(CapabilityAssetSource.User, store.Items[0].Extra["source"]);
    }

    private sealed class FakeUserContext : LuBan.AIAgent.Abstractions.IUserContext
    {
        public FakeUserContext(string userId) => UserId = userId;

        public string? UserId { get; }
    }

    private sealed class FakeNotifier : ICapabilityChangeNotifier
    {
        public void Notify(string kind, string? name = null)
        {
        }
    }

    private sealed class CapturingStore : ICapabilityStore
    {
        public List<CapabilityListItem> Items { get; } = [];

        public Task<List<CapabilityListItem>> ListAsync(string kind, string currentUserId, bool isAdmin, string? ownerFilter, CancellationToken ct = default, bool desensitize = true)
            => Task.FromResult(Items.Where(x => x.Kind == kind).ToList());

        public Task<CapabilityListItem?> GetAsync(string kind, long id, string currentUserId, bool isAdmin, CancellationToken ct = default)
            => Task.FromResult(Items.FirstOrDefault(x => x.Kind == kind && x.Id == id));

        public Task<CapabilityListItem> SaveAsync(string kind, CapabilitySaveRequest request, string currentUserId, bool isAdmin, CancellationToken ct = default)
        {
            var existing = Items.FirstOrDefault(x => x.Id == request.Id && x.Kind == kind);
            if (existing is null)
            {
                existing = new CapabilityListItem
                {
                    Id = Items.Count + 1,
                    Kind = kind,
                    OwnerUserId = request.OwnerUserId ?? currentUserId
                };
                Items.Add(existing);
            }

            existing.Name = request.Name;
            existing.Description = request.Description;
            existing.Enabled = request.Enabled;
            existing.Visibility = request.Visibility;
            existing.Extra = request.Extra.ToDictionary(x => x.Key, x => (object?)x.Value);
            return Task.FromResult(existing);
        }

        public Task DeleteAsync(string kind, long id, string currentUserId, bool isAdmin, CancellationToken ct = default)
        {
            Items.RemoveAll(x => x.Id == id);
            return Task.CompletedTask;
        }

        public Task SaveSkillFilesAsync(long skillId, IReadOnlyList<CapabilitySkillFileInput> files, CancellationToken ct = default)
            => Task.CompletedTask;

        public Task<List<CapabilityOwnerInfo>> ListOwnersAsync(CancellationToken ct = default)
            => Task.FromResult(new List<CapabilityOwnerInfo>());
    }

    private sealed class FakeInnerReader : LuBan.AIAgent.Configuration.IAppConfigReader
    {
        public List<ProviderConfigData> Providers => [];
        public string? SelectedModel => null;
        public List<CustomSkillConfig> CustomSkills => [];
        public List<CustomRuleConfig> CustomRules => [];
        public List<McpServerConfig> McpServers => [];
        public List<ConnectorConfig> Connectors => [];
        public List<string> DisabledBuiltinSkills => [];
        public List<string> DisabledBuiltinRules => [];
        public List<string> DisabledBuiltinMcpClients => [];
    }
}
