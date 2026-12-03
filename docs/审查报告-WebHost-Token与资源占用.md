# LubanAgentWebHost Token 消耗、性能与内存占用审查报告

- 审查对象：`luban-agent/LubanAgentWebHost` 及其调用的 `LubanAgentCore`、`LuBan.AIAgent` 路径
- 审查日期：2026-12-03
- 审查方式：静态代码审查
- 证据口径：定位以「文件 + 符号」为主，`文件:行号` 为辅；行号以当前工作区为准
- 结论状态：未修改任何代码，未运行构建、压测或内存采样；涉及「实际扣费」「峰值内存」的数字均为静态推算，不是实测值

---

## 一、结论

确认存在真实问题，分为四类：

| 类别 | 数量 | 代表问题 |
|------|------|----------|
| Token 重复 / 无谓消耗 | 4 | 迭代测试来源重复且 `tasks` 来源错误、AGENTS.md 双份注入、摘要链断裂导致重复摘要 |
| 性能 | 4 | PRD 同步最多约 100 个串行请求且无缓存、流式快照 O(n²) 字符串复制、JSON 全量读写 |
| 内存 | 4 | Base64 上传峰值放大、流式状态多份全文、进程级字典无淘汰、最近 3 轮附件重读 |
| 容量风险（条件性） | 2 | 用户状态桶 / 闸门只增不删、状态文件随历史增长 |

---

## 二、Token 重复或无谓消耗

### T1【高】迭代测试来源重复，且 `tasks` 不是任务

**证据**

- `LubanAgentWebHost/Services/Prd/IterationTestService.cs` → `BuildPrompt`（L414-L465）
  - `needs` 段：标题 + `Description`（截 1000 字）+ 验收（L418-L432）
  - `prd` 段：同一批需求的 `Description`（截 800 字）再次注入（L434-L446）
  - `tasks` 段：把 `sync.Requirements.Take(200).Title` 当作「迭代任务」注入（L448-L454）
- `LubanAgentWebHost/Services/Prd/PrdSyncService.cs` → 同步查询条件 `Category = "Req"`（L211-L226），结果中只有需求
- `LubanAgentWebHost/Services/Prd/PrdModels.cs` → `PrdSyncResult` 只有 `Requirements` 与 `Attachments`，没有任务集合（L75-L100）

**影响**

- 同时选择 `needs + prd` 时，同一批需求的描述被注入两次，确定浪费 token。
- 选择 `tasks` 时输入的不是任务，模型会基于错误来源生成用例。
- 末尾 40,000 字符截断只能减少总量，不能消除重复，还可能挤掉后面的有效来源。

---

### T2【中高】覆盖生成 AGENTS.md 时全文注入两遍

**证据**

- `LubanAgentWebHost/Services/WebAgentsMdService.cs`
  - 旧文件内容放入 `AgentsMdOptions.ExistingContent`（L92-L109）
  - 用默认 `IAgentHost` 执行，仅关闭工具（`EnableTools = false`，L131-L138），没有关闭工作区规约加载
- `LubanAgentCore/Services/AgentsMdInitializer.cs` → `BuildSkillInput` 把 `ExistingContent` 拼进用户提示词（L337-L344）
- `LubanAgentCore/Agents/NormalAgentProfile.cs` → `LoadWorkspaceAgentsMd => true`（L51）
- `luban-framework/LuBan.AIAgent/Hosting/AgentProfileBase.cs` → 把工作区 `AGENTS.md` 全文拼进系统提示词（L188-L200）
- `LubanAgentCore/Hosting/CoreSeams.cs` → 普通工作区默认解析为 `NormalAgentProfile`（L59-L62）
- `LubanAgentCore/Services/AgentsMdInitializer.cs` → `GetTargetPath` 即为工作区根目录下的 `AGENTS.md`（L144-L148）

**影响**

- 仅在「已有 AGENTS.md 且勾选覆盖生成」时发生。
- 旧文件越长，重复 token 越明显：同一份全文同时出现在用户提示词与系统提示词。

---

### T3【高】摘要链断裂，旧摘要被丢弃；同一轮可能压缩两次

**证据**

- `LubanAgentCore/Hosting/ContextCompactor.cs`
  - 旧 `summary` 与正文分离（L79-L80）
  - 摘要输入只由 `archived` 正文构造（L131-L145）
  - 最后把旧摘要 ID 一并标记为已压缩（L169-L174）
- `luban-framework/LuBan.AIAgent/Sessions/SessionChatHistoryProvider.cs`
  - 同样分离旧摘要（L95-L97）
  - reducer 只接收 `messages`（L110-L119）
  - `compactedIds` 仍包含旧摘要（L125-L127）
- `luban-framework/LuBan.AIAgent/Configuration/LuBanAgentOptions.cs` → 默认保留 20 条、超过 30 条触发（L199-L209）
- `LubanAgentCore/Configuration/CompactionOptions.cs` → 产品侧 token 压缩默认保留 15,000 token（L34）

**影响**

- 第二次压缩后，更早历史既不在旧摘要中，也不在新摘要中，模型会静默遗忘。
- token 压缩后如果消息条数仍超过 30 条，框架会立刻再做一次条数压缩，同一轮产生第二次摘要模型调用。
- 这是确定的数据与费用问题，不是理论风险。

---

### T4【低-中】自动命名在真正执行前无条件启动

