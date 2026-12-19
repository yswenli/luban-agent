# 实施设计：WebHost 会话工具调用与 token 降本

- 对象：`luban-agent/LubanAgentWebHost` 及其调用的 `LubanAgentCore`、`luban-framework/LuBan.AIAgent`
- 日期：2026-12-18
- 依据：会话 `be6fbcc3634a438a809ddba9a91428f4` 的会话库数据 + `logs/llm-audit-20261218.jsonl` 逐请求记录 + 源码静态核对
- 状态：方案 A/B/C 本期落码；D/E 仅登记（需产品口径确认）
- 数据口径：token 数来自模型返回的 usage（`usageEstimated=false`），字符数来自审计的 `toolsChars/instructionsChars/historyChars/toolResultChars`

---

## 一、结论

单轮内「工具往返次数」和「每次往返重发的上下文」共同决定了 token 消耗，两者都是**结构性问题**，不是模型偶发行为：

| 编号 | 问题 | 实测代价（会话 `be6fbcc3`） | 本期 |
|------|------|------------------------------|------|
| A | `BashOutput` 只要有新输出就返回，长任务的进度输出把模型唤醒成高频轮询 | 轮询段 17 次请求（16 次 `BashOutput` + 1 次收尾），82.98 万 token（该轮 52%） | 落码 |
| B | 工具结果有预算，**工具参数没有**：`Write` 写入的整篇正文在后续每次请求里重发 | 2 次 Write 共 4.84 万字符，写完后每次请求多背约 1 万 token | 落码 |
| C | 缺少跨文件批量编辑；工具描述没有引导并发调用 | 72 次调用摊在 67 次请求上（≈1.07 次/请求） | 落码 |
| D | 每次请求固定底噪 1.13 万 token（`AGENTS.md` 1.14 万字符 + 19 个工具 schema 1.13 万字符） | 67 × 1.13 万 ≈ 76 万 token（37%） | 仅登记 |
| E | 长任务没有下沉子代理；`MaxToolLoopIterations=5000` 等于无护栏 | 轮询段同样是它的表现 | 仅登记 |

**不动的东西**：思考强度（`DefaultReasoningEffort=medium`，该轮思考占输出 56%，是结论质量来源）、工具结果预算（已把结果压到 4.5 万字符，继续压只会逼模型重读）、压缩阈值（峰值 5.35 万 token，远低于压缩线——该线由模型窗口派生，本轮从未触发压缩，调它不解决问题）。

---

## 二、实测账本（可复现）

### 2.1 会话总量

| 指标 | 值 |
|------|-----|
| 轮次 / 模型请求 / 工具调用 | 5 / **67** / **72** |
| 输入 token | 2,033,229（缓存命中 1,851,136，91.0%） |
| 输出 / 思考 token | 66,975 / 37,672 |
| 首请求底噪（历史为空） | **11,315**（instructions 14,261 字符 + tools 11,330 字符） |

### 2.2 最贵一轮的相位拆分

该轮 16:44:29 起、460 秒、43 次请求、1,591,627 输入，与消息 `27573597012037` 的 `request_count=43 / input_tokens=1591627` 完全一致。

| 相位 | 请求数 | 输入 token | 内容 |
|------|--------|-----------|------|
| 读代码 + 写第一版页面 | 15 | 309,024 | 19 次 Grep、10 次 Read、1 次 Write |
| 改图 + 起浏览器面板 | 11 | 452,803 | 含 2.4 万字符 Write 的后续重发、`load_tools` 打断缓存 |
| **轮询后台下载** | **17** | **829,800** | 16 次 `BashOutput`，每次立即返回 |

### 2.3 关键证据

