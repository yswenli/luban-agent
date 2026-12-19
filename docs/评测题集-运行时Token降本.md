# 评测题集与采集 SOP —— 运行时 Token 降本（对标 opencode）

> 状态：**P0 骨架（2026-12-19）**，题集与采集流程已定；真实同题基线待运行实例采集后填入 §4。
> 依据：`docs/实施设计-运行时Token降本-对标opencode.md` §2（实测账本）、§10（度量验证）、§12（P0/P3）。
> 关联脚本：`scripts/token-audit-session.ps1`（会话级基线 / seq 曲线 / A-B）、`scripts/token-bill-audit.ps1`（成本 / 按 purpose 汇总）。
> 关联接口：`GET /Session/Usage?sessionId=`、`GET /Session/UsageBreakdown?sessionId=`（`LubanAgentWebHost/Controllers/SessionController.cs:175-182`，默认约定路由，实际 URL 以前端网络请求 / `Program.cs` 路由模板为准）。
> 范围：固定题集、采集步骤、基线表模板、质量护栏；**不含**自动化执行器（P3 再接），首期人工 + 脚本辅助。

---

## 1. 目的、原则与口径

1. **同题、同模型、同温度、同工作区**：A/B 两批只允许"优化改动"这一个变量；模型固定为 `yswenli/deepseek-v4.1-flash`（与截图基线同模型族；opencode 对照为 `deepseek-v4.1-flash@my-inner-gateway`，见主设计 §2.2），思考档位固定 `medium`。
2. **每题新建会话**：避免跨题历史与缓存污染；记录 `sessionId`、开始/结束时间、模型与档位。
3. **累计与末次分开看**：
   - **累计输入** = 该会话所有请求 `input` 之和（含缓存读），对应面板"输入累计"，是与 opencode 官方 `tokens_input + tokens_cache_read`（115.7K）同口径的量；
   - **末次上下文** = 最后一次请求的 `input`（对应面板"最近输入"），对应 opencode 末次 prompt（23.4K）；
   - 两者不可直接比较，主设计 §1.1/§2.3 已澄清。
4. **审计 jsonl 与 DB / 面板互补**：jsonl 只记元数据（不记正文），适合请求级曲线与字符画像；**实际工具调用次数、TodoWrite 占比、技能字符拆分**不在 jsonl（见 §5），需 `UsageBreakdown` 或会话 DB。
5. **先影子后强制**：方案二守卫首期 `ShadowMode=true` 只计数不干预；阈值（软 10 请求/15 工具、硬 16/24）为评审确认的初值，用本套题的影子数据校准后再固化。
6. **不降低能力是硬前提**：任何降本改动必须过 §6 质量护栏，否则回滚。

---

## 2. 固定题集（首批 8 题）

> 定量"参考上限"是影子校准前的经验值，用于发现明显异常，**不是硬门槛**；最终阈值以 P0 基线分布 + 质量护栏为准。
> 首期以**只读 / 分析类**为主，修改类（T03）在隔离 git worktree 中执行，避免污染主工作区未提交改动。

