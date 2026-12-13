# Agent 管理设计（Agent 实体 · 对话创建 · 分组与用量）

- 日期：2026-12-13
- 状态：已实现（2026-12-13 合入 `main`；构建、全量测试、旧库升级与 HTTP 冒烟通过）
- 视觉稿：`docs/superpowers/specs/2026-12-13-agent-management-mockup.html`（方案 A 页签；工作区根目录另有一份草稿）
- 上游设计依据：无（本文基于当前工作区代码核对；未参考既有 PRD）

## 1. 背景与意图

现在产品里只有一个隐式人格：普通工作区一律用 `NormalAgentProfile`（`LubanAgentCore/Agents/NormalAgentProfile.cs`），技能 / MCP / 规则是 `~/.luban-agent/` 或工作区目录下的文件，按 `scope` 字符串区分（`web/src/lib/settings.ts` 顶部注释）。用户无法定义「发布巡检」「代码审查」这类有名字、有固定指令、可复用的 Agent，也无法知道某个 Agent 被用了多少次、烧了多少 token。

本次要做的是：在 Web 端左侧导航增加「Agent 管理」，进入一个二栏页（左：带分组的 Agent 列表 + 新建；右：对话创建 / Agent 详情），
让用户用对话产出 Agent 定义，保存为可复用实体，并能查看它的定义、关联能力与实际用量。

已确认的产品口径（本次对话）：

1. 采纳方案 A：Agent 是一等实体，不是工作区、不是纯文件。
2. 归属：**个人私有 + 可发布为共享**。默认只有自己可见；作者可把某个 Agent 发布为全站可见（他人只读，可复制）。
3. 页面形态：整页二栏，替换原项目左栏（与知识库页同一形态），中缝可拖动改宽。
4. 创建方式：右栏是对话页，由对话产出草稿，确认后保存。

## 2. 现状核对（实现必须遵守的既有约束）

- 入口位置：左栏底部链接组 `<div class="side-links">`（`web/src/components/ProjectSidebar.tsx`），当前依次是 知识库 / 设置 / 帮助 / 关于 / 插件。新入口插在「知识库」之前。
- 二栏与拖动：`web/src/components/SideResizer.tsx` 提供通用接缝（接 `ResizeTarget`），宽度状态当前集中在 `web/src/lib/sidebar.ts`。`web/src/pages/LlmWiki.tsx` 是「自有左栏整页」的现成先例，复用 `.home-body / .home-side / .home-main` 结构；Agent 页另建 `lib/agentPanel.ts`（形状照抄 `lib/sidebar.ts`），避免收起项目栏时把 Agent 列表一起藏掉。
- 路由：hash 路由，集中解析在 `web/src/lib/router.ts`（`#/`、`#/s/<id>`、`#/settings/<tab>`、`#/wiki`、`#/plugins`、`#/plugin/<id>/<entry>`）。设置与插件是浮层，其余是普通视图。
- 会话必须绑工作区：`WebAgentService.ChatAsync` 在起跑前校验会话的 workspaceId，未绑定直接 409（`LubanAgentWebHost/Services/WebAgentService.cs` 的 `SessionUnbound`）。
- 每轮系统提示词可由 Web 端传入并覆盖 Profile 人设：`AgentRunRequest.SystemPrompt` → `AgentProfileBase.BuildFullPrompt` 用 `overrides?.SystemPrompt ?? SystemPrompt`（`LuBan.AIAgent/Hosting/AgentProfileBase.cs`）。因此「Agent 定义」不需要改框架即可生效。
- 工具组 / 技能 / MCP 的收敛口子（本次**不使用**，见非目标）：
  - Profile 选择只看工作区类型：`CoreAgentProfileResolver.Resolve(WorkspaceDescriptor)`（`LubanAgentCore/Hosting/CoreSeams.cs`）。
  - `SkillRegistry` 只有 `GetAll/Get/Contains`，没有按会话移除；`MCPRegistry` 只有 `UnregisterPluginClient`。真隔离要改框架。
- 模型与生成参数按会话存：`DbSession.ModelName / Provider / ReasoningEffort / ContextTier`（`LubanAgentCore/Entities/DbSession.cs`）。
- 用量来源：会话累计 `DbSession.TotalTokens`、单轮字段在 `DbSessionMessage`；聚合查询先例是 `SessionRepository.GetGlobalStatsAsync`。
- 数据库初始化：现有库超过阈值会跳过 CodeFirst，新增列/新表必须在 `DatabaseInitializer` 里显式幂等补齐（`EnsureSessionColumns`、`EnsureLlmWikiTables` 等先例）。
- 非流式模型调用先例：`WebAgentService.OptimizeAsync`（取 `IProviderRouter` + `IAgentModelSelection`，一次性 `GetResponseAsync`，无会话、无工具）。
- 用户侧工作区创建对 type 有白名单：`WebWorkspaceService` 只接受 `Normal | LlmWiki`。本次不新增工作区类型，也不改这个白名单。
- 文案：`web/src/i18n/locales/zh-CN.ts` 是键的唯一真源，其它 13 个语言包用 `satisfies Record<MessageKey, string>` 编译期校验，缺键构建失败。
- 管理员判定现成口径：`WebApi.RequireAdminAsync()`（Bearer 请求直接放行，浏览器令牌查库确认）。

