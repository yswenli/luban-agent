/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost
*文件名：Program
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/5
*描述：WebHost 入口：初始化宿主服务，再以 SAEA.MVC 暴露 HTTP/SSE 接口
*
*****************************************************************************/

namespace LubanAgentWebHost;

/// <summary>
/// 程序入口。
/// </summary>
public static class Program
{
    /// <summary>
    /// 启动 WebHost。
    /// </summary>
    /// <param name="args">
    /// 命令行参数：<c>--url</c>（打印在运行实例的浏览器入口，<c>--token</c> 为兼容别名）、
    /// <c>--status</c>（查看运行实例状态）、<c>--version</c>（打印版本）、
    /// <c>--stop</c>（停止在运行实例）、<c>--trust-cert</c>（把证书装入当前用户受信任根）、
    /// <c>--reset-password &lt;用户名&gt;</c>（离线重置密码，含内置管理员；执行前先 <c>--stop</c>）、
    /// <c>--port</c> / <c>--host-token</c> / <c>--user</c> / <c>--web-plugins-dir</c> / <c>--timeout</c>
    /// / <c>--cert-path</c> / <c>--http</c> / <c>--no-trust-cert</c> / <c>--debug</c>，
    /// 以及 <c>--help</c>（打印指令清单；<c>--help --all</c> 展开高级启动参数）。
    /// 前台启动就绪后进入命令循环：同一窗口可直接输入 <c>stop</c> 停止服务、
    /// <c>url</c> 重新打印入口地址、<c>status</c>/<c>version</c> 查看状态与版本、<c>help</c> 查看全部指令；
    /// 输入被重定向（客户端子进程拉起）时不读控制台。
    /// </param>
    /// <returns>退出码：0 正常，非 0 表示启动失败或命令失败。</returns>
    public static async Task<int> Main(string[] args)
    {
        Console.OutputEncoding = Encoding.UTF8;

        // 停止命令：按发现文件找到正在运行的宿主并结束它
        if (args.Any(static arg => string.Equals(arg, "--stop", StringComparison.OrdinalIgnoreCase)))
        {
            return StopRunningHost();
        }

        // 入口命令：宿主已在运行，按其自述文件重新打印带短码的入口地址与二维码。
        // --url 为主命令，--token 为历史兼容别名（隐藏，不再出现在默认帮助里）。
        if (args.Any(static arg => string.Equals(arg, "--url", StringComparison.OrdinalIgnoreCase)
            || string.Equals(arg, "--token", StringComparison.OrdinalIgnoreCase)))
        {
            return await PrintEntryUrlsAsync(args).ConfigureAwait(false);
        }

        // 状态命令：只读查看运行实例（pid/地址/协议/版本/运行时长），不启动服务
        if (args.Any(static arg => string.Equals(arg, "--status", StringComparison.OrdinalIgnoreCase)))
        {
            return await PrintStatusAsync().ConfigureAwait(false);
        }

        // 版本命令：打印程序版本后退出（不启动服务）
        if (args.Any(static arg => string.Equals(arg, "--version", StringComparison.OrdinalIgnoreCase)
            || string.Equals(arg, "-v", StringComparison.OrdinalIgnoreCase)))
        {
            return PrintVersion();
        }

        // 帮助命令：打印指令清单后退出（不启动服务）；--help --all 展开高级启动参数
        if (args.Any(static arg => IsHelpArgument(arg)))
        {
            var showAll = args.Any(static arg =>
                string.Equals(arg, "--all", StringComparison.OrdinalIgnoreCase)
                || string.Equals(arg, "all", StringComparison.OrdinalIgnoreCase));
            PrintHelp(showAll);
            return 0;
        }

        // 信任安装命令：把证书装进当前用户受信任根（启动时也会自动补装，此处供手动重装）
        if (args.Any(static arg => string.Equals(arg, "--trust-cert", StringComparison.OrdinalIgnoreCase)))
        {
            return InstallCertificateTrust(args);
        }

        // 离线恢复命令：重置任意用户（含内置管理员）的密码，随机密码只打印一次。
        // 内置管理员的正常边界是「只能本人改密」，本命令是唯一的例外通道，要求先停止宿主。
        if (TryGetOptionValue(args, "--reset-password", out var resetUserName))
        {
            return await ResetUserPasswordAsync(args, resetUserName).ConfigureAwait(false);
        }

        // 终端横幅：与框架 Web 宿主启动时打印的标题一致（但框架那处打印挂在 ServiceHost 的静态构造函数上）。
        // 本宿主直接装配 SAEA.MVC、不经过 ServiceHost，所以要在这里显式补上。
        // 输出被重定向时（客户端拉起的宿主子进程没有控制台）跳过，不把 ASCII 图塞进被捕获的日志。
        if (!Console.IsOutputRedirected)
        {
            ConsoleUtil.PrintName();
        }

        using var shutdown = new CancellationTokenSource();
        Console.CancelKeyPress += (_, e) =>
        {
            e.Cancel = true;
            CancelQuietly(shutdown);
        };
        // 进程退出时 CTS 已释放（using 在 Main 返回时执行），这里必须吞掉 ObjectDisposedException，
        // 否则启动失败等提前返回的路径会在退出阶段被未处理异常掩盖真正的失败原因
        AppDomain.CurrentDomain.ProcessExit += (_, _) => CancelQuietly(shutdown);

        AgentWebRuntime? runtime = null;
        ScheduleRunner? scheduleRunner = null;
        SAEAMvcApplication? application = null;
        try
        {
            var configuration = AgentHostBuilder.BuildConfiguration(args);
            var settings = WebHostSettings.Create(configuration, args);

            // 宿主固定令牌（只走 Authorization: Bearer，给 CLI / Codex / 插件用）：未显式指定时每次启动随机生成。
            // 浏览器侧的令牌是另一套：由运行时按会话策略轮换，地址栏 ?t= 与 luban_auth Cookie 只认它。
            // 令牌会原样进地址栏与 Set-Cookie，固定的值必须只含 Base64Url 字符，否则直接拒绝启动
            var accessToken = settings.Token ?? WebHostAccess.CreateToken();
            if (!WebHostAccess.IsValidToken(accessToken))
            {
                throw new InvalidOperationException(
                    "访问令牌只允许字母、数字、'-' 与 '_'（Base64Url 字符集）："
                    + "请检查 LubanAgentWeb:Token 配置或 --host-token 参数");
            }

            settings = settings with { Token = accessToken };

            // 保留叠加 overrides 之前的配置：seed 只固化「文件现值」，
            // 不得把宿主按数据根现算的绝对路径（StateFile / AuditDirectory）写进设置表——
            // 那是每次启动现场算的，固化后换机器/换用户就指向别人的目录。
            var fileConfiguration = configuration;

            // 插件状态文件与桌面端分开：未显式配置时落到 Web 自己的默认路径，
            // 避免 Web 的启停状态污染客户端（Codex）的插件状态。
            var overrides = new Dictionary<string, string?>();
            if (string.IsNullOrWhiteSpace(configuration["LuBanAgent:Plugins:StateFile"]))
            {
                overrides["LuBanAgent:Plugins:StateFile"] = WebPluginPaths.DefaultStateFilePath;
            }

            // 日志与审计目录默认写相对路径 "logs"：框架按进程目录解析，装到 /usr/local（macOS）
            // 或 Program Files（Windows）后普通用户写不进去，macOS 上表现为启动即 Access denied。
            // 统一改到数据根下，与数据库、证书同处；显式配了绝对路径（Docker 的 /data/logs）则原样保留。
            overrides["LuBanLoggingOptions:Directory"] =
                ResolveUnderDataRoot(configuration["LuBanLoggingOptions:Directory"], "logs");
            overrides["LuBanAgent:TokenBudget:AuditDirectory"] =
                ResolveUnderDataRoot(configuration["LuBanAgent:TokenBudget:AuditDirectory"], "logs");

            configuration = new ConfigurationBuilder()
                .AddConfiguration(configuration)
                .AddInMemoryCollection(overrides)
                .Build();

            // 数据根不可写时后面会连环报 SQLite / 模型解压失败，先给一条能照做的提示
            EnsureDataRootWritable();

            Report("① 加载配置...");
            configuration.InitConfigUtil();
            ProviderHelper.Initialize(configuration);

            Report("② 初始化数据库...");
            // 显式加载 SQLite 原生库：先于 DatabaseInitializer / 设置存储，避免首次连接时
            // 只看到 TargetInvocationException 而看不到真实的 DllNotFoundException。
            SqliteRuntime.EnsureInitialized();
            foreach (var message in DatabaseInitializer.Initialize())
            {
                Report(message);
            }

            // 历史共享工作区收敛：同一物理根只保留最早登记者；共享 Wiki 索引归属无法区分，清空重建。
            try
            {
                foreach (var message in await WorkspaceShareMigrator.NormalizeAsync().ConfigureAwait(false))
                {
                    Report(message);
                }
            }
            catch (Exception ex)
            {
                Report($"历史共享工作区迁移失败（继续启动）：{ex.Message}");
            }

            // 存量工作区补授权：新版在创建时就授权，历史未授权记录一次性补上（幂等）
            try
            {
                foreach (var message in await WorkspaceAuthorizationMigrator.NormalizeAsync().ConfigureAwait(false))
                {
                    Report(message);
                }
            }
            catch (Exception ex)
            {
                Report($"存量工作区补授权失败（继续启动）：{ex.Message}");
            }

            // 设置存储：全局/用户设置入库；工作区根目录以库为真源、文件为投影
            var settingStore = new SqliteSettingStore();

            // 智能体全局配置：表为真源、文件为兜底。首次启动把文件现值 seed 进表，之后一切以表为准。
            // overrides（日志/审计/插件状态路径）必须最后重放，否则会被表里的旧相对路径覆盖回去。
            // 文件里已无该段（删段后的新装环境）则不 seed，避免写入空对象。
            {
                var fileSection = fileConfiguration.GetSection("LuBanAgent");
                if (fileSection.Exists())
                {
                    AgentConfigService.Seed(settingStore, AgentConfigJson.FromConfiguration(fileSection), "system");
                }

                // 重建配置（base → 表内 agent.config → overrides），并重新初始化依赖配置快照的静态宿主：
                // InitConfigUtil / ProviderHelper 都在上面更早处调过一次，那次看到的是没有表叠加的旧值
                configuration = AgentConfigOverlay.Apply(configuration, settingStore, overrides);
                configuration.InitConfigUtil();
                ProviderHelper.Initialize(configuration);
            }

            WorkspaceRootsStore.Initialize(settingStore);

            // 旧数据导入设置表：键已存在即跳过，重复启动不会覆盖用户改过的值
            try
            {
                SettingsMigrator.Migrate(settingStore, AgentHome.Root);
            }
            catch (Exception ex)
            {
                Report($"设置迁移失败（按既有文件继续启动）：{ex.Message}");
            }

            // 全局技能/规则/MCP：库为真源，启动时还原到 ~/.luban-agent 下的文件供框架读取；
            // 投影失败只记日志，不阻断 Agent 构建
            try
            {
                SettingsProjector.Project(settingStore);
            }
            catch (Exception ex)
            {
                Report($"设置投影失败（按已有文件继续启动）：{ex.Message}");
            }

            Report("③ 准备嵌入模型...");
            var (embedder, modelManager) = await RetrievalBootstrap
                .PrepareAsync(configuration, Report, shutdown.Token)
                .ConfigureAwait(false);

            Report("④ 构建服务容器...");
            var host = AgentHostBuilder.Build(configuration, embedder, modelManager, services =>
            {
                services.AddSingleton<ISettingStore>(settingStore);
                // 个人中心「运行环境」：检测只读，安装任务单例跨请求保存
                services.AddSingleton(new RuntimeEnvironmentService(configuration));
                // C28：可写凭据存储覆盖框架默认只读实现（ConfigurationCredentialStore.SetAsync 抛 NotSupportedException）；
                // 云效设置服务供 YunxiaoController 的工作台服务使用。
                services.AddSingleton<LubanAgentCore.Security.ConnectorAssetOwnerLookup>();
                services.AddSingleton<LubanAgentCore.Security.CredentialStore>();
                services.ReplaceSingleton<ICredentialStore>(d => d.GetRequiredService<LubanAgentCore.Security.CredentialStore>());
                services.AddSingleton<LubanAgentCore.Connectors.AliyunDevOps.YunxiaoSettingsService>();
                // 测试缝合点接口桥接：仍按具体类注册（消费方不改），接口指向同一单例
                services.TryAddSingleton<LubanAgentCore.Connectors.AliyunDevOps.IYunxiaoSettingsService>(
                    d => d.GetRequiredService<LubanAgentCore.Connectors.AliyunDevOps.YunxiaoSettingsService>());
                // 云效工作台编排（YunxiaoController → WebYunxiaoService → 本服务）
                services.AddSingleton<YunxiaoWorkbenchService>();
                // 云效 S2 项目初始化（YunxiaoController → WebYunxiaoService → 本服务）：
                // 单例口径——YunxiaoInitService 持执行上下文、InitTaskStore 持任务态文件，均不可按请求重建
                services.AddSingleton<InitTaskStore>();
                // 初始化完成登记（项目列表「已初始化」判定依据；与 InitTaskStore 同目录落盘）
                services.AddSingleton<ProjectInitStore>();
                services.AddSingleton<ISessionGateway, SessionGateway>();
                services.AddSingleton<IWorkspaceDirectoryProvider, WorkspaceDirectoryProvider>();
                services.AddSingleton<YunxiaoInitService>();

                // 桌宠本地意图匹配：复用检索用的嵌入模型；模型不可用时解析接口返回 available=false，
                // 前端会按普通消息继续发送，不改变现有聊天行为。
                services.AddSingleton(sp => new PetIntentMatcher(
                    sp.GetService<IEmbeddingGenerator<string, Embedding<float>>>()));

                // 云效 S3 PRD 同步 / 拆分：账本按项目落盘（单例），其余按请求作用域隔离
                // （拆分预览需从作用域解析模型选择与供应商路由）
                services.AddSingleton<PrdReceiptStore>();
                services.AddScoped<PrdSyncService>();
                services.AddScoped<PrdSubmitService>();
                services.AddScoped<PrdSplitService>();
                services.AddScoped<IterationTestService>();

                // 云效 S4 迭代任务看板（只读；状态反查复用 PrdSyncService）
                services.AddScoped<BoardService>();
                services.AddScoped<TaskDetailService>();
                services.AddSingleton<TaskSessionStore>();
                services.AddScoped<TaskSessionService>();

                // 编排进度 / Task 子智能体活动出口：框架在会话运行时作用域里解析接口，宿主的订阅方在
                // 每轮对话作用域里，直接按作用域注册会让两侧各拿一份互不相通的实例、事件被静默丢弃。
                // 这里注册成「单例总线 + 作用域适配器」，由总线按会话标识分发
                services.AddSessionScopedHostSinks();

                // 附件编排：Web 端在 Agent 解析工作区前先按会话工作区校验 @ 引用与附件路径，
                // 这里覆盖默认实现，避免相对路径被按进程 cwd 解析或读到工作区外。
                services.ReplaceScoped<IAgentAttachmentOrchestrator>(
                    sp => sp.GetRequiredService<WebAttachmentOrchestrator>());
                services.AddScoped<WebAttachmentOrchestrator>();

                // 取文件链接工具：模型拿到工作区文件后据此给出可点击的宿主绝对地址
                services.AddScoped<ILuBanToolPlugin, WebFileLinkToolPlugin>();

                // Agent 管理与草稿对话：两个查询缝（工作区 / 默认模型）只有 Web 侧有实现，
                // 核心管理 / 草稿服务依赖它们，故整套按请求作用域放在这里注册，不放 AgentHostBuilder
                services.AddScoped<IAgentWorkspaceLookup, WebAgentWorkspaceLookup>();
                services.AddScoped<IAgentModelLookup, WebAgentModelLookup>();
                services.AddScoped<IAgentCatalogService, AgentCatalogService>();
                services.AddScoped<IAgentManagementService, AgentManagementService>();
                services.AddScoped<IAgentDraftService, AgentDraftService>();
                services.AddScoped<IAgentDraftModel, WebAgentDraftModel>();
                services.AddScoped<IScheduleDraftModel, WebScheduleDraftModel>();

                // 技能市场（skills.sh 引入）：检索 / 仓库解析 / 快照安装，全部服务端出站；
                // 安装复用 CapabilityPackageService，装完由 ICapabilityChangeNotifier 触发热生效
                services.AddScoped(sp => new SkillMarketService(
                    new SkillsShClient(),
                    new GitHubSkillClient(),
                    sp.GetRequiredService<ICapabilityStore>(),
                    sp.GetRequiredService<CapabilityPackageService>()));

                // MCP 市场（官方 Registry 代理）：检索在服务端出站，落库仍走 capability/save
                services.AddScoped(_ => new McpRegistryClient());

                // Git 工具的网络命令（clone/fetch/pull/push）按会话用户注入已保存的 HTTPS 凭据；
                // 返回 null 时沿用宿主全局 git 配置（credential.helper / 代理 / insteadOf）
                services.AddScoped<LuBan.AIAgent.Tools.Git.IGitProcessEnvironmentProvider,
                    LubanAgentWebHost.Services.Git.WebGitProcessEnvironmentProvider>();

                // 视觉伴侣：Web 宿主直接用自身端口出面板，不拉起 node 进程；
                // 覆盖框架默认的 node 实现（同一接口，工具与清理钩子无感切换）
                services.AddSingleton<WebVisualCompanionServer>();
                services.ReplaceSingleton<IVisualCompanionServer>(
                    d => d.GetRequiredService<WebVisualCompanionServer>());
            });
            runtime = AgentWebRuntime.Create(host, settings);

            // 定时任务调度：宿主单例，按配置间隔扫描到期任务；「立即执行」经 RunNowLauncher 投递
            scheduleRunner = new ScheduleRunner(runtime);
            runtime.Schedules = scheduleRunner;
            WebScheduleService.RunNowLauncher = (userId, taskId) => scheduleRunner.RunNowAsync(userId, taskId);
            scheduleRunner.Start();

            // 桌宠意图种子向量在启动时预热：第一条指令不必再等模型加载。
            // 设 8 秒上限，模型异常时不拖死启动；超时后预热任务继续在后台跑，
            // 首条指令最多按原逻辑回退普通聊天。
            Report("   预热桌宠意图模型...");
            var petWarmup = runtime.GetRequiredSingleton<PetIntentMatcher>().WarmupAsync();
            try
            {
                await petWarmup.WaitAsync(TimeSpan.FromSeconds(8)).ConfigureAwait(false);
            }
            catch (TimeoutException)
            {
                Report("   桌宠意图预热超时，首条指令可能回退普通聊天");
            }
            catch (Exception ex)
            {
                Report($"   桌宠意图预热失败：{ex.Message}");
            }

            var authBootstrap = await runtime.Auth.EnsureBuiltInAdminAsync(settings.AdminPassword).ConfigureAwait(false);
            if (authBootstrap.Created && authBootstrap.InitialPassword is { } initialPassword)
            {
                Report($"   内置管理员 {UserAuthService.BuiltInAdminUserId} 初始密码：{initialPassword}");
                Report("   （仅本次首次启动打印，请及时保存；登录后可在「设置 → 账号」修改）");
            }

            await runtime.Auth.EnsureHostIdentityAsync(runtime.UserId).ConfigureAwait(false);

            Report("⑤ 启动 HTTP 服务...");
            var root = Path.Combine(AppContext.BaseDirectory, "wwwroot");
            Directory.CreateDirectory(root);
            WriteRuntimeConfig(root, runtime);

            var mvcConfig = new SAEAMvcApplicationConfig
            {
                Port = settings.Port,
                // SAEA 会把 Root 里的路径分隔符全部去掉再拼到 exe 目录的父级下，
                // 所以这里只能给相对单段目录名，绝对路径必然 404
                Root = "wwwroot",
                // SAEA.MVC 27 起 Urls 为 null 时不回退 Port；空数组才按 Port 监听
                Urls = [],
                // 长回合 SSE 由动作内部流式写出，动作本身要阻塞到流结束，必须远大于默认 180s
                Timeout = settings.TimeoutSeconds,
                IsDebug = settings.Debug,
                // 访问门禁：把 MVC 的请求上下文换成带令牌判定的版本（覆盖接口、SSE、附件与静态资源）
                ContextType = typeof(GatedHttpContext)
            };

            application = new SAEAMvcApplication(mvcConfig);

            // TLS：自签证书落盘复用，指纹随自述文件下发给客户端做指纹绑定
            WebHostTlsCertificate? tls = null;
            if (settings.UseHttps)
            {
                tls = WebHostTls.Enable(application, settings);

                // 浏览器只认系统信任链：把证书补装进当前用户受信任根，红标才会消失
                if (settings.TrustCertificate)
                {
                    EnsureCertificateTrusted(tls);
                }
            }

            try
            {
                application.Start();
            }
            catch (Exception ex)
            {
                throw new InvalidOperationException(
                    $"启动 HTTP 服务失败，端口 {settings.Port} 可能已被占用（{ex.Message}）", ex);
            }

            // 自述文件：客户端与浏览器据此找到本实例（端口与令牌以本进程配置为准）
            WebHostDiscovery.Write(new WebHostDescriptor
            {
                BaseAddress = WebHostAccess.BuildBaseAddress("127.0.0.1", settings.Port, settings.UseHttps),
                Token = settings.Token,
                CertificateSha256 = tls?.Sha256,
                ProcessId = Environment.ProcessId,
                Version = typeof(Program).Assembly.GetName().Version?.ToString(),
                ServerPath = Environment.ProcessPath,
                StartedAt = DateTimeOffset.Now
            });

            // 入口地址由终端/二维码持有人取得，按「保持登录」签发：否则浏览器一休眠
            // （系统睡眠、标签冻结）就没有请求续期，15 分钟短令牌会直接过期
            var entry = await runtime.Auth.CreateEntryTokenAsync(runtime.UserId, rememberMe: true).ConfigureAwait(false);
            var entryCode = runtime.EntryLinks.Register(entry.Token, entry.ExpiresAt);
            var lanEntryUrls = WebHostAccess.BuildLanCodeEntryUrls(
                settings.Port,
                entryCode,
                settings.UseHttps);

            Console.WriteLine($"listening on 0.0.0.0:{settings.Port} (user={runtime.UserId})");
            Report("⑥ 就绪（监听全部网卡，已启用登录鉴权）");
            Report($"   浏览器入口：{lanEntryUrls[0]}");
            foreach (var extraEntryUrl in lanEntryUrls.Skip(1))
            {
                Report($"   其他入口：  {extraEntryUrl}");
            }

            Report($"   本机入口：  {WebHostAccess.BuildLocalCodeEntryUrl(settings.Port, entryCode, settings.UseHttps)}");
            Report($"   浏览器登录令牌每 {settings.SessionTokenMinutes:0.##} 分钟自动续期（未勾选保持登录）；"
                + $"勾选「保持登录」后，关闭页面/浏览器 {runtime.Auth.RememberLifetime.TotalHours:0.##} 小时内仍免登录（每次活动顺延）；"
                + "终端入口与二维码默认按「保持登录」签发。");

            // 二维码只能编码一个地址：取排序第一的局域网入口，其余网卡地址只以文本打印
            PrintEntryQr(lanEntryUrls[0]);

            await RunCommandLoopAsync(shutdown).ConfigureAwait(false);
            return 0;
        }
        catch (OperationCanceledException)
        {
            return 0;
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine($"[LubanAgent] 启动失败：{ex}");
            return 1;
        }
        finally
        {
            // 先撤自述文件，避免客户端在服务停止过程中仍把请求打到本进程
            WebHostDiscovery.Delete(Environment.ProcessId);

            // 先停调度循环并等执行中轮次收尾，再停 HTTP 服务、释放运行时
            if (scheduleRunner is not null)
            {
                try
                {
                    await scheduleRunner.StopAsync().ConfigureAwait(false);
                }
                catch (Exception ex)
                {
                    Console.Error.WriteLine($"[LubanAgent] 停止定时任务失败：{ex.Message}");
                }
            }

            try
            {
                application?.Stop();
            }
            catch (Exception ex)
            {
                Console.Error.WriteLine($"[LubanAgent] 停止服务失败：{ex.Message}");
            }

            if (runtime is not null)
            {
                await runtime.DisposeAsync().ConfigureAwait(false);
            }

            Report("已退出");
        }
    }

