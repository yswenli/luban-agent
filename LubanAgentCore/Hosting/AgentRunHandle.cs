/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Hosting
*文件名：AgentRunHandle
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/11
*描述：一轮对话的运行时句柄：分配 seq、维护尾帧环形缓冲、累积续流快照、广播给订阅者
*
*****************************************************************************/

using System.Text;
using LuBan.AIAgent.Tools.Todo;
using LubanAgentCore.Services;
namespace LubanAgentCore.Hosting;

/// <summary>一轮中断的分类、原因与可选技术细节。</summary>
/// <param name="Kind">中断来源分类。</param>
/// <param name="Reason">面向用户的一句话原因。</param>
/// <param name="Detail">可选技术细节（异常类型/消息），仅落库留痕。</param>
public sealed record AgentRunInterrupt(InterruptKind Kind, string Reason, string? Detail)
{
    /// <summary>稳定分类码，供前端按码映射本地化标签。</summary>
    public string KindCode => InterruptMeta.CodeOf(Kind);
}

/// <summary>轮次阶段。</summary>
public enum AgentRunStage
{
    /// <summary>运行中。</summary>
    Running,

    /// <summary>正常跑完。</summary>
    Done,

    /// <summary>被取消。</summary>
    Cancelled,

    /// <summary>异常终止。</summary>
    Failed
}

/// <summary>订阅结果：订阅者句柄 + 接入瞬间应补发的帧（快照在前）。</summary>
/// <param name="Subscription">订阅者句柄；读者用 <see cref="AgentRunSubscription.Reader"/>。</param>
/// <param name="Pending">接入瞬间的补发帧；为空表示无缺口。</param>
public sealed record AgentRunAttachResult(
    AgentRunSubscription Subscription,
    IReadOnlyList<AgentSseFrame> Pending);

/// <summary>
/// 一次订阅。由 <see cref="AgentRunHandle.Subscribe"/> 创建，释放即注销（幂等）。
/// </summary>
public sealed class AgentRunSubscription : IDisposable
{
    private readonly Action _unsubscribe;
    private int _disposed;

    internal AgentRunSubscription(ChannelReader<AgentSseFrame> reader, Action unsubscribe)
    {
        Reader = reader;
        _unsubscribe = unsubscribe;
    }

    /// <summary>帧读取端。</summary>
    public ChannelReader<AgentSseFrame> Reader { get; }

    /// <summary>注销订阅；重复调用不抛。</summary>
    public void Dispose()
    {
        if (Interlocked.Exchange(ref _disposed, 1) == 1)
        {
            return;
        }

        _unsubscribe();
    }
}

/// <summary>
/// 一轮对话的运行时句柄。
/// </summary>
/// <remarks>
/// <para>
/// 轮次自身的生命周期由 <see cref="AgentRunHub"/> 管理；本类型只负责三件事：
/// 给每帧分配 <c>seq</c>、把帧放进尾帧环形缓冲、把帧广播给当前订阅者。
/// </para>
/// <para>
/// 所有状态都在 <see cref="_gate"/> 内更新；通道的完成与订阅者摘除放在锁外，
/// 避免慢订阅者的 <c>TryComplete</c> 把发布线程卡住。
/// </para>
/// <para>
/// 订阅通道使用 <see cref="BoundedChannelFullMode.Wait"/>：发布侧只做 <c>TryWrite</c>，
/// 写不进就说明该订阅者已经跟不上，直接摘除，绝不阻塞发布。
/// </para>
/// </remarks>
public sealed class AgentRunHandle
{
    private readonly object _gate = new();
    private readonly IAgentHost _host;
    private readonly DiContainer _services;
    private readonly AgentRunHubOptions _options;
    private readonly Action<string> _log;
    private readonly CancellationToken _shutdownToken;

    /// <summary>本轮取消源；自动续跑时会替换为新的链接源（旧源已取消），读写都在 <see cref="_gate"/> 内。</summary>
    private CancellationTokenSource _runCts;

    /// <summary>尾帧缓冲上限；构造时由 <see cref="AgentRunHubOptions.BacklogCapacity"/> 钳到非负，避免负数导致空队列出队。</summary>
    private readonly int _backlogCapacity;

    /// <summary>尾帧缓冲字节上限；与帧数上限同时生效，先到先淘汰。</summary>
    private readonly long _backlogMaxBytes;

    private readonly Queue<(int Seq, AgentSseFrame Frame)> _backlog = new();

    /// <summary>当前尾帧缓冲的近似字节数（帧名 + 载荷长度）。</summary>
    private long _backlogBytes;
    private readonly List<(AgentRunSubscription Subscription, ChannelWriter<AgentSseFrame> Writer)> _subscribers = [];

    private readonly List<AgentRunSegmentSnapshot> _segments = [];
    private readonly List<AgentRunPlanSnapshot> _plans = [];
    private readonly List<string> _progress = [];
    private readonly List<AgentRunNoticeSnapshot> _notices = [];
    private readonly List<AgentRunSubAgentActivitySnapshot> _subAgentActivities = [];

    /// <summary>
    /// 正在追加的文本（思考/正文）段落缓冲：单一权威缓冲，流式阶段只追加，
    /// 在段落结束、快照读取或回合完成时才物化回 <see cref="_segments"/>。
    /// 段落只会并入末条，所以一个 builder 足以覆盖整个流式过程。
    /// </summary>
    private StringBuilder? _segmentTextBuilder;
    private int _segmentTextIndex = -1;

    /// <summary>正在追加的子智能体活动文本缓冲；口径同 <see cref="_segmentTextBuilder"/>。</summary>
    private StringBuilder? _subAgentActivityBuilder;
    private int _subAgentActivityIndex = -1;

    private int _seq;
    private int _attachmentsAdded;
    private int _attachmentsSkipped;

    /// <summary>本轮用户原始输入；由宿主在起跑时设置，仅用于中断兜底落库。</summary>
    private string? _pendingUserInput;

    /// <summary>
    /// 本轮用户提问（用户敲下的原文）；随快照下发，供运行中刷新页面重建用户气泡。
    /// </summary>
    /// <remarks>
    /// 用户消息只在轮次收尾时落库（正常收尾由历史提供者写、中断由本轮兜底写），
    /// 轮次仍在跑时历史里根本没有这一句；不随快照带出去，刷新后提问就会凭空消失。
    /// </remarks>
    private string? _userPrompt;

    /// <summary>段落 JSON 传输口径：camelCase、不转义中文，与历史接口、前端字段一致。</summary>
    private static readonly JsonSerializerOptions SegmentJsonOptions = new(JsonSerializerDefaults.Web)
    {
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping
    };

    // 正文/思考不再单独用 StringBuilder 累积：_segments 已经是权威时间线，
    // 流式阶段再存一份等于把整轮文本翻倍。读取快照/中断落库时按需从 _segments 派生。
    // 并行子智能体可同时挂起多条确认 / 提问：按标识维护有序队列，而不是单字段覆盖。
    // 入队按帧顺序追加；同标识重复帧替换条目；cancelled / denied / 作答收尾按标识出队。
    private readonly List<AgentRunConfirmationSnapshot> _pendingConfirmations = new();
    private readonly List<AgentRunQuestionSnapshot> _pendingQuestions = new();

    /// <summary>提问标识 → 发起提问的工具调用标识；该调用完成 / 失败即代表对应提问已结束。</summary>
    private readonly Dictionary<string, string> _pendingQuestionCallIds = new(StringComparer.Ordinal);

    /// <summary>提问工具的注册名（工具组以该名暴露给模型，见 InteractionToolPlugin）。</summary>
    private const string AskUserQuestionToolName = "AskUserQuestion";

    /// <summary>
    /// 会话级待办权威快照（当前会话完整清单）；<c>null</c> 表示从未建立过待办。
    /// 仅接受更高 revision 的更新；在 <see cref="_gate"/> 内读写。
    /// </summary>
    private TodoSnapshot? _todoSnapshot;

    /// <summary>当前思考区间起点（Unix 毫秒）；0 表示没有进行中的思考区间。</summary>
    private long _thinkingStartedAtMs;

    /// <summary>当前思考区间最后一帧的时刻（Unix 毫秒）。</summary>
    private long _thinkingLastAtMs;

    /// <summary>工具调用起点（Unix 毫秒），按调用标识记录。</summary>
    private readonly Dictionary<string, long> _toolStartedAtMs = new(StringComparer.Ordinal);

    /// <summary>当前阶段；锁内写、锁外读（<see cref="IsCompleted"/> / <see cref="Stage"/>），用 volatile 保证可见性。</summary>
    private volatile AgentRunStage _stage = AgentRunStage.Running;

    internal AgentRunHandle(
        string runId,
        string sessionId,
        string userId,
        IAgentHost host,
        DiContainer services,
        CancellationTokenSource runCts,
        CancellationToken shutdownToken,
        AgentRunHubOptions options,
        Action<string> log)
    {
        RunId = runId;
        SessionId = sessionId;
        UserId = userId;
        _host = host;
        _services = services;
        _runCts = runCts;
        _shutdownToken = shutdownToken;
        _options = options;
        _log = log;
        _backlogCapacity = Math.Max(0, options.BacklogCapacity);
        _backlogMaxBytes = Math.Max(0, options.BacklogMaxBytes);
        StartedAt = DateTimeOffset.UtcNow;
    }

    /// <summary>本轮标识；随 <c>session</c> 帧下发，取消时回传。</summary>
    public string RunId { get; }

    /// <summary>所属会话。</summary>
    public string SessionId { get; }

    /// <summary>所属用户。</summary>
    public string UserId { get; }

    /// <summary>轮次开始时间。</summary>
    public DateTimeOffset StartedAt { get; }

    /// <summary>队列头未过期确认；无则为 <c>null</c>（只读投影，供侧栏批量展示等待态）。</summary>
    public AgentRunConfirmationSnapshot? PendingConfirmationHead
    {
        get
        {
            lock (_gate)
            {
                return _pendingConfirmations.FirstOrDefault(c =>
                    c.ExpiresAt is null || c.ExpiresAt > DateTimeOffset.UtcNow);
            }
        }
    }

    /// <summary>队列头未过期提问；无则为 <c>null</c>（只读投影，供侧栏批量展示等待态）。</summary>
    public AgentRunQuestionSnapshot? PendingQuestionHead
    {
        get
        {
            lock (_gate)
            {
                return _pendingQuestions.FirstOrDefault(q =>
                    q.ExpiresAt is null || q.ExpiresAt > DateTimeOffset.UtcNow);
            }
        }
    }

    /// <summary>本轮取消令牌；对话体用它。宿主关闭时会一并取消。</summary>
    public CancellationToken Token
    {
        get
        {
            lock (_gate)
            {
                return _runCts.Token;
            }
        }
    }

    /// <summary>已自动续跑次数（单回合上限触发后由轮次中心自动开启的新一轮）。</summary>
    public int AutoContinueCount { get; private set; }

    /// <summary>此前各次自动续跑尝试累计的输入 token（不含当前尝试）。</summary>
    public long AutoContinueInputTokens { get; private set; }

    /// <summary>当前尝试是否为自动续跑（宿主据此改用续跑输入，不重复携带原附件）。</summary>
    public bool IsContinuation => AutoContinueCount > 0;

    /// <summary>本次自动续跑注入的用户输入；非续跑时为 null。</summary>
    public string? AutoContinuePrompt { get; private set; }

    /// <summary>
    /// 上一轮被单回合上限收口时留给下一轮的交接摘要；非续跑或没有可交接内容时为 null。
    /// 自动续跑是干净上下文，只带「继续」会让模型从头重查；宿主把它并入下一轮系统提示。
    /// </summary>
    public string? AutoContinueHandoff { get; private set; }

    /// <summary>本轮累计计量（主智能体与子智能体的模型请求都并入）；中断收尾据此补写真实用量。</summary>
    public Infrastructure.TurnMetrics RunMetrics { get; } = new();

    /// <summary>单回合上限熔断原因；未触发时为 null。</summary>
    public string? RunLimitReason { get; private set; }

    /// <summary>熔断只报一次（并发轮次里多个请求可能同时超限）。</summary>
    private int _runLimitBreached;

    /// <summary>当前执行尝试的代次：自动续跑时递增；宽限定时器到期回调据此避免误杀新一轮。</summary>
    private int _runAttempt;

