# 项目管理器 git 管理页签 · 设计

日期：2026-12-08（同日深度审查后修订 v2）
范围：`luban-agent` / `LubanAgentWebHost`（后端服务 + 控制器 + web 前端）
规模：中等改动（新增后端 git 服务与 API、前端新页签；不改传输协议、不改 `LubanAgentCore`）
上游设计依据：无（本设计为源头，需求直接来自用户，2026-12-08 对话确认）

## 为什么做

工作区常以多个 git 仓库形态存在（如 `luban/` 工作区下 `luban-agent/`、`luban-framework/` 各自是仓库），但项目管理器只有「文件 / 待办」两个页签，查变更、提交、切分支都要离开产品去命令行/IDE。用户需求原文：工作区有 `.git` 时在待办后增加「git 管理」——可提交本地变更、输入或快捷生成提交日志、推送、拉取、切换分支、有文件变更列表、可查看文本文件变更内容。

视觉稿（已按反馈迭代三轮，用户确认；已从临时目录归档到本设计同目录）：
`2026-12-08-git-panel-mockup-v3.png`（主视图）、`2026-12-08-git-panel-conflict-v2.png`（冲突解决视图）。

## 目标

1. 工作区存在 git 仓库时，项目管理器出现「git 管理」页签；多仓库按仓库根**上下分组**展示（`luban-agent/`、`luban-framework/` 各一组）。
2. 每组可：查看三态变更列表（已暂存/未暂存/未跟踪）、勾选文件统一提交、手输或 LLM 生成提交信息、拉取、推送（带待推计数）、切换**本地**分支。
3. 点击文本文件行，右栏显示带**行号**的 diff（红减绿增、hunk 头、增删行数）。
4. 合并冲突有完整解决流：冲突分区 → 左右对比按块取舍 → 标记解决/中止合并，未解决前提交/推送/拉取禁用。
5. 「文件 / 待办 / git 管理」页签换图标 + 悬浮提示文字；所有按钮对齐系统 `.btn` 风格、带图标、单行不换行。

## 非目标

- 不做远程分支浏览/删除/新建分支（分支切换**仅本地分支**，用户 2026-12-08 确认）。
- 不做 stash、rebase、cherry-pick、tag、历史日志浏览、blame。
- 不做 git GUI 的暂存/取消暂存独立按钮流（见「统一提交语义」）。
- 不改 `LubanAgentCli` / `LubanAgentCodex`，本页签只在 WebHost 前端。
- 不做子模块的 update/init 管理——嵌套仓库只作为独立分组展示与操作。
- 提交信息 LLM 生成不落自动重试；生成失败仅提示，不影响手输。

## 反目标（做到这些算失败）

- 提交按钮把未勾选文件也提交进去。
- diff 行号与文件实际行号对不上。
- 冲突未解决却允许提交/推送，产生更乱的合并状态。
- git 凭据（PAT、URL 内嵌凭据）出现在日志、API 响应、异常文本里。
- 非工作区内路径（`../`、绝对路径逃逸）能被 API 操作到。
- 把用户 git add -p 做的 hunk 级部分暂存悄悄压平成整文件提交（见「统一提交语义 · MM 复合态」）。

## 约束（复核过的事实，2026-12-08 逐条对码核对）