    /// <summary>
    /// 就绪后的控制台命令循环：服务保持前台运行，同一窗口里可继续输入命令。
    /// </summary>
    /// <remarks>
    /// 支持 <c>stop</c>（停止并退出）、<c>url</c>（重新打印入口地址）、<c>status</c>/<c>version</c> 与 <c>help</c>（打印指令清单）。
    /// 输入被重定向（由客户端以子进程方式拉起）时不读控制台，维持原常驻等待，
    /// 避免与调用方共享控制台抢键盘输入；<see cref="Console.ReadLine"/> 返回 null
    /// 或读取失败同样退回常驻等待，新能力不能把服务拖挂。
    /// </remarks>
    /// <param name="shutdown">停止信号源；收到停止命令或 Ctrl+C 时触发。</param>
    private static async Task RunCommandLoopAsync(CancellationTokenSource shutdown)
    {
        if (Console.IsInputRedirected)
        {
            await Task.Delay(Timeout.Infinite, shutdown.Token).ConfigureAwait(false);
            return;
        }

        Report("   可直接输入命令：url 重新打印入口，status 查看状态，version 查看版本，stop 停止服务，help 查看全部指令");

        var cancelled = Task.Delay(Timeout.Infinite, shutdown.Token);
        while (!shutdown.IsCancellationRequested)
        {
            // ReadLine 是阻塞调用：放线程池并与取消令牌赛跑，Ctrl+C 才能即时生效
            var read = Task.Run(Console.ReadLine);
            if (await Task.WhenAny(read, cancelled).ConfigureAwait(false) == cancelled)
            {
                break;
            }

            string? line;
            try
            {
                line = await read.ConfigureAwait(false);
            }
            catch (Exception ex)
            {
                Report($"读取控制台输入失败（转为只运行服务）：{ex.Message}");
                await cancelled.ConfigureAwait(false);
                break;
            }

            if (line is null)
            {
                // 输入流已关闭：不再读控制台，服务继续常驻直到收到停止信号
                await cancelled.ConfigureAwait(false);
                break;
            }

            switch (line.Trim().ToLowerInvariant())
            {
                case "":
                    break;
                case "--stop":
                case "stop":
                case "exit":
                case "quit":
                    Report("收到停止命令，正在退出...");
                    CancelQuietly(shutdown);
                    break;
                case "--url":
                case "url":
                case "--token":
                case "token":
                    await PrintEntryUrlsAsync(Array.Empty<string>()).ConfigureAwait(false);
                    break;
                case "--status":
                case "status":
                    await PrintStatusAsync().ConfigureAwait(false);
                    break;
                case "--version":
                case "version":
                    PrintVersion();
                    break;
                case var command when IsHelpArgument(command):
                    PrintHelp(false);
                    break;
                default:
                    Report($"未识别的命令：{line.Trim()}（输入 help 查看全部指令）");
                    break;
            }
        }
    }