    /// <summary>单回合收口宽限期取消源；到期触发强制取消，续跑/收尾/用户取消时提前撤销。</summary>
    private CancellationTokenSource? _runLimitGraceCts;

    /// <summary>本轮中断的分类与原因；正常跑完为 null。</summary>
    private volatile AgentRunInterrupt? _interruption;

    /// <summary>本轮中断的分类与原因；正常跑完为 null（只读投影）。</summary>
    public AgentRunInterrupt? Interruption => _interruption;

    /// <summary>是否已经向订阅者发过错误帧；收尾时避免重复补发。</summary>
    private volatile bool _errorFrameSent;

    /// <summary>是否收到过外部取消（用户停止 / 抢占 / 冲突退让）；单回合上限熔断的自动收口不算。</summary>
    private volatile bool _externalCancelRequested;

    /// <summary>是否已经向订阅者发过错误帧。</summary>
    public bool ErrorFrameSent => _errorFrameSent;

    /// <summary>
    /// 单回合上限熔断：记录原因并收口本轮，由收尾流程补写结论卡。
    /// </summary>
    /// <param name="reason">超限说明。</param>
    /// <remarks>
    /// 重复调用只生效第一次；若待办清单存在且已全部完成，说明工作本就收尾了，不再打断。
    /// 收口语义按场景分流：时间线上有仍在运行的 TaskSubAgent 且配置了宽限
    /// （<c>TokenBudgetOptions.RunLimitGraceSeconds</c> &gt; 0）时走「软停 + 宽限强杀」——
    /// 立即置位轮次计量上的软停标志（主智能体在下一次模型请求出站前中止，在途子智能体
    /// 继续收尾，新的派发被闸门拒绝），宽限到期仍未结束才强制取消；
    /// 其余情况（没有在途子智能体、或宽限未配置）保持旧行为立即取消。
    /// </remarks>
    public void BreakForRunLimit(string reason)
    {
        if (string.IsNullOrWhiteSpace(reason)) return;
        if (TodoTruth is { Todos.Count: > 0 } todo
            && todo.Todos.All(item => string.Equals(item.Status, "completed", StringComparison.OrdinalIgnoreCase)))
        {
            return;
        }

        if (Interlocked.Exchange(ref _runLimitBreached, 1) == 1) return;
        RunLimitReason = reason;
        MarkInterrupted(InterruptKind.RunLimit, reason);
        _log($"单回合上限触发收口：run={RunId} {reason}");

        var graceSeconds = ResolveRunLimitGraceSeconds();
        // 宽限只为等待在途子智能体返回结果：没有在途派发（或未配置宽限）时
        // 保持旧行为立即取消，普通长跑回合的收口不被无谓拖延
        if (graceSeconds <= 0 || !HasInFlightSubAgentDispatch())
        {
            // 走熔断专用取消：不置外部取消标记，否则收口后无法自动续跑
            CancelForRunLimit();
            return;
        }

        RunMetrics.RequestGracefulStop();
        StartRunLimitGraceTimer(graceSeconds);
        _log($"单回合收口进入宽限期（{graceSeconds}s）：run={RunId} 等待在途子智能体返回结果");
    }

    /// <summary>当前时间线上是否有仍在运行、未返回结果的 TaskSubAgent 调用。</summary>
    private bool HasInFlightSubAgentDispatch()
    {
        lock (_gate)
        {
            return CountUnresolvedSubAgentCalls(_segments) > 0;
        }
    }

    /// <summary>解析收口宽限秒数；取自作用域预算配置，未注册或非正数时为 0（立即取消）。</summary>
    private int ResolveRunLimitGraceSeconds()
    {
        try
        {
            return _services.GetService<Configuration.TokenBudgetOptions>()?.RunLimitGraceSeconds ?? 0;
        }
        catch (ObjectDisposedException)
        {
            return 0;
        }
    }

    /// <summary>启动宽限期定时器：到期仍在本尝试内则强制取消，收尾在途的子智能体。</summary>
    private void StartRunLimitGraceTimer(int seconds)
    {
        var attempt = Volatile.Read(ref _runAttempt);
        var graceCts = new CancellationTokenSource(TimeSpan.FromSeconds(seconds));
        CancellationTokenSource? previous;
        lock (_gate)
        {
            previous = _runLimitGraceCts;
            _runLimitGraceCts = graceCts;
        }

        previous?.Dispose();
        _ = Task.Run(async () =>
        {
            try
            {
                // 限时 Delay：正常结束即宽限到期；提前撤销（续跑/收尾/用户取消）走 OCE
                await Task.Delay(TimeSpan.FromSeconds(seconds), graceCts.Token).ConfigureAwait(false);
            }
            catch (OperationCanceledException)
            {
                return; // 宽限被提前撤销（自动续跑/收尾/用户取消）：无需强杀
            }

            // 到期仍在同一执行尝试且尚未收尾：强制取消，切断超时的在途子智能体
            if (Volatile.Read(ref _runAttempt) == attempt && !IsCompleted)
            {
                _log($"单回合收口宽限到期，强制取消在途子智能体：run={RunId}");
                CancelForRunLimit();
            }
        }, CancellationToken.None);
    }

    /// <summary>撤销宽限期定时器（自动续跑、收尾或外部取消时调用）；幂等。</summary>
    private void CancelRunLimitGraceTimer()
    {
        CancellationTokenSource? graceCts;
        lock (_gate)
        {
            graceCts = _runLimitGraceCts;
            _runLimitGraceCts = null;
        }

        if (graceCts is null) return;
        try
        {
            graceCts.Cancel();
        }
        catch (ObjectDisposedException)
        {
            // 已到期自毁，忽略
        }

        graceCts.Dispose();
    }

    /// <summary>
    /// 判断当前尝试被单回合上限收口后是否还能自动续跑（受次数与累计输入总上限双重约束）。
    /// </summary>
    /// <param name="options">token 预算配置；null 或关闭自动续跑时返回 false。</param>
    /// <returns>可以自动续跑时返回 true。</returns>
    public bool CanAutoContinue(Configuration.TokenBudgetOptions? options)
    {
        if (options is null || !options.RunAutoContinueEnabled) return false;
        if (AutoContinueCount >= Math.Max(0, options.RunMaxAutoContinues)) return false;
        // 外部取消（用户停止/抢占）或服务正在关闭：即使刚才是被上限收口的，也不能再自动拉起
        if (_externalCancelRequested || _shutdownToken.IsCancellationRequested) return false;
        // 只对「单回合上限」触发的收口自动续跑：用户取消、抢占、失败、服务关闭都不能被自动拉起
        if (_interruption?.Kind != InterruptKind.RunLimit) return false;
        var totalBudget = Math.Max(1, options.RunMaxTotalInputTokens);
        return AutoContinueInputTokens + RunMetrics.InputTokens < totalBudget;
    }

    /// <summary>
    /// 开始一次自动续跑：累计本次尝试用量、重置轮次计量与中断状态、重建取消源，并清空上一次尝试的流式缓冲
    /// （上一次的部分输出已由 <see cref="PersistInterruptedAsync"/> 落库为中断消息）。
    /// </summary>
    /// <param name="options">token 预算配置，提供续跑输入文案。</param>
    public void BeginAutoContinue(Configuration.TokenBudgetOptions options)
    {
        // 先撤宽限定时器：新一轮重新开始计量，宽限窗口不再适用（锁外调用，避免 _gate 重入）
        CancelRunLimitGraceTimer();
        lock (_gate)
        {
            _runAttempt++;
            AutoContinueInputTokens += RunMetrics.InputTokens;
            AutoContinueCount++;
            AutoContinuePrompt = string.IsNullOrWhiteSpace(options.RunAutoContinuePrompt)
                ? "继续"
                : options.RunAutoContinuePrompt;

            RunMetrics.Reset();
            RunLimitReason = null;
            _runLimitBreached = 0;
            _interruption = null;
            _errorFrameSent = false;
            _stage = AgentRunStage.Running;

            _segments.Clear();
            _plans.Clear();
            _progress.Clear();
            _notices.Clear();
            _subAgentActivities.Clear();
            _pendingConfirmations.Clear();
            _pendingQuestions.Clear();
            _pendingQuestionCallIds.Clear();
            _toolStartedAtMs.Clear();
            _segmentTextBuilder = null;
            _segmentTextIndex = -1;
            _subAgentActivityBuilder = null;
            _subAgentActivityIndex = -1;
            _thinkingStartedAtMs = 0;
            _thinkingLastAtMs = 0;
            _pendingUserInput = null;
            _userPrompt = null;

            var previous = _runCts;
            _runCts = CancellationTokenSource.CreateLinkedTokenSource(_shutdownToken);
            previous.Dispose();
        }
    }

    /// <summary>
    /// 标记本轮中断来源与原因；首次非空标记生效，熔断优先于其余取消来源。
    /// </summary>
    /// <param name="kind">中断分类。</param>
    /// <param name="reason">面向用户的一句话原因。</param>
    /// <param name="detail">可选技术细节，仅落库留痕。</param>
    public void MarkInterrupted(InterruptKind kind, string reason, string? detail = null)
    {
        var existing = _interruption;
        // 已登记的确定性来源（熔断 / 抢占 / 关闭 / 失败 / 用户取消）不被后续兜底覆盖；
        // 例如旧轮被新轮次抢占后，轮次体抛 OCE，兜底归类不应把 Preempted 改写成 UserCancel。
        if (existing is not null && existing.Kind != InterruptKind.Unknown) return;
        _interruption = new AgentRunInterrupt(kind, reason, detail);
    }

    /// <summary>记录已向订阅者发出错误帧，收尾时不再重复补发。</summary>
    public void MarkErrorFrameSent() => _errorFrameSent = true;

    /// <summary>是否已进入终态。</summary>
    public bool IsCompleted => _stage != AgentRunStage.Running;

    /// <summary>当前阶段。</summary>
    public AgentRunStage Stage => _stage;

    /// <summary>
    /// 服务端权威待办快照（当前会话完整清单）；<c>null</c> 表示从未建立过待办。
    /// 供 done 兜底下发，让未刷新页面也能收敛到最新清单。
    /// </summary>
    public TodoSnapshot? TodoTruth
    {
        get
        {
            lock (_gate)
            {
                return _todoSnapshot?.Clone();
            }
        }
    }

    /// <summary>
    /// 设置本轮启动时加载的会话权威待办快照（只接受比当前更高的 revision）。
    /// </summary>
    /// <param name="snapshot">从权威存储读取的快照；null 忽略。</param>
    public void SetInitialTodoSnapshot(TodoSnapshot? snapshot)
    {
        if (snapshot is null) return;
        lock (_gate)
        {
            if (_todoSnapshot is { } current && snapshot.Revision <= current.Revision)
            {
                return;
            }
            _todoSnapshot = snapshot.Clone();
        }
    }

    /// <summary>把框架待办快照投影为客户端快照条目（字段与前端 TodoEntry 对齐）。</summary>
    /// <param name="todos">待办项集合。</param>
    /// <returns>客户端快照条目列表。</returns>
    public static List<AgentRunTodoSnapshot> ToRunTodos(IEnumerable<LuBan.AIAgent.Tools.Todo.TodoItem> todos)
        => todos.Select(item => new AgentRunTodoSnapshot
        {
            Id = item.Id ?? "",
            Content = item.Content,
            Status = NormalizeTodoStatus(item.Status),
            ActiveForm = item.ActiveForm
        }).ToList();

    /// <summary>未完成待办正文（最多 5 条）；中断错误帧与落库元数据共用。</summary>
    public IReadOnlyList<string> RemainingTodoContents =>
        TodoTruth?.Todos
            .Where(item => !string.Equals(item.Status, "completed", StringComparison.OrdinalIgnoreCase))
            .Take(5)
            .Select(item => item.Content)
            .ToList()
        ?? [];

    /// <summary>已完成待办数；中断错误帧与落库元数据共用。</summary>
    public int TodoCompletedCount =>
        TodoTruth?.Todos.Count(item => string.Equals(item.Status, "completed", StringComparison.OrdinalIgnoreCase)) ?? 0;

    /// <summary>待办总数；中断错误帧与落库元数据共用。</summary>
    public int TodoTotalCount => TodoTruth?.Todos.Count ?? 0;

