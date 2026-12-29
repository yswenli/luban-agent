/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Schedules
*文件名：ScheduleService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：定时任务服务：校验、保存、启停、删除、查询与执行记录的读写；只依赖最小仓储契约
*
*****************************************************************************/

using LubanAgentCore.Entities;
using LubanAgentCore.Repositories;
using LubanAgentCore.Services.Management;

namespace LubanAgentCore.Services.Schedules;

/// <summary>
/// 定时任务服务契约。
/// </summary>
public interface IScheduleService
{
    /// <summary>列出当前用户的全部任务（未完成优先、启用优先、下次执行升序、创建时间倒序）。</summary>
    /// <param name="userId">归属用户。</param>
    /// <returns>任务摘要列表。</returns>
    Task<List<ScheduleTaskSummaryData>> ListAsync(string userId);

    /// <summary>取任务详情。</summary>
    /// <param name="userId">归属用户。</param>
    /// <param name="taskId">任务标识。</param>
    /// <returns>任务详情。</returns>
    Task<ScheduleTaskDetailData> GetDetailAsync(string userId, string taskId);

    /// <summary>新建或编辑任务。</summary>
    /// <param name="userId">归属用户。</param>
    /// <param name="command">保存命令。</param>
    /// <returns>任务标识。</returns>
    Task<string> SaveAsync(string userId, ScheduleSaveCommand command);

    /// <summary>启用或停用任务。</summary>
    /// <param name="userId">归属用户。</param>
    /// <param name="taskId">任务标识。</param>
    /// <param name="enabled">是否启用。</param>
    /// <returns>更新后的任务摘要。</returns>
    Task<ScheduleTaskSummaryData> ToggleAsync(string userId, string taskId, bool enabled);

    /// <summary>删除任务（任务与执行记录软删，会话标记清空）。</summary>
    /// <param name="userId">归属用户。</param>
    /// <param name="taskId">任务标识。</param>
    Task DeleteAsync(string userId, string taskId);

    /// <summary>列出任务的执行记录与统计。</summary>
    /// <param name="userId">归属用户。</param>
    /// <param name="taskId">任务标识。</param>
    /// <returns>执行记录分页数据。</returns>
    Task<ScheduleRunPageData> ListRunsAsync(string userId, string taskId);

    /// <summary>开始一次执行：插入运行中的执行记录并写任务的最近执行信息。</summary>
    /// <param name="userId">归属用户。</param>
    /// <param name="taskId">任务标识。</param>
    /// <param name="triggerKind">触发来源。</param>
    /// <returns>新建的执行记录。</returns>
    Task<ScheduleRunRecord> BeginRunAsync(string userId, string taskId, string triggerKind);

    /// <summary>写入执行记录的结束信息并回写任务终态。</summary>
    /// <param name="runId">执行记录标识。</param>
    /// <param name="status">终态。</param>
    /// <param name="durationMs">耗时毫秒。</param>
    /// <param name="totalTokens">本轮消耗的 Token。</param>
    /// <param name="summary">摘要。</param>
    /// <param name="error">失败原因。</param>
    /// <param name="completeOnce">一次性任务是否置为已完成并停用。</param>
    Task FinishRunAsync(string runId, string status, int durationMs, int totalTokens, string? summary, string? error, bool completeOnce);

    /// <summary>把会话标识关联到执行记录。</summary>
    /// <param name="runId">执行记录标识。</param>
    /// <param name="sessionId">会话标识。</param>
    Task AttachSessionAsync(string runId, string sessionId);

    /// <summary>记录一次被跳过的触发（不启动执行）。</summary>
    /// <param name="task">到期任务。</param>
    /// <param name="now">当前服务器本地时间。</param>
    /// <param name="summary">跳过原因。</param>
    /// <param name="triggerKind">触发来源。</param>
    Task RecordSkippedAsync(DbScheduleTask task, DateTime now, string summary, string triggerKind = ScheduleTriggerKinds.Scheduled);

    /// <summary>推进任务的 <c>NextRunAt</c>。</summary>
    /// <param name="task">任务实体。</param>
    /// <param name="nextRunAt">新的下次执行时刻。</param>
    Task AdvanceNextRunAsync(DbScheduleTask task, DateTime? nextRunAt);