    /// <summary>
    /// 判断是否为帮助类指令：<c>--help</c> / <c>-h</c> / <c>help</c> / <c>?</c>（大小写不敏感）。
    /// </summary>
    /// <param name="text">启动参数或控制台输入。</param>
    /// <returns>是否按帮助指令处理。</returns>
    private static bool IsHelpArgument(string text)
    {
        var command = text.Trim().TrimStart('-');
        return command.Equals("help", StringComparison.OrdinalIgnoreCase)
            || command.Equals("h", StringComparison.OrdinalIgnoreCase)
            || command == "?";
    }

    /// <summary>
    /// 打印指令清单：常用启动参数、运维命令与前台交互命令；<paramref name="showAll"/> 时额外展开高级启动参数与废弃别名。
    /// </summary>
    /// <remarks>
    /// 与 <c>WebHostSettings.Create</c> 的开关、<see cref="RunCommandLoopAsync"/> 的分支保持同源，
    /// 新增参数或交互命令时两处需一起改。
    /// </remarks>
    /// <param name="showAll">是否展开高级启动参数与兼容别名（<c>--help --all</c>）。</param>
    private static void PrintHelp(bool showAll = false)
    {
        Report("用法：LubanAgentWebHost [启动参数] [运维命令]");
        Report(string.Empty);
        Report("启动参数（命令行优先于 appsettings.json 的 LubanAgentWeb 配置）：");
        Report("  " + PadDisplay("--port <端口>", 28) + "监听端口（默认 18080）");
        Report("  " + PadDisplay("--http", 28) + "以 HTTP 提供服务（默认 HTTPS 自签证书）");
        Report("  " + PadDisplay("--debug", 28) + "输出框架调试日志");
        Report("  " + PadDisplay("--help", 28) + "打印本指令清单（--help --all 显示高级参数）");

        if (showAll)
        {
            Report(string.Empty);
            Report("高级启动参数（默认折叠，--help --all 显示）：");
            Report("  " + PadDisplay("--host-token <令牌>", 28) + "固定宿主令牌，只走 Authorization: Bearer（默认每次启动随机生成）");
            Report("  " + PadDisplay("--user <用户标识>", 28) + "宿主身份（默认 LocalUserDefaults.DefaultUserId）");
            Report("  " + PadDisplay("--web-plugins-dir <目录>", 28) + "Web 插件根目录（默认 ~/.luban-agent/webhost/plugins）");
            Report("  " + PadDisplay("--timeout <秒>", 28) + "socket 同步等待与会话空闲回收上限（默认 86400）");
            Report("  " + PadDisplay("--cert-path <pfx 路径>", 28) + "自签证书路径（默认 ~/.luban-agent/webhost-cert.pfx）");
            Report("  " + PadDisplay("--no-trust-cert", 28) + "启动时不把证书装入当前用户受信任根");
        }

        Report(string.Empty);
        Report("运维命令（执行完即退出，不启动服务）：");
        Report("  " + PadDisplay("--url [--open] [--no-qr]", 28) + "打印在运行实例的浏览器入口地址（含短码）与二维码");
        Report("  " + PadDisplay("--status", 28) + "查看运行实例状态（pid/地址/协议/版本/运行时长）");
        Report("  " + PadDisplay("--version", 28) + "打印程序版本");
        Report("  " + PadDisplay("--stop", 28) + "停止在运行的实例");
        Report("  " + PadDisplay("--trust-cert", 28) + "把宿主证书装入当前用户受信任根");
        Report("  " + PadDisplay("--reset-password <用户名>", 28) + "离线重置密码，含内置管理员（执行前先 --stop）");
        Report("  " + PadDisplay("--help", 28) + "打印本指令清单");
        if (showAll)
        {
            Report("  " + PadDisplay("--token", 28) + "已废弃，等价于 --url（兼容别名，下一版本移除）");
        }

        Report(string.Empty);
        Report("前台运行中可直接输入（大小写不敏感）：");
        Report("  " + PadDisplay("url", 28) + "重新打印入口地址与二维码（token 为兼容别名）");
        Report("  " + PadDisplay("status / version", 28) + "查看运行状态 / 打印版本");
        Report("  " + PadDisplay("stop / exit / quit", 28) + "停止服务并退出");
        Report("  " + PadDisplay("help / -h / ?", 28) + "打印本指令清单");
    }

