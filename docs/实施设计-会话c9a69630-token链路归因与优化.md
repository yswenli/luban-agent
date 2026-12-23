# 实施设计 · 会话 `c9a69630` Token 链路归因与优化（含草稿会话 sessionId 修复方案）

> 状态：**草案（2026-12-21），待评审**；本文件只做归因与方案设计，未改动代码。
>
> **2026-12-22 更新：TurnBudget 已整体下线（软/硬阈值、工具裁剪、提额、灰度全部移除），改为只读回合 token 观测。** 本文中关于 `TurnBudget`、Hard 裁剪、收敛守卫、提额的建议仅作历史分析，**不再执行**；现行机制见 `docs/实施设计-运行时Token降本-对标opencode.md` 第 18 节。
> 数据源（均为本机 2026-12-21 实测）：
> - `C:\Users\yswen\.luban-agent\luban-ai-agent.db`（含 `-wal`/`-shm` 的只读副本；原库被 WebHost 占用，不直接打开）；
> - `C:\Users\yswen\.luban-agent\logs\llm-audit-20261221.jsonl`（逐请求审计，697+1 行属于本会话 + 1 行辅助调用）；
> - `C:\Users\yswen\.luban-agent\logs\turn-budget-audit-20261221.jsonl`（回合预算审计，本会话 131 行）；
> - 当前工作区代码：`LubanAgentWebHost`（含 `web/src`）、`LubanAgentCore`、`luban-framework/LuBan.AIAgent`（行号以磁盘为准；其中 `AutoNameAgentHost.cs`、`SessionRuntime.cs` 有未提交改动，已在文中标注）。
> 关联文档：`docs/实施设计-运行时Token降本-对标opencode.md`（§7.5 缓存前缀稳定性、§8.1 回合预算守卫、§8.2 重复 Read 短路、§8.3 轮内工具结果摘要、§8.4 工具结果会话级幂等缓存）。
> 范围：会话 `c9a69630` 的 token 消耗链路复盘 + 优化方案；以及草稿会话（draft session）导致 sessionId 缺失的修复方案对比。

---

## 1. 结论摘要（TL;DR）

1. **账本完全对得上**：会话 `c9a6963086a442478a6b1ddcd868ebed`（标题「词元页面加载优化」）共 **698 次 LLM 回合请求**（turn1 567 + turn2 131），审计 `input + output` 合计 **61,814,145 token**，与数据库 `ai_session.total_tokens = 61,814,145` 逐 token 相等。另有 1 次自动命名调用（216 in / 6 out，未计入会话总量）。
2. **两个回合的对照是本次归因的核心线索**：同一个会话、同一个模型（审计 `model` 为空，工具面 20 个）、相近的上下文，turn1 缓存命中率只有 **77.2%**、未命中 **1,171.8 万**、发生 **93 次工具结果裁剪**；turn2 命中率 **98.8%**、未命中 **12.5 万**、**0 次裁剪**。turn1 在 `llm-audit` 里所有请求的 `session` 均为 `null`，`turn-budget-audit` 在整个 turn1 **一行都没有**；turn2 两者都正常。
3. **根因（结构性）**：新建会话改为前端草稿后，会话创建被推迟到「用户点发送」的那一刻，并且与发送串在同一条链路里（`createSession → refreshSessions → saveSessionGeneration → attachSessionAgent → rebindChat → openSession → chat.send`）。这带来两个后果：
   - 产品层：`sessionId` 在首条消息前并不存在（前端是 `draft:<workspaceId>:<ts><seed>` 伪 id）；创建与发送不是原子操作，任一 `await` 失败/超时/重入都可能让请求带着空或 `draft:` 形式的 id 到达后端——后端对空 id 会**静默复用最近活跃会话**（`WebSessionResolver.cs:89-96`），对 `draft:` 前缀返回 404。
   - 运行时层：首轮对话的 `SessionRuntime` 运行循环没有被 `TokenBudgetScope` 覆盖（证据：`session` 全空 + `turn-budget-audit` 0 行），于是**审计无法归因、回合预算守卫失效、工具结果预算退回 60k/32k 的固定兜底**（1M 窗口本应派生 534k/120k），把 93 次裁剪压进了 turn1，缓存被反复打崩。工作区未提交的 `AutoNameAgentHost.EnsureRuntimeStartedAsync` + `SessionRuntime.UpdateBaseExecutionContext` + 框架回合级 ExecutionContext 捕获是针对这一层的兜底（turn2 已恢复可作旁证）。
4. **四个放大器**（按贡献排序）：
   - ① 固定兜底阈值 → 93 次裁剪（释放 40.8 万字符，却让裁剪当次请求未命中 203.2 万，整个 turn1 未命中 1,171.8 万）；
   - ② 「一工具一往返」：202 次输出 ≤200 token 的薄请求吃掉 1,961.6 万输入（占 turn1 的 38.1%）；
   - ③ 重复读：turn 内 Read 调用 244 次只涉及 46 个唯一文件，198 次冗余（81%），如 `UsageTab.tsx` 被读 43 次；
   - ④ 固定前缀：20 个工具 schema 13,287 字符 + instructions 14,261 字符 = 27,548 字符（≈6,887 token）× 698 次 ≈ **480.7 万 token（7.8%）**；思考 token 213,426，占输出 62.7%。
5. **建议**：
   - 草稿会话修复：**立即可做「方案 A（发送前 ensure，收口到 chat store 单飞懒创建）+ 方案 D（服务端/框架防御）」**；中期改「方案 C（客户端预生成真实 UUID，草稿即最终 id）」，从根上消除 `rebind`/路由迁移窗口；「方案 B（`/agent/chat` 原子首建并执行）」作为远程客户端/桌宠/API 等无会话入口的统一能力。
   - Token 优化：先补审计可观测（`scope` 来源、`trim` 事件、`model`），再做 P0（作用域不变量 + 兜底放宽 + 裁剪策略改尾裁）、P1（幂等读缓存 + 薄往返抑制 + 守卫收敛）、P2（工作记忆摘要）。

---

## 2. 数据来源与复现口径

### 2.1 口径

- 会话总量 = 各请求 `input + output` 之和（审计口径）。`cached` 是 `input` 的一部分（命中缓存的输入），因此 `未命中输入 = input - cached`。
- 「回合请求」= `purpose == "turn"` 的行；`purpose == "title"`（自动命名）单独统计，不计入会话总量（实测数据库也不计）。
- 「裁剪事件」判定：相邻两次 turn 请求之间 `toolResultChars` 下降超过 2,000 字符（说明 `ToolResultBudgetChatClient` 对历史工具结果做了清理/替换）。
- 「薄请求」：`output <= 200` token 的请求（约等于「思考一句话 + 发一个工具调用」）。

### 2.2 只读复现方式

```powershell
# 1) 复制含 WAL 的库到临时目录，避免锁住线上库
$dst = "$env:TEMP\luban-db-copy"; New-Item -ItemType Directory -Force $dst | Out-Null
Copy-Item "$env:USERPROFILE\.luban-agent\luban-ai-agent.db*" $dst -Force

# 2) 审计日志按会话筛选（turn1 的 session 为 null，需按 seq 回溯，见 §3.1 备注）
Select-String -Path "$env:USERPROFILE\.luban-agent\logs\llm-audit-20261221.jsonl" -Pattern "c9a6963086a442478a6b1ddcd868ebed"
```

> 说明：turn1 的 567 行审计 `session` 为 `null`，不能直接按 `session` 过滤。本文用「从 turn1 末笔 `seq=568` 沿时间倒推、逐 `seq` 匹配 `purpose=turn` 且 `session=null`」恢复出完整链（`seq 1`、`seq 3..568`，缺 `seq 2` 是因为那是 `purpose=title` 的辅助调用）。恢复后总数与 DB `total_tokens` 完全相等，证明恢复无遗漏、无多计。

