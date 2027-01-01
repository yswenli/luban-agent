/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Hosting
*文件名：AgentHostBuilder
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/7/29
*描述：Agent 宿主构建器：提供 DI 容器构建与工作区初始化，供 TUI/GUI 共用。
*
*=================================================
*修改标记
*修改时间：2026/7/29
*修改人： yswenli
*版本号： V1.0.0.0
*描述：Agent 宿主构建器：提供 DI 容器构建与工作区初始化，供 TUI/GUI 共用。
*
*****************************************************************************/

using LuBan.AIAgent.Capabilities;
using LuBan.AIAgent.Tools.Todo;
namespace LubanAgentCore.Hosting;

/// <summary>
/// Agent 宿主构建器：提供 DI 容器构建与工作区初始化，供 TUI/GUI 共用。
/// </summary>
public static class AgentHostBuilder
{
    /// <summary>
    /// 构建配置。
    /// </summary>
    public static IConfiguration BuildConfiguration(string[] args)
    {
        var baseDir = AppContext.BaseDirectory;
        var builder = new ConfigurationBuilder()
            .SetBasePath(baseDir)
            .AddJsonFile("appsettings.json", optional: true)
            .AddJsonFile(Path.Combine(Directory.GetCurrentDirectory(), "appsettings.json"), optional: true, reloadOnChange: false)
            .AddEnvironmentVariables()
            .AddCommandLine(args);
        return ApplyUserDataDefaults(builder.Build());
    }

    /// <summary>
    /// 把配置里的用户级文件落点补成 <see cref="AgentHome"/> 下的绝对路径。
    /// </summary>
    /// <remarks>
    /// 连接串在 appsettings 里只能写相对路径；这里在读取配置后、任何仓储/ORM 访问之前
    /// 把它改写为绝对路径，避免库随启动目录漂移。显式配置的绝对路径不受影响。
    /// </remarks>
    private static IConfiguration ApplyUserDataDefaults(IConfiguration configuration)
    {
        var defaults = new Dictionary<string, string?>();
        const string connectionKey = "DbConnectionOptions:ConnectionConfigs:0:ConnectionString";
        if (AgentHome.TryResolveSqliteDataSource(configuration[connectionKey], out var connectionString))
        {
            defaults[connectionKey] = connectionString;
        }

        if (defaults.Count == 0) return configuration;

        return new ConfigurationBuilder()
            .AddConfiguration(configuration)
            .AddInMemoryCollection(defaults)
            .Build();
    }

