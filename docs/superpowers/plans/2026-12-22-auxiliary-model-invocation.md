# 一次性辅助模型调用统一封装 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把 7 个一次性辅助模型调用（会话自动命名、Git 提交信息、工具安全审查、提示词改写、Agent 草稿补全、PRD 拆分、迭代用例生成）收敛到 Core 统一执行器 `IAuxChatInvoker`，支持 LLM 与本地非 LLM 模型双后端、按任务配置/降级、统一 `TokenBudgetScope` 用途标注与 `DbAuxUsage` 用量落库，同时保持各调用点对外行为与错误文案不变。

**Architecture:** `LubanAgentCore/Auxiliary/` 提供统一契约（`AuxRequest`/`AuxInvocationResult`/`IAuxLocalModel`）、按用途配置的 `AuxiliaryOptions`（兼容旧配置键）、统一执行器 `AuxChatInvoker`（`Auto`/`Llm`/`Local`，本地高置信优先、失败/低置信按策略回退 LLM，超时与外部取消区分）以及唯一的用量映射/落库实现（`AuxUsageMapper`/`IAuxUsageStore`）。Core 与 WebHost 的 7 个角色只负责构造消息/本地输入并把执行结果映射回各自既有结果或错误信封；DI 在 `AgentHostBuilder` 统一注册。

**Tech Stack:** C# / .NET 10、Microsoft.Extensions.AI（`IChatClient`/`ChatResponse`/`UsageDetails`）、Microsoft.Extensions.Configuration、MSTest、`LuBan.AIAgent` 2026.12.23.2。

**Spec:** `docs/superpowers/specs/2026-12-22-auxiliary-model-invocation-design.md`

## Global Constraints

- 不改框架包 `LuBan.AIAgent`（版本保持 `2026.12.23.2`），只在 luban-agent 内实现。
- 本批不实现具体本地非 LLM 模型；只落地 `IAuxLocalModel` 契约、DI 注册点、假本地模型单测和本地 LLM 配置示例（如 `ollama:qwen3:4b`）。
- 7 个用途常量（`AuxUsagePurposes`）必须统一落 `DbAuxUsage`：`title`、`git_commit_message`、`tool_security_review`、`prompt_optimize`、`agent_draft`、`prd_split`、`iteration_test_cases`；标题额外保留 `DbSession.TitleTokens`。
- 配置优先级：新配置 `LuBanAgent:Auxiliary:Tasks:<purpose>:*` > 旧配置（`LuBanAgent:TokenBudget:AutoNameModel`、`LuBanAgent:ToolSecurityReview:Enabled/TimeoutSeconds`）> 代码默认值。
- 外部取消（调用方 `CancellationToken` 已取消）必须原样抛出 `OperationCanceledException`；执行器自身超时统一返回 `AuxFailureKind.Timeout`，不得与外部取消混淆。
- 安全审查低置信/超时/异常绝不默认放行：回退普通确认框（`ToolSecurityReviewer.ReviewAsync` 返回 `null`）。
- 空 workspace 归属按空串落库，本批不特殊处理。
- 保持每个调用点既有对外行为：提示词改写 504/503/502 文案、Agent 草稿 `TimeoutException`/`InvalidOperationException`、PRD 拆分与迭代用例的 503/504/502 失败信封、Git 提交信息/会话命名失败返回 `null`。
- 提交时排除工作区中无关改动：`LubanAgentWebHost/web/src/components/InfoDialogs.tsx`、`docs/实施设计-WebHost对话沙箱-方案对比.md`。

## Review Focus

- 任务配置指定模型不可用且 `AllowSessionFallback=false`：必须直接返回 `ModelUnavailable`，不能偷偷回退会话模型。
- `Auto` 下本地模型高置信（`>= MinLocalConfidence`）返回空/空白文本：不得当成功，应按未作答回退 LLM。
- `Local` 且 `FallbackToLlm=false` 时本地异常或低置信：不得发起任何 LLM 调用，返回 `NotAnswered`/`LocalUnavailable`。
- 供应商返回用量但 `IAuxUsageStore.AddAsync` 抛异常：调用仍应成功返回文本，只记录告警。
- 旧配置键与新配置键同时存在：新配置生效，旧键不得覆盖。