    /// <summary>
    /// 按终端显示宽度（中文/全角占两列）把左列补齐到 <paramref name="width"/>，保证描述列对齐。
    /// </summary>
    private static string PadDisplay(string text, int width)
    {
        var used = 0;
        foreach (var ch in text)
        {
            used += ch >= 0x2E80 ? 2 : 1;
        }

        return text + new string(' ', Math.Max(0, width - used));
    }

    /// <summary>
    /// 停掉正在运行的宿主实例。
    /// </summary>
    /// <remarks>
    /// 只处理发现文件指向、且进程名确为 <c>LubanAgentWebHost</c> 的实例，
    /// 避免进程号被复用时误杀无关进程。
    /// </remarks>
    /// <returns>退出码：0 已停止或本来就没在运行；1 无法停止。</returns>
    private static int StopRunningHost()
    {
        var descriptor = WebHostDiscovery.TryRead();
        if (descriptor is null)
        {
            Console.WriteLine("[LubanAgent] 没有发现运行中的实例");
            return 0;
        }

        try
        {
            using var process = Process.GetProcessById(descriptor.ProcessId);
            if (!process.ProcessName.Contains("LubanAgentWebHost", StringComparison.OrdinalIgnoreCase))
            {
                Console.Error.WriteLine(
                    $"[LubanAgent] 发现文件指向的进程不是宿主（pid={descriptor.ProcessId}, name={process.ProcessName}），已忽略");
                return 1;
            }

            process.Kill(entireProcessTree: true);
            process.WaitForExit(5000);
            WebHostDiscovery.Delete(descriptor.ProcessId);
            Console.WriteLine($"[LubanAgent] 已停止 pid={descriptor.ProcessId}（{descriptor.BaseAddress}）");
            return 0;
        }
        catch (ArgumentException)
        {
            // 进程已退出：清理陈旧的自述文件即可
            WebHostDiscovery.Delete(descriptor.ProcessId);
            Console.WriteLine($"[LubanAgent] 实例已不在运行（pid={descriptor.ProcessId}），已清理自述文件");
            return 0;
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine($"[LubanAgent] 停止失败：{ex.Message}");
            return 1;
        }
    }