    /// <summary>
    /// 本轮后台收尾任务：完成即表示作用域已释放、登记已移除。
    /// </summary>
    /// <remarks>
    /// 构造即存在、由 <see cref="MarkCompleted"/> 置位，而不是等 hub 赋值：
    /// 登记（<c>TryAdd</c>）与赋值之间若被抢占方或取消方读到默认的「已完成」，
    /// 会把还在跑的轮次当成已收尾。
    /// </remarks>
    internal Task Completion => _completion.Task;

    private readonly TaskCompletionSource _completion =
        new(TaskCreationOptions.RunContinuationsAsynchronously);

    /// <summary>本轮作用域内解析到的宿主实例；对话体用它产出事件流。</summary>
    public IAgentHost Host => _host;

    /// <summary>标记后台收尾已完成（作用域已释放、登记已移除）；重复调用无副作用。</summary>
    internal void MarkCompleted() => _completion.TrySetResult();

    /// <summary>
    /// 记录本轮用户原始输入，供中断兜底落库使用。
    /// </summary>
    /// <param name="input">用户原始输入；正常收尾时由历史提供者写库，这里只做中断兜底。</param>
    public void SetPendingUserInput(string? input) => _pendingUserInput = input;

    /// <summary>
    /// 记录本轮用户提问原文，随快照下发给前端重建用户气泡。
    /// </summary>
    /// <param name="prompt">用户敲下的原文（未经附件解析改写）；为空时不还原。</param>
    public void SetUserPrompt(string? prompt) => _userPrompt = prompt;

    /// <summary>
    /// 把非正常结束的本轮内容补进会话历史。
    /// </summary>
    /// <param name="stage">终态（取消 / 失败）。</param>
    /// <param name="reason">失败原因；仅写日志。</param>
    /// <remarks>
    /// <para>
    /// 中断轮次不走框架的正常收尾落库，内容原本只活在前端气泡里：刷新即消失，
    /// 用户重发同一句时又会从同一份历史生成内容相同的新气泡。这里补写用户输入与已产出的部分输出。
    /// </para>
    /// <para>
    /// 助手消息带「已中断」状态，只用于历史回放、不进模型上下文。
    /// 落库失败不能影响收尾：订阅者通道还等着关闭，否则前端表现为对话静默卡住。
    /// </para>
    /// </remarks>
    internal async Task PersistInterruptedAsync(
        AgentRunStage stage,
        string? reason,
        int autoContinueIndex = 0,
        int autoContinueMax = 0)
    {
        string text;
        string thinking;
        List<AgentRunSegmentSnapshot> segments;
        List<AgentRunSubAgentActivitySnapshot> subAgentActivities;
        lock (_gate)
        {
            // 先落定活动缓冲与思考区间：落库内容与收尾瞬间的画面一致
            CloseThinkingSegment();
            CloseActiveTextSegment();
            text = BuildText();
            thinking = BuildThinking();
            segments = BuildSegmentsSnapshot();
            subAgentActivities = BuildSubAgentActivitiesSnapshot();
        }

        // 中断时仍在运行、未返回结果的 TaskSubAgent 调用：其产出随本轮中止而丢失，
        // 必须在卡片与交接摘要里显式声明，否则续跑轮会把「结果未知」误读成「超时」或臆造「已完成」。
        var unresolvedSubAgentCalls = CountUnresolvedSubAgentCalls(segments);
        // 收口前已返回结果的 TaskSubAgent：报告内容一并交给续跑轮，宽限期内完成的工作不白费
        var returnedSubAgentReports = ExtractReturnedSubAgentReports(segments, subAgentActivities);

        // 解析中断分类：优先句柄上已登记的熔断/取消来源，否则按终态兜底归类。
        var interruption = _interruption;
        if (interruption is null)
        {
            var kind = stage == AgentRunStage.Failed ? InterruptKind.Failed : InterruptKind.Unknown;
            var fallback = stage == AgentRunStage.Failed
                ? (string.IsNullOrWhiteSpace(reason) ? "本轮执行失败" : reason)
                : "本轮已被停止";
            interruption = new AgentRunInterrupt(kind, fallback, reason);
        }

        // 待办进度：已完成 / 总数 / 未完成清单（截断到 5 条），随中断记录一起落库与回放。
        var todo = TodoTruth;
        var totalCount = todo?.Todos.Count ?? 0;
        var completedCount = todo is null
            ? 0
            : todo.Todos.Count(item => string.Equals(item.Status, "completed", StringComparison.OrdinalIgnoreCase));
        var remainingTodos = RemainingTodoContents;

        // 续跑交接摘要：收口后新一轮是干净上下文（中断卡片不进模型上下文），只给「继续」等于从零开始。
        // 把上一轮已产出的正文（没有正文时退回最后的分析片段）与待办进度落成一段摘要交给下一轮；
        // 纯工具调用、没有任何正文的回合，卡片里也摘录一段进展，避免用户只看到「2/3 待办」。
        string? cardExcerpt = null;
        if (interruption.Kind == InterruptKind.RunLimit)
        {
            var fromThinking = string.IsNullOrWhiteSpace(text);
            var detail = BuildHandoffDetail(text, thinking, fromThinking);
            if (!string.IsNullOrWhiteSpace(detail) || totalCount > 0 || unresolvedSubAgentCalls > 0
                || returnedSubAgentReports.Count > 0)
            {
                AutoContinueHandoff = BuildHandoffSummary(
                    detail, fromThinking, completedCount, totalCount, remainingTodos,
                    unresolvedSubAgentCalls, returnedSubAgentReports);
                cardExcerpt = string.IsNullOrWhiteSpace(text) && !string.IsNullOrWhiteSpace(detail)
                    ? ExcerptHead(detail, HandoffCardExcerptChars)
                    : null;
            }
        }

        var meta = new InterruptMeta(
            InterruptMeta.NameOf(interruption.Kind),
            interruption.KindCode,
            interruption.Reason,
            interruption.Detail,
            completedCount,
            totalCount,
            remainingTodos);

        // 中断结论卡：写清停下原因、待办进度与续跑方式，让「被自动停下 / 被手动停止 / 出错」
        // 和「模型自己做完了」在历史里可区分。卡片只进正文（content），段落时间线由末尾的
        // interrupt 保留段承载结构化原因；不再把卡片重复加进文本段，避免历史回显两遍。
        var card = BuildInterruptCard(interruption, completedCount, totalCount, remainingTodos, autoContinueIndex, autoContinueMax, cardExcerpt, unresolvedSubAgentCalls);
        if (!string.IsNullOrWhiteSpace(card))
        {
            text = string.IsNullOrWhiteSpace(text) ? card : text + Environment.NewLine + Environment.NewLine + card;
        }

        var segmentsJson = SerializeSegments(segments);
        segmentsJson = AppendInterruptSegment(segmentsJson, meta);

        try
        {
            // 解析也放进 try：作用域若已释放，这里会抛 ObjectDisposedException，
            // 不能让收尾流程连带失败（Finish 不执行 = 订阅者永远等不到通道完成）
            var store = _services.GetService<IInterruptedMessageStore>();
            if (store is null)
            {
                return;
            }

            if (!string.IsNullOrWhiteSpace(_pendingUserInput))
            {
                await store.SaveUserMessageAsync(SessionId, _pendingUserInput).ConfigureAwait(false);
            }

            // 断流/中断同样要记账：真实消耗发生在模型调用上，不因收尾方式不同而消失。
            // 没有正文与段落但确实发过请求时也要写，否则这一轮的消耗在面板里完全不可见。
            var usage = await BuildInterruptedUsageAsync().ConfigureAwait(false);
            if (string.IsNullOrWhiteSpace(text) && segments.Count == 0 && usage is null)
            {
                return;
            }

            var usageTotal = usage is null
                ? 0
                : (int)Math.Min(int.MaxValue, (long)usage.InputTokens + usage.OutputTokens);
            var durationMs = (int)Math.Max(0, (DateTimeOffset.UtcNow - StartedAt).TotalMilliseconds);
            await store.SaveInterruptedMessageAsync(
                SessionId,
                text,
                string.IsNullOrWhiteSpace(thinking) ? null : thinking,
                segmentsJson,
                durationMs,
                tokens: usage is null ? null : usageTotal,
                usage: usage,
                interrupt: meta,
                toolCalls: SerializeToolCalls(segments)).ConfigureAwait(false);

            _log($"中断轮次已补写历史：run={RunId} stage={stage} kind={interruption.KindCode} chars={text.Length} segments={segments.Count} requests={usage?.RequestCount ?? 0} tokens={usageTotal} {reason}");
        }
        catch (Exception ex)
        {
            _log($"中断轮次补写历史失败：run={RunId} {ex.Message}");
        }
    }

    /// <summary>
    /// 汇总本轮真实用量，供中断收尾补写。
    /// </summary>
    /// <returns>用量明细；没有发过请求或供应商未返回 usage 时为 null。</returns>
    /// <remarks>
    /// 优先用轮次级累计（<see cref="RunMetrics"/>）：它覆盖主智能体与子智能体的全部 turn 作用域，
    /// 且不依赖宿主是否把用量上报到框架侧的采集器。子智能体明细只在框架侧采集器里
    /// （<see cref="LuBan.AIAgent.Hosting.TurnMetrics.SubAgentUsages"/>），轮次级累计不区分个体，
    /// 两个来源合并后落库，否则「收口/中断 + 在途子智能体」组合会把子智能体消耗丢光。
    /// 两者都拿不到用量时返回 null，由调用方保持旧行为（不写入伪造的 0 用量）。
    /// </remarks>
    private async Task<LuBan.AIAgent.Sessions.TurnUsageDetails?> BuildInterruptedUsageAsync()
    {
        var run = RunMetrics;
        if (run.MeasuredRequests > 0 && run.TotalTokens > 0)
        {
            var subAgents = await MergeSubAgentUsagesFromLedgerAsync(
                TryGetFrameworkMetrics(), TryGetFrameworkSubAgentUsages() ?? []).ConfigureAwait(false);
            return new LuBan.AIAgent.Sessions.TurnUsageDetails(
                ToTokenInt(run.InputTokens),
                ToTokenInt(run.CachedTokens),
                ToTokenInt(run.ReasoningTokens),
                ToTokenInt(run.OutputTokens),
                LastInputTokens: ToTokenInt(run.LastInputTokens),
                RequestCount: run.Requests,
                SubAgents: subAgents.Count > 0 ? subAgents : null);
        }

        try
        {
            var metrics = TryGetFrameworkMetrics();
            if (metrics is not { HasUsage: true })
            {
                return null;
            }

            var subAgents = await MergeSubAgentUsagesFromLedgerAsync(metrics, metrics.SubAgentUsages).ConfigureAwait(false);
            return new LuBan.AIAgent.Sessions.TurnUsageDetails(
                ToTokenInt(metrics.InputTokens),
                ToTokenInt(metrics.CachedInputTokens),
                ToTokenInt(metrics.ReasoningTokens),
                ToTokenInt(metrics.OutputTokens),
                LastInputTokens: ToTokenInt(metrics.LastInputTokens),
                RequestCount: metrics.RequestCount,
                SubAgents: subAgents.Count > 0 ? subAgents : null);
        }
        catch (ObjectDisposedException)
        {
            // 作用域已释放：拿不到宿主侧采集器时不影响收尾
            return null;
        }
    }

    /// <summary>解析框架侧回合采集器；作用域已释放或未注册时为 null。</summary>
    private LuBan.AIAgent.Hosting.TurnMetrics? TryGetFrameworkMetrics()
    {
        try
        {
            return _services.GetService<LuBan.AIAgent.Hosting.TurnMetrics>();
        }
        catch (ObjectDisposedException)
        {
            return null;
        }
    }

