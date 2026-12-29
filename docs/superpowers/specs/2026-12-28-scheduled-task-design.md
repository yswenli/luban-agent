# 定时任务设计（入口 · 两类触发 · 对话创建 · 每次新建会话 · 无人值守执行）

- 日期：2026-12-28
- 状态：设计定稿，待实施计划与 TDD 落码
- 视觉稿：`docs/superpowers/specs/2026-12-28-scheduled-task-ui-mockup.html`（方案 C 调整版 v3，含「调整说明与落地要点」）；首轮三方案见 `docs/superpowers/specs/2026-12-28-scheduled-task-ui-options.html`
- 上游设计依据：无（无 PRD；本文基于当前工作区代码核对，并承接前 3 轮已确认的产品口径）

## 1. 背景与意图

产品已有「智能体」管理（`pages/Agents.tsx`，见 `2026-12-13-agent-management-design.md`）与二栏整页骨架，但没有「按时间无人值守跑一轮对话」的能力。本次在左侧栏「知识库」入口之上新增「定时任务」，进入一个与智能体页同形的二栏页：

- 左栏：任务列表 + 搜索 + 「新建定时任务」/「对话创建」+ 行内启停开关 + 常显删除图标。
- 右栏上：任务详情（名称 / 状态 / 关联智能体 / 工作目录 / 下次执行 / 触发规则 / 执行策略 / 执行指令）。
- 右栏下：执行情况时间线（成功 / 失败 / 跳过 / 运行中，含耗时、Token、摘要、会话入口）。

已确认的产品口径（前 3 轮对话，均已在视觉稿落定）：

1. 入口图标用闹钟；方案 C 结构（左栏列表 + 右栏详情/执行情况）。
2. **不设时区**：所有时间按 `LubanAgentWebHost` 所在服务器时区解释与计算，界面只展示只读提示「按服务器时区（UTC±HH）」；不设 `Timezone` 列。
3. **触发规则两类**：`Cron`（5 段表达式，带预设下拉）/ `Once`（指定日期时间，执行一次后自动停用并标记「已完成」）。
4. **对话创建**：预填模板「我想要创建一个自动化任务。/ 任务内容是：/ 执行时间是：」，AI 解析回填可编辑配置卡，确认后落库；「+」追加「补充说明：」。
5. **每次任务新建会话**（默认开启；关闭则复用上一次的会话继续对话）；表单与顶配卡均可勾选。
6. 运行期三条规则：① 调度会话用 `ai_session.ScheduleTaskId` 打标并从普通会话列表过滤；② 工具确认全放行（`ToolPermissionMode.BypassPermissions`）；③ 进程离线错过的窗口合并补跑一次（Cron），一次性任务 `RunAt` 已过且未执行则启动后补跑一次并记录。
7. 同一任务上一次未结束时本次自动跳过；执行中再点「立即执行」给冲突提示。
8. 删除任务：执行记录一并隐藏，已创建的会话保留。

## 2. 现状核对（实现必须遵守的既有约束）

以下锚点均为当前工作区实际核对结果。

- **整页三栏骨架与先例（定时任务页必须同构，含两条可拖拽接缝）**：`web/src/pages/Agents.tsx:540` 起 `<div class="home-body agents-page">` 四段：`:542 <ProjectSidebar />` → `:543-545 <Show when={!narrow() && !sidebarCollapsed()}><SideResizer label={…} /></Show>`（**项目栏接缝**，不传 `target`，用 `SideResizer` 内置默认目标 `sidebarTarget`，即 `lib/sidebar.ts`） → `:547-686 <Show when={!narrow() || !hasPane()}><aside class="home-side agents-side" classList={{ collapsed: collapsed() }} style={narrow() || collapsed() ? undefined : { 'flex-basis': `${agentPanelWidth()}px` }}>`（`.side-head` 内 `!narrow()` 显示 `button.icon-btn.side-toggle`，`onClick={() => toggleAgentPanelCollapsed()}`，`aria-expanded={!collapsed()}`） → `:692-694 <Show when={!narrow() && !collapsed()}><SideResizer label={…} target={agentPanelTarget} /></Show>`（**列表栏接缝**） → `:696 <Show when={!narrow() || hasPane()}><div class="home-main agents-main">`。逻辑：`:194 const narrow = useNarrowViewport()`（`lib/sidebar.ts:169` 导出，`matchMedia('(max-width: 760px)')`）、`:214 const collapsed = () => agentPanelCollapsed() && !narrow()`、`:217 createEffect(() => syncAgentPanelWidth())`、`:225 const hasPane = () => creating() || !!selectedId()`。窄屏只渲染一栏（列表 / 详情两态）。列表栏宽度/收起态在 `web/src/lib/agentPanel.ts`（`AGENT_PANEL_MIN_WIDTH=240`、`DEFAULT=300`、`MAX_RATIO=0.45`、`COLLAPSED_SIDE_WIDTH=56`、`DETAIL_MIN_WIDTH=560`、localStorage 键 `luban.web.agentPanelWidth / luban.web.agentPanelCollapsed`、模块级 `preferredWidth`、`syncAgentPanelWidth()`、`window.addEventListener('resize', …)` + `import.meta.hot?.dispose`、`agentPanelTarget: ResizeTarget` 8 字段）；接缝组件 `components/SideResizer.tsx:47`（`props: { label?; target?; invert? }`，pointer capture 拖拽、`ArrowLeft/Right` ±16、`Home` 重置、双击 `reset()`）。新页照抄形状，状态与 localStorage 键独立（`lib/schedulePanel.ts`）。
- **三栏样式与窄屏规则**：`styles.css:11488` 起 `/* ── Agent 管理页 ─── */`；`.agents-page .agents-side { background: var(--surface) }`（`:11494`）、`.agents-new`（`:11497`，`width: calc(100% - 10px); margin: 0 2px 8px 8px; justify-content: center; height: 36px; flex: 0 0 auto`）、`.agents-tree`（`:11508` 起，`flex: 1 1 auto; min-height: 120px; overflow-y: auto; overscroll-behavior: contain`）；收起态 `styles.css:1352` `.home-side.collapsed` 段；窄屏 `@media (max-width: 760px)` `styles.css:12257` 起：`.agents-page .agents-side { flex: 1 1 auto; min-height: 0; padding: 12px 14px 10px; overflow-y: auto }`（`:12260`）、`.agents-page .home-main { padding: 0 14px }`（`:12267`）、`.agents-page .agents-tree { min-height: 0 }`（`:12271`）、`.agents-new { width: 100%; margin: 0 0 8px }`（`:12298`）。
- **路由**：hash 路由集中解析在 `web/src/lib/router.ts`。`Route` 联合类型 `:5-13`、`parseHash` `:20` 起、`openSessions` `:101`、`openWiki` `:109`、`openLogs` `:118`、`openAgents` `:135`、`agentHash` `:127`、`closeOverlay` `:184`（`chat/wiki/agents/logs` 分支，其余回首页）。SAEA.MVC 无 SPA 回退，路由必须在 hash 里。
- **页面挂载**：`web/src/App.tsx:131` 的 `view` memo（`plugins` 浮层回落 `lastView`）；`:173-194` 的 `<Switch>`（`profileTab / showWiki / logs / agents / pluginRoute / activeSessionId`，否则落 `SessionListPage`）。`lib/documentTitle.ts:26-35` 按视图切标签页标题，否则回落 `APP_TITLE`。
- **侧栏入口**：`web/src/components/ProjectSidebar.tsx:618` `<div class="side-links">`，顺序为 智能体(`:619-627`) → 知识库(`:628-631`) → 插件(`:632-635`) → 插件自带页(`:637-659`)。「定时任务」插在「知识库」之前。
- **图标注册表**：`web/src/components/Icons.tsx` 的 `paths` 无 `alarm`；已有 `panel-left:158`、`sparkles:344`、`arrow-up:33`、`plus`、`trash`、`pencil`、`play`、`search`、`check`、`close`；`IconName` `:520`（`keyof typeof paths | string`）、`Icon` `:522`。
- **草稿视图先例**：`web/src/pages/agents/AgentDraftView.tsx`（消息流 + 配置卡 + 输入坞）；样式 `styles.css:12104` `.agents-draft-scroll`、`:12132` `.agents-bubble`、`:12165` `.agents-draft-foot`、`:12176` `.agents-composer`；前端 API 封装 `web/src/lib/agents.ts`（`startAgentDraft` / `chatAgentDraft`（`{ timeoutMs: 0 }`）/ `finishAgentDraft`）。
- **后端控制器模式**：`LubanAgentWebHost/Controllers/*.cs` 由 SAEA 用 `Activator.CreateInstance` 创建（不能构造注入），控制器只透传；业务静态类用 `WebApi.RunGuardedAsync` / `TryReadPayload<T>` / `OkJson` / `FailJson` / `L` / `Query`，入口取 `WebApi.UserId` 与 `WebApi.Runtime`（`WebApi.cs:63/71/156/181/248/291/315/328/338/343`）。服务经 `WebApi.Runtime.CreateRequestScope(userId)` 解析 scoped 服务（`AgentWebRuntime.cs:138`）。
- **`/agent/*` 路由命名**：控制器方法名即 action，前端 `lib/agents.ts` 调 `/agent/list`、`/agent/save`、`/agent/startDraft`、`/agent/chatDraft` 等 → 本次对应 `/schedule/list`、`/schedule/detail`、`/schedule/save`、`/schedule/parse`、`/schedule/delete`、`/schedule/toggle`、`/schedule/runNow`、`/schedule/runs`。
- **草稿对话的服务端模型调用**：`WebAgentDraftService.cs:143` `WebAgentDraftModel : IAgentDraftModel` 经 `IAuxChatInvoker.InvokeAsync(AuxRequest{ Purpose, Messages, Attribution = new AuxAttribution(UserId) })`；失败按 `AuxFailureKind` 映射为 503 / 504 文案（`MissingSelection/NoModelSelected/Disabled → 未选择模型`；`MissingRouter/ModelUnavailable → 当前模型不可用`；`Timeout → 超时`）。`AuxRequest`/`AuxFailureKind`/`AuxInvocationResult` 见 `LubanAgentCore/Auxiliary/AuxModels.cs:102/146/180`；`AuxUsagePurposes` 常量在 `LubanAgentCore/Entities/DbAuxUsage.cs:22-44`；默认任务表在 `LubanAgentCore/Auxiliary/AuxiliaryOptions.cs`（`GetDefaultTask` 的 `AgentDraft` 分支 `:159`、`known` 数组 `:182-188`）。**新增用途必须同时加：常量、`GetDefaultTask` 分支、`known` 数组**。
- **草稿 JSON 解析先例**：`LubanAgentCore/Services/Agents/AgentDraftParser.cs`（纯静态 `Parse` `:45`，`ReadRootObject` 依次尝试去代码围栏 / 原文 / 首 `{` 到末 `}`；解析失败**不抛异常**，降级为纯文本 + 旧草稿 + `warnings`；长度常量 `MaxNameLength = 64` `:30` 等）。
- **运行期建会话**：`WebAgentManagementService.StartSessionAsync` `:376` 的完整口径：取 Agent → `AgentSessionStartPlan.ResolveAsync` → `ISessionManager.CreateSessionAsync(agent.Name, plan.WorkspaceId)` → `SessionRepository.SetAgentIdAsync` → 作者且 Agent 有 `Provider/ModelName` 时 `SessionRepository.UpdateModelAsync`。`AgentSessionTarget.cs` 错误码 `workspace_required / workspace_llm_wiki / workspace_not_found`；LlmWiki 工作区被拒。
- **会话归属与模型解析**：`SessionModelSelection.cs:60` 的 `ResolveQualifiedModelNameAsync(sessionId)` 先读会话级 `Provider/ModelName`，缺/供应商失效回退全局 `SelectedModel`；`AgentHost.RunStreamingCoreAsync`（`luban-framework/LuBan.AIAgent/Hosting/AgentHost.cs:135`）解析不出模型抛 `InvalidOperationException("未选择模型")`。
- **进程内流式消费先例**：`LubanAgentWebHost/Services/Init/SessionGateway.cs:85` `SendAsync`：`CreateRequestScope` → `IAgentHost.RunStreamingAsync(new AgentRunRequest{ Input, SessionId, EnableTools = true, PermissionMode = Default }, ct)` → `AgentEventProtocol.ToFrame(evt)` → 折叠回执（`SessionReceiptAccumulator` `:384`：取 `session/done/text.delta/error/tool.failed/tool.denied`）；**:176** `ConfirmAsync` 走 `IToolConfirmationBroker`。
- **轮次中心 `AgentRunHub`**（`LubanAgentCore/Hosting/AgentRunHub.cs`）：`StartAsync(userId, sessionId, body)` `:94` 会抢占同会话旧轮次（`MarkInterrupted(Preempted)` + 取消 + 等 `PreemptTimeout=10s`），随后在后台执行 body，`finally` 里 `PersistInterruptedAsync` → `handle.Finish`，**立即返回 handle**；`Find:264` / `IsRunning:271` / `ListActive:276` / `IsAnyRunning:293` / `Cancel:315`。`AgentRunHandle`：`Token:260`、`RunMetrics:284`、`IsCompleted:413`、`Host`（作用域服务）、`Subscribe:918`；**`Completion` 是 `internal`（`:479`），WebHost 不能 await 完成**。`WebAgentService.ChatAsync:288` 在 body 内用 `handle.Host.Services` 取 scoped 服务、`IPendingUserMessageStore.SaveUserMessageOnSendAsync` 落库用户消息，轮次收尾由框架落库助手消息。
- **工具确认全放行**：`luban-framework/LuBan.AIAgent/Abstractions/ToolConfirmationService.cs:39` `BypassPermissions = 3`，评估 `switch` `:830` 直接 `Allowed`；但**子智能体作用域的硬约束（禁工具 / 越界路径）在模式分发之前执行**。`WebAgentService.ChatAsync` 的「bypass 仅管理员」校验只在该 HTTP 路径；进程内执行直接置 `PermissionMode` 不受限。`AgentRunRequest.PermissionMode` 默认 `Default`。
- **提问工具无人应答**：`AgentHost.cs:353` 当 `request.AskUserHandlerAsync == null` 时会注册 `questionBroker.Register` 并 `WaitAsync`（等用户，最长按 broker 超时）。无人值守场景必须显式给回调。
- **计量（两个同名类，勿混）**：产品侧 `LubanAgentCore/Infrastructure/TurnMetrics.cs`（`sealed class`，`:46`，含 `MeasuredRequests:64`、`TotalTokens:91`、`Reset():174`）由 `AgentRunHandle.RunMetrics` 持有（`LubanAgentCore/Hosting/AgentRunHandle.cs:284`），外层 `TokenBudgetScope.Enter(..., handle.RunMetrics, handle.BreakForRunLimit)`（`AgentRunHub.cs:183-190`）使其**覆盖主智能体 + 子智能体全部 turn**，`TurnMetricsChatClient.Observe` 同时写它；框架侧 `luban-framework/LuBan.AIAgent/Hosting/TurnMetrics.cs` 由 `AgentHost` 每回合 `BeginTurn()` 重置（`AgentHost.cs:621/779`），**按 turn 清空、不能用作本轮累计**。定时任务取 **`handle.RunMetrics.TotalTokens`**，用 `MeasuredRequests > 0` 判有数据；`BeginAutoContinue` 里会 `RunMetrics.Reset()`（`AgentRunHandle.cs:363`），跨续跑尝试需在外层闭包累加（见 §5.4）。
- **事件类型**：`AgentStreamEvent` 子类型 `TextDeltaEvent:49` / `ToolCallFailedEvent:74` / `ErrorEvent:85` 等（`LuBan.AIAgent/Hosting/AgentStreamEvent.cs`）。
- **提示词拼装**：`LubanAgentCore/Services/Agents/AgentPromptComposer.cs:38` `Compose(userSystem, petSection, todoDirective, agentName, agentDefinition, allowAgent)`；顺序 基础人设 → Agent 角色块 → 桌宠 → 待办收尾；全空返回 null（沿用 Profile 人设）。
- **会话仓储**：`SessionRepository`（`LubanAgentCore/Repositories/SessionRepository.cs`）：`GetBySessionIdAsync:101`、`GetUserSessionsAsync:174`（`UserId==… && !IsDelete`）、`GetUserSessionPageAsync:189`（排除知识库工作区、分页）、`UpdateModelAsync:357`、`SetAgentIdAsync:375`（`UpdateAsync(s => new DbSession { AgentId = value }, …)` 写法）、`SoftDeleteAsync:432`、`GetByWorkspaceAsync:521`、`GetLatestSessionAsync:536`、`GetUsageSessionsAsync:721`。**`ISessionManager` 无 `ScheduleTaskId` 相关方法**，打标只能走 `SessionRepository`。
- **会话查询的消费点（过滤影响面）**：
  - `SessionManager.GetUserSessionsAsync:112` → `SessionRepository.GetUserSessionsAsync`（框架接口 `ISessionManager.GetUserSessionsAsync()` 无参数）。
  - `WebSessionService.cs:44 ListAsync`（用 `ISessionManager`）、`:71 ListDetailedAsync`（用 `SessionRepository`）、`:91 ListPageAsync`、`:130 ListByWorkspaceAsync`（`ISessionWorkspaceQuery.GetByWorkspaceAsync`）、`:148 PreviewsAsync`（owned 校验用 `ISessionManager`）、`:183 GetAsync`。
  - `WebSessionSearchService.cs:130`（用 `SessionRepository.GetUserSessionsAsync`）。
  - `WebSessionResolver.cs:124 / :137`（「最近会话」兜底，用 `ISessionManager`）。
  - `WebWorkspaceCacheService.cs:138`（全量清理的会话集合与运行守卫）、`:147`（单工作区 `GetByWorkspaceAsync`）、`:255`（附件引用扫描，**清理缓存以它为 keep 集合，漏会话会被误删附件**）。
  - `ChatSessionService.cs:56/60`（CLI 端 `-list`）。
  - `WebSessionService.cs:769/894`（`GetUsageSessionsAsync`，用量总览）、`:1316-1318`（清空会话的运行守卫）。
  - 前端侧栏在 `stores/app.ts:150 refreshSessions` → `:154 GET /session/listDetailed`；`pages/Chat.tsx:890` 的 `session` memo 只在 `sessions()` 里找，找不到时仅对草稿会话兜底。
