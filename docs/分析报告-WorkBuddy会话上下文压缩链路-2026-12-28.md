# WorkBuddy 会话上下文压缩链路深度分析

> 分析日期：2026-12-28  
> 会话标题：**设计定时任务功能界面方案**  
> 会话前缀：`0eecd28d…`  
> 工作区：`D:\WorkBench\Walle\luban`  
> WorkBuddy 版本：`5.13.2`  
> 分析截止：会话流水最后更新至 `21:42:06`；压缩事件统计截至日志中可确认的 `18:47:56`。  
> 数据来源：WorkBuddy 会话 JSONL、运行日志、产品配置缓存、`models.json`、安装目录中的 CLI Bundle。本文不记录任何 API Key。

---

## 1. 结论摘要

1. **截图中“开始写设计文档”之后的两次压缩属实**：分别发生在 **17:40:04–17:40:47** 和 **17:51:34–17:53:26**。两次都发生在正式写 Markdown 正文之前的代码核对阶段，而不是文档生成过程中。
2. **写文档前上下文已经接近上限**：17:38:51 的 `context-usage` 为 **177,195 tokens**，其中对话内容 **136,001**、MCP **18,645**、工具 **17,172**、系统提示 **3,878**、技能 **1,499**。随后 Agent 又连续执行大量 Bash/Read/Grep，迅速把上下文推到约 **200k** 的紧急压缩线。
3. **触发阈值存在“模型窗口未知”的回退路径**：当前实际模型为 `custom-local:deepseek-v4.1-flash-1214`，自定义模型配置中没有 `contextWindow` / `maxInputTokens`；日志持续显示 `tokenCount=.../unknown`。运行时未能匹配内置 `deepseek-v4.1-flash` 的窗口元数据，最终回退到代码默认的 **200,000 token 自动压缩窗口**。
4. **压缩是紧急止损，不是彻底重建上下文**：策略为 `emergency-auto` / `MaxToken`。压缩前会中断当前流、创建检查点、按边界保留近期历史、净化图片，再调用 `CONTEXT_SUMMARY` 摘要 Agent；摘要完成后自动发送 continue 消息续跑。
5. **第二次压缩摘要撞到输出上限**：17:51 那次摘要模型请求输入 **146,507 tokens**、输出 **24,000 tokens**，`finish_reason=length`，耗时 **112.4 秒**。摘要可能不完整，随后 Agent 又重新核对代码，形成“压缩—重读—再次膨胀”的循环。
6. **整个会话并非只有两次压缩**：截至 18:47 日志可确认共有 **5 次**自动压缩：17:05、17:40、17:51、18:11、18:46。前一次发生在 HTML 方案讨论阶段；后两次发生在文档初稿写入后的继续修改阶段。用户截图对应的“开始写设计文档”窗口内是其中第 2、3 次。
7. **截图里的 `2026-12-28-task-subagent-rename-design.md` 不是本次定时任务文档**。它是当天 11:51 创建、13:29 修改的既有参考文档，17:53 被 Agent 读取作为结构参考。本次正式文档 `2026-12-28-scheduled-task-design.md` 在 **18:07:19** 首次写入，初始大小 **79,428 bytes**，后续到 18:54 被修改至 **106,716 bytes**。

---

## 2. 数据来源与统计口径

### 2.1 主要数据源

| 数据 | 路径 | 用途 |
|---|---|---|
| 会话流水 | `C:\Users\yswen\.workbuddy\projects\d-WorkBench-Walle-luban\0eecd28d-3370-4b81-a746-b9781c61fb39.jsonl` | 用户消息、工具调用、`context-usage`、模型用量、会话事件 |
| 早期运行日志 | `C:\Users\yswen\.workbuddy\logs\2026-12-28\luban__827df22698087273164f200566376fe6.old.log` | 18:30 日志轮转前的压缩链路 |
| 当前运行日志 | `C:\Users\yswen\.workbuddy\logs\2026-12-28\luban__827df22698087273164f200566376fe6.log` | 18:30 后的压缩链路 |
| 自定义模型配置 | `C:\Users\yswen\.workbuddy\models.json` | 实际模型 ID、供应商、工具/图片/推理能力；不含窗口字段 |
| 产品配置缓存 | `C:\Users\yswen\.workbuddy\cache\conversation-product-spill\acc-product-config-v3-*.json` | 内置模型窗口、`tokenUsageThresholds`、功能开关 |
| CLI Bundle | `D:\Program Files\WorkBuddy\versions\5.13.2\resources\app.asar.unpacked\cli\dist\codebuddy-lite-wb.mjs` | 压缩策略、状态机、摘要、续跑等实现逻辑 |
| 设计文档 | `D:\WorkBench\Walle\luban\luban-agent\docs\superpowers\specs\2026-12-28-scheduled-task-design.md` | 最终产物与写入时间 |