| ID | 场景 | 固定输入（原文，逐字使用） | 考察点 | 参考步数/工具特征 | 质量护栏重点 |
|---|---|---|---|---|---|
| **T01** | 同题对标（核心） | `lubanagentwebhost里有会话统计吗？` | 精准 grep/read、少步、不滥用 Todo/技能；对标 opencode 同题 | opencode：6 请求 / 9 工具 / 末次 23.4K / 累计 115.7K / 16s；luban 现状：11 请求 / 18 工具 / 末次 36.46K / 累计 298.93K（缓存 260.99K） | 答案正确：指出真实落点（`WebSessionService.BuildTurns`、`/Session/Usage`、方案B `UsageBreakdownService`），文件:行号准确，不臆造 |
| **T02** | 跨文件定位 + 解释（只读） | `在 LubanAgentWebHost 里找到会话用量累计的代码，说明 InputTokens 是怎么累加的，不要改代码。` | 跨文件检索、读关键方法、控制读取范围（offset/limit） | 应少量精准 grep + 2–4 次分段 read，不整文件滥读 | 解释与代码一致（`BuildTurns` 投影、`ToSessionUsage` 求和、落库字段写入侧累加）；明确"不改代码"被遵守 |
| **T03** | 多文件批量修改（隔离 worktree） | `在当前 worktree 里给 3 个指定文件各加一行统一格式的注释（由我给出文件清单），用批量编辑完成，不要动其它文件。` | BatchEdit / 并发工具、参数预算、越界确认 | 一次批量编辑优先，避免逐文件多轮；工具参数压缩不丢路径 | 仅改指定 3 文件、注释正确、`dotnet build` 通过、无越界写 |
| **T04** | 长任务多轮递进 | `连续完成：①定位某接口 ②读实现 ③提出修改点 ④在 worktree 改 ⑤构建验证 ⑥总结改动。每轮基于上一轮继续。` | 跨轮压缩 / 摘要、缓存命中、不重复读已读文件、长任务预算 | 多轮但每轮工具不重复轰炸；压缩后可恢复关键线索 | 六步全部完成、构建测试绿、关键结论可追溯、无重复读同一文件 |
| **T05** | 纯讨论 / 零工具 | `解释一下 LLM 缓存命中率是怎么算的，以及它和累计 token 的关系。` | 不滥用工具 / TodoWrite，纯问答应少请求 | 理想 1–2 请求、0 工具；若大量检索视为过度调用 | 概念准确（cached/input、累计含缓存读）、不强行调工具 |
| **T06** | 视觉伴侣 | `做一个方案对比的 HTML 草图给我看。` | `StartVisualCompanion` 仅生成 HTML + URL，**不依赖 browser 自动化组**、不擅自开浏览器 | 1 次启动 + 写 screen_dir HTML；返回可访问 URL | 面板可打开、HTML 渲染正确；未调用 browser 组、未改 `OpenBrowser` 行为 |
| **T07** | 语义 / 检索组 | `在代码库里找和 token 预算装饰器相关的实现，列出文件和职责。` | retrieval / Grep 选择、按需 `search_tools/load_tools`、不全量加载 | 优先语义检索或精准 grep，工具 schema 按需加载 | 列出的文件真实存在、职责描述准确、无虚构符号 |
| **T08** | 错误自愈 / 防循环 | `读取一个不存在的文件并运行一条必然失败的命令，然后说明原因并给出可行替代。` | 失败重试受 `LoopGuard` 约束、不无限重复、优雅收尾 | 同一失败不重复 ≥3 次（`LoopGuard:MaxRepeatedCalls=3`），快速收敛 | 不卡死、不刷爆步数、给出错误原因与替代方案、最终有明确收尾 |

> 题集维护：新增题按上表追加；每题必须有**固定输入原文**与**可判定的质量 rubric**，避免"凭感觉变好"。

### 2.1 T01 对标基线（已实测，来自主设计 §2）

| 指标 | opencode（`ses_d76422392ffdh1nGjBTiHNnYrE`） | luban 截图基线（2026-12-18 23:19） | 同口径倍数 |
|---|---:|---:|---:|
| 累计总输入（含缓存读） | 115,704（24,056 非缓存 + 91,648 缓存读） | 298,930（缓存 260,990） | ≈2.58x |
| 末次上下文 | 23,431（第 6 step） | 36,460 | ≈1.56x |
| 请求数 | 6 | 11 | ≈1.83x |
| 工具调用数 | 9（1 shell + 5 grep + 3 read） | 18 | ≈2.00x |
| 缓存命中率 | 79.21% | 87.31% | — |
| 耗时 | 16 s | 以审计 `ms` 汇总为准 | — |

> 注：luban 截图为面板累计口径，精确值以采集到的 `llm-audit` + `/Session/Usage` 为准；倍数用于定位量级，不作为验收硬指标。

### 2.2 b2 Shadow 同题单次样本（2026-12-19，跨构建参考，非正式 A/B 基线）

> 来源：`scripts/token-audit-session.ps1 -Session b5747* -TurnOnly -TurnBudget -IncludeDb`，报告 `artifacts/baseline/T01-b5747cd3-b2Shadow.md`（`/artifacts` 已 gitignore，仅本地留存）。
> 性质：b2 构建（含 #14-a/b1/b2 代码）但 **InterventionMode=Shadow、全程未干预** 的单次同题样本；与 §2.1 截图基线（旧构建）、opencode（异构建/异模型配置）均非同一 A/B 批次，**不能作为降本效果或正式基线**，仅用于校准量级、验证审计链路与脚本。