- **实体与建表**：`[SugarTable("ai_xxx")] class DbX : EntityBase`（`EntityBase` 自带 `CreateTime/UpdateTime/…/IsDelete` 与 `IDeletedFilter`）；`AgentRepository<T> : BaseRepository<T>`（`LubanAgentCore/Repositories/AgentRepository.cs:38`，`Context => LuBanOrm.GetIsolatedClient<TEntity>(_tenantId)`）；`DatabaseInitializer.Initialize` `:55` 的调用序列：`EnsureSessionMessageColumns:68` → `EnsureSessionColumns:69` → … → `EnsureAgentTables:81` → …；`EnsureSessionColumns` 内 `EnsureColumn(..., nameof(DbSession.AgentId), "TEXT NULL")` 在 `:252`；`EnsureAgentTables` 在 `:601`（`new ManagedAgentRepository().Context.CodeFirst.InitTables<DbAgent, DbAgentDraft>()`）。
- **DI 注册**：`LubanAgentCore/Hosting/AgentHostBuilder.cs:91-108` 仓储 `AddSingleton`（`SessionRepository` / `ManagedAgentRepository` / …）；`:149-150` `ISessionAutoNamer` / `AgentHost` 为 `AddScoped`；`:163-168` 辅助调用（`AuxiliaryOptionsLoader.Load`、`IAuxChatInvoker`）；`:264` `IAgentWorkspaceResolver`；`:283` `IWorkspaceManagementService`。
- **宿主生命周期**：`Program.cs:306 runtime = AgentWebRuntime.Create(host, settings)`；`:415 RunCommandLoopAsync(shutdown)`；`:443 await runtime.DisposeAsync()`（`AgentWebRuntime.cs` 内先 `_shutdown.Cancel()` → `Runs.DisposeAsync()` → `_host.DisposeAsync()`）；`ShutdownToken`（`AgentWebRuntime.cs:99`）。接入后台服务只能在 `:306` 之后、且必须在 `runtime.DisposeAsync()` 前停止。
- **Cron 库**：`luban-framework/LuBan.Service/LuBan.Service.csproj:32` 引 `Cronos 0.13.0`；但 `LubanAgentCore` / `LubanAgentWebHost` 的依赖闭包内**没有** Cronos（`LuBan.AIAgent.csproj` 只引 `LuBan.Common/DI/Threading`），必须显式加 `PackageReference`。注意：框架 `BaseBackgroundService` 用 `CronFormat.IncludeSeconds`，本功能按 5 段 `CronFormat.Standard`。
- **多语言**：`LubanAgentWebHost/I18n/locales/` 共 14 个 json（az/en/es/id/it/ja/ko/pl/pt/ru/th/tr/zh-CN/zh-TW），`zh-CN.json` 为键源（`{ "locale", "messages" }`）；`I18n/tools/gen-keys.mjs` 生成 `web/src/i18n/keys.generated.ts`；`I18n/tools/apply-err-messages.mjs` 校验**源码里每个中文 `FailJson` 字面量都必须在 `I18n/tools/err-messages.mjs` 有同名条目、且 zh-CN 文案全局唯一**；`web/package.json` 的 `i18n:check` = 两者 `--check`。
- **前端单测**：`node --experimental-strip-types --test`，脚本 `web/package.json:12` 显式列出 6 个测试文件，新增文件必须追加进该脚本。
- **测试工程**：`LubanAgent.Tests`（MSTest，`[TestClass]/[TestMethod]`，`Assert.ThrowsExactlyAsync<T>`，内存假件先例 `AgentManagementServiceUnitTest.cs` / `AgentDraftServiceUnitTest.cs` / `AgentDraftParserUnitTest.cs` / `AgentRunHubUnitTest.cs`）。

## 3. 目标 / 非目标 / 反目标

### 目标

1. 定时任务的增删改查、启停、立即执行、执行记录时间线。
2. 两类触发：5 段 Cron（按服务器时区）与一次性 `RunAt`；一次性执行后自动停用并标记「已完成」，改期后可重新排期。
3. 进程内调度器：周期扫描 → 到期触发 → 无人值守跑一轮对话 → 写终态记录。
4. 每任务可选「每次任务新建会话」或复用上次会话；调度会话从普通会话列表隐藏、只在执行情况里进入。
5. 对话创建：一句话/模板输入 → 模型解析成结构化草稿 → 回填可改配置卡 → 与表单同一保存接口落库。
6. 离线补跑（Cron 合并一次；Once 一次并注明补跑）与重叠跳过。

### 非目标（v1 明确不做）

- 不做时区选择、不做跨时区换算；不设 `Timezone` 列。
- 不做任务级工具白名单 / 权限配置（固定 `BypassPermissions`）；`OverlapPolicy`、`ToolPolicy` 列落库但 v1 只接受唯一取值，表单不暴露。
- 不做任务依赖、链式任务、并发上限、重试退避、执行队列持久化（run 记录就是审计）。
- 不做流式对话创建（`/schedule/parse` 一次性返回，照 `/agent/chatDraft`）；不做对话式修改已有任务（编辑走表单弹窗）。
- 不做多实例分布式调度（单进程单调度器，见 §6 风险）。
- 不做 CLI / Codex 端的定时任务管理界面；不做通知推送（站内/邮件/IM）。
- 不把定时任务的会话放进「全部会话」页或会话搜索。

### 反目标（做出来就算失败）

- 定时任务触发时弹确认框、等人点允许，或卡在 `AskUserQuestion` 等人回答。
- 调度会话污染普通会话列表 / 会话搜索 / 侧栏统计。
- 同一任务并发跑两份，或一次停机后把 N 个错过的 Cron 窗口补跑 N 次。
- 一次性任务跑完后反复触发，或永远卡在「已启用·已过期」。
- 时间按浏览器时区解释，与服务器计算的下次执行时间不一致。

## 4. 方案取舍

### 4.1 一轮执行走哪条通路（选定：A 走轮次中心 `Runs`）

| | A 走 `Runtime.Runs.StartAsync`（选中） | B 调度器自建 scope 直连 `IAgentHost.RunStreamingAsync` |
|---|---|---|
| 与用户会话并发写库 | 由轮次中心抢占/等待，单写者 | 绕过抢占；若复用会话用户正在聊，两条轮次争同一 `SessionRuntime` |
| 中断落库（未完成轮次补写） | 自动（`PersistInterruptedAsync`） | 需自己复刻 |
| 超时取消 | body 内 linked CTS 即可，路径与用户取消同源 | 同样可做，但与 `/agent/cancel` 不互通 |
| 侧栏/活跃状态 | `/agent/activeList` 会含调度轮次（前端按 `sessions()` 过滤，调度会话不在列表，无害） | 不出现 |
| 复用会话时用户可停止 | 会话页可见「运行中」且可停 | 看不见也停不了 |
| 改动量 | 只是把 `WebAgentService` 轮次体位换成「无 UI 消费」 | 需自建 scope 生命周期与取消语义 |

选 A 的理由：无人值守轮次与用户轮次写同一张 `ai_session_message`，让它们都经过同一个轮次中心，才能保证「同会话不并发写、中断可恢复、能取消」三条语义不出现第二套实现。代价是「复用会话时若用户正在聊，调度轮次会抢占用户这一轮」——在 `Cheap` 位置先判 `Runs.IsRunning(userId, sessionId)`，运行中记 `Skipped`（§5.4 步骤 3）。

### 4.2 对话创建怎么落（选定：A 无状态单轮 + 前端带历史）

| | A 无状态 `/schedule/parse`（选中） | B 新建 `ai_schedule_draft` 草稿表（照 `ai_agent_draft`） |
|---|---|---|
| 多轮上下文 | 前端把前几轮 `history` + 当前配置卡一起回传 | 服务端存消息与草稿 |
| 刷新页面 | 对话与配置卡清空，需重开 | 可续聊，按天过期清理 |
| 新表/清理/仓储 | 无 | 1 张表 + 仓储 + 过期清理 + 仓储注册 |
| 与任务落库 | 创建仍走 `/schedule/save`，`parse` 不写任务表 | 同 |

选 A：定时任务的配置字段少（名称 / 智能体 / 工作目录 / 触发规则 / 指令 / 会话方式），一轮或两轮即可填完，草稿不需要跨会话续聊。请求体带 `history`（最多 10 条、每条截断 2000 字）与 `previous` 即可支持「补充说明」多轮。代价是刷新即丢对话（配置卡本身也不落库），已在视觉稿的交互流里体现（返回列表即放弃）。

### 4.3 调度器放哪、Cron 怎么算（选定：A 核心纯函数 + 宿主后台单例）

| | A 纯函数放核心、循环放宿主（选中） | B 全部放 `LubanAgentCore` 并有独立后台服务 |
|---|---|---|
| 依赖 | 核心引 `Cronos` 0.13.0；循环在宿主读 `WebApi.Runtime` | 核心需引宿主运行时抽象，层级倒挂 |
| 可测性 | `ScheduleClock`（`ComputeNext` / `IsDue` / `KindOf`）纯函数直接单测，不碰 DB 与模型 | 需造一整套宿主假件 |
| 生命周期 | 在 `Program.cs:306` 后 `new ScheduleRunner(runtime, …)` + `Start(shutdown)`；`shutdown` 先取消循环并等在跑轮次收尾，再 `runtime.DisposeAsync()` | 需 `IHostedService` 接入现有 DI（框架侧未用该模式） |

选 A：现有 `Program.cs` 是手工编排启停（`RunCommandLoopAsync` + `finally` 里 `application.Stop()` → `runtime.DisposeAsync()`），没有 `IHostedService`；把 runner 接在 `:306` 之后并在 `finally` 里 `application?.Stop()` **之前** `await runner.StopAsync()`，是改动最小且顺序可控的做法。

### 4.4 会话过滤放在哪（选定：B 查询加可选参数，逐个调用点显式开过滤）

| | A 直接改 `GetUserSessionsAsync(userId)` 本体过滤 | B `includeScheduled = true` 可选参数，列表类调用点传 `false`（选中） |
|---|---|---|
| 改动面 | 一处 | 5–6 处调用点改参数 |
| 附件引用扫描（`WebWorkspaceCacheService:255`） | 会被过滤 → 调度会话附件不计入引用 → **缓存清理误删仍在用的附件** | 保持全量，不受影响 |
| 用量总览（`GetUsageSessionsAsync`） | 不受（未用该方法） | 不受 |
| CLI 列表（`ChatSessionService`）/ 清空守卫 | 行为被静默改变 | 不变 |

选 B：`GetUserSessionsAsync` 同时是「列表展示」与「内部引用/守卫集合」的共用查询，直接在方法内过滤会把「看不见」错误地变成「不算引用」。用可选参数、只在展示与搜索类调用点显式传 `false`，风险可控且可逐点评审。

## 5. 已定设计

### 5.1 数据模型

新增实体放 `LubanAgentCore/Entities/`，写法照 `DbAgent`（`[SugarTable]`、`UniqueGroupNameList`、`ColumnDescription`、`ColumnDataType = "text"`）：

`DbScheduleTask`（表 `ai_schedule_task`，`[SugarTable("ai_schedule_task", "定时任务")]`）

| 字段 | 类型 | 说明 |
|---|---|---|
| `TaskId` | string(64) | GUID，唯一（`UniqueGroupNameList = new[] { "schedule_task_id_unique" }`） |
| `UserId` | string(64) | 归属用户 |
| `Name` | string(64) | 任务名（必填；不要求唯一，允许同名） |
| `AgentId` | string(64) | 关联的智能体（个人私有，作者本人） |
| `WorkspaceId` | string(64) | 工作目录标识（必为非 LlmWiki 工作区） |
| `Prompt` | text | 执行指令 |
| `TriggerType` | string(16) | `Cron` / `Once` |
| `Cron` | string(64) null | 5 段表达式；`TriggerType=Cron` 时非空 |
| `RunAt` | DateTime? | 一次性执行时间（服务器本地时间）；`TriggerType=Once` 时非空 |
| `Enabled` | bool | 是否启用；默认 true |
| `Completed` | bool | 一次性任务已执行过（终态）；Cron 恒 false |
| `NewSessionEachRun` | bool | 每次任务新建会话；默认 true |
| `OverlapPolicy` | string(16) | v1 固定 `skip` |
| `TimeoutMinutes` | int | 单次执行超时（分钟），默认 30，范围 1–1440 |
| `ToolPolicy` | string(32) | v1 固定 `BypassPermissions` |
| `NextRunAt` | DateTime? | 下次应执行时刻（服务器本地时间）；停用时 null |
| `LastRunAt` | DateTime? | 最近一次触发（开始执行）时刻 |
| `LastRunStatus` | string(16) null | 最近一次执行终态：`Success` / `Failed` / `Skipped` |
| `LastRunId` | string(64) null | 最近一次 run 标识 |

