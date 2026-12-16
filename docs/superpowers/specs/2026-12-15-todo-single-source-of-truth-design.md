# 待办清单单一真值源设计（方案 A 加固版）

日期：2026-12-15
范围：`luban-framework/LuBan.AIAgent`（TodoWrite 工具、流事件、子代理工具组）、`luban-agent`（Core 宿主 / WebHost / Web 前端）
状态：已实施（2026-12-15；框架 `LuBan.AIAgent` 已改源码，`LubanAgentCore.csproj` 暂以 `TEMP-LOCAL-VERIFY` 直连框架源码，待发版后恢复包引用）

## 0. 结论先行

只把"服务端下发完整清单"做到协议层，**不足以**保证"待办确定后，后续对话提到同一内容时列表不乱变"。要做到这一点，方案 A 必须同时具备五条：

1. **权威清单托管在会话级存储**，工具执行与宿主/前端/门禁/历史恢复都读同一份，不再从 `TodoWrite` 入参反解；
2. **条目有稳定 `id`，`mode=merge` 只允许按 `id`（或归一化后完全一致的 content）修改已有项的 status/activeForm**；匹配不上、有歧义直接整次失败且不改状态，不再"未命中就追加"；
3. **语义无变化不产生新版本、不发事件**（空 merge、原样重发、只读回合、模型复述都算无变化）；
4. **权威清单持久化**，重启、上下文压缩、历史分页、切换客户端后仍是同一份，不依赖进程内静态缓存或已加载消息；
5. **清单变化只来自显式调用**：除"清空会话"外，快照只在 `TodoWrite` 成功且状态变化时更新；新回合开始**不自动清空**已完成清单，服务端也不从用户文本猜测方向。用户中途改变方向、取消或改做新任务时，由模型按提示词与收尾指令显式调用 `TodoWrite(mode=replace)` 提交新清单（或空数组清空），清单随该调用更新。

满足这五条后，"同一内容"的后续对话不会改变清单版本，面板不会抖动；用户真实调转方向时，由显式的 `replace` 改变清单——这是方向变更的正式通道，而不是靠猜测或隐式副作用。

## 1. 背景与根因（复核过的事实）

2026-12-08 `ffbff5e` 起，`TodoWrite` 改为增量语义，但三处消费方仍按"最近一次调用参数 = 完整清单"解析：

| 位置 | 事实 |
|------|------|
| `LubanAgentCore/Agents/NormalAgentProfile.cs:29-35` | 提示词要求首次 `replace`，之后每次 `mode=merge` 只传该步 + 下一项；收尾用"空数组 + merge"；禁止重发完整清单 |
| `luban-framework/LuBan.AIAgent/Tools/Todo/TodoToolGroup.cs:91-95`、`:120-134`、`:179-201` | merge 与进程内静态 `_snapshots` 合并；空变更返回原快照；未命中 content 按新条目追加 |
| `LubanAgentCore/Hosting/AgentRunHandle.cs:665-672`、`:1242-1276` | 收到 `tool.started` 即把参数当权威清单覆盖 `_todos`；忽略 `mode`/`removeCompleted`；空数组视为清空；`_todos` 仅本轮有效（`:155-161`） |
| `LubanAgentWebHost/web/src/stores/chat.ts:519-557`、`:1240-1243`、`:1492-1496`、`:925-933` | 前端 `parseTodos` / `todosFromBlocks` 同样忽略 `mode`；空数组清空；实时帧、快照回退、历史恢复都从参数反解 |
| `LubanAgentWebHost/Services/WebAgentService.cs:103-129`、`:41-44` | 收尾门禁只看最近一次调用参数（merge 增量判不出整体是否完成）；指令文案仍要求"整体重发完整清单"，与系统提示词冲突 |
| `LubanAgent.Tests/AgentTodoTruthUnitTest.cs`、`WebAgentTodoGateUnitTest.cs` | 用例全部是 replace 形态，没有 merge 用例；merge 只在 `FrameworkBudgetUnitTest.cs:205+` 测了框架本身 |

结果：一次 merge 调用的 1–2 条增量被当成整份清单展示；按提示词的"空数组 + merge"收尾又被当成清空；下一轮重新从 0/1 或 1/2 条开始——面板随每一步调用变化。

此外，即使补齐 merge 语义，下列因素仍会让列表在"同一内容"的后续对话里变化：

- 进程内 `_snapshots` 重启丢失，第一次 merge 没有基线；
- 模型改写措辞后 merge 未命中，被追加成新条目（重复项）；
- 上下文压缩后模型忘记原文，重发或部分重发清单；
- 前端在 `tool.started` 就应用参数，工具失败/被拒也会改面板；
- 新一轮开始时前端按"全部已完成"本地清空，与服务端状态不一致。

## 2. 目标与非目标

### 目标

1. 会话待办只有一份服务端权威状态；所有展示与派生逻辑（面板、快照、done、历史恢复、收尾门禁、收尾指令里的当前清单）读取同一份。
2. 清单确定后，不改变清单语义的后续交互——普通问答、只读工具、模型复述当前清单、空 merge、原样 merge、刷新页面、重启进程、上下文压缩后重提——不提升版本、不产生事件、面板内容不变。
3. 同内容不会重复成两条，不会因大小写/空白/全半角差异改写或新增条目。
4. 工具失败、被拒绝、被停止、脏参数都不会改变状态。
5. 更新帧携带完整清单 + 单调版本；旧帧、旧快照、分页加载不会把面板倒退。
6. **方向变更可显式落地**：用户在中途改变方向、取消或改做新任务时，模型用 `TodoWrite(mode=replace)` 提交新清单（保留项可按原文或 `id` 继承身份，未保留的旧项移除）或空数组清空旧清单；模型误用 `merge` 新增/改名时，工具失败并给出指向 `replace` 的可操作错误。服务端不根据用户文本做语义猜测，也不在回合开始隐式改写清单。

### 非目标

- 不做手动勾选/编辑/新增，面板保持只读。
- 不阻止模型用 `replace` 重新规划或清空清单；**不禁止也不做服务端"回合开始自动清空已完成清单"**（那会在用户只是追问同一内容时清掉清单）。
- 不抽象通用"工具状态总线"；本次只服务 `TodoWrite`，接口命名可预留但实现只做待办。
- 不改右侧面板布局、页签、i18n 文案与只读语义。
- 不把语义相近（改写措辞）自动判为同一条目——那属于猜测模型意图，不做模糊匹配。
- 不在服务端根据用户措辞判定"调转方向"——方向是否变更只有模型能结合上下文判断，服务端只保证显式 `replace` 能无障碍落地、误用 `merge` 时被明确引导。

## 3. 核心不变量（验收口径）