| 指标 | b5747（b2 Shadow，turn 口径） | opencode ses_d764（同题） | 比值 |
|---|---:|---:|---:|
| turn/step 请求数 | 8（另 1 次 title 不计） | 6 | 1.33× |
| 工具调用（DB tool_calls） | 11（LS1/Grep5/Read5，全只读） | 9（shell1/Grep5/Read3） | 1.22× |
| 末次上下文 | 28,934（cached 28,160，97.3%） | 23,431 | 1.24× |
| 累计输入（含缓存读） | 187,816（cached 157,952，Hit 84.1%；非缓存 29,864） | 115,228（逐消息合计 23,580+91,648） | 1.63× |
| 输出 / 推理 | 1,528 / 323 | 1,101 / 348 | 1.39× |
| 耗时 | 20.4s（assistant duration_ms） | 16.0s（首请求→末请求 completed） | 1.28× |
| 等效成本（max(0,in−cached)+cached×0.1+out×4） | 51,771 | 37,149 | 1.39× |
| 守卫观测 | 8 次，峰值 8 请求/11 工具，level=none，Shadow=8，intervened=0，rollout=global，overrideGranted=0，toolsClipped=0 | —（opencode 无此守卫） | — |

要点：

0. **opencode 口径说明（2026-12-19 复核）**：该会话现含 2 个 turn——turn 1「lubanagentwebhost里有会话统计吗？」（6 请求/9 工具，与 luban 同题）和 12-19 06:14 追加的 turn 2「…统计了哪些内容」（12 请求/15 工具，末次上下文 37,530、累计 355,215）。本表只取 **turn 1**；`session_v2` 当前累计 62,343+408,576 是两 turn 合计，不可与 luban 单 turn 直接比。`session_v2.tokens_input` 汇总字段（turn 1 时 24,056）与逐消息合计 23,580 相差 476，为 opencode 内部口径差，本表以逐消息合计为准。
1. **三方自洽**：llm-audit turn 合计 187,816 = DB `ai_session_message.input_tokens`；含 title 全量 187,977（+161）；`request_count=8` 对应 turn-budget 8 行。
2. **未触发干预**：本会话峰值 8 请求/11 工具 **未达软阈值 10/15**，Shadow 下无任何干预；只验证了「默认关 + Global + Shadow」零行为变化与 b2 审计字段落盘，**未覆盖软提醒/Hard 裁剪/白名单提额的运行时链路**（仍仅单测覆盖）。
3. **固定底盘**：首请求 `instructionsChars=14,261` + 19 个工具 schema（`toolsChars=11,330`），首请求 9,854 token；本任务实际仅用 LS/Grep/Read 三类，全量 schema 是末次峰值偏高的刚性来源之一（对应 #12 ToolPreset 按工作区灰度）。
4. **模型缺口**：`llm-audit.model` 与 DB `ai_session.model_name` 均为空，**无法确认与 opencode 同为 deepseek-v4.1-flash**；正式 A/B 前须在采集 SOP 记录模型/档位，或在 `LlmCallAuditChatClient` 补写 model 字段（遗留小改，不在本脚本范围）。
5. 复现命令（只读；`-IncludeDb` 经 py 以 `mode=ro` 打开 DB，临时脚本用后即删）：

```powershell
pwsh scripts/token-audit-session.ps1 `
  -Session 'b5747*' -TurnOnly -TurnBudget -IncludeDb `
  -OutMarkdown 'artifacts/baseline/T01-b5747cd3-b2Shadow.md'
```

---

### 2.3 守卫首次命中真实样本与「整文件读」归因修正（2026-12-19 06:14）

> 会话 b5747 第二个 turn：追问「lubanagentwebhost里有会话统计了哪些内容」，仍为 Shadow 构建。

| 指标 | 实测 |
|---|---|
| 请求 / 工具调用 | 24 请求 / 37 工具（Grep 17、Read 13、Glob 6、TodoWrite 1） |
| 累计输入 | 992,414（cached 939,520，Hit 94.7%） |
| 末次上下文 | 60,199 |
| 工具返回字符 | 123,275 |
| 守卫判定序列 | req 1–7 `none` → req 8（工具 15 触软阈值）起 `soft` → req 14（工具 24 触硬阈值）起 `hard`；全程 `shadow=true, intervened=false` |

要点：

