# 项目管理器 git 管理页签 · 交互完善设计

日期：2026-12-10
范围：`luban-agent` / `LubanAgentWebHost`（后端 git 服务 + 控制器 + web 前端）
规模：中等改动（前端文件树与右键菜单、面板级遮罩；后端新增 undo/ignore/log 与 diff 基准）
上游设计依据：`2026-12-08-workspace-git-panel-design.md`（git 管理页签首版设计；本文只做交互完善，不改其已确认的提交语义与安全红线）

## 为什么做

git 管理页签首版已能提交、拉取、推送、切分支、看 diff 与解决冲突，但实际使用暴露三处体验问题（用户 2026-12-10 提供截图 image-1 / image-2 / image-3）：

1. 生成提交信息时只有生成按钮禁用，面板其余区域仍可操作；失败只弹 toast，原因容易被忽略。
2. 变更列表按「已暂存 / 未暂存 / 未跟踪」分区后仍平铺完整相对路径，长路径截断严重，与 VS Code 的目录树差异大。
3. 文件行只能左键选中，缺少 VS Code 同款右键操作（打开、暂存、撤销、比较、历史、忽略）。

## 目标

1. 生成提交信息期间，整个 git 管理面板显示「处理中」遮罩并拦截所有操作；成功或失败后解除；失败弹窗展示具体原因。
2. 四个变更分区内部改为可折叠目录树，文件行显示图标、文件名与状态字母；保留现有分区语义与勾选语义。
3. 文件行右键菜单提供：打开、暂存、撤销更改、与未修改版本比较、查看历史记录、忽略并取消跟踪。

## 非目标

- 不合并四个分区为单一「更改」列表；不改「勾选即提交」的统一提交语义。
- 不实现 Blame / 批注、Copilot 查看更改；不实现提交历史中点开某次提交看 diff。
- 不改 `LubanAgentCli` / `LubanAgentCodex`；不改首版已定的分支、冲突、凭据策略。
- 不为生成提交信息增加自动重试；不新增前端自动化 UI 测试。

## 反目标（做到这些算失败）

- 遮罩只盖住左栏或只盖住提交区，用户仍能点刷新 / 切分支 / 点文件。
- 树形渲染后勾选态与平铺时不一致（同一路径在暂存与未暂存两棵树勾选不同步）。
- 右键菜单操作绕过路径校验或破坏统一提交语义（例如单独 `git add` 后又被提交计划 `restore --staged`）。
- 撤销 / 忽略操作不确认或失败静默。
- 新增 i18n 键缺语言包或键顺序错乱，`npm run i18n:check` 失败。
- 凭据出现在新增接口响应、日志或异常文本里。

## 已确认决策（用户逐项拍板，2026-12-10）

| 决策点 | 结论 |
|---|---|
| 文件列表形态 | 保留四分区，分区内部按目录树折叠（不合并为 VS Code 单一「更改」树） |
| 未跟踪状态字母 | 保持 `U`；`A` 只用于索引侧新增（与 VS Code 的 A 语义不同，避免误读） |
| 「打开」含义 | 等同左键单击：右栏显示该文件 diff，不切换到「文件」页签 |
| 右键菜单范围 | 打开、暂存、撤销更改、与未修改版本比较、查看历史记录、忽略并取消跟踪 |
| 暂存语义 | 等价勾选该文件进入本次提交；不单独操作索引，保持统一提交语义 |
| 撤销语义 | 未跟踪删文件；索引新增先 `restore --staged` 再删文件；已跟踪 `restore --source=HEAD --staged --worktree` |
| 比较基准 | 对 `HEAD` 做 diff，右栏顶部标明「与未修改版本比较」 |
| 历史范围 | 弹窗列出该文件最近 50 条提交（短 hash、标题、作者、时间），不提供逐提交 diff |
| 忽略语义 | 未跟踪只写仓库根 `.gitignore`；已跟踪先 `git rm --cached` 再写，本地文件保留 |

## 现状与约束（2026-12-10 对码核对）

