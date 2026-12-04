# 会话待办清单 · 右侧面板（只读）设计

日期：2026-12-04
范围：`luban-agent` / `LubanAgentWebHost` 前端 + `LubanAgentCore` 系统提示词
规模：小改动（无协议变更、无服务端存储、无新增依赖）

## 为什么做

Agent 已经在用 `TodoWrite` 维护清单（框架 `LuBan.AIAgent/Tools/Todo/TodoToolGroup.cs`，在 `LuBanAgentExtensions.cs:74` 注册，默认启用），但用户在长任务里看不见进度：

- 现有呈现是消息流末尾的一条折叠条（`web/src/pages/Chat.tsx:1305`，样式 `web/src/styles.css:2264` 的 `.todo-strip`），随滚动跑出视野；
- 同一份信息在正文里还以一张原始 JSON 工具卡出现，重复且嘈杂；
- 系统提示词（`LubanAgentCore/Agents/NormalAgentProfile.cs:28-38`）没有任何待办指引，模型没有“先列清单”的动机。

用户决定：清单放到右侧面板的常驻页签，**只读**，条目与进度完全由 Agent 控制。

## 目标

1. 会话页的右侧面板出现「待办」页签，显示本会话清单、当前进行项、`已完成/总数`。
2. 停在「文件」页签时，面板标题区也显示进度徽标——不切页签就知道走到哪。
3. 只读：没有勾选框、不能改状态、不能增删；视觉与语义都不应让人以为可以点。
4. 空态与边界清楚：没有清单、没有会话、面板关闭时都有明确表现。

## 非目标

- 不做手动勾选 / 编辑 / 新增。
- 不做跨会话、跨项目汇总；不做多会话并排对比。
- 不改传输协议与快照结构，不新增服务端待办实体——继续沿用“从 `TodoWrite` 参数派生”的现有通路（`web/src/stores/chat.ts:544` `todosFromBlocks`、`:518` `parseTodos`）。
- 不重做消息流里的 `TodoWrite` 工具卡（本次保持原样；要去噪另开一项）。
- 不改变右侧面板的默认开合状态（见「未决」）。
- `LlmWikiAgentProfile` 不启用 `todo` 工具组（`LubanAgentCore/Agents/LlmWikiAgentProfile.cs:63`），不在本次范围。

## 反目标（做到这些算失败）

- 用户以为可以打勾，点下去没反应。
- 页签打开后清单被挤成两行省略号，或者要横向滚动。
- 切到待办再切回文件，正在编辑的内容、光标或撤销历史丢了。
- 用户手动停在文件页，Agent 一开跑就把面板抢到待办。
- 模型依旧不调用 `TodoWrite`，界面永远是空态。

## 约束（复核过的事实）

- **作用域不一致**：待办是会话级，面板是工作区/项目级；`WorkspacePanel` 既被会话页挂载（`Chat.tsx:1881`），也被会话列表页挂载（`SessionList.tsx:290`，那里没有会话，`sessionId` 是 `project:<id>`）。
- **数据不能直接 import**：`createChat(sessionId)` 是页面级实例（`stores/chat.ts:715`），由 `stores/chats.ts:25` 的会话池持有；`WorkspacePanel` 只能通过 props 拿到待办。
- **面板默认是关闭的**：`lib/workspacePanel.ts:89-95` 的 `readStoredFlag` 在键不存在时返回 `false`。因此“默认页签”只在面板已经打开时可见；本设计不自动打开面板。
- **文件区不能卸载**：`.ws-body` 里有文件树、预览和 CodeMirror 编辑器。用条件渲染切换会销毁编辑器实例，丢失光标与撤销历史，所以页签切换必须用样式显隐（`display:none`），不能用 `<Show>` 或 `hidden` 属性（`hidden` 会被 `.ws-filter { display:flex }` 这类作者样式覆盖）。
- **i18n 是硬门禁且校验键顺序**：`web/src/i18n/check.mjs:83` 要求 14 个语言包的键顺序与 `zh-CN` 完全一致，`zh-CN` 是唯一真源。
- 面板最窄 280px（`lib/workspacePanel.ts:17`）；`<760px` 时面板整体被 CSS 隐藏（`styles.css:5919`）。

## 方案对比

| 方案 | 形态 | 结论 |
|------|------|------|
| **A（采用）** | 右侧面板加「待办」页签 + 标题徽标 | 空间足、可常驻、与文件并排；代价是会话级 vs 项目级的语义，以及窄屏看不到 |
| B | 输入框上方常驻任务条 + 浮层 | 可见性最好，但占输入区高度，且和现有子代理/长耗时面板抢位置 |
| C | 会话头部胶囊 + 消息流内任务卡 | 历史可回溯，但实时信息只剩一个数字，查看入口最深 |

选 A 的理由：用户要“常驻、一眼看到全貌、只读”，A 的空间与稳定性最匹配。A 的语义风险用两条收敛：页签只从会话页传入数据；标题徽标跟随当前会话，切会话即换数据。

## 怎么落（已定）

### 1. 面板结构

