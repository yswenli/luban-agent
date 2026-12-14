# WebHost Token 账单优化设计

- 状态：草案（待 builder check / 人工审批）
- 日期：2026-12-14
- 范围：`luban-agent/LubanAgentCore`、`luban-agent/LubanAgentWebHost`、`luban-agent/LubanAgent.Tests`
- 依据：2026-12-10 WebHost LLM 审计日志、`~/.luban-agent/luban-ai-agent.db` 会话用量、OpenCode v2 的 `session/compaction.ts` / `model-request.ts` / `runner/llm.ts` / `tool-output.ts` / `usage.ts`
- 相关既有文档：`luban-agent/docs/审查报告-WebHost-Token与资源占用.md`（2026-12-03；其中 T1/T2/T3/P1/P2/P4/M1/M3/M4 已修复）

---

## 一、问题与证据

### 1.1 结论

本次优化的目标不是“把原始 input 数字降下来”，而是**降低实际账单**：未缓存输入、输出/思考、以及因工具结果放大导致的额外往返。

2026-12-10 审计的原始数字：

| 指标 | 数值 |
|---|---:|
| LLM 请求数 | 556 |
| 输入累计 | 17,777,943 |
| 其中缓存命中 | 15,398,784（86.6%） |
| 未缓存输入 | 2,379,159 |
| 输出 | 369,008 |
| 思考（reasoning） | 214,943 |
| provider total | 18,146,951 |

按缓存读 0.1x、输出 4x 粗略折算，账单权重约为：

- 未缓存输入：2.38M（约 44%）
- 缓存输入：1.54M（约 29%）
- 输出（含思考）：1.48M（约 27%）

因此，**单纯看 1777 万 input 会高估成本；但未缓存输入和输出仍占账单大头**，两者都受工具循环次数与上下文清理影响。

### 1.2 直接放大点

1. **单轮工具结果过大**
   - 06216 会话 13:13:37 单次请求 `toolResultChars=227,848`，随后 10 次往返持续重发 90k–112k input。
   - 当前策略：单条最多 24k 字符、当前轮保护 12 条、总量 60k 触发清理、<2k 永不清理（`LubanAgentCore/Infrastructure/ToolResultBudgetChatClient.cs`、`Configuration/TokenBudgetOptions.cs`）。
   - 保护规则让 60k 触发线失效：12 × 24k = 288k 字符的理论上限。

2. **并发工具结果错配/重复**
   - 06216 两轮模型回复明确记录：“读取工具在并发调用时返回了错乱的合并内容”“两次并发 Grep 返回的是同一份结果”，随后改为逐个读取。
   - 13:14 单轮 13 次请求、105.8 万 input；13:36–13:41 一段 45 次调用、197 万 input 未落库。
   - `LubanAgent:ConcurrentToolInvocation=true`（WebHost appsettings）；`ToolConcurrencyGate` 只做文件类工具串行，不保证并发结果与 callId 配对。

3. **思考默认档位偏高**
   - `TokenBudgetOptions.DefaultReasoningEffort` 默认 `"medium"`；该模型内置档案注明 medium 会被归一为 high。
   - 本次 reasoning 21.5 万，占输出 58%。

4. **计费不可见**
   - 中止回合无 assistant 正文时，`AgentRunHandle.PersistInterruptedAsync` 直接 return，用量不落库；
   - 压缩、自动命名的成本没有单独计；
   - 审计 `model` 为空、`systemChars` 为 0，无法按模型/固定前缀拆分。

### 1.3 与 OpenCode v2 的关键差异

| 维度 | Luban 现状 | OpenCode v2 | 对本设计的含义 |
|---|---|---|---|
| 工具结果 | 24k 字符内联 + 当前轮 12 条保护 | 内联 50 KiB / 2000 行，超出全文落盘并返回路径 | 用“落盘 + 路径”替代“整条保护”，让清理不再逼模型重跑工具 |
| 回合内检查 | 仅回合起跑前预检 | 每个 step 前检查 `compaction.compact(auto)` | 本次先不做完整 per-step 压缩；先把单条结果和当前轮总量压住 |
| 摘要输入 | 重新拼缩小历史 | 原前缀 + 摘要 prompt，复用缓存 | 本次不改；压缩不是本次主因 |
| 输出预算 | 未按剩余窗口设置 `maxTokens` | `context - measured - estimated×1.15` 拟合 | 本次可选加输出上限，优先级低于工具结果 |
| 用量 | 按 assistant 消息落库 | 每次调用即记账，含缓存读/写、成本、压缩 | 本次只补“账单可验证”的最小观测，不重建计费系统 |
| 思考 | 全局默认 medium | 按模型/agent 配置 | 本次将 WebHost 默认降为 low，保留会话覆盖 |
| 并发工具 | 现场出现结果错配 | 工具结果按 tool part/id 存消息 | 本次先关闭 WebHost 并发，修复另立框架问题 |