    /// <summary>
    /// 读取命令行选项值：支持 <c>--name=value</c> 与 <c>--name value</c> 两种写法。
    /// </summary>
    /// <param name="args">命令行参数。</param>
    /// <param name="option">选项名（含前导 <c>--</c>）。</param>
    /// <param name="value">选项值；选项出现但缺值时为空。</param>
    /// <returns>选项是否出现。</returns>
    private static bool TryGetOptionValue(string[] args, string option, out string? value)
    {
        for (var i = 0; i < args.Length; i++)
        {
            var arg = args[i];
            if (arg.StartsWith(option + "=", StringComparison.OrdinalIgnoreCase))
            {
                value = arg[(option.Length + 1)..];
                return true;
            }

            if (string.Equals(arg, option, StringComparison.OrdinalIgnoreCase))
            {
                value = i + 1 < args.Length ? args[i + 1] : null;
                return true;
            }
        }

        value = null;
        return false;
    }

    /// <summary>
    /// 离线重置指定用户密码（含内置管理员），随机密码只打印一次。
    /// </summary>
    /// <remarks>
    /// 内置管理员忘记密码时没有网页入口（正常边界是「只能本人改密」），本命令是唯一恢复通道。
    /// 执行前应先 <c>--stop</c> 停止宿主：SQLite 允许跨进程读写，但同时写入仍有锁竞争风险。
    /// 不初始化嵌入模型，只建库、建表并更新用户行。
    /// </remarks>
    /// <param name="args">启动参数（用于定位配置与数据目录）。</param>
    /// <param name="userName">登录名（大小写不敏感）。</param>
    /// <returns>退出码：0 成功；2 参数或用户错误；1 其他失败。</returns>
    private static async Task<int> ResetUserPasswordAsync(string[] args, string? userName)
    {
        if (string.IsNullOrWhiteSpace(userName))
        {
            Console.Error.WriteLine("[LubanAgent] 用法：LubanAgentWebHost --reset-password <登录名>");
            Console.Error.WriteLine("[LubanAgent] 请先执行 --stop 停止正在运行的宿主，再执行本命令。");
            return 2;
        }

        var userId = userName.Trim().ToLowerInvariant();
        try
        {
            var configuration = AgentHostBuilder.BuildConfiguration(args);
            configuration.InitConfigUtil();
            ProviderHelper.Initialize(configuration);
            foreach (var message in DatabaseInitializer.Initialize())
            {
                Console.WriteLine($"[LubanAgent] {message}");
            }

            var settings = WebHostSettings.Create(configuration, args);
            var tokens = JwtTokenService.LoadOrCreate(
                string.IsNullOrWhiteSpace(settings.JwtKeyPath) ? AgentHome.WebHostJwtKeyFile : settings.JwtKeyPath!);
            var auth = new UserAuthService(
                tokens,
                TimeSpan.FromMinutes(settings.SessionTokenMinutes),
                TimeSpan.FromHours(settings.SessionMaxHours));

            var password = await auth.ResetPasswordAsync(userId, allowBuiltIn: true).ConfigureAwait(false);
            Console.WriteLine($"[LubanAgent] 用户 {userId} 的密码已重置：{password}");
            Console.WriteLine("[LubanAgent] 新密码仅显示这一次；旧会话已全部失效，登录后请立即修改。");
            return 0;
        }
        catch (AuthException ex)
        {
            // AuthException 的消息是带占位符的模板（{min}/{limit}/{minutes}），终端要先把实参填进去
            Console.Error.WriteLine($"[LubanAgent] 重置失败：{Localizer.T(ex.Message, ex.Args)}");
            return 2;
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine($"[LubanAgent] 重置失败：{ex.Message}");
            return 1;
        }
    }

