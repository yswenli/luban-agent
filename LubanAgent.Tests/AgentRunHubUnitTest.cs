/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：AgentRunHubUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/11
*描述：轮次中心单测——锁死 seq 分配、快照累积、环形缓冲滑窗、慢订阅者摘除、
*
*      终态收尾、同会话抢占、按 runId 精确取消这几条判定。
*      这些判定靠手动冒烟看不出来：一旦 seq 或缓冲窗口错位，重连就会静默丢帧或重复正文。
*
*****************************************************************************/

namespace LubanAgent.Tests;

[TestClass]
public class AgentRunHubUnitTest
{
    private static readonly JsonSerializerOptions JsonOpts = new(JsonSerializerDefaults.Web);

    /// <summary>只当透传句柄用的宿主桩：hub 不调用其对话能力。</summary>
    private sealed class FakeAgentHost : IAgentHost
    {
        public bool IsInitialized => false;

        public DiContainer Services => null!;

        public string? CurrentSessionId => null;

        public Task InitializeAsync(string sessionId, CancellationToken ct = default, AgentBuildOverrides? overrides = null)
            => Task.CompletedTask;

        public void Reset(string? sessionId = null)
        {
        }

        public IAsyncEnumerable<AgentStreamEvent> RunStreamingAsync(AgentRunRequest request, CancellationToken ct = default)
            => throw new NotSupportedException();
    }

    private static AgentRunHub NewHub(
        int backlog = 16,
        int subscriber = 4,
        int backlogMaxBytes = 8 * 1024 * 1024,
        TimeSpan? preemptTimeout = null,
        TimeSpan? shutdownTimeout = null,
        IInterruptedMessageStore? store = null,
        LubanAgentCore.Configuration.TokenBudgetOptions? budget = null,
        LuBan.AIAgent.Hosting.TurnMetrics? frameworkMetrics = null,
        LuBan.AIAgent.Sessions.ISubAgentUsageQuery? subAgentUsageQuery = null)
    {
        var services = new DiContainer().AddSingleton<IAgentHost>(new FakeAgentHost());
        if (store is not null)
        {
            services.AddSingleton(store);
        }

        if (budget is not null)
        {
            services.AddSingleton(budget);
        }

        if (frameworkMetrics is not null)
        {
            services.AddSingleton(frameworkMetrics);
        }

        if (subAgentUsageQuery is not null)
        {
            services.AddSingleton(subAgentUsageQuery);
        }

        var root = services.Build(validateScopes: false, validateOnBuild: false);

        // 作用域由 hub 在轮次收尾时释放；测试里不另行断言释放动作，只断言行为
        return new AgentRunHub(
            _ => root.CreateScope(),
            new AgentRunHubOptions
            {
                BacklogCapacity = backlog,
                BacklogMaxBytes = backlogMaxBytes,
                SubscriberCapacity = subscriber,
                PreemptTimeout = preemptTimeout ?? TimeSpan.FromSeconds(10),
                ShutdownTimeout = shutdownTimeout ?? TimeSpan.FromSeconds(10)
            });
    }

    /// <summary>记录中断兜底落库的桩。</summary>
    private sealed class FakeInterruptedStore : IInterruptedMessageStore
    {
        public string? UserText { get; private set; }

        public string? Content { get; private set; }

        public string? Thinking { get; private set; }

        public string? Segments { get; private set; }

        public int? DurationMs { get; private set; }

        public int? Tokens { get; private set; }

        public LuBan.AIAgent.Sessions.TurnUsageDetails? Usage { get; private set; }

        public InterruptMeta? Interrupt { get; private set; }

        public string? ToolCalls { get; private set; }

        public int InterruptedCalls { get; private set; }

        public Task SaveUserMessageAsync(string sessionId, string content)
        {
            UserText = content;
            return Task.CompletedTask;
        }

        public Task SaveInterruptedMessageAsync(
            string sessionId,
            string content,
            string? thinking,
            string? segments,
            int? durationMs,
            int? tokens,
            LuBan.AIAgent.Sessions.TurnUsageDetails? usage = null,
            InterruptMeta? interrupt = null,
            string? toolCalls = null)
        {
            InterruptedCalls++;
            Content = content;
            Thinking = thinking;
            Segments = segments;
            DurationMs = durationMs;
            Tokens = tokens;
            Usage = usage;
            Interrupt = interrupt;
            ToolCalls = toolCalls;
            return Task.CompletedTask;
        }
    }

    /// <summary>构造一帧与轮次语义无关的占位帧（快照累积时被忽略，只用于验序号与缓冲）。</summary>
    private static AgentSseFrame Frame(string tag) => new("test.frame", $"{{\"tag\":\"{tag}\"}}");

    /// <summary>取占位帧的标签。</summary>
    private static string Tag(AgentSseFrame frame)
        => JsonDocument.Parse(frame.Data).RootElement.GetProperty("tag").GetString()!;

    private static AgentSseFrame TextDelta(string delta)
        => AgentSseFrame.Create(AgentSseEventNames.TextDelta, new { delta, llmRound = 1 });

    private static AgentSseFrame ThinkDelta(string delta)
        => AgentSseFrame.Create(AgentSseEventNames.ThinkDelta, new { delta, llmRound = 1 });

    private static AgentRunSnapshot ReadSnapshot(AgentRunAttachResult result)
    {
        Assert.AreEqual(AgentSseEventNames.RunSnapshot, result.Pending[0].Name);
        return JsonSerializer.Deserialize<AgentRunSnapshot>(result.Pending[0].Data, JsonOpts)!;
    }

    /// <summary>挂住不返回的对话体，用于让轮次保持运行中。</summary>
    private static Task HangAsync(AgentRunHandle _, CancellationToken ct) => Task.Delay(Timeout.Infinite, ct);

    [TestMethod]
    public async Task 轮次体全程处于会话作用域_用于消除scope缺口()
    {
        var hub = NewHub();
        try
        {
            string? seenSession = null;
            var seenMetrics = false;
            var handle = await hub.StartAsync("u", "s-scope", (_, _) =>
            {
                seenSession = LubanAgentCore.Infrastructure.TokenBudgetScope.SessionId;
                seenMetrics = LubanAgentCore.Infrastructure.TokenBudgetScope.TurnMetrics is not null;
                return Task.CompletedTask;
            });

            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));
            Assert.AreEqual("s-scope", seenSession, "轮次体必须在会话作用域内运行");
            Assert.IsTrue(seenMetrics, "轮次体必须持有回合计量实例");
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 续帧自带序号_可直接作为fromSeq()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            handle.Publish(Frame("t1"));
            handle.Publish(Frame("t2"));

            var replay = handle.Subscribe(1);
            Assert.IsNotNull(replay);
            Assert.AreEqual(1, replay.Pending.Count);
            Assert.AreEqual(2, replay.Pending[0].Seq);
            // id 行随帧下发：前端记录到的就是重连时要回传的 fromSeq
            StringAssert.StartsWith(replay.Pending[0].ToText(), "id: 2\n");

            // 快照帧也带同一序号，刷新后可直接用它续传
            var snapshot = handle.Subscribe(null);
            Assert.IsNotNull(snapshot);
            Assert.AreEqual(2, snapshot.Pending[0].Seq);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 帧按序分配seq并进入缓冲()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            handle.Publish(Frame("t1"));
            handle.Publish(Frame("t2"));
            handle.Publish(Frame("t3"));

            var snapshotAttach = handle.Subscribe(null);
            Assert.IsNotNull(snapshotAttach);
            var snapshot = ReadSnapshot(snapshotAttach);
            Assert.AreEqual(3, snapshot.Seq);
            // 快照本身就是全量，其后不应再补发窗口内的旧帧
            Assert.AreEqual(1, snapshotAttach.Pending.Count);

            var replay = handle.Subscribe(0);
            Assert.IsNotNull(replay);
            CollectionAssert.AreEqual(
                new[] { "t1", "t2", "t3" },
                replay.Pending.Select(Tag).ToArray());
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 空帧不进序列()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            handle.Publish(null);