- 面板：`web/src/components/WorkspaceGitPanel.tsx` 的 `FileRow` / `ChangeGroup` / `RepoSection` / `generateMessage`；`op` 已有 `'generate'`，但目前只用于禁用按钮。
- diff：`web/src/components/WorkspaceGitDiff.tsx` 经 `web/src/lib/gitPanel.ts` 的 `getGitDiff` 拉取；`WorkspaceGitService.DiffCoreAsync` 先探未跟踪（`status --porcelain -- <path>`），未跟踪走 `diff --no-index`，否则走 `diff [--cached] -- <path>`。
- 状态：`GitStatusParser.Parse` 把 `??` 映射为 `U`；`WorkspaceGitService.StatusCoreAsync` 把条目分到 Staged / Unstaged / Untracked / Conflicts 四区，复合态可在两区各出一条。
- 菜单样式：`styles.css` 的 `.ws-menu-layer` / `.ws-menu` / `.ws-menu-item` / `.ws-menu-sep` 已由文件页使用；`WorkspacePanel.tsx` 的 `openMenu` 是现成模式。
- 弹窗：`components/Dialog.tsx` 的 `Modal` / `ConfirmActionDialog` 可直接复用。
- 图标：`components/Icons.tsx` 已有 `file`、`folder`、`chevron-right`、`chevron-down`、`pencil`、`trash`、`arrow-up`、`refresh`、`sparkles` 等；缺 history / undo / compare / ignore，需按同风格补。
- i18n：`web/src/i18n/check.mjs` 要求 14 个语言包键集合、键顺序与占位符和 `zh-CN.ts` 完全一致。
- 路径安全：`Services/Git/GitPathGuard.cs` 已有 `TryResolveRepo` / `TryResolveFilePath`，新端点必须复用。
- 测试：`LubanAgent.Tests` 已有 `WorkspaceGitServiceUnitTest.cs`（`FakeGitRunner` 断言命令序列）与纯函数测试先例。

## 交互设计

### 1. 生成提交信息：整面板遮罩 + 失败弹窗

- 任一仓库 `stateOf(root).op === 'generate'` 时，在 `.ws-git-panel` 内渲染 `.ws-git-busy` 遮罩：`position:absolute; inset:0`，半透明背景 + 轻微模糊 + 居中 spinner +「正在生成提交信息…」。
- `.ws-git-panel` 增加 `position:relative`；遮罩 `z-index` 高于左栏、右栏与提交区，拦截指针事件；面板加 `aria-busy`。
- 现有按钮 `busy()` 禁用保留，作为第二道门禁；遮罩消失后恢复。
- 失败：`generateMessage` 捕获错误后设置 `generateFailure = { repo, message }`，关闭遮罩并弹 `Modal`（标题「生成提交信息失败」，副标题仓库名，正文为后端 message）；用户关闭后不做其它动作。
- 成功：仍只把草稿写回该仓库 textarea，不自动提交。
- 生成期间不触发新的扫描 / 状态刷新（遮罩已拦截）；若用户切工作区，沿用现有代际令牌丢弃迟到响应。

### 2. 变更列表：分区内目录树

- `ChangeGroup` 改为渲染 `WorkspaceGitFileTree`（新组件），输入仍是该分区的 `GitFileEntry[]`。
- 建树纯函数 `buildGitTree(entries)`：按 `/` 拆路径；同层目录在前、文件在后，名称忽略大小写排序；目录节点保留子节点与完整相对路径，文件节点保留原 `GitFileEntry`。
- 目录行：缩进 `depth * 12px`，caret（`chevron-down` / `chevron-right`）+ `folder` 图标 + 目录名；点击切换折叠，默认展开；折叠状态为组件内局部信号，不持久化。
- 文件行：缩进 + 复选框（冲突行无）+ `fileGlyph` / `fileKindClass`（复用 `lib/workspaceFiles.ts`）+ 文件名 + 右侧状态字母 + 可选「部分暂存」徽标。
- 状态字母颜色：`A` 绿、`M` 琥珀、`D` 红、`U`/`R`/`C` 灰；冲突双字母用红色。未跟踪仍显示 `U`。
- 行选中态、勾选态、点击行为与现状一致：勾选框只改勾选；点击行设置右栏选中；复合态同一路径在两棵树共享勾选态。
- 文件行保留 `title` 为完整相对路径，便于悬浮查看。
- 未跟踪目录条目（porcelain 的 `?? dir/`）去掉末尾 `/` 后按单行展示，标记为目录条目；右键只提供「忽略并取消跟踪」，不提供打开 / 撤销 / 比较 / 历史（避免对目录做按文件操作）。

### 3. 右键菜单