---

## 3. 会话账本（实测）

### 3.1 会话与回合总览

会话行（`ai_session`）：`session_id=c9a6963086a442478a6b1ddcd868ebed`，`title=词元页面加载优化`，`create_time=2026-12-21 14:27:25.4046961`，`total_tokens=61,814,145`。两个用户消息、两个助手消息（turn1 / turn2）。

| 指标 | turn1 | turn2 | 合计 / 备注 |
|---|---:|---:|---:|
| 时间窗 | 14:27:28 – 15:13:41（46 分） | 15:14:23 – 15:31:22（17 分） | 会话跨度 64 分（含 42 秒空档） |
| 回合请求数 | 567（seq 1, 3–568） | 131（seq 569–699） | **698** |
| input token | 51,426,801 | 10,047,026 | **61,473,827** |
| cached | 39,709,184（77.2%） | 9,921,920（98.8%） | 49,631,104（80.7%） |
| 未命中输入 | 11,717,617 | 125,106 | **11,842,723** |
| 未命中中位数 / 请求 | 15,336 | 735 | — |
| 首 / 峰 / 均 input | 11,385 / 145,076 / 90,699 | 14,154 / 119,601 / 76,694 | — |
| output token | 237,641 | 102,677 | **340,318** |
| 其中 reasoning | 134,870 | 78,556 | 213,426（占输出 62.7%） |
| `input+output` | 51,664,442 | 10,149,703 | **61,814,145 = DB total_tokens** |
| 薄请求 `out≤200`（n / 输入合计） | 202 / 19,615,685（38.1%） | 41 / 3,528,402（35.1%） | — |
| 薄请求 `out≤120`（n / 输入合计） | 83 / 8,382,870 | 22 / 1,843,312 | — |
| `toolResultChars` 峰值 / 累计重发 | 101,242 / 36,638,014 | 202,095 / 17,130,377 | 累计 53.77M 字符 |
| `historyChars` 首 → 末 | 131 → 3,852 | 5,743 → 6,856 | — |
| 裁剪事件 | **93**（释放 408,479 字符；裁剪当次请求未命中合计 2,032,158） | **0** | — |
| `turn-budget-audit` 行数 | **0** | 131 | — |
| 审计 `session` 字段 | 全部 `null` | 全部 `c9a69630…` | — |

补充：
- 辅助调用：14:27:27.542 一次 `purpose=title` 自动命名（`session=c9a69630…`，216 in / 6 out），在 turn1 首笔之前完成；它**有** session，说明 `TokenBudgetScope` 在请求流内是生效的（AutoNameAgentHost 在 `RunStreamingAsync` 内 `Enter` 了作用域，`AutoNameAgentHost.cs:92-98`）。
- 工具面（首请求 `toolNames`，20 个）：`BatchEdit, Edit, Glob, Grep, LS, MultiEdit, Read, ReadSpreadsheet, Write, Bash, BashOutput, KillShell, WebFetch, MemorySave, CompactContext, Skill, AskUserQuestion, TodoWrite, search_tools, load_tools`；`toolsChars=13,287`、`instructionsChars=14,261`（每次请求固定重发 27,548 字符 ≈ 6,887 token；×698 ≈ 480.7 万 token，占会话 input 的 7.8%）。审计 `model` 字段为空串，无法从审计直接确认档位（建议补齐，见 §6 P2）。

### 3.2 逐请求曲线（关键读数）

- **turn1 输入一路抬升**：首 11.4k → 均值 90.7k → 峰值 145.1k（15:13 附近），末笔 139.8k；除最后一笔收尾为 `stop` 外，其余全部 `finish=tool_calls`。即：一轮用户消息里模型连续发了 566 轮工具调用才收尾。
- **turn2 同样「停不下来」但便宜**：131 请求，输入 14.2k → 119.6k，`tool_calls` 130 次、`stop` 1 次。`turn-budget-audit` 显示：请求 10 时 `level=soft` 且 `intervened=true`（注入 1 次软提醒），此后到第 131 次请求仍为 `hard`、`intervened=false`——**提醒型守卫只生效一次，不收敛**；且 131 次请求远超 `HardRequests=16`。
- **薄请求**：turn1 有 202 次「输入 97k 左右、输出 ≤200 token、只发一个工具调用」的往返，单次平均输入 97,107；83 次输出 ≤120 token。turn2 也有 41 次（输入合计 352.8 万）。
- **裁剪的代价**：93 次裁剪共释放 408,479 字符（约 10 万 token，一次性），但把缓存前缀反复打乱——这 93 次「裁剪后紧邻的请求」未命中合计 2,032,158 token（单次最高 64,977），整个 turn1 未命中 11,717,617（中位 15,336/次）。而 turn2 的 `toolResultChars` 峰值 202,095（是 turn1 峰值的 2 倍）却一次都没裁，未命中中位只有 735。

### 3.3 工具调用画像（DB `ai_session_message.segments`）

| 指标 | 值 |
|---|---|
| 工具调用总数 / 请求数 | 867 / 698（≈1.24 工具/请求） |
| 工具分布 | `Bash` 507（`Select-String` 243、`Get-Content` 78、`Get-ChildItem` 68、`npx/node` 45）、`Read` 244、`Grep` 39、编辑类（`Edit/MultiEdit/BatchEdit/Write`）61、其他 16 |
| `Read` 去重 | 244 次调用、46 个唯一文件 → **198 次冗余（81.1%）**；`UsageTab.tsx` 43 次、`EnvironmentTab.tsx` 16 次、`LoadingMask.tsx` 16 次 |
| Bash 替代读 | 321 次用 `Select-String`/`Get-Content` 干 `Grep`/`Read` 的活，绕过 `Grep` 的 head_limit / 摘要语义 |
| 思考文本 vs 最终正文 | 思考 740,000 字符 vs 正文 8,587 字符（86:1）；思考 token 213,426 |

---

## 4. 根因分析

### 4.1 主根因：草稿会话把「会话存在」推迟到发送链路中途，`sessionId` 出现不确定窗口

**现状链路（前端）**：

```
点击「新建会话」
  → openDraftSession(workspaceId)                 router.ts:84-86
  → 路由 #/s/draft%3A<workspaceId>%3A<ts><seed>    draftSession.ts:6-14（伪 id，仅存在于前端）
  → 用户在草稿页输入并点发送（Chat.tsx submit）
      ① createSessionInWorkspace(workspaceId)     Chat.tsx:1681-1691  → POST /session/create
      ② 可选 saveSessionGeneration / attachSessionAgent（await）
      ③ rebindChat(props.sessionId, createdId)    Chat.tsx:1709 → chats.ts:66-73
      ④ rememberSession(createdId) + openSession(createdId)  Chat.tsx:1710-1711（hash 路由）
      ⑤ chat.send(...) → drainQueue → runMessage → POST /agent/chat { sessionId, prompt, ... }
```

**现状链路（后端）**：

```
ChatAsync(WebAgentService.cs:303)
  → WebSessionResolver.ResolveAsync(probe, userId, input.SessionId, gate)   :331-333 / WebSessionResolver.cs:58-130
  → 取 workspace / 预附件 / 取来源 Agent（probe scope 内）
  → WebApi.Runtime.Runs.StartAsync(userId, resolution.SessionId, body)      :424
      → Task.Run(body)（AgentRunHub.cs:149）
      → body 内调用 host.RunStreamingAsync(request)（host = AutoName → ContextGuard → AgentHost）
          → AutoNameAgentHost.RunStreamingAsync（AutoNameAgentHost.cs:58-122）
              → TokenBudgetScope.Enter(request.SessionId, …, purpose:"turn")   :92-98
              → inner.RunStreamingAsync → AgentHost.GetRuntime(sid) → SessionRuntimeManager.GetOrCreate
                  → SessionRuntime.Start() = Task.Run(ProcessLoopAsync)   SessionRuntime.cs:112
          → RuntimeTurn.RunAsync → 真正调 LLM（LlmCallAuditChatClient 读 TokenBudgetScope.SessionId，LlmCallAuditChatClient.cs:277）
```