在 `.ws-head`（`WorkspacePanel.tsx:1055`）之后、`.ws-filter`（`:1321`）之前插入模式页签；并把 `.ws-filter` 与 `.ws-body` 包进一个新的 `.ws-files-pane` 容器，让“文件”页签有一个可被 `aria-controls` 指向的整体：

```
.ws-head            [项目管理器 2/4]      [⋯ 操作] [×]
.ws-mode-tabs       [文件] [待办 2/4]        ← 仅会话页挂载时出现
.ws-files-pane      .ws-filter + .ws-body   ← 非文件页签时 display:none
.ws-todo            progress + list          ← 非待办页签时 display:none
```

- 只两个模式页签，与文件编辑器自身的多标签 `.ws-tabs` 无关，避免污染文件 tab 模型。
- 两个页签是 `role="tab"`，容器 `role="tablist"`，各带稳定 id 与 `aria-controls`；面板主体对应 `role="tabpanel"`。
- 页签只在 `props.todos !== undefined` 时渲染（会话页传入数组，空数组也传；会话列表页不传）。
- 待办页签激活时，`.ws-head` 里的新建文件 / 新建目录 / 忽略开关 / 刷新四个按钮隐藏，只保留关闭按钮（刷新对待办无意义，待办是实时数据）。
- 会话页之外（`SessionList`）不传 `todos`，页签与徽标都不出现，面板布局与现状完全一致。

### 1.1 默认页签规则

打开会话时按一次规则取初值；**历史加载完成、且活跃轮次探活结束**后冻结，之后不自动跳页：

| 场景 | 默认页签 |
|------|----------|
| 会话列表页 | 无待办页签，始终文件 |
| 会话页，Agent 正在运行（`chat.streaming()`） | 待办 |
| 会话页，空闲但清单还有未完成项 | 待办 |
| 会话页，无清单或全部已完成 | 文件 |

“进行中”的合并口径 = Agent 正在跑 **或** 清单未全部完成。只认前者的话，跑到一半被打断的会话再打开会落回文件页。

为什么需要“冻结”：刷新一个正在跑的会话时，`streaming` 与历史都是异步恢复的（`stores/chat.ts:1486` `resume()` 会稍后才把 `streaming` 置真），挂载瞬间可能什么都还没有。若不在加载完成时重算一次，就会错误地停在文件页；若一直跟随，又会在 Agent 中途开跑时把正看文件的用户抢到待办页。因此：**加载完成前按最新状态计算，加载完成后冻结；用户手动点过页签则立即冻结。**

### 2. 标题徽标

`.ws-title-main`（`WorkspacePanel.tsx:1057`）改成一行 flex，文字后接徽标：

- 仅当有清单且 `总数 > 0` 时显示 `2/4`，`title` 为完整进度文案（`workspacePanel.todoProgress`）。
- 徽标 `flex:none`，标题文字 `min-width:0` 省略，保证 280px 下不挤掉右侧按钮。

### 3. 待办页内容（从上到下）

1. **进度条**：2px 高、`role="progressbar"`，`aria-valuenow/min/max`；仅 `总数 > 0` 时渲染。下面一行 `2/4 已完成`。
2. **清单**：`<ul>`，保持 Agent 给出的原始顺序（模型按执行顺序排列，重排会破坏阅读），仅用状态着色：
   - 已完成：实心圆 + 对勾，文字降权并加删除线（沿用现有 `.todo-item.done`）；
   - 进行中：空心环 + 实心内点（沿用 `.todo-item.active`），文字用主色，有 `activeForm` 时显示它；
   - 待处理：空心环，文字次一级。
3. **底部说明**：一行淡色小字「由 Agent 自动维护」。
4. 清单区 `flex:1; min-height:0; overflow-y:auto`，条目自动换行，不横向滚动。

文件区与待办区只做样式显隐；编辑器从隐藏恢复时由 `CodeEditor` 的 `active` 变化触发一次 `requestMeasure()`，避免 CodeMirror 按 0 尺寸保留错误视口。

### 4. 只读与无障碍

- 不使用 checkbox 视觉；状态符号是装饰性的（`aria-hidden`），状态文字用 `.sr-only` 提供给读屏（新增 `.sr-only` 工具类，5 行）。
- 条目无 hover 背景、无 `cursor:pointer`、无右键菜单、不可拖拽、不进 Tab 序列。
- 进度条与页签都有可读名称；模式页签按 ARIA tabs 模式实现：`tabindex` 用 roving（只有当前页签在 Tab 序列里），左右方向键切换并把焦点带到新页签，Home / End 跳首尾。

### 5. 数据通路

`WorkspacePanel` 的 props 扩为：

```ts
{
  sessionId: string;
  workspaceId: string | null;
  width: number;
  /** 当前会话的待办；undefined = 不提供待办页签（会话列表页）。 */
  todos?: TodoEntry[];
  /** Agent 是否正在本会话运行（chat.streaming()）。 */
  running?: boolean;
  /** 历史是否已加载完成；加载完成后默认页签冻结。 */
  ready?: boolean;
}
```

