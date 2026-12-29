/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：ScheduleExecutorUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/29
*描述：定时任务执行器单测——纯策略判定 + 假宿主驱动的无人值守轮次
*      （请求口径、发送即落库、续跑累加、超时/失败终态）。
*      不触碰 LuBanOrm：会话仓储不注册（具体仓储构造触 LuBanOrm），
*      会话打标走 IScheduleSessionBinder 接口假件。
*
*****************************************************************************/

using System.Runtime.CompilerServices;
using LubanAgentCore.Context;
using LubanAgentCore.Services.Schedules;
using LubanAgentWebHost.Hosting;
using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class ScheduleExecutorUnitTest
{
    // ---------------- 纯策略 ----------------

    [TestMethod]
    public void Decide_停机优先于续跑与超时()
    {
        Assert.AreEqual(ScheduleAttemptAction.FinishShutdown,
            ScheduleRunPolicy.Decide(new ScheduleAttemptContext(InterruptKind.RunLimit, true, true, true, true)));
    }

    [TestMethod]
    public void Decide_熔断触发且可续跑_继续()
    {
        Assert.AreEqual(ScheduleAttemptAction.Continue,
            ScheduleRunPolicy.Decide(new ScheduleAttemptContext(InterruptKind.RunLimit, true, false, true, false)));
        // 熔断但不可续跑 → 不能 Continue
        Assert.AreEqual(ScheduleAttemptAction.FinishCancelled,
            ScheduleRunPolicy.Decide(new ScheduleAttemptContext(InterruptKind.RunLimit, false, false, true, false)));
    }

    [TestMethod]
    public void Decide_用户取消优先于超时()
    {
        Assert.AreEqual(ScheduleAttemptAction.FinishCancelled,
            ScheduleRunPolicy.Decide(new ScheduleAttemptContext(null, false, false, true, true)));
    }

    [TestMethod]
    public void Decide_仅超时_判超时()
    {
        Assert.AreEqual(ScheduleAttemptAction.FinishTimeout,
            ScheduleRunPolicy.Decide(new ScheduleAttemptContext(null, false, false, false, true)));
    }

    [TestMethod]
    public void Decide_超时的错误文案按分钟数()
    {
        var task = new DbScheduleTask { TimeoutMinutes = 30 };
        Assert.AreEqual("执行超时（30 分钟）", ScheduleRunPolicy.TimeoutError(task));
    }

    // ---------------- 编排层（假宿主） ----------------

    [TestMethod]
    public async Task Execute_正常流_成功并写回摘要用量与请求口径()
    {
        await using var h = new Harness();
        var task = h.AddTask();
        var run = await h.Service.BeginRunAsync("u1", task.TaskId, "Manual");

        h.Host.Run = (_, _) => StreamWithTokens(
            h.Runtime, "u1", "s-new", 100, 50, 150,
            new TextDeltaEvent("完成"), new TextDeltaEvent("了"));

        var outcome = await h.Executor.RunAsync(h.Runtime, task, run.RunId, "Manual");

        Assert.AreEqual(ScheduleRunStatus.Success, outcome.Status);
        var saved = h.Runs.Rows.Single(r => r.RunId == run.RunId);
        Assert.AreEqual(ScheduleRunStatus.Success, saved.Status);
        Assert.AreEqual("完成了", saved.Summary);
        Assert.AreEqual(150, saved.TotalTokens);
        Assert.IsNull(saved.Error);
        Assert.AreEqual("s-new", saved.SessionId);
        Assert.AreEqual(ScheduleRunStatus.Success, task.LastRunStatus);

        // 会话打标 + 发送即落库
        Assert.IsTrue(h.Binder.SetCalls.Any(c => c.SessionId == "s-new" && c.UserId == "u1" && c.TaskId == task.TaskId));
        Assert.AreEqual(1, h.Sessions.UserMessages.Count);
        Assert.AreEqual(("s-new", task.Prompt), h.Sessions.UserMessages[0]);

        // 请求口径
        Assert.AreEqual(1, h.Host.Requests.Count);
        var req = h.Host.Requests[0];
        Assert.AreEqual(task.Prompt, req.Input);
        Assert.AreEqual("s-new", req.SessionId);
        Assert.IsTrue(req.EnableTools);
        Assert.AreEqual(ToolPermissionMode.BypassPermissions, req.PermissionMode);
        Assert.IsNotNull(req.AskUserHandlerAsync);
        Assert.IsNotNull(req.SystemPrompt);
        StringAssert.Contains(req.SystemPrompt, "## 你的角色（Agent：汇总助手）");
        StringAssert.Contains(req.SystemPrompt, "你是汇总助手。");
    }

    [TestMethod]
    public async Task Execute_无用量_TotalTokens记0()
    {
        await using var h = new Harness();
        var task = h.AddTask();
        var run = await h.Service.BeginRunAsync("u1", task.TaskId, "Manual");
        h.Host.Run = (_, _) => StreamEvents(new TextDeltaEvent("好"));

        await h.Executor.RunAsync(h.Runtime, task, run.RunId, "Manual");

        var saved = h.Runs.Rows.Single(r => r.RunId == run.RunId);
        Assert.AreEqual(ScheduleRunStatus.Success, saved.Status);
        Assert.AreEqual(0, saved.TotalTokens);
    }

    [TestMethod]
    public async Task Execute_模型错误事件_失败并保留摘要()
    {
        await using var h = new Harness();
        var task = h.AddTask();
        var run = await h.Service.BeginRunAsync("u1", task.TaskId, "Manual");
        h.Host.Run = (_, _) => StreamEvents(new TextDeltaEvent("部分输出"), new ErrorEvent("模型限流"));

        await h.Executor.RunAsync(h.Runtime, task, run.RunId, "Manual");

        var saved = h.Runs.Rows.Single(r => r.RunId == run.RunId);
        Assert.AreEqual(ScheduleRunStatus.Failed, saved.Status);
        Assert.AreEqual("部分输出", saved.Summary);
        Assert.IsNotNull(saved.Error);
        StringAssert.Contains(saved.Error, "模型限流");
    }

    [TestMethod]
    public async Task Execute_工具调用失败_失败并写入错误()
    {
        await using var h = new Harness();
        var task = h.AddTask();
        var run = await h.Service.BeginRunAsync("u1", task.TaskId, "Manual");
        h.Host.Run = (_, _) => StreamEvents(
            new ToolCallFailedEvent("c1", "工具炸了"),
            new TextDeltaEvent("正文"));

        await h.Executor.RunAsync(h.Runtime, task, run.RunId, "Manual");

        var saved = h.Runs.Rows.Single(r => r.RunId == run.RunId);
        Assert.AreEqual(ScheduleRunStatus.Failed, saved.Status);
        Assert.IsNotNull(saved.Error);
        StringAssert.Contains(saved.Error, "工具炸了");
        Assert.AreEqual("正文", saved.Summary);
    }

    [TestMethod]
    public async Task Execute_流抛异常_失败并用安全文案()
    {
        await using var h = new Harness();
        var task = h.AddTask();
        var run = await h.Service.BeginRunAsync("u1", task.TaskId, "Manual");
        h.Host.Run = (_, _) => ThrowStream(new InvalidOperationException("boom"));

        await h.Executor.RunAsync(h.Runtime, task, run.RunId, "Manual");

        var saved = h.Runs.Rows.Single(r => r.RunId == run.RunId);
        Assert.AreEqual(ScheduleRunStatus.Failed, saved.Status);
        Assert.AreEqual("服务端处理失败，请查看服务端日志", saved.Error);
    }

    [TestMethod]
    public async Task Execute_Agent不存在_失败且不建会话()
    {
        await using var h = new Harness();
        h.Agents.Rows.Clear();
        var task = h.AddTask();
        var run = await h.Service.BeginRunAsync("u1", task.TaskId, "Manual");

        await h.Executor.RunAsync(h.Runtime, task, run.RunId, "Manual");

        var saved = h.Runs.Rows.Single(r => r.RunId == run.RunId);
        Assert.AreEqual(ScheduleRunStatus.Failed, saved.Status);
        Assert.AreEqual("关联的智能体不存在或无权访问", saved.Error);
        Assert.AreEqual(0, h.Sessions.Created.Count);
        Assert.AreEqual(0, h.Host.Requests.Count);
        Assert.IsFalse(task.Completed);
    }

    [TestMethod]
    public async Task Execute_工作区为知识库_失败且不建会话()
    {
        await using var h = new Harness();
        h.Workspaces.Rows[0].Type = WorkspaceTypes.LlmWiki;
        var task = h.AddTask();
        var run = await h.Service.BeginRunAsync("u1", task.TaskId, "Manual");

        await h.Executor.RunAsync(h.Runtime, task, run.RunId, "Manual");

        var saved = h.Runs.Rows.Single(r => r.RunId == run.RunId);
        Assert.AreEqual(ScheduleRunStatus.Failed, saved.Status);
        Assert.AreEqual("工作目录不存在或不可用", saved.Error);
        Assert.AreEqual(0, h.Sessions.Created.Count);
        Assert.AreEqual(0, h.Host.Requests.Count);
    }

    [TestMethod]
    public async Task Execute_新建会话打标失败_失败且不执行请求()
    {
        await using var h = new Harness();
        h.Binder.Result = false;
        var task = h.AddTask();
        var run = await h.Service.BeginRunAsync("u1", task.TaskId, "Manual");

        await h.Executor.RunAsync(h.Runtime, task, run.RunId, "Manual");

        var saved = h.Runs.Rows.Single(r => r.RunId == run.RunId);
        Assert.AreEqual(ScheduleRunStatus.Failed, saved.Status);
        StringAssert.Contains(saved.Error, "会话绑定");
        Assert.AreEqual(0, h.Host.Requests.Count);
    }

    [TestMethod]
    public async Task Execute_每次新建会话为false_仍新建并打标()
    {
        await using var h = new Harness();
        var task = h.AddTask(newSessionEachRun: false);
        var run = await h.Service.BeginRunAsync("u1", task.TaskId, "Manual");
        h.Host.Run = (_, _) => StreamEvents(new TextDeltaEvent("好了"));

        await h.Executor.RunAsync(h.Runtime, task, run.RunId, "Manual");

        var saved = h.Runs.Rows.Single(r => r.RunId == run.RunId);
        Assert.AreEqual(ScheduleRunStatus.Success, saved.Status);
        Assert.AreEqual(1, h.Sessions.Created.Count);
        Assert.IsTrue(h.Binder.SetCalls.Any(c => c.SessionId == "s-new" && c.TaskId == task.TaskId));
        Assert.AreEqual("s-new", saved.SessionId);
    }

    [TestMethod]
    public async Task Execute_一次性任务成功_置完成并停用()
    {
        await using var h = new Harness();
        var task = h.AddTask(triggerType: "Once");
        var run = await h.Service.BeginRunAsync("u1", task.TaskId, "Manual");
        h.Host.Run = (_, _) => StreamEvents(new TextDeltaEvent("一次性完成"));

        await h.Executor.RunAsync(h.Runtime, task, run.RunId, "Manual");

        var saved = h.Runs.Rows.Single(r => r.RunId == run.RunId);
        Assert.AreEqual(ScheduleRunStatus.Success, saved.Status);
        Assert.IsTrue(task.Completed);
        Assert.IsFalse(task.Enabled);
        Assert.IsNull(task.NextRunAt);
    }

    [TestMethod]
    public async Task Execute_一次性任务失败_同样置完成并停用()
    {
        await using var h = new Harness();
        var task = h.AddTask(triggerType: "Once");
        var run = await h.Service.BeginRunAsync("u1", task.TaskId, "Manual");
        h.Host.Run = (_, _) => StreamEvents(new ErrorEvent("出错了"));

        await h.Executor.RunAsync(h.Runtime, task, run.RunId, "Manual");

        var saved = h.Runs.Rows.Single(r => r.RunId == run.RunId);
        Assert.AreEqual(ScheduleRunStatus.Failed, saved.Status);
        Assert.IsTrue(task.Completed);
        Assert.IsFalse(task.Enabled);
        Assert.IsNull(task.NextRunAt);
    }

    [TestMethod]
    public async Task Execute_一次性任务前置校验失败_仍置完成并停用()
    {
        await using var h = new Harness();
        h.Agents.Rows.Clear();
        var task = h.AddTask(triggerType: "Once");
        var run = await h.Service.BeginRunAsync("u1", task.TaskId, "Manual");

        await h.Executor.RunAsync(h.Runtime, task, run.RunId, "Manual");

        var saved = h.Runs.Rows.Single(r => r.RunId == run.RunId);
        Assert.AreEqual(ScheduleRunStatus.Failed, saved.Status);
        Assert.AreEqual("关联的智能体不存在或无权访问", saved.Error);
        Assert.IsTrue(task.Completed);
        Assert.IsFalse(task.Enabled);
        Assert.IsNull(task.NextRunAt);
    }

    [TestMethod]
    public async Task Execute_开始时已过期_判超时()
    {
        var t0 = new DateTime(2026, 12, 29, 10, 0, 0, DateTimeKind.Utc);
        var calls = 0;
        DateTime Clock()
        {
            var n = Interlocked.Increment(ref calls);
            return n <= 2 ? t0 : t0.AddMinutes(5);
        }

        await using var h = new Harness(Clock);
        var task = h.AddTask(timeoutMinutes: 1);
        var run = await h.Service.BeginRunAsync("u1", task.TaskId, "Manual");

        await h.Executor.RunAsync(h.Runtime, task, run.RunId, "Manual");

        var saved = h.Runs.Rows.Single(r => r.RunId == run.RunId);
        Assert.AreEqual(ScheduleRunStatus.Failed, saved.Status);
        Assert.AreEqual("执行超时（1 分钟）", saved.Error);
        Assert.AreEqual(0, h.Host.Requests.Count);
    }

    [TestMethod]
    public async Task Execute_剩余时间极短_流被取消后判超时()
    {
        var t0 = new DateTime(2026, 12, 29, 10, 0, 0, DateTimeKind.Utc);
        var calls = 0;
        DateTime Clock()
        {
            var n = Interlocked.Increment(ref calls);
            return n <= 2 ? t0 : n == 3 ? t0.AddSeconds(59.92) : t0.AddMinutes(1);
        }

        await using var h = new Harness(Clock);
        var task = h.AddTask(timeoutMinutes: 1);
        var run = await h.Service.BeginRunAsync("u1", task.TaskId, "Manual");
        h.Host.Run = (_, ct) => BlockUntilCancelled(ct);

        await h.Executor.RunAsync(h.Runtime, task, run.RunId, "Manual");

        var saved = h.Runs.Rows.Single(r => r.RunId == run.RunId);
        Assert.AreEqual(ScheduleRunStatus.Failed, saved.Status);
        Assert.AreEqual("执行超时（1 分钟）", saved.Error);
        Assert.AreEqual(1, h.Host.Requests.Count);
    }

    [TestMethod]
    public async Task Execute_自动续跑_两次用量累加且第二次输入为继续()
    {
        await using var h = new Harness();
        var task = h.AddTask();
        var run = await h.Service.BeginRunAsync("u1", task.TaskId, "Manual");

        h.Host.Run = (_, ct) => h.Host.Requests.Count == 1
            ? FirstAttempt(h.Runtime, "u1", "s-new", ct)
            : SecondAttempt(h.Runtime, "u1", "s-new");

        var outcome = await h.Executor.RunAsync(h.Runtime, task, run.RunId, "Manual");

        Assert.AreEqual(ScheduleRunStatus.Success, outcome.Status);
        var saved = h.Runs.Rows.Single(r => r.RunId == run.RunId);
        Assert.AreEqual(ScheduleRunStatus.Success, saved.Status);
        Assert.AreEqual(450, saved.TotalTokens);
        Assert.AreEqual("续跑完成", saved.Summary);

        Assert.AreEqual(2, h.Host.Requests.Count);
        Assert.AreEqual(task.Prompt, h.Host.Requests[0].Input);
        Assert.AreEqual("继续", h.Host.Requests[1].Input);

        Assert.AreEqual(2, h.Sessions.UserMessages.Count);
        Assert.AreEqual("继续", h.Sessions.UserMessages[1].Content);
    }

    // ---------------- 事件流辅助 ----------------

    private static async IAsyncEnumerable<AgentStreamEvent> StreamEvents(params AgentStreamEvent[] events)
    {
        foreach (var evt in events)
        {
            await Task.Yield();
            yield return evt;
        }
    }

    private static async IAsyncEnumerable<AgentStreamEvent> StreamWithTokens(
        IScheduleRuntime runtime,
        string userId,
        string sessionId,
        long input,
        long output,
        long total,
        params AgentStreamEvent[] events)
    {
        await Task.Yield();
        runtime.Runs.Find(userId, sessionId)?.RunMetrics.ObserveTokens(input, output, 0, total);
        foreach (var evt in events)
        {
            yield return evt;
        }
    }

    private static async IAsyncEnumerable<AgentStreamEvent> ThrowStream(Exception ex)
    {
        await Task.Yield();
        if (ex is not null)
        {
            throw ex;
        }
        yield break;
    }

    private static async IAsyncEnumerable<AgentStreamEvent> BlockUntilCancelled(
        [EnumeratorCancellation] CancellationToken ct)
    {
        await Task.Delay(Timeout.Infinite, ct);
        yield break;
    }

    private static async IAsyncEnumerable<AgentStreamEvent> FirstAttempt(
        IScheduleRuntime runtime, string userId, string sessionId, [EnumeratorCancellation] CancellationToken ct)
    {
        var handle = runtime.Runs.Find(userId, sessionId);
        Assert.IsNotNull(handle);
        handle.RunMetrics.ObserveTokens(100, 50, 0, 150);
        handle.BreakForRunLimit("单回合上限");
        await Task.Delay(Timeout.Infinite, ct);
        yield break;
    }

    private static async IAsyncEnumerable<AgentStreamEvent> SecondAttempt(
        IScheduleRuntime runtime, string userId, string sessionId)
    {
        await Task.Yield();
        var handle = runtime.Runs.Find(userId, sessionId);
        Assert.IsNotNull(handle);
        handle.RunMetrics.ObserveTokens(200, 100, 0, 300);
        yield return new TextDeltaEvent("续跑完成");
    }

    // ---------------- 假件与装配 ----------------

    private sealed class Harness : IAsyncDisposable
    {
        public FakeTaskRepo Tasks { get; } = new();
        public FakeRunRepo Runs { get; } = new();
        public FakeAgentRepo Agents { get; } = new();
        public FakeWorkspaces Workspaces { get; } = new();
        public FakeSessionBinder Binder { get; } = new();
        public FakeSessionManager Sessions { get; } = new();
        public FakeWorkspaceManager WorkspaceManager { get; } = new();
        public FakeAgentHost Host { get; } = new();
        public ScheduleService Service { get; }
        public IScheduleRuntime Runtime { get; }
        public ScheduleExecutor Executor { get; }

        public Harness(Func<DateTime>? clock = null)
        {
            Agents.Rows.Add(new DbAgent { AgentId = "a1", UserId = "u1", Name = "汇总助手", Definition = "你是汇总助手。" });
            Workspaces.Rows.Add(new WorkspaceInfo
            {
                WorkspaceId = "w1",
                Name = "项目",
                RootPath = @"C:\temp\w1",
                Type = WorkspaceTypes.Normal,
            });

            var services = new DiContainer();
            services.AddSingleton<IAgentHost>(Host);
            services.AddSingleton<ISessionManager>(Sessions);
            services.AddSingleton<IPendingUserMessageStore>(Sessions);
            services.AddSingleton<IWorkspaceManagementService>(Workspaces);
            services.AddSingleton<IWorkspaceManager>(WorkspaceManager);
            services.AddSingleton<IManagedAgentRepository>(Agents);
            services.AddSingleton<IScheduleSessionBinder>(Binder);
            services.AddSingleton<IScheduleRunRepository>(Runs);
            services.AddSingleton<IScheduleTaskRepository>(Tasks);
            services.AddSingleton<TokenBudgetOptions>(new TokenBudgetOptions());
            services.AddScoped<UserContextState>();

            var root = services.Build(validateScopes: false, validateOnBuild: false);
            Host.Services = root;

            Runtime = new FakeScheduleRuntime(root);
            Service = new ScheduleService(Tasks, Runs, Agents, Workspaces, Binder);
            Executor = new ScheduleExecutor(Service, null, clock);
        }

        public DbScheduleTask AddTask(string triggerType = "Cron", bool newSessionEachRun = true, int timeoutMinutes = 30)
        {
            var task = new DbScheduleTask
            {
                TaskId = "t1",
                UserId = "u1",
                Name = "每日汇总",
                AgentId = "a1",
                WorkspaceId = "w1",
                Prompt = "汇总今天的进展",
                TriggerType = triggerType,
                Cron = triggerType == ScheduleTriggerTypes.Cron ? "0 9 * * *" : null,
                RunAt = triggerType == ScheduleTriggerTypes.Once ? new DateTime(2026, 12, 30, 9, 0, 0) : null,
                Enabled = true,
                NewSessionEachRun = newSessionEachRun,
                OverlapPolicy = "skip",
                TimeoutMinutes = timeoutMinutes,
            };
            Tasks.Rows.Add(task);
            return task;
        }

        public async ValueTask DisposeAsync()
        {
            try { await Runtime.Runs.DisposeAsync().ConfigureAwait(false); } catch { /* 释放失败不影响断言 */ }
        }
    }

    private sealed class FakeScheduleRuntime : IScheduleRuntime, IAsyncDisposable
    {
        private readonly DiContainer _root;

        public FakeScheduleRuntime(DiContainer root)
        {
            _root = root;
            Shutdown = new CancellationTokenSource();
            Runs = new AgentRunHub(userId => root.CreateUserScope(userId));
        }

        private CancellationTokenSource Shutdown { get; }

        public AgentRunHub Runs { get; }

        public CancellationToken ShutdownToken => Shutdown.Token;

        public DiContainer CreateRequestScope(string userId) => _root.CreateUserScope(userId);

        public Task EnsureUserReadyAsync(string userId) => Task.CompletedTask;

        public async ValueTask DisposeAsync()
        {
            await Runs.DisposeAsync().ConfigureAwait(false);
            Shutdown.Dispose();
        }
    }

    private sealed class FakeAgentHost : IAgentHost
    {
        public bool IsInitialized => true;

        public DiContainer Services { get; set; } = null!;

        public string? CurrentSessionId => null;

        public List<AgentRunRequest> Requests { get; } = [];

        public Func<AgentRunRequest, CancellationToken, IAsyncEnumerable<AgentStreamEvent>>? Run { get; set; }

        public Task InitializeAsync(string sessionId, CancellationToken ct = default, AgentBuildOverrides? overrides = null)
            => Task.CompletedTask;

        public void Reset(string? sessionId = null)
        {
        }

        public IAsyncEnumerable<AgentStreamEvent> RunStreamingAsync(AgentRunRequest request, CancellationToken ct = default)
        {
            Requests.Add(request);
            return Run is null ? Empty() : Run(request, ct);
        }

        private static async IAsyncEnumerable<AgentStreamEvent> Empty()
        {
            await Task.Yield();
            yield break;
        }
    }

    private sealed class FakeSessionManager : ISessionManager, IPendingUserMessageStore
    {
        public string NextSessionId { get; set; } = "s-new";

        public List<(string Title, string? WorkspaceId)> Created { get; } = [];

        public List<(string SessionId, string Content)> UserMessages { get; } = [];

        public SessionInfo? CurrentSession => null;

        public Task<SessionInfo> CreateSessionAsync(string? title = null, string? workspaceId = null)
        {
            Created.Add((title ?? string.Empty, workspaceId));
            return Task.FromResult(new SessionInfo { SessionId = NextSessionId, Title = title });
        }

        public Task SaveUserMessageOnSendAsync(string sessionId, string content)
        {
            UserMessages.Add((sessionId, content));
            return Task.CompletedTask;
        }

        public Task<SessionInfo?> GetSessionAsync(string sessionId) => throw new NotSupportedException();

        public Task<IEnumerable<SessionInfo>> GetUserSessionsAsync() => throw new NotSupportedException();

        public Task UpdateSessionTitleAsync(string sessionId, string title) => throw new NotSupportedException();

        public Task DeleteSessionAsync(string sessionId) => throw new NotSupportedException();

        public Task<SessionMessage> AddMessageAsync(
            string sessionId,
            string role,
            string content,
            int? tokens = null,
            string? thinking = null,
            string? attachments = null,
            string? toolCalls = null,
            string? segments = null,
            int? durationMs = null) => throw new NotSupportedException();

        public Task<IEnumerable<SessionMessage>> GetMessagesAsync(string sessionId, int? limit = null)
            => throw new NotSupportedException();

        public Task<IEnumerable<SessionMessage>> GetLatestMessagesAsync(string sessionId, int count)
            => throw new NotSupportedException();

        public Task ClearMessagesAsync(string sessionId) => throw new NotSupportedException();

        public Task<SessionStats> GetSessionStatsAsync(string sessionId) => throw new NotSupportedException();

        public Task SetCurrentSessionAsync(string sessionId) => throw new NotSupportedException();

        public void ClearCurrentSession()
        {
        }

        public Task ClearAllSessionsAsync(string? workspaceId = null) => throw new NotSupportedException();

        public Task<GlobalSessionStats> GetGlobalStatsAsync(int? days = null) => throw new NotSupportedException();

        public Task<IEnumerable<SessionMessage>> GetActiveMessagesAsync(string sessionId) => throw new NotSupportedException();

        public Task MarkMessagesCompactedAsync(string sessionId, IEnumerable<long> messageIds)
            => throw new NotSupportedException();
    }

    private sealed class FakeWorkspaceManager : IWorkspaceManager
    {
        public Task<WorkspaceInfo> CreateWorkspaceAsync(
            string rootPath,
            string? name = null,
            string type = WorkspaceTypes.Normal,
            string? groupName = null,
            bool isPublic = false) => throw new NotSupportedException();

        public Task TouchAsync(string workspaceId) => throw new NotSupportedException();

        public Task<IEnumerable<WorkspaceInfo>> GetUserWorkspacesAsync()
            => Task.FromResult<IEnumerable<WorkspaceInfo>>(Array.Empty<WorkspaceInfo>());

        public Task<IReadOnlyList<WorkspaceInfo>> GetListedWorkspacesAsync()
            => Task.FromResult<IReadOnlyList<WorkspaceInfo>>(Array.Empty<WorkspaceInfo>());

        public Task<WorkspaceInfo?> SetWorkspaceVisibilityAsync(string workspaceId, bool isPublic, bool isAdmin)
            => throw new NotSupportedException();

        public Task<WorkspaceInfo?> GetWorkspaceAsync(string workspaceId) => throw new NotSupportedException();

        public Task<WorkspaceInfo?> GetByRootPathAsync(string rootPath) => throw new NotSupportedException();

        public Task<bool> IsRootPathUsedByAnyUserAsync(string rootPath) => throw new NotSupportedException();

        public Task<IReadOnlyList<WorkspaceInfo>> SearchByNameAsync(string keyword) => throw new NotSupportedException();

        public Task<bool> EnsureAuthorizedAsync(WorkspaceInfo workspace) => throw new NotSupportedException();

        public Task EnsureConfigDirectoryAsync(WorkspaceInfo workspace) => throw new NotSupportedException();

        public Task<bool> DeleteWorkspaceAsync(string workspaceId) => throw new NotSupportedException();

        public Task<bool> RenameWorkspaceAsync(string workspaceId, string name) => throw new NotSupportedException();

        public string? GetKnownRootPath(string? workspaceId) => null;

        public Task<WorkspaceInfo?> GetVisibleWorkspaceAsync(string workspaceId) => throw new NotSupportedException();

        public Task<IReadOnlyList<WorkspaceInfo>> GetVisibleLlmWikisAsync() => throw new NotSupportedException();

        public Task<WorkspaceInfo?> UpdateLlmWikiGroupAsync(string workspaceId, string groupName)
            => throw new NotSupportedException();

        public Task<WorkspaceInfo?> SetLlmWikiVisibilityAsync(string workspaceId, bool isPublic, bool isAdmin)
            => throw new NotSupportedException();

        public Task<int> RenameLlmWikiGroupAsync(string fromGroup, string toGroup) => throw new NotSupportedException();
    }

    private sealed class FakeTaskRepo : IScheduleTaskRepository
    {
        public List<DbScheduleTask> Rows { get; } = [];

        public Task<DbScheduleTask?> GetAsync(string taskId) =>
            Task.FromResult(Rows.FirstOrDefault(t => t.TaskId == taskId && !t.IsDelete));

        public Task<List<DbScheduleTask>> ListByUserAsync(string userId) =>
            Task.FromResult(Rows.Where(t => t.UserId == userId && !t.IsDelete).ToList());

        public Task<List<DbScheduleTask>> ListDueAsync(DateTime now) =>
            Task.FromResult(Rows.Where(t => ScheduleClock.IsDue(t, now)).OrderBy(t => t.NextRunAt).ToList());

        public Task<bool> InsertAsync(DbScheduleTask task)
        {
            Rows.Add(task);
            return Task.FromResult(true);
        }

        public Task<bool> UpdateAsync(DbScheduleTask task) => Task.FromResult(Rows.Contains(task));

        public Task<bool> LogicDeleteAsync(string taskId, string userId)
        {
            var row = Rows.FirstOrDefault(t => t.TaskId == taskId && t.UserId == userId && !t.IsDelete);
            if (row is null) return Task.FromResult(false);
            row.IsDelete = true;
            return Task.FromResult(true);
        }
    }

    private sealed class FakeRunRepo : IScheduleRunRepository
    {
        public List<DbScheduleRun> Rows { get; } = [];

        public Task<DbScheduleRun?> GetAsync(string runId) =>
            Task.FromResult(Rows.FirstOrDefault(r => r.RunId == runId && !r.IsDelete));

        public Task<List<DbScheduleRun>> ListByTaskAsync(string taskId, string userId, int limit = 50) =>
            Task.FromResult(Rows
                .Where(r => r.TaskId == taskId && r.UserId == userId && !r.IsDelete)
                .OrderByDescending(r => r.StartedAt)
                .Take(limit)
                .ToList());

        public Task<DbScheduleRun?> GetLatestWithSessionAsync(string taskId, string userId) =>
            Task.FromResult(Rows
                .Where(r => r.TaskId == taskId && r.UserId == userId && !r.IsDelete
                    && !string.IsNullOrEmpty(r.SessionId) && r.Status != "Skipped")
                .OrderByDescending(r => r.StartedAt)
                .FirstOrDefault());

        public Task<bool> HasRunningAsync(string taskId) =>
            Task.FromResult(Rows.Any(r => r.TaskId == taskId && !r.IsDelete && r.Status == "Running"));

        public Task<List<DbScheduleRun>> ListRunningAsync() =>
            Task.FromResult(Rows.Where(r => !r.IsDelete && r.Status == "Running").ToList());

        public Task<bool> InsertAsync(DbScheduleRun run)
        {
            Rows.Add(run);
            return Task.FromResult(true);
        }

        public Task<bool> UpdateAsync(DbScheduleRun run) => Task.FromResult(Rows.Contains(run));

        public Task<int> SoftDeleteByTaskAsync(string taskId, string userId)
        {
            var rows = Rows.Where(r => r.TaskId == taskId && r.UserId == userId && !r.IsDelete).ToList();
            foreach (var row in rows) row.IsDelete = true;
            return Task.FromResult(rows.Count);
        }
    }

    private sealed class FakeAgentRepo : IManagedAgentRepository
    {
        public List<DbAgent> Rows { get; } = [];

        public Task<List<DbAgent>> ListVisibleAsync(string userId) =>
            Task.FromResult(Rows.Where(a => !a.IsDelete && (a.UserId == userId || a.Visibility == "shared")).ToList());

        public Task<DbAgent?> GetAsync(string agentId) =>
            Task.FromResult(Rows.FirstOrDefault(a => a.AgentId == agentId && !a.IsDelete));

        public Task<bool> IsNameTakenAsync(string userId, string groupName, string name, string? excludeAgentId)
            => throw new NotSupportedException();

        public Task<bool> InsertAsync(DbAgent agent) => throw new NotSupportedException();

        public Task<bool> UpdateAsync(DbAgent agent) => throw new NotSupportedException();

        public Task<bool> LogicDeleteAsync(string agentId, string userId) => throw new NotSupportedException();

        public Task<int> RenameGroupAsync(string userId, string fromGroupName, string toGroupName)
            => throw new NotSupportedException();

        public Task<IReadOnlyList<AgentUsageRow>> GetUsageAsync(IReadOnlyCollection<string> agentIds)
            => throw new NotSupportedException();

        public Task<IReadOnlyList<AgentSessionRow>> GetRecentSessionsAsync(string agentId, string userId, int limit)
            => throw new NotSupportedException();

        public Task<IReadOnlyDictionary<string, string>> GetOwnerNamesAsync(IReadOnlyCollection<string> userIds)
            => throw new NotSupportedException();
    }

    private sealed class FakeWorkspaces : IWorkspaceManagementService
    {
        public List<WorkspaceInfo> Rows { get; } = [];

        public Task<IReadOnlyList<WorkspaceInfo>> ListAsync(CancellationToken ct = default) =>
            Task.FromResult<IReadOnlyList<WorkspaceInfo>>(Rows);

        public Task<WorkspaceInfo> CreateAsync(string? name, string rootPath, string type, CancellationToken ct = default)
            => throw new NotSupportedException();

        public Task DeleteAsync(string workspaceId, CancellationToken ct = default) => throw new NotSupportedException();

        public Task TouchAsync(string workspaceId, CancellationToken ct = default) => throw new NotSupportedException();

        public Task<WorkspaceInfo?> FindByRootPathAsync(string rootPath, CancellationToken ct = default)
            => throw new NotSupportedException();

        public Task<IReadOnlyList<WorkspaceInfo>> SearchAsync(string keyword, CancellationToken ct = default)
            => throw new NotSupportedException();

        public Task GrantAccessAsync(string workspaceId, CancellationToken ct = default)
            => throw new NotSupportedException();
    }

    private sealed class FakeSessionBinder : IScheduleSessionBinder
    {
        public bool Result { get; set; } = true;

        public List<(string SessionId, string UserId, string? TaskId)> SetCalls { get; } = [];

        public Task<bool> SetScheduleTaskIdAsync(string sessionId, string userId, string? taskId)
        {
            SetCalls.Add((sessionId, userId, taskId));
            return Task.FromResult(Result);
        }

        public Task<int> ClearScheduleTaskIdByTaskAsync(string userId, string taskId) => Task.FromResult(0);
    }
}