    /// <summary>
    /// 合并框架侧内存明细与台账明细：以内存为准，台账仅补内存缺失的调用标识。
    /// </summary>
    /// <param name="metrics">框架侧回合采集器（提供回合归属键）；为 null 时不查台账。</param>
    /// <param name="inMemory">内存明细（回合采集器同步累加）。</param>
    /// <returns>合并后的明细。</returns>
    /// <remarks>
    /// 台账逐次上报独立落库：收口强杀/崩溃后已完成轮次的消耗仍可查。
    /// 采集器在每次上报时同步累加，台账写入异步可能滞后一笔——同一回合内
    /// 内存视图恒不旧于台账，故同键冲突以内存为准，台账只补缺，避免把最新累计替换成旧值。
    /// </remarks>
    private async Task<IReadOnlyList<LuBan.AIAgent.Sessions.SubAgentUsageDetails>> MergeSubAgentUsagesFromLedgerAsync(
        LuBan.AIAgent.Hosting.TurnMetrics? metrics,
        IReadOnlyList<LuBan.AIAgent.Sessions.SubAgentUsageDetails> inMemory)
    {
        try
        {
            var query = _services.GetService<LuBan.AIAgent.Sessions.ISubAgentUsageQuery>();
            if (query is null || metrics is null || metrics.TurnStartedAt == DateTime.MinValue)
            {
                return inMemory;
            }

            var ledgerRows = await query.GetTurnUsagesAsync(SessionId, metrics.TurnStartedAt).ConfigureAwait(false);
            if (ledgerRows.Count == 0) return inMemory;

            var byCallId = inMemory.Where(x => !string.IsNullOrEmpty(x.CallId))
                .ToDictionary(x => x.CallId!, StringComparer.Ordinal);
            // 无调用标识的内存条目原样保留，避免被台账合并吞掉
            var merged = inMemory.Where(x => string.IsNullOrEmpty(x.CallId)).ToList();
            foreach (var row in ledgerRows)
            {
                if (string.IsNullOrEmpty(row.CallId)) continue;
                // 内存为准：台账只补缺（台账写入异步滞后，覆盖同键会把最新累计替换成旧值）
                if (!byCallId.ContainsKey(row.CallId))
                {
                    byCallId[row.CallId] = row;
                }
            }

            merged.AddRange(byCallId.Values);
            return merged;
        }
        catch (ObjectDisposedException)
        {
            return inMemory;
        }
        catch (Exception ex)
        {
            _log($"子智能体用量台账查询失败，退回内存明细：run={RunId} {ex.Message}");
            return inMemory;
        }
    }

    /// <summary>
    /// 取框架侧回合采集器里已上报的子智能体用量明细；没有明细或取不到时返回 null。
    /// </summary>
    /// <remarks>
    /// 补写发生在下一轮 <c>BeginTurn</c> 清空采集器之前，读到的明细仍属本轮；
    /// 取不到（作用域已释放、本轮没有子智能体上报）时返回 null，不伪造空明细。
    /// </remarks>
    private LuBan.AIAgent.Sessions.SubAgentUsageDetails[]? TryGetFrameworkSubAgentUsages()
    {
        try
        {
            var metrics = _services.GetService<LuBan.AIAgent.Hosting.TurnMetrics>();
            var subAgents = metrics?.SubAgentUsages;
            return subAgents is { Count: > 0 } ? [.. subAgents] : null;
        }
        catch (ObjectDisposedException)
        {
            return null;
        }
    }

    /// <summary>token 计数转 int，超出范围时饱和，避免长跑回合溢出成负数。</summary>
    private static int ToTokenInt(long value)
        => value switch
        {
            <= 0 => 0,
            > int.MaxValue => int.MaxValue,
            _ => (int)value
        };

    /// <summary>中断分类对应的卡片标题。</summary>
    private static string InterruptTitle(InterruptKind kind) => kind switch
    {
        InterruptKind.RunLimit => "单回合上限·已自动收口",
        InterruptKind.UserCancel => "本轮已被手动停止",
        InterruptKind.Failed => "本轮执行失败",
        InterruptKind.Preempted => "本轮被新消息中断",
        InterruptKind.HostShutdown => "服务已关闭",
        _ => "本轮已中断"
    };

    /// <summary>
    /// 生成中断结论卡正文：停下原因、待办进度与续跑方式。
    /// </summary>
    /// <param name="interruption">中断分类与原因。</param>
    /// <param name="completedCount">已完成待办数。</param>
    /// <param name="totalCount">待办总数。</param>
    /// <param name="remainingTodos">未完成待办正文（已截断）。</param>
    /// <param name="autoContinueIndex">本次收口后自动续跑的序号（从 1 开始）；0 表示不自动续跑。</param>
    /// <param name="autoContinueMax">单回合最多自动续跑次数。</param>
    /// <param name="progressExcerpt">上一轮已确认进展的摘录；上一轮没有正文时给出，避免卡片只报待办条数。</param>
    /// <param name="unresolvedSubAgentCalls">中断时仍在运行、未返回结果的 TaskSubAgent 调用数。</param>
    /// <returns>卡片正文；没有可展示内容时返回空串。</returns>
    private string BuildInterruptCard(
        AgentRunInterrupt interruption,
        int completedCount,
        int totalCount,
        IReadOnlyList<string> remainingTodos,
        int autoContinueIndex = 0,
        int autoContinueMax = 0,
        string? progressExcerpt = null,
        int unresolvedSubAgentCalls = 0)
    {
        var autoContinue = autoContinueIndex > 0;
        var builder = new StringBuilder();
        builder.Append("【").Append(autoContinue ? "单回合上限·已自动续跑" : InterruptTitle(interruption.Kind)).Append("】");
        if (!string.IsNullOrWhiteSpace(interruption.Reason))
        {
            builder.Append(interruption.Reason.TrimEnd('。')).Append("。");
        }

        if (totalCount > 0)
        {
            builder.AppendLine();
            builder.Append($"待办进度：{completedCount}/{totalCount} 已完成。");
            if (remainingTodos.Count > 0)
            {
                builder.AppendLine("未完成：" + string.Join("；", remainingTodos));
            }
        }

        if (unresolvedSubAgentCalls > 0)
        {
            builder.AppendLine();
            builder.Append(
                $"派发的 {unresolvedSubAgentCalls} 个 TaskSubAgent 子智能体尚未返回结果，已随本轮中止："
                + "其报告/产出丢失，继续任务时请重新派发该子任务，不要假定它已完成。");
        }

        if (!string.IsNullOrWhiteSpace(progressExcerpt))
        {
            builder.AppendLine();
            builder.AppendLine("上一轮已确认进展（节选）：");
            builder.Append(progressExcerpt);
        }

        // 失败原因里已带重试/查日志提示，这里不再重复；其余中断给一条续跑说明。
        if (autoContinue)
        {
            builder.Append($"系统已自动续跑（第 {autoContinueIndex}/{autoContinueMax} 次），上一轮进展摘要已交给下一轮，新一轮重新开始计量与预算。");
        }
        else if (interruption.Kind != InterruptKind.Failed)
        {
            builder.Append("工作区里已落盘的改动不会丢失；回复「继续」即可在新一轮接着做，新一轮重新开始计量与预算。");
        }

        return builder.ToString();
    }

    /// <summary>交接摘要里截取的上一轮进展上限（字符）；按中文约 1 token/字估算，控制在 1.2k token 以内。</summary>
    private const int HandoffMaxChars = 1200;

    /// <summary>中断卡片里摘录进展的上限（字符）。</summary>
    private const int HandoffCardExcerptChars = 280;

    /// <summary>取上一轮已产出的正文；没有正文时退回最后的分析片段（思考文本）。</summary>
    private static string? BuildHandoffDetail(string text, string thinking, bool fromThinking)
    {
        var source = fromThinking ? thinking : text;
        if (string.IsNullOrWhiteSpace(source)) return null;
        return ExcerptTail(source.Trim(), HandoffMaxChars);
    }

    /// <summary>
    /// 生成交给下一轮的系统提示摘要：待办进度 + 上一轮已产出的正文/最后分析片段（已截断）。
    /// 标题由宿主拼装时再加，这里只产出正文条目。
    /// </summary>
    /// <param name="detail">上一轮正文/最后分析片段摘录。</param>
    /// <param name="fromThinking">摘录是否取自思考文本。</param>
    /// <param name="completedCount">已完成待办数。</param>
    /// <param name="totalCount">待办总数。</param>
    /// <param name="remainingTodos">未完成待办正文（已截断）。</param>
    /// <param name="unresolvedSubAgentCalls">收口时仍在运行、未返回结果的 TaskSubAgent 调用数。</param>
    /// <param name="returnedSubAgentReports">收口前已返回结果的 TaskSubAgent 报告（已节选）。</param>
    private static string? BuildHandoffSummary(
        string? detail,
        bool fromThinking,
        int completedCount,
        int totalCount,
        IReadOnlyList<string> remainingTodos,
        int unresolvedSubAgentCalls = 0,
        IReadOnlyList<string>? returnedSubAgentReports = null)
    {
        if (string.IsNullOrWhiteSpace(detail) && totalCount == 0
            && unresolvedSubAgentCalls == 0 && (returnedSubAgentReports is not { Count: > 0 })) return null;

        var builder = new StringBuilder();
        builder.Append("上一轮因单回合上限被收口，还没有给出正式结论。以下为上一轮已完成的工作，请直接沿用，不要从零重查。");
        if (totalCount > 0)
        {
            builder.AppendLine();
            builder.Append($"待办：{completedCount}/{totalCount} 已完成。");
            if (remainingTodos.Count > 0)
            {
                builder.Append("未完成：" + string.Join("；", remainingTodos) + "。");
            }
        }

        if (unresolvedSubAgentCalls > 0)
        {
            builder.AppendLine();
            builder.Append(
                $"上一轮派发的 {unresolvedSubAgentCalls} 个 TaskSubAgent 子智能体已随收口中止，没有返回任何结果："
                + "不要假定其已完成，也无法取回其报告；仍需要该子任务的结论时请重新派发，并把对应工作标为未完成。");
        }

        if (returnedSubAgentReports is { Count: > 0 })
        {
            builder.AppendLine();
            builder.Append("收口前已返回结果的子智能体报告（节选，可直接引用，不必重新调查）：");
            foreach (var report in returnedSubAgentReports)
            {
                builder.AppendLine();
                builder.Append("- " + report);
            }
        }

        if (!string.IsNullOrWhiteSpace(detail))
        {
            builder.AppendLine();
            builder.Append(fromThinking
                ? "上一轮最后的分析片段（可能不完整，仅作线索，结论请自行核实）："
                : "上一轮已输出的内容（节选）：");
            builder.AppendLine();
            builder.Append(detail.Trim());
        }

        return builder.ToString();
    }

    /// <summary>取文本尾部（保留最新的进展），超长时加省略号前缀。</summary>
    private static string ExcerptTail(string value, int maxChars)
    {
        if (maxChars <= 0) return string.Empty;
        if (value.Length <= maxChars) return value;
        return "…" + value[^maxChars..].TrimStart();
    }

    /// <summary>取文本头部（卡片摘要需要先看到结论开头），超长时加省略号后缀。</summary>
    private static string ExcerptHead(string value, int maxChars)
    {
        if (maxChars <= 0) return string.Empty;
        var trimmed = value.Trim();
        return trimmed.Length <= maxChars ? trimmed : trimmed[..maxChars].TrimEnd() + "…";
    }

    /// <summary>
    /// 把中断元数据作为保留段落追加到段落 JSON 末尾；解析失败时退回原段落串。
    /// </summary>
    /// <param name="segmentsJson">基础段落 JSON 数组。</param>
    /// <param name="meta">中断元数据。</param>
    /// <returns>合并后的段落 JSON；无法合并时返回原串。</returns>
    private static string? AppendInterruptSegment(string? segmentsJson, InterruptMeta meta)
    {
        try
        {
            using var doc = string.IsNullOrWhiteSpace(segmentsJson)
                ? null
                : JsonDocument.Parse(segmentsJson);
            var list = doc is not null && doc.RootElement.ValueKind == JsonValueKind.Array
                ? doc.RootElement.EnumerateArray().Select(el => el.GetRawText()).ToList()
                : new List<string>();

            var node = JsonSerializer.SerializeToElement(new
            {
                kind = "interrupt",
                interrupt = new
                {
                    kind = meta.Kind,
                    kindCode = meta.KindCode,
                    reason = meta.Reason,
                    detail = meta.Detail,
                    completedCount = meta.CompletedCount,
                    totalCount = meta.TotalCount,
                    remainingTodos = meta.RemainingTodos
                }
            }, SegmentJsonOptions);
            list.Add(node.GetRawText());
            return "[" + string.Join(",", list) + "]";
        }
        catch (JsonException)
        {
            return segmentsJson;
        }
    }