- **轮询**：`ScriptToolPlugin.BashOutputAsync` 的 `while` 循环在 `output.Stdout.Length > 0` 时立刻 `break`（`ScriptToolPlugin.cs:681-693` 的退出条件）。Playwright 下载每几秒吐一行进度，模型被唤醒 16 次，每次重发约 4.8 万 token 的上下文。
- **参数无预算**：`ToolResultBudgetChatClient.Transform` 只遍历 `ChatRole.Tool`（`ToolResultBudgetChatClient.cs:162`）。`Write` 的页面正文在 assistant 消息的 `FunctionCallContent.Arguments` 里，不受预算约束。实测 seq15→16 输入从 26,841 涨到 37,676（+10,835），与该次 Write 的参数规模吻合。
- **缓存被工具变更打断**：seq22 `tools` 从 22 增到 29 时，`cached` 从 40,832 掉到 10,496；seq94 从 51,712 掉到 11,392。
- **工具分布**：Grep 19、BashOutput 16、Read 10、TodoWrite 8、MultiEdit 4、Glob 3、load_tools 3、Bash 2、Edit 2、StartVisualCompanion 2、Write 2、Navigate 1。

### 2.4 复现命令

```powershell
# 会话总量（只读打开，不锁库）
# SELECT count(*), sum(input_tokens), sum(cached_input_tokens) FROM ai_session_message WHERE session_id='be6fbcc3…'
# 逐请求相位（seq 在每轮内从 1 开始）
Get-Content "C:\Users\yswen\.luban-agent\logs\llm-audit-20261218.jsonl" | ConvertFrom-Json |
  Select-Object ts, seq, input, cached, output, reasoning, tools, instructionsChars, historyChars, toolResultChars
```

---

## 三、设计约束（不降质量的三条硬线）

1. **不减少工具能拿到的信息**：所有裁剪只针对「已经执行完、结论已落到消息里」的内容，且必须在上下文里留下可恢复线索（路径 / 工具名 / 原长度）。
2. **不改变工具的语义**：A 只改等待策略，C 只新增批量入口；单文件 `Edit`/`MultiEdit` 的匹配与原子语义原样保留。
3. **默认行为可回退**：A 的新参数默认 `false`、B 的新开关默认开启但配置可关，出问题按配置回退，不回滚代码。

---

## 四、方案 A：`BashOutput` 支持「等到进程结束」

### 4.1 改动点

`luban-framework/LuBan.AIAgent/Tools/Script/ScriptToolPlugin.cs`：

- `BashOutputAsync` 增加参数 `bool untilExit = false`（放在 `waitSeconds` 之后，保持现有调用兼容）。
- 等待循环的退出条件按模式分支：

| 模式 | 退出条件 |
|------|----------|
| `untilExit=false`（默认） | 有新输出 / 已退出 / 到 deadline —— 与现状完全一致 |
| `untilExit=true` | 已退出 / 到 deadline（中间输出只累积不返回） |

- deadline：`untilExit=false` 沿用 `Math.Clamp(waitSeconds, 0, 300)`；`untilExit=true` 放宽到 `Math.Clamp(effectiveWait, 0, 600)`，其中 `effectiveWait` 在「传了 `untilExit=true` 却漏传 `waitSeconds`（≤0）」时按 300 秒处理——否则会立刻返回 `running`，模型以为等不到又去轮询，正好回到本参数要消除的空转。未结束时提示「再调一次 `BashOutput(untilExit=true)`」。
- 输出累积：`untilExit=true` 时每轮 `ReadNewOutput()` 拿到的新增内容追加到本地缓冲（现有循环是「拿到就 break」，天然不需要累积），退出/到点后一次性返回；缓冲按 `BackgroundOutputLimitKb`（默认 64KB）为上限**保留末尾**，被丢弃的前段在 `message` 里标注字符数，完整内容仍在 `stdoutLog` 落盘文件里。
- 返回体新增 `waitedMs`；`stdout/stderr` 统一走新增的纯函数 `CollapseProgressLines`：把 `\r` 进度行折叠为最后一次刷新的内容，去掉「已下载 xx%」这类对模型无意义的中间态。
- 沉降窗口（落码时补的细节，属于默认路径的等价增强）：`untilExit=false` 因「有新输出」提前返回时，再最多等 300ms 观察进程是否已结束；命令通常是「打完最后一行就退出」，多等这一小段就能直接报 `exited` + `exitCode`，省掉模型紧接着的那次空转轮询。该等待上限固定 300ms，不改变「一有输出就尽快返回」的语义。
- 结果 `message` 在 `untilExit=true` 且未结束时写明：`后台进程仍在运行（已等待 N 秒）；继续等待请再次调用 BashOutput(untilExit=true)，不要改成短轮询。`
- 工具描述改写（这是让模型真的用上的关键）：
  - `BashOutput`：`等待构建/下载/安装这类会持续打进度输出的进程时，传 untilExit=true 一次等到结束；只有需要边跑边看日志时才省略该参数。`
  - `RunShellAsync`：在现有描述末尾补一句「后台启动后用 `BashOutput(untilExit=true)` 等结束，不要反复短轮询」。