---

## 二、目标与非目标

### 2.1 目标

1. 在不牺牲工具可用性的前提下，把单轮上下文峰值从 100k+ 压到 60k 以下。
2. 把“工具结果放大 + 并发重读 + 默认高思考”造成的账单打到 **−25% ~ −35%**（以同量级任务复测，不承诺绝对值）。
3. 让账单可验证：审计能区分未缓存输入、缓存输入、输出、思考；中止回合的消耗不再丢失。
4. 所有变更可单独关闭/回退，不改变工具确认、安全边界和会话数据格式。

### 2.2 非目标

- 不重写 `ContextCompactor` 的摘要算法、不引入后台预计算、不做 per-step 全量压缩（这些属于路线 B，本次不做）。
- 不改 MCP 加载策略、不改 Skill 加载机制、不改压缩阈值。
- 不改框架 `LuBan.AIAgent` 的公共接口，不发框架包；本次只改产品侧 `LubanAgentCore` / WebHost 配置 / 测试。
- 不引入新的数据库表；账单验证以现有审计 JSONL + 一个本地统计脚本为准。

### 2.3 反目标

- 不能因为截断/落盘导致工具结果“看起来成功、实际丢字段”（尤其 `isSuccess` / `message`）。
- 不能把工具输出写到工作区外导致 `Read` 无法补读。
- 不能默认把所有用户的思考关掉；必须保留会话级覆盖。
- 不能为了省 token 把并发工具变成永久串行而不评估 Task 子代理延迟。

---

## 三、约束

1. **仓库边界**：`luban-agent` 是独立 git 仓库；根目录不是 git 仓库。设计文档落在 `luban-agent/docs/superpowers/specs/`。
2. **依赖形态**：`LubanAgentCore` 当前走 `PackageReference`（以 csproj 为准）；本设计不要求改框架源码，因此不需要临时 `ProjectReference`，也不发框架包。
3. **路径安全**：工具结果落盘必须落在 `ISessionContext.ResolveTempDirectory()` 下（默认 `<EffectiveRoot>/.luban-agent/temp`），保证 `Read` 的 `IsWithinEffectiveRoot` 放行；不得写到用户目录或工作区外。
4. **凭据**：工具输出可能含敏感信息；落盘文件继承会话临时目录的权限与清理策略，不写日志、不写审计正文。
5. **测试**：`LubanAgent.Tests` 为 MSTest；改到 `LubanAgentCore` 的预算/工具路径必须跑该工程。
6. **不破坏 CLI/Codex**：`ToolResultBudgetChatClient` 由三端共用；落盘逻辑必须在没有 WebHost 的宿主上也能退化工作（无会话上下文时回退到不落盘/仅截断）。

---

## 四、方案比选

### 方案 A：账单优先的止血包（选定）

- 工具结果：超限全文落盘 + 内联头尾 + 返回路径；当前轮总量硬上限。
- 并发：WebHost 默认关闭 `ConcurrentToolInvocation`，先消除重读；框架侧配对问题另立。
- 思考：WebHost 默认 `low`，会话可覆盖。
- 观测：审计补 `model`、`instructionsChars`、`loadedTools`，并加一个账单折算脚本；中止回合用审计补算，不新建表。

**优点**：直接作用于本次 18M 的最大放大点；产品侧可完成，不发框架包；每一项可单独回退。
**代价**：模型偶尔要多一次 `Read` 补读；关闭并发会牺牲 Task 子代理并行；思考降档可能影响复杂任务首轮质量。

### 方案 B：对齐 OpenCode 的完整上下文管线