### 2.2 Token 口径不能混用

本次分析中出现了多套 token 数字，含义不同：

| 指标 | 来源 | 含义 |
|---|---|---|
| `contextTokens` | JSONL 的 `context-usage` 事件 | WorkBuddy 对当前上下文的分类估算，包含 system、conversation、tools、MCP、skills 等 |
| `prompt_tokens` | 模型网关 `qua.end` 日志 | 单次模型请求实际计费/上报的输入 token |
| `shouldCompact totalTokens` | `[shouldCompact]` 日志 | 最近一次 usage 的输入 token，再加上尾部工具结果的估算 token |
| `tokenCount` | `[Compact] session=...` 日志 | 压缩管理器决策时使用的 token 数，与 `shouldCompact` 可能存在小幅差异 |
| `estimated tokens` | `Summary Agent succeeded` | 摘要文本的粗略 token 估算，不等于摘要模型 API 的 `completion_tokens` |

因此，`177,195`、`199,286`、`200,000`、`166,343` 不能直接互相替代。

---

## 3. 会话背景

该会话最初围绕“定时任务功能界面方案”展开，前面已经经历多轮：

1. 生成 UI 方案 HTML；
2. 根据截图调整界面；
3. 补充“新建会话/运行时规则”等交互；
4. 17:39 用户发送“开始写设计文档”；
5. Agent 先核对后端、前端、路由、会话、数据库等代码锚点，再写正式 Markdown。

前序轮次留下了：

- 多轮截图与图片内容；
- 两个较大的 HTML 方案稿，分别约 81KB、106KB；
- 大量代码搜索、文件读取和命令输出；
- 工具 schema、MCP 工具描述、技能说明等固定上下文。

这使得“写文档”开始时，会话并不是一个轻量的新写作上下文。

---

## 4. 关键时间线

### 4.1 上下文总量变化

| 时间 | `contextTokens` | 关键构成 / 说明 |
|---|---:|---|
| 17:06:16 | 44,622 | 第一次压缩后；conversation 3,711、tools 17,063、MCP 18,527 |
| 17:28:34 | 139,754 | 继续 UI/方案讨论后；conversation 103,963、tools 14,920、MCP 16,199 |
| 17:38:51 | **177,195** | 写文档前快照；conversation 136,001、tools 17,172、MCP 18,645、system 3,878、skills 1,499 |
| 18:07:39 | 185,259 | 正式文档首次写入后；conversation 116,859、tools 28,528、MCP 30,975 |
| 18:55:04 | 157,965 | 后续压缩与修改后的快照 |
| 21:42:06 | 200,089 | 会话流水最后阶段的上下文快照 |

17:38:51 的分类占比显示，**对话历史是最大头**，但工具与 MCP 的固定开销也接近 3.6 万 token。

### 4.2 “开始写设计文档”后的两次压缩

#### 第一次：17:40:04 – 17:40:47

| 环节 | 证据 |
|---|---|
| 尾部工具结果估算 | 17:40:04.010：`+1812, totalTokens=200000, threshold=90.0%` |
| 压缩决策 | 17:40:04.161：`tokenCount=199286/unknown`，`historyLen=634`，`compactType=emergency-auto`，`trigger=emergency_threshold` |
| 中断当前流 | 17:40:04.166：`Aborting session for context compaction` |
| 状态切换 | 17:40:04.258：`idle → compacting`，`reason=compact-max-token` |
| 边界裁剪 | 17:40:04.258：`635 items → 325 kept item(s)` |
| 图片净化 | 17:40:04.263：`Sanitized 1 item(s) containing image content` |
| 摘要模型调用 | 17:40:47.53：`request_type=compress`，输入 **166,343**、输出 **8,851**、`finish_reason=stop`、耗时 **42,893ms** |
| 摘要完成 | 17:40:47.599：`Summary Agent succeeded: 6356 estimated tokens` |
| 自动续跑 | 17:40:47.629 发出 `SessionStart(compact)`，随后 `agentService.run` 以 `cli` agent 继续 |
| 压缩后请求 | 17:40:51 左右聊天请求输入约 **46,541 tokens** |

