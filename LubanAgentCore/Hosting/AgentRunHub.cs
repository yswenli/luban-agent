/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Hosting
*文件名：AgentRunHub
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/11
*描述：进行中轮次的登记中心：后台跑完、可被重新接入、同会话新轮次抢占、宿主关闭时统一取消
*
*****************************************************************************/

using LubanAgentCore.Services;

namespace LubanAgentCore.Hosting;

/// <summary>轮次中心参数。</summary>
public sealed record AgentRunHubOptions
{
    /// <summary>尾帧环形缓冲容量（帧数）；负数按 0 处理（不保留任何尾帧）。</summary>
    public int BacklogCapacity { get; init; } = 500;

    /// <summary>尾帧环形缓冲的字节上限；超出时优先淘汰最旧帧。</summary>
    /// <remarks>
    /// 仅按帧数限制挡不住大工具入参：单帧可能几十 KB，2000 帧会长期占住大量内存。
    /// 断线重连由 <c>run.snapshot</c> 兜底，尾帧只用于短窗口补发。
    /// </remarks>
    public int BacklogMaxBytes { get; init; } = 8 * 1024 * 1024;

    /// <summary>单个订阅者的有界队列容量（帧数）。</summary>
    public int SubscriberCapacity { get; init; } = 256;

    /// <summary>编排进度快照最多保留条数。</summary>
    public int ProgressMaxEntries { get; init; } = 200;

    /// <summary>提示快照最多保留条数。</summary>
    public int NoticeMaxEntries { get; init; } = 200;

    /// <summary>计划项快照最多保留条数。</summary>
    public int PlanMaxEntries { get; init; } = 200;

    /// <summary>抢占旧轮次时的等待上限。</summary>
    public TimeSpan PreemptTimeout { get; init; } = TimeSpan.FromSeconds(10);

    /// <summary>宿主关闭时等待各轮次收尾的上限。</summary>
    public TimeSpan ShutdownTimeout { get; init; } = TimeSpan.FromSeconds(10);
}

/// <summary>
/// 进行中轮次的登记中心。
/// </summary>
/// <remarks>
/// <para>
/// 轮次归属会话而非发起请求的客户端：断开连接只摘订阅者，不取消轮次。
/// 轮次只由四件事终止——跑完、显式取消、同会话新轮次抢占、宿主关闭。
/// </para>
/// <para>
/// 每个轮次独占一个作用域（<see cref="DiContainer"/>），因为 <c>IAgentHost</c> 是 Scoped。
/// 作用域在后台任务收尾时释放，先完成订阅者通道再释放，保证订阅者拿到的是「结束」而不是「异常断开」。
/// </para>
/// </remarks>
public sealed class AgentRunHub : IAsyncDisposable
{
    private readonly Func<string, DiContainer> _scopeFactory;
    private readonly AgentRunHubOptions _options;
    private readonly Action<string> _log;
    private readonly ConcurrentDictionary<string, AgentRunHandle> _runs = new(StringComparer.Ordinal);
    private readonly CancellationTokenSource _shutdown = new();
    private int _disposed;

    /// <summary>构造轮次中心。</summary>
    /// <param name="scopeFactory">按用户派生作用域的工厂。</param>
    /// <param name="options">参数；null 用默认值。</param>
    /// <param name="log">日志出口；null 丢弃。</param>
    public AgentRunHub(Func<string, DiContainer> scopeFactory, AgentRunHubOptions? options = null, Action<string>? log = null)
    {
        _scopeFactory = scopeFactory;
        _options = options ?? new AgentRunHubOptions();
        _log = log ?? (_ => { });
    }