**证据**

- `LubanAgentCore/Hosting/AgentHostBuilder.cs` → 装饰顺序 `AutoNameAgentHost(ContextGuardAgentHost(AgentHost))`（L151-L152）
- `LubanAgentCore/Hosting/AutoNameAgentHost.cs` → `RunStreamingAsync` 先调用 `TryStartAutoName`，再执行内层（L49-L53）；后台任务不依赖主轮次结果（L62-L94）
- `LubanAgentCore/Services/SessionAutoNamer.cs` → 命名输入最多 4,000 字（L36、L125-L131）

**影响**

- 自动命名本身是产品功能，不应整体视为缺陷。
- 但主请求若因模型未配置、会话无效等原因早失败，这次命名调用属于纯浪费；输入越长浪费越明显。

---

## 三、性能问题

### P1【高】PRD 同步最多约 100 个串行 HTTP 请求，且每次生成都重跑

**证据**

- `LubanAgentWebHost/Services/Prd/PrdSyncService.cs`
  - `DetailLimit = 50`（L30-L34）
  - 逐条串行补详情（L252-L270）
  - 每条需求顺序等待 `GetWorkitemAsync` + `ListWorkitemAttachmentsAsync`（L279-L321）
- `LubanAgentWebHost/Services/Prd/PrdSplitService.cs` → 每次预览都调用 `SyncAsync`（L56）
- `LubanAgentWebHost/Services/Prd/IterationTestService.cs` → 每次生成都调用 `SyncAsync`（L87-L94）
- `PrdSyncResult` 已有 `SyncedAt`（`PrdModels.cs` L99），但同步服务没有缓存字段，调用方每次都重新拉取

**影响**

- 50 条需求 × 2 个请求 = 最多约 100 个串行 HTTP 请求，尚未计项目与列表请求。
- 首字节延迟、连接占用和云效限流风险随需求数线性放大。
- 重复点击预览会重复拉取同一批数据。

---

### P2【高】流式快照逐 delta 拼接字符串，长输出为 O(n²) 复制

**证据**

- `LubanAgentCore/Hosting/AgentRunHandle.cs`
  - `Accumulate` 对每个正文 / 思考增量执行 `_text += delta`、`_thinking += delta` 并追加段落（L446-L479）
  - 子代理活动用 `last.Content + content` 逐条拼接（L643-L677）
  - `AppendTextSegment` 用 `last.Text + delta` 拼接段文本（L682-L698）
- 字段声明同时保留 `_text`、`_thinking`、`_segments`、`_subAgentActivities`（L93-L107）

**影响**

- 长流式输出下产生大量临时字符串、CPU 复制和 LOH / GC 压力。
- 正文全文与分段文本各存一份，多会话并发时叠加。
- 这是运行期内存抖动，不是永久泄漏；轮次结束后对象可回收。

---

### P3【中】JSON 状态存储每次全量读写并全局串行

**证据**

- `LubanAgentWebHost/Services/TaskDetail/TaskSessionStore.cs`
  - 单文件 + 单 `SemaphoreSlim`（L60-L68）
  - 每次查询都全量反序列化（L80-L90）
  - 每次保存都全量序列化整份文件（L132-L146）
- `LubanAgentWebHost/Services/Init/InitTaskStore.cs`
  - 同样单文件 + 单锁（L122-L131）
  - 每次读取全量反序列化（L294-L314）
  - 每次保存全量序列化（L316-L328）

**影响**

- 历史累积后，重复磁盘 I/O 与大对象分配增长。
- 全局锁把同一状态文件的并发请求串行化。

---

### P4【中高】上下文估算失真，导致超长失败后摘要重跑

**证据**

- `LubanAgentCore/Hosting/ContextCompactor.cs`
  - `EstimateTokensAsync` 只统计活跃消息正文 + 本轮输入（L58-L62）
  - `EstimateMessageTokens` 对附件消息一律只加 32 token（L216-L231）
- `luban-framework/LuBan.AIAgent/Sessions/SessionChatHistoryProvider.cs`
  - 最近 3 轮用户消息的附件会重新附加（L40-L41）
  - 图片重新读取完整字节，文本重放完整快照（L297-L347）
  - context-build 规则（如记忆召回）在历史构建时注入（L99-L104），不计入估算
- `LubanAgentCore/Hosting/ContextGuardAgentHost.cs`
  - 预检超预算先压缩（L79-L98）
  - 仍失败时压缩后重跑一次（L100-L135）

**影响**

- 预检可能漏判超长，随后走「失败请求 → 摘要 → 重跑」，增加延迟，并可能按供应商规则增加费用。
- 附件按 32 token 估算与真实上下文差距大，附件越多、图片越大，失真越明显。

---

## 四、内存占用问题

### M1【高】Base64 上传峰值放大，25MB 上限在完整解析后才生效

**证据**

- `LubanAgentWebHost/Controllers/AttachmentController.cs` → 请求体整体绑定为 `string payload`（L27）
- `LubanAgentWebHost/Services/WebAttachmentService.cs`
  - 先把整包 `payload` 反序列化为所有 Base64 字符串，之后才判断总量（L32-L50）
  - 再分配解码后的 `byte[]` 并写盘（L126-L158）
  - 已注明不走 multipart 的原因：SAEA multipart 解析随体积超线性变慢（L15-L19）