### 4.2 `CollapseProgressLines` 规格

- 输入按 `\n` 切分；每段去掉尾部 `\r`；段内若仍有 `\r`，只保留最后一个 `\r` 之后的内容。
- 段数保持不变后重新拼接，因此空行与末尾换行语义都不丢（只折叠同一行的原地刷新）。
- 不做其他改写（不删行、不合并行），保证「日志行数」这一信息不被破坏。

### 4.3 兼容与风险

- 默认 `false`，现有轮询式调用行为不变；只有模型显式传 `untilExit=true` 才进入新路径。
- `untilExit=true` 期间该调用一直持有工作区串行租约（`ToolConcurrencyPolicy` 把 `BashOutput` 算作脚本工具），因此**不能与 `Read`/`Write` 等文件工具放在同一条消息里并发**——这一点写进了工具描述，否则那几个文件调用会一起等到构建结束。
- 单次最长 600 秒无返回，前端会看到一次长工具调用（已有 `durationMs` 与进度事件兜底）。若用户按 Esc，`cancellationToken` 照旧贯穿 `Task.Delay`。
- 折叠 `\r` 会改变输出字面（CRLF → LF）；只影响工具结果文本，不影响落盘日志文件。
- 累积缓冲上限会丢前段输出，但 `stdoutLog` 一直在写，`message` 里给出路径与丢弃字符数。

### 4.4 收益

把 17 次轮询压到 1~2 次，单轮 −78 万 token（−38% 会话总量），同时消掉 16 次往返等待。

### 4.5 验证

- 单测：`LuBan.XTestProject/BackgroundShellUnitTest.cs` 增加
  1. `untilExit` 对「分三步打进度后 exit 5」的进程一次返回 `status=exited / exitCode=5`，且 `stdout` 同时含 `step-1` 与 `step-3`（证明累积而不是只返回首段）；
  2. `untilExit=false` 仍按首行输出立即返回 `running`（回归保护）；
  3. `CollapseProgressLines` 折叠 `a\rb\rc` 为 `c`、保留多行与末尾换行、`null` 返回空串。
- 实测（2026-12-18）：`BackgroundShellUnitTest` + `EditToolUnitTest` 共 29 条全绿，连跑 3 轮无抖动。

---

## 五、方案 B：工具参数预算（「写完就忘」）

### 5.1 改动点

`luban-agent/LubanAgentCore/Infrastructure/ToolResultBudgetChatClient.cs`：

- 在 `Transform` 的入口（`Enabled` 判断之后、`BuildCallInfoMap` 之前）增加一次 `ShrinkToolCallArguments`，产出新的消息列表后继续走原有结果预算逻辑。
- 扫描所有 assistant 消息的 `FunctionCallContent`，满足以下全部条件才替换：
  1. 该 `CallId` 存在对应的 `FunctionResultContent`，且 `IsFailure` 判定为**成功**（失败时正文可能正是模型要对照的内容，不动）；
  2. 工具名在白名单内：`Write` / `Edit` / `MultiEdit` / `BatchEdit`；
  3. 参数名在白名单内：顶层 `content`、`new_string`、`newString`，以及数组元素里的同名字段（`edits[].newString`——`MultiEdit` / `BatchEdit` 的正文都在这里，只看顶层会漏掉这两个工具）；
  4. 参数值（字符串）长度 ≥ `ToolArgumentKeepChars`，且替换后净省 ≥ `ToolArgumentMinSaveTokens`。