    /// <summary>扫描到期任务并生成执行计划。</summary>
    /// <param name="now">当前服务器本地时间。</param>
    /// <param name="interval">调度轮询间隔。</param>
    /// <param name="isActive">判断任务是否正在执行。</param>
    /// <returns>到期任务执行计划。</returns>
    Task<List<SchedulePlanItem>> PlanDueAsync(DateTime now, TimeSpan interval, Func<string, bool> isActive);

    /// <summary>
    /// 收敛上次进程中断遗留的 <c>Running</c> 执行记录：置为 <c>Failed</c> 并回写任务最近执行状态。
    /// </summary>
    /// <param name="error">失败原因（写入记录与日志）。</param>
    /// <returns>被收敛的记录条数。</returns>
    /// <remarks>
    /// 宿主启动、调度循环开始前调用。一次性任务随本次中断置终态（<c>Completed = true, Enabled = false, NextRunAt = null</c>），
    /// 与「只要触发过即置终态」的约定一致，避免被当作离线补跑重复执行；Cron 任务保持排期不变。
    /// </remarks>
    Task<int> RecoverInterruptedRunsAsync(string error);
}

/// <summary>
/// 定时任务保存命令。
/// </summary>
/// <param name="TaskId">任务标识；为空表示新建。</param>
/// <param name="Name">任务名称。</param>
/// <param name="AgentId">关联的智能体。</param>
/// <param name="WorkspaceId">工作目录标识。</param>
/// <param name="TriggerType">触发类型：<c>Cron</c> / <c>Once</c>。</param>
/// <param name="Cron">cron 表达式（<c>Cron</c> 时必填）。</param>
/// <param name="RunAt">一次性执行时间（<c>Once</c> 时必填）。</param>
/// <param name="Prompt">执行指令。</param>
/// <param name="Enabled">是否启用。</param>
/// <param name="NewSessionEachRun">是否每次任务新建会话。</param>
/// <param name="TimeoutMinutes">单次执行超时（分钟）；为空表示保留原值（新建 30）。</param>
public sealed record ScheduleSaveCommand(
    string? TaskId,
    string? Name,
    string? AgentId,
    string? WorkspaceId,
    string? TriggerType,
    string? Cron,
    DateTime? RunAt,
    string? Prompt,
    bool Enabled,
    bool NewSessionEachRun,
    int? TimeoutMinutes);

/// <summary>
/// 定时任务列表行。
/// </summary>
/// <param name="TaskId">任务标识。</param>
/// <param name="Name">任务名称。</param>
/// <param name="AgentId">关联的智能体标识。</param>
/// <param name="AgentName">关联的智能体名称。</param>
/// <param name="WorkspaceId">工作目录标识。</param>
/// <param name="WorkspaceName">工作目录名称。</param>
/// <param name="TriggerType">触发类型。</param>
/// <param name="Cron">cron 表达式。</param>
/// <param name="RunAt">一次性执行时间。</param>
/// <param name="Enabled">是否启用。</param>
/// <param name="Completed">一次性任务是否已完成。</param>
/// <param name="NewSessionEachRun">是否每次任务新建会话。</param>
/// <param name="TimeoutMinutes">单次执行超时（分钟）。</param>
/// <param name="NextRunAt">下次执行时刻。</param>
/// <param name="LastRunAt">最近一次触发时刻。</param>
/// <param name="LastRunStatus">最近一次执行终态。</param>
/// <param name="LastRunId">最近一次执行记录标识。</param>
/// <param name="LastRunSessionId">最近一次执行使用的会话。</param>
public sealed record ScheduleTaskSummaryData(
    string TaskId,
    string Name,
    string AgentId,
    string AgentName,
    string WorkspaceId,
    string WorkspaceName,
    string TriggerType,
    string? Cron,
    DateTime? RunAt,
    bool Enabled,
    bool Completed,
    bool NewSessionEachRun,
    int TimeoutMinutes,
    DateTime? NextRunAt,
    DateTime? LastRunAt,
    string? LastRunStatus,
    string? LastRunId,
    string? LastRunSessionId);