- `LubanAgentWebHost/Services/WebAttachmentLimits.cs`
  - 单文本 10MB / 单图 20MB / 单请求解码后 25MB（L29-L45）
- 未发现 WebHost 层对原始请求体大小的前置限制

**影响**

- 25MB 解码后文件对应约 33MB Base64；原始请求字符串、物化 Base64、解码数组同时存活，静态推算可达百 MB 量级。
- 超限请求也是先完整进入内存再返回 400，25MB 不是入口防线。
- 峰值是瞬态的，但并发上传时叠加。

---

### M2【高】流式状态保存多份全文，尾帧常驻 2,000 条

**证据**

- 同 P2 的 `_text` / `_thinking` / `_segments` / `_subAgentActivities` 多处拼接
- `LubanAgentCore/Hosting/AgentRunHub.cs`
  - `BacklogCapacity = 2000`、`SubscriberCapacity = 512`（L13-L26）
- `LubanAgentCore/Hosting/AgentRunHandle.cs`
  - 尾帧队列按帧保存并裁剪（L93-L100、L262-L271）

**影响**

- 快照的多份全文随输出长度增长，是主要内存来源。
- 尾帧队列本身保存的是增量帧，单帧较小；其内存影响小于「多份全文」，不应夸大。

---

### M3【中，条件性】多个进程级字典只增不删

**证据**

- `LubanAgentCore/Configuration/UserContextRegistry.cs` → `_buckets` 只有 `GetOrAdd`，没有移除（L54-L85）
- `LubanAgentWebHost/Hosting/AgentWebRuntime.cs`
  - `_userPreparation` 只在失败时移除（L114-L129），成功后永久保留
  - `_sessionCreationGates` 只 `GetOrAdd`，从不移除（L79-L80）
- `LubanAgentWebHost/Services/WebWorkspaceService.cs` → `CloneGates` 只 `GetOrAdd`（L19、L360）
- `LubanAgentWebHost/Services/WebAuthService.cs` → 删除账号只清理桌宠社交状态（L418-L448、L504-L511），未清理上述用户桶与闸门

**影响**

- 单机少量用户时影响有限。
- 多用户、频繁增删账号或大量克隆路径时，内存随历史键数增长。
- 属于容量治理缺口，不能断言当前已经发生失控泄漏。

---

### M4【中】最近 3 轮附件重放时重读整张图片

**证据**

- `luban-framework/LuBan.AIAgent/Sessions/SessionChatHistoryProvider.cs`
  - `RecentImageReattachTurns = 3`（L40-L41）
  - 最近 3 轮内的图片每次历史重建都 `File.ReadAllBytesAsync` 整个文件（L319-L337）
  - 文本附件重放完整 `TextPayload`（L341-L347）

**影响**

- 每轮对话都重复分配图片字节。
- 单张接近 5MB 时，多轮叠加形成周期性大对象压力。

---

## 五、解决方案

### 方案 A：最小热修（先解决确定缺陷）

范围：T1、T2、T3、P2 / M2、M3。

1. `tasks` 改为独立查询真实云效任务；`needs` 与 `prd` 同选时按字段合并，只注入一次。
2. AGENTS.md 生成使用「不自动加载工作区 AGENTS.md」的专用配置，旧内容只保留 `ExistingContent` 一个入口。
3. 两个压缩器统一摘要链：旧摘要必须参与下一次摘要；token 压缩与条数压缩二选一，避免同轮双调用。
4. 流式快照改用 `StringBuilder` 或块列表累积，快照按需生成；正文只保留一个权威数据源。
5. 用户桶、会话闸门、克隆闸门增加 TTL / LRU 淘汰，删除账号时主动清理。

优点：改动集中，直接消除主要 token 浪费与内存抖动。
代价：Core 与 framework 需联动，压缩与附件行为需专项回归。

### 方案 B：内存专项治理（针对 M1–M4）

1. **上传前置限流**：在业务逻辑之前限制原始请求体字节数，超限直接拒绝，不再先物化整包。
2. **流式 Base64 解码**：分块读取 `ContentBase64` 直接写目标文件，避免同时持有 Base64 字符串与完整 `byte[]`；保留现有体积与像素校验。
3. **快照结构化存储**：`StringBuilder` 累积正文；段与子代理活动只存增量块，接口返回时再拼；尾帧缓冲按字节预算而非固定 2,000 帧。
4. **附件重放策略**：图片改为受总预算约束的缓存，或减少重放轮次；单轮图片总字节超限时降级为占位文本。
5. **状态存储**：`TaskSessionStore` / `InitTaskStore` 常驻内存态 + 去抖批量落盘，减少重复反序列化。

优点：直接压峰值内存，不改变模型调用行为。
代价：上传路径需真机压测；SAEA multipart 已知很慢，不能作为替代方案。

### 方案 C：系统治理（P1、P3、P4 + 观测）

1. PRD 同步增加带 `SyncedAt` 的快照缓存与显式刷新；详情 / 附件使用有界并发（如 4）。
2. 上下文估算复用真实历史展开结果，附件按实际内容计费，消除「估算失真 → 失败重跑」。
3. JSON 存储规模明确后迁 SQLite 或改增量落盘。
4. 增加 usage 分类统计、估算 / 实际 token 对比、PRD 请求数、上传峰值内存采样。

优点：解决延迟与长期容量问题。
代价：改动面最大，需要分阶段验收。