| 编号 | 不变量 | 可测口径 |
|------|--------|----------|
| I1 | 单一真值 | 展示、快照、done、历史、门禁、提示词注入全部来自同一 `TodoSnapshot`；代码里不存在从 `TodoWrite` 参数推导展示清单的路径 |
| I2 | 完整清单 + 单调版本 | 每个更新载荷都带完整有序 `todos` 与 `revision`；消费端只接受 `revision > 当前`，等值/更小忽略 |
| I3 | 无变化不发布 | 新状态与当前状态语义相等时：不递增 revision、不落库、不发事件；工具返回"清单未变化"及当前清单 |
| I4 | 条目身份稳定 | 在两次 `replace` 之间，条目的 `id`/content/顺序/条目数不被 `merge` 改动（仅 `removeCompleted` 可显式删已完成项） |
| I5 | 严格合并 | `merge` 中任何一项无法唯一匹配已有条目 → 整次失败，状态不变；不存在"未命中追加" |
| I6 | 基线持久化 | 重启后重新加载的 `TodoSnapshot` 与重启前一致；上下文压缩、历史分页不影响待办状态 |
| I7 | 只在成功后发布 | 事件在工具成功且状态确实变化后发出；`tool.started`、失败、拒绝、停止均不改变状态 |
| I8 | 写操作显式 | `mode` 必须显式传 `replace` 或 `merge`，缺失/未知值整次失败；不再有"忘传 mode 按 replace 覆盖"的隐式路径 |
| I9 | 变更只由显式动作触发 | 除"清空会话"这一用户显式动作外，快照只在 `TodoWrite` 成功且语义状态变化时产生新 revision；回合开始、纯问答、只读工具、刷新、重启、上下文压缩、历史翻页都不改变清单（取消"全部完成 → 下一回合自动清空"的隐式规则） |
| I10 | 方向变更可显式落地 | 用户改变方向/取消/改做新任务时，模型用 `replace` 新清单或空数组清空：未保留的旧项移除，保留项按 `id` 或归一化 content 继承 `id`；误用 `merge` 新增/改名/重排时整次失败并列出当前清单、引导改用 `replace`，状态不变 |
| I11 | 只由主代理写主清单 | 子代理（`Task`）与编排子节点不注入 `TodoWrite` 工具组，不能改写主会话的权威清单 |

## 4. 数据模型与协议

### 4.1 状态模型（Core 与前端同构）

```jsonc
// TodoSnapshot
{
  "revision": 7,              // 会话内单调递增整数，从 1 开始；空清单清空后 revision 仍递增
  "updatedAt": 1790000000123, // 服务端提交时刻（Unix 毫秒），仅展示/兼容用，不参与新旧判定
  "todos": [
    {
      "id": "t3",             // 服务端分配，会话内永不复用（即使条目被删除）
      "content": "处理 T3 超时语义文档化",
      "status": "in_progress",// pending | in_progress | completed
      "activeForm": "正在补充 README 中英文档"
    }
  ]
}
```

- 前端现有 `TodoEntry` 增加 `id`；面板渲染、计数只看 `todos` 顺序与 `status`。
- 持久化状态另含内部字段 `nextId`（会话内单调递增的 `id` 计数器，不随清空复原），只存库、不下发客户端；`TodoSnapshot` 在会话内永不复用旧 `id`。
- `updatedAt` 保留是为了兼容现有 `todoUpdatedAt` 字段与展示；**新旧判定统一用 `revision`**。

### 4.2 SSE 与接口字段

| 载体 | 变更 |
|------|------|
| 新增 `todo.updated` 帧 | 载荷即完整 `TodoSnapshot`（`todos` + `revision` + `updatedAt`）。只在状态变化成功后发一次；主连接（`/agent/chat`）收不到 `run.snapshot`（`WebAgentService.cs:596` 传 `snapshotOnGap: false`），实时更新全靠本帧 |
| `run.snapshot` | 现有 `todos` 改为**当前会话完整权威清单**（不再限本轮写过）；新增 `todoRevision`。有持久化状态（`revision>0`，含已清空为 `[]`）时必带；从未建立过待办（`revision=0`/无行）时可省略，客户端按空处理。仅在接上已进行中的回合（刷新/重连/缺口滑出）时下发，不作为主连接实时通知手段 |
| `done` | 同口径：有持久化状态时始终携带当前完整清单（可为 `[]`）+ `todoRevision` + `todoUpdatedAt`，使客户端能从旧清单确定性清空。**取值以 `DbTodoStateStore` 的当前权威快照为准**，读失败才降级用 `AgentRunHandle` 内存快照；避免"工具已提交但事件在取消窗口未送达"时 done 带旧 revision。`WebAgentService.cs:599-603` 的兜底 done 也要携带同一快照 |
| `/session/history` 首屏响应 | `SessionHistoryPageDto`（`SessionContracts.cs:97-100`）新增可空 `todos`、`todoRevision`、`todoUpdatedAt`；新宿主首屏必带（`beforeId` 为空时；`revision=0` 且无行时可为空/缺省），翻页不携带/不处理 |
| 清空消息响应 | `ClearMessagesAsync` 写入空清单且 `revision+1` 后，响应返回最新 `todoRevision`（前端本地基线据此保持单调，见 §6.4） |
| 旧字段 | `todos`/`todoUpdatedAt` 保留到所有客户端切到 `revision` 后另行移除；`tool.started` 的 TodoWrite 参数不再被任何逻辑消费 |

SSE 事件名在 `AgentSseEventNames`、`AgentEventProtocol`、`AgentEventTranslator` 三处成对登记（沿用现有帧注册约定）；`AgentRunSnapshot` 新增 `TodoRevision` 并保留 `Todos`/`TodoUpdatedAt` 兼容字段。

## 5. 更新算法（唯一实现：框架 `TodoToolGroup`）

### 5.1 content 归一化

用于"同一内容"判定：

- `Trim`、连续空白折叠为一个空格；
- Unicode NFKC（全角转半角等兼容字符统一）；
- 大小写不敏感（`OrdinalIgnoreCase`）。

不做标点增删、同义词、模糊相似度匹配——避免把两条真实不同的任务合并。归一化键**只用于匹配**，不回写展示文本（`merge` 永远不改展示 content；`replace` 按入参更新 content，但继承的 id 不变）。

### 5.2 通用校验（对 `replace` 与 `merge` 都生效）

- `mode` 必须显式是 `replace` 或 `merge`（大小写不敏感）；缺失、空白或其它值 → 整次失败且不改状态，错误提示写明两种模式的用途。**不再保留缺省 replace**：避免模型漏传 `mode` 时把 merge 增量当成整份清单覆盖。
- 非 `in_progress` 的 `activeForm` 一律归一化为 `null` 存储（指纹与响应都按空处理）。
- 列表与参数校验全部在候选态完成，**全部通过后才落库**；任一项非法整次失败。

### 5.3 `replace`（初始计划 / 新计划 / 清空）

- 入参是完整清单；允许带 `id`，也允许不带。
- 条目分配/保留 `id`：
  - 带 `id` 且命中已有条目 → 保留该 `id`，可按入参更新 content/status/activeForm，位置按入参顺序；
  - 不带 `id` 但归一化 content 唯一命中已有条目 → 继承该 `id`（内容措辞以入参为准，但身份不重建）；
  - 其余 → 分配新 `id`（取 `nextId++`，会话内永不复用）。
- 校验：归一化 content 不能为空、不能重复；清单条目上限 50（超出整次失败，保证提示词注入与面板有界）。
- 空数组 → 清空清单（`todos=[]`，revision 仍 +1，只要此前非空；`nextId` 不复位）。
- **方向变更/新计划**：直接传新完整清单即可，不必先清空；未出现在新清单里的旧项被移除；仍保留的旧项原样带上 content（或带 `id`）即可继承身份，其 status/activeForm 以入参为准。用户明确放弃且无新计划时才传空数组清空。
- 任一项非法 → 整次失败，原状态不变。