`DbScheduleRun`（表 `ai_schedule_run`）

| 字段 | 类型 | 说明 |
|---|---|---|
| `RunId` | string(64) | GUID，唯一（`schedule_run_id_unique`） |
| `TaskId` | string(64) | 所属任务 |
| `UserId` | string(64) | 归属用户（冗余，列表按用户过滤） |
| `SessionId` | string(64) null | 本次使用的会话（已确定后才写；用于「打开会话」与复用会话查找） |
| `TriggerKind` | string(16) | `Scheduled`（计划）/ `Manual`（手动立即执行）/ `CatchUp`（补跑） |
| `Status` | string(16) | `Running` / `Success` / `Failed` / `Skipped` |
| `StartedAt` | DateTime | 开始时刻 |
| `EndedAt` | DateTime? | 终态时刻 |
| `DurationMs` | int? | 耗时毫秒 |
| `TotalTokens` | int | 本轮 `handle.RunMetrics.TotalTokens`（产品类 `Infrastructure.TurnMetrics`，`MeasuredRequests == 0` 时 0；跨自动续跑累加，见 §5.4） |
| `Summary` | text null | 助手正文摘要（`TextDeltaEvent` 拼接，截断 1000 字） |
| `Error` | text null | 失败原因（截断 1000 字） |

会话表新增列：`DbSession.ScheduleTaskId`（string(64), null；照 `DbSession.cs:104` 的 `AgentId` 写法）。语义：**非空 = 由定时任务创建或复用，普通会话列表隐藏**。**空串哨兵**：与 `AgentId` 一致（`SessionRepository.SetAgentIdAsync:375-381` 注释：「不写 NULL：显式 SET NULL 依赖 ORM 对 null 列的处理，空串哨兵能保证「清除关联」真的落库；读取侧用 `IsNullOrEmpty` 判断」）——**写入统一 `taskId ?? string.Empty`，「取消关联」写 `""` 而不是 NULL；读取/过滤统一 `string.IsNullOrEmpty(s.ScheduleTaskId)` 或 `s.ScheduleTaskId == ""`**，全篇不再出现 `== null` 判定。旧库补列默认 NULL，`IsNullOrEmpty` 对 NULL 与 `""` 都判为空 → 旧会话照常出现在普通列表。

不设的列与理由：
- 不设 `Timezone`：按服务器本地时间（`TimeZoneInfo.Local`）存取，见 §5.3。
- 不建 `ai_schedule_task(TaskId)` 以外的索引：列表按 `UserId` 取，数据量在百级；沿用现有查询加 `Where` 即可。
- 软删沿用 `EntityBase.IsDelete`（`IDeletedFilter` 自动排除）；删除时 run 也软删。

建表与补列（`LubanAgentCore/Infrastructure/DatabaseInitializer.cs`）：
- `Initialize()` 在 `EnsureAgentTables()`（`:81`）之后加 `EnsureScheduleTables();`。
- `EnsureScheduleTables()`：`new ScheduleTaskRepository().Context.CodeFirst.InitTables<DbScheduleTask, DbScheduleRun>();`（照 `EnsureAgentTables:601` 的 try/catch + `Logger.Error`）。
- `EnsureSessionColumns()`（`:237`，`EnsureColumn` 调用块 `:250-255` 内）追加一行 `EnsureColumn(context, table, existing, names, nameof(DbSession.ScheduleTaskId), "TEXT NULL");`。旧库在超过阈值跳过 CodeFirst 时由这里幂等补齐。

仓储（`LubanAgentCore/Repositories/`）：
- `ScheduleTaskRepository : AgentRepository<DbScheduleTask>`：`GetAsync(taskId)`、`ListByUserAsync(userId)`、`UpdateColumnsAsync(...)` 等。
- `ScheduleRunRepository : AgentRepository<DbScheduleRun>`：`GetAsync(runId)`、`ListByTaskAsync(taskId, userId)`、`GetLatestWithSessionAsync(taskId, userId)`（按 `StartedAt` 倒序、`SessionId != null`、终态非 `Skipped`）、`HasRunningAsync(taskId)`、`SoftDeleteByTaskAsync(taskId, userId)`。
- `SessionRepository` 新增：`SetScheduleTaskIdAsync(sessionId, userId, taskId)`——**照 `SetAgentIdAsync:375` 的写法**：`var value = taskId ?? string.Empty;` 再 `UpdateAsync(s => new DbSession { ScheduleTaskId = value }, s => s.SessionId == sessionId && s.UserId == userId && !s.IsDelete)`（清空传 `null` → 落库 `""`）；`ClearScheduleTaskIdByTaskAsync(userId, taskId)`——`UpdateAsync(s => new DbSession { ScheduleTaskId = string.Empty }, s => s.UserId == userId && s.ScheduleTaskId == taskId && !s.IsDelete)`，删除任务时让会话回归普通列表（见 §5.4）。
- `SessionRepository.GetUserSessionsAsync(string userId, bool includeScheduled = true)`、`GetUserSessionPageAsync(userId, page, pageSize, excludedWorkspaceIds, bool includeScheduled = true)`、`GetByWorkspaceAsync(workspaceId, userId, bool includeScheduled = true)`：`includeScheduled == false` 时加 **`string.IsNullOrEmpty(s.ScheduleTaskId)`**（SqlSugar 翻成 `IS NULL OR = ''`，同时兼容旧库补列的 NULL 与哨兵空串）。**`ISessionWorkspaceQuery` 接口不动**（有 HTTP 实现与 3 个测试假件），工作区列表改由调用点直调 `SessionRepository.GetByWorkspaceAsync`（见 §5.5）。

DI：`AgentHostBuilder.cs` 的仓储 `AddSingleton` 区（`:91-108`）加 `ScheduleTaskRepository` / `ScheduleRunRepository`；`AddScoped` 区加 `ScheduleService`（若服务放核心，见 §5.2）。

### 5.2 后端接口

新增 `LubanAgentWebHost/Controllers/ScheduleController.cs`（只透传）。业务分两层：
- `LubanAgentCore/Services/Schedules/ScheduleService.cs`（scoped，核心：校验、保存、启停、删除、查询、到期扫描的事务性读写）；
- `LubanAgentCore/Services/Schedules/ScheduleClock.cs`（纯静态时间函数，无 IO，见 §5.3）；
- `LubanAgentCore/Services/Schedules/SchedulePlanner.cs`（纯静态调度计划：`Plan(due, active, now, interval)`，见 §7 第 6 条）；
- `LubanAgentCore/Services/Schedules/ScheduleParser.cs`（纯静态 JSON 解析，照 `AgentDraftParser`）；
- `LubanAgentCore/Services/Schedules/SchedulePrompt.cs`（对话创建的系统提示词，见 §5.6）；
- `LubanAgentWebHost/Services/WebScheduleService.cs`（HTTP 编排：`RunGuardedAsync` + 错误码映射 + `CreateRequestScope`）；
- `LubanAgentWebHost/Services/WebScheduleDraftModel.cs`（`IScheduleDraftModel` 实现，走 `IAuxChatInvoker`，照 `WebAgentDraftModel`）；
- `LubanAgentWebHost/Services/ScheduleExecutor.cs`（一轮执行，见 §5.4）；
- `LubanAgentWebHost/Services/ScheduleRunner.cs`（后台循环，见 §5.3）；
- `LubanAgentWebHost/Models/ScheduleModels.cs`（请求/响应 DTO）。

| 方法 | 路径 | 请求 | 响应 |
|---|---|---|---|
| GET | `/schedule/list` | — | `{ items: ScheduleTaskSummary[], serverUtcOffsetMinutes: int }`；`items` 按「未完成优先、启用优先、下次执行升序（null 最后）、创建时间倒序」 |
| GET | `/schedule/detail?taskId=` | — | `ScheduleTaskDetail`（含 `prompt`、`cron`、`runAt`、策略、`nextRunAt`、`agentName`、`workspaceName`）；找不到或非本人 404 |
| POST | `/schedule/save` | `ScheduleSaveRequest{ taskId?, name, agentId, workspaceId, triggerType, cron?, runAt?, prompt, enabled, newSessionEachRun, timeoutMinutes? }` | `{ taskId }` |
| POST | `/schedule/delete` | `{ taskId }` | `{ deleted: true }` |
| POST | `/schedule/toggle` | `{ taskId, enabled }` | 更新后的 `ScheduleTaskSummary` |
| POST | `/schedule/runNow` | `{ taskId }` | `{ runId }`；该任务正在执行 409 |
| GET | `/schedule/runs?taskId=` | — | `{ items: ScheduleRunItem[], total, success, failed, avgDurationMs }`（统计只计 `Success`/`Failed`）；非本人 404 |
| POST | `/schedule/parse` | `{ message, previous?, history? }`（`history: { role: 'user'|'assistant', content }[]`，最多 10 条） | `{ reply, draft: ScheduleDraft, warnings: string[] }` |

`ScheduleDraft`（配置卡与模型输出同构，camelCase）：`{ name: string|null, agentId: string|null, workspaceId: string|null, prompt: string|null, triggerType: 'Cron'|'Once'|null, cron: string|null, runAt: string|null, newSessionEachRun: boolean }`。`runAt` 用不带时区的本地时间格式 `yyyy-MM-ddTHH:mm`。**null 字段会被省略**：所有响应走 `AgentApiJson.Serialize`（`LubanAgentCore/Protocol/AgentApiJson.cs:35-40`，`DefaultIgnoreCondition = WhenWritingNull`），`null` 属性不出现在 JSON 里；前端 TS 类型一律用可选字段（`cron?: string`），判空用 `== null`。请求体由前端 `post` 自动包成 `{ payload: "<json>" }`，控制器侧用 `WebApi.TryReadPayload<T>` 解包。

`ScheduleTaskSummary`：`{ taskId, name, agentId, agentName, workspaceId, workspaceName, triggerType, cron, runAt, enabled, completed, newSessionEachRun, timeoutMinutes, nextRunAt, lastRunAt, lastRunStatus, lastRunId, lastRunSessionId }`。时间字段统一返回**不带时区的服务器本地时间字符串** `yyyy-MM-ddTHH:mm:ss`（`DateTimeKind.Unspecified`，由 `OkJson` 序列化；前端按字面截取显示，不交给 `new Date()` 跨时区换算）。

校验（`/schedule/save`，全部在服务端做，前端同规则只做即时提示）：
- `name`：trim 后长度 1–64；`prompt`：trim 后长度 1–8000。
- `agentId` 必填：`IManagedAgentRepository.GetAsync` 命中、`!IsDelete` 且 `agent.UserId == userId`（个人私有；共享 Agent 不在可选清单内）→ 否则 400「关联的智能体不存在或无权访问」。
- `workspaceId` 必填：`IWorkspaceManagementService.ListAsync()` 中命中当前用户工作区且 `Type != WorkspaceTypes.LlmWiki`（照 `AgentSessionStartPlan`）→ 否则 400「工作目录不存在或无权访问」/ 400「知识库工作区不能用于定时任务」。
- `triggerType` 仅 `Cron` / `Once`：
  - `Cron`：`cron` 必填；`CronExpression.Parse(cron.Trim(), CronFormat.Standard)` 成功（5 段，拒绝 6 段含秒）→ 否则 400「cron 表达式不合法（需 5 段：分 时 日 月 周）」；`runAt` 强制 null。
  - `Once`：`runAt` 必填且在将来（`> DateTime.Now`）→ 否则 400「执行时间必须在将来」；`cron` 强制 null。
- `timeoutMinutes`：缺省保留原值（新建 30）；范围 1–1440。
- `taskId` 非空 → 取任务并校验 `UserId == userId`，否则 404「定时任务不存在或无权访问」。
- 新建：`NextRunAt = ScheduleClock.NextFor(trigger, now)`（Cron 取 `now` 之后首次；Once 取 `runAt`），`Enabled` 按提交值（false 时 `NextRunAt = null`），`Completed = false`，`OverlapPolicy = "skip"`，`ToolPolicy = "BypassPermissions"`。
- 编辑：
  - 重算 `NextRunAt`（启用才非空）。
  - `Once`：若 `RunAt` 被改到将来（与旧值不同）→ 清 `Completed = false`；若改期且 `enabled = true` → 重新待执行。若 `RunAt` 未变且 `Completed` → 保持 `Completed`（仅允许改名称/指令/会话方式等，不允许重新触发）；此类请求若 `enabled` 提交为 true 则强制 `Enabled = false`（已完成的一次性任务不能启用）。
  - `TriggerType` 从 `Once` 改到 `Cron` 或反之：清 `Completed`，按新类型重算。
  - 改了 `WorkspaceId` 且 `NewSessionEachRun = false`：执行时复用校验会发现工作区不一致而新建会话（§5.4），不阻断保存。

`/schedule/toggle`：
- `enabled = true`：`Once && Completed` → 409「一次性任务已完成，请先编辑改期后再启用」；否则 `NextRunAt = Once ? task.RunAt : Cron 的 now 之后首个`（`Once` 若 `RunAt <= now` 且未 `Completed` → `NextRunAt = RunAt`，由调度器按补跑处理）；`Enabled = true`。
- `enabled = false`：`Enabled = false`，`NextRunAt = null`。

`/schedule/delete`：软删任务、软删其全部 run、并把该任务名下会话的 `ScheduleTaskId` 写成空串（空串哨兵，会话保留并回到普通列表，见 §5.4）。返回 `{ deleted: true }`。

`/schedule/runNow`：见 §5.4 的执行入口；任务正在执行（`ScheduleRunner.IsActive(taskId)` 或复用的会话 `Runs.IsRunning`）→ 409「该任务正在执行中」；`Once && Completed` → 409「一次性任务已完成，如需重跑请编辑改期」；否则插入 `TriggerKind=Manual` 的 run 并后台启动，立即返回 `{ runId }`。

归属与错误码：所有接口按 `WebApi.UserId` 过滤，非本人或不存在一律 404（不暴露存在性）；参数/校验 400；执行中冲突 409；辅助模型未配置/不可用 503、超时 504（映射照 `WebAgentDraftService`）。所有新增中文 `FailJson` 文案必须登记进 `LubanAgentWebHost/I18n/tools/err-messages.mjs` 的 `ERR_MESSAGES`。

### 5.3 调度器与时间计算

**时间口径**：全部用 `DateTime.Now` / `TimeZoneInfo.Local`（服务器本地时间）。`Cron` 用 `CronExpression.Parse(cron, CronFormat.Standard).GetNextOccurrence(DateTimeOffset, TimeZoneInfo)` 计算下次时刻，取 `.LocalDateTime` 落库。`luban-agent/LubanAgentCore/LubanAgentCore.csproj` 新增 `<PackageReference Include="Cronos" Version="0.13.0" />`。

**纯函数**（`ScheduleClock`，全部入参带 `DateTime now`，便于单测）：

| 函数 | 语义 |
|---|---|
| `DateTime? NextCron(string cron, DateTime now, TimeZoneInfo tz)` | `CronExpression.Parse(cron, CronFormat.Standard).GetNextOccurrence(new DateTimeOffset(now), tz)?.LocalDateTime`；解析失败抛 `FormatException`（保存时转 400） |
| `bool IsValidCron(string cron)` | 5 段解析成功 |
| `DateTime NextFor(triggerType, cron, runAt, now, tz)` | 新建/编辑/启用的 `NextRunAt` 计算 |
| `string KindOf(DateTime now, DateTime due, TimeSpan window)` | `now - due > window` → `"CatchUp"`，否则 `"Scheduled"` |
| `bool IsDue(DbScheduleTask task, DateTime now)` | `task.Enabled && !task.Completed && task.NextRunAt != null && task.NextRunAt <= now`（`Once` 额外要求 `RunAt <= now`） |
| `DateTime AfterRun(DbScheduleTask task, DateTime now, TimeZoneInfo tz)` | 触发后 `NextRunAt`：`Cron` → `NextCron(cron, now, tz)`；`Once` → null |