**已核实的事实**：

1. 草稿 id 是 `draft:<workspaceId>:<base36 时间戳><自增种子>`（`draftSession.ts:6-14`），不是服务端可识别的会话 id；`/agent/chat` 里只有 `sessionId` 这个变量（`chat.ts:2102`），靠 `rebindChat` 改写（`chat.ts:2655-2657` 暴露 getter），路由靠 `openSession` 异步 hashchange 切到真实 id。
2. 服务端对「空 sessionId」的语义是**复用该用户最近活跃会话**（`WebSessionResolver.cs:89-96`），不是新建；对「非空但不存在（如 `draft:…`）」返回 404「会话不存在或已过期」（`:69-79`）。也就是说，任何漏了 `ensure` 的发送入口（队列重试、桌宠指令、快捷键、多标签、创建后被取消）都会**要么发错会话，要么 404**，不会显式报「没有会话 id」。
3. 创建与发送不是原子的：`createSessionInWorkspace` 内部还 `await refreshSessions()`（`app.ts:473-486`）；之后还有 `saveSessionGeneration`、`attachSessionAgent` 等多个 `await`（`Chat.tsx:1692-1708`）。任一环抛错/取消/超时，前面已 `POST /session/create` 成功 → 留下空会话但没发消息（孤儿会话）；`rebindChat` 返回 false 时更是**静默 `return`**（`Chat.tsx:1709`），用户只看到输入框里的字没发出去，没有任何提示。
4. 运行时层证据（本会话）：turn1 的 567 次回合请求 `session` 全为 `null`、`turn-budget-audit` 0 行；同期 `purpose=title` 的辅助调用却有 `session=c9a69630…`。说明「请求流内进入的 `TokenBudgetScope`」是生效的，但**执行回合的 `SessionRuntime` 运行循环没有携带它**。turn2（运行时已存在、且工作区已含 `EnsureRuntimeStartedAsync`/`UpdateBaseExecutionContext` 改动）恢复为 131 行 `turn-budget-audit`、`session` 全部有值——与「运行时创建/启动时是否在生效的作用域里」直接相关。
5. 影响面（turn1 实测）：
   - 审计归因失效：51,426,801 输入 / 237,641 输出无法按会话归因（只能靠 `seq` 回溯）；
   - `TurnBudgetChatClient` 拿不到 `TokenBudgetScope.TurnBudget`（`TokenBudgetScope.cs:59-65`）→ 整轮守卫零计数、零提示（turn1 无任何 `turn-budget` 行）；
   - `ToolResultBudgetChatClient` 拿不到 `SessionContextBudget` → 退回固定配置：`ToolResultTriggerTokens=60000`、`ToolResultCurrentTurnMaxTokens=32000`（`appsettings.json:77-96`），而 1M 窗口按 60%/40% 派生应为触发 ≈534k、本轮上限 120k（受 `ToolResultCurrentTurnCeilingTokens=120000` 截顶）——**收紧 9–18 倍**，于是 10 万字符量级就开始裁，93 次裁剪把缓存前缀打崩。

**推断（需部署时序最终确认）**：`SessionRuntime.Start()` 用 `Task.Run(ProcessLoopAsync)` 启动，运行循环的 `ExecutionContext` 只在启动这一刻快照一次（`SessionRuntime.cs:112`、`:114` 注释）。若运行时在 `TokenBudgetScope` 之前/之外被创建，或启动时流被抑制（`ExecutionContext.Capture()` 为空），之后 `ProcessLoopAsync` 里读 `TokenBudgetScope.SessionId` 永远是 null——这正是工作区未提交改动（`AutoNameAgentHost.cs:132-173` 的 `EnsureRuntimeStartedAsync` + `SessionRuntime.UpdateBaseExecutionContext`，以及 luban-framework 的回合级 EC 捕获提交 `aab6355`）要解决的问题。

**为什么说草稿会话是「结构性根因」**：改动前「新建会话」在点击时就落库，`sessionId` 从进入对话页起始终是真实存在的 id；改动后，首条消息前服务端没有会话行，`sessionId` 只能在前端以伪 id 暂存，真实 id 要到发送链路中途才产生，并且要经过 `rebind` + `openSession`（hashchange 异步）两次状态切换才能被后续请求看到。这既扩大了「空/伪 sessionId 到达 `/agent/chat`」的窗口，也让「首轮会话刚创建、运行时刚启动」成为每次新建会话的常态路径（`create_time=14:27:25.404` → 首发请求 `14:27:28.833`，中间仅 3.4 秒）。

### 4.2 放大器（turn1 为主）

| # | 放大器 | 证据（turn1） | 机制 / 代码 |
|---|---|---|---|
| ① | 固定兜底阈值 → 93 次裁剪打崩缓存 | 93 次裁剪；当次请求未命中 203.2 万；turn1 未命中中位 15,336；turn2 同量级工具结果（峰值 202k）0 次裁剪、未命中中位 735 | `ToolResultBudgetChatClient.Transform` 在 `SessionContextBudget==null` 时读 `_options` 固定值（appsettings 60k/32k） |
| ② | 一工具一往返 | 202 次 `out≤200` 的请求，输入合计 1,961.6 万（38.1%）；867 工具 / 698 请求 = 1.24 | 模型每轮只发一个工具；`Read` 只支持单 path；system 无批量调用策略；薄往返计数无干预 |
| ③ | 重复读同一批文件 | Read 244 次 / 唯一 46 个 → 198 次冗余（81%）；`UsageTab.tsx` 43 次；`Select-String/Get-Content` 321 次替代 Grep/Read | 工具结果被裁剪后模型重读；无「同路径+mtime 未变」短路（既有设计 §8.2/§8.4 已登记未落码） |
| ④ | 固定前缀与思考 | 27,548 字符 × 698 ≈ 480.7 万 token（7.8%）；思考 token 213,426（输出占 62.7%）；思考正文 74 万字符 vs 最终正文 8,587 字符 | 20 个工具 schema 全量常驻；`DeepSeek-v4.1-flash` 思考档位未收敛（本轮未启用推理强度降档） |
| ⑤ | 回合守卫不收敛 | turn2：请求 10 注入了 1 次 soft 提醒后到 131 次再无干预（`intervened=false`）；`HardToolClipEnabled=false`、`RolloutMode=Whitelist` 仅 `yswenli` | `TurnBudgetChatClient` 软/硬阈值只做一次性提示；Hard 裁剪默认关 |

---

## 5. 草稿会话 sessionId 问题：修复方案对比

> 问题定义：草稿态下 `sessionId` 为空/伪 id，或「创建会话 → 绑定 → 发送」之间出现失败/并发/重入窗口时，后续对话（`/agent/chat` 回合、审计归因、预算作用域、附件与设置落库、断线重连）拿不到真实 `sessionId`。

### 5.1 方案总览