### 5.4 `merge`（只改进度）

- 每一项必须携带 `id`，或不带 `id` 但归一化 content 在**当前快照**中唯一命中；`id` 与 content 同时给出时，两者必须指向同一条且 content 归一化后相同（大小写/空白/全半角差异容忍，展示文本保持原样），否则失败。
- 只允许更新匹配项的 `status`、`activeForm`；`id`、content、顺序、条目数不变。
- 带 `id` 但 content 归一化后变了（想改名）、未命中任何已有条目（想新增）、命中多条（歧义）→ **整次失败**，错误文案列出当前全部 `[id] content (status)`，并提示："更新已有项状态用 merge（带 id 或原文 content）；新增/改名/删除/重排，或用户已改变方向/改做新任务，请用 `replace` 提交新的完整清单（未保留的旧项会被移除）；放弃旧计划用 `replace` 空数组清空；当前清单为空时新增只能用 replace"。
- `removeCompleted=true` 时，在应用变更后移除 completed 项；有移除即算状态变化。
- 空数组 + merge：若 `removeCompleted=false` 为合法 no-op（提示词收尾用），保持原清单；若 `removeCompleted=true` 则按上一条移除已完成项。

### 5.5 提交与 no-op 判定

1. 在**会话内串行锁**（框架进程内按 `sessionId` 的 `SemaphoreSlim`）+ 存储 CAS（预期 revision）内读取当前快照；
2. 按上述规则计算候选状态；
3. 计算语义指纹：`(id, content, status, in_progress ? activeForm : null)` 按顺序拼接；与当前指纹相同 → 不递增 revision、不写库、不发事件，返回 `ToolResult.Ok(当前清单文本, "清单未变化")`；
4. 不同 → `revision+1`、`updatedAt=now`、原子写入存储、登记待发布快照，工具返回完整清单文本（每行带 `[id]`），供模型后续按 `id` 更新；
5. CAS 冲突或串行等待超时 → 工具失败且不改状态，错误提示重试（不得部分提交）。

### 5.6 工具契约变化

- `TodoItem` 新增可空 `string? Id`（`[Description]` 说明由工具返回、更新时可回传；`merge` 时可用 `id` 或原文 content 定位）。
- `TodoWriteAsync` 改为 `Task<ToolResult<string>>`（存储读写为异步）；现有同步调用测试改为 `await`。
- `mode` 参数改为**必填**（去掉默认值；`removeCompleted` 仍可选默认 false），让工具 schema 在协议层就要求模型显式传 `replace`/`merge`，不只靠运行时校验兜底。
- 工具描述与参数描述同步改为："更新会话待办清单（供界面展示进度）。mode 必填：首次建立清单、重定计划（含用户改变方向/改做新任务）、新增/改名/删除/重排、清空用 replace 并传完整新清单（空数组清空）；日常进度更新用 merge，按 id 或原文 content 只改已有项状态，merge 不会新增/改名/重排，未命中会失败；空数组 + merge（removeCompleted=false）无效果。"

## 6. 系统架构与职责

### 6.1 框架层（`LuBan.AIAgent`）

- 新增 `ITodoStateStore`：
  - `GetAsync(sessionId)`、`CommitAsync(sessionId, expectedRevision, newSnapshot)`（CAS，冲突返回失败由调用方重试一次或返回工具失败）、`DeleteAsync(sessionId)`；
  - 默认 `InMemoryTodoStateStore`（无宿主/测试兜底，替代静态 `_snapshots`）；产品宿主必须显式注册 `DbTodoStateStore`（单例），若解析到内存默认实现须打警告日志，避免生产静默丢持久化；
  - 由 `TodoToolPlugin.GetTools(sp)`（`TodoToolPlugin.cs:55-64`）从 `sp` 解析注入，`TodoToolGroup` 通过 `ISessionContext.SessionId` 定位会话。
- 权威状态由 `TodoToolGroup` 唯一读写；不再使用 `_snapshots` 静态字典。
- 新增 `TodoUpdatedEvent(TodoSnapshot Snapshot)`（`Hosting/AgentStreamEvent.cs`），`AgentEventProtocol` 映射为 `todo.updated`，`AgentEventTranslator` 同步翻译；`AgentRunHandle.Accumulate` 消费 `todo.updated` 帧更新内存快照（只接受更高 revision）。
- 并发前提（复核更正）：`ToolConcurrencyPolicy` **有意不串行** `TodoWrite`（`ToolConcurrencyGate.cs:70-77`，`ToolConcurrencyGateUnitTest.cs:42` 断言保持并发），且 WebHost 配置 `ConcurrentToolInvocation: true`（`LubanAgentWebHost/appsettings.json:26`、`LuBanAgentFactory.cs:338`），同一模型回复里多个工具调用会并发执行。因此：
  - `TodoToolGroup` 用进程内按 `sessionId` 的串行锁（`ConcurrentDictionary<string, SemaphoreSlim>`）+ 存储 CAS 保证提交顺序与 revision 单调；工具结果文本与事件里的快照都带各自 revision；
  - **同回复多个 `TodoWrite` 的执行顺序**：并发调用下由锁抢占顺序决定，可能"后发先至"把状态改乱。两层防护：① 提示词与收尾指令要求"一次只发一个 TodoWrite，拿到结果再发下一个"；② `LuBanAgentFactory.InvokeToolAsync` 在调用入口对 `TodoWrite` 加按会话的 FIFO 队列，按调用发起顺序逐个执行（与 `ToolConcurrencyPolicy` 的工作区闸门分开，不改变既有并发策略测试）；实现时以单测验证 `FunctionInvokingChatClient` 并发启动顺序与响应顺序一致，若无法保证则退回提示词约束并把残余风险写入 §11。
  - 事件如何从工具到达 `AgentHost`：`ToolCallCompletedEvent` 只有 200 字摘要（`AgentHost.cs:730-732`、`:806-809`），不能复用。做法：注册会话级 `TodoChangeNotifier`（**不是**每轮 scope：`SessionRuntimeManager.GetOrCreate` 为每个会话创建一个长期复用的 `SessionRuntime` scope（`SessionRuntimeManager.cs:67-113`），`AgentHost.RunCoreAsync` 与 `TodoToolPlugin.GetTools(sp)` 拿到的都是 `runtime.Services`（`AgentHost.cs:602`、`SessionRuntime.cs:55`））；`TodoToolGroup` 提交成功后把快照入队（在提交锁内入队，保证队列按 revision 递增），`AgentHost` 每处理一个 `FunctionResultContent` 就排空队列并逐个 yield `TodoUpdatedEvent`；每次 run 开始/结束都要排空，避免被取消轮次遗留的通知在下一轮补发。并发时可能在一个结果后排空多条，前端按 revision 收敛，**不依赖事件与 callId 对齐**。
  - 若实施时发现 `AgentHost` 与插件解析不到同一会话级 notifier，改走 `AgentHost` 在工具结果后直接读取 `ITodoStateStore` 比较 revision 的方案，二者取其一，不引入静态事件。