---

## 六、需确认的产品口径

1. `tasks` 来源是否必须改成真实云效迭代任务？这会涉及新接口。
2. 历史附件保留几轮？图片重放是否允许降级为占位文本？
3. 上传是否允许改协议（流式解码 / 分片），还是只能保留 JSON + Base64？
4. 用户状态淘汰采用固定 TTL 还是 LRU？删除账号时是否允许清理在线用户缓存？

---

## 七、逐项验证

验证方式：逐条回读源码确认调用链与触发条件。验证结论只代表「代码机制是否成立」，不代表费用或内存实测值。

### 汇总

| 编号 | 判定 | 说明 |
|------|------|------|
| T1 | 成立 | 来源重复与 `tasks` 取错数据均可从源码直接确认 |
| T2 | 成立 | 默认 Profile 确实加载工作区 AGENTS.md，旧全文两处注入 |
| T3 | 成立 | 旧摘要被丢弃可确认；同轮双压缩取决于条数与 token 两个阈值 |
| T4 | 成立（降级） | 机制成立，但属产品设计；仅在主轮失败时构成浪费 |
| P1 | 成立 | 100 个请求是上限推算；同步服务确认无缓存 |
| P2 | 成立 | 逐 delta 字符串拼接机制成立；O(n²) 是复制量描述，未做基准实测 |
| P3 | 成立 | 全量读写与全局锁可直接确认 |
| P4 | 部分成立 | 估算口径缺陷成立；是否触发失败重跑取决于附件大小与模型窗口 |
| M1 | 成立 | 峰值放大机制成立；百 MB 为静态推算，原始请求体限制未发现 |
| M2 | 部分成立 | 多份全文成立；2,000 帧存的是增量帧，不能与全文快照等同 |
| M3 | 成立 | 字典无淘汰可确认；不能据此断言当前已发生内存泄漏 |
| M4 | 成立 | 最近 3 轮图片整文件重读可确认 |

### 关键验证证据

**T1 成立**

- `IterationTestService.BuildPrompt` 的 `needs`、`prd`、`tasks` 三段均读取 `sync.Requirements`（L418-L454）。
- `NormalizeSources` 明确允许 `tasks`（L567-L579），但同步结果没有任务集合（`PrdModels.cs` L75-L100）。
- 结论：不是命名歧义，是来源错误 + 重复注入。

**T2 成立**

- `CoreSeams.CoreAgentProfileResolver` 对非 LlmWiki 工作区返回 `NormalAgentProfile`（L59-L62）。
- `NormalAgentProfile.LoadWorkspaceAgentsMd => true`（L51），`AgentProfileBase` 读取工作区根目录 `AGENTS.md` 进系统提示词（L188-L200）。
- `AgentsMdInitializer.GetTargetPath` 指向同一个文件（L144-L148），`BuildSkillInput` 又把旧全文放进用户提示词（L337-L344）。
- 触发条件：`AGENTS.md` 已存在且请求 `Overwrite = true`；首次生成不存在该文件，不触发。

**T3 成立**

- 两个压缩器都只把非摘要消息送入 reducer，却把旧摘要加入 `compactedIds`：
  - `ContextCompactor.cs` L79-L80、L131-L145、L169-L174
  - `SessionChatHistoryProvider.cs` L95-L97、L110-L119、L125-L127
- 旧摘要确实会进入模型提示（`SessionChatHistoryProvider.cs` L150-L151），因此第二次压缩后内容丢失可确认。
- 同轮双压缩条件：产品侧 `KeepTokens = 15000`（`appsettings.json` L49），框架按 30 条消息触发（`LuBanAgentOptions.cs` L199-L209）。压缩后保留的 15,000 token 若由大量短消息组成，条数仍可能超过 30，从而立即触发第二次压缩。

**T4 成立但降级**

- `AgentHostBuilder` 的装饰顺序为 `AutoNameAgentHost(ContextGuardAgentHost(AgentHost))`（L151-L152）。
- `AutoNameAgentHost.RunStreamingAsync` 在调用内层前启动后台命名（L49-L53），不检查本轮是否会成功。
- 命名输入最多 4,000 字（`SessionAutoNamer.cs` L36、L125-L131）。
- 修正：这是产品功能，正常路径下只消耗一次小请求；只有主轮早失败时才是纯粹浪费，优先级应下调。

**P1 成立**

- `DetailLimit = 50`（L30-L34），每条需求两个串行请求（L252-L270、L279-L321），上限约 100 次。
- `PrdSyncService` 只有 `_projex`、`_settings` 两个依赖字段（L36-L37），确认没有同步快照缓存。
- 修正：`PrdSyncResult.SyncedAt` 已存在（`PrdModels.cs` L99），说明数据模型已具备缓存条件，但当前未使用。

**P2 成立**

- `_text += delta`、`_thinking += delta`（L457、L472）、`last.Text + delta`（L692）、`last.Content + content`（L662）均可直接确认。
- 修正：`O(n²)` 指累计复制量随输出长度平方增长，不是耗时基准测试；未做压测。

**P3 成立**

- `TaskSessionStore` 与 `InitTaskStore` 都是单文件、单锁、全量读写（`TaskSessionStore.cs` L60-L68、L132-L146；`InitTaskStore.cs` L122-L131、L294-L328）。
- 结论与原文一致。

**P4 部分成立**

