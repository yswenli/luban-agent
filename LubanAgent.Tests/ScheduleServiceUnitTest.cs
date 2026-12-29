/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：ScheduleServiceUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：定时任务服务单测——用内存假仓储覆盖校验、保存、启停、删除，不触发 LuBanOrm
*
*****************************************************************************/

using LubanAgentCore.Entities;
using LubanAgentCore.Models;
using LubanAgentCore.Repositories;
using LubanAgentCore.Services;
using LubanAgentCore.Services.Management;
using LubanAgentCore.Services.Schedules;

namespace LubanAgent.Tests;

[TestClass]
public class ScheduleServiceUnitTest
{
    private static ScheduleService Create(FakeTaskRepo tasks, FakeRunRepo? runs = null,
        FakeAgentRepo? agents = null, FakeWorkspaces? ws = null, FakeSessionBinder? sessions = null,
        DateTime? now = null)
    {
        if (ws is null)
        {
            ws = new FakeWorkspaces();
            ws.Rows.Add(new WorkspaceInfo { WorkspaceId = "w1", Name = "项目一", Type = WorkspaceTypes.Normal });
        }

        return new(tasks, runs ?? new FakeRunRepo(), agents ?? FakeAgentRepo.Owned(), ws,
            sessions ?? new FakeSessionBinder(), () => now ?? new DateTime(2026, 12, 28, 10, 0, 0));
    }

    [TestMethod]
    public async Task Save_名称为空_校验失败()
    {
        var ex = await Assert.ThrowsExactlyAsync<ScheduleValidationException>(() =>
            Create(new FakeTaskRepo()).SaveAsync("u1", new ScheduleSaveCommand(null, " ", "a1", "w1", "Cron", "0 9 * * *", null, "指令", true, true, null)));
        Assert.AreEqual("名称不能为空", ex.Message);
    }

    [TestMethod]
    public async Task Save_Agent非本人_校验失败()
    {
        var agents = new FakeAgentRepo();
        agents.Rows.Add(new DbAgent { AgentId = "a1", UserId = "u2", Name = "他人" });
        var ex = await Assert.ThrowsExactlyAsync<ScheduleValidationException>(() =>
            Create(new FakeTaskRepo(), agents: agents).SaveAsync("u1",
                new ScheduleSaveCommand(null, "名", "a1", "w1", "Cron", "0 9 * * *", null, "指令", true, true, null)));
        Assert.AreEqual("关联的智能体不存在或无权访问", ex.Message);
    }

    [TestMethod]
    public async Task Save_知识库工作区_校验失败()
    {
        var ws = new FakeWorkspaces();
        ws.Rows.Add(new WorkspaceInfo { WorkspaceId = "w1", Name = "知识库", Type = WorkspaceTypes.LlmWiki });
        var ex = await Assert.ThrowsExactlyAsync<ScheduleValidationException>(() =>
            Create(new FakeTaskRepo(), ws: ws).SaveAsync("u1",
                new ScheduleSaveCommand(null, "名", "a1", "w1", "Cron", "0 9 * * *", null, "指令", true, true, null)));
        Assert.AreEqual("知识库工作区不能用于定时任务", ex.Message);
    }

    [TestMethod]
    public async Task Save_Cron非法含6段_校验失败()
    {
        var ex = await Assert.ThrowsExactlyAsync<ScheduleValidationException>(() =>
            Create(new FakeTaskRepo()).SaveAsync("u1",
                new ScheduleSaveCommand(null, "名", "a1", "w1", "Cron", "0 0 9 * * *", null, "指令", true, true, null)));
        Assert.AreEqual("cron 表达式不合法（需 5 段：分 时 日 月 周）", ex.Message);
    }

    [TestMethod]
    public async Task Save_新建Cron_算出NextRunAt()
    {
        var tasks = new FakeTaskRepo();
        var id = await Create(tasks).SaveAsync("u1",
            new ScheduleSaveCommand(null, "名", "a1", "w1", "Cron", "0 9 * * *", null, "指令", true, true, null));

        var saved = tasks.Rows.Single(t => t.TaskId == id);
        Assert.AreEqual(new DateTime(2026, 12, 29, 9, 0, 0), saved.NextRunAt);
        Assert.AreEqual("skip", saved.OverlapPolicy);
        Assert.AreEqual("BypassPermissions", saved.ToolPolicy);
        Assert.IsTrue(saved.Completed == false);
    }