在 A 之上增加每步检查、后台预计算、摘要缓存复用、输出预算、按调用记账。
**优点**：长会话、大窗口收益更大。
**代价**：跨框架/产品，3–4 周；本次 112k/255k 数据里压缩不触发，对当前账单帮助有限。

### 方案 C：只做可观测性

补按调用记账、成本、面板。
**优点**：风险最低。
**代价**：不直接降账单；没有 A 的落盘/预算，账单仍会被工具结果放大。

### 决策

选 **A**。理由：本次账单的主要可控项是工具结果放大、并发重读、默认高思考；B 的压缩能力在当前数据中不会触发，C 只解决“看见”不解决“降下来”。A 完成后，如果长会话成为主要场景，再以独立项目评估 B。

---

## 五、设计

### 5.1 总体数据流

```
工具执行结果
  → ToolResultBudgetChatClient（每次 LLM 请求前）
      1) 单条超阈值：全文写 ToolResultSpillStore，消息内只留头尾 + 路径
      2) 当前轮总量超上限：把最早的当前轮结果替换为 1k 预览 + 路径
      3) 旧轮结果：替换为占位符/路径（不再整条保护）
  → 审计（记录 input/cached/output/reasoning、model、instructionsChars、loadedTools）
  → 模型
```

设计原则：**完整结果只存一份（磁盘），上下文里只放“足够判断 + 可补读的路径”**。这样清理旧结果不会让模型重跑工具，也不会丢事实。

### 5.2 组件与职责

#### 5.2.1 `ToolResultSpillStore`（新增，`LubanAgentCore/Infrastructure`）

职责：把工具结果正文写到会话临时目录，返回可读路径；负责幂等、命名、清理。

- 根目录：`ISessionContext.ResolveTempDirectory()`，子目录 `tool-output/<yyyyMMdd>/`。
- 文件名：优先 `<sanitized callId>.txt`；无 callId 时用 `SHA256(内容)前12位 + 时间戳`。
- 幂等：同一 `callId` 已存在文件则复用，不重复写。
- 清理：机会式删除超过 `ToolResultSpillRetentionDays`（默认 7 天）的文件；会话删除时由现有临时目录清理兜底。
- 失败：写盘失败时返回 `null`，调用方退化为“头尾截断 + 明确提示全文不可用”，不影响主流程。

#### 5.2.2 `ToolResultBudgetChatClient`（改造）

现有职责是“单条截断 + 旧结果清理”。改造后：

1. **单条超阈值**（默认 12,000 字符）：
   - 先把完整正文写入 `ToolResultSpillStore`；
   - 消息内替换为 `<头 4,000 字符>\n\n[... 全文已落盘：<path>；原始 N 字符；如需后续内容，请用 Read 的 offset/limit 读取该文件 ...]\n\n<尾 1,000 字符>`；
   - 对 `ToolResult<T>` 的 JSON 壳：保留 `isSuccess`、`message` 等字段，只替换 `data` 字段，避免模型误判成功/失败。
2. **当前轮总量超上限**（新增 `ToolResultCurrentTurnMaxChars`，默认 32,000）：
   - 从最早的当前轮结果开始，替换为 1,000 字符预览 + 路径；
   - 失败/取消结果仍优先保留（但也可截断，因为全文已落盘）；
   - 不再使用“保护 12 条完整结果”的规则；`ToolResultKeepCurrentTurn` 降到 4（仅作为“最后 4 条尽量不截”的软约束）。
3. **旧轮结果**：
   - 已有落盘路径的，替换为路径占位符；
   - 没有路径的（历史或落盘失败），保留现有占位符行为。
4. **<2k 小结果**：不再“永不清理”；当总量超上限时同样可以替换为预览 + 路径，但 `ToolResultKeepSmallChars` 仍保留，用于避免无意义写盘。

#### 5.2.3 `TokenBudgetScope`（扩展）

现有只携带 `SessionId`。扩展为同时携带 `ToolOutputRoot`（或 `TempDirectory`）：

