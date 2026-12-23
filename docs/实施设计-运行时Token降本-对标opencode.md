# 实施设计 · 运行时 Token 降本（对标 opencode · 方案一/二/三）

> 状态：**评审通过（2026-12-19），方案一/二/三均纳入本迭代**，按 §12 分期实施。已落码：P0 离线审计脚本与评测题集（§16.1）、P2 回合守卫影子骨架（§16.2）、审计路径对齐与三样本归因（§16.4）、#14-a 软提醒（§16.5）、#14-b1 Hard 只读裁剪装饰器（默认关，§16.6）、#14-b2 灰度白名单 + 跨 turn 提额（默认保守，§16.7）；b3 度量/前端、P1/P4 待续（见 §16.3、§17）。
> 依据：
> - opencode 会话 `ses_d76422392ffdh1nGjBTiHNnYrE` 的 SQLite 库 `C:\Users\yswen\.local\share\opencode\opencode.db` 只读实测（2026-12-18 23:20:51–23:21:07）；
> - lubanagentwebhost 同题会话面板截图（2026-12-18 23:19，合计 302.70K / 11 请求 / 18 工具）；
> - 既有设计 `docs/实施设计-Token与工具调用降本.md`（2026-12-18，方案 A/B/C 已落码，D/E 仅登记）；
> - 既有审查 `docs/审查报告-WebHost-Token与资源占用.md`（2026-12-03，静态审查）；
> - 本仓库与 `luban-framework/LuBan.AIAgent` 源码静态核对（定位以「文件 + 符号」为主，行号为辅，行号以当前工作区为准）。
> 关联文档：`docs/实施设计-Token与工具调用降本.md`、`docs/实施设计-用量面板输入构成细分-方案B.md`（已落码的度量面板）、`docs/实施设计-模型思考强度与上下文档位.md`、`docs/实施设计-模型能力登记与上下文档位下拉.md`。
> 范围：**主对话运行时的输入/输出 token 消耗优化**（单轮 Agentic 循环、常驻前缀、工具结果与参数、按需上下文、循环预算），目标是在**不减少 Agent 能力、不降低模型回答质量**的前提下压缩 token。
> 不在范围：UsagePanel 界面改造（方案 B 已独立交付）、供应商分项精确计量（沿用审计字符估算）、模型本身替换或推理能力削弱、对用户 `AGENTS.md`/技能/MCP 资产的擅自删改、框架公共接口的无评估改动。

---

## 1. 背景与目标

### 1.1 问题：同题会话为何差一个数量级的"观感"

用户在**同一新会话、同一模型 `deepseek-v4.1-flash`、同一问题「lubanagentwebhost 里有会话统计吗？」**下对比：

- lubanagentwebhost 面板：合计 **302.70K**，输入累计 298.93K（缓存 260.99K，命中率 87.3%），11 次 LLM 请求、18 次工具调用，最近一次输入 36.46K；
- opencode 面板：右上角 **23k / 1.05M（2%）**，Cache hit 79.54%，6 个 step、9 次工具调用、16 秒完成。

**第一结论：两个数字口径不同，不能直接比大小。**

- luban 面板的「输入累计 298.93K」是**同一轮 11 次请求 input 的累计求和**：助手消息落库字段 `InputTokens` 由写入侧对本轮多次请求累加（`WebSessionService.BuildTurns` 仅做投影，`WebSessionService.cs:1032,1060`），`LastInputTokens` 为末次请求（`:1066`），属计费/消耗口径；
- opencode 截图的 23k 是**末次请求的当前上下文窗口占用**（db 实测末次 step 总 prompt = 23,431 token），属窗口口径；opencode 自己的累计输入（`session_v2.tokens_input + tokens_cache_read`）= **115,704 token**。

同口径对照见 §2.3。**真正要解决的不是"302K 这个数字吓人"，而是 luban 在同题下步数更多、每步上下文更大、累计重发更多。**

### 1.2 设计目标

1. **降累计消耗**：在同题/同任务集上，显著降低单轮累计输入（Σ 各请求 input）、末次上下文峰值与输出 token，向 opencode 的"少步、精准、小上下文"靠拢。
2. **能力不降级（硬约束）**：不删除任何工具能力（按需加载 ≠ 删除）、不削弱模型推理（默认不降低 `reasoning_effort`）、不静默丢弃上下文（裁剪必须留可恢复线索：路径/摘要/落盘）、不改变工具语义。
3. **可度量、可灰度、可回滚**：所有优化以审计 `llm-audit` 逐请求数据与 UsagePanel 为度量眼睛；新机制默认影子模式或可配置开关，出问题按配置回退，不回滚代码。
4. **承接既有成果**：复用已落码的 A/B/C（`BashOutput untilExit`、工具参数预算、`BatchEdit`+并发引导）与已启用的框架能力（`DeferredTools`、`LoopGuard`、工具结果 spill、并发调用、子代理独立预算），**不重复造轮子**。

### 1.3 非目标（明确不做）

- 不做界面/面板视觉改造（UsagePanel 方案 B 已交付，本设计只消费其数据）。
- 不追求供应商不返回的"分项精确 token"，继续用审计字符画像估算并标注。
- 不把"降低思考强度 / 换小模型"作为默认手段（既有降本设计已确认 `medium` 是结论质量来源；动态档位仅作为方案三的可选实验，且可回退）。
- 不擅自修改用户工作区 `AGENTS.md`、技能目录、MCP 配置；产品侧只提供"分层/按需"机制与建议，删除/精简需用户确认。
- 不把"继续收紧工具结果预算阈值 / 调跨轮压缩阈值"作为默认动作（既有设计 §一已用实测否定，见 §3.4）。

---

## 2. 实测账本与口径（可复现）

### 2.1 opencode 会话实测（SQLite 只读）

库：`C:\Users\yswen\.local\share\opencode\opencode.db`（1.24 GB，WAL 18.5 MB，只读 URI 打开，未写库）。
会话：`ses_d76422392ffdh1nGjBTiHNnYrE`，`session_v2` 行：directory `D:/WorkBench/Walle/luban`，agent `build`，model `deepseek-v4.1-flash@my-inner-gateway/high`，opencode v2.6.3，`cost=0`。

**会话级累计（`session_v2`）**：`tokens_input=24,056`（非缓存）、`tokens_cache_read=91,648`、`tokens_output=1,112`、`tokens_reasoning=450`、`tokens_cache_write=0`；总输入（含缓存读）= **115,704**。

**逐 step（`session_message.data.tokens`，总 prompt = input + cache.read）**：

| step | 时间 | 非缓存 input | cache.read | 总 prompt | output/reasoning | finish |
|---|---|---:|---:|---:|---:|---|
| #1 seq5 | 23:20:51 | 9,598 | 0 | **9,598** | 107/16 | tool-calls |
| #2 seq21 | 23:20:54 | 5,993 | 9,472 | **15,465**（+5,867） | 203/52 | tool-calls |
| #3 seq39 | 23:20:56 | 6,043 | 15,360 | **21,403** | 156/68 | tool-calls |
| #4 seq53 | 23:20:58 | 1,034 | 21,504 | **22,538** | 87/34 | tool-calls |
| #5 seq63 | 23:20:59 | 265 | 22,528 | **22,793** | 99/90 | tool-calls |
| #6 seq73 | 23:21:01 | 647 | 22,784 | **23,431** | 449/88 | stop |

末次 23,431 ≈ 截图右上角 23k/1.05M（2.2%）；#2 增量 5,867 ≈ 截图 `peak +5.9k`。Σ 各步 input=23,580、cache.read=91,648（与 `session_v2` 的 24,056/91,648 有 <2% 差异，来自流式 usage 最终值/空闲步，以 `session_v2` 官方汇总为准）。

**9 次工具调用（`session_part`，与截图"1 命令 / 3 文件 / 5 搜索"一致）**：

- shell ×1：`ls luban-agent/LubanAgentWebHost`；
- 精准搜索 ×5：均带 `pattern + path + limit`（统计关键词、SessionController 路由、Program.cs 路由、web/src usage 关键词）；
- 分段读取 ×3：`SessionController.cs offset=120 limit=100`、`WebSessionService.cs offset=600 limit=80`、`SessionUsageContracts.cs`（**均非整文件**）。

**Setup 基线（`instruction_state` → `instruction_blob`，字符数）**：codemode 8,820、项目 `AGENTS.md` 6,569、skill-guidance 726、environment 169、mcp-guidance 99、temp-dir 50、date 17，合计 **16,450 字符**（约对应截图 Setup & rules 8.6k tokens）；**仅 1 个 skill（opencode）、1 个 MCP server（rune）**。

### 2.2 lubanagentwebhost 会话实测（面板截图）

- 合计 302.70K；输入累计 298.93K（输入缓存 260.99K，缓存命中率 87.3%）；思考 1.37K、输出合计 3.76K；折算成本 79,092（按缓存 0.1x、输出 4x 估算）。
- 当前上下文 36.46K / 255.00K（14%）；逐轮 #1：11 次请求、最近输入 36.46K、思考 10 次、工具 18 次；模型 `yswenli/deepseek-v4.1-flash`，上下文档 300K。
- 该会话审计 JSONL 未在项目盘 `D:\WorkBench\Walle` 找到（仅有 `LubanAgent.Tests/bin/.../logs` 测试样本，`usageEstimated=true`、session 为 `s`/null）；**灰度前必须先确认 WebHost 实际运行目录的 `logs/llm-audit-*.jsonl` 可写且可采集**（见 §13 待核实）。

### 2.3 同口径对比（关键，避免"13 倍"误判）

| 口径 | lubanagentwebhost | opencode | 倍数 |
|---|---:|---:|---:|
| 累计总输入（Σ 请求，含缓存读） | 298.93K | 115.70K（24.06 + 91.65） | **2.58x** |
| 累计缓存读 | 260.99K | 91.65K | 2.85x |
| 累计非缓存输入（cache miss） | 37.94K | 24.06K | 1.58x |
| 末次/峰值单请求上下文 | 36.46K | 23.43K | **1.56x** |
| 累计输出（截图“输出合计”，是否含 reasoning 待审计） | 3.76K | 纯 output 1.11K；含 reasoning 1.56K | 对纯 output 3.38x；若 luban 3.76K 已含思考则 2.41x（须同口径，见下注） |
| 请求/步数 | 11 | 6 | 1.83x |
| 工具调用 | 18 | 9 | 2.00x |
| 累计缓存命中率 | 87.3% | 79.2% | — |
| 会话时长 | 未知（截图 23:19） | 16 秒 | — |

**结论**：累计差距 = 步数（1.83x）× 每步上下文（1.56x）的乘积效应；缓存命中率 luban 反而更高，**缓存不是主要短板，重复重发与步数才是**。

> 输出倍数口径注：luban 截图“输出合计 3.76K”是否包含 1.37K 思考未在面板标明；opencode 侧纯 output=1.11K、含 reasoning=1.56K。3.38x 是“luban 输出合计 vs opencode 纯 output”，2.41x 是“luban 输出合计 vs opencode 含思考”，**两者口径不完全一致**；灰度时必须以审计 `output/reasoning` 分列重算（§10.1），不在此把单一倍数当结论。

### 2.4 与既有长任务账本（会话 be6fbcc3，2026-12-18 白天）的关系

`docs/实施设计-Token与工具调用降本.md` 记录的是另一类场景：5 轮 / 67 请求 / 72 工具 / 输入 2,033,229（缓存 91.0%），最贵一轮 43 请求 / 1,591,627 输入，主因是 `BashOutput` 高频轮询、Write 参数重发、缺少批量编辑。该文档方案 A/B/C **已落码**：

- A：`BashOutput(untilExit=true)` 等到进程结束 + 进度行折叠（框架 `ScriptToolPlugin`）；
- B：`ToolResultBudgetChatClient.ShrinkToolCallArguments` 压缩 Write/Edit/MultiEdit/BatchEdit 正文参数；
- C：新增 `BatchEdit` 跨文件原子批量编辑 + 工具描述引导并发。

本设计不重复 A/B/C，而是承接其**仅登记未做的 D（常驻前缀/底噪）与 E（单轮软预算/循环护栏）**，并用 opencode 同题实测与最新代码状态（DeferredTools、LoopGuard、spill、并发均已启用）细化为可落地方案。两组账本共同说明：**长任务的结构性浪费（轮询/参数/批量）已治；简单问答与常规任务的"步数偏多 + 常驻底噪 + 单轮无效率预算"是本轮目标。**

---

## 3. 现状与代码事实（已核实）

### 3.1 运行时管线（产品侧 + 框架侧）

**IChatClient 装饰器链（请求侧，内→外）**：`AgentHostBuilder.cs` 注册 `IChatClient` → `TokenBudgetPipeline.Wrap`（`LubanAgentCore/Infrastructure/TokenBudgetPipeline.cs:45-65`）：

1. `TurnMetricsChatClient`（最内层，只读累加回合请求/工具/token/存活结果，不依赖审计开关）；
2. `LlmCallAuditChatClient`（审计看到最终发出的消息，写 `logs/llm-audit-yyyyMMdd.jsonl` 与 `logs/turn-token-audit-yyyyMMdd.jsonl`）；
3. `ToolResultBudgetChatClient`（工具结果预算：参数压缩、重复 Read 去重、spill 落盘、旧结果清理、本轮总量上限、头尾降级）；
4. `RecallRelocationChatClient`（最外层，召回重定位以稳定前缀）。

外层还有 `ChatClientResilience.Wrap`（瞬时错误重试）。框架侧 `LuBanAgentFactory.BuildFunctionClient`（`luban-framework/LuBan.AIAgent/LuBanAgentFactory.cs:356-396`）在更内层包 `SanitizingChatClient`（消息清洗 + `LoopGuard` 重复调用提醒）→ `FunctionInvokingChatClient`（工具循环，`MaximumIterationsPerRequest`、`AllowConcurrentInvocation`），外层再包 DeferredTool 工具注入器（每次请求前合并"核心 + 已加载"工具 schema）。

**IAgentHost 装饰器链（回合入口，产品侧）**：`AgentHostBuilder.cs:164-165`

```
AutoNameAgentHost( ContextGuardAgentHost( AgentHost(框架) ), services )
```

- `AutoNameAgentHost`（`LubanAgentCore/Hosting/AutoNameAgentHost.cs:34`）：回合入口解析会话预算、写 `TokenBudgetScope`、监听首个增量触发自动命名；
- `ContextGuardAgentHost`（`LubanAgentCore/Hosting/ContextGuardAgentHost.cs:33`）：起跑前按 token 预算预检压缩、超长且零产出时压缩后兜底重跑一次；
- 二者均为 `sealed class XxxAgentHost(IAgentHost inner, DiContainer services) : IAgentHost`，实现 `RunStreamingAsync` 异步流包装，是新增回合级守卫的现成范式。

### 3.2 WebHost 实际配置（`LubanAgentWebHost/appsettings.json`，2026-12-19 核实）

| 配置键 | 当前值 | 说明 / 代码默认 |
|---|---:|---|
| `LuBanAgent:MaxToolLoopIterations` | **5000** | 框架默认 10（`LuBanAgentOptions.cs:55`）；FICC `MaximumIterationsPerRequest`（`LuBanAgentFactory.cs:392`）；子代理另有 `Tools:Task:MaxIterations=5000` + `SubAgentIterationLimitChatClient` |
| `LuBanAgent:ConcurrentToolInvocation` | true | FICC `AllowConcurrentInvocation`；文件/脚本/Git 经 `ToolConcurrencyGate` 串行防写冲突 |
| `LuBanAgent:Compaction:BufferPercent` | 15 | 窗口用到 85% 触发（`CompactionOptions.cs:31,81-94`） |
| `LuBanAgent:Compaction:KeepTokens` | 30000 | 压缩后保留最近原文 30K（另有 `KeepMessages=20`） |
| `LuBanAgent:Compaction:SummarizePercent / SummarizeMaxTokens` | 80 / 60000 | 摘要输入比例与硬上限 |
| `LuBanAgent:TokenBudget:ToolPreset` | **full** | 代码默认 full（`TokenBudgetOptions.cs:51`）；`ToolPresets.cs` 提供 balanced/coding/office/minimal 排除制预设 |
| `TokenBudget:ToolResultBudgetEnabled` | true | 结果预算总开关 |
| `TokenBudget:ToolResultMaxTokens` | 12000 | 代码默认 24000，appsettings 覆盖为 12000 |
| `TokenBudget:ToolResultSpillEnabled` | **true** | 代码默认 false（`TokenBudgetOptions.cs:63`），WebHost 显式开启；落盘 `<ws>/.luban-agent/temp/tool-output/`（`ToolResultSpillStore.cs:47`） |
| `TokenBudget:ToolResultCurrentTurnPercent / CurrentTurnMaxTokens` | 40 / 32000 | 本轮结果动态上限（40% 预算，落在 [4K,120K]）；固定值仅回退 |
| `TokenBudget:ToolResultTriggerPercent / TriggerTokens` | 60 / 60000 | 总量清理触发线 |
| `TokenBudget:ToolResultKeepRecent / KeepCurrentTurn` | 3 / 12 | 最近结果保护条数 |
| `TokenBudget:ToolArgumentBudgetEnabled` | true | Write/Edit/MultiEdit/BatchEdit 正文参数压缩（`ToolResultBudgetChatClient.ShrinkToolCallArguments`） |
| `LuBanAgent:DeferredTools:Enabled / MaxSearchResults` | **true / 8** | 框架默认开启；常驻 18 个核心工具 + `search_tools`/`load_tools`（`DeferredToolOptions.cs:39-62`）；注释：88 工具 schema 约 3.7 万字符 |
| `LuBanAgent:Orchestration:Enabled / PlannerReasoningEffort / MaxNodes / DefaultToolGroups` | true / None / 20 / [filesystem,log] | 编排子代理默认只给文件+日志组，规划关闭思考 |
| `TokenBudget:DefaultReasoningEffort / DefaultContextTier` | medium / 0 | 思考强度默认 medium；`DefaultContextTier` 代码默认 300000（`TokenBudgetOptions.cs:42`），WebHost 显式置 0（`appsettings.json:68`）表示跟随模型窗口（截图 300K） |

### 3.3 已具备、可直接复用的能力（避免重复建设）

| 能力 | 位置 | 本设计如何复用 |
|---|---|---|
| 工具延迟加载 | 框架 `DeferredToolPlanner/ChatClient/Options`，WebHost 已开 | 方案一/二调优 CoreTools 与搜索相关性，不重写 |
| 重复参数调用防护 | 框架 `LoopGuardOptions`（默认开，阈值 3）+ `SanitizingChatClient.InjectLoopGuardIfNeeded` | 方案二守卫与其分工：框架管"相同参数死循环"，产品守卫管"单轮效率/无进展/预算" |
| 工具结果 spill 落盘 | `ToolResultSpillStore`（hash 去重、txt/raw 双份、失败降级截断） | 方案二轮内摘要/幂等缓存复用其 hash 与落盘 |
| 工具结果/参数预算 | `ToolResultBudgetChatClient`（含 `ShrinkToolCallArguments`） | 方案二参数侧守卫挂同一管线，复用消息重建范式 |
| 回合级装饰器范式 | `AutoNameAgentHost` / `ContextGuardAgentHost` + `AgentHostBuilder.cs:164` | 方案二 `TurnBudgetGuardAgentHost` 照此新增 |
| 审计逐请求画像 | `LlmCallAuditChatClient`（seq/tools/toolNames/toolsChars/systemChars/instructionsChars/historyChars/toolResultChars/spilled/ms/finish） | 全部方案的度量与灰度影子数据 |
| 用量面板 | UsagePanel 方案 B（输入构成堆叠 + 明细卡，已落码） | 灰度 A/B 的可视化对照 |
| AGENTS.md 分层注入 | 框架 `WorkspaceAgentsMd`（`DefaultPromptMaxChars=20000`，超限注入开头+大纲+按需 Read，`WorkspaceAgentsMd.cs:104-132`）；`AgentProfileBase.WorkspaceAgentsMdMaxChars` 为 `protected virtual`（`AgentProfileBase.cs:75`） | 方案一可在 `NormalAgentProfile` override 该虚属性降阈值，**产品侧改动、不发包** |
| 技能按需消费 | 框架 `SkillToolPlugin`（`ListSkillsAsync` + `UseSkillAsync`→模型可见名 `Skill`）；`SkillRegistry` 三级合并（硬编码/工作区/用户级/config） | 技能正文经 Skill/Read 工具按需进入，方案一/二只优化目录描述与相关性 |
| 子代理独立预算 | `Tools:Task:MaxIterations` + `SubAgentIterationLimitChatClient` | 方案二守卫只作用于主代理回合，子代理预算保持独立 |
| 视觉伴侣（`visual` 组）与浏览器自动化（`browser` 组）区分 | 产品侧 `VisualCompanionToolPlugin`（`GroupName="visual"`，`VisualCompanionToolPlugin.cs:32`）：`StartVisualCompanion` 拉起本地 HTTP 服务、把 HTML 写到 screen_dir 并回传 URL（`VisualCompanionToolGroup.cs:84-106` 仅 `server.StartAsync` 并返回 url/screen_dir/state_dir，无 browser 调用；`VisualCompanionRegistry.cs:43-44`、`VisualCompanionController.cs:44`）；框架 `browser` 组是浏览器自动化工具（`BrowserToolPlugin.cs:52`） | **视觉伴侣不依赖 `browser` 组**，仅生成 HTML 页面与 URL；`coding` 预设排除 `browser` 但保留 `visual`，灰度 ToolPreset 时不得把二者混为一谈（见 §7.1） |

