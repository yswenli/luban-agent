# 一次性辅助模型调用统一封装设计（含本地模型 / LLM 双后端）

- 日期：2026-12-22
- 状态：已确认
- 涉及仓库：`luban-agent`（`LubanAgentCore` + `LubanAgentWebHost` + 配置 + 测试）
- 不改框架仓库 `luban-framework`（`LuBan.AIAgent` 包版本不变）

## 1. 意图

luban-agent 里已经有一批“一次性辅助模型调用”：它们不装配工具、不读会话历史、不进入当前对话 agent 上下文，只把一段固定提示词交给模型并解析结果。目前 7 个调用点各自直接依赖 `IAgentModelSelection` + `IProviderRouter.CreateChatClient`，模型解析、超时、取消分类、`TokenBudgetScope` 标注、用量映射、落库逻辑各自复制一份，口径已经分叉：

- 三个“专用 agent”里：会话自动命名只写 `DbSession.TitleTokens`（不进项目辅助用量 `DbAuxUsage`）；Git 提交信息的用量由调用方 `WorkspaceGitService` 落库；安全审查在审查器内部自己写 `DbAuxUsage`，并重复实现了一份 `UsageDetails → DbAuxUsage` 的映射。
- 另外四个同类调用（提示词改写、Agent 草稿补全、PRD 拆分、迭代用例生成）连 `TokenBudgetScope` 用途和辅助用量记账都没有。
- 将来要把某个辅助任务切到本地模型（本地部署的 LLM，或本地非 LLM 小模型/规则），每处都要重写一遍调用代码，无法统一降级和观测。

本次目标是把所有这些一次性辅助调用收敛到一个统一的执行器与角色约定上，把 **LLM（含云端与本地部署的 Ollama/兼容端点）** 与 **本地非 LLM 模型** 都作为一等后端设计进去，并统一用量口径。

## 2. 目标 / 非目标

**目标**

- 在 `LubanAgentCore` 提供统一入口 `IAuxChatInvoker`，承接所有一次性辅助模型调用。
- 统一处理：按任务解析模型（含每任务模型覆盖与回退）、创建 ChatClient、超时与取消分类、`TokenBudgetScope` 标注、调用、用量归一化、按用途写 `DbAuxUsage`（失败只告警）。
- 后端抽象同时支持：
  1. **LLM 后端**：走 `IProviderRouter.CreateChatClient`，供应商可以是云端 LLM，也可以是本地部署的 LLM（如 Ollama 预设、本地 OpenAI 兼容端点）；本地 LLM 仍记 token 用量。
  2. **本地模型后端**：通过 `IAuxLocalModel` 插件接口接入本地非 LLM 推理（ONNX 嵌入/分类器、规则引擎等）；不消耗 token，不写 `DbAuxUsage`，只记诊断日志。
- 每个任务可配置后端策略：`llm` / `local` / `auto`（优先本地模型，不可用/低置信/未作答时按策略回退 LLM），以及独立的模型覆盖、超时、降级开关。
- 迁移全部 7 个调用点，保持各自现有对外行为（返回结构、错误码/错误文案、安全审查不默认放行、命名保留默认标题等）不变。
- 三个专用角色的业务逻辑（提示词、输入裁剪、输出清洗/JSON 解析、业务判定）保留在各自类里，但它们变成薄角色，不再自己建客户端、设作用域、算用量、写库。
- 辅助用量口径统一：所有 7 个任务的 LLM 调用都按用途记入 `DbAuxUsage`；会话自动命名继续保留 `DbSession.TitleTokens` 以兼容会话详情展示。

**非目标**

- 不修改框架 `LuBan.AIAgent` 的契约与包版本。
- 不迁移 `ContextCompactor`（会话上下文压缩，依赖专用 `CompactionChatClient` 与上下文窗口计算，属回合链路而非一次性辅助调用）与 `PetIntentMatcher`（桌宠意图匹配，纯本地嵌入最近邻，不是 LLM 调用；仅作为本地模型的现有先例）。
- 不改变主 agent 的对话上下文、工具装配、流式输出与回合预算语义。
- 不新增模型二进制包下载/训练；不新建本地模型管理 UI；配置通过 `appsettings`（及既有配置入口）生效。
- 不改变 `DbAuxUsage` 表结构；不新增用量面板维度（新增用途会自然并入现有“辅助调用”汇总）。