| 维度 | A. 发送前 ensure（前端单飞懒创建，收口到 chat store） | B. `/agent/chat` 原子「首建并执行」 | C. 客户端预生成真实 UUID（幂等 upsert） | D. 服务端 / 框架防御（必做兜底） | E. 回退到「新建即创建」 |
|---|---|---|---|---|---|
| 核心思路 | 任何发送入口先 `ensureSessionId()`；为空/草稿则创建并 `rebind`，再发 | 请求带 `workspaceId`，`sessionId` 可空/`draft:`，服务端在同一请求里建会话并直接起跑，首帧 `session` 回传真实 id | 新建草稿即生成最终 UUID 作为 sessionId；服务端接受客户端提供的 id 做幂等创建 | 禁止空/伪 id 进入回合；作用域与运行时解耦；审计缺失可观测 | 恢复旧行为，另加空会话清理 |
| 改动面 | 小（`chat.ts`/`Chat.tsx`/`chats.ts`） | 中（`WebSessionResolver`/`WebAgentService` + 前端 `session` 帧处理） | 中（`/session/create` 契约 + 仓储 + 前端草稿 id 生成） | 小-中（`WebSessionResolver`/`AutoNameAgentHost`/`LlmCallAuditChatClient`） | 小（回滚前端），但产生垃圾会话 |
| 原子性 | 两步（create 后 send），但有单飞与失败回滚提示 | **单请求原子** | 单请求幂等（重复通知无害） | — | 两步（点击即建，间隔长） |
| 是否要改协议 | 否 | 是（请求体加 `workspaceId`；`session` 帧前端补 rebind） | 是（`/session/create` 接受 `sessionId`） | 是（错误码口径） | 否 |
| 失败恢复 | 保持草稿态、输入不丢、可重试；需修 `rebindChat` 静默失败 | 起跑失败按「已建/未建」分别处理；SSE 首帧已带 id，前端可兜底 | 最好：id 恒定，刷新/多标签/重连天然可恢复 | 显式 4xx，不发错会话 | 点开即占一条空会话记录 |
| 「未发送不落库」 | 保持 | 保持 | 保持（未发送不 INSERT，但路由已带最终 id） | — | **破坏**（用户已否掉） |
| 体验 | 首条消息多 1 次 POST（~几十 ms） | 无额外往返 | 无额外往返 | — | 无额外延迟 |
| 主要风险 | 入口遗漏（页面以外的发送路径）；HMR/多标签下 `creatingDraftSession` 是组件局部变量，防不住 | `session` 帧到达前前端仍用草稿 id；需处理「创建成功但起跑失败」的会话归属 | 客户端伪造 id/冲突（需校验格式+归属）；DB 唯一冲突处理 | 若把空 id 一律 400，旧的「无 session 直发」调用方需同步改造 | 会话列表膨胀、空会话污染统计 |
| 工作量估算 | 0.5–1 人日（含测试） | 1.5–2 人日 | 1.5–2 人日（含 DB/契约/测试） | 0.5–1 人日 | 0.25 人日（不推荐） |

### 5.2 方案 A：发送前 ensure（前端单飞懒创建，收口到 chat store）

**目标**：把「草稿 → 真实会话」的创建职责从 `ChatPage.submit` 下沉到 `createChat` 的 `send()/runMessage()`；**任何**进入 `/agent/chat` 的路径都先过 `ensureSessionId()`，且同一草稿并发只创建一次。

**改动清单**

1. `web/src/stores/chat.ts`
   - 新增 `creatingSession: Promise<string | null> | null` 与 `ensureSessionId(): Promise<string | null>`：
     - 若 `!draft && sessionId` 直接返回；
     - 若已有 `creatingSession` 直接复用（单飞）；否则 `creatingSession = (async () => { … })()`；
     - 创建成功：`rebind(createdId)`（内部把 `draft` 置 false、`sessionId` 改为真实值），并调用注册的回调 `onBound?.(draftId, createdId)`（由页面注入：`rememberSession` + 用 `history.replaceState`/`replace` 方式切换路由，避免新增历史记录）；
     - 创建失败：保持草稿态返回 null，**不清空输入、不加入队列**。
   - `runMessage()` 开头（或 `send()` 入队前）调用：`const sid = await ensureSessionId(); if (!sid) { pushNotice/提示; return; }`；`/agent/chat` 请求体使用 `sid`。
   - 注意：`queued` 消息在本轮结束后 `drainQueue` 发出时同样经过 `runMessage`，因此队列/重试自动覆盖。
2. `web/src/pages/Chat.tsx`
   - 删除 1681–1713 的建会话胶水逻辑（`createSessionInWorkspace` / `saveSessionGeneration` / `attachSessionAgent` / `rebindChat` / `rememberSession` / `openSession`）；改为在 `getChat(props.sessionId)` 之后注册 `onSessionBound` 回调做路由与标签同步。
   - 删除组件局部 `creatingDraftSession`（单飞下沉到 store）。
   - `openSession` 在回填草稿代理配置/Agent 之后调用（`config` 仍是页面态；store 只负责建会话与 rebind）。
3. `web/src/stores/chats.ts`
   - `rebindChat` 失败不能静默：返回 false 时调用方改为「直接 `openSession(createdId)` 再 `getChat(createdId).send(...)`」或明确 `showToast` + 保留输入；同时把 `rebindChat` 的失败打点。
4. 伪代码：

```ts
// chat.ts（createChat 内部）
let creatingSession: Promise<string | null> | null = null;

async function ensureSessionId(): Promise<string | null> {
  if (!draft && sessionId) return sessionId;
  if (creatingSession) return creatingSession;
  creatingSession = (async () => {
    const workspaceId = draftWorkspaceId(sessionId);
    if (!workspaceId) return null;
    const createdId = await createSessionInWorkspace(workspaceId);
    if (!createdId) return null;
    if (!rebind(createdId)) {                     // 池实例丢失等异常
      // 兜底：用真实 id 重新取实例继续发送，由调用方决定是否重建
      onBound?.(sessionId, createdId);            // 只切路由/标签，不丢输入
      return createdId;
    }
    onBound?.(sessionId, createdId);              // rememberSession + replace 路由
    return createdId;
  })();
  try { return await creatingSession; } finally { creatingSession = null; }
}

async function runMessage(message: QueuedMessage): Promise<boolean> {
  const sid = await ensureSessionId();
  if (!sid) { pushNotice(t('chat.sessionCreateFailed'), 'error'); return false; }
  // …用 sid 调 /agent/chat
}
```

**优点**：改动最小、不动协议、保持「未发送不落库」；把入口收口到 store 后，队列/重试/桌宠/快捷键都天然覆盖（比只改 `ChatPage.submit` 更稳）。
**缺点**：仍是两步（create → send），极端情况（创建成功但 send 网络失败）会留下一条空会话——需要配合「发送失败保留草稿消息 + 允许重发到同一会话」的语义（当前已如此）。

### 5.3 方案 B：`/agent/chat` 原子「首建并执行」（服务端 create-and-run）

**目标**：客户端在草稿态直接发 `/agent/chat`，传 `sessionId = null`（或保留 `draft:` 前缀）**并带上 `workspaceId`**；服务端在一个请求里完成「建会话 + 起回合」，通过既有的 SSE 首帧 `session` 把真实 id 回传。

**现状可复用点**：
- `AgentSseFrame.ForSession(resolution.SessionId, resolution.Created, runId)` 已经会带 `created` 标记（`WebAgentService.cs:912`）；
- `AgentRunHub.StartAsync` 按 `resolution.SessionId` 建 run 与 scope，`request.SessionId = resolution.SessionId`（`WebAgentService.cs:228`），**服务端拿到的永远是真实 sessionId**——从根上消除「回合作用域拿不到 id」。