/// <summary>
/// 定时任务详情。
/// </summary>
/// <param name="TaskId">任务标识。</param>
/// <param name="Name">任务名称。</param>
/// <param name="AgentId">关联的智能体标识。</param>
/// <param name="AgentName">关联的智能体名称。</param>
/// <param name="WorkspaceId">工作目录标识。</param>
/// <param name="WorkspaceName">工作目录名称。</param>
/// <param name="Prompt">执行指令。</param>
/// <param name="TriggerType">触发类型。</param>
/// <param name="Cron">cron 表达式。</param>
/// <param name="RunAt">一次性执行时间。</param>
/// <param name="Enabled">是否启用。</param>
/// <param name="Completed">一次性任务是否已完成。</param>
/// <param name="NewSessionEachRun">是否每次任务新建会话。</param>
/// <param name="TimeoutMinutes">单次执行超时（分钟）。</param>
/// <param name="OverlapPolicy">重叠策略。</param>
/// <param name="ToolPolicy">工具策略。</param>
/// <param name="NextRunAt">下次执行时刻。</param>
/// <param name="LastRunAt">最近一次触发时刻。</param>
/// <param name="LastRunStatus">最近一次执行终态。</param>
/// <param name="LastRunId">最近一次执行记录标识。</param>
/// <param name="LastRunSessionId">最近一次执行使用的会话。</param>
public sealed record ScheduleTaskDetailData(
    string TaskId,
    string Name,
    string AgentId,
    string AgentName,
    string WorkspaceId,
    string WorkspaceName,
    string Prompt,
    string TriggerType,
    string? Cron,
    DateTime? RunAt,
    bool Enabled,
    bool Completed,
    bool NewSessionEachRun,
    int TimeoutMinutes,
    string OverlapPolicy,
    string ToolPolicy,
    DateTime? NextRunAt,
    DateTime? LastRunAt,
    string? LastRunStatus,
    string? LastRunId,
    string? LastRunSessionId);

/// <summary>
/// 一条执行记录。
/// </summary>
/// <param name="RunId">执行记录标识。</param>
/// <param name="TaskId">任务标识。</param>
/// <param name="SessionId">使用的会话。</param>
/// <param name="TriggerKind">触发来源。</param>
/// <param name="Status">状态。</param>
/// <param name="StartedAt">开始时刻。</param>
/// <param name="EndedAt">结束时刻。</param>
/// <param name="DurationMs">耗时毫秒。</param>
/// <param name="TotalTokens">本轮消耗的 Token。</param>
/// <param name="Summary">摘要。</param>
/// <param name="Error">失败原因。</param>
public sealed record ScheduleRunRecord(
    string RunId,
    string TaskId,
    string? SessionId,
    string TriggerKind,
    string Status,
    DateTime StartedAt,
    DateTime? EndedAt,
    int? DurationMs,
    int TotalTokens,
    string? Summary,
    string? Error);

/// <summary>
/// 执行记录列表与统计。
/// </summary>
/// <param name="Items">执行记录（按开始时间倒序）。</param>
/// <param name="Total">已结束次数（仅计成功与失败）。</param>
/// <param name="Success">成功次数。</param>
/// <param name="Failed">失败次数。</param>
/// <param name="AvgDurationMs">平均耗时毫秒（仅计有耗时的已结束记录）。</param>
public sealed record ScheduleRunPageData(
    IReadOnlyList<ScheduleRunRecord> Items,
    int Total,
    int Success,
    int Failed,
    int AvgDurationMs);

/// <summary>
/// 定时任务运行期的固定提示文案（调度器与接口层共用）。
/// </summary>
public static class ScheduleMessages
{
    /// <summary>任务正在执行，不能再次触发。</summary>
    public const string TaskRunning = "该任务正在执行中";

    /// <summary>一次性任务已完成，如需重跑请编辑改期。</summary>
    public const string OnceCompletedRerun = "一次性任务已完成，如需重跑请编辑改期";

    /// <summary>复用会话正在使用中，本次跳过。</summary>
    public const string SessionBusySkipped = "会话正在使用中，本次跳过";

    /// <summary>一次性任务上一次执行尚未结束，本次已跳过。</summary>
    public const string OnceBusySkipped = "上一次执行尚未结束，本次已跳过";

    /// <summary>进程离线补跑的摘要前缀。</summary>
    public const string CatchUpPrefix = "进程离线补跑";