**调度循环**（`ScheduleRunner`，宿主单例）：

- 构造：`ScheduleRunner(AgentWebRuntime runtime, ILogger? log, TimeSpan? pollInterval = null)`；默认轮询 30 秒（`LuBanAgent:Schedule:PollSeconds` 可覆盖，范围 5–600）。
- 启动：`Program.cs:306 runtime = AgentWebRuntime.Create(...)` 之后 `scheduleRunner = new ScheduleRunner(runtime); scheduleRunner.Start();`；`finally` 里在 `application?.Stop()` 之前 `await scheduleRunner.StopAsync()`（先取消循环，再等正在执行的轮次收尾，最多等超时时间），再 `runtime.DisposeAsync()`。`ScheduleRunner` 的取消令牌用 `runtime.ShutdownToken` 链接一个自有 CTS。
- 循环体：`using var timer = new PeriodicTimer(interval);` 立即扫一次（覆盖「启动时补跑」），之后每 tick 扫一次：
  1. `var due = await taskRepo.ListDueAsync(now)`（`Enabled && !Completed && NextRunAt != null && NextRunAt <= now`；按 `NextRunAt` 升序）。
  2. 对每个到期任务：`ScheduleClock.KindOf(now, NextRunAt, window: interval * 2)` 得 `TriggerKind`；若 `IsActive(taskId)` → 写一条 `Skipped` run、`NextRunAt` 推进（Cron）/ Once 则直接按已处理（写 `Skipped` 后同样置 `Completed = true, Enabled = false`，避免下一 tick 再命中而无限重试，理由见 §5.4）；否则 `NextRunAt` 先原子推进（`Cron` → `AfterRun`；`Once` → 保持旧值并置 `Completed/Enabled` 由终态写入），再启动执行。
  3. 单任务被 `RunOneAsync` 异常包裹：写 `Failed` run（`Error = SafeErrorMessage`），不让异常终止循环。
- 「先推进 `NextRunAt` 再执行」防止执行期间下一 tick 重复触发同一窗口；`NextRunAt` 推进写库一次，`LastRunAt/LastRunId` 在插入 run 时一起写。

**离线补跑**：唯一来源是「落库的 `NextRunAt <= now`」。因此：
- 进程停机期间 Cron 错过 N 个窗口 → 重新启动后 `Now - NextRunAt > 2×interval` → 只触发一次、`TriggerKind = CatchUp`、run 的 `Summary` 前缀「进程离线补跑」；`NextRunAt` 从 `now` 重新计算（不追补 N 次）。
- 一次性任务 `RunAt` 已过且 `!Completed && Enabled` → 同样在启动后触发一次、`TriggerKind = CatchUp`、`Summary` 前缀「进程离线补跑」，终态后 `Completed = true, Enabled = false`。
- 新建/编辑/启用时 `NextRunAt` 总是算到 `now` 之后（唯一例外：启用一个 `RunAt` 已过且未完成的 Once，`NextRunAt = RunAt`，由调度器按补跑处理）→ 不会因为「刚建好就补跑」。

### 5.4 一次执行的完整流程（`ScheduleExecutor` + `ScheduleRunner.RunOneAsync`）

单任务互斥：`ScheduleRunner` 持有 `ConcurrentDictionary<string, byte> _activeTasks`；`RunNow` 与循环触发都先 `TryAdd(taskId, 0)`，失败即视为「执行中」。`finally` 里移除。

**步骤**（`RunOneAsync(task, triggerKind)`）：

1. `using var scope = runtime.CreateRequestScope(task.UserId)`，注：用户级服务要 `await runtime.EnsureUserReadyAsync(task.UserId)`（若该用户从未在本次进程内活跃过；照 `EnsureUserReadyAsync` `:156`）。`scope.GetService(typeof(IAgentHost)) is not IAgentHost` → 写 `Failed` run（「LuBan Agent 未启用」）并返回。
2. 校验 Agent：`scope.GetRequiredService<IManagedAgentRepository>().GetAsync(task.AgentId)` → `null` / `IsDelete` / `UserId != task.UserId` → 写 `Failed` run（`Error = "关联的智能体不存在或无权访问"`），不动 `Completed`；返回。
3. 校验工作区：`IWorkspaceManagementService.ListAsync()` 找 `WorkspaceId` → 无或 `Type == LlmWiki` → 写 `Failed` run（「工作目录不存在或不可用」）；返回。
4. **确定会话**：
   - `NewSessionEachRun = true`：`ISessionManager.CreateSessionAsync(task.Name, task.WorkspaceId)` → `SessionRepository.SetAgentIdAsync(sid, userId, task.AgentId)`（失败 → `SoftDeleteAsync(sid)` + 写 `Failed` run 并返回，照 `StartSessionAsync` 口径）→ `SessionRepository.SetScheduleTaskIdAsync(sid, userId, task.TaskId)`（失败同样回滚）→ 若 `agent.Provider / agent.ModelName` 均非空则 `UpdateModelAsync(sid, userId, agent.Provider, agent.ModelName)`（对齐 `StartSessionAsync`，因为 agent 必为本人私有，无需「仅作者生效」判断）。
   - `NewSessionEachRun = false`：`runRepo.GetLatestWithSessionAsync(task.TaskId, task.UserId)` 取最近一条 `SessionId != null` 且终态非 `Skipped` 的记录 → `sessionRepo.GetBySessionIdAsync(sid, userId)` 非空 && `WorkspaceId == task.WorkspaceId` && `ScheduleTaskId == task.TaskId`（空串哨兵下非空调比较按原值比）→ 复用（并幂等补写 `SetAgentIdAsync` 为当前 AgentId，允许任务换 Agent 后沿用会话）；否则新建并打标（同上）。复用到的会话若 `runtime.Runs.IsRunning(userId, sid)` → 写 `Skipped` run（`Summary = "会话正在使用中，本次跳过"`），返回。
5. 插入 `Running` run（`RunId`、`TaskId`、`UserId`、`SessionId`、`TriggerKind`、`StartedAt = now`）；更新任务 `LastRunAt = now`、`LastRunId = runId`、`LastRunStatus = null`（运行中）。
6. `var handle = await runtime.Runs.StartAsync(userId, sessionId, async (handle, ct) => { … })`。**先读 `AgentRunHub.StartAsync`（`LubanAgentCore/Hosting/AgentRunHub.cs:183-190` 及 `while` 循环）的关键事实**：
   - body 外面被一层 `using var turnScope = TokenBudgetScope.Enter(…, handle.RunMetrics, handle.BreakForRunLimit)` 包住；**`handle.RunMetrics`（`LubanAgentCore/Infrastructure/TurnMetrics.cs`，`AgentRunHandle.cs:284`）覆盖主智能体 + 子智能体的全部 turn**，且不依赖宿主是否上报框架采集器 → **本轮 Token 统一取 `handle.RunMetrics.TotalTokens`，用 `MeasuredRequests > 0` 判断有无数据（无则 0）**。不要再写 `GetService<TurnMetrics>()`（`luban-framework/LuBan.AIAgent/Hosting/TurnMetrics.cs` 是同名的**框架类**，按 turn 在 `BeginTurn()` 里清空，`AgentHost.cs:621/779` 才写入，语义与生命周期都不同；若确需框架类必须写全名 `LuBan.AIAgent.Hosting.TurnMetrics`）。
   - **body 可能被调用多次**：单回合触到 Token 上限/熔断时 `AgentRunHub` 会自动续跑（`TokenBudgetOptions` 默认 `RunAutoContinueEnabled = true`、`RunMaxAutoContinues = 2`、`RunAutoContinuePrompt = "继续"`），它会在 `body` 返回后调 `handle.BeginAutoContinue(...)` 再**重新调用同一个 `body` 委托**；`handle.IsContinuation`（`AgentRunHandle.cs:278`）、`handle.AutoContinuePrompt`（`:281`）每次调用都读到最新值。**熔断走的是取消，但随后会自动续跑**：`BreakForRunLimit`（`AgentRunHandle.cs:314`）置 `RunLimitReason`、`MarkInterrupted(InterruptKind.RunLimit, reason)` 并 `CancelForRunLimit()` 取消当前 CTS；`RunStreamingAsync` 因此抛 `OperationCanceledException`（被 `AgentRunHub.cs:186` 的 `when (handle.Token.IsCancellationRequested)` 捕获 → `stage = Cancelled`），随后 `CanAutoContinue(budgetOptions)`（`:336`）为 true 就 `BeginAutoContinue`（换新 CTS、`RunMetrics.Reset()`、`AutoContinueCount++`）再调 body。
     - **因此不能在 body 的 `finally` 里无条件写 run 终态**：本次尝试是 `OperationCanceledException` 或正常返回后，都要先判断「会不会续跑」——判据：**本次 catch 到 OCE 且 `handle.CanAutoContinue(budgetOptions)` 为 true**（`budgetOptions` 从 `scope.GetService(typeof(Configuration.TokenBudgetOptions))` 取，照 `AgentRunHub.cs:175-176`）。会续跑时只把本次尝试的 `summary` / `toolErrors` / `RunMetrics.TotalTokens`（`MeasuredRequests > 0` 才算）累加进**外层闭包变量**，**不写 run 终态、不改 `LastRunStatus`、不置 Once 的 `Completed/Enabled`**；最后一次尝试（`CanAutoContinue` 为 false，或正常完成，或超时 / 进程停机 / 用户取消 / 其他异常）才写终态。
     - **取消来源要分清**：`AgentRunHub` 调 `body(handle, handle.Token)`，`body` 的 `ct` 参数就是本次尝试的新 `handle.Token`（`BeginAutoContinue` 会换新 CTS，**不要把 `handle.Token` 缓存到外层闭包**）。body 内 `linked = CreateLinkedTokenSource(ct, runtime.ShutdownToken)`，超时用 `linked.CancelAfter(deadline - now)`。catch `OperationCanceledException` 时按序判：① `runtime.ShutdownToken.IsCancellationRequested` → 停机；② `handle.Interruption?.Kind == InterruptKind.RunLimit` 且 `handle.CanAutoContinue(budgetOptions)` → **熔断续跑**：只累加本次数据、不写终态、**`throw;` 原样重抛**（关键：`AgentRunHub` 只有 `stage == Cancelled` 才可能续跑，正常 `return` 会让 `stage = Done` 直接结束本轮，自动续跑不会发生）；③ `ct.IsCancellationRequested` → 用户取消 / 抢占；④ 否则是我们的 deadline → 超时 `Error = $"执行超时（{task.TimeoutMinutes} 分钟）"`。
     - **③④ 的收尾方式（关键，注意可见性）**：`AgentRunHandle.Cancel()` 是 `internal`（`AgentRunHandle.cs:779`），`ScheduleExecutor` 在 `LubanAgentWebHost` 程序集里**调不到**；能把「`handle.Token` 取消 + 让 `AgentRunHub` 走 `Cancelled` 分支」的公开入口是 **`AgentRunHub.Cancel(userId, sessionId, handle.RunId)`**（`AgentRunHub.cs:315`，public，内部会 `MarkInterrupted(UserCancel)` 后 `Cancel()`）。因此超时 / 停机 / 用户取消的收尾：**① 先写 run 终态（`Failed`，`Error` 为超时/停机/取消文案）→ ② `handle.MarkInterrupted(kind, reason)`（`AgentRunHandle.cs:400`，public；超时用 `InterruptKind.Failed`、停机用 `HostShutdown`、用户取消用 `UserCancel`；因 `existing.Kind != Unknown`，随后 `Runs.Cancel` 里的 `MarkInterrupted(UserCancel)` 被忽略，`:405`）→ ③ `runtime.Runs.Cancel(userId, sessionId, handle.RunId)` → ④ `throw new OperationCanceledException(token)`**。这样 `AgentRunHub.cs:186` 的 `when (handle.Token.IsCancellationRequested)` 命中 → `stage = Cancelled` → `CanAutoContinue` 因 `Interruption?.Kind != RunLimit` 为 false → 由 `AgentRunHub` 调 `PersistInterruptedAsync`（`internal`，只有它能调）补写用户消息与已产出正文（依赖 `handle.Publish` 的帧缓冲）。**不要**把 OCE 原样抛给外层而不 `Runs.Cancel`：`handle.Token` 未取消时 `when` 不命中，会被 `catch (Exception)` 当 `Failed` 处理、`Error` 变成异常文案。
     - `InterruptKind` 在 `LubanAgentCore/Services/InterruptMeta.cs:20`（`Unknown/UserCancel/RunLimit/Failed/Preempted/HostShutdown`）。
     - **每次尝试都必须重新读 `handle.Token`**（`AgentRunHandle.cs:260` 是 getter，`BeginAutoContinue` 会换新的 CTS，缓存旧 token 会拿到已取消的）。
     - 输入在续跑时应改为 `handle.IsContinuation ? handle.AutoContinuePrompt ?? "继续" : task.Prompt`（先例 `WebAgentService.ChatAsync:411-560` 的 `var isContinuation = handle.IsContinuation; var turnInput = isContinuation ? handle.AutoContinuePrompt ?? "继续" : preparedPrompt;`）；超时用**整轮绝对截止时间**（`var deadline = DateTime.UtcNow + TimeSpan.FromMinutes(task.TimeoutMinutes)`，每次尝试 `linked.CancelAfter(deadline - DateTime.UtcNow)`，剩余 ≤ 0 直接判超时），不要每次尝试重新计时。另注意 `AgentRunHub` 的 `taskScope` 外层是 `Task.Run(..., CancellationToken.None)`，`runtime.ShutdownToken` 本身不会自动取消 body —— 调度器的 `linked` 必须同时链 `ct`（`handle.Token`）与 `runtime.ShutdownToken`。
   - **发送即落库（否则中断/超时/取消时历史不完整）**：照 `ChatAsync:415-441` 先例，body 开头做
     ```csharp
     var isContinuation = handle.IsContinuation;
     var turnInput = isContinuation ? handle.AutoContinuePrompt ?? "继续" : task.Prompt;
     var turnPrompt = turnInput;
     if (handle.Host.Services.GetService(typeof(IPendingUserMessageStore)) is IPendingUserMessageStore pendingUserStore)
     {
         try { await pendingUserStore.SaveUserMessageOnSendAsync(sessionId, turnInput); }
         catch (Exception ex) { /* 仅记日志，不阻断本轮 */ }
     }
     handle.SetPendingUserInput(turnInput);
     handle.SetUserPrompt(turnPrompt);
     var initialTodo = await WebAgentService.LoadTodoSnapshotAsync(handle.Host.Services, sessionId, ct);
     handle.SetInitialTodoSnapshot(initialTodo);
     ```
     `WebAgentService.LoadTodoSnapshotAsync` 是 `internal static`（`WebAgentService.cs:88`，同 `LubanAgentWebHost` 程序集，`ScheduleExecutor` 可直接调）；`PersistInterruptedAsync`（`AgentRunHandle.cs:517`）会在中断时用 `_pendingUserInput` 补写用户消息，并补写已产出的部分正文（依赖 `handle.Publish` 累计的帧）。
   - **事件要经 `handle.Publish` 上抛**：遍历 `host.RunStreamingAsync(request, token)` 时，对每个 `evt`：
     ```csharp
     var frame = AgentEventProtocol.ToFrame(evt);
     if (frame is not null) handle.Publish(AgentSseFrame.Create(frame.Name, frame.Payload));
     ```
     （`Publish` 在无订阅者时也安全：只 `Accumulate` 进片段缓冲，不广播；这样 `PersistInterruptedAsync` 才能把已产出的正文和工具片段补写落库。先例 `WebAgentService.StreamFramesAsync:1228-1232` 即 `if (AgentEventProtocol.ToFrame(evt) is { } frame) yield return AgentSseFrame.Create(frame.Name, frame.Payload);`，本处把 `yield return` 换成 `handle.Publish(...)`；`AgentSseFrame.Create(name, payload)` 定义在 `LubanAgentCore/Protocol/Events/AgentSseFrame.cs:43`。`ContextCompactedEvent` 是产品侧事件、`ToFrame` 返回 null，可忽略。）
   - 其余 body 内步骤（`linked` 与超时判定见上两段，不再重复）：
     - `var host = handle.Host.Services.GetRequiredService<IAgentHost>();`
     - 提示词：`AgentPromptComposer.Compose(null, null, null, agent.Name, agent.Definition, allowAgent: true)`（不带桌宠段与待办收尾指令；工作区必为 Normal，`allowAgent: true` 安全）。
     - 请求：
       ```csharp
       var request = new AgentRunRequest
       {
           Input = turnInput,
           SessionId = sessionId,
           EnableTools = true,
           PermissionMode = ToolPermissionMode.BypassPermissions,
           SystemPrompt = systemPrompt,
           AskUserHandlerAsync = (_, _) => Task.FromResult(
               UserQuestionResult.Unavailable("当前为定时任务无人值守执行，无法向用户提问；请根据已有信息自行判断并继续。")),
       };
       ```
       `AskUserHandlerAsync` 必须显式给：否则 `AgentHost.cs:353` 会注册 broker 并等待用户，任务会卡到超时。
     - 消费：`await foreach (var evt in host.RunStreamingAsync(request, linked.Token).WithCancellation(linked.Token))`（`linked` = 链 `ct` 与 `runtime.ShutdownToken` 的 CTS，见上）：`TextDeltaEvent` 拼外层 `summary`（`StringBuilder`，上限 1000 字后停写）；`ErrorEvent` 记 `error ??= evt.Message`；`ToolCallFailedEvent` 追加到外层 `toolErrors`（进入 `Error`）。每个事件同时经 `handle.Publish` 上抛（见上）。
     - 终态（仅当整轮真正结束才写，见上「body 可能被调用多次」）：`ok = error is null && toolErrors.Count == 0 && 流正常结束`；`Summary = summary(trim)`；`Error = 合并后的错误`；`TotalTokens = handle.RunMetrics.MeasuredRequests > 0 ? handle.RunMetrics.TotalTokens : 0`（**自动续跑跨多次尝试时在外层闭包累加每次尝试的 `RunMetrics.TotalTokens`**，因为 `BeginAutoContinue` 里有 `RunMetrics.Reset()`（`AgentRunHandle.cs:363`），先前用量累计到 `AutoContinueInputTokens`）。
     - 普通异常：`Exception ex`（非 OCE）→ `Error = WebApi.SafeErrorMessage(ex)`，写 `Failed` 终态，**正常 `return`**（`AgentRunHub` 此时 `stage = Done`，不会再续跑）。仅在「熔断续跑」（②）时不写终态、不改任务字段、`throw;` 重抛（不算异常终态）；其余情况（正常完成、异常、超时/停机/取消）都在返回前写完终态。
     - 终态写入：run 的 `Status/DurationMs/TotalTokens/Summary/Error/EndedAt` 与任务的 `LastRunStatus`；若 `task.TriggerType == Once` → `Completed = true, Enabled = false, NextRunAt = null`（无论成功失败；一次性任务以「已执行过」为终态，失败不自动重试，由用户编辑改期重新排期）。