---

### Task 1: Core 辅助调用契约、配置、用量映射与执行器

**Files:**
- Create: `LubanAgentCore/Auxiliary/AuxiliaryOptions.cs`
- Create: `LubanAgentCore/Auxiliary/AuxModels.cs`
- Create: `LubanAgentCore/Auxiliary/AuxUsageStore.cs`
- Create: `LubanAgentCore/Auxiliary/AuxChatInvoker.cs`
- Modify: `LubanAgentCore/Entities/DbAuxUsage.cs`（新增 5 个用途常量）
- Modify: `LubanAgentCore/GlobalUsings.cs`、`LubanAgentWebHost/GlobalUsings.cs`（`global using LubanAgentCore.Auxiliary;`）
- Modify: `LubanAgentCore/Hosting/AgentHostBuilder.cs`（注册配置、本地模型目录、用量存储与执行器）

**Interfaces:**
- Produces: `AuxBackendKind {Auto,Llm,Local}`；`AuxiliaryOptionsLoader.Load(IConfiguration)` / `GetDefaultTask(string)` / `ResolveTask(AuxiliaryOptions,string)`；`AuxTaskOptions`；`AuxAttribution`、`AuxLocalInput`、`AuxLocalOutput`、`IAuxLocalModel`、`AuxLocalModelCatalog`、`AuxRequest`、`AuxUsage`、`AuxFailureKind`、`AuxInvocationResult`；`IAuxUsageStore`、`AuxUsageMapper.FromUsage/ToRow`；`IAuxChatInvoker.InvokeAsync(AuxRequest, CancellationToken)`。

- [x] **Step 1: 定义配置与任务默认值** — `AuxiliaryOptionsLoader` 绑定 `LuBanAgent:Auxiliary`；默认任务：title 10s；git_commit_message llm 30s/2048；tool_security_review auto 启用/5s/200/温度 0/最低置信 0.75；prompt_optimize llm 30s；agent_draft llm 90s；prd_split llm 300s/32000；iteration_test_cases llm 300s/32000；合并旧配置键且新配置优先。
- [x] **Step 2: 定义本地模型契约与查找目录** — `IAuxLocalModel` 含 `ModelId/Purposes/IsAvailable/PredictAsync`；`AuxLocalModelCatalog.Find(purpose, modelId)` 过滤不可用与不支持用途。
- [x] **Step 3: 实现用量映射与落库** — `AuxUsageMapper.FromUsage` 无用量或合计 `<=0` 返回 `null`，总量缺失按 input+output 回算；`ToRow` 空归属落空串、`RequestCount=1`；`DbAuxUsageStore` 每次 `new AuxUsageRepository().AddAsync(row)`。
- [x] **Step 4: 实现 `AuxChatInvoker`** — 解析任务→`Enabled=false` 返回 `Disabled`→按请求/任务/默认取超时→`Auto`/`Local` 尝试本地（仅非空文本且置信度达标采用，不记 token；超时/异常/低置信回退）→`Llm`/回退 LLM 解析候选（请求覆盖或任务 `LlmModel`；未配置或允许回退时调 `selection.ResolveQualifiedModelNameAsync`）→逐个 `CreateChatClient` 容错→`TokenBudgetScope.Enter(sessionId,null,purpose,null,userId,workspaceId)` 内调用 `GetResponseAsync`→统一映射/落库（失败仅告警）→外部取消重抛、自身超时返回 `Timeout`。
- [x] **Step 5: 注册 DI** — `AgentHostBuilder` 注册 `AuxiliaryOptions`、`AuxLocalModelCatalog`、`IAuxUsageStore→DbAuxUsageStore`、`IAuxChatInvoker→AuxChatInvoker`。

### Task 2: 核心角色迁移（标题、Git 提交信息、安全审查、提示词改写）