## 3. 目标 / 非目标 / 反目标

### 目标

1. Agent 的增删改查、分组、命名、排序；列表带用量摘要。
2. 通过对话创建 Agent：多轮澄清 → 产出结构化草稿 → 用户确认 → 落库。
3. Agent 详情：定义、关联技能 / MCP / 连接器（含存在性与连通状态）、默认项目 / 模型、使用次数 / 会话数 / 累计 token / 最近会话。
4. 从 Agent 发起会话：会话记录 `AgentId`，该轮起跑时把 Agent 定义拼进系统提示词。
5. 共享：发布 / 取消发布；他人只读 + 复制到我的；共享 Agent 的用量合计全站口径，会话明细只显示自己的。

### 非目标（v1 明确不做）

- 不按 Agent 强制裁剪工具组、技能、MCP、连接器。关联项 v1 是「声明 + 展示 + 提示词可见」，不是权限隔离。
- 不做 Agent 定义版本化 / 回滚 / 差异对比。
- 不做 Agent 市场、导入导出、A2A 分发。
- 不做 CLI / Codex 端的 Agent 管理或定义注入（只在 Web 端生效）。
- 不做流式草稿对话（v1 一次性返回；见 §5.7 的取舍）；草稿对话也不支持附件。
- 不做对话式修改已有 Agent：编辑是字段表单，对话只用于新建。
- 不允许在 LlmWiki 知识库工作区开 Agent 会话（避免顶掉检索硬约束）。
- 不做头像上传（首字 + 固定色，和 `workspaceColor/workspaceInitial` 同思路）。

### 反目标（做出来就算失败）

- 把 Agent 做成「另一种工作区」，让用户分不清项目和 Agent。
- 为草稿对话另建隐藏工作区 / 会话，污染会话列表、全局统计与会话搜索。
- 在 UI 上承诺能力隔离，实际没隔离。

## 4. 方案取舍

### 4.1 Agent 存哪（已选 A）

| | A 实体化（选中） | B 文件化 | C 项目即 Agent |
|---|---|---|---|
| Agent | `ai_agent` 表 | `.luban-agent/agents/*.md` | 专用工作区 |
| 用量归属 | 会话加 `AgentId` | 仍需会话打标 | 按项目汇总 |
| 跨项目复用 | 可以 | 可以 | 不行 |
| 主要代价 | 新表 + 新列 + 新页面 | 文件迁移 + 仍要库字段 | 与项目概念重叠 |

选 A 的理由：需求里的「分组 / 命名 / 定义 / 能力 / 次数 / token」是把 Agent 当可复用资产；B 的定义好管但统计仍要回库，形成两套真相；C 与现有项目树语义重叠，且一份定义绑死在目录上。

### 4.2 创建对话怎么落（选定：独立草稿接口）

| | 隐藏工作室 + 真实会话 | 独立草稿接口（选中） |
|---|---|---|
| 多轮上下文 | 复用会话历史 | 草稿表存消息 |
| 流式 | 现成 SSE | v1 一次性返回 |
| 污染面 | 会话列表 / 搜索 / 全局统计 / 用量总览都要排除 | 无 |
| 依赖 | 新 workspace type + Profile + 工具插件 + 多处过滤 | 1 张表 + 1 个服务 |

选后者的理由：草稿对话不需要工具、不需要附件、也不该出现在会话历史里。用 `WebAgentService.OptimizeAsync` 同款调用方式，多轮上下文由 `ai_agent_draft` 保存，改造面最小、无统计泄漏风险。代价是首字延迟（一次性返回），可接受；后续要流式再加，不影响数据模型。

## 5. 已定设计

### 5.1 数据模型

新增实体（放 `LubanAgentCore/Entities/`）：

`DbAgent`（表 `ai_agent`，`[SugarTable]` 描述「AI Agent」）