### 3.4 既有设计已用实测否定的动作（本设计不重复踩坑）

来自 `docs/实施设计-Token与工具调用降本.md` §一、§七、§十一：

1. **不继续收紧工具结果预算阈值**：结果预算已把长任务结果压到约 4.5 万字符，继续压只会逼模型重读、反而多花 token；本设计 C 侧增量放在"参数侧守卫、轮内摘要、幂等缓存"，而非下调 `ToolResultMaxTokens/CurrentTurnPercent`。
2. **不调跨轮压缩阈值解决单轮问题**：长任务峰值 5.35 万 token 远低于压缩线（300K 档约 255K），跨轮压缩从不触发；单轮工具结果累积由请求侧 `ToolResultBudgetChatClient` 与方案二轮内摘要处理，不动 `Compaction:BufferPercent/KeepTokens`。
3. **不降低 `DefaultReasoningEffort=medium`**：该轮思考占输出 56%，是结论质量来源；动态档位仅作方案三可选实验。
4. **AGENTS.md 不直接删改**：它是行为约束（结论先行、证据可核、方案暂停确认、安全边界），砍哪条都改变模型行为，需产品口径确认；且固定前缀命中缓存按 0.1x 计费，收益主要在 token 指标与首字延迟，不是账单。
5. **框架改动需人工发包**：`luban-framework/LuBan.AIAgent` 是独立 git 仓库（`PackageReference`/`TEMP-LOCAL-VERIFY` 直连），A/C 类框架改动必须发包并提升 agent 侧版本；产品侧 `LubanAgentCore`/`LubanAgentWebHost` 构建即生效。本设计优先产品侧落地。

### 3.5 工作区资产现状（结合实际）

- `D:\WorkBench\Walle\luban\AGENTS.md`：6,409 字符（11,379 字节），内容为协作红线 + 仓库结构 + 工具链 + 构建测试 + 打包规范；**opencode 同会话也加载同一份**（其 db 内 6,569 字符），故 AGENTS.md 不是 luban 相对 opencode 的独有劣势，但与 `NormalAgentProfile.SystemPrompt`（`NormalAgentProfile.cs:27-55`）存在重复表述。
- 项目级技能 `D:\WorkBench\Walle\luban\.luban-agent\skills`：**25 个 SKILL.md，共 149,117 字符**；用户级 `C:\Users\yswen\.luban-agent\skills`：**14 个，共 114,007 字符**；opencode 仅 1 个 skill（726 字符）。技能正文经 Skill/Read 工具按需加载（见 §3.3），常驻部分主要是技能目录/触发描述（具体注入点落码核实，见 §13）。
- `D:\WorkBench\Walle\luban\luban-agent`（产品仓库根）下无项目级 `.luban-agent/skills`，技能位于父目录 `luban` 级与用户级。

---

## 4. 根因分析（结合实测与代码）

累计输入 ≈ Σ(每步请求上下文)。luban 同题累计 2.58x 于 opencode，由以下可定位因素叠加：

| # | 根因 | 证据 | 对应方案 |
|---|---|---|---|
| R1 | **单轮 Agentic 循环步数偏多**：11 请求/18 工具 vs 6/9；框架仅有"相同参数重复≥3"的 LoopGuard 与 5000 宽松硬顶，**缺单轮请求/工具预算、无进展检测、批量并行与早停收敛** | 截图逐轮 11 请求/18 工具；`LuBanAgentOptions.cs:147-167`、`LuBanAgentFactory.cs:392`；既有降本 E 登记 | 方案二（主）、方案一（提示） |
| R2 | **每步上下文更大**：末次 36.46K vs 23.43K（1.56x）。轮内工具结果预算阈值宽松（本轮 40%×255K≈102K 动态上限、保护最近 12 条），单轮 36K 总上下文时基本不触发清理，结果/历史随 11 次请求反复重发 | `TokenBudgetOptions.cs:86-126`；截图上下文条 14% | 方案二（参数侧/轮内摘要/幂等） |
| R3 | **工具调用精准度不足**：opencode 严格分段 read（offset/limit）+ 限定 grep（path/limit），9 次调用即完成；luban 侧 prompt 已有软约束（`NormalAgentProfile.cs:52-53`）但无参数侧强制，可能存在整文件读/重复检索 | opencode `session_part` 实测；`NormalAgentProfile.cs:50-54` | 方案二（参数侧守卫）、方案一（提示强化） |
| R4 | **常驻前缀底噪**：硬编码 SystemPrompt + AGENTS.md（6.4K 字符，双方共有但与 SystemPrompt 重复）+ 技能目录（项目级 25 + 用户级 14，实际加载数以 WebHost 工作区根为准）+ MCP 指令 + 核心工具 schema；DeferredTools 已把 88 工具 schema 降到 18 核心，剩余底噪需重新实测 | `NormalAgentProfile.cs:27-55`；`WorkspaceAgentsMd.cs:106`；§3.5 | 方案一（AGENTS 分层/技能目录/提示去重）、方案三（语义检索） |
| R5 | **过程性输出与工具往返**：高频 TodoWrite 提示（`NormalAgentProfile.cs:32` 每步立刻 merge、`:36` 多步轮收尾必调；单次工具调用问答已在 `:36` 豁免）产生工具参数/结果并在后续请求重发；输出 3.76K vs 1.11K。占比需审计确认，不臆断 | `NormalAgentProfile.cs:29-38`；截图输出 | 方案一（提示频率实验）、方案二（Todo 轻量合并） |
| R6 | **缓存重发绝对量大但命中率已优**：缓存读 260.99K（2.85x），命中率 87.3% 高于 opencode 79.2%；缓存读按 0.1x 计费，主要影响 token 计数与首 token 延迟，非账单主因；前缀稳定性已由 RecallRelocation 与阈值化清理保障 | 截图缓存；`TokenBudgetPipeline.cs:60-63` | 仅做前缀顺序/清理稳定性约束，不投入大改 |

**不是根因的项**：模型 tokenizer（同模型 `deepseek-v4.1-flash`，仅 provider 前缀不同）、上下文窗口大小（300K vs 1.05M 均远未触顶，压缩均未触发）、缓存失效（命中率反而更高）。

---

## 5. 设计原则与能力不降级护栏

继承 `docs/实施设计-Token与工具调用降本.md` §三的三条硬线，并扩展为五条：

1. **不减少工具能拿到的信息**：所有裁剪只针对"已执行完、结论已落消息"的内容，且必须在上下文留下可恢复线索（工具名、路径、原长度、摘要、spill 文件路径）；模型需要时可经 Read/工具补回。
2. **不改变工具语义**：参数侧守卫只"补默认值/去重/短路重复调用"，不改变 Read/Grep/Edit 等工具的匹配、原子与路径锚定语义；`BatchEdit` 等既有语义保持。
3. **默认行为可回退**：每个新机制独立开关，默认影子模式或保守值；出问题按配置关闭即回到现状，不依赖回滚代码；`TokenBudget.Enabled` 总开关保留。
4. **不削弱模型推理与回答质量**：默认不动 `reasoning_effort=medium`、不换小模型；SystemPrompt 只去重复/冗余，不删安全、证据、确认、范围等行为红线；动态档位仅方案三可选且可一键回退。
5. **用数据证明不降级**：token 下降必须伴随工具成功率、任务完成率、返工率、答案质量（人工盲评/评测集）不下降；灰度先影子（只审计不干预）→ 软提醒 → 强制，每阶段设回滚阈值。

**用户资产保护**：`AGENTS.md`、`.luban-agent/skills`、MCP/连接器配置属于用户资产，产品侧只提供"分层注入/按需加载/目录精简"的机制与建议，**不自动删除或改写用户文件**；任何对 AGENTS.md 正文的精简都需用户显式确认。

---

## 6. 总体方案分层与选型

三套方案按落地深度与风险递进，**不是三选一互斥，而是推荐路径上的三个阶段**：

| 维度 | 方案一：配置与提示精修 | 方案二：运行时硬约束 + 按需上下文 | 方案三：精简 harness + 规划执行分离 |
|---|---|---|---|
| 定位 | 把已建能力用足、零/低代码快赢 | 机制化保证"少步、精准、小上下文"（主攻） | 架构演进，**本迭代纳入、分期交付**，长期对标 opencode |
| 承接既有 | 既有 D（常驻底噪）+ E 的低风险观测部分 | 既有 E（单轮软预算）产品侧落地 + C 增量 | 既有 D/E 的终态 + 编排/检索重构 |
| 主要改动层 | `appsettings.json`、`NormalAgentProfile` 提示、`NormalAgentProfile` override AGENTS 上限 | 产品侧新增 1 个 IAgentHost 装饰器 + 1 个 IChatClient 装饰器 + 轮内摘要/幂等缓存 | 框架侧工具语义检索、规划-执行分离、模型路由（部分需发包） |
| 是否改框架/发包 | 否（产品侧构建即生效） | 否（优先产品侧扩展点；必要时框架小改另评估） | 是（`luban-framework` 独立仓库，需人工发包） |
| 代码量 | 1–3 天 | 1–2 周 | 产品侧 1–2 周；框架项 2–4 周（随发包，含评测体系） |
| 风险 | 低，可即时回滚 | 中，需回归工具成功率与长任务 | 中高，需评测集与灰度 |
| 累计输入估算（工程估算，须 A/B 校准） | 298.93K → 约 224–254K（−15~25%，按 298.93 线性估算） | → 约 149–179K（−40~50%），末次 23–28K | → 约 115–140K（逼近 opencode 115.7K） |
| 主要杠杆 | R4/R5（底噪、过程输出） | R1/R2/R3（步数、重发、精准调用） | R1/R4（编排、语义检索、按需 setup） |

**推荐路径**：

```
本迭代（2026-12）三方案均纳入，按 P0→P1/P2→P3→P4 分期、方案一/二并行：

P0 审计基线 + 评测集骨架（先行，支撑全部方案）
        │
        ├── P1 方案一（配置/提示/AGENTS 分层，低风险快赢，灰度 + A/B）
        │
        ├── P2 方案二（TurnBudgetGuard + 参数守卫 + 轮内摘要/幂等 + 按需上下文，
        │              影子→软提醒→强制）
        │
        └── P3/P4 方案三（评测体系固化 + 语义检索/规划执行分离/模型路由；
                         产品侧可落地项先行，框架改动随人工发包节奏合入）
```

方案三不再是“仅登记/后置到下迭代”，而是本迭代内与方案二并行设计、分期交付；框架发包项按 `luban-framework` 独立仓库发布节奏推进，不阻塞产品侧 P1/P2。

**与既有 A/B/C/D/E 的映射**：

| 既有设计条目 | 状态 | 本设计承接 |
|---|---|---|
| A `BashOutput untilExit` | 已落码（框架） | 不重复；方案二守卫与其协同（长等待不被误判空转） |
| B 工具参数预算 | 已落码（产品侧） | 方案二参数侧守卫在其同层扩展（调用前守卫 vs 请求前压缩） |
| C `BatchEdit` + 并发引导 | 已落码（框架） | 方案二批量并行/并发策略复用 |
| D 常驻前缀瘦身 | 仅登记 | **方案一 §7.3/§7.4**（AGENTS 分层机制、技能目录、提示去重），需产品口径确认 |
| E 长任务下沉 + 软预算 | 仅登记 | **方案二 §8.1**（产品侧 TurnBudgetGuard）+ 方案三 §9（子代理/规划分离）；UI 续跑语义留 P2 |

---

## 7. 方案一：配置与提示精修（1–3 天，低风险快赢）

> 原则：**优先用已启用能力与产品侧扩展点，不新增机制、不改框架、不发包**；所有改动可配置回滚，先影子观测再固化。

### 7.1 配置项调整清单（先观测、后定值）

| 配置键 | 现状 | 建议动作 | 落点 / 依据 | 回滚 |
|---|---|---|---|---|
| `TokenBudget:ToolPreset` | `full` | **主 WebHost 以 `full` 起步、按工作区类型灰度**：`coding` 排除 `orchestration/browser/retrieval`（`ToolPresets.cs:54-57`）——`browser` 是浏览器自动化组（`BrowserToolPlugin.cs:52`），`retrieval` 是语义检索组（`RetrievalToolPlugin.cs:46`）；**`visual` 视觉伴侣组不在排除列表**，`StartVisualCompanion` 仅拉起本地服务、生成 HTML 并回传 URL，不依赖 `browser` 组（见 §3.3），故 coding 下视觉伴侣仍可用。注意 coding 会关闭 `retrieval` 语义检索，依赖 RAG/知识库检索的工作区不要用 coding；文档调研用 `office`（排除 orchestration/git/task，`:59-62`）；MCP/连接器/Skill 管理组所有预设保留（`ToolPresets.cs:28`）。先在测试/纯代码工作区 A/B 再推广 | `appsettings.json:73`；`CoreSeams.cs:70` | 改回 `full` |
| `LuBanAgent:MaxToolLoopIterations` | 5000 | **本期不强行下调主代理硬顶**（避免误伤长任务）；保留 5000 作为最终防失控，单轮效率交给方案二守卫。待审计给出正常任务步数分布后，再评估保守硬顶（如 120） | `appsettings.json:22`；`LuBanAgentFactory.cs:374,392`；既有 E | 配置改回 |
| `TokenBudget:ToolResult*`（MaxTokens/CurrentTurn/Trigger/Keep） | 12000 / 40% / 60% / 12 | **默认不收紧**（既有实测：继续压逼模型重读）；仅在方案二影子数据证明某类结果冗余时，按单项灰度微调并记录 | `appsettings.json:77-100`；§3.4 | 恢复现值 |
| `Compaction:*` | 85% / 30K | **不调**（跨轮压缩不解决单轮问题，§3.4） | `appsettings.json:45-58` | — |
| `DefaultReasoningEffort` | medium | **不动**（质量来源，§3.4） | `appsettings.json:70` | — |
| `DeferredTools:MaxSearchResults` | 8 | 影子期统计 `load_tools` 命中率与搜索往返，再决定 6/8/10；CoreTools 清单（`DeferredToolOptions.cs:39-62`）仅在审计证明某常驻工具高频缺失时调整 | `appsettings.json:114-117` | 恢复 8 |
| `TokenBudget:ToolResultSpillEnabled` | true | 保持开启；确认落盘目录 `<ws>/.luban-agent/temp/tool-output/` 可写、随工作区临时目录清理 | `appsettings.json:87`；`ToolResultSpillStore.cs:40-45` | 置 false 退回头尾截断 |

### 7.2 SystemPrompt 与 TodoWrite 频率精修（产品侧提示，需 A/B）

- 落点：`LubanAgentCore/Agents/NormalAgentProfile.cs:27-55`（`SystemPrompt` 硬编码）。
- 动作（**只改提示措辞与频率，不删行为红线**）：
  1. 现状 `:52-53` 已有“独立读取/检索尽量同轮并发”“大文件先 Grep 再 Read offset/limit”的软约束，方案一不是新增而是**量化与补齐**：写成可执行口径——“独立只读检索在同一条消息并发 3–5 个；大文件先 Grep 定位再 `Read(offset,limit)` 分段、不整文件读；同一文件同一区间不重复整读；信息足以回答时立即收尾，不做探索性额外调用”，并与既有 C 方案在 Read/Grep 工具描述里的并发引导呼应（opencode 9 次调用即完成）。
  2. TodoWrite 频率做**受控 A/B 实验**：现状 `:32` 要求“每做完一步立刻 merge”、`:36` 要求“多步轮（≥2 次工具调用）回复结束前最后一次必须 TodoWrite”，但 `:36` 已豁免“单次工具调用的简单问答”、`:35` 允许纯讨论轮空 merge。实验变量为：把“每步立刻 merge”放宽为“按阶段节点（一个文件/一个子任务完成）merge”，并对“纯只读检索轮”豁免收尾 TodoWrite；**保留** `:30` 多文件/长任务第一步建清单、`:37` 中断收敛、`:38` 完成清空等红线。
- **能力保障**：Todo 是过程辅助而非模型能力；放宽后用评测集验证任务跟踪与完成率不下降；若下降则回退原提示。
- **前置数据**：先从审计 `toolNames` 统计 TodoWrite 在工具调用中的占比与每轮 merge 次数（§13），避免凭印象改；若占比很低则本项可不做。

### 7.3 AGENTS.md 常驻前缀分层（现成机制，需用户确认）

- 机制：框架 `WorkspaceAgentsMd` 已支持"超 `DefaultPromptMaxChars=20000` 时只注入开头 + 标题大纲 + 按需 Read"（`WorkspaceAgentsMd.cs:104-132`）；`AgentProfileBase.WorkspaceAgentsMdMaxChars` 是 `protected virtual`（`AgentProfileBase.cs:75`），可在 `NormalAgentProfile` 重写为可配置值（如 6000），**产品侧改动、不发包**。
- 建议（**需用户确认后实施，不自动改用户文件**）：
  1. 产品侧新增配置 `LuBanAgent:WorkspaceAgentsMdMaxChars`（默认 20000 保持现状），`NormalAgentProfile` 读取并 override；灰度设 6000，使 6,409 字符的 AGENTS.md 在超限时走"大纲 + 按需 Read"。
  2. 向用户说明：AGENTS.md 的**行为红线**（结论先行、证据可核、方案暂停确认、安全边界、范围控制）应保留在常驻开头；**事实性章节**（仓库结构、工具链、构建测试、打包版本、依赖升级）可改为大纲 + 按需 Read，模型需要时用 Read 分段获取。
- **收益口径（诚实标注）**：固定前缀命中缓存按 0.1x 计费，主要节省 token 计数与首字延迟，而非账单；既有 D 已记录此判断。
- **风险**：砍/分层任何一条行为约束都可能改变模型行为，必须 A/B + 人工评审；默认不开启，仅提供机制与建议。

### 7.4 技能目录与 MCP 指令精简（先观测注入，再做相关性）

- 现状：技能正文经 `Skill`/`Read` 工具按需加载（`SkillToolPlugin.cs:60-64`、`SkillRegistry` 三级合并）；常驻部分为 Skill 工具 schema（已在 CoreTools）与可能的技能目录/触发描述（具体注入点落码核实，§13）。
- 动作：
  1. 用审计 `instructionsChars` 与 `toolsChars` 估算技能目录/MCP 指令占比（UsageBreakdownService 已聚合 system+instructions 权重）；
  2. 若目录全量常驻，产品侧/框架侧（评估后）做"按工作区与当前任务相关性过滤 + 只保留 id/名称/一句话描述"，正文仍由 `Skill` 工具按需加载；**不删除任何技能**；
  3. MCP 指令同理：仅保留当前工作区启用的 MCP server 说明（opencode 仅 1 个 MCP，luban 连接器/MCP 数量以实际配置为准）。
- **边界**：技能/MCP 的启用与配置属用户资产，过滤只影响"注入哪些描述"，不改变可用工具集合（按需可加载）。

### 7.5 缓存前缀稳定性（低成本约束）

- 保持 system/tools/技能/MCP 描述的**固定顺序**（DeferredTools 加载新工具会改变 tools 前缀，属一次性缓存失效，可接受）；
- 工具结果清理继续"阈值触发 + 每次至少释放可观字符"（`ToolResultBudgetChatClient` 既有设计，避免频繁改动前缀导致缓存失效，见既有降本设计 §八）；
- 不做激进的缓存写优化（命中率已 87.3%，R6）。

### 7.6 方案一验收与回滚

- 同题集（见 §10）在 `ToolPreset`、Todo 提示、AGENTS 分层、技能目录各单项灰度前后对比：累计输入、末次输入、请求数、工具数、缓存命中率、输出；
- 护栏：工具成功率、任务完成率、返工率、答案质量不下降；
- 回滚：配置改回现值 / 提示还原 / 关闭 `WorkspaceAgentsMdMaxChars` 覆盖；均无需回滚代码。

---

## 8. 方案二：运行时硬约束 + 按需上下文（1–2 周，主攻）

> 目标：把"模型自觉少调用"升级为"机制保证高效"，对标 opencode 的少步、精准、小上下文。全部优先在产品侧 `LubanAgentCore`/`LubanAgentWebHost` 落地，构建即生效；框架已有能力（LoopGuard、DeferredTools、spill、并发）只复用不重写。

### 8.1 单轮效率预算守卫 `TurnBudgetGuardAgentHost`（核心）

> **落地实现说明（2026-12-19，影子骨架已落码，详见 §16.2）**
> 经 §13-6 spike 定论：`IAgentHost.RunStreamingAsync` 是回合级入口，**无法在 FICC 工具循环的两次模型请求之间插入消息**，故首期影子骨架改用 **`IChatClient` 装饰器 `TurnBudgetChatClient`**（挂 `TokenBudgetPipeline.Wrap` 审计层之外，同时覆盖默认 Scoped 链与 ProviderRouter 链），计数状态经 `TokenBudgetScope` 的 AsyncLocal 按 turn 隔离。下文原 `IAgentHost` 事件流方案中的**重复参数/无进展检测、前端收敛事件、子代理与等待工具豁免、`AllowUserOverride` 提额**仍属后续迭代（#14）；本期只做请求/工具计数、阈值判定与影子审计，**不修改任何 messages/options**。软提醒注入与硬收敛（置空 tools / 注入最终指令）在影子数据校准阈值后于 #14 实现，`TurnBudgetOptions` 已预留 `SoftReminderInstruction`/`HardFinalInstruction`。