            var attach = handle.Subscribe(null);
            Assert.IsNotNull(attach);
            Assert.AreEqual(0, ReadSnapshot(attach).Seq);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 快照累积正文思考与工具()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            handle.Publish(AgentSseFrame.ForSession("s1", created: false, runId: handle.RunId));
            handle.Publish(TextDelta("ab"));
            handle.Publish(TextDelta("cd"));
            handle.Publish(ThinkDelta("想"));
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolStarted, new
            {
                callId = "c1",
                name = "file_read",
                arguments = "{\"path\":\"a.txt\"}",
                llmRound = 1
            }));
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolCompleted, new
            {
                callId = "c1",
                resultSummary = "ok",
                llmRound = 1
            }));
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolStarted, new
            {
                callId = "c2",
                name = "shell",
                arguments = "{\"cmd\":\"dir\"}",
                llmRound = 1
            }));
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolFailed, new
            {
                callId = "c2",
                error = "退出码 1",
                llmRound = 1
            }));

            var attach = handle.Subscribe(null);
            Assert.IsNotNull(attach);
            var snapshot = ReadSnapshot(attach);

            Assert.AreEqual("abcd", snapshot.Text);
            Assert.AreEqual("想", snapshot.Thinking);
            Assert.AreEqual(2, snapshot.Tools.Count);

            var done = snapshot.Tools.Single(x => x.CallId == "c1");
            Assert.AreEqual("file_read", done.Name);
            Assert.AreEqual("done", done.Status);
            Assert.AreEqual("ok", done.ResultSummary);
            Assert.IsNull(done.Error);
            Assert.AreEqual("{\"path\":\"a.txt\"}", done.Arguments);

            var failed = snapshot.Tools.Single(x => x.CallId == "c2");
            Assert.AreEqual("failed", failed.Status);
            Assert.AreEqual("退出码 1", failed.Error);
            Assert.IsNull(failed.ResultSummary);

            // 有序段落：正文 → 思考 → 工具 c1 → 工具 c2，顺序与发布一致
            Assert.AreEqual(4, snapshot.Segments.Count);
            CollectionAssert.AreEqual(
                new[] { "text", "thinking", "tool", "tool" },
                snapshot.Segments.Select(x => x.Kind).ToArray());
            Assert.AreEqual("abcd", snapshot.Segments[0].Text);
            Assert.AreEqual("想", snapshot.Segments[1].Text);
            Assert.AreEqual("c1", snapshot.Segments[2].Tool?.CallId);
            Assert.AreEqual("done", snapshot.Segments[2].Tool?.Status);
            Assert.AreEqual("c2", snapshot.Segments[3].Tool?.CallId);
            Assert.AreEqual("failed", snapshot.Segments[3].Tool?.Status);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 快照回带本轮用户提问_供刷新后重建用户气泡()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            handle.SetUserPrompt("给图文管理加自动推送字段");
            handle.Publish(TextDelta("先看代码"));

            var attach = handle.Subscribe(null);
            Assert.IsNotNull(attach);
            var snapshot = ReadSnapshot(attach);

            // 提问在发送时就落库，快照里的提问是兜底（落库失败或写库与快照之间刷新）
            Assert.AreEqual("给图文管理加自动推送字段", snapshot.UserPrompt);
            Assert.AreEqual("先看代码", snapshot.Text);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 未设置用户提问时快照不带提问()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            var attach = handle.Subscribe(null);
            Assert.IsNotNull(attach);
            Assert.AreEqual(string.Empty, ReadSnapshot(attach).UserPrompt);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 快照按帧时间戳记录思考段与工具耗时()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            const long t0 = 1_750_000_000_000L;
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ThinkDelta, new { delta = "想", llmRound = 1, at = t0 }));
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ThinkDelta, new { delta = "再想", llmRound = 1, at = t0 + 4_000 }));
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolStarted, new
            {
                callId = "c1",
                name = "shell",
                arguments = "{}",
                llmRound = 1,
                at = t0 + 10_000
            }));
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolCompleted, new
            {
                callId = "c1",
                resultSummary = "ok",
                llmRound = 1,
                at = t0 + 12_500
            }));

            var attach = handle.Subscribe(null);
            Assert.IsNotNull(attach);
            var snapshot = ReadSnapshot(attach);

            // 思考段耗时 = 首帧到末帧；工具耗时 = started → completed
            Assert.AreEqual(2, snapshot.Segments.Count);
            Assert.AreEqual(4_000, snapshot.Segments[0].DurationMs);
            Assert.AreEqual(t0, snapshot.Segments[0].StartedAtMs);
            Assert.AreEqual(2_500, snapshot.Segments[1].Tool?.DurationMs);
            Assert.AreEqual(t0 + 10_000, snapshot.Segments[1].Tool?.StartedAtMs);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 快照保留未落定的思考与工具起点()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            const long t0 = 1_750_000_000_000L;

            // 思考还在进行：重连后前端要能接着算，所以起点必须随快照下发
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ThinkDelta, new { delta = "想", llmRound = 1, at = t0 }));
            var runningSnapshot = ReadSnapshot(handle.Subscribe(null)!);
            Assert.IsNull(runningSnapshot.Segments[0].DurationMs);
            Assert.AreEqual(t0, runningSnapshot.Segments[0].StartedAtMs);

            // 工具开始、尚未结束：思考区间到此落定（口径为首帧到末帧），工具只给起点不给耗时
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ThinkDelta, new { delta = "再想", llmRound = 1, at = t0 + 2_000 }));
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolStarted, new
            {
                callId = "c1",
                name = "shell",
                arguments = "{}",
                llmRound = 1,
                at = t0 + 5_000
            }));
            var toolRunning = ReadSnapshot(handle.Subscribe(null)!);
            Assert.AreEqual(2_000, toolRunning.Segments[0].DurationMs);
            Assert.IsNull(toolRunning.Segments[1].Tool?.DurationMs);
            Assert.AreEqual(t0 + 5_000, toolRunning.Segments[1].Tool?.StartedAtMs);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 快照累积notice与确认()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolConfirm, new
            {
                confirmationId = "cf1",
                toolName = "shell",
                arguments = "{\"cmd\":\"del x\"}",
                timeoutSeconds = 60
            }));

            var confirmAttach = handle.Subscribe(null);
            Assert.IsNotNull(confirmAttach);
            var pending = ReadSnapshot(confirmAttach).PendingConfirmation;
            Assert.IsNotNull(pending);
            Assert.AreEqual("cf1", pending.ConfirmationId);
            Assert.AreEqual("shell", pending.ToolName);
            Assert.AreEqual(60, pending.TimeoutSeconds);
            // 过期时刻由服务端算好下发，前端按剩余时间倒数而不是从满值重来
            Assert.IsTrue(pending.ExpiresAt > DateTimeOffset.UtcNow.AddSeconds(50));

            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolDenied, new
            {
                toolName = "shell",
                arguments = "{\"cmd\":\"del x\"}"
            }));
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.AttachmentAdded, new
            {
                fileName = "a.txt",
                mediaType = "text/plain",
                fileSize = 3L,
                source = "ui"
            }));

            var attach = handle.Subscribe(null);
            Assert.IsNotNull(attach);
            var snapshot = ReadSnapshot(attach);
            Assert.AreEqual(2, snapshot.Notices.Count);
            CollectionAssert.AreEqual(
                new[] { AgentSseEventNames.ToolDenied, AgentSseEventNames.AttachmentAdded },
                snapshot.Notices.Select(x => x.Event).ToArray());
            Assert.AreEqual(1, snapshot.AttachmentsAdded);
            Assert.IsNull(snapshot.PendingConfirmation);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 快照累积待回答提问()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolQuestion, new
            {
                questionId = "q-1",
                timeoutSeconds = 120,
                questions = new object[]
                {
                    new
                    {
                        question = "选哪个数据库？",
                        header = "数据库",
                        multiSelect = false,
                        options = new object[]
                        {
                            new { label = "PostgreSQL", description = "关系型" },
                            new { label = "SQLite" }
                        }
                    }
                }
            }));

            var attach = handle.Subscribe(null);
            Assert.IsNotNull(attach);
            var pending = ReadSnapshot(attach).PendingQuestion;
            Assert.IsNotNull(pending);
            Assert.AreEqual("q-1", pending.QuestionId);
            Assert.AreEqual(120, pending.TimeoutSeconds);
            StringAssert.Contains(pending.QuestionsJson, "选哪个数据库？");
            Assert.IsNull(pending.Origin, "主智能体提问不带来源");
            // 过期时刻由服务端算好下发，前端按剩余时间倒数
            Assert.IsTrue(pending.ExpiresAt > DateTimeOffset.UtcNow.AddSeconds(100));

            // 工具被拒/取消：待回答提问随时间线作废，重连后不应再弹
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolDenied, new
            {
                toolName = "AskUserQuestion",
                arguments = "{}"
            }));

            var after = handle.Subscribe(null);
            Assert.IsNotNull(after);
            Assert.IsNull(ReadSnapshot(after).PendingQuestion);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 提问帧带callId时快照按帧取值_缺省退回运行中提问工具()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            // 新服务端：帧里显式带 callId，快照原样保留
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolQuestion, new
            {
                questionId = "q-frame",
                callId = "call-from-frame",
                timeoutSeconds = 60,
                questions = new object[]
                {
                    new { question = "选哪个？", options = new object[] { new { label = "A" }, new { label = "B" } } }
                }
            }));

            var withCallId = ReadSnapshot(handle.Subscribe(null)!).PendingQuestion;
            Assert.IsNotNull(withCallId);
            Assert.AreEqual("q-frame", withCallId.QuestionId);
            Assert.AreEqual("call-from-frame", withCallId.CallId);

            // 旧服务端：帧里没有 callId，沿用时间线上最近一次运行中的提问工具调用
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolStarted, new
            {
                callId = "call-timeline",
                name = "AskUserQuestion",
                arguments = "{}"
            }));
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolQuestion, new
            {
                questionId = "q-legacy",
                timeoutSeconds = 60,
                questions = new object[]
                {
                    new { question = "再选？", options = new object[] { new { label = "A" }, new { label = "B" } } }
                }
            }));

            var snapshot = ReadSnapshot(handle.Subscribe(null)!);
            var legacy = snapshot.PendingQuestions.FirstOrDefault(q => q.QuestionId == "q-legacy");
            Assert.IsNotNull(legacy);
            Assert.AreEqual("call-timeline", legacy.CallId);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 永久等待的确认与提问_快照ExpiresAt为空且不过期()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolConfirm, new
            {
                confirmationId = "cf-perm",
                toolName = "RunShellAsync",
                arguments = "{\"command\":\"rm /etc/hosts\"}",
                timeoutSeconds = 0,
                alert = new { reason = "写入系统目录 /etc" }
            }));
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolQuestion, new
            {
                questionId = "q-perm",
                timeoutSeconds = 0,
                questions = new object[]
                {
                    new
                    {
                        question = "继续吗？",
                        options = new object[] { new { label = "继续" }, new { label = "停止" } }
                    }
                }
            }));

            var attach = handle.Subscribe(null);
            Assert.IsNotNull(attach);
            var snapshot = ReadSnapshot(attach);

            var confirm = snapshot.PendingConfirmation;
            Assert.IsNotNull(confirm);
            Assert.AreEqual(0, confirm.TimeoutSeconds);
            Assert.IsNull(confirm.ExpiresAt, "timeoutSeconds=0 表示永久等待，快照不应给出过期时刻");
            Assert.IsNotNull(confirm.Alert);
            Assert.AreEqual("写入系统目录 /etc", confirm.Alert.Reason);

            var question = snapshot.PendingQuestion;
            Assert.IsNotNull(question, "永久等待的提问不应被过期过滤");
            Assert.AreEqual(0, question.TimeoutSeconds);
            Assert.IsNull(question.ExpiresAt);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 提问工具完成后快照不再带回旧提问()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolStarted, new
            {
                callId = "call-q",
                name = "AskUserQuestion",
                arguments = "{}"
            }));
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolQuestion, new
            {
                questionId = "q-1",
                timeoutSeconds = 120,
                questions = new object[]
                {
                    new
                    {
                        question = "选哪个？",
                        options = new object[] { new { label = "A" }, new { label = "B" } }
                    }
                }
            }));

            var pendingAttach = handle.Subscribe(null);
            Assert.IsNotNull(pendingAttach);
            Assert.IsNotNull(ReadSnapshot(pendingAttach).PendingQuestion);

            // 用户已作答：提问工具随即完成，刷新后不应再弹已答过的旧问题
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolCompleted, new
            {
                callId = "call-q",
                resultSummary = "answered"
            }));

            var after = handle.Subscribe(null);
            Assert.IsNotNull(after);
            Assert.IsNull(ReadSnapshot(after).PendingQuestion);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 其它工具完成不清除待回答提问()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolStarted, new
            {
                callId = "call-q",
                name = "AskUserQuestion",
                arguments = "{}"
            }));
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolQuestion, new
            {
                questionId = "q-1",
                timeoutSeconds = 120,
                questions = new object[]
                {
                    new
                    {
                        question = "选哪个？",
                        options = new object[] { new { label = "A" }, new { label = "B" } }
                    }
                }
            }));

            // 并行编排里另一个节点的工具收尾：不能误当作提问已结束
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolStarted, new
            {
                callId = "call-other",
                name = "RunShellAsync",
                arguments = "{}"
            }));
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolCompleted, new
            {
                callId = "call-other",
                resultSummary = "ok"
            }));

            var after = handle.Subscribe(null);
            Assert.IsNotNull(after);
            Assert.IsNotNull(ReadSnapshot(after).PendingQuestion, "提问仍在等用户作答，其它工具收尾不应清掉它");
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 子智能体提问作答后清空快照待答提问()
    {
        // 编排子智能体发起的提问不在父轮次工具卡里，tool.completed 永远匹配不到 callId；
        // 作答收尾必须由宿主显式清理，否则同一轮内刷新会把已答过的问题弹回来
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolQuestion, new
            {
                questionId = "q-1",
                timeoutSeconds = 120,
                questions = new object[]
                {
                    new
                    {
                        question = "选哪个？",
                        options = new object[] { new { label = "A" }, new { label = "B" } }
                    }
                }
            }));

            var before = handle.Subscribe(null);
            Assert.IsNotNull(before);
            Assert.IsNotNull(ReadSnapshot(before).PendingQuestion);

            // 标识不匹配：不能误清别的提问
            Assert.IsFalse(handle.ClearPendingQuestion("q-other"));
            var kept = handle.Subscribe(null);
            Assert.IsNotNull(kept);
            Assert.IsNotNull(ReadSnapshot(kept).PendingQuestion);

            Assert.IsTrue(handle.ClearPendingQuestion("q-1"));
            var after = handle.Subscribe(null);
            Assert.IsNotNull(after);
            Assert.IsNull(ReadSnapshot(after).PendingQuestion);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 过期提问不再进入快照()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            // 截止时刻已过：即使没人作答，重连也不该再弹出来陪跑到下一轮
            // （timeoutSeconds=0 现表示永久等待，这里给 1 秒让它自然过期）
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolQuestion, new
            {
                questionId = "q-1",
                timeoutSeconds = 1,
                questions = new object[]
                {
                    new
                    {
                        question = "选哪个？",
                        options = new object[] { new { label = "A" }, new { label = "B" } }
                    }
                }
            }));
            await Task.Delay(1200);

            var attach = handle.Subscribe(null);
            Assert.IsNotNull(attach);
            Assert.IsNull(ReadSnapshot(attach).PendingQuestion);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 用户已作答的提问立即出队并向其它页面广播关闭()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolQuestion, new
            {
                questionId = "q1",
                timeoutSeconds = 0,
                questions = new object[]
                {
                    new
                    {
                        question = "选哪个？",
                        options = new object[] { new { label = "A" }, new { label = "B" } }
                    }
                }
            }));

            var attach = handle.Subscribe(null);
            Assert.IsNotNull(attach);
            var before = ReadSnapshot(attach);
            Assert.AreEqual(1, before.PendingQuestions.Count);

            var live = handle.Subscribe(before.Seq);
            Assert.IsNotNull(live);

            // 用户作答/跳过：立即出队，并广播关闭帧让别的窗口收起同一弹窗
            Assert.IsTrue(handle.ResolvePendingQuestion("q1"));
            var frame = await live.Subscription.Reader.ReadAsync().AsTask()
                .WaitAsync(TimeSpan.FromSeconds(5));
            Assert.AreEqual(AgentSseEventNames.ToolQuestionResolved, frame.Name);
            StringAssert.Contains(frame.Data, "q1");

            var reattach = handle.Subscribe(null);
            Assert.IsNotNull(reattach);
            var after = ReadSnapshot(reattach);
            Assert.AreEqual(0, after.PendingQuestions.Count);
            Assert.IsNull(after.PendingQuestion);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 过期确认不再进入快照()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            // 子智能体超时按拒绝收尾，但它的工具收尾帧不回到父轮次：不按截止时刻过滤，
            // 刷新回来的页面还会弹出已经失效的框（点下去只会拿到 404）
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolConfirm, new
            {
                confirmationId = "cf-1",
                toolName = "shell",
                arguments = "{}",
                timeoutSeconds = 1
            }));
            await Task.Delay(1200);

            var attach = handle.Subscribe(null);
            Assert.IsNotNull(attach);
            var snapshot = ReadSnapshot(attach);
            Assert.AreEqual(0, snapshot.PendingConfirmations.Count);
            Assert.IsNull(snapshot.PendingConfirmation);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 用户已处理的确认立即出队并向其它页面广播关闭()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolConfirm, new
            {
                confirmationId = "cf1",
                callId = "call-1",
                toolName = "shell",
                arguments = "{}",
                timeoutSeconds = 0
            }));

            // 页面刷新接上：快照里该确认还在等（这是弹框的唯一来源）
            var attach = handle.Subscribe(null);
            Assert.IsNotNull(attach);
            var before = ReadSnapshot(attach);
            Assert.AreEqual(1, before.PendingConfirmations.Count);

            // 另一端已连着的页面：从当前序号往后收实时帧
            var live = handle.Subscribe(before.Seq);
            Assert.IsNotNull(live);

            // 用户点了「允许」：立即出队，并广播关闭帧让别人那边的弹窗一起收起
            Assert.IsTrue(handle.ResolvePendingConfirmation("cf1"));
            var frame = await live.Subscription.Reader.ReadAsync().AsTask()
                .WaitAsync(TimeSpan.FromSeconds(5));
            Assert.AreEqual(AgentSseEventNames.ToolConfirmResolved, frame.Name);
            StringAssert.Contains(frame.Data, "cf1");

            var reattach = handle.Subscribe(null);
            Assert.IsNotNull(reattach);
            var after = ReadSnapshot(reattach);
            Assert.AreEqual(0, after.PendingConfirmations.Count);
            Assert.IsNull(after.PendingConfirmation);

            // 没走确认接口（CLI / A2A 直接解析）也不留残留：工具收尾时按 callId 兜底出队
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolConfirm, new
            {
                confirmationId = "cf2",
                callId = "call-2",
                toolName = "write",
                arguments = "{}",
                timeoutSeconds = 0
            }));
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolCompleted, new
            {
                callId = "call-2",
                resultSummary = "ok"
            }));

            var finished = handle.Subscribe(null);
            Assert.IsNotNull(finished);
            Assert.AreEqual(0, ReadSnapshot(finished).PendingConfirmations.Count);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 压缩提示进入快照通知()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ContextCompacted, new
            {
                phase = ContextCompactionPhases.Done,
                trigger = ContextCompactTriggers.Preflight,
                archivedCount = 3,
                keptCount = 2,
                estimatedTokens = 1200,
                budget = 8000,
                message = "📦 上下文已压缩"
            }));

            // 重连/刷新后压缩标记必须由快照回放，不能只活在实时流里
            var attach = handle.Subscribe(null);
            Assert.IsNotNull(attach);
            var snapshot = ReadSnapshot(attach);
            Assert.AreEqual(1, snapshot.Notices.Count);
            Assert.AreEqual(AgentSseEventNames.ContextCompacted, snapshot.Notices[0].Event);
            StringAssert.Contains(snapshot.Notices[0].Data, "上下文已压缩");
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 子智能体活动进入快照并合并连续文本()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.SubAgentActivity, new
            {
                callId = "call-task",
                kind = "Thinking",
                content = "先看 ",
                at = 1000L
            }));
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.SubAgentActivity, new
            {
                callId = "call-task",
                kind = "Thinking",
                content = "目录结构",
                at = 1001L
            }));
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.SubAgentActivity, new
            {
                callId = "call-task",
                kind = "ToolCall",
                toolName = "Grep",
                activityCallId = "inner-1",
                content = "pattern=x",
                at = 1002L
            }));

            // 重连/刷新后仍在跑的子智能体要能看到已有活动：快照必须带上，且连续思考合并成一条
            var attach = handle.Subscribe(null);
            Assert.IsNotNull(attach);
            var snapshot = ReadSnapshot(attach);
            Assert.AreEqual(2, snapshot.SubAgentActivities.Count);
            Assert.AreEqual("call-task", snapshot.SubAgentActivities[0].CallId);
            Assert.AreEqual("Thinking", snapshot.SubAgentActivities[0].Kind);
            Assert.AreEqual("先看 目录结构", snapshot.SubAgentActivities[0].Content);
            Assert.AreEqual("ToolCall", snapshot.SubAgentActivities[1].Kind);
            Assert.AreEqual("Grep", snapshot.SubAgentActivities[1].ToolName);
            Assert.AreEqual("inner-1", snapshot.SubAgentActivities[1].ActivityCallId);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 环形缓冲滑窗()
    {
        var hub = NewHub(backlog: 16);
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            for (var i = 1; i <= 20; i++)
            {
                handle.Publish(Frame($"t{i}"));
            }

            // 客户端只收到第 0 帧：缺口（1..4）已滑出窗口，只能退回快照
            var attach = handle.Subscribe(0);
            Assert.IsNotNull(attach);
            Assert.AreEqual(AgentSseEventNames.RunSnapshot, attach.Pending[0].Name);
            Assert.AreEqual(20, ReadSnapshot(attach).Seq);

            // 首连接（snapshotOnGap: false）不退回快照：它本来就从头收
            var first = handle.Subscribe(0, snapshotOnGap: false);
            Assert.IsNotNull(first);
            Assert.AreEqual(16, first.Pending.Count);
            Assert.IsFalse(first.Pending.Any(x => x.Name == AgentSseEventNames.RunSnapshot));
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 尾帧缓冲按字节上限淘汰()
    {
        // 帧数没超，但载荷总量超限：最旧帧必须被淘汰，否则大工具入参会长期占住内存。
        var hub = NewHub(backlog: 100, backlogMaxBytes: 256);
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            for (var i = 1; i <= 10; i++)
            {
                handle.Publish(new AgentSseFrame("test.frame", $"{{\"tag\":\"t{i}\",\"pad\":\"{new string('x', 100)}\"}}"));
            }

            // 最早的帧已滑出窗口：从 0 续传会缺口，只能退回快照。
            var attach = handle.Subscribe(0);
            Assert.IsNotNull(attach);
            Assert.AreEqual(AgentSseEventNames.RunSnapshot, attach.Pending[0].Name);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 慢订阅者被摘除且通道完成()
    {
        var hub = NewHub(subscriber: 1);
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            var attach = handle.Subscribe(null);
            Assert.IsNotNull(attach);

            handle.Publish(Frame("t1"));
            // 队列只有 1 格且已满：第 2 帧写不进，订阅者应被摘除而不是把发布线程卡住
            handle.Publish(Frame("t2"));
            handle.Publish(Frame("t3"));

            var first = await attach.Subscription.Reader.ReadAsync();
            Assert.AreEqual("t1", Tag(first));
            Assert.IsFalse(await attach.Subscription.Reader.WaitToReadAsync());

            // 摘除后轮次仍能继续发布，新订阅者照常接入
            handle.Publish(Frame("t4"));
            var rejoin = handle.Subscribe(0);
            Assert.IsNotNull(rejoin);
            Assert.AreEqual(4, rejoin.Pending.Count);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 终态完成所有订阅者通道并移除登记()
    {
        var hub = NewHub();
        try
        {
            var gate = new TaskCompletionSource();
            var handle = await hub.StartAsync("u", "s1", async (_, ct) => await gate.Task.WaitAsync(ct));

            var s1 = handle.Subscribe(null);
            var s2 = handle.Subscribe(0);
            Assert.IsNotNull(s1);
            Assert.IsNotNull(s2);

            gate.SetResult();
            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            Assert.AreEqual(AgentRunStage.Done, handle.Stage);
            Assert.IsNull(hub.Find("u", "s1"));
            Assert.IsFalse(await s1.Subscription.Reader.WaitToReadAsync());
            Assert.IsFalse(await s2.Subscription.Reader.WaitToReadAsync());
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 同会话新轮次抢占旧轮次()
    {
        var hub = NewHub();
        try
        {
            var first = await hub.StartAsync("u", "s1", HangAsync);
            var second = await hub.StartAsync("u", "s1", HangAsync);

            Assert.AreEqual(AgentRunStage.Cancelled, first.Stage);
            Assert.AreEqual(AgentRunStage.Running, second.Stage);
            Assert.AreSame(second, hub.Find("u", "s1"));
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 取消只命中指定runId()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);

            // 迟到取消（回合已换代）不得命中新回合
            Assert.IsFalse(hub.Cancel("u", "s1", "过期runId"));
            Assert.AreEqual(AgentRunStage.Running, handle.Stage);

            Assert.IsTrue(hub.Cancel("u", "s1", handle.RunId));
            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));
            Assert.AreEqual(AgentRunStage.Cancelled, handle.Stage);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 工作区判定()
    {
        var hub = NewHub();
        try
        {
            await hub.StartAsync("u", "s1", HangAsync);
            await hub.StartAsync("u", "s2", HangAsync);

            Assert.IsTrue(hub.IsAnyRunning("u", new[] { "s1", "s2" }));

            Assert.IsTrue(await hub.CancelAndWaitAsync("u", "s1"));
            Assert.IsTrue(await hub.CancelAndWaitAsync("u", "s2"));

            Assert.IsFalse(hub.IsAnyRunning("u", new[] { "s1", "s2" }));
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 按用户枚举活跃轮次_不混入他人会话()
    {
        var hub = NewHub();
        try
        {
            await hub.StartAsync("u1", "s1", HangAsync);
            await hub.StartAsync("u1", "s2", HangAsync);
            await hub.StartAsync("u2", "s3", HangAsync);

            var mine = hub.ListActive("u1");
            CollectionAssert.AreEquivalent(new[] { "s1", "s2" }, mine.Select(x => x.SessionId).ToArray());
            CollectionAssert.AreEquivalent(new[] { "s3" }, hub.ListActive("u2").Select(x => x.SessionId).ToArray());
            Assert.IsEmpty(hub.ListActive("u3"));

            Assert.IsTrue(await hub.CancelAndWaitAsync("u1", "s1"));
            var afterCancel = hub.ListActive("u1");
            CollectionAssert.AreEquivalent(new[] { "s2" }, afterCancel.Select(x => x.SessionId).ToArray());
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 工作区判定不区分用户()
    {
        var hub = NewHub();
        try
        {
            await hub.StartAsync("u1", "s1", HangAsync);

            // 共用工作区里他人的会话同样可能在写 temp，必须被算作在跑
            Assert.IsTrue(hub.IsAnyRunning(new[] { "s1" }));
            Assert.IsFalse(hub.IsAnyRunning(new[] { "s2" }));
            Assert.IsFalse(hub.IsAnyRunning(Array.Empty<string>()));

            Assert.IsTrue(await hub.CancelAndWaitAsync("u1", "s1"));
            Assert.IsFalse(hub.IsAnyRunning(new[] { "s1" }));
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 无轮次时取消返回false()
    {
        var hub = NewHub();
        try
        {
            // 调用方据「返回 false + 再查 IsRunning」区分「本来没跑」与「取消超时」
            Assert.IsFalse(await hub.CancelAndWaitAsync("u", "不存在的会话"));
            Assert.IsFalse(hub.Cancel("u", "不存在的会话"));
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 取消等待超时返回false且轮次仍在跑()
    {
        // 对话体故意不响应取消令牌，模拟「收尾迟迟不结束」：调用方必须拿到 false 而不是被无限挂住
        var hub = NewHub(
            preemptTimeout: TimeSpan.FromMilliseconds(150),
            shutdownTimeout: TimeSpan.FromMilliseconds(150));
        try
        {
            await hub.StartAsync("u", "s1", (_, _) => Task.Delay(Timeout.Infinite));

            Assert.IsFalse(await hub.CancelAndWaitAsync("u", "s1"));
            Assert.IsTrue(hub.IsRunning("u", "s1"));
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 轮次失败补发带原因的error帧()
    {
        // 失败时只关通道的话，前端拿到的是一条没有终止帧的断流，表现为「对话静默结束」，
        // 用户看不到任何原因：因此 Finish(Failed) 必须先补一条 error 帧再收尾。
        var hub = NewHub();
        try
        {
            var gate = new TaskCompletionSource();
            var handle = await hub.StartAsync("u", "s1", async (h, _) =>
            {
                h.Publish(TextDelta("半成品正文"));
                await gate.Task;
                throw new InvalidOperationException("Specified method is not supported.");
            });

            var attach = handle.Subscribe(0);
            Assert.IsNotNull(attach);

            gate.SetResult();
            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            var frames = await DrainAsync(attach.Subscription);
            Assert.AreEqual(AgentRunStage.Failed, handle.Stage);

            // 已产出的正文不受影响：失败帧只是追加，不吞前面的事件
            Assert.IsTrue(frames.Any(x => x.Name == AgentSseEventNames.TextDelta), "失败前已产出的正文必须保留");

            var error = frames.SingleOrDefault(x => x.Name == AgentSseEventNames.Error);
            Assert.IsNotNull(error, "失败轮次必须补发 error 帧，否则前端只看到断流");
            StringAssert.Contains(error.Data, "本轮执行失败");
            // 保留原始异常消息：这是排查时唯一能对号入座的线索
            StringAssert.Contains(error.Data, "Specified method is not supported.");
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 用户主动取消不补发error帧()
    {
        // 停止是用户的主动行为，不是故障：弹「本轮执行失败」会误导
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);
            var attach = handle.Subscribe(0);
            Assert.IsNotNull(attach);

            Assert.IsTrue(hub.Cancel("u", "s1", handle.RunId));
            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            var frames = await DrainAsync(attach.Subscription);
            Assert.AreEqual(AgentRunStage.Cancelled, handle.Stage);
            Assert.IsFalse(
                frames.Any(x => x.Name == AgentSseEventNames.Error),
                "用户主动停止不是失败，不应补 error 帧");
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 中断轮次补写用户输入与已产出内容()
    {
        // 中断轮次不走正常收尾落库：内容只活在前端气泡里，刷新即消失，重发时又会生成内容相同的新气泡。
        // 收尾必须把用户输入与已产出的段落补进历史，助手消息带「已中断」状态。
        var store = new FakeInterruptedStore();
        var hub = NewHub(store: store);
        try
        {
            var gate = new TaskCompletionSource();
            var handle = await hub.StartAsync("u", "s1", async (h, ct) =>
            {
                h.SetPendingUserInput("继续");
                h.Publish(TextDelta("构建成功（EXIT =0）。"));
                h.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolStarted, new
                {
                    callId = "c1",
                    name = "RunShellAsync",
                    arguments = "{\"cmd\":\"dotnet test\"}"
                }));
                await gate.Task.WaitAsync(ct);
            });

            Assert.IsTrue(hub.Cancel("u", "s1", handle.RunId));
            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            Assert.AreEqual(AgentRunStage.Cancelled, handle.Stage);
            Assert.AreEqual("继续", store.UserText, "用户输入必须补写，否则刷新后这一问就没了");
            Assert.AreEqual(1, store.InterruptedCalls);
            // 正文之后追加中断结论卡：原始产出必须完整保留，卡片另起一段
            StringAssert.Contains(store.Content, "构建成功（EXIT =0）。");
            StringAssert.Contains(store.Content, "本轮已被手动停止");
            Assert.IsNotNull(store.Segments);
            // 段落口径必须与历史接口一致（camelCase），前端才能按同一套逻辑回放
            StringAssert.Contains(store.Segments, "\"kind\":\"text\"");
            StringAssert.Contains(store.Segments, "\"kind\":\"tool\"");
            StringAssert.Contains(store.Segments, "\"callId\":\"c1\"");
            StringAssert.Contains(store.Segments, "dotnet test");
            Assert.IsTrue(store.DurationMs >= 0);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 单回合上限收口时补写结论卡()
    {
        // 自动收口必须可区分于「模型自己做完」：历史里要有一张卡片写清超限原因与续跑方式。
        var store = new FakeInterruptedStore();
        var hub = NewHub(store: store);
        try
        {
            var gate = new TaskCompletionSource();
            var handle = await hub.StartAsync("u", "s1", async (h, ct) =>
            {
                h.Publish(TextDelta("做到一半"));
                h.BreakForRunLimit("本轮模型请求已达 120 次（上限 120）");
                await gate.Task.WaitAsync(ct);
            });

            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            Assert.AreEqual(AgentRunStage.Cancelled, handle.Stage);
            Assert.IsNotNull(store.Content);
            StringAssert.Contains(store.Content, "做到一半");
            StringAssert.Contains(store.Content, "单回合上限");
            StringAssert.Contains(store.Content, "继续");
            // 卡片只进正文，段落时间线由末尾 interrupt 保留段承载，不再重复一份卡片文本段
            StringAssert.Contains(store.Segments!, "\"kind\":\"interrupt\"");
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 单回合上限自动续跑_用户无需手动继续()
    {
        // 撞上单回合上限后，轮次中心自动收口并在同一条 SSE 流里开启新一轮，
        // 上一轮中断内容落库为「已自动续跑」，用户不用手动回复「继续」。
        var store = new FakeInterruptedStore();
        var budget = new LubanAgentCore.Configuration.TokenBudgetOptions
        {
            RunAutoContinueEnabled = true,
            RunMaxAutoContinues = 2,
            RunMaxTotalInputTokens = 24_000_000
        };
        var hub = NewHub(store: store, budget: budget);
        try
        {
            var calls = 0;
            var handle = await hub.StartAsync("u", "s1", async (h, ct) =>
            {
                calls++;
                h.Publish(TextDelta($"第{calls}段"));
                if (calls == 1)
                {
                    h.BreakForRunLimit("本轮累计输入已达 800 万 token（上限 800 万）");
                    await Task.Delay(Timeout.Infinite, ct);
                }
            });

            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            Assert.AreEqual(2, calls, "触发上限后应自动开启第二轮，无需用户发消息");
            Assert.AreEqual(AgentRunStage.Done, handle.Stage);
            Assert.AreEqual(1, handle.AutoContinueCount);
            Assert.IsNotNull(store.Content);
            StringAssert.Contains(store.Content, "第1段");
            StringAssert.Contains(store.Content, "已自动续跑");
            StringAssert.Contains(store.Content, "第 1/2 次");
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 单回合上限自动续跑_上一轮进展作为交接摘要交给下一轮()
    {
        // 自动续跑是干净上下文（中断卡片不进模型上下文），只给「继续」会让模型从零重查：
        // 收口时必须把上一轮的进展摘要挂到句柄上，供宿主拼进下一轮系统提示；
        // 上一轮没有正文时，卡片里也要摘录最后的分析片段，不能只报待办条数。
        var store = new FakeInterruptedStore();
        var budget = new LubanAgentCore.Configuration.TokenBudgetOptions
        {
            RunAutoContinueEnabled = true,
            RunMaxAutoContinues = 2,
            RunMaxTotalInputTokens = 24_000_000
        };
        var hub = NewHub(store: store, budget: budget);
        try
        {
            var calls = 0;
            string? handoffAtSecondRound = null;
            var handle = await hub.StartAsync("u", "s1", async (h, ct) =>
            {
                calls++;
                if (calls == 1)
                {
                    h.Publish(ThinkDelta("根因已确认：WebHost 未引用 LuBan.Web.Core，banner 不打印。"));
                    h.BreakForRunLimit("本轮累计输入已达 800 万 token（上限 800 万）");
                    await Task.Delay(Timeout.Infinite, ct);
                }
                else
                {
                    handoffAtSecondRound = h.AutoContinueHandoff;
                }
            });

            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            Assert.AreEqual(2, calls, "触发上限后应自动开启第二轮");
            Assert.IsNotNull(handoffAtSecondRound, "自动续跑必须携带上一轮交接摘要");
            StringAssert.Contains(handoffAtSecondRound, "WebHost 未引用 LuBan.Web.Core");
            StringAssert.Contains(handoffAtSecondRound, "不要从零重查");
            Assert.IsNotNull(store.Content);
            StringAssert.Contains(store.Content, "上一轮已确认进展（节选）");
            StringAssert.Contains(store.Content, "WebHost 未引用 LuBan.Web.Core");
            StringAssert.Contains(store.Content, "上一轮进展摘要已交给下一轮");
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 单回合上限自动续跑_次数用尽后停止等待手动继续()
    {
        var store = new FakeInterruptedStore();
        var budget = new LubanAgentCore.Configuration.TokenBudgetOptions
        {
            RunAutoContinueEnabled = true,
            RunMaxAutoContinues = 1,
            RunMaxTotalInputTokens = 24_000_000
        };
        var hub = NewHub(store: store, budget: budget);
        try
        {
            var calls = 0;
            var handle = await hub.StartAsync("u", "s1", async (h, ct) =>
            {
                calls++;
                h.Publish(TextDelta($"第{calls}段"));
                h.BreakForRunLimit("本轮模型请求已达 120 次（上限 120）");
                await Task.Delay(Timeout.Infinite, ct);
            });

            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            Assert.AreEqual(2, calls, "只允许续跑 1 次：首次 + 1 次自动续跑");
            Assert.AreEqual(AgentRunStage.Cancelled, handle.Stage);
            Assert.AreEqual(1, handle.AutoContinueCount);
            Assert.IsNotNull(store.Content);
            StringAssert.Contains(store.Content, "回复「继续」");
            Assert.IsFalse(store.Content.Contains("已自动续跑（第 2", StringComparison.Ordinal),
                "次数用尽后不得再标记自动续跑");
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 单回合上限自动续跑_累计输入总预算超限后不再续跑()
    {
        var store = new FakeInterruptedStore();
        var budget = new LubanAgentCore.Configuration.TokenBudgetOptions
        {
            RunAutoContinueEnabled = true,
            RunMaxAutoContinues = 2,
            RunMaxTotalInputTokens = 500_000
        };
        var hub = NewHub(store: store, budget: budget);
        try
        {
            var calls = 0;
            var handle = await hub.StartAsync("u", "s1", async (h, ct) =>
            {
                calls++;
                h.RunMetrics.ObserveTokens(600_000, 100, null, 600_100);
                h.BreakForRunLimit("本轮累计输入已达 800 万 token（上限 800 万）");
                await Task.Delay(Timeout.Infinite, ct);
            });

            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            Assert.AreEqual(1, calls, "累计输入已达总预算上限，不得再自动续跑");
            Assert.AreEqual(AgentRunStage.Cancelled, handle.Stage);
            Assert.AreEqual(0, handle.AutoContinueCount);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 单回合上限自动续跑_用户停止优先于自动续跑()
    {
        // 上限收口与自动续跑之间用户点了停止：外部取消标记必须阻断续跑，不能被自动拉起。
        var store = new FakeInterruptedStore();
        var budget = new LubanAgentCore.Configuration.TokenBudgetOptions
        {
            RunAutoContinueEnabled = true,
            RunMaxAutoContinues = 2,
            RunMaxTotalInputTokens = 24_000_000
        };
        var hub = NewHub(store: store, budget: budget);
        try
        {
            var calls = 0;
            var handle = await hub.StartAsync("u", "s1", async (h, ct) =>
            {
                calls++;
                h.BreakForRunLimit("本轮累计输入已达 800 万 token（上限 800 万）");
                hub.Cancel("u", "s1");
                await Task.Delay(Timeout.Infinite, ct);
            });

            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            Assert.AreEqual(1, calls, "用户已停止，不得自动续跑");
            Assert.AreEqual(AgentRunStage.Cancelled, handle.Stage);
            Assert.AreEqual(0, handle.AutoContinueCount);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 熔断落库中断元数据与保留段落()
    {
        // 熔断收口必须把分类、原因结构化落库，并在段落 JSON 里保留可回放的 interrupt 段落，
        // 历史回放才能区分「自动收口」与「模型自己做完」，并显示原因与剩余待办。
        var store = new FakeInterruptedStore();
        var hub = NewHub(store: store);
        try
        {
            var gate = new TaskCompletionSource();
            var handle = await hub.StartAsync("u", "s1", async (h, ct) =>
            {
                h.Publish(TextDelta("做到一半"));
                h.BreakForRunLimit("本轮模型请求已达 120 次（上限 120）");
                await gate.Task.WaitAsync(ct);
            });

            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            Assert.IsNotNull(store.Interrupt, "中断元数据必须随中断消息一并落库");
            Assert.AreEqual("RunLimit", store.Interrupt.Kind);
            Assert.AreEqual("run-limit", store.Interrupt.KindCode);
            StringAssert.Contains(store.Interrupt.Reason, "120");
            Assert.IsNotNull(store.Segments);
            // 保留段落供前端结构化回放；卡片正文只在 content，段落里不重复文本卡
            StringAssert.Contains(store.Segments, "\"kind\":\"interrupt\"");
            StringAssert.Contains(store.Segments, "\"kindCode\":\"run-limit\"");
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 被抢占旧轮归类为Preempted而非用户取消()
    {
        // 旧轮被新轮次抢占后，轮次体会抛 OCE；兜底归类不得把已登记的 Preempted 改写成 UserCancel。
        var store = new FakeInterruptedStore();
        var hub = NewHub(store: store);
        try
        {
            var first = await hub.StartAsync("u", "s1", HangAsync);
            var second = await hub.StartAsync("u", "s1", HangAsync);

            Assert.AreEqual(InterruptKind.Preempted, first.Interruption!.Kind);
            Assert.AreEqual("preempted", first.Interruption.KindCode);
            Assert.IsNotNull(store.Interrupt);
            Assert.AreEqual("preempted", store.Interrupt.KindCode);
            // second 仍在后台挂起，收尾由 hub.DisposeAsync 统一取消
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 失败轮归类为Failed并落元数据()
    {
        var store = new FakeInterruptedStore();
        var hub = NewHub(store: store);
        try
        {
            var handle = await hub.StartAsync("u", "s1", async (h, _) =>
            {
                h.Publish(TextDelta("半成品正文"));
                await Task.Yield();
                throw new InvalidOperationException("boom");
            });

            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            Assert.AreEqual(AgentRunStage.Failed, handle.Stage);
            Assert.IsNotNull(handle.Interruption);
            Assert.AreEqual(InterruptKind.Failed, handle.Interruption.Kind);
            Assert.AreEqual("failed", store.Interrupt!.KindCode);
            StringAssert.Contains(store.Interrupt.Reason, "boom");
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 中断轮次补写真实用量()
    {
        // 断流/中断轮次此前只写正文不写用量，导致长跑回合的消耗在面板里完全看不见。
        // 轮次级计量已经累计到 handle.RunMetrics，收尾必须把它一并补进历史。
        var store = new FakeInterruptedStore();
        var hub = NewHub(store: store);
        try
        {
            var gate = new TaskCompletionSource();
            var handle = await hub.StartAsync("u", "s1", async (h, ct) =>
            {
                h.RunMetrics.ObserveRequest(3);
                h.RunMetrics.ObserveTokens(inputTokens: 120_000, outputTokens: 2_000,
                    cachedTokens: 100_000, totalTokens: 122_000, reasoningTokens: 500);
                h.Publish(TextDelta("跑到一半"));
                await gate.Task.WaitAsync(ct);
            });

            Assert.IsTrue(hub.Cancel("u", "s1", handle.RunId));
            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            Assert.AreEqual(1, store.InterruptedCalls);
            Assert.IsNotNull(store.Usage, "有真实用量时中断收尾必须写 usage");
            Assert.AreEqual(120_000, store.Usage!.InputTokens);
            Assert.AreEqual(100_000, store.Usage.CachedInputTokens);
            Assert.AreEqual(500, store.Usage.ReasoningTokens);
            Assert.AreEqual(2_000, store.Usage.OutputTokens);
            Assert.AreEqual(120_000, store.Usage.LastInputTokens);
            Assert.AreEqual(1, store.Usage.RequestCount);
            Assert.AreEqual(122_000, store.Tokens, "合计 token 按输入+输出写回，面板才能统计这一轮");
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 中断轮次补写子智能体用量明细()
    {
        // 轮次级 RunMetrics 只记总量，子智能体明细只在框架侧采集器里；收口补写发生在下一轮
        // BeginTurn 清空采集器之前，必须把 SubAgentUsages 一并落库，
        // 否则「软阈值收口 + 在途子智能体」组合会把子智能体的消耗丢光。
        var frameworkMetrics = new LuBan.AIAgent.Hosting.TurnMetrics();
        var store = new FakeInterruptedStore();
        var hub = NewHub(store: store, frameworkMetrics: frameworkMetrics);
        try
        {
            var gate = new TaskCompletionSource();
            var handle = await hub.StartAsync("u", "s1", async (h, ct) =>
            {
                h.RunMetrics.ObserveRequest(2);
                h.RunMetrics.ObserveTokens(inputTokens: 120_000, outputTokens: 2_000,
                    cachedTokens: 100_000, totalTokens: 122_000);
                frameworkMetrics.RecordSubAgentUsage(
                    frameworkMetrics.TurnVersion, "run-1",
                    new LuBan.AIAgent.Sessions.SubAgentUsageDetails(
                        "call-task", "独立审查", 17_664, 6_464, 3_560, 5_066, 22_730, 2));
                h.Publish(TextDelta("跑到一半"));
                await gate.Task.WaitAsync(ct);
            });

            Assert.IsTrue(hub.Cancel("u", "s1", handle.RunId));
            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            Assert.IsNotNull(store.Usage, "有真实用量时中断收尾必须写 usage");
            Assert.IsNotNull(store.Usage!.SubAgents, "框架侧已上报的子智能体明细必须随中断轮落库");
            Assert.AreEqual(1, store.Usage.SubAgents!.Count);
            var sub = store.Usage.SubAgents[0];
            Assert.AreEqual("call-task", sub.CallId);
            Assert.AreEqual("独立审查", sub.Name);
            Assert.AreEqual(22_730, sub.TotalTokens);
            // 总量仍取轮次级累计：明细只是补充，不能重复或改写总量
            Assert.AreEqual(120_000, store.Usage.InputTokens);
            Assert.AreEqual(2_000, store.Usage.OutputTokens);
            Assert.AreEqual(122_000, store.Tokens);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 中断轮次补写工具调用结构化字段()
    {
        // 中断轮此前不落 tool_calls 列，工具调用只藏在段落 JSON 里，「本轮发起过哪些调用」无法按列查询；
        // 补写口径必须与正常轮一致（名称/调用标识/参数）。
        var store = new FakeInterruptedStore();
        var hub = NewHub(store: store);
        try
        {
            var gate = new TaskCompletionSource();
            var handle = await hub.StartAsync("u", "s1", async (h, ct) =>
            {
                h.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolStarted, new
                {
                    callId = "c1",
                    name = "RunShellAsync",
                    arguments = "{\"cmd\":\"dotnet test\"}"
                }));
                h.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolStarted, new
                {
                    callId = "c2",
                    name = "TaskSubAgent",
                    arguments = "{\"prompt\":\"独立代码审查\"}"
                }));
                await gate.Task.WaitAsync(ct);
            });

            Assert.IsTrue(hub.Cancel("u", "s1", handle.RunId));
            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            Assert.IsNotNull(store.ToolCalls, "中断轮必须补写 toolCalls");
            StringAssert.Contains(store.ToolCalls, "\"name\":\"RunShellAsync\"");
            StringAssert.Contains(store.ToolCalls, "\"name\":\"TaskSubAgent\"");
            StringAssert.Contains(store.ToolCalls, "\"callId\":\"c2\"");
            StringAssert.Contains(store.ToolCalls, "独立代码审查");
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 收口卡与交接摘要显式声明在途子智能体中止()
    {
        // 在途 TaskSubAgent 随收口被连带取消且无法取回结果：卡片与交接摘要必须写明
        // 「未返回结果、需重新派发」，否则续跑轮会把「结果未知」误读成「超时」，或凭摘要臆造「已自查」。
        // 本用例锁定声明文案本身，与宽限机制无关：显式关闭宽限，保持立即取消的收口路径
        var store = new FakeInterruptedStore();
        var budget = new LubanAgentCore.Configuration.TokenBudgetOptions
        {
            RunAutoContinueEnabled = true,
            RunMaxAutoContinues = 2,
            RunMaxTotalInputTokens = 24_000_000,
            RunLimitGraceSeconds = 0
        };
        var hub = NewHub(store: store, budget: budget);
        try
        {
            var calls = 0;
            string? handoffAtSecondRound = null;
            var handle = await hub.StartAsync("u", "s1", async (h, ct) =>
            {
                calls++;
                if (calls == 1)
                {
                    h.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolStarted, new
                    {
                        callId = "call-review",
                        name = "TaskSubAgent",
                        arguments = "{\"prompt\":\"独立代码审查\"}"
                    }));
                    h.BreakForRunLimit("本轮累计输入已达 724 万 token（软阈值 90%）");
                    await Task.Delay(Timeout.Infinite, ct);
                }
                else
                {
                    handoffAtSecondRound = h.AutoContinueHandoff;
                }
            });

            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            Assert.AreEqual(2, calls, "触发上限后应自动开启第二轮");
            Assert.IsNotNull(store.Content);
            StringAssert.Contains(store.Content, "TaskSubAgent");
            StringAssert.Contains(store.Content, "尚未返回结果");
            StringAssert.Contains(store.Content, "重新派发");
            Assert.IsNotNull(handoffAtSecondRound, "自动续跑必须携带上一轮交接摘要");
            StringAssert.Contains(handoffAtSecondRound, "TaskSubAgent");
            StringAssert.Contains(handoffAtSecondRound, "没有返回任何结果");
            StringAssert.Contains(handoffAtSecondRound, "重新派发");
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 已完成的子智能体调用不触发中止声明()
    {
        // 收尾帧已回到父轮次（状态 done）的 TaskSubAgent：结果已返回给模型，不需要任何中止声明；
        // 只有仍处于 running 的调用才代表「结果未产出」。
        var store = new FakeInterruptedStore();
        var budget = new LubanAgentCore.Configuration.TokenBudgetOptions
        {
            RunAutoContinueEnabled = true,
            RunMaxAutoContinues = 2,
            RunMaxTotalInputTokens = 24_000_000
        };
        var hub = NewHub(store: store, budget: budget);
        try
        {
            var calls = 0;
            string? handoffAtSecondRound = null;
            var handle = await hub.StartAsync("u", "s1", async (h, ct) =>
            {
                calls++;
                if (calls == 1)
                {
                    h.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolStarted, new
                    {
                        callId = "call-done",
                        name = "TaskSubAgent",
                        arguments = "{\"prompt\":\"已完成的自查\"}"
                    }));
                    h.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolCompleted, new
                    {
                        callId = "call-done",
                        resultSummary = "审查完成"
                    }));
                    h.Publish(ThinkDelta("校验已跑完，收尾在进行。"));
                    h.BreakForRunLimit("本轮累计输入已达 724 万 token（软阈值 90%）");
                    await Task.Delay(Timeout.Infinite, ct);
                }
                else
                {
                    handoffAtSecondRound = h.AutoContinueHandoff;
                }
            });

            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            Assert.IsNotNull(store.Content);
            Assert.IsFalse(store.Content.Contains("尚未返回结果", StringComparison.Ordinal),
                "已返回结果的 TaskSubAgent 调用不应触发中止声明");
            Assert.IsNotNull(handoffAtSecondRound);
            Assert.IsFalse(handoffAtSecondRound.Contains("TaskSubAgent", StringComparison.Ordinal),
                "交接摘要不应为已完成的子智能体声明中止");
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 收口宽限不立即取消_软停标志已置位()
    {
        // 配置宽限后收口不再立即取消：主回合令牌保持未取消，在途子智能体才能继续收尾；
        // 软停标志立即置位，供出站检查与派发闸门读取
        var store = new FakeInterruptedStore();
        var budget = new LubanAgentCore.Configuration.TokenBudgetOptions
        {
            RunAutoContinueEnabled = true,
            RunMaxAutoContinues = 2,
            RunLimitGraceSeconds = 120
        };
        var hub = NewHub(store: store, budget: budget);
        try
        {
            var calls = 0;
            var graceHeld = false;
            var stopRequested = false;
            var handle = await hub.StartAsync("u", "s1", async (h, ct) =>
            {
                calls++;
                if (calls == 1)
                {
                    // 先派发一个仍在运行的 TaskSubAgent：宽限只为等待在途子智能体，
                    // 没有在途派发时收口保持旧行为立即取消
                    h.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolStarted, new
                    {
                        callId = "call-review",
                        name = "TaskSubAgent",
                        arguments = "{\"prompt\":\"独立代码审查\"}"
                    }));
                    h.BreakForRunLimit("本轮累计输入已达 724 万 token（软阈值 90%）");
                    stopRequested = h.RunMetrics.StopRequested;
                    try
                    {
                        // 宽限期内主回合令牌不应被取消：延迟正常结束说明没有立即强杀
                        await Task.Delay(600, ct);
                        graceHeld = true;
                    }
                    catch (OperationCanceledException)
                    {
                        graceHeld = false;
                    }

                    // 记录完宽限表现后挂起，由测试用 hub.Cancel 收尾，走中断落库断言
                    await Task.Delay(Timeout.Infinite, ct);
                    return;
                }
            });

            // 立即 Cancel 会打断宽限观察：先观察 600ms，再手动收尾
            await Task.Delay(600);
            Assert.IsTrue(hub.Cancel("u", "s1", handle.RunId));
            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            Assert.AreEqual(1, calls, "宽限期内不应取消，也就不应触发自动续跑");
            Assert.IsTrue(graceHeld, "宽限期内主回合令牌不应被取消（旧行为会立即收口）");
            Assert.IsTrue(stopRequested, "收口时必须置位软停标志");
            Assert.IsNotNull(store.Interrupt);
            Assert.AreEqual("run-limit", store.Interrupt!.KindCode);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 中断轮次从台账合并子智能体用量()
    {
        // 台账是独立落库的权威来源（逐次上报）：收口强杀/崩溃场景下已完成轮次的消耗
        // 按回合开始键取回，与内存明细并集合并——两侧任一缺失都不丢。
        // 合并以内存为准、台账只补缺：台账写入异步可能滞后一笔，同键覆盖会用旧值
        // 替换内存里的最新累计（2a 修掉的丢失会从收口强杀路径重新引入）
        var frameworkMetrics = new LuBan.AIAgent.Hosting.TurnMetrics();
        frameworkMetrics.BeginTurn();
        var staleLedgerRow = new LuBan.AIAgent.Sessions.SubAgentUsageDetails(
            "call-memory", "内存派发", 500, 400, 0, 100, 500, 1);
        var ledgerOnlyRow = new LuBan.AIAgent.Sessions.SubAgentUsageDetails(
            "call-ledger", "台账派发", 3_000, 1_000, 0, 500, 3_500, 1);
        string? queriedSession = null;
        DateTime? queriedTurn = null;
        var query = new FakeSubAgentUsageQuery([staleLedgerRow, ledgerOnlyRow], (s, t) =>
        {
            queriedSession = s;
            queriedTurn = t;
        });
        var store = new FakeInterruptedStore();
        var hub = NewHub(store: store, frameworkMetrics: frameworkMetrics, subAgentUsageQuery: query);
        try
        {
            var gate = new TaskCompletionSource();
            var handle = await hub.StartAsync("u", "s1", async (h, ct) =>
            {
                h.RunMetrics.ObserveRequest(1);
                h.RunMetrics.ObserveTokens(50_000, 1_000, 40_000, 51_000);
                frameworkMetrics.RecordSubAgentUsage(
                    frameworkMetrics.TurnVersion, "run-1",
                    new LuBan.AIAgent.Sessions.SubAgentUsageDetails(
                        "call-memory", "内存派发", 1_000, 800, 0, 200, 1_200, 1));
                h.Publish(TextDelta("跑到一半"));
                await gate.Task.WaitAsync(ct);
            });

            Assert.IsTrue(hub.Cancel("u", "s1", handle.RunId));
            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            Assert.IsNotNull(store.Usage?.SubAgents, "台账合并后中断补账必须带子智能体明细");
            var callIds = store.Usage.SubAgents.Select(x => x.CallId).ToList();
            CollectionAssert.Contains(callIds, "call-memory");
            CollectionAssert.Contains(callIds, "call-ledger");
            var memoryRow = store.Usage.SubAgents.First(x => x.CallId == "call-memory");
            Assert.AreEqual(1_200, memoryRow.TotalTokens,
                "同键冲突以内存为准：台账滞后的旧快照不得回退内存里的最新累计");
            Assert.AreEqual(1, memoryRow.RequestCount);
            var ledgerOnly = store.Usage.SubAgents.First(x => x.CallId == "call-ledger");
            Assert.AreEqual(3_500, ledgerOnly.TotalTokens, "台账独有的派发必须补进明细");
            // 合并查询必须带会话归属与回合归属键
            Assert.AreEqual("s1", queriedSession);
            Assert.AreEqual(frameworkMetrics.TurnStartedAt, queriedTurn);
            // 总量仍取轮次级累计，不受明细合并影响
            Assert.AreEqual(51_000, store.Tokens);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    private sealed class FakeSubAgentUsageQuery(
        IReadOnlyList<LuBan.AIAgent.Sessions.SubAgentUsageDetails> rows,
        Action<string, DateTime>? onQuery = null) : LuBan.AIAgent.Sessions.ISubAgentUsageQuery
    {
        public Task<IReadOnlyList<LuBan.AIAgent.Sessions.SubAgentUsageDetails>> GetTurnUsagesAsync(
            string sessionId, DateTime turnStartedAt)
        {
            onQuery?.Invoke(sessionId, turnStartedAt);
            return Task.FromResult(rows);
        }
    }

    [TestMethod]
    public async Task 收口宽限到期强制取消并自动续跑()
    {
        // 宽限到期仍没有收尾：强制取消在途子智能体，按取消收尾并自动续跑（中断分类保持 RunLimit）
        var store = new FakeInterruptedStore();
        var budget = new LubanAgentCore.Configuration.TokenBudgetOptions
        {
            RunAutoContinueEnabled = true,
            RunMaxAutoContinues = 2,
            RunLimitGraceSeconds = 1
        };
        var hub = NewHub(store: store, budget: budget);
        try
        {
            var calls = 0;
            string? handoffAtSecondRound = null;
            var handle = await hub.StartAsync("u", "s1", async (h, ct) =>
            {
                calls++;
                if (calls == 1)
                {
                    h.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolStarted, new
                    {
                        callId = "call-review",
                        name = "TaskSubAgent",
                        arguments = "{\"prompt\":\"独立代码审查\"}"
                    }));
                    h.BreakForRunLimit("本轮累计输入已达 724 万 token（软阈值 90%）");
                    await Task.Delay(Timeout.Infinite, ct);
                }
                else
                {
                    handoffAtSecondRound = h.AutoContinueHandoff;
                }
            });

            // 全量并行负载下线程池调度可能延迟宽限回调：等待上限留足余量
            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(30));

            Assert.AreEqual(2, calls, "宽限到期强杀后应自动续跑");
            Assert.IsNotNull(store.Interrupt);
            Assert.AreEqual("run-limit", store.Interrupt!.KindCode, "宽限强杀不改写中断分类");
            Assert.IsNotNull(handoffAtSecondRound);
            StringAssert.Contains(handoffAtSecondRound, "没有返回任何结果");
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 收口软停异常按取消收尾并自动续跑_软停标志已重置()
    {
        // 主智能体管线在下一个模型请求出站前抛 RunLimitStopException 主动中止（主回合令牌未取消）：
        // 轮次中心必须按取消收尾（不落成 Failed），中断分类沿用 RunLimit，续跑轮软停标志已清零
        var store = new FakeInterruptedStore();
        var budget = new LubanAgentCore.Configuration.TokenBudgetOptions
        {
            RunAutoContinueEnabled = true,
            RunMaxAutoContinues = 2,
            RunLimitGraceSeconds = 120
        };
        var hub = NewHub(store: store, budget: budget);
        try
        {
            var calls = 0;
            var stopRequestedAtSecondRound = true;
            string? handoffAtSecondRound = null;
            var handle = await hub.StartAsync("u", "s1", (h, ct) =>
            {
                calls++;
                if (calls == 1)
                {
                    // 在途 TaskSubAgent 触发宽限路径：软停标志置位，续跑轮必须已被 Reset 清零
                    h.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolStarted, new
                    {
                        callId = "call-review",
                        name = "TaskSubAgent",
                        arguments = "{\"prompt\":\"独立代码审查\"}"
                    }));
                    h.Publish(ThinkDelta("已确认根因，正在修复。"));
                    h.BreakForRunLimit("本轮累计输入已达 724 万 token（软阈值 90%）");
                    return Task.FromException(new LubanAgentCore.Infrastructure.RunLimitStopException());
                }

                stopRequestedAtSecondRound = h.RunMetrics.StopRequested;
                handoffAtSecondRound = h.AutoContinueHandoff;
                return Task.CompletedTask;
            });

            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            Assert.AreEqual(2, calls, "软停中止后应自动续跑");
            Assert.IsFalse(stopRequestedAtSecondRound, "续跑轮的软停标志必须已随计量重置清零");
            Assert.IsNotNull(store.Interrupt);
            Assert.AreEqual("run-limit", store.Interrupt!.KindCode, "软停中止不改写中断分类");
            Assert.IsNotNull(handoffAtSecondRound);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 收口前已返回的子智能体报告进入交接摘要()
    {
        // 宽限期内子智能体正常返回：报告（活动快照里的最终正文）必须进入续跑交接摘要，
        // 否则收口前完成的审查工作在下一轮不可见，模型只能重查或臆造
        var store = new FakeInterruptedStore();
        var budget = new LubanAgentCore.Configuration.TokenBudgetOptions
        {
            RunAutoContinueEnabled = true,
            RunMaxAutoContinues = 2,
            RunLimitGraceSeconds = 120
        };
        var hub = NewHub(store: store, budget: budget);
        try
        {
            var calls = 0;
            string? handoffAtSecondRound = null;
            var handle = await hub.StartAsync("u", "s1", (h, ct) =>
            {
                calls++;
                if (calls == 1)
                {
                    h.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolStarted, new
                    {
                        callId = "call-report",
                        name = "TaskSubAgent",
                        arguments = "{\"prompt\":\"独立代码审查\"}"
                    }));
                    h.Publish(AgentSseFrame.Create(AgentSseEventNames.SubAgentActivity, new
                    {
                        callId = "call-report",
                        kind = "Text",
                        content = "审查发现三处问题：弹窗缺少关闭确认、表格未冻结表头、stale 提示误报。"
                    }));
                    h.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolCompleted, new
                    {
                        callId = "call-report",
                        resultSummary = "审查完成"
                    }));
                    h.BreakForRunLimit("本轮累计输入已达 724 万 token（软阈值 90%）");
                    return Task.FromException(new LubanAgentCore.Infrastructure.RunLimitStopException());
                }

                handoffAtSecondRound = h.AutoContinueHandoff;
                return Task.CompletedTask;
            });

            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            Assert.AreEqual(2, calls);
            Assert.IsNotNull(handoffAtSecondRound);
            StringAssert.Contains(handoffAtSecondRound, "报告（节选");
            StringAssert.Contains(handoffAtSecondRound, "审查发现三处问题");
            StringAssert.Contains(handoffAtSecondRound, "stale 提示误报");
            // 已返回结果的调用不再计入「未返回结果」声明
            Assert.IsFalse(handoffAtSecondRound.Contains("没有返回任何结果", StringComparison.Ordinal));
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 失败轮次同样补写已产出内容()
    {
        var store = new FakeInterruptedStore();
        var hub = NewHub(store: store);
        try
        {
            var handle = await hub.StartAsync("u", "s1", async (h, _) =>
            {
                h.Publish(TextDelta("半成品正文"));
                await Task.Yield();
                throw new InvalidOperationException("boom");
            });

            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            Assert.AreEqual(AgentRunStage.Failed, handle.Stage);
            StringAssert.Contains(store.Content, "半成品正文");
            StringAssert.Contains(store.Content, "本轮执行失败");
            Assert.AreEqual(1, store.InterruptedCalls);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 正常完成不补写中断历史()
    {
        // 正常收尾由历史提供者落库：这里再写一次就会变成两条内容相同的助手消息
        var store = new FakeInterruptedStore();
        var hub = NewHub(store: store);
        try
        {
            var handle = await hub.StartAsync("u", "s1", (h, _) =>
            {
                h.SetPendingUserInput("你好");
                h.Publish(TextDelta("完整回答"));
                return Task.CompletedTask;
            });

            await handle.Completion.WaitAsync(TimeSpan.FromSeconds(5));

            Assert.AreEqual(AgentRunStage.Done, handle.Stage);
            Assert.AreEqual(0, store.InterruptedCalls);
            Assert.IsNull(store.UserText);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    [TestMethod]
    public async Task 并行子智能体多条确认与提问进入快照队列()
    {
        var hub = NewHub();
        try
        {
            var handle = await hub.StartAsync("u", "s1", HangAsync);

            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolConfirm, new
            {
                confirmationId = "cf1",
                toolName = "shell",
                arguments = "{}",
                timeoutSeconds = 60
            }));
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolConfirm, new
            {
                confirmationId = "cf2",
                toolName = "write",
                arguments = "{}",
                timeoutSeconds = 60
            }));
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolQuestion, new
            {
                questionId = "q1",
                timeoutSeconds = 120,
                questions = new object[]
                {
                    new { question = "选 A？", options = new object[] { new { label = "A" }, new { label = "B" } } }
                }
            }));
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolQuestion, new
            {
                questionId = "q2",
                timeoutSeconds = 120,
                questions = new object[]
                {
                    new { question = "选 C？", options = new object[] { new { label = "C" } } }
                }
            }));

            var attach = handle.Subscribe(null);
            Assert.IsNotNull(attach);
            var snapshot = ReadSnapshot(attach);

            // 并行挂起的多条确认/提问都要保留，不能被后到的单条覆盖
            Assert.AreEqual(2, snapshot.PendingConfirmations.Count);
            Assert.AreEqual("cf1", snapshot.PendingConfirmations[0].ConfirmationId);
            Assert.AreEqual("cf2", snapshot.PendingConfirmations[1].ConfirmationId);
            // 队列头兼容旧读取方
            Assert.AreEqual("cf1", snapshot.PendingConfirmation!.ConfirmationId);

            Assert.AreEqual(2, snapshot.PendingQuestions.Count);
            Assert.AreEqual("q1", snapshot.PendingQuestions[0].QuestionId);
            Assert.AreEqual("q2", snapshot.PendingQuestions[1].QuestionId);
            Assert.AreEqual("q1", snapshot.PendingQuestion!.QuestionId);

            // 撤回第一条确认：只出队 cf1，cf2 保留并升为队头
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolConfirmCancelled, new { confirmationId = "cf1" }));
            var afterCancel = handle.Subscribe(null);
            Assert.IsNotNull(afterCancel);
            var cancelled = ReadSnapshot(afterCancel);
            Assert.AreEqual(1, cancelled.PendingConfirmations.Count);
            Assert.AreEqual("cf2", cancelled.PendingConfirmations[0].ConfirmationId);
            Assert.AreEqual("cf2", cancelled.PendingConfirmation!.ConfirmationId);

            // 作答第一条提问：按标识出队，q2 保留
            Assert.IsTrue(handle.ClearPendingQuestion("q1"));
            var afterAnswer = handle.Subscribe(null);
            Assert.IsNotNull(afterAnswer);
            var answered = ReadSnapshot(afterAnswer);
            Assert.AreEqual(1, answered.PendingQuestions.Count);
            Assert.AreEqual("q2", answered.PendingQuestions[0].QuestionId);

            // 拒绝/取消回合：整列清空
            handle.Publish(AgentSseFrame.Create(AgentSseEventNames.ToolDenied, new { toolName = "shell", arguments = "{}" }));
            var denied = handle.Subscribe(null);
            Assert.IsNotNull(denied);
            var deniedSnapshot = ReadSnapshot(denied);
            Assert.AreEqual(0, deniedSnapshot.PendingConfirmations.Count);
            Assert.AreEqual(0, deniedSnapshot.PendingQuestions.Count);
            Assert.IsNull(deniedSnapshot.PendingConfirmation);
            Assert.IsNull(deniedSnapshot.PendingQuestion);
        }
        finally
        {
            await hub.DisposeAsync();
        }
    }

    /// <summary>把订阅通道里剩余的帧全部读出；通道完成后返回。</summary>
    private static async Task<List<AgentSseFrame>> DrainAsync(AgentRunSubscription subscription)
    {
        var frames = new List<AgentSseFrame>();
        while (await subscription.Reader.WaitToReadAsync())
        {
            while (subscription.Reader.TryRead(out var frame))
            {
                frames.Add(frame);
            }
        }

        return frames;
    }
}