- 「项目管理器」= `LubanAgentWebHost/web/src/components/WorkspacePanel.tsx`（页签类型 `type PanelTab = 'files' | 'todo'`，`WorkspacePanel.tsx:178`），页签样式 `web/src/styles.css:5131` 的 `.ws-mode-tabs`。
- 后端已有 `Services/WorkspaceGit.cs` 的 `IsRepository`（只认根目录 `.git`，目录或文件两形态），本次在其旁新增发现与操作能力，不改它（既有调用方 `Services/WorkspaceMapping.cs:34` 的 `HasGit` 元数据探测不动）。
- `Services/Init/GitCommandPlanner.cs` 是云效初始化的命令序列纯函数，仅风格参照（展示与执行同一序列、凭据不进序列），不复用其实现。
- i18n 硬门禁：`web/src/i18n/check.mjs:83` 起的键顺序检查要求 14 个语言包与 `zh-CN` 一致，`zh-CN` 唯一真源；新键必须同步全部语言包。
- 面板最窄 280px（`lib/workspacePanel.ts:17` 的 `WORKSPACE_MIN_WIDTH`）；`<760px` 时面板变**覆盖式全屏抽屉**（`styles.css:6047` 起的媒体查询：`.workspace-panel { position: fixed; inset: 0 }`），不是隐藏——窄屏上 git 页签同样可用，只是独占整屏。
- 按钮基型 `styles.css:236` `.btn`（34px 高、`1px var(--border-strong)`、`var(--radius-sm)`、hover `var(--surface-2)`；`.primary`/`.danger`/`.ghost` 变体），图标库 `web/src/components/Icons.tsx`（已有 `git`、`refresh`、`sparkles`、`check` 等，缺的按同风格补）。
- 文件 API 现行约定：`/file/*` 路由 + `workspaceId` 参数定位项目根（`web/src/lib/workspaceFiles.ts` `listWorkspaceDir`），POST 用 `payload` JSON 包装 + `WebApi.TryReadPayload` 解包；git API 对齐此约定（见「后端 API」）。
- 测试：`LubanAgent.Tests`（MSTest）已有 `WorkspaceGitUnitTest.cs`、`GitCommandPlannerUnitTest.cs` 先例；git 操作服务必须可单测（进程调用抽接口）。
- 桌面端截图显示提交信息输入框已带右上角悬浮图标位（会话输入框同款），生成入口放这里（用户 2026-12-08 要求）。

## 已确认决策（用户逐项拍板）

| 决策点 | 结论 | 时间 |
|---|---|---|
| git 命令执行通道 | 后端进程直调 git CLI（`git -C <repoRoot>`），不引 LibGit2Sharp、不走 Agent 会话 | 2026-12-08 |
| 暂存区模型 | 展示完整三态（已暂存/未暂存/未跟踪）；操作统一为「勾选即纳入提交」 | 2026-12-08 |
| 提交信息生成 | 手输为主 + LLM 生成按钮（输入框右上角图标） | 2026-12-08 |
| 分支切换 | **仅**切换本地分支，不新建、不删、不切远程 | 2026-12-08 |
| 嵌套仓库（子模块） | 方案 A：继续下钻，子仓库独立分组（与 git CLI 心智一致） | 2026-12-08 |
| diff 行号 | 带双行号列（旧/新），删除行仅旧行号、新增行仅新行号 | 2026-12-08 |
| 按钮规范 | 对齐 `.btn` 风格、全带图标、`white-space:nowrap` 禁换行 | 2026-12-08 |

## 统一提交语义（重要）

「提交 N 个文件」一次完成暂存+入库，用户不接触暂存区概念：

1. 勾选的未暂存/未跟踪文件 → `git add`；
2. 未勾选但已暂存的文件 → `git restore --staged`（移出本次提交）；
3. `git commit -m <msg>`。

即：**勾选状态 = 是否进本次提交**。三态分区仅作展示；「已暂存」区勾选框默认勾选（本来就在提交范围）。冲突文件无勾选框，必须先解决。提交信息为空时提交按钮禁用。

### MM 复合态（文件级原子处理）

`git status --porcelain` 允许同一文件同时有暂存与未暂存修改（`MM`、`AM` 等复合态，用户可能用 `git add -p` 做过 hunk 级暂存）。本设计的处理：

- **展示**：复合态文件在「已暂存」与「未暂存」两个分区**同时出现**（同一路径两行），状态字母各按该分区视角显示（暂存侧 `M`、未暂存侧 `M`）。
- **提交是文件级原子**：勾选 = 该文件当前**工作区版本**整体进提交（等价整文件 `git add`）；取消勾选已暂存文件 = 整文件 `restore --staged`。hunk 级精度不在本功能范围。
- **防踩坑**：检测到 MM/AM 复合态时，该文件行加「部分暂存」小徽标 + 悬浮提示「勾选后按整文件提交，hunk 级暂存将被压平」——让用户知情，不悄悄破坏（反目标已列）。

## 多仓库发现

- **触发**：工作区激活/项目管理器面板挂载时**后台静默扫描**（不阻塞 UI，扫完根据结果决定「git 管理」页签显隐——不能等切页签才扫，否则页签不出现就永远扫不到）；面板刷新按钮重扫。
- 规则：从工作区根递归找 `.git`（目录或文件两形态，覆盖 worktree/submodule），深度上限 3，跳过 `node_modules`/`bin`/`obj`/`.venv`/`target`/`dist`/`.git` 内部；命中后**继续下钻**（方案 A）。
- 分组键：仓库根相对工作区的路径（如 `luban-agent/`）；组头含：分支徽标、ahead/behind（▲n ▼n）、变更计数。
- **无 upstream 的仓库**：ahead/behind 位置显示「无上游」灰徽标，推送按钮禁用并提示先设置上游。
- 一切操作锚定 `git -C <repoRoot>`；组间完全隔离。

