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
    private static AIFunction Tool(string name, string? description = null)
        => AIFunctionFactory.Create((Func<string, string>)(input => input), name, description);

    private static IReadOnlyList<DeferredToolGroupInfo> SampleGroups() =>
    [
        new("filesystem", "文件读写", [Tool("Read"), Tool("Write")]),
        new("git", "Git 提交与分支", [Tool("GitCommit", "提交工作区改动"), Tool("GitPush", "推送分支到远端")]),
        new("browser", "浏览器操作", [Tool("Navigate", "打开指定网页")])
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
            new DeferredToolOptions { CoreTools = ["Read", "Write"] })
        {
            IncludeDescriptions = true
        };

        Assert.IsTrue(planner.IsActive);
        CollectionAssert.AreEquivalent(
            new[] { "Read", "Write", "search_tools", "load_tools" },
            planner.InitialTools.Select(tool => tool.Name).ToArray());

        var catalog = planner.AppendCatalog("system");
        StringAssert.Contains(catalog, "## 延迟加载工具");
        StringAssert.Contains(catalog, "git（2 个）");
        StringAssert.Contains(catalog, "- GitCommit：提交工作区改动");
        StringAssert.Contains(catalog, "- GitPush：推送分支到远端");
        StringAssert.Contains(catalog, "- Navigate：打开指定网页");
        Assert.IsFalse(catalog.Contains("JsonSchema", StringComparison.Ordinal), "目录不应展开完整 schema");
        Assert.IsFalse(catalog.Contains("properties", StringComparison.Ordinal), "目录不应包含参数定义");
    }

    [TestMethod]
    public void 目录关闭逐工具名单时退回组级目录()
    {
        var planner = new DeferredToolPlanner(
            SampleGroups(),
            new DeferredToolOptions
            {
                CoreTools = ["Read", "Write"],
                CatalogListTools = false
            });

        var catalog = planner.AppendCatalog("system");
        StringAssert.Contains(catalog, "可用工具组：");
        StringAssert.Contains(catalog, "git（2 个）");
        Assert.IsFalse(catalog.Contains("GitCommit", StringComparison.Ordinal), "关闭名单后不应展开工具名");
    }

    [TestMethod]
    public void 全部工具组时目录只列名称不含简述()
    {
        var planner = new DeferredToolPlanner(
            SampleGroups(),
            new DeferredToolOptions { CoreTools = ["Read", "Write"] });

        var catalog = planner.AppendCatalog("system");
        var lines = catalog.Replace("\r\n", "\n").Split('\n');
        CollectionAssert.Contains(lines, "- git（2 个）");
        CollectionAssert.Contains(lines, "  - GitCommit");
        CollectionAssert.Contains(lines, "  - GitPush");
        CollectionAssert.Contains(lines, "  - Navigate");
        StringAssert.Contains(catalog, "仅列名称，");
        Assert.IsFalse(lines.Any(line => line.Contains("Git 提交与分支")
                                         || line.Contains("提交工作区改动")
                                         || line.Contains("推送分支到远端")
                                         || line.Contains("打开指定网页")),
            "未裁剪预设（全部工具组）时目录不应输出分组与工具简述");

        // search_tools 的目录兜底与常驻目录粒度一致
        var fallback = planner.Search("");
        StringAssert.Contains(fallback, "  - GitCommit");
        Assert.IsFalse(fallback.Contains("Git 提交与分支", StringComparison.Ordinal),
            "search_tools 兜底同样不应输出分组简述");
    }

    [TestMethod]
    public void 组级目录与无简述组合不输出分组说明()
    {
        var planner = new DeferredToolPlanner(
            SampleGroups(),
            new DeferredToolOptions { CoreTools = ["Read", "Write"], CatalogListTools = false });

        var catalog = planner.AppendCatalog("system");
        StringAssert.Contains(catalog, "可用工具组：");
        StringAssert.Contains(catalog, "git（2 个）");
        Assert.IsFalse(catalog.Contains("Git 提交与分支", StringComparison.Ordinal));
    }

    [TestMethod]
    public void 描述截断上限为零时不输出冒号与省略号()
    {
        var groups = new[]
        {
            new DeferredToolGroupInfo("emoji", "分组说明", [Tool("Smile", "😀😀😀 打开指定网页")])
        };
        var planner = new DeferredToolPlanner(
            groups,
            new DeferredToolOptions
            {
                CoreTools = ["Read", "Write"],
                CatalogDescriptionMaxChars = 0,
                GroupDescriptionMaxChars = 0
            })
        {
            IncludeDescriptions = true
        };

        var catalog = planner.AppendCatalog("system");
        Assert.IsFalse(catalog.Contains("：…", StringComparison.Ordinal));
        StringAssert.Contains(catalog, "- emoji（1 个）");
        StringAssert.Contains(catalog, "- Smile");
    }

    [TestMethod]
    public void 描述截断不切开代理对()
    {
        var groups = new[]
        {
            new DeferredToolGroupInfo("emoji", "分组说明", [Tool("Smile", "😀 打开指定网页，执行某些操作")])
        };
        var planner = new DeferredToolPlanner(
            groups,
            new DeferredToolOptions { CoreTools = ["Read", "Write"], CatalogDescriptionMaxChars = 1 })
        {
            IncludeDescriptions = true
        };

        var catalog = planner.AppendCatalog("system");
        StringAssert.Contains(catalog, "- Smile：…");
        Assert.IsFalse(catalog.Contains("\uD83D", StringComparison.Ordinal), "截断结果不应残留孤立高代理");
        Assert.IsFalse(catalog.Contains("\uDE00", StringComparison.Ordinal), "截断结果不应残留孤立低代理");
    }

    [TestMethod]
    public void 目录名单受条数上限保护()
    {
        var planner = new DeferredToolPlanner(
            SampleGroups(),
            new DeferredToolOptions
            {
                CoreTools = ["Read", "Write"],
                CatalogMaxEntries = 1,
                CatalogDescriptionMaxChars = 4
            })
        {
            IncludeDescriptions = true
        };

        var catalog = planner.AppendCatalog("system");
        StringAssert.Contains(catalog, "- Navigate：打开指定…");
        Assert.IsFalse(catalog.Contains("- GitCommit", StringComparison.Ordinal), "超出上限的工具不应列出");
        Assert.IsFalse(catalog.Contains("- GitPush", StringComparison.Ordinal), "超出上限的工具不应列出");
        StringAssert.Contains(catalog, "名单已达条数上限");
        StringAssert.Contains(catalog, "git（2 个）");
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

    private static IReadOnlyList<DeferredToolGroupInfo> TaskLikeGroups() =>
    [
        new("task", "任务子智能体（task sub-agent）：把独立子任务交给上下文隔离的子智能体执行",
        [
            Tool("TaskSubAgent", "任务子智能体（task sub-agent）：把一个独立子任务派发给上下文隔离的子智能体执行，并返回其结果")
        ]),
        new("git", "Git 提交与分支", [Tool("GitCommit", "提交工作区改动")])
    ];

    [TestMethod]
    public void 多词中文查询按词命中()
    {
        var planner = new DeferredToolPlanner(
            TaskLikeGroups(),
            new DeferredToolOptions { CoreTools = ["Read"] });

        var result = planner.Search("子智能体 派发");
        StringAssert.Contains(result, "TaskSubAgent", "词间取 AND：两个词都能命中同一个工具时不应返回空结果");
        Assert.IsFalse(result.Contains("GitCommit", StringComparison.Ordinal),
            "一个词都没命中的工具不应进入结果");
    }

    [TestMethod]
    public void 中文标点同样能切词()
    {
        var planner = new DeferredToolPlanner(
            TaskLikeGroups(),
            new DeferredToolOptions { CoreTools = ["Read"] });

        foreach (var query in new[] { "子智能体、派发", "子智能体，派发", "子智能体 / 派发" })
        {
            StringAssert.Contains(planner.Search(query), "TaskSubAgent", $"查询「{query}」应按标点切词命中");
        }
    }

    [TestMethod]
    public void 无全命中时退回部分命中()
    {
        var planner = new DeferredToolPlanner(
            TaskLikeGroups(),
            new DeferredToolOptions { CoreTools = ["Read"] });

        // 历史实际发生的查询：英文词 delegate / agent / task 与中文词混杂，没有任何工具能全部命中
        var result = planner.Search("委派 子智能体 任务代理 delegate agent task");
        StringAssert.Contains(result, "TaskSubAgent", "全无全命中时应退回部分命中，而不是返回未找到");
        Assert.IsFalse(result.Contains("未找到与", StringComparison.Ordinal));
    }

    [TestMethod]
    public void 命中工具名的候选排在仅命中描述的前面()
    {
        var groups = new[]
        {
            new DeferredToolGroupInfo("report", "报表导出", [Tool("Export", "把 commit 记录导出成表格")]),
            new DeferredToolGroupInfo("git", "Git 提交与分支", [Tool("GitCommit", "提交工作区改动")])
        };
        var planner = new DeferredToolPlanner(
            groups,
            new DeferredToolOptions { CoreTools = ["Read"] });

        var lines = planner.Search("commit")
            .Replace("\r\n", "\n")
            .Split('\n')
            .Where(line => line.StartsWith("- [", StringComparison.Ordinal))
            .ToList();
        Assert.AreEqual(2, lines.Count, "两个工具都应被搜索到");
        StringAssert.Contains(lines[0], "GitCommit", "工具名命中应优先于仅描述命中");
    }

    [TestMethod]
    public void 一个词都不命中时仍给出目录兜底()
    {
        var planner = new DeferredToolPlanner(
            TaskLikeGroups(),
            new DeferredToolOptions { CoreTools = ["Read"] });

        var result = planner.Search("zzz 不存在的关键词");
        StringAssert.Contains(result, "未找到与");
        // 兜底目录粒度跟随 CatalogListTools（默认 true → 逐条工具名单）
        StringAssert.Contains(result, "可按需加载的工具");
        StringAssert.Contains(result, "task");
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

        var requestTools = planner.BuildRequestTools(planner.InitialTools);
        var names = requestTools.Select(tool => tool.Name).ToArray();
        CollectionAssert.Contains(names, "GitCommit");
        CollectionAssert.Contains(names, "GitPush");
        CollectionAssert.DoesNotContain(names, "Navigate");

        var loadedFunctions = requestTools.OfType<AIFunction>()
            .Where(tool => tool.Name is "GitCommit" or "GitPush")
            .ToList();
        Assert.AreEqual(2, loadedFunctions.Count);
        foreach (var function in loadedFunctions)
        {
            Assert.AreNotEqual(System.Text.Json.JsonValueKind.Undefined, function.JsonSchema.ValueKind,
                "加载后的工具应带完整参数 schema");
            StringAssert.Contains(function.JsonSchema.GetRawText(), "properties");
        }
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
        services.AddSingleton<IChatClient>(new CapturingChatClient());
        services.AddLuBanAgentDefaults(config);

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
        foreach (var expected in new[] { "Read", "ReadSpreadsheet", "Write", "Edit", "MultiEdit", "LS", "Glob", "Grep", "Bash", "TodoWrite", "MemorySave", "AskUserQuestion", "Skill", "WebFetch", "TaskSubAgent" })
        {
            Assert.IsTrue(names.Contains(expected), $"核心工具 {expected} 未常驻；实际：{string.Join(", ", names)}");
        }
    }

    [TestMethod]
    public async Task 工厂按工具组是否裁剪联动目录简述()
    {
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["LuBanAgent:SystemPrompt"] = "test",
                ["LuBanAgent:WorkspaceRoot"] = Path.GetTempPath()
            })
            .Build();

        var capturing = new CapturingInstructionsChatClient();
        var services = new DiContainer();
        services.AddSingleton<IConfiguration>(config);
        services.AddSingleton<ISessionContext>(new FakeSessionContext());
        services.AddSingleton<ILocalMemoryStore>(new EmptyMemoryStore());
        services.AddLogging();
        services.AddSingleton<IChatClient>(capturing);
        services.AddLuBanAgentDefaults(config);

        var root = services.Build(validateScopes: false, validateOnBuild: false);
        using var sp = root.CreateScope();
        var factory = sp.GetRequiredService<LuBanAgentFactory>();
        var registry = sp.GetRequiredService<ToolPluginRegistry>();

        await (await factory.CreateAsync(systemPrompt: "base")).RunAsync("hi");
        Assert.IsTrue(capturing.LastInstructions!.Contains("仅列名称，"), "全部工具组时目录只列名称");
        Assert.IsFalse(capturing.LastInstructions.Contains("仅列名称与用途，"));

        await (await factory.CreateAsync(systemPrompt: "base", toolGroups: ["git"])).RunAsync("hi");
        StringAssert.Contains(capturing.LastInstructions, "仅列名称与用途，",
            "裁剪工具组时目录列出名称与用途");

        var allToolGroups = registry.GetPlugins(null)
            .Where(plugin => plugin.GetTools(sp, null).Any())
            .Select(plugin => plugin.GroupName)
            .ToArray();
        await (await factory.CreateAsync(systemPrompt: "base", toolGroups: allToolGroups)).RunAsync("hi");
        Assert.IsTrue(capturing.LastInstructions!.Contains("仅列名称，"),
            "显式传入全部非空工具组时目录同样只列名称");
    }

    private sealed class CapturingInstructionsChatClient : IChatClient
    {
        public string? LastInstructions { get; private set; }

        public Task<ChatResponse> GetResponseAsync(
            IEnumerable<ChatMessage> messages,
            ChatOptions? options = null,
            CancellationToken cancellationToken = default)
        {
            LastInstructions = options?.Instructions;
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