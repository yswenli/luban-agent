/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：AgentDraftServiceUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：草稿对话服务单测——用内存假仓储、假模型与大模型缝覆盖开场白、消息追加、
*
*      目录失败中止、解析降级、上下文裁剪与结束创建，不触发 LuBanOrm。
*
*****************************************************************************/

using System.Text.Json;
using LubanAgentCore.Entities;
using LubanAgentCore.Models;
using LubanAgentCore.Repositories;
using LubanAgentCore.Services.Agents;
using LubanAgentCore.Services.Management;
using LubanAgentCore.Services.Management.Models;

namespace LubanAgent.Tests;

[TestClass]
public class AgentDraftServiceUnitTest
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    private const string ReplyJson =
        "{\"reply\":\"已记下\",\"draft\":{\"name\":\"发布巡检\",\"definition\":\"盯发布\",\"skillKeys\":[\"code-review\"]}}";

    private static AgentDraftService Create(
        FakeDraftRepo repo,
        IAgentDraftModel model,
        FakeCatalog catalog,
        FakeManagement management,
        FakeWorkspaceLookup workspaces) =>
        new(repo, model, catalog, management, workspaces);

    private static AgentDraftService Create(FakeDraftRepo repo) =>
        new(repo, new FakeModel(), new FakeCatalog(), new FakeManagement(), new FakeWorkspaceLookup());

    private static DbAgentDraft Draft(string draftId = "d1", string name = "", string definition = "",
        string? defaultWorkspaceId = null) =>
        new()
        {
            DraftId = draftId,
            UserId = "u1",
            CreateTime = DateTime.Now,
            Messages = JsonSerializer.Serialize(new List<AgentDraftMessage>(), JsonOptions),
            Draft = JsonSerializer.Serialize(
                AgentDraftData.Empty with { Name = name, Definition = definition, DefaultWorkspaceId = defaultWorkspaceId },
                JsonOptions)
        };

    private static List<AgentDraftMessage> ReadMessages(string json) =>
        JsonSerializer.Deserialize<List<AgentDraftMessage>>(json, JsonOptions)!;

    private static AgentDraftData ReadDraft(string json) =>
        JsonSerializer.Deserialize<AgentDraftData>(json, JsonOptions)!;

    [TestMethod]
    public async Task StartAsync_不调模型_返回固定开场白并写入空草稿()
    {
        var repo = new FakeDraftRepo();
        var model = new FakeModel();
        var svc = Create(repo, model, new FakeCatalog(), new FakeManagement(), new FakeWorkspaceLookup());

        var start = await svc.StartAsync("u1");

        Assert.AreEqual(0, model.Calls, "开场白由服务端固定，不能调用模型");
        Assert.AreEqual(AgentDraftService.Greeting, start.Reply);
        Assert.AreEqual(AgentDraftData.Empty.Name, start.Draft.Name);
        var row = repo.Rows.Single();
        Assert.AreEqual(start.DraftId, row.DraftId);
        Assert.AreEqual("u1", row.UserId);
        Assert.AreEqual(0, row.TotalTokens);
        Assert.AreEqual(0, ReadMessages(row.Messages).Count);
        Assert.IsTrue(string.IsNullOrEmpty(ReadDraft(row.Draft).Name));
        Assert.IsNotNull(repo.ExpiredBefore, "开始时应清理过期草稿");
        Assert.IsTrue(repo.ExpiredBefore < DateTime.Now.AddDays(-6), "清理边界应约为 7 天前");
    }

    [TestMethod]
    public async Task ChatAsync_追加用户与助手消息并累计token()
    {
        var repo = new FakeDraftRepo();
        repo.Rows.Add(Draft());
        var model = new FakeModel { Reply = ReplyJson, Tokens = 12 };
        var catalog = new FakeCatalog
        {
            Catalog = new AgentCatalog([new AgentCapability("code-review", "代码审查", "enabled")], [], [])
        };
        var svc = Create(repo, model, catalog, new FakeManagement(), new FakeWorkspaceLookup());

        var turn = await svc.ChatAsync("u1", "d1", "我要一个发布巡检 Agent");

        Assert.AreEqual("已记下", turn.Reply);
        Assert.AreEqual("发布巡检", turn.Draft.Name);
        Assert.AreEqual(1, model.Calls);

        var messages = ReadMessages(repo.Rows.Single().Messages);
        Assert.AreEqual(2, messages.Count);
        Assert.AreEqual("user", messages[0].Role);
        Assert.AreEqual("我要一个发布巡检 Agent", messages[0].Content);
        Assert.AreEqual("assistant", messages[1].Role);
        Assert.AreEqual(ReplyJson, messages[1].Content, "助手消息落库的是模型原文");

        Assert.AreEqual("发布巡检", ReadDraft(repo.Rows.Single().Draft).Name);
        Assert.AreEqual(12, repo.Rows.Single().TotalTokens);
        Assert.AreEqual(1, model.LastMessages.Count(m => m.Role == "user"));
    }

    [TestMethod]
    public async Task ChatAsync_默认项目_换算成工作区根取目录并过滤知识库项目()
    {
        var repo = new FakeDraftRepo();
        repo.Rows.Add(Draft(defaultWorkspaceId: "w-normal"));
        var model = new FakeModel
        {
            Reply = "{\"reply\":\"ok\",\"draft\":{\"defaultWorkspaceId\":\"w-wiki\"}}"
        };
        var catalog = new FakeCatalog();
        var workspaces = new FakeWorkspaceLookup
        {
            Items =
            [
                new AgentWorkspaceRef("w-normal", WorkspaceTypes.Normal, "普通项目", @"D:\proj"),
                new AgentWorkspaceRef("w-wiki", WorkspaceTypes.LlmWiki, "知识库", @"D:\wiki")
            ]
        };
        var svc = Create(repo, model, catalog, new FakeManagement(), workspaces);

        var turn = await svc.ChatAsync("u1", "d1", "用普通项目");

        Assert.AreEqual(@"D:\proj", catalog.LastRoot, "目录应按草稿当前默认项目取作用域");
        Assert.IsNull(turn.Draft.DefaultWorkspaceId, "知识库项目不能作为默认项目");
        Assert.IsTrue(turn.Warnings.Count > 0);
        Assert.IsTrue(model.LastSystemPrompt.Contains("w-normal"), "附给模型的项目清单应含普通项目");
        Assert.IsFalse(model.LastSystemPrompt.Contains("w-wiki"), "附给模型的项目清单应过滤知识库");
        Assert.IsFalse(model.LastSystemPrompt.Contains(@"D:\proj"), "提示词不能带本地绝对路径");
    }

    [TestMethod]
    public async Task ChatAsync_目录加载失败_抛明确错误且不落库()
    {
        var repo = new FakeDraftRepo();
        repo.Rows.Add(Draft());
        var catalog = new FakeCatalog { Failure = new InvalidOperationException("磁盘不可用") };
        var svc = Create(repo, new FakeModel(), catalog, new FakeManagement(), new FakeWorkspaceLookup());

        var ex = await Assert.ThrowsExactlyAsync<InvalidOperationException>(() =>
            svc.ChatAsync("u1", "d1", "你好"));

        StringAssert.Contains(ex.Message, "目录");
        Assert.AreEqual(0, ReadMessages(repo.Rows.Single().Messages).Count, "目录失败时不能写入不完整的上下文");
    }

    [TestMethod]
    public async Task ChatAsync_解析失败_降级为纯文本并保留旧草稿()
    {
        var repo = new FakeDraftRepo();
        repo.Rows.Add(Draft(name: "旧名", definition: "旧定义"));
        var svc = Create(repo, new FakeModel { Reply = "这不是 JSON", Tokens = 3 }, new FakeCatalog(),
            new FakeManagement(), new FakeWorkspaceLookup());

        var turn = await svc.ChatAsync("u1", "d1", "继续");

        Assert.AreEqual("这不是 JSON", turn.Reply);
        Assert.AreEqual("旧名", turn.Draft.Name);
        Assert.IsTrue(turn.Warnings.Count > 0);
        Assert.AreEqual("旧名", ReadDraft(repo.Rows.Single().Draft).Name);
        Assert.AreEqual(3, repo.Rows.Single().TotalTokens);
    }

    [TestMethod]
    public async Task ChatAsync_上下文超限_总字符不超过24k()
    {
        var repo = new FakeDraftRepo();
        var row = Draft();
        row.Messages = JsonSerializer.Serialize(
            Enumerable.Range(0, 45)
                .Select(i => new AgentDraftMessage("user", $"第{i}条" + new string('x', 900)))
                .ToList(),
            JsonOptions);
        repo.Rows.Add(row);
        var model = new FakeModel { Reply = ReplyJson };
        var svc = Create(repo, model, new FakeCatalog(), new FakeManagement(), new FakeWorkspaceLookup());

        await svc.ChatAsync("u1", "d1", "新消息");

        Assert.IsTrue(model.LastMessages.Sum(m => m.Content.Length) <= 24000, "上下文总字符不超过 24k");
        Assert.IsTrue(model.LastMessages[0].Content.StartsWith("第0条"), "裁剪时保留最早的首条");
        Assert.AreEqual("新消息", model.LastMessages[^1].Content, "用户本轮输入不能被裁掉");
    }

    [TestMethod]
    public async Task ChatAsync_消息条数超限_只保留最近40条()
    {
        var repo = new FakeDraftRepo();
        var row = Draft();
        row.Messages = JsonSerializer.Serialize(
            Enumerable.Range(0, 45)
                .Select(i => new AgentDraftMessage("user", $"第{i}条"))
                .ToList(),
            JsonOptions);
        repo.Rows.Add(row);
        var model = new FakeModel { Reply = ReplyJson };
        var svc = Create(repo, model, new FakeCatalog(), new FakeManagement(), new FakeWorkspaceLookup());

        await svc.ChatAsync("u1", "d1", "新消息");

        Assert.AreEqual(40, model.LastMessages.Count, "附给模型的上下文最多 40 条");
        Assert.IsTrue(model.LastMessages[0].Content.StartsWith("第0条"), "裁剪时保留最早的首条");
        Assert.AreEqual("新消息", model.LastMessages[^1].Content);
        Assert.AreEqual(40, ReadMessages(repo.Rows.Single().Messages).Count, "落库上下文同样受 40 条限制");
    }

    [TestMethod]
    public async Task ChatAsync_第二轮_提示带当前草稿且模型整体回显时只改分组不丢名称与技能()
    {
        var repo = new FakeDraftRepo();
        var draft = Draft(name: "巡检");
        draft.Draft = JsonSerializer.Serialize(
            AgentDraftData.Empty with
            {
                Name = "巡检",
                Definition = "盯发布",
                SkillKeys = ["code-review"]
            },
            JsonOptions);
        repo.Rows.Add(draft);

        // 模拟模型按新指令整体回显当前草稿，只改分组名
        const string echo =
            "{\"reply\":\"已归到运维分组\",\"draft\":{\"name\":\"巡检\",\"groupName\":\"运维\"," +
            "\"description\":\"\",\"definition\":\"盯发布\",\"provider\":null,\"modelName\":null," +
            "\"defaultWorkspaceId\":null,\"skillKeys\":[\"code-review\"],\"mcpKeys\":[],\"connectorKeys\":[]}}";
        var model = new FakeModel { Reply = echo };
        var catalog = new FakeCatalog
        {
            Catalog = new AgentCatalog([new AgentCapability("code-review", "代码审查", "enabled")], [], [])
        };
        var svc = Create(repo, model, catalog, new FakeManagement(), new FakeWorkspaceLookup());

        var turn = await svc.ChatAsync("u1", "d1", "放到运维分组");

        StringAssert.Contains(model.LastSystemPrompt, "## 当前草稿", "提示词必须附上当前草稿");
        StringAssert.Contains(model.LastSystemPrompt, "巡检", "当前草稿的名称要原样带给模型");
        StringAssert.Contains(model.LastSystemPrompt, "原样复制", "必须明确要求未变化字段原样复制");
        Assert.AreEqual("巡检", turn.Draft.Name, "只改分组时名称不能被清掉");
        Assert.AreEqual("运维", turn.Draft.GroupName);
        CollectionAssert.AreEqual(new[] { "code-review" }, turn.Draft.SkillKeys.ToArray(), "只改分组时技能不能被清掉");
    }

    [TestMethod]
    public async Task ChatAsync_草稿不存在_抛NotFound()
    {
        var svc = Create(new FakeDraftRepo());

        await Assert.ThrowsExactlyAsync<AgentDraftNotFoundException>(() =>
            svc.ChatAsync("u1", "missing", "你好"));
    }

    [TestMethod]
    public async Task ChatAsync_单条消息超四千字_抛参数异常且不落库()
    {
        var repo = new FakeDraftRepo();
        repo.Rows.Add(Draft());
        var svc = Create(repo);

        var ex = await Assert.ThrowsExactlyAsync<ArgumentException>(() =>
            svc.ChatAsync("u1", "d1", new string('x', 4001)));

        StringAssert.Contains(ex.Message, "4000");
        Assert.AreEqual(0, ReadMessages(repo.Rows.Single().Messages).Count, "超长消息不能落库");
    }

    [TestMethod]
    public async Task ChatAsync_并发两轮_消息与token都不丢()
    {
        var repo = new FakeDraftRepo();
        repo.Rows.Add(Draft());
        var model = new GatedModel(tokensPerCall: 10);
        var svc = Create(repo, model, new FakeCatalog(), new FakeManagement(), new FakeWorkspaceLookup());

        var first = svc.ChatAsync("u1", "d1", "第一轮");
        var second = svc.ChatAsync("u1", "d1", "第二轮");

        // 无锁时两个调用会同时进入模型；有锁时只有一个进入，另一个在拿到锁前排队
        await WaitUntilAsync(() => model.Entered >= 2, TimeSpan.FromMilliseconds(300));
        model.Release(2);

        await Task.WhenAll(first, second);

        var messages = ReadMessages(repo.Rows.Single().Messages);
        CollectionAssert.AreEquivalent(
            new[] { "第一轮", "第二轮" },
            messages.Where(m => m.Role == "user").Select(m => m.Content).ToArray(),
            "两轮用户消息都要保留");
        Assert.AreEqual(2, messages.Count(m => m.Role == "assistant"), "两轮助手消息都要保留");
        Assert.AreEqual(20, repo.Rows.Single().TotalTokens, "并发两轮 token 必须累加而不是互相覆盖");
    }

    [TestMethod]
    public async Task ChatAsync_同一草稿并发_后到的一轮能看到前一轮消息()
    {
        var repo = new FakeDraftRepo();
        repo.Rows.Add(Draft());
        var model = new GatedModel(tokensPerCall: 5);
        var svc = Create(repo, model, new FakeCatalog(), new FakeManagement(), new FakeWorkspaceLookup());

        var first = svc.ChatAsync("u1", "d1", "第一轮");
        var second = svc.ChatAsync("u1", "d1", "第二轮");

        await WaitUntilAsync(() => model.Entered >= 2, TimeSpan.FromMilliseconds(300));
        model.Release(2);
        await Task.WhenAll(first, second);

        // 后进入模型的一轮，其上下文里必须已经带上上一轮的助手消息
        var secondCall = model.Prompts.Single(p => p.Count(m => m.Role == "user") == 2);
        Assert.IsTrue(secondCall.Count(m => m.Role == "assistant") >= 1,
            "第二轮必须看到第一轮已落库的助手消息");
    }

    private static async Task WaitUntilAsync(Func<bool> condition, TimeSpan timeout)
    {
        var deadline = DateTime.UtcNow + timeout;
        while (!condition() && DateTime.UtcNow < deadline)
            await Task.Delay(10);
    }

    [TestMethod]
    [DataRow("", "定义")]
    [DataRow("名字", "")]
    public async Task FinishAsync_名称或定义为空_抛不完整且不删草稿(string name, string definition)
    {
        var repo = new FakeDraftRepo();
        repo.Rows.Add(Draft(name: name, definition: definition));
        var management = new FakeManagement();
        var svc = Create(repo, new FakeModel(), new FakeCatalog(), management, new FakeWorkspaceLookup());

        await Assert.ThrowsExactlyAsync<AgentDraftIncompleteException>(() =>
            svc.FinishAsync("u1", "d1"));

        Assert.AreEqual(1, repo.Rows.Count, "不完整时不能删除草稿");
        Assert.AreEqual(0, management.SaveCalls);
    }

    [TestMethod]
    public async Task FinishAsync_成功_新建保存并删除草稿()
    {
        var repo = new FakeDraftRepo();
        var draft = Draft(name: "发布巡检", definition: "盯发布");
        draft.Draft = JsonSerializer.Serialize(
            ReadDraft(draft.Draft) with
            {
                GroupName = "运维",
                Description = "盯发布",
                SkillKeys = ["code-review"],
                McpKeys = ["gitlab-mcp"],
                ConnectorKeys = ["yunxiao"]
            },
            JsonOptions);
        repo.Rows.Add(draft);
        var management = new FakeManagement { Result = new SaveAgentResult("agent-1", ["提示"]) };
        var svc = Create(repo, new FakeModel(), new FakeCatalog(), management, new FakeWorkspaceLookup());

        var result = await svc.FinishAsync("u1", "d1");

        Assert.AreEqual("agent-1", result!.AgentId);
        Assert.AreEqual(1, management.SaveCalls);
        Assert.IsNull(management.LastCommand!.AgentId, "草稿结束只新建，不更新已有 Agent");
        Assert.AreEqual("发布巡检", management.LastCommand.Name);
        Assert.AreEqual("运维", management.LastCommand.GroupName);
        Assert.AreEqual("盯发布", management.LastCommand.Definition);
        CollectionAssert.AreEqual(new[] { "code-review" }, management.LastCommand.SkillKeys.ToArray());
        Assert.AreEqual(0, repo.Rows.Count, "保存成功后删除草稿");
    }

    [TestMethod]
    public async Task FinishAsync_保存冲突_不清草稿()
    {
        var repo = new FakeDraftRepo();
        repo.Rows.Add(Draft(name: "同名", definition: "定义"));
        var management = new FakeManagement
        {
            Failure = new AgentNameConflictException("同名", "")
        };
        var svc = Create(repo, new FakeModel(), new FakeCatalog(), management, new FakeWorkspaceLookup());

        await Assert.ThrowsExactlyAsync<AgentNameConflictException>(() => svc.FinishAsync("u1", "d1"));

        Assert.AreEqual(1, repo.Rows.Count, "保存失败时保留草稿，用户可以改名后重试");
    }

    [TestMethod]
    public async Task FinishAsync_使用覆盖草稿_按覆盖值新建()
    {
        var repo = new FakeDraftRepo();
        // 服务端草稿仍为空：用户在卡片上直接填完字段后保存
        repo.Rows.Add(Draft());
        var management = new FakeManagement();
        var svc = Create(repo, new FakeModel(), new FakeCatalog(), management, new FakeWorkspaceLookup());
        var overrideData = new AgentDraftData(
            "手填", "运维", "描述", "定义", null, null, null, ["code-review"], [], []);

        var result = await svc.FinishAsync("u1", "d1", overrideData);

        Assert.AreEqual("agent-1", result!.AgentId);
        Assert.AreEqual(1, management.SaveCalls);
        Assert.AreEqual("手填", management.LastCommand!.Name);
        Assert.AreEqual("运维", management.LastCommand.GroupName);
        Assert.AreEqual("定义", management.LastCommand.Definition);
        CollectionAssert.AreEqual(new[] { "code-review" }, management.LastCommand.SkillKeys.ToArray());
        Assert.AreEqual(0, repo.Rows.Count, "保存成功后删除草稿");
    }

    [TestMethod]
    public async Task FinishAsync_覆盖草稿不完整_抛异常且保留草稿()
    {
        var repo = new FakeDraftRepo();
        repo.Rows.Add(Draft());
        var management = new FakeManagement();
        var svc = Create(repo, new FakeModel(), new FakeCatalog(), management, new FakeWorkspaceLookup());
        var incomplete = new AgentDraftData("只有名字", "", "", "", null, null, null, [], [], []);

        await Assert.ThrowsExactlyAsync<AgentDraftIncompleteException>(() =>
            svc.FinishAsync("u1", "d1", incomplete));

        Assert.AreEqual(1, repo.Rows.Count, "不完整时不能删除草稿");
        Assert.AreEqual(0, management.SaveCalls);
    }

    private sealed class FakeDraftRepo : IManagedAgentDraftRepository
    {
        private readonly object _sync = new();

        public List<DbAgentDraft> Rows { get; } = [];

        public DateTime? ExpiredBefore { get; private set; }

        public Task<DbAgentDraft?> GetAsync(string draftId, string userId)
        {
            lock (_sync)
            {
                return Task.FromResult(
                    Rows.FirstOrDefault(d => d.DraftId == draftId && d.UserId == userId && !d.IsDelete));
            }
        }

        public Task<bool> InsertAsync(DbAgentDraft draft)
        {
            lock (_sync)
            {
                // 真实仓储在插入时回填创建时间，假件同样处理，否则会被 7 天清理误删
                if (draft.CreateTime == default)
                    draft.CreateTime = DateTime.Now;

                Rows.Add(draft);
                return Task.FromResult(true);
            }
        }

        public Task<bool> UpdateAsync(DbAgentDraft draft)
        {
            lock (_sync)
            {
                var index = Rows.FindIndex(d => d.DraftId == draft.DraftId);
                if (index < 0)
                    return Task.FromResult(false);

                Rows[index] = draft;
                return Task.FromResult(true);
            }
        }

        public Task<int> DeleteAsync(string draftId, string userId)
        {
            lock (_sync)
            {
                return Task.FromResult(Rows.RemoveAll(d => d.DraftId == draftId && d.UserId == userId));
            }
        }

        public Task<int> DeleteExpiredAsync(string userId, DateTime before)
        {
            lock (_sync)
            {
                ExpiredBefore = before;
                return Task.FromResult(Rows.RemoveAll(d => d.UserId == userId && d.CreateTime < before));
            }
        }
    }

    private sealed class FakeModel : IAgentDraftModel
    {
        public string Reply { get; set; } = ReplyJson;

        public int Tokens { get; set; }

        public int Calls { get; private set; }

        public IReadOnlyList<AgentDraftMessage> LastMessages { get; private set; } = [];

        public string LastSystemPrompt { get; private set; } = "";

        public Task<AgentDraftCompletion> CompleteAsync(
            string systemPrompt,
            IReadOnlyList<AgentDraftMessage> messages,
            CancellationToken ct = default)
        {
            Calls++;
            LastSystemPrompt = systemPrompt;
            LastMessages = messages.ToList();
            return Task.FromResult(new AgentDraftCompletion(Reply, Tokens));
        }
    }

    /// <summary>
    /// 会卡住直到测试放行的假模型：用来制造「两个请求同时进入模型」的并发窗口。
    /// </summary>
    private sealed class GatedModel(int tokensPerCall) : IAgentDraftModel
    {
        private readonly SemaphoreSlim _gate = new(0);
        private readonly List<IReadOnlyList<AgentDraftMessage>> _prompts = [];
        private int _entered;

        public int Entered => Volatile.Read(ref _entered);

        public IReadOnlyList<IReadOnlyList<AgentDraftMessage>> Prompts
        {
            get
            {
                lock (_prompts)
                    return _prompts.ToList();
            }
        }

        public async Task<AgentDraftCompletion> CompleteAsync(
            string systemPrompt,
            IReadOnlyList<AgentDraftMessage> messages,
            CancellationToken ct = default)
        {
            Interlocked.Increment(ref _entered);
            lock (_prompts)
                _prompts.Add(messages.ToList());

            await _gate.WaitAsync(ct).ConfigureAwait(false);
            return new AgentDraftCompletion(ReplyJson, tokensPerCall);
        }

        public void Release(int count)
        {
            for (var i = 0; i < count; i++)
                _gate.Release();
        }
    }

    private sealed class FakeCatalog : IAgentCatalogService
    {
        public AgentCatalog Catalog { get; set; } = AgentCatalog.Empty;

        public Exception? Failure { get; set; }

        public string? LastRoot { get; private set; }

        public Task<AgentCatalog> GetAsync(string? workspaceRoot, CancellationToken ct = default)
        {
            if (Failure is not null)
                throw Failure;

            LastRoot = workspaceRoot;
            return Task.FromResult(Catalog);
        }
    }

    private sealed class FakeWorkspaceLookup : IAgentWorkspaceLookup
    {
        public IReadOnlyList<AgentWorkspaceRef> Items { get; set; } = [];

        public Task<AgentWorkspaceRef?> GetAsync(string userId, string workspaceId) =>
            Task.FromResult(Items.FirstOrDefault(w => w.WorkspaceId == workspaceId));

        public Task<IReadOnlyList<AgentWorkspaceRef>> ListAsync(string userId) =>
            Task.FromResult(Items);
    }

    private sealed class FakeManagement : IAgentManagementService
    {
        public int SaveCalls { get; private set; }

        public SaveAgentCommand? LastCommand { get; private set; }

        public SaveAgentResult Result { get; set; } = new("agent-1", []);

        public Exception? Failure { get; set; }

        public Task<SaveAgentResult?> SaveAsync(string userId, SaveAgentCommand command)
        {
            SaveCalls++;
            LastCommand = command;
            if (Failure is not null)
                throw Failure;

            return Task.FromResult<SaveAgentResult?>(Result);
        }

        public Task<IReadOnlyList<AgentSummary>> ListAsync(string userId) => throw new NotSupportedException();

        public Task<AgentSummary?> PatchMetaAsync(string userId, string agentId, string name, string? groupName) =>
            throw new NotSupportedException();

        public Task<AgentDetail?> GetDetailAsync(string userId, string agentId) => throw new NotSupportedException();

        public Task<AgentSummary?> GetSummaryAsync(string userId, string agentId) => throw new NotSupportedException();

        public Task<bool> DeleteAsync(string userId, string agentId, bool isAdmin) => throw new NotSupportedException();

        public Task<AgentSummary?> SetPublishedAsync(string userId, string agentId, bool shared, bool isAdmin) =>
            throw new NotSupportedException();

        public Task<CopyAgentResult?> CopyAsync(string userId, string agentId) => throw new NotSupportedException();

        public Task<int> RenameGroupAsync(string userId, string fromGroupName, string toGroupName) =>
            throw new NotSupportedException();
    }
}