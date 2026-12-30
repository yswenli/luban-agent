# 长任务阶段收敛与上下文归档设计

> 日期：2026-12-30
>
> 范围：LubanAgentCore / LubanAgentWebHost 配置校验 / 单元测试 / 系统提示词
>
> 关联问题：Web 会话 `d7a6f934c4f8429793c46912894e9108` 在“方案 A”回合触发“单回合累计输入 732 万 token（软阈值 90%）”收口。

## 1. 背景与真实数据证据

### 1.1 现象

目标会话中，右侧会话级合计为 `9,843,738` 词元，而提示卡显示“本轮累计输入已达 732 万 token”。二者不是同一口径：

- `9,843,738` 是整个会话已完成 3 个助手回复的 `total_tokens` 之和，包含输入与输出。
- 提示卡中的 `7,326,511` 是“方案 A”这一用户回合第一次执行尝试内，84 次主模型请求的 `input_tokens` 累加值。
- 该回合另有 134 次工具调用，其中约 52 次 Grep、52 次 Read，存在大量探索、重复读取和跨文件检索。
- 最后一次请求的当前上下文仅约 `139,210` input token，其中缓存命中 `138,432`；但 84 次请求反复重发历史，累计输入达到 7.33M。
- 该回合缓存输入为 `7,176,768`，约占累计输入 98%。缓存命中仍属于每次请求的 gross input，预算器将其计入累计量是合理的；但它不等同于“新增读取了 7.33M token”，也不等同于同等费用。

### 1.2 现有能力核查

仓库已经落地以下能力，本设计不重复建设：

1. `ToolResultBudgetChatClient`：按上下文预算裁剪旧工具结果，超长结果可落盘到 `tool-output`。
2. `ToolResultSpillStore`：单个大工具结果落盘并只保留头尾摘要。
3. `ReadDedupToolInterceptor`：同一回合内，同一路径、同一范围且文件未变化的重复 Read 短路。
4. `GrepGuardToolInterceptor`：拒绝无范围全库宽匹配，并短路同条件、文件未变化的重复 Grep。
5. `ContextGuardAgentHost` 与 `ContextCompactor`：接近上下文阈值时自动压缩，也支持用户手动压缩。
6. `TurnMetricsChatClient` 与 `TokenBudgetScope`：按请求累计 input/output/cached/request/tool-call，并在达到请求数或输入阈值时收口。
7. `RunSoftBudgetEnabled`：达到常规上限软阈值时注入收尾提醒；`RunSoftCheckpointEnabled` 可在软阈值处提前收口并自动续跑。
8. `NormalAgentProfile` 已要求优先使用 Grep/Read、避免重复搜索、大输出落盘和及时更新 Todo。

### 1.3 仍然存在的缺口

现有机制主要解决“单次请求上下文过大”和“最终累计输入超限”，但没有在工具循环中段推动模型完成阶段闭环：

1. **提醒出现得过晚。** 目标回合在第 84 次请求后才越过 720 万软阈值；检查发生在响应返回后，下一次请求尚未发出就被收口，模型没有机会先输出阶段结论。
2. **工具调用密度没有独立信号。** `RunMaxRequests=120` 与 `RunMaxInputTokens=8M` 是最终闸门，不能在 40 次工具调用左右提示模型拆分阶段。
3. **“分阶段实施”主要依赖提示词自觉。** 系统提示词有工具使用约束，但没有明确要求在“调研 → 改码 → 构建测试 → 审查提交”等阶段边界落结论、更新待办、归档已完成历史。
4. **自动续跑的“尝试”和用户感知的“同一任务”边界不一致。** 运行时会重置单次尝试计量，但 UI 仍按消息/助手回复展示；这属于后续可观测性改进，不在本次强制改造范围内。

## 2. 目标与非目标

### 2.1 目标

1. 在长工具循环早期注入**非中断式阶段收敛提醒**，让模型先完成当前阶段的结论、待办更新和必要归档，再决定继续或结束本轮。
2. 在系统提示词中明确“阶段拆分、阶段结论、条件式压缩、避免重复探索”的工作流。
3. 提醒只影响下一次模型请求，不取消请求、不弹用户确认、不改变工具执行结果。
4. 新增配置可关闭、可调整阈值，并通过 WebHost 配置校验。
5. 补充单元测试，覆盖触发、去重/冷却、关闭开关、重置和不熔断。
6. 不修改数据库结构、不新增 API、不要求前端发版即可通过高级 JSON 配置生效。

