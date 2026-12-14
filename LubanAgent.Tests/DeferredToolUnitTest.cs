/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：DeferredToolUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/10
*描述：工具延迟加载（核心常驻 + 按需 load_tools）的回归测试
*
*****************************************************************************/

using LuBan.AIAgent;
using LuBan.AIAgent.Abstractions;
using LuBan.AIAgent.Abstractions.Models;
using LuBan.AIAgent.Configuration;
using LuBan.AIAgent.Hosting;
using LuBan.AIAgent.LocalMemory;
using LuBan.DI;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace LubanAgent.Tests;

[TestClass]
public class DeferredToolUnitTest
{
    private static AIFunction Tool(string name)
        => AIFunctionFactory.Create((Func<string, string>)(input => input), name);

    private static IReadOnlyList<DeferredToolGroupInfo> SampleGroups() =>
    [
        new("filesystem", "文件读写", [Tool("Read"), Tool("Write")]),
        new("git", "Git 提交与分支", [Tool("GitCommit"), Tool("GitPush")]),
        new("browser", "浏览器操作", [Tool("Navigate")])
    ];

    [TestMethod]
    public void 临时导出Schema样本()
    {
        var tool = AIFunctionFactory.Create((Func<string, int, string>)((path, count) => path), "Demo");
        File.WriteAllText(
            Path.Combine(Path.GetTempPath(), "luban-demo-schema.json"),
            tool.JsonSchema.GetRawText());
    }

    [TestMethod]
    public void 核心工具常驻其余进入目录()
    {
        var planner = new DeferredToolPlanner(
            SampleGroups(),
            new DeferredToolOptions { CoreTools = ["Read", "Write"] });

        Assert.IsTrue(planner.IsActive);
        CollectionAssert.AreEquivalent(
            new[] { "Read", "Write", "search_tools", "load_tools" },
            planner.InitialTools.Select(tool => tool.Name).ToArray());

        var catalog = planner.AppendCatalog("system");
        StringAssert.Contains(catalog, "## 延迟加载工具");
        StringAssert.Contains(catalog, "git（2 个）");
        Assert.IsFalse(catalog.Contains("GitCommit", StringComparison.Ordinal), "目录不应展开具体工具名");
    }

    [TestMethod]
    public void 搜索命中工具名与说明()
    {
        var planner = new DeferredToolPlanner(
            SampleGroups(),
            new DeferredToolOptions { CoreTools = ["Read"] });

        var byName = planner.Search("commit");
        StringAssert.Contains(byName, "GitCommit");
        StringAssert.Contains(byName, "[git]");

        var byGroup = planner.Search("browser");
        StringAssert.Contains(byGroup, "Navigate");
    }

    [TestMethod]
    public void 按组加载后进入后续请求()
    {
        var planner = new DeferredToolPlanner(
            SampleGroups(),
            new DeferredToolOptions { CoreTools = ["Read"] });

        var load = planner.Load("git");
        StringAssert.Contains(load, "GitCommit");
        StringAssert.Contains(load, "GitPush");

        var names = planner.BuildRequestTools(planner.InitialTools).Select(tool => tool.Name).ToArray();
        CollectionAssert.Contains(names, "GitCommit");
        CollectionAssert.Contains(names, "GitPush");
        CollectionAssert.DoesNotContain(names, "Navigate");
    }

    [TestMethod]
    public void 按工具名加载且重复加载不重复()
    {
        var planner = new DeferredToolPlanner(
            SampleGroups(),
            new DeferredToolOptions { CoreTools = ["Read"] });

        // 模型可能按 C# 方法名（带 Async）书写，加载时也要能命中模型可见名
        planner.Load("GitCommitAsync, GitPush");
        planner.Load("GitCommit");

        Assert.AreEqual(2, planner.LoadedToolNames.Count);
        var toolNames = planner.BuildRequestTools(planner.InitialTools).Select(tool => tool.Name).ToList();
        Assert.AreEqual(1, toolNames.Count(name => name == "GitCommit"));
    }

