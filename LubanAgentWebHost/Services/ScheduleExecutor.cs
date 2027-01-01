/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：ScheduleExecutor
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/29
*描述：定时任务执行器：无人值守轮次（会话准备、请求口径、自动续跑累加、超时/停机/取消收尾）
*
*****************************************************************************/

using Microsoft.Extensions.Logging;

namespace LubanAgentWebHost.Services;

/// <summary>
/// 定时任务执行器依赖的最小运行时契约（<see cref="AgentWebRuntime"/> 实现本接口）。
/// </summary>
/// <remarks>
/// 拆出窄接口是为了让执行器单测不构造 <see cref="AgentWebRuntime"/>（其构造会创建用户认证服务，
/// 触达 ORM 静态初始化），可直接提供假件。
/// </remarks>
public interface IScheduleRuntime
{
    /// <summary>按用户派生根作用域；调用方负责释放。</summary>
    /// <param name="userId">用户标识。</param>
    /// <returns>已回填身份的作用域容器。</returns>
    DiContainer CreateRequestScope(string userId);

    /// <summary>确保该用户的工作区与插件已初始化（每个用户只执行一次）。</summary>
    /// <param name="userId">用户标识。</param>
    /// <returns>初始化任务。</returns>
    Task EnsureUserReadyAsync(string userId);

    /// <summary>进行中轮次的登记中心。</summary>
    AgentRunHub Runs { get; }

    /// <summary>进程关闭令牌。</summary>
    CancellationToken ShutdownToken { get; }
}

/// <summary>轮次被取消后的收口动作。</summary>
public enum ScheduleAttemptAction
{
    /// <summary>单回合上限熔断且允许自动续跑：只累加本次数据，不写终态，原样重抛。</summary>
    Continue,

    /// <summary>进程停机导致本轮中断。</summary>
    FinishShutdown,

    /// <summary>用户取消 / 抢占 / 熔断后不可续跑等取消类收尾。</summary>
    FinishCancelled,

    /// <summary>整轮截止时间已到。</summary>
    FinishTimeout
}

/// <summary>
/// 取消收口判定入参（全为值，无 IO、无句柄，直接可单测）。
/// </summary>
/// <param name="InterruptionKind">轮次句柄登记的中断分类。</param>
/// <param name="CanAutoContinue">当前是否允许自动续跑。</param>
/// <param name="Shutdown">进程关闭令牌是否已取消。</param>
/// <param name="TokenCancelled">轮次令牌本身是否被取消（用户取消 / 抢占）。</param>
/// <param name="DeadlinePassed">整轮截止时间是否已到。</param>
public sealed record ScheduleAttemptContext(
    InterruptKind? InterruptionKind,
    bool CanAutoContinue,
    bool Shutdown,
    bool TokenCancelled,
    bool DeadlinePassed);

/// <summary>
/// 定时任务执行器的纯策略判定。
/// </summary>
public static class ScheduleRunPolicy
{
    /// <summary>
    /// 判定取消后的收口动作：停机优先于一切 → 熔断续跑 → 用户取消 → 超时 → 其余按取消。
    /// </summary>
    /// <param name="ctx">判定入参。</param>
    /// <returns>收口动作。</returns>
    public static ScheduleAttemptAction Decide(ScheduleAttemptContext ctx)
    {
        if (ctx.Shutdown) return ScheduleAttemptAction.FinishShutdown;
        if (ctx.InterruptionKind == InterruptKind.RunLimit && ctx.CanAutoContinue) return ScheduleAttemptAction.Continue;
        if (ctx.TokenCancelled) return ScheduleAttemptAction.FinishCancelled;
        if (ctx.DeadlinePassed) return ScheduleAttemptAction.FinishTimeout;
        return ScheduleAttemptAction.FinishCancelled;
    }

    /// <summary>超时的错误文案。</summary>
    /// <param name="task">定时任务。</param>
    /// <returns>错误文案。</returns>
    public static string TimeoutError(DbScheduleTask task) => $"执行超时（{task.TimeoutMinutes} 分钟）";
}