- 数组处理：识别 `JsonElement` 数组元素，把每个元素物化成「基本类型字段字典」，只替换正文类字段；元素里出现嵌套对象/数组时**整体放弃**（不做半转换，宁可少省 token 也不能改成语义不同的形状）。占位符里的路径优先取该元素自己的 `path`（`BatchEdit` 一案多文件），取不到再退回顶层 `path`。
- 替换文本：`[参数预算：正文 {N} 字符已写入 {path}，已从上下文省略；需要回看请用 Read。]`，其中 `path` 取同一次调用参数里的 `path`（取不到则写「目标文件」）。
- 重建消息沿用现有 `Transform` 末尾的写法（`new ChatMessage(role, contents)` + 保留 `AuthorName/MessageId/CreatedAt/AdditionalProperties`），不原地改 `Contents`，避免污染会话状态与 UI 快照。

### 5.2 配置

`luban-agent/LubanAgentCore/Configuration/TokenBudgetOptions.cs` 新增：

| 键 | 默认 | 说明 |
|----|------|------|
| `ToolArgumentBudgetEnabled` | `true` | 参数预算总开关 |
| `ToolArgumentKeepChars` | `1200` | 单值长度达到该字符数才考虑压缩（约 300 token） |
| `ToolArgumentMinSaveTokens` | `300` | 净收益低于该值不改写，避免为了小值反复改动前缀 |

`LubanAgentWebHost/appsettings.json` 的 `LuBanAgent:TokenBudget` 段落同步写入三项（带注释）。

### 5.3 边界

- **不做**的事：只压「正文类」参数，`old_string` 与 `path` 一律保留；`edits` 数组只在元素形状可完整物化时才改写，否则原样透传。
- `old_string` 不压缩：它承担「改的是哪一处」的定位语义。
- 改写发生在请求组装期，落库的消息与 UI 显示保持原文（会话库、导出、回看都不受影响）。

### 5.4 收益

本例 2 次 Write 共 4.84 万字符，写入后有 28 次后续请求，每次省约 1.0 万 token，合计 **约 28 万（−14%）**。

### 5.5 验证

`LubanAgent.Tests/TokenBudgetUnitTest.cs` 增加：

1. 成功的 `Write`（content 5000 字符）在第二次请求里被压成占位符，且 `path` 保留；
2. 失败的 `Write` 不被压缩（`isSuccess=false`）；
3. `ToolArgumentBudgetEnabled=false` 时原样透传；
4. 短参数（< `ToolArgumentKeepChars`）不被改写。

实测（2026-12-18）：以上 4 条与既有 49 条同文件测试共 53 条全绿。

---

## 六、方案 C：跨文件批量编辑 + 并发调用引导

### 6.1 为什么**不**给 `Grep` / `Read` 加多输入（重要设计判断）

结论：不做。理由是**会破坏路径锚定**：

- `AIFunctionFactoryHelper.Create` 的工作区根绑定只对「无默认值」的参数生效（`AIFunctionFactoryHelper.cs:84-86`：`parameter.HasDefaultValue` 直接 `return default`）。
- 要让 `Grep` 接受 `patterns[]`，`pattern` 必须变成可选参数（带默认值），于是 `pattern` 与 `rootPath` 的**相对路径锚定整条失效**，模型给的相对路径会按进程 CWD 解析（GUI 宿主是 bin 输出目录），历史问题会复现。
- 收益侧也不成立：模型本来就能在一条消息里并发发多个 `Grep`（`ConcurrentToolInvocation=true` 已开，本轮已出现 5 组并发），把 `pattern` 改成数组只是省一次 schema 往返，代价却是锚定回归。

因此 C 只做两件真正有增量的事。

### 6.2 C-1：新增 `BatchEdit`（跨文件、整批原子）

现状：`MultiEdit` 只能同文件（`FileSystemToolPlugin.cs:1758`），跨文件改同一处只能逐个 `Edit`，每个文件都要单独读、单独确认、单独写。

新增 `FileSystemToolGroup.BatchEditFilesAsync`：

```csharp
[Description("跨文件批量精确替换：任一条失败则整批不写入。同一批改动涉及多个文件时用它一次完成，不要逐个 Edit。")]
public async Task<ToolResult<string>> BatchEditFilesAsync(
    IReadOnlyList<FileEditOperation> edits, CancellationToken cancellationToken = default)
```

`FileEditOperation`（新增，同 `EditOperation.cs` 风格：class + 可写属性，供 `AIFunctionFactory` 反序列化数组元素）：