    /// <summary>轮次取消（用户停止 / 抢占 / 冲突退让）；重复调用与已释放均不抛。</summary>
    internal void Cancel()
    {
        // 外部取消立即生效，宽限窗口随之作废（锁外调用，避免 _gate 重入）
        CancelRunLimitGraceTimer();
        _externalCancelRequested = true;
        CancelCore();
    }

    /// <summary>单回合上限熔断专用取消：只取消当前尝试，不阻断收口后的自动续跑。</summary>
    private void CancelForRunLimit() => CancelCore();

    private void CancelCore()
    {
        CancellationTokenSource cts;
        lock (_gate)
        {
            cts = _runCts;
        }

        try
        {
            cts.Cancel();
        }
        catch (ObjectDisposedException)
        {
            // 已被收尾释放，忽略
        }
    }

    /// <summary>
    /// 停止本轮中指定的工具调用：工具终止、本回合继续，模型收到「已被用户停止」的结果。
    /// </summary>
    /// <param name="callId">工具调用标识（取自 <c>tool.started</c> 帧）。</param>
    /// <returns>确实停止了一个在本轮登记的工具调用时返回 <c>true</c>。</returns>
    /// <remarks>
    /// 先按本轮的运行中工具卡校验归属，再按「会话 + callId」命中登记表：
    /// 登记表键带会话前缀，跨会话的停止请求在这一层被挡住；会话内并发的父/子智能体若拿到相同
    /// callId 仍可能互相顶替（残余风险，取决于模型端点是否按请求复用序号型标识）。
    /// </remarks>
    public bool CancelTool(string callId)
    {
        if (string.IsNullOrWhiteSpace(callId))
        {
            return false;
        }

        lock (_gate)
        {
            if (_stage != AgentRunStage.Running)
            {
                return false;
            }

            var known = _segments.Any(x =>
                x.Tool is { Status: "running" } tool
                && string.Equals(tool.CallId, callId, StringComparison.Ordinal));
            if (!known)
            {
                return false;
            }
        }

        return _services.GetService<ToolInvocationRegistry>()?.TryCancel(SessionId, callId) == true;
    }

    /// <summary>
    /// 发布一帧：分配 seq → 更新快照 → 入缓冲 → 广播。
    /// </summary>
    /// <param name="frame">要发布的帧；<c>null</c> 表示心跳，不进轮次。</param>
    /// <remarks>
    /// 心跳由每个订阅者的写出泵自己发 <c>: ping</c>，不占 seq、不进快照与缓冲，
    /// 否则重连拿到的序号里会混进无人消费的占位帧。
    /// </remarks>
    public void Publish(AgentSseFrame? frame)
    {
        if (frame is null)
        {
            return;
        }

        List<(AgentRunSubscription Subscription, ChannelWriter<AgentSseFrame> Writer)>? slow = null;
        lock (_gate)
        {
            if (_stage != AgentRunStage.Running)
            {
                return;
            }

            var seq = ++_seq;
            // 序号同时写进帧本身：订阅者泵要按帧输出 `id:` 行，重连时前端才能拿它当 fromSeq
            var stamped = frame with { Seq = seq };
            Accumulate(stamped, seq);

            _backlog.Enqueue((seq, stamped));
            _backlogBytes += FrameBytes(stamped);
            while (_backlog.Count > _backlogCapacity
                   || (_backlogMaxBytes > 0 && _backlogBytes > _backlogMaxBytes))
            {
                var dropped = _backlog.Dequeue();
                _backlogBytes -= FrameBytes(dropped.Frame);
            }

            foreach (var pair in _subscribers)
            {
                if (!pair.Writer.TryWrite(stamped))
                {
                    (slow ??= []).Add(pair);
                }
            }

            if (slow is not null)
            {
                foreach (var pair in slow)
                {
                    _subscribers.Remove(pair);
                }
            }
        }

        if (slow is null)
        {
            return;
        }

        foreach (var pair in slow)
        {
            pair.Writer.TryComplete();
            pair.Subscription.Dispose();
            _log($"订阅者过慢已摘除：run={RunId}");
        }
    }

    /// <summary>
    /// 订阅本轮的后续帧。
    /// </summary>
    /// <param name="fromSeq">已收到的最大 seq；<c>null</c> 表示页面刷新、内存为空，需下发快照。</param>
    /// <param name="snapshotOnGap">
    /// 缺口已滑出缓冲时是否退回快照路径。首连接（<c>/agent/chat</c>）传 <c>false</c>：
    /// 它本来就从头收，多发一个 <c>run.snapshot</c> 只会让前端多出一条不认识的帧。
    /// </param>
    /// <returns>订阅结果；轮次已结束返回 <c>null</c>。</returns>
    public AgentRunAttachResult? Subscribe(int? fromSeq, bool snapshotOnGap = true)
    {
        List<AgentSseFrame> pending;
        AgentRunSubscription subscription;

        lock (_gate)
        {
            if (_stage != AgentRunStage.Running)
            {
                return null;
            }

            var channel = Channel.CreateBounded<AgentSseFrame>(new BoundedChannelOptions(_options.SubscriberCapacity)
            {
                SingleReader = true,
                FullMode = BoundedChannelFullMode.Wait
            });

            // 以下标为身份注销：写入端实例唯一，闭包不必自引用订阅者句柄
            var writer = channel.Writer;
            subscription = new AgentRunSubscription(channel.Reader, () => Unsubscribe(writer));

            pending = BuildPending(fromSeq, snapshotOnGap);
            _subscribers.Add((subscription, writer));
        }

        return new AgentRunAttachResult(subscription, pending);
    }

    /// <summary>注销订阅；幂等。</summary>
    /// <param name="writer">订阅者对应的写入端。</param>
    private void Unsubscribe(ChannelWriter<AgentSseFrame> writer)
    {
        lock (_gate)
        {
            _subscribers.RemoveAll(x => ReferenceEquals(x.Writer, writer));
        }

        writer.TryComplete();
    }

    /// <summary>
    /// 收尾：置终态、完成全部订阅者通道。
    /// </summary>
    /// <param name="stage">终态（不应传 <see cref="AgentRunStage.Running"/>）。</param>
    /// <param name="errorMessage">失败原因；仅 <see cref="AgentRunStage.Failed"/> 时用于补发 error 帧。</param>
    /// <remarks>
    /// 必须在释放作用域之前调用，让订阅者先拿到通道完成信号。
    /// 失败时先补一条 error 帧再关通道：否则订阅者只看到通道完成，前端表现为「对话静默结束」，
    /// 用户拿不到任何失败原因。
    /// </remarks>
    internal void Finish(AgentRunStage stage, string? errorMessage = null)
    {
        // 进入终态即撤销宽限定时器：到期回调不再可能强杀（锁外调用，避免 _gate 重入）
        CancelRunLimitGraceTimer();
        // 必须在置终态之前发布：Publish 只接收 Running 阶段的帧。
        // 迭代器已经发过错误帧时不再重复补发；否则收尾这里补一条，避免订阅者只看到断流。
        if (stage == AgentRunStage.Failed && !ErrorFrameSent && !string.IsNullOrWhiteSpace(errorMessage))
        {
            var interrupt = Interruption;
            Publish(AgentSseFrame.ForError(
                errorMessage,
                interrupt?.Reason,
                interrupt?.KindCode,
                RunId));
        }

        List<ChannelWriter<AgentSseFrame>> writers;
        lock (_gate)
        {
            CloseThinkingSegment();
            // 回合完成：把仍在活动缓冲里的末段/末条活动物化，避免收尾后残留在 builder 里
            CloseActiveTextSegment();
            CloseActiveSubAgentActivity();
            _stage = stage;
            writers = _subscribers.Select(x => x.Writer).ToList();
            _subscribers.Clear();
        }

        foreach (var writer in writers)
        {
            writer.TryComplete();
        }
    }

    /// <summary>释放本轮作用域（含宿主实例）与取消源。</summary>
    public async ValueTask DisposeAsync()
    {
        try
        {
            await _services.DisposeAsync().ConfigureAwait(false);
        }
        catch (Exception ex)
        {
            _log($"轮次作用域释放失败：run={RunId} {ex.Message}");
        }

        // 收尾后不再有人等这个令牌；Cancel 对已释放的取消源按空操作处理
        lock (_gate)
        {
            _runCts.Dispose();
        }
    }

    private List<AgentSseFrame> BuildPending(int? fromSeq, bool snapshotOnGap)
    {
        if (fromSeq is null)
        {
            return BuildSnapshotPending();
        }

        var seq = fromSeq.Value;
        if (_backlog.Count == 0)
        {
            // 序号已推进但缓冲被字节上限清空：不能当「无缺口」返回空，必须用快照补全。
            // 首连接在还没有任何帧时（_seq == 0）仍返回空，避免多发一条前端不认识的快照。
            return _seq > 0 ? BuildSnapshotPending() : [];
        }

        var windowStart = _backlog.Peek().Seq;
        // 收到 seq 之后无缺口：缓冲起点不晚于 seq + 1
        if (seq + 1 >= windowStart)
        {
            return _backlog.Where(x => x.Seq > seq).Select(x => x.Frame).ToList();
        }

        if (snapshotOnGap)
        {
            return BuildSnapshotPending();
        }

        return _backlog.Where(x => x.Seq > seq).Select(x => x.Frame).ToList();
    }

    private List<AgentSseFrame> BuildSnapshotPending()
    {
        var snapshot = new AgentRunSnapshot
        {
            RunId = RunId,
            SessionId = SessionId,
            StartedAt = StartedAt,
            Seq = _seq,
            UserPrompt = _userPrompt ?? "",
            Text = BuildText(),
            Thinking = BuildThinking(),
            Tools = [.. _segments.Where(x => x.Tool != null).Select(x => x.Tool!)],
            Segments = BuildSegmentsSnapshot(),
            Plans = [.. _plans],
            Progress = [.. _progress],
            SubAgentActivities = BuildSubAgentActivitiesSnapshot(),
            AttachmentsAdded = _attachmentsAdded,
            AttachmentsSkipped = _attachmentsSkipped,
            Notices = [.. _notices],
            // 已过期的确认同样不再下发：子智能体超时按拒绝收尾，但它的工具收尾帧不回到父轮次，
            // 只靠清理会留下残留，刷新后仍会弹出已经失效的框（点下去只会拿到 404）；
            // ExpiresAt 为 null（永久等待）时不过滤
            PendingConfirmations = [.. _pendingConfirmations.Where(c =>
                c.ExpiresAt is null || c.ExpiresAt > DateTimeOffset.UtcNow)],
            // 已过期的提问不再下发：子智能体提问的工具收尾帧不回到父轮次，
            // 只靠工具收尾清理会留下残留，刷新后仍会弹回；ExpiresAt 为 null（永久等待）时不过滤
            PendingQuestions = [.. _pendingQuestions.Where(q =>
                q.ExpiresAt is null || q.ExpiresAt > DateTimeOffset.UtcNow)],
            // 队列头兼容旧读取方；确认头/提问头同样剔除已过期项
            PendingConfirmation = _pendingConfirmations.FirstOrDefault(c =>
                c.ExpiresAt is null || c.ExpiresAt > DateTimeOffset.UtcNow),
            PendingQuestion = _pendingQuestions.FirstOrDefault(q =>
                q.ExpiresAt is null || q.ExpiresAt > DateTimeOffset.UtcNow),
            // 待办真值随快照下发：当前会话完整权威清单（可为空数组），新旧判定用 Revision
            Todos = _todoSnapshot is { } todo ? ToRunTodos(todo.Todos) : null,
            TodoUpdatedAt = _todoSnapshot?.UpdatedAt ?? 0,
            TodoRevision = _todoSnapshot?.Revision ?? 0
        };

        // 快照里的 Seq 就是缓冲末尾的序号，正文/工具/提示也都是同一把锁内取的最新值，
        // 因此不需要再补发缓冲里的帧；帧自身也带同一序号，前端可直接续传
        return [AgentSseFrame.Create(AgentSseEventNames.RunSnapshot, snapshot) with { Seq = _seq }];
    }