    /// <summary>
    /// 构建服务容器。
    /// </summary>
    /// <param name="configuration">配置</param>
    /// <param name="embedder">嵌入生成器（可选）</param>
    /// <param name="modelManager">模型管理器（可选）</param>
    /// <param name="configureServices">额外的服务配置委托（可选）</param>
    public static AgentHostServices Build(
        IConfiguration configuration,
        OnnxEmbeddingGenerator? embedder = null,
        ModelManager? modelManager = null,
        Action<DiContainer>? configureServices = null,
        bool migrateLegacyUserData = true)
    {
        var services = new DiContainer();
        services.AddSingleton<IConfiguration>(configuration);

        services.AddLogging(builder => builder.AddLuBanFileLogger());

        // ── root：身份无关的进程级单例 ─────────────────────────────────
        services.AddSingleton<SessionRepository>();
        services.AddSingleton<SessionMessageRepository>();
        services.AddSingleton<WorkspaceRepository>();
        services.AddSingleton<LlmWikiFileRepository>();
        services.AddSingleton<LlmWikiChunkRepository>();
        services.AddSingleton<ManagedAgentRepository>();
        services.AddSingleton<ManagedAgentDraftRepository>();
        services.AddSingleton<ScheduleTaskRepository>();
        services.AddSingleton<ScheduleRunRepository>();

        // 管理服务只依赖最小仓储缝（便于脱离数据库做单测），由具体仓储解析
        services.AddSingleton<ISessionWorkspaceQuery>(sp => sp.GetRequiredService<SessionRepository>());
        services.AddSingleton<IWorkspaceSharedSessionQuery>(sp => sp.GetRequiredService<SessionRepository>());
        services.AddSingleton<ISessionMessageQuery>(sp => sp.GetRequiredService<SessionMessageRepository>());
        services.AddSingleton<ISessionAttachmentQuery>(sp => sp.GetRequiredService<SessionMessageRepository>());
        services.AddSingleton<ILlmWikiFileStore>(sp => sp.GetRequiredService<LlmWikiFileRepository>());
        services.AddSingleton<ILlmWikiChunkStore>(sp => sp.GetRequiredService<LlmWikiChunkRepository>());
        services.AddSingleton<IManagedAgentRepository>(sp => sp.GetRequiredService<ManagedAgentRepository>());
        services.AddSingleton<IManagedAgentDraftRepository>(sp => sp.GetRequiredService<ManagedAgentDraftRepository>());
        services.AddSingleton<IScheduleTaskRepository>(sp => sp.GetRequiredService<ScheduleTaskRepository>());
        services.AddSingleton<IScheduleRunRepository>(sp => sp.GetRequiredService<ScheduleRunRepository>());
        services.AddSingleton<IScheduleSessionBinder>(sp => sp.GetRequiredService<SessionRepository>());
        services.AddSingleton<WorktreeSessionRepository>();
        services.AddSingleton<GitProcess>();
        services.AddSingleton<UserContextRegistry>();

        services.AddSingleton<ILocalMemoryStore>(sp =>
        {
            var opts = sp.GetRequiredService<IOptions<LocalMemoryOptions>>().Value;
            return new SqliteLocalMemoryStore(ResolveMemoryDbPath(opts));
        });

        // 会话待办权威状态：持久化实现（覆盖框架 TryAdd 的进程内存兜底），先于 AddLuBanAgentDefaults 注册
        services.AddSingleton<ITodoStateStore, DbTodoStateStore>();

        services.AddLuBanAgentDefaults(configuration);
        services.AddLuBanAgentHost();

        // 子智能体派发闸门：读取轮次级计量的软停标志，单回合收口宽限窗口内拒绝新的 TaskSubAgent 派发。
        // 单例即可：标志在调用时经 TokenBudgetScope（AsyncLocal）动态解析，指向当前回合的轮次计量。
        services.AddSingleton<LuBan.AIAgent.Tools.SubAgent.ISubAgentDispatchGate, RunMetricsDispatchGate>();

        // 能力资产以数据表为唯一真源：代码内置技能/规则只作 seed 定义源，运行期从表读取。
        // 放在 defaults 之后追加，Configure 回调按注册顺序覆盖，宿主无需改 appsettings。
        services.Configure<LuBanAgentOptions>(o => o.CapabilitySource = CapabilitySource.Config);

        // ── 视觉伴侣：产品内置的浏览器可视化面板 ────────────────────────
        // 默认实现是本地 node 服务（CLI/桌面）；Web 宿主用自身 HTTP 端口出页面，另行替换注册。
        // 未安装 node 且宿主未替换实现时插件 IsEnabled 返回 false，整组不注入，
        // 技能里的可视化步骤回落纯终端描述。
        services.AddSingleton(sp => sp.GetRequiredService<IConfiguration>()
            .GetSection("LuBanAgent:VisualCompanion").Get<VisualCompanionOptions>() ?? new VisualCompanionOptions());
        services.AddSingleton<VisualCompanionRegistry>();
        services.AddSingleton<IVisualCompanionServer>(sp => sp.GetRequiredService<VisualCompanionRegistry>());
        services.AddScoped<ILuBanToolPlugin, VisualCompanionToolPlugin>();
        services.AddScoped<ILuBanToolPlugin, PublicRetrievalToolPlugin>();
        // 会话删除/空闲卸载时终止该会话的 node 服务，避免进程与端口长期占用
        services.AddScoped<ISessionResourceCleanup, VisualCompanionSessionCleanup>();

        // ── 桌宠互动信号：纯信号工具，不依赖任何宿主服务 ─────────────────
        // 当 SystemPrompt 注入了桌宠档案（名字/种类/品种）时，LLM 会在
        // 识别到用户对桌宠说话时调用此工具，intent 参数通过 SSE tool.started
        // 帧透出给前端桌宠面板，不等待 tool.completed。
        services.AddScoped<ILuBanToolPlugin, PetReactToolPlugin>();

        // ── 会话自动命名：三端共用的回合入口装饰器 ─────────────────────
        // 三端最终都经 IAgentHost.RunStreamingAsync 起一轮，故只在这里挂一次；
        // 远程客户端不经过本方法，不会重复触发。
        services.AddSingleton<SessionTitleNotifier>();
        services.AddSingleton<IAutoTitleStore>(sp => sp.GetRequiredService<SessionRepository>());
        services.AddScoped<ISessionAutoNamer, SessionAutoNamer>();
        services.AddScoped<SessionAutoNameRunner>();
        services.AddScoped<AgentHost>();

        // ── 上下文守卫：起跑前按 token 阈值压缩，超长失败时压缩后兜底重跑 ──
        // 同样只挂在三端共用的回合入口；放在自动命名内层，重跑不会重复触发命名。
        // 压缩策略走产品侧配置（窗口留白 / 保留原文 / 摘要输入比例），缺省即内置默认。
        services.AddSingleton(
            configuration.GetSection("LuBanAgent:Compaction").Get<CompactionOptions>() ?? new CompactionOptions());

        // token 预算：审计、工具结果裁剪、召回重排、默认档位等集中开关。
        services.AddSingleton(
            configuration.GetSection("LuBanAgent:TokenBudget").Get<TokenBudgetOptions>() ?? new TokenBudgetOptions());

        // 一次性辅助模型调用：统一执行器（LLM 云端/本地 + 本地非 LLM 模型双后端）与配置。
        services.AddSingleton(AuxiliaryOptionsLoader.Load(configuration));
        // Scoped：本地模型实现可能是请求/会话级资源，避免单例目录捕获 Scoped 实例
        services.AddScoped(sp => new AuxLocalModelCatalog(
            ((IServiceProvider)sp).GetServices<IAuxLocalModel>()));
        services.AddScoped<IAuxUsageStore, DbAuxUsageStore>();
        services.AddScoped<IAuxChatInvoker, AuxChatInvoker>();

        services.AddScoped<IModelContextWindowLookup, ConfigModelContextWindowLookup>();
        services.AddScoped<ICompactionChatClientFactory, CompactionChatClientFactory>();
        services.AddScoped<ContextCompactor>();
        // P1-1 重复 Read 短路：按会话作用域解析（依赖 ISessionContext 解析相对路径与有效根；缺失时自动放行）
        services.AddScoped<IToolInvocationInterceptor>(sp => new ReadDedupToolInterceptor(
            sp.GetService<LuBan.AIAgent.Abstractions.ISessionContext>(),
            sp.GetService<TokenBudgetOptions>()));
        // Grep 收敛守卫：拒绝全库宽模式检索、同条件重复检索短路（结果常驻上下文是单项最大的输入浪费）
        services.AddScoped<IToolInvocationInterceptor>(sp => new GrepGuardToolInterceptor(
            sp.GetService<TokenBudgetOptions>(),
            sessionContext: sp.GetService<LuBan.AIAgent.Abstractions.ISessionContext>()));
        services.ReplaceScoped<IAgentHost>(sp => new AutoNameAgentHost(
            new ContextGuardAgentHost(sp.GetRequiredService<AgentHost>(), sp), sp));

        // 产品侧厂商连接器（云效）：框架只保留「抽象连接器 + 连接器管理」，
        // 厂商实现由宿主显式注册（含提供方工厂与凭据键别名）。
        services.AddAliyunDevOpsConnector(configuration);

        // ── 插件宿主：贡献记账 + 作用域访问桥 + 宿主实现 ───────────────────
        // 三者必须为单例：框架 PluginManager 为单例并经根容器延迟解析 IPluginHost，
        // 其构造链不得含 scoped 服务（SkillRegistry / MCPRegistry 均按会话 scope 隔离，
        // 只能经 PluginHostContext 的会话 scope 触达）。
        services.AddSingleton<PluginHostRegistry>();
        services.AddSingleton<PluginHostContext>();
        // UI 线程封送：默认就地执行；桌面宿主用 Replace 覆盖为平台实现。
        services.TryAddSingleton<IPluginUiDispatcher, ImmediatePluginUiDispatcher>();
        services.AddSingleton<AgentPluginHost>();
        services.AddSingleton<IPluginHost>(sp => sp.GetRequiredService<AgentPluginHost>());
        services.AddSingleton<IPluginSessionContributor>(sp => sp.GetRequiredService<AgentPluginHost>());

        // ── user scope：身份与用户级服务 ──────────────────────────────
        services.AddScoped<UserContextState>();
        services.AddScoped<IUserContext>(sp =>
            new UserContext(sp.GetRequiredService<UserContextState>()));
        services.AddScoped<IAgentReloadTrigger, SessionRuntimeReloadTrigger>();

        services.AddScoped<IChatClient>(sp =>
        {
            var cm = sp.GetRequiredService<ConfigManager>();
            var opts = sp.GetRequiredService<IOptions<LuBanAgentOptions>>().Value;
            var budget = sp.GetRequiredService<TokenBudgetOptions>();
            var client = TokenBudgetPipeline.Wrap(
                new RequestDumpChatClient(cm.CreateChatClient()),
                budget,
                () => sp.GetService<LuBan.AIAgent.Abstractions.ISessionContext>()?.SessionId,
                () => sp.GetService<LuBan.AIAgent.Abstractions.IWorkspaceContext>()?.RootPath,
                ct => ResolveSessionBudgetAsync(sp, ct));
            return ChatClientResilience.Wrap(client, opts);
        });

        // 按用户隔离的 shared state：Scoped 门面转发到 UserContextRegistry 的 per-user 桶
        services.AddScoped(sp => sp.GetRequiredService<UserContextRegistry>()
            .GetOrCreate(sp.GetRequiredService<IUserContext>().UserId).Config);
        services.AddScoped(sp => sp.GetRequiredService<UserContextRegistry>()
            .GetOrCreate(sp.GetRequiredService<IUserContext>().UserId).ProviderCache);
        services.AddScoped(sp => sp.GetRequiredService<UserContextRegistry>()
            .GetOrCreate(sp.GetRequiredService<IUserContext>().UserId).ProviderService);
        services.AddScoped(sp => sp.GetRequiredService<UserContextRegistry>()
            .GetOrCreate(sp.GetRequiredService<IUserContext>().UserId).ModelCapabilityCache);
        services.AddScoped(sp => sp.GetRequiredService<UserContextRegistry>()
            .GetOrCreate(sp.GetRequiredService<IUserContext>().UserId).ModelCapabilityService);
        services.AddScoped(sp => sp.GetRequiredService<UserContextRegistry>()
            .GetOrCreate(sp.GetRequiredService<IUserContext>().UserId).ProviderRouter);
        services.AddScoped(sp => sp.GetRequiredService<UserContextRegistry>()
            .GetOrCreate(sp.GetRequiredService<IUserContext>().UserId).SessionManager);
        // 中断轮次兜底落库：本地会话管理器能写库；HTTP 客户端侧数据在服务端，注册空实现
        services.AddScoped<IInterruptedMessageStore>(sp =>
            sp.GetRequiredService<ISessionManager>() as IInterruptedMessageStore
            ?? NullInterruptedMessageStore.Instance);
        // 发送即落库：本轮提问先写成一条用户消息，收尾时由框架的用户写入补全（同上，HTTP 客户端注册空实现）
        services.AddScoped<IPendingUserMessageStore>(sp =>
            sp.GetRequiredService<ISessionManager>() as IPendingUserMessageStore
            ?? NullPendingUserMessageStore.Instance);
        // 子智能体用量台账：逐次上报独立落库（整体替换），收口强杀/崩溃后已完成轮次仍可查；
        // 本地会话管理器写库，HTTP 客户端侧不落台账（返回 null，装饰器自行跳过）
        services.AddScoped<LuBan.AIAgent.Sessions.ISubAgentUsageRecorder>(sp =>
            sp.GetRequiredService<ISessionManager>() as LuBan.AIAgent.Sessions.ISubAgentUsageRecorder
            ?? NullSubAgentUsageLedger.Instance);
        services.AddScoped<LuBan.AIAgent.Sessions.ISubAgentUsageQuery>(sp =>
            sp.GetRequiredService<ISessionManager>() as LuBan.AIAgent.Sessions.ISubAgentUsageQuery
            ?? NullSubAgentUsageLedger.Instance);
        services.AddScoped(sp => sp.GetRequiredService<UserContextRegistry>()
            .GetOrCreate(sp.GetRequiredService<IUserContext>().UserId).WorkspaceManager);
        // 能力配置改由数据表提供：只覆盖规则/技能/MCP 三类集合，供应商与模型仍走 ConfigManager。
        // isAdmin 传 false：运行时只需读到「本人 + 公开 + 系统」的条目，管理员跨用户视角只在 Web 接口层使用。
        services.AddScoped<ICapabilityStore, CapabilityStore>();
        // 能力资产写入缝的产品实现：工具写入技能 / MCP 落表（覆盖框架 TryAdd 的文件实现，后注册者生效）
        services.AddScoped<DbCapabilitySkillMaterializer>();
        services.AddScoped<ICapabilityChangeNotifier, CapabilityChangeNotifier>();
        services.AddScoped<CapabilityPackageService>();
        services.AddScoped<ICapabilityWriter>(sp => new DbCapabilityWriter(
            sp.GetRequiredService<ICapabilityStore>(),
            sp.GetRequiredService<IUserContext>(),
            sp.GetRequiredService<ICapabilityChangeNotifier>(),
            sp.GetRequiredService<DbCapabilitySkillMaterializer>(),
            sp.GetService<LuBan.AIAgent.Skills.SkillRegistry>(),
            sp.GetService<LuBan.AIAgent.MCP.MCPRegistry>()));
        // 内置能力 seed：启动时幂等写表（内置包 + 代码内置技能 + 代码内置规则）
        services.AddScoped<CapabilitySeeder>(sp => new CapabilitySeeder(
            sp.GetService<BuiltinSkillCatalog>(),
            sp.GetService<BuiltinRuleCatalog>()));
        services.AddScoped<IConnectorAssetStore, ConnectorAssetStore>();
        services.AddScoped<IAppConfigReader>(sp => new CapabilityConfigReader(
            sp.GetRequiredService<ConfigManager>(),
            sp.GetRequiredService<ICapabilityStore>(),
            sp.GetRequiredService<IUserContext>().UserId ?? "",
            false,
            sp.GetRequiredService<IConnectorAssetStore>()));
        // 连接器声明写入器：产品实现覆盖框架默认（TryAddScoped），统一「写入 → 失效 → 通知」链路
        services.AddScoped<IConnectorConfigWriter>(sp => sp.GetRequiredService<ConfigManager>());

        services.AddScoped<IWorktreeCoordinator, WorktreeSessionManager>();
        services.AddScoped<WorktreeReconciler>();
        services.AddScoped<AttachmentService>();
        services.AddScoped<IAgentsMdInitializer, AgentsMdInitializer>();

        // ── 框架宿主接缝：产品实现（后注册者生效，覆盖框架 TryAdd 默认）─────
        services.AddScoped<IAgentWorkspaceResolver, CoreWorkspaceResolver>();
        services.AddScoped<IAgentProfileResolver, CoreAgentProfileResolver>();
        services.AddScoped<IAgentUserResolver, CoreAgentUserResolver>();
        services.AddScoped<IAgentModelSelection, SessionModelSelection>();
        services.AddScoped<ISessionGenerationSettings, SessionGenerationSettings>();
        services.AddScoped<IModelCapabilityGate, VisionModelCapabilityGate>();
        services.AddScoped<IAgentAttachmentOrchestrator, CoreAttachmentOrchestrator>();
        services.AddScoped<ISessionRuntimeInitializer, CoreSessionRuntimeInitializer>();
        services.AddScoped<IAgentSessionExtension, PluginSessionExtension>();
        services.AddScoped<IAgentSessionExtension, ConnectorSessionExtension>();

        // ── 管理服务：CLI 与 Codex 共用的唯一业务入口（Task 13 建契约，14–19 填业务）──
        services.AddScoped<IProviderModelManagementService, ProviderModelManagementService>();
        services.AddScoped<ISkillManagementService, SkillManagementService>();
        services.AddScoped<ISkillCatalogService, SkillCatalogService>();
        services.AddScoped<IRuleManagementService, RuleManagementService>();
        services.AddScoped<IMcpManagementService, McpManagementService>();
        services.AddScoped<IMcpCatalogService, McpCatalogService>();
        services.AddScoped<IConnectorManagementService, ConnectorManagementService>();
        services.AddScoped<IWorkspaceManagementService, WorkspaceManagementService>();
        services.AddScoped<IChatSessionService, ChatSessionService>();
        services.AddScoped<ILlmWikiManagementService, LlmWikiManagementService>();
        services.AddScoped<IPluginManagementService, PluginManagementService>();
        services.AddScoped<IScheduleService, ScheduleService>();
        services.AddSingleton<ICredentialProtector, DpapiCredentialProtector>();

        services.AddScoped<IWorkspaceContextProvider>(sp =>
            new DelegateWorkspaceContextProvider(() => sp.GetService<DefaultContextState>()?.WorkspaceId));

        if (embedder != null)
        {
            services.AddSingleton<IEmbeddingGenerator<string, Embedding<float>>>(
                new SerializingEmbeddingGenerator(embedder));
            services.AddScoped<IVectorStore, SqliteVectorStore>();
            services.AddScoped<IRetrievalService>(sp => new RetrievalService(
                sp.GetRequiredService<IVectorStore>(),
                sp.GetRequiredService<IEmbeddingGenerator<string, Microsoft.Extensions.AI.Embedding<float>>>(),
                sp.GetRequiredService<IOptions<LuBanAgentOptions>>()));
            services.AddScoped<IWikiContext, WorkspaceWikiContext>();
            services.AddScoped<IWikiService>(sp => new WikiService(
                sp.GetRequiredService<IRetrievalService>(),
                sp.GetRequiredService<IWikiContext>(),
                sp.GetRequiredService<IOptions<LuBanAgentOptions>>().Value.Tools.Wiki));
            services.AddSingleton<KnowledgeTaskService>();
            if (modelManager != null) services.AddSingleton(modelManager);
        }

        configureServices?.Invoke(services);

        var root = services.Build();

        Logger.SetLogger(root.GetRequiredService<ILoggerFactory>());
        Logger.SetSerializer(LuBanLoggingServiceExtensions.CreateLuBanSerializer());

        // 历史单用户数据归属归一化（会话/工作区 UserId: null/''/'default' → 默认用户）
        // 远程客户端不持有本地库，跳过以免创建只写不读的 SQLite 文件。
        if (migrateLegacyUserData) LegacyUserDataMigrator.Migrate();

        // 进程常驻用户作用域：CLI/Codex 单用户身份在此绑定；session scope 由 SessionRuntimeManager 从 root 派生并回填身份
        var userScope = root.CreateUserScope(LocalUserDefaults.DefaultUserId);

        return new AgentHostServices(root, userScope);
    }