| 字段 | 类型 | 说明 |
|---|---|---|
| `AgentId` | string(64) | GUID，唯一（照 `DbSession.SessionId` 的 `UniqueGroupNameList` 写法） |
| `UserId` | string(64) | 归属用户（共享 Agent 也有 owner） |
| `GroupName` | string(64) | 空串 = 未分组；不用 NULL，避免分组与唯一性判断两套口径 |
| `Name` | string(64) | 必填；在同一 `(UserId, GroupName)` 内唯一（不含软删） |
| `Description` | string(200) null | 一句话用途 |
| `Definition` | text | 系统提示词正文 |
| `SkillKeys` | text null | JSON 字符串数组 |
| `McpKeys` | text null | JSON 字符串数组 |
| `ConnectorKeys` | text null | JSON 字符串数组 |
| `DefaultWorkspaceId` | string(64) null | 默认项目；空 = 每次开聊时选 |
| `Provider` / `ModelName` | string(64)/(128) null | 默认模型；空 = 跟随全局 |
| `Visibility` | string(16) | `private` / `shared` |
| `PublishedAt` | DateTime? | 首次发布 / 最近发布时间 |
| `SortOrder` | int | 组内排序 |

`DbAgentDraft`（表 `ai_agent_draft`）

| 字段 | 类型 | 说明 |
|---|---|---|
| `DraftId` | string(64) | GUID |
| `UserId` | string(64) | 归属 |
| `Messages` | text | JSON 消息数组，上限 40 条 |
| `Draft` | text | 当前草稿 JSON（与接口返回同构） |
| `TotalTokens` | int | 草稿对话累计 token（不并入会话统计） |

会话表新增列：`DbSession.AgentId`（string(64), null）。只记录「从哪个 Agent 开的会话」，不设外键；Agent 被删后历史会话仍在，读取时按空处理。

`AgentId` 的 GUID 唯一性可以照 `DbSession.SessionId` 的 `UniqueGroupNameList` 写法交给数据库；`Name` 的同组唯一性只靠保存前查重（软删行会让唯一索引挡住同名重建）。不为 `ai_session.AgentId` 单独建索引：数据量级不需要，先复用会话表既有查询。

### 5.2 后端接口