### 2.2 非目标

1. 不做强制阶段暂停或新增用户确认弹窗；这会改变自主执行体验，且可能造成等待。
2. 不在工具调用达到阈值时自动调用 `CompactContext`；压缩是有损摘要，在编辑中途自动执行可能丢失关键上下文。
3. 不重做 token 预算口径，不把缓存 token 从 gross input 中剔除。
4. 不修改右侧用量面板、不调整会话表结构；面板口径透明化另立任务。
5. 不新增前端配置表单；本次先通过 `LuBanAgent:TokenBudget` 高级 JSON 配置和默认值交付，表单可作为后续独立 UI 任务。
6. 不提交 Git commit；当前工作树存在其他在途改动，本次只做必要文件修改与验证。

## 3. 方案比较与选择

### 方案 A：仅强化系统提示词

- 做法：在 `NormalAgentProfile` 中增加阶段拆分和归档要求。
- 优点：零运行时风险，实现最快。
- 缺点：模型可能忽略；无法基于真实工具调用密度触发，目标会话仍可能一路跑到软阈值。
- 结论：作为基础层保留，但不单独使用。

### 方案 B：达到工具调用阈值后强制收口/自动续跑

- 做法：例如 40 次工具调用后直接取消并开启干净上下文续跑。
- 优点：约束最强，能立即降低累计输入。
- 缺点：可能在一次连续修改或测试循环中途打断，丢失正在进行的工具上下文；与现有软阈值收口重复，用户会再次看到中断卡。
- 结论：不采用为默认行为，保留现有 token/请求数熔断作为兜底。

### 方案 C：确定性阶段提醒 + 提示词工作流（推荐）

- 做法：
  1. `TurnMetricsChatClient` 在工具调用数达到阈值时，于下一次请求末尾追加请求级“阶段收敛提醒”；
  2. 提醒带冷却和最大次数，避免每轮重复注入；
  3. `NormalAgentProfile` 明确阶段闭环、条件压缩和重复探索约束；
  4. 审计记录提醒次数，便于验证是否生效。
- 优点：
  - 早于 token 软阈值，给模型完整收尾机会；
  - 不中断当前工具循环，风险低；
  - 可配置、可测试、可回滚；
  - 复用现有 `TurnMetrics`、`TokenBudgetScope`、审计和配置校验体系。
- 缺点：
  - 仍是提示约束，不是强制停止；
  - 会增加少量提示 token，但每次提醒仅数百字符，且只在阈值后出现。
- 结论：采用。

### 方案 D：自动压缩/自动落盘全部工具结果

- 做法：达到工具调用阈值后自动压缩历史。
- 优点：能直接缩小后续请求上下文。
- 缺点：压缩可能丢失代码细节、命令输出和未完成编辑状态；现有自动压缩已按上下文窗口工作，提前压缩应让模型在阶段边界主动判断。
- 结论：不做自动触发，只在提示词中要求模型在阶段闭环且上下文较大时调用已有 `CompactContext` 工具。

## 4. 详细设计

### 4.1 新增配置项

在 `LubanAgentCore/Configuration/TokenBudgetOptions.cs` 增加：

```csharp
/// <summary>
/// 是否启用长任务阶段收敛提醒：工具调用数达到阈值后，在下一次模型请求中注入阶段闭环提示。
/// 只提醒、不中断；默认开启。
/// </summary>
public bool StageCheckpointEnabled { get; set; } = true;

/// <summary>触发首次阶段收敛提醒所需的累计工具调用数；默认 40。</summary>
public int StageCheckpointToolCalls { get; set; } = 40;

/// <summary>两次阶段收敛提醒之间至少新增的工具调用数；默认 40。</summary>
public int StageCheckpointRepeatToolCalls { get; set; } = 40;

/// <summary>单个执行尝试内最多注入的阶段收敛提醒次数；0 表示不注入；默认 2。</summary>
public int StageCheckpointMaxReminders { get; set; } = 2;
```

配置示例：

```json
{
  "TokenBudget": {
    "StageCheckpointEnabled": true,
    "StageCheckpointToolCalls": 40,
    "StageCheckpointRepeatToolCalls": 40,
    "StageCheckpointMaxReminders": 2
  }
}
```

配置语义：