7. 移除 `_activeTasks[taskId]`：`Runs.StartAsync` 立即返回，`RunOneAsync` 不等待 body，所以**不能在 `RunOneAsync` 返回时移除**（那会在执行中就把任务标成空闲）；也不能在 body 的 `finally` 里无条件移除（body 会被自动续跑多次调用，第一次 `finally` 就移除会让下一 tick 误判空闲、重复触发同一任务）。**只在最后一次尝试的 `finally` 里移除**（与写终态同一判据：正常完成 / 异常 / 超时 / 停机 / 取消 / `CanAutoContinue` 为 false），即「run 终态写入成功之后」再移除；若终态写入因仓储异常失败，也必须在 `finally` 里移除（避免任务永久卡在「执行中」）。

**「跳过」的写入口径**：`Skipped` run 只在调度器触发时写（不启动执行）；`RunNow` 遇到执行中直接 409 不写记录。`Skipped` 不计入 `total/success/failed/avgDurationMs`。

**一次性任务被 `Skipped`**（上一次仍运行中）：下次 tick `Enabled` 仍为 true 且 `NextRunAt` 仍到期，会反复写 `Skipped`。定：`Once` 到期遇到执行中 → 写 `Skipped` 并同样置 `Completed = true, Enabled = false, NextRunAt = null`（`Summary = "上一次执行尚未结束，本次已跳过"`），避免无限重试。

### 5.5 会话方式与列表过滤

- 打标方法：`SessionRepository.SetScheduleTaskIdAsync(sessionId, userId, taskId)`（**空串哨兵**：`taskId ?? string.Empty`，见 §5.1）。
- 过滤（`includeScheduled: false`）调用点：
  - `WebSessionService.ListAsync`（`:44` 现取 `ISessionManager.GetUserSessionsAsync()` 得到 `IEnumerable<SessionInfo>` 直接 `OkJson` → 改为 `scope.GetRequiredService<SessionRepository>().GetUserSessionsAsync(WebApi.UserId, includeScheduled: false)`，**必须 `.Select(ToSessionInfo).ToList()` 投影保持 `SessionInfo` 响应形状**（`ToSessionInfo` 是 `WebSessionService.cs:1425` 私有静态，`IAgentHost`/`HttpSessionManager.cs:82` 反序列化为 `List<SessionInfo>`，形状一变就会静默丢字段））；
  - `WebSessionService.ListDetailedAsync`（`:71`，已走 `SessionRepository`，加参数即可）；
  - `WebSessionService.ListPageAsync`（`:91` 的 `GetUserSessionPageAsync(..., wikiIds, includeScheduled: false)`）；
  - `WebSessionService.ListByWorkspaceAsync`（`:130` 现走 `ISessionWorkspaceQuery.GetByWorkspaceAsync` → **不动 `ISessionWorkspaceQuery` 接口**（另有 `HttpSessionWorkspaceQuery` 实现与 3 个测试假件），改为 `scope.GetRequiredService<SessionRepository>().GetByWorkspaceAsync(workspaceId.Trim(), WebApi.UserId, includeScheduled: false)` 再 `.Select(ToSessionInfo).ToList()`；
  - `WebSessionSearchService.SearchAsync`（`:130`，已用 `SessionRepository.GetUserSessionsAsync`，加 `includeScheduled: false`）；
  - `WebSessionResolver` 的「最近会话」兜底（`:124`、`:137` 现用 `ISessionManager.GetUserSessionsAsync().OrderByDescending(s => s.UpdatedAt ?? s.CreatedAt)` → 改用 `SessionRepository.GetUserSessionsAsync(userId, includeScheduled: false).OrderByDescending(s => s.UpdateTime ?? s.CreateTime)`，字段名随 `DbSession` 换成 `UpdateTime/CreateTime`）。
- 不过滤（保持全量）：`WebWorkspaceCacheService`（`:138` 清理守卫、`:147` 单工作区、`:255` 附件引用扫描）、`WebSessionService.PreviewsAsync`、`WebSessionService.GetAsync`（深链打开调度会话要能取到）、`WebSessionService` 的用量（`GetUsageSessionsAsync`）、`WebSessionService.cs:1316-1318` 清空会话的运行守卫、`ChatSessionService`（CLI 端不识别 Web 的调度概念，非目标）。
- 删除任务时 `SessionRepository.ClearScheduleTaskIdByTaskAsync(userId, taskId)`：被释放的会话回到普通会话列表，与视觉稿「已创建的会话不受影响」一致；执行记录（run）随任务软删隐藏。
- **打开调度会话（前端兜底）**：调度会话不在 `/session/listDetailed`（store `sessions()` 中没有它），而 `pages/Chat.tsx:890` 的 `session` memo 找不到时只对草稿会话兜底 → 打开 `#/s/<sid>` 会缺 `workspaceId`（标题、项目名、附件上传、目录面板都依赖它）。本次补一个兜底：
  - 新增 `lib/sessionFallback.ts`：`ensureSessionSummary(sessionId): Promise<SessionSummary | null>`，并发调用现成接口 `GET /session/get?sessionId=`（`WebSessionService.cs:183`，返回 `SessionInfo`：`Title/MessageCount/TotalTokens/CreatedAt/UpdatedAt`）与 `GET /session/workspaceId?sessionId=`（`WebSessionService.WorkspaceIdAsync`，返回 `workspaceId | null`），拼成 `SessionSummary`；模块级 `Map` 缓存，成功才写入，失败返回 null。
  - `pages/Chat.tsx` 的 `session` memo（`:890`）在 `found` 为 null 且非草稿时读兜底缓存；`onMount` 处（`:1424` 附近）在找不到时 `void ensureSessionSummary(props.sessionId)` 并触发响应式更新（一个模块级 signal `fallbackRevision`）。
  - 兜底**不写入** `stores/app.ts` 的 `sessions()`，避免调度会话进入侧栏与项目树。
- 侧栏运行指示：`/agent/activeList` 会返回调度轮次，前端 `stores/sessionStatus.ts:96 applyServerActiveStatuses` 只保留 `liveSessionIds` 与返回项；`liveSessionIds` 来自 store 列表，调度会话不在其中 → 侧栏不显示调度会话的运行指示（预期行为，不改）。
- 另外：`/agent/active` 探活与 `Chat` 页切到调度会话时的工作区模型选择均按既有接口工作（后端 `CoreWorkspaceResolver` 用 `SessionRepository.GetBySessionIdAsync`，不经过列表过滤）。

### 5.6 对话创建（`/schedule/parse`）

- 新增辅助用途常量 `AuxUsagePurposes.ScheduleParse = "schedule_parse"`（`LubanAgentCore/Entities/DbAuxUsage.cs`），并在 `AuxiliaryOptions.GetDefaultTask` 加分支（`Backend = Llm`、`TimeoutSeconds = 90`，与 `AgentDraft` 同值）且把常量加进 `ApplyDefaults` 的 `known` 数组（`:182-188`）。三处缺一不可：漏 `known` 则该用途的任务配置不会被补默认值。
- `IScheduleDraftModel`（核心接口）：
  ```csharp
  public interface IScheduleDraftModel
  {
      Task<ScheduleDraftCompletion> CompleteAsync(string systemPrompt, IReadOnlyList<ChatMessage> messages, CancellationToken ct = default);
  }
  public sealed record ScheduleDraftCompletion(string Text, int Tokens);
  ```
  宿主实现 `WebScheduleDraftModel`：`IAuxChatInvoker.InvokeAsync(new AuxRequest { Purpose = AuxUsagePurposes.ScheduleParse, Messages = messages, Attribution = new AuxAttribution(UserId) })`；失败映射与 `WebAgentDraftModel` 一致（`MissingSelection/NoModelSelected/Disabled → InvalidOperationException("尚未选择模型：请先在设置里选定模型再创建定时任务")`；`MissingRouter/ModelUnavailable → InvalidOperationException("当前模型不可用：请检查供应商配置后重试")`；`Timeout → TimeoutException("定时任务解析超时，请稍后重试")`；其余 `"定时任务解析失败，请稍后重试"`）。宿主编排里 `InvalidOperationException → 503`、`TimeoutException → 504`。
- 系统提示词（服务端固定，`LubanAgentCore/Services/Schedules/SchedulePrompt.cs`）：
  - 角色：把用户的自然语言需求整理成一条「定时任务」配置，输出**仅一个 JSON 对象**，不要 Markdown 围栏。
  - 输出结构：`{"reply":"给用户的一句回复","draft":{"name":"…","agentId":"…","workspaceId":"…","prompt":"…","triggerType":"Cron|Once","cron":"5 段","runAt":"yyyy-MM-ddTHH:mm","newSessionEachRun":true}}`。
  - 附当前用户可选的**智能体清单**（`id / name / description`，只列本人私有）与**工作目录清单**（`id / name`，排除 LlmWiki 工作区），要求 `agentId/workspaceId` 只能从清单里选，选不出就留 `null` 并在 `reply` 里说明。
  - 触发规则判定：含明确日期、「今天/明天/后天」→ `Once` 且算出 `runAt`（以提示词里给出的「当前服务器时间」为基准，格式 `yyyy-MM-dd HH:mm`，星期几一并给出）；含「每小时 / 每天 / 每周X / 工作日 / 每月X日 / 每 N 小时」或未提 → `Cron`（5 段，如 每天 09:00 → `0 9 * * *`、每 6 小时 → `0 */6 * * *`、工作日 08:45 → `45 8 * * 1-5`）。
  - `prompt`：把用户的「任务内容」改写成可直接交给智能体执行的完整指令（保留原意，可补充「输出结果到会话」等必要约束，不编造用户未提的步骤）。
  - 带 `previous`（当前配置卡）时：只更新用户本轮提到的字段，其余字段原样保留；字段无法确定时保留旧值。
  - 带 `history` 时按时间顺序放在本轮消息之前（最多 10 条，每条截断 2000 字）。
- 解析与清洗（`ScheduleParser.Parse(raw, previous, catalog, now)`，纯静态，**不抛异常**）：按 `AgentDraftParser.ReadRootObject` 的顺序尝试（去围栏 / 原文 / 首 `{`…末 `}`）；`JsonDocument.Parse` 失败 → `Reply = raw`、`Draft = previous`、`Warnings = ["配置解析失败"]`。成功时逐字段合并并校验：
  - `name`：trim，超 64 截断并告警；
  - `agentId`：不在可选清单 → 置 null 并告警「所选智能体不可用，请手动选择」；`null` 时保留 `previous.agentId`（若仍在清单）；
  - `workspaceId`：同上（清单排除 LlmWiki）；
  - `prompt`：trim，空则保留旧值；超 8000 截断并告警；
  - `triggerType`：仅 `Cron` / `Once`，非法 → 保留旧值；
  - `cron`：`Cron` 时校验 5 段，非法置 null 并告警；`Once` 时强制 null；
  - `runAt`：`Once` 时解析 `yyyy-MM-ddTHH:mm`（或 `yyyy-MM-dd HH:mm`），非法或已过去 → 置 null 并告警「执行时间无法识别或已过去，请手动选择」；`Cron` 时强制 null；
  - `newSessionEachRun`：布尔，缺省 true；
  - 其余未知字段忽略。
- 无状态：不建表、不落草稿；`/schedule/parse` 只返回 `{ reply, draft, warnings }`；真正落库走 `/schedule/save`（`taskId` 为空）。前端把服务端返回的 `draft` 回填配置卡；用户可继续改，改完点「创建任务」提交 `/schedule/save`。
- 请求体上限：`message` trim 后 1–4000 字（超限 400「消息过长，请精简后再试」）；`history` 最多 10 条，超出只取最后 10 条。

### 5.7 前端