新增 `AgentsController`（CRUD / 发布 / 复制 / 开会话 / 能力目录）与 `AgentDraftController`（草稿对话）。
业务放 `LubanAgentWebHost/Services/WebAgentManagementService.cs` 与 `WebAgentDraftService.cs`，领域逻辑与查询放 `LubanAgentCore/Services/Management/AgentManagementService.cs` + `AgentRepository` / `AgentDraftRepository`。约定同现有：Controller 只透传，`WebApi.RunGuardedAsync` 包裹。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/agents/list` | 我的 Agent + 他人共享的 Agent；每个 Agent 带用量摘要（sessions / turns / tokens），共享行带作者显示名 |
| GET | `/agents/detail?agentId` | 定义、能力（含存在性 / 连接状态）、默认值、用量、我的最近会话 |
| POST | `/agents/save` | 新建或更新；`agentId` 为空=新建；返回 `{agentId, warnings}`（未知能力 key 丢弃并告警，不阻塞） |
| POST | `/agents/delete` | 软删除（`LogicDeleteAsync`）；owner 或管理员（管理员看不到他人的私有 Agent，实际只可能删共享的） |
| POST | `/agents/publish` | `{agentId, shared:true|false}`；发布只允许 owner，取消发布允许 owner 或管理员 |
| POST | `/agents/copy` | 复制为我的私有 Agent（共享 Agent 对非作者的唯一写路径） |
| POST | `/agents/renameGroup` | `{from, to}`：批量改当前用户该分组全部 Agent 的 `GroupName`（`to` 为空串 = 移到未分组，目标组同名冲突 409）；返回 `{renamed}` |
| POST | `/agents/startSession` | `{agentId, workspaceId?}`：解析项目（含共享 / LlmWiki 规则）→ 建会话 → 写 `AgentId` 与默认模型 → 返回 `sessionId` |
| GET | `/agents/sessionAgent?sessionId=` | 会话当前 Agent 的列表行；未绑定或已不可见时返回 null |
| POST | `/agents/attachSession` | `{sessionId, agentId?}`：把已有会话切到某 Agent（空值清除）；校验会话归属、Agent 可见性与工作区类型，不改模型 |
| GET | `/agents/catalog?workspaceId=` | 可关联的技能 / MCP / 连接器（含状态）；未给 workspaceId 时只返回全局 |
| POST | `/agentDraft/start` | 空请求 → 新草稿（只用于新建，不支持对话式修改已有 Agent） |
| POST | `/agentDraft/chat` | `{draftId, message}` → `{reply, draft, warnings}`；每轮按草稿当前 `defaultWorkspaceId` 重算目录 |
| POST | `/agentDraft/finish` | `{draftId, draft?}`：校验后**新建** Agent（不更新已有 Agent），删除草稿，返回 `{agentId, warnings}`；可选 `draft` 为草稿卡上的最终字段，缺省时用服务端草稿 |

鉴权与归属：

- 所有接口按 `WebApi.UserId` 过滤；读写非本人且非共享的 Agent 一律 404（不暴露存在性）。
- 错误码约定：参数/校验失败 400，不存在或无权 404，同名冲突 409，模型未配置 503。
- 管理员判定直接用现成的 `WebApi.RequireAdminAsync()`（`LubanAgentWebHost/Hosting/WebApi.cs`，Bearer 放行、浏览器令牌查库），不复制一套。
- `startSession` 对共享 Agent 允许：任何登录用户都能用共享 Agent 开会话，会话归属仍是自己。

### 5.3 会话与提示词

- `POST /agents/startSession`：`ISessionManager.CreateSessionAsync(agent.Name, workspaceId)` 之后，用 `SessionRepository` 写 `AgentId`；若 Agent 有默认 Provider/Model（且调用者就是作者），再写 `DbSession.Provider/ModelName`。
- 共享 Agent 的默认模型只对作者生效：他人会话不写作者的 Provider/Model，使用调用者自己的模型选择。否则复制/使用别人配置了本地没有的供应商时，会话会在起跑阶段报「模型不可用」。
- 目标项目解析：
  1. 请求显式 `workspaceId`（必须是调用者自己的工作区）；
  2. 调用者是 Agent 作者时，取 `Agent.DefaultWorkspaceId`；
  3. 其余情况返回 400 `workspace_required`，由前端弹项目选择。
- **共享 Agent 不解析作者的默认项目。** 工作区行按用户隔离（`WorkspaceRepository.GetByWorkspaceIdAsync` 的谓词含 `UserId`），作者登记的 id 对他人通常不可见；借「同一根目录恰好也登记过」碰巧成功属于不可依赖的巧合。作者本人仍走默认项目；他人一律现场选。
- **LlmWiki 工作区不允许开 Agent 会话**：`startSession` 校验目标工作区 `Type != LlmWiki`，否则 400；前端所有项目选择器（详情页默认项目、开聊时的项目选择）都过滤掉知识库工作区（用 `stores/app.ts` 的 `LLM_WIKI_TYPE`），草稿对话附给模型的「可选项目」清单同样排除。理由见下一条。
- `WebAgentService.ChatAsync` 在现有系统提示词拼装之后（构造 `AgentRunRequest` 之前）追加：

  ```
  ## 你的角色（Agent：{Name}）
  {Definition}
  ```

  固定顺序：基础人设 → Agent 角色块 → 桌宠档案 → 待办收尾指令。角色块在桌宠之前（Agent 是用户显式定义的职责，桌宠只是附加人设），待办收尾保持在最后（它是本轮的强制指令）。

  读取路径：probe scope 里 `SessionRepository.GetBySessionIdAsync` → 有 `AgentId` 再取 `DbAgent`；取不到（已删）就跳过，不报错。
- 注入只对普通工作区生效（`workspace.Type == WorkspaceTypes.Normal`）。`SystemPrompt` 一旦非空会整段替换 Profile 人设（`AgentProfileBase.BuildFullPrompt` 的 `overrides?.SystemPrompt ?? SystemPrompt`），而 `LlmWikiAgentProfile` 的人设里带检索硬约束（`LlmWikiAgentProfile` 的 `RetrievalHardRules`）；对知识库会话注入会把「必须先检索」顶掉。这条双保险：`startSession` 拦一次，`ChatAsync` 再按工作区类型拦一次。
- Agent 定义拼接在基础人设之后：即 `(input.System ?? NormalAgentProfile.SystemPrompt) + Agent 角色块`，保留工具使用与待办规则；`input.System` 来自前端时也不吞掉 Agent 块。
- `SendAsync`（非流式，CLI/Codex 用）不注入；这是有意的 v1 边界。可见后果：同一会话在 CLI/Codex 打开时只按普通工作区人设运行，Agent 定义不生效（数据仍在，回到 Web 即恢复）。

### 5.4 前端

路由（`lib/router.ts`）：

- `#/agents` → 默认选中列表第一个或空态
- `#/agents/new` → 新建对话
- `#/agents/a/<agentId>` → 详情

页面结构（新增 `pages/Agents.tsx`，子组件放 `pages/agents/`）：

```
<div class="home-body">
  <aside class="home-side">  ← 复用知识库页的栏样式
    side-head：section-label「Agents」+ 新建按钮 + 收起
    新建 Agent（主按钮，跳 #/agents/new）
    搜索框（本地过滤名称 / 分组 / 描述）
    side-list：我的分组 → Agent 行；末尾「共享」虚拟分组
    side-foot：Agent 管理（当前项）/ 知识库 / 设置 / 帮助 / 关于 / 插件
  </aside>
  <SideResizer label="调整 Agent 列表宽度" />   ← 接 lib/agentPanel.ts 的 ResizeTarget
  <main class="home-main"> 详情 / 草稿对话 </main>
</div>
```