    /// <summary>
    /// 把宿主证书装入当前用户「受信任的根证书颁发机构」。
    /// </summary>
    /// <remarks>
    /// 只写当前用户（CurrentUser）的根存储，不需要管理员权限。
    /// 证书缺失时按 <c>--cert-path</c>/配置先签发一张，与启动流程共用同一份 pfx。
    /// </remarks>
    /// <returns>退出码：0 已安装或本来已受信任；1 安装失败。</returns>
    private static int InstallCertificateTrust(string[] args)
    {
        try
        {
            var configuration = AgentHostBuilder.BuildConfiguration(args);
            var settings = WebHostSettings.Create(configuration, args);
            var tls = WebHostTls.EnsureCertificate(settings);
            var result = WebHostCertificateTrust.EnsureTrusted(tls.Certificate);

            Console.WriteLine($"[LubanAgent] 证书：{tls.Certificate.Subject}");
            Console.WriteLine($"[LubanAgent] SHA-256：{tls.Sha256}");
            Console.WriteLine(result.Installed
                ? "[LubanAgent] 已装入当前用户「受信任的根证书颁发机构」"
                : "[LubanAgent] 原本已受信任，无需重复安装");
            if (result.RemovedStale > 0)
            {
                Console.WriteLine($"[LubanAgent] 顺带清理同主题旧证书 {result.RemovedStale} 张");
            }

            Console.WriteLine("[LubanAgent] 只影响当前用户；证书重签换指纹后需重新执行本命令。");
            return 0;
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine($"[LubanAgent] 安装信任失败：{ex.Message}");
            return 1;
        }
    }

    /// <summary>
    /// 启动时确保证书已受信任。
    /// </summary>
    /// <remarks>失败只提示，不阻断启动：HTTPS 本身不依赖系统信任链，客户端走指纹绑定。</remarks>
    /// <param name="tls">已启用的宿主证书。</param>
    private static void EnsureCertificateTrusted(WebHostTlsCertificate tls)
    {
        try
        {
            var result = WebHostCertificateTrust.EnsureTrusted(tls.Certificate);
            Report(result.Installed
                ? $"   证书已装入当前用户受信任根：{tls.Sha256}"
                : "   证书已在当前用户受信任根中");
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine(
                "[LubanAgent] 证书信任安装失败（HTTPS 仍可用，浏览器会提示证书警告；"
                + $"可稍后执行 LubanAgentWebHost --trust-cert 重试）：{ex.Message}");
        }
    }