压缩前约 55 秒内，Agent 执行了约 **20 次 Bash**，并有 10 个较大工具结果被外置，合计约 **131KB**。

#### 第二次：17:51:34 – 17:53:26

| 环节 | 证据 |
|---|---|
| 尾部工具结果估算 | 17:51:33.891：`+3545, totalTokens=200535, threshold=90.0%` |
| 压缩决策 | 17:51:33.978：`tokenCount=198669/unknown`，`historyLen=260`，`emergency_threshold` |
| 中断当前流 | 17:51:34.001：`Aborting session for context compaction` |
| 状态切换 | 17:51:34.069：`idle → compacting` |
| 边界裁剪 | 17:51:34.069：`261 items → 260 kept item(s)` |
| 摘要模型调用 | 17:53:26.72：输入 **146,507**、输出 **24,000**、`finish_reason=length`、耗时 **112,431ms** |
| 摘要完成 | 17:53:26.753：`Summary Agent succeeded: 11548 estimated tokens` |
| 自动续跑 | 17:53:26.810 发出 `SessionStart(compact)`，随后继续执行 |
| 压缩后请求 | 17:53:30 左右聊天请求输入约 **53,697 tokens** |

17:40:51–17:51:34 的约 11 分钟内，Agent 共执行约 **97 次工具调用**：

- Bash：83 次；
- Read：13 次；
- Grep：1 次；
- 43 个较大工具结果被外置，合计约 **699.9KB**。

这说明第二次压缩的直接诱因是**高密度代码检索与文件读取**，而不是最终 Markdown 正文本身。

### 4.3 完整压缩记录

截至 18:47，日志中可确认 5 次自动压缩：

| # | 开始时间 | 决策 token | history/items | 边界保留 | 摘要估算 | 摘要 API 用量 | 结束时间 |
|---:|---|---:|---:|---:|---:|---|---|
| 1 | 17:05:31 | 200,407 | historyLen 309 | 310 → 310 | 4,541 | 162,885 in / 7,714 out，stop，34.9s | 17:06:06 |
| 2 | 17:40:04 | 199,286 | historyLen 634 | 635 → 325 | 6,356 | 166,343 in / 8,851 out，stop，42.9s | 17:40:47 |
| 3 | 17:51:34 | 198,669 | historyLen 260 | 261 → 260 | 11,548 | 146,507 in / 24,000 out，**length**，112.4s | 17:53:26 |
| 4 | 18:11:37 | 193,312 | historyLen 377 | 377 → 376 | 13,307 | 156,096 in / 22,082 out，stop，88.5s | 18:13:06 |
| 5 | 18:46:05 | 203,504 | historyLen 365 | 365 → 364 | 11,177 | 167,032 in / 24,000 out，**length**，110.9s | 18:47:56 |

> 第 4 次压缩前，`shouldCompact` 曾记录 `+17461, totalTokens=209326`，而压缩决策行记录 `tokenCount=193312`。这再次说明尾部工具结果估算与压缩管理器快照不是同一口径。

### 4.4 正式文档写入时间

- 18:07:19：模型返回 `finish_reason=tool_calls`，其中 `completion_tokens=34,828`、`prompt_tokens=160,242`；
- 18:07:19：`Write` 工具开始执行；
- 18:07:19：`Write` 成功，耗时 106ms；
- 文件首次创建大小：**79,428 bytes**；
- 18:54:25：文件最后一次修改，大小变为 **106,716 bytes**。

因此，两次截图中可见的压缩发生在文档初稿写入之前；18:11 和 18:46 的压缩发生在后续继续修改文档阶段。

---

## 5. 压缩链路处理机制

### 5.1 端到端链路