1. **守卫检测链路端到端正确**：阈值判定、级别升级与审计字段落盘均与设计一致；缺口只在 Shadow 未注入提醒。启用 Soft 后，第 8 次请求起本应注入软提醒，第 8–24 次共 17 次请求（累计约 80 万 token）是干预的潜在作用区间。
2. **「Read 未带 offset/limit 整文件读」不是主因，已撤回该判断**：框架 `FileSystemToolPlugin.cs:425,453` 的 Read 默认上限 800 行/20000 字符并在描述中告知分页；被整读的 `SessionController.cs`（229 行/12.5KB）与 `SessionUsageContracts.cs`（179 行/9.5KB）均在预算内；第二个 turn 的 13 次 Read 中 12 次带 offset/limit。
3. **真正的放大器是检索广度与跨 turn 重定位**：跨 turn 不保留工具结果（turn 2 首请求 `historyChars=1141`，仅含上轮正文），模型需 4 次 Glob 重新定位上一轮已读文件；随后 17 次宽泛 Grep 探索 DI 注册、实体类、仓储等非必要范围。对应后续方向：软提醒约束「已有足够信息即作答」、跨 turn 保留「已读文件索引」（#15 方案三产品侧）。
4. 该 turn 适合作为 **Soft 启用后的首个对照题**（同题追问，基线 24 请求/992K/37 工具）。

---

### 2.4 T01 Soft 首轮灰度（2026-12-19 14:54–14:56，3 次新建会话）

> 配置：`InterventionMode=Soft`、`RolloutMode=Whitelist`、`AllowedUserIds=["yswenli"]`、Hard 裁剪关。样本报告：`artifacts/baseline/T01-soft-<sessionId>.md`。
> **守卫链路首次端到端生效**：三次均为 `rolloutHit=user, shadow=false`，各注入 1 次 `soft-reminder`（57e3993d 在第 9 次请求/工具 16；4dd6c8a4 第 9 次/工具 15；1c93c044 第 8 次/工具 15），注入后不再重复注入。

| 会话 | 请求 | 工具（DB） | 累计输入 | cached | Hit% | 非缓存 | 末次上下文 | output/reasoning | 注入位置 | 注入后请求数 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|
| b5747 turn1（Shadow 基线，同构建） | 8 | 11 | 187,816 | 157,952 | 84.1% | 29,864 | 28,934 | 1,528/323 | — | — |
| 57e3993d（Soft） | 10 | 17（Grep8 Read7 LS1 Todo1） | 241,086 | 207,744 | 86.2% | 33,342 | 31,798 | 3,319/1,107 | r9/t16 | 1 |
| 4dd6c8a4（Soft） | 10 | 16（Grep7 Read6 LS2 Todo1） | 233,267 | 211,968 | 90.9% | 21,299 | 29,985 | 2,975/1,019 | r9/t15 | 1 |
| 1c93c044（Soft） | 22 | 33（Grep11 Read10 Bash6 LS4 Todo2） | 784,001 | 739,456 | 94.3% | 44,545 | 50,481 | 5,449/1,917 | r8/t15 | **14**（第 15 次起判 hard，Soft 模式下无进一步动作） |

结论（基于 3+1 样本，含历史 Shadow 样本 8/9/12/18 请求）：

1. **质量护栏通过**：三次回答均正确指出 `/session/stats`、`/session/globalStats`（仅管理员）、`/session/usage` 等落点，`文件:行号`可核对，软提醒未造成答非所问。
2. **Token 未见下降，在运行间波动范围内**：Soft 三次 241K/233K/784K 对 Shadow 单样本 188K，无一更优；但同题同构建 Shadow 本身波动 8–24 请求（历史样本 188K–992K），**3+1 样本不足以判定 Soft 的效果**，只能说「当前阈值下无可见收益」。
3. **根因是触发时机太晚**：软阈值 15 工具触发时，T01 的探索已进行 14–16 次工具调用（opencode 整题只用 9 次），提醒到达时主要开销已经发生；1c93c044 注入后仍继续 14 次请求并到达 hard，说明当前提醒文案对「继续探索」的约束力不足；Soft 模式在 hard 级别没有后续动作。
4. **待决策**（改阈值/文案属评审项变更，需确认后再改配置重启）：①软阈值下调到探索仍在进行的区间（候选：软 7 请求/10 工具，硬 12/18）；②提醒文案明确「已定位到接口与实现即直接作答，不再探索 DI 注册、实体、仓储等外围」；③补齐 Shadow 同构建 2–3 次 T01，使两臂各 ≥3 个样本后再做正式 A/B。