## 3. 现状盘点

| # | 调用点 | 位置 | 当前模型/超时 | 当前作用域标注 | 当前用量记账 |
|---|---|---|---|---|---|
| 1 | 会话自动命名 `SessionAutoNamer` | `LubanAgentCore/Services/SessionAutoNamer.cs` | `selection.Resolve(sessionId)`；`TokenBudget:AutoNameModel` 专用模型失败回落会话模型；10s | `TokenBudgetScope.Enter(sessionId, null, "title")` | 返回 `TotalTokens` → `SessionAutoNameRunner` 写 `DbSession.TitleTokens`；不写 `DbAuxUsage` |
| 2 | Git 提交信息 `GitCommitMessageGenerator` | `LubanAgentWebHost/Services/Git/GitCommitMessageGenerator.cs` | 全局模型；30s；`MaxOutputTokens=2048`；OCE 直接向上抛 | `Enter(null, null, AuxUsagePurposes.GitCommitMessage)` | 返回 `GitCommitUsage` → `WorkspaceGitService.RecordAuxUsageAsync` 写 `DbAuxUsage` |
| 3 | 工具安全审查 `ToolSecurityReviewer` | `LubanAgentWebHost/Services/Security/ToolSecurityReviewer.cs` | 会话模型；5s；`Temperature=0`、`MaxOutputTokens=200`；外部取消重抛，超时返回 null | `Enter(sessionId, null, ToolSecurityReview, null, userId, workspaceId)` | 审查器内部 `BuildAuxUsage` + `new AuxUsageRepository().AddAsync` 写 `DbAuxUsage` |
| 4 | 提示词改写 `WebAgentService.OptimizeAsync` | `LubanAgentWebHost/Services/WebAgentService.cs` | `selection.Resolve(input.SessionId)`；30s | 无 | 无 |
| 5 | Agent 草稿补全 `WebAgentDraftModel.CompleteAsync` | `LubanAgentWebHost/Services/WebAgentDraftService.cs` | 全局模型；90s；超时转 `TimeoutException` | 无 | 返回 `Tokens` → `AgentDraftService` 累加到草稿 `TotalTokens` |
| 6 | PRD 拆分 `PrdSplitService.PreviewAsync` | `LubanAgentWebHost/Services/Prd/PrdSplitService.cs` | 全局模型；300s；`MaxOutputTokens=32000` | 无 | 无 |
| 7 | 迭代用例生成 `IterationTestService.GenerateAsync` | `LubanAgentWebHost/Services/Prd/IterationTestService.cs` | 全局模型；300s；`MaxOutputTokens=32000` | 无 | 无 |

共同的重复样板：`selection`/`router` 判空 → `CreateChatClient` 捕获 `InvalidOperationException` → linked CTS + 超时 → `[System, User]` + `ChatOptions{Reasoning=None,...}` → `GetResponseAsync` → `UsageDetails` 取数 → provider/model 拆分 → `DbAuxUsage` 映射/落库。

## 4. 方案取舍

| 方案 | 做法 | 结论 |
|---|---|---|
| 一：Core 统一执行器 + 保留三个薄角色（选定） | 新增 `IAuxChatInvoker` 负责模型解析、后端选择、调用、超时、用量；各角色保留提示词与解析 | 公共逻辑一处演进；LLM/本地模型可切换；对 7 个调用点改造成本可控 |
| 二：只抽静态工具类 | 一个静态 `AuxChat.CompleteAsync` 辅助方法，不管落库与配置 | 改动最小，但用量与后端策略仍散落各处，标题不进 `DbAuxUsage` 的问题照旧，不采用 |
| 三：`AuxAgentBase` 模板基类 / 多轮辅助 agent 框架 | 每个用途继承基类，支持多轮与工具 | 对一次性调用过重，继承耦合强；本次不采用，未来若出现需要多轮/工具的辅助 agent，可在方案一之上扩展 |

