/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：AgentCatalogServiceUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：Agent 能力目录服务单测——用三个假管理服务锁定取数作用域、状态映射与 key 去重，
*
*      不触碰 LuBanOrm 与真实注册表。
*
*****************************************************************************/

namespace LubanAgent.Tests;

[TestClass]
public class AgentCatalogServiceUnitTest
{
    [TestMethod]
    public async Task GetAsync_根为空_三源都收到空并合并目录()
    {
        var skills = new FakeSkills(
            new SkillListItem("s1", "技能一", "描述", "分类", [], IsEnabled: true, ManagedOrigin.Builtin));
        var mcps = new FakeMcps(
            new McpInfo("m1", "MCP 一", IsEnabled: true, IsBuiltin: false, IsConnected: true, IsPlugin: false));
        var connectors = new FakeConnectors(
            new ConnectorStatus("c1", "provider", ConnectorState.Enabled, "ok"));
        var service = new AgentCatalogService(skills, mcps, connectors);

        var catalog = await service.GetAsync(null);

        Assert.IsNull(skills.Roots.Single(), "技能来源应收到空根，只合并全局来源");
        Assert.IsNull(mcps.Roots.Single(), "MCP 来源应收到空根，只合并全局来源");
        Assert.IsNull(connectors.Roots.Single(), "连接器来源应收到空根，只合并全局来源");

        Assert.AreEqual("s1", catalog.Skills.Single().Key);
        Assert.AreEqual("技能一", catalog.Skills.Single().Name);
        Assert.AreEqual("m1", catalog.Mcps.Single().Key);
        Assert.AreEqual("m1", catalog.Mcps.Single().Name);
        Assert.AreEqual("c1", catalog.Connectors.Single().Key);
        Assert.AreEqual("c1", catalog.Connectors.Single().Name);
    }

    [TestMethod]
    public async Task GetAsync_传入工作区根_三源都收到该根()
    {
        const string root = @"D:\workspaces\demo";
        var skills = new FakeSkills();
        var mcps = new FakeMcps();
        var connectors = new FakeConnectors();
        var service = new AgentCatalogService(skills, mcps, connectors);

        await service.GetAsync(root);

        Assert.AreEqual(root, skills.Roots.Single());
        Assert.AreEqual(root, mcps.Roots.Single());
        Assert.AreEqual(root, connectors.Roots.Single());
    }

    [TestMethod]
    public async Task GetAsync_状态映射_技能按启用_MCP三种状态_连接器按Enabled()
    {
        var skills = new FakeSkills(
            new SkillListItem("s-on", "开", "", "", [], IsEnabled: true, ManagedOrigin.File),
            new SkillListItem("s-off", "关", "", "", [], IsEnabled: false, ManagedOrigin.Builtin));
        var mcps = new FakeMcps(
            new McpInfo("m-on", "", IsEnabled: true, IsBuiltin: false, IsConnected: true, IsPlugin: false),
            new McpInfo("m-enabled-only", "", IsEnabled: true, IsBuiltin: false, IsConnected: false, IsPlugin: false),
            new McpInfo("m-connected-only", "", IsEnabled: false, IsBuiltin: false, IsConnected: true, IsPlugin: false),
            new McpInfo("m-off", "", IsEnabled: false, IsBuiltin: false, IsConnected: false, IsPlugin: false));
        var connectors = new FakeConnectors(
            new ConnectorStatus("c-available", "p", ConnectorState.Available, ""),
            new ConnectorStatus("c-declared", "p", ConnectorState.Declared, ""),
            new ConnectorStatus("c-enabled", "p", ConnectorState.Enabled, ""),
            new ConnectorStatus("c-unavailable", "p", ConnectorState.Unavailable, ""),
            new ConnectorStatus("c-error", "p", ConnectorState.Error, ""));
        var service = new AgentCatalogService(skills, mcps, connectors);

        var catalog = await service.GetAsync(null);

        Assert.AreEqual(AgentCapability.Enabled, catalog.Skills.Single(x => x.Key == "s-on").State);
        Assert.AreEqual(AgentCapability.Disabled, catalog.Skills.Single(x => x.Key == "s-off").State);

        Assert.AreEqual(AgentCapability.Enabled, catalog.Mcps.Single(x => x.Key == "m-on").State);
        Assert.AreEqual(AgentCapability.Disconnected, catalog.Mcps.Single(x => x.Key == "m-enabled-only").State,
            "已启用但未连接的 MCP 要单独标出，仍可选");
        Assert.AreEqual(AgentCapability.Disabled, catalog.Mcps.Single(x => x.Key == "m-connected-only").State,
            "未启用的 MCP 即使有连接也算停用");
        Assert.AreEqual(AgentCapability.Disabled, catalog.Mcps.Single(x => x.Key == "m-off").State);

        Assert.AreEqual(AgentCapability.Enabled, catalog.Connectors.Single(x => x.Key == "c-enabled").State);
        foreach (var key in new[] { "c-available", "c-declared", "c-unavailable", "c-error" })
        {
            Assert.AreEqual(AgentCapability.Disabled, catalog.Connectors.Single(x => x.Key == key).State, key);
        }
    }

