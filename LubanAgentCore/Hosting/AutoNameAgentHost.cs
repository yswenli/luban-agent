/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Hosting
*文件名：AutoNameAgentHost
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/19
*描述：IAgentHost 装饰器：在一轮对话真正开始前触发一次会话自动命名
*
*****************************************************************************/

using System.Runtime.CompilerServices;

namespace LubanAgentCore.Hosting;

/// <summary>
/// <see cref="IAgentHost"/> 装饰器：把会话自动命名的触发点收敛到“三端共用的回合入口”。
/// </summary>
/// <remarks>
/// <para>
/// Web、TUI、桌面端最终都经 <see cref="IAgentHost.RunStreamingAsync"/> 发起一轮对话，
/// 因此在这里判定一次即可覆盖三端，不必让每个界面各写一套。
/// </para>
/// <para>
/// 远程客户端（<c>HttpAgentHost</c>）不装饰：远端模式的实际回合在宿主进程里跑，
/// 由宿主侧的装饰器触发，避免同一轮在两端各触发一次。
/// </para>
/// </remarks>
public sealed class AutoNameAgentHost(IAgentHost inner, DiContainer services) : IAgentHost
{
    /// <summary>
    /// 已进入命名流程的会话：挡住多端并发/重试造成的重复调用（同一会话命中一次即不再进入）。
    /// </summary>
    private static readonly ConcurrentDictionary<string, byte> Pending = new(StringComparer.Ordinal);

    /// <inheritdoc />
    public bool IsInitialized => inner.IsInitialized;

    /// <inheritdoc />
    public DiContainer Services => inner.Services;

    /// <inheritdoc />
    public string? CurrentSessionId => inner.CurrentSessionId;

    /// <inheritdoc />
    public Task InitializeAsync(string sessionId, CancellationToken ct = default, AgentBuildOverrides? overrides = null)
        => inner.InitializeAsync(sessionId, ct, overrides);

    /// <inheritdoc />
    public void Reset(string? sessionId = null) => inner.Reset(sessionId);

    /// <inheritdoc />
    public async IAsyncEnumerable<AgentStreamEvent> RunStreamingAsync(
        AgentRunRequest request,
        [EnumeratorCancellation] CancellationToken ct = default)
    {
        var budget = services.GetService<Configuration.TokenBudgetOptions>();
        var waitForFirstToken = budget?.AutoNameAfterFirstToken ?? true;

        // 会话生效上下文预算（token 口径）在回合入口解析一次并写入 AsyncLocal：
        // ProviderRouter 是 per-user 长生命周期对象，只能通过作用域拿到该会话的窗口/档位。
        // AgentRunHub 已在外层解析过的同会话预算直接复用，避免每轮重复读库/配置；会话不一致才重新解析。
        var ambientSession = Infrastructure.TokenBudgetScope.SessionId;
        var ambientBudget = Infrastructure.TokenBudgetScope.SessionContextBudget;
        var canReuseAmbientBudget = ambientBudget is not null
            && (string.IsNullOrWhiteSpace(request.SessionId)
                || string.Equals(ambientSession, request.SessionId, StringComparison.Ordinal));
        Configuration.ContextBudget? sessionBudget = canReuseAmbientBudget ? ambientBudget : null;

        if (!canReuseAmbientBudget
            && !string.IsNullOrWhiteSpace(request.SessionId)
            && services.GetService<Configuration.ISessionGenerationSettings>() is { } generation)
        {
            try
            {
                sessionBudget = await generation.ResolveContextBudgetAsync(request.SessionId, ct).ConfigureAwait(false);
            }
            catch (OperationCanceledException)
            {
                throw;
            }
            catch
            {
                sessionBudget = null;
            }
        }

        // 会话标识、工具输出根、上下文预算与用户/工作区身份写进 AsyncLocal：ProviderRouter 创建的客户端也能把调用记进审计、
        // 把溢出的工具结果落到当前工作区、按会话预算派生工具结果上限，并携带身份用于审计归因。
        var workspace = services.GetService<LuBan.AIAgent.Abstractions.IWorkspaceContext>();
        var user = services.GetService<LuBan.AIAgent.Abstractions.IUserContext>();
        var userId = string.IsNullOrWhiteSpace(user?.UserId)
            ? LocalUserDefaults.DefaultUserId
            : user.UserId;
        // 内层作用域可能拿不到工作区（嵌套宿主/后台轮次）：回退外层已带进来的工具输出根与工作区标识，
        // 避免把 AgentRunHub 已设置的工作区信息覆盖成 null。
        var toolOutputRoot = workspace?.RootPath ?? Infrastructure.TokenBudgetScope.ToolOutputRoot;
        var workspaceId = workspace?.WorkspaceId ?? Infrastructure.TokenBudgetScope.WorkspaceId;
        using var scope = Infrastructure.TokenBudgetScope.Enter(
            string.IsNullOrWhiteSpace(request.SessionId)
                ? Infrastructure.TokenBudgetScope.SessionId
                : request.SessionId,
            toolOutputRoot,
            "turn",
            sessionBudget,
            userId,
            workspaceId);

        // 兜底（双保险）：框架 SessionRuntime 的运行循环只在 Start() 时快照一次 ExecutionContext，
        // 若本会话的运行时此前在不带 TokenBudgetScope 的流程里被创建，loop 里的 AsyncLocal 将永远为空，
        // 审计行的 session 就会是 null。这里在 scope 已生效的回合入口先把运行时启动在本回合流程里
        // （已存在则跳过；运行循环在 CreateRuntime → Start() 内启动，必然继承当前上下文）。
        await EnsureRuntimeStartedAsync(request.SessionId, ct).ConfigureAwait(false);

        // 默认等首个正文/思考增量再命名：失败回合、纯工具回合不再白付一次命名调用。
        var started = !waitForFirstToken;
        if (started) TryStartAutoName(request, workspaceId);

        await foreach (var ev in inner.RunStreamingAsync(request, ct)
                           .WithCancellation(ct)
                           .ConfigureAwait(false))
        {
            if (!started && ev is TextDeltaEvent or ThinkingDeltaEvent)
            {
                started = true;
                TryStartAutoName(request, workspace?.WorkspaceId);
            }

            yield return ev;
        }
    }