    /// <summary>
    /// 打印在运行实例的浏览器入口。
    /// </summary>
    /// <remarks>
    /// 浏览器入口里的令牌是会话令牌，由宿主轮换、超过绝对上限即失效，本地算不出来，
    /// 所以先凭自述文件里的固定令牌请求 <c>/system/entryUrl</c>；宿主未运行时报错，不做任何猜测。
    /// 旧版宿主没有该接口（404），此时地址栏里的固定令牌仍然可用，退回旧拼法。
    /// </remarks>
    /// <returns>退出码：0 已打印；1 没有可用实例或取不到入口。</returns>
    private static async Task<int> PrintEntryUrlsAsync(string[] args)
    {
        var openBrowser = args.Any(static a => string.Equals(a, "--open", StringComparison.OrdinalIgnoreCase));
        var noQr = args.Any(static a => string.Equals(a, "--no-qr", StringComparison.OrdinalIgnoreCase));

        var descriptor = WebHostDiscovery.TryRead();
        if (descriptor is null)
        {
            Console.Error.WriteLine("[LubanAgent] 没有发现运行中的实例；先启动 LubanAgentWebHost 再执行本命令");
            return 1;
        }

        var port = Uri.TryCreate(descriptor.BaseAddress, UriKind.Absolute, out var address) && address.Port > 0
            ? address.Port
            : 18080;

        if (string.IsNullOrEmpty(descriptor.Token))
        {
            Console.WriteLine($"[LubanAgent] 运行中的实例未启用访问令牌（旧版本）：{descriptor.BaseAddress.TrimEnd('/')}/");
            return 0;
        }

        var lookup = await RequestEntryUrlAsync(
            descriptor.BaseAddress,
            descriptor.Token,
            descriptor.CertificateSha256).ConfigureAwait(false);
        WebEntryUrlDto? entry = lookup.Entry;
        if (entry is null && lookup.Unsupported)
        {
            // 旧版宿主没有会话令牌：地址栏里放固定令牌仍然放行
            Console.Error.WriteLine("[LubanAgent] 运行中的实例版本较旧（没有 /system/entryUrl），改用自述文件里的固定令牌");
            // 旧版宿主多半也没启用 TLS，协议以自述文件的监听地址为准
            var https = address?.Scheme == Uri.UriSchemeHttps;
            entry = new WebEntryUrlDto(
                WebHostAccess.BuildLanEntryUrl(port, descriptor.Token, https),
                WebHostAccess.BuildLocalEntryUrl(port, descriptor.Token, https),
                DateTimeOffset.MaxValue);
        }

        if (entry is null)
        {
            Console.Error.WriteLine($"[LubanAgent] 取不到入口地址：{lookup.Error}");
            return 1;
        }

        Console.WriteLine($"[LubanAgent] 运行中：pid={descriptor.ProcessId} {descriptor.BaseAddress}");
        var lanUrls = entry.LanUrls is { Count: > 0 } reported ? reported : [entry.LanUrl];
        Console.WriteLine($"[LubanAgent] 浏览器入口：{lanUrls[0]}");
        foreach (var extraEntryUrl in lanUrls.Skip(1))
        {
            Console.WriteLine($"[LubanAgent] 其他入口：  {extraEntryUrl}");
        }

        Console.WriteLine($"[LubanAgent] 本机入口：  {entry.LocalUrl}");
        if (entry.ExpiresAt != DateTimeOffset.MaxValue)
        {
            Console.WriteLine($"[LubanAgent] 本次会话最长到 {entry.ExpiresAt.ToLocalTime():yyyy-MM-dd HH:mm:ss}，之后需再次执行本命令。");
        }

        if (!noQr)
        {
            PrintEntryQr(entry.LanUrl);
        }

        if (openBrowser)
        {
            TryOpenInBrowser(entry.LocalUrl);
        }

        return 0;
    }

    /// <summary>
    /// 只读查看运行实例状态：进程、监听地址、协议、版本、启动时间与证书指纹；不启动服务。
    /// </summary>
    /// <returns>0 已打印；1 没有发现运行中的实例。</returns>
    private static Task<int> PrintStatusAsync()
    {
        var descriptor = WebHostDiscovery.TryRead();
        if (descriptor is null)
        {
            Console.Error.WriteLine("[LubanAgent] 没有发现运行中的实例；先启动 LubanAgentWebHost 再执行本命令。");
            return Task.FromResult(1);
        }

        var scheme = Uri.TryCreate(descriptor.BaseAddress, UriKind.Absolute, out var uri)
            ? uri.Scheme.ToUpperInvariant()
            : "未知";
        var uptime = DateTimeOffset.Now - descriptor.StartedAt;
        var uptimeText = uptime.TotalDays >= 1
            ? $"{(int)uptime.TotalDays}天 {uptime.Hours:D2}:{uptime.Minutes:D2}:{uptime.Seconds:D2}"
            : $"{uptime.Hours:D2}:{uptime.Minutes:D2}:{uptime.Seconds:D2}";

        Console.WriteLine($"[LubanAgent] 运行中：pid={descriptor.ProcessId} {descriptor.BaseAddress}");
        Console.WriteLine($"[LubanAgent] 版本：{descriptor.Version ?? "未知"}");
        Console.WriteLine($"[LubanAgent] 启动时间：{descriptor.StartedAt.ToLocalTime():yyyy-MM-dd HH:mm:ss}（已运行 {uptimeText}）");
        Console.WriteLine($"[LubanAgent] 协议：{scheme}");
        Console.WriteLine($"[LubanAgent] 证书指纹：{(string.IsNullOrWhiteSpace(descriptor.CertificateSha256) ? "未启用 TLS（HTTP）" : descriptor.CertificateSha256)}");
        if (!string.IsNullOrWhiteSpace(descriptor.ServerPath))
        {
            Console.WriteLine($"[LubanAgent] 可执行文件：{descriptor.ServerPath}");
        }

        return Task.FromResult(0);
    }

    /// <summary>
    /// 打印程序版本（取程序集 InformationalVersion，回退程序集版本）。
    /// </summary>
    private static int PrintVersion()
    {
        var version = typeof(Program).Assembly
            .GetCustomAttribute<System.Reflection.AssemblyInformationalVersionAttribute>()?.InformationalVersion;
        if (string.IsNullOrWhiteSpace(version))
        {
            version = typeof(Program).Assembly.GetName().Version?.ToString();
        }

        Console.WriteLine($"[LubanAgent] LubanAgentWebHost {version}");
        return 0;
    }

    /// <summary>
    /// 用系统默认浏览器打开 URL；失败只提示，不影响命令退出码。
    /// </summary>
    private static void TryOpenInBrowser(string url)
    {
        try
        {
            if (OperatingSystem.IsWindows() || OperatingSystem.IsMacOS())
            {
                Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
            }
            else
            {
                Process.Start(new ProcessStartInfo("xdg-open") { ArgumentList = { url }, UseShellExecute = false });
            }

            Console.WriteLine($"[LubanAgent] 已尝试用默认浏览器打开：{url}");
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine($"[LubanAgent] 无法打开浏览器：{ex.Message}");
        }
    }

    /// <summary>
    /// 用固定令牌向运行中的宿主取当前入口地址。
    /// </summary>
    /// <remarks>
    /// 宿主用自签证书，系统信任库不认；这里按自述文件登记的证书指纹放行，
    /// 指纹为空（未启用 TLS 的旧版宿主）时交回系统默认校验。
    /// </remarks>
    /// <param name="baseAddress">宿主监听地址。</param>
    /// <param name="token">自述文件里的固定令牌。</param>
    /// <param name="certificateSha256">自述文件登记的证书 SHA-256 指纹；为空表示不做指纹绑定。</param>
    /// <returns>入口地址；<c>Unsupported</c> 表示宿主没有该接口（旧版本），<c>Error</c> 为失败原因。</returns>
    private static async Task<(WebEntryUrlDto? Entry, bool Unsupported, string? Error)> RequestEntryUrlAsync(
        string baseAddress,
        string token,
        string? certificateSha256)
    {
        try
        {
            // 只信任登记过的那一张证书：null 表示未启用 TLS，交回系统默认校验
            using var handler = new SocketsHttpHandler
            {
                SslOptions =
                {
                    RemoteCertificateValidationCallback = WebHostTlsTrust.CreateCallback(certificateSha256)
                }
            };
            using var http = new HttpClient(handler, disposeHandler: false) { Timeout = TimeSpan.FromSeconds(10) };
            using var request = new HttpRequestMessage(
                HttpMethod.Get,
                $"{baseAddress.TrimEnd('/')}/system/entryUrl");
            request.Headers.TryAddWithoutValidation("Authorization", $"Bearer {token}");

            using var response = await http.SendAsync(request).ConfigureAwait(false);
            if (response.StatusCode == HttpStatusCode.NotFound)
            {
                return (null, true, "宿主没有 /system/entryUrl");
            }

            if (!response.IsSuccessStatusCode)
            {
                return (null, false, $"HTTP {(int)response.StatusCode}");
            }

            var text = await response.Content.ReadAsStringAsync().ConfigureAwait(false);
            var envelope = AgentApiJson.Deserialize<ApiEnvelope>(text);
            if (envelope is not { Success: true })
            {
                return (null, false, envelope?.Message ?? "宿主未返回入口地址");
            }

            var entry = envelope.GetData<WebEntryUrlDto>();
            return entry is null
                ? (null, false, "响应里没有入口地址")
                : (entry, false, null);
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or System.Text.Json.JsonException)
        {
            return (null, false, ex.Message);
        }
    }