/// <summary>一次执行的结果摘要（供调度器写日志与兜底）。</summary>
/// <param name="Status">终态（见 <see cref="ScheduleRunStatus"/>）。</param>
/// <param name="TotalTokens">本轮消耗的 Token（跨续跑累加）。</param>
/// <param name="Summary">输出摘要。</param>
/// <param name="Error">失败原因。</param>
public sealed record ScheduleRunOutcome(string Status, int TotalTokens, string? Summary, string? Error);

/// <summary>
/// 定时任务执行器：在已有执行记录上跑一轮无人值守对话并落终态。
/// </summary>
/// <remarks>
/// 执行记录（<c>Running</c>）与任务的 <c>LastRunAt/LastRunId</c> 由调用方在触发时写入，
/// 本类只负责确定会话、启动轮次、收集输出并在整轮真正结束时写终态。
/// 自动续跑（单回合上限熔断）时同一轮次体可能被多次调用，终态只在最后一次尝试写入。
/// </remarks>
public sealed class ScheduleExecutor(IScheduleService schedule, ILogger? log = null, Func<DateTime>? utcNow = null)
{
    /// <summary>摘要累计的字符上限，超出后停止写入。</summary>
    private const int MaxSummaryLength = 1000;

    private readonly Func<DateTime> _utcNow = utcNow ?? (() => DateTime.UtcNow);