    /// <summary>
    /// 开始一轮对话。同会话已有轮次时先取消它并等其收尾。
    /// </summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="body">对话体；收到轮次句柄与取消令牌。</param>
    /// <returns>本轮句柄。</returns>
    /// <exception cref="AgentRunConflictException">同会话上一轮在 <see cref="AgentRunHubOptions.PreemptTimeout"/> 内未收尾，本轮未能登记。</exception>
    public async Task<AgentRunHandle> StartAsync(
        string userId,
        string sessionId,
        Func<AgentRunHandle, CancellationToken, Task> body)
    {
        for (var attempt = 0; ; attempt++)
        {
            var key = RunKey(userId, sessionId);

            // 等旧轮次真正收尾再开新的：旧轮次仍在写库时会与新轮次抢同一会话
            // 不做主动移除——旧轮次收尾时自己摘登记，摘除前 Find 仍能命中它，重连方看到的是它的终态
            if (_runs.TryGetValue(key, out var previous))
            {
                previous.MarkInterrupted(InterruptKind.Preempted, "同会话新消息抢占了本轮");
                previous.Cancel();
                try
                {
                    await previous.Completion.WaitAsync(_options.PreemptTimeout).ConfigureAwait(false);
                }
                catch (TimeoutException)
                {
                    _log($"抢占等待旧轮次收尾超时：session={sessionId} run={previous.RunId}");
                }
                catch (Exception ex)
                {
                    _log($"抢占等待旧轮次异常：session={sessionId} run={previous.RunId} {ex.Message}");
                }
            }

            var scope = _scopeFactory(userId);
            if (scope.GetService(typeof(IAgentHost)) is not IAgentHost host)
            {
                await scope.DisposeAsync().ConfigureAwait(false);
                throw new InvalidOperationException("当前作用域解析不到 IAgentHost");
            }

            var runCts = CancellationTokenSource.CreateLinkedTokenSource(_shutdown.Token);
            var runId = Guid.NewGuid().ToString("N");
            var handle = new AgentRunHandle(runId, sessionId, userId, host, scope, runCts, _shutdown.Token, _options, _log);

            // 并发 StartAsync 可能互相覆盖：只有值确实是自己的才继续
            if (!_runs.TryAdd(key, handle))
            {
                handle.Cancel();
                runCts.Dispose();
                await scope.DisposeAsync().ConfigureAwait(false);

                if (attempt >= 2)
                {
                    throw new AgentRunConflictException("同会话上一轮尚未结束，请先停止后再发送");
                }

                // 让出一次后重试：下一轮循环会取消当前登记者并按抢占流程等待它收尾
                await Task.Yield();
                continue;
            }

            // 轮次入口先解析会话预算与身份，供后台体的回合作用域使用：
            // RunHub 的轮次体跑在 Task.Run 上，入口作用域保证从首帧起会话归属、工具输出根与预算可用；
            // AutoNameAgentHost 随后再进入自己的 turn 作用域，作为模型调用的实际计量边界。
            Configuration.ContextBudget? sessionBudget = null;
            if (scope.GetService(typeof(Configuration.ISessionGenerationSettings)) is Configuration.ISessionGenerationSettings generation)
            {
                try
                {
                    sessionBudget = await generation.ResolveContextBudgetAsync(sessionId, runCts.Token).ConfigureAwait(false);
                }
                catch (OperationCanceledException)
                {
                    // 宿主关闭/请求取消时预算解析失败不影响轮次登记，作用域按 null 预算进入
                }
                catch
                {
                    // 预算解析失败不阻断对话：工具结果预算退回固定配置值
                }
            }

            var workspace = scope.GetService(typeof(LuBan.AIAgent.Abstractions.IWorkspaceContext))
                as LuBan.AIAgent.Abstractions.IWorkspaceContext;
            var user = scope.GetService(typeof(LuBan.AIAgent.Abstractions.IUserContext))
                as LuBan.AIAgent.Abstractions.IUserContext;
            var budgetOptions = scope.GetService(typeof(Configuration.TokenBudgetOptions))
                as Configuration.TokenBudgetOptions;

            // 后台跑本轮；Completion 在构造时就存在，收尾末尾才置位，抢占方不会读到「假完成」
            _ = Task.Run(async () =>
            {
                // 整个轮次体都在回合作用域内：AsyncLocal 由此进入 SessionRuntime 的回合 EC，
                // 即使 AutoNameAgentHost 的 Enter 被跳过，审计/工具输出根/会话预算也不会丢。
                using var turnScope = Infrastructure.TokenBudgetScope.Enter(
                    sessionId,
                    workspace?.RootPath,
                    "turn",
                    sessionBudget,
                    user?.UserId,
                    workspace?.WorkspaceId,
                    handle.RunMetrics,
                    handle.BreakForRunLimit);
                var stage = AgentRunStage.Done;
                string? failureMessage = null;
                var persisted = false;
                try
                {
                    while (true)
                    {
                        stage = AgentRunStage.Done;
                        failureMessage = null;
                        persisted = false;
                        try
                        {
                            await body(handle, handle.Token).ConfigureAwait(false);
                        }
                        catch (Infrastructure.RunLimitStopException)
                        {
                            // 收口软停：主智能体管线在下一个模型请求出站前主动中止（主回合令牌未取消，
                            // 不会落入下方 OCE 兜底）；中断分类已由 BreakForRunLimit 登记为 RunLimit，
                            // 这里不改写。宽限期内返回结果的子智能体产物随中断轮落库并进入交接摘要
                            stage = AgentRunStage.Cancelled;
                        }
                        catch (OperationCanceledException) when (handle.Token.IsCancellationRequested)
                        {
                            stage = AgentRunStage.Cancelled;
                            // 熔断/手动停止/抢占已在对应来源处登记分类；这里兜底归为用户取消
                            handle.MarkInterrupted(InterruptKind.UserCancel, "本轮被取消");
                        }
                        catch (Exception ex)
                        {
                            stage = AgentRunStage.Failed;
                            failureMessage = BuildFailureMessage(ex);
                            handle.MarkInterrupted(InterruptKind.Failed, failureMessage, ex.Message);
                            // 输出完整堆栈：仅记录 Message 时，来自 BCL/第三方库的异常无法定位抛出点
                            _log($"轮次失败：session={sessionId} run={handle.RunId} {ex}");
                        }

                        if (stage == AgentRunStage.Done) break;

                        // 单回合上限触发且允许自动续跑：本轮中断内容照常落库（卡片写明已自动续跑），
                        // 随后重置计量、换新取消源，在同一个 SSE 流里自动开启新一轮，用户无需手动回复「继续」。
                        var canContinue = stage == AgentRunStage.Cancelled && handle.CanAutoContinue(budgetOptions);
                        var continueIndex = canContinue ? handle.AutoContinueCount + 1 : 0;
                        var continueMax = canContinue ? Math.Max(0, budgetOptions!.RunMaxAutoContinues) : 0;

                        await handle.PersistInterruptedAsync(stage, failureMessage, continueIndex, continueMax).ConfigureAwait(false);
                        persisted = true;

                        if (!canContinue) break;

                        handle.BeginAutoContinue(budgetOptions!);
                        _log($"单回合上限自动续跑：session={sessionId} run={handle.RunId} 第 {continueIndex}/{continueMax} 次");
                    }
                }
                finally
                {
                    // 顺序固定：补写中断内容 → 完成订阅者通道 → 释放作用域（含宿主实例） → 移除登记 → 置位 Completion
                    // 补写必须早于 Finish：Finish 之后轮次即被探活判为「已结束」，前端会立刻回读历史，
                    // 此时若还没写完，半成品气泡会随历史覆盖而消失，内容就彻底丢了
                    if (stage != AgentRunStage.Done && !persisted)
                    {
                        await handle.PersistInterruptedAsync(stage, failureMessage).ConfigureAwait(false);
                    }

                    // 失败时 Finish 会先补发 error 帧，避免前端只看到断流、不知道失败原因
                    handle.Finish(stage, failureMessage);
                    await handle.DisposeAsync().ConfigureAwait(false);
                    _runs.TryRemove(new KeyValuePair<string, AgentRunHandle>(key, handle));
                    handle.MarkCompleted();
                }
            }, CancellationToken.None);

            return handle;
        }
    }