路由（`lib/router.ts`）：
- `Route` 联合类型加 `| { name: 'schedules'; taskId?: string; creating?: 'form' | 'chat' }`。
- `parseHash` 匹配顺序（`/schedules` 段放在 `/agents` 之后、`/settings` 之前）：`^\/schedules\/new\/chat` → `{ creating: 'chat' }`；`^\/schedules\/new` → `{ creating: 'form' }`；`^\/schedules\/t\/([^/?#]+)` → `{ taskId }`；`^\/schedules(?:[/?#]|$)` → 列表。
- 新增 `openSchedules(taskId?)`、`openNewSchedule()`、`openScheduleChat()`；`closeOverlay()` 加 `else if (view.name === 'schedules') navigate(scheduleHash(view))`（否则从定时任务页打开设置再关会回首页）；新增 `scheduleHash(route)`。`schedules` 是普通视图，不进 `isOverlay` 与 `lastView` 例外。

接入点（漏一个就会出现「页面能开、返回或标题不对」）：

| 文件 | 改动 |
|---|---|
| `web/src/lib/router.ts` | 上述 Route / `parseHash` / `open*` / `scheduleHash` / `closeOverlay` |
| `web/src/App.tsx`（`:173-194` 的 `Switch`） | 新增 `<Match when={view().name === 'schedules'}><SchedulesPage /></Match>` |
| `web/src/lib/documentTitle.ts`（`:26-35`） | 新增 `else if (current.name === 'schedules') document.title = t('schedule.title');` |
| `web/src/components/ProjectSidebar.tsx`（`:618-635`） | 在「知识库」按钮（`:628`）之前插入「定时任务」按钮：`Icon name="alarm" size={16}`、`title={t('sidebar.schedules')}`、`classList={{ current: route().name === 'schedules' }}`、`onClick={() => guarded(() => openSchedules())}`、`<Show when={!collapsed()}>{t('sidebar.schedules')}</Show>` |
| `web/src/components/Icons.tsx` | `paths` 新增 `alarm`（双铃 + 表盘 + 指针，1.7 描边，与既有图标同风格） |
| `web/src/pages/Chat.tsx` | `session` memo（`:890`）与 `onMount` 增加 `lib/sessionFallback.ts` 兜底（见 §5.5） |
| `web/src/lib/types.ts` | 新增 `ScheduleTaskSummary` / `ScheduleTaskDetail` / `ScheduleRunItem` / `ScheduleDraft` / `ScheduleListResponse` / `ScheduleRunsResponse` / `ScheduleParseResponse` 等 |
| `web/src/styles.css` | 新增 `.schedules-*` 段（复用 `.home-body / .home-side / .side-head / .side-search / .agents-new / .agents-composer / .agents-bubble` 等既有词表）；三栏与窄屏规则照 `.agents-page` 段（`:11494`、`:12257-12305`）逐条对齐：`.schedules-page .schedules-side { background: var(--surface) }`、`.schedules-page .schedules-tree { flex: 1 1 auto; min-height: 120px; overflow-y: auto; overscroll-behavior: contain }`；`@media (max-width: 760px)` 内 `.schedules-page .schedules-side { flex: 1 1 auto; min-height: 0; padding: 12px 14px 10px; overflow-y: auto }`、`.schedules-page .home-main { padding: 0 14px }`、`.schedules-page .schedules-tree { min-height: 0 }`、`.schedules-new { width: 100%; margin: 0 0 8px }`、`.schedules-draft-scroll, .schedules-composer { padding-right: 0 }`、`.schedules-bubble { max-width: 92% }` |
| `web/package.json`（`:12` `test:unit`） | 追加 `src/lib/scheduleTime.test.ts`、`src/lib/scheduleDraft.test.ts` |
| `LubanAgentWebHost/I18n/locales/*.json`（14 个） | 新增 `sidebar.schedules`、`schedule.*`；`node LubanAgentWebHost/I18n/tools/gen-keys.mjs` 重新生成 `web/src/i18n/keys.generated.ts` |
| `web/src/components/SideResizer.tsx`、`web/src/lib/sidebar.ts` | **只读复用、不改**：`SideResizer` 用于两条接缝（项目栏接缝不传 `target`，用内置默认目标 `sidebarTarget`；任务列表栏接缝传 `target={schedulePanelTarget}`）；`useNarrowViewport()`、`sidebarCollapsed()` 直接引用 |

**三栏骨架与左右拖放（与智能体页 `pages/Agents.tsx:540-720` 同构，两条接缝都要能拖）**：

`pages/Schedules.tsx` 的 JSX 顺序与 `Agents.tsx` 完全一致，只换类名与状态来源：

```tsx
<div class="home-body schedules-page">
  {/* 第 1 栏：项目树（复用既有 ProjectSidebar，不改） */}
  <ProjectSidebar searchFocus beforeNavigate={guardLeave} />
  {/* 接缝 1：项目栏｜任务列表栏。不传 target → SideResizer 默认目标即 lib/sidebar.ts 的项目栏宽度 */}
  <Show when={!narrow() && !sidebarCollapsed()}>
    <SideResizer label={t('sessionList.resizeLabel')} />
  </Show>

  {/* 第 2 栏：任务列表栏。宽度走 schedulePanelWidth()，收起态走 collapsed() */}
  <Show when={!narrow() || !hasPane()}>
    <aside
      class="home-side schedules-side"
      classList={{ collapsed: collapsed() }}
      style={narrow() || collapsed() ? undefined : { 'flex-basis': `${schedulePanelWidth()}px` }}
    >
      <div class="side-head">
        <Show when={!narrow()}>
          <button
            class="icon-btn side-toggle"
            title={collapsed() ? t('sidebar.expand') : t('sidebar.collapse')}
            aria-label={collapsed() ? t('sidebar.expand') : t('sidebar.collapse')}
            aria-expanded={!collapsed()}
            onClick={() => toggleSchedulePanelCollapsed()}
          >…</button>
        </Show>
        …section-label「定时任务」、新建/对话创建按钮、搜索框、任务列表（.schedules-tree）
      </div>
    </aside>
  </Show>

  {/* 接缝 2：任务列表栏｜右栏。必须传 target={schedulePanelTarget}，否则会误拖项目栏 */}
  <Show when={!narrow() && !collapsed()}>
    <SideResizer label={t('schedule.resizeLabel')} target={schedulePanelTarget} />
  </Show>

  {/* 第 3 栏：右栏（详情 + 执行情况 / 草稿视图 / 空态） */}
  <Show when={!narrow() || hasPane()}>
    <div class="home-main schedules-main">…</div>
  </Show>
</div>
```

页面顶部逻辑照 `Agents.tsx:194/214/217/225`：

```ts
const narrow = useNarrowViewport();                                  // lib/sidebar.ts:169，matchMedia('(max-width: 760px)')
const collapsed = () => schedulePanelCollapsed() && !narrow();      // 窄屏不应用桌面收起态
createEffect(() => syncSchedulePanelWidth());                        // 项目栏宽度/收起态变化后重算任务栏上限
const hasPane = () => /* 路由处于 #/schedules/t/<id> 或 #/schedules/new/chat 等右栏有内容的态 */;
```

- 两条接缝都复用 `components/SideResizer.tsx`（**不修改组件**）：pointer capture 拖拽、松手才 `persist()`；键盘 `ArrowLeft/ArrowRight` ±16px、`Home` 或双击 `reset()`；`role="separator"`、`aria-valuemin/max/now` 自动取 `ResizeTarget` 的 `minWidth / maxWidth() / width()`。
- 窄屏（≤760px）退化为单栏：靠两处 `<Show when={!narrow() || !hasPane()}>` / `<Show when={!narrow() || hasPane()}>` 互斥渲染「列表」或「右栏」，两条 `SideResizer` 与收起钮都不渲染（与 `Agents.tsx:543/547/692/696` 一致）。
- 窄屏右栏的「返回列表」照 `AgentDetail.tsx:247-253` / `AgentDraftView.tsx:192` 的 `narrow` prop 写法：右栏组件接受 `narrow: boolean` 与 `onBack: () => void`，`narrow` 时在顶部渲染 `.schedules-pane-top`（`arrow-left` 图标按钮 `onClick={props.onBack}` + 标题；对应 `.agents-pane-top` 样式），`onBack` 里 `openSchedules()`（清掉右栏路由回 `#/schedules`）；另注意 `Agents.tsx:328` 的默认选中逻辑在窄屏要 `if (narrow()) return;` 跳过（否则一进定时任务页在窄屏会直接跳到第一个任务详情）。
- 任务列表栏自身滚动：`.schedules-tree { flex: 1 1 auto; min-height: 120px; overflow-y: auto; overscroll-behavior: contain }`，对照 `.agents-tree`（`styles.css:11508` 起）。

`lib/schedulePanel.ts`（**1:1 照 `lib/agentPanel.ts`，状态与 localStorage 键独立**）：

- 常量：`SCHEDULE_PANEL_MIN_WIDTH = 240`、`SCHEDULE_PANEL_DEFAULT_WIDTH = 300`、`SCHEDULE_PANEL_MAX_RATIO = 0.45`、`SCHEDULE_PANEL_COLLAPSED_SIDE_WIDTH = 56`（与 `.home-side.collapsed` 一致）、`SCHEDULE_PANEL_DETAIL_MIN_WIDTH = 560`；localStorage 键 `WIDTH_STORAGE_KEY = 'luban.web.schedulePanelWidth'`、`COLLAPSED_STORAGE_KEY = 'luban.web.schedulePanelCollapsed'`。
- 视口信号 `viewportWidth`（初值 `window.innerWidth`）；`maxSchedulePanelWidth()`：`viewport = viewportWidth()`，`project = sidebarCollapsed() ? COLLAPSED_SIDE_WIDTH : sideWidth()`，`fitDetail = viewport - project - DETAIL_MIN_WIDTH - 10`，`Math.max(MIN, Math.min(Math.round(viewport * MAX_RATIO), fitDetail))`；`clampSchedulePanelWidth(value)`；`readStoredWidth()` / `readStoredCollapsed()`（`try/catch` 隐私模式回落默认）；模块级 `preferredWidth`。
- 模块级信号 `schedulePanelWidth` / `schedulePanelDragging` / `schedulePanelCollapsed`；`syncWidthToViewport()`（**拖拽中不改写信号**：`if (schedulePanelDragging()) return;`）与 `syncSchedulePanelWidth()`（只夹显示值、保留 `preferredWidth`）；`setSchedulePanelWidth` / `setSchedulePanelDragging` / `persistSchedulePanelWidth` / `resetSchedulePanelWidth`（回默认并落盘）/ `setSchedulePanelCollapsed` / `toggleSchedulePanelCollapsed`。
- `window.addEventListener('resize', syncWidthToViewport)` + `import.meta.hot?.dispose(() => window.removeEventListener('resize', syncWidthToViewport))`（HMR 防重复监听，与 `agentPanel.ts` 末段相同）。
- `export const schedulePanelTarget: ResizeTarget = { width: schedulePanelWidth, setWidth: setSchedulePanelWidth, minWidth: SCHEDULE_PANEL_MIN_WIDTH, maxWidth: maxSchedulePanelWidth, dragging: schedulePanelDragging, setDragging: setSchedulePanelDragging, persist: persistSchedulePanelWidth, reset: resetSchedulePanelWidth }`。
- 新增 i18n 键 `schedule.resizeLabel`（「调整定时任务列表宽度」，词表 `LubanAgentWebHost/I18n/locales/zh-CN.json`，照 `agents.resizeLabel:1542`「调整智能体列表宽度」）。

新增文件：
- `web/src/pages/Schedules.tsx` — 上述三栏骨架（`ProjectSidebar` + 接缝 1 + `.home-side.schedules-side` 列表栏 + 接缝 2 + `.home-main.schedules-main` 右栏）。列表栏含：`.side-head` 收起钮 + section-label「定时任务」；`.schedules-new`：「新建定时任务」与「对话创建」两个按钮（复用 `.agents-new` 尺寸规则）；`.side-search` 输入框按名称/指令/智能体名本地过滤；`.schedules-tree` 任务列表。右栏按路由渲染详情 + 执行情况 / 新建弹窗 / 草稿视图 / 空态。
- `web/src/pages/schedules/TaskListItem.tsx` — 行：`alarm` 徽标 + 名称 + 副标题（`智能体 · 触发摘要`），`已完成` 一次性任务显示 `.done-chip` 而非开关，未完成显示 `.switch`（调 `/schedule/toggle` 并禁点至响应），常显删除图标（调 `ConfirmActionDialog`）；搜索无结果与没有任何任务两种空态文案不同。
- `web/src/pages/schedules/TaskDetail.tsx` — 头部（大徽标 + 名称 + 状态 pill + meta 行「关联智能体 / 工作目录 / 下次执行」 + 操作区：未完成 = 立即执行 / 编辑 / 开关；已完成 = 仅编辑）+ 三张卡：触发规则（Cron：`describeCron(cron)` + `<code>cron</code>` + 「按服务器时区（TZ）· 错过窗口合并补跑一次」；Once：日期时间 + 「仅一次」+ 「按服务器时区（TZ）· 执行一次后自动停用」）、执行策略（`跳过重叠 · 超时 N 分钟 · 工具确认全放行 · 每次新建会话|复用最近会话`）、执行指令（通栏，等宽文本）。
- `web/src/pages/schedules/RunHistory.tsx` — `.runs-head`（标题「执行情况」+ 统计「共 N 次 / 成功 / 失败 / 平均耗时」）+ 时间线（每项：状态 pill、`TriggerKind` 手动标记、耗时、`tok`、起始时刻、展开的摘要 + 会话链接「打开会话 →」调 `openSession(sessionId)`）；运行中显示旋转态并轮询 `/schedule/runs`（3 秒间隔，任务终态即停；仅轮询进行中的项，避免长驻定时器）；空态区分「一次性任务已完成，之后不再触发」与「还没有执行记录，点上方『立即执行』试跑一次」。
- `web/src/pages/schedules/TaskEditor.tsx` — 新建/编辑弹窗（`#taskForm` 语义）：名称、关联智能体、工作目录、触发规则（`type` 下拉 + 按类型显示 `date`+`time` 或 `preset`+`cron` 输入框；预设 `每天 09:00 / 每天 18:00 / 每周一 08:30 / 每 6 小时 / 工作日 08:45`）、执行指令 textarea、「每次任务新建会话」勾选、「保存后立即启用」勾选；编辑时若 `triggerType=Once && completed` 默认取消勾选启用；提交前本地校验（名称必填、Cron 5 段、Once 必须在「服务器时间」之后），失败就地提示不提交；成功后刷新列表并选中该任务。**两个下拉的数据来源（已定，不新增接口）**：智能体 = `listAgents()`（`lib/agents.ts:22`，返回「我的 + 他人共享」）后 **`filter(a => a.isOwner)`**（`AgentSummary.isOwner`，`lib/types.ts:862`；先例 `Agents.tsx:253` 的 `items().filter(item => item.isOwner)`）；工作目录 = `bootstrap()?.workspaces ?? []` 后 **`filter(w => w.type !== LLM_WIKI_TYPE)`**（先例 `pages/agents/AgentFields.tsx:133`、`AgentProjectPicker.tsx:21`）。服务端仍按 §5.2 校验 `agent.UserId == userId` 与「工作区非 LlmWiki」兜底。
- `web/src/pages/schedules/ScheduleDraftView.tsx` — 对话创建：头部（`sparkles` 大徽标 + 标题 + meta + 「返回列表」）+ 消息流（用户气泡 / 助手气泡 / 加载中的“思考”占位）+ 配置卡（名称、智能体 select、工作目录 select、触发规则摘要 + 「在表单中编辑」入口、「执行指令」textarea、每次新建会话勾选、`创建任务` 按钮）+ 输入坞（`textarea` 预填 `DRAFT_TEMPLATE = '我想要创建一个自动化任务。\n任务内容是：\n执行时间是：'`；「+」按钮把光标处追加 `'补充说明：'`；发送按钮）。智能体 / 工作目录下拉与 `TaskEditor` 同一份清单（`listAgents().filter(isOwner)`、`bootstrap().workspaces.filter(≠ LLM_WIKI_TYPE)`）。创建前用与表单相同的校验；不通过时以 toast/卡内提示说明缺哪个字段。
- `web/src/lib/schedules.ts` — API 封装照 `lib/agents.ts`（`get` / `post` 来自 `lib/api.ts`：**`post` 自动把请求体包成 `{ payload }`**，对应后端 `WebApi.TryReadPayload<T>`；HTTP 非 2xx 抛 `ApiError`，调用方 `catch` 后按 `ApiError.status` 400/404/409/503/504 提示）：`listSchedules()`、`getSchedule(taskId)`、`saveSchedule(body)`、`deleteSchedule(taskId)`、`toggleSchedule(taskId, enabled)`、`runScheduleNow(taskId)`、`listScheduleRuns(taskId)`、`parseSchedule(body)`（`{ timeoutMs: 0 }`）。**响应字段可空**：后端 `AgentApiJson.Options` 置 `DefaultIgnoreCondition = WhenWritingNull`（`LubanAgentCore/Protocol/AgentApiJson.cs:35-40`），`null` 属性在 JSON 中**整个省略**，TS 侧 DTO 可空字段一律声明为可选（`agentName?: string`），不要按 `null` 判等。
- `web/src/lib/schedulePanel.ts` — 规格见上文「三栏骨架与左右拖放」的 `lib/schedulePanel.ts` 段（常量 / localStorage 键 / 信号 / `schedulePanelTarget`）。
- `web/src/lib/scheduleTime.ts` — 纯函数（可单测）：`CRON_PRESETS`、`describeCron(cron)`（匹配预设优先，否则原样返回）、`utcOffsetLabel(minutes)`（`UTC+8` / `UTC-5` / `UTC+5:30`）、`toLocalInput(date)`、`fromLocalInput(text)`、`isFuture(iso, serverNow)`、`formatServerTime(iso)`（字面截取 `YYYY-MM-DD HH:mm`，见下文「时间显示口径」）、`runStats(items)`（total/success/failed/avgDurationMs）、`triggerSummary(task)`、`sessionModeLabel(newSessionEachRun)`、`statusLabel/statusTone`、`triggerKindLabel`；输入框值到 `ScheduleSaveRequest` 的组装（`buildTriggerPayload`，校验失败返回错误键）。
- `web/src/lib/scheduleDraft.ts` — 纯函数：`DRAFT_TEMPLATE`、`applyPlusTemplate(text, caret)`、`mergeDraft(previous, serverDraft)`、草稿卡校验 `validateDraft(draft, agents, workspaces)`。
- `web/src/lib/sessionFallback.ts` — 见 §5.5。