补充澄清（已与需求方确认）：**“本地模型还是用 LLM”两者都纳入统一后端抽象**——本地部署的 LLM 与云端 LLM 都走 LLM 后端（区别只是 `LlmModel` 指向本地 provider/model）；本地非 LLM 小模型（ONNX 嵌入/分类器、规则等）走本地模型后端。

## 5. 详细设计

### 5.1 分层与文件

新增目录 `LubanAgentCore/Auxiliary/`：

| 类型 | 职责 |
|---|---|
| `AuxiliaryOptions` / `AuxTaskOptions` | 配置模型：默认后端、每任务后端/模型/超时/降级/阈值 |
| `AuxBackendKind` | 枚举：`Auto` / `Llm` / `Local` |
| `AuxRequest` / `AuxAttribution` / `AuxInvocationResult` | 请求、归属（userId/workspaceId/sessionId/repo）、结果（文本、置信度、实际后端、模型、用量、失败类型） |
| `IAuxChatInvoker` / `AuxChatInvoker` | 唯一执行入口 |
| `IAuxLocalModel` / `AuxLocalInput` / `AuxLocalOutput` | 本地非 LLM 模型插件契约与注册表 |
| `IAuxUsageStore` / `DbAuxUsageStore` / `AuxUsageMapper` | 用量归一化与落库的唯一实现（替代两份重复映射） |

`AuxUsagePurposes`（`LubanAgentCore/Entities/DbAuxUsage.cs`）补充常量：`SessionTitle = "title"`（保持既有审计用途不漂移）、`PromptOptimize = "prompt_optimize"`、`AgentDraft = "agent_draft"`、`PrdSplit = "prd_split"`、`IterationTestCases = "iteration_test_cases"`；既有 `GitCommitMessage`、`ToolSecurityReview` 不变。

### 5.2 统一执行器契约

```csharp
namespace LubanAgentCore.Auxiliary;

public enum AuxBackendKind { Auto = 0, Llm = 1, Local = 2 }

public enum AuxFailureKind
{
    None = 0, Disabled, Unavailable, Timeout, NotFound, Error, NotAnswered
}

public sealed record AuxAttribution(
    string? UserId = null,
    string? WorkspaceId = null,
    string? SessionId = null,
    string? Repo = null);

public sealed record AuxRequest
{
    public required string Purpose { get; init; }
    public required IReadOnlyList<ChatMessage> Messages { get; init; }
    /// <summary>本地非 LLM 后端输入（文本 + 结构化上下文）；LLM 后端不使用。</summary>
    public AuxLocalInput? LocalInput { get; init; }
    public AuxAttribution Attribution { get; init; } = new();
    public TimeSpan? Timeout { get; init; }
    public string? LlmModelOverride { get; init; }
    public int? MaxOutputTokens { get; init; }
    public double? Temperature { get; init; }
    public bool DisableReasoning { get; init; } = true;
    /// <summary>为 true 时 LLM 用量写 DbAuxUsage（默认 true）；本地后端忽略。</summary>
    public bool RecordUsage { get; init; } = true;
}

public sealed record AuxUsage(
    string? Provider,
    string? ModelName,
    int TotalTokens,
    int? InputTokens,
    int? CachedInputTokens,
    int? ReasoningTokens,
    int? OutputTokens);

public sealed record AuxInvocationResult
{
    public bool Ok { get; init; }
    public string? Text { get; init; }
    /// <summary>本地模型给出的置信度（0~1）；LLM 后端为 null。</summary>
    public double? Confidence { get; init; }
    public AuxBackendKind Backend { get; init; }
    public string? Model { get; init; }
    public AuxUsage? Usage { get; init; }
    public AuxFailureKind Failure { get; init; }
    public string? ErrorMessage { get; init; }
}

public interface IAuxChatInvoker
{
    Task<AuxInvocationResult> InvokeAsync(AuxRequest request, CancellationToken ct = default);
}
```