- `TodoEntry` 从 `stores/chat` 仅作类型导入（`import type`），不引入运行时依赖。
- `Chat.tsx` 传 `todos={chat.todos()}`、`running={chat.streaming()}`、`ready={!chat.loadingHistory()}`。Solid 会把 JSX 属性表达式编译成 getter，实时更新无需额外处理。
- 实时更新沿用现有通路：`tool.started` 时解析 `TodoWrite` 参数（`stores/chat.ts:1043`），历史/快照还原（`:796`、`:1290`）不动。
- 待办是任务级状态：未完成的清单跨轮保留（`plans` / `progress` 才是每轮重置）；上一份清单已全部完成时，新一轮开始会清空，避免新任务挂着旧清单。Agent 覆盖、清空会话（`resetTodos`）或历史还原同样会改变它。

### 6. 底部旧条的处理

`.todo-strip` 整段移除（`Chat.tsx:1305` 的 `<Show>` 与 `Chat.tsx:208` 的 `todosOpen` signal 一并删掉；同时删除 `styles.css:2264-2295` 的 `.todo-strip` / `.todo-strip-head` / `.todo-counter` 规则，保留 `.todo-item` / `.todo-mark` / `.todo-text` 供面板复用）。

不做“面板关闭时回退”：关掉面板就不看进度。

### 7. 空态

- 会话页、无清单：待办页显示「本会话还没有待办」+「多步骤任务时 Agent 会自动列清单」。
- 会话列表页：不渲染页签与徽标。
- 面板隐藏：徽标与页签都不可见（面板整体在 `ws-dock` 里），也不在别处兜底。

### 8. 提示词（让 Agent 真的用起来）

在 `NormalAgentProfile.SystemPrompt` 的「工具使用原则」加一条：

> **多步骤任务先列待办**：预计 3 步以上、或跨多个文件、或需要长时间执行时，先用 TodoWrite 列出完整清单；同一时刻只保留一项 in_progress；每完成一步就整体重发一次清单并把该项标为 completed；任务完成或用户放弃时传空数组清空

提示词只写行为约束，不写状态机与 UI 文案，具体语义由 `TodoToolGroup` 的 `[Description]` 定义。

已知边界：若宿主把 `LuBanAgent:Tools:Todo:Enabled` 配成 `false`，提示词仍会提到该工具。这是配置者自担的错配，本次不做运行时判断。

### 9. i18n

`zh-CN` 新增 9 个键，插入锚点统一为 `'workspacePanel.noMatch'` 之后（`zh-CN.ts:270`），其余 13 个语言包在同一个键之后按同样顺序插入；同时删除旧条遗留的 3 个键：`chat.todos`、`chat.todoProgress`、`chat.todoToggleHint`（删除放在移除旧条的那一步，避免中间提交出现裸键）。

| 键 | zh-CN |
|----|-------|
| `workspacePanel.filesTab` | 文件 |
| `workspacePanel.todoTab` | 待办 |
| `workspacePanel.todoProgress` | {done}/{total} 已完成 |
| `workspacePanel.todoEmpty` | 本会话还没有待办 |
| `workspacePanel.todoEmptyHint` | 多步骤任务时 Agent 会自动列清单 |
| `workspacePanel.todoAgentOnly` | 由 Agent 自动维护 |
| `workspacePanel.todoStatusPending` | 待处理 |
| `workspacePanel.todoStatusInProgress` | 进行中 |
| `workspacePanel.todoStatusCompleted` | 已完成 |

## 验证

- 类型：`cd luban-agent/LubanAgentWebHost/web && npx tsc --noEmit`（当前工作区实测通过，无输出）。
- i18n：`npm run i18n:check`。
- 构建：`npm run build`（`vite.config.ts:63` 的 `emptyOutDir` 会清空并重建 `../wwwroot`，属预期产物改动，不手工编辑产物）。
- 后端：`cd luban-agent && dotnet build LubanAgent.slnx`。
- 测试：`dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~NormalAgentProfileUnitTest"`；在该测试类补一条提示词断言。
- 手动冒烟（见实施计划的 Review Focus）：运行中刷新、手动选文件后 Agent 再跑、编辑中切页签、会话列表页、空清单。

## 已决

1. 默认页签：会话列表页不显示待办；会话页按 §1.1，运行中或清单未完成 → 待办，否则文件；加载完成后冻结。
2. 面板关闭后不看进度：底部旧条整段移除。
3. 清单只读，条目与进度完全由 Agent 控制。

## 已决（用户确认）

1. 不改写提交历史：`b75219f` 中混入的左栏时间轴缩进样式随该提交保留，不再拆分。
2. **不自动打开面板**：面板默认关闭（`readStoredFlag` 无记录 → `false`），开合完全由用户决定。进行中的会话在面板关闭时没有待办入口，是明确接受的取舍。

## 风险

- 待办仍从已加载的消息里派生；若最后一条 `TodoWrite` 落在未加载的历史分页之外，面板会是空的（现有机制的固有限制，本次不引入服务端存储）。
- `<760px` 时右侧面板被 CSS 隐藏，此时没有任何待办入口（用户明确接受）。
- 移除旧条后，关掉面板就等于放弃进度可见性；这是设计取舍，不是缺陷。