- **子代理与编排节点隔离（防止主清单被旁人改写）**：`Task` 子代理当前会继承全部非 opt-in 工具组（`TaskToolGroup.cs:46,122-131`），而 `todo` 非 opt-in，且子代理与主代理共享同一会话运行时与 `ISessionContext`；编排节点的可选工具组同样包含全部插件（`LlmTaskPlanner.cs:477-481`），节点也可拿到 `todo`。必须在三处剔除 `todo`：`TaskToolGroup.ExcludedGroups`（加 `"todo"`）、`LlmTaskPlanner.GetAvailableToolGroups` 过滤、`SubAgentFactory.CreateAsync` 过滤（`SubAgentFactory.cs:100-105`）；并加测试断言子代理/编排节点工具组不含 `todo`。

### 6.2 持久化（`LubanAgentCore`）

- `DbSession` 增加列：`TodoStateJson`（TEXT NULL，序列化含 `nextId` 的 `TodoState`）、`TodoRevision`（INTEGER NULL）、`TodoUpdatedAt`（INTEGER NULL）。
- 现有数据库会跳过 CodeFirst 自动加列（`DatabaseInitializer.cs:180-186`、`:217-238`），必须在 `EnsureSessionColumns()` 用 `EnsureColumn` 显式补三列（幂等）。
- 新增 `DbTodoStateStore : ITodoStateStore`，基于 `SessionRepository`；`CommitAsync` 用 `WHERE SessionId=? AND COALESCE(TodoRevision,0)=expected` 条件更新保证原子，失败返回冲突。
- 清空消息（`WebSessionService.ClearMessagesAsync`，`WebSessionService.cs:715-741`）**不删行**，而是写入空清单且 `revision+1`（保持会话内 revision 单调，其他标签页/重连客户端也能收到收敛值；`nextId` 保留），响应返回最新 `todoRevision`；从未建立过待办（无行/`revision=0`）时保持无行即可。会话删除（`WebSessionService.cs:243` 等）随 `DbSession` 行一起处理/逻辑删除待办状态。
- 旧会话迁移（无持久化状态）：首次需要读取待办时（由 `DbTodoStateStore` 首次 `GetAsync` 触发），按时间正序回放该会话历史里所有 `TodoWrite` 工具调用参数，**回放按旧框架语义**（历史缺 `mode` 的调用按 replace；旧 merge 未命中按追加、空数组合并保持原清单，不做新契约的严格失败校验），得到原始清单后归一化 content 重复项（按首次出现位置保留一条，状态与 activeForm 取最后一次出现），再分配 id、`nextId` 落库；无 TodoWrite 则视为空清单。回放只做一次，按 `SessionId` 查历史并过滤含 `TodoWrite` 的 assistant `ToolCalls`。

### 6.3 宿主层（`LubanAgentCore/Hosting` + `LubanAgentWebHost`）

- `AgentRunHandle`：
  - 本轮启动快照：在轮次体内（`AgentRunHub.StartAsync` 抢占旧轮次完成之后、构建提示词与发起首个 LLM 请求之前）由 `handle.Host.Services.GetService<ITodoStateStore>()` 读取会话权威快照并调用 `handle.SetInitialTodoSnapshot(snapshot)`；不要在 `StartAsync` 前由请求线程预读（旧轮次可能仍在收尾写库，且此时尚未完成抢占等待）。`AgentRunHub.StartAsync` 无需改签名，构造点（`AgentRunHub.cs:129`）不变；
  - 删除 `tool.started` 时解析参数改写 `_todos` 的逻辑（`AgentRunHandle.cs:665-672`）与 `ParseTodoArguments`（`:1238-1276`）；
  - `Accumulate` 消费 `todo.updated` 帧更新内存快照（只接受更高 revision）；`TodoTruth` 改为 `(TodoSnapshot? Snapshot)`，快照与 `done` 始终下发当前会话权威清单（可为空数组；本轮没写 TodoWrite 也带），旧 `todos`/`todoUpdatedAt` 字段由快照平铺生成；
  - **不自动清空**：取消设计初稿的"回合开始若全部 completed 由服务端写入空清单"规则，不在轮次开始/结束隐式改动清单。已全部完成的清单保持原样，直到模型显式 `replace`（新计划或空数组清空）或用户清空会话。
- `WebAgentService`：
  - 收尾门禁改为读权威快照：`snapshot.Todos.Any(status != completed)` 才注入；删除 `LatestTodoArguments`/`HasIncompleteTodos`/`ShouldInjectTodoDirective` 的历史扫描（`WebAgentService.cs:69-147`、`:494-505`）；
  - `TodoEnforcementDirective` 改写（完整口径见 §6.5）：附带当前清单（`[id] content (status)`），并**先声明"用户本轮指令优先"**——用户改变方向/取消/改做新任务时，直接用 `TodoWrite(mode=replace)` 提交新清单或空数组清空旧清单，不要沿用旧清单收尾；只有用户未改变方向时才继续当前清单，用 `merge` 按 id/原文更新状态；纯追问/讨论不得改状态（为满足收尾调用可用空数组 merge）；删除"整体重发完整清单"；
  - `done` 帧以 `DbTodoStateStore` 当前权威快照为准（读取失败才降级用 handle 内存快照）；`ForDone` 新签名携带 `todos`（含 `[]`）+ `todoRevision` + `todoUpdatedAt`；`WebAgentService.cs:599-603` 的兜底 done 同样读取并携带；
  - 开跑时读取的权威快照同时供门禁、指令拼接与 handle 初始快照复用，读不到（DB 异常）降级为空快照并记日志，不阻断对话。
- 历史接口：`SessionHistoryPageDto` 首屏附权威快照字段（`SessionContracts.cs:97-100`、`WebSessionService.cs:398-402`），`WebSessionService.cs:308` 的旧列表返回如需兼容可不加。

### 6.4 前端（`LubanAgentWebHost/web`）

- 删除 `parseTodos`、`todosFromBlocks`、`normalizeTodoStatus`、本地 `todoUpdatedAt` 基线（`chat.ts:498-557`、`:816-831`）；
- 新增唯一入口 `applyTodoSnapshot(raw)`：校验数组、归一化字段，兼容 `revision`（`todo.updated` 快照载荷）与 `todoRevision`（历史/快照/done），按 `revision > 当前` 才替换 `todos` 与 `todoRevision`；等值/更小直接忽略；本地初始 `todoRevision = 0`；
- `resetTodos()`（`chat.ts:2583`，调用方 `stores/app.ts:425-426` 清空会话后）保留为显式本地重置，但**不得把 `todoRevision` 归零**：只清空 `todos` 并把基线取 `max(当前值, 清空接口返回的 todoRevision)`。原因：清空接口返回空快照 `revision+1` 后，清空前在途的旧 `todo.updated`/`done` 帧（revision 小于服务端新版本但大于 0）若在本地归零后到达会被接受，把旧清单回灌；保持单调基线后它们全部被拒绝。新会话首次加载才从 0 开始；
- 数据路径：
  - 实时：`todo.updated` 帧 → `applyTodoSnapshot`；
  - 快照：`restoreFromSnapshot` 用 `payload.todos/todoRevision/todoUpdatedAt`，不再回退 `todosFromBlocks`；
  - 收尾：`done` 同口径，空数组 + 更高 revision 同样应用（用于从旧清单确定性清空）；
  - 历史：首屏 `/session/history` 响应 → `applyTodoSnapshot`；翻页响应不携带或不处理待办；
  - `tool.started` 对 TodoWrite 只隐藏卡片，不更新待办（删除 `chat.ts:1240-1243`）；
  - 新一轮开始不本地清空（删除 `chat.ts:2067-2075`），服务端同样不自动清空——清单只随服务端快照/事件变化。