`AuxChatInvoker` 构造注入（不使用 `IServiceProvider` 懒解析，见 5.7 生命周期）：
`IAgentModelSelection`、`IProviderRouter`、`IOptions<AuxiliaryOptions>`、`IEnumerable<IAuxLocalModel>`、`IAuxUsageStore`。

请求由各角色构造：`Messages` 按现有 `[System, User]` 口径组装；可走本地后端的任务同时填写 `LocalInput`（如安全审查传 `ExtractScript` 文本，`Metadata` 带 `toolName`、`workingDirectory`、`workspaceRoot`；自动命名传 `NormalizeInput` 文本），其余任务的 `LocalInput` 可置空（此时 `auto`/`local` 按“本地不可用”处理）。执行器返回的 `ErrorMessage` 只放安全摘要（异常类型/简短原因，不含密钥或完整请求），由角色映射成各自既有对外文案。

### 5.3 后端选择与降级（LLM / 本地模型）

任务配置确定后端链：

| 配置 `Backend` | 尝试顺序 | 说明 |
|---|---|---|
| `llm` | 仅 LLM | 默认；云端或本地 LLM 都由 `LlmModel` 决定 |
| `local` | 仅本地非 LLM | 本地模型未注册/不可用/低置信/未作答时，`FallbackToLlm=true` 才回退 LLM，否则返回失败 |
| `auto` | 本地非 LLM → LLM | 本地模型存在且给出 `Answered=true` 且 `Confidence ≥ MinLocalConfidence` 时直接采用本地结果，不调用 LLM、不记 token；否则自动回退 LLM（相当于 `FallbackToLlm=true`） |

**LLM 后端流程**

1. 解析模型候选链：
   - 候选 1：请求的 `LlmModelOverride`，否则任务配置 `Auxiliary:Tasks:<purpose>:LlmModel`（旧配置别名见 5.5）。
   - 候选 2（可选回退，`AllowSessionFallback=true` 时，默认 true）：`selection.ResolveQualifiedModelNameAsync(attribution.SessionId, ct)`（无会话时取全局选中模型）。
   - 去重、去空白；逐个 `router.CreateChatClient(model)`，遇 `InvalidOperationException` 记 Warn 并尝试下一个；全部失败返回 `Unavailable`。
   - 该回退机制覆盖会话自动命名的“专用命名模型不可用时回落会话模型”，也允许其它任务配置专用便宜模型/本地 LLM。
2. linked CTS：`CreateLinkedTokenSource(ct)` + `CancelAfter(任务超时)`。
3. 在 `using (TokenBudgetScope.Enter(sessionId, null, purpose, null, userId, workspaceId))` 内调用一次非流式 `GetResponseAsync(messages, chatOptions, timeout.Token)`：
   - `chatOptions`：`DisableReasoning=true` 时 `Reasoning=None`；`Temperature`、`MaxOutputTokens` 有值时写入。
   - 仍经 `ProviderRouter` 的既有装饰链：审计 JSONL 的 `purpose` 正确、不占回合预算；`UsageBreakdownService` 已过滤非 `turn` 用途，不污染会话输入构成统计。
4. 用量：`AuxUsageMapper.From(response.Usage, qualifiedModel)` 归一化（total 缺省为 input+output；无用量或 total≤0 返回 null）；`RecordUsage=true` 时写 `DbAuxUsage`（`Purpose`、`UserId`、`WorkspaceId`、`Repo`、`Provider`、`ModelName`、各分项 token、`RequestCount=1`、`CreateTime=Now`），落库异常只 Warn，不影响结果。模型名按第一个 `:` 拆 provider/model（沿用现有口径）。
5. 返回 `AuxInvocationResult`（`Text` 取 `response.Text`；`Backend=Auto` 实际落回 `Llm`；`Model` 为实际使用的限定名）。

**本地非 LLM 后端流程**

