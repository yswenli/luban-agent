/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：ScheduleRunner
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/29
*描述：定时任务调度器：后台轮询到期任务、单任务互斥、立即执行入口与宿主启停
*
*****************************************************************************/

using System.Collections.Concurrent;
using Microsoft.Extensions.Logging;

namespace LubanAgentWebHost.Services;

/// <summary>
/// 定时任务调度器（宿主单例）：后台循环扫描到期任务并启动无人值守执行。
/// </summary>
/// <remarks>
/// <para>
/// 循环间隔取 <c>LuBanAgent:Schedule:PollSeconds</c>（默认 30，范围 5–600）；
/// <c>LuBanAgent:Schedule:Enabled</c> 关闭时不启循环，但 <see cref="RunNowAsync"/> 仍可用。
/// </para>
/// <para>
/// 单任务互斥：<see cref="_activeTasks"/> 记任务是否执行中，循环触发与「立即执行」都先登记再启动。
/// 触发时先推进 <c>NextRunAt</c> 再执行，防止执行期间下一 tick 重复命中同一窗口。
/// </para>
/// <para>
/// 取消令牌链 <c>runtime.ShutdownToken</c> 与自有 CTS；<see cref="StopAsync"/> 先停循环，再等执行中轮次收尾。
/// </para>
/// </remarks>
public sealed class ScheduleRunner(AgentWebRuntime runtime, ILogger? log = null, TimeSpan? pollInterval = null)
{
    /// <summary>默认轮询间隔（秒）。</summary>
    private const int DefaultPollSeconds = 30;

    /// <summary>轮询间隔下限（秒）。</summary>
    private const int MinPollSeconds = 5;

    /// <summary>轮询间隔上限（秒）。</summary>
    private const int MaxPollSeconds = 600;

    private readonly ConcurrentDictionary<string, byte> _activeTasks = new(StringComparer.Ordinal);
    private readonly ConcurrentDictionary<string, Task> _activeRuns = new(StringComparer.Ordinal);
    private readonly ConcurrentDictionary<string, int> _activeTimeouts = new(StringComparer.Ordinal);
    private readonly CancellationTokenSource _stop = new();
    private Task? _loop;
    private int _started;

    /// <summary>
    /// 启动后台调度循环；配置关闭或已启动时直接返回。
    /// </summary>
    /// <remarks>启动后立即扫描一次到期任务（覆盖进程离线补跑），之后按间隔轮询。</remarks>
    public void Start()
    {
        if (Interlocked.Exchange(ref _started, 1) == 1) return;

        if (!IsEnabled())
        {
            log?.LogInformation("定时任务调度已关闭（LuBanAgent:Schedule:Enabled=false）");
            // 调度关闭时仍要收敛上次进程中断残留的 Running 记录，避免详情永久显示运行中
            _loop = Task.Run(() => RecoverInterruptedAsync(CancellationToken.None));
            return;
        }

        var interval = ResolveInterval();
        log?.LogInformation("定时任务调度启动：轮询间隔 {Seconds:0} 秒", interval.TotalSeconds);
        _loop = Task.Run(() => LoopAsync(interval));
    }

    /// <summary>
    /// 停止后台循环并等待执行中的轮次收尾（最多等最近任务超时时长）；不抛异常。
    /// </summary>
    public async Task StopAsync()
    {
        try
        {
            _stop.Cancel();
        }
        catch (ObjectDisposedException)
        {
            return;
        }

        var loop = _loop;
        if (loop is not null)
        {
            try
            {
                await loop.WaitAsync(TimeSpan.FromSeconds(10)).ConfigureAwait(false);
            }
            catch (TimeoutException)
            {
                log?.LogWarning("定时任务调度循环停止超时");
            }
            catch (Exception ex)
            {
                log?.LogWarning(ex, "定时任务调度循环停止异常");
            }
        }

        var active = _activeRuns.Values.ToArray();
        if (active.Length == 0) return;

        var maxMinutes = Math.Max(1, _activeTimeouts.Values.DefaultIfEmpty(1).Max());
        try
        {
            await Task.WhenAll(active).WaitAsync(TimeSpan.FromMinutes(maxMinutes)).ConfigureAwait(false);
        }
        catch (TimeoutException)
        {
            log?.LogWarning("定时任务等待执行中轮次收尾超时（{Minutes} 分钟）", maxMinutes);
        }
        catch (Exception ex)
        {
            log?.LogWarning(ex, "定时任务等待执行中轮次收尾异常");
        }
    }