**改动清单**：
1. `AgentChatRequest` 增加 `workspaceId`（可选；仅首建时使用）。
2. `WebSessionResolver.ResolveAsync` 增加分支：`requestedSessionId` 为空或 `draft:` 前缀且 `workspaceId` 非空 → 校验工作区可见（`IWorkspaceManager.GetVisibleWorkspaceAsync`，与 `WebSessionService.CreateAsync` 同口径）→ 走 `creationGate` → `sessions.CreateSessionAsync(title:null, workspaceId)` → 返回 `Success(id, created:true)`；`created:true` 时可选把新会话设为当前活动会话。
3. 前端 `applyFrame` 的 `session` 分支（`chat.ts:1180-1189`）补：`payload.sessionId` 非空且与当前草稿 id 不同 → `rebindChat(draftId, sessionId)` + `rememberSession` + replace 路由（当前只处理 `runId`）。
4. 前端 `ChatPage.submit` 在草稿态不再调 `/session/create`，直接把 `{ sessionId: null, workspaceId, prompt }` 交给 `chat.send`；`session` 帧到达前仍以草稿 id 渲染，到达后 rebind。
5. 错误语义：工作区不存在/无权限 → 404/403 不落库；起跑失败（`Runs.StartAsync` 抛错）但会话已创建 → 保留会话（用户可重试，重试时已有真实 id）并回传错误帧。

**优点**：原子、无「先建后发失败留下空会话」窗口、无额外往返、服务端回合天然带真实 sessionId。
**缺点**：改协议与前端帧处理；需要处理「`session` 帧到达前的竞态」（用户连点/首帧前刷新）；远程客户端/`HttpAgentHost` 等也要同步；调试面变大。

### 5.4 方案 C：客户端预生成真实会话 id（幂等 upsert，草稿即最终 id）

**目标**：草稿态直接生成最终 `sessionId`（UUID v4/v7），从进入对话页起 `sessionId` 恒为真实格式；服务端在首次写入时按该 id 幂等创建，不存在「draft → 真实」的 id 变化与路由迁移。

**改动清单**：
1. `draftSession.ts` 改为 `createClientSessionId()`（`crypto.randomUUID()`），路由直接是 `#/s/<uuid>`；「是否已落库」由本地标记（`pending`）或服务端 `GET /session/exists` 判定。
2. `/session/create`（或 `/agent/chat` 首建）接受可选 `sessionId`，校验 (a) UUID 格式、(b) 若已存在且归属他人 → 403、(c) 幂等返回既有会话；`SessionRepository.CreateSessionAsync` 增加显式 id 重载；DB 已有主键/唯一索引保证原子。
3. 前端移除 `rebindChat` 依赖（池 key 从始至终不变），`openSession` 无需替换；`historyLoaded` 初始为 true（无历史可拉），发送成功后按原逻辑刷新。
4. 兼容：保留 `draft:` 前缀兼容旧链接（读到旧草稿路由 → 生成新 UUID 并 `replace` 路由）。

**优点**：最干净；刷新页面、多标签、断线重连、服务端日志/审计全链路 id 一致；消灭 `rebind`/`hashchange` 竞态。
**缺点**：需要改契约与仓储；需把「客户端提供的 id」当作不可信输入校验（格式/归属/长度/冲突）；旧客户端兼容窗口。

### 5.5 方案 D：服务端 / 框架防御（无论选哪个方案都必做）

1. **禁止空 id 静默复用**：`/agent/chat` 不应允许「空 `sessionId` → 复用最近活跃会话」——这条路径让「漏了 ensure」变成「悄悄发进旧会话」，比报错更糟。给 `ResolveAsync` 加参数 `allowLatestFallback`（ChatAsync 传 `false`）；空 id 且未走方案 B 的 `workspaceId` 分支时返回 `400 SESSION_REQUIRED`；`draft:` 前缀返回 `400 INVALID_SESSION_ID`（当前是 404，语义不清）。若保留「无 id 直发」给第三方集成，必须在响应里明确 `sessionCreated/sessionReused` 标记，避免静默。
2. **保证回合作用域不变量**：无论 `SessionRuntime` 何时、在哪个上下文里被创建，回合内的 `TokenBudgetScope.SessionId` 必须等于 `request.SessionId`（`AgentHost.RunStreamingCoreAsync` 要求 `sid` 非空，`AgentHost.cs:132-133`）。延续当前修复方向：`AutoNameAgentHost.EnsureRuntimeStartedAsync`（未提交）+ `SessionRuntime.UpdateBaseExecutionContext`（未提交）+ 框架回合级 `ExecutionContext` 捕获；再加一条启动期断言/日志：若回合内 `TokenBudgetScope.SessionId` 为空，写一条 `auditGap` 诊断行（含 `request.SessionId` 与运行时创建栈标记），做到可观测而非静默。
3. **审计兜底**：`LlmCallAuditChatClient` 在 `session` 为空时写 `scope:"missing"` 与 `stat` 计数；`turn-budget-audit` 无行时由 `AutoNameAgentHost` 在回合入口写一条 `scope:"missing"` 诊断（`TurnBudget == null` 时）。
4. **前端失败可见**：`rebindChat` 失败不再静默 `return`；`createSessionInWorkspace` 失败 toast 并保留输入。
5. **测试**：新增 `AutoNameHostRuntimeRefreshUnitTest` 已有基础；补「作用域缺失 → 诊断行」「空 sessionId `/agent/chat` → 400」「draft 前缀 → 400」三个用例。

### 5.6 推荐

- **立刻（当天可落，最低风险）**：**A + D**。A 正好对应用户举例的「发送消息时如果当前 sessionId 为空则调用创建会话，再调发送对话」，但把创建收口到 `chat store`（而不是只在 `ChatPage.submit` 里补一个 if），保证队列/重试/桌宠等入口不会绕过；D 堵住后端「空 id 复用最近会话」的坑与作用域归因缺失。
- **短期（本迭代内）**：**C**（客户端预生成 UUID）作为最终形态，能一并消灭 `rebind`/`hashchange`/路由迁移的整类问题。
- **按需**：**B** 留给远程客户端、桌宠、第三方 API 等「没有前端草稿、想一句话直接开新会话」的入口；如果短期不做 B，这些入口应显式要求 `sessionId` 或先调 `/session/create`。
- **不做**：**E**（回退到点击即建 + 空会话清理），与「未发送不落库、不产生空会话」的产品决定相悖。

---

## 6. Token 链路优化方案（按性价比排序）

> 与既有设计对齐：下面的术语沿用 `docs/实施设计-运行时Token降本-对标opencode.md`（§7.5 / §8.1 / §8.2 / §8.3 / §8.4）。