- 附件固定 32 token（`ContextCompactor.cs` L216-L231），而最近 3 轮附件会重放（`SessionChatHistoryProvider.cs` L40-L41、L297-L347），机制成立。
- `MemoryRecallRule` 默认注册（`LuBanAgentExtensions.cs` L84），召回内容注入历史但不在估算内，机制成立。
- 修正：只有存在附件或召回内容时才产生偏差；仅文本短对话不会触发，因此判定为「部分成立 / 条件性」。

**M1 成立**

- 控制器把请求体整体绑定为 `string payload`（`AttachmentController.cs` L27），业务层先反序列化再判总量（`WebAttachmentService.cs` L32-L50），最后解码出 `byte[]`（L126-L158）。
- WebHost 中未发现原始请求体大小限制；`MaxRequestUploadBytes = 25MB` 是解码后总量上限（`WebAttachmentLimits.cs` L45）。
- 修正：百 MB 量级是「原始字符串 + Base64 字符串 + 解码数组」同时存活的静态推算，未做内存采样。

**M2 部分成立**

- 多份全文保存成立：`_text`、`_thinking`、`_segments`、`_subAgentActivities`（`AgentRunHandle.cs` L93-L107、L446-L479、L643-L698）。
- 修正：`BacklogCapacity = 2000` 保存的是增量帧（`AgentRunHandle.cs` L262-L271），单帧通常很小；内存主因是全文复制，不应把 2,000 帧与全文快照等同。

**M3 成立**

- `UserContextRegistry._buckets` 只有 `GetOrAdd`（L54-L85）。
- `AgentWebRuntime._sessionCreationGates` 只有 `GetOrAdd`（L79-L80）；`_userPreparation` 失败会移除、成功永久保留（L114-L129）。
- `WebWorkspaceService.CloneGates` 只有 `GetOrAdd`（L19、L360）。
- 删除账号只清理桌宠状态（`WebAuthService.cs` L418-L448、L504-L511）。
- 修正：这是容量缺口，不是已确认的生产泄漏。

**M4 成立**

- `RecentImageReattachTurns = 3`（L40-L41）；最近 3 轮图片 `File.ReadAllBytesAsync`（L336），文本重放 `TextPayload`（L346）。
- 补充：图片落盘的是「实际发送的缩放/重编码字节」（`SessionChatHistoryProvider.cs` L203-L205 注释与落盘逻辑），因此单个文件通常已压到 5MB 以内；风险来自多轮叠加，而不是原图大小。

### 验证中附带发现（原报告未列）

- `NormalAgentProfile.ToolGroups => null`（`NormalAgentProfile.cs` L43）表示启用全部工具组，工具 schema 会随每轮请求重发。这可能是 WebHost 侧最大的固定 token 开销之一，但具体工具数量与是否包含 MCP 工具未核实，且属于产品设计选择，未纳入上述 12 项。是否治理需另行确认。

### 总体判定

- 12 项中 **10 项成立、2 项部分成立（P4、M2）、0 项不成立**。
- 需要修正的表述：
  1. T4 优先级下调为低-中，属产品设计而非缺陷。
  2. P4 增加「需存在附件或召回内容」的条件。
  3. M2 区分「全文复制」与「增量帧缓冲」，后者内存影响较小。
  4. M1 的百 MB 数字标注为静态推算，不是实测。
  5. P2 的 O(n²) 是复制量描述，不是性能基准结论。

---

## 八、Web 前端性能与资源占用

审查范围：`LubanAgentWebHost/web/src`（SolidJS + Vite）。
审查方式：静态代码审查；未运行 Lighthouse / Performance / Memory 采样，下列结论均为代码机制判断。

### 结论

确认存在 1 项高、2 项中高、3 项中、1 项低的性能或资源问题。最严重的是**流式正文逐 delta 全量重渲染 Markdown**，它与后端 P2 的 O(n²) 叠加，长回答会同时拖慢前后端。

### W1【高】流式正文逐 delta 全量重渲染 Markdown

**证据**

- `stores/chat.ts` → `applyFrame` 的 `text.delta` 分支（L868-L876）对每个增量调用 `updateAssistant`，`appendTextBlock` 直接 `last.text += delta`（L237-L245）。
- `pages/Chat.tsx` → `<Markdown text={section().text} />`（L2277），文本变化即触发组件更新。
- `components/Markdown.tsx` → `createEffect`（L35-L69）每次文本变化都会：
  1. `renderMarkdown(props.text)`：`marked.parse` + `DOMPurify.sanitize`（`lib/markdown.ts` L16-L24）；
  2. `rewriteWorkspaceFileLinks`：对全量 DOM 执行两次 `querySelectorAll`（L88-L89）；
  3. 重新 `innerHTML` 写入整个容器，再 `querySelectorAll('pre')` 补复制按钮（L39-L68）。

**影响**

- 每来一个 token 就把「截至当前的全部正文」重新解析、消毒、重建 DOM，累计工作量随输出长度平方增长。
- 长回答时主线程持续占用，出现输入卡顿、滚动掉帧和 GC 抖动。
- 与后端 `AgentRunHandle` 的逐 delta 拼接（P2）叠加，前后端同时放大。

### W2【中高】每条 SSE 帧都整体复制消息列表与全部块

**证据**

