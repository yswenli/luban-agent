/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Hosting
*文件名：AgentWebRuntime
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/5
*描述：WebHost 进程级运行时：根容器、按用户惰性初始化、回合取消登记表
*
*****************************************************************************/

namespace LubanAgentWebHost.Hosting;

/// <summary>
/// WebHost 进程级运行时。
/// </summary>
/// <remarks>
/// SAEA 的控制器由 <c>Activator.CreateInstance</c> 创建并永久缓存（单例、无状态），
/// 因此所有进程级状态都挂在本类上，控制器只做参数校验与转发。
/// </remarks>
public sealed class AgentWebRuntime : IAsyncDisposable, IScheduleRuntime
{
    /// <summary>条目空闲淘汰阈值。</summary>
    private const long IdleTimeoutMs = 4 * 60 * 60 * 1000;

    /// <summary>每 N 次访问顺带扫一遍，避免每次全表扫描。</summary>
    private const int SweepInterval = 64;

    private readonly AgentHostServices _host;
    private readonly ConcurrentDictionary<string, PreparationEntry> _userPreparation = new(StringComparer.Ordinal);
    private readonly ConcurrentDictionary<string, GateEntry> _sessionCreationGates = new(StringComparer.Ordinal);
    private readonly CancellationTokenSource _shutdown = new();
    private int _accessCount;

    /// <summary>按用户的初始化任务条目：延迟任务 + 最后访问时刻。</summary>
    private sealed class PreparationEntry
    {
        /// <summary>该用户的初始化任务（每个用户只执行一次）。</summary>
        public required Lazy<Task> Preparation { get; init; }

        /// <summary>最后访问时刻（<see cref="Environment.TickCount64"/> 毫秒），仅用于惰性淘汰。</summary>
        public long LastAccessMs;
    }

    /// <summary>按用户的会话补建闸门条目。</summary>
    private sealed class GateEntry
    {
        /// <summary>该用户专属的信号量。</summary>
        public required SemaphoreSlim Gate { get; init; }

        /// <summary>最后访问时刻（<see cref="Environment.TickCount64"/> 毫秒），仅用于惰性淘汰。</summary>
        public long LastAccessMs;
    }

    private AgentWebRuntime(AgentHostServices host, WebHostSettings settings)
    {
        _host = host;
        Settings = settings;
        Tokens = JwtTokenService.LoadOrCreate(
            string.IsNullOrWhiteSpace(settings.JwtKeyPath) ? AgentHome.WebHostJwtKeyFile : settings.JwtKeyPath!);
        Auth = new UserAuthService(
            Tokens,
            TimeSpan.FromMinutes(settings.SessionTokenMinutes),
            TimeSpan.FromHours(settings.SessionMaxHours));
        UserId = string.IsNullOrWhiteSpace(settings.UserId)
            ? LocalUserDefaults.DefaultUserId
            : settings.UserId.Trim();
        Runs = new AgentRunHub(userId => _host.Root.CreateUserScope(userId), log: Log);
    }

    /// <summary>当前进程的运行时（<see cref="Program"/> 启动时创建）。</summary>
    public static AgentWebRuntime Current { get; private set; } = null!;

    /// <summary>启动参数。</summary>
    public WebHostSettings Settings { get; }

    /// <summary>
    /// Web 浏览器登录令牌（HS256 JWT）的签发与校验。
    /// </summary>
    public JwtTokenService Tokens { get; }

    /// <summary>
    /// 用户注册、登录与内置管理员维护。
    /// </summary>
    public UserAuthService Auth { get; }

    /// <summary>宿主身份（单机单用户）。</summary>
    public string UserId { get; }

    /// <summary>入口短码表：二维码只编码 <c>/e/{code}</c>，宿主内映射回带令牌的地址。</summary>
    public EntryLinkService EntryLinks { get; } = new();

    /// <summary>进程关闭令牌。</summary>
    public CancellationToken ShutdownToken => _shutdown.Token;

    /// <summary>进行中轮次的登记中心。</summary>
    public AgentRunHub Runs { get; }

    /// <summary>定时任务调度器（<see cref="Program"/> 启动时赋值；单测与未启用时为 <c>null</c>）。</summary>
    public Services.ScheduleRunner? Schedules { get; set; }

    /// <summary>
    /// 取该用户的「会话补建」互斥闸门。
    /// </summary>
    /// <remarks>
    /// 一轮对话未指定会话时会「复用最近会话，没有则新建」；并发请求同时走到这一步会各建一条同标题空会话。
    /// 闸门保证同一用户同一时刻只有一个请求在「查最近 + 补建」区间内执行。
    /// </remarks>
    /// <param name="userId">用户标识。</param>
    /// <returns>该用户专属的信号量（进程内复用，惰性淘汰前不释放）。</returns>
    public SemaphoreSlim GetSessionCreationGate(string userId)
    {
        var entry = _sessionCreationGates.GetOrAdd(userId, _ => new GateEntry { Gate = new SemaphoreSlim(1, 1) });

        // 访问即刷新：淘汰只看这个时间戳
        Volatile.Write(ref entry.LastAccessMs, Environment.TickCount64);
        SweepIdleEntries();

        return entry.Gate;
    }