    [TestMethod]
    public async Task GetAsync_重复key_保留首个条目()
    {
        var skills = new FakeSkills(
            new SkillListItem("dup", "首个技能", "", "", [], IsEnabled: true, ManagedOrigin.File),
            new SkillListItem("dup", "后续技能", "", "", [], IsEnabled: false, ManagedOrigin.Config));
        var mcps = new FakeMcps(
            new McpInfo("dup", "首个 MCP", IsEnabled: true, IsBuiltin: false, IsConnected: true, IsPlugin: false),
            new McpInfo("dup", "后续 MCP", IsEnabled: false, IsBuiltin: false, IsConnected: false, IsPlugin: false));
        var connectors = new FakeConnectors(
            new ConnectorStatus("dup", "p1", ConnectorState.Enabled, ""),
            new ConnectorStatus("dup", "p2", ConnectorState.Declared, ""));
        var service = new AgentCatalogService(skills, mcps, connectors);

        var catalog = await service.GetAsync(null);

        Assert.AreEqual(1, catalog.Skills.Count);
        Assert.AreEqual("首个技能", catalog.Skills.Single().Name);
        Assert.AreEqual(1, catalog.Mcps.Count);
        Assert.AreEqual(AgentCapability.Enabled, catalog.Mcps.Single().State, "保留首个应取首条启用状态");
        Assert.AreEqual(1, catalog.Connectors.Count);
        Assert.AreEqual(AgentCapability.Enabled, catalog.Connectors.Single().State, "保留首个应取首条启用状态");
    }

    private sealed class FakeSkills(params SkillListItem[] items) : ISkillManagementService
    {
        public List<string?> Roots { get; } = [];

        public Task<IReadOnlyList<SkillListItem>> ListAsync(string? workspaceRoot = null, CancellationToken ct = default)
        {
            Roots.Add(workspaceRoot);
            return Task.FromResult<IReadOnlyList<SkillListItem>>(items);
        }

        public Task AddAsync(CustomSkillConfig skill, CancellationToken ct = default) => throw new NotSupportedException();

        public Task UpdateAsync(CustomSkillConfig skill, CancellationToken ct = default) => throw new NotSupportedException();

        public Task DeleteAsync(string id, ManagedOrigin origin, string? workspaceRoot = null, CancellationToken ct = default) =>
            throw new NotSupportedException();

        public Task SetEnabledAsync(string id, bool enabled, string? workspaceRoot = null, CancellationToken ct = default) =>
            throw new NotSupportedException();

        public IReadOnlyList<string> ListFileIds(string? workspaceRoot) => throw new NotSupportedException();

        public IReadOnlyList<SkillFileEntry> ListFileEntries(string? workspaceRoot) => throw new NotSupportedException();

        public SkillFileContent? ReadFile(string id, string? workspaceRoot) => throw new NotSupportedException();

        public string SaveFile(string? originalId, SkillFileContent content, string? workspaceRoot) =>
            throw new NotSupportedException();

        public SkillImportResult ImportZip(Stream zipStream, string? workspaceRoot) => throw new NotSupportedException();
    }

    private sealed class FakeMcps(params McpInfo[] items) : IMcpManagementService
    {
        public List<string?> Roots { get; } = [];

        public Task<IReadOnlyList<McpInfo>> ListAsync(string? workspaceRoot = null, CancellationToken ct = default)
        {
            Roots.Add(workspaceRoot);
            return Task.FromResult<IReadOnlyList<McpInfo>>(items);
        }

        public Task AddAsync(McpServerConfig config, CancellationToken ct = default) => throw new NotSupportedException();

        public Task UpdateAsync(McpServerConfig config, CancellationToken ct = default) => throw new NotSupportedException();

        public Task DeleteAsync(string name, ManagedOrigin origin, string? workspaceRoot = null, CancellationToken ct = default) =>
            throw new NotSupportedException();

        public Task SetEnabledAsync(string name, bool enabled, string? workspaceRoot = null, CancellationToken ct = default) =>
            throw new NotSupportedException();

        public Task<bool> ConnectAsync(string name, CancellationToken ct = default) => throw new NotSupportedException();

        public Task<IReadOnlyList<MCPTool>> ListToolsAsync(string name, CancellationToken ct = default) =>
            throw new NotSupportedException();

        public Task<McpTestResult> TestAsync(string name, string? workspaceRoot = null, CancellationToken ct = default) =>
            throw new NotSupportedException();

        public IReadOnlyList<string> ListFileIds(string? workspaceRoot) => throw new NotSupportedException();

        public McpServerConfig? ReadFile(string id, string? workspaceRoot) => throw new NotSupportedException();

        public void SaveFile(string? originalId, McpServerConfig config, string? workspaceRoot) =>
            throw new NotSupportedException();
    }

    private sealed class FakeConnectors(params ConnectorStatus[] items) : IConnectorManagementService
    {
        public List<string?> Roots { get; } = [];

        public Task<IReadOnlyList<ConnectorStatus>> ListAsync(string? workspaceRoot = null, CancellationToken ct = default)
        {
            Roots.Add(workspaceRoot);
            return Task.FromResult<IReadOnlyList<ConnectorStatus>>(items);
        }

        public Task AddAsync(ConnectorConfig config, string? workspaceRoot = null, CancellationToken ct = default) =>
            throw new NotSupportedException();

        public Task DeleteAsync(string name, string? workspaceRoot = null, CancellationToken ct = default) =>
            throw new NotSupportedException();

        public Task SetEnabledAsync(string name, bool enabled, string? workspaceRoot = null, CancellationToken ct = default) =>
            throw new NotSupportedException();

        public Task<ConnectorTestResult> TestAsync(string name, string? workspaceRoot = null, CancellationToken ct = default) =>
            throw new NotSupportedException();
    }
}