    /// <summary>
    /// 立即执行一次指定任务（后台启动，立即返回执行记录标识）。
    /// </summary>
    /// <param name="userId">归属用户。</param>
    /// <param name="taskId">任务标识。</param>
    /// <returns>新建的执行记录标识。</returns>
    /// <exception cref="ScheduleNotFoundException">任务不存在或无权访问。</exception>
    /// <exception cref="ScheduleConflictException">任务正在执行中，或一次性任务已完成。</exception>
    public async Task<string> RunNowAsync(string userId, string taskId)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);
        ArgumentException.ThrowIfNullOrWhiteSpace(taskId);

        await using var scope = runtime.CreateRequestScope(userId);
        if (scope.GetService(typeof(IScheduleService)) is not IScheduleService schedule)
        {
            throw new InvalidOperationException("定时任务服务不可用");
        }

        if (!_activeTasks.TryAdd(taskId, 0))
        {
            throw new ScheduleConflictException(ScheduleMessages.TaskRunning);
        }

        try
        {
            var run = await schedule.BeginRunAsync(userId, taskId, ScheduleTriggerKinds.Manual).ConfigureAwait(false);
            var task = scope.GetService(typeof(IScheduleTaskRepository)) is IScheduleTaskRepository taskRepo
                ? await taskRepo.GetAsync(taskId).ConfigureAwait(false)
                : null;
            if (task is null || task.UserId != userId)
            {
                throw new ScheduleNotFoundException("定时任务不存在或无权访问");
            }

            Launch(task, run.RunId, ScheduleTriggerKinds.Manual);
            return run.RunId;
        }
        catch
        {
            _activeTasks.TryRemove(taskId, out _);
            throw;
        }
    }

    /// <summary>指定任务是否正在执行。</summary>
    /// <param name="taskId">任务标识。</param>
    /// <returns>执行中返回 <c>true</c>。</returns>
    public bool IsActive(string taskId) => _activeTasks.ContainsKey(taskId);

    private bool IsEnabled()
    {
        var configuration = TryGetConfiguration();
        var value = configuration?["LuBanAgent:Schedule:Enabled"];
        return !string.Equals(value, "false", StringComparison.OrdinalIgnoreCase);
    }

    private TimeSpan ResolveInterval()
    {
        if (pollInterval is { } specified && specified > TimeSpan.Zero)
        {
            return specified;
        }

        var configuration = TryGetConfiguration();
        var seconds = int.TryParse(configuration?["LuBanAgent:Schedule:PollSeconds"], out var parsed)
            ? Math.Clamp(parsed, MinPollSeconds, MaxPollSeconds)
            : DefaultPollSeconds;
        return TimeSpan.FromSeconds(seconds);
    }

    private IConfiguration? TryGetConfiguration()
    {
        try
        {
            return runtime.GetRequiredSingleton<IConfiguration>();
        }
        catch (Exception ex)
        {
            log?.LogWarning(ex, "读取定时任务配置失败，按默认值处理");
            return null;
        }
    }

    private async Task LoopAsync(TimeSpan interval)
    {
        using var linked = CancellationTokenSource.CreateLinkedTokenSource(runtime.ShutdownToken, _stop.Token);
        var token = linked.Token;
        try
        {
            // 启动先收尾上次进程中断遗留的 Running 记录（--stop 为强杀，不走 StopAsync）
            await RecoverInterruptedAsync(token).ConfigureAwait(false);

            // 启动先扫一次：覆盖进程离线期间错过的触发（补跑）
            await ScanOnceAsync(interval, token).ConfigureAwait(false);

            using var timer = new PeriodicTimer(interval);
            while (!token.IsCancellationRequested
                && await timer.WaitForNextTickAsync(token).ConfigureAwait(false))
            {
                await ScanOnceAsync(interval, token).ConfigureAwait(false);
            }
        }
        catch (OperationCanceledException)
        {
            // 正常停止
        }
        catch (Exception ex)
        {
            log?.LogWarning(ex, "定时任务调度循环异常退出");
        }
    }

    private async Task RecoverInterruptedAsync(CancellationToken ct)
    {
        try
        {
            await using var scope = runtime.CreateRequestScope(runtime.UserId);
            if (scope.GetService(typeof(IScheduleService)) is not IScheduleService schedule) return;
            var recovered = await schedule.RecoverInterruptedRunsAsync(ScheduleMessages.HostShutdown).ConfigureAwait(false);
            if (recovered > 0)
            {
                log?.LogWarning("定时任务启动收敛残留执行记录 {Count} 条（上次进程中断）", recovered);
            }
        }
        catch (OperationCanceledException) when (ct.IsCancellationRequested)
        {
            // 正常停止
        }
        catch (Exception ex)
        {
            log?.LogWarning(ex, "定时任务启动收敛残留执行记录失败");
        }
    }

    private async Task ScanOnceAsync(TimeSpan interval, CancellationToken ct)
    {
        var now = DateTime.Now;
        await using var scope = runtime.CreateRequestScope(runtime.UserId);
        if (scope.GetService(typeof(IScheduleService)) is not IScheduleService schedule)
        {
            log?.LogWarning("定时任务扫描无法解析定时任务服务");
            return;
        }

        List<SchedulePlanItem> plan;
        try
        {
            plan = await schedule.PlanDueAsync(now, interval, IsActive).ConfigureAwait(false);
        }
        catch (OperationCanceledException)
        {
            throw;
        }
        catch (Exception ex)
        {
            log?.LogWarning(ex, "定时任务扫描到期任务失败");
            return;
        }

        foreach (var item in plan)
        {
            if (ct.IsCancellationRequested) return;

            try
            {
                await HandlePlanItemAsync(schedule, item, now).ConfigureAwait(false);
            }
            catch (Exception ex)
            {
                log?.LogWarning(ex, "定时任务触发失败：taskId={TaskId}", item.Task.TaskId);
            }
        }
    }

    private async Task HandlePlanItemAsync(IScheduleService schedule, SchedulePlanItem item, DateTime now)
    {
        var task = item.Task;

        if (item.Skip || !_activeTasks.TryAdd(task.TaskId, 0))
        {
            await SafeRecordSkippedAsync(schedule, task, now, item.TriggerKind).ConfigureAwait(false);
            return;
        }

        try
        {
            // 先推进 NextRunAt 再执行：防止执行期间下一 tick 命中同一窗口；
            // 一次性任务保持旧值（终态由执行器写入 Completed/Enabled/NextRunAt）
            if (!item.CompleteOnce)
            {
                await schedule.AdvanceNextRunAsync(task, item.NextRunAt).ConfigureAwait(false);
            }
            var run = await schedule.BeginRunAsync(task.UserId, task.TaskId, item.TriggerKind).ConfigureAwait(false);
            Launch(task, run.RunId, item.TriggerKind);
        }
        catch (ScheduleConflictException ex)
        {
            _activeTasks.TryRemove(task.TaskId, out _);
            log?.LogInformation("定时任务触发已跳过：{Message}", ex.Message);
        }
        catch (Exception ex)
        {
            _activeTasks.TryRemove(task.TaskId, out _);
            log?.LogWarning(ex, "定时任务启动失败：taskId={TaskId}", task.TaskId);
        }
    }

    private async Task SafeRecordSkippedAsync(
        IScheduleService schedule, DbScheduleTask task, DateTime now, string triggerKind)
    {
        var summary = task.TriggerType == ScheduleTriggerTypes.Once
            ? ScheduleMessages.OnceBusySkipped
            : ScheduleMessages.SessionBusySkipped;
        try
        {
            await schedule.RecordSkippedAsync(task, now, summary, triggerKind).ConfigureAwait(false);
        }
        catch (Exception ex)
        {
            log?.LogWarning(ex, "定时任务记录跳过失败：taskId={TaskId}", task.TaskId);
        }
    }

    private void Launch(DbScheduleTask task, string runId, string triggerKind)
    {
        var taskId = task.TaskId;
        _activeTimeouts[taskId] = Math.Max(1, task.TimeoutMinutes);

        var run = Task.Run(async () =>
        {
            try
            {
                await using var scope = runtime.CreateRequestScope(task.UserId);
                if (scope.GetService(typeof(IScheduleService)) is not IScheduleService schedule)
                {
                    log?.LogWarning("定时任务执行无法解析定时任务服务：runId={RunId}", runId);
                    return;
                }

                try
                {
                    var executor = new ScheduleExecutor(schedule, log);
                    await executor.RunAsync(runtime, task, runId, triggerKind).ConfigureAwait(false);
                }
                catch (Exception ex)
                {
                    log?.LogWarning(ex, "定时任务执行异常：runId={RunId} taskId={TaskId}", runId, taskId);
                    await TryFinishFailedAsync(schedule, task, runId, ex).ConfigureAwait(false);
                }
            }
            catch (Exception ex)
            {
                log?.LogWarning(ex, "定时任务执行作用域创建失败：runId={RunId} taskId={TaskId}", runId, taskId);
            }
            finally
            {
                _activeTimeouts.TryRemove(taskId, out _);
                _activeRuns.TryRemove(taskId, out _);
                _activeTasks.TryRemove(taskId, out _);
            }
        });

        _activeRuns[taskId] = run;
    }

    private async Task TryFinishFailedAsync(
        IScheduleService schedule, DbScheduleTask task, string runId, Exception ex)
    {
        try
        {
            await schedule.FinishRunAsync(
                runId,
                ScheduleRunStatus.Failed,
                0,
                0,
                null,
                WebApi.SafeErrorMessage(ex),
                task.TriggerType == ScheduleTriggerTypes.Once).ConfigureAwait(false);
        }
        catch (Exception finishEx)
        {
            log?.LogWarning(finishEx, "定时任务写入失败终态失败：runId={RunId}", runId);
        }
    }
}