1. 从注入的 `IEnumerable<IAuxLocalModel>` 中找 `Purposes` 含当前 `purpose`、`IsAvailable` 为 true 的模型；若任务配置了 `LocalModelId` 则还必须匹配 `ModelId`。找不到视为本地不可用（不记失败日志或只记 Debug）。
2. 调用 `PredictAsync(AuxLocalInput, timeout.Token)`；超时与异常按“本地未作答”处理并按配置降级或返回失败。
3. 仅当 `Answered=true && Confidence ≥ MinLocalConfidence`（默认 0.75，可配置）才采用其 `Text` 作为最终结果；否则视为 `NotAnswered`，按后端链回退 LLM。
4. 本地后端不创建 ChatClient、不写 `DbAuxUsage`、不产生 token 计数；写一条结构化 Info 日志：`purpose / modelId / confidence / elapsedMs / answered`。
5. **安全审查约束**：本地模型用于 `tool_security_review` 时，低置信/未作答必须回退 LLM（`auto`）或退回普通弹框（`llm` 失败/`local` 失败），任何情况下不能因本地模型未作答而默认放行；本地模型给出的 `alert` 原因仍按现有解析与展示链路处理。

**本地模型契约**

```csharp
public sealed record AuxLocalInput(
    string Purpose,
    string Text,
    IReadOnlyDictionary<string, string?> Metadata);

public sealed record AuxLocalOutput(
    bool Answered,
    string? Text,
    double Confidence);

public interface IAuxLocalModel
{
    string ModelId { get; }
    IReadOnlyCollection<string> Purposes { get; }
    bool IsAvailable { get; }
    Task<AuxLocalOutput> PredictAsync(AuxLocalInput input, CancellationToken ct = default);
}
```

本地模型来源：
- **本地 LLM**：不实现 `IAuxLocalModel`，直接给任务配置 `LlmModel: "ollama:<model>"`（ProviderHelper 已有 Ollama 本地预设，输出仍走 OpenAI 兼容 ChatClient），后端配 `llm` 或 `auto` 均可；用量按 `Provider=ollama`、`ModelName=<model>` 正常记账。
- **本地非 LLM 模型**：由宿主/核心注册 `IAuxLocalModel` 实现。可复用现有 `IEmbeddingGenerator`（`OnnxEmbeddingGenerator`，`PetIntentMatcher` 同款能力）或 ONNX 分类器/规则引擎。首个可选接入点是 `tool_security_review` 的本地预审器；不注册任何实现时，`auto` 直接走 LLM，`local` 返回 `Unavailable`，系统行为与现在一致。

### 5.4 配置设计

在 `appsettings.json` 增加（均为可选，缺省走代码默认值）：

```json
"LuBanAgent": {
  "Auxiliary": {
    "DefaultBackend": "auto",
    "DefaultTimeoutSeconds": 30,
    "Tasks": {
      "title":               { "Backend": "auto", "TimeoutSeconds": 10, "AllowSessionFallback": true },
      "git_commit_message":  { "Backend": "llm",  "TimeoutSeconds": 30, "MaxOutputTokens": 2048 },
      "tool_security_review":{ "Enabled": true, "Backend": "auto", "TimeoutSeconds": 5, "MinLocalConfidence": 0.75, "AllowSessionFallback": true },
      "prompt_optimize":     { "Backend": "llm",  "TimeoutSeconds": 30 },
      "agent_draft":         { "Backend": "llm",  "TimeoutSeconds": 90 },
      "prd_split":           { "Backend": "llm",  "TimeoutSeconds": 300, "MaxOutputTokens": 32000 },
      "iteration_test_cases":{ "Backend": "llm",  "TimeoutSeconds": 300, "MaxOutputTokens": 32000 }
    }
  }
}
```

字段语义（`AuxTaskOptions`）：`Enabled`（默认 true；false 时立即返回 `Disabled`）、`Backend`、`LlmModel`（可空；非空时直接作为首选限定模型，如 `ollama:qwen3:4b`，未配则用会话/全局选中模型）、`AllowSessionFallback`（默认 true：指定 `LlmModel` 创建失败时是否回退会话模型）、`TimeoutSeconds`、`MaxOutputTokens`、`Temperature`、`DisableReasoning`（默认 true）、`LocalModelId`、`MinLocalConfidence`、`FallbackToLlm`（默认 true；`auto` 下恒为 true）。