    /// <summary>
    /// 在终端里打印局域网入口的二维码，手机扫码即可打开本实例。
    /// </summary>
    /// <remarks>
    /// 输出被重定向时（客户端拉起的宿主子进程没有控制台）直接跳过：
    /// 二维码是给人扫的，把几十行色块塞进被捕获的日志没有意义。
    /// 地址本身只含短码（约 40 个字符），矩阵比直接编码令牌时小得多。
    /// </remarks>
    /// <param name="entryUrl">带短码的局域网入口地址。</param>
    private static void PrintEntryQr(string entryUrl)
    {
        if (Console.IsOutputRedirected)
        {
            return;
        }

        try
        {
            entryUrl.WriteQrCode();
            Console.WriteLine("[LubanAgent] 手机扫上面的二维码即可打开（与电脑处于同一局域网）");
        }
        catch (Exception ex)
        {
            // 二维码只是便利入口，画不出来不能影响启动与地址打印
            Console.Error.WriteLine($"[LubanAgent] 生成二维码失败：{ex.Message}");
        }
    }

    private static void Report(string message) => AgentWebRuntime.Log(message);

    /// <summary>
    /// 把配置里的相对目录解析到数据根下；绝对路径原样返回。
    /// </summary>
    /// <remarks>
    /// 配置项留相对路径时框架按进程目录（安装目录）解析，把程序装进
    /// <c>/usr/local/lib</c> 或 <c>Program Files</c> 后普通用户没有写权限；
    /// 数据根一定在用户目录下，改到这里就不会写安装目录。
    /// </remarks>
    /// <param name="configured">配置值（可为空）。</param>
    /// <param name="fallback">配置为空时使用的相对目录名。</param>
    /// <returns>绝对路径。</returns>
    private static string ResolveUnderDataRoot(string? configured, string fallback)
    {
        var value = string.IsNullOrWhiteSpace(configured) ? fallback : configured!.Trim();
        return Path.IsPathRooted(value) ? value : Path.Combine(AgentHome.Root, value);
    }

    /// <summary>
    /// 启动前确认数据根可写：不可写时给出可照做的修复命令，而不是让 SQLite 连报一串错误。
    /// </summary>
    /// <remarks>
    /// 最常见的成因是 <c>sudo ./install.sh</c>（或 <c>sudo</c> 跑过宿主）把
    /// <c>~/.luban-agent</c> 建成了 root 所有，随后普通用户启动就写不进去。
    /// </remarks>
    /// <exception cref="InvalidOperationException">数据根不可写。</exception>
    private static void EnsureDataRootWritable()
    {
        try
        {
            AgentHome.EnsureRoot();
            var probe = Path.Combine(AgentHome.Root, $".write-probe-{Environment.ProcessId}");
            File.WriteAllText(probe, "ok");
            File.Delete(probe);
        }
        catch (Exception ex) when (ex is UnauthorizedAccessException or IOException)
        {
            var user = Environment.UserName;
            var hint = OperatingSystem.IsWindows()
                ? $"请用当前账号对 {AgentHome.Root} 取得完全控制权限，或用 LUBAN_AGENT_HOME 指向其它可写目录。"
                : $"常见原因是曾用 sudo 安装或启动过，目录被 root 占用。修复：\n  sudo chown -R \"{user}\" \"{AgentHome.Root}\"\n或用 LUBAN_AGENT_HOME 指向其它可写目录。";
            throw new InvalidOperationException(
                $"数据目录不可写：{AgentHome.Root}\n{hint}\n原始错误：{ex.Message}",
                ex);
        }
    }

    /// <summary>请求关闭；令牌源已释放（Main 已返回）时忽略。</summary>
    private static void CancelQuietly(CancellationTokenSource source)
    {
        try
        {
            source.Cancel();
        }
        catch (ObjectDisposedException)
        {
            // 进程已在退出流程中，无需再请求关闭
        }
    }

    /// <summary>
    /// 在静态根下生成 <c>runtime-config.js</c>（页面启动时读取身份与端口）。
    /// </summary>
    /// <remarks>
    /// 每次启动重写；该文件不进仓库（见 .gitignore）。必须在创建 <c>SAEAMvcApplication</c> 之前写盘，
    /// 避免首个请求落在文件索引建立之前。访问令牌不写这里：它只经地址栏换成 HttpOnly Cookie，
    /// 任何能被 JS 读到的地方都不放。
    /// </remarks>
    /// <param name="root">静态根目录绝对路径。</param>
    /// <param name="runtime">运行时（取用户标识）。</param>
    private static void WriteRuntimeConfig(string root, AgentWebRuntime runtime)
    {
        var config = new Dictionary<string, object?>
        {
            ["userId"] = runtime.UserId,
            ["port"] = runtime.Settings.Port,
            // 语言清单随启动写入：首屏内联脚本要靠它在样式表之前定下 <html lang>，
            // 前端随后从 /i18n/locales 取同一份数据（此处只是让首屏不必等接口）。
            ["defaultLocale"] = SupportedLanguages.Default,
            ["localeVersion"] = I18nCatalog.Version,
            ["locales"] = SupportedLanguages.Items
                .Select(item => new { code = item.Code, label = item.Label, flag = item.Flag })
                .ToArray()
        };

        var content = $"window.__LUBAN__ = {AgentApiJson.Serialize(config)};\n";
        try
        {
            File.WriteAllText(Path.Combine(root, "runtime-config.js"), content, new UTF8Encoding(false));
        }
        catch (Exception ex) when (ex is UnauthorizedAccessException or IOException)
        {
            throw new InvalidOperationException(
                $"安装目录不可写：{root}\n"
                + "宿主启动时要在 wwwroot 下生成 runtime-config.js。"
                + "macOS 重跑 sudo ./install.sh；Linux 执行 sudo chown -R luban-agent:luban-agent /opt/luban-agent。\n"
                + $"原始错误：{ex.Message}",
                ex);
        }
    }
}