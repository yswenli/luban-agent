/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：AgentTodoTruthUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/7
*描述：服务端待办真值单测——锁死 todo.updated 快照解析、快照/done 帧下发口径，
*
*      以及「tool.started 不再改写真值、旧 revision 不覆盖新快照」这两条防倒退判定。
*
*****************************************************************************/

using LuBan.AIAgent.Tools.Todo;

namespace LubanAgent.Tests;

[TestClass]
public class AgentTodoTruthUnitTest
{
    private static readonly JsonSerializerOptions JsonOpts = new(JsonSerializerDefaults.Web);

    [TestMethod]
    public void 快照反序列化_归一化字段并丢弃空内容()
    {
        var snapshot = AgentRunHandle.ReadTodoSnapshot("""
            {"revision":3,"updatedAt":123,"todos":[
              {"id":" t1 ","content":" 查日志 ","status":"DONE","activeForm":" 正在查 "},
              {"id":"t2","content":"补测试","status":"doing"},
              {"id":"t3","content":"   ","status":"pending"}
            ]}
            """);

        Assert.IsNotNull(snapshot);
        Assert.AreEqual(3, snapshot!.Revision);
        Assert.AreEqual(123L, snapshot.UpdatedAt);
        Assert.AreEqual(2, snapshot.Todos.Count);
        Assert.AreEqual("t1", snapshot.Todos[0].Id);
        Assert.AreEqual("查日志", snapshot.Todos[0].Content);
        Assert.AreEqual("completed", snapshot.Todos[0].Status);
        Assert.AreEqual("正在查", snapshot.Todos[0].ActiveForm);
        Assert.AreEqual("in_progress", snapshot.Todos[1].Status);

        Assert.IsNull(AgentRunHandle.ReadTodoSnapshot("not json"));
        Assert.IsNull(AgentRunHandle.ReadTodoSnapshot(null));
    }

    [TestMethod]
    public void done帧携带权威待办与版本号()
    {
        List<AgentRunTodoSnapshot> todos =
        [
            new() { Id = "t1", Content = "甲", Status = "completed" },
            new() { Id = "t2", Content = "乙", Status = "in_progress", ActiveForm = "正在乙" }
        ];

        var frame = AgentSseFrame.ForDone("s1", todos, 123456L, 7);

        Assert.AreEqual(AgentSseEventNames.Done, frame.Name);
        using var doc = JsonDocument.Parse(frame.Data);
        var root = doc.RootElement;
        Assert.AreEqual("s1", root.GetProperty("sessionId").GetString());
        Assert.AreEqual(123456L, root.GetProperty("todoUpdatedAt").GetInt64());
        Assert.AreEqual(7, root.GetProperty("todoRevision").GetInt32());
        var list = root.GetProperty("todos").EnumerateArray().ToList();
        Assert.AreEqual(2, list.Count);
        Assert.AreEqual("t1", list[0].GetProperty("id").GetString());
        Assert.AreEqual("乙", list[1].GetProperty("content").GetString());
        Assert.AreEqual("in_progress", list[1].GetProperty("status").GetString());
    }

    [TestMethod]
    public void done帧空数组同样携带版本号()
    {
        var frame = AgentSseFrame.ForDone("s1", new List<AgentRunTodoSnapshot>(), 123L, 3);

        using var doc = JsonDocument.Parse(frame.Data);
        var root = doc.RootElement;
        Assert.AreEqual(3, root.GetProperty("todoRevision").GetInt32());
        Assert.AreEqual(0, root.GetProperty("todos").GetArrayLength());
    }

    [TestMethod]
    public void done帧无待办时保持原载荷()
    {
        var frame = AgentSseFrame.ForDone("s1");

        using var doc = JsonDocument.Parse(frame.Data);
        Assert.AreEqual(1, doc.RootElement.EnumerateObject().Count());
        Assert.IsFalse(doc.RootElement.TryGetProperty("todos", out _));
    }

    [TestMethod]
    public async Task 快照携带持久化待办与版本号_本轮未写也可下发()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync(
                "u", "s1",
                async (h, ct) =>
                {
                    h.SetInitialTodoSnapshot(new TodoSnapshot
                    {
                        Revision = 2,
                        UpdatedAt = 1700000000123L,
                        Todos = [new TodoItem { Id = "t1", Content = "甲", Status = "completed" }]
                    });
                    await Task.Delay(Timeout.Infinite, ct);
                });

            await WaitUntil(() => handle.TodoTruth is not null);
            var truth = handle.TodoTruth!;
            Assert.AreEqual(2, truth.Revision);
            Assert.AreEqual(1700000000123L, truth.UpdatedAt);
            Assert.AreEqual(1, truth.Todos.Count);
            Assert.AreEqual("t1", truth.Todos[0].Id);
            Assert.AreEqual("completed", truth.Todos[0].Status);