    /// <summary>宿主停止/进程中断导致本轮失败的文案（与执行器中 HostShutdown 中断文案一致）。</summary>
    public const string HostShutdown = "服务已关闭，本轮中断";
}

/// <summary>定时任务参数校验失败（映射 400）。</summary>
public sealed class ScheduleValidationException : Exception
{
    /// <summary>创建校验失败异常。</summary>
    /// <param name="message">错误文案。</param>
    public ScheduleValidationException(string message) : base(message)
    {
    }
}

/// <summary>定时任务不存在或无权访问（映射 404）。</summary>
public sealed class ScheduleNotFoundException : Exception
{
    /// <summary>创建未找到异常。</summary>
    /// <param name="message">错误文案。</param>
    public ScheduleNotFoundException(string message) : base(message)
    {
    }
}

/// <summary>定时任务状态冲突（映射 409）。</summary>
public sealed class ScheduleConflictException : Exception
{
    /// <summary>创建冲突异常。</summary>
    /// <param name="message">错误文案。</param>
    public ScheduleConflictException(string message) : base(message)
    {
    }
}

/// <summary>
/// 定时任务服务实现。
/// </summary>
public sealed class ScheduleService : IScheduleService
{
    private const int MaxNameLength = 64;
    private const int MaxPromptLength = 8000;
    private const int DefaultTimeoutMinutes = 30;
    private const int MaxTimeoutMinutes = 1440;

    private readonly IScheduleTaskRepository _tasks;
    private readonly IScheduleRunRepository _runs;
    private readonly IManagedAgentRepository _agents;
    private readonly IWorkspaceManagementService _workspaces;
    private readonly IScheduleSessionBinder _sessions;
    private readonly Func<DateTime> _now;

    /// <summary>
    /// 创建定时任务服务。
    /// </summary>
    /// <param name="tasks">任务仓储。</param>
    /// <param name="runs">执行记录仓储。</param>
    /// <param name="agents">Agent 仓储。</param>
    /// <param name="workspaces">工作区管理服务。</param>
    /// <param name="sessions">会话标记绑定。</param>
    /// <param name="now">时钟；为空时用 <see cref="DateTime.Now"/>。</param>
    public ScheduleService(
        IScheduleTaskRepository tasks,
        IScheduleRunRepository runs,
        IManagedAgentRepository agents,
        IWorkspaceManagementService workspaces,
        IScheduleSessionBinder sessions,
        Func<DateTime>? now = null)
    {
        _tasks = tasks ?? throw new ArgumentNullException(nameof(tasks));
        _runs = runs ?? throw new ArgumentNullException(nameof(runs));
        _agents = agents ?? throw new ArgumentNullException(nameof(agents));
        _workspaces = workspaces ?? throw new ArgumentNullException(nameof(workspaces));
        _sessions = sessions ?? throw new ArgumentNullException(nameof(sessions));
        _now = now ?? (() => DateTime.Now);
    }

    /// <inheritdoc />
    public async Task<List<ScheduleTaskSummaryData>> ListAsync(string userId)
    {
        var tasks = await _tasks.ListByUserAsync(userId).ConfigureAwait(false);
        var (agentNames, workspaceNames) = await LoadNamesAsync(userId).ConfigureAwait(false);

        var list = new List<ScheduleTaskSummaryData>(tasks.Count);
        foreach (var task in tasks)
        {
            var latest = await _runs.GetLatestWithSessionAsync(task.TaskId, userId).ConfigureAwait(false);
            list.Add(ToSummary(task, agentNames, workspaceNames, latest?.SessionId));
        }

        return list
            .OrderBy(t => t.Completed)
            .ThenByDescending(t => t.Enabled)
            .ThenBy(t => t.NextRunAt is null ? 1 : 0)
            .ThenBy(t => t.NextRunAt ?? DateTime.MaxValue)
            .ThenByDescending(t => t.TaskId)
            .ToList();
    }