**定位（原设计，事件流级能力为后续演进）**：新增 `IAgentHost` 装饰器，挂在回合入口，对**主代理单轮**的 LLM 请求数、工具调用数、重复/无进展进行计数与分级收敛；与框架 `LoopGuard`（相同参数重复提醒）、FICC `MaximumIterationsPerRequest`（最终硬顶）分工。

**挂载与顺序**（`AgentHostBuilder.cs:164-165` 现状）：

```
AutoNameAgentHost
  └─ TurnBudgetGuardAgentHost（新增，建议置于 AutoName 内层、ContextGuard 外层）
       └─ ContextGuardAgentHost
            └─ AgentHost(框架)
```

- 置于 AutoName 内层：守卫只包裹真实回合，不影响自动命名的后台调用；
- 置于 ContextGuard 外层：守卫先于压缩守卫看到回合事件，超预算收敛时可先软提醒/优雅收尾，避免触发不必要的压缩重跑；
- 远程 `HttpAgentHost` 不装饰（与 AutoName/ContextGuard 一致，远端回合在宿主进程跑，避免两端重复）。

**职责与状态机**（每轮 `RunStreamingAsync` 开始时初始化，按会话 ID + 回合/轮次隔离）：

1. **计数**：消费 `AgentStreamEvent`（工具 started/completed、文本/思考增量、请求结束）与审计 seq，统计本轮 `llmRequests`、`toolCalls`、`(toolName, argsHash)` 重复次数、连续无进展步数（连续 N 次工具结果无新信息/重复 Read 同一区间）。
2. **影子模式（默认首期）**：只计数 + 写审计/日志，不干预，用于校准阈值（对照 opencode 6 步/9 工具与 luban 现状分布）。
3. **软提醒**：达到可配置软阈值（如请求 10 / 工具 15，**初值保守、影子校准后定**）时，通过向内层消息流注入一条系统/提示事件（或经现有事件通道下发"请基于已有结果直接作答、独立读取并发批量"），引导模型收敛；不中断、不丢结果。
4. **硬预算收敛**：达到硬阈值（如请求 16 / 工具 24，可配置、可关闭）时，注入"停止新增工具调用，基于已获得的信息给出最终答案"的收敛指令；若模型仍继续，由 FICC 硬顶（5000 或后续保守值）兜底；守卫自身**不静默吞掉结果**，超限时向前端发出可识别的"已达单轮预算，基于现有结果收尾"事件（UI 续跑/继续的交互语义留 P2，见 §9）。
5. **长任务豁免**：子代理回合（`Task` 工具）走独立预算（`Tools:Task:MaxIterations` + `SubAgentIterationLimitChatClient`），主代理守卫不对子代理内部计数；对显式长任务（如 `BashOutput untilExit` 等待、`dotnet build`/`npm install`）提供"等待类工具不计入无进展"的豁免规则，避免误伤（与既有 A 方案协同）。

**配置（新增 `TurnBudgetOptions`，绑定 `LuBanAgent:TurnBudget`）**：

| 键 | 默认（建议） | 说明 |
|---|---|---|
| `Enabled` | true | 总开关；false 时装饰器原样透传 |
| `ShadowMode` | true（首期） | true=只审计不干预；验证后切 false |
| `MaxRequestsSoft / MaxRequestsHard` | 10 / 16 | 单轮 LLM 请求软/硬阈值（影子校准） |
| `MaxToolCallsSoft / MaxToolCallsHard` | 15 / 24 | 单轮工具调用软/硬阈值 |
| `MaxDuplicateCalls` | 3 | 与框架 LoopGuard 对齐的重复参数阈值（框架已管，守卫只做汇总） |
| `NoProgressToolRounds` | 3 | 连续无进展工具轮数阈值 |
| `ExemptWaitingTools` | `BashOutput,Bash,RunPython` | 等待/长耗时工具豁免无进展判定 |
| `AllowUserOverride` | true | 用户/前端可对当前轮提额或关闭（续跑语义 P2） |

**数据流与可观测**：守卫在回合结束写一条审计/指标（session、轮次、requests、toolCalls、触发级别、释放的请求/ token 估算），复用现有 `TokenBudgetScope`（`AutoNameAgentHost` 回合入口已使用）与 `AgentRunHandle`/`AgentRunHub` 既有回合状态；UsagePanel 方案 B 可在 P1 展示“单轮请求/工具数与预算触发”。

**降级与风险**：

- 守卫只在回合入口包装事件流，不修改落库消息；关闭即回到现状；
- 软提醒注入方式需在落码 spike 验证（IAgentHost 事件流能否在 FICC 循环中插入下一次请求的系统消息；若不能，退化为"在工具结果事件后经 ChatClient 装饰器注入"，见 §13）；
- 阈值过紧会中断复杂多文件任务，故首期影子 + 保守值 + 可提额，硬预算只做“收敛引导”而非强制截断；
- 阈值按任务类型分档（简单问答 vs 多文件/长任务），影子数据校准，避免 be6fbcc3 类 43 请求长任务被简单题阈值误触发；长任务经 `AllowUserOverride`/等待工具豁免与子代理独立预算兜底；
- `ContextGuardAgentHost` 压缩兜底重跑同一逻辑回合时，TurnBudget 计数应按“逻辑回合”合并或在重跑时重置（落码 spike 定案），避免重跑导致预算翻倍误判。

**单测要点**（`LubanAgent.Tests`，参照 `TokenBudgetUnitTest`/`UsageBreakdownServiceUnitTest` 范式）：

1. 未达阈值：事件原样透传，不注入；
2. 达软阈值：注入一次提醒且不重复刷屏；
3. 达硬阈值：发出收敛事件/指令，不丢已有文本；
4. 相同参数重复/重复 Read 被计数；等待类工具豁免；
5. `Enabled=false` / `ShadowMode=true` 行为正确；
6. 子代理回合不被主守卫计数（若守卫挂主代理 Host，需验证作用域）。

### 8.2 工具调用参数侧守卫 `ToolCallArgumentGuardChatClient`

**定位**：新增 `IChatClient` 装饰器，挂进 `TokenBudgetPipeline.Wrap`（`TokenBudgetPipeline.cs:55-58` 同层，建议位于 `ToolResultBudgetChatClient` 外层或内层，落码时按"先参数守卫、后结果预算"顺序确定），在**工具调用发出前**对 assistant 的 `FunctionCallContent` 做参数补全/去重，对标 opencode 的精准分段调用。

**与既有设施分工**：

- `ToolResultBudgetChatClient`：请求**发出前**裁剪已产生的 Tool 结果与 Write/Edit 参数正文（事后/请求侧压缩）；
- `ToolCallArgumentGuardChatClient`：模型**决定调用时**约束参数形态（事前/调用侧守卫），减少大结果产生与重复调用。

**规则（只补默认/去重，不改工具语义）**：

1. **Read 分段引导**：`Read` 调用无 `offset/limit` 且目标文件估算较大（按工作区文件大小或上次结果长度）时，补默认 `limit`（如 2000 行/按 token 预算）或在工具描述/返回提示中要求分段；**不强制改写模型已显式给出的参数**，避免破坏路径锚定（既有 C 方案 §6.1 已记录参数可选化会破坏 `AIFunctionFactoryHelper` 路径锚定，故本守卫在消息层补参需谨慎，优先"提示 + 仅对无参大文件补默认 limit"，并验证相对路径解析）。
2. **Grep 限定**：`Grep` 无 `limit` 时补默认上限（如 100 条）与默认 path（工作区根），不改变 pattern 语义。
3. **重复 Read 短路**：同一 `(tool, path, offset, limit)` 在本会话已成功读取且文件未变更（mtime/hash）时，调用前直接返回缓存结果/一行指针，不发起真实工具调用；与 `ToolResultBudgetChatClient` 的"重复 Read 结果去重"（`ToolResultBudgetChatClient.cs:222-230`）形成前后两道。
4. **并发批量提示**：检测到一条 assistant 消息内多个独立只读调用时不做改写（框架已支持并发，`ConcurrentToolInvocation=true`），仅在审计中统计并发度，供提示优化。

**配置（新增 `ToolCallGuardOptions`，绑定 `LuBanAgent:TokenBudget:ToolCallGuard`）**：`Enabled`、`ReadDefaultLimit`、`GrepDefaultLimit`、`DedupRepeatedRead`、`CacheTtlSeconds`、`ShadowMode`。

**能力保障**：补参只针对"模型未显式提供"的字段；显式参数原样保留；短路重复读返回的是同内容缓存（文件未变），文件变更则放行；所有改写在请求组装期，不落库、不改 UI 快照（沿用 `ShrinkToolCallArguments` 的消息重建范式）。

**单测要点**：无参大文件补 limit；显式 offset/limit 不被覆盖；Grep 补 limit；相同 Read 第二次短路且文件变更后放行；`Enabled=false` 透传；改写不破坏相对路径锚定。

### 8.3 轮内工具结果摘要（请求侧，区别于跨轮压缩）

- **问题**：`ContextCompactor` 是跨轮/长会话压缩（85% 窗口、保留 30K），单轮内 11 次请求的工具结果累积不触发；`ToolResultBudgetChatClient` 只做截断/清理/落盘，不做语义摘要。
- **方案**：在 `ToolResultBudgetChatClient` 内扩展（或新增 `TurnResultSummarizer` 协作类）：当**本轮**工具结果总量超阈值（复用 `ToolResultCurrentTurnPercent` 动态预算与 spill 机制）时，对较早的、已落盘的结果生成"摘要 + 路径 + 原长度"占位，模型可经 Read 按路径补回；摘要优先复用 `ContextCompactor` 的摘要调用与 `SummarizerModel` 配置（可用便宜模型，失败回落原文/截断）。
- **与跨轮压缩边界**：本机制只处理"本轮最后一条用户消息之后"的工具结果，不归档历史消息、不写会话摘要表；跨轮压缩仍由 `ContextCompactor` 负责，避免重复压缩（审查报告 T3 已记录摘要链断裂/重复压缩风险）。
- **能力保障**：摘要必须保留可恢复线索（spill 路径、工具名、关键错误尾部）；失败时退化为现有头尾截断，不丢结果；摘要质量纳入评测（关键错误信息、文件路径、数值不丢）。

### 8.4 工具结果会话级幂等缓存

- 现有 `ToolResultSpillStore` 的复用键是「callId 前缀 + 结果内容 SHA256 前 8 位」（`ToolResultSpillStore.cs:90-101`），解决“同一结果不落两份盘”，**不是**按工具参数的执行结果缓存。方案二新增**会话级只读工具幂等缓存**：键为 `(toolName, argsHash, 依赖文件 mtime/hash 指纹)`，值为结果摘要/spill 路径；相同只读工具+参数且依赖文件未变时直接复用，避免重复执行（如重复 Grep/Read/`ls`）。hash/落盘/失败降级可复用 `ToolResultSpillStore`，但缓存键与失效策略需新增。
- 与 §8.2 重复 Read 短路协同：§8.2 在调用前拦截，本缓存覆盖所有工具的结果复用；缓存 TTL 与文件 mtime/hash 失效，写操作（Write/Edit/Bash 写）后失效相关缓存。
- **能力保障**：只读工具可安全缓存；写/副作用工具（Write/Edit/Bash/Git）**不做结果缓存**，只缓存只读幂等工具；缓存命中在审计中标记，便于评估节省。

### 8.5 按需上下文深化

- **DeferredTools 调优**：基于审计 `load_tools` 命中与 `toolsChars`，调整 `CoreTools`（`DeferredToolOptions.cs:39-62`）与 `MaxSearchResults`；低频组（visual/pet/webfile/mcpmanage/connectormanage/skillmanage/orchestration）保持"可 search 加载"而非删除，能力不丢。
- **技能/MCP 相关性注入**：在 §7.4 观测基础上，方案二实现"按当前任务/工作区相关性过滤技能目录与 MCP 指令描述"，正文仍按需加载；优先产品侧 `SkillRegistry` 视图/装饰，若需框架改动则评估发包。
- **AGENTS.md 分层落地**：§7.3 的 `WorkspaceAgentsMdMaxChars` override 在方案二固化为可配置项，并在前端/设置中提供"常驻开头 / 大纲按需"的说明（界面仅作配置入口，不做面板改造）。

### 8.6 输出与过程成本（谨慎、可选）

- **TodoWrite 轻量合并**：在 §7.2 提示实验基础上，评估对 TodoWrite 工具参数/结果做会话级合并压缩（类似参数预算），但 TodoWrite 承载任务状态，**默认不压缩其语义**，仅在评测证明无影响后做去重/折叠。
- **动态 reasoning 档位（可选实验，不默认）**：简单问答（如本对比题）可在方案三评估 `low`，复杂编码保持 `medium/high`；**默认维持 `medium`**（既有结论），任何动态化都需 A/B 质量护栏与一键回退。
- **输出长度约束**：复用现有 prompt 精简要求；仅在审计发现大量无意义长输出时评估 `max_output_tokens` 按任务档位设置，不全局硬截断。

### 8.7 方案二验证与验收

- 单测：§8.1/§8.2/§8.3/§8.4 各组件 MSTest（`LubanAgent.Tests`），覆盖阈值、影子、降级、幂等、路径锚定、子代理豁免；
- 集成：同题集（§10）影子模式采集 seq 曲线，再软提醒/强制灰度；
- 验收目标（工程估算，须实测校准）：同题请求数 11→6–8、工具 18→9–12、末次输入 36.46K→23–28K、累计 298.93K→150–180K；工具成功率、任务完成率、返工率、答案质量不下降；
- 回归：`dotnet build LubanAgentWebHost`、`dotnet test LubanAgent.Tests`（基线以当前全量为准，#14-b2 后为 1764 通过/1 跳过/0 失败，新增用例全绿）；前端若仅加配置入口则 `tsc/build/i18n:check`。

---

## 9. 方案三：精简 harness + 规划执行分离（本迭代纳入，分期交付）

> 评审结论（2026-12-19）：**方案三纳入本迭代**，与方案一/二同迭代推进；因含框架改动（`luban-framework` 独立仓库，需人工发包并提升 agent 侧版本），按“产品侧可落地项先行、框架项随发包节奏合入”分期，不要求一次性全部上线。
> 前置条件：评测集与回归体系（§10.3）在 P0/P3 先行建立，否则无法证明架构重构不降级；语义检索、规划分离等改动须经影子/A/B 与质量护栏验证。

1. **工具目录语义检索（tool search/RAG）**：用向量/关键词检索替代分组候选与全量 schema，模型按任务检索工具；DeferredTools 是其过渡形态，终态做到"核心极简 + 语义按需"，对标 opencode Tool catalog 仅 5.9k tokens 且分类折叠。
2. **setup 分层最小注入**：core system 最小集常驻；AGENTS.md 红线、技能、MCP 指令按任务相关性检索注入（对标 opencode 首请求 9.6K、仅 1 skill/1 MCP）；按工作区类型（代码/文档/调研/办公）自动选择 profile 与工具集（扩展 `CoreSeams.cs:59-70` 现仅解析 LlmWiki/Normal 两类 profile）。
3. **大结果语义管线**：spill 落盘 + 语义摘要 + 引用，模型按需补读；跨轮工具结果归档进 `ContextCompactor`/会话存储；结果相关性重排（复用 `RecallRelocationChatClient` 思路）。
4. **规划-执行分离**：planner 先产出步骤与每步 token/工具预算，独立只读工具并行调用 + 结果聚合；复用 `Orchestration`（`DefaultToolGroups=["filesystem","log"]` 已较收敛、`PlannerReasoningEffort=None` 已省规划思考），避免子代理滥用；每任务预算/耗时上限、空转早停、并行度策略，对标 opencode 6 步/9 工具/16s。
5. **模型与缓存路由**：按任务复杂度路由模型/档位（简单题 flash/low effort，复杂题强模型/medium-high）；system/tools/规则前缀顺序固定做前缀缓存工程；缓存写策略与供应商能力对齐。
6. **验收**：同题集累计输入逼近 opencode 115.7K、末次 23–28K，且工具可达性（按需可加载）、信息可恢复性（摘要/落盘）、任务完成率与答案质量不低于现状。

**本迭代分期交付边界（建议）**：

1. **产品侧先行（不发包）**：评测集与 A/B 流水线、setup 分层注入机制、模型档位路由的配置化开关（默认维持 `medium`，不自动降档）、在现有 `Orchestration`（`DefaultToolGroups=["filesystem","log"]`、`PlannerReasoningEffort=None`）上试点规划-执行分离与每任务预算；
2. **框架侧随发包**：工具语义检索（增强/替代 DeferredTools 候选）、跨轮工具结果语义管线、planner 单任务预算硬约束；
3. 每期独立灰度、可配置回滚，未达 §10.3 质量护栏不进入下一阶段；框架项发包前产品侧以接口/开关兼容，发包后再灰度开启。

---

## 10. 度量、验证与验收

### 10.1 度量数据源（复用现有，不新建计量体系）

- **逐请求审计**：`logs/llm-audit-yyyyMMdd.jsonl`（`LlmCallAuditChatClient`），字段 `ts/session/purpose/seq/model/input/output/cached/reasoning/tools/toolNames/toolsChars/instructionsChars/systemChars/historyChars/toolResultChars/spilled/spilledChars/prefix/toolsHash/ms/finish`；
- **会话/轮次用量**：`/session/usage`、`/session/usageOverview`（`WebSessionService.BuildTurns` 累计口径）；
- **输入构成**：UsagePanel 方案 B 的 `GET /session/usageBreakdown`（`UsageBreakdownService` 字符画像估算，标注估算）；
- **opencode 基准**：只读查询 `opencode.db`（§2.1），作为同题对标基线，不做运行时依赖。

### 10.2 同题 A/B 对照（灰度方法）

- **固定题集**：至少包含本对比题（简单问答）、多文件编码、长任务构建/下载、文档调研、跨文件编辑五类，每类 3–5 题；同一模型、同一工作区、同一初始会话状态，分别在"现状 / 方案一 / 方案二"下跑，采集审计 seq 曲线（请求数、每请求 input/cached、tools、字符画像、ms）。
- **对照指标**：累计输入、末次/峰值输入、非缓存输入、缓存命中率、请求数、工具数、输出/思考、耗时、折算成本（估算）。
- **口径纪律**：累计（Σ 请求）与末次（窗口）分列，不重蹈"302K vs 23k"的口径误判；缓存读与非缓存分列。

### 10.3 能力不降级护栏（评测集）

| 护栏 | 指标 | 不降级判据（建议，评审定阈值） |
|---|---|---|
| 工具可用性 | 工具调用成功率、参数校验失败率、重复调用率 | 不高于现状基线（置信区间内） |
| 任务完成 | 任务完成率、一次通过率、返工/重读次数 | 不低于现状；长任务不被守卫误中断 |
| 信息完整性 | 关键文件/错误/路径保留率、spill 可回读率 | 裁剪/摘要后关键信息可恢复 |
| 答案质量 | 人工盲评评分、事实错误率、证据引用完整度 | 盲评不劣于现状（非劣效检验） |
| 交互体验 | 首 token 延迟、总耗时、用户中断/续跑率 | 不显著恶化；守卫收敛事件可理解 |
| 回归测试 | `LubanAgent.Tests`、框架 `LuBan.UnitTestProject` | 新增用例全绿，既有失败集合不扩大（既有环境依赖失败与本次无关，按基线对比） |

### 10.4 验收标准（方案二目标，工程估算需实测校准）

1. 同题集简单问答：请求数 11→6–8、工具 18→9–12、末次输入 36.46K→23–28K、累计 298.93K→150–180K（方案三终态逼近 115.7K）；
2. 工具成功率、任务完成率、答案质量不下降（§10.3）；
3. 所有新机制可通过配置关闭并回到现状（`RequestDumpChatClient` 对比请求一致性，参照既有降本设计验收 6）；
4. 影子模式下不改变任何请求与行为，仅产出审计；
5. 单测/构建/测试全绿，框架改动（若有）走人工发包与版本提升。

---

## 11. 灰度、回滚与发布

### 11.1 三阶段灰度

1. **影子（Shadow）**：方案二守卫与参数守卫默认 `ShadowMode=true`，只计数/审计/记录"本会干预"的决策，不改变请求；跑固定题集与真实会话，校准阈值、验证注入点。
2. **软提醒（Soft）**：阈值保守、仅注入收敛提示，不强制；观察步数/上下文与质量护栏。
3. **强制收敛（Hard）**：达到硬阈值注入最终作答指令/优雅收尾；保留用户提额/续跑入口（方案二阶段完善 UI 续跑语义）。

### 11.2 开关矩阵（均可配置回滚）

