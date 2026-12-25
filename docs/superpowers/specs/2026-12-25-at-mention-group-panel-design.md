# `@` 候选分组面板（技能 / 文件）设计

日期：2026-12-25
状态：已实现并通过构建 / 测试回归；待手动冒烟

## 意图

当前输入框敲 `@` 直接弹出全部技能候选（`Chat.tsx` 的 `mentionSkills / matchedSkills`）。
需求：`@` 先出分组根列表「技能」「文件」；点「技能」列出全部技能；点「文件」先列前 30 个工作区文件，滚到底再按 30 分页加载。继续输入时先在当前组已加载结果里本地过滤；停顿满 2 秒且面板仍打开时，显示 loading 再调远端搜索接口，兼顾可搜索性与后端资源。

## 目标

- `@` 面板首屏为两行分组：技能、文件（文件组在不可附加附件的会话里隐藏）。
- 技能组：沿用现有本地 `matchSkills` 过滤与技能胶囊插入，行为不变。
- 文件组：首屏 30 个文件，滚动到底加载下一批 30；只列文件（目录不可附加）。
- 输入防抖：本地即时过滤；停顿 2 秒后远端搜索文件；在途请求按代次丢弃，面板关闭 / 切会话 / 失焦时清定时器与在途状态。
- 选中文件走现有工作区附件队列（`addWorkspaceEntries`），与拖拽 / ＋菜单同一套类型、额度、去重校验。

## 非目标

- 不改附件类型白名单、5 个上限、缩略图规则（沿用 `addWorkspaceEntries` 现有口径）。
- 不做文件组内目录导航 / 目录层级展示；远端搜索结果同样只展开文件。
- 不给技能组接远端搜索：技能表体量小，保持本地过滤。
- 不做 `@路径` 纯文本引用胶囊（本次文件选中即附件队列，见「方案 B」）。

## 约束

- 既有 `/file/list` 只回单层子项；`/file/search` 要求非空 query、返回视图树、限 200 条（`WebFileSearchService.cs`）。两者都不能直接支撑「空 query 递归分页 30 条」。
- 工作区条目相对路径用 `/` 分隔（`WorkspaceEntry.path`），忽略规则与越界判定复用 `WebFileIgnore` / `WebFilePath` / `WorkspaceRootsStore`。
- 草稿会话的工作区来自占位会话 `session()?.workspaceId`（`Chat.tsx:853-867`），与技能接口同源。
- 附件不可用判定：`unassigned()`（未归属项目）或 `readonlyWikiSession()`（公共知识库只读），与 `attachmentsEnabled` 同口径。
- 文案真源在后端 `I18n/locales/{zh-CN,en}.json`，前端类型由 `gen-keys.mjs` 从 zh-CN 生成；其余语言按兜底链回落英文。

## 方案

两个已决策点：

1. **文件初始列表数据源 → 后端新增递归分页接口**（A1）。
   - A2（前端递归遍历 `/file/list` 本地分页）：深目录多轮往返、首屏慢，已加载范围外过滤不到，不取。
   - A3（放宽 `/file/search` 空 query 返回全量扁平）：搜索服务要从视图树改扁平，且仍受 200 条上限约束，不取。
2. **选中文件 → 加入工作区附件队列**（B2）。
   - B1（插入相对路径纯文本）：代码 / 配置文件可引用，但没有「已挂上」的确定感；本次按 B2，复用 `PendingAttachment` 全套 UI 与发送链路。被类型白名单拒绝的文件沿用现有 toast 提示，不产生卡片。

## 设计

### 1. 后端：`GET /file/listRecursive`

`FileController` 新增动作 `ListRecursive(workspaceId, offset, limit, showIgnored)`，透传 `WebFileService.ListRecursiveAsync`。

响应（与 `WorkspaceEntry` 同字段，只含文件）：

```
{ workspaceId, offset, limit, total, truncated, entries: [{ name, path, type: 'file', size, modified }] }
```

口径：

- 校验与守卫同 `ListAsync`：workspaceId 非空、解析工作区根、拒绝私有目录、忽略规则按 `includeIgnored` 开关。
- 递归枚举用手写栈（内置递归枚举器只能按属性裁剪、无法按目录名剪枝）：忽略目录在入栈前整棵跳过，避免深入 `node_modules/bin/.git` 等；跳过 Hidden/System/ReparsePoint，忽略不可访问项；访问量上限 `RecursiveMaxVisited = 1_000_000`，触顶置 `truncated`。
- 只收文件（`FileInfo`）；按相对路径 `OrdinalIgnoreCase` 排序。
- `limit` 夹在 1..100、默认 30；`offset` ≥ 0；`total` 为截断前命中总数。
- 异常（IOException / UnauthorizedAccess / DirectoryNotFound）保留已收集结果，不整批失败。