    /// <summary>按帧名累积快照。解析失败只记日志，不让坏帧掀翻轮次。</summary>
    private void Accumulate(AgentSseFrame frame, int seq)
    {
        try
        {
            switch (frame.Name)
            {
                case AgentSseEventNames.TextDelta:
                {
                    // 正文出现即思考区间结束：与段落「连续同类型」口径一致
                    CloseThinkingSegment();
                    var delta = ReadString(frame.Data, "delta") ?? "";
                    AppendTextSegment(AgentRunSegmentSnapshot.TextKind, delta);
                    break;
                }

                case AgentSseEventNames.ThinkDelta:
                {
                    var at = ReadLong(frame.Data, "at") ?? NowMs();
                    if (_thinkingStartedAtMs == 0)
                    {
                        _thinkingStartedAtMs = at;
                    }

                    _thinkingLastAtMs = at;
                    var delta = ReadString(frame.Data, "delta") ?? "";
                    // 新开的思考段带上区间起点，重连后才能接着算完整耗时
                    if (AppendTextSegment(AgentRunSegmentSnapshot.ThinkingKind, delta))
                    {
                        _segments[^1] = _segments[^1] with { StartedAtMs = at };
                    }
                    break;
                }

                case AgentSseEventNames.ToolStarted:
                {
                    CloseThinkingSegment();
                    // 工具卡前先落定正在追加的文本段：随后时间线会改动（追加/移除），旧段不能再靠活动缓冲回填
                    CloseActiveTextSegment();
                    var callId = ReadString(frame.Data, "callId") ?? "";
                    var at = ReadLong(frame.Data, "at") ?? NowMs();
                    // 同一调用重试：移除旧段落，保持画面里只有最新一次
                    _segments.RemoveAll(x => x.Tool?.CallId == callId);
                    _toolStartedAtMs[callId] = at;
                    var tool = new AgentRunToolSnapshot
                    {
                        CallId = callId,
                        Name = ReadString(frame.Data, "name") ?? "",
                        Arguments = ReadRaw(frame.Data, "arguments"),
                        Status = "running",
                        StartedAtMs = at
                    };
                    _segments.Add(new AgentRunSegmentSnapshot
                    {
                        Kind = AgentRunSegmentSnapshot.ToolKind,
                        Tool = tool
                    });

                    break;
                }

                case AgentSseEventNames.ToolCompleted:
                {
                    var callId = ReadString(frame.Data, "callId") ?? "";
                    var resultSummary = ReadString(frame.Data, "resultSummary");
                    var durationMs = TakeToolDurationMs(callId, ReadLong(frame.Data, "at"));
                    UpdateToolSegment(callId, tool => tool with
                    {
                        Status = "done",
                        ResultSummary = resultSummary,
                        Error = null,
                        DurationMs = durationMs
                    });
                    // 提问工具跑完（用户已作答/已取消）即作废待回答提问，避免刷新后弹回旧问题
                    ClearQuestionOnToolEnd(callId);
                    // 确认所属的工具已经收尾，对应确认请求必然早已处理：一并出队，避免刷新后弹回
                    ClearConfirmationOnToolEnd(callId);
                    break;
                }

                case AgentSseEventNames.ToolFailed:
                {
                    var callId = ReadString(frame.Data, "callId") ?? "";
                    var error = ReadString(frame.Data, "error");
                    // 运行中被用户停止：快照保留「已停止」，刷新后不显示成失败
                    var cancelled = ReadBool(frame.Data, "cancelled");
                    var durationMs = TakeToolDurationMs(callId, ReadLong(frame.Data, "at"));
                    UpdateToolSegment(callId, tool => tool with
                    {
                        Status = cancelled ? "cancelled" : "failed",
                        ResultSummary = null,
                        Error = error,
                        DurationMs = durationMs
                    });
                    ClearQuestionOnToolEnd(callId);
                    ClearConfirmationOnToolEnd(callId);
                    break;
                }

                case AgentSseEventNames.TodoUpdated:
                {
                    // 只接受更高 revision 的完整快照：旧帧/重复帧一律忽略
                    if (ReadTodoSnapshot(frame.Data) is { } snapshot
                        && (_todoSnapshot is null || snapshot.Revision > _todoSnapshot.Revision))
                    {
                        _todoSnapshot = snapshot;
                    }
                    break;
                }

                case AgentSseEventNames.PlanItem:
                    _plans.Add(new AgentRunPlanSnapshot
                    {
                        ToolName = ReadString(frame.Data, "toolName") ?? "",
                        Arguments = ReadRaw(frame.Data, "arguments")
                    });
                    TrimOldest(_plans, _options.PlanMaxEntries);
                    break;

                case AgentSseEventNames.OrchestrationProgress:
                {
                    var message = ReadString(frame.Data, "message");
                    if (!string.IsNullOrWhiteSpace(message))
                    {
                        _progress.Add(message);
                        TrimOldest(_progress, _options.ProgressMaxEntries);
                    }

                    break;
                }

                case AgentSseEventNames.SubAgentActivity:
                    AppendSubAgentActivity(frame.Data);
                    break;

                case AgentSseEventNames.ToolConfirm:
                {
                    var timeout = ReadInt(frame.Data, "timeoutSeconds") ?? 0;
                    var confirmation = new AgentRunConfirmationSnapshot
                    {
                        ConfirmationId = ReadString(frame.Data, "confirmationId") ?? "",
                        ToolName = ReadString(frame.Data, "toolName") ?? "",
                        Arguments = ReadRaw(frame.Data, "arguments"),
                        TimeoutSeconds = timeout,
                        Origin = ReadOrigin(frame.Data),
                        CallId = ReadString(frame.Data, "callId"),
                        Alert = ReadAlert(frame.Data),
                        Notice = ReadNotice(frame.Data),
                        ExpiresAt = timeout > 0 ? DateTimeOffset.UtcNow.AddSeconds(timeout) : null
                    };
                    ReplaceOrAdd(_pendingConfirmations, c => c.ConfirmationId, confirmation);
                    break;
                }

                case AgentSseEventNames.ToolConfirmCancelled:
                {
                    var cancelledId = ReadString(frame.Data, "confirmationId") ?? "";
                    if (cancelledId.Length == 0)
                    {
                        _pendingConfirmations.Clear();
                    }
                    else
                    {
                        _pendingConfirmations.RemoveAll(c =>
                            string.Equals(c.ConfirmationId, cancelledId, StringComparison.Ordinal));
                    }
                    break;
                }

                case AgentSseEventNames.ToolConfirmResolved:
                {
                    // 用户已放行/拒绝：与撤回同口径出队，保证多窗口与刷新都能同步收起弹窗
                    var resolvedId = ReadString(frame.Data, "confirmationId") ?? "";
                    if (resolvedId.Length == 0)
                    {
                        _pendingConfirmations.Clear();
                    }
                    else
                    {
                        _pendingConfirmations.RemoveAll(c =>
                            string.Equals(c.ConfirmationId, resolvedId, StringComparison.Ordinal));
                    }
                    break;
                }

                case AgentSseEventNames.ToolQuestion:
                {
                    var timeout = ReadInt(frame.Data, "timeoutSeconds") ?? 0;
                    var questionId = ReadString(frame.Data, "questionId") ?? "";
                    // 帧里带 callId 时直接采用（新服务端）；旧帧没有该字段，退回时间线上的运行中提问工具块
                    var callId = ReadString(frame.Data, "callId");
                    if (string.IsNullOrWhiteSpace(callId))
                    {
                        callId = _segments
                            .LastOrDefault(x => x.Tool is { Status: "running" }
                                && string.Equals(x.Tool.Name, AskUserQuestionToolName, StringComparison.Ordinal))
                            ?.Tool?.CallId;
                    }
                    callId = string.IsNullOrWhiteSpace(callId) ? null : callId;
                    var question = new AgentRunQuestionSnapshot
                    {
                        QuestionId = questionId,
                        QuestionsJson = ReadRaw(frame.Data, "questions"),
                        TimeoutSeconds = timeout,
                        Origin = ReadOrigin(frame.Data),
                        CallId = callId,
                        ExpiresAt = timeout > 0 ? DateTimeOffset.UtcNow.AddSeconds(timeout) : null
                    };
                    ReplaceOrAdd(_pendingQuestions, q => q.QuestionId, question);
                    // 记下发起提问的调用：只在该调用收尾时作废，避免并行编排里别的工具完成误清
                    if (callId is not null)
                    {
                        _pendingQuestionCallIds[questionId] = callId;
                    }
                    break;
                }

                case AgentSseEventNames.ToolQuestionResolved:
                {
                    // 用户已作答/跳过：与作答接口同口径出队，多窗口与刷新都同步收起弹窗
                    var resolvedQuestionId = ReadString(frame.Data, "questionId") ?? "";
                    if (resolvedQuestionId.Length == 0)
                    {
                        _pendingQuestions.Clear();
                        _pendingQuestionCallIds.Clear();
                    }
                    else
                    {
                        _pendingQuestions.RemoveAll(q =>
                            string.Equals(q.QuestionId, resolvedQuestionId, StringComparison.Ordinal));
                        _pendingQuestionCallIds.Remove(resolvedQuestionId);
                    }
                    break;
                }

                case AgentSseEventNames.ToolDenied:
                    _pendingConfirmations.Clear();
                    _pendingQuestions.Clear();
                    _pendingQuestionCallIds.Clear();
                    AddNotice(new AgentRunNoticeSnapshot { Event = frame.Name, Data = frame.Data });
                    break;

                case AgentSseEventNames.AttachmentAdded:
                    _attachmentsAdded++;
                    AddNotice(new AgentRunNoticeSnapshot { Event = frame.Name, Data = frame.Data });
                    break;

                case AgentSseEventNames.AttachmentSkipped:
                    _attachmentsSkipped++;
                    AddNotice(new AgentRunNoticeSnapshot { Event = frame.Name, Data = frame.Data });
                    break;

                case AgentSseEventNames.Error:
                    AddNotice(new AgentRunNoticeSnapshot { Event = frame.Name, Data = frame.Data });
                    break;

                case AgentSseEventNames.ContextCompacted:
                    // 压缩提示是独立提示条目：重连/刷新后由快照回放，不能只留在实时流里
                    AddNotice(new AgentRunNoticeSnapshot { Event = frame.Name, Data = frame.Data });
                    break;

                default:
                    // done / session 等不参与快照：前端重放时由历史接口负责
                    break;
            }
        }
        catch (Exception ex)
        {
            _log($"快照累积失败：run={RunId} seq={seq} frame={frame.Name} {ex.Message}");
        }
    }

    /// <summary>
    /// 累积一条子智能体活动。
    /// </summary>
    /// <remarks>
    /// 连续的思考 / 正文增量并入上一条：内容全量保留，但避免逐 token 的条目把快照撑大。
    /// 工具调用与工具结果逐条独立，顺序即子智能体的执行顺序。
    /// </remarks>
    /// <param name="data">活动帧载荷 JSON。</param>
    private void AppendSubAgentActivity(string data)
    {
        var callId = ReadString(data, "callId") ?? "";
        var kind = ReadString(data, "kind") ?? "";
        if (string.IsNullOrEmpty(kind))
        {
            return;
        }

        var content = ReadString(data, "content");
        var at = ReadLong(data, "at") ?? NowMs();
        var textual = kind == nameof(NodeActivityKind.Thinking) || kind == nameof(NodeActivityKind.Text);
        if (textual && _subAgentActivities.Count > 0)
        {
            var last = _subAgentActivities[^1];
            if (last.Kind == kind && string.Equals(last.CallId, callId, StringComparison.Ordinal))
            {
                // 首次并入才建缓冲：只有 null 内容的条目保持原样，不被改写成空串
                var builder = _subAgentActivityBuilder;
                if (builder is null || _subAgentActivityIndex != _subAgentActivities.Count - 1)
                {
                    CloseActiveSubAgentActivity();
                    builder = new StringBuilder(last.Content ?? "");
                    _subAgentActivityBuilder = builder;
                    _subAgentActivityIndex = _subAgentActivities.Count - 1;
                }

                builder.Append(content ?? "");
                _subAgentActivities[^1] = last with { AtMs = at };
                return;
            }
        }

        // 新条目不再并入末条：先把上一条缓冲物化，避免其文本丢失
        CloseActiveSubAgentActivity();
        _subAgentActivities.Add(new AgentRunSubAgentActivitySnapshot
        {
            CallId = callId,
            Kind = kind,
            Content = content,
            ToolName = ReadString(data, "toolName"),
            ActivityCallId = ReadString(data, "activityCallId"),
            AtMs = at
        });
    }