- `todo.updated` 加入帧分发；`WorkspacePanel.tsx` 的计数/页签/列表无需改结构，仅 `TodoEntry` 多 `id`。

### 6.5 提示词与收尾指令（稳定 + 方向变更的落地保障）

工具契约只是兜底，模型必须被明确告知两种意图该用哪种模式，否则会继续按旧提示词漏传 `mode` 或用 `merge` 提交新计划。

**系统提示词（`NormalAgentProfile.cs:29-35`）重写要点**：
- "首次建立清单用 `TodoWrite(mode=replace)` 传完整清单"——删除"不传 mode"（与 I8 冲突）；
- "每做完一步立刻 `TodoWrite(mode=merge)`，按 `id` 或与原文逐字一致的 `content` 只传变更项；`merge` 不会新增/改名/重排，未命中会失败；新增/改名/删除/重排请用 `mode=replace` 完整新清单"——替换"改写措辞会被当成新条目叠加"的旧描述；
- "**用户改变方向、修改需求或改做新任务时**：立即用 `TodoWrite(mode=replace)` 提交符合新方向的完整新清单（不必先清空；旧项不保留的直接省略，保留项原样带 content 或 id）；只有用户明确放弃且没有新计划时才用空数组清空；不要沿用旧清单继续推进"；
- "任务全部完成、用户放弃且没有新计划时：在回复结束前用 `TodoWrite(mode=replace, todos=[])` 清空清单"——这是模型显式调用，不是服务端隐式清空；改做新任务时直接 `replace` 新清单，不要先清空再建；
- "用户只是追问/讨论当前内容、没有推进工作时，不要改动清单状态；为满足收尾调用可传空数组 + `merge`（无变化）"；
- "一次只发一个 `TodoWrite`，等结果返回后再发下一个"；
- 保留用户要求停止时"不把未完成项标 completed、下一轮先把 in_progress 收敛为 pending"的规则（若同一轮用户已改变方向，按方向变更规则优先）。

**收尾指令（`WebAgentService.TodoEnforcementDirective`）改写为**（仅在权威快照有未完成项且 `!UserAskedToStop(prompt)` 时注入，由 `AgentPromptComposer` 追加在系统提示词末尾）：

```
## 待办收尾（本轮强制）
会话当前待办清单（服务端权威）：
- [t1] 示例条目 (pending)
- [t2] 示例条目2 (in_progress)

- 用户本轮指令优先：若用户本轮改变方向、取消或改做新任务，立即用 TodoWrite(mode=replace) 提交符合新方向的完整新清单（旧项不保留的省略，保留项带原文 content 或 id），或用户明确放弃时传空数组清空旧清单；不要按上述旧清单继续收尾。
- 否则继续当前清单：进度更新用 TodoWrite(mode=merge)，按 id 或原文 content 只改 status/activeForm（同一时刻最多一项 in_progress）；不要重发完整清单，不要用 merge 新增/改名/重排。
- 若用户本轮只是追问/讨论同一内容、没有推进清单中的工作：不要改动清单状态；为满足收尾调用可传空数组 + mode=merge（清单不变）。
- 本轮多步执行时，收尾前最后一次工具调用为 TodoWrite（通常 merge；重定计划或清空可用 replace）；用户要求停止工具调用的轮次除外。
- 一次只发一个 TodoWrite，拿到结果再发下一个。
```

## 7. 关键时序

**A. 初始计划**：用户下任务 → 模型 `TodoWrite(mode=replace, 4 项)` → 工具提交 revision=1 → `TodoUpdatedEvent` → `todo.updated`（完整 4 项）→ 面板显示 0/4。

**B. 正常推进**：模型 `TodoWrite(mode=merge, [{id:"t1", status:"completed"}, {id:"t2", status:"in_progress"}])` → 提交 revision=2 → 下发完整 4 项 → 面板 1/4。

**C. 后续对话聊同一内容**（用户追问 T3 细节，模型只答不写 TodoWrite，或只读工具）→ 无 TodoWrite 成功调用 → 无事件 → revision 仍为 2，面板完全不变。

**D. 收尾空 merge**：模型 `TodoWrite(todos: [], mode: "merge")` → 候选清单与当前指纹相同 → no-op，revision 不变、不发帧，工具文本返回当前清单。

**E. 模型改写措辞 merge / 漏传 mode**：`merge` 传入未命中的新措辞，或任何缺 `mode` 的调用 → 工具失败、状态不变；错误列出 `[t1]..[t4]` 原文与提示"用 id 或显式 replace"；面板不变。

**F. 刷新/重启/压缩**：刷新 → `/session/history` 首屏返回 revision=2 的完整清单；重启 → `DbTodoStateStore` 读出同一快照；上下文压缩 → 权威快照不随消息归档变化，下一轮收尾指令里附当前 `id + content`，模型无需回忆原文。

**G. 清空会话**：清空消息接口写入空快照 revision=3 并在响应返回 `todoRevision=3` → 前端 `resetTodos` 清空列表但把本地基线保持在 3（不归零）→ 清空前在途的旧 revision≤2 帧全部被拒，不会回灌旧清单；任意标签页刷新/收到 done 时按 revision 收敛为 0/0。

**H. 用户中途调转方向（进行中的清单）**：当前 revision=2、清单 1/4 且有 pending/in_progress → 用户发"先别做 T2/T3 了，改成 X 和 Y" → 本轮收尾指令先声明用户指令优先并附当前 `[id] content (status)` → 模型先调用 `TodoWrite(mode=replace, [X pending, Y pending])` → 提交 revision=3（若还保留原项且原文带上则继承其 id；未保留的旧项 T2/T3 被移除）→ `todo.updated` 完整 2 项 → 面板 0/2；之后按新 id 用 merge 推进。
若模型误把新任务用 `merge` 提交：工具整次失败并列出当前 `[t1]..[t4]` 与"新增/改名/删除/重排/用户改变方向请用 replace" → 模型改用 `replace` 提交新清单，仍然收敛到 0/2。若模型只回文字、没调 `TodoWrite`：清单保持原样（服务端不猜意图），下一轮仍会注入用户优先收尾指令并附当前清单。

**I. 清单完成后追问同一内容**：上一轮清单 4/4 已全部完成（即使模型未按提示词清空）→ 用户追问 T3 细节，本轮没有 TodoWrite 成功调用 → 无事件、revision 不变、面板保持 4/4；不存在"新回合开始自动清空"。

**J. 模型显式清空**：用户明确放弃旧计划且没有新任务 → 模型调用 `TodoWrite(mode=replace, todos=[])` → 提交 revision+1 → `todo.updated` → 面板清空；下一轮再建计划用 `replace` 新清单。

## 8. 边界与失败模式