```mermaid
sequenceDiagram
    participant U as 用户 / UI
    participant SM as SessionManager / 状态机
    participant Gate as shouldCompact / MaxToken 策略
    participant Store as JSONL / Checkpoint / History
    participant Sum as ContextSummaryAgent
    participant M as 模型网关

    U->>SM: 发送“开始写设计文档”
    loop 每次工具结果返回
        SM->>Gate: 估算 usage + 尾部工具结果 token
        Gate-->>SM: 低于阈值则继续，达到阈值则触发
    end

    Gate->>SM: emergency_threshold / force compact
    SM->>M: abort 当前流式请求
    SM->>Store: flush history + 创建文件检查点
    SM->>SM: idle -> compacting
    SM->>Gate: 执行 MaxToken 压缩策略
    Gate->>Gate: 选择压缩边界、保留近期历史
    Gate->>Gate: 图片内容净化为文本占位
    Gate->>Sum: runOneTime(CONTEXT_SUMMARY)
    Sum->>M: 发送摘要请求（携带待压缩历史）
    M-->>Sum: 返回 summary；可能 finish_reason=length
    Sum-->>Gate: <conversation_history_summary>...</conversation_history_summary>
    Gate->>Store: 提交压缩边界、刷新 historyReload
    Gate->>SM: post-compact hooks
    SM->>M: 自动发送 continue 内部消息并续跑
    SM-->>U: UI 展示“上下文已压缩”和后续执行过程
```

### 5.2 第一步：Token 观测与尾部工具结果估算

运行时先从最近一次模型 usage 取得 `inputTokens`，再通过 `TokenUtils.estimateTrailingToolResultTokens` 估算尚未进入模型 usage 的尾部工具结果：

```text
[shouldCompact] Added trailing tool result tokens:
+1812, totalTokens=200000, source=live-input,
isSubAgent=false, threshold=90.0%
```

这解释了为什么工具调用刚返回时，即使上一次模型请求的 `prompt_tokens` 还没到 200k，也可能立即触发压缩。

### 5.3 第二步：触发判定、冷却与去重

代码中可以确认以下保护：

- `activeCompactions` WeakSet：同一会话已有压缩任务时跳过，避免并发压缩；
- 30 秒冷却：`lastCompactTimestamp` 后短时间内重复检查会输出 `Skip: cooldown`；
- 待授权/待回答中断存在时，压缩会延后，避免 UI 弹窗状态卡死；
- 子智能体有单独判断，避免无意义压缩循环；
- 压缩前会检查 `hasMeaningfulNewHistorySinceLastCompact`，避免压缩后没有新内容又反复压缩；
- 自动压缩开关 `autoCompactEnabled=false` 且非强制压缩时会跳过。

本次日志中的触发类型是：

```text
compactType=emergency-auto
trigger=emergency_threshold
force=true
routing to strategy: MaxToken
```

### 5.4 第三步：中断当前流并切换状态

`abortCurrentStreamAndWait` 会：

1. 标记当前流为 `silentAbort`；
2. 设置 `userInitiatedAbort` 元数据；
3. 调用 `abortController.abort(new CompactionAbortError())`；
4. 最多等待 5 秒让状态机回到 idle；
5. 若仍未 idle，则强制回到 idle；
6. 重建新的 `AbortController` / `AbortSignal`，避免旧取消信号污染后续续跑。

随后状态机输出：

```text
event=COMPACT_STARTED
from=idle
to=compacting
reason=compact-max-token
```

日志中还出现 `AGENT_STARTED`、`MODEL_REQUEST_STARTED`、`AGENT_ENDED` 在 `compacting` 状态下被忽略的 Warning。这是因为摘要 Agent 作为压缩流程内部的一次性调用运行，状态机不把它当成普通主 Agent 回合；这些 Warning 本身不代表压缩失败。

### 5.5 第四步：检查点、历史边界与图片净化

压缩前会调用 `checkpointHost.createCheckpoint(session)` 保存文件检查点；随后 `flushHistory` 等待历史写入锁完成。

`smartTrimHistoryForMaxToken` 调用 `HistoryUtils.getCompactionBoundaryHistory`：

- 从最近的压缩摘要/摘要边界或会话分隔符之后开始保留；
- 过滤 `providerData.isSystemWarning` 的系统警告项；
- 输出 `N items → M kept item(s)`。

这解释了两次明显不同的裁剪结果：

- 17:40：`635 → 325`，因为上一轮压缩边界后保留了约一半历史；
- 17:51：`261 → 260`，因为第二次压缩前的近期历史几乎都位于上一次摘要边界之后，智能边界只能保留这些近期条目，旧内容主要由摘要替换。

摘要前还会执行 `sanitizeItemsForSummaryAgent`：

- 把 `image_blob_ref` / `input_image` 替换成 `[Image: 文件名]` 文本；
- 避免图片字节进入摘要模型；
- 本次三次压缩均记录了 `Sanitized 1 item(s) containing image content`。

### 5.6 第五步：调用 ContextSummaryAgent

`runContextSummary` 的处理顺序是：