| 开关 | 层 | 关闭效果 |
|---|---|---|
| `TokenBudget.Enabled` | 产品侧总开关 | 所有预算装饰器透传（既有） |
| `TurnBudget.Enabled / ShadowMode` | 新增回合守卫 | 不装饰/仅审计（`ShadowMode` 为旧开关，兼容推断 `InterventionMode`） |
| `TurnBudget.InterventionMode`（Shadow/Soft/Hard，默认 Shadow） | #14-a 软/硬提醒 | Shadow 仅审计；Soft 追加一次收敛提醒；Hard 软+硬最终提醒（默认不裁 tools，除非下一行开启） |
| `TurnBudget.HardToolClipEnabled / HardToolClipMode / HardReadOnlyTools`（默认 关 / ReadOnly / 空） | #14-b1 Hard 工具裁剪 | 关=Hard 仅提醒（=#14-a）；开且 Hard 级别时 ReadOnly 白名单过滤（ToolMode=Auto）或 Empty 清空（ToolMode=None）；Soft/Shadow 永不裁 |
| `TurnBudget.RolloutMode / AllowedSessionIds / AllowedUserIds / AllowedWorkspaceIds`（默认 Global / 空 / 空 / 空） | #14-b2 灰度白名单 | Global=全局按 InterventionMode 生效；Whitelist=三类名单任一命中才放行，均未命中强制 Shadow（即使全局配 Hard）；审计 `rolloutHit` |
| `TurnBudget.AllowUserOverride / OverrideMode / OverrideExtraRequests / OverrideExtraToolCalls / OverrideTtlMinutes / OverrideMaxPerTurn`（默认 true / ExtendThreshold / 8 / 12 / 30 / 1） | #14-b2 跨 turn 提额 | 仅 Hard+裁剪启用时生效；ExtendThreshold=阈值+增量重算，SkipClip=跳过一次裁剪；TTL/次数上限防滥用；`AllowUserOverride=false` 整体关闭 |
| `ToolCallGuard.Enabled / ShadowMode` | 新增参数守卫 | 不拦截参数 |
| `ToolResultBudgetEnabled` / `ToolResultSpillEnabled` | 既有结果预算 | 回到无预算/仅截断 |
| `DeferredTools.Enabled` | 框架延迟加载 | 全量工具 schema（不建议长期关闭） |
| `LoopGuard.Enabled` | 框架重复防护 | 关闭重复参数提醒 |
| `WorkspaceAgentsMdMaxChars` override | 产品侧 AGENTS 分层 | 恢复 20000 全文注入 |
| `ToolPreset` | 工具组预设 | 恢复 `full` |
| 方案三新增开关（语义检索/规划分离/动态档位，落码时登记） | 产品侧/框架 | 默认影子或保守值，可关闭回退 |

### 11.3 发布边界

- **产品侧（本仓库）**：`LubanAgentCore`（装饰器/Host/配置/服务）、`LubanAgentWebHost`（appsettings、DI 注册、可选配置入口）、`LubanAgent.Tests`；`dotnet build` + `dotnet test` 验证，构建即生效。
- **框架侧（`luban-framework/LuBan.AIAgent`，独立 git 仓库）**：方案一/二优先产品侧扩展点、不发包；**方案三已纳入本迭代**，其框架改动（工具语义检索、跨轮结果语义管线、planner 单任务预算等）按 `AGENTS.md`「打包与版本」走人工发包并提升 agent 侧 `PackageReference` 版本，产品侧先以接口/开关兼容、框架发包后再灰度开启，不阻塞 P1/P2。
- **前端**：仅在需要配置入口/预算事件展示时改 `web/`，走 `tsc --noEmit`、`npm run build`、`npm run i18n:check`（14 语言包）；本设计主体不依赖前端改造。

---

## 12. 实施计划与任务拆解

| 阶段 | 任务 | 依赖 | 交付物 / 验证 | 估算 |
|---|---|---|---|---|
| P0 准备 | 确认 WebHost 运行目录审计可写；采集同题真实 `llm-audit`；统计 TodoWrite/技能目录/load_tools 占比；建立固定题集与评测基线 | 运行环境 | 审计样本、基线指标表、题集 | 0.5–1 天 |
| P1 方案一 | appsettings 灰度项（ToolPreset/Deferred 调参）；`NormalAgentProfile` 提示与 Todo 频率实验；`WorkspaceAgentsMdMaxChars` override + 配置；技能/MCP 目录观测 | P0 | 配置改动、A/B 报告、单测（override） | 1–3 天 |
| P2 方案二-守卫 | `TurnBudgetOptions` + `TurnBudgetGuardAgentHost`（影子→软提醒）+ DI 挂载 + 单测 + 审计事件 | P0、§8.1 spike | 装饰器、单测、影子报告 | 3–5 天 |
| P2 方案二-参数 | `ToolCallGuardOptions` + `ToolCallArgumentGuardChatClient` + 挂 `TokenBudgetPipeline` + 单测 | P0、§8.2 spike | 装饰器、单测 | 2–3 天 |
| P2 方案二-结果 | 轮内摘要（复用 ContextCompactor/spill）+ 只读工具幂等缓存 + 单测 | §8.3/8.4 | 协作类、单测 | 3–4 天 |
| P2 方案二-上下文 | 技能/MCP 相关性注入、DeferredTools 调优固化、AGENTS 分层灰度 | P1、§7.4 | 配置/服务、A/B | 2–3 天 |
| P3 评测灰度 | 固定题集 A/B + 质量护栏 + 影子→软→强制灰度 + 回滚演练 | P1/P2 | 灰度报告、验收对照 §10.4 | 3–5 天 |
| P4 方案三（本迭代纳入，分期） | 评测体系固化；产品侧先行（setup 分层、档位路由开关、Orchestration 规划试点）；框架侧随发包（工具语义检索、跨轮语义管线、planner 预算） | P0 评测骨架、P3 灰度数据；框架项另走发包 | 分期设计细化、产品侧 PR、框架 PR/发包、A/B 报告 | 产品侧 1–2 周；框架项 2–4 周（随发包） |

**关键路径（本迭代）**：P0 审计基线 + 评测骨架 → P1 方案一与 P2 方案二并行 → P3 灰度验收 → P4 方案三分期落地（产品侧先行、框架随发包）；方案三的评测体系与方案二共用 P0/P3 数据，不另起炉灶。

---

## 13. 待核实项（落码前必须确认，不臆断）

1. **技能目录/触发描述的具体注入点**：框架 `SkillRegistry`/`SkillToolPlugin`/`AgentProfileBase` 中，技能目录是全量进 system/instructions，还是仅靠 `Skill` 工具 `ListSkillsAsync` 按需返回；决定 §7.4/§8.5 是产品侧配置还是框架改动。
2. **`MaxToolLoopIterations=5000` 的回合生命周期**：`LuBanAgentFactory.BuildFunctionClient` 有主代理（`:128`）与另一构建路径（`:210`）两处，需确认主会话 FICC 是否每回合重建、`MaximumIterationsPerRequest` 是否等同单轮上限；降值前用审计看正常任务步数分布，避免误伤长任务。
3. **WebHost 真实审计位置（2026-12-19 已由 fb1518 会话实测确认）**：`LlmCallAuditChatClient` 自身按 `AppContext.BaseDirectory` 解析相对 `AuditDirectory`（`LlmCallAuditChatClient.cs:260-271`），但 WebHost 启动时 `Program.cs:139-145` 用 `ResolveUnderDataRoot` 把 `LuBanAgent:TokenBudget:AuditDirectory` 覆盖为 `AgentHome.Root/logs`（相对路径→`~/.luban-agent/logs`，绝对路径原样），故 WebHost 运行时 llm-audit 实际落 `~/.luban-agent/logs/llm-audit-yyyyMMdd.jsonl`（与会话 DB 同数据根）；TurnBudget 影子审计经 `Program.cs` 同模式覆盖后也落该目录（见 §16.4）。会话 DB 在用户级 `~/.luban-agent/luban-ai-agent.db`（`AgentHome.cs:60-62,164` 把相对 `Data Source` 改写至用户目录，历史程序目录库会迁移）。审计行 `tools` 是携带的工具 schema 数（`LlmCallAuditChatClient.cs:167-168,290`），**非实际调用次数**，工具调用/TodoWrite 占比走 usageBreakdown/DB 或 P2 审计增强。
4. **TodoWrite 在 18 次工具中的占比**：需真实审计 `toolNames` 统计，再决定 §7.2/§8.6 是否优化，不凭印象。
5. **FICC 达上限行为**：子代理在 `maxIterations>0` 时包 `SubAgentIterationLimitChatClient`，超限**明确抛异常**（`LuBanAgentFactory.cs:377-380` 注释：先于 FICC 静默停止触发，避免空结果被当正常完成）；**主代理**（`maxIterations=null`，`:362`）不包该 client，走 FICC 原生 `MaximumIterationsPerRequest`（`:392`），其超限是抛异常还是静默返回需 spike 确认，以设计守卫硬收敛与前端提示。
6. **回合守卫注入点（P0 已 spike 定论）**：`IAgentHost.RunStreamingAsync`（`ContextGuardAgentHost.cs:52-143`）是回合级入口，装饰器只能在回合前预检/回合后按 Overflow 重跑，**无法在 FICC 工具循环的两次模型请求之间插入消息**；故 TurnBudget 软提醒/硬收敛走 `IChatClient` 装饰器（请求组装期计数并注入系统消息/置空 tools），挂 `TokenBudgetPipeline.Wrap`（`TokenBudgetPipeline.cs:45-65`）可同时覆盖默认 Scoped 链（`AgentHostBuilder.cs:189-201`）与 ProviderRouter 链（`UserContextRegistry.cs:226-227`）。计数状态在 `TokenBudgetScope` 新增回合计数器（AsyncLocal），回合重置边界为 `AutoNameAgentHost.cs:88` 的 `Enter(...,"turn",...)`/Dispose；辅助 purpose（compaction/title）不计入 turn 预算。
7. **AGENTS.md 分层的缓存与行为影响**：`WorkspaceAgentsMdMaxChars` 降阈值后大纲+按需 Read 的实际 token 节省与模型补读率，需 A/B；行为红线保留策略需用户确认。
8. **opencode 对比口径的可复现性**：本设计 opencode 数字来自只读 SQLite，复现命令见 §14.3；luban 侧同题审计缺失，补齐后需重算 §2.3 同口径倍数。

---

## 14. 附录

### 14.1 关键代码位置索引（文件 + 符号，行号以当前工作区为准）

**产品侧 `luban-agent/LubanAgentCore`**

- `Hosting/AgentHostBuilder.cs`：DI 与装饰器挂载（`IChatClient` 链 `:189-201`；`AutoNameAgentHost(ContextGuardAgentHost(AgentHost))` `:164-165`；`TokenBudgetOptions` 注册 `:159-160`；`DeferredTools` 选项见 `LuBanAgentOptions.cs:82`）。
- `Hosting/AutoNameAgentHost.cs`：IAgentHost 装饰器范式（`RunStreamingAsync` 包装、`TokenBudgetScope.Enter`）。
- `Hosting/ContextGuardAgentHost.cs`：上下文超长预检/压缩重跑范式（`RunStreamingAsync`、`AttemptState`）。
- `Infrastructure/TokenBudgetPipeline.cs`：IChatClient 装饰器顺序（回合计量→审计→结果预算→召回）。
- `Infrastructure/ToolResultBudgetChatClient.cs`：结果/参数预算、重复 Read 去重（`:222-230`）、spill 创建（`:896-903`）、`ShrinkToolCallArguments`。
- `Infrastructure/ToolResultSpillStore.cs`：落盘与 hash 复用（`:84-118`）。
- `Infrastructure/LlmCallAuditChatClient.cs`：逐请求审计字段与字符画像；回合 token 审计行（`turn-token-audit-*.jsonl`）读取 `TurnMetrics` 累计值。
- `Infrastructure/TurnMetrics.cs`、`Infrastructure/TurnMetricsChatClient.cs`：回合请求/工具/token/上下文存活结果的只读计量（2026-12-22 起替代 `TurnBudgetState`/`TurnBudgetChatClient`）。
- `Agents/NormalAgentProfile.cs`：`SystemPrompt`（`:27-55`）、`ToolGroupsOverride`（`:60-66`）、`LoadWorkspaceAgentsMd=true`（`:74`）、`BuildToolOptions`（`:77-83`）。
- `Hosting/CoreSeams.cs`：`CoreAgentProfileResolver` 按 `ToolPreset` 解析工具组（`:59-74`）。
- `Agents/ToolPresets.cs`：full/balanced/coding/office/minimal 排除制预设（`:30-104`）。
- `Hosting/ContextCompactor.cs`：跨轮压缩、`EstimateTokens`、摘要比例（`SummarizePercent`）。
- `Services/WebSessionService.cs`：`BuildTurns`（轮次累计口径，`:1037-1077`）、`ToSessionUsage`（`:1011-1026`）。
- `WebHost/Services/UsageBreakdownService.cs`、`Controllers/SessionController.cs`：输入构成聚合与路由（方案 B 已落码）。
- `Configuration/TokenBudgetOptions.cs`：TokenBudget 总开关、审计、上下文档位、工具结果/参数预算、重复 Read、自动命名等配置项与默认值；`LuBanAgent:TurnBudget` 段已于 2026-12-22 删除（见 §18）。
- ~~`Infrastructure/TurnBudgetState.cs` + `Infrastructure/TurnBudgetChatClient.cs`~~：2026-12-22 已删除（软/硬阈值、裁剪、提额、灰度见 §18，历史设计见 §16/§17，均已作废）。
- `Infrastructure/TokenBudgetScope.cs`（AsyncLocal 回合作用域 `Enter`/`TurnMetrics`/`UserId`/`WorkspaceId`）、`Infrastructure/TokenBudgetPipeline.cs`（`Wrap` 挂载回合计量→审计→结果预算→召回）；挂载点 `Hosting/AgentHostBuilder.cs`（Scoped 链 Wrap）、`Configuration/UserContextRegistry.cs`（ProviderRouter 链 Wrap）、`Hosting/AgentRunHub.cs` 与 `Hosting/AutoNameAgentHost.cs`（轮次/turn 作用域）。
- ~~`Infrastructure/TurnBudgetOverrideRegistry.cs`、`Protocol/Dtos/TurnBudgetOverrideRequest.cs`~~：2026-12-22 随提额机制一并删除；`AgentChatRequest.BudgetOverride` 字段同步移除。

**框架侧 `luban-framework/LuBan.AIAgent`（独立仓库，改动需发包）**

- `LuBanAgentFactory.cs`：`BuildFunctionClient`（`:356-409`）、FICC `MaximumIterationsPerRequest`（`:392`）、`AllowConcurrentInvocation`（`:395`）、`LoopGuard` 包装（`:367-368`）、子代理迭代限制（`:375-381`）。
- `Configuration/LuBanAgentOptions.cs`：`MaxToolLoopIterations` 默认 10（`:55`）、`ConcurrentToolInvocation`（`:66`）、`LoopGuardOptions`（`:149-167`）、`DeferredTools`（`:82`）。
- `Configuration/DeferredToolOptions.cs`：常驻 CoreTools 清单（`:39-62`）、`MaxSearchResults`（`:67`）。
- `SanitizingChatClient.cs`：`InjectLoopGuardIfNeeded`（`:256-277`）、重复/失败检测（`:351-376`）。
- `Hosting/AgentProfileBase.cs`：`LoadWorkspaceAgentsMd`（`:67`）、`WorkspaceAgentsMdMaxChars`（`:75`）、AGENTS.md 注入与 Skill 目录压制（`:129-131`）。
- `Hosting/WorkspaceAgentsMd.cs`：`DefaultPromptMaxChars=20000`（`:106`）、超限大纲 + 按需 Read（`:104-132`）。
- `Skills/SkillRegistry.cs`：三级技能合并（硬编码/工作区/用户级/config）。
- `Tools/Skill/SkillToolPlugin.cs`：`ListSkillsAsync` + `Skill`（UseSkill）工具（`:60-64`）。

### 14.2 配置项清单（现状 → 建议，详见 §7.1/§8.1/§8.2）

| 配置键 | 现状 | 本设计动作 |
|---|---|---|
| `LuBanAgent:MaxToolLoopIterations` | 5000 | 暂不调，方案二守卫落地后按审计评估 |
| `LuBanAgent:TurnBudget:*` | 不存在 | 方案二新增（默认 Enabled/Shadow=true） |
| `LuBanAgent:TokenBudget:ToolCallGuard:*` | 不存在 | 方案二新增（默认 Enabled/Shadow=true） |
| `LuBanAgent:TokenBudget:ToolPreset` | full | 主 WebHost 以 full 起步；coding 排除 browser/retrieval 但保留 visual（视觉伴侣仅 HTML+URL，不依赖 browser 组），按工作区 A/B（见 §7.1） |
| `LuBanAgent:TokenBudget:ToolResult*` | 见 §3.2 | 默认不收紧 |
| `LuBanAgent:Compaction:*` | 85%/30K | 不调 |
| `LuBanAgent:DefaultReasoningEffort` | medium | 不动（方案三可选实验） |
| `LuBanAgent:DeferredTools:*` | true/8 | 方案一/二按审计调优 |
| `LuBanAgent:WorkspaceAgentsMdMaxChars`（拟新增） | 框架默认 20000 | 方案一可选 override 为 6000，需确认 |

### 14.3 opencode 实测复现（只读 SQLite，PowerShell + Python）

```powershell
# 只读打开，不写库；Python 3.12+ 自带 sqlite3
python -c "import sqlite3;c=sqlite3.connect('file:C:/Users/yswen/.local/share/opencode/opencode.db?mode=ro',uri=True);print(c.execute(\"select tokens_input,tokens_cache_read,tokens_output,tokens_reasoning from session_v2 where id='ses_d76422392ffdh1nGjBTiHNnYrE'\").fetchone())"
```

逐 step 与工具明细可按 `session_message.data`（`$.tokens`）、`session_part.data`（tool/state/input）查询；setup 基线查 `instruction_state.current_values` → `instruction_blob.value`。本设计所有 opencode 数字均来自上述只读查询，未对库做任何写操作。

### 14.4 与既有文档的关系

- `docs/实施设计-Token与工具调用降本.md`：A/B/C 已落码、D/E 登记；本设计是 D/E 的最新细化与 opencode 对标增量，**不重复 A/B/C**。
- `docs/实施设计-用量面板输入构成细分-方案B.md`：度量面板已落码；本设计消费其 `/session/usageBreakdown` 与审计数据。
- `docs/审查报告-WebHost-Token与资源占用.md`：T2（AGENTS.md 覆盖生成双注入）、T3（摘要链/重复压缩）等作为风险参考；本设计 AGENTS 分层与轮内摘要需规避这些已知问题。

---

> **评审结论（2026-12-19，用户已确认）**：① 认同“累计 vs 末次”口径与 2.58x 同口径结论；② 视觉伴侣 `StartVisualCompanion` **不依赖 browser 组**，仅生成 HTML 页面与 URL（`visual` 组独立，coding 预设保留，见 §3.3/§7.1）；③ 方案二阈值初值（软 10 请求/15 工具、硬 16/24）与影子→软提醒→强制节奏确认；④ **方案三纳入本迭代**，按 §9/§12 分期交付、框架项走发包；⑤ §13 待核实项在 P0 阶段落实采集与责任人。方案一的 AGENTS.md/技能/MCP 精简仍需在实施前逐项获得用户确认（用户资产保护，见 §5）。

---

## 15. 自审记录（2026-12-19 草案深度核对）

交付评审前对全部代码引用、配置值、实测数字与方案可行性做了只读核对（未改代码、未运行构建）。

**已核对一致**：

- opencode 实测数字（`session_v2` 与逐 step/工具/setup 求和，计算器复核）：累计 115,704；Σ 步 input 23,580、cache.read 91,648、output 1,101、reasoning 348；setup 16,450 字符。
- luban 截图基线与同口径倍数：2.58x / 2.85x / 1.58x / 1.56x / 1.83x / 2.00x；缓存命中率 87.31% vs 79.21%。
- 配置覆盖关系：`appsettings.json`（MaxToolLoopIterations=5000、Compaction、TokenBudget、DeferredTools、Tools:Task）与 `TokenBudgetOptions.cs` 默认值（如 `DefaultContextTier=300000`、`ToolResultMaxTokens=24000`、`ToolResultSpillEnabled=false`）。
- 扩展点真实存在：`TokenBudgetPipeline.Wrap` 装饰器顺序（审计→结果预算→召回）、`AgentHostBuilder.cs:164-165` 的 IAgentHost 装饰器挂载、`AutoNameAgentHost`/`ContextGuardAgentHost` 范式、`ToolResultBudgetChatClient`（参数压缩/重复 Read 去重/spill）、`ToolResultSpillStore` hash 复用、`WorkspaceAgentsMd` 大纲机制与 `AgentProfileBase.WorkspaceAgentsMdMaxChars` 虚属性、`SkillToolPlugin` 按需技能、框架 `LoopGuard`/`DeferredTools`/`SubAgentIterationLimitChatClient`。

**自审中修正的问题**：