| 场景 | 行为 |
|------|------|
| 脏 JSON / 缺 content / 重复归一化 content / 超过 50 项 / 缺省或未知 `mode` | 工具失败，状态与 revision 不变 |
| merge 未命中 / 歧义 / 带 id 改 content | 工具失败并给出可操作错误（附当前 `[id] content (status)` 与 replace 指引）；不追加、不改状态 |
| 工具被拒绝、取消、停止、执行异常 | 不提交、不发事件；`tool.started` 不影响面板 |
| 同一回复并发多个 TodoWrite | 提示词/指令约束一次只发一个；框架 `InvokeToolAsync` 入口按会话 FIFO 排队（实现时验证启动顺序）；工具内会话锁 + CAS 兜底；`todo.updated` 按 revision 收敛；残余风险见 §11 |
| 两个客户端同时发起 | 会话级 409 仅允许一轮；存储层 CAS 兜底 |
| `removeCompleted` 合并 | 只移除 completed；revision 递增；模型仍可下一次用 `replace` 重定计划 |
| 模型显式 `replace` 改写全部条目 | 接受为新计划（真实意图）；措辞整体变化属预期，不算乱变 |
| 模型把增量当 replace 发来 | 漏传 `mode` 直接失败；只有显式 `mode=replace` 才按整体覆盖处理；`replace` 语义本身不做部分/全量猜测 |
| `replace` 中多数条目的措辞与旧清单只差个别字且未带 id | 未命中归一化匹配的条目视为新条目、旧条目消失；这是 `replace` 语义，提示词约束模型只在初始/新计划/方向变更/清空时用 |
| **用户改变方向 / 取消 / 改做新任务** | 收尾指令声明用户指令优先并附当前清单；模型 `TodoWrite(mode=replace)` 新清单（或空数组清空）→ revision+1；未保留旧项移除，保留项按 id/原文继承 id；随后继续按新 id merge |
| **用户改变方向但模型只回文字、未调用 TodoWrite** | 服务端不根据文本猜测方向，清单保持原值；下一轮仍会注入"用户指令优先 + 当前清单"的收尾指令；记入监控项（§11） |
| **完成后追问同一内容 / 新回合未写 TodoWrite** | 无事件、revision 不变，清单保持原样（不自作主张清空已完成清单） |
| **旧会话无持久化状态** | 首次读取回放历史 TodoWrite 调用（历史缺 mode 按旧语义 replace，重复 content 折叠）；回放不出则空清单 |
| **清空消息 / 删除会话** | 清空消息写空快照 revision+1（保留 nextId 与单调版本）并在响应返回新 revision；删除会话随会话行删除/逻辑删除待办状态 |
| **清空会话后旧流迟到帧** | 前端 `resetTodos` 保持 `todoRevision` 单调基线不归零，清空前的旧 revision 帧被拒绝 |
| **工具成功但事件在取消窗口未送达** | `done` 帧以 `DbTodoStateStore` 快照为准（降级用 handle 内存），刷新时 `/session/history` 首屏也读 store，不再长期停留旧清单 |
| **子代理 / 编排节点尝试调用 TodoWrite** | 工具组已剔除 `todo`，子代理与编排节点根本看不到该工具，无法改写主会话清单 |
| **旧前端 + 新宿主（发布窗口）** | 新宿主 `done`/快照始终带完整清单，旧前端最终收敛；`tool.started` 仍含原始参数，旧前端在流式期间可能短暂显示增量，刷新即好；WebHost 同包发布 `wwwroot`，不长期兼容旧前端 |

## 9. 发布与兼容

- 框架改动需发包：按仓库约定，开发期在 `LubanAgentCore.csproj` 用带 `TEMP-LOCAL-VERIFY` 注释的 `ProjectReference` 直连验证，不自行改版本号/发包；人工发布新 `LuBan.AIAgent` 包后再改回 `PackageReference` 并升级版本。
- 发布顺序：框架包 → 宿主（含前端构建产物 `wwwroot`）→ 数据库补列在宿主启动时自动执行；前后端同包发布，不需要兼容旧前端长期共存。
- 接口字段只增不改：`todos`/`todoUpdatedAt` 保留；`todoRevision` 与 `todo.updated` 新增。旧客户端忽略未知帧与字段。

## 10. 测试与验收

**框架（`LubanAgent.Tests` / framework `LuBan.XTestProject`）**
- replace 分配 id 与 `nextId` 不复用；重复 content 拒绝；50 项上限；空数组清空（revision+1、nextId 保留）；
- 缺省/未知 `mode` 失败；merge 按 id 更新状态；按归一化 content 更新（大小写/空白/全半角）；未命中失败且状态不变；带 id 改 content 失败；歧义失败；错误文案包含当前全部 `[id] content (status)` 与 replace 指引；
- **方向变更语义**：`replace` 新清单移除未包含的旧项；保留项（按 id 或归一化原文）继承 id 与原身份；`replace []` 清空；新清单建立后按新 id `merge` 成功；空快照上 `merge` 新增失败并提示只能用 `replace`；
- 空数组 merge（`removeCompleted=false`）与同值 merge 不递增 revision、不发事件；`removeCompleted=true` 生效并计为变化；并发两次 TodoWrite 串行且 revision 连续；若实现入口 FIFO，验证同一回复多个 TodoWrite 按发起顺序提交；
- `TodoUpdatedEvent` 只在成功后产生；工具失败无事件；非 in_progress 的 activeForm 归一为空；`TodoChangeNotifier` 入队按 revision 递增、每次结果后按序排空、轮次边界清空不串轮；
- **子代理隔离**：`TaskToolGroup.ResolveToolGroups()` 不含 `todo`；`LlmTaskPlanner.GetAvailableToolGroups()` 与 `SubAgentFactory` 过滤 `todo`；带 `Task` 的子代理执行过程中主会话待办不变。

**Core / WebHost（`LubanAgent.Tests`）**
- `AgentTodoTruthUnitTest` 改为快照真值：本轮未写 TodoWrite 时快照/done 仍带持久化清单；merge 增量不再覆盖成 1 条；`done帧无待办时保持原载荷` 改为始终携带 `todos`（可为空数组）+ `todoRevision`；`done` 取值来自 `DbTodoStateStore`（模拟 handle 快照落后一版时仍下发库中最新）；`WebAgentService.cs:599-603` 兜底 done 同样携带快照；
- `WebAgentTodoGateUnitTest` 改为基于快照：历史 merge 增量后仍有 pending 时门禁生效；空 merge 不清空判定；**全部 completed 的快照在新回合不触发清空**；
- **列表稳定性**：全部 completed 快照 + 新回合用户只追问同一内容（不调用 TodoWrite）→ 持久化快照、done、历史首屏保持原 revision 与原清单，无 `todo.updated`；
- **方向变更**：pending 快照下用户改变方向 → 注入的收尾指令包含"用户本轮指令优先"、当前 `[id] content (status)`，且不含"整体重发完整清单"；模型 `replace` 新清单后快照按新计划变化；模型误用 merge 新增时工具失败、状态不变、错误指引 replace；
- 新增：持久化跨重启读取；CAS 冲突；清空消息写空快照 revision+1（不重置）且响应返回 `todoRevision`；删除会话清待办；旧会话回放（含缺 mode、重复 content 折叠）；
- `NormalAgentProfileUnitTest` 更新提示词断言：包含显式 `mode=replace` 初始清单、`mode=merge` 按 id/原文只改状态、merge 不新增/不改名、用户改变方向/改做新任务用 `replace` 新清单、空数组合法清空、纯追问不改状态、一次只发一个 TodoWrite；断言不再包含"不传 mode"、"改写措辞会被当成新条目叠加"、"整体重发完整清单"。