    /// <summary>查指定会话的进行中轮次。</summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="sessionId">会话标识。</param>
    /// <returns>进行中的轮次；无则 <c>null</c>。</returns>
    public AgentRunHandle? Find(string userId, string sessionId)
        => _runs.TryGetValue(RunKey(userId, sessionId), out var handle) && !handle.IsCompleted ? handle : null;

    /// <summary>指定会话是否有轮次在跑。</summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="sessionId">会话标识。</param>
    /// <returns>是否有轮次在跑。</returns>
    public bool IsRunning(string userId, string sessionId) => Find(userId, sessionId) is not null;

    /// <summary>列出指定用户当前未完成的轮次句柄（供侧栏批量展示运行态，避免逐会话探活）。</summary>
    /// <param name="userId">用户标识。</param>
    /// <returns>未完成的轮次句柄集合；调用方只读，不要在枚举期间登记 / 取消。</returns>
    public IReadOnlyList<AgentRunHandle> ListActive(string userId)
    {
        var matches = new List<AgentRunHandle>();
        foreach (var handle in _runs.Values)
        {
            if (!handle.IsCompleted && string.Equals(handle.UserId, userId, StringComparison.Ordinal))
            {
                matches.Add(handle);
            }
        }
        return matches;
    }

    /// <summary>给定会话中是否有任一在跑（工作区连带删除判定用）。</summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="sessionIds">会话集合。</param>
    /// <returns>是否有任一在跑。</returns>
    public bool IsAnyRunning(string userId, IEnumerable<string> sessionIds)
        => sessionIds.Any(sessionId => IsRunning(userId, sessionId));

    /// <summary>给定会话中是否有任一在跑（不按用户过滤）。</summary>
    /// <remarks>
    /// 同一目录可被多个用户共用登记，会话分属不同用户却共享同一份 <c>temp</c>；
    /// 清理这类目录前必须把所有共用者的在跑轮次都算进来，否则会删掉他人本轮正在写入的附件。
    /// </remarks>
    /// <param name="sessionIds">会话集合。</param>
    /// <returns>是否有任一在跑。</returns>
    public bool IsAnyRunning(IEnumerable<string> sessionIds)
    {
        var wanted = new HashSet<string>(sessionIds, StringComparer.Ordinal);
        return wanted.Count > 0
            && _runs.Values.Any(handle => !handle.IsCompleted && wanted.Contains(handle.SessionId));
    }