1. 输出倍数口径：原“3.38x/2.41x”混用 luban 输出合计与 opencode 纯输出/含思考，已改为分列并标注待审计（§2.3）。
2. ToolPreset（**二次评审已纠正**）：`coding` 排除 `browser/retrieval`（`ToolPresets.cs:54-57`），但**保留 `visual` 组**；经代码核实视觉伴侣 `StartVisualCompanion` 属 `visual` 组、仅生成 HTML+URL、不依赖 `browser` 自动化组（§3.3），故原“coding 会让视觉伴侣不可用”的判断作废；最终建议为主 WebHost 以 `full` 起步、按工作区类型 A/B（§7.1、§14.2）。
3. TodoWrite/并发提示：现状 `NormalAgentProfile.cs:35-36,52-53` 已含单次问答豁免与并发/分段软约束，由“新增强制”改为“量化补齐 + 受控 A/B”（§7.2、R5）。
4. 幂等缓存：明确现有 `ToolResultSpillStore` 键是 callId + 结果内容 hash，会话级参数幂等缓存需新增 argsHash/文件指纹维度（§8.4）。
5. 累计口径：明确 `InputTokens` 为落库字段写入侧累加、`BuildTurns` 仅投影（§1.1）。
6. 主/子代理超限：补充子代理超限已明确抛异常（`LuBanAgentFactory.cs:377-380`），主代理 FICC 原生行为仍待 spike（§13-5）。
7. 去除未核实符号名（`AddLuBanAgentDefaults`、`request.SessionId`、`LlmCallAuditChatClient.TokenBudgetScope`），改为已核实归属与表述。
8. 方案估算区间按 298.93 线性重算（方案一 224–254K、方案二 149–179K）。

**仍需落码前核实（不阻塞评审，见 §13）**：技能目录注入点、主代理 FICC 超限行为、WebHost 真实审计目录、TodoWrite/工具占比、回合守卫注入点 spike、AGENTS 分层 A/B、luban 同题审计补齐后重算倍数。

### 15.1 二次评审修订（2026-12-19，用户决策后）

- 评审确认 §2.3 口径与 2.58x 结论；方案二阈值与影子→软提醒→强制节奏确认；方案三由“P2 演进/仅登记”调整为**纳入本迭代、分期交付**（§6 路径、§9 分期边界、§11.3 发布、§12 P4 与关键路径）。
- 修正视觉伴侣归属：经代码核实 `StartVisualCompanion` 属产品侧 `visual` 组（`VisualCompanionToolPlugin.cs:32`），仅拉起本地 HTTP 服务、写 HTML 到 screen_dir 并回传 URL（`VisualCompanionRegistry.cs:43-44`、`VisualCompanionController.cs:44`），**不依赖框架 `browser` 自动化组**（`BrowserToolPlugin.cs:52`）；`coding` 排除列表（`ToolPresets.cs:54-57`）不含 `visual`，故 coding 下视觉伴侣仍可用。原“coding 会让视觉伴侣不可用”的判断作废（§3.3、§7.1、§14.2、§15 第 2 条同步纠正）。
- 方案三纳入后，评测体系与 A/B 流水线前移至 P0/P3，与方案二共用审计与题集；框架改动（工具语义检索、跨轮语义管线、planner 预算）随 `luban-framework` 发包节奏合入，不阻塞产品侧 P1/P2。

**与既有文档关系**：本设计承接 `docs/实施设计-Token与工具调用降本.md` 已落码的 A/B/C 与仅登记的 D/E，不重复建设；度量复用 `docs/实施设计-用量面板输入构成细分-方案B.md`。

---

## 16. 实施记录（2026-12-19 落码）

### 16.1 P0 审计基线与评测骨架（离线产物已交付；T01 已采新旧两样本，正式 A/B 与 8 题待补）

| 产物 | 路径 | 状态 | 说明 |
|---|---|---|---|
| 会话级审计聚合脚本 | `scripts/token-audit-session.ps1` | 已新增、自测通过 | 只读零依赖（pwsh 7）；按 session 汇总 input/cached/hit/末次/ToolsSchema/ToolsChars/字符画像/前缀复用、seq 曲线、`-Compare` A/B、`-OutMarkdown`；`-Path` 支持数组，默认同时扫 `LubanAgentWebHost/bin/Debug/net10.0/logs/llm-audit-*.jsonl` 与用户级 `~/.luban-agent/logs/llm-audit-*.jsonl`（WebHost 运行时实际落点），显式传单文件/目录仍兼容 |
| 评测题集与采集 SOP | `docs/评测题集-运行时Token降本.md` | 已新增、已交付 | 8 题（T01 同题对标 / T02 跨文件只读 / T03 隔离 worktree 批量改 / T04 长任务多轮 / T05 纯讨论 / T06 视觉伴侣 / T07 语义检索 / T08 错误自愈）+ 三路采集（llm-audit、`/Session/Usage`、`/Session/UsageBreakdown`、DB 只读兜底）+ 7 条质量护栏 |
| 待核实项回写 | 本文 §13-3、§13-6 | 已更新 | 审计/DB 落点、`tools` 字段语义、回合守卫注入点 spike 定论 |

**T01 采集进展（2026-12-19）**：用户自行重启新构建实例后已采到同题两样本——旧截图会话 `4106a659…`（11 请求/18 工具，input 298,933）与新会话 `fb1518e1364d48f2bcac7b4211d36d48`（18 请求/33 工具，input 480,303），经 llm-audit、turn-budget 影子审计、只读 DB 副本三方交叉验证，归因见 §16.4。**尚未完成**：评测 SOP 要求的同题 A/B 重复 2-3 次、跑满 T01-T08、正式填写基线表；其余 7 题仍需按题集 §3 采集（方式 A 用户 UI 重启跑，或方式 B 授权独立端口隔离实例经 API 自动采集，耗少量模型额度）。

### 16.2 P2 方案二 · 回合预算守卫影子骨架（已落码，全量测试绿）

**选型修正**：原 §8.1 设想的 `TurnBudgetGuardAgentHost`（IAgentHost 装饰器 + 事件流计数）经 §13-6 spike 确认无法在 FICC 循环内插消息；首期影子骨架改为 **`TurnBudgetChatClient`（IChatClient 装饰器）**，与 §13-6 定论一致。事件流级能力（重复/无进展、前端收敛事件、子代理/等待豁免、提额）留 #14。

**改动清单**：

| 类型 | 文件 | 改动 |
|---|---|---|
| 新增 | `LubanAgentCore/Configuration/TurnBudgetOptions.cs` | 绑定 `LuBanAgent:TurnBudget`；默认 `Enabled=true`、`ShadowMode=true`、`InterventionMode=Shadow`、软 10/15、硬 16/24、`AuditEnabled=true`、`AuditDirectory="logs"`；`EffectiveMode` 兼容旧 `ShadowMode=false`→Soft；预留软/硬提醒文案（#14-a 启用） |
| 新增 | `LubanAgentCore/Infrastructure/TurnBudgetState.cs` | `TurnBudgetLevel`（None/Soft/Hard）、`TurnBudgetState`（Requests、ToolCalls 峰值、`ObserveRequest`、`InjectedLevel` 去重、`ShouldInject/MarkInjected`）、纯函数 `TurnBudgetPolicy.Evaluate`（OR 规则，硬优先） |
| 新增 | `LubanAgentCore/Infrastructure/TurnBudgetChatClient.cs` | IChatClient 装饰器；双实现（非流式/流式）；仅 `purpose=="turn"` 且 turn 作用域存在时计数；Shadow 不改请求，Soft/Hard 经 `BuildOutgoingMessages` 新建列表在末尾追加一条 User 角色提醒（不改原列表、按级别去重、首期不裁剪 tools）；写独立审计 JSONL（含 intervened/interventionType/injectedAt）；写失败只告警一次、共享写重试 3 次 |
| 修改 | `LubanAgentCore/Infrastructure/TokenBudgetScope.cs` | 新增 `CurrentTurnBudget` AsyncLocal 与 `TurnBudget` 静态属性；`Scope` 构造时 `new TurnBudgetState()`、Dispose 恢复外层；**不改 `Enter` 签名**，compaction/title 等 3 个现有调用点自动获得独立 state |
| 修改 | `LubanAgentCore/Infrastructure/TokenBudgetPipeline.cs` | `Wrap` 增加可选 `TurnBudgetOptions? turnBudget=null`；在审计层之后、ToolResultBudget 之前挂 `TurnBudgetChatClient`（守卫位于审计外层，未来注入消息后内层审计可见） |
| 修改 | `LubanAgentCore/Hosting/AgentHostBuilder.cs` | 注册 `TurnBudgetOptions` 单例（`:163-164`）；Scoped IChatClient 链取用并传入 `Wrap`（`:198`、`:205`） |
| 修改 | `LubanAgentCore/Configuration/UserContextRegistry.cs` | `BuildProviderRouter` 增加 `turnBudget` 参数（`:203`）；调用点取根容器服务兜底 `new`（`:173-174`）；ProviderRouter 链 `Wrap` 传参（`:231`） |
| 修改 | `LubanAgentWebHost/appsettings.json` | 新增 `LuBanAgent:TurnBudget` 段（`:112-123`），不改动既有 `TokenBudget` 段 |
| 新增 | `LubanAgent.Tests/TurnBudgetGuardUnitTest.cs` | 16 个用例：阈值 OR 边界、影子透传、本回合工具计数、跨轮排除、非 turn、作用域重置、总开关、Pipeline 挂载/短路、绝对审计目录落盘，以及 #14-a 的 Soft 注入/去重、Shadow 不注入、Hard 硬提醒且 options 不裁剪、Soft→Hard 升级、非 turn 不注入、EffectiveMode 兼容 |

**计数口径**：

- `Requests`：该 turn 内经过守卫的模型请求次数（仅 `purpose=="turn"`；compaction/title 不计）。
- `ToolCalls`：本次请求消息历史中**最后一条 user 消息之后**的 `FunctionCallContent` 数量（跨轮历史不计、只数 call 不数 tool result）；`TurnBudgetState` 取历史峰值，压缩裁剪导致历史调用数下降时不回退。
- 阈值 OR：请求数或工具数任一达硬阈值即 Hard（硬优先），否则任一达软阈值即 Soft；`Enabled=false` 或 state/options 缺失恒为 None。

**影子审计字段**（WebHost 运行时经 `Program.cs` 覆盖到用户级 `~/.luban-agent/logs/turn-budget-audit-yyyyMMdd.jsonl`，与 `llm-audit` 同目录；非 WebHost/测试回退 `{AppContext.BaseDirectory}/logs/`）：

`ts`、`session`、`purpose`、`requests`、`toolCalls`、`toolsSchema`（本次请求携带的工具 schema 数，非实际调用数）、`level`（none/soft/hard）、`shadow`、`intervened`（是否实际注入，Shadow 恒 `false`）、`interventionType`（none/soft-reminder/hard-reminder）、`injectedAt`（注入时间 ISO，未注入为 null）、`softRequests/softToolCalls/hardRequests/hardToolCalls`、`stream`、`ms`、`finish`。

**验证**（2026-12-19）：

- 命令：`dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj -c Debug --nologo -v q --output artifacts/test-out-turnbudget`（运行中的 WebHost PID 18248 锁定 `bin/Debug/net10.0/LubanAgentCore.dll`，故用独立 `--output` 目录避开文件锁，未结束用户进程）。
- 结果：**1726 通过 / 1 跳过 / 0 失败（总计 1727）**，较改动前基线 1718 通过新增 8 个守卫用例，无回归；新增文件零警告。
- 审计路径对齐后复跑（2026-12-19）：**1727 通过 / 1 跳过 / 0 失败（总计 1728）**，新增 1 个绝对目录落盘用例（守卫用例共 9 个）；旧 WebHost 实例已退出，默认 output 标准构建测试成功。
- #14-a 软提醒首期复跑（2026-12-19）：**1734 通过 / 1 跳过 / 0 失败（总计 1735）**，新增 7 个干预用例（守卫用例共 16 个），无回归；新增代码零警告。

**深度自审修正**：

1. `Observe` 去掉 `Purpose ?? "turn"` 的 null 回退，改为 `purpose is not "turn"` 常量模式：未显式进入 turn 作用域一律不计数，同时消除 CS8604 空引用警告。
2. 流式迭代器方法含 `yield return` 的 try 块不能带 `catch`（CS1626）：回退为 `try/finally`，流式异常经 finally 写 `finish="stream-ended"` 后继续上抛；非流式路径保留 `error:异常类型`。
3. 补 `TokenBudgetPipeline.Wrap` 装配测试（启用时最外层为守卫且计数；`TokenBudget:Enabled=false` 时即使传入 turnBudget 也原样返回 inner）。
4. `TurnBudgetOptions.Enabled` 注释写明依赖 `LuBanAgent:TokenBudget:Enabled=true`（守卫复用 Pipeline 挂载，TokenBudget 总开关关闭时整条管道含守卫均不包装）。

**已知边界（本期不做，#14 承接）**：

1. 影子期 `intervened=false`：不注入软提醒、不置空 tools；软/硬干预待影子数据校准阈值后实现（Options 文案已预留）。
2. 工具数为消息历史 `FunctionCallContent` 估算，非框架实际工具执行计数；精确执行次数/工具名占比由 P0 审计增强或 UsageBreakdown/DB 提供。
3. 阈值（软 10/15、硬 16/24）为评审初值，未经真实分布校准；长任务/子代理/等待类工具豁免、`AllowUserOverride` 提额、重复参数与无进展检测均未实现。
4. 运行时影子审计已在 `fb1518` 会话验证落盘（18 行，requests 1→18、toolCalls 0→33，`shadow=true`/`intervened=false`）；审计目录已与 LlmCallAudit 对齐到用户级 `~/.luban-agent/logs`（`Program.cs` 覆盖），脚本默认双目录聚合（见 §16.4）。

### 16.3 下一步与待决策

1. **P0 基线补全（T01 已采三样本，正式 A/B 与 8 题待补）**：已采 `4106a659`（旧构建截图会话）、`fb1518`（审计路径修复前）、`ca2f3741`（路径修复后同构建首个样本，见 §16.4），均由 `scripts/token-audit-session.ps1 -Session <sid> -TurnOnly` 聚合（默认双目录扫描）；三者跨构建/时间且题面需逐一核对，**不能替代严格 A/B**。后续按评测 SOP 在同一构建下对 T01 重复 2-3 次并跑满 T01-T08、填写基线表。采集方式：A. 用户在 UI 重启新构建 WebHost 后新建会话跑题；B. 授权起独立端口隔离实例经 API 自动采集（耗少量模型额度，需确认发消息接口/密钥）。
2. **P3（#14）**：#14-a 软提醒首期已落码（`InterventionMode=Shadow/Soft/Hard`，默认 Shadow；Soft 追加一次收敛提醒、Hard 追加最终提醒，见 §16.5）；**#14-b1 Hard 只读裁剪装饰器已落码（`HardToolClipEnabled` 默认 false，见 §16.6）**，默认关、关闭时与 #14-a 行为完全一致；**#14-b2 会话/用户/工作区灰度白名单 + 跨 turn 用户提额（D1 Registry）已落码（默认保守，见 §16.7）**。#14-b 详细设计见 §17：b3 收敛度量脚本与前端“继续”按钮/熔断待落码；§17.7 决策已按推荐组合（A2+B2+C2→C3+D1，b1 先行默认关、先 Soft 校准再开裁剪）确认，b3 待落码。
3. **P1（#12）**：可先落码的默认关/不改生产项——`WorkspaceAgentsMdMaxChars` 可配置 override、Todo 提示量化 A/B 开关（默认关）、ToolPreset 按工作区灰度（默认 full）；AGENTS.md/技能/MCP 精简涉及用户资产，实施前逐项确认。
4. **P4（#15）**：方案三产品侧先行（setup 分层、档位路由开关、Orchestration 规划试点），框架项随 `luban-framework` 发包。

### 16.4 审计路径对齐与 fb1518 同题归因（2026-12-19）

**触发**：用户重启新构建实例跑 T01（`lubanagentwebhost里有会话统计吗？`），新会话 `fb1518e1364d48f2bcac7b4211d36d48` 累计 input 480,303，比旧截图会话 `4106a659…` 的 298,933 更高，追问根因。

**三方数据交叉验证**（`~/.luban-agent/logs/llm-audit-20261219.jsonl` 逐请求、`turn-budget-audit-20261219.jsonl` 影子审计、用户级只读 DB 副本）：

| 指标 | 旧会话 4106a659 | 新会话 fb1518 | 差值 |
|---|---:|---:|---:|
| turn 请求数 | 11 | 18 | +7（+63.6%） |
| 工具调用（DB tool_calls 解析） | 18 | 33（Grep20/Read8/LS4/Todo1） | +15（+83.3%） |
| input 累计 | 298,933 | 480,303 | +181,370（+60.7%） |
| 其中 cached | 260,992 | 442,112 | +181,120（+69.4%） |
| 其中 nonCached | 37,941 | 38,191 | +250（+0.66%） |
| 末次 input | 36,460 | 35,942 | −518（−1.4%） |
| 缓存命中率 | 87.3% | 92.0% | +4.7pp |
| 工具结果字符累计 | 470,988 | 694,542 | +47.5% |
| Spilled（压缩溢出） | 0 | 0 | 0 |
| 折算成本（max(0,input-cached)+cached×0.1+output×4） | 79,092 | 101,442 | +28.3% |

**根因结论**：

1. **增量几乎全是缓存读重发（+181,120），不是全价输入或末次上下文变大**：nonCached 仅 +250（+0.66%）、末次上下文反而 −1.4%。模型本次探索更发散（Grep 重复跨端检索、Read/LS 增多），步数 11→18、工具 18→33，每轮把持续增长的历史（含工具结果，ToolResultChars +47.5%）随请求重发，命中前缀缓存后按缓存价计费，故累计 token 与折算成本上升。
2. **两次都未触发上下文压缩/溢出**（Spilled=0，末次约 36K/300K≈12%），说明差异来自“步数 × 每步上下文重发”，而非压缩策略或上下文峰值；与 §2.3 对标 opencode 的主因（步数与每步上下文）一致。
3. **P2 影子守卫零 token 开销**：影子审计 18 行 requests 1→18、toolCalls 0→33，与 llm-audit/DB 完全一致；`shadow=true`、`intervened=false`，未改写任何请求。
4. **影子数据印证 #14 必要性**：soft 起于第 9 请求/16 工具、hard 起于第 13 请求/24 工具，但模型在 hard 后仍继续跑到 18 请求/33 工具——影子只观测不收敛，需尽快进入软提醒注入与硬收敛（#14）。

**审计路径不一致修复（本次落码）**：

- 根因：`Program.cs:139-142` 启动时仅把 `LuBanAgent:TokenBudget:AuditDirectory` 经 `ResolveUnderDataRoot` 覆盖到 `AgentHome.Root/logs`（用户级 `~/.luban-agent/logs`），`TurnBudget` 无同覆盖；`TurnBudgetChatClient` 按 `AppContext.BaseDirectory + "logs"` 回退，影子审计写到 `LubanAgentWebHost/bin/Debug/net10.0/Logs/`，与 llm-audit 不同目录，脚本默认只扫 bin 聚合不到。
- 修复：
  1. `LubanAgentWebHost/Program.cs` 在 TokenBudget 覆盖后追加 `LuBanAgent:TurnBudget:AuditDirectory` 同模式覆盖（`ResolveUnderDataRoot(..., "logs")`）；`TurnBudgetChatClient` 本就支持绝对路径（`Path.IsPathRooted` 直用），无需改该类。
  2. `scripts/token-audit-session.ps1`：`-Path` 与 `Get-AuditSummary -Pattern` 改 `[string[]]`，默认同时扫 `LubanAgentWebHost/bin/Debug/net10.0/logs/llm-audit-*.jsonl` 与 `~/.luban-agent/logs/llm-audit-*.jsonl`，多批文件合并去重；显式传单值/目录/通配仍兼容（`-Compare` 走同一函数，自动兼容）。
  3. `LubanAgent.Tests/TurnBudgetGuardUnitTest.cs` 新增“绝对 `AuditDirectory` 落盘”用例（临时目录 + 断言 `turn-budget-audit-*.jsonl` 含 session/requests/shadow）。
- 验证：守卫测试 9/9；全量 **1727 通过 / 1 跳过 / 0 失败（总计 1728）**；脚本不带 `-Path` 默认命中用户级 5 个审计文件并正确过滤 fb1518（18 请求/480,303），显式单文件 `-Path` 回归正常。
- 注意：本次仅对齐**审计落盘目录与采集脚本**，不改变任何 token 行为；TurnBudget 仍为影子模式，软/硬干预在 #14 实现。

**修复后运行时验证（ca2f3741，2026-12-19 02:56-02:57）**：

- **路径对齐生效**：重启新构建实例后，turn-budget 影子审计写入用户级 `~/.luban-agent/logs/turn-budget-audit-20261219.jsonl`（02:57，2863B，与 llm-audit 同目录）；`bin/Debug/net10.0/Logs/` 旧文件停在 02:16 未再写入；脚本默认双目录直接聚合到该会话 9 个 turn 请求。
- **会话画像**（9 turn 请求 / 13 工具调用 / 约 20s，Spilled=0）：input 244,519（cached 217,600、命中率 89.0%、nonCached 26,919）、output 2,321、末次 input 34,876、折算成本 57,963；逐轮 input 9.8K→17.6→24.1→29.3→30.9→31.6→32.1→34.3→34.9K，首请求即命中 9,728 cached（跨会话公共前缀），末次 cached 34,176/34,876≈98%。
- **影子阈值**：全程 `level=none`（9 请求/13 工具，低于软阈值 10/15），`shadow=true`/`intervened=false`，未误报、未干预。