    [TestMethod]
    public void 没有可延迟工具时退化为全量()
    {
        var groups = new[] { new DeferredToolGroupInfo("filesystem", "文件", [Tool("Read"), Tool("Write")]) };
        var planner = new DeferredToolPlanner(
            groups,
            new DeferredToolOptions { CoreTools = ["Read", "Write"] });

        Assert.IsFalse(planner.IsActive);
        CollectionAssert.AreEquivalent(
            new[] { "Read", "Write" },
            planner.InitialTools.Select(tool => tool.Name).ToArray());
    }

    [TestMethod]
    public async Task 请求装饰器在加载后补上工具()
    {
        var planner = new DeferredToolPlanner(
            SampleGroups(),
            new DeferredToolOptions { CoreTools = ["Read"] });
        var inner = new CapturingChatClient();
        var client = new DeferredToolChatClient(inner, planner);

        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "hi")]);
        CollectionAssert.AreEquivalent(
            new[] { "Read", "search_tools", "load_tools" },
            inner.LastOptions!.Tools!.Select(tool => tool.Name).ToArray());

        planner.Load("git");
        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "commit")]);
        var names = inner.LastOptions!.Tools!.Select(tool => tool.Name).ToArray();
        CollectionAssert.Contains(names, "GitCommit");
        CollectionAssert.Contains(names, "GitPush");
    }

    [TestMethod]
    public void 真实注册表_首轮只发核心与元工具()
    {
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["LuBanAgent:SystemPrompt"] = "test",
                ["LuBanAgent:WorkspaceRoot"] = Path.GetTempPath()
            })
            .Build();

        var services = new DiContainer();
        services.AddSingleton<IConfiguration>(config);
        services.AddSingleton<ISessionContext>(new FakeSessionContext());
        services.AddSingleton<ILocalMemoryStore>(new EmptyMemoryStore());
        services.AddLogging();
        services.AddLuBanAgent(config);

        var root = services.Build(validateScopes: false, validateOnBuild: false);
        using var sp = root.CreateScope();
        var registry = sp.GetRequiredService<ToolPluginRegistry>();
        var groups = registry.GetPlugins()
            .Select(plugin => new DeferredToolGroupInfo(
                plugin.GroupName,
                plugin.Description,
                plugin.GetTools(sp, null).Cast<AITool>().ToList(),
                plugin.IsAlwaysInjected))
            .Where(group => group.Tools.Count > 0)
            .ToList();

        var planner = new DeferredToolPlanner(groups, new DeferredToolOptions());
        Assert.IsTrue(planner.IsActive, "真实注册表应存在可延迟工具");
        Assert.IsTrue(planner.InitialTools.Count < 30,
            $"首轮工具数应显著小于全量，实际 {planner.InitialTools.Count} / {groups.Sum(g => g.Tools.Count)}");
        Assert.IsTrue(planner.InitialTools.Any(tool => tool.Name == "search_tools"));
        Assert.IsTrue(planner.InitialTools.Any(tool => tool.Name == "load_tools"));
        Assert.IsFalse(planner.InitialTools.Any(tool => tool.Name.StartsWith("Git", StringComparison.Ordinal)),
            "Git 组默认不常驻");

        // 核心名必须是模型可见名（M.E.AI 裁掉 Async 后缀），否则会被静默挪进延迟目录
        var names = planner.InitialTools.Select(tool => tool.Name).ToHashSet(StringComparer.Ordinal);
        foreach (var expected in new[] { "Read", "ReadSpreadsheet", "Write", "Edit", "MultiEdit", "LS", "Glob", "Grep", "Bash", "TodoWrite", "MemorySave", "AskUserQuestion", "Skill", "WebFetch" })
        {
            Assert.IsTrue(names.Contains(expected), $"核心工具 {expected} 未常驻；实际：{string.Join(", ", names)}");
        }
    }

    [TestMethod]