- 配置缺失时使用代码默认值，因此现有数据库 `agent.config` 无需迁移。
- `StageCheckpointEnabled=false` 时完全不注入阶段提醒，不影响现有软提醒和熔断。
- `StageCheckpointMaxReminders=0` 时即使开关打开也不注入。
- 阈值按当前执行尝试的 `TurnMetrics.ToolCalls` 计算；自动续跑调用 `Reset()` 后重新计数。
- 阶段提醒不替代 `RunMaxRequests`、`RunMaxInputTokens`、`RunHardLimit*` 和软阈值收口。

### 4.2 计量字段

在 `LubanAgentCore/Infrastructure/TurnMetrics.cs` 增加只观测字段：

```csharp
/// <summary>本执行尝试已注入的阶段收敛提醒次数；只用于审计与诊断。</summary>
public int StageCheckpointReminders { get; private set; }

/// <summary>记录一次阶段收敛提醒。</summary>
public void RecordStageCheckpoint() => StageCheckpointReminders++;
```

`Reset()` 中同步将 `StageCheckpointReminders` 置 0。

### 4.3 提醒注入流程

修改 `LubanAgentCore/Infrastructure/TurnMetricsChatClient.cs`。

#### 4.3.1 状态

客户端实例跨请求复用，新增以下实例状态：

```csharp
private TurnMetrics? _stageCheckpointMetrics;
private int _stageCheckpointGeneration = -1;
private int _lastStageCheckpointToolCalls;
private int _stageCheckpointReminderCount;
```

每次构造客户端时状态自然清空；同一客户端在不同执行尝试间复用时，复用现有熔断状态的代次识别方式：

- `_stageCheckpointMetrics != observed`：切换到新计量对象，清空状态。
- `_stageCheckpointGeneration != observed.Generation`：同一对象被 `Reset()`（自动续跑），清空状态并记录新代次。

不能只依赖 `ToolCalls` 计数下降判断重置，因为工具历史被压缩或裁剪时，峰值计数本身也可能与当前消息快照不一致；`Generation` 是 `Reset()` 的权威信号。

#### 4.3.2 触发判断

在 `AppendSoftReminder` 中统一取得：

```csharp
var observed = TokenBudgetScope.RunMetrics ?? TokenBudgetScope.TurnMetrics;
```

现有软预算提醒继续使用该 `observed`，使提醒口径与 `CheckRunLimit` 的熔断口径一致。注意阶段提醒是独立开关：方法不能在入口因 `RunSoftBudgetEnabled=false` 直接返回，否则关闭软预算提醒会连带关闭阶段收敛提醒。实现时先构造阶段提醒，再在 `RunSoftBudgetEnabled=true` 时构造预算提醒，最后合并追加。

阶段提醒满足全部条件时触发：

1. `_options.StageCheckpointEnabled` 为 `true`；
2. 当前 `purpose == "turn"`；
3. `observed` 非空；
4. `_options.StageCheckpointMaxReminders > 0`；
5. 先按计量对象引用与 `Generation` 同步作用域，再判断 `_stageCheckpointReminderCount < StageCheckpointMaxReminders`，避免自动续跑 Reset 后被旧最大次数拦截；
6. `observed.ToolCalls >= StageCheckpointToolCalls`；
7. 首次提醒达到阈值即可注入；后续提醒还需满足 `observed.ToolCalls - _lastStageCheckpointToolCalls >= StageCheckpointRepeatToolCalls`。

构造提醒时先返回待提交状态；模型请求成功返回或流式枚举完整结束后再提交：

- `_lastStageCheckpointToolCalls = observed.ToolCalls`；
- `_stageCheckpointReminderCount++`；
- `observed.RecordStageCheckpoint()`；
- 将阶段提醒与原有预算提醒合并到同一条追加的 user 消息中，避免连续插入多条用户消息。

若模型请求在发送后失败或流式响应中断，不提交冷却与审计计数，避免把未成功送达的提醒计入已注入次数。

#### 4.3.3 提醒文案

提醒必须是可执行指令，不暴露内部实现细节，建议文案：

```text
[阶段收敛提醒] 本轮已累计 {ToolCalls} 次工具调用、{Requests} 次模型请求，累计输入约 {InputTokens:N0} token。请先完成当前阶段闭环，再继续扩大探索：
1. 用 TodoWrite 更新任务状态，明确已完成项、当前项和剩余项；
2. 用简短阶段摘要记录改动文件、关键路径/行号、已执行命令与验证结果、未决风险，不要复述大段文件内容；
3. 若调研或实现阶段已经闭环，优先输出阶段结论并结束本轮，等待用户确认后再进入下一阶段；若用户已授权连续实施，可继续下一阶段，但应先更新待办；
4. 若当前阶段已完成且历史上下文较大，可在确认不会丢失未完成编辑和关键命令输出后，调用 CompactContext 归档已完成历史；不要在编辑中途压缩；
5. 后续避免重复的全库 Grep 和同范围 Read；优先复用已获得的路径、行号和结果，大输出继续落盘后只读取摘要。
```