    /// <summary>
    /// 执行一轮定时任务：校验依赖、确定会话、启动轮次并等待整轮终态。
    /// </summary>
    /// <param name="runtime">WebHost 运行时。</param>
    /// <param name="task">定时任务。</param>
    /// <param name="runId">本次执行记录标识（调用方已插入 <c>Running</c> 记录）。</param>
    /// <param name="triggerKind">触发来源（见 <see cref="ScheduleTriggerKinds"/>）。</param>
    /// <returns>本次执行结果。</returns>
    public async Task<ScheduleRunOutcome> RunAsync(
        IScheduleRuntime runtime, DbScheduleTask task, string runId, string triggerKind)
    {
        ArgumentNullException.ThrowIfNull(runtime);
        ArgumentNullException.ThrowIfNull(task);

        var startedUtc = _utcNow();
        var completeOnce = task.TriggerType == ScheduleTriggerTypes.Once;

        await using var scope = runtime.CreateRequestScope(task.UserId);

        try
        {
            await runtime.EnsureUserReadyAsync(task.UserId).ConfigureAwait(false);
        }
        catch (Exception ex)
        {
            log?.LogWarning(ex, "定时任务用户初始化失败：userId={UserId}", task.UserId);
            return await FailAsync(runId, task, startedUtc, WebApi.SafeErrorMessage(ex)).ConfigureAwait(false);
        }

        if (scope.GetService(typeof(IAgentHost)) is not IAgentHost)
        {
            return await FailAsync(runId, task, startedUtc,
                "LuBan Agent 未启用：请检查 appsettings 的 LuBanAgent 节与数据库配置").ConfigureAwait(false);
        }

        var agentRepo = scope.GetService(typeof(IManagedAgentRepository)) as IManagedAgentRepository;
        var agent = agentRepo is null ? null : await agentRepo.GetAsync(task.AgentId).ConfigureAwait(false);
        if (agent is null || agent.IsDelete || !string.Equals(agent.UserId, task.UserId, StringComparison.Ordinal))
        {
            return await FailAsync(runId, task, startedUtc, "关联的智能体不存在或无权访问").ConfigureAwait(false);
        }

        WorkspaceInfo? workspace = null;
        if (scope.GetService(typeof(IWorkspaceManagementService)) is IWorkspaceManagementService workspaceService)
        {
            try
            {
                var list = await workspaceService.ListAsync().ConfigureAwait(false);
                workspace = list.FirstOrDefault(w =>
                    string.Equals(w.WorkspaceId, task.WorkspaceId, StringComparison.Ordinal));
            }
            catch (Exception ex)
            {
                log?.LogWarning(ex, "定时任务读取工作目录失败：taskId={TaskId}", task.TaskId);
            }
        }
        if (workspace is null || workspace.Type == WorkspaceTypes.LlmWiki)
        {
            return await FailAsync(runId, task, startedUtc, "工作目录不存在或不可用").ConfigureAwait(false);
        }

        if (scope.GetService(typeof(ISessionManager)) is not ISessionManager sessions)
        {
            return await FailAsync(runId, task, startedUtc, "会话服务不可用").ConfigureAwait(false);
        }

        var sessionRepo = scope.GetService(typeof(SessionRepository)) as SessionRepository;
        var binder = scope.GetService(typeof(IScheduleSessionBinder)) as IScheduleSessionBinder ?? sessionRepo;
        var runRepo = scope.GetService(typeof(IScheduleRunRepository)) as IScheduleRunRepository;

        // 确定会话：每次新建，或复用最近一次已打标且同工作区的会话
        string? sessionId = null;
        var reused = false;
        if (!task.NewSessionEachRun && sessionRepo is not null && runRepo is not null)
        {
            var latest = await runRepo.GetLatestWithSessionAsync(task.TaskId, task.UserId).ConfigureAwait(false);
            var candidate = latest?.SessionId;
            if (!string.IsNullOrWhiteSpace(candidate))
            {
                var existing = await sessionRepo.GetBySessionIdAsync(candidate!, task.UserId).ConfigureAwait(false);
                if (existing is not null
                    && string.Equals(existing.WorkspaceId, task.WorkspaceId, StringComparison.Ordinal)
                    && string.Equals(existing.ScheduleTaskId ?? string.Empty, task.TaskId ?? string.Empty, StringComparison.Ordinal))
                {
                    sessionId = candidate;
                    reused = true;
                }
            }
        }

        if (!reused)
        {
            SessionInfo created;
            try
            {
                created = await sessions.CreateSessionAsync(task.Name, task.WorkspaceId).ConfigureAwait(false);
            }
            catch (Exception ex)
            {
                log?.LogWarning(ex, "定时任务创建会话失败：taskId={TaskId}", task.TaskId);
                return await FailAsync(runId, task, startedUtc, WebApi.SafeErrorMessage(ex)).ConfigureAwait(false);
            }

            sessionId = created.SessionId;

            if (sessionRepo is not null
                && !await sessionRepo.SetAgentIdAsync(sessionId, task.UserId, agent.AgentId).ConfigureAwait(false))
            {
                await TrySoftDeleteSessionAsync(sessionRepo, sessionId, task.UserId).ConfigureAwait(false);
                return await FailAsync(runId, task, startedUtc, "会话绑定 Agent 失败，请稍后重试").ConfigureAwait(false);
            }

            if (binder is null
                || !await binder.SetScheduleTaskIdAsync(sessionId, task.UserId, task.TaskId).ConfigureAwait(false))
            {
                if (sessionRepo is not null)
                {
                    await TrySoftDeleteSessionAsync(sessionRepo, sessionId, task.UserId).ConfigureAwait(false);
                }
                return await FailAsync(runId, task, startedUtc, "会话绑定定时任务失败，请稍后重试").ConfigureAwait(false);
            }

            if (sessionRepo is not null
                && !string.IsNullOrWhiteSpace(agent.Provider)
                && !string.IsNullOrWhiteSpace(agent.ModelName))
            {
                await sessionRepo
                    .UpdateModelAsync(sessionId, task.UserId, agent.Provider!, agent.ModelName!)
                    .ConfigureAwait(false);
            }
        }
        else
        {
            if (sessionRepo is not null)
            {
                // 任务换了 Agent 时沿用会话：幂等补写当前 AgentId
                try
                {
                    await sessionRepo.SetAgentIdAsync(sessionId!, task.UserId, agent.AgentId).ConfigureAwait(false);
                }
                catch (Exception ex)
                {
                    log?.LogWarning(ex, "定时任务复用会话补写 Agent 失败：sessionId={SessionId}", sessionId);
                }
            }

            if (runtime.Runs.IsRunning(task.UserId, sessionId!))
            {
                await TryFinishAsync(runId, task, ScheduleRunStatus.Skipped, startedUtc, 0,
                    ScheduleMessages.SessionBusySkipped, null, completeOnce).ConfigureAwait(false);
                return new ScheduleRunOutcome(ScheduleRunStatus.Skipped, 0, ScheduleMessages.SessionBusySkipped, null);
            }
        }

        await schedule.AttachSessionAsync(runId, sessionId!).ConfigureAwait(false);

        // 整轮绝对截止时间：跨自动续跑不重置
        var deadline = _utcNow() + TimeSpan.FromMinutes(Math.Max(1, task.TimeoutMinutes));
        // 定时任务只跑普通工作区（LlmWiki 已在上方拒绝），配置人设前缀与 Web 聊天同口径
        var configuredSystem = (scope.GetService(typeof(IOptions<LuBanAgentOptions>)) as IOptions<LuBanAgentOptions>)
            ?.Value.SystemPrompt;

        long totalTokens = 0;
        var summary = new StringBuilder();
        var toolErrors = new List<string>();
        var completion = new TaskCompletionSource<ScheduleRunOutcome>(TaskCreationOptions.RunContinuationsAsynchronously);

        void CaptureAttempt(AgentRunHandle h)
        {
            var metrics = h.RunMetrics;
            if (metrics.MeasuredRequests > 0)
            {
                totalTokens += metrics.TotalTokens;
            }
        }

        int Tokens() => (int)Math.Clamp(totalTokens, 0, int.MaxValue);

        void AppendSummary(string? delta)
        {
            if (string.IsNullOrEmpty(delta) || summary.Length >= MaxSummaryLength) return;
            var remaining = MaxSummaryLength - summary.Length;
            summary.Append(delta.Length <= remaining ? delta : delta[..remaining]);
        }

        string? SummaryText()
        {
            var text = summary.ToString().Trim();
            if (text.Length == 0) return null;
            if (triggerKind == ScheduleTriggerKinds.CatchUp)
            {
                return $"{ScheduleMessages.CatchUpPrefix}：{text}";
            }
            return text;
        }

        string? FinalError(string? error, List<string> errors)
        {
            if (error is not null) return error;
            return errors.Count == 0 ? null : string.Join("；", errors);
        }

        Func<AgentRunHandle, CancellationToken, Task> body = async (handle, ct) =>
        {
            try
            {
                var isContinuation = handle.IsContinuation;
                var turnInput = isContinuation ? handle.AutoContinuePrompt ?? "继续" : task.Prompt;
                // 续跑时把上一轮交接摘要并入本轮系统提示，避免干净上下文里从零重查
                var systemPrompt = AgentPromptComposer.Compose(
                    null, null, null, agent.Name, agent.Definition, allowAgent: true, configuredSystem,
                    isContinuation ? handle.AutoContinueHandoff : null);

                // 发送即落库：中断/超时/取消时历史里也能看到本轮提问
                if (handle.Host.Services.GetService(typeof(IPendingUserMessageStore)) is IPendingUserMessageStore pendingUserStore)
                {
                    try
                    {
                        await pendingUserStore.SaveUserMessageOnSendAsync(sessionId!, turnInput).ConfigureAwait(false);
                    }
                    catch (Exception ex)
                    {
                        log?.LogWarning(ex, "定时任务提问落库失败：sessionId={SessionId}", sessionId);
                    }
                }

                handle.SetPendingUserInput(turnInput);
                handle.SetUserPrompt(turnInput);
                var initialTodo = await WebAgentService.LoadTodoSnapshotAsync(handle.Host.Services, sessionId!, ct)
                    .ConfigureAwait(false);
                handle.SetInitialTodoSnapshot(initialTodo);

                using var linked = CancellationTokenSource.CreateLinkedTokenSource(ct, runtime.ShutdownToken);
                var remaining = deadline - _utcNow();
                if (remaining <= TimeSpan.Zero)
                {
                    throw new OperationCanceledException("定时任务执行超时", linked.Token);
                }
                linked.CancelAfter(remaining);

                var host = handle.Host.Services.GetRequiredService<IAgentHost>();
                var request = new AgentRunRequest
                {
                    Input = turnInput,
                    SessionId = sessionId,
                    EnableTools = true,
                    PermissionMode = ToolPermissionMode.BypassPermissions,
                    SystemPrompt = systemPrompt,
                    AskUserHandlerAsync = (_, _) => Task.FromResult(UserQuestionResult.Unavailable(
                        "当前为定时任务无人值守执行，无法向用户提问；请根据已有信息自行判断并继续。")),
                };

                string? error = null;
                await foreach (var evt in host.RunStreamingAsync(request, linked.Token)
                    .WithCancellation(linked.Token)
                    .ConfigureAwait(false))
                {
                    if (AgentEventProtocol.ToFrame(evt) is { } frame)
                    {
                        handle.Publish(AgentSseFrame.Create(frame.Name, frame.Payload));
                    }

                    switch (evt)
                    {
                        case TextDeltaEvent delta:
                            AppendSummary(delta.Delta);
                            break;
                        case ErrorEvent err:
                            if (error is null && !string.IsNullOrWhiteSpace(err.Message)) error = err.Message;
                            break;
                        case ToolCallFailedEvent failed:
                            if (!string.IsNullOrWhiteSpace(failed.Error)) toolErrors.Add(failed.Error);
                            else if (!string.IsNullOrWhiteSpace(failed.CallId)) toolErrors.Add($"工具调用失败（{failed.CallId}）");
                            break;
                    }
                }

                // 整轮正常结束：写终态
                CaptureAttempt(handle);
                var finalError = FinalError(error, toolErrors);
                var status = error is null && toolErrors.Count == 0
                    ? ScheduleRunStatus.Success
                    : ScheduleRunStatus.Failed;
                await TryFinishAsync(runId, task, status, startedUtc, Tokens(), SummaryText(), finalError, completeOnce)
                    .ConfigureAwait(false);
                completion.TrySetResult(new ScheduleRunOutcome(status, Tokens(), SummaryText(), finalError));
            }
            catch (OperationCanceledException)
            {
                var budgetOptions = scope.GetService(typeof(TokenBudgetOptions)) as TokenBudgetOptions;
                var deadlinePassed = _utcNow() >= deadline;
                var action = ScheduleRunPolicy.Decide(new ScheduleAttemptContext(
                    handle.Interruption?.Kind,
                    handle.CanAutoContinue(budgetOptions),
                    runtime.ShutdownToken.IsCancellationRequested,
                    ct.IsCancellationRequested,
                    deadlinePassed));

                if (action == ScheduleAttemptAction.Continue)
                {
                    // 单回合上限熔断且可续跑：累加本次数据、不写终态，原样重抛让轮次中心拉起续跑
                    CaptureAttempt(handle);
                    throw;
                }

                CaptureAttempt(handle);
                var (kind, reason, message) = DescribeFinish(action, task, handle);
                await TryFinishAsync(runId, task, ScheduleRunStatus.Failed, startedUtc, Tokens(), SummaryText(), message, completeOnce)
                    .ConfigureAwait(false);
                handle.MarkInterrupted(kind, reason);
                runtime.Runs.Cancel(task.UserId, sessionId!, handle.RunId);
                completion.TrySetResult(new ScheduleRunOutcome(ScheduleRunStatus.Failed, Tokens(), SummaryText(), message));
                throw new OperationCanceledException(handle.Token);
            }
            catch (Exception ex)
            {
                CaptureAttempt(handle);
                var message = WebApi.SafeErrorMessage(ex);
                log?.LogWarning(ex, "定时任务执行异常：runId={RunId} taskId={TaskId}", runId, task.TaskId);
                await TryFinishAsync(runId, task, ScheduleRunStatus.Failed, startedUtc, Tokens(), SummaryText(), message, completeOnce)
                    .ConfigureAwait(false);
                completion.TrySetResult(new ScheduleRunOutcome(ScheduleRunStatus.Failed, Tokens(), SummaryText(), message));
                // 正常返回：轮次中心按 Done 结束本轮，不再按异常终态处理
            }
        };

        try
        {
            await runtime.Runs.StartAsync(task.UserId, sessionId!, body).ConfigureAwait(false);
        }
        catch (Exception ex)
        {
            log?.LogWarning(ex, "定时任务启动轮次失败：runId={RunId} taskId={TaskId}", runId, task.TaskId);
            return await FailAsync(runId, task, startedUtc, WebApi.SafeErrorMessage(ex)).ConfigureAwait(false);
        }

        return await completion.Task.ConfigureAwait(false);
    }