**Files:**
- Modify: `LubanAgentCore/Services/SessionAutoNamer.cs`、`SessionAutoNameRunner.cs`、`LubanAgentCore/Hosting/AutoNameAgentHost.cs`
- Modify: `LubanAgentWebHost/Services/Git/GitCommitMessageGenerator.cs`、`WorkspaceGitService.cs`
- Modify: `LubanAgentWebHost/Services/Security/ToolSecurityReviewer.cs`
- Modify: `LubanAgentWebHost/Services/WebAgentService.cs`

**Interfaces:**
- Consumes: Task 1 的 `IAuxChatInvoker`、`AuxRequest`、`AuxAttribution`、`AuxUsagePurposes`。
- Produces: 各角色新构造签名：`SessionAutoNamer(IAuxChatInvoker, TokenBudgetOptions)`、`GitCommitMessageGenerator(IAuxChatInvoker, AuxAttribution?)`、`ToolSecurityReviewer(IAuxChatInvoker?, workspaceRoot, sessionId, userId, workspaceId)`；`ISessionAutoNamer.AutoSessionNameWithUsageAsync(string?, string, AuxAttribution, CancellationToken)` 默认接口重载。

- [x] **Step 1: 迁移会话自动命名** — 新重载携带归属身份；`AutoNameRunner` 新增可选 `workspaceId` 并构造 `AuxAttribution(userId, workspaceId, sessionId)`；标题用量由执行器落 `DbAuxUsage`，同时返回 `AutoNameResult(title, totalTokens)` 供 `DbSession.TitleTokens` 保留；旧接口/旧重载保留默认实现，测试替身无需改动。
- [x] **Step 2: 迁移 Git 提交信息** — 生成器只构造消息/本地输入并委托执行器，结果映射为 `GitCommitMessageResult/ToGitUsage`；`WorkspaceGitService` 从请求作用域取 `IAuxChatInvoker`，携带 `UserId/WorkspaceId/Repo`，删除原 `RecordAuxUsageAsync` 与手工 `DbAuxUsage` 写入。
- [x] **Step 3: 迁移工具安全审查** — 审查器构造 `AuxRequest(ToolSecurityReview)`，携带 `LocalInput(script, Metadata{toolName, workingDirectory, workspaceRoot})`、温度 0/200 tokens；失败返回 `null` 退回普通确认；删除内部用量落库与映射代码；`WebAgentService.ChatAsync` 不再读取旧配置段，直接构造审查器并传 `ReviewAsync`。
- [x] **Step 4: 迁移提示词改写** — `WebAgentService.OptimizeAsync` 改为取 `IAuxChatInvoker` 调用 `PromptOptimize`，将 `Disabled/MissingSelection/MissingRouter/NoModelSelected/ModelUnavailable/Timeout` 映射回既有 503/504/502 文案；删除 `OptimizeTimeout`。

### Task 3: WebHost 剩余角色迁移与配置段

**Files:**
- Modify: `LubanAgentWebHost/Services/WebAgentDraftService.cs`（`WebAgentDraftModel`）
- Modify: `LubanAgentWebHost/Services/Prd/PrdSplitService.cs`
- Modify: `LubanAgentWebHost/Services/Prd/IterationTestService.cs`
- Modify: `LubanAgentWebHost/appsettings.json`

**Interfaces:**
- Consumes: Task 1 的 `IAuxChatInvoker`、`AuxRequest`；`IUserContext.UserId`。
- Produces: `WebAgentDraftModel(IAuxChatInvoker, IUserContext?)`、`PrdSplitService(PrdSyncService, IAuxChatInvoker, IUserContext?)`、`IterationTestService(PrdSyncService, IProjexClient, IYunxiaoSettingsService, PrdReceiptStore, IAuxChatInvoker, IUserContext?)`；`appsettings.json` 中 `LuBanAgent:Auxiliary` 段（保留 `ToolSecurityReview` 旧段兼容）。