1. 渲染 `context-summary-max-token-prompt`；
2. 过滤自定义输入项；
3. 过滤系统提醒；
4. 净化图片内容；
5. 用 `fillFunctionCallResultHistory` 补齐工具调用与结果配对；
6. 解析摘要模型和模型设置；
7. 调用 `agentService.runOneTime(CONTEXT_SUMMARY, ...)`；
8. 参数包含 `maxTurns: 1`、`failOnContentFilter: true`；
9. 返回文本被包装为：

```xml
<conversation_history_summary>
...
</conversation_history_summary>
```

如果第一次摘要失败或为空，会尝试把最后一批工具结果替换为截断占位符后重试一次；仍失败则走本地 `truncateAndCompactAsFallback`，用工程化截断/压缩生成兜底摘要，而不是调用 LLM。

### 5.7 第六步：提交压缩结果并自动续跑

摘要成功后，运行时会：

1. 提取 `<conversation_history_summary>` 或 `<summary>` 中的正文；
2. 调用 `markCompactionComplete`，设置 `lastCompactTimestamp`、`hasCompactedHistory`；
3. 发出 `historyReloadSubject`，让会话历史视图重新加载；
4. 执行 PostCompact hooks；
5. 提交压缩边界并持久化；
6. 调用 `sendContinueMessage`。

续跑消息是内部用户消息，内容大致为：

```text
Please continue with the conversation based on the summarized context above.
Maintain the same level of detail and helpfulness as before the summarization.
```

该消息带有 `isCompactInternal=true` 和压缩类型元数据，不会被当成普通用户输入。日志中可以看到 `SessionStart(compact)`、解析 `cli` agent、`agentService.run` 完成等记录。

### 5.8 第七步：UI 呈现

UI 上的“上下文已压缩”是压缩生命周期和压缩边界的前端呈现，不等同于一条普通助手消息。会话 JSONL 中可查询到 `context-usage`、`acp-terminal-state`、压缩摘要相关 providerData 和内部续跑消息；前端根据压缩开始/结束、历史重载和终态事件渲染标记。

---

## 6. 根因分析

### 6.1 直接根因：自定义模型窗口元数据缺失，回退到 200k 默认窗口

`models.json` 中实际使用的自定义模型 `deepseek-v4.1-flash-1214` 只有供应商、URL、工具/图片/推理能力等字段，没有：

- `contextWindow`；
- `maxInputTokens`；
- `maxOutputTokens`。

产品配置缓存中虽然存在内置模型 `deepseek-v4.1-flash` 的元数据：

```json
{
  "id": "deepseek-v4.1-flash",
  "maxInputTokens": 1000000,
  "maxOutputTokens": 128000,
  "contextWindow": {
    "defaultLength": 300000,
    "supportedLengths": [300000, 600000, 1000000]
  }
}
```

但实际请求模型 ID 是 `custom-local:deepseek-v4.1-flash-1214`，日志中的 `tokenCount=.../unknown` 表明运行时没有匹配到该窗口配置。

Bundle 中的关键逻辑可概括为：

```ts
// 未解析到模型预算时，resolveSessionContextBudget 返回 undefined
function resolveCompactTriggerAt(budget, threshold, settingsWindow) {
  if (budget) {
    return (resolveWindowBase(settingsWindow) ?? budget) * threshold;
  }
  // 预算缺失时直接返回默认自动压缩窗口
  return getAutoCompactWindow(settingsWindow);
}

// 默认窗口：200000，允许范围 100000 ~ 1000000
let DEFAULT_AUTO_COMPACT_WINDOW = 200000;
```

产品配置中的阈值为：

```json
{
  "inputTokens": {
    "warning": 0.6,
    "critical": 0.7,
    "emergency": 0.9,
    "preMessage": 0.5
  }
}
```

在有明确预算时，90% 阈值会参与计算；但在本次“预算 unknown”的路径下，触发点实际落在默认 **200,000** 窗口附近。日志仍打印 `threshold=90.0%`，容易让人误以为分母是 222,222 或其他明确窗口。

### 6.2 起始上下文过高

17:38:51 已经有 177,195 tokens，距离约 200k 的实际触发线只剩约 2.3 万 token。此时用户才刚发送“开始写设计文档”。

高基数来自前序多轮设计：

- 对话内容 136,001 tokens；
- 两个 HTML 方案稿和截图；
- 多轮代码检索；
- 工具、MCP、技能 schema 等固定开销。

因此第一次压缩并非“写文档写爆了”，而是旧上下文已经处于临界状态。