**旧配置兼容（优先级：新配置 > 旧配置 > 代码默认）**

- `LuBanAgent:TokenBudget:AutoNameModel`：当 `Auxiliary:Tasks:title:LlmModel` 未配置时作为 title 的 `LlmModel`（保留专用命名模型语义）。
- `LuBanAgent:ToolSecurityReview:Enabled / TimeoutSeconds`：当 `Auxiliary:Tasks:tool_security_review` 对应字段未配置时生效；`WebAgentService` 不再自己读取并传递这两个值，由执行器统一处理。
- 其余旧调用点的硬编码超时/输出上限作为 `AuxTaskOptions` 的代码默认值，配置可覆盖。

### 5.5 角色迁移映射

七个角色/调用点都改为注入 `IAuxChatInvoker`，组装 `AuxRequest` 并保留自己的 SystemInstruction、输入裁剪、输出清洗/解析和对外失败语义；不再直接依赖 `IProviderRouter`/`IAgentModelSelection`，不再写 `DbAuxUsage`。

| 调用点 | `Purpose` | 默认后端/模型 | 角色保留逻辑 | 失败/超时映射（保持现状） | 用量 |
|---|---|---|---|---|---|
| `SessionAutoNamer` | `title` | `auto`；`LlmModel`（或旧 `AutoNameModel`）否则会话模型，可回退 | `NormalizeInput`、`Sanitize` 15 字 | 任意失败/超时/未配置 → 返回 `null`，保留默认标题 | `AuxUsage` 返回给 `SessionAutoNameRunner` 写 `DbSession.TitleTokens`；执行器同时写 `DbAuxUsage`（WorkspaceId 由 `AutoNameAgentHost` 通过 `SessionAutoNameRunner` 传入，取不到为空串） |
| `GitCommitMessageGenerator` | `git_commit_message` | `llm`；全局/会话模型 | `Normalize` 一行提交信息 | 未配置 → `null`（上层 503/502）；超时/外部取消按既有方式处理（保持调用方结果不变） | 执行器写 `DbAuxUsage`（带 `Repo`）；删除 `WorkspaceGitService.RecordAuxUsageAsync` |
| `ToolSecurityReviewer` | `tool_security_review` | `auto`；会话模型；可配本地安全审查模型或本地 LLM | `ExtractScript`、`Parse`（三档 JSON）、SystemInstruction | 超时/异常/未配置/解析失败/`Unknown` → 返回 `null` 退回普通弹框；外部取消仍重抛 OCE 让框架按拒绝处理 | 执行器写 `DbAuxUsage`（原有 userId/workspaceId）；删除内部 `RecordAuxUsageAsync`/`BuildAuxUsage` |
| `WebAgentService.OptimizeAsync` | `prompt_optimize` | `llm`；`input.SessionId` 解析模型 | `OptimizeInstruction`、长度校验与 trim | 未配置/不可用 → 503；超时 → 504；其他错误 → 502 | 执行器写 `DbAuxUsage`（补充此前缺失的记账） |
| `WebAgentDraftModel.CompleteAsync` | `agent_draft` | `llm`；全局模型 | 组装草稿消息、角色映射 | 未配置/不可用 → `InvalidOperationException`（上层 503）；超时 → `TimeoutException` | 返回值仍带 `Tokens` 供 `AgentDraftService` 累加草稿 `TotalTokens`；执行器同时写 `DbAuxUsage` |
| `PrdSplitService.PreviewAsync` | `prd_split` | `llm`；全局模型；`MaxOutputTokens=32000` | `PrdSplitPlanner` 提示词与结果解析 | 未配置 → 503 信封；超时 → 504 信封；其他错误 → 502 信封 | 执行器写 `DbAuxUsage`（补充此前缺失的记账） |
| `IterationTestService.GenerateAsync` | `iteration_test_cases` | `llm`；全局模型；`MaxOutputTokens=32000` | 提示词构建、用例解析与合并 | 同 PRD 拆分文案口径 | 执行器写 `DbAuxUsage`（补充此前缺失的记账） |