| 优先级 | 方案 | 对应代码 / 改动点 | 解决哪个放大器 | 预期收益（基于本会话实测） |
|---|---|---|---|---|
| **P0-1** | **作用域不变量**：会话 id 必填 + 运行时上下文兜底 + 缺失诊断 | `AutoNameAgentHost`（已有未提交修复）；`LlmCallAuditChatClient.cs:277`；`turn-budget-audit` 入口；`WebSessionResolver`（配合 §5.5） | ②③ 的源头（裁剪、预算失效） | turn1 若作用域正常：93 次裁剪→0，未命中 1,171.8 万→~12.5 万量级（参照 turn2），缓存命中 77%→~99% |
| **P0-2** | **兜底阈值放宽**：`SessionContextBudget==null` 时不要收紧到固定 60k/32k，按宽兜底（或跳过裁剪、仅审计） | `ToolResultBudgetChatClient.Transform`（`_options` 固定回退分支，约 L240-286） | ① | 避免「预算不可解析 = 最严格」的反直觉行为；单独作用可消掉 93 次裁剪里的大部分 |
| **P0-3** | **裁剪策略守卫**：单次裁剪必须释放 ≥ 触发线的 20%（否则不做）；优先按「整段尾部清理」而非「从旧到新挑几条」；最近 N 条结果受保护 | `ToolResultBudgetChatClient`（追加/清理循环，L335-420） | ①（缓存前缀稳定性，对应 §7.5） | 减少 `trim 4k 字符 → 废 15–35k 缓存` 的反向投入 |
| **P1-1** | **工具结果幂等读缓存 / 重复 Read 短路**（既有 §8.2/§8.4） | 新装饰器或 `ToolResultBudgetChatClient` 前置：键 `(toolName, argsHash, 文件 mtime+size)`；命中返回 ≤100 token 指针「未变，见 call#N」；写操作后失效 | ③ | Read 相关 token 约 −70%；本会话 198 次冗余 Read 基本清零（`UsageTab.tsx` 43 次 → ≤3 次） |
| **P1-2** | **薄往返抑制**：批量读（`Read paths[]`）/批量搜索（`Grep patterns[]`）；system 层一次性策略（不逐请求注入，避免破缓存）；连续 3 次「单工具薄请求」后注入一次批量提示 | `Chat.tsx`/工具 schema；`chat.ts` 统计薄往返次数；framework 工具定义 | ② | 请求数 −40~50%（本会话 698 → ~350-420），直接砍掉约一半输入 |
| **P1-3** | **回合守卫从「提示」升级为「收敛」**：Hard 阈值开启裁剪（`HardToolClipEnabled=true`，ReadOnly 白名单）；Hard 后注入「本轮只许改目标文件」的收敛指令；每 32 请求强制一次工作记忆摘要 | `appsettings.json:119-144`；`TurnBudgetChatClient`/`TurnBudgetGuardAgentHost`（§8.1） | ⑤④ | turn1 若 60 请求收敛：51.4M → ~12M（线性外推，需 A/B 校准） |
| **P1-4** | **工具路由：Bash 读类命令转 Grep/Read** | system 提示或 Bash 工具层拦截 `Select-String/Get-Content` 常见形态；或文档/提示引导；保留 `head`/`-Context` 预算 | ③④ | 321 次 Bash 读类调用可省去重复输出；降低误用无界输出 |
| **P2-1** | **审计补齐（否则无法验收）** | `LlmCallAuditChatClient`：`model`（当前为空）、`callArgChars`、`thinkingChars`、`trimEvent`（本次是否裁剪/释放量）、`scope`（ok/missing）；`turn-budget-audit` 增 `scopeSource` | 观测 | 61.8M 里 51.4M 现在无法按会话归因；用量面板/影子审计缺少记分牌 |
| **P2-2** | **工作记忆摘要替代零碎裁剪** | 每 50 请求或 input > 100k：把「已确认结论 / 文件清单 / 待改点」写成 ≤200 行笔记，后续只带笔记 + 最近 6 条结果（`CompactContext` 工具已有） | ①③ | 一次 10 万级重写 vs 93 次裁剪 203 万未命中；为长任务兜底 |
| **P2-3** | **思考成本控制（谨慎、可选）** | 会话级/任务级推理强度：只在收尾阶段降档；默认保持不变（既有设计 §1.3 已否定默认降档） | ④ | 思考 token 213k（62.7% 输出），但属质量来源，仅作实验项 |

**收益口径说明**：以上为基于本会话逐请求数据的估算，不作为承诺值；实际以同题 A/B 的 `llm-audit` 对比为准。

---

## 7. 实施计划与任务拆解

| 阶段 | 任务 | 文件（符号） | 估时 | 验收 |
|---|---|---|---|---|
| **Phase 0（当天）** | A-1 `ensureSessionId` 单飞 + `runMessage` 前置调用 + `onSessionBound` 回调（replace 路由） | `web/src/stores/chat.ts`、`web/src/pages/Chat.tsx`、`web/src/stores/chats.ts` | 0.5d | 双击发送只建 1 个会话；创建失败保留输入；未发送离开不建会话 |
| | D-1 `/agent/chat` 空 id 不再复用最近会话（400 `SESSION_REQUIRED`）；`draft:` 前缀 400 | `WebSessionResolver.cs`、`WebAgentService.cs` | 0.25d | 单测/手工：空 id → 400；不落任何消息 |
| | D-2 `rebindChat` 失败不再静默 + toast；`createSessionInWorkspace` 失败提示 | `Chat.tsx`、`chats.ts` | 0.25d | 失败可见、可重试 |
| **Phase 1（1–2 天）** | D-3 作用域缺失诊断行（`auditGap` / `scope:"missing"`）＋ `model`/`trimEvent` 审计字段 | `LlmCallAuditChatClient.cs`、`TurnBudgetChatClient` 审计出口 | 0.5d | turn1 类问题下次可直接从 `llm-audit` 归因 |
| | P0-2 兜底放宽 + P0-3 裁剪守卫（单次最小释放比例 / 尾裁 / 最近 N 条保护） | `ToolResultBudgetChatClient.cs` | 0.5–1d | 同题 A/B：裁剪次数 0、缓存命中 ≥95% |
| **Phase 2（3–5 天）** | P1-1 幂等读缓存 / 重复 Read 短路（对齐 §8.2/§8.4） | 新装饰器或 `ToolResultBudgetChatClient` 前置 + 单测 | 1.5d | 重复 Read ≤3 次/文件；Read token −70% |
| | P1-2 薄往返抑制（批量读/批量搜索 + system 策略 + 3 次薄往返提示） | 工具 schema、`chat.ts`、system prompt | 1d | 请求数 ≤420（本会话口径） |
| | P1-3 守卫收敛（Hard 裁剪开启 + 收敛指令 + 32 请求工作记忆摘要） | `appsettings.json`、`TurnBudgetGuardAgentHost` | 1–1.5d | Soft/Hard 后请求数明显收敛；不降质量 |
| **Phase 3（迭代内）** | C-1 客户端预生成 UUID 会话 id（幂等 upsert） | `draftSession.ts`、`/session/create` 契约、`SessionRepository`、`Chat.tsx` | 1.5–2d | 草稿路由即真实 id；无 rebind/路由迁移；刷新/多标签可恢复 |
| | B-1（可选）`/agent/chat` 原子首建 + `session` 帧前端 rebind | `WebSessionResolver.cs`、`WebAgentService.cs`、`chat.ts:1180-1189` | 1.5–2d | 无草稿入口（桌宠/远程/API）一句话开新会话 |
| | P2-2 工作记忆摘要 | `CompactContext` / 会话历史提供者 | 2d | 长任务不依赖裁剪维持上下文 |

---

## 8. 验证方法

### 8.1 草稿会话修复验收（单测 + 手工）

| 用例 | 预期 |
|---|---|
| 打开草稿页不发送直接离开 | 服务端无新会话（`/session/list` 无新增），`dropChat` 清理本地实例 |
| 草稿页首次发送 | 只调用 1 次 `/session/create`；`/agent/chat` 请求体 `sessionId` 为真实 id；`llm-audit` 该回合 `session` 非空、`turn-budget-audit` 有行 |
| 双击/回车连点发送 | 单飞：只建 1 个会话、只发起 1 个回合；第二次点击被吞掉或入队 |
| `/session/create` 返回 500 / 超时 | 不发送、输入框内容保留、toast 报错、可重试；服务端无残留会话 |
| `rebindChat` 返回 false（模拟池丢失） | 不静默：用 `createdId` 重新取实例继续发送或明确 toast，不丢消息 |
| 携带空 `sessionId` 调 `/agent/chat` | 400 `SESSION_REQUIRED`，不落入最近会话 |
| 携带 `draft:xxx` 调 `/agent/chat` | 400 `INVALID_SESSION_ID`（或走方案 B 的 `workspaceId` 分支） |
| 发送成功后刷新页面/另开标签 | 路由已是 `#/s/<真实id>`，历史可回读，进行中回合可 attach |

### 8.2 Token 优化 A/B（同题对照）

- 题目：与本次相同的任务（「词元页面加载优化」同类），新会话各跑一遍（改前/改后），或使用 `docs/实施设计-运行时Token降本-对标opencode.md` 的评测题集。
- 采集：`llm-audit-*.jsonl`（逐请求 `input/cached/output/toolResultChars/historyChars`、`trimEvent`）、`turn-budget-audit-*.jsonl`、DB `ai_session.total_tokens`。
- 达标线（基于本会话基线，工程初值）：

