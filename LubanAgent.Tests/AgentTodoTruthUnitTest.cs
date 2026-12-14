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
*描述：服务端待办真值单测——锁死 TodoWrite 参数解析、快照与 done 帧下发口径，
*
*      以及「脏参数不覆盖、空数组明确清空」这两条防误清判定。
*
*****************************************************************************/

using System.Text.Json;

namespace LubanAgent.Tests;

[TestClass]
public class AgentTodoTruthUnitTest
{
    private static readonly JsonSerializerOptions JsonOpts = new(JsonSerializerDefaults.Web);

    [TestMethod]
    public void 解析包裹式参数_归一化状态()
    {
        var args = """{"todos":[{"content":" 查日志 ","status":"DONE","activeForm":" 正在查 "},{"content":"补测试","status":"doing"}]}""";

        var result = AgentRunHandle.ParseTodoArguments(args);

        Assert.IsNotNull(result);
        Assert.AreEqual(2, result.Count);
        Assert.AreEqual("查日志", result[0].Content);
        Assert.AreEqual("completed", result[0].Status);
        Assert.AreEqual("正在查", result[0].ActiveForm);
        Assert.AreEqual("in_progress", result[1].Status);
    }

    [TestMethod]
    public void 解析裸数组参数()
    {
        var result = AgentRunHandle.ParseTodoArguments("""[{"content":"甲","status":"pending"}]""");

        Assert.IsNotNull(result);
        Assert.AreEqual(1, result.Count);
        Assert.AreEqual("pending", result[0].Status);
    }

    [TestMethod]
    public void 空数组表示清空_脏参数保留旧值()
    {
        var cleared = AgentRunHandle.ParseTodoArguments("""{"todos":[]}""");
        Assert.IsNotNull(cleared);
        Assert.AreEqual(0, cleared.Count);

        Assert.IsNull(AgentRunHandle.ParseTodoArguments("not json"));
        Assert.IsNull(AgentRunHandle.ParseTodoArguments("""{"todos":"oops"}"""));
    }

    [TestMethod]
    public void done帧携带权威待办与更新时间()
    {
        List<AgentRunTodoSnapshot> todos =
        [
            new() { Content = "甲", Status = "completed" },
            new() { Content = "乙", Status = "in_progress", ActiveForm = "正在乙" }
        ];

        var frame = AgentSseFrame.ForDone("s1", todos, 123456L);

        Assert.AreEqual(AgentSseEventNames.Done, frame.Name);
        using var doc = JsonDocument.Parse(frame.Data);
        var root = doc.RootElement;
        Assert.AreEqual("s1", root.GetProperty("sessionId").GetString());
        Assert.AreEqual(123456L, root.GetProperty("todoUpdatedAt").GetInt64());
        var list = root.GetProperty("todos").EnumerateArray().ToList();
        Assert.AreEqual(2, list.Count);
        Assert.AreEqual("乙", list[1].GetProperty("content").GetString());
        Assert.AreEqual("in_progress", list[1].GetProperty("status").GetString());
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
    public async Task 快照携带权威待办与更新时间()
    {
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
                        arguments = """{"todos":[{"content":"甲","status":"completed"}]}""",
                        llmRound = 1, at = 1700000000123L
                    }));
                    await Task.Delay(Timeout.Infinite, ct);
                });

            await WaitUntil(() => handle.TodoTruth.Todos is not null);
            var (todos, updatedAt) = handle.TodoTruth;
            Assert.AreEqual(1, todos!.Count);
            Assert.AreEqual("completed", todos[0].Status);
            Assert.AreEqual(1700000000123L, updatedAt);

            var attach = handle.Subscribe(null)!;
            var snapshot = JsonSerializer.Deserialize<AgentRunSnapshot>(attach.Pending[0].Data, JsonOpts)!;
            Assert.AreEqual(1, snapshot.Todos!.Count);
            Assert.AreEqual("甲", snapshot.Todos[0].Content);
            Assert.AreEqual(1700000000123L, snapshot.TodoUpdatedAt);
        }
        finally
        {
            await hub.CancelAndWaitAsync("u", "s1");
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 非待办工具不改写权威清单()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync(
                "u", "s1",
                async (h, ct) =>
                {
                    h.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolStarted, new
                    {
                        callId = "c0", name = "TodoWrite",
                        arguments = """{"todos":[{"content":"甲","status":"pending"}]}""",
                        llmRound = 1, at = 100L
                    }));
                    h.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolStarted, new
                    {
                        callId = "c1", name = "ReadFile",
                        arguments = """{"path":"a.txt"}""",
                        llmRound = 2, at = 200L
                    }));
                    await Task.Delay(Timeout.Infinite, ct);
                });

            await WaitUntil(() => handle.TodoTruth.UpdatedAt == 100L);
            var (todos, updatedAt) = handle.TodoTruth;
            Assert.AreEqual(1, todos!.Count);
            Assert.AreEqual("甲", todos[0].Content);
            Assert.AreEqual(100L, updatedAt);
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