- 文件行 `onContextMenu` 打开菜单；菜单状态包含坐标、`repo`、`entry`、`staged`、`conflict`。
- 复用 `.ws-menu-layer` + `.ws-menu`：整层透明遮罩接住外部点击，菜单项阻止冒泡；坐标按视口夹取（右侧 / 底部溢出时向左上收）。
- 菜单项与显示条件：

| 菜单项 | 显示条件 | 行为 |
|---|---|---|
| 打开 | 非目录文件行 | 设置右栏选中（与左键单击一致），不切页签 |
| 暂存 | 非冲突且当前未勾选 | 从该仓库的 `unchecked` 集合移除该路径（等价勾选） |
| 撤销更改 | 非冲突 | 二次确认后调 `git/undo`；成功后 toast + 重扫 |
| 与未修改版本比较 | 非未跟踪 | 右栏按 `base=head` 加载 diff，顶部提示「与未修改版本比较」 |
| 查看历史记录 | 非未跟踪 | 打开历史弹窗，加载最近 50 条提交 |
| 忽略并取消跟踪 | 非冲突 | 未跟踪直接执行；已跟踪二次确认后执行；成功后 toast + 重扫 |

- 仓库有在途操作（`op !== null`）时，除「打开」外的菜单项禁用。
- 操作失败统一 toast（`workspaceGit.operationFailed` / 专用文案），不静默。

## 后端 API

新增文件 `Services/Git/GitLogParser.cs`（纯函数）与控制器端点；DTO 加在 `Services/Git/GitDtos.cs`。

| 端点 | 职责 |
|---|---|
| `POST git/undo` | 撤销单文件本地更改（语义见上），返回 `{ ok: true }` |
| `POST git/ignore` | 写入 `.gitignore`；已跟踪先 `git rm --cached`；返回 `{ ok: true, wasTracked: bool }` |
| `GET git/log?workspaceId=&repo=&path=` | 返回 `GitCommitDto[]`（最近 50 条） |
| `GET git/diff?...&base=head` | 现有 diff 增加 `base` 查询参数；`head` 时走 `git diff HEAD -- <path>` |

实现要点：

- `undo`：
  1. 先拒绝空路径、`.`、以 `/` 结尾的路径与已存在的目录：撤销只支持单个文件，目录一律回 400，不递归删除。
  2. `status --porcelain -- <path>` 取首条；无条目回 400「该文件已无未提交变更」。
  3. 未跟踪（`??`）：`File.Delete`。
  4. 索引新增（`X == 'A'`）：`git restore --staged -- <path>`，成功后删除工作区文件（存在时）。
  5. 其余已跟踪：`git restore --source=HEAD --staged --worktree -- <path>`。
  6. 命令非 0 回 400 并带截断后的 stderr。
- `ignore`：
  1. 拒绝空路径、`.` 与 `.gitignore` 本身（回 400）。
  2. 目录条目（路径以 `/` 结尾或已是目录）：只写规则，不执行 `ls-files` / `rm --cached`，避免误把整个目录移出索引。
  3. 文件条目：`git ls-files --error-unmatch -- <path>` 判断是否已跟踪（退出码 0 为已跟踪）；已跟踪先 `git rm --cached -f -- <path>`（`-f` 只覆盖索引保护，配合 `--cached` 不删本地文件；退出码非 0 回 400）。
  4. 规则为 `/` + 仓库相对路径（`/` 分隔）；读取仓库根 `.gitignore`，已有同名行则跳过，否则按需补换行后追加；文件不存在则创建。
- `log`：`git log --follow --max-count=50 --pretty=format:%H%x1f%h%x1f%an%x1f%aI%x1f%s%x1e -- <path>`；按 `\x1e` 分记录、`\x1f` 分字段；空输出返回空数组；命令失败回 400 带 stderr。字段含分隔符的极端情况按解析失败跳过该条，不影响整体。
- `diff base=head`：未跟踪仍走 `--no-index`；其余走 `git diff HEAD -- <path>`（同时覆盖暂存与未暂存改动）；`base` 只认 `head`（忽略大小写），其余值等同不传。
- 所有新端点沿用 `WebApi.RunGuardedAsync`、`WebApi.TryReadPayload`、`GitPathGuard` 与 30 秒超时；不新增凭据通路。

## 前端数据层与组件