    /// <summary>创建并登记运行时。</summary>
    /// <param name="host">已构建的宿主服务。</param>
    /// <param name="settings">启动参数。</param>
    /// <returns>运行时。</returns>
    public static AgentWebRuntime Create(AgentHostServices host, WebHostSettings settings)
    {
        var runtime = new AgentWebRuntime(host, settings);
        Current = runtime;
        return runtime;
    }

    /// <summary>按用户派生根作用域；调用方负责释放。</summary>
    /// <param name="userId">用户标识。</param>
    /// <returns>已回填身份的作用域容器。</returns>
    public DiContainer CreateRequestScope(string userId) => _host.Root.CreateUserScope(userId);

    /// <summary>
    /// 从根容器取进程级单例。
    /// </summary>
    /// <remarks>
    /// 控制器由 SAEA 用 <c>Activator.CreateInstance</c> 创建，不能构造函数注入，
    /// 需要进程级状态时经这里取（如视觉伴侣面板的会话映射）。
    /// </remarks>
    /// <typeparam name="T">服务类型。</typeparam>
    /// <returns>容器中的实例。</returns>
    public T GetRequiredSingleton<T>() where T : notnull => _host.Root.GetRequiredService<T>();

    /// <summary>
    /// 确保该用户的工作区与插件已初始化（每个用户只执行一次）。
    /// </summary>
    /// <param name="userId">用户标识。</param>
    /// <returns>初始化任务。</returns>
    public async Task EnsureUserReadyAsync(string userId)
    {
        var entry = _userPreparation.GetOrAdd(
            userId,
            key => new PreparationEntry
            {
                Preparation = new Lazy<Task>(() => PrepareUserAsync(key), LazyThreadSafetyMode.ExecutionAndPublication)
            });

        // 访问即刷新：淘汰只看这个时间戳
        Volatile.Write(ref entry.LastAccessMs, Environment.TickCount64);
        SweepIdleEntries();

        try
        {
            await entry.Preparation.Value.ConfigureAwait(false);
        }
        catch
        {
            // 初始化失败不缓存：否则该用户后续请求（含健康检查）会永久 503，只能重启进程
            _userPreparation.TryRemove(new KeyValuePair<string, PreparationEntry>(userId, entry));
            throw;
        }
    }

    /// <summary>移除指定用户的运行时条目（账号删除时调用）。</summary>
    /// <param name="userId">用户标识。</param>
    /// <returns>至少移除一项时返回 <c>true</c>。</returns>
    public bool RemoveUser(string userId)
    {
        if (string.IsNullOrWhiteSpace(userId))
        {
            return false;
        }

        var key = userId.Trim();
        var removed = false;

        // 会话补建闸门不在这里移除：请求可能已取到闸门但尚未 WaitAsync，立即移除会让
        // 新请求拿到新闸门，与旧请求并发进入「查最近 + 补建」建出重复会话。
        // 闸门本身只占一个信号量，交给 4 小时空闲的惰性淘汰回收。

        if (_userPreparation.TryGetValue(key, out var entry))
        {
            // 正在执行的准备任务不移除：拿掉字典引用会让它的失败态无人清理，
            // 等它结束后由惰性淘汰按空闲超时回收。
            if (IsPreparationSettled(entry.Preparation))
            {
                removed |= _userPreparation.TryRemove(new KeyValuePair<string, PreparationEntry>(key, entry));
            }
        }

        return removed;
    }

    /// <summary>
    /// 惰性清理空闲超过阈值的条目：每 N 次访问顺带扫一遍，避免后台定时器。
    /// </summary>
    private void SweepIdleEntries()
    {
        if (Interlocked.Increment(ref _accessCount) % SweepInterval != 0)
        {
            return;
        }

        var now = Environment.TickCount64;

        foreach (var pair in _userPreparation)
        {
            // 进行中的准备任务不移除，只清理已结束（含失败/取消）或尚未启动的条目
            if (!IsPreparationSettled(pair.Value.Preparation))
            {
                continue;
            }

            if (now - Volatile.Read(ref pair.Value.LastAccessMs) < IdleTimeoutMs)
            {
                continue;
            }

            _userPreparation.TryRemove(new KeyValuePair<string, PreparationEntry>(pair.Key, pair.Value));
        }

        foreach (var pair in _sessionCreationGates)
        {
            // CurrentCount 为 0 说明闸门被持有，有请求正在「查最近 + 补建」，不能移除
            if (pair.Value.Gate.CurrentCount == 0)
            {
                continue;
            }

            if (now - Volatile.Read(ref pair.Value.LastAccessMs) < IdleTimeoutMs)
            {
                continue;
            }

            _sessionCreationGates.TryRemove(new KeyValuePair<string, GateEntry>(pair.Key, pair.Value));
        }
    }

