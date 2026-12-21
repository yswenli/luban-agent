/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Configuration
*文件名：UserContextRegistry
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/10/13
*描述：按用户维护进程级共享状态（配置、Provider 缓存、能力登记、会话/工作区管理器）
*
*****************************************************************************/

namespace LubanAgentCore.Configuration;

using LubanAgentCore.Infrastructure.Settings;

/// <summary>单个用户的进程级共享状态桶（跨该用户所有会话 scope 共享）。</summary>
public sealed class UserBucket
{
    /// <summary>用户标识。</summary>
    public required string UserId { get; init; }

    /// <summary>该用户的配置管理器（独立配置文件）。</summary>
    public required ConfigManager Config { get; init; }

    /// <summary>该用户的 Provider 可变缓存。</summary>
    public required ProviderCache ProviderCache { get; init; }

    /// <summary>该用户的 Provider 门面。</summary>
    public required ProviderService ProviderService { get; init; }

    /// <summary>该用户的模型能力登记缓存。</summary>
    public required ModelCapabilityCache ModelCapabilityCache { get; init; }

    /// <summary>该用户的模型能力门面。</summary>
    public required ModelCapabilityService ModelCapabilityService { get; init; }

    /// <summary>该用户的 Provider 路由（多 Provider 聊天客户端）。</summary>
    public required IProviderRouter ProviderRouter { get; init; }

    /// <summary>该用户绑定的会话管理器（可变状态按用户隔离）。</summary>
    public required ISessionManager SessionManager { get; init; }

    /// <summary>该用户绑定的工作区管理器。</summary>
    public required IWorkspaceManager WorkspaceManager { get; init; }
}

/// <summary>
/// 按用户维护进程级共享状态（配置、Provider 缓存、能力登记、会话/工作区管理器）。
/// 单例注册；由 Scoped 门面工厂按当前用户解析。
/// </summary>
public sealed class UserContextRegistry
{
    /// <summary>桶的空闲淘汰阈值。</summary>
    private const long IdleTimeoutMs = 4 * 60 * 60 * 1000;

    /// <summary>每 N 次访问顺带扫一遍，避免每次全表扫描。</summary>
    private const int SweepInterval = 64;

    private readonly DiContainer _root;
    private readonly ConcurrentDictionary<string, BucketEntry> _buckets = new(StringComparer.Ordinal);
    private int _accessCount;

    /// <summary>创建用户状态注册表。</summary>
    /// <param name="root">根级容器（用于解析身份无关的仓储/内置目录等单例）。</param>
    public UserContextRegistry(DiContainer root) => _root = root;

    /// <summary>桶条目：延迟构造的状态桶 + 最后访问时刻。</summary>
    private sealed class BucketEntry
    {
        /// <summary>已构造（或待构造）的用户状态桶。</summary>
        public required Lazy<UserBucket> Bucket { get; init; }

        /// <summary>最后访问时刻（<see cref="Environment.TickCount64"/> 毫秒），仅用于惰性淘汰。</summary>
        public long LastAccessMs;
    }

    /// <summary>
    /// 会话管理器工厂；为 null 时按本进程数据库构造。
    /// </summary>
    /// <remarks>
    /// 远程客户端不持有数据库，会话数据在宿主侧；由客户端把自己的实现从这里注入，
    /// 避免构造 <c>SessionManager</c> 时触碰未初始化的 ORM。
    /// </remarks>
    public Func<string, ISessionManager>? SessionManagerFactory { get; init; }

    /// <summary>
    /// 工作区管理器工厂；为 null 时按本进程数据库构造。
    /// </summary>
    /// <remarks>参数为用户标识，远程客户端同样在此注入 HTTP 实现。</remarks>
    public Func<string, IWorkspaceManager>? WorkspaceManagerFactory { get; init; }

    /// <summary>取（或创建）指定用户的状态桶；用户为空时使用本地默认用户。</summary>
    public UserBucket GetOrCreate(string? userId)
    {
        var key = ResolveKey(userId);
        var entry = _buckets.GetOrAdd(
            key,
            k => new BucketEntry
            {
                Bucket = new Lazy<UserBucket>(() => Build(k), LazyThreadSafetyMode.ExecutionAndPublication)
            });

        // 访问即刷新：淘汰只看这个时间戳，不追踪桶内各成员的细粒度使用
        Volatile.Write(ref entry.LastAccessMs, Environment.TickCount64);

        var bucket = entry.Bucket.Value;

        // 惰性淘汰，避免后台定时器：每 N 次访问顺带扫一遍，不每次全表扫描
        if (Interlocked.Increment(ref _accessCount) % SweepInterval == 0)
        {
            EvictIdleBuckets();
        }

        return bucket;
    }

    /// <summary>移除指定用户的进程级状态桶（账号删除时调用）。</summary>
    /// <param name="userId">用户标识。</param>
    /// <returns>确有移除时返回 <c>true</c>。</returns>
    public bool Remove(string userId)
    {
        if (string.IsNullOrWhiteSpace(userId))
        {
            return false;
        }

        return _buckets.TryRemove(userId.Trim(), out _);
    }