### 6.3 写文档前的代码考古产生大量工具结果

Agent 为了保证设计文档中的文件、符号、行号和接口准确，进行了密集核验：

- 第一轮 55 秒内约 20 次 Bash；
- 第二轮约 11 分钟内约 97 次工具调用；
- 大量 `grep/rg/find/cat/sed/Read` 输出进入历史；
- 43 个大结果虽被外置到 blob 文件，但引用、摘要和后续读取仍会回到上下文。

工具结果具有“即时进入历史、后续每轮重复携带”的特点。即使单次输出被外置，也不能完全消除其在当前会话中的 token 成本。

### 6.4 紧急压缩保留了太多近期内容

`MaxToken` 策略优先保证连续性，会保留压缩边界之后的近期条目。第二次压缩时：

```text
261 items → 260 kept item(s)
```

几乎没有删除近期 item。旧历史虽然被摘要替换，但最近的工具调用、文件读取和命令输出仍在上下文中，因此压缩后基线仍有 5.3 万 token。

随后 Agent 继续核验代码，约 14 分钟后再次接近 200k。

### 6.5 摘要 Agent 自身输入很大，且第二次输出被截断

压缩摘要不是“只看最后一轮”，而是读取待压缩历史。两次写文档窗口内的摘要请求分别输入：

- 166,343 tokens；
- 146,507 tokens。

第二次摘要输出达到 **24,000 tokens** 后以 `finish_reason=length` 结束。这说明摘要任务本身也接近输出上限，可能造成：

- 关键文件路径或行号丢失；
- 决策理由不完整；
- 工具调用结论被压缩过度；
- Agent 为了补全信息重新读取文件。

这会形成负循环：

```text
上下文膨胀 → 紧急压缩 → 摘要截断/信息丢失 → 重新读代码 → 工具结果再次膨胀 → 再次压缩
```

### 6.6 固定工具与 MCP 开销偏高

17:38:51 时：

- tools：17,172 tokens；
- MCP：18,645 tokens；
- skills：1,499 tokens；
- system：3,878 tokens。

合计约 **41,194 tokens**。到 18:07:39，tools 与 MCP 分别上升到 28,528 和 30,975，说明工具结果或 MCP 相关内容也在增长。对于纯文档写作任务，这些固定能力面并非都必要。

### 6.7 任务组织方式放大了问题

“写设计文档”被 Agent 执行成了：

1. 全仓代码搜索；
2. 多文件读取；
3. 行号核验；
4. 参考旧文档；
5. 最后一次性写大文档。

调研、核验、写作三种工作混在同一个长会话中，且没有先把调研结论沉淀成精简笔记，导致所有原始工具输出都留在上下文里。

---

## 7. 为什么截图里像“写文档时压缩”，实际却不是正文生成导致

截图中的文件标签是 `2026-12-28-task-subagent-rename-design.md`，但该文件：

- 创建时间：11:51；
- 最后修改：13:29；
- 17:53 被 Agent 读取，用于参考设计文档结构。

本次定时任务文档是另一个文件：

```text
docs/superpowers/specs/2026-12-28-scheduled-task-design.md
```

它在 18:07 才首次写入。两次压缩分别结束于 17:40:47 和 17:53:26，均早于正式写入。

因此更准确的表述是：

> Agent 在“为写文档做代码锚点核验”的阶段触发了两次上下文压缩；压缩后继续调研并最终写文件。

---

## 8. 影响评估

### 8.1 时间成本

写文档窗口内两次压缩的摘要模型耗时：

- 第一次：42.9 秒；
- 第二次：112.4 秒。

合计约 **155.3 秒**，还不包括中断、检查点、历史提交、续跑和重新读取代码的时间。

### 8.2 Token 成本

两次摘要模型调用合计：

- 输入：166,343 + 146,507 = **312,850 tokens**；
- 输出：8,851 + 24,000 = **32,851 tokens**。

压缩本身也会产生模型调用成本，并且摘要请求需要携带大量待压缩历史。

### 8.3 连续性风险

压缩会改变历史前缀和缓存状态，可能导致：

- 前缀缓存失效；
- 已确认的行号、接口名、文件路径被摘要遗漏；
- Agent 重复读取同一文件；
- 多轮工具调用的上下文关联变弱；
- 用户看到“上下文已压缩”后，Agent 行为出现短暂重复核验。

### 8.4 体验问题