文案中的数字来自触发前的 `observed`，与审计中的 `turnToolCalls`、`turnRequests`、`turnInput` 对齐。

### 4.4 系统提示词增强

修改 `LubanAgentCore/Agents/NormalAgentProfile.cs` 的“上下文与输出约束”部分，新增“阶段拆分与归档”要求，核心内容：

1. 多文件、多阶段任务先通过 TodoWrite 拆成“调研、方案、改码、构建/测试、审查/提交”等可验证阶段。
2. 每个阶段结束时输出简短结论：改了什么、验证命令和结果、遗留风险、下一步。
3. 阶段切换前先更新待办；不要把所有探索和修改堆在同一个无边界工具循环中。
4. 已完成阶段的历史较长时，可在阶段边界调用 `CompactContext`；编辑中途、测试结果尚未记录时不要压缩。
5. 大工具结果优先落盘和读取摘要；不要重复全库搜索、重复读取相同范围文件。
6. 若用户要求连续实施，可在同一轮继续，但必须保留阶段摘要和待办状态；若下一阶段需要用户决策或风险确认，应先结束当前回复。

该提示词只增加少量固定文本，不改变工具可用性和权限模型。

### 4.5 WebHost 配置校验

修改 `LubanAgentWebHost/Services/AgentConfigJson.cs`：

- `TokenBudgetRanges` 增加：
  - `StageCheckpointToolCalls`: `1..int.MaxValue`
  - `StageCheckpointRepeatToolCalls`: `1..int.MaxValue`
  - `StageCheckpointMaxReminders`: `0..20`
- `TokenBudgetBoolKeys` 增加：
  - `StageCheckpointEnabled`

校验器只校验显式传入的键；缺失键继续使用代码默认值。

### 4.6 审计字段

在 `LubanAgentCore/Infrastructure/LlmCallAuditChatClient.cs` 的回合审计行中增加：

```json
"stageReminders": 0
```

取值优先使用 `TokenBudgetScope.RunMetrics?.StageCheckpointReminders`，为空时回退到当前 `TurnMetrics`。`llm-audit-*.jsonl` 与 `turn-token-audit-*.jsonl` 均记录该字段，便于后续用真实会话验证触发频率。

审计仍只记录元数据，不记录提醒正文。

## 5. 测试设计

### 5.1 单元测试

在 `LubanAgent.Tests/TokenBudgetUnitTest.cs` 增加：

1. **达到工具调用阈值时注入阶段提醒且不熔断**
   - 配置：`StageCheckpointEnabled=true`、阈值 2、重复间隔 2、最大 2；关闭请求/输入熔断和软提醒以隔离。
   - 构造包含 2 个 `FunctionCallContent` 的历史消息，调用两次客户端。
   - 断言第二次请求的最后一条消息包含 `[阶段收敛提醒]`，`runLimitBreaker` 未被调用。

2. **冷却期内不重复注入**
   - 阈值 2、重复间隔 4、最大 3。
   - 第一次在 2 次工具调用时注入；工具调用增长到 4 时不再注入；增长到 6 时再次注入。
   - 断言提醒次数和最后消息内容符合预期。

3. **最大提醒次数生效**
   - 阈值 1、重复间隔 1、最大 2。
   - 连续多轮工具调用增长后，只注入 2 次。

4. **关闭开关或最大次数为 0 时不注入**
   - 分别设置 `StageCheckpointEnabled=false` 与 `StageCheckpointMaxReminders=0`。
   - 断言不出现阶段提醒。

5. **自动续跑 Reset 后重新计数**
   - 同一 `TurnMetrics` 达到阈值并注入后调用 `Reset()`。
   - 新的工具调用累计再次达到阈值时可以重新提醒。

6. **不影响现有软预算提醒**
   - 同时满足阶段提醒和预算提醒时，最后一条追加消息同时包含 `[阶段收敛提醒]` 与 `[预算提醒]`。
   - 原有软提醒测试保持通过。

7. **请求失败不提交提醒状态**
   - 假客户端首次抛异常时，`StageCheckpointReminders` 保持 0，冷却计数不推进；恢复后下一次成功请求仍可注入并计数。