    /// <summary>清理空闲超过阈值的桶；按「键 + 条目」精确移除，避免误伤扫描期间被重新访问的同一用户。</summary>
    private void EvictIdleBuckets()
    {
        var now = Environment.TickCount64;
        foreach (var pair in _buckets)
        {
            if (now - Volatile.Read(ref pair.Value.LastAccessMs) < IdleTimeoutMs)
            {
                continue;
            }

            _buckets.TryRemove(new KeyValuePair<string, BucketEntry>(pair.Key, pair.Value));
        }
    }

    /// <summary>用户标识归一化：空值落到本地默认用户。</summary>
    private static string ResolveKey(string? userId)
        => string.IsNullOrWhiteSpace(userId) ? LocalUserDefaults.DefaultUserId : userId.Trim();

    private UserBucket Build(string userId)
    {
        // Provider 缓存 → 门面 → 配置（配置需要门面以合并内置/刷新/自定义模型）
        var providerCache = new ProviderCache();
        var providerService = new ProviderService(providerCache);

        var config = new ConfigManager(
            ConfigManager.GetDefaultConfigPath(userId),
            providerService,
            _root.GetService<ISettingStore>(),
            userId);
        config.Load();

        var capabilityCache = new ModelCapabilityCache();
        capabilityCache.Initialize(config.ModelCapabilities, config.PersistModelCapability);
        var capabilityService = new ModelCapabilityService(capabilityCache);

        var providerRouter = BuildProviderRouter(
            config,
            _root.GetService<TokenBudgetOptions>() ?? new TokenBudgetOptions(),
            _root.GetService<TurnBudgetOptions>() ?? new TurnBudgetOptions(),
            _root.GetService<TurnBudgetOverrideRegistry>());

        // 会话/工作区管理器：远程客户端用注入的工厂（数据在宿主侧，本进程没有数据库），
        // 本地宿主按本进程数据库构造
        var sessionManager = SessionManagerFactory is { } sessionFactory
            ? sessionFactory(userId)
            : new SessionManager(userId);
        var workspaceManager = WorkspaceManagerFactory is { } workspaceFactory
            ? workspaceFactory(userId)
            : new WorkspaceManager(
                userId,
                _root.GetRequiredService<WorkspaceRepository>(),
                _root.GetRequiredService<BuiltinSkillCatalog>(),
                _root.GetRequiredService<BuiltinRuleCatalog>());

        return new UserBucket
        {
            UserId = userId,
            Config = config,
            ProviderCache = providerCache,
            ProviderService = providerService,
            ModelCapabilityCache = capabilityCache,
            ModelCapabilityService = capabilityService,
            ProviderRouter = providerRouter,
            SessionManager = sessionManager,
            WorkspaceManager = workspaceManager
        };
    }

    private static IProviderRouter BuildProviderRouter(
        ConfigManager config,
        TokenBudgetOptions tokenBudget,
        TurnBudgetOptions turnBudget,
        TurnBudgetOverrideRegistry? overrideRegistry = null)
    {
        var providers = new Dictionary<string, (OpenAI.OpenAIClient, OpenAI.OpenAIClientOptions?)>();
        foreach (var p in config.Providers)
        {
            if (string.IsNullOrEmpty(p.ApiKey)) continue;

            var clientOptions = new OpenAI.OpenAIClientOptions
            {
                // 禁用 SDK 内置重试，由 ResilientChatClient 统一重试（与 ConfigManager.CreateChatClient 一致）
                RetryPolicy = new System.ClientModel.Primitives.ClientRetryPolicy(0)
            };
            if (p.NetworkTimeoutSeconds.HasValue)
                clientOptions.NetworkTimeout = TimeSpan.FromSeconds(p.NetworkTimeoutSeconds.Value);
            if (!string.IsNullOrEmpty(p.BaseUrl))
                clientOptions.Endpoint = new Uri(p.BaseUrl);

            var credential = new System.ClientModel.ApiKeyCredential(p.ApiKey);
            providers[p.Name] = (new OpenAI.OpenAIClient(credential, clientOptions), clientOptions);
        }
        // Provider 路由统一走框架实现；请求落盘与 token 预算能力由产品装饰器注入。
        // per-user 长生命周期对象拿不到工作区，工具输出根改从回合作用域取。
        // 用模型级装饰器（decorateModelClient）而非 decorateClient：Agent 经 CreateChatClient(modelName) 直接取
        // 目标模型客户端，不经过 LuBanChatClient 自身的 IChatClient 方法，ChatOptions.ModelId 恒为空；
        // 只有模型级装饰器能把 provider:model 带进审计的 model 字段（否则 698 行审计 model 全空、无法按模型归因）。
        return new LuBanChatClient(providers, decorateModelClient: (modelKey, c) =>
            TokenBudgetPipeline.Wrap(
                new RequestDumpChatClient(c),
                tokenBudget,
                workspaceRoot: () => TokenBudgetScope.ToolOutputRoot,
                sessionBudget: _ => new ValueTask<ContextBudget?>(TokenBudgetScope.SessionContextBudget),
                turnBudget: turnBudget,
                overrideRegistry: overrideRegistry,
                model: () => modelKey));
    }
}