    /// <summary>
    /// 初始化工作区。
    /// </summary>
    /// <param name="sp">用户级服务容器。</param>
    /// <param name="notices">启动提示收集器。</param>
    /// <param name="defaultRootPath">
    /// 首次启动隐式创建的工作区路径；为空时用 <see cref="WorkspaceStartupDefaults.SuggestRootPath"/>。
    /// 宿主可传入自身数据目录下的路径，使自动建的工作区落在其工作区根目录白名单内。
    /// </param>
    /// <param name="createDefault">
    /// 当前用户没有任何工作区时是否隐式创建一个；<c>false</c> 只标记既有工作区，
    /// 没有就保持无工作区状态（Web 端由用户自己新建）。
    /// </param>
    public static async Task InitializeWorkspaceAsync(
        DiContainer sp, List<string> notices, string? defaultRootPath = null, bool createDefault = true)
    {
        try
        {
            var workspaceManager = sp.GetRequiredService<IWorkspaceManager>();

            // 启动默认取当前用户最近活跃的工作区（GetUserWorkspacesAsync 已按 LastActiveAt DESC 排序）。
            // 仅在当前用户没有任何工作区时，才按「首次启动默认根目录」隐式创建一个，保证首次启动可用。
            // 不能直接用进程当前目录：通过快捷方式/双击启动时它就是宿主输出目录（bin\Debug\net10.0），
            // 会把工作区锚定到构建产物上，后续「分析工作区」必然读错目录。
            var existing = (await workspaceManager.GetUserWorkspacesAsync())
                .FirstOrDefault(w => WorkspaceStartupDefaults.IsUserFacingDirectory(w.RootPath));
            string workspaceId;
            if (existing == null)
            {
                if (!createDefault)
                {
                    // 交给用户自己新建：不隐式锚定任何目录，避免多用户共享同一个默认目录
                    notices.Add("尚未创建工作区，请在左侧「新建项目」");
                    return;
                }

                var rootPath = string.IsNullOrWhiteSpace(defaultRootPath)
                    ? WorkspaceStartupDefaults.SuggestRootPath()
                    : defaultRootPath;
                var ws = await workspaceManager.CreateWorkspaceAsync(rootPath, type: WorkspaceTypes.Normal);
                workspaceId = ws.WorkspaceId;
                notices.Add($"已创建工作区: {ws.Name} ({ws.RootPath})");
            }
            else
            {
                workspaceId = existing.WorkspaceId;
            }

            // 刷新最近活跃时间（不维护任何选中指针，选中态由宿主自己保存）
            await workspaceManager.TouchAsync(workspaceId);

            // 如果工作区未授权，触发授权确认弹窗
            var workspace = await workspaceManager.GetWorkspaceAsync(workspaceId);
            if (workspace != null && !workspace.IsAuthorized)
            {
                var authorized = await workspaceManager.EnsureAuthorizedAsync(workspace);
                if (authorized)
                {
                    notices.Add("工作区已授权");
                }
                else
                {
                    notices.Add("工作区未授权，文件操作将受限");
                }
            }
        }
        catch (Exception ex)
        {
            Logger.Error("工作区初始化失败", ex);
            notices.Add($"工作区初始化失败: {ex.Message}");
        }
    }

