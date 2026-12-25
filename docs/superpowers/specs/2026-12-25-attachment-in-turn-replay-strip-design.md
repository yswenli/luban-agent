# 同轮附件回放降级（首轮全量，后续迭代引用占位）设计

日期：2026-12-25
状态：已实现，框架 5 个单测通过；框架包 2026.12.25.1 已发布，luban-agent 全部 LuBan.* 引用已对齐到该版本，构建/测试回归通过（7 个既有失败与包升级无关，23.1 基线复现一致）

## 意图

一轮用户回合内可能多次请求 LLM（工具调用循环）。首轮请求把附件全文 / 图片字节内联进上下文；拿到一次完整结果后，同轮后续的 LLM 请求不再重复携带附件内容，改为引用占位，减少输入 token 重复消耗。

## 现状（反编译核实）

- `AgentHost.RunCoreAsync` 每回合 `BeginTurn`，复用 `runtime.Agent`（同一 agent / 装饰器链跨回合存活）。
- `LuBanAgent.RunStreamingAsync(input, processed, …)` 用 `AttachmentMessageBuilder` 构造单条 user 消息。
- `ChatClientAgent` 在 Run 开始时装载一次历史；`FunctionInvokingChatClient` 内部循环在同一累积列表上追加 assistant / 工具结果，初始带附件的 user 消息原样保留到每次内层请求。
- 内层链（外层 → 内层）：`SanitizingChatClient` → 容错客户端 → 模型；每次迭代把累积列表传给内层客户端。
- 现有代码没有任何同轮剥离 / 降级逻辑。跨回合历史回放是另一条路径（本次不动）。

## 目标

- 同一次 Run：第 1 次 LLM 请求保持全量（图片字节 + 文本围栏全文 + 用户正文）。
- 首轮响应完整返回后，同轮第 2 次及以后的内层请求：当前回合 user 消息剥离图片 `DataContent` / `UriContent`，文本围栏块替换为引用占位；用户正文保留。
- 占位携带**文件名 + SourcePath**（已确认调整项，见下），模型后续可凭路径用 Read 工具回读。
- 边界按回合隔离：新回合（`TurnMetrics.TurnVersion` 变化）复位，首轮重新全量。

## 非目标

- 不改跨回合历史回放（历史文本快照跨轮重复问题另案处理）。
- 不改首轮请求内容、持久化快照、库内历史、前端展示、Markdown 导出。
- 不改子代理链路（Task 派发参数无用户附件，装饰器空转即可）。
- 不做附件内容摘要，只做纯引用占位。
- 大文本（>50KB，首轮本就是指引占位）不动。

## 方案

新增内层 `IChatClient` 装饰器 `AttachmentReplayChatClient`（`LuBan.AIAgent.Hosting` 命名空间，仿 `SubAgentUsageChatClient` 继承 `DelegatingChatClient`）：

1. 注入可选 `TurnMetrics`；按 `TurnVersion` 快照复位本地状态。
2. 附件引用清单（FileName + SourcePath + Kind）由 `AttachmentMessageBuilder.Build` 写入当前回合 user 消息的 `AdditionalProperties`（键 `AttachmentRefs`）。已核实：Agents.AI 与 FICC 对消息列表都是浅拷贝，首轮 user 消息对象引用原样保留，元数据随对象存活到后续迭代。
3. 每次请求：
   - 本轮首轮未完成前透传；响应流成功排空后置位「首轮已完成」。
   - 置位后重写携带 `AttachmentRefs` 的那条 user 消息（列表中最后一条带附件引用的 user 消息）：
     - 移除 `DataContent` / `UriContent` 媒体部分；
     - 正则去掉 `--- 附件 文件名 --- … --- 附件结束 ---` 围栏块；
     - 追加占位 `TextContent`：`[附件已在首轮提供: 文件名（路径）…]；后续请求不再重复内容，如需查看请用 Read 工具读取对应文件。`
4. 非流式 `GetResponseAsync` 同口径镜像。
5. 接入点：`LuBanAgentFactory.BuildFunctionClient`，包在容错客户端外层、`SanitizingChatClient` 内层。

### 备选方案

- **A. 装饰器层重写请求列表（采用）**：不改 FICC / Agents.AI 内部，纯外层包装，可直接单测。
- B. 首轮消息拆全量 / 占位双份进会话列表：依赖改 FICC 内部累积，Agents.AI 内部不可改，不可行。
- C. 直接改内存中首条消息对象：装饰器拿不到 FICC 列表的可变句柄，不可行。

## 风险与约束

- 目标消息识别：列表中最后一条携带 `AttachmentRefs` 的 user 消息；历史 user 消息在列表头部且不带引用，不受影响。
- 首轮请求失败 / 未排空：不置位，容错重试仍带全量。
- 占位带文件名 + SourcePath；路径取自 `AttachmentInfo.SourcePath`，为空时只写文件名。
- 装饰器为空时（无附件内容消息）直接透传，不产生改写。
- `TurnMetrics` 未注册时装饰器透传，不做剥离（避免跨回合误降级）。

## 测试（框架 XTestProject）

- 首轮全量；排空后第二次调用剥离媒体 + 围栏、占位含文件名、用户正文保留。
- `TurnVersion` 变化复位，新回合首轮重新全量。
- 无附件内容消息空转。
- 历史 user 消息不被改写。

## 落地

- 框架 `luban-framework` 源码改动；发包后 `luban-agent` 的 `LuBan.AIAgent/Common/Logging/Orm` 包版本对齐到 2026.12.25.1（已完成）。
- 框架 `LuBan.XTestProject` 补单测。