    [TestMethod]
    public async Task Save_编辑一次性改期_清Completed并重排()
    {
        var tasks = new FakeTaskRepo();
        tasks.Rows.Add(new DbScheduleTask
        {
            TaskId = "t1", UserId = "u1", Name = "旧", AgentId = "a1", WorkspaceId = "w1", Prompt = "旧",
            TriggerType = "Once", RunAt = new DateTime(2026, 12, 28, 9, 0, 0), Enabled = false, Completed = true,
            NextRunAt = null, TimeoutMinutes = 30, NewSessionEachRun = true,
        });

        await Create(tasks).SaveAsync("u1", new ScheduleSaveCommand(
            "t1", "旧", "a1", "w1", "Once", null, new DateTime(2026, 12, 29, 9, 0, 0), "旧", true, true, null));

        var saved = tasks.Rows.Single(t => t.TaskId == "t1");
        Assert.IsFalse(saved.Completed);
        Assert.IsTrue(saved.Enabled);
        Assert.AreEqual(new DateTime(2026, 12, 29, 9, 0, 0), saved.NextRunAt);
    }

    [TestMethod]
    public async Task Save_已完成一次性_强制停用()
    {
        var tasks = new FakeTaskRepo();
        var runAt = new DateTime(2026, 12, 28, 9, 0, 0);
        tasks.Rows.Add(new DbScheduleTask
        {
            TaskId = "t1", UserId = "u1", Name = "旧", AgentId = "a1", WorkspaceId = "w1", Prompt = "旧",
            TriggerType = "Once", RunAt = runAt, Enabled = false, Completed = true, TimeoutMinutes = 30, NewSessionEachRun = true,
        });

        await Create(tasks).SaveAsync("u1", new ScheduleSaveCommand(
            "t1", "旧", "a1", "w1", "Once", null, runAt, "旧", true /*enabled*/, true, null));

        var saved = tasks.Rows.Single(t => t.TaskId == "t1");
        Assert.IsTrue(saved.Completed);
        Assert.IsFalse(saved.Enabled);
        Assert.IsNull(saved.NextRunAt);
    }

    [TestMethod]
    public async Task Save_任务非本人_NotFound()
    {
        var tasks = new FakeTaskRepo();
        tasks.Rows.Add(new DbScheduleTask { TaskId = "t1", UserId = "u2", Name = "x", AgentId = "a1", WorkspaceId = "w1", Prompt = "p", TriggerType = "Cron", Cron = "0 9 * * *" });

        await Assert.ThrowsExactlyAsync<ScheduleNotFoundException>(() => Create(tasks).SaveAsync("u1",
            new ScheduleSaveCommand("t1", "名", "a1", "w1", "Cron", "0 9 * * *", null, "指令", true, true, null)));
    }

    [TestMethod]
    public async Task Toggle_停用清NextRunAt_启用重算()
    {
        var tasks = new FakeTaskRepo();
        tasks.Rows.Add(new DbScheduleTask
        {
            TaskId = "t1", UserId = "u1", Name = "x", AgentId = "a1", WorkspaceId = "w1", Prompt = "p",
            TriggerType = "Cron", Cron = "0 9 * * *", Enabled = false, NextRunAt = null, TimeoutMinutes = 30,
        });
        var svc = Create(tasks);

        var enabled = await svc.ToggleAsync("u1", "t1", true);
        Assert.AreEqual(new DateTime(2026, 12, 29, 9, 0, 0), enabled.NextRunAt);
        Assert.IsTrue(enabled.Enabled);

        var disabled = await svc.ToggleAsync("u1", "t1", false);
        Assert.IsNull(disabled.NextRunAt);
        Assert.IsFalse(disabled.Enabled);
    }

    [TestMethod]
    public async Task Toggle_启用已完成一次性_冲突()
    {
        var tasks = new FakeTaskRepo();
        tasks.Rows.Add(new DbScheduleTask { TaskId = "t1", UserId = "u1", Name = "x", TriggerType = "Once", RunAt = DateTime.Now.AddHours(-1), Enabled = false, Completed = true, AgentId = "a1", WorkspaceId = "w1", Prompt = "p" });

        await Assert.ThrowsExactlyAsync<ScheduleConflictException>(() => Create(tasks).ToggleAsync("u1", "t1", true));
    }

    [TestMethod]
    public async Task Toggle_启用已过未完成一次性_NextRunAt等于RunAt()
    {
        var tasks = new FakeTaskRepo();
        var runAt = new DateTime(2026, 12, 28, 9, 0, 0);
        tasks.Rows.Add(new DbScheduleTask { TaskId = "t1", UserId = "u1", Name = "x", TriggerType = "Once", RunAt = runAt, Enabled = false, Completed = false, AgentId = "a1", WorkspaceId = "w1", Prompt = "p" });

        var res = await Create(tasks).ToggleAsync("u1", "t1", true);
        Assert.AreEqual(runAt, res.NextRunAt);
    }