- `Enter(string? sessionId, string? toolOutputRoot = null)`；
- `AutoNameAgentHost` 在进入回合时从 `services` 解析 `ISessionContext`，把 `ResolveTempDirectory()` 写入 scope；
- `TokenBudgetPipeline.Wrap` 增加可选 `Func<string?>? toolOutputRoot`：
  - `AgentHostBuilder` 的 scoped 客户端传 `() => sp.GetService<ISessionContext>()?.ResolveTempDirectory()`；
  - `UserContextRegistry` 的 ProviderRouter 传 `() => TokenBudgetScope.ToolOutputRoot`。
- 没有会话上下文（CLI 测试、摘要调用）时返回 null，`ToolResultSpillStore` 退化为不落盘。

#### 5.2.4 配置项（`TokenBudgetOptions` + appsettings）

新增/调整：

| 配置 | 默认 | 说明 |
|---|---|---|
| `ToolResultSpillEnabled` | `true` | 总开关；关闭后行为回到“只截断” |
| `ToolResultSpillThresholdChars` | `12_000` | 单条超过该长度才落盘 |
| `ToolResultSpillHeadChars` | `4_000` | 内联头部 |
| `ToolResultSpillTailChars` | `1_000` | 内联尾部 |
| `ToolResultSpillRetentionDays` | `7` | 落盘文件保留天数 |
| `ToolResultCurrentTurnMaxChars` | `32_000` | 当前轮工具结果总字符硬上限 |
| `ToolResultKeepCurrentTurn` | `4`（从 12 降） | 最后 N 条当前轮结果尽量不截 |
| `ToolResultMaxChars` | `12_000`（从 24k 降） | 单条内联上限，与 spill 阈值一致 |
| `DefaultReasoningEffort` | `"low"`（WebHost） | 该模型 medium 会归一为 high；会话可覆盖 |

`ToolResultTriggerChars` 保持 60k；由于当前轮已有 32k 硬上限，实际总量会被压住。`ToolResultClearAtLeastChars` 保持 12k，避免频繁改前缀。

#### 5.2.5 并发工具

- **短期**：WebHost `LubanAgent:ConcurrentToolInvocation=false`。
- **验证**：用 5 个并发 Read + 5 个并发 Grep 复现；如果关闭后不再出现“同一份结果/合并内容”，确认收益。
- **长期**：框架侧按 `FunctionResultContent.CallId` 严格配对；本次不修框架，只记录问题与复现步骤。
- **可回退**：配置一行；Task 子代理并行需求强的用户可单独打开并接受可能的重复读取。

#### 5.2.6 思考档位

- WebHost `TokenBudget:DefaultReasoningEffort` 改为 `"low"`。
- 会话级 `ReasoningEffort` 覆盖保持现有逻辑：用户选 medium/high 时优先。
- 这是默认值变更，不是强制关闭；面板提示文案需说明“低思考更省，复杂任务可切高”。

#### 5.2.7 账单观测（最小）

不新建表，不做完整计费系统；在现有审计上补三件事：

1. `LlmCallAuditChatClient` 写入 `model`（从 `ChatOptions.ModelId` 或模型选择器解析）、`instructionsChars`（`ChatOptions.Instructions` 长度）、`loadedTools`（延迟加载已加载工具名）。
2. 审计保持每次模型调用一行，包含 `input/cached/output/reasoning`；中止回合的调用自然在内，不再依赖 assistant 消息落库。
3. 提供一个本地脚本/说明（可放 `luban-agent/docs/` 或测试工具目录），按“未缓存 input×1 + cached×0.1 + output×4”折算账单，用于 A 前后对比；不在产品 UI 里承诺供应商价格。

如果实现成本允许，可在 `UsagePanel` 增加一个只读“折算成本”小标签；但不作为本次验收的硬要求。

### 5.3 错误与回退

| 场景 | 行为 |
|---|---|
| 落盘失败 | 退化为头尾截断，提示“全文不可用”，不影响请求 |
| 路径不在允许根 | 不落盘；保持原截断（设计上应避免，测试覆盖） |
| 会话无上下文 | 不落盘；CLI/测试保持旧行为 |
| 某条结果 JSON 解析失败 | 按纯文本处理，保留原文头尾 + 路径 |
| 清理后模型频繁补读 | 通过审计看 `Read` 调用增长；超过阈值则调大 `ToolResultSpillHeadChars` 或提高当前轮上限 |
| 思考降档影响质量 | 会话级切回 medium/high；默认值可一行回退 |
| 关闭并发导致 Task 慢 | 单用户/单工作区配置可重新打开；记录延迟对比 |