- `stores/chat.ts` → `updateAssistant`（L755-L769）：每条帧都 `list.map` 全量消息，并对目标助手消息 `blocks.map` 全量复制（工具块还做深拷贝）。
- `applyFrame` 的正文、思考、工具帧都走这条路径（L855-L910）。
- `appendSubAgentActivity`（L299-L312）对子代理活动做 `[...list]` 与 `{ ...map }` 展开复制。

**影响**

- 每帧分配量与「会话消息数 × 单条块数」成正比；历史越长、工具卡越多，分配越重。
- 这些临时对象会加剧浏览器 GC，和 W1 的 DOM 重建叠加。
- 正确性无问题，属于更新粒度粗导致的无效分配。

### W3【中，条件性】会话池长期持有全部会话状态

**证据**

- `stores/chats.ts` → 进程内 `Map<string, ChatStore>`（L11-L28）；只有显式 `dropChat` 才删除。
- `dropChat` 调用点仅有：删除会话、关闭标签、数据清理（`pages/Chat.tsx` L2058、`components/TopBar.tsx` L72、`components/SessionActions.tsx` L117、`components/ProjectSidebar.tsx` L612、`pages/settings/DataTab.tsx` L102）。
- `stores/chat.ts` 的 `items` 保存全部历史消息、完整正文、工具参数与结果（L673、L755-L769）。

**影响**

- 打开过的会话不会因切换页面而释放，这是为「后台继续流式」有意设计。
- 但没有数量上限或 LRU；长期使用且打开大量长会话时，浏览器内存随会话数与历史长度累积。
- 属于容量风险，不能断言当前已发生泄漏。

### W4【中】桌宠默认不省电，失焦后引擎仍持续渲染

**证据**

- `pet/storage.ts` → 默认 `powerSave: false`（L117）。
- `pet/DeskPet.tsx` → 1 秒时间轴 `setInterval`（L1353-L1358）；失焦时只有 `powerSave` 为真才 `engine.stop()`（L1366-L1375）；`visibilitychange` 的处理同样受 `powerSave` 约束（L1360-L1363）。
- 渲染循环由 rAF 驱动（L415、L428、L461、L489）；3D 引擎实现约 7,300 行（`pet/engine/core/catEngine3d.ts`）。
- 社交轮询：常规 8 秒、有邀请/配对时 1 秒（L53-L55、L1180-L1191）；页面隐藏时跳过请求（L1161），但 interval 仍按 1 秒唤醒。

**影响**

- 默认配置下，窗口失焦但页面可见时 WebGL 仍持续渲染，笔记本/低配设备上 GPU 与电量占用明显。
- 已有隐藏时卸载、省电开关、懒加载（`pet/PetMount.tsx` L10、L19-L24）等机制，因此不属于泄漏；问题在默认值与失焦策略偏保守。
- 条件性：未安装桌宠或用户开启省电时影响很小。

### W5【中】浏览器侧附件以整文件 Base64 持有

**证据**

- `stores/chat.ts` → `fileToBase64` 用 `FileReader.readAsDataURL` 读完整文件，再截取 Base64（L648-L658）。
- 图片在本地缩放/重编码后再上传（L1956-L1985），但非图片附件仍可能达到 10MB（`WebAttachmentLimits.MaxTextBytes`）。
- 上传请求体会把 Base64 再 JSON 序列化一次。

**影响**

- 文本附件峰值约为文件本身的 2–3 倍（Base64 字符串 + data URL 原文 + JSON 请求体）。
- 与服务端 M1 叠加：浏览器和后端同时出现大对象峰值。
- 条件性：只有发送较大文本附件时明显，图片已被预处理压缩。

### W6【低】SSE 解析每块都做字符串拼接与全局替换

**证据**

- `lib/sse.ts` → 每个 chunk 执行 `buffer += decoder.decode(...)`，再做 `buffer.replace(/\r\n/g, '\n')`（L159-L160），随后循环 `buffer.slice` 切帧（L162-L168）。

**影响**

- 开销与单次 chunk 大小相关，通常远小于 W1；只在超长单行或超大帧时可见。
- 不是主要瓶颈，建议随 W1 一起改为块数组或按帧边界规范化。

### W7【低】14 个语言包全部静态打包

**证据**

- `i18n/index.ts` → 静态引入 14 个语言包（L3-L16），并全部放入 `DICTIONARIES`（L74-L89）。
- 每个语言包约 1,165–1,265 行（`i18n/locales/*.ts`）。

**影响**

- 主包体积与启动解析成本增加，但换来切换零延迟与首屏不闪。
- 代码注释已明确这是有意取舍（L68-L73），因此只作为体积提示，不建议按缺陷处理。

### 已排除的误报

以下实现已具备对应保护，本次不列为问题：

- 滚动跟随使用 `requestAnimationFrame` 合并写入（`pages/Chat.tsx` L301-L302、L673-L678），不是逐帧强制布局。
- 工具计时器、确认倒计时、提问倒计时都在 `onCleanup` 中清理（`pages/Chat.tsx` L267-L279、L2581-L2592、L2686-L2702）。
- 附件预览的对象 URL 在替换、失败、销毁路径都有 `revokeObjectURL`（`stores/chat.ts` L1952、L1988、L2052、L2084）。
- 桌宠隐藏时先退场再卸载，隐藏状态不挂载引擎（`pet/PetMount.tsx` L19-L24）。
- SSE 有首帧与空闲判死看门狗，并区分主动取消（`lib/sse.ts` L85-L114、L177-L195）。
- 代码高亮有 20 万字符 / 6,000 行上限，超限回退纯文本（`lib/codeHighlight.ts` L14-L17、L50-L52）。