`WorkspaceGitService` 构造 `GitCommitMessageGenerator` 时传入 userId/workspaceId/repo 归属；`ToolSecurityReviewer` 继续由 `WebAgentService` 按轮创建，但构造参数改为从 `handle.Host.Services` 取到的 `IAuxChatInvoker` + 归属信息（不再取 selection/router）。`WebAgentService.OptimizeAsync` 与其余 WebHost 调用点从当前请求作用域容器取 `IAuxChatInvoker`。

### 5.6 失败分类与取消语义（统一约定）

执行器不吞外部取消：`ct` 已取消导致的 `OperationCanceledException` 一律重抛，由调用方/框架按取消处理；自身超时导致的 OCE 返回 `Failure=Timeout`。其他异常记 Warn 并返回 `Failure=Error`（带安全错误消息），由角色按上表映射。

| 结果 | 含义 |
|---|---|
| `Ok=true` | 成功，`Text` 为模型原始输出文本，角色继续解析 |
| `Disabled` | 任务配置 `Enabled=false` |
| `Unavailable` | 无 `IAgentModelSelection`/无 `IProviderRouter`/所有候选模型创建失败/仅本地后端且本地模型不可用 |
| `Timeout` | 任务自身超时 |
| `NotFound` | 模型返回空/非预期结构占位（可由角色解析失败替代） |
| `NotAnswered` | 本地模型未作答或低置信且无回退后端 |
| `Error` | 其他调用异常 |

### 5.7 DI 与生命周期

- `AgentHostBuilder.Build`（Core）注册：
  - `AuxiliaryOptions`（Singleton，从 `LuBanAgent:Auxiliary` 绑定并合并旧配置别名）；
  - `IAuxUsageStore → DbAuxUsageStore`（Scoped，内部每次 `new AuxUsageRepository()` 或注入仓储单例，沿用现有落库方式）；
  - `IAuxChatInvoker → AuxChatInvoker`（Scoped，构造时直接注入具体依赖，不做 `IServiceProvider` 懒解析）；
  - `IAuxLocalModel` 由宿主按需注册（`IEnumerable<IAuxLocalModel>` 注入；WebHost `Program.cs` 可在嵌入模型可用时注册实现，现有行为不变）。
- 后台任务注意点（会话自动命名）：`AutoNameAgentHost` 在 `Task.Run` 前已解析 `SessionAutoNameRunner`（Scoped 链），其注入的 `SessionAutoNamer → IAuxChatInvoker → IAuxUsageStore` 在进入后台任务前已构造完毕，背景任务运行期间不依赖已释放的作用域容器后再解析服务；与现有 `SessionAutoNameRunner` 持有进程级对象的做法一致。若宿主侧无法保证，可在 `AutoNameAgentHost` 预解析依赖后再起任务（实现时验证）。
- WebHost：`WebAgentService.OptimizeAsync`、`WebAgentDraftModel`、`PrdSplitService`、`IterationTestService` 从当前请求作用域解析 `IAuxChatInvoker`；`ToolSecurityReviewer` 由 `WebAgentService.ChatAsync` 在轮次 lambda 内从 `handle.Host.Services` 解析。

### 5.8 审计与用量

- 所有 LLM 辅助调用都在 `TokenBudgetScope.Enter(sessionId, null, purpose, null, userId, workspaceId)` 内发起：JSONL 审计行带正确用途；既有 `UsageBreakdownService` 按 `purpose == "turn"` 过滤，非 turn 辅助调用不会进入会话输入构成。
- 所有 LLM 辅助调用的项目用量统一由执行器写 `DbAuxUsage`，`UserId`/`WorkspaceId` 为空时落空串；空 workspace 归属的展示按既定口径**暂不特殊处理**（实际调用基本都发生在某个工作区下），不改变表结构。会话自动命名额外写 `DbSession.TitleTokens` 维持会话详情字段。
- 本地非 LLM 模型不写 `DbAuxUsage`，只写诊断日志；本地部署的 LLM 仍按 token 记入 `DbAuxUsage`（Provider 为对应本地 provider 名）。
- 用量记录时机与现有口径一致：只要 LLM 调用拿到了正用量就记账，与输出是否解析成功无关；落库失败只告警。