    /// <summary>取消指定会话的轮次。</summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="runId">轮次标识；非空时只有登记的仍是本轮才取消，避免迟到取消命中新轮次。</param>
    /// <returns>是否确有轮次被取消。</returns>
    public bool Cancel(string userId, string sessionId, string? runId = null)
    {
        if (!_runs.TryGetValue(RunKey(userId, sessionId), out var handle) || handle.IsCompleted)
        {
            return false;
        }

        if (!string.IsNullOrWhiteSpace(runId) && !string.Equals(handle.RunId, runId, StringComparison.Ordinal))
        {
            return false;
        }

        handle.MarkInterrupted(InterruptKind.UserCancel, "用户手动停止了本轮");
        handle.Cancel();
        return true;
    }

    /// <summary>停止指定会话本轮中的一个工具调用（回合继续）。</summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="callId">工具调用标识（取自 <c>tool.started</c> 帧）。</param>
    /// <param name="runId">轮次标识；非空时只有登记的仍是本轮才处理，避免迟到请求误伤新轮次。</param>
    /// <returns>确有在本轮登记的工具调用被停止时返回 <c>true</c>。</returns>
    public bool StopTool(string userId, string sessionId, string callId, string? runId = null)
    {
        if (!_runs.TryGetValue(RunKey(userId, sessionId), out var handle) || handle.IsCompleted)
        {
            return false;
        }

        if (!string.IsNullOrWhiteSpace(runId) && !string.Equals(handle.RunId, runId, StringComparison.Ordinal))
        {
            return false;
        }

        return handle.CancelTool(callId);
    }

    /// <summary>取消并等待轮次收尾。</summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="runId">轮次标识；语义同 <see cref="Cancel"/>。</param>
    /// <returns>轮次是否已确认收尾；超时或无需取消返回 <c>false</c>。</returns>
    public async Task<bool> CancelAndWaitAsync(string userId, string sessionId, string? runId = null)
    {
        if (!_runs.TryGetValue(RunKey(userId, sessionId), out var handle) || handle.IsCompleted)
        {
            return false;
        }

        if (!string.IsNullOrWhiteSpace(runId) && !string.Equals(handle.RunId, runId, StringComparison.Ordinal))
        {
            return false;
        }

        handle.MarkInterrupted(InterruptKind.UserCancel, "用户手动停止了本轮");
        handle.Cancel();
        try
        {
            await handle.Completion.WaitAsync(_options.PreemptTimeout).ConfigureAwait(false);
            return true;
        }
        catch (TimeoutException)
        {
            _log($"取消等待轮次收尾超时：session={sessionId} run={handle.RunId}");
            return false;
        }
        catch (Exception ex)
        {
            _log($"取消等待轮次异常：session={sessionId} run={handle.RunId} {ex.Message}");
            return false;
        }
    }

    /// <summary>取消并等待全部轮次收尾；重复调用幂等。</summary>
    /// <returns>关闭任务。</returns>
    public async ValueTask DisposeAsync()
    {
        if (Interlocked.Exchange(ref _disposed, 1) == 1)
        {
            return;
        }

        try
        {
            _shutdown.Cancel();
        }
        catch (ObjectDisposedException)
        {
            // 已释放，忽略
        }

        foreach (var handle in _runs.Values.ToList())
        {
            try
            {
                handle.MarkInterrupted(InterruptKind.HostShutdown, "服务关闭导致本轮中断");
                await handle.Completion.WaitAsync(_options.ShutdownTimeout).ConfigureAwait(false);
            }
            catch (TimeoutException)
            {
                _log($"关闭等待轮次收尾超时：session={handle.SessionId} run={handle.RunId}");
            }
            catch (Exception ex)
            {
                _log($"关闭等待轮次异常：session={handle.SessionId} run={handle.RunId} {ex.Message}");
            }
        }

        _shutdown.Dispose();
    }

    private static string RunKey(string userId, string sessionId) => $"{userId}\u0001{sessionId}";

    /// <summary>
    /// 把轮次异常整理成给用户看的失败原因：保留异常消息（便于对号入座），剥掉堆栈并截断。
    /// </summary>
    /// <param name="ex">轮次抛出的异常。</param>
    /// <returns>可直接展示到前端的失败文案。</returns>
    private static string BuildFailureMessage(Exception ex)
    {
        // AggregateException 的消息常是「One or more errors occurred」，内层才有真实原因
        var source = ex is AggregateException { InnerException: { } inner } ? inner : ex;
        var detail = source.Message?.Trim();
        if (string.IsNullOrWhiteSpace(detail))
        {
            detail = source.GetType().Name;
        }

        const int MaxDetail = 200;
        if (detail.Length > MaxDetail)
        {
            detail = detail[..MaxDetail] + "…";
        }

        return $"本轮执行失败：{detail}。可以重试，或查看服务端日志了解详情。";
    }
}