**前端**
- `applyTodoSnapshot` 只接受更高 revision，兼容 `revision`/`todoRevision`；乱序/重复帧无效果；
- `resetTodos` 不归零 `todoRevision`：清空会话后旧 revision 帧被拒、服务端 `revision+1` 空快照可应用；
- 新回合不再本地清空已完成清单（删除 `chat.ts:2067-2075` 的行为有回归测试）；刷新首屏历史恢复完整清单，翻页不覆盖；无 `parseTodos`/`todosFromBlocks` 调用路径；
- `tsc --noEmit` + `npm run i18n:check`（如涉及文案）+ `npm run build`。

**场景回归（对应本次问题）**
1. 建立 4 项清单后，连续三轮聊其中同一项内容（含只读工具/纯问答）→ revision 不增，面板条目、顺序、计数完全不变；
2. 收尾空 merge → 无变化；
3. 模型以改写措辞 merge → 工具报错但面板不变，随后按 id 成功更新；
4. 刷新、重启宿主、触发上下文压缩后，面板与工具下发给模型的下一条清单与压缩前逐字一致；
5. **调转方向**：清单 1/4 进行中时用户改做新任务 → 面板随后变为新计划的完整清单（旧项消失、保留项 id 不变）；若模型误用 merge 新增 → 工具报错并最终改用 replace；
6. **完成后追问**：4/4 全部完成后用户追问同一内容 → 面板保持 4/4；显式清空才变空；
7. **子代理隔离**：主会话有清单时派发复杂 `Task` 子任务 → 子代理使用工具期间主会话清单与 revision 不变。

## 11. 风险与待决

- **框架事件布线（已复核作用域）**：`SessionRuntime` 是会话级长期复用 scope，`AgentHost.RunCoreAsync` 与 `TodoToolPlugin.GetTools(sp)` 共享 `runtime.Services`（§6.1），因此 `TodoChangeNotifier` 注册为会话级 scoped 即可通；关键是每轮开始/结束排空，且入队必须在提交锁内保持 revision 顺序。若实现仍受阻，退回 `AgentHost` 在工具结果后直接读 `ITodoStateStore` 比较 revision 的方案，不引入静态事件。
- **模型对新契约的适配**：`mode` 改为必填、merge 不再追加、报错给出当前清单与下一步，可带来失败重试；需用真实模型冒烟观察失败率与会不会为凑收尾调用乱改状态（指令已明确纯追问不得改状态）。
- **方向变更依赖模型显式 `replace`**：服务端不做语义识别，无法在模型漏调 `TodoWrite` 时强制更新清单（此时清单保持旧值，不会乱变，但方向变更未反映）。已用三处降低漏调率：① 收尾指令开头声明"用户本轮指令优先"并附当前清单；② `merge` 未命中/新增失败的错误文案直接指出"新增/改名/删除/重排或用户改变方向请用 replace"；③ `replace` 新清单无需先清空、保留项自动继承 id。监控项：统计"用户改变方向后首轮 TodoWrite 调用是否为 replace"与 merge 失败重试次数。
- **已完成清单滞留（有意取舍）**：移除"回合开始自动清空全部完成的清单"后，若模型未按提示词在任务完成时显式 `replace` 清空，100% 完成的清单会保留在面板直到下一次显式 replace/清空；这是为了不因用户追问同一内容而清空清单。若产品确实希望完成后自动隐藏，应作为独立且显式的产品规则另行评审。
- **同回复并发多个 TodoWrite**：`ConcurrentToolInvocation` 已开启，执行顺序取决于调度；入口 FIFO 依赖 `FunctionInvokingChatClient` 并发调用按响应顺序启动（实现时单测验证）。验证不通过时至少保留提示词"一次只发一个"与工具内串行锁/CAS，残余风险为同回复互相冲突的两次 TodoWrite 状态顺序不可预期；已记入 §8。
- **`removeCompleted`**：保留但提示词不引导；若模型频繁用它会让清单变短——属显式变更，计 revision；如需彻底避免可由后续评审决定是否移除该参数。
- **旧会话回放成本**：按会话查含 TodoWrite 的历史消息一次性回放；若单会话消息量极大需限制在会话打开/首轮时执行一次，失败降级为空清单并记日志。
- **`done` 读库失败降级**：读 `DbTodoStateStore` 异常时回退 handle 内存快照；记录日志，避免阻断收尾。前端的单调 revision 与历史首屏仍可在下次刷新收敛。
- **待确认**：条目上限 50 是否合适；`todo.updated` 是否同时推送给非 Web 客户端（当前只有 Web 消费待办，Core 快照结构已覆盖后续接入）；子代理剔除 `todo` 后，子代理内部不再显示待办进度（预期，子任务进度由子代理活动面板呈现）。

## 12. 自审记录

### 第一轮（2026-12-15，初稿后逐条核对代码）

| # | 审查发现 | 修订 |
|---|----------|------|
| 1 | 初稿称 `TodoWrite` 由 `ToolConcurrencyGate` 串行，与代码相反：`ToolConcurrencyPolicy.RequiresSerialization` 不含 TodoWrite，`ToolConcurrencyGateUnitTest.cs:42` 明确断言它保持并发 | 改为框架内按 `sessionId` 串行锁 + CAS；事件改为"处理工具结果后排空通知队列"，按 revision 收敛不依赖 callId 配对（§6.1、§8） |
| 2 | 初稿未处理"模型漏传 mode"：缺省 replace 会把 1 条增量覆盖成整份清单 | 增加 I8 与 §5.2：`mode` 必须显式；缺省/未知直接失败 |
| 3 | 初稿空数组 + merge 一律 no-op，但 `removeCompleted=true` 时应移除已完成项，自相矛盾 | §5.4 拆分两种组合 |
| 4 | 初稿说条目 id 会话内永不复用，但没有存分配计数器；清空后 id 重新从 t1 开始会与历史指代冲突 | §4.1/§5.3 持久化 `nextId`（清空不复位，删会话才清） |
| 5 | 初稿清空消息/删除会话都删状态，revision 归零会让其他标签页以更高 revision 拒绝空快照 | §6.2 清空消息写空快照 `revision+1`；仅删会话删行；§7 补时序 G |
| 6 | 初稿未定义 merge 传入大小写/空白不同的同一 content 时是否算改名 | §5.4：按归一化比较，相同则保留展示原文；不同才失败；非 in_progress 的 activeForm 归一为空 |
| 7 | 初稿未说明历史旧数据可能含重复 content，与新校验冲突 | §6.2 回放折叠重复项；旧调用缺 mode 按旧语义 replace 回放 |
| 8 | 初稿未说明 `AgentRunHandle` 如何在 hub 内拿到启动前加载的快照 | §6.3：~~`AgentRunHub.StartAsync` 增加可选初始快照参数~~（第二轮 #24 改为轮次体内读取并 setter） |
| 9 | 初稿未写前端清空会话后的本地 revision 基线如何处理 | §6.4/§10：~~`resetTodos` 重置本地 revision=0~~（第二轮 #19 改为保持单调基线不归零） |
| 10 | 初稿 `done`/快照对空清单是否下发未定，旧测试还要求省略字段，会导致清空后无法收敛 | §4.2/§6.3/§10：始终下发当前完整清单（可为 `[]`）+ revision，更新旧测试口径 |
| 11 | 初稿在 §8 未覆盖"模型把增量当 replace 发来"的残余风险 | §8、§11 明确：显式 mode 兜底，真正语义变化（replace）属预期，记录监控项 |
| 12 | 初稿旧会话回放写"同一套 reducer + 严格校验"，但旧历史里存在"merge 未命中追加"的调用，严格回放会失败并丢掉后续状态 | §6.2 改为回放按旧框架语义、之后折叠重复项再编号（§8 同步） |
| 13 | 初稿对"从未有过待办"与"清空后为空数组"的下发口径前后不一 | §4.2 明确：有持久化状态（`revision>0`，含 `[]`）必带；`revision=0`/无行可省略，客户端按空处理 |
| 14 | 初稿默认 `InMemoryTodoStateStore` 未要求生产注册校验，宿主漏注册会静默不持久化 | §6.1：产品宿主必须显式注册 `DbTodoStateStore`，解析到内存实现打警告 |
| 15 | 初稿工具描述"空数组 + merge 无效果"与 `removeCompleted=true` 语义冲突 | §5.6 限定为 `removeCompleted=false`；§8 删除易误读的"缺 mode 或 mode=replace 才算 replace"表述 |