时间显示口径：所有 `nextRunAt / runAt / startedAt / endedAt / lastRunAt` 都是服务器本地时间字符串，前端 `formatServerTime(iso)` 直接截取 `YYYY-MM-DD HH:mm`（不做 `new Date()`），`UTC±HH` 只来自 `/schedule/list` 的 `serverUtcOffsetMinutes`（取不到时显示 `schedule.tzServerOnly`「按服务器时区」不带偏移，不推算浏览器时区——避免出现错的偏移）。

交互细节：
- 任务列表选中态走路由 `#/schedules/t/<id>`（可深链）；新建弹窗出现时路由为 `#/schedules/new`、对话创建为 `#/schedules/new/chat`。
- 写操作（保存 / 启停 / 删除 / 立即执行）成功后静默重拉 `/schedule/list` 与当前详情；「立即执行」返回后立刻把该 run 以“运行中”插入时间线并开始轮询，不等待后端 SSE。
- 一次性任务：`completed = true` → 列表用「已完成」chip 替代开关，详情状态 pill「已完成」，隐藏「立即执行」，保留「编辑」；编辑改期到将来并保存后恢复待执行并重新出现开关与立即执行。
- 删除确认文案：「确定删除「xxx」？该任务的执行记录会一并隐藏，已创建的会话不受影响。」
- 空态：没有任务时右栏给引导「还没有定时任务」+「新建定时任务」/「对话创建」；搜索无命中只提示「没有匹配的任务」。

### 5.8 文案与多语言

`LubanAgentWebHost/I18n/locales/zh-CN.json` 新增：
- `sidebar.schedules` = 「定时任务」
- `schedule.title`（标签页标题）= 「定时任务」
- `schedule.resizeLabel` = 「调整定时任务列表宽度」（照 `agents.resizeLabel:1542`）
- `schedule.backToList` = 「返回列表」（窄屏右栏顶部返回按钮，照 `agents.backToList`）
- 一批 `schedule.*`：列表/搜索占位、新建/对话创建/编辑/删除/立即执行/打开会话、状态（启用中/已停用/已完成/上次失败/运行中/成功/失败/跳过）、触发类型与预设（每天 09:00 等）、字段标签（名称/关联智能体/工作目录/触发规则/执行指令/每次任务新建会话/保存后立即启用）、提示（按服务器时区（{tz}）· 错过窗口合并补跑一次 / 排一次后自动停用 / 仅一次 / 工具确认：全放行 / 跳过重叠 / 超时 {n} 分钟 …）、空态、确认弹窗、草稿模板与配置卡、错误提示。

`LubanAgentWebHost/I18n/tools/err-messages.mjs` 的 `ERR_MESSAGES` 新增本次所有 `FailJson` 中文文案的 `err.schedule.*` 条目（zh-CN 必须与源码字面量逐字一致，English 一并给）：
- 「定时任务不存在或无权访问」「名称不能为空」「名称不能超过 64 个字符」「执行指令不能为空」「执行指令不能超过 8000 个字符」「关联的智能体不存在或无权访问」「工作目录不存在或无权访问」「知识库工作区不能用于定时任务」「触发类型不合法」「cron 表达式不合法（需 5 段：分 时 日 月 周）」「执行时间必须在将来」「一次性任务已完成，请先编辑改期后再启用」「一次性任务已完成，如需重跑请编辑改期」「该任务正在执行中」「超时时间必须在 1 到 1440 分钟之间」「消息过长，请精简后再试」「请求体不是合法的 JSON」——同文案若已在既有条目（如「请求体不是合法的 JSON」）复用既有键即可，避免 zh-CN 值重复导致校验失败。

其余 13 个语言包同步补齐（英文直译可先落，其他语言按既有风格补齐）；`node LubanAgentWebHost/I18n/tools/apply-err-messages.mjs` 合并后再 `gen-keys.mjs` 生成 key 类型，提交前 `cd LubanAgentWebHost/web && npm run i18n:check`。

### 5.9 迁移与兼容

- `DatabaseInitializer`：`EnsureScheduleTables()` 建两张表；`EnsureSessionColumns()` 补 `ScheduleTaskId TEXT NULL`。均为幂等；旧库首次启动补齐，`ScheduleTaskId` 为 NULL 即旧行为（会话照常出现在普通列表）。
- 不写回填、不改既有会话数据；删除任务时把其会话的 `ScheduleTaskId` 写空串（空串哨兵，会话回归普通列表）。
- 不修改框架代码（`luban-framework` 不动）；Cronos 加在 `LubanAgentCore` 的产品引包上。
- 新 DI 注册：仓储 2 个 `AddSingleton`（`AgentHostBuilder.cs:91-108` 区），`ScheduleService` / `IScheduleDraftModel` 由宿主 `Program.cs` 的 `services` 区注册（`WebScheduleDraftModel` 需 `IAuxChatInvoker` 是 scoped → `AddScoped<IScheduleDraftModel, WebScheduleDraftModel>()`，照 `Program.cs:293` 的 `AddScoped<IAgentDraftModel, WebAgentDraftModel>()`）。
- `ScheduleRunner` 由 `Program.cs` 手工创建与停止，不进 DI。
- 旧会话无 `ScheduleTaskId` → 不受过滤影响；历史 run 无（表新建）。

## 6. 风险与回归点

| 风险 | 处置 |
|---|---|
| 工具全放行（`BypassPermissions`）意味着不弹确认即可跑任意命令/写文件 | 已确认口径；详情「执行策略」卡与表单提示都明写「工具确认：全放行」；执行仍受框架子智能体作用域硬约束（禁工具 / 越界路径先于模式分发拒绝）；run 记录保留摘要与错误供审计 |
| 多实例/多进程部署会重复触发同一任务 | v1 声明单进程单调度器（`LubanAgentWebHost` 本机单实例）；`WebHostDiscovery` 已保证本机不重复拉起；跨机部署不在 v1 范围 |
| 模型调用 `AskUserQuestion` 导致无人值守卡住 | 显式给 `AskUserHandlerAsync` 返回 `Unavailable` 提示模型自行决定 |
| 复用会话时与用户正在聊的那一轮互相抢占 | 执行前 `Runs.IsRunning(userId, sessionId)` → 记 `Skipped` 不抢占；新建会话模式下不会发生（每次新会话） |
| `GetUserSessionsAsync` 被多处内部查询共用，加过滤误伤附件引用/清空守卫 | 用 `includeScheduled` 可选参数，只改列表/搜索/最近会话调用点；`WebWorkspaceCacheService`、清空守卫、用量、`Previews` 保持全量（§5.5 已列清单）；测试覆盖「过滤后附件引用集合仍含调度会话」不可行时至少核对 `WebWorkspaceCacheService` 两处调用未改 |
| 调度会话不在 store，打开 `#/s/<sid>` 缺 `workspaceId`（标题、项目名、附件、目录面板） | `lib/sessionFallback.ts` 用 `/session/get` + `/session/workspaceId` 兜底，不写入 `sessions()` |
| 一次性任务失败也要落终态，否则每 30 秒重试 | 只要触发过（成功/失败/超时/取消/跳过）即 `Completed=true, Enabled=false`；重跑只能编辑改期 |
| 执行中 `NextRunAt` 未推进导致重复触发 | 触发前先推进 `NextRunAt`（Cron 从 `now` 起算）；`_activeTasks` 兜底 |
| 旧库没有新列/新表 → `no such column` | 严格走 `DatabaseInitializer` 幂等建表/补列；用旧库文件启动冒烟 |
| 服务器时区与浏览器不同导致展示错位 | 后端只返回服务器本地时间字符串，前端按字面截取；`UTC±HH` 取 `/schedule/list` 的 `serverUtcOffsetMinutes`，不推算浏览器时区 |
| 新增 `FailJson` 文案没登记导致 `i18n:check` 失败 | 先写 `err-messages.mjs` 再落码；提交前跑 `npm run i18n:check` |
| 新增辅助用途漏进 `known` 数组导致无默认配置 | 常量 + `GetDefaultTask` + `known` 三处同改；单测断言 `GetDefaultTask("schedule_parse")` 非空 |
| 时区/本地时间在 SqlSugar 比较的边界（`DateTime` 带 Kind） | 全链路用 `DateTime.Now` / `.LocalDateTime`（Kind=Local/Unspecified 一致），不在库里存 UTC；单测用固定 `now` 测纯函数，不依赖机器时区（`TimeZoneInfo.Local` 作为入参传入） |

## 7. 测试计划

自动化（`LubanAgent.Tests`，MSTest，新增 `ScheduleClockUnitTest`、`ScheduleParserUnitTest`、`ScheduleServiceUnitTest`、`ScheduleControllerUnitTest`、`ScheduleExecutorUnitTest` 等，照 `AgentDraftParserUnitTest` / `AgentDraftServiceUnitTest` / `AgentManagementServiceUnitTest` / `GitControllerUnitTest` 的写法与内存假件）：

1. `ScheduleClock`（固定 `now` + 指定 `TimeZoneInfo` 或 `TimeZoneInfo.Local`）：
   - `NextCron`：`0 9 * * *` 在 08:59 得当天 09:00、在 09:00 得次日 09:00；`0 */6 * * *` 跨日边界；`45 8 * * 1-5` 周五 09:00 → 下周一 08:45；非法 cron 抛 `FormatException`；6 段（含秒）被 `Standard` 拒绝。
   - `KindOf`：`now - due <= 2×interval` → `Scheduled`；大于 → `CatchUp`。
   - `IsDue`：停用 / 已完成 / `NextRunAt == null` / `NextRunAt > now` 均为 false；`Once` 且 `RunAt > now` 为 false。
   - `AfterRun`：Cron 得 `now` 之后首个；Once 得 null。
   - `NextFor`：新建 Cron 不返回过去的时刻。
2. `ScheduleParser`：合法 JSON（与围栏、前后解释文字）；字段缺失保留旧值；未知/不属于清单的 `agentId`/`workspaceId` 丢弃并告警；非法 cron 丢弃并告警；`runAt` 过去/不能解析丢弃并告警；`Once` 时 cron 强制 null，`Cron` 时 runAt 强制 null；名称/指令超长截断并告警；非 JSON 原文 → `Warnings=["配置解析失败"]` 且 draft 等于 previous。
3. 保存校验（`ScheduleService.SaveAsync`，用内存假件或假仓储）：名称空/超 64；指令空/超 8000；Agent 不存在/属于他人/已删；工作区不存在/LlmWiki；Cron 非法（含 6 段）；Once `runAt` 过去；`timeoutMinutes` 越界；新建算出 `NextRunAt`；编辑改期清除 `Completed`；编辑改期且未完成保留；`Once && Completed` 时强制 `Enabled=false`；改 `TriggerType` 清 `Completed`；`taskId` 非本人 → NotFound。
4. 启停：停用清 `NextRunAt`；启用 Cron 重算；启用已完成 Once → 冲突；启用 `RunAt` 已过的未完成 Once → `NextRunAt = RunAt`。
5. 删除：任务与 run 软删；会话的 `ScheduleTaskId` 被写空串（假仓储断言 `ClearScheduleTaskIdByTaskAsync` 被调用、返回值影响最终断言）。
6. 到期扫描（`ScheduleRunner` 的纯逻辑部分抽成 `SchedulePlanner.Plan(due, active, now, interval)` 纯函数，便于单测，不启后台循环）：同一任务在 `_active` → 计划 `Skipped` 且 Once 置终态；多个 Cron 窗口合并为一条 `CatchUp`；否则 `Scheduled` → 计划 `NextRunAt = AfterRun`。
7. 执行（`ScheduleExecutor`，用假 `IAgentHost` / 假 `ISessionManager` / 假仓储；模型层不可运行但要验证）：
   - `NewSessionEachRun=true`：建会话 → 写 `AgentId` → 写 `ScheduleTaskId` → 写默认模型（Agent 有 Provider/ModelName 时）→ run 行带 `SessionId`；Agent 不存在 → 失败 run 且不建会话；绑定失败回滚软删。
   - `false`：复用最近一条有会话的 run；会话已删/工作区已改/未打标 → 改为新建并打标；复用会话正在运行 → `Skipped`。
   - `PermissionMode == BypassPermissions`、`AskUserHandlerAsync != null`、`SystemPrompt` 含 Agent 角色块、`EnableTools == true` 被断言（假 host 记录收到的 `AgentRunRequest`）。
   - 正常流（`TextDeltaEvent` + 结束）→ `Success`、摘要拼接、`TotalTokens` 写回；`ErrorEvent` / `ToolCallFailedEvent` / 异常 → `Failed`；超时（假 host 阻塞等 `linked.Token`）→ `Failed` 且 Error 为「执行超时（N 分钟）」；Once 终态 → `Completed/Enabled/NextRunAt` 落定。
   - 自动续跑（用假 `AgentRunHub` 或按 `AgentRunHub` 语义驱动 body 两次）：第一次尝试 `RunMetrics` 有量、第二次 `Reset` 后又有量 → `TotalTokens` 为两次之和；第一次尝试不写 run 终态（run 仍 `Running`）、第二次才写；`Input` 第二次为 `AutoContinuePrompt ?? "继续"`。
   - 发送即落库：body 进入后假 `IPendingUserMessageStore` 收到 `SaveUserMessageOnSendAsync(sessionId, task.Prompt)`；中断/超时路径调用了 `MarkInterrupted` + `Runs.Cancel`（替身断言）。