    [TestMethod]
    public async Task Delete_软删任务与run_并清会话标记()
    {
        var tasks = new FakeTaskRepo();
        var runs = new FakeRunRepo();
        var sessions = new FakeSessionBinder();
        tasks.Rows.Add(new DbScheduleTask { TaskId = "t1", UserId = "u1", Name = "x", AgentId = "a1", WorkspaceId = "w1", Prompt = "p", TriggerType = "Cron", Cron = "0 9 * * *" });
        runs.Rows.Add(new DbScheduleRun { RunId = "r1", TaskId = "t1", UserId = "u1", Status = "Success" });

        await Create(tasks, runs, sessions: sessions).DeleteAsync("u1", "t1");

        Assert.IsTrue(tasks.Rows.Single(t => t.TaskId == "t1").IsDelete);
        Assert.IsTrue(runs.Rows.Single(r => r.RunId == "r1").IsDelete);
        Assert.AreEqual("t1", sessions.ClearedTaskId);
    }

    [TestMethod]
    public async Task RecoverInterruptedRuns_把残留Running置Failed并回写任务()
    {
        var tasks = new FakeTaskRepo();
        var runs = new FakeRunRepo();
        tasks.Rows.Add(new DbScheduleTask
        {
            TaskId = "t1", UserId = "u1", Name = "x", AgentId = "a1", WorkspaceId = "w1", Prompt = "p",
            TriggerType = "Cron", Cron = "0 9 * * *", Enabled = true, Completed = false,
            LastRunId = "r1", LastRunStatus = null, TimeoutMinutes = 30,
        });
        runs.Rows.Add(new DbScheduleRun
        {
            RunId = "r1", TaskId = "t1", UserId = "u1", TriggerKind = "Scheduled",
            Status = "Running", StartedAt = new DateTime(2026, 12, 28, 9, 50, 0),
        });
        runs.Rows.Add(new DbScheduleRun
        {
            RunId = "r0", TaskId = "t1", UserId = "u1", TriggerKind = "Scheduled",
            Status = "Success", StartedAt = new DateTime(2026, 12, 27, 9, 0, 0),
            EndedAt = new DateTime(2026, 12, 27, 9, 1, 0), DurationMs = 60000,
        });

        var svc = Create(tasks, runs);
        var count = await svc.RecoverInterruptedRunsAsync(ScheduleMessages.HostShutdown);

        Assert.AreEqual(1, count);
        var run = runs.Rows.Single(r => r.RunId == "r1");
        Assert.AreEqual("Failed", run.Status);
        Assert.AreEqual(new DateTime(2026, 12, 28, 10, 0, 0), run.EndedAt);
        Assert.AreEqual(600000, run.DurationMs);
        Assert.AreEqual(ScheduleMessages.HostShutdown, run.Error);

        var task = tasks.Rows.Single(t => t.TaskId == "t1");
        Assert.AreEqual("Failed", task.LastRunStatus);
        Assert.IsFalse(task.Completed);
        Assert.IsTrue(task.Enabled);

        // 另一条成功记录不受影响；重复调用无副作用
        var done = runs.Rows.Single(r => r.RunId == "r0");
        Assert.AreEqual("Success", done.Status);
        Assert.IsNull(done.Error);
        Assert.AreEqual(0, await svc.RecoverInterruptedRunsAsync(ScheduleMessages.HostShutdown));
    }

    [TestMethod]
    public async Task RecoverInterruptedRuns_一次性残留Running置终态不再补跑()
    {
        var tasks = new FakeTaskRepo();
        var runs = new FakeRunRepo();
        tasks.Rows.Add(new DbScheduleTask
        {
            TaskId = "t1", UserId = "u1", Name = "x", AgentId = "a1", WorkspaceId = "w1", Prompt = "p",
            TriggerType = "Once", RunAt = new DateTime(2026, 12, 28, 9, 30, 0),
            Enabled = true, Completed = false, NextRunAt = new DateTime(2026, 12, 28, 9, 30, 0),
            LastRunId = "r1", LastRunStatus = null, TimeoutMinutes = 30,
        });
        runs.Rows.Add(new DbScheduleRun
        {
            RunId = "r1", TaskId = "t1", UserId = "u1", TriggerKind = "Scheduled",
            Status = "Running", StartedAt = new DateTime(2026, 12, 28, 9, 30, 0),
        });

        var svc = Create(tasks, runs);
        Assert.AreEqual(1, await svc.RecoverInterruptedRunsAsync(ScheduleMessages.HostShutdown));

        var task = tasks.Rows.Single(t => t.TaskId == "t1");
        Assert.IsTrue(task.Completed);
        Assert.IsFalse(task.Enabled);
        Assert.IsNull(task.NextRunAt);
        Assert.AreEqual("Failed", task.LastRunStatus);
        Assert.IsFalse(ScheduleClock.IsDue(task, new DateTime(2026, 12, 28, 10, 0, 0)));
    }