用户感知到的是“只是让它写个文档，为什么连续压缩”。但从链路看，本质是长会话、大工具输出、未知窗口回退和紧急摘要共同造成的。

---

## 9. 改进建议

### 9.1 使用侧：立即可以执行

1. **调研与写作拆会话**
   - 先在一个会话中完成代码调研，输出 `research-notes.md`；
   - 新开会话，只携带调研笔记、需求和文档模板写正文。

2. **上下文到 15 万左右主动处理**
   - 不要等 `emergency_threshold`；
   - 可主动 `/compact`，或把关键决策落盘后新开会话。

3. **限制代码检索范围**
   - 优先使用精确符号搜索，例如 `rg -n "SessionRepository" --glob "*.cs"`；
   - 避免大范围 `grep -rn ... -A80`；
   - Read 使用 `offset/limit` 分段读取；
   - 同一文件不要重复整文件读取。

4. **减少非必要固定上下文**
   - 纯文档任务可暂时禁用无关 MCP、技能和工具；
   - 避免并行加载大量无关仓库或目录。

5. **大输出先落盘再摘要**
   - 命令输出重定向到临时文件，只让模型读取摘要或关键片段；
   - 对长日志、搜索结果和文件内容先做裁剪。

### 9.2 WorkBuddy 配置与验证

1. **补齐自定义模型窗口元数据**
   - 若当前版本支持在自定义模型配置中填写上下文窗口、最大输入/输出 token，应为 `custom-local:deepseek-v4.1-flash-1214` 补齐；
   - 数值必须以模型网关和供应商实际限制为准，不能直接照搬内置模型的 1M。

2. **验证模型 ID 映射**
   - 检查自定义模型 ID 是否能匹配内置 `deepseek-v4.1-flash` 的元数据；
   - 若不能匹配，应在客户端配置中显式声明窗口，而不是让运行时落入 `/unknown`。

3. **高级环境变量**
   - Bundle 中可见 `CODEBUDDY_AUTO_COMPACT_WINDOW`，支持 `100000`–`1000000` 或 `100k/1m` 形式；
   - 也可见 `CODEBUDDY_AUTOCOMPACT_PCT_OVERRIDE` 等阈值覆盖变量；
   - 这些属于版本相关高级配置，修改前应先确认当前 WorkBuddy 版本支持，并在测试会话验证。

4. **检查摘要模型输出上限**
   - 第二次和第五次摘要均出现 `finish_reason=length`；
   - 若 WorkBuddy 支持为 `CONTEXT_SUMMARY` 选择模型或调整输出上限，应使用输出空间更大的模型；
   - 若不支持，应减少单次送入摘要的历史量，避免摘要任务本身撞顶。

### 9.3 对 LubanAgent 自研同类能力的借鉴

如果 LubanAgent WebHost/Agent 后续要实现类似上下文压缩，建议在设计中明确以下能力：

| 优先级 | 能力 | 说明 |
|---|---|---|
| P0 | 模型预算来源可观测 | 记录模型元数据、供应商限制、实际 `prompt_tokens`、尾部工具估算和最终触发值，避免 `/unknown` 后静默回退 |
| P0 | 未知窗口显式降级 | 无法确定窗口时，应在 UI/日志中明确“使用保守默认值”，而不是只显示 `unknown` 和 90% |
| P0 | 工具结果预算 | 在工具结果进入历史前做大小限制、外置、摘要和分页，避免大输出直接撑爆上下文 |
| P1 | 压缩边界策略 | 按用户回合、工具批次、文件写入边界选择压缩点，避免在工具调用中间强制中断 |
| P1 | 摘要契约 | 摘要必须保留决策、文件路径、符号、行号、待办、未验证项和用户约束；摘要输出长度需要可观测 |
| P1 | 压缩后校验 | 压缩后检查关键锚点是否存在；缺失时只允许按需重读，避免全量重读 |
| P2 | 压缩谱系 | 持久化 `compactionId`、触发原因、压缩前后 token、保留 item 数、摘要 token、是否截断 |
| P2 | 缓存友好 | 尽量在稳定前缀边界压缩，减少前缀缓存失效；压缩后明确哪些缓存可复用 |
| P2 | UI 可解释 | 展示“为什么压缩、压缩了什么、摘要是否完整、压缩后剩余上下文”，而不是只显示“上下文已压缩” |

---

## 10. 只读排查命令

### 10.1 定位会话文件