    /// <summary>初始化任务是否已结束；尚未启动的任务同样可以安全淘汰。</summary>
    private static bool IsPreparationSettled(Lazy<Task> preparation)
        => !preparation.IsValueCreated || preparation.Value.IsCompleted;

    private async Task PrepareUserAsync(string userId)
    {
        await using var scope = _host.Root.CreateUserScope(userId);
        var workspaceManager = scope.GetRequiredService<IWorkspaceManager>();

        // WebHost 无人值守：授权提示一律放行（与桌面端启动装配同口径）
        if (workspaceManager is WorkspaceManager concrete)
        {
            concrete.AuthorizationPrompt = _ => Task.FromResult(true);
        }

        var notices = new List<string>();
        // 首启不隐式创建工作区：多用户共享宿主时，同一个默认目录会让不同用户静默共用。
        // 用户自己在左侧「新建项目」建，位置仍受机器级工作区根目录白名单约束。
        await AgentHostBuilder.InitializeWorkspaceAsync(
            scope, notices, createDefault: false);
        foreach (var notice in notices)
        {
            Log(notice);
        }

        // worktree 启动对账：登记与磁盘不一致时只记日志（不自动修改）
        try
        {
            var reconciler = scope.GetService<WorktreeReconciler>();
            if (reconciler is not null)
            {
                foreach (var message in await reconciler.RunAsync())
                {
                    Log("worktree 对账: " + message);
                }
            }
        }
        catch (Exception ex)
        {
            Log("worktree 启动对账失败：" + ex.Message);
        }

        await PluginBootstrap.InitializeAsync(scope, Log, PluginRoots());

        // 内置能力 seed：内置技能包 / 代码内置技能 / 代码内置规则写进能力表（幂等、保留启停状态）
        try
        {
            var seeder = scope.GetService<CapabilitySeeder>();
            if (seeder is not null)
            {
                foreach (var message in await seeder.RunAsync())
                {
                    Log(message);
                }
            }
        }
        catch (Exception ex)
        {
            Log("内置能力 seed 失败（继续启动，个人中心将只显示表内既有条目）：" + ex.Message);
        }

        // 插件页面镜像：输出目录可能被重建或覆盖，启动时整棵重建（幂等）
        try
        {
            await WebPluginService.RebuildMirrorsAsync(scope).ConfigureAwait(false);
        }
        catch (Exception ex)
        {
            Log("插件页面镜像重建失败：" + ex.Message);
        }
    }

    /// <summary>
    /// 需要扫描的插件根：仅 Web 自己的插件目录。
    /// </summary>
    /// <returns>去重后的插件根集合。</returns>
    private IReadOnlyList<string> PluginRoots()
    {
        var roots = new List<string>
        {
            WebPluginPaths.ResolveWebPluginsRoot(Settings.WebPluginsDir)
        };

        return roots
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
    }

    /// <summary>取消指定会话正在进行的回合。</summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="runId">本轮标识；非空时只有登记的仍是本轮才取消。</param>
    /// <returns>是否确有回合被取消。</returns>
    public bool CancelRun(string userId, string sessionId, string? runId = null)
        => Runs.Cancel(userId, sessionId, runId);

    /// <summary>停止指定会话本轮中的一个工具调用（回合继续）。</summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="callId">工具调用标识（取自 <c>tool.started</c> 帧）。</param>
    /// <param name="runId">本轮标识；非空时只有登记的仍是本轮才处理。</param>
    /// <returns>确有工具调用被停止时返回 <c>true</c>。</returns>
    public bool StopTool(string userId, string sessionId, string callId, string? runId = null)
        => Runs.StopTool(userId, sessionId, callId, runId);

    /// <summary>输出宿主诊断信息（标准输出由启动器读取，仅作为日志）。</summary>
    /// <param name="message">文案。</param>
    public static void Log(string message) => Console.WriteLine($"[LubanAgent] {message}");

    /// <inheritdoc />
    public async ValueTask DisposeAsync()
    {
        // 先让各订阅者泵收到关闭信号，再等轮次收尾（超时只记日志）
        _shutdown.Cancel();
        await Runs.DisposeAsync().ConfigureAwait(false);
        _shutdown.Dispose();
        await _host.DisposeAsync().ConfigureAwait(false);
    }
}