### 前端优化建议

1. **流式渲染分帧合并（优先）**：SSE 增量先进缓冲，用 `requestAnimationFrame` 或 50–100ms 节流合并后再更新文本；流式中的最后一段可用轻量渲染（纯文本或浅量 Markdown），回合结束后再完整渲染一次。
2. **Markdown 结果缓存**：按「已稳定的历史文本 + 正在增长的尾段」拆分，历史部分只渲染一次并缓存 HTML，只有尾段随增量更新。
3. **细粒度更新**：改用 `createStore` 或按「消息 id → 块索引」定点更新，避免每帧复制整个 `items` 与全部块。
4. **会话池加淘汰上限**：为 `chats.ts` 增加最大实例数或空闲 TTL，超限时保留元数据、释放历史正文（注意不要破坏仍在流式的会话）。
5. **桌宠默认省电**：评估把 `powerSave` 默认改为 `true`，或在窗口失焦时无条件 `engine.stop()`，仅在页面可见且聚焦时渲染。
6. **附件分片上传（可选）**：与服务端方案 B 一起评估；若暂不改协议，至少在前端对非图片附件的体积做更严格提示。

前端问题不涉及 token 计费，主要影响交互流畅度、浏览器内存与设备功耗。

---

## 九、修复记录（2026-12-03）

本轮按确认口径执行：`tasks` 取真实云效任务（B）、图片只重放最近 1 轮且超 20MB 降级（B）、上传只做前置长度限制、用户状态 4 小时空闲淘汰并在删号时清理。

### 改动与状态

| 编号 | 状态 | 改动要点 | 主要文件 |
|------|------|----------|----------|
| T1 | 已修复 | `PrdSyncResult` 新增真实 `Tasks`；`SyncAsync(includeTasks)` 以 `Category="Task"` 查询；`needs+prd` 合并为单段，每条需求只装配一次；`tasks` 为空时给 warning | `Services/Prd/PrdModels.cs`、`PrdSyncService.cs`、`IterationTestService.cs` |
| T2 | 已修复 | `AgentsMdOptions.IncludeExistingContent`（默认 true）；WebHost 在 Profile 会加载工作区 AGENTS.md 时关闭用户提示词里的旧全文，保证同一文件只注入一次；解析失败保守保留旧全文 | `LubanAgentCore/Services/AgentsMdInitializer.cs`、`Services/WebAgentsMdService.cs` |
| T3 | 已修复 | 旧摘要改为普通 User 消息参与归约（System 会被摘要器原样保留、不进摘要）；摘要为空时放弃压缩并保留原历史；`CompactionOptions.KeepMessages=20` 防止 token 压缩后立即触发框架条数压缩 | `LuBan.AIAgent/Sessions/SessionChatHistoryProvider.cs`、`Hosting/ContextCompactor.cs`、`Configuration/CompactionOptions.cs` |
| T4 | 未改 | 验证结论为产品设计（自动命名是功能），仅主轮早失败时浪费一次小请求；本轮不改行为 | - |
| P1 | 已修复 | 同步缓存（key 含 orgId/项目/迭代/includeTasks，TTL 3 分钟，命中返回深拷贝，超 256 条清过期）；详情/附件改为并发 4；调用方传 `includeTasks` | `PrdSyncService.cs` |
| P2/M2 | 已修复 | `_text`/`_thinking` 改 StringBuilder；段落与子代理活动只在切换/收尾/快照时物化；快照在副本上物化，不改权威数据 | `Hosting/AgentRunHandle.cs` |
| P3 | 未改 | 不在本轮确认的并行拆分范围内；JSON 全量读写保持现状 | - |
| P4 | 已修复 | 估算与真实重放对齐：最近 1 轮图片且单消息图片 ≤20MB 按 1200 token/张，其余 16；文本按 `TextPayload.Length/3`；解析失败回退 32 | `Hosting/ContextCompactor.cs` |
| M1 | 已修复 | 反序列化前先按 `payload.Length` 粗判（25MB×4/3 + 1MB 余量），超限直接 400；解码循环仍单文件持有；未改 `GatedHttpContext`（该钩子在请求解析后执行，无法降低峰值） | `Services/WebAttachmentLimits.cs`、`WebAttachmentService.cs` |
| M3 | 已修复 | `UserContextRegistry`、`_userPreparation`、`_sessionCreationGates`、`CloneGates` 增加 4 小时空闲惰性淘汰；进行中的准备/闸门/克隆不淘汰；删号调用 `Remove`/`RemoveUser` | `Configuration/UserContextRegistry.cs`、`Hosting/AgentWebRuntime.cs`、`Services/WebWorkspaceService.cs`、`WebAuthService.cs` |
| M4 | 已修复 | 图片只重放最近 1 轮；单条消息图片 `FileSize` 合计 >20MB 全部降级为占位；文本附件始终用 `TextPayload` 重放 | `LuBan.AIAgent/Sessions/SessionChatHistoryProvider.cs` |
| W1/W2 | 已修复 | 文本/思考增量按 rAF（退回 16ms）合帧，非文本帧/收尾/快照/销毁前强制冲刷；`updateAssistant` 只复制目标气泡、块数组与被改块；Markdown 缓存上次 text→html | `web/src/stores/chat.ts`、`components/Markdown.tsx` |
| W3 | 已修复 | 会话池上限 8，Map 顺序做 LRU；只在新实例创建后淘汰，跳过 `isBusy()` 的会话，淘汰走 `dispose()` | `web/src/stores/chats.ts`、`stores/chat.ts` |
| W4 | 已修复 | 桌宠默认 `powerSave=true`（已显式存 false 的老用户保持关闭）；失焦停止引擎沿用现有分支 | `web/src/pet/storage.ts` |
| W6/W7 | 未改 | 低优先级/有意取舍，不在本轮拆分范围 | - |