| 指标 | 基线（本会话 turn1+turn2） | 目标 |
|---|---|---|
| 回合请求数 | 698 | ≤ 350–420（薄往返减半） |
| 单请求输入峰值 | 145,076 | ≤ 100,000 |
| 未命中中位数/请求 | turn1 15,336 / turn2 735 | ≤ 2,000 |
| 裁剪事件 | 93 | 0 |
| 同一文件重复 Read | 最多 43 次（`UsageTab.tsx`） | ≤ 3 次 |
| 缓存命中率 | 80.7% | ≥ 95%（单回合） |
| `llm-audit.session` 为空的行 | 567（turn1） | 0 |

### 8.3 复算脚本口径（离线）

```python
# 读 llm-audit-*.jsonl，按 session（或回退 seq 链）聚合，核对 DB total_tokens
S = lambda ch, f: sum((x.get(f) or 0) for x in ch)
assert S(turn1, "input") + S(turn1, "output") + S(turn2, "input") + S(turn2, "output") == 61814145
```

---

## 9. 附录

### 9.1 关键代码位置索引（文件 + 符号；行号以当前工作区磁盘为准）

| 文件 | 符号 / 行 | 用途 |
|---|---|---|
| `LubanAgentWebHost/web/src/lib/draftSession.ts` | `DRAFT_PREFIX` / `createDraftSessionId` / `draftWorkspaceId`（L6-32） | 草稿伪 id 格式与工作区解码 |
| `LubanAgentWebHost/web/src/lib/router.ts` | `openSession`（L79-81）、`openDraftSession`（L84-86） | 路由切换 |
| `LubanAgentWebHost/web/src/pages/Chat.tsx` | `onCleanup` 草稿清理（L229-232）；submit 中 `creatingDraftSession`、`createSessionInWorkspace`、`saveSessionGeneration`、`attachSessionAgent`、`rebindChat`、`openSession`（L1681-1713） | 草稿→真实会话创建与迁移 |
| `LubanAgentWebHost/web/src/stores/chat.ts` | `send`（L1921+）、`runMessage`（L2037+，`/agent/chat` 请求体 L2098-2107）、`session` 帧处理（L1180-1189）、`sessionId` getter（L2655-2657）、`rebind`（L2701） | 会话状态与发送 |
| `LubanAgentWebHost/web/src/stores/chats.ts` | `rebindChat`（L66-73）、`dropChat`（L76-81）、`MAX_CHAT_POOL=8`（L11） | 会话池迁移/淘汰 |
| `LubanAgentWebHost/web/src/stores/app.ts` | `startNewSession`（L457-465）、`createSessionInWorkspace`（L473-486） | 新建入口与创建 API |
| `LubanAgentWebHost/Services/WebSessionResolver.cs` | `ResolveAsync`（L58-130；空 id→最近会话 L89-96；不存在→404 L69-79） | 会话解析 |
| `LubanAgentWebHost/Services/WebAgentService.cs` | `ChatAsync`（L303-425，`ResolveAsync` L331、`Runs.StartAsync` L424）、`StreamFramesAsync`（L904+，`ForSession` L912） | 回合入口与 SSE 首帧 |
| `LubanAgentWebHost/Services/WebSessionService.cs` | `CreateAsync`（L235-260） | `/session/create` |
| `LubanAgentWebHost/Services/Init/SessionGateway.cs` | `ForSession(sid,false)`（L103） | 初始化回合 |
| `LubanAgentCore/Hosting/AutoNameAgentHost.cs` | `RunStreamingAsync`（L58-122，`TokenBudgetScope.Enter` L92-98）；`EnsureRuntimeStartedAsync`（L132-173，**未提交**） | 回合作用域 + 运行时预启动兜底 |
| `LubanAgentCore/Hosting/AgentRunHub.cs` | `StartAsync`（L92-188，后台 `Task.Run` L149） | 每回合独立 DI scope 与后台执行 |
| `LubanAgentCore/Hosting/AgentHost.cs` | `RunStreamingCoreAsync`（L128+，`GetRuntime` L184）、`sid` 必填（L132-133） | 运行时创建与回合主体 |
| `LubanAgentCore/Infrastructure/TokenBudgetScope.cs` | `Enter` / `Scope`（L83-141）；`SessionId`（L45）、`TurnBudget`（L65）、`SessionContextBudget`（L59） | AsyncLocal 作用域 |
| `LubanAgentCore/Infrastructure/LlmCallAuditChatClient.cs` | 审计行 `session = _sessionId?.Invoke() ?? TokenBudgetScope.SessionId`（L277）、`purpose`（L279） | 逐请求审计 |
| `LubanAgentCore/Infrastructure/ToolResultBudgetChatClient.cs` | `Transform` 固定兜底分支（约 L240-286）、总量清理/本轮硬上限（L335-420）；`CurrentTurnSpillPreviewChars`（L54） | 工具结果预算与裁剪 |
| `LubanAgentWebHost/appsettings.json` | `TokenBudget`（L60-110：`ToolResultMaxTokens=12000`、`ToolResultTriggerTokens=60000`、`ToolResultTriggerPercent=60`、`ToolResultCurrentTurnMaxTokens=32000`、`ToolResultCurrentTurnPercent=40`、`ToolResultCurrentTurnCeilingTokens=120000`、`ToolResultKeepCurrentTurn=12`）；`TurnBudget`（L119-144：`InterventionMode=Soft`、`SoftRequests=10`、`HardRequests=16`、`HardToolClipEnabled=false`、`RolloutMode=Whitelist`、`AllowedUserIds=[yswenli]`） | 预算/守卫配置 |
| `luban-framework/LuBan.AIAgent/Hosting/SessionRuntime.cs` | `Start`（L112）、`UpdateBaseExecutionContext`（**未提交**）、`ProcessLoopAsync` 中 `turn.ExecutionContext ?? _baseContext` | 运行循环的 ExecutionContext |
| `Tools/`（`Read`/`Grep`/`Bash` 等） | 工具 schema 见 §3.1 列表 | 工具面 |

### 9.2 本会话数据核对表（DB vs 审计）

| 项 | DB（`ai_session`/`ai_session_message`） | 审计（`llm-audit`） | 差异 |
|---|---|---|---|
| 会话/标题 | 「词元页面加载优化」，create 14:27:25.404 | — | — |
| turn 请求数 | 2 个用户回合 | 567 + 131 = 698（+1 次 `title`） | 0 |
| 总 token | 61,814,145 | input 61,473,827 + output 340,318 = 61,814,145 | **0** |
| turn1 `session` 归属 | — | 567 行全 `null` | 待修（§5） |
| turn2 归属 | — | 131 行全有值，`turn-budget` 131 行 | 正常 |

### 9.3 遗留与待确认

1. **部署时序**：turn1（14:27）与 turn2（15:14）之间，WebHost 是否刚好重启并加载了 `AutoNameAgentHost` 未提交修复？若是，「作用域丢失」只在「运行时在 scope 外创建」时出现；若否，说明还有别的调用路径创建了运行时——需在 `SessionRuntimeManager.CreateRuntime` 增加「创建栈/是否在作用域内」的一次性日志来坐实（P0-1 的诊断行一并覆盖）。
2. **`model` 审计为空**：评审确认是否与 ProviderRouter 链路（`LlmCallAuditChatClient` 的 `_sessionId`/`model` 注入）有关；补齐前不要用 `llm-audit.model` 做档位归因。
3. **方案选型**：A+D（立刻）→ C（迭代内）是否与产品「未发送不落库」的验收口径一致，需在评审确认（A 会多一次 `/session/create` 往返；B 则把它并入 chat 请求）。
4. **方案 B 的 `session` 帧竞态**：若首帧到达前用户刷新/断线，前端只能靠「创建成功后的会话通知/列表」恢复；C 方案天然无此问题。