- 左栏行：首字头像 + 名称 + 用量次数；悬浮显示用量与分组；行尾 `more` 菜单：重命名 / 移动到分组 / 复制 / 发布（或取消发布）/ 删除。
- 分组行：展开箭头 + 名称 + 计数；菜单：重命名分组 / 删除分组（成员移到未分组）。
- 右栏详情：头（头像 / 名称 / 分组 / 共享徽标 / 开始对话 / 编辑 / 复制 / 删除）→ 四张统计卡（使用次数 / 会话数 / 累计 Token / 平均每轮）→ 定义（等宽块，超长折叠）→ 能力（技能 / MCP / 连接器 / 默认项目 / 默认模型，含状态 chip）→ 最近会话（仅自己的，点击跳 `#/s/<id>`）。
- 会话内切换：输入框行首或空白后输入 `#` 弹出 Agent 选择器（自己的 + 他人共享的，可过滤）；`↑`/`↓` 选择、`Enter`/`Tab` 切换、`Esc` 关闭。选中后删除 `#query`、把 `ai_session.AgentId` 改为目标并从下一轮生效；「使用默认 Agent」清除；共享 Agent 切换前确认；知识库会话与未绑定工作区会话不开放。切换不改模型与生成参数。
- 「编辑」= 字段表单模式（复用草稿卡的字段组件，不经过模型），直接调 `/agents/save`（带 `agentId`）。v1 不提供「和它聊着改」；对话只用于新建。
- 右栏新建：对话消息列表 + 草稿卡（字段可直接改：名称、分组、默认项目、默认模型、定义、能力 chips）+ 输入框。保存成功 → 跳详情并刷新左栏。
- 点「开始对话」：先 `refreshSessions()` 再 `openSession(sessionId)`；否则新会话不会立刻出现在项目左栏与会话页左栏。
- 空态：没有任何 Agent 时，右栏给「和它聊聊就能创建一个」的引导 + 直接开始对话。
- 删除 / 移动 / 发布确认用现有 `ConfirmActionDialog`、`TextPromptDialog`。
- 图标：`components/Icons.tsx` 增加 `agents`（人或机器人轮廓）；入口用该图标。
- 样式：新增 `.agents-*` 到 `styles.css`，沿用现有变量（`--accent`、`--radius`、`--surface-side` 等），不引入新 UI 依赖。
- 窄屏：沿用 760px 断点；窄屏下二栏折叠为「列表 / 详情」两态（与现有侧栏横排 chip 的降级一致）。
- 必须一起改的接入点（漏一个就会出现「页面能开、返回/标题不对」）：
  - `lib/router.ts`：`Route` 联合类型 + `parseHash` 分支 + `closeOverlay()` 增加 agents 分支（否则从 Agent 页打开设置再关闭会回首页）。`isOverlay` 不变（Agent 页是普通视图）。
  - `App.tsx`：`Switch` 增加 `<Match when={view().name === 'agents'}>`，否则会落进默认的 `SessionListPage`。
  - `lib/documentTitle.ts`：agents 视图给固定标题（可与 `APP_TITLE` 一致）。
  - `components/ProjectSidebar.tsx`：`side-links` 增加入口。
  - `components/Icons.tsx`：新增图标；`IconName` 是 `string`，无需改类型。
  - `stores/app.ts`：不需要改；Agent 列表独立取数。
  - `styles.css`：`.agents-*` 与窄屏规则。
  - `i18n/locales/*.ts`：14 个语言包（zh-CN + 13）。

### 5.5 分组与共享规则

- 分组就是 `GroupName` 字符串，不建分组表。空分组不能存在；组顺序按名称，组内按 `SortOrder`、再按更新时间。
- 重命名分组 = 批量改该用户该组所有 Agent 的 `GroupName`。
- 共享：
  - 他人共享 Agent 统一进「共享」虚拟分组，只读；可「复制到我的」。
  - 自己共享的 Agent 留在原分组，名称旁显示「共享」徽标。
  - 编辑（含改名、改定义、改默认项目）只对作者开放；他人的唯一写路径是复制。管理员可以取消发布或删除共享 Agent，但不能改内容。
  - 复制：`Name = 原名 + " 副本"`，`Visibility=private`，`GroupName=""`，其余字段原样；若复制者没有该默认项目或其供应商，复制时清空对应字段并写入 `warnings`。未分组里已有同名时依次追加 `副本 2`、`副本 3`，不返回 409。