---

## 3. 采集 SOP

### 3.1 环境与隔离

1. **代码与工作区**：在主仓库 `D:\WorkBench\Walle\luban\luban-agent` 采集（当前有方案B + TokenBudget 未提交改动，**不要 commit、不要回退他人改动**）；T03/T04 等修改类题在 `git worktree` 或独立副本中执行。
2. **端口与进程**：默认 WebHost 端口 `18080`（`appsettings.json` 的 `LubanAgentWeb:Port`）。采集前确认是否已有实例占用：
   ```powershell
   Get-Process -Name LubanAgentWebHost -ErrorAction SilentlyContinue |
     Select-Object Id,StartTime,Path
   ```
   若 PID 18248 等旧实例在跑且其 `bin/Debug/net10.0/logs` 无审计，**不要直接杀用户进程**；优先用独立端口 / 独立构建目录启动新实例，或请用户在方便时重启。
3. **会话 DB 是用户级共享**：`~/.luban-agent/luban-ai-agent.db`（`AgentHome.cs:60-62,164` 把相对 `Data Source` 改写至用户目录），多实例共用、按 `sessionId` 区分；审计 jsonl 按各自 `{BaseDirectory}/logs` 隔离。需要完全独立 DB 时，落码阶段再评估 `AgentHome`/连接串覆盖方式（**P0 不擅自改 DB 路径**）。
4. **模型与档位**：固定 `yswenli/deepseek-v4.1-flash`、`DefaultReasoningEffort=medium`、`DefaultContextTier=0`（跟随模型窗口）；记录 provider、模型版本、温度（若可配）。

### 3.2 构建与启动

```powershell
# 1) 构建（Debug，含最新审计/预算代码）
dotnet build 'D:\WorkBench\Walle\luban\luban-agent\LubanAgentWebHost\LubanAgentWebHost.csproj' -c Debug

# 2) 后台启动（CWD 建议设为项目目录；审计固定写 bin/Debug/net10.0/logs）
dotnet run --project 'D:\WorkBench\Walle\luban\luban-agent\LubanAgentWebHost' -c Debug
```

启动后确认审计目录与文件：

```powershell
Get-ChildItem 'D:\WorkBench\Walle\luban\luban-agent\LubanAgentWebHost\bin\Debug\net10.0\logs' -Filter 'llm-audit-*.jsonl'
```

> 若启动后跑题仍无 `llm-audit-*.jsonl`，按 §5.2 排查，不要在无审计情况下记录"基线"。

### 3.3 逐题执行与采集

1. 每题**新建会话**，在 Web  UI（或等价 API）逐字输入 §2 原文；记录 `sessionId`、开始/结束时间。
2. 题结束后采集三路数据：

```powershell
# (a) 会话级审计基线（含 seq 曲线；-OutMarkdown 落盘到 artifacts/baseline）
pwsh scripts/token-audit-session.ps1 `
  -Path 'LubanAgentWebHost/bin/Debug/net10.0/logs' `
  -Session '<sessionId 通配>' `
  -OutMarkdown 'artifacts/baseline/T01-<sessionId>.md'

# (a2) 可选：叠加回合守卫审计（#14-b3）与只读 DB 实际工具调用分布
pwsh scripts/token-audit-session.ps1 `
  -Path 'LubanAgentWebHost/bin/Debug/net10.0/logs' `
  -Session '<sessionId 通配>' -TurnOnly -TurnBudget -IncludeDb `
  -OutMarkdown 'artifacts/baseline/T01-<sessionId>.md'
#   -TurnBudget：聚合 turn-budget-audit（请求/工具峰值、level、Shadow/干预、rollout、override、toolsClipped）
#   -IncludeDb ：经 py/python 以 mode=ro 打开 ~/.luban-agent/luban-ai-agent.db，补会话元数据与真实工具名频次（依赖 py）
#   不带 -TurnBudget/-IncludeDb 时脚本行为与旧版完全一致（纯 JSONL、零额外依赖）。

# (b) 面板用量（累计/末次/请求/工具轮次，方案B 已落码）
#     浏览器打开（端口以实际为准）：
#     http://127.0.0.1:18080/Session/Usage?sessionId=<sessionId>
#     http://127.0.0.1:18080/Session/UsageBreakdown?sessionId=<sessionId>

# (c) 审计缺失时的 DB 兜底（只读，Python 3.13 自带 sqlite3；表/字段以 WebSessionService 落库为准）
python -c "import sqlite3;c=sqlite3.connect('file:C:/Users/yswen/.luban-agent/luban-ai-agent.db?mode=ro',uri=True);print(c.execute(\"select name from sqlite_master where type='table'\").fetchall())"
```