---

## 六、验收指标

以同量级任务（同一工作区、类似多文件读取/修改）复测；基线使用 2026-12-10 审计口径。

| 指标 | 基线 | 目标 |
|---|---:|---:|
| 单次最大 input | 112,827 | < 60,000 |
| input > 50k 的请求占比 | 87/556 = 15.6% | < 5% |
| 单轮请求数 p90 | 33（06216 最大 41） | 降低 25% 以上 |
| 未缓存 input | 2,379,159 | 降低 25% 以上 |
| 输出 | 369,008 | 降低 15% 以上 |
| 思考占输出 | 58% | < 35% |
| 账单折算（0.1x cache / 4x output） | 约 5.4M | 降低 25%–35% |
| 工具失败率 | 以基线日志为准 | 不升高 |
| 补读 `Read` 次数 | 基线按审计/工具日志统计 | 增幅 < 20% |

**验证方式**：

- `dotnet build LubanAgent.slnx`
- `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj`
- 手动跑一条含 5–8 个并发读取、2–3 轮修改、1 次压缩触发的会话
- 用审计脚本对比 A 前后：请求数、max input、>50k 请求、未缓存 input、输出、思考、折算成本

---

## 七、风险

1. **补读成本抵消收益**：落盘后模型可能频繁 `Read`。缓解：内联头 4k + 路径；监控补读次数；必要时提高到 8k。
2. **JSON 壳被破坏**：`ToolResult<T>` 的 `isSuccess`/`message` 丢失会让模型误判。缓解：只替换 `data` 字段，单测覆盖成功/失败/取消三种壳。
3. **并发关闭影响 Task 子代理**：多子代理并行任务会变慢。缓解：配置可回退；后续按 callId 修复后再打开。
4. **思考降档影响质量**：复杂任务首轮可能变浅。缓解：会话级覆盖；默认 low 只作用于 WebHost。
5. **缓存/前缀变化**：清理旧结果会改变前缀，导致一次缓存 miss。缓解：批量清理、阈值处一次释放到目标以下；不在每轮小步清理。
6. **落盘文件泄露**：工具输出可能含敏感信息。缓解：只写会话临时目录；不写审计/日志；保留 7 天；会话删除清理。
7. **CLI/Codex 行为变化**：共用 `ToolResultBudgetChatClient`。缓解：无会话上下文时不落盘；相关单测同时覆盖 CLI 场景。

---

## 八、范围外但已记录

- 压缩摘要复用前缀、后台预计算、每步全量压缩、输出 token 拟合、按调用计费表：属于路线 B，本次不做。
- MCP 整组加载后常驻、Skill 描述限长：本次不做；在 README/后续 issue 中记录。
- 2026-12-03 报告中的 T4（自动命名早启动）、P3（JSON 全量读写）：不直接影响本次账单，保持现状。
- 框架侧并发工具结果配对：本次只做配置规避与复现记录，不修改框架。

---

## 九、需要确认

1. **思考默认 low**：是否接受 WebHost 默认从 medium 降到 low？复杂任务用户可在会话里切回。
2. **并发默认关闭**：是否接受 WebHost 默认 `ConcurrentToolInvocation=false`？这会牺牲 Task 子代理并行速度。
3. **落盘位置**：确认使用 `<EffectiveRoot>/.luban-agent/temp/tool-output/`（会话临时目录），而不是用户级 `~/.luban-agent`。
4. **面板**：是否需要在 `UsagePanel` 增加“折算成本”小标签？不加则用本地脚本验收。

---

## 十、开放问题（builder check 后再收敛）

- 工具结果落盘后，`Read` 的默认 `limit` 是否足以让模型一次补读到关键段？是否需要给路径加“建议 offset/limit”提示？
- 同一 `callId` 在重试/重新生成时是否稳定？如果不稳定，文件名是否要加内容哈希？
- 当前轮 32k 硬上限对“同时读 8 个大文件”的任务是否过紧？是否需要按任务类型动态调？
- 关闭并发后，`Task` 子代理工具是否仍然并行？需要确认 M.E.AI 的 `AllowConcurrentInvocation` 是否同时影响子代理内部调用。