```powershell
Get-ChildItem "$env:USERPROFILE\.workbuddy\projects\d-WorkBench-Walle-luban" `
  -Filter "0eecd28d*" |
  Select-Object Name,Length,LastWriteTime
```

### 10.2 检索压缩链路

```powershell
$log = "$env:USERPROFILE\.workbuddy\logs\2026-12-28\luban__827df22698087273164f200566376fe6.old.log"

Select-String -Path $log -Pattern `
  "0eecd28d.*(\[Compact\] session=|COMPACT_STARTED|Smart boundary trim done|Summary Agent succeeded|sendContinueMessage)"
```

### 10.3 检索上下文用量

会话 JSONL 中筛选 `context-usage`：

```powershell
Select-String -Path "$env:USERPROFILE\.workbuddy\projects\d-WorkBench-Walle-luban\0eecd28d-3370-4b81-a746-b9781c61fb39.jsonl" `
  -Pattern '"type":"context-usage"'
```

---

## 11. 附录：关键证据索引

### 11.1 会话 JSONL

- `L326`：17:06:16，第一次压缩后的 `contextTokens=44622`；
- `L465`：17:28:34，`contextTokens=139754`；
- `L591`：17:38:51，写文档前 `contextTokens=177195`；
- `L1256`：18:07:39，文档首次写入后的 `contextTokens=185259`；
- `L1953`：18:55:04，`contextTokens=157965`；
- `L2054`：21:42:06，`contextTokens=200089`。

### 11.2 早期日志（`.old.log`）

- `L15035`：17:40:04，`totalTokens=200000`；
- `L15042`：17:40:04，第一次写文档窗口压缩决策；
- `L15056`：`COMPACT_STARTED`；
- `L15058`：`635 items → 325 kept`；
- `L15638`：摘要模型 `166343 / 8851`；
- `L15640`：摘要完成 `6356 estimated tokens`；
- `L15645-L15650`：发送 `SessionStart(compact)` 并续跑；
- `L21240`：17:51:33，`totalTokens=200535`；
- `L21247`：第二次写文档窗口压缩决策；
- `L21267`：`COMPACT_STARTED`；
- `L21269`：`261 items → 260 kept`；
- `L21302`：摘要模型 `146507 / 24000`，`finish_reason=length`；
- `L21304`：摘要完成 `11548 estimated tokens`；
- `L21309-L21314`：压缩后续跑；
- `L27437`：18:07:19，文档写入前聊天请求 `160242 in / 34828 out`；
- `L27442-L27457`：`Write` 工具执行成功。

### 11.3 当前日志

- `L2234`：18:46:05，第 5 次压缩决策 `tokenCount=203504`；
- `L2255`：`365 items → 364 kept item(s)` 边界裁剪；
- `L2286`：摘要模型 `167032 / 24000`，`finish_reason=length`；
- `L2288`：摘要完成 `11177 estimated tokens`。

### 11.4 代码与配置

- Bundle：`D:\Program Files\WorkBuddy\versions\5.13.2\resources\app.asar.unpacked\cli\dist\codebuddy-lite-wb.mjs`
  - `resolveSessionContextBudget`
  - `resolveCompactTriggerAt`
  - `getAutoCompactWindow`
  - `shouldCompact`
  - `abortCurrentStreamAndWait`
  - `smartTrimHistoryForMaxToken`
  - `sanitizeItemsForSummaryAgent`
  - `runContextSummary`
  - `sendContinueMessage`
- 产品配置：`tokenUsageThresholds.inputTokens.emergency = 0.9`
- 内置模型元数据：`deepseek-v4.1-flash`，`maxInputTokens=1000000`，默认窗口 `300000`
- 实际自定义模型：`custom-local:deepseek-v4.1-flash-1214`，`models.json` 未声明窗口字段

---

## 12. 最终判断

这次“写一个文档却压缩两次”的本质不是文档字数，而是：

1. **会话在写作前已经携带 17.7 万 token 的历史与工具上下文；**
2. **代码核验产生了大量实时工具结果；**
3. **自定义模型窗口元数据缺失，使运行时按约 20 万的保守默认窗口紧急压缩；**
4. **压缩策略优先保留近期工具历史，摘要又承担了超大输入和输出截断风险；**
5. **摘要后 Agent 为保证行号和锚点准确再次读取代码，导致上下文快速反弹。**

最有效的规避方式是：**把调研笔记、代码锚点和文档写作拆到不同会话或不同阶段，减少长会话中的全量代码检索，并在上下文到达 15 万前主动压缩或新开会话。**