    /// <inheritdoc />
    public async Task<ScheduleTaskDetailData> GetDetailAsync(string userId, string taskId)
    {
        var task = await GetOwnedAsync(userId, taskId).ConfigureAwait(false);
        var (agentNames, workspaceNames) = await LoadNamesAsync(userId).ConfigureAwait(false);
        var latest = await _runs.GetLatestWithSessionAsync(task.TaskId, userId).ConfigureAwait(false);

        return new ScheduleTaskDetailData(
            task.TaskId,
            task.Name,
            task.AgentId,
            agentNames.GetValueOrDefault(task.AgentId, string.Empty),
            task.WorkspaceId,
            workspaceNames.GetValueOrDefault(task.WorkspaceId, string.Empty),
            task.Prompt,
            task.TriggerType,
            task.Cron,
            task.RunAt,
            task.Enabled,
            task.Completed,
            task.NewSessionEachRun,
            task.TimeoutMinutes,
            task.OverlapPolicy,
            task.ToolPolicy,
            task.NextRunAt,
            task.LastRunAt,
            task.LastRunStatus,
            task.LastRunId,
            latest?.SessionId);
    }

    /// <inheritdoc />
    public async Task<string> SaveAsync(string userId, ScheduleSaveCommand command)
    {
        ArgumentNullException.ThrowIfNull(command);

        var existing = string.IsNullOrWhiteSpace(command.TaskId)
            ? null
            : await GetOwnedAsync(userId, command.TaskId.Trim()).ConfigureAwait(false);

        var name = (command.Name ?? string.Empty).Trim();
        if (name.Length == 0) throw new ScheduleValidationException("名称不能为空");
        if (name.Length > MaxNameLength) throw new ScheduleValidationException("名称不能超过 64 个字符");

        var prompt = (command.Prompt ?? string.Empty).Trim();
        if (prompt.Length == 0) throw new ScheduleValidationException("执行指令不能为空");
        if (prompt.Length > MaxPromptLength) throw new ScheduleValidationException("执行指令不能超过 8000 个字符");

        var agentId = (command.AgentId ?? string.Empty).Trim();
        var agent = agentId.Length == 0 ? null : await _agents.GetAsync(agentId).ConfigureAwait(false);
        if (agent is null || agent.IsDelete || agent.UserId != userId)
            throw new ScheduleValidationException("关联的智能体不存在或无权访问");

        var workspaceId = (command.WorkspaceId ?? string.Empty).Trim();
        var workspaces = await _workspaces.ListAsync().ConfigureAwait(false);
        var workspace = workspaces.FirstOrDefault(w => w.WorkspaceId == workspaceId);
        if (workspace is null) throw new ScheduleValidationException("工作目录不存在或无权访问");
        if (workspace.Type == WorkspaceTypes.LlmWiki) throw new ScheduleValidationException("知识库工作区不能用于定时任务");

        var triggerType = command.TriggerType?.Trim() ?? string.Empty;
        if (triggerType != ScheduleTriggerTypes.Cron && triggerType != ScheduleTriggerTypes.Once)
            throw new ScheduleValidationException("触发类型不合法");

        var now = _now();
        string? cron = null;
        DateTime? runAt = null;
        if (triggerType == ScheduleTriggerTypes.Cron)
        {
            cron = (command.Cron ?? string.Empty).Trim();
            if (!ScheduleClock.IsValidCron(cron))
                throw new ScheduleValidationException("cron 表达式不合法（需 5 段：分 时 日 月 周）");
        }
        else
        {
            runAt = command.RunAt;
            if (runAt is null) throw new ScheduleValidationException("执行时间必须在将来");
            // 已完成的一次性任务只允许改名称/指令等，未改期时不得因时间已过而拒绝
            var unchanged = existing is not null
                && existing.TriggerType == ScheduleTriggerTypes.Once
                && existing.RunAt == runAt;
            if (!unchanged && runAt.Value <= now)
                throw new ScheduleValidationException("执行时间必须在将来");
        }

        if (command.TimeoutMinutes is int timeout && (timeout < 1 || timeout > MaxTimeoutMinutes))
            throw new ScheduleValidationException("超时时间必须在 1 到 1440 分钟之间");

        var enabled = command.Enabled;
        var completed = existing?.Completed ?? false;

        if (existing is null)
        {
            var timeoutMinutes = command.TimeoutMinutes
                ?? DefaultTimeoutMinutes;

            existing = new DbScheduleTask
            {
                TaskId = Guid.NewGuid().ToString("N"),
                UserId = userId,
                OverlapPolicy = "skip",
                ToolPolicy = "BypassPermissions",
                Completed = false,
            };

            ApplyFields();
            existing.TimeoutMinutes = timeoutMinutes;

            if (!await _tasks.InsertAsync(existing).ConfigureAwait(false))
                throw new InvalidOperationException("新建定时任务失败");
        }
        else
        {
            if (existing.TriggerType == ScheduleTriggerTypes.Once && existing.Completed)
            {
                var runAtChanged = existing.RunAt != runAt;
                var triggerChanged = triggerType != ScheduleTriggerTypes.Once;
                if (runAtChanged || triggerChanged)
                {
                    completed = false;
                }
                else
                {
                    // 保持已完成终态：强制停用，不允许重新启用
                    enabled = false;
                }
            }

            ApplyFields();
            if (command.TimeoutMinutes is int timeoutMinutes && timeoutMinutes > 0)
                existing.TimeoutMinutes = timeoutMinutes;
            existing.UpdateTime = now;

            if (!await _tasks.UpdateAsync(existing).ConfigureAwait(false))
                throw new InvalidOperationException("更新定时任务失败");
        }

        return existing.TaskId;

        void ApplyFields()
        {
            existing.Name = name;
            existing.AgentId = agentId;
            existing.WorkspaceId = workspaceId;
            existing.Prompt = prompt;
            existing.TriggerType = triggerType;
            existing.Cron = cron;
            existing.RunAt = runAt;
            existing.NewSessionEachRun = command.NewSessionEachRun;
            existing.Completed = completed;
            existing.Enabled = enabled;
            try
            {
                existing.NextRunAt = enabled
                    ? ScheduleClock.NextFor(triggerType, cron, runAt, now, TimeZoneInfo.Local)
                    : null;
            }
            catch (FormatException)
            {
                throw new ScheduleValidationException("cron 表达式不合法（需 5 段：分 时 日 月 周）");
            }
            if (string.IsNullOrEmpty(existing.OverlapPolicy)) existing.OverlapPolicy = "skip";
            if (string.IsNullOrEmpty(existing.ToolPolicy)) existing.ToolPolicy = "BypassPermissions";
        }
    }