## 6. 实施分期建议

1. **Core 基础层**：新增 `LubanAgentCore/Auxiliary/*`（契约、配置、执行器、本地模型注册表、用量映射/store），`AuxUsagePurposes` 补常量，`AgentHostBuilder` 注册；补单元测试（假 router/selection/本地模型/用量 store）。
2. **三个专用角色迁移**：`SessionAutoNamer`、`GitCommitMessageGenerator`（及 `WorkspaceGitService` 去落库）、`ToolSecurityReviewer`；更新 `WebAgentService`/`AutoNameAgentHost`/`SessionAutoNameRunner` 归属传参；`appsettings.json` 加 `Auxiliary` 段并保留旧键兼容；回归现有全部相关测试。
3. **其余四个调用点迁移**：`OptimizeAsync`、`WebAgentDraftModel`、`PrdSplitService`、`IterationTestService`；补用途常量与用量覆盖检查；不改变对外返回与错误码。
4. **收尾**：清理重复的 `UsageDetails` 映射与 `CreateChatClient` 样板；更新相关 README/注释；全量构建与测试。

## 7. 测试设计

- `AuxChatInvoker` 单元测试（假 `IAgentModelSelection` / `IProviderRouter` / `IAuxLocalModel` / `IAuxUsageStore`）：
  - LLM 路径：在 `TokenBudgetScope` 内调用、purpose 正确；`MaxOutputTokens`/`Temperature`/`Reasoning=None` 透传；正用量写 `DbAuxUsage`（用途/归属/模型拆分/token 分项正确）；无用量不写。
  - 模型解析：任务 `LlmModel` 生效；创建失败按 `AllowSessionFallback` 回退会话模型；全部失败 `Unavailable`。
  - 超时与取消：自身超时返回 `Timeout`；外部 `ct` 取消重抛 OCE；落库异常只告警不影响返回。
  - 双后端：`auto` 本地高置信采用本地结果（不创建 ChatClient、不记用量）；本地低置信/未作答/不可用回退 LLM；`llm` 跳过本地；`local` 无回退返回失败/有回退走 LLM；`MinLocalConfidence` 生效；`Disabled` 不调模型。
- 角色回归（用假执行器或假后端）：标题清洗/15 字截断/失败保留默认标题；Git 提交信息一行化/失败语义；安全审查 `ExtractScript`/三档解析/`Alert` 透传/超时与取消语义；改写/草稿/PRD 拆分/迭代用例生成的超时、未配置、错误信封与结果解析不变。
- 用量：`UsageDailyAggregationTests` 验证新增用途的 `DbAuxUsage` 行并入总览/日趋势；`WebSessionService` 相关测试确认空 workspace 归属不破坏现有汇总。

## 8. 已定结论与留给实现者的决定

- **已定（2026-12-22）：首个本地非 LLM `IAuxLocalModel` 本批不落地具体实现**。本批只落地 `IAuxLocalModel` 契约、注册点、`llm/local/auto` 选择与置信度回退逻辑；单测用假本地模型覆盖各分支；用 `LlmModel: "ollama:<模型名>"` 的配置示例演示本地 LLM 接入。具体本地非 LLM 模型（如 ONNX/规则安全预审器）待模型与阈值评估后作为独立后续需求接入，届时无需改调用方。
- **已定（2026-12-22）：空 workspace 归属在用量展示中暂不处理**，落空串即可。
- 具体类名/方法签名可在保持上述职责边界的前提下微调（如 `AuxChatInvoker` 与 `AuxInvocationResult` 的字段命名）。
- 会话自动命名 `userId/workspaceId` 的取法（`AutoNameAgentHost` 传入或由实现从上下文读取），以“后台任务启动前已解析、归属尽量准确”为准。