### 第二轮（2026-12-15，聚焦"不乱变"与"调转方向要变"）

| # | 审查发现 | 修订 |
|---|----------|------|
| 16 | 系统提示词仍写旧契约：`NormalAgentProfile.cs:30` 要求"首次不传 mode"（与 I8 必传冲突，会导致首调直接失败）、`:32` 称"改写措辞会被当成新条目叠加"、`:35` 只要求改做新任务时传空数组清空，**没有"用户改变方向/修改需求用 replace 提交新清单"的规则**；设计正文也未安排重写系统提示词 | 新增 §6.5 完整重写要点（显式 mode=replace、merge 严格语义、方向变更用 replace 新清单、完成后清空规则、纯追问不改状态、一次一个 TodoWrite）；§5.6 `mode` 参数改必填；§10 补 `NormalAgentProfileUnitTest` 断言 |
| 17 | **"回合开始若全部 completed 服务端自动清空"会在用户只是追问同一内容时清掉面板**，直接违背"清单确定后不乱变"；且设计称"由本轮 run.snapshot/done 下发"，但主连接 `WebAgentService.cs:596` 以 `snapshotOnGap:false` 订阅、收不到 `run.snapshot`，清空后整轮都看不到，且取消/失败时 done 不可靠 | 删除该自动清空规则（§6.3/§6.4/§11）：清单只随 `TodoWrite` 显式成功调用或"清空会话"变化；同步删除前端 `chat.ts:2067-2075` 本地清空；§7 补时序 I；§8/§10 补"完成后追问保持不变"用例；原测试项"回合开始全完成自动清空"改为"不自动清空" |
| 18 | **方向变更路径缺失**：初稿改写的收尾指令仍以"继续旧清单"为主，与用户新方向冲突；merge 失败文案也未提示"用户改变方向请用 replace"；`replace` 新清单未说明无需先清空 | 新增 I10 与 §6.5：收尾指令开头"用户本轮指令优先"并附当前清单，明确改变方向/取消/改做新任务直接 `replace` 新清单或空数组清空、不先清空再建；§5.4 错误文案列出当前清单并指向 replace；§5.3/§5.6 说明 replace 新清单语义；§7 补时序 H（含误用 merge 的恢复路径与模型漏调的边界）；§8/§10 补用例；§11 记监控项 |
| 19 | `resetTodos` 把 `todoRevision` 归零：清空会话后，清空前在途的旧 `todo.updated`/`done` 帧（旧 revision > 0）会在本地归零后被接受，回灌旧清单 | §4.2 清空接口响应返回最新 `todoRevision`；§6.4 `resetTodos` 只清 `todos`、基线取 `max(当前, 服务端 revision)` 绝不归零；§7 G、§8、§10 同步 |
| 20 | **子代理与编排节点能改写主会话清单**：`TaskToolGroup.cs:46,122-131` 继承全部非 opt-in 工具组（含 `todo`），`LlmTaskPlanner.cs:477-481` 可选工具组也含 `todo`，`TodoToolPlugin` 非 opt-in，且子代理与主代理共享会话运行时和 `ISessionContext`——子代理调用 `TodoWrite(replace)` 会覆盖主清单 | 新增 I11 与 §6.1 隔离条款：`TaskToolGroup.ExcludedGroups`、`LlmTaskPlanner.GetAvailableToolGroups`、`SubAgentFactory.CreateAsync` 三处剔除 `todo`；§8/§10 加子代理隔离用例 |
| 21 | `TodoChangeNotifier` 写成"每个运行作用域注册（scoped）"与代码不符：`SessionRuntime` 是会话级长期复用 scope（`SessionRuntimeManager.cs:67-113`），`AgentHost.RunCoreAsync` 与 `TodoToolPlugin.GetTools(sp)` 共用 `runtime.Services`（`AgentHost.cs:602`、`SessionRuntime.cs:55`）；按会话级注册后跨轮残留通知会串轮 | §6.1 更正为会话级 scoped notifier；提交锁内入队保序；每次结果后按序排空；run 开始/结束排空；§10 加通知队列用例 |
| 22 | WebHost 配置 `ConcurrentToolInvocation: true`（`appsettings.json:26`、`LuBanAgentFactory.cs:338`），同回复多个 `TodoWrite` 并发执行顺序不定，可能"后发先至"改乱状态 | §6.1 双层防护：提示词/指令"一次只发一个" + `InvokeToolAsync` 入口按会话 FIFO 排队（验证启动顺序，否则记残余风险）；§8/§10/§11 同步 |
| 23 | `done` 帧取 `AgentRunHandle` 内存快照：工具提交成功但 `todo.updated` 在取消窗口未送达时 done 带旧清单；`WebAgentService.cs:599-603` 的兜底 done 完全不带待办 | §4.2/§6.3：`done` 与兜底 done 以 `DbTodoStateStore` 当前快照为准（失败降级 handle 内存）；§8/§10 补用例 |
| 24 | 启动快照若按初稿在 `StartAsync` 调用前由请求线程读取，可能读到上一轮尚未收尾时的旧值，且与抢占等待存在竞态 | §6.3 改为轮次体内（`StartAsync` 完成抢占后、构建提示词前）读 store 并 `SetInitialTodoSnapshot`，不改 `StartAsync` 签名 |
| 25 | `mode` 参数在工具 schema 中可选（默认 null），模型极易漏传触发失败重试 | §5.6 将 `mode` 改为必填参数（去掉默认值），`removeCompleted` 保持可选；§6.5 提示词同步强调显式传 |