### 依赖形态（已切回包引用）

- framework 已发布 `2026.12.3.1`。`LubanAgentCore` 的四个框架包（AIAgent / Common / Logging / Orm）与 `LubanAgent.Plugin.YunXiao` 均已切回 `PackageReference 2026.12.3.1`，`TEMP-LOCAL-VERIFY` 注释与 `ProjectReference` 已删除。
- 验证证据：
  - `LubanAgentCore/obj/project.assets.json` 指向 `LuBan.AIAgent/2026.12.3.1`；
  - 输出目录 `LubanAgentWebHost/bin/Debug/net10.0/LuBan.AIAgent.dll` 与 NuGet 包内 DLL 的 SHA256 完全一致（`6A20C1C5…125EBC`），确认构建使用包而非源码；
  - 包程序集内可检出本次新增字符串（`图片过大，已省略`、`已有对话摘要`）。
- 构建结果：`dotnet build LubanAgent.slnx` 成功，0 错误；`dotnet test LubanAgent.Tests` 1021 通过。

### 验证结果

| 验证项 | 命令 | 结果 |
|--------|------|------|
| 框架构建 | `dotnet build LuBan.FrameWork.sln` | 成功，0 错误；1 个既有警告（Qingflow） |
| Agent 构建 | `dotnet build LubanAgent.slnx` | 成功，0 错误；6 个既有测试工程警告 |
| Agent 测试 | `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj` | 1021 通过，0 失败 |
| 框架会话测试 | `dotnet test ... --filter "SessionHistoryScopeUnitTest\|DefaultsHostUnitTest\|WebAgentSessionRegistryUnitTest"` | 19 通过，0 失败 |
| 前端构建 | `npm run build` | 成功；主包 1.49MB（既有体积警告） |
| 前端类型 | `npx tsc --noEmit` | 通过 |

**未做**：压测、内存采样、真机多用户/多轮压缩回归、云效真实任务接口联调。上述结论为代码级修复 + 构建/单测验证，不代表峰值内存与费用的实测改善幅度。

### 复核阶段补修的边界

逐文件复核 diff 时又发现并修正了三处边界问题，均已重新构建与测试：

1. **摘要器未产出摘要时不再归档**：框架侧原先在「拿到保留窗口但头部没有摘要」的病态输出下仍会归档消息；现改为摘要为空就放弃本次压缩，旧摘要与正文保持活跃。
2. **删号时闸门被持有不移除**：`AgentWebRuntime.RemoveUser` 原先无条件移除会话补建闸门，可能让新请求与仍在「查最近 + 补建」的旧请求并发建出重复会话；现仅在 `CurrentCount > 0`（空闲）时移除。
3. **克隆闸门取消时计数泄漏**：`WebWorkspaceService` 的 `Gate.WaitAsync()` 原在 `try` 之外，请求取消时不会执行 `Exit()`，进行中计数永久为 1、条目无法淘汰；现移入 `try` 并用 `gateAcquired` 控制释放，另在淘汰自旋中加 `Thread.Yield()`。

### 文档同步（2026-12-03）

- `luban-agent/README.md` / `README.en.md`：补充前端会话池上限 8 的 LRU 淘汰（进行中回合不淘汰）、桌宠省电默认开启（已显式关闭的老用户保持原设置）。
- `luban-framework/LuBan.AIAgent/README.md` / `README.en.md`：补充附件回放策略——仅最近一轮图片重新附加、单条消息合计上限 20MB、更早轮次与超限图片降级占位、文本附件始终按快照回放。
- 代码注释修正：旧摘要回显的 System 描述（已改 User 参与归约）、PRD 缓存键包含 orgId、附件轮次常量说明、需求详情补齐改为并发口径。
- 摘要种子进一步收敛为「全部活跃摘要合并」，兼容历史上因「写摘要成功、归档失败」残留的多条摘要。

### 剩余风险（需真机或后续验证）

- 摘要继承依赖 `SummarizingChatReducer` 只保留首条 System、其余参与归约的行为，当前无专项自动化测试覆盖「连续两次压缩」场景。
- 云效 `Category="Task"` 的实际返回结构未联调，任务标题/状态字段需真机确认。
- 用户桶 4 小时空闲淘汰未感知「超过 4 小时仍在运行的后台轮次」，极端长跑场景可能产生新旧管理器并存，建议后续用活跃轮次计数保护。
- 桌宠省电默认值只影响未持久化过 `powerSave` 的用户；已显式存 `false` 的老用户保持原设置。
- 前端仅通过 `vite build` 与 `tsc --noEmit`，未做浏览器交互冒烟。