    /// <summary>追加文本段落：与末段同类型时并入，否则新开一段，保证时间线顺序。</summary>
    /// <returns>是否新开了一段（false 表示并入末段）。</returns>
    /// <remarks>并入只写活动缓冲；段落文本在关闭段落或读取快照时才物化，避免逐帧重拼整串。</remarks>
    private bool AppendTextSegment(string kind, string delta)
    {
        if (string.IsNullOrEmpty(delta))
        {
            return false;
        }

        if (_segments.Count > 0 && _segments[^1].Kind == kind && _segments[^1].Tool is null)
        {
            // 缓冲丢失（如工具重试移除了中间段落）时从末段已有文本续接，保持并入口径不变
            var builder = _segmentTextBuilder;
            if (builder is null || _segmentTextIndex != _segments.Count - 1)
            {
                builder = new StringBuilder(_segments[^1].Text);
                _segmentTextBuilder = builder;
                _segmentTextIndex = _segments.Count - 1;
            }

            builder.Append(delta);
            return false;
        }

        // 新开段落：先把上一段缓冲物化；本段文本暂存在缓冲里，段内 Text 留空
        CloseActiveTextSegment();
        _segments.Add(new AgentRunSegmentSnapshot { Kind = kind, Text = "" });
        _segmentTextBuilder = new StringBuilder(delta);
        _segmentTextIndex = _segments.Count - 1;
        return true;
    }

    /// <summary>把正在追加的文本段落物化回时间线；幂等。</summary>
    private void CloseActiveTextSegment()
    {
        var builder = _segmentTextBuilder;
        if (builder is null)
        {
            return;
        }

        var index = _segmentTextIndex;
        if (index >= 0 && index < _segments.Count)
        {
            _segments[index] = _segments[index] with { Text = builder.ToString() };
        }

        _segmentTextBuilder = null;
        _segmentTextIndex = -1;
    }

    /// <summary>把正在追加的子智能体活动文本物化回快照列表；幂等。</summary>
    private void CloseActiveSubAgentActivity()
    {
        var builder = _subAgentActivityBuilder;
        if (builder is null)
        {
            return;
        }

        var index = _subAgentActivityIndex;
        if (index >= 0 && index < _subAgentActivities.Count)
        {
            _subAgentActivities[index] = _subAgentActivities[index] with
            {
                Content = builder.ToString()
            };
        }

        _subAgentActivityBuilder = null;
        _subAgentActivityIndex = -1;
    }

    /// <summary>构建段落快照：活动缓冲在副本上物化，不改动权威数据。</summary>
    private List<AgentRunSegmentSnapshot> BuildSegmentsSnapshot()
    {
        var list = new List<AgentRunSegmentSnapshot>(_segments);
        var index = _segmentTextIndex;
        if (_segmentTextBuilder is { } builder && index >= 0 && index < list.Count)
        {
            list[index] = list[index] with { Text = builder.ToString() };
        }

        return list;
    }

    /// <summary>登记一条提示快照，并按上限淘汰最旧项。</summary>
    private void AddNotice(AgentRunNoticeSnapshot notice)
    {
        _notices.Add(notice);
        TrimOldest(_notices, _options.NoticeMaxEntries);
    }

    /// <summary>列表超过上限时移除最旧项；上限小于等于 0 表示不保留。</summary>
    private static void TrimOldest<T>(List<T> list, int max)
    {
        if (max <= 0)
        {
            list.Clear();
            return;
        }

        if (list.Count > max)
        {
            list.RemoveRange(0, list.Count - max);
        }
    }

    /// <summary>从段落时间线派生正文；活动缓冲按当前索引覆盖末段。</summary>
    private string BuildText() => BuildTextOfKind(AgentRunSegmentSnapshot.TextKind);

    /// <summary>从段落时间线派生思考内容；活动缓冲按当前索引覆盖末段。</summary>
    private string BuildThinking() => BuildTextOfKind(AgentRunSegmentSnapshot.ThinkingKind);

    private string BuildTextOfKind(string kind)
    {
        if (_segments.Count == 0)
        {
            return string.Empty;
        }

        var builder = new StringBuilder();
        for (var i = 0; i < _segments.Count; i++)
        {
            var segment = _segments[i];
            if (segment.Tool is not null || !string.Equals(segment.Kind, kind, StringComparison.Ordinal))
            {
                continue;
            }

            // 活动缓冲里是当前段的最新全文；段内 Text 在关闭前可能是空的或旧值。
            builder.Append(i == _segmentTextIndex && _segmentTextBuilder is { } active
                ? active
                : segment.Text);
        }

        return builder.ToString();
    }

    /// <summary>构建子智能体活动快照：活动缓冲在副本上物化，不改动权威数据。</summary>
    private List<AgentRunSubAgentActivitySnapshot> BuildSubAgentActivitiesSnapshot()
    {
        var list = new List<AgentRunSubAgentActivitySnapshot>(_subAgentActivities);
        var index = _subAgentActivityIndex;
        if (_subAgentActivityBuilder is { } builder && index >= 0 && index < list.Count)
        {
            list[index] = list[index] with { Content = builder.ToString() };
        }

        return list;
    }

    /// <summary>落定进行中的思考区间：把耗时写到时间线末尾的思考段上。</summary>
    private void CloseThinkingSegment()
    {
        if (_thinkingStartedAtMs == 0)
        {
            return;
        }

        var durationMs = (int)Math.Max(0, _thinkingLastAtMs - _thinkingStartedAtMs);
        _thinkingStartedAtMs = 0;
        _thinkingLastAtMs = 0;
        if (durationMs <= 0)
        {
            return;
        }

        if (_segments.Count > 0
            && _segments[^1].Tool is null
            && _segments[^1].Kind == AgentRunSegmentSnapshot.ThinkingKind)
        {
            _segments[^1] = _segments[^1] with { DurationMs = durationMs };
        }
    }

    /// <summary>取工具耗时：用开始记录与结束时刻做差；没有开始记录时返回 null。</summary>
    /// <param name="callId">调用标识。</param>
    /// <param name="endedAtMs">结束时刻（Unix 毫秒）；缺失时取当前时刻。</param>
    private int? TakeToolDurationMs(string callId, long? endedAtMs)
    {
        if (string.IsNullOrEmpty(callId) || !_toolStartedAtMs.Remove(callId, out var startedAtMs))
        {
            return null;
        }

        return (int)Math.Max(0, (endedAtMs ?? NowMs()) - startedAtMs);
    }

    private static long NowMs() => DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();

    /// <summary>帧的近似内存占用：字符串按 UTF-16 每字符 2 字节估算。</summary>
    private static long FrameBytes(AgentSseFrame frame) => 2L * (frame.Name.Length + frame.Data.Length);

    /// <summary>
    /// 把快照段落转成历史消息的段落 JSON。
    /// </summary>
    /// <param name="segments">快照段落（思考 / 正文 / 工具按时间线顺序）。</param>
    /// <returns>段落 JSON；没有段落时返回 <c>null</c>。</returns>
    /// <remarks>
    /// 形状对齐 <see cref="SessionMessageSegment"/>、口径对齐历史接口的 camelCase，
    /// 前端回放与正常落库的消息走同一套解析。
    /// </remarks>
    internal static string? SerializeSegments(IReadOnlyList<AgentRunSegmentSnapshot> segments)
    {
        if (segments.Count == 0)
        {
            return null;
        }

        var list = new List<SessionMessageSegment>(segments.Count);
        foreach (var segment in segments)
        {
            if (segment.Tool is { } tool)
            {
                list.Add(new SessionMessageSegment
                {
                    Kind = SegmentKinds.Tool,
                    Name = tool.Name,
                    CallId = tool.CallId,
                    Arguments = tool.Arguments,
                    DurationMs = tool.DurationMs,
                    // 中断轮次同样落结果状态：否则「有多少工具失败」在库里永远查不到
                    Status = string.IsNullOrEmpty(tool.Status) ? null : tool.Status,
                    Error = tool.Error
                });
                continue;
            }

            list.Add(new SessionMessageSegment
            {
                Kind = segment.Kind,
                Text = segment.Text,
                DurationMs = segment.DurationMs
            });
        }

        return JsonSerializer.Serialize(list, SegmentJsonOptions);
    }

    /// <summary>
    /// 统计中断时仍在运行、未返回结果的 TaskSubAgent 调用数。
    /// </summary>
    /// <param name="segments">段落快照（工具段带状态）。</param>
    /// <returns>未返回结果的 TaskSubAgent 调用数。</returns>
    /// <remarks>
    /// 子智能体随收口/停止被连带取消时，其工具收尾帧不会回到父轮次，时间线上留下
    /// 状态仍为 running 的 TaskSubAgent 段——这正是「报告未产出」的可判定特征。
    /// </remarks>
    private static int CountUnresolvedSubAgentCalls(IReadOnlyList<AgentRunSegmentSnapshot> segments)
        => segments.Count(s => s.Tool is { } tool
            && string.Equals(tool.Name, LuBan.AIAgent.Tools.SubAgent.TaskToolGroup.ToolName, StringComparison.Ordinal)
            && IsUnresolvedToolStatus(tool.Status));

    /// <summary>单条子智能体报告在交接摘要中的截断长度（字符）。</summary>
    private const int SubAgentReportMaxChars = 600;

    /// <summary>交接摘要里最多收录的子智能体报告条数。</summary>
    private const int SubAgentReportMaxCount = 2;

    /// <summary>
    /// 提取收口前已返回结果的 TaskSubAgent 报告，供续跑交接摘要直接引用。
    /// </summary>
    /// <param name="segments">段落快照（工具段带状态与结果摘要）。</param>
    /// <param name="activities">子智能体活动快照（含最终答复的正文合并段）。</param>
    /// <returns>报告节选列表（已截断）；没有可收录内容时为空。</returns>
    /// <remarks>
    /// 工具结果摘要只有 200 字，不足以承接审查类报告；子智能体最终答复以正文活动流经
    /// 活动出口（连续同类合并），每个调用标识的最后一条正文活动即完整报告，
    /// 取其头部节选进交接摘要，避免宽限期内完成的工作在下一轮不可见。
    /// </remarks>
    private static List<string> ExtractReturnedSubAgentReports(
        IReadOnlyList<AgentRunSegmentSnapshot> segments,
        IReadOnlyList<AgentRunSubAgentActivitySnapshot> activities)
    {
        var reports = new List<string>();
        foreach (var segment in segments)
        {
            var tool = segment.Tool;
            if (tool is null
                || !string.Equals(tool.Name, LuBan.AIAgent.Tools.SubAgent.TaskToolGroup.ToolName, StringComparison.Ordinal)
                || !string.Equals(tool.Status, "done", StringComparison.OrdinalIgnoreCase))
            {
                continue;
            }

            string? report = null;
            for (var i = activities.Count - 1; i >= 0; i--)
            {
                var activity = activities[i];
                if (string.Equals(activity.CallId, tool.CallId, StringComparison.Ordinal)
                    && string.Equals(activity.Kind, nameof(NodeActivityKind.Text), StringComparison.Ordinal)
                    && !string.IsNullOrWhiteSpace(activity.Content))
                {
                    report = activity.Content;
                    break;
                }
            }

            if (string.IsNullOrWhiteSpace(report)) continue;
            reports.Add(ExcerptHead(report.Trim(), SubAgentReportMaxChars));
            if (reports.Count >= SubAgentReportMaxCount) break;
        }

        return reports;
    }

    /// <summary>工具调用是否处于「未返回结果」状态：running 或没有落定状态。</summary>
    private static bool IsUnresolvedToolStatus(string? status)
        => string.IsNullOrEmpty(status)
           || string.Equals(status, "running", StringComparison.OrdinalIgnoreCase);