8. **配置校验**
   - `AgentConfigJson.Validate` 接受新键合法值。
   - 拒绝负数阈值、0 工具调用阈值、超过 20 的最大次数和非布尔开关值。

### 5.2 构建与回归

在仓库根目录执行：

```powershell
dotnet build .\LubanAgentCore\LubanAgentCore.csproj -c Debug --nologo
dotnet build .\LubanAgentWebHost\LubanAgentWebHost.csproj -c Debug --nologo
```

当前仓库的 `LubanAgent.Tests` 为 `net10.0`，而 `LubanAgentWebHost` 为 `net10.0-windows`，直接运行原始测试工程会遇到 NU1201；本次实际定向验证方式与结果见第 11 节。

### 5.3 人工验证

1. 启动 WebHost，在高级配置中确认新键可保存、可回读。
2. 用一个多文件检索/修改任务观察审计：
   - `turnToolCalls` 达到 40 后，下一次请求出现 `stageReminders=1`；
   - 客户端请求历史中能看到提醒，但页面不显示为持久消息；
   - 现有 token/请求数熔断行为不变。
3. 关闭 `StageCheckpointEnabled` 后，审计中不再出现新提醒。

## 6. 兼容性与风险

### 6.1 兼容性

- 无数据库变更，旧会话和旧配置可直接运行。
- 新配置键缺失时使用默认值。
- 提醒是请求级临时消息，不写入 `ai_session_message`，不影响历史回放。
- 不改变工具调用、权限、SSE 协议和前端渲染。
- 审计新增字段为可选 JSON 字段，旧日志解析器可忽略。

### 6.2 风险与缓解

| 风险 | 影响 | 缓解 |
|---|---|---|
| 提醒过于频繁，增加少量 token | 每 40 次工具调用最多一次，最多 2 次 | 冷却间隔、最大次数和开关均可配置 |
| 模型把“结束本轮”理解为必须停止 | 自主任务可能被不必要地暂停 | 文案明确“用户授权连续实施时可继续”，只要求阶段结论和待办更新 |
| 提醒与软预算提醒同时出现 | 单条消息较长 | 合并为一条追加 user 消息，避免多消息结构变化 |
| 自动续跑后状态未重置 | 新尝试不提醒或重复提醒 | 同时按计量对象引用和 `TurnMetrics.Generation` 检测 Reset，避免依赖工具调用数下降误判 |
| 配置校验遗漏新键 | 保存后绑定失败或静默忽略 | 同步修改 `AgentConfigJson` 范围表和布尔键表，并补测试 |
| 提示词增加固定开销 | 每次请求少量增加 | 文本控制在数百字符，仅系统提示词一次 |

## 7. 发布与回滚

1. 随 LubanAgentCore / WebHost 正常构建发布。
2. 默认开启，但可在 `agent.config` 中设置：

```json
"StageCheckpointEnabled": false
```

3. 回滚代码版本即可恢复；数据库和历史数据无需回滚。
4. 若线上出现误提醒，可先通过配置关闭，无需回滚数据库。

## 8. 验收标准

- 多工具调用回合达到默认阈值时，模型下一次请求能收到阶段收敛提醒，且审计记录次数。
- 提醒不触发熔断、不产生持久聊天消息、不改变工具执行。
- 冷却、最大次数、开关、Reset 均有单元测试覆盖。
- 新配置通过 WebHost 校验和绑定。
- 现有 TokenBudget、上下文压缩、Grep/Read 去重测试全部通过。
- WebHost 构建通过。

## 9. 实施文件清单

| 文件 | 改动 |
|---|---|
| `LubanAgentCore/Configuration/TokenBudgetOptions.cs` | 新增 4 个阶段提醒配置项 |
| `LubanAgentCore/Infrastructure/TurnMetrics.cs` | 新增提醒计数与 Reset |
| `LubanAgentCore/Infrastructure/TurnMetricsChatClient.cs` | 阶段提醒判断、冷却、合并注入 |
| `LubanAgentCore/Agents/NormalAgentProfile.cs` | 增加阶段拆分与归档提示词 |
| `LubanAgentCore/Infrastructure/LlmCallAuditChatClient.cs` | 审计新增 `stageReminders` |
| `LubanAgentWebHost/Services/AgentConfigJson.cs` | 新配置键校验 |
| `LubanAgent.Tests/TokenBudgetUnitTest.cs` | 阶段提醒单元测试 |
| `LubanAgent.Tests/AgentConfigJsonUnitTest.cs` | 新配置键校验测试 |