| 指标 | 旧 4106a659（旧构建） | fb1518（修复前） | ca2f3741（修复后） |
|---|---:|---:|---:|
| turn 请求 | 11 | 18 | 9 |
| 工具调用 | 18 | 33 | 13 |
| input 累计 | 298,933 | 480,303 | 244,519 |
| cached | 260,992 | 442,112 | 217,600 |
| nonCached | 37,941 | 38,191 | 26,919 |
| 末次 input | 36,460 | 35,942 | 34,876 |
| 缓存命中率 | 87.3% | 92.0% | 89.0% |
| 工具结果字符累计 | 470,988 | 694,542 | 388,326 |
| Spilled | 0 | 0 | 0 |
| 折算成本 | 79,092 | 101,442 | 57,963 |
| 影子 level | 未部署 | soft@9/hard@13，仍至 18/33 | 全程 none（9/13<10/15） |

> 工具调用数口径：ca2f3741 取自影子审计 `toolCalls`（消息历史 `FunctionCallContent` 计数），旧两样本取自 DB `tool_calls` JSON 解析；均代表实际调用次数，来源不同。

**结论**：

1. 三次末次上下文均在 34.9-36.5K 同一基线（19 个工具 schema≈11.3K 字符 + 指令≈14.3K 字符 + 历史/工具结果），累计差异主要由请求数/工具步数放大（9/11/18 请求 → 244K/299K/480K），再次印证“步数 × 每步上下文重发”为主因，而非单次上下文峰值或压缩。
2. ca2f3741 为正常收敛会话，影子阈值未误报；fb1518 发散会话超 hard 仍继续，说明阈值对短会话友好、但对发散会话只观测不收敛——#14 软/硬干预仍必要。
3. 该会话题面未在审计 JSONL 中记录，是否为 T01 同题需以 DB/UI 核对；即便同题，三样本跨构建/时间，正式 A/B 仍需同构建重复 2-3 次（见 §16.3-1）。

### 16.5 #14-a 软提醒注入首期（2026-12-19 落码，全量测试绿）

**范围**：在 P2 影子骨架上把“只观测”推进到“可软干预”，但**不裁剪 tools、不做强制收尾**（硬收敛留 #14-b），确保不降低 Agent 工具能力。

**模式语义**（`LuBanAgent:TurnBudget:InterventionMode`，默认 `Shadow`）：

| 模式 | 行为 |
|---|---|
| `Shadow`（默认） | 只计数/写审计，绝不修改请求；与 P2 行为完全一致 |
| `Soft` | 达软阈值（软 10 请求/15 工具，OR）时，向本次请求末尾追加一条 `soft-reminder` 收敛提醒；同回合只注入一次，即使后续升到 Hard 也不重复 |
| `Hard` | Soft 阶段先注入 `soft-reminder`；升到 Hard（硬 16/24）且未注入过硬提醒时，再追加一条 `hard-reminder` 最终作答提醒；#14-a 首期仅文案更强、不裁 tools，**#14-b1 起在 `HardToolClipEnabled=true` 时可额外裁剪（默认关，见 §16.6）** |

- 旧开关 `ShadowMode` 保留兼容：`InterventionMode` 显式为 Soft/Hard 时以它为准；否则 `ShadowMode=false` 推断为 Soft（`EffectiveMode`）。
- 注入实现：`TurnBudgetChatClient.BuildOutgoingMessages` 新建 `List<ChatMessage>` 并 `AddRange` 复用原消息引用，末尾追加 `new ChatMessage(ChatRole.User, instruction)`；**不修改调用方原列表、不改 `ChatOptions`**（Hard 模式 tools 原样透传，测试断言引用相同）。选 User 角色而非末尾 System，兼容各类 OpenAI 兼容网关；文案以“【回合预算提醒】”开头，模型可识别为运行时约束。
- 去重与升级：`TurnBudgetState.InjectedLevel`（None/Soft/Hard）配合 `ShouldInject/MarkInjected`，同级别不重复、Soft→Hard 可升级再注入；注入在调用内层前完成，非流式与流式路径一致（流式在 `yield` 前构造 outgoing，规避 CS1626）。
- 审计：`turn-budget-audit-*.jsonl` 新增 `intervened`（bool）、`interventionType`（none/soft-reminder/hard-reminder）、`injectedAt`（ISO 时间）；Shadow 恒 `intervened=false`。

**灰度与回滚**：默认全量 Shadow，零行为变化；把 `InterventionMode` 改为 `Soft` 重启即对该实例全局生效，改回 `Shadow` 立即回滚。**按会话/用户/工作区的细粒度白名单已由 #14-b2 落地**（`RolloutMode=Whitelist` + `TokenBudgetScope` 扩 userId/workspaceId，见 §16.7）；出厂默认 `RolloutMode=Global`、三类名单为空，不改变 #14-a/b1 行为。

**测试**：新增 7 个用例（Soft 注入且原列表不变、Soft 同级别仅一次、Shadow 超阈值不注入、Hard 注入硬提醒且 options 原样、Soft→Hard 升级分别注入、非 turn 不注入、EffectiveMode 兼容旧开关），守卫用例共 16 个；全量 **1734 通过 / 1 跳过 / 0 失败（总计 1735）**。

**已知边界（#14-b 承接）**：

1. Hard 首期仅追加提醒，未置空/裁剪 tools，模型仍可继续调用工具；真正硬收敛（置空 tools/注入最终指令并阻断工具调用）需在 Soft 模式积累“触软后收敛率/任务成功率”数据后实现，并配用户可“继续”提额（`AllowUserOverride`）。
2. 阈值（软 10/15、硬 16/24）仍为评审初值；ca2f3741（9/13 收敛，未触软）与 fb1518（18/33 发散，超 hard）提供正反例，但样本跨构建/时间，需 T01-T08 同构建 A/B 后按分布校准。
3. 软提醒注入会增加当轮少量输入 token（提醒文案约 100-200 字符），目标是减少后续步数与工具结果重发；净收益需用评测题集 A/B 量化（§10.3/§11 护栏：成功率、重试、人工接管、末次上下文、累计/折算成本）。
4. 长任务/子代理/等待类工具豁免、重复参数与无进展检测、前端收敛事件均未实现。

### 16.6 #14-b1 Hard 只读工具裁剪装饰器（2026-12-19 落码，全量测试绿，默认关）

**范围**：按 §17.3.1-A2（装饰器 `Clone()` 裁剪）+ §17.3.2-B2（ReadOnly 只读白名单为默认粒度）落码 Hard 收敛的工具裁剪能力；**默认关闭**（`HardToolClipEnabled=false`），关闭时与 #14-a 行为完全一致（Hard 仅追加提醒、`ChatOptions` 原样透传）。b2 的灰度白名单/跨 turn 提额、b3 的度量脚本与前端“继续”按钮不在本次。

**前置核实（不凭记忆）**：

- 传递依赖 **Microsoft.Extensions.AI 11.1.0**（`project.assets.json`），`ChatOptions.Clone()` 可用，编译与单测通过。
- 框架 FICC 即 MEAI 内置 `FunctionInvokingChatClient`（`LuBanAgentFactory.cs:390`，`MaximumIterationsPerRequest` :392、`FunctionInvoker` :405）；本守卫位于 FICC 内层装饰器链，FICC 每步调用内层，模型响应无 `FunctionCallContent` 即结束循环，裁剪在该步 options 生效，架构成立。**运行中裁剪空 tools 的端到端收尾（是否优雅结束/抛异常）仍留 b2 启用前隔离实例 spike（§17.6 首行）**，b1 默认关不影响现网。

**改动清单**：

| 文件 | 改动 |
|---|---|
| `LubanAgentCore/Configuration/TurnBudgetOptions.cs` | 新增枚举 `TurnBudgetClipMode{None=0,ReadOnly=1,Empty=2}`；新增 `HardToolClipEnabled`(默认 false)、`HardToolClipMode`(默认 ReadOnly)、`HardReadOnlyTools`(默认空数组)；静态 `DefaultHardReadOnlyTools=["Read","Grep","Glob","LS"]`（保守候选，配置非空即覆盖） |
| `LubanAgentCore/Infrastructure/TurnBudgetChatClient.cs` | 非流式（:64/:68）与流式（:90/:99）在 Observe 后构造 `outgoingOptions` 传内层；新增 `DecideClip`（开关开 + mode=Hard + level=Hard + 有 Tools 才产出计划）、`BuildOutgoingOptions`（`Clone()` 后 Empty→`Tools=[]`+`ToolMode.None`，ReadOnly→白名单过滤+`ToolMode.Auto`，不改原对象）、`ResolveReadOnlyAllowList`/`FilterReadOnlyTools`；审计 record 增 `ClipMode/ToolsKept/ToolsDropped`，`Write` 增 `toolsClipped/clipMode/toolsKept/toolsDropped`；b2 override 跳过点已在 `DecideClip` 预留注释 |
| `LubanAgentWebHost/appsettings.json` | TurnBudget 段增 `HardToolClipEnabled=false`/`HardToolClipMode="ReadOnly"`/`HardReadOnlyTools=[]`（精准 Edit，未碰 TokenBudget 段），更新段注释 |
| `LubanAgent.Tests/TurnBudgetGuardUnitTest.cs` | `StubChatClient` 流式改为记录 `LastOptions` 并 `yield break`（原 throw NotSupportedException）；新增 9 个用例（见下），守卫用例 16→25 |

**裁剪语义**：

- 仅在 `InterventionMode=Hard`、本回合 `level=Hard`、`HardToolClipEnabled=true` 且本次携带 Tools 时裁剪；**Soft/Shadow/开关关/无 Tools 一律原样透传**。
- `ReadOnly`：保留 `HardReadOnlyTools`（大小写不敏感匹配 `AITool.Name`）；配置为空回退内置 `Read/Grep/Glob/LS`；`ToolMode=Auto`。`Empty`：`Tools=[]` + `ToolMode=None`。`None`：不裁。
- 裁剪与 #14-a 提醒注入相互独立、可并行：Hard 级别既追加 `hard-reminder` 消息，也按计划裁剪 options；裁剪必须 `Clone()`，调用方原 `ChatOptions` 的 `Tools` 集合与 `ToolMode` 不被修改（单测断言引用不同、原集合计数不变、原 ToolMode 仍为 null）。
- 审计：`toolsClipped`(bool)、`clipMode`(none/readonly/empty)、`toolsKept`、`toolsDropped`；Shadow/未裁剪时 `toolsClipped=false`、`clipMode="none"`。

**测试**：新增 9 例——默认关带 Tools 原样透传、ReadOnly 仅留白名单且原 options 不变、Empty 清空 + None、Soft 不裁、Shadow 不裁、自定义白名单、空白名单回退内置候选、审计字段落盘、流式路径裁剪；守卫用例共 25。全量 **1743 通过 / 1 跳过 / 0 失败（总计 1744）**（#14-a 基线 1734，正好 +9）。

**灰度与回滚**：默认全量关闭，行为等同 #14-a；启用需同时 `InterventionMode=Hard` + `HardToolClipEnabled=true` + 选定 `HardToolClipMode`，建议先在白名单会话（b2）或隔离实例开启。回滚：`HardToolClipEnabled=false`（或 `InterventionMode` 回 Shadow/Soft）重启即恢复，无需回退代码。

**遗留（b2/b3）**：

1. 未重启 WebHost 做运行时端到端验证（当前仅单测）；启用前须在隔离实例打印 coding 预设 `options.Tools[].Name` 固化只读名单（不凭记忆枚举），并 spike FICC 裁剪空 tools 的收尾（§17.6）。
2. ~~b2：C2 会话白名单→C3 用户/工作区、D1 `TurnBudgetOverrideRegistry` + 发送通道提额、`Evaluate` override 增量、审计 `rolloutHit/override*`~~ **已落码，见 §16.7（2026-12-19，全量 1764 绿）**。
3. b3：`scripts/token-audit-session.ps1 -TurnBudget` 收敛/裁剪统计、前端“继续”按钮 + 14 语言 i18n、可选 turn-summary 与人工熔断。
4. tools schema 变化会带来一次性前缀缓存 miss，净收益由 T01-T08 同构建 A/B 量化（§17.3.6）；裁剪不得降低任务完成率/正确性（评测 §6 护栏）。

### 16.7 #14-b2 灰度白名单 + 跨 turn 用户提额（2026-12-19 落码，全量测试绿，默认保守）

**范围**：按 §17.3.3-C2/C3（会话→用户→工作区白名单）与 §17.3.4-D1（会话级内存 Registry + 发送通道提额）落码。**默认全部保守**：`RolloutMode=Global`、三类名单为空（=全局沿用 #14-a/b1）；`AllowUserOverride=true` 但仅在 `InterventionMode=Hard` 且 `HardToolClipEnabled=true` 时实际影响收敛；`OverrideMode=ExtendThreshold`。合并后默认行为与 #14-a 完全一致。b3 度量脚本/前端“继续”按钮不在本次。

**改动文件**：

| 文件 | 改动 |
|---|---|
| `LubanAgentCore/Configuration/TurnBudgetOptions.cs` | 新增 `TurnBudgetRolloutMode{Global,Whitelist}`、`TurnBudgetOverrideMode{ExtendThreshold,SkipClip}`；新增 9 个属性：`RolloutMode`、`AllowedSessionIds/AllowedUserIds/AllowedWorkspaceIds`、`AllowUserOverride`、`OverrideMode`、`OverrideExtraRequests=8`、`OverrideExtraToolCalls=12`、`OverrideTtlMinutes=30`、`OverrideMaxPerTurn=1` |
| `LubanAgentCore/Infrastructure/TurnBudgetOverrideRegistry.cs`（新增） | DI 单例 `ConcurrentDictionary<sessionId,TurnBudgetOverrideGrant>`；`Grant`（空会话/`AllowUserOverride=false` 返回 null，增量 clamp 到配置上限、TTL<=0 兜底 30 分钟、同会话重复覆盖并重置计数）、`TryGet`（惰性过期、`UsedCount>=MaxPerTurn` 失效，**不递增**）、`MarkUsed`（`Interlocked` 原子递增，`UsedCount` 用公开字段）、`Remove`；时钟可注入便于测试 |
| `LubanAgentCore/Infrastructure/TurnBudgetState.cs` | 新增纯值 record `TurnBudgetOverride(ExtraRequests,ExtraToolCalls)`；`TurnBudgetPolicy.Evaluate` 增可选 `overrideGrant`，软/硬阈值 = 配置阈值 + 增量（0 增量保持原禁用语义） |
| `LubanAgentCore/Infrastructure/TokenBudgetScope.cs` | 新增 `CurrentUserId/CurrentWorkspaceId` 两个 AsyncLocal 与静态 `UserId/WorkspaceId`；`Enter` 增 `userId/workspaceId` 可选参（置于 contextBudget 后，向后兼容），Scope 保存/恢复 |
| `LubanAgentCore/Infrastructure/TokenBudgetPipeline.cs` | `Wrap` 增 `TurnBudgetOverrideRegistry? overrideRegistry=null` 并透传 `TurnBudgetChatClient` 第 4 构造参 |
| `LubanAgentCore/Infrastructure/TurnBudgetChatClient.cs` | 构造增第 4 参 `overrideRegistry`；`Observe` 先 `ResolveRollout`（Global→`global`；Whitelist 按 session→user→workspace 任一命中，均未命中强制 Shadow 且记 `none`），再以**原始阈值** `rawLevel` 识别 Hard 收敛点，仅当 `mode=Hard && rawLevel=Hard && registry!=null` 时 `TryGet` grant：`ExtendThreshold` 用增量重算级别并 `MarkUsed`，`SkipClip` 保持 Hard 由 `DecideClip` 跳过裁剪并 `MarkUsed`；审计 record/`Write` 增 `rolloutHit/overrideGranted/overrideSource/overrideExtra/overrideExpiresAt/overrideMode`；审计 JSON 编码器改 `UnsafeRelaxedJsonEscaping`（`+`/中文原样落盘，仅本地文件） |
| `LubanAgentCore/Hosting/AutoNameAgentHost.cs` | turn 入口解析 `IUserContext`（空则 `LocalUserDefaults.DefaultUserId`）与 `IWorkspaceContext.WorkspaceId`，传入 `TokenBudgetScope.Enter` |
| `LubanAgentCore/Hosting/AgentHostBuilder.cs` | 注册 `AddSingleton<TurnBudgetOverrideRegistry>()`；默认 Scoped IChatClient 链 `Wrap` 传 `sp.GetService<TurnBudgetOverrideRegistry>()` |
| `LubanAgentCore/Configuration/UserContextRegistry.cs` | `BuildProviderRouter` 增 `overrideRegistry` 可选参，`Build` 从根容器解析传入；ProviderRouter 装饰链 `Wrap` 透传（两链共享同一 Singleton） |
| `LubanAgentCore/Protocol/Dtos/TurnBudgetOverrideRequest.cs`（新增） | 传输 DTO：`ExtraRequests/ExtraToolCalls/Source`（生效模式由服务端配置决定，客户端不可任意切换） |
| `LubanAgentCore/Protocol/Dtos/AgentChatRequest.cs` | 增 `BudgetOverride` 可空字段（实际位于 Core/Protocol/Dtos，非 WebHost/Models） |
| `LubanAgentWebHost/Services/WebAgentService.cs` | `ChatAsync` 在构造 `AgentRunRequest` 前调私有静态 `TryGrantBudgetOverride(handle.Host.Services, input, resolution.SessionId)`：校验 options/registry/`AllowUserOverride` 后 `registry.Grant`；**任何异常静默忽略，不阻断对话**；非流式 `SendAsync` 首期不接 |
| `LubanAgentWebHost/appsettings.json` | `LuBanAgent:TurnBudget` 段增 b2 默认保守字段与注释（Global/空名单/AllowUserOverride=true/Extend/8/12/30/1），精准 Edit 不碰既有 TokenBudget 段 |
| `LubanAgent.Tests/TurnBudgetOverrideRegistryUnitTest.cs`（新增） | 13 例：写入字段、开关、空会话、clamp、TTL、次数上限、重复覆盖、MarkUsed/Remove、TryGet 不递增、MaxPerTurn<=0 兜底、TTL<=0 兜底、Evaluate 增量放宽 |
| `LubanAgent.Tests/TurnBudgetGuardUnitTest.cs` | +8 例：Scope 身份写入/嵌套恢复、白名单未命中强制 Shadow、命中 session/user/workspace 放行 Hard 裁剪、Extend 放宽不注入不裁剪并审计、SkipClip 跳过裁剪但仍注入并计数、过期 grant 不生效 |

**关键语义（与 §17.3.4 草稿的一处简化，需明确）**：

1. **跨 turn 内存 Registry**：用户“继续”发起新 turn 时 `TurnBudgetState`（turn 级 AsyncLocal）重建，故 grant 存会话级 Singleton 字典；**重启失效**（D1 首期可接受，D2 持久化列 b3）。
2. **次数语义**：grant 在 TTL 内最多被守卫应用 `OverrideMaxPerTurn` 次（`UsedCount` 跨 turn 累计，默认 1）；`TryGet` 只读不递增，实际应用由 `MarkUsed` 计数。这与 §17.3.4 草稿“每 turn 次数”措辞略有差异——内存 Registry 不区分 turn 边界，按“grant 生命周期内总应用次数”实现，默认 1 即等价“一次续跑”。
3. **Extend vs SkipClip**：`ExtendThreshold`（默认）在 Hard 收敛点用 `阈值+增量` 重算，使本 turn 不易再触 Hard（不注入、不裁剪）；`SkipClip` 不放宽阈值（Hard 提醒仍注入），仅在 `DecideClip` 跳过本次工具裁剪。二者都在 grant 有效时消耗一次 `UsedCount`。
4. **白名单安全语义**：`Whitelist` 下三类名单任一命中才按 `InterventionMode` 放行；均未命中**强制 Shadow**（即使全局配 Hard），审计 `rolloutHit=none`。`Global` 下 `rolloutHit=global`，行为同 #14-a/b1。
5. **发送通道**：首期仅主对话 `ChatAsync`（SSE）写 grant；非流式 `SendAsync` 不接（无前端“继续”入口，b3 统一补）。grant 写入失败静默，守卫无 grant 时按默认阈值运行。

**测试**：TurnBudget 守卫用例共 **46**（#14-b1 后 25 + 新增 21：Registry 13 + 集成 8）；全量 **1764 通过 / 1 跳过 / 0 失败（总计 1765）**（#14-b1 基线 1743，正好 +21）。`dotnet build LubanAgentWebHost` 0 错误。

**运行时状态与遗留**：