    /// <summary>取消收尾时的中断分类、原因与错误文案。</summary>
    private static (InterruptKind Kind, string Reason, string Error) DescribeFinish(
        ScheduleAttemptAction action, DbScheduleTask task, AgentRunHandle handle)
    {
        if (action == ScheduleAttemptAction.FinishShutdown)
        {
            return (InterruptKind.HostShutdown, ScheduleMessages.HostShutdown, ScheduleMessages.HostShutdown);
        }

        if (action == ScheduleAttemptAction.FinishTimeout)
        {
            var message = ScheduleRunPolicy.TimeoutError(task);
            return (InterruptKind.Failed, message, message);
        }

        if (handle.Interruption?.Kind == InterruptKind.RunLimit)
        {
            var message = string.IsNullOrWhiteSpace(handle.RunLimitReason)
                ? "单回合上限触发收口，无法继续自动续跑"
                : handle.RunLimitReason!;
            return (InterruptKind.RunLimit, message, message);
        }

        return (InterruptKind.UserCancel, "本轮被取消", "本轮被取消");
    }

    /// <summary>
    /// 前置校验失败：写 Failed 终态并返回结果。
    /// 一次性任务同样置终态（Completed/Enabled/NextRunAt），避免到期时间未推进而被每轮重复触发。
    /// </summary>
    private async Task<ScheduleRunOutcome> FailAsync(
        string runId, DbScheduleTask task, DateTime startedUtc, string error)
    {
        await TryFinishAsync(runId, task, ScheduleRunStatus.Failed, startedUtc, 0, null, error,
            task.TriggerType == ScheduleTriggerTypes.Once).ConfigureAwait(false);
        return new ScheduleRunOutcome(ScheduleRunStatus.Failed, 0, null, error);
    }

    /// <summary>写执行记录终态；仓储异常只记日志，不得让执行线程逃逸。</summary>
    private async Task<bool> TryFinishAsync(
        string runId,
        DbScheduleTask task,
        string status,
        DateTime startedUtc,
        int totalTokens,
        string? summary,
        string? error,
        bool completeOnce)
    {
        try
        {
            var durationMs = (int)Math.Clamp((_utcNow() - startedUtc).TotalMilliseconds, 0, int.MaxValue);
            await schedule.FinishRunAsync(runId, status, durationMs, totalTokens, summary, error, completeOnce)
                .ConfigureAwait(false);
            return true;
        }
        catch (Exception ex)
        {
            log?.LogWarning(ex, "定时任务写入执行记录失败：runId={RunId} taskId={TaskId}", runId, task.TaskId);
            return false;
        }
    }

    private async Task TrySoftDeleteSessionAsync(SessionRepository sessionRepo, string sessionId, string userId)
    {
        try
        {
            await sessionRepo.SoftDeleteAsync(sessionId, userId).ConfigureAwait(false);
        }
        catch (Exception ex)
        {
            log?.LogWarning(ex, "定时任务回滚会话失败：sessionId={SessionId}", sessionId);
        }
    }
}