    /// <inheritdoc />
    public async Task<ScheduleTaskSummaryData> ToggleAsync(string userId, string taskId, bool enabled)
    {
        var task = await GetOwnedAsync(userId, taskId).ConfigureAwait(false);
        var now = _now();

        if (enabled)
        {
            if (task.TriggerType == ScheduleTriggerTypes.Once && task.Completed)
                throw new ScheduleConflictException("一次性任务已完成，请先编辑改期后再启用");

            task.Enabled = true;
            task.NextRunAt = task.TriggerType == ScheduleTriggerTypes.Once
                ? task.RunAt
                : ScheduleClock.NextCron(task.Cron ?? string.Empty, now, TimeZoneInfo.Local);
        }
        else
        {
            task.Enabled = false;
            task.NextRunAt = null;
        }

        task.UpdateTime = now;
        await _tasks.UpdateAsync(task).ConfigureAwait(false);

        var (agentNames, workspaceNames) = await LoadNamesAsync(userId).ConfigureAwait(false);
        var latest = await _runs.GetLatestWithSessionAsync(task.TaskId, userId).ConfigureAwait(false);
        return ToSummary(task, agentNames, workspaceNames, latest?.SessionId);
    }

    /// <inheritdoc />
    public async Task DeleteAsync(string userId, string taskId)
    {
        var task = await GetOwnedAsync(userId, taskId).ConfigureAwait(false);
        await _tasks.LogicDeleteAsync(task.TaskId, userId).ConfigureAwait(false);
        await _runs.SoftDeleteByTaskAsync(task.TaskId, userId).ConfigureAwait(false);
        await _sessions.ClearScheduleTaskIdByTaskAsync(userId, task.TaskId).ConfigureAwait(false);
    }

    /// <inheritdoc />
    public async Task<ScheduleRunPageData> ListRunsAsync(string userId, string taskId)
    {
        var task = await GetOwnedAsync(userId, taskId).ConfigureAwait(false);
        var runs = await _runs.ListByTaskAsync(task.TaskId, userId).ConfigureAwait(false);

        var items = runs.Select(ToRecord).ToList();
        var finished = runs
            .Where(r => r.Status == ScheduleRunStatus.Success || r.Status == ScheduleRunStatus.Failed)
            .ToList();

        var success = finished.Count(r => r.Status == ScheduleRunStatus.Success);
        var failed = finished.Count(r => r.Status == ScheduleRunStatus.Failed);
        var durations = finished.Where(r => r.DurationMs.HasValue).Select(r => r.DurationMs!.Value).ToList();
        var avgDurationMs = durations.Count == 0 ? 0 : (int)Math.Round(durations.Average());

        return new ScheduleRunPageData(items, finished.Count, success, failed, avgDurationMs);
    }