- **共享 Agent 的信任边界（v1 定案）**：任何登录用户都可以发布 Agent，v1 **不引入审批流**。他人共享 Agent 的定义会以查看者自己的工具、凭据与权限运行，因此必须在界面上把边界写明而不是靠隔离：
  - 详情页对非作者显示常驻提示：定义由其他用户编写，会用你自己的工具与权限运行，使用前请先核对内容。
  - 从他人共享 Agent 开始对话前做一次确认（同一个按钮点击内完成），明确会话将以查看者自己的工具与凭据运行。
  - 这条边界与 §5.5 的「只读 + 复制」互补：他人不能改定义，但「用共享 Agent 开会话」仍等于执行他人的指令，风险由查看者确认后承担。

### 5.6 用量口径

- 使用次数 = 关联会话里 `role=user` 的消息条数（跨所有用户，用于共享 Agent 的全站合计）。
- 会话数 = `ai_session` 中 `AgentId` 命中且未软删的会话数。
- 累计 Token = 这些会话 `TotalTokens` 之和。
- 总览列表一次聚合，避免 N+1：用 SqlSugar 的 `GroupBy(...).Select(... SqlFunc.AggregateCount / AggregateSum ...)`（同仓先例：`SessionRepository.GetSummaryCountsAsync`、`GetStatsAsync`），不要写裸 SQL 列名（实体开了下划线转换，手写 `agent_id` 容易和映射脱节）；软删由 `IDeletedFilter` 自动排除。
- 轮次按 `ai_session_message` 的 `session_id IN (...)` 分组统计 `role='user'` 的行数。
- 最近会话列表只查当前用户自己的会话（新增 `SessionRepository.GetAgentRecentSessionsAsync(agentId, userId, 5)`，返回标题 / 更新时间 / 累计 token），点击跳 `#/s/<id>`。
- 草稿对话的 token 只记在 `ai_agent_draft.TotalTokens`，不进会话统计与 Agent 用量。删除 Agent（软删）后，历史会话不计入任何 Agent 的合计（按 `AgentId` 指向已删记录处理）。

### 5.7 草稿对话协议

服务端固定系统指令（不放给前端）：

- 先澄清，再起草；一轮最多问两个问题；信息够就直接给草稿。
- **只输出一个 JSON 对象**，不要 Markdown 围栏：

  ```json
  {
    "reply": "给用户看的自然语言",
    "draft": {
      "name": "", "groupName": "", "description": "", "definition": "",
      "provider": null, "modelName": null, "defaultWorkspaceId": null,
      "skillKeys": [], "mcpKeys": [], "connectorKeys": []
    }
  }
  ```

- 只能从随消息附上的「可用技能 / MCP / 连接器 / 项目」清单里取值，不得编造 key。
- `definition` 让模型控制在 4000 字内（提示词约束）；存储上限 8000，用户在草稿卡/表单里可以手改到 8000。
- `start` 不调用模型：返回固定的开场白 + 空草稿，省一次调用，也让空会话不产生 token。
- 草稿对话使用调用者当前的全局模型选择（没有会话可继承）；等待响应期间前端禁用输入框，避免并发写同一草稿。
- 有 `ChatResponse.Usage` 时把输入/输出合计累加进 `ai_agent_draft.TotalTokens`，用于之后做成本提示。

解析与容错：

- 去掉 Markdown 代码围栏后 `JsonDocument.Parse`；失败时 `reply = 原文`、草稿不变、返回 `warnings: ["草稿解析失败"]`，HTTP 仍 200。
- 解析成功后与上一版草稿**逐字段合并**：模型没给或给 null 的字段沿用上一版，不整段替换；数组字段（能力 key）按最新返回覆盖（空数组表示清空）。
- 服务端再校验：名称 1–64、定义 1–8000（草稿卡允许模型先给 4000）、`groupName` 可空（空串=未分组）、技能/MCP/连接器 key 必须存在于目录（未知项丢弃并写入 warnings）、`defaultWorkspaceId` 必须是当前用户的工作区；同一 `(UserId, GroupName)` 内同名返回 409。
- 缺少必填项（名称为空或定义为空）时不落库，返回 400 并让前端在草稿卡上标红；`finish` 不清草稿，用户可以继续补。
- 消息上下文上限 40 条 / 24k 字符（超出丢最早的非首条）；草稿超过 7 天在下次 `start` 时清理。
- 模型未配置时返回 503，文案与 `OptimizeAsync` 的「尚未选择模型」一致。
- 目录口径：**全局 + 草稿当前 `defaultWorkspaceId` 所属工作区**；未选默认项目时只有全局。每轮 `chat` 按草稿现值重算，不存快照；`finish` 与 `/agents/save` 用同一口径校验，未知 key 丢弃并写入 `warnings`，不阻塞保存。
- 详情页的能力状态：作者视角按「全局 + 该 Agent 的默认工作区」检查；他人查看共享 Agent 时，若 key 只存在于作者的工作区，标为「作者环境能力」，不显示为缺失。