| 属性 | 含义 |
|------|------|
| `path` | 目标文件（**相对路径由 `BatchEdit` 自己按工作区根解析**，见下） |
| `oldString` / `newString` / `replaceAll` | 与 `Edit` 同义 |

**路径锚定必须自己做**：`AIFunctionFactoryHelper` 的绑定只认顶层参数名（`rootPath/path/sourcePath/destPath`），嵌套在数组元素里的 `path` 不会被锚定。因此：

- `FileSystemToolGroup` 构造函数增加可选参数 `Func<string?>? workspaceRootProvider = null`（默认 null，现有调用与测试不受影响）；
- `FileSystemToolPlugin.GetTools` 构造工具组时把已有的 `workspaceRootProvider` 传进去；
- `BatchEdit` 内先把每条 `path` 解析为绝对路径（相对路径 `Path.GetFullPath(Path.Combine(root, path))`，绝对路径原样），解析结果同时用于确认框、读文件与写文件。

执行顺序（保证「校验阶段一个文件都不写」）：

1. 校验 `edits` 非空、每条 `oldString` 非空且 `oldString != newString`；
2. 按 `path` 分组（保持首次出现顺序；大小写口径随平台：Windows 忽略大小写，Linux/macOS 区分——否则 `A.txt` 与 `a.txt` 会被并成同一文件）；
3. **全部读入内存并按顺序应用**，任一条失败立即返回 `第 N 条失败：<原因>`，此时未写任何文件；
4. 每个唯一路径各调一次 `ConfirmOrBlockAsync`（拒绝/计划模式直接返回，同样不写）；
5. 逐文件 `TextFileCodec.WriteAllTextAsync` 写回（沿用原编码与换行）；**写盘阶段若某个文件 IO 失败，会出现部分写入**，结果里如实回报「已写入 k/N」并要求先用 Read 核对——这一点在工具描述里写明，不再宣称跨文件原子；
6. 结果按文件分节：`[1/N] path（k 条）` + 首个变更点上下文（复用 `BuildEditContext`，单行超过 240 字符会截断并标注原长，防止压缩产物的一行几万字符把结果顶爆）；**整条结果上限 8000 字符**，超出后只列「文件 + 条数」，避免一次批量把本轮工具预算打满（单条结果的预算兜底在 `ToolResultBudgetChatClient`，但那里截断会丢掉尾部文件清单）。

并发安全：`BatchEdit` 必须登记进 `ToolConcurrencyPolicy.FileSystemTools`，否则同轮并发时它不会被工作区串行闸门约束，可能与 `Write`/`Edit` 撞同一文件（这一项由 `ToolConcurrencyPolicyUnitTest` 守着）。

注册：`GetTools` 增加 `name: "BatchEdit"`，`fallbackToWorkspaceRootWhenMissing: false`；`DeferredToolOptions.CoreTools` 增加 `"BatchEdit"`（否则会被延迟加载，反而多一次 `load_tools` 往返）。

### 6.3 C-2：工具描述里写明「独立的调用请并发」

只改描述，不动参数：

- `Read` / `Grep` / `Glob`：补一句「互相独立的读取/搜索请在**同一条消息**里并发发出（一次 3–5 个），不要相邻轮次逐个调用」。
- `Edit` / `MultiEdit`：补一句「同一批改动涉及多个文件时用 `BatchEdit` 一次完成」。

成本约 40 token/工具，换来的是把「19 次 Grep 摊在 19 次请求」压成「6 次请求 19 个结果」。

### 6.4 收益

- 调用数：72 → 约 45；请求数：67 → 约 42（在 A/B 之外仍有此空间）。
- 跨文件编辑从「N 次读 + N 次确认 + N 次写」压成 1 次调用。

### 6.5 验证

`LuBan.XTestProject/EditToolUnitTest.cs` 增加：

1. 两个文件各改一处 → 都写入、结果含 `[1/2]`/`[2/2]`；
2. 第二个文件 `oldString` 不匹配 → 两个文件都保持原样（原子性）；
3. 同文件多条 → 按顺序应用（等价 `MultiEdit`）；
4. `edits` 为空 → 明确失败提示；
5. `edits[].path` 传相对路径 → 按注入的 `workspaceRootProvider` 锚定到工作区根（对应 §6.2 的嵌套路径自解析）。