### 2. 前端封装：`lib/workspaceFiles.ts`

- `WorkspaceFilePage { workspaceId, offset, limit, total, truncated, entries: WorkspaceEntry[] }`。
- `listWorkspaceFiles(workspaceId, offset, limit, showIgnored)` → `GET /file/listRecursive`。
- 远端搜索沿用 `searchWorkspaceFiles`；新增 `flattenSearchFiles(roots)`：把视图树拍平成文件 `WorkspaceEntry[]`（目录节点丢弃）。

### 3. `Chat.tsx` 状态与流程

**新增信号**（挂在现有 `mention*` 一组）：

- `mentionGroup: 'root' | 'skills' | 'files'`，默认 `'root'`。
- 文件分页：`fileEntries: WorkspaceEntry[]`（累计页）、`fileTotal`、`fileLoading`、`fileNextOffset`（下一页 offset 基准）。
- 远端搜索：`fileRemote: WorkspaceEntry[] | null`（null = 展示本地累计列表）、`fileSearching`、`fileEpoch`（迟到响应代次）。
- 防抖定时器 `mentionFileTimer`（模块内闭包变量，同 `scrollSettleTimer` 口径）。

**派生行模型**（统一一套键盘导航）：

- root：分组行（技能；文件仅在附件可用时出现）。
- skills：`matchedSkills()` 现有结果。
- files：远端结果（`fileRemote`）直接信任后端子序列匹配，不再二次包含过滤；本地累计列表（`fileEntries`）才按 query 在 name / path 上做本地包含过滤。

**交互**：

- `updateMention()`：token 成立则打开面板；面板已打开时保留当前分组，token 失效（`closeMention`）时回到 root 并清空文件状态、定时器、远端结果。
- 进入分组：`enterMentionGroup('skills' | 'files')`；进文件组且 `fileEntries` 为空时拉第 1 页，已有输入词则排队远端搜索防抖。
- 分页加载：菜单容器滚动接近底部、`fileRemote === null`、还有更多、非 loading 时拉下一 30 条并追加。
- 远端搜索：group=files 且 query 非空 → 重置 2 秒定时器；到点仍打开且分组未变 → `fileSearching` 置位 → 调 `/file/search`，epoch 校验后 `fileRemote` 落结果；query 清空 → 清 `fileRemote` 回到累计列表。
- 选中：分组行 = 进入分组；技能行 = 现有 `applyMention`；文件行 = 记下 token → `closeMention` → `removeToken` 抹掉 `@query` → `attachWorkspaceEntries([entry])`。
- 键盘：↑↓ 在统一行集合内循环，Enter/Tab 触发当前行；Esc 关闭；分组行被 Enter 选中时不关闭面板。
- 会话切换 effect：递增 `fileEpoch`、清空文件分页 / 远端 / 定时器，与现有 `skillsEpoch` 同口径。

### 4. 文案（zh-CN / en）

- `chat.mentionGroupSkills`：技能 / Skills
- `chat.mentionGroupFiles`：文件 / Files
- `chat.mentionSkillsEmpty`：没有匹配的技能 / No matching skills
- `chat.mentionFilesLoading`：正在加载文件… / Loading files…
- `chat.mentionFilesSearching`：正在搜索… / Searching…
- `chat.mentionFilesEmpty`：没有匹配的文件 / No matching files
- `chat.filesLoadFailed`：文件列表加载失败 / Failed to load files

### 5. 样式

复用 `.command-menu / .command-row / .command-name / .command-desc / .command-tag`；新增分组行缩进与图标、文件行路径省略、loading / 空态行样式（沿用 `.agent-menu-empty` 口径）。

## 验收

自动化：

1. `cd LubanAgentWebHost/web && npx tsc --noEmit`
2. `npm run i18n:check`（apply-err-messages --check + gen-keys --check）
3. `npm run build`
4. `dotnet build` / `dotnet test`（WebHost 与 Tests）

手动冒烟：

- 敲 `@`：先见「技能 / 文件」两行；点技能列出现有技能；点文件首屏 30 个，滚到底追加 30。
- 文件组输入：先本地过滤已加载项；停顿 2 秒出现「正在搜索…」后远端结果替换；清空输入回到累计列表。
- 选中文件：输入区出现附件卡片（图片有缩略图）；被白名单拒绝的文件 toast 提示、无卡片。
- 未归属 / 只读知识库会话：文件组隐藏，技能组正常。
- 切会话、失焦、Esc 后无残留定时器与迟到请求。