    /// <inheritdoc />
    public async Task<ScheduleRunRecord> BeginRunAsync(string userId, string taskId, string triggerKind)
    {
        var task = await GetOwnedAsync(userId, taskId).ConfigureAwait(false);
        if (task.TriggerType == ScheduleTriggerTypes.Once && task.Completed)
            throw new ScheduleConflictException(ScheduleMessages.OnceCompletedRerun);

        var now = _now();
        var run = new DbScheduleRun
        {
            RunId = Guid.NewGuid().ToString("N"),
            TaskId = task.TaskId,
            UserId = userId,
            TriggerKind = triggerKind,
            Status = ScheduleRunStatus.Running,
            StartedAt = now,
        };

        if (!await _runs.InsertAsync(run).ConfigureAwait(false))
            throw new InvalidOperationException("写入执行记录失败");

        task.LastRunAt = now;
        task.LastRunId = run.RunId;
        task.LastRunStatus = null;
        task.UpdateTime = now;
        await _tasks.UpdateAsync(task).ConfigureAwait(false);

        return ToRecord(run);
    }

    /// <inheritdoc />
    public async Task FinishRunAsync(string runId, string status, int durationMs, int totalTokens, string? summary, string? error, bool completeOnce)
    {
        var run = await _runs.GetAsync(runId).ConfigureAwait(false);
        if (run is null) return;

        var now = _now();
        run.Status = status;
        run.EndedAt = now;
        run.DurationMs = durationMs;
        run.TotalTokens = totalTokens;
        run.Summary = summary;
        run.Error = error;
        await _runs.UpdateAsync(run).ConfigureAwait(false);

        var task = await _tasks.GetAsync(run.TaskId).ConfigureAwait(false);
        if (task is null) return;

        task.LastRunStatus = status;
        if (completeOnce && task.TriggerType == ScheduleTriggerTypes.Once)
        {
            task.Completed = true;
            task.Enabled = false;
            task.NextRunAt = null;
        }

        task.UpdateTime = now;
        await _tasks.UpdateAsync(task).ConfigureAwait(false);
    }

    /// <inheritdoc />
    public async Task AttachSessionAsync(string runId, string sessionId)
    {
        var run = await _runs.GetAsync(runId).ConfigureAwait(false);
        if (run is null) return;

        run.SessionId = sessionId;
        await _runs.UpdateAsync(run).ConfigureAwait(false);
    }

    /// <inheritdoc />
    public async Task RecordSkippedAsync(DbScheduleTask task, DateTime now, string summary, string triggerKind = ScheduleTriggerKinds.Scheduled)
    {
        ArgumentNullException.ThrowIfNull(task);

        var run = new DbScheduleRun
        {
            RunId = Guid.NewGuid().ToString("N"),
            TaskId = task.TaskId,
            UserId = task.UserId,
            TriggerKind = triggerKind,
            Status = ScheduleRunStatus.Skipped,
            StartedAt = now,
            EndedAt = now,
            DurationMs = 0,
            Summary = summary,
        };

        await _runs.InsertAsync(run).ConfigureAwait(false);

        task.LastRunAt = now;
        task.LastRunId = run.RunId;
        task.LastRunStatus = ScheduleRunStatus.Skipped;

        if (task.TriggerType == ScheduleTriggerTypes.Once)
        {
            // 一次性任务被跳过同样置终态，避免下一 tick 再次命中而无限重试
            task.Completed = true;
            task.Enabled = false;
            task.NextRunAt = null;
        }
        else
        {
            task.NextRunAt = ScheduleClock.AfterRun(task, now, TimeZoneInfo.Local);
        }

        task.UpdateTime = now;
        await _tasks.UpdateAsync(task).ConfigureAwait(false);
    }