实测（2026-12-18）：以上 5 条与既有用例共 29 条（含 `BackgroundShellUnitTest`）全绿。

---

## 七、方案 D / E：本期只登记

### D. 常驻前缀瘦身（−27 万，13%）

- 手段：`AGENTS.md` 只留行为约束（约 3K 字符），事实性章节改「见 AGENTS.md，需要时 Read」；或把 `WorkspaceAgentsMd.DefaultPromptMaxChars` 从 20000 降到 6000（`WorkspaceAgentsMd.cs:106`，已有「截断 + 标题大纲 + 按需 Read」机制）。
- 不落码原因：`AGENTS.md` 是**行为约束**（结论先行、证据可核、方案暂停确认、安全边界），砍哪一条都会改变模型行为，需要产品口径确认；且固定前缀命中缓存时只按 10% 计费，收益主要体现在「token 用量」指标与首字延迟，不是账单。

### E. 长任务下沉 + 软预算（本期不做）

- 手段：`playwright install` / `dotnet build` / `npm install` 走 `Task` 子代理或同步 `Bash`（15 分钟超时）；每轮工具调用软预算（如 60 次）到线注入「先汇报进度再继续」。
- 不落码原因：软预算需要新的交互语义（到线后 UI 如何呈现、用户如何续跑），属产品决策；A 落地后本条的大部分收益已被覆盖。

---

## 八、风险与回滚

| 风险 | 影响面 | 处置 |
|------|--------|------|
| `untilExit` 长等待被误用（模型对交互式进程传 true） | 单次工具调用最长 600 秒 | 描述里限定「构建/下载/安装」；600 秒上限；Esc 可取消 |
| 参数预算让模型「忘了自己写过什么」 | 需要回看时多一次 `Read` | 占位符保留 `path` 与字符数；失败调用不压缩 |
| `BatchEdit` 整批失败导致一次改不动 | 一次调用 | 错误信息定位到「第 N 条 + 哪个文件」，模型改一条重试即可；与 `MultiEdit` 语义一致 |
| 工具描述变化导致前缀缓存失效一次 | 部署后首轮 | 一次性成本，不做特殊处理 |

---

## 九、实施顺序与交付物

| 步骤 | 内容 | 依赖 |
|------|------|------|
| 1 | A：`ScriptToolPlugin` + 折叠函数 + 描述 | 无 |
| 2 | C：`FileEditOperation`、`BatchEditFilesAsync`、注册、`CoreTools`、描述 | 无 |
| 3 | B：`ToolResultBudgetChatClient` + `TokenBudgetOptions` + appsettings | 无 |
| 4 | 单测：`BackgroundShellUnitTest`、`EditToolUnitTest`、`TokenBudgetUnitTest` | 1–3 |
| 5 | 构建与测试验证 | 4 |
| 6 | **人工发包** `LuBan.AIAgent` 并提升 agent 侧版本 | 5 |

### 5.x 验证记录（2026-12-18 实际执行）

- 构建：`LuBan.AIAgent` 与 `LubanAgentCore` 均 0 警告 0 错误；`LubanAgentWebHost` 因宿主进程（PID 41112）与 VS 锁 `LubanAgentCore.dll`，改用 `-p:BuildProjectReferences=false -p:OutDir=<临时目录>` 单独校验，0 错误。全量 `LubanAgent.slnx` 需停掉运行中的 WebHost 再跑。
- 测试：`LuBan.UnitTestProject` 改动后 1367 条、失败 70；把改动 `git stash` 后基线 1358 条、失败同样 70 —— 失败集合完全相同（Redis/SqlSugar/Lua/RAGFlow/后台任务等既有环境依赖用例），**本次改动零新增失败**，净增 9 条新用例全通过。
- `BatchEdit` 常驻 schema 实测 1094 字符（整个文件系统工具组 schema 8715 字符），约 275 token/请求：换来的是省掉每次 `load_tools` 的中途加载（会打断前缀缓存），净收益为正。
- `LubanAgent.Tests` 全量 1712 条：1711 通过、1 跳过、0 失败。