## 后端 API（新增 `Controllers/WorkspaceGitController.cs` + `Services/WorkspaceGitService.cs`）

对齐现行约定：路由 `/git/*`，GET 带 `workspaceId` + `repo`（仓库相对工作区根的路径）等查询参数；POST 用 `payload` JSON 包装（`WebApi.TryReadPayload` 解包），payload 必含 `workspaceId` + `repo`。

| 端点 | 职责 |
|---|---|
| `GET git/repos?workspaceId=` | 发现的仓库列表（root、branch、ahead/behind 或无上游标记、变更计数、冲突计数） |
| `GET git/status?workspaceId=&repo=` | 单仓库三态变更列表 + 冲突列表（含 unmerged 状态字母与 MM 复合态标记） |
| `GET git/diff?workspaceId=&repo=&path=&staged=` | 单文件 diff（untracked 对比 `/dev/null`；二进制仅报「二进制文件」） |
| `POST git/commit` | 统一提交（勾选 paths 清单 + message；按「统一提交语义」执行；message 空拒绝） |
| `POST git/push` / `POST git/pull` | 远端同步；pull 产生冲突时返回冲突清单而非报错 |
| `GET git/branches` / `POST git/checkout` | 本地分支列表 / 切换（仅已存在本地分支） |
| `POST git/conflict/resolve` | 单个冲突块取舍（side=left/right/both）写回文件 |
| `POST git/conflict/finish` | `标记为已解决`（全部块已取舍后 `git add`）/ `中止合并`（按状态：merge 中 `git merge --abort`、rebase 中 `git rebase --abort`；二次确认） |
| `POST git/generate-commit-message` | 取勾选文件 diff 摘要调 LLM，返回草稿（不自动提交） |

实现要点：

- `WorkspaceGitService` 同步命令走统一 `RunGitAsync(repoRoot, args, timeout)`：status/diff/branch 30s，push/pull 120s；stdout/stderr 截断（如 256KB）；非 0 退出码返回结构化错误。
- **pull 统一 `git pull --no-rebase`**：冲突形态固定为 merge（`MERGE_HEAD`），「中止合并」的 abort 命令可判定；用户仓库自身 `pull.rebase` 配置不改变本功能行为。若检测到遗留 rebase 中间态（`rebase-merge`/`rebase-apply` 目录），冲突视图同样给出「中止 rebase」逃生口。
- LLM 生成走现有模型调用先例 `LubanAgentWebHost/Services/Prd/PrdSplitService.cs:70`（`IAgentModelSelection.ResolveQualifiedModelNameAsync` 选模型 + `IChatClient` 发消息）同款通路，不绑定会话、取默认合格模型；失败返回空草稿 + 错误提示。
- **路径校验（无状态，不依赖扫描缓存）**：`repo`/`path` 参数做规范化（拒绝 `..`、绝对路径、符号链接逃逸），解析后必须仍位于工作区根内且 `.git` 存在（复用 `WorkspaceGit.IsRepository` 口径）；服务端重启/多窗口都成立。扫描结果仅用于「发现与分组」，不作安全边界。
- **操作后刷新约定**：commit / push / pull / checkout / conflict 操作成功响应后，服务端保证返回的仓库状态已更新；前端统一在操作成功回调里重拉该组 `git/status` 与组头（ahead/behind、计数），失败提示 toast 不刷新。不做自动轮询。

## 安全红线

- 凭据（PAT、URL 内嵌凭据、credential helper 产物）不落日志、不进 API 响应、不进错误文本。push/pull 首版**依赖系统 credential helper / 环境已有凭据**（不自建 askpass 注入通路——那是云效初始化会话通路的做法，本功能不搬运）；认证缺失时提示「请先在命令行完成一次认证」。
- diff/commit 内容可进日志截断版；用户文件内容不整体落盘到服务端日志。

## 冲突解决流