## 10. 深度自审记录

### 10.1 已核对事实

- 运行库中目标会话的 `total_tokens=9,843,738` 是会话级合计词元；触发轮 `input_tokens=7,326,511`、`request_count=84`、`cached_input_tokens=7,176,768`，与 `llm-audit-20261230.jsonl` 中 84 条 `purpose=turn` 请求汇总一致。
- `RunMaxInputTokens=8,000,000`、`RunSoftThresholdPercent=90`，软阈值为 7,200,000；第 84 次请求后累计 7,326,511，因此触发符合现有代码。
- 工具结果落盘、Read 去重、Grep 守卫、上下文压缩和软预算提醒均已存在，本设计只补“阶段闭环”信号，不重复建设这些能力。
- `TokenBudgetOptions` 由 `AgentHostBuilder` 从 `LuBanAgent:TokenBudget` 绑定；`AgentConfigJson` 负责保存前校验，新增键必须同时进入范围表和布尔键表。

### 10.2 审查中修正的问题

1. **开关耦合风险**：初稿复用 `AppendSoftReminder` 的入口提前返回，会导致 `RunSoftBudgetEnabled=false` 时阶段提醒也失效。已改为两个提醒独立构造、合并追加。
2. **续跑重置识别风险**：仅用 `ToolCalls` 下降判断重置可能受历史裁剪影响。已改为使用 `TurnMetrics.Generation`，与现有熔断代次识别保持一致。
3. **测试文件假设错误**：配置校验测试实际位于 `AgentConfigJsonUnitTest.cs`，已修正文件清单。
4. **口径混淆风险**：文档明确 `9.84M` 是会话 total tokens，`7.33M` 是单尝试累计 input，避免把本次改造误解为修正统计数据。

### 10.3 残余风险与处理

- 阶段提醒仍是提示约束，不能保证模型一定停止；这是有意选择，因为强制暂停/自动压缩的误杀风险更高。现有请求数、输入 token、硬兜底和自动续跑仍作为最终保护。
- 默认阈值 40 次工具调用是保守经验值，不是由该单会话证明的最优值；因此提供配置项、冷却和最大次数，上线后用审计字段校准。
- 本次不做前端表单和面板口径改造，避免把可独立交付的可观测性需求耦合进执行策略改动。

## 11. 实施验证记录

### 11.1 已执行

- `dotnet build .\LubanAgentCore\LubanAgentCore.csproj -c Debug --nologo`：成功，0 错误。
- `dotnet build .\LubanAgentWebHost\LubanAgentWebHost.csproj -c Debug --nologo -o <临时独立输出目录>`：成功，0 警告、0 错误；更早的增量构建曾输出既存 `ToolSecurityReviewer.cs(555,44)` CS8604 警告，与本次改动无关。
- 因当前 `LubanAgent.Tests.csproj` 目标框架为 `net10.0`，而 `LubanAgentWebHost.csproj` 为 `net10.0-windows`，直接运行 `dotnet test .\LubanAgent.Tests\LubanAgent.Tests.csproj` 在还原阶段报 NU1201。为避免修改无关工程文件，使用临时测试工程（验证后已删除）运行：
  - `TokenBudgetUnitTest`：73 个测试全部通过，覆盖新增阶段提醒、冷却、最大次数、开关、Reset（含达到最大次数后 Reset）、请求失败不提交计数、与软预算提醒合并及既有预算逻辑。
  - `AgentConfigJsonUnitTest`：24 个测试全部通过，覆盖新配置键合法值与非法值。
  - 临时验证工程全量运行 106 个测试（含 `ToolResultSpillStoreUnitTest`），全部通过。
- `git diff --check`：暂存区未发现空白错误；Git 仅提示部分文件 LF/CRLF 转换。

### 11.2 未执行与原因

- 未运行完整测试套件：现有测试工程与 WebHost 的 TFM 不一致，且本机正在运行的 WebHost/Visual Studio 锁定 `bin` 下部分 dll；本次已用定向测试和独立输出目录构建覆盖改动。
- 未重启正在运行的 WebHost，也未修改数据库中的 `agent.config`。新配置缺失时使用代码默认值；如需调整阈值，可在高级 JSON 配置中保存后重建/重启 Agent。
- 提交时按文件显式暂存本功能相关代码、测试与文档；当前工作树中的其他在途改动保留在未暂存区，不捆绑进本次提交。