### 9.4 与既有文档的关系

- `docs/实施设计-运行时Token降本-对标opencode.md`：本文件不重复其方案设计，只提供一次真实长任务的账本与归因，作为其 §10.4 验收基线的补充；本轮提出的 P0-2/P0-3/P1-1/P1-2/P1-3 分别落在其 §8.1/§8.2/§8.4/§7.5 既有条目上。
- `docs/审查报告-WebHost-Token与资源占用.md`（2026-12-03）：其中「会话级审计/预算」相关缺陷在本次会话仍复现（turn1 无 `turn-budget` 行），建议把 §5.5 D 列入其整改项。

---

## 10. 实施状态（2026-12-21 落地）

### 10.1 草稿会话修复（方案 A + D）

| 项 | 方案 | 实现位置 | 行为要点 |
|---|---|---|---|
| A 前端发送前 ensure | chat store 单飞懒创建 | `web/src/stores/chat.ts`（`ensureSessionId` / `ChatBindHooks` / `applyFrame` 的 `session` 帧校正）、`web/src/stores/chats.ts`（`migratePoolKey`）、`web/src/pages/Chat.tsx`（`persistDraft` / `onSessionBound`）、`web/src/lib/router.ts`（`replaceSession`） | 草稿首次发送时才 `POST /session/create`；并发发送共享同一次创建并举出 `binding` 在途状态让后续消息排队；创建后落库草稿期档位/Agent → `rebind` 迁移实例 → 迁移会话池键 → `rememberSession` + `replaceSession`（replace，不新增历史记录）；创建失败保留草稿态与用户气泡可重试。删除 Chat.tsx 中重复的 `creatingDraftSession` glue。 |
| D 服务端防御 | 对话入口拒绝空会话 / 草稿占位标识 | `WebSessionResolver.ResolveAsync(..., allowLatestFallback)`、`WebAgentService.ChatAsync` | `/agent/chat` 传 `allowLatestFallback:false`：空/空白 → 400「缺少会话标识，请先创建会话再发送」；`draft:` 前缀（不区分大小写）→ 400「会话标识无效」；旧的「无会话直发」入口保持原语义。 |

### 10.2 Token 优化（P0 + P1 + P2）

| 编号 | 内容 | 实现位置 | 代码默认 | appsettings |
|---|---|---|---|---|
| P0-1 | 回合作用域不变量：运行循环刷新基础 `ExecutionContext`；作用域缺失写诊断行不再静默 | 框架 `SessionRuntime.UpdateBaseExecutionContext` + `AutoNameAgentHost.EnsureRuntimeStartedAsync`；`TurnBudgetChatClient.WriteScopeGap`（`scope:"missing"` + `reason:"missing-scope"/"missing-state"`） | 默认生效 | — |
| P0-2 | 会话预算不可解析时按未知窗口兜底派生阈值（100 万 → 压缩阈值 85 万 → 触发 51 万，本轮上限仍受 ceiling 12 万约束） | `TokenBudgetOptions.ToolResultUnknownBudgetWindowTokens`、`ToolResultBudgetChatClient.ResolveUnknownBudgetThreshold` | 0（关闭，沿用固定 6 万/3.2 万） | `1000000` |
| P0-3 | 裁剪守卫：先规划后应用；单次至少释放触发线的 `ToolResultTrimMinReleasePercent`%；`ToolResultTrimOldestFirst=false` 时从最新往前清（保留稳定前缀）；裁剪统计回写 `TurnBudgetState.LastTrim` | `TokenBudgetOptions`、`ToolResultBudgetChatClient.Transform`、`TurnBudgetState.ToolTrimStats` | 0% / 最旧优先（旧行为） | `20` / `false` |
| P1-1 | 重复 `Read` 短路：同回合同路径同 offset/limit 且文件指纹未变、锚点结果仍在上文时返回短指针；缓存只登记真实成功读取 | 框架 `IToolInvocationInterceptor` + `LuBanAgentFactory.InvokeToolAsync/NotifyInvoked`；产品 `ReadDedupToolInterceptor` + `AgentHostBuilder` 注册；`TurnBudgetState.ReadCache/LiveToolCallIds` | `ReadDedupEnabled=true`（无回合状态自动放行） | `true` |
| P1-2 | 薄往返抑制：连续 3 次「上一轮只发 1 个工具调用」追加批量调用提示（不升 `InjectedLevel`） | `TurnBudgetOptions.BatchHint*`、`TurnBudgetChatClient.DecideBatchHint/UpdateThinStreak` | 关闭 | `true` / `3` |
| P1-3 | 提醒收敛：每隔 `ReminderRepeatEveryRequests` 次请求重复当前最高级别提醒（注入的提醒不进历史，一次性提醒只影响当次请求） | `TurnBudgetOptions.ReminderRepeatEveryRequests`、`TurnBudgetChatClient.DecideIntervention/LastReminderRequest` | 0（只提醒一次，旧行为） | `5` |
| P2-1 | 审计补全：`llm-audit` 增 `model`（模型级装饰器注入 `provider:model`）、`scope/scopeSource`、`callArgChars`、`thinkingChars`、`trimEvents/trimFreedChars`；`turn-budget-audit` 增 `scope/scopeSource/consecutiveSingleTools` | `LlmCallAuditChatClient`、`TokenBudgetPipeline.Wrap(model:)`、`UserContextRegistry.BuildProviderRouter(decorateModelClient:)`、框架 `LuBanChatClient` | 默认生效 | — |
| P2-2 | 工作记忆清单：长回合（请求数 ≥ 50 或估算输入 ≥ 10 万 token）每次请求末尾附带已读/已改文件与清理状态确定性摘要（不调用模型） | `TurnBudgetOptions.WorkingMemory*`、`TurnBudgetChatClient.DecideWorkingMemoryDigest/BuildWorkingMemoryDigest` | 关闭 | `true` / 50 / 100000 / 200 |
| P2-3 | 思考强度动态降档（实验项，本轮**跳过**） | — | — | — |
| 配置收敛 | `InterventionMode: Soft → Hard`、`HardToolClipEnabled: true`、`HardReadOnlyTools: [Read, Grep, Glob, LS]`（仅 Whitelist 命中用户灰度生效） | `LubanAgentWebHost/appsettings.json` | — | 见左 |

### 10.3 验证

- 构建：`LuBan.AIAgent`、`LubanAgent.Tests`（连带 Core / WebHost）0 错误；前端 `tsc --noEmit` 仅剩既有 `EnvironmentTab.tsx(254,81)` 用户改动错误。
- 单测：相关 130 项全部通过（含新增 `TokenBudgetOptimizationUnitTest` 15 项：未知预算兜底、裁剪守卫、裁剪统计回写、重复 Read 短路、提醒收敛、薄往返提示、工作记忆清单、回合/LLM 审计新字段与缺失诊断、会话解析 400 防御）；全量 1792 通过 / 1 失败，唯一失败为 `I18nCatalogUnitTest` 的 `az.json` 缺 7 条侧边栏状态键（用户未提交的 i18n WIP，与本次无关）。
- 未运行：框架 `LuBan.XTestProject`（还原即报 NU1605 `Microsoft.AspNetCore.SignalR.Client` 11.0.1 → 10.0.11 预存降级错误，与本次无关）。
- 依赖收尾（2026-12-22）：框架已发 NuGet 包，`LubanAgentCore.csproj` 已移除临时 `ProjectReference`（TEMP-LOCAL-VERIFY），四个框架包统一升级为 `2026.12.22.1`；还原后构建 0 错误，相关单测 130/130 通过。