    /// <summary>
    /// 从段落快照提取本轮模型发起的工具调用 JSON，口径与正常轮一致（名称/调用标识/参数）。
    /// </summary>
    /// <param name="segments">段落快照。</param>
    /// <returns>工具调用 JSON；没有工具调用时返回 null。</returns>
    /// <remarks>
    /// 中断轮此前不落 tool_calls 列，工具调用只藏在段落 JSON 里，「本轮发起过哪些调用」
    /// 无法按列查询；这里与 <c>SessionChatHistoryProvider</c> 的正常轮序列化同形状。
    /// </remarks>
    internal static string? SerializeToolCalls(IReadOnlyList<AgentRunSegmentSnapshot> segments)
    {
        var calls = segments
            .Where(s => s.Tool is { } tool && !string.IsNullOrEmpty(tool.Name))
            .Select(s => new
            {
                name = s.Tool!.Name,
                callId = s.Tool.CallId,
                arguments = string.IsNullOrWhiteSpace(s.Tool.Arguments) ? null : s.Tool.Arguments
            })
            .ToList();
        return calls.Count == 0 ? null : JsonSerializer.Serialize(calls, SegmentJsonOptions);
    }

    /// <summary>就地更新工具段落的状态；调用已不在时间线上时忽略。</summary>
    private void UpdateToolSegment(string callId, Func<AgentRunToolSnapshot, AgentRunToolSnapshot> mutate)
    {
        for (var i = 0; i < _segments.Count; i++)
        {
            if (_segments[i].Tool is { } tool && tool.CallId == callId)
            {
                _segments[i] = _segments[i] with { Tool = mutate(tool) };
                return;
            }
        }
    }

    /// <summary>
    /// 作废当前待回答提问。用户作答/取消成功后由宿主直接调用：
    /// 子智能体提问不在父轮次的工具卡里，无法靠工具收尾帧匹配 callId 来清理。
    /// </summary>
    /// <param name="questionId">提问标识；为空时不比对，清掉当前项。</param>
    /// <returns>确有待回答提问被清掉返回 true。</returns>
    public bool ClearPendingQuestion(string? questionId = null)
    {
        lock (_gate)
        {
            if (_pendingQuestions.Count == 0)
            {
                return false;
            }

            if (string.IsNullOrEmpty(questionId))
            {
                _pendingQuestions.Clear();
                _pendingQuestionCallIds.Clear();
                return true;
            }

            var hit = _pendingQuestions.RemoveAll(q =>
                string.Equals(q.QuestionId, questionId, StringComparison.Ordinal));
            _pendingQuestionCallIds.Remove(questionId);
            return hit > 0;
        }
    }

    /// <summary>提问工具调用收尾：作废由该调用发起的待回答提问（按 callId 映射匹配）。</summary>
    private void ClearQuestionOnToolEnd(string callId)
    {
        if (string.IsNullOrEmpty(callId))
        {
            return;
        }

        var ids = _pendingQuestionCallIds
            .Where(kv => string.Equals(kv.Value, callId, StringComparison.Ordinal))
            .Select(kv => kv.Key)
            .ToList();
        foreach (var id in ids)
        {
            _pendingQuestions.RemoveAll(q => string.Equals(q.QuestionId, id, StringComparison.Ordinal));
            _pendingQuestionCallIds.Remove(id);
        }
    }

    /// <summary>
    /// 作废待确认项。用户确认 / 拒绝成功后由宿主直接调用：
    /// 框架只在回合取消（<c>tool.confirm.cancelled</c>）或拒绝（<c>tool.denied</c>）时清队列，
    /// 用户放行后没有对应帧，残留项会让刷新回来的页面再弹一次已经处理过的框。
    /// </summary>
    /// <param name="confirmationId">确认标识；为空时不比对，清掉当前全部项。</param>
    /// <returns>确有待确认项被清掉返回 true。</returns>
    public bool ClearPendingConfirmation(string? confirmationId = null)
    {
        lock (_gate)
        {
            if (_pendingConfirmations.Count == 0)
            {
                return false;
            }

            if (string.IsNullOrEmpty(confirmationId))
            {
                _pendingConfirmations.Clear();
                return true;
            }

            return _pendingConfirmations.RemoveAll(c =>
                string.Equals(c.ConfirmationId, confirmationId, StringComparison.Ordinal)) > 0;
        }
    }

    /// <summary>
    /// 用户已处理（放行 / 拒绝）确认后由宿主调用：快照出队，并向所有订阅者广播关闭帧。
    /// </summary>
    /// <param name="confirmationId">确认标识。</param>
    /// <returns>该标识确在待确认队列里返回 true。</returns>
    /// <remarks>
    /// 只清快照不够：同一会话可能有多个打开着的窗口（或一端刷新、一端还留着旧弹窗），
    /// 旧弹窗点下去只会拿到 404。关闭帧让它们立即收起，与已处理状态一致。
    /// </remarks>
    public bool ResolvePendingConfirmation(string confirmationId)
    {
        if (string.IsNullOrEmpty(confirmationId) || !ClearPendingConfirmation(confirmationId))
        {
            return false;
        }

        Publish(AgentSseFrame.Create(AgentSseEventNames.ToolConfirmResolved, new { confirmationId }));
        return true;
    }

    /// <summary>确认所属的工具调用收尾：作废该调用上挂着的待确认项。</summary>
    private void ClearConfirmationOnToolEnd(string callId)
    {
        if (string.IsNullOrEmpty(callId))
        {
            return;
        }

        _pendingConfirmations.RemoveAll(c =>
            string.Equals(c.CallId, callId, StringComparison.Ordinal));
    }

    /// <summary>
    /// 用户已作答/跳过后由宿主调用：快照出队，并向所有订阅者广播关闭帧。
    /// </summary>
    /// <param name="questionId">提问标识。</param>
    /// <returns>该标识确在待作答队列里返回 true。</returns>
    /// <remarks>同确认一致：只清快照会让别的窗口留着一个点不掉的弹窗（点下去只会拿到 404）。</remarks>
    public bool ResolvePendingQuestion(string questionId)
    {
        if (string.IsNullOrEmpty(questionId) || !ClearPendingQuestion(questionId))
        {
            return false;
        }

        Publish(AgentSseFrame.Create(AgentSseEventNames.ToolQuestionResolved, new { questionId }));
        return true;
    }

    /// <summary>同标识条目替换，否则按发生顺序追加。</summary>
    private static void ReplaceOrAdd<T>(List<T> list, Func<T, string> getId, T item)
    {
        var id = getId(item);
        for (var i = 0; i < list.Count; i++)
        {
            if (string.Equals(getId(list[i]), id, StringComparison.Ordinal))
            {
                list[i] = item;
                return;
            }
        }
        list.Add(item);
    }

    private static string? ReadString(string data, string name)
    {
        using var doc = JsonDocument.Parse(data);
        return doc.RootElement.ValueKind == JsonValueKind.Object
            && doc.RootElement.TryGetProperty(name, out var value)
            && value.ValueKind == JsonValueKind.String
            ? value.GetString()
            : null;
    }

    private static string? ReadString(JsonElement root, string name)
        => root.ValueKind == JsonValueKind.Object
           && root.TryGetProperty(name, out var value)
           && value.ValueKind == JsonValueKind.String
            ? value.GetString()
            : null;

    /// <summary>读取布尔字段；缺失或类型不符返回 <c>false</c>。</summary>
    private static bool ReadBool(string data, string name)
    {
        using var doc = JsonDocument.Parse(data);
        return doc.RootElement.ValueKind == JsonValueKind.Object
            && doc.RootElement.TryGetProperty(name, out var value)
            && value.ValueKind == JsonValueKind.True;
    }

    /// <summary>读取确认来源对象（<c>{ nodeId, role, description }</c>）；缺失或类型不符返回 <c>null</c>。</summary>
    private static ToolConfirmationOrigin? ReadOrigin(string data)
    {
        using var doc = JsonDocument.Parse(data);
        if (doc.RootElement.ValueKind != JsonValueKind.Object
            || !doc.RootElement.TryGetProperty("origin", out var origin)
            || origin.ValueKind != JsonValueKind.Object)
        {
            return null;
        }

        return new ToolConfirmationOrigin(
            ReadString(origin, "nodeId"),
            ReadString(origin, "role"),
            ReadString(origin, "description"),
            ReadString(origin, "kind"));
    }

    /// <summary>读取安全审查告警对象（<c>{ reason }</c>）；缺失、类型不符或 <c>reason</c> 为空白返回 <c>null</c>。</summary>
    private static ToolSecurityAlert? ReadAlert(string data)
    {
        using var doc = JsonDocument.Parse(data);
        if (doc.RootElement.ValueKind != JsonValueKind.Object
            || !doc.RootElement.TryGetProperty("alert", out var alert)
            || alert.ValueKind != JsonValueKind.Object)
        {
            return null;
        }

        var reason = ReadString(alert, "reason");
        return string.IsNullOrWhiteSpace(reason) ? null : new ToolSecurityAlert(reason.Trim());
    }

    /// <summary>读取安全审查中性提示对象（<c>notice: { reason }</c>）；缺失、类型不符或空白返回 <c>null</c>。</summary>
    private static ToolSecurityNotice? ReadNotice(string data)
    {
        using var doc = JsonDocument.Parse(data);
        if (doc.RootElement.ValueKind != JsonValueKind.Object
            || !doc.RootElement.TryGetProperty("notice", out var notice)
            || notice.ValueKind != JsonValueKind.Object)
        {
            return null;
        }

        var reason = ReadString(notice, "reason");
        return string.IsNullOrWhiteSpace(reason) ? null : new ToolSecurityNotice(reason.Trim());
    }

    private static int? ReadInt(string data, string name)
    {
        using var doc = JsonDocument.Parse(data);
        return doc.RootElement.ValueKind == JsonValueKind.Object
            && doc.RootElement.TryGetProperty(name, out var value)
            && value.ValueKind == JsonValueKind.Number
            && value.TryGetInt32(out var number)
            ? number
            : null;
    }

    private static long? ReadLong(string data, string name)
    {
        using var doc = JsonDocument.Parse(data);
        return doc.RootElement.ValueKind == JsonValueKind.Object
            && doc.RootElement.TryGetProperty(name, out var value)
            && value.ValueKind == JsonValueKind.Number
            && value.TryGetInt64(out var number)
            ? number
            : null;
    }

    /// <summary>取属性和原始 JSON 文本；对象与数组保留原样，字符串取其值。</summary>
    private static string ReadRaw(string data, string name)
    {
        using var doc = JsonDocument.Parse(data);
        if (doc.RootElement.ValueKind != JsonValueKind.Object
            || !doc.RootElement.TryGetProperty(name, out var value))
        {
            return "";
        }

        return value.ValueKind == JsonValueKind.String
            ? value.GetString() ?? ""
            : value.GetRawText();
    }

    /// <summary>待办清单帧/存储的 JSON 反序列化口径：camelCase、属性名大小写不敏感。</summary>
    private static readonly JsonSerializerOptions TodoJsonOptions = new(JsonSerializerDefaults.Web);

    /// <summary>
    /// 解析 todo.updated 帧载荷为待办快照；结构不符或 JSON 非法返回 <c>null</c>。
    /// </summary>
    /// <param name="data">帧载荷 JSON 文本（<c>{ revision, updatedAt, todos }</c>）。</param>
    /// <returns>待办快照；解析失败返回 null。</returns>
    internal static TodoSnapshot? ReadTodoSnapshot(string? data)
    {
        if (string.IsNullOrWhiteSpace(data)) return null;
        try
        {
            var snapshot = JsonSerializer.Deserialize<TodoSnapshot>(data, TodoJsonOptions);
            if (snapshot is null) return null;

            snapshot.Todos ??= [];
            foreach (var item in snapshot.Todos)
            {
                item.Id = item.Id?.Trim() ?? "";
                item.Content = item.Content?.Trim() ?? "";
                item.Status = NormalizeTodoStatus(item.Status);
                item.ActiveForm = string.IsNullOrWhiteSpace(item.ActiveForm) ? null : item.ActiveForm.Trim();
            }
            snapshot.Todos.RemoveAll(item => string.IsNullOrEmpty(item.Content));
            return snapshot;
        }
        catch (JsonException)
        {
            return null;
        }
    }

    /// <summary>待办状态归一化，与框架 TodoToolGroup 及前端口径一致。</summary>
    internal static string NormalizeTodoStatus(string? status)
        => status?.Trim().ToLowerInvariant() switch
        {
            "completed" or "done" or "complete" => "completed",
            "in_progress" or "in-progress" or "inprogress" or "doing" => "in_progress",
            _ => "pending",
        };
}