    /// <summary>
    /// 确保会话运行时在「已进入 <see cref="Infrastructure.TokenBudgetScope"/> 的当前回合流程」里启动。
    /// </summary>
    /// <remarks>
    /// 与框架回合级 ExecutionContext 捕获（SessionRuntime.EnqueueAsync / ProcessLoopAsync）互为双保险：
    /// 即使将来有其它路径绕过 EnqueueAsync 或用独立 Task.Run 启动 loop，运行时也不会带着空上下文先建出来。
    /// 预热失败不阻断回合：内层 GetRuntime 仍会按原路径创建，并由内层暴露真实错误。
    /// </remarks>
    private async Task EnsureRuntimeStartedAsync(string? sessionId, CancellationToken ct)
    {
        var sid = string.IsNullOrWhiteSpace(sessionId) ? CurrentSessionId : sessionId;
        if (string.IsNullOrWhiteSpace(sid)) return;

        try
        {
            var runtimes = services.GetService<LuBan.AIAgent.Hosting.SessionRuntimeManager>();
            if (runtimes is null) return;

            // 运行时已存在：不能直接返回。运行循环的基础 ExecutionContext 只在创建时快照一次，
            // 若本会话的运行时是在别的路径（打开会话、切换工作区等）先建好的，循环上下文里就没有本回合的作用域，
            // 审计行的会话标识会落空。这里把当前（已进入作用域）的上下文刷进去，让后续回合能回退到它。
            if (runtimes.Get(sid) is { } existing)
            {
                existing.UpdateBaseExecutionContext(ExecutionContext.Capture());
                return;
            }

            var resolver = services.GetService<LuBan.AIAgent.Hosting.IAgentWorkspaceResolver>();
            if (resolver is null) return;

            var workspace = await resolver.ResolveAsync(sid, ct).ConfigureAwait(false);
            if (workspace is null || string.IsNullOrWhiteSpace(workspace.RootPath)) return;

            var userId = services.GetService<LuBan.AIAgent.Abstractions.IUserContext>()?.UserId;
            if (string.IsNullOrWhiteSpace(userId))
            {
                userId = LocalUserDefaults.DefaultUserId;
            }

            runtimes.GetOrCreate(sid, userId!, workspace.Id, workspace.RootPath);
        }
        catch (OperationCanceledException)
        {
            throw;
        }
        catch (Exception ex)
        {
            Logger.Warn($"会话运行时预启动失败，回退内层创建：sessionId={sid}, error={ex.Message}");
        }
    }

    /// <summary>
    /// 起一个后台命名任务：不阻塞、不随本轮取消而中断；失败只记日志。
    /// </summary>
    /// <remarks>
    /// 依赖在起任务前解析成实例：后台任务可能在本轮作用域释放之后才跑完，
    /// 解析出的都是进程级对象（仓储 / 用户桶门面），不受作用域释放影响。
    /// </remarks>
    private void TryStartAutoName(AgentRunRequest request, string? workspaceId)
    {
        var sessionId = request.SessionId;
        if (string.IsNullOrWhiteSpace(sessionId) || string.IsNullOrWhiteSpace(request.Input)) return;

        var runner = services.GetService<SessionAutoNameRunner>();
        if (runner is null) return;

        var userId = services.GetService<LuBan.AIAgent.Abstractions.IUserContext>()?.UserId;
        if (string.IsNullOrWhiteSpace(userId))
        {
            userId = LocalUserDefaults.DefaultUserId;
        }

        if (!Pending.TryAdd(sessionId, 0)) return;

        var text = request.Input;
        _ = Task.Run(async () =>
        {
            try
            {
                await runner.RunAsync(sessionId, userId!, text, workspaceId).ConfigureAwait(false);
            }
            catch (Exception ex)
            {
                Logger.Warn($"会话自动命名失败：sessionId={sessionId}, error={ex.Message}");
            }
            finally
            {
                Pending.TryRemove(sessionId, out _);
            }
        });
    }
}