### 5.8 迁移与兼容

- `DatabaseInitializer` 新增 `EnsureAgentTables()`：`InitTables<DbAgent, DbAgentDraft>()`；`EnsureSessionColumns()` 里补 `AgentId TEXT NULL`（幂等，沿用现有 `EnsureColumn`）。
- 新仓储与服务在 `AgentHostBuilder` 注册：仓储照 `SessionRepository` 用 `AddSingleton`，管理 / 草稿服务照 `ISkillManagementService` 等用 `AddScoped`（`LubanAgentCore/Hosting/AgentHostBuilder.cs`）。不注册的话 `CreateRequestScope()` 里取不到。
- 不写回填、不改现有数据语义；`AgentId` 为空即旧行为。
- 删除 Agent 用软删除；`ai_session.AgentId` 保留，读取时取不到 Agent 就按普通会话处理。

### 5.9 文案

- `zh-CN.ts` 新增 `agents.*`（标题、分组、新建、草稿卡字段、详情块、发布/复制/删除确认、空态、错误）。
- 其余 13 个语言包同步补齐；提交前跑 `npm run i18n:check`（`web/src/i18n/check.mjs`）。

## 6. 风险与回归点

| 风险 | 处置 |
|---|---|
| 草稿 JSON 解析不稳定 | 失败降级为纯文本回复且保留旧草稿；不抛 500；单测覆盖围栏/多余文字/字段缺失 |
| 提示词层级冲突：Agent 定义与桌宠、待办指令叠加 | 固定顺序（基础人设 → Agent 角色块 → 桌宠 → 待办收尾），冒烟验证待办规则仍生效 |
| 共享 Agent 的用量泄露他人会话标题 | 合计只给数字；会话明细只查当前用户 |
| 复制共享 Agent 后名称冲突 | 名称唯一性只在 `(UserId, GroupName)` 内校验；副本落到未分组 |
| 默认项目被删 / 共享 Agent 的默认项目他人不可见 | 作者：400 让用户重选，详情页显示「默认项目已失效」；共享 Agent：一律不解析作者默认项目，现场选 |
| Agent 定义顶掉知识库检索硬约束 | `startSession` 拒绝 LlmWiki 工作区；`ChatAsync` 注入前再按 `workspace.Type` 拦一次 |
| 管理员判定被复制一份 | 直接用现成的 `WebApi.RequireAdminAsync()`；不新增第二套 |
| 新增列被漏掉导致旧库报 no such column | 严格走 `DatabaseInitializer` 幂等补列，测试用旧库文件冒烟 |

## 7. 测试计划

自动化（`LubanAgent.Tests`，MSTest）：

1. 草稿解析：合法 JSON / 带围栏 / 前后有解释文字 / 字段缺失 / 未知能力 key。
2. 保存校验：名称长度、定义长度、默认项目归属、共享发布权限（owner / 非 owner / 管理员）。
3. 可见性：A 的私有 Agent B 看不到；A 发布后 B 能看到且只读；B 复制后得到私有副本。
4. 用量聚合：造两个会话 + 若干消息，校验次数 / 会话数 / token 合计。
5. `startSession`：写 `AgentId` 与默认模型；默认项目缺失时返回 400；共享 Agent 忽略作者默认项目（传了 `workspaceId` 才成功）；LlmWiki 工作区返回 400。
6. 提示词注入：把「基础人设 + Agent 定义」的拼装抽成纯函数（`internal static`）单测，覆盖普通工作区含角色块、Agent 已删不追加、LlmWiki 不追加；`ChatAsync` 只负责取数据并调用它。
7. 目录口径：未选默认项目时只返回全局；选了工作区后包含该工作区资产；未知 key 在保存时被丢弃并进入 `warnings`。
8. 草稿生命周期：`start` 不调模型；`finish` 缺必填项不落库；7 天前的草稿在下次 `start` 时被清理。

手工冒烟：

1. 新建 → 两三轮对话 → 草稿卡字段随对话更新 → 保存 → 左栏出现且跳详情。
2. 详情四项统计非零；定义与能力与保存一致。
3. 开始对话，问「你是谁、你要做什么」，确认回答体现 Agent 定义。
4. 发布为共享（另一个账号可见、只读、可复制）；取消发布后不可见。
5. 分组重命名 / 移动 / 删除后左栏正确。
6. 旧数据库文件启动一次，确认补列与建表成功。

验证方式：`cd luban-agent && dotnet build LubanAgent.slnx`、`dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj`、`cd LubanAgentWebHost/web && npm run build`、`npm run i18n:check`，再按上面冒烟。

## 8. 实施顺序