8. `ScheduleController` 参数校验与错误码：缺 `taskId` 400；非法 JSON 400；`runNow` 执行中 409；`toggle` 已完成 Once 409；`parse` 未配置模型 503（假 `IScheduleDraftModel` 抛 `InvalidOperationException`）；`detail`/`runs` 非本人 404。
9. `AuxUsagePurposes.ScheduleParse` 在 `AuxiliaryOptions.ApplyDefaults` 后被创建、`GetDefaultTask` 返回 `Llm / 90s`。
10. 前端纯函数（`node --experimental-strip-types --test`，追加进 `web/package.json` 的 `test:unit`）：`scheduleTime.test.ts`（`describeCron` 预设命中/原样、`utcOffsetLabel`（480→`UTC+8`、-300→`UTC-5`、330→`UTC+5:30`）、`runStats` 不计 `Skipped`/`Running`、`toLocalInput/fromLocalInput` 往返、`isFuture` 边界、`buildTriggerPayload` 各校验分支、`formatServerTime` 字面截取）；`scheduleDraft.test.ts`（模板常量、`applyPlusTemplate`、`mergeDraft` 保留旧值、`validateDraft` 缺字段报错）。

手工冒烟（真机）：① 新建 Cron 任务（每天 09:00）→ 列表/详情/触发卡显示与预计下次执行正确；② 点「立即执行」→ 时间线出现运行中 → 终态成功/失败，摘要与 tok 可见，点「打开会话 →」能进会话且能看到对话与工具执行；③ 该会话不出现在左侧会话列表与「全部会话」页，但能在任务时间线里进入，且进入后标题/项目/附件可用；④ 新建一次性任务改到 2 分钟后（或用短 Cron `*/1 * * * *`）观察自动触发与「已完成/自动停用」；⑤ 停用/启用/编辑/删除各状态正确；⑥ 对话创建走一遍（模板→AI 解析→配置卡改字段→创建）并验证解析失败时旧配置保留；⑦ 重启进程后，把某任务 `NextRunAt` 改到过去（或直接停进程跨过一个窗口）→ 启动后只补跑一次且标「补跑」；⑧ 旧数据库文件启动一次确认补列建表成功；`npm run i18n:check` 通过；⑨ **三栏拖放**（对照智能体页）：拖项目栏接缝改宽、拖任务列表栏接缝改宽（两条接缝互不串扰、各自独立持久化），刷新页面宽度保留；双击接缝复位；聚焦接缝后 `ArrowLeft/ArrowRight` ±16px、`Home` 复位；点任务栏收起钮收起/展开并刷新保留；窗口缩到 ≤760px 变单栏且无接缝无收起钮、进入任务详情可返回列表。
- 前端拖拽回归：左侧栏宽与任务栏宽互不影响，`luban.web.sideWidth` 与 `luban.web.schedulePanelWidth` 两个 localStorage 键各自独立；窄屏下面板无 `flex-basis`。

验证方式：`cd luban-agent && dotnet build LubanAgent.slnx`、`dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj`、`cd LubanAgentWebHost/web && npm run build && npm run i18n:check && npm run test:unit`。

## 8. 实施顺序

1. 数据层：`DbScheduleTask` / `DbScheduleRun` / `DbSession.ScheduleTaskId`；`DatabaseInitializer` 两处；`ScheduleTaskRepository` / `ScheduleRunRepository` / `SessionRepository` 新方法；`AgentHostBuilder` 注册。
2. 纯逻辑：`ScheduleClock`、`ScheduleParser`、`SchedulePrompt`、`SchedulePlanner`；先写测试（红→绿）。
3. 辅助模型用途：`AuxUsagePurposes.ScheduleParse` 三处 + 单测。
4. 服务与接口：`ScheduleService`、`WebScheduleService`、`WebScheduleDraftModel`、`ScheduleController`、DTO、错误文案（先登记 `err-messages.mjs`）。
5. 执行与调度：`ScheduleExecutor`、`ScheduleRunner`、`Program.cs` 启停接线、`SessionRepository` 过滤参数与各调用点改造。
6. 前端：路由 / `App.tsx` / `documentTitle` / `ProjectSidebar` / `Icons` / `sessionFallback` / `Chat.tsx` 兜底；`lib/schedules.ts`、`schedulePanel.ts`、`scheduleTime.ts`、`scheduleDraft.ts`；`pages/Schedules.tsx` + `pages/schedules/*`；`styles.css`；14 个 locale + `keys.generated.ts`；`package.json` `test:unit`。
7. 测试、冒烟、补文档（如需要，`LubanAgentWebHost` 侧现有文档索引如有则同步）。

## 9. 已定决策（审查后不留待定项）

- **「关联智能体」下拉的数据来源：不新增 `GET /schedule/options` 接口**。前端表单与配置卡统一用 `listAgents()`（`lib/agents.ts:22`，`GET /agent/list` 返回 `{ items }`）后 `filter(a => a.isOwner)`（`AgentSummary.isOwner`，`lib/types.ts:862`；先例 `Agents.tsx:253`），工作目录用 `bootstrap()?.workspaces ?? []` 后 `filter(w => w.type !== LLM_WIKI_TYPE)`（先例 `AgentFields.tsx:133`、`AgentProjectPicker.tsx:21`）。服务端 `/schedule/parse` 的提示词清单（§5.6）由 `IManagedAgentRepository.ListVisibleAsync(userId)`（`ManagedAgentRepository.cs:140`）再 `Where(a => a.UserId == userId)`、工作区由 `IWorkspaceManagementService.ListAsync()` 排除 `WorkspaceTypes.LlmWiki` 生成；落库前仍由 §5.2 的 `agent.UserId == userId` 与工作区校验兜底。
- **标签页标题：做兜底**。把 `lib/sessionFallback.ts` 的缓存暴露给 `documentTitle.sessionTitleOf`（找不到 store 时读该缓存取标题，仍没有才回落「未命名项目 / 未命名会话」），改动仅多读一个缓存，与 §5.5 的 `fallbackRevision` 共用。
- **配置键**：`LuBanAgent:Schedule:PollSeconds`（默认 `30`，范围 5–600）、`LuBanAgent:Schedule:Enabled`（默认 `true`）；关闭时 `ScheduleRunner` 不启循环（`/schedule/runNow` 仍可用）。
- **时间线默认条数**：最近 50 条，多余由 `/schedule/runs` 截断。
- **「超时 N 分钟」**：v1 只在详情「执行策略」卡展示（按视觉稿），编辑弹窗不暴露该字段；服务端保存时保留原值、新建默认 30，校验范围 1–1440 已在 §5.2（实现里保留该校验，为后续开放做底）。
- **「上次失败」状态 pill**：判定 `lastRunStatus == "Failed" && Enabled`；成功 / 跳过不显示。
- **`parse` 的 `history` / `previous`**：服务端按 §5.6 的上限二次截断（`history` 取最后 10 条、每条截 2000 字；`previous` 各字段超长截断），多余忽略，不报错。

## 附：关键假设核对表（本轮逐条对照代码）

| 假设 | 核对位置 |
|---|---|
| 侧栏 `.side-links` 当前顺序 智能体 → 知识库 → 插件 | `web/src/components/ProjectSidebar.tsx:618-635` |
| 图标注册表无 `alarm`，`IconName` 允许任意字符串 | `web/src/components/Icons.tsx:520/522`、`paths` |
| 路由分支集中、`closeOverlay` 无 `schedules` 分支 | `web/src/lib/router.ts:5-13/20/101/109/135/184` |
| 页面 Switch 需要显式 `Match`，否则落 `SessionListPage` | `web/src/App.tsx:131/173-194` |
| 标题分支在 `useDocumentTitle` 内按 `view.name` 切换 | `web/src/lib/documentTitle.ts:26-35` |
| `AgentDraft` 草稿可复用的模型调用通路（`IAuxChatInvoker`）与失败映射 | `LubanAgentWebHost/Services/WebAgentDraftService.cs:143`；`LubanAgentCore/Auxiliary/AuxModels.cs:102/146/180` |
| 新增辅助用途需改常量 + `GetDefaultTask` + `known` 三处 | `LubanAgentCore/Entities/DbAuxUsage.cs:37`；`AuxiliaryOptions.cs:159/182-188` |
| 草稿 JSON 解析可照抄「去围栏 / 截取花括号 / 失败降级不抛」 | `LubanAgentCore/Services/Agents/AgentDraftParser.cs:45/30` |
| 建会话 → 绑 Agent → 写默认模型的三步口径 | `LubanAgentWebHost/Services/WebAgentManagementService.cs:376`；`SessionRepository.cs:357/375` |
| 会话无 `ScheduleTaskId` 打标方法，需加仓储方法 | `LubanAgentCore/Repositories/SessionRepository.cs:375`；`ISessionManager` 无该方法 |
| `Run` 中心会抢占同会话旧轮次，`StartAsync` 立即返回 | `LubanAgentCore/Hosting/AgentRunHub.cs:94` 起 |
| `handle.Completion` 对 WebHost 不可见，不能 await | `LubanAgentCore/Hosting/AgentRunHandle.cs:479`（internal） |
| 进程内 `RunStreamingAsync` 无界面消费与回执折叠可参照 | `LubanAgentWebHost/Services/Init/SessionGateway.cs:85/384` |
| 不设 `AskUserHandlerAsync` 会等用户 | `luban-framework/LuBan.AIAgent/Hosting/AgentHost.cs:353` |
| 轮次级 Token 取 `AgentRunHandle.RunMetrics`（产品类 `Infrastructure.TurnMetrics`）而非框架同名类 | `LubanAgentCore/Hosting/AgentRunHandle.cs:284`；`AgentRunHub.cs:183-190`；`LubanAgentCore/Infrastructure/TurnMetrics.cs:64/91` |
| `BypassPermissions` 直接放行，但子智能体硬约束先于模式分发 | `luban-framework/LuBan.AIAgent/Abstractions/ToolConfirmationService.cs:39/830` |
| 提示词拼装顺序与「空则 null」 | `LubanAgentCore/Services/Agents/AgentPromptComposer.cs:38` |
| 会话查询共用点繁多，直接改本体有副作用 | `WebWorkspaceCacheService.cs:138/147/255`；`WebSessionService.cs:44/71/91/130/148`；`WebSessionSearchService.cs:130`；`WebSessionResolver.cs:124/137`；`ChatSessionService.cs:56/60` |
| 前端 `session` memo 找不到时只兜底草稿会话 | `web/src/pages/Chat.tsx:890` |
| 有现成 `/session/get` 与 `/session/workspaceId` 可拼最小摘要 | `WebSessionService.cs:183`、`WorkspaceIdAsync`；`SessionInfo` 字段 `ISessionManager.cs:161` |
| 侧栏运行指示只显示 store 里的会话 | `web/src/stores/sessionStatus.ts:96` |
| 建表/补列幂等先例、DI 注册位置、宿主启停顺序 | `DatabaseInitializer.cs:55/81/237/252/601`；`AgentHostBuilder.cs:91-108/264/283`；`Program.cs:306/415/443` |
| `LubanAgentCore` 无 Cronos 传递依赖，需显式引包 | `LubanAgentCore/LubanAgentCore.csproj`；`luban-framework/LuBan.Service/LuBan.Service.csproj:32` |
| 新增中文 `FailJson` 必须登记 `err-messages.mjs` | `LubanAgentWebHost/I18n/tools/apply-err-messages.mjs`、`err-messages.mjs` |
| 语言包 14 个、`gen-keys.mjs` 生成前端键类型 | `LubanAgentWebHost/I18n/locales/`；`I18n/tools/gen-keys.mjs` |
| 前端单测文件需显式追加进脚本 | `web/package.json:12` |
| 三栏拖拽照抄对象：两条 `SideResizer` 的 `Show` 条件与 `target` 差异 | `web/src/pages/Agents.tsx:540/543-545/547/692-694/696`；`components/SideResizer.tsx:47`；`lib/agentPanel.ts` |
| `lib/schedulePanel.ts` 照 `lib/agentPanel.ts` 的 8 字段 `ResizeTarget` 与 localStorage 键独立 | `web/src/lib/agentPanel.ts`；`web/src/lib/sidebar.ts:169`（`useNarrowViewport`） |
| 窄屏返回列表由子组件 `narrow` prop 渲染顶部返回钮，不是页面逻辑 | `pages/agents/AgentDetail.tsx:247-253`、`AgentDraftView.tsx:192`；`Agents.tsx:328/740/756` |
| 本人私有 Agent 过滤可用 `AgentSummary.isOwner`；工作区用 `bootstrap().workspaces` 排除 `LLM_WIKI_TYPE` | `lib/types.ts:862`；`pages/Agents.tsx:253`；`pages/agents/AgentFields.tsx:133`；`stores/app.ts` |
| `ScheduleTaskId` 空串哨兵与读取侧 `IsNullOrEmpty` 一致 | `SessionRepository.cs:375-381`；`DbSession.cs:104` |
| `ISessionWorkspaceQuery` 有 HTTP 实现与 3 个测试假件，不宜改接口 | `WebSessionService.cs:130`；`HttpSessionWorkspaceQuery`；`ManagementServiceUnitTest.cs:842` 等 |
| `WebSessionService.ListAsync` 响应形状是 `SessionInfo`，改仓储后须投影 | `WebSessionService.cs:44/1425`；`Client/HttpSessionManager.cs:82` |
| `AgentRunHub` 自动续跑会重复调用 body，`RunMetrics.Reset()` 在 `BeginAutoContinue` | `AgentRunHub.cs:183-190/205-235`；`AgentRunHandle.cs:353-370/336/278/281` |
| 熔断 `BreakForRunLimit` 走 `CancelForRunLimit()` 取消当前 CTS，须重抛 OCE 才进入续跑 | `AgentRunHandle.cs:314-328/786`；`AgentRunHub.cs:184-186` |
| `AgentRunHandle.Cancel()` 是 internal，WebHost 侧用 `AgentRunHub.Cancel(userId, sessionId, runId)` | `AgentRunHandle.cs:779`；`AgentRunHub.cs:315/391` |
| `SaveUserMessageOnSendAsync` + `SetPendingUserInput/SetUserPrompt` 是「发送即落库」先例 | `WebAgentService.cs:415-441`；`SessionManager.cs:229`；`AgentRunHandle.cs:517` |
| 事件上抛用 `AgentEventProtocol.ToFrame` → `AgentSseFrame.Create` → `handle.Publish` | `WebAgentService.cs:1228-1232`；`Protocol/Events/AgentSseFrame.cs:43` |
| `AgentApiJson` 置 `WhenWritingNull`（null 属性省略） | `LubanAgentCore/Protocol/AgentApiJson.cs:35-40` |