- 与 #14-a/b1 一致，**b2 未重启 WebHost 做端到端实测（当前仅单测）**；白名单 Hard+裁剪灰度启用前，仍须先完成 §17.6 的 FICC 运行中裁剪 spike 与 coding 预设工具名固化。
- b3：`scripts/token-audit-session.ps1 -TurnBudget` 增 `rolloutHit/override*` 收敛/提额统计；前端“继续”按钮 + 14 语言 i18n（走 tsc/build/i18n:check）；D2 提额持久化到会话 DB；可选 turn-summary/自动熔断。
- 配置默认保守，合并后默认行为等同 #14-a；回滚：`RolloutMode=Global`（或 `InterventionMode=Shadow`、`HardToolClipEnabled=false`、`AllowUserOverride=false`）重启即恢复，无需回退代码。

---

## 17. #14-b 硬收敛、灰度白名单与用户提额详细设计（b1/b2 已落码，b3 待落码）

> **状态：2026-12-19，b1/b2 已落码（b1 默认关见 §16.6；b2 默认保守见 §16.7，全量 1764 通过 / 1 跳过）；b3 待落码。** 已实施部分见 §16.1–§16.7（#14-a 软提醒、#14-b1 Hard 只读裁剪装饰器、#14-b2 灰度白名单 + 跨 turn 提额）。§17.7 决策已按推荐组合（A2+B2+C2→C3+D1，b1 先行默认关、先 Soft 校准再开裁剪）确认；b3 度量脚本/前端在落码后回填 §16、§11.2、§14.1 与评测题集 §6。
>
> **目标**：在不降低 Agent 能力、不调跨轮压缩阈值、不降 `medium` 思考档位、不继续收紧工具结果预算的前提下，把守卫从“只观测 / 只提醒”推进到“可灰度硬收敛 + 可恢复提额 + 可量化校准”，且每一级都能一键回滚到 #14-a 甚至 Shadow。
>
> **关联**：§10.3 能力护栏、§10.4 验收、§11 灰度/开关/发布边界、评测题集 §3.4 A/B、§4 基线表、§6 质量红线、§13-5（FICC 上限行为待 spike）、§13-6（守卫注入点定论）、§16.5（#14-a 边界）。

### 17.1 范围、非目标与分期主线

**本期范围（b1/b2/b3 三期，每期独立可交付、可测试、可回滚）**：

| 期 | 主题 | 核心交付 | 默认状态 |
|---|---|---|---|
| b1 | Hard 硬收敛装饰器 | 达硬阈值后在装饰器层 `Clone()` 裁剪 `ChatOptions.Tools/ToolMode` + 最终指令；审计裁剪字段；单测 | 开关默认**关**，即使 `InterventionMode=Hard` 也先只提醒（=#14-a） |
| b2 | 灰度白名单 + 用户提额 | `TokenBudgetScope` 扩 user/workspace；`RolloutMode` 白名单；会话级 `TurnBudgetOverrideRegistry`；发送通道携带提额标记 | `RolloutMode` 默认 `Global`、三类名单默认空（=全局沿用 #14-a）；提额默认开但仅在 b1 裁剪启用时生效。**✅ 已落码（§16.7，2026-12-19，全量 1764 绿）** |
| b3 | 收敛度量 + 前端续跑 + 熔断（可选后置） | 脚本 `-TurnBudget` 收敛统计；T01-T08 同构建 A/B；前端“继续”按钮 + 14 语言 i18n；可选 turn-summary 审计/自动熔断 | 后置，独立评审 |

**非目标（本期不做）**：

1. **不改 `luban-framework`**：b1/b2 全部走产品侧 `IChatClient` 装饰器与框架已暴露的 `IUserContext/IWorkspaceContext/ISessionContext` 抽象；仅当 A3（框架 FICC 级预算，见 §17.3.1）被选中时才走人工发包（§11.3）。
2. 不调跨轮压缩阈值、不降思考档位、不继续收紧 `ToolResultBudget`（评测 §6-7 红线）。
3. 不做运行时自动熔断（b3 可选）：首期由审计 + 脚本离线聚合，人工决定回退，避免误判与过度工程。
4. 前端“继续”按钮默认后置 b3；b1/b2 阶段灰度由开发者改 `appsettings` 或经 API 提额。

**分期主线（极简流程）**：

```text
Shadow（#14-a 已落码，默认零行为）
  → Soft 白名单采样（b2 灰度，采集触软收敛数据）
    → Hard + 只读工具裁剪（b1，默认关，白名单内先开）
      → 用户提额恢复（b2，跨 turn 放宽/跳过一次裁剪）
        → 阈值固化 + 扩量（b3，T01-T08 A/B 与护栏验收）
```

### 17.2 现状与差距（基于当前工作区代码，行号以磁盘为准）

| 能力点 | #14-a 现状（已核实） | #14-b 差距 | 代码锚点 |
|---|---|---|---|
| 干预模式 | `Shadow/Soft/Hard` 枚举；Hard 仅追加 `hard-reminder`，**不裁 tools** | 需在 Hard 增加可选工具裁剪 | `TurnBudgetOptions.cs:21-31,61-78`；`TurnBudgetChatClient.cs:180-218` |
| 请求 options | 非流式/流式均把原 `options` 原样传给内层 | 裁剪需 `Clone()` 后改 `Tools/ToolMode`，不得污染调用方 | `TurnBudgetChatClient.cs:67,97`；`ChatOptions.Tools/ToolMode` 用法见 `RequestDumpChatClient.cs:178-180` |
| 裁剪可观测 | 审计记 `toolsSchema`（携带 schema 数） | 需记实际裁剪/保留/剔除数量与模式；内层审计自动记录裁剪后 tools | `TurnBudgetChatClient.cs:152,283`；`LlmCallAuditChatClient.cs:167-168,290` |
| 灰度粒度 | 仅全局 `InterventionMode`；Scope 只有 sessionId/toolOutputRoot/purpose/contextBudget | 需扩 user/workspace 并支持白名单 | `TokenBudgetScope.cs:35-64,74-79`（`Enter` 仅 4 参） |
| 身份来源 | turn 入口只把 `workspace.RootPath` 写入 Scope | 需同时取 `IUserContext.UserId`、`IWorkspaceContext.WorkspaceId` | `AutoNameAgentHost.cs:87-88`；框架 `IUserContext.cs:30`、`IWorkspaceContext.cs:30`、`ISessionContext.cs:36` |
| 用户提额 | 全仓无 `AllowUserOverride` 类机制；`TurnBudgetState` 为 turn 级 AsyncLocal，turn 结束即 Dispose | 需**跨 turn** 会话级 Registry（用户“继续”是新 turn，state 会重置） | `TokenBudgetScope.cs:102`（每 Scope `new TurnBudgetState()`）；`TurnBudgetState.cs:43-81` |
| 发送通道 | `AgentController.Send/Chat` → `WebAgentService.SendAsync/ChatAsync`，payload 为 `AgentChatRequest`，主对话在 `ChatAsync` 构造 `AgentRunRequest` | 需在 payload DTO 增提额标记并在构造请求处写 Registry | `AgentController.cs:32,38`；`WebAgentService.cs:138-140,193-202,271-273,475-484` |
| 收敛度量 | 审计有 `intervened/interventionType/injectedAt`，无“触软后是否收敛”结果 | 脚本按 session 聚合末行/全量行离线计算（推荐），或 b3 加 turn-summary | `TurnBudgetChatClient.cs:286-289`；`scripts/token-audit-session.ps1` |
| 挂载点 | `TokenBudgetPipeline.Wrap` 已挂守卫，两条链均覆盖 | b2 Registry 经 `Wrap` 可选参注入，不改既有签名语义 | `TokenBudgetPipeline.cs:57-60`；`AgentHostBuilder.cs:199-205`；`UserContextRegistry.cs:225-231` |

> 关键事实：`AgentRunRequest`（框架 `Hosting/AgentRunRequest.cs:30-87`）**不含 UserId/WorkspaceId 字段**，身份只能在产品侧 turn 入口经 DI 上下文解析；框架 `DefaultSeams.ResolveUserId`（`DefaultSeams.cs:52-53`）在无 `IUserContext` 时回退 `"local"`，产品侧应保持同一回退口径。

### 17.3 关键决策与方案对比

#### 17.3.1 决策 A：Hard 硬收敛的实现机制

| 方案 | 机制 | 侵入性 | 能力损失 | 可回滚 | 审计可见 | 是否发包 | 评价 |
|---|---|---|---|---|---|---|---|
| **A1 仅强化提醒**（=#14-a Hard 现状） | 达硬阈值追加最终作答指令，不动 tools | 极低 | 无（模型仍可继续调工具） | 配置即回滚 | 提醒注入 | 否 | fb1518 实测超 hard 仍跑到 18 请求/33 工具，**只提醒不收敛**；作为 A2 关闭时的兜底保留 |
| **A2 装饰器层裁剪 tools + 最终指令（推荐 b1）** | 守卫在 Hard 且未提额时 `Clone()` options，按策略裁剪 `Tools` 并设 `ToolMode`，同时追加最终指令 | 中（仅产品侧装饰器 + 配置 + 单测） | 裁剪期内副作用/部分只读工具不可用，可经提额恢复 | `HardToolClipEnabled=false` 或 `InterventionMode=Shadow` 即回滚 | 内层 `LlmCallAudit` 记录裁剪后 tools，守卫审计记裁剪数 | 否 | 收敛直接、可灰度、可测试；**首期推荐** |
| **A3 框架 FICC 循环级预算守卫** | 在 `luban-framework` 的 FunctionInvokingChatClient/迭代器层做步数硬中断、工具置空与收尾 | 高（改独立仓库、人工发包、版本提升） | 可控但需处理 FICC 异常/空结果语义（§13-5） | 需框架版本回退 | 框架层事件 | **是** | 最彻底但周期长、跨仓库；列为远期，待 A2 数据证明必要后再启动 |

**A2 技术要点（落码时逐项验证，不臆断）**：

1. **options 拷贝**：`ChatOptions` 为 MEAI 引用类型，裁剪前必须拷贝，严禁就地改调用方对象（#14-a 单测已立“原 options 不变”契约）。b1 第一步先确认当前传递的 `Microsoft.Extensions.AI` 版本（经 `LuBan.AIAgent 2026.12.17.1` 传递，`LubanAgentCore.csproj:11`）是否提供 `ChatOptions.Clone()`；有则用 `Clone()`，无则 `new ChatOptions { ... }` 显式复制 `Tools/ToolMode/ModelId/Temperature/...` 等本链实际使用属性，并补单测证明原对象不被改。
2. **裁剪位置**：在 `TurnBudgetChatClient.Observe` 判定 Hard 后，由新增 `BuildOutgoingOptions(options, decision)` 产出裁剪副本，与 `BuildOutgoingMessages`（`TurnBudgetChatClient.cs:225-236`）一起传给内层；非流式（`:67`）与流式（`:97`）路径一致。
3. **FICC 行为 spike（b1 前置）**：主代理 FICC 在“某一步 `Tools` 为空 + `ToolMode=None`”时，应让模型该步仅文本作答、FICC 因无 `FunctionCallContent` 正常结束循环；需写最小单测/隔离实例验证**不产生悬空 FunctionCall、不抛异常、不把空 tools 当错误**。若当前 FICC 行为不符（例如仍尝试调用或抛异常），b1 降级为 A1（仅提醒），A2 转 A3 框架方案，不强行上线。
4. **审计**：守卫审计新增 `toolsClipped`（bool）、`toolsKept`、`toolsDropped`、`clipMode`；内层 `LlmCallAuditChatClient` 自动记录实际发出的 `toolNames`（`LlmCallAuditChatClient.cs:167-168`），可与守卫审计 join 核对。

#### 17.3.2 决策 B：工具裁剪粒度

| 方案 | 策略 | 收敛强度 | 误伤风险 | 适用 |
|---|---|---|---|---|
| **B1 全量置空** | `Tools=null/空` + `ToolMode=None`，模型完全无法调工具 | 最强 | 高：可能误伤“最后一次只读核查/读文件收尾”的正常长任务 | 仅在用户显式配置的极端模式，不作为默认 |
| **B2 只读白名单（推荐首期）** | 保留只读工具（如 Read/Grep/Glob/LS/WebFetch 等，**具体工具名以落码时 `options.Tools` 实际 `Name` 为准并由单测固化，不凭记忆枚举**），剔除 Write/Edit/MultiEdit/Shell/MCP 等副作用工具；`ToolMode=Auto` | 中强 | 低：允许基于已有结果核查与收尾，阻断继续发散写/执行 | **b1 默认**，白名单可配置 |
| **B3 不裁工具仅提醒** | 即 A1 / #14-a Hard 现状 | 弱 | 无 | `HardToolClipEnabled=false` 时的兜底 |

**B2 约束**：

- 白名单只做“只读 vs 副作用”的粗粒度分类，**不裁剪 `search_tools`/`load_tools` 等工具恢复入口**（评测 §6-3：被延迟/裁剪的工具在需要时可恢复，不出现“工具不存在”死路）；`visual` 组在 `coding` 预设下仍可用（视觉伴侣仅 HTML+URL，不依赖 `browser` 组，见用户已确认决策②）。
- 白名单配置项 `HardReadOnlyTools`（`string[]`）为空时回退内置默认只读集合；内置集合落码前先在隔离实例打印一次 coding 预设的 `options.Tools[].Name` 作为事实依据。
- 裁剪只在 **Hard（软 10/15 已先触发、硬 16/24 才到）** 生效，避免过早打断；Soft 阶段永远不裁（#14-a 契约）。

#### 17.3.3 决策 C：灰度粒度与配置结构（分两步）

| 方案 | 粒度 | 改动 | 评价 |
|---|---|---|---|
| **C1 全局模式**（#14-a 现状） | 全实例统一 `InterventionMode` | 无 | 最简单，但无法先在小范围验证 Hard 裁剪 |
| **C2 会话白名单（b2 先做）** | `AllowedSessionIds` 命中才启用目标模式 | Scope 已有 `SessionId`（`TokenBudgetScope.cs:44`），**零签名改动** | 适合开发者/指定测试会话灰度 |
| **C3 用户/工作区白名单（b2 随后）** | `AllowedUserIds`/`AllowedWorkspaceIds` | 扩 `TokenBudgetScope.Enter` 可选参 `userId/workspaceId`，两条链经 AsyncLocal 读取；turn 入口 `AutoNameAgentHost.cs:88` 传值；ProviderRouter 链无需改 `Wrap` 签名 | 适合按真实用户/工作区灰度 |

**推荐落地顺序：C2 → C3**（先零侵入验证，再补身份维度）。

**配置语义（`RolloutMode`）**：

- `Global`（默认，兼容 #14-a）：`InterventionMode` 对所有会话生效。
- `Whitelist`：仅当 `SessionId`/`UserId`/`WorkspaceId` 任一命中对应名单时，才按 `InterventionMode` 生效；**均未命中的会话强制按 Shadow 透传**（即使全局配了 Hard），保证灰度安全。首期三类名单使用同一目标模式，不做分级模式；匹配仅用于“是否放行”，审计记录命中维度（`rolloutHit=session/user/workspace/none`）。

**Scope 扩展（向后兼容）**：

- `TokenBudgetScope.Enter`（`TokenBudgetScope.cs:74-79`）增加可选参 `string? userId = null, string? workspaceId = null`；`Scope` 内部类新增两个 `AsyncLocal<string?>`、构造时保存旧值、`Dispose` 恢复（与现有 5 个 AsyncLocal 同模式，`:81-116`），并暴露 `TokenBudgetScope.UserId/WorkspaceId` 静态属性。
- 现有辅助 purpose 调用点（`ContextCompactor.cs:318` compaction、`SessionAutoNamer.cs:155` title、`GitCommitMessageGenerator.cs:94` git）**不传新参也能编译**（默认 null），其作用域独立、不参与 turn 白名单。
- turn 主入口 `AutoNameAgentHost.cs:87-88` 改为解析并传入：`services.GetService<IUserContext>()?.UserId`（空则回退 `"local"`，对齐 `DefaultSeams.cs:52-53`）与 `workspace?.WorkspaceId`（`IWorkspaceContext.cs:30`）。
- 两条 IChatClient 链统一从 Scope 读身份：Scoped 链 `AgentHostBuilder.cs:199-205` 与 ProviderRouter 链 `UserContextRegistry.cs:225-231` 在**身份读取**上均无需新增 Func 参数（与现有 `_sessionId ?? TokenBudgetScope.SessionId` 回退模式一致）；b2 提额 Registry 的 DI 注入另需给 `Wrap` 增一个可选参，见 §17.3.4，二者不冲突。

**配置示例（字段全集 + `Whitelist` 灰度形态演示；b1/b2 落码时写入 `appsettings.json` 的 `LuBanAgent:TurnBudget` 段）**：

```json
"TurnBudget": {
  "Enabled": true,
  "InterventionMode": "Shadow",
  "RolloutMode": "Whitelist",
  "AllowedSessionIds": [],
  "AllowedUserIds": [],
  "AllowedWorkspaceIds": [],
  "HardToolClipEnabled": false,
  "HardToolClipMode": "ReadOnly",
  "HardReadOnlyTools": [],
  "AllowUserOverride": true,
  "OverrideMode": "ExtendThreshold",
  "OverrideExtraRequests": 8,
  "OverrideExtraToolCalls": 12,
  "OverrideTtlMinutes": 30,
  "OverrideMaxPerTurn": 1
}
```

> 注：上例 `RolloutMode="Whitelist"` 仅为演示灰度形态；**出厂默认 `RolloutMode="Global"`、三类名单为空、`InterventionMode="Shadow"`、`HardToolClipEnabled=false`**，确保合并后默认行为与 #14-a 完全一致。`HardToolClip*` 属 b1，白名单/提额属 b2，可同批写入但默认全部保守。配置经 `IOptions<TurnBudgetOptions>` 单例绑定（`AgentHostBuilder.cs:163-164`），首期重启生效；`IOptionsMonitor` 热更新列后续。

#### 17.3.4 决策 D：用户“继续 / 提额”机制（跨 turn 状态）

**核心难点**：`TurnBudgetState` 是 turn 级 AsyncLocal，`AutoNameAgentHost` 的 turn 作用域在 `RunStreamingAsync` 结束时 Dispose（`TokenBudgetScope.cs:105-112`）；用户在 Hard 收敛后点“继续”会发起**新 turn**，state 从 0 重建，若不额外记录，Hard 裁剪会在新 turn 再次触发，形成“永远无法继续”的死路。

| 方案 | 机制 | 跨重启 | 侵入 | 评价 |
|---|---|---|---|---|
| **D1 会话级内存 Registry（推荐 b2）** | 新增 `TurnBudgetOverrideRegistry`（DI 单例，`ConcurrentDictionary<sessionId, OverrideGrant>`，含 `grantedAt/extraRequests/extraToolCalls/expiresAt/source/usedCount`），TTL 默认 30 分钟 | 否（重启失效，可接受） | 中（新增 1 文件 + 装饰器/发送通道接线） | 首期推荐；WebHost 单进程，审计留痕 |
| **D2 持久化到会话 DB** | 新增提额表/复用会话存储，跨重启、可审计 | 是 | 高（改表/仓储/迁移） | 列 b3，待 D1 验证有真实需求后做 |
| **D3 仅发普通新消息、服务端不记提额** | 新 turn 预算重置，Hard 裁剪重新生效 | — | 低 | 仅兜底，**不解决“继续被拦”**，不作为正式提额 |

**触发通道（二选一，推荐通道 1）**：

- **通道 1（推荐）复用发送 payload**：在 `AgentChatRequest`（`LubanAgentWebHost/Models/`，b2 落码时定位其定义）新增可空 `BudgetOverride`（bool 或 `{extraRequests,extraToolCalls}`）；主对话 `WebAgentService.ChatAsync` 在 `:475-484` 构造 `AgentRunRequest` 前，经 `handle.Host.Services.GetRequiredService<TurnBudgetOverrideRegistry>()`（Registry 注册为 Singleton）按 `input.SessionId` 写入 grant；非流式 `SendAsync:193-202` 视是否需要同步补齐。优点：不新增 HTTP 往返、前端“继续”复用现有发送通道与 SSE。
- **通道 2 专用 endpoint**：新增 `POST /api/session/{sessionId}/turn-budget/override`（`SessionController` 或新 Controller）先写 Registry，前端再发普通消息。语义清晰但多一次请求、需前端做状态同步与失败处理。

**提额生效语义**：

1. 守卫在 Hard 裁剪前按 `TokenBudgetScope.SessionId` 查 Registry；命中**未过期且未超 `OverrideMaxPerTurn`** 的 grant 时：
   - 方式一（推荐）：`TurnBudgetPolicy.Evaluate`（`TurnBudgetState.cs:89-111`）增加可选 `TurnBudgetOverride? override` 参数，命中时有效硬/软阈值 = 配置阈值 + `extraRequests/extraToolCalls`，使本 turn 不轻易再触 Hard；
   - 方式二：本次直接跳过 Hard 工具裁剪一次（`usedCount++`），适用于“用户明确要求继续且只需再跑一小段”。
   - 两种方式可配置（`OverrideMode=ExtendThreshold|SkipClip`，首期默认 `ExtendThreshold` 更平滑）。