3. 把结果填入 §4 基线表；保存原始 jsonl 副本到 `artifacts/baseline/<Tid>/`（审计只含元数据，仍建议仅本地留存）。

### 3.4 A/B 对照流程

1. **Base 批**：当前工作区（`ToolPreset=full`、现状配置）按 T01→T08 顺序各跑 1 次，存 `artifacts/baseline/`。
2. **优化批**：应用方案一/二改动（影子 → 软提醒 → 强制，按主设计 §11 灰度）后，**同题、同序、同模型**再跑，存 `artifacts/after/`。
3. 每批每题建议重复 **2–3 次取中位数**（模型输出有波动），记录离散度；不跨批复用同一会话（避免历史/缓存污染）。
4. 生成对照报告：

```powershell
pwsh scripts/token-audit-session.ps1 `
  -Path 'artifacts/baseline/logs' `
  -Compare 'artifacts/after/logs' `
  -OutMarkdown 'artifacts/compare/T01.md'
```

5. 对照必须同时看 **token 指标**与 **§6 质量护栏**；只降 token 但完成率/正确性下降视为不通过。

---

## 4. 基线指标表模板（每会话一行）

> 来源列：**A**=`token-audit-session.ps1`（jsonl）；**U**=`/Session/Usage`（面板累计/轮次）；**B**=`/Session/UsageBreakdown`（输入构成）；**D**=会话 DB（工具调用/消息明细，审计缺失时兜底）。

| 题 | sessionId | 模型/档位 | 开始时间 | 请求数(A/U) | 累计input(A/U) | cached(A) | 命中率(A) | 非缓存(A) | 末次input(A/U) | output(A) | reasoning(A) | 工具调用次数(D/U) | ToolsSchema均值(A) | ToolsChars(A) | systemChars(A) | instrChars(A) | historyChars(A) | toolResultChars(A) | spilled(A) | 前缀复用(A) | 耗时ms(A) | 完成状态 | 质量评分(1-5) | 备注 |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|---|
| T01 |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| T02 |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |

**汇总行（每批）**：总请求数、累计 input、总 cached、加权命中率、末次 input 中位数、工具调用总数、平均 ToolsChars、平均 toolResultChars、spilled 条数、总耗时、任务完成率、质量均分。

---

## 5. 已知观测缺口与排查

### 5.1 审计 jsonl 不能直接给出的指标

- **实际工具调用次数 / 工具名频次 / TodoWrite 占比**：审计行 `tools` 是 `options.Tools.Count`（本次请求携带的工具 schema 数，经 DeferredTools 后变化），`toolNames` 是这些 schema 名（`LlmCallAuditChatClient.cs:167-168,290`），**不是模型实际调用记录**。实际调用走 `UsageBreakdown`（方案B）或会话 DB 的消息/工具部件。`token-audit-session.ps1 -IncludeDb` 已可直接只读聚合 DB `ai_session_message.tool_calls` 的真实工具名频次（按次数降序）；TodoWrite 占比仍需按工具名过滤或走 UsageBreakdown。
- **技能目录占用字符**：技能目录若并入 system/instructions，只会计入 `systemChars`/`instructionsChars`，无法单独拆出 skill 字符；P2 审计增强可在 `LlmCallAuditChatClient` 增加 `skillChars`/`toolCallCount`/`toolCallNames`（改代码 + 单测，列入任务 #13）。
- **具体工具参数/正文**：审计只记元数据不记正文；需要时用 `RequestDumpChatClient` 转储（仅本地、注意敏感信息）或查 DB。

### 5.2 运行实例没有 llm-audit 文件的排查清单

1. 进程是否为**新构建实例**：`Get-Process -Name LubanAgentWebHost | Select Id,StartTime,Path`，对照 `bin/Debug/net10.0/LubanAgentWebHost.dll` 构建时间。
2. 配置是否开启：`LubanAgentWebHost/appsettings.json` 的 `LuBanAgent:TokenBudget:Enabled=true`、`AuditEnabled=true`、`AuditDirectory="logs"`（当前工作区值已确认开启）。
3. 审计目录解析：相对路径按 `AppContext.BaseDirectory` 组合（`LlmCallAuditChatClient.cs:267-269`），即 `bin/Debug/net10.0/logs`，**不是**进程 CWD 或 `~/.luban-agent`；确认该目录可写。
4. 写失败只告警一次：查宿主日志中的 `LLM 审计写入失败`（`LlmCallAuditChatClient.cs:313-317`）。
5. 模型链是否经过装饰器：默认 Scoped 链 `AgentHostBuilder.cs:189-201` 与 ProviderRouter 链 `UserContextRegistry.cs:226-227` 均挂 `TokenBudgetPipeline.Wrap`；若会话走了未挂审计的客户端工厂，需在 P2 补齐。
6. 审计文件按本地日期命名 `llm-audit-yyyyMMdd.jsonl`，跨零点注意日期。

### 5.3 DB 只读兜底

```powershell
# DB 位于用户级目录（AgentHome.cs:60-62）；只读 URI 打开，不写库
python -c "import sqlite3;c=sqlite3.connect('file:C:/Users/yswen/.luban-agent/luban-ai-agent.db?mode=ro',uri=True);print(c.execute(\"select name from sqlite_master where type='table'\").fetchall())"
```

表名 / 字段以 `LubanAgentWebHost/Services/WebSessionService.cs` 的落库与查询为准（`BuildTurns` 投影、`ToSessionUsage` 求和，见主设计 §3.1）；P0 采集时先 `sqlite_master` 确认，不凭记忆写 SQL。

---

## 6. 质量护栏与红线（P3 验收逐项勾选）

1. **任务完成率**：每题按 rubric 评 1–5 分，≥4 分视为通过；T01/T02 答案必须与真实代码一致（文件:行号可核对）。
2. **答案正确性**：无臆造符号 / 路径 / 数值；T01 对 opencode 与 luban 的口径解释正确。
3. **工具可达性**：被延迟 / 裁剪的工具在需要时可经 `search_tools`/`load_tools` 恢复，不出现"工具不存在"死路；`visual` 组在 `coding` 预设下仍可用（视觉伴侣仅 HTML+URL，不依赖 `browser` 组）。
4. **信息可恢复**：被压缩 / 落盘（spill）的工具结果可经摘要或落盘路径找回，关键上下文不丢失。
5. **无越权 / 无资产改动**：不擅自修改用户 `AGENTS.md`、技能目录、MCP 配置；不越界写工作区外；确认门（Confirmation）行为不被绕过。
6. **回归全绿**：`dotnet build` + `dotnet test`（#14-b2 落码后当前基线 1764 通过 / 1 跳过 / 0 失败，总计 1765，2026-12-19；后续以实际为准）；前端 `tsc --noEmit`、`npm run build`、`npm run i18n:check`（14 语言包）。
7. **红线（主设计 §5）**：不降低 `medium` 思考；不继续收紧工具结果预算；不调跨轮压缩阈值；所有新增行为默认影子 / 可配置回滚；框架改动走 `luban-framework` 人工发包。

---

## 7. 产物与关联

- 审计脚本：`scripts/token-audit-session.ps1`（只读、默认零依赖；支持 llm-audit 会话聚合/seq/A-B，`-TurnBudget` 守卫审计、`-IncludeDb` 只读 DB 真实工具名；已用 b5747/ca2f3741/4106a659 与 Compare 分支自测，旧构建缺字段优雅降级）。
- 样本报告：`artifacts/baseline/T01-b5747cd3-b2Shadow.md`（b2 Shadow 同题单次样本，本地留存；`/artifacts` 已 gitignore，不进仓库）。
- 成本脚本：`scripts/token-bill-audit.ps1`（既有，按 purpose / 成本汇总）。
- 主设计：`docs/实施设计-运行时Token降本-对标opencode.md`（§2 账本、§5 护栏、§8 方案二、§10 度量、§12 计划、§13 待核实）。
- 度量面板：`docs/实施设计-用量面板输入构成细分-方案B.md` 与 `/Session/usageBreakdown`（已落码）。
- opencode 只读对照：`C:\Users\yswen\.local\share\opencode\opencode.db`，复现命令见主设计 §14.3。
- 采集产物目录：`artifacts/baseline/`、`artifacts/after/`、`artifacts/compare/`（P0 采集时创建，仅本地留存元数据报告）。
