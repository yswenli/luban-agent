/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：McpCatalogServiceUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/25
*描述：三端 `@` MCP 候选取数口径单测——锁死数据源语义：
*
*      1) 只列出「已启用」的 MCP 服务器，连接状态通过 Connected 标志透出（未连接也可见）；
*      2) 传 sessionId 时按会话绑定工作区取数，不混入其他工作区；
*      3) sessionId 缺失 / 查不到时只保留全局来源；
*      4) 结果带 IsBuiltin 标记。
*
*****************************************************************************/

namespace LubanAgent.Tests;

[TestClass]
public class McpCatalogServiceUnitTest
{
    private string _workspaceA = string.Empty;
    private McpCatalogService _service = null!;
    private FakeMcpManagementService _mcps = null!;

    [TestInitialize]
    public void Setup()
    {
        _workspaceA = Path.Combine(Path.GetTempPath(), "luban-mcp-catalog-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(_workspaceA);

        var workspaces = new FakeWorkspaceManager();
        workspaces.ById["ws-a"] = new WorkspaceInfo { WorkspaceId = "ws-a", RootPath = _workspaceA };

        var sessions = new FakeSessionWorkspaceQuery { WorkspaceBySession = { ["sess-a"] = "ws-a" } };

        _mcps = new FakeMcpManagementService();
        _mcps.ByRoot[""] = new List<McpInfo>
        {
            new("mcp-on", "已启用且已连接", true, true, true, false),
            new("mcp-disconnected", "已启用但未连接", true, false, false, false),
            new("mcp-off", "已禁用但已连接", false, false, true, false),
        };
        _mcps.ByRoot[_workspaceA] = new List<McpInfo>
        {
            new("ws-mcp", "工作区 MCP", true, false, true, false),
        };

        _service = new McpCatalogService(_mcps, workspaces, sessions, new StubUserContext());
    }

    [TestCleanup]
    public void Cleanup()
    {
        try { Directory.Delete(_workspaceA, recursive: true); } catch { /* 临时目录清理失败不影响断言 */ }
    }

    [TestMethod]
    public async Task ListLoadedAsync_OnlyFiltersDisabled_KeepsConnectedFlag()
    {
        var items = await _service.ListLoadedAsync(null);

        var ids = items.Select(m => m.Id).ToList();
        CollectionAssert.AreEqual(new[] { "mcp-on", "mcp-disconnected" }, ids, "只排除已停用的 MCP，未连接项应保留并带连接状态");
        var on = items.Single(m => m.Id == "mcp-on");
        Assert.IsTrue(on.IsBuiltin);
        Assert.IsTrue(on.Connected);
        Assert.AreEqual("已启用且已连接", on.Description);
        Assert.IsFalse(items.Single(m => m.Id == "mcp-disconnected").Connected, "未连接项应透出 Connected=false");
    }

    [TestMethod]
    public async Task ListLoadedAsync_UsesSessionWorkspace()
    {
        var items = await _service.ListLoadedAsync("sess-a");

        var ids = items.Select(m => m.Id).ToList();
        CollectionAssert.Contains(ids, "ws-mcp");
        Assert.IsFalse(ids.Contains("mcp-on", StringComparer.OrdinalIgnoreCase),
            "会话绑定工作区后不得混入全局 MCP");
        Assert.AreEqual(_workspaceA, _mcps.LastRoot, "应按会话工作区根取数");
    }

    [TestMethod]
    public async Task ListLoadedAsync_UnboundSession_OnlyReturnsGlobal()
    {
        foreach (var sessionId in new[] { null, "", "  ", "sess-unknown" })
        {
            var items = await _service.ListLoadedAsync(sessionId);

            var ids = items.Select(m => m.Id).ToList();
            CollectionAssert.AreEqual(new[] { "mcp-on", "mcp-disconnected" }, ids,
                $"sessionId={sessionId ?? "<null>"} 未绑定工作区时只应返回全局已启用 MCP");
            Assert.IsNull(_mcps.LastRoot);
        }
    }

    private sealed class FakeMcpManagementService : IMcpManagementService
    {
        public Dictionary<string, List<McpInfo>> ByRoot { get; } = new(StringComparer.Ordinal);

        public string? LastRoot { get; private set; }

        public Task<IReadOnlyList<McpInfo>> ListAsync(string? workspaceRoot = null, CancellationToken ct = default)
        {
            LastRoot = workspaceRoot;
            var key = string.IsNullOrWhiteSpace(workspaceRoot) ? "" : workspaceRoot;
            return Task.FromResult<IReadOnlyList<McpInfo>>(
                ByRoot.TryGetValue(key, out var w) ? w : Array.Empty<McpInfo>());
        }

        public Task AddAsync(McpServerConfig config, CancellationToken ct = default) => throw new NotSupportedException();
        public Task UpdateAsync(McpServerConfig config, CancellationToken ct = default) => throw new NotSupportedException();
        public Task DeleteAsync(string name, ManagedOrigin origin, string? workspaceRoot = null, CancellationToken ct = default) => throw new NotSupportedException();
        public Task SetEnabledAsync(string name, bool enabled, string? workspaceRoot = null, CancellationToken ct = default) => throw new NotSupportedException();
        public Task<bool> ConnectAsync(string name, CancellationToken ct = default) => throw new NotSupportedException();
        public Task<IReadOnlyList<MCPTool>> ListToolsAsync(string name, CancellationToken ct = default) => Task.FromResult<IReadOnlyList<MCPTool>>(Array.Empty<MCPTool>());
        public Task<McpTestResult> TestAsync(string name, string? workspaceRoot = null, CancellationToken ct = default) => throw new NotSupportedException();
        public IReadOnlyList<string> ListFileIds(string? workspaceRoot) => Array.Empty<string>();
        public McpServerConfig? ReadFile(string id, string? workspaceRoot) => null;
        public void SaveFile(string? originalId, McpServerConfig config, string? workspaceRoot) => throw new NotSupportedException();
    }

    private sealed class FakeSessionWorkspaceQuery : ISessionWorkspaceQuery
    {
        public Dictionary<string, string> WorkspaceBySession { get; } = new(StringComparer.Ordinal);

        public Task<List<DbSession>> GetByWorkspaceAsync(string workspaceId, string userId)
            => throw new NotSupportedException("候选查询只用到会话 → 工作区的单点映射");

        public Task<string?> GetSessionWorkspaceIdAsync(string sessionId, string userId)
            => Task.FromResult<string?>(
                WorkspaceBySession.TryGetValue(sessionId, out var id) ? id : null);
    }

    private sealed class FakeWorkspaceManager : IWorkspaceManager
    {
        public Dictionary<string, WorkspaceInfo> ById { get; } = new(StringComparer.OrdinalIgnoreCase);

        public Task<WorkspaceInfo?> GetWorkspaceAsync(string workspaceId)
            => Task.FromResult(ById.TryGetValue(workspaceId, out var ws) ? ws : null);

        public Task<WorkspaceInfo> CreateWorkspaceAsync(
            string rootPath,
            string? name = null,
            string type = "Normal",
            string? groupName = null,
            bool isPublic = false)
            => throw new NotSupportedException();

        public Task TouchAsync(string workspaceId) => throw new NotSupportedException();
        public Task<IEnumerable<WorkspaceInfo>> GetUserWorkspacesAsync() => throw new NotSupportedException();
        public Task<IReadOnlyList<WorkspaceInfo>> GetListedWorkspacesAsync() => throw new NotSupportedException();
        public Task<WorkspaceInfo?> SetWorkspaceVisibilityAsync(string workspaceId, bool isPublic, bool isAdmin)
            => throw new NotSupportedException();
        public Task<WorkspaceInfo?> GetByRootPathAsync(string rootPath) => throw new NotSupportedException();
        public Task<bool> IsRootPathUsedByAnyUserAsync(string rootPath) => throw new NotSupportedException();
        public Task<IReadOnlyList<WorkspaceInfo>> SearchByNameAsync(string keyword) => throw new NotSupportedException();
        public Task<bool> EnsureAuthorizedAsync(WorkspaceInfo workspace) => throw new NotSupportedException();
        public Task EnsureConfigDirectoryAsync(WorkspaceInfo workspace) => throw new NotSupportedException();
        public Task<bool> DeleteWorkspaceAsync(string workspaceId) => throw new NotSupportedException();
        public Task<bool> RenameWorkspaceAsync(string workspaceId, string name) => throw new NotSupportedException();
        public string? GetKnownRootPath(string? workspaceId) => null;

        public Task<WorkspaceInfo?> GetVisibleWorkspaceAsync(string workspaceId)
            => GetWorkspaceAsync(workspaceId);

        public Task<IReadOnlyList<WorkspaceInfo>> GetVisibleLlmWikisAsync()
            => throw new NotSupportedException();

        public Task<WorkspaceInfo?> UpdateLlmWikiGroupAsync(string workspaceId, string groupName)
            => throw new NotSupportedException();

        public Task<WorkspaceInfo?> SetLlmWikiVisibilityAsync(string workspaceId, bool isPublic, bool isAdmin)
            => throw new NotSupportedException();

        public Task<int> RenameLlmWikiGroupAsync(string fromGroup, string toGroup)
            => throw new NotSupportedException();
    }

    private sealed class StubUserContext : LuBan.AIAgent.Abstractions.IUserContext
    {
        public string? UserId => "unit-test-user";
    }
}