    /// <summary>
    /// 解析当前会话生效的上下文预算（token）；解析失败或未绑定会话时返回 null，
    /// 工具结果预算随之退回固定配置值。
    /// </summary>
    private static async ValueTask<ContextBudget?> ResolveSessionBudgetAsync(DiContainer sp, CancellationToken ct)
    {
        if (TokenBudgetScope.SessionContextBudget is { Threshold: > 0 } ambient)
        {
            return ambient;
        }

        try
        {
            var sessionId = sp.GetService<LuBan.AIAgent.Abstractions.ISessionContext>()?.SessionId;
            if (string.IsNullOrWhiteSpace(sessionId))
            {
                sessionId = TokenBudgetScope.SessionId;
            }
            if (string.IsNullOrWhiteSpace(sessionId)) return null;

            var settings = sp.GetService<ISessionGenerationSettings>();
            return settings is null
                ? null
                : await settings.ResolveContextBudgetAsync(sessionId, ct).ConfigureAwait(false);
        }
        catch (OperationCanceledException)
        {
            throw;
        }
        catch
        {
            return null;
        }
    }

    /// <summary>
    /// 解析本地记忆库路径：优先使用配置项，留空则回退到用户数据目录默认路径。
    /// </summary>
    /// <param name="options">本地记忆配置选项，可为 null。</param>
    /// <returns>记忆库绝对路径。</returns>
    private static string ResolveMemoryDbPath(LocalMemoryOptions? options)
    {
        var dbPath = options?.DatabasePath;
        if (string.IsNullOrWhiteSpace(dbPath))
        {
            dbPath = AgentHome.LocalMemoryDatabasePath;
        }
        return Path.GetFullPath(dbPath);
    }

    private sealed class DelegateWorkspaceContextProvider(Func<string?> getWorkspaceId)
        : IWorkspaceContextProvider
    {
        /// <summary>
        /// 当前工作区标识，每次读取都委托给构造时传入的取值函数（可为空）。
        /// </summary>
        public string? CurrentWorkspaceId => getWorkspaceId();
    }
}