            var attach = handle.Subscribe(null)!;
            var snapshot = JsonSerializer.Deserialize<AgentRunSnapshot>(attach.Pending[0].Data, JsonOpts)!;
            Assert.AreEqual(1, snapshot.Todos!.Count);
            Assert.AreEqual("t1", snapshot.Todos[0].Id);
            Assert.AreEqual("甲", snapshot.Todos[0].Content);
            Assert.AreEqual(1700000000123L, snapshot.TodoUpdatedAt);
            Assert.AreEqual(2, snapshot.TodoRevision);
        }
        finally
        {
            await hub.CancelAndWaitAsync("u", "s1");
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 初始化快照只接受更高版本()
    {
        var ready = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync(
                "u", "s1",
                async (h, ct) =>
                {
                    h.SetInitialTodoSnapshot(new TodoSnapshot
                    {
                        Revision = 2,
                        UpdatedAt = 200L,
                        Todos = [new TodoItem { Id = "t1", Content = "甲", Status = "pending" }]
                    });
                    h.SetInitialTodoSnapshot(new TodoSnapshot
                    {
                        Revision = 1,
                        UpdatedAt = 100L,
                        Todos = [new TodoItem { Id = "t9", Content = "旧", Status = "pending" }]
                    });
                    ready.SetResult(true);
                    await Task.Delay(Timeout.Infinite, ct);
                });

            await ready.Task;
            Assert.AreEqual(2, handle.TodoTruth!.Revision);
            Assert.AreEqual("甲", handle.TodoTruth.Todos[0].Content);
        }
        finally
        {
            await hub.CancelAndWaitAsync("u", "s1");
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task todo_updated帧更新快照并忽略旧版本()
    {
        var ready = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync(
                "u", "s1",
                async (h, ct) =>
                {
                    h.Publish(AgentSseFrame.Create(AgentSseEventNames.TodoUpdated, new
                    {
                        revision = 2,
                        updatedAt = 200L,
                        todos = new[] { new { id = "t1", content = "甲", status = "completed" } }
                    }));
                    h.Publish(AgentSseFrame.Create(AgentSseEventNames.TodoUpdated, new
                    {
                        revision = 1,
                        updatedAt = 100L,
                        todos = new[] { new { id = "t9", content = "旧", status = "pending" } }
                    }));
                    ready.SetResult(true);
                    await Task.Delay(Timeout.Infinite, ct);
                });

            await ready.Task;
            var truth = handle.TodoTruth!;
            Assert.AreEqual(2, truth.Revision);
            Assert.AreEqual(1, truth.Todos.Count);
            Assert.AreEqual("甲", truth.Todos[0].Content);
            Assert.AreEqual("completed", truth.Todos[0].Status);
            Assert.AreEqual(200L, truth.UpdatedAt);
        }
        finally
        {
            await hub.CancelAndWaitAsync("u", "s1");
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task todo_updated帧空数组可清空清单()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync(
                "u", "s1",
                async (h, ct) =>
                {
                    h.SetInitialTodoSnapshot(new TodoSnapshot
                    {
                        Revision = 1,
                        UpdatedAt = 100L,
                        Todos = [new TodoItem { Id = "t1", Content = "甲", Status = "pending" }]
                    });
                    h.Publish(AgentSseFrame.Create(AgentSseEventNames.TodoUpdated, new
                    {
                        revision = 2,
                        updatedAt = 200L,
                        todos = Array.Empty<object>()
                    }));
                    await Task.Delay(Timeout.Infinite, ct);
                });

            await WaitUntil(() => handle.TodoTruth?.Revision == 2);
            Assert.AreEqual(0, handle.TodoTruth!.Todos.Count);
        }
        finally
        {
            await hub.CancelAndWaitAsync("u", "s1");
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task tool_started参数不再改写权威清单()
    {
        var ready = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync(
                "u", "s1",
                async (h, ct) =>
                {
                    h.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolStarted, new
                    {
                        callId = "c1", name = "TodoWrite",
                        arguments = """{"todos":[{"content":"甲","status":"pending"}]}""",
                        llmRound = 1, at = 100L
                    }));
                    ready.SetResult(true);
                    await Task.Delay(Timeout.Infinite, ct);
                });

            await ready.Task;
            Assert.IsNull(handle.TodoTruth, "tool.started 只应隐藏卡片，不得从参数改写权威清单");
        }
        finally
        {
            await hub.CancelAndWaitAsync("u", "s1");
            await hub.DisposeAsync();
        }
    }

    private static AgentRunHub NewHub()
    {
        var root = new DiContainer()
            .AddSingleton<IAgentHost>(new StubHost())
            .Build(validateScopes: false, validateOnBuild: false);
        return new AgentRunHub(
            _ => root.CreateScope(),
            new AgentRunHubOptions
            {
                BacklogCapacity = 16,
                SubscriberCapacity = 4,
                PreemptTimeout = TimeSpan.FromSeconds(10),
                ShutdownTimeout = TimeSpan.FromSeconds(10)
            });
    }

    private static async Task WaitUntil(Func<bool> predicate)
    {
        for (var i = 0; i < 100 && !predicate(); i++)
        {
            await Task.Delay(20);
        }
        Assert.IsTrue(predicate());
    }

    private sealed class StubHost : IAgentHost
    {
        public bool IsInitialized => false;
        public DiContainer Services => null!;
        public string? CurrentSessionId => null;
        public Task InitializeAsync(string sessionId, CancellationToken ct = default, AgentBuildOverrides? overrides = null)
            => Task.CompletedTask;
        public void Reset(string? sessionId = null) { }
        public IAsyncEnumerable<AgentStreamEvent> RunStreamingAsync(AgentRunRequest request, CancellationToken ct = default)
            => throw new NotSupportedException();
    }
}