1. 数据层：实体、`DatabaseInitializer`、仓储（Agent / Draft / 会话 AgentId / 用量聚合）。
2. 服务层：CRUD、发布、复制、目录、startSession、提示词注入。
3. 草稿对话：接口、JSON 解析与校验、清理。
4. 前端：路由、侧栏入口、`pages/Agents.tsx` + 子组件、API 封装、样式、i18n。
5. 测试与冒烟；补 `LubanAgentWebHost` 相关文档（如有需要）。

## 9. 留给实现者的决定

- 详情页定义的折叠阈值与等宽块样式（按现有 `.prompt-box` 口径即可）。
- `SortOrder` 的初始值与拖拽排序是否 v1 落地（建议 v1 只做菜单「上移/下移」，拖拽延后）。
- 草稿对话的「重新开始」是复用同一 `draftId` 还是新建（建议新建，旧的按 7 天过期清理）。

## 附：评审反馈处置（builder check）

评审提出 4 个会改变方案结构的问题，均在文档内定稿（都属实现者可自行决定的范畴，不再回问）：

1. **编辑语义**：v1 编辑 = 字段表单（复用草稿卡字段组件）→ `/agents/save`；对话只用于新建。`agentDraft/start` 不接受 `agentId`，`finish` 只新建、不更新；`ai_agent_draft.SourceAgentId` 字段删除。
2. **共享 Agent 的默认项目**：不解析作者的 `DefaultWorkspaceId`（工作区行按用户隔离），他人必须现场选项目；作者本人仍走默认。错误码 `workspace_required`。
3. **LlmWiki 工作区**：禁止开 Agent 会话，`startSession` 与 `ChatAsync` 双重拦截。原因是 `SystemPrompt` 非空会整段替换 Profile 人设，而知识库人设带「必须先检索」硬约束。
4. **能力 key 的作用域**：目录 = 全局 + 草稿当前默认工作区；未选默认项目时只有全局；每轮重算、不存快照；保存时未知 key 丢弃并告警。

另修正两处事实错误：

- 管理员判定现成可用 `WebApi.RequireAdminAsync()`（public），不必改 `WebAuthService`。
- 语言包是 zh-CN 之外 13 个（不是 12 个）。

## 附：二轮复核（本次）

逐条对照代码核过以下关键假设，均成立：

| 假设 | 核对位置 |
|---|---|
| 非空 `SystemPrompt` 会整段替换 Profile 人设 | `LuBan.AIAgent/Hosting/AgentProfileBase.cs` 的 `BuildFullPrompt`（`overrides?.SystemPrompt ?? SystemPrompt`） |
| 知识库人设带「必须先检索」硬约束 | `LubanAgentCore/Agents/LlmWikiAgentProfile.cs` 的 `RetrievalHardRules` |
| 工作区行按用户隔离 | `LubanAgentCore/Repositories/WorkspaceRepository.cs` 的 `GetByWorkspaceIdAsync`（谓词含 `UserId`） |
| 建会话后可拿到 sessionId 并补写字段 | `LubanAgentCore/Services/SessionManager.cs` 的 `CreateSessionAsync`；`SessionRepository.UpdateModelAsync` 同款写法 |
| 管理员判定已公开 | `LubanAgentWebHost/Hosting/WebApi.cs` 的 `RequireAdminAsync` |
| 旧库补列 / 建表的幂等先例 | `LubanAgentCore/Infrastructure/DatabaseInitializer.cs` 的 `EnsureSessionColumns` / `EnsureLlmWikiTables` |
| 连接器状态可取 | `LuBan.AIAgent/Connectors/ConnectorRegistry.cs` 的 `GetStates(workspaceRoot)` |
| 新建服务需要显式注册 | `LubanAgentCore/Hosting/AgentHostBuilder.cs`（仓储 `AddSingleton`、管理服务 `AddScoped`） |
| 语言包数量 | `LubanAgentWebHost/web/src/i18n/locales`（zh-CN 之外 13 个） |

本轮补入/修正的要点：Agent 页用独立 `lib/agentPanel.ts`（不与项目栏收起态耦合）、前端接入点清单（路由 `closeOverlay`、`App.tsx` 的 `Switch`、`documentTitle`）、共享 Agent 不套用作者默认模型、`GroupName` 用空串而非 NULL、用量聚合改用 SqlSugar LINQ、草稿 `start` 不调模型、提示词顺序改为「基础 → Agent → 桌宠 → 待办」、补 `AgentHostBuilder` 注册与索引取舍。

未验证项：无阻塞项。`SqlFunc.AggregateCount / AggregateSum` 已在 `SessionRepository.GetSummaryCountsAsync / GetStatsAsync` 使用（SqlSugarCore 5.1.4.222），本次照抄即可。