public async Task 加载工具后同一轮下一次请求已带新schema()
{
    var planner = new DeferredToolPlanner(
        SampleGroups(),
        new DeferredToolOptions { CoreTools = ["Read"] });
    var inner = new ScriptedFunctionClient();
    var client = new DeferredToolChatClient(new FunctionInvokingChatClient(inner), planner);

    await client.GetResponseAsync([new ChatMessage(ChatRole.User, "load git")]);

    Assert.IsNotNull(inner.SecondOptions);
    var names = inner.SecondOptions!.Tools!.Select(tool => tool.Name).ToArray();
    CollectionAssert.Contains(names, "GitCommit", "load_tools 后同一轮的下一次请求应带新 schema");
    CollectionAssert.Contains(names, "GitPush");
}

private sealed class ScriptedFunctionClient : IChatClient
{
    private int _calls;

    public ChatOptions? SecondOptions { get; private set; }

    public Task<ChatResponse> GetResponseAsync(
        IEnumerable<ChatMessage> messages,
        ChatOptions? options = null,
        CancellationToken cancellationToken = default)
    {
        _calls++;
        if (_calls == 1)
        {
            return Task.FromResult(new ChatResponse(new ChatMessage(ChatRole.Assistant,
            [
                new FunctionCallContent("c1", "load_tools", new Dictionary<string, object?> { ["query"] = "git" })
            ])));
        }

        SecondOptions = options;
        return Task.FromResult(new ChatResponse(new ChatMessage(ChatRole.Assistant, "done")));
    }

    public IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(
        IEnumerable<ChatMessage> messages,
        ChatOptions? options = null,
        CancellationToken cancellationToken = default)
        => throw new NotSupportedException();

    public object? GetService(Type serviceType, object? serviceKey = null) => null;

    public void Dispose() { }
}

private sealed class EmptyMemoryStore : ILocalMemoryStore
{
    public Task<MemoryEntry> UpsertAsync(string userId, MemoryEntry entry, byte[] vectorBytes, CancellationToken cancellationToken = default)
        => Task.FromResult(entry);

    public Task<bool> DeleteAsync(string userId, string id, CancellationToken cancellationToken = default)
        => Task.FromResult(false);

    public Task<IReadOnlyList<MemoryEntry>> ListAsync(string userId, string? category = null, string? workspaceId = null, int limit = 100, CancellationToken cancellationToken = default)
        => Task.FromResult<IReadOnlyList<MemoryEntry>>([]);

    public Task<IReadOnlyList<(MemoryEntry Entry, byte[] VectorBytes)>> LoadAllAsync(string userId, string? category = null, string? workspaceId = null, bool includeAllWorkspaces = false, CancellationToken cancellationToken = default)
        => Task.FromResult<IReadOnlyList<(MemoryEntry Entry, byte[] VectorBytes)>>([]);

    public Task<IReadOnlyList<(MemoryEntry Entry, byte[] VectorBytes)>> LoadByIdsAsync(string userId, IEnumerable<string> ids, string? workspaceId, CancellationToken cancellationToken = default)
        => Task.FromResult<IReadOnlyList<(MemoryEntry Entry, byte[] VectorBytes)>>([]);

    public Task<int> DeleteExpiredAsync(string userId, CancellationToken cancellationToken = default)
        => Task.FromResult(0);
}

private sealed class FakeSessionContext : ISessionContext
{
    public string? SessionId => "test-session";

    public string EffectiveRoot => Path.GetTempPath();

    public WorktreeSession? ActiveWorktree => null;

    public IReadOnlyList<string> AllowedRoots => [];

    public string ResolveTempDirectory() => Path.Combine(Path.GetTempPath(), "luban-agent-test-temp");

    public bool IsWithinEffectiveRoot(string path) => true;
}

    private sealed class CapturingChatClient : IChatClient
    {
        public ChatOptions? LastOptions { get; private set; }

        public Task<ChatResponse> GetResponseAsync(
            IEnumerable<ChatMessage> messages,
            ChatOptions? options = null,
            CancellationToken cancellationToken = default)
        {
            LastOptions = options;
            return Task.FromResult(new ChatResponse(new ChatMessage(ChatRole.Assistant, "ok")));
        }

        public IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(
            IEnumerable<ChatMessage> messages,
            ChatOptions? options = null,
            CancellationToken cancellationToken = default)
            => throw new NotSupportedException();

        public object? GetService(Type serviceType, object? serviceKey = null) => null;

        public void Dispose() { }
    }
}