- A/C 在 `luban-framework`（独立 git 仓库，`PackageReference` 引用），**必须发包后**才进产品；本期不改版本号、不发包，按仓库约定交给人工（`AGENTS.md`「打包与版本」）。
- B 在 `luban-agent/LubanAgentCore`，构建即生效。
- 真机复测口径（发包后由人工执行）：同一会话复跑「装驱动 + 生成页面」任务，对比 `llm-audit` 的 `request_count`、`input` 总和、`toolResultChars`；预期请求数 43 → ≤20，输入 ≤70 万。

---

## 十、验收标准

1. `BashOutput(untilExit=true)` 对「先打进度再退出」的进程只产生 1 次工具调用、1 次模型请求。
2. 成功的 `Write` 之后，下一次请求的 `historyChars` 不随正文增长（参数被压缩），且 `path` 仍在上下文里。
3. `BatchEdit` 在任一子项失败时，磁盘上所有目标文件字节不变。
4. 两个测试工程全绿（`LuBan.UnitTestProject.csproj`、`LubanAgent.Tests.csproj`）；`LuBan.FrameWork.sln` 与 `LubanAgent.slnx` 构建无新增警告。框架测试工程存在 70 条既有环境依赖失败（Redis/SqlSugar/Lua 等，与本次改动无关），验收口径为「失败集合与基线一致」。
5. 关闭 `ToolArgumentBudgetEnabled` 后，请求与改动前逐字节一致（可用 `RequestDumpChatClient` 对比）。
6. `ToolConcurrencyPolicy.RequiresSerialization("BatchEdit")` 为 true（`ToolConcurrencyPolicyUnitTest`）。

---

## 十一、落码后的深度审查修订（2026-12-18）

对已落地代码做逐行复核，发现并修正以下问题；每条都补了守门测试。

| 级别 | 问题 | 影响 | 处置 |
|------|------|------|------|
| 高 | `BatchEdit` 未登记 `ToolConcurrencyPolicy.FileSystemTools` | 同轮并发下它不受工作区串行闸门约束，可能与 `Write`/`Edit` 撞同一文件（丢更新/读到半写状态） | 登记 + 新增 `ToolConcurrencyPolicyUnitTest` 守门；agent 侧 `ToolConcurrencyGateUnitTest` 的名单等发包后同步 |
| 高 | 参数预算只扫**顶层**字符串参数，`MultiEdit`/`BatchEdit` 的正文在 `edits[].newString` 里 | 这两个工具的「写完就忘」实际从未生效，方案 B 只覆盖了 `Write`/`Edit` | 增加数组元素递归压缩（物化基本类型字段，遇嵌套对象整体放弃）；占位符取元素自己的 `path` |
| 中 | `untilExit=true` 漏传 `waitSeconds` 时立刻返回 `running` | 模型以为等不到，继续轮询，正好回到要消除的空转 | 该组合按 300 秒等；描述同步写明 |
| 中 | `BatchEdit` 分组用 `OrdinalIgnoreCase` | Linux/macOS 上 `A.txt` 与 `a.txt` 被并成同一文件，第二条编辑落到错误目标 | 比较器随平台切换 |
| 中 | 结果首句与工具描述宣称「原子提交」 | 写盘阶段 IO 失败会出现部分写入，与描述不符 | 改为「全部校验通过才写盘」，并在写盘失败时明确回报已写入数量 |
| 中 | `BuildEditContext` 原样带回整行 | 压缩产物（单行几万字符）会把结果顶爆，8000 上限只能整块跳过 | 单行截断到 240 字符并标注原长 |
| 低 | `ToolDisplayNames` 缺 `BatchEdit` | UI 显示原始工具名、无图标 | 补「跨文件批量编辑」/🛠️ |
| 低 | `untilExit` 等待期间占用工作区租约（未在描述里说明） | 模型若把 `BashOutput(untilExit)` 与文件工具并发发出，那几个调用会一起等到构建结束 | 描述里写明不要混发 |

审查后验证：框架测试 1370 条、失败 70（与基线 1358 条 / 失败 70 同一集合，净增 12 条新用例全通过）；`LubanAgent.Tests` 1715 条，1714 通过 / 1 跳过 / 0 失败。