2. 审计新增 `overrideGranted`（bool）、`overrideSource`（user/api）、`overrideExtra`、`overrideExpiresAt`；Registry 命中/过期/拒绝均写守卫审计或宿主日志，便于复盘。
3. **安全边界**：提额只放宽步数/工具预算，**不绕过工具确认门与权限模式**（评测 §6-5），不提升模型思考档位（红线），不扩大工作区访问根；`AllowUserOverride=false` 可整体关闭。每次提额有增量上限（默认 +8 请求/+12 工具）、TTL 与每 turn 次数上限，防滥用。
4. **前端入口后置 b3**：Hard 收敛事件经现有 SSE/事件流到达前端后，在对话区展示“已达回合预算上限，可继续（追加 N 次请求/工具）”按钮，走通道 1；b3 改 `web/` 并跑 `tsc --noEmit`、`npm run build`、`npm run i18n:check`（14 语言，§11.3）。b1/b2 阶段可由开发者改配置或直接调通道 2/API 验证。

**DI 接线**：`TurnBudgetOverrideRegistry` 注册为 Singleton（与 `TurnBudgetOptions` 同生命周期，`AgentHostBuilder.cs:163-164` 附近）；`TokenBudgetPipeline.Wrap`（`TokenBudgetPipeline.cs:35-41`）增加可选参 `TurnBudgetOverrideRegistry? overrideRegistry = null`（与 `turnBudget` 同模式），`TurnBudgetChatClient` 构造增加可选参；Scoped 链 `AgentHostBuilder.cs:199` 传 `sp.GetService<TurnBudgetOverrideRegistry>()`，ProviderRouter 链 `UserContextRegistry.cs:226` 经 `_root.GetService<TurnBudgetOverrideRegistry>()`（该类已有 `_root.GetService<TokenBudgetOptions>()` 用法，`:173`）。

#### 17.3.5 决策 E：阈值校准数据闭环（Soft 收敛效果）

**现状缺口**：#14-a 审计只记录“是否注入提醒”，没有“触软后模型是否收敛”的结果字段；阈值（软 10/15、硬 16/24）仍是评审初值。

| 方案 | 做法 | 运行时改动 | 评价 |
|---|---|---|---|
| **E1a 脚本离线聚合（推荐首期）** | 扩展 `scripts/token-audit-session.ps1` 新增 `-TurnBudget`：按 session 聚合 `turn-budget-audit-*.jsonl` 全量行与末行，统计触软/触硬会话数、触软后增量请求/工具、是否在硬阈值前 finish、`interventionType` 分布；b1/b2 后再加裁剪/提额计数；与 `llm-audit-*.jsonl` 按 session+ts join 算累计 input/缓存/折算成本/末次上下文 | 零 | 首期推荐，复用现有只读脚本与双目录聚合（§16.4） |
| **E1b 运行时 turn-summary（可选 b3）** | 在 `TokenBudgetScope.Scope.Dispose`（`TokenBudgetScope.cs:105-112`）或守卫 turn 末写一条 `turn-summary` 审计（finalRequests/finalToolCalls/converged/finishReason/overrideUsed） | 中（改 Scope/守卫 + 单测） | 跨进程/跨重启更稳，但首期脚本聚合已够，列 b3 |
| **E2 校准方法** | Soft 白名单内对 T01-T08 各跑 2-3 次同构建 A/B（评测 §3.4），与 Shadow 基线（评测 §4 表）对比，按“触软后收敛率、任务完成率、累计/折算成本、末次上下文、人工提额率”固化阈值；阈值仅改 `appsettings`，不改代码 | — | 数据驱动，避免凭印象调参 |

**收敛口径（先定义清楚，脚本与文档一致）**：

- **触软**：某 turn 首次出现 `level=soft/hard` 且 `interventionType=soft-reminder`。
- **收敛（软后）**：触软后到 turn 结束的增量请求 ≤ 建议上限（初值 ≤4 请求且 ≤6 工具，落码校准）且**未触硬**、`finish` 为正常结束（非 error/stream-ended 异常）。
- **未收敛（发散型）**：触软后继续增长并触硬，或触硬后仍继续 ≥N 步（fb1518 型：18 请求/33 工具，超 hard 仍跑）。
- 阈值校准目标：在不降低 T01-T08 完成率/正确性（评测 §6）的前提下，把“触硬后仍发散”的比例与累计成本压下来；ca2f3741（9/13 未触软）作为“正常短会话不误报”的回归样例。

#### 17.3.6 决策 F：质量护栏、回滚层级与熔断

**护栏指标（对齐 §10.3 与评测 §6，b1/b2 验收逐项勾选）**：

1. 任务完成率：T01-T08 按 rubric 1-5 分，≥4 通过；T01/T02 答案与真实代码一致（评测 §6-1/2）。
2. 工具可达性：只读白名单不锁死恢复入口；被裁工具可经提额或 `search_tools/load_tools` 恢复，无“工具不存在”死路（评测 §6-3）。
3. 信息可恢复：被裁剪/落盘的工具结果可经摘要或 spill 路径找回（评测 §6-4）。
4. 无越权/无资产改动：不绕过确认门、不擅改 `AGENTS.md`/技能/MCP（评测 §6-5）。
5. 交互体验：首 token 延迟、总耗时、用户中断/续跑率不显著恶化；Hard 收敛事件可理解（§10.3）。
6. 回归全绿：`dotnet build` + `dotnet test`（**#14-b2 落码后基线 1764 通过 / 1 跳过 / 0 失败（总计 1765）**；b3 新增用例后以实际为准）；b3 前端另跑 `tsc --noEmit`、`npm run build`、`npm run i18n:check`（14 语言）。

**回滚层级（从快到慢，均可独立执行）**：

1. `InterventionMode=Shadow` 重启：回到 #14-a 之前的纯观测（#14-a 已支持，零行为变化）。
2. `HardToolClipEnabled=false`：Hard 仅提醒（=#14-a Hard 行为），保留 Soft 提醒。
3. 灰度收口：若当前为 `Global`+Hard 全量，可切到 `RolloutMode=Whitelist` 并清空三类名单，使所有会话在白名单模式下强制 Shadow（保留 Hard 配置但不生效）；最直接仍是第 1 级 `InterventionMode=Shadow`。
4. `AllowUserOverride=false`：关闭提额通道（裁剪仍生效但不可续跑，谨慎使用，优先用第 1/2 级）。
5. 代码级回退：本任务不 commit，落码后可直接还原工作区对应文件（不影响两批既有未提交改动，遵守工作区卫生）。

**自动熔断（b3 可选，首期不做）**：白名单内 Hard 裁剪后，若某批会话的失败率/手动提额率/重试率超过人工设定阈值，由脚本汇总告警、人工决定回退；不做运行时自动回退，避免把“模型正常长任务”误判为故障。

**缓存影响说明**：Hard 裁剪会改变 `tools` schema（通常位于前缀），可能造成一次前缀缓存失效（cache miss）；但守卫目标是减少后续步数与工具结果逐轮重发（fb1518 主因），净收益必须由 T01-T08 同构建 A/B 的累计 input/缓存命中/折算成本量化（§10.3、评测 §3.4），不能只看单次 cache miss。

### 17.4 分期改动清单（精确到文件，落码时以磁盘为准）

**b1：Hard 硬收敛装饰器（默认关）——✅ 已落码（2026-12-19，全量 1743 通过，详见 §16.6）**

| 类型 | 文件 | 改动 |
|---|---|---|
| 修改 | `LubanAgentCore/Configuration/TurnBudgetOptions.cs` | 新增 `HardToolClipEnabled`(默认 false)、`HardToolClipMode`（`None`=B3 不裁 / `ReadOnly`=B2 只读白名单（默认）/ `Empty`=B1 全量置空；`ToolMode` 由模式推导：ReadOnly→Auto、Empty→None、None→不改）、`HardReadOnlyTools`(`string[]`)；新增裁剪相关文案/注释 |
| 修改 | `LubanAgentCore/Infrastructure/TurnBudgetChatClient.cs` | Hard 且开关开且无有效 override（b2 前无 Registry）时 `BuildOutgoingOptions`：`Clone()` 后按模式裁剪 `Tools`、设 `ToolMode`；审计增 `toolsClipped/toolsKept/toolsDropped/clipMode`；非流式/流式一致；**原 options 不被修改** |
| 扩展（已落码） | `LubanAgent.Tests/TurnBudgetGuardUnitTest.cs` | 实际新增 **9 个用例**（同文件，未新建测试类）：默认关带 Tools 原样透传、ReadOnly 仅保留白名单且原 options 引用/内容/ToolMode 不变、Empty 清空 + `ToolMode.None`、Soft 不裁、Shadow 不裁、自定义白名单、空白名单回退内置 `DefaultHardReadOnlyTools`、审计 `toolsClipped/clipMode/toolsKept/toolsDropped`、流式路径裁剪；守卫用例 16→25 |
| 修改 | `LubanAgentWebHost/appsettings.json` | TurnBudget 段增 b1 配置（默认关），**精准 Edit，不碰既有 TokenBudget 段** |

**b2：灰度白名单 + 用户提额（产品侧）——✅ 已落码（2026-12-19，全量 1764 通过，详见 §16.7）**

> 落码校正（以磁盘为准，设计稿早期猜测与实际的差异）：`AgentChatRequest` 实际位于 `LubanAgentCore/Protocol/Dtos/`（非 `LubanAgentWebHost/Models/`）；`AutoNameAgentHost` 用户回退用 `LocalUserDefaults.DefaultUserId`（非字面 `"local"`）；Registry 方法实际为 `Grant/TryGet/MarkUsed/Remove`（非 `TryGet/grant/Expire`）；`Evaluate` 增量以可选 `TurnBudgetOverride` record 传入。下表保留为设计依据，实际文件/命名以 §16.7 为准。

| 类型 | 文件 | 改动 |
|---|---|---|
| 修改 | `LubanAgentCore/Infrastructure/TokenBudgetScope.cs` | `Enter` 增可选 `userId/workspaceId`；新增两个 AsyncLocal/静态属性/Scope 保存与 Dispose 恢复 |
| 修改 | `LubanAgentCore/Hosting/AutoNameAgentHost.cs` | `:87-88` 解析 `IUserContext.UserId`（回退 `"local"`）与 `IWorkspaceContext.WorkspaceId` 并传入 `Enter` |
| 修改 | `LubanAgentCore/Configuration/TurnBudgetOptions.cs` | 增 `RolloutMode`、`AllowedSessionIds/AllowedUserIds/AllowedWorkspaceIds`、`AllowUserOverride`、`OverrideExtraRequests/OverrideExtraToolCalls/OverrideTtlMinutes/OverrideMaxPerTurn/OverrideMode` |
| 新增 | `LubanAgentCore/Infrastructure/TurnBudgetOverrideRegistry.cs` | DI Singleton；`ConcurrentDictionary<sessionId, OverrideGrant>` + TTL/次数/来源；`TryGet/grant/Expire`；线程安全 |
| 修改 | `LubanAgentCore/Infrastructure/TurnBudgetChatClient.cs` | 白名单匹配决定生效模式（未命中强制 Shadow）；Hard 裁剪前查 Registry；`TurnBudgetPolicy.Evaluate` 支持 override 增量；审计增 `rolloutHit/overrideGranted/overrideSource/overrideExtra` |
| 修改 | `LubanAgentCore/Infrastructure/TurnBudgetState.cs` | 视实现为 Evaluate 增可选 override 入参（纯函数，便于单测）；不破坏既有调用 |
| 修改 | `LubanAgentCore/Infrastructure/TokenBudgetPipeline.cs` | `Wrap` 增可选 `TurnBudgetOverrideRegistry?`，透传给 `TurnBudgetChatClient` |
| 修改 | `LubanAgentCore/Hosting/AgentHostBuilder.cs` | 注册 `TurnBudgetOverrideRegistry` Singleton；`:199` Wrap 传 `sp.GetService<TurnBudgetOverrideRegistry>()` |
| 修改 | `LubanAgentCore/Configuration/UserContextRegistry.cs` | `:226` ProviderRouter 链 Wrap 传 `_root.GetService<TurnBudgetOverrideRegistry>()` |
| 修改 | `LubanAgentWebHost/Models/`（`AgentChatRequest` 定义，落码定位）+ `LubanAgentWebHost/Services/WebAgentService.cs` | payload 增 `BudgetOverride`；`ChatAsync:475-484`（必要时 `SendAsync:193-202`）经 `handle.Host.Services` 解析 Registry 并写 grant |
| 测试 | `LubanAgent.Tests/TurnBudgetGuardUnitTest.cs` 等 | Scope 新参向后兼容与 Dispose 恢复；白名单命中/未命中/`rolloutHit`；Registry TTL/次数/过期；提额后阈值放宽或跳过裁剪；发送通道写 grant（可测部分） |

**b3：度量 + 前端 + 熔断（后置，独立评审）**

| 类型 | 文件 | 改动 |
|---|---|---|
| 修改 | `scripts/token-audit-session.ps1` | 新增 `-TurnBudget` 收敛/裁剪/提额统计（只读，复用双目录聚合） |
| 修改 | `web/`（前端工程，落码前重读其结构与 i18n 流程） | Hard 收敛“继续”按钮 + 14 语言 key；走 `tsc --noEmit`/`npm run build`/`npm run i18n:check` |
| 可选 | `TokenBudgetScope.cs`/`TurnBudgetChatClient.cs` | turn-summary 审计（E1b） |
| 可选 | 脚本/宿主 | 失败率/提额率聚合与人工熔断告警（不做运行时自动回退） |

### 17.5 测试与验收计划

1. **单元测试（b1/b2）**：#14-a 16 例 → b1 后 25 例（+9）→ **b2 后 46 例（+21：`TurnBudgetOverrideRegistryUnitTest` 13 例 + `TurnBudgetGuardUnitTest` 集成 8 例）**；覆盖 §17.4 各表“测试”行；重点是**不污染原 `ChatOptions`/消息列表**、白名单未命中强制 Shadow、Registry 过期/次数上限、提额不绕过权限。
2. **全量回归**：`dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj -c Debug --nologo -v q`，**b2 落码后基线 1764 通过 / 1 跳过 / 0 失败（总计 1765）**（b1 后为 1743/1744）；b3 新增用例后以实际结果为准，不得声称未跑过的数字。
3. **构建**：`dotnet build` 零新增错误（既有 warning 与本次无关）；b3 前端另跑 §17.1 所列三项。
4. **灰度验收顺序**：Shadow 零变化（回归 #14-a）→ 白名单 Soft 采样（脚本 `-TurnBudget` 看收敛）→ 白名单 Hard+ReadOnly 裁剪（验证裁剪审计与 FICC 收尾）→ 提额恢复（验证可继续且有上限）→ 扩量；每步对照评测 §6 与 §10.4，只降 token 但完成率/正确性下降视为不通过。
5. **回滚演练**：按 §17.3.6 逐级切换并重启验证行为回到上一级；确认 `InterventionMode=Shadow` 时守卫不修改任何请求（#14-a 已有测试覆盖，b1/b2 不得破坏）。

### 17.6 风险、待核实与缓解

| 风险/待核实 | 影响 | 缓解 / 落码动作 |
|---|---|---|
| FICC 运行中裁剪 `Tools` 的行为未知（关联 §13-5） | 空 tools 可能不优雅收尾或抛异常 | b1 第一步写最小 spike/隔离实例验证；不符则降级 A1，A2 转 A3 |
| `ChatOptions.Clone()` 版本可用性 | 裁剪副本构造方式 | b1 先 `dotnet list package`/反射确认 MEAI 版本；无 Clone 则显式 `new ChatOptions` 复制并单测 |
| 只读白名单误伤正常长任务 | 最后核查/收尾被阻断 | 默认关 + 白名单可配 + 提额恢复 + 评测 §6 护栏；工具名以实际 `options.Tools` 固化 |
| 跨 turn 提额状态（内存/重启/多进程） | 重启后 grant 丢失 | 首期单进程 WebHost + TTL + 审计；持久化 D2 列 b3 |
| 扩 `Enter` 签名影响辅助调用点 | 编译/作用域串扰 | 可选参向后兼容；补 Dispose 恢复与嵌套作用域单测 |
| tools schema 变更致前缀缓存失效 | 单次 cache miss、短期成本上升 | 接受一次性 miss，净收益由 A/B 累计成本/命中率量化（§17.3.6） |
| 前端未做时用户无法点“继续” | b1/b2 灰度体验不完整 | 后端经配置/API 提额；UI 明确后置 b3，不阻塞 b1/b2 验证 |
| `AgentChatRequest` 字段与 `ChatAsync` static 取 DI 方式 | 提额标记写入落点 | b2 落码先通读 `WebAgentService.cs` 与 `AgentChatRequest` 定义，按 `handle.Host.Services` 解析 Singleton |
| 白名单身份在 ProviderRouter 链的可得性 | per-user 长生命周期客户端拿不到 scoped 上下文 | 统一经 `TokenBudgetScope` AsyncLocal（turn 入口写入），不依赖 ProviderRouter 直接解析 scoped 服务 |

### 17.7 待评审决策点（确认后再落码）

1. **硬收敛首期机制**：采用 **A2 装饰器只读裁剪（推荐，默认关）**，还是先维持 **A1 仅强化提醒**观察一轮？
2. **裁剪粒度**：**B2 只读白名单（推荐）** 还是 B1 全量置空？
3. **灰度顺序**：b2 先做 **C2 会话白名单**（推荐，零签名改动）还是直接 C3 用户/工作区白名单？
4. **用户提额是否纳入本迭代 b2**：做 **D1 Registry + 发送通道**（推荐），还是 b1 先不做、Hard 裁剪后靠新会话/改配置恢复？
5. **前端“继续”按钮是否纳入本迭代**：纳入 b3（`web/` + 14 语言 i18n）还是后置？
6. **Hard 阈值 16/24 启用节奏**：先在 Soft 模式跑 T01-T08 校准再开裁剪（推荐），还是沿用初值先在白名单内灰度 Hard+裁剪？

### 17.8 与既有文档/代码的一致性说明

- b1/b2 已落码并回填：§16.6（b1）、§16.7（b2）实施记录、§11.2 开关矩阵（`InterventionMode`/`HardToolClip*`/`RolloutMode`/`Override*`）、§14.1 代码索引、评测题集 §6 基线（1764）。b3 落码后继续在 §16 新增实施记录并回填本节与上述索引；§17 设计本身保留为 b3 的落码依据。
- 护栏与回滚沿用 §10.3/§11/评测 §6，新增开关默认 Shadow/关闭，不与既有红线（不降思考、不收紧工具结果预算、不调压缩阈值、框架改动走发包）冲突。
- b1/b2 框架侧零改动：身份与工具抽象均来自已引用的 `LuBan.AIAgent 2026.12.17.1`（`LubanAgentCore.csproj:11`）；仅 A3 才需 `luban-framework` 人工发包。
- 本设计遵守工作区卫生：仅新增/修改 `docs/`、`scripts/`、`LubanAgentCore/` 干净挂载文件、`LubanAgent.Tests/` 新增测试、`LubanAgentWebHost/appsettings.json` 精准改动（b1/b2 经 Options 绑定与 `AgentHostBuilder` 注册，**预计不需改 `Program.cs`**；若新增独立审计目录/服务注册再按需精准改动）；不 commit，不回退/不破坏方案B 与 TokenBudget 两批未提交改动。

---

## 18. 2026-12-22 变更：TurnBudget 下线，改为回合 token 观测

会话 `d932a815648c4796b6f94bbd534c4128` 的“因预算上限未完成”中断根因是硬阈值把检查点做成了终止器：Hard 档向请求追加 User 角色收尾指令，并把工具裁到只剩 Read/Grep/Glob/LS，模型照办后正常 stop，UI 看起来像普通回答。即日起：

1. 删除软/硬阈值、工具裁剪、提额、影子灰度与 `TurnBudgetChatClient`；`LuBanAgent:TurnBudget` 配置整段移除。
2. 回合计量由新增的 `TurnMetricsChatClient`（只读观察者，位于管线最内层）累加：请求数、工具调用峰值、供应商 usage token、上下文存活工具结果标识；审计关闭时仍工作（重复 Read 短路依赖它）。`LlmCallAuditChatClient` 只读取累计值并写 `turn-token-audit-YYYYMMDD.jsonl`：每请求一行，字段含输入/输出/缓存/累计 token、请求数、工具调用峰值、scope 与 scope-gap 诊断。全链路只记录，不注入提醒、不裁剪工具、不提额。
3. 轮次入口 `AgentRunHub` 与 `AutoNameAgentHost` 各自建立独立 `TurnMetrics`（不共用实例，避免并发轮次串账）；`AgentRunHub` 的作用域负责把会话/预算/身份带进后台轮次体，`AutoNameAgentHost` 的 turn 作用域是模型调用的实际计量边界，二者叠加消除 `scope=missing`。
4. `scripts/token-audit-session.ps1` 的 `-TurnBudget` 改为 `-TurnTokens`，聚合 `turn-token-audit-*.jsonl`；多会话合计按各会话总量相加，不按交错行流做增量。
5. 本文 §9、§16、§17 中关于软/硬阈值、Hard 裁剪、提额与灰度落码的描述自此废弃，仅作历史记录；§18.2/§18.3 中“审计层累加、嵌套 turn 复用”的旧表述同样作废。