    [TestMethod]
    public async Task RecoverInterruptedRuns_非最近执行不覆盖任务状态()
    {
        var tasks = new FakeTaskRepo();
        var runs = new FakeRunRepo();
        tasks.Rows.Add(new DbScheduleTask
        {
            TaskId = "t1", UserId = "u1", Name = "x", AgentId = "a1", WorkspaceId = "w1", Prompt = "p",
            TriggerType = "Cron", Cron = "0 9 * * *", Enabled = true, Completed = false,
            LastRunId = "r2", LastRunStatus = "Success", TimeoutMinutes = 30,
        });
        runs.Rows.Add(new DbScheduleRun
        {
            RunId = "r1", TaskId = "t1", UserId = "u1", TriggerKind = "Manual",
            Status = "Running", StartedAt = new DateTime(2026, 12, 28, 8, 0, 0),
        });
        runs.Rows.Add(new DbScheduleRun
        {
            RunId = "r2", TaskId = "t1", UserId = "u1", TriggerKind = "Scheduled",
            Status = "Success", StartedAt = new DateTime(2026, 12, 28, 9, 0, 0),
            EndedAt = new DateTime(2026, 12, 28, 9, 1, 0), DurationMs = 60000,
        });

        var svc = Create(tasks, runs);
        Assert.AreEqual(1, await svc.RecoverInterruptedRunsAsync(ScheduleMessages.HostShutdown));

        Assert.AreEqual("Failed", runs.Rows.Single(r => r.RunId == "r1").Status);
        var task = tasks.Rows.Single(t => t.TaskId == "t1");
        Assert.AreEqual("Success", task.LastRunStatus);
        Assert.AreEqual("r2", task.LastRunId);
    }

    // ---------------- 假件 ----------------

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

        public static FakeAgentRepo Owned()
        {
            var repo = new FakeAgentRepo();
            repo.Rows.Add(new DbAgent { AgentId = "a1", UserId = "u1", Name = "我的智能体" });
            return repo;
        }

        public Task<List<DbAgent>> ListVisibleAsync(string userId) =>
            Task.FromResult(Rows.Where(a => !a.IsDelete && (a.UserId == userId || a.Visibility == "shared")).ToList());

        public Task<DbAgent?> GetAsync(string agentId) =>
            Task.FromResult(Rows.FirstOrDefault(a => a.AgentId == agentId && !a.IsDelete));

        public Task<bool> IsNameTakenAsync(string userId, string groupName, string name, string? excludeAgentId) => throw new NotSupportedException();

        public Task<bool> InsertAsync(DbAgent agent) => throw new NotSupportedException();

        public Task<bool> UpdateAsync(DbAgent agent) => throw new NotSupportedException();

        public Task<bool> LogicDeleteAsync(string agentId, string userId) => throw new NotSupportedException();

        public Task<int> RenameGroupAsync(string userId, string fromGroupName, string toGroupName) => throw new NotSupportedException();

        public Task<IReadOnlyList<AgentUsageRow>> GetUsageAsync(IReadOnlyCollection<string> agentIds) => throw new NotSupportedException();

        public Task<IReadOnlyList<AgentSessionRow>> GetRecentSessionsAsync(string agentId, string userId, int limit) => throw new NotSupportedException();

        public Task<IReadOnlyDictionary<string, string>> GetOwnerNamesAsync(IReadOnlyCollection<string> userIds) => throw new NotSupportedException();
    }

    private sealed class FakeWorkspaces : IWorkspaceManagementService
    {
        public List<WorkspaceInfo> Rows { get; } = [];

        public Task<IReadOnlyList<WorkspaceInfo>> ListAsync(CancellationToken ct = default) =>
            Task.FromResult<IReadOnlyList<WorkspaceInfo>>(Rows);

        public Task<WorkspaceInfo> CreateAsync(string? name, string rootPath, string type, CancellationToken ct = default) => throw new NotSupportedException();

        public Task DeleteAsync(string workspaceId, CancellationToken ct = default) => throw new NotSupportedException();

        public Task TouchAsync(string workspaceId, CancellationToken ct = default) => throw new NotSupportedException();

        public Task<WorkspaceInfo?> FindByRootPathAsync(string rootPath, CancellationToken ct = default) => throw new NotSupportedException();

        public Task<IReadOnlyList<WorkspaceInfo>> SearchAsync(string keyword, CancellationToken ct = default) => throw new NotSupportedException();

        public Task GrantAccessAsync(string workspaceId, CancellationToken ct = default) => throw new NotSupportedException();
    }

    private sealed class FakeSessionBinder : IScheduleSessionBinder
    {
        public string? ClearedTaskId { get; private set; }

        public Task<bool> SetScheduleTaskIdAsync(string sessionId, string userId, string? taskId) => Task.FromResult(true);

        public Task<int> ClearScheduleTaskIdByTaskAsync(string userId, string taskId)
        {
            ClearedTaskId = taskId;
            return Task.FromResult(1);
        }
    }
}