- `lib/gitPanel.ts`：新增 `undoGitFile`、`ignoreGitFile`、`listGitLog`、`GitCommitEntry` 类型；`getGitDiff` 增加可选 `base: 'head'`（查询参数 `base=head`）。
- 新增 `lib/gitTree.ts`：`buildGitTree(entries)` 与 `GitTreeNode` 类型。
- 新增 `components/WorkspaceGitFileTree.tsx`：目录树渲染、折叠状态、行选中 / 勾选 / 右键回调。
- 新增 `components/WorkspaceGitHistoryDialog.tsx`：`Modal` + 加载 / 失败 / 空态 + 最近 50 条列表。
- `WorkspaceGitPanel.tsx`：接入树组件、右键菜单、遮罩、失败弹窗、撤销 / 忽略确认弹窗与历史弹窗；`SelectedFile` 增加 `base: 'index' | 'head'`，`WorkspaceGitDiff` 增加 `base` 属性并在头部显示比较提示。
- `styles.css`：新增 `.ws-git-busy`、树节点 / 缩进 / 状态字母颜色、历史列表样式；复用现有 `.ws-menu`。

## i18n

- 新增键（顺序同步到 14 个语言包，`zh-CN.ts` 为真源）：
  - `workspaceGit.ctxOpen`、`ctxStage`、`ctxDiscard`、`ctxHistory`、`ctxCompareHead`、`ctxIgnore`
  - `workspaceGit.discardTitle`、`discardMessage`、`discarded`
  - `workspaceGit.ignoreTitle`、`ignoreMessage`、`ignored`
  - `workspaceGit.historyTitle`、`historyEmpty`、`historyFailed`
  - `workspaceGit.compareHead`
  - `workspaceGit.generateFailedTitle`
- 占位符只保留必要项（`discardMessage` / `ignoreMessage` 用 `{path}`，`historyFailed` 用 `{message}`）。

## 错误处理与安全

- 遮罩期间后端仍在执行生成；失败弹窗必须展示后端 message，不用「未知错误」吞掉。
- 撤销是破坏性操作：前端二次确认；后端只删除单个文件，目录一律拒绝，不递归删除。
- 忽略已跟踪文件会改变索引（`rm --cached`）：前端确认，文案明确「本地文件保留」。
- `.gitignore` 固定写在仓库根内，路径先过 `GitPathGuard`；不把用户凭据写入任何新增响应。
- 历史记录只读；`--follow` 限单文件，最多 50 条，避免大仓库卡顿。

## 测试策略

- 纯函数：新增 `GitLogParserUnitTest`（字段分隔、空输出、记录分隔、异常字段跳过）；`buildGitTree` 无前端测试环境，靠构建 + 手动冒烟覆盖。
- 服务层：`WorkspaceGitServiceUnitTest` 用 `FakeGitRunner` 断言：
  - `undo` 的未跟踪 / 索引新增 / 已跟踪三条命令序列；
  - `ignore` 的已跟踪 `rm --cached` + 未跟踪只写文件的差异；
  - `log` 的命令参数与解析结果；
  - `diff base=head` 走 `git diff HEAD -- <path>`。
- 路由：`GitControllerUnitTest` 的动作表从 12 个扩到 15 个（新增 `Undo` / `Ignore` / `Log`），`Diff` 参数表补 `base`。
- 集成：`WorkspaceGitIntegrationUnitTest` 可补一条「改文件 → undo → 状态消失」的真实临时仓库用例（若环境无 git 则按现有集成测试跳过策略处理）。
- 前端：`npm run i18n:check`、`npm run build`（或仓库既有前端构建脚本）、`dotnet build LubanAgent.slnx`；手动冒烟：生成遮罩与失败弹窗、树折叠、六个菜单项、MM 勾选同步。
- 全程不修改包版本、不发包。

## 验收标准

1. 点生成后整个面板出现遮罩，按钮 / 刷新 / 文件行都点不动；成功后草稿回填；失败弹窗显示后端原因。
2. 四个分区内部显示目录树，目录可折叠；文件图标、名称、状态字母正确；长路径不再逐行截断。
3. 右键六个菜单项按条件出现，操作结果与菜单语义一致；撤销 / 忽略有确认；历史弹窗能加载与空态提示。
4. `npm run i18n:check`、前端构建、`dotnet build LubanAgent.slnx`、`dotnet test LubanAgent.Tests` 通过（环境依赖导致的失败单独说明）。

## 修订记录

- 2026-12-10：首版。基于 2026-12-08 首版设计与用户当日三张截图，确认树形列表、右键六项、生成遮罩与失败弹窗、undo/ignore/log/base=head 四个后端能力。