    /// <inheritdoc />
    public async Task AdvanceNextRunAsync(DbScheduleTask task, DateTime? nextRunAt)
    {
        ArgumentNullException.ThrowIfNull(task);
        task.NextRunAt = nextRunAt;
        task.UpdateTime = _now();
        await _tasks.UpdateAsync(task).ConfigureAwait(false);
    }

    /// <inheritdoc />
    public async Task<List<SchedulePlanItem>> PlanDueAsync(DateTime now, TimeSpan interval, Func<string, bool> isActive)
    {
        var due = await _tasks.ListDueAsync(now).ConfigureAwait(false);
        return SchedulePlanner.Plan(due, isActive, now, interval, TimeZoneInfo.Local).ToList();
    }

    /// <inheritdoc />
    public async Task<int> RecoverInterruptedRunsAsync(string error)
    {
        var message = string.IsNullOrWhiteSpace(error) ? ScheduleMessages.HostShutdown : error.Trim();
        var recovered = 0;

        foreach (var run in await _runs.ListRunningAsync().ConfigureAwait(false))
        {
            var now = _now();
            var elapsed = (now - run.StartedAt).TotalMilliseconds;
            run.Status = ScheduleRunStatus.Failed;
            run.EndedAt = now;
            run.DurationMs = (int)Math.Clamp(elapsed, 0, int.MaxValue);
            run.Error = message;
            await _runs.UpdateAsync(run).ConfigureAwait(false);

            var task = await _tasks.GetAsync(run.TaskId).ConfigureAwait(false);
            if (task is not null && string.Equals(task.LastRunId, run.RunId, StringComparison.Ordinal))
            {
                task.LastRunStatus = ScheduleRunStatus.Failed;
                if (task.TriggerType == ScheduleTriggerTypes.Once)
                {
                    // 一次性任务只要启动过即置终态，避免被当作离线补跑重复执行
                    task.Completed = true;
                    task.Enabled = false;
                    task.NextRunAt = null;
                }
                task.UpdateTime = now;
                await _tasks.UpdateAsync(task).ConfigureAwait(false);
            }

            recovered++;
        }

        return recovered;
    }

    private async Task<DbScheduleTask> GetOwnedAsync(string userId, string taskId)
    {
        var task = await _tasks.GetAsync(taskId).ConfigureAwait(false);
        if (task is null || task.UserId != userId)
            throw new ScheduleNotFoundException("定时任务不存在或无权访问");
        return task;
    }

    private async Task<(Dictionary<string, string> Agents, Dictionary<string, string> Workspaces)> LoadNamesAsync(string userId)
    {
        var agentNames = new Dictionary<string, string>(StringComparer.Ordinal);
        foreach (var agent in await _agents.ListVisibleAsync(userId).ConfigureAwait(false))
            agentNames[agent.AgentId] = agent.Name ?? string.Empty;

        var workspaceNames = new Dictionary<string, string>(StringComparer.Ordinal);
        foreach (var workspace in await _workspaces.ListAsync().ConfigureAwait(false))
            workspaceNames[workspace.WorkspaceId] = workspace.Name ?? string.Empty;

        return (agentNames, workspaceNames);
    }

    private static ScheduleTaskSummaryData ToSummary(
        DbScheduleTask task,
        Dictionary<string, string> agentNames,
        Dictionary<string, string> workspaceNames,
        string? lastRunSessionId)
        => new(
            task.TaskId,
            task.Name,
            task.AgentId,
            agentNames.GetValueOrDefault(task.AgentId, string.Empty),
            task.WorkspaceId,
            workspaceNames.GetValueOrDefault(task.WorkspaceId, string.Empty),
            task.TriggerType,
            task.Cron,
            task.RunAt,
            task.Enabled,
            task.Completed,
            task.NewSessionEachRun,
            task.TimeoutMinutes,
            task.NextRunAt,
            task.LastRunAt,
            task.LastRunStatus,
            task.LastRunId,
            lastRunSessionId);

    private static ScheduleRunRecord ToRecord(DbScheduleRun run)
        => new(
            run.RunId,
            run.TaskId,
            run.SessionId,
            run.TriggerKind,
            run.Status,
            run.StartedAt,
            run.EndedAt,
            run.DurationMs,
            run.TotalTokens,
            run.Summary,
            run.Error);
}