1. `git status` 未合并路径（UU/AA/DD/AU/UA/DU/UD）→ 变更列表顶部红色「冲突 N · 必须先解决」分区，文件行显示双字母状态（如 UU），无勾选框。
2. 点冲突文件 → 右栏冲突视图：每个冲突块左右对比（左「当前分支 develop · HEAD」绿标头 / 右「传入 origin/develop · MERGE_HEAD」蓝标头，带行号），块级按钮：取左侧 / 取右侧 / 都保留（选定态蓝底）；文件级快捷：全部取左侧 / 全部取右侧（`«` `»` 图标）。
3. 底部进度「N 个冲突块已解决 x/N」；「标记为已解决」（写回后 `git add`，文件移入已暂存）；红色「中止合并」（`git merge --abort`，二次确认）。
4. 门禁：仓库存在未解决冲突时，该组提交/推送/拉取禁用并红字提示。

## 前端布局（对齐视觉稿 v3 / 冲突视图 v2）

- **组件拆分**：git 页签 UI 落独立子组件（如 `components/WorkspaceGitPanel.tsx` + `lib/gitPanel.ts` 数据层），`WorkspacePanel.tsx` 只做页签路由与显隐（该文件已 88KB，不再堆叠）。
- 页签：`.ws-mode-tabs` 三个图标页签（file / check-list / git 分支图标），`title` 悬浮提示「文件 / 待办 / git 管理」；「git 管理」仅当扫描发现仓库非空时出现。图标页签保留待办计数徽标（现有 `ws-mode-count`，图标右侧小数字），git 页签带冲突计数徽标（红色）。
- 主视图左栏（≈312px）：分支下拉 + 拉取↓/推送↑（▲n 待推角标；无上游则禁用）；按仓库分组的三态列表（状态字母色：M 琥珀 / A 绿 / D 红 / U 灰）+ 勾选框 + MM「部分暂存」徽标；组底提交区 = 提交信息 textarea + 右上角 sparkles 图标（生成）+ 全宽 primary「提交 N 个文件」+ 冲突禁用提示。
- 主视图右栏：diff 预览（双行号、hunk 头、+n -m 统计），与「文件」页签左树右预览同构。
- 冲突视图右栏：文件头（全部取左/右）+ 冲突块卡片列表（可折叠）+ 底部进度与操作条。
- 按钮一律 `.btn`（26px 紧凑变体）+ 图标 + nowrap；文字缩短保证单行（取左侧/取右侧/都保留）。

## 测试策略（TDD，`LubanAgent.Tests`）

- 纯函数先行（红→绿）：冲突块解析（`<<<<<<< / ======= / >>>>>>>` 切块、行号定位）、统一提交的 add/restore--staged 计划生成（含 MM 复合态整文件语义）、diff 行号标注、仓库发现（临时目录造嵌套 `.git` 假目录）、路径校验（`..`/绝对路径/符号链接逃逸用例）。
- 服务层：`RunGitAsync` 抽 `IGitRunner` 接口，单测用假 runner 断言命令序列（对齐 `GitCommandPlannerUnitTest` 先例；断言 pull 带 `--no-rebase`、abort 按状态分支）；真实进程冒烟走临时仓库集成测试（建仓→改文件→三态→提交→冲突→解决）。
- 前端：i18n 键全语言包对齐过 `check.mjs`；构建通过 `dotnet build LubanAgent.slnx`。

## 未决（不阻塞落码）

- push/pull 若需交互式凭据输入，首版返回「请先在命令行完成一次认证」的提示（不做凭据录入 UI）。
- 大文件 diff 截断阈值（暂定 256KB）可在实现期按体验微调。

## 修订记录

- v2（2026-12-08）：深度审查后修正——①扫描时机改「面板挂载时后台静默扫描」（消除页签显隐死锁）；②LLM 通路改指 `PrdSplitService.cs:70`（原文误指 `WebLlmWikiService`，那是知识库服务）；③`WorkspaceGit` 既有调用方改 `WorkspaceMapping.cs:34`（原文误写 `AgentsMdInitializer`）；④新增 MM 复合态语义与反目标；⑤API 补 `workspaceId`、对齐 `/file/*` 与 `payload` 约定；⑥路径校验改无状态；⑦pull 统一 `--no-rebase`、abort 按状态分支；⑧新增操作后刷新约定；⑨行号勘误（`.btn` 236 行、脱敏红线 `GitCommandPlanner.cs:24`、窄屏为 `styles.css:6047` 覆盖式抽屉而非隐藏）；⑩补无上游徽标、空消息禁提交、组件拆分、计数徽标、凭据表述收敛；视觉稿归档至设计同目录。