- [x] **Step 1: 迁移 Agent 草稿补全** — 构造 `AuxRequest(AgentDraft)`，保留系统提示+多轮消息角色映射；`MissingSelection/NoModelSelected/Disabled` 与 `MissingRouter/ModelUnavailable` 映射为既有 `InvalidOperationException` 文案，`Timeout` 映射 `TimeoutException`，Token 取 `result.Usage?.TotalTokens ?? 0`。
- [x] **Step 2: 迁移 PRD 拆分** — 构造 `AuxRequest(PrdSplit)`（System=`PrdSplitPlanner.SystemInstruction`、User=`BuildUserPrompt`），按 `AuxFailureKind` 恢复既有 503/504/502 失败信封，解析/计划结构不变。
- [x] **Step 3: 迁移迭代用例生成** — 构造 `AuxRequest(IterationTestCases)`（System=`SystemInstruction`），按 `AuxFailureKind` 恢复既有 503/504/502 失败信封，解析/合并逻辑不变。
- [x] **Step 4: 更新 `appsettings.json`** — 增加 `LuBanAgent:Auxiliary`（`DefaultBackend=auto`、`DefaultTimeoutSeconds=30` 与 7 个任务默认项），注释说明本地 LLM 写法与旧配置兼容。

### Task 4: 测试更新、新增执行器单测与验证

**Files:**
- Modify: `LubanAgent.Tests/GitCommitMessageGeneratorUnitTest.cs`
- Modify: `LubanAgent.Tests/ToolSecurityReviewerUnitTest.cs`
- Create: `LubanAgent.Tests/AuxiliaryInvokerUnitTest.cs`

**Interfaces:**
- Consumes: Task 1–3 的执行器与角色构造签名。

- [x] **Step 1: 更新 Git 生成器单测** — 用 `AuxChatInvoker(selection, router, new AuxiliaryOptions(), new AuxLocalModelCatalog(), NoopUsageStore)` 构造生成器并传 `AuxAttribution`；保留 4 个断言：文本+用量映射、无用量、总量缺失按 input+output 回算、模型选择缺失返回 `null`。
- [x] **Step 2: 迁移安全审查用量映射测试并补角色测试** — 原 `BuildAuxUsage` 用例改为 `AuxUsageMapper.FromUsage/ToRow`；新增 `ReviewAsync` 成功解析+脚本元数据断言、失败/未注册执行器返回 `null`。
- [x] **Step 3: 新增 `AuxiliaryInvokerUnitTest`** — 覆盖：LLM 路径 `TokenBudgetScope` 用途/归属与 `DbAuxUsage` 落库、任务模型失败回退会话模型（及禁用回退返回 `ModelUnavailable`）、`MissingSelection/NoModelSelected/MissingRouter/ModelUnavailable` 分类、自身超时 `Timeout`、外部取消重抛、用量落库异常仍成功、无用量不落库、`Auto` 本地高置信不调 LLM 不记账、低置信/本地异常回退 LLM、`Llm` 跳过本地、`Local` 无回退返回 `NotAnswered/LocalUnavailable`、`Enabled=false` 返回 `Disabled`、旧配置兼容与新配置优先。
- [x] **Step 4: 构建与运行相关测试** — 使用影子输出目录避免锁定运行中的 WebHost：
  `dotnet build LubanAgent.Tests/LubanAgent.Tests.csproj -c Debug -p:OutDir="<shadow>\bin\" --nologo -v q`（0 error）；
  `dotnet vstest "<shadow>\bin\LubanAgent.Tests.dll" --TestCaseFilter:"FullyQualifiedName~AuxiliaryInvokerUnitTest|...|FullyQualifiedName~TokenBudgetUnitTest"` → 166 passed, 0 failed。
- [x] **Step 5: 提交** — 仅暂存本任务相关文件（Core/Auxiliary、迁移的 7 个角色与调用点、`DbAuxUsage`、`GlobalUsings`、`AgentHostBuilder`、`appsettings.json`、测试、设计文档与计划文档），排除 `InfoDialogs.tsx` 与 `docs/实施设计-WebHost对话沙箱-方案对比.md`。