# 项目管理器 git 管理页签 · 实施计划

日期：2026-12-08
规格：`docs/superpowers/specs/2026-12-08-workspace-git-panel-design.md`（v2，已确认）
分支：`feature/workspace-git-panel`（worktree `D:/WorkBench/Walle/luban/.worktrees/workspace-git-panel`）
基线：`dotnet build LubanAgent.slnx` 0 错误；`dotnet test LubanAgent.Tests` 1088 通过 / 0 失败

## 全局约定（每个任务都适用）

- 全部新代码放 worktree 内，git 提交信息中文 + conventional 前缀（`feat:`/`fix:`/`test:`）。
- 后端命名空间：`LubanAgentWebHost.Services.Git`（新目录 `Services/Git/`）；控制器 `LubanAgentWebHost.Controllers.GitController`。
- API 约定（已核实）：GET 走查询参数；POST 前端发 `{ payload: JSON.stringify(body) }`，action 签名 `Task<ActionResult> Xxx(string payload)`，服务端 `WebApi.TryReadPayload<T>(payload, out var input)`。URL = `/git/{action驼峰}`（如 `/git/resolveConflict`）。
- TDD 硬约束：每任务先写测试→跑红→写实现→跑绿→提交。测试放 `LubanAgent.Tests/`，命名 `{Subject}UnitTest.cs`。
- `git` 进程一律 `git -C <repoRoot>`；禁用 `git add -A`/`git add .`（只 add 显式路径）。

---

## 阶段 A：后端纯函数（红绿 TDD，每任务独立提交）

### 任务 1：GitPathGuard 路径校验（无状态）
- 文件：`LubanAgentWebHost/Services/Git/GitPathGuard.cs`（新）；测试 `LubanAgent.Tests/GitPathGuardUnitTest.cs`（新）
- 要做的：静态类，两个方法：
  - `bool TryResolveRepo(string workspaceRoot, string? repoRelative, out string repoRoot)`：`repoRelative` 用 `/` 归一；拒绝空、绝对路径（含盘符/`/`开头）、含 `..` 段；`Path.GetFullPath(Path.Combine(workspaceRoot, repoRelative))` 必须以 `Path.GetFullPath(workspaceRoot)` + 分隔符前缀开头（或等于根）；且 `Directory.Exists(root/.git) || File.Exists(root/.git)`（复用 `WorkspaceGit.IsRepository` 的口径，直接调 `WorkspaceGit.IsRepository(resolved)`）。
  - `bool TryResolveFilePath(string repoRoot, string? relativePath, out string fullPath)`：同规则但不要求 `.git`，允许指向不存在文件（diff 用）。
- 测试用例：正常相对路径✓；`..`/绝对路径/盘符/空/`a/../../b`✗；worktree 的 `.git` 文件形态✓。
- 验证：`dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~GitPathGuard"` 全绿。

### 任务 2：WorkspaceGitScanner 仓库发现
- 文件：`LubanAgentWebHost/Services/Git/WorkspaceGitScanner.cs`（新）；测试 `LubanAgent.Tests/WorkspaceGitScannerUnitTest.cs`（新）
- 要做的：`IReadOnlyList<string> Discover(string workspaceRoot, int maxDepth = 3)` 返回**相对路径**（`/` 分隔，根仓库返回 `.`）。DFS：每层跳过名 `node_modules`、`bin`、`obj`、`.venv`、`target`、`dist`、`.git`；目录含 `.git`（目录或文件）→ 记录并**继续下钻**（方案 A）；`maxDepth` 为根下的目录层数（根自身 depth 0）。IO 异常（`IOException`/`UnauthorizedAccessException`）跳过该子树不抛。
- 测试用例：临时目录造 `a/.git`、`a/b/.git`（嵌套）、`node_modules/x/.git`（跳过）、`depth4` 超限（跳过）、根 `.git` + 子仓库共存。
- 验证：`--filter "FullyQualifiedName~WorkspaceGitScanner"` 全绿。

### 任务 3：GitStatusParser（porcelain 解析）
- 文件：`LubanAgentWebHost/Services/Git/GitStatusParser.cs`（新）；测试 `LubanAgent.Tests/GitStatusParserUnitTest.cs`（新）
- 要做的：解析 `git status --porcelain` 输出为 `IReadOnlyList<GitStatusEntry>`：
  ```csharp
  public sealed record GitStatusEntry(string Path, char X, char Y)
  {
      public bool Untracked => X == '?' && Y == '?';
      public bool Unmerged => (X,Y) is ('D','D') or ('A','U') or ('U','D') or ('U','A') or ('D','U') or ('A','A') or ('U','U');
      public bool Staged => !Untracked && X != ' ';
      public bool Unstaged => !Untracked && Y != ' ';
      public bool Partial => Staged && Unstaged;   // MM/AM 等复合态
  }
  ```
  解析规则：每行前 2 字符为 XY，第 3 字符空格，余下为路径（rename 的 `old -> new` 取 `new`）；跳过空行。
- 测试用例：`?? `（untracked）、`M `/` M`/`MM`（partial）、`A `/` D`/`D `、`UU`/`AA`（unmerged）、rename `R  old -> new`。
- 验证：`--filter "FullyQualifiedName~GitStatusParser"` 全绿。

### 任务 4：GitDiffAnnotator（unified diff → 双行号）
- 文件：`LubanAgentWebHost/Services/Git/GitDiffAnnotator.cs`（新）；测试 `LubanAgent.Tests/GitDiffAnnotatorUnitTest.cs`（新）
- 要做的：`IReadOnlyList<DiffLine> Annotate(string unifiedDiff)`：
  ```csharp
  public sealed record DiffLine(int? OldNo, int? NewNo, string Kind, string Text);
  // Kind: "hunk" | "add" | "del" | "ctx"
  ```
  解析 `@@ -a[,b] +c[,d] @@` hunk 头（Kind=hunk，行号空）；其后逐行：`+`→add（NewNo 递增）、`-`→del（OldNo 递增）、` `→ctx（两者递增）、`\ No newline` 跳过。旧/新计数器从 hunk 头起始值各自维护。
- 测试用例：单 hunk 三行对照；多 hunk 计数器重置；空 diff→空列表。
- 验证：`--filter "FullyQualifiedName~GitDiffAnnotator"` 全绿。

### 任务 5：GitConflictParser（冲突标记切块 + 解决写回）
- 文件：`LubanAgentWebHost/Services/Git/GitConflictParser.cs`（新）；测试 `LubanAgent.Tests/GitConflictParserUnitTest.cs`（新）
- 要做的：
  - `IReadOnlyList<ConflictBlock> Parse(string content)`：识别 `<<<<<<<` …（可选 `|||||||` 基线段，跳过不展示）… `=======` … `>>>>>>>`；每块含 `StartLine`（1 基）、`Ours`/`Theirs` 为 `DiffLine` 列表（Kind=ctx，行号按原文递增）。
  - `string Apply(string content, IReadOnlyList<ConflictBlock> blocks, IReadOnlyList<ConflictSide> choices)`：按块（按 StartLine 降序替换避免位移）把标记段替换为所选侧内容；`ConflictSide` 枚举 `Ours`/`Theirs`/`Both`（Both=Ours 后接 Theirs）。
  - 解析不到完整标记（残缺）→ 抛 `FormatException`，服务层转 400。
- 测试用例：单块/双块/带 `|||||||`/Both 拼接/残缺标记抛异常/Apply 后原文无标记残留。
- 验证：`--filter "FullyQualifiedName~GitConflictParser"` 全绿。

### 任务 6：GitCommitPlanner（统一提交命令序列）
- 文件：`LubanAgentWebHost/Services/Git/GitCommitPlanner.cs`（新）；测试 `LubanAgent.Tests/GitCommitPlannerUnitTest.cs`（新）
- 要做的：`IReadOnlyList<string> Plan(IReadOnlyList<GitStatusEntry> entries, IReadOnlyList<string> checkedPaths, string message)` 返回参数数组序列（不含 `git`/`-C`，由 runner 补）：
  1. 勾选且 `Untracked||Unstaged` 的路径 → `add -- <path>`（每路径一条，不合并 `add -- a b` 亦可，单条更稳）；
  2. 未勾选且 `Staged` 的路径 → `restore --staged -- <path>`；
  3. `commit -m <message>`（message 空白 → 抛 `ArgumentException`；有 `Unmerged` 条目 → 抛 `InvalidOperationException`，门禁兜底）。
  - `checkedPaths` 必须是 `entries` 中存在的路径子集（未知路径抛 `ArgumentException`）。
- 测试用例：勾 2 未暂存 + 1 已暂存未勾 → `add×2, restore×1, commit`；全勾无 restore；空 message 抛；含 UU 抛；未知路径抛。
- 验证：`--filter "FullyQualifiedName~GitCommitPlanner"` 全绿。

---

## 阶段 B：后端服务与 API

### 任务 7：IGitRunner + GitRunner
- 文件：`LubanAgentWebHost/Services/Git/IGitRunner.cs`、`GitRunner.cs`（新）；测试 `LubanAgent.Tests/GitRunnerUnitTest.cs`（新，仅测输出截断与超时包装，不真跑 git）
- 要做的：
  ```csharp
  public sealed record GitRunResult(int ExitCode, string StdOut, string StdErr, bool Truncated);
  public interface IGitRunner { Task<GitRunResult> RunAsync(string repoRoot, IReadOnlyList<string> args, TimeSpan timeout, CancellationToken ct = default); }
  ```
  `GitRunner`：`Process` 起 `git`，`-C repoRoot` + args；stdout/stderr 异步读满 256KB 截断（`Truncated=true`）；超时 `Kill(entireProcessTree: true)` 并返回 `ExitCode=-1`；`Win32Exception`（git 不存在）→ 抛 `GitNotFoundException`（自定义异常，服务层转 503）。args 逐项传参不经 shell（无注入面）。
- 验证：`--filter "FullyQualifiedName~GitRunner"` 全绿。

### 任务 8：WorkspaceGitService（读侧）
- 文件：`LubanAgentWebHost/Services/Git/WorkspaceGitService.cs`（新）；测试 `LubanAgent.Tests/WorkspaceGitServiceUnitTest.cs`（新，`IGitRunner` 假对象断言命令序列）
- 要做的（构造注入 `IGitRunner`）：
  - `ReposAsync(workspaceId)`：`WebWorkspaceService` 拿根目录→`WorkspaceGitScanner.Discover`→逐仓库跑 `status --porcelain`（计变更数/冲突数）、`branch --show-current`、`rev-list --left-right --count @{u}...HEAD`（`GitRunResult.ExitCode!=0` 或 stderr 含 `no upstream` → `HasUpstream=false`，ahead/behind 置 null）。
  - `StatusAsync(workspaceId, repo)`：路径校验→`status --porcelain`→`GitStatusParser`→按 Staged/Unstaged/Untracked/Unmerged 分区 DTO（`Partial` 标记透出）。
  - `DiffAsync(workspaceId, repo, path, staged)`：路径校验→`diff [--cached] -- <path>`（Untracked 条目 → `diff --no-index -- /dev/null <path>`，ExitCode 0/1 均算成功）→二进制探测（输出含 `Binary files` → 返回 `{binary:true}`）→`GitDiffAnnotator.Annotate`。
  - DTO 命名 `GitRepoDto`/`GitStatusDto`/`GitDiffDto`，放同文件或 `GitDtos.cs`。
- 验证：`--filter "FullyQualifiedName~WorkspaceGitService"` 全绿（假 runner 断言如 `diff --cached -- path` 参数序列）。

### 任务 9：WorkspaceGitService（写侧 + 冲突 + LLM）
- 文件：同任务 8 文件追加；测试追加到 `WorkspaceGitServiceUnitTest.cs`
- 要做的：
  - `CommitAsync`：`GitCommitPlanner.Plan`→逐条经 runner 执行；任何一步非 0 → 返回带 stderr 截断的失败。
  - `PushAsync`/`PullAsync`：`push` / `pull --no-rebase`（120s 超时）；pull 后跑 status，若有 unmerged → 返回 `{conflicts:[...]}`（不算失败）。
  - `BranchesAsync`/`CheckoutAsync`：`branch --format=%(refname:short)` + `%(HEAD)` 判当前；checkout 前校验分支名正则 `^[A-Za-z0-9._/\-]+$` 且在列表内。
  - `ResolveConflictAsync`：读原文→`GitConflictParser.Parse`→`Apply`→写回→返回剩余块数；`FinishConflictAsync(action)`：`mark`→对文件 `add -- <path>`；`abort`→检测 `Directory.Exists(.git/rebase-merge)||(.git/rebase-apply)` ? `rebase --abort` : `merge --abort`（均二次确认由前端负责）。
  - `GenerateMessageAsync`：对勾选路径跑 `diff --stat`+`diff -- <paths>`（截 32KB）拼 prompt；按 `PrdSplitService.cs:70` 同款：`IAgentModelSelection.ResolveQualifiedModelNameAsync(null, ct)` → `IProviderRouter.CreateChatClient(model)` → `GetResponseAsync`（System 指令：生成中文 conventional commit 一行式草稿，只输出信息本身）；模型缺失返回 503 文案（与 PrdSplit 同款）。
- 验证：`--filter "FullyQualifiedName~WorkspaceGitService"` 全绿。

### 任务 10：GitController（11 端点）
- 文件：`LubanAgentWebHost/Controllers/GitController.cs`（新）；不写控制器测试（薄透传，服务层已测）
- 要做的：`public sealed class GitController : Controller`，只路由+透传（对齐 `FileController` 注释风格）：
  `GET Repos(string workspaceId)` / `GET Status(string workspaceId, string repo)` / `GET Diff(string workspaceId, string repo, string path, string? staged)` / `POST Commit(string payload)` / `POST Push(string payload)` / `POST Pull(string payload)` / `GET Branches(string workspaceId, string repo)` / `POST Checkout(string payload)` / `POST ResolveConflict(string payload)` / `POST FinishConflict(string payload)` / `POST GenerateMessage(string payload)`。
  POST payload DTO：`GitCommitRequest{workspaceId,repo,message,paths[]}`、`GitRepoRequest{workspaceId,repo}`、`GitCheckoutRequest{workspaceId,repo,branch}`、`GitConflictResolveRequest{workspaceId,repo,path,blockIndex,side}`、`GitConflictFinishRequest{workspaceId,repo,path,action}`、`GitGenerateMessageRequest{workspaceId,repo,paths[]}`（新建 `Services/Git/GitRequests.cs`）。
- 验证：`dotnet build LubanAgent.slnx` 0 错误 + `dotnet test` 全绿（回归）。

---

## 阶段 C：前端

### 任务 11：i18n 键（14 语言包）
- 文件：`web/src/i18n/locales/*.ts`（zh-CN 真源 + 13 个跟随，键顺序一致）
- 要做的：新增 `workspaceGit.*` 键族（页签 tooltip、分组头、三态分区标题、按钮文案、冲突视图、空态、错误提示、生成中等，约 40 键；zh-CN 给中文，en 给英文，其余语言包跟随 en 占位或机翻一致风格）。插入位置：`workspacePanel.*` 键族之后。
- 验证：`node web/src/i18n/check.mjs`（或项目现有检查命令）通过。

### 任务 12：lib/gitPanel.ts（API 客户端 + 类型）
- 文件：`web/src/lib/gitPanel.ts`（新）
- 要做的：TS 类型（`GitRepo`/`GitStatus`/`GitFileEntry`/`GitDiff`/`GitBranch`/`GitConflictBlock` 等，字段对齐任务 8-9 DTO）+ 封装 `get('/git/repos', {workspaceId})` 等 11 个调用（POST 走 `post('/git/commit', {...})`，`post` 自动包 payload——见 `lib/api.ts:123`）。
- 验证：`cd web && npm run build` 0 错误（类型检查）。

### 任务 13：WorkspaceGitPanel.tsx 主视图
- 文件：`web/src/components/WorkspaceGitPanel.tsx`（新）
- 要做的：props `{ workspaceId: string | undefined }`；`onMount` 触发扫描（父组件已传仓库数据则跳过，见任务 16）；左栏：分支下拉（本地分支，切换走 checkout）+ 拉取/推送按钮（带 ▲n 待推角标；`HasUpstream=false` 禁用推送并 tooltip）；按仓库分组（组头=相对路径+分支徽标+▲▼+变更计数；无 upstream 显示「无上游」灰徽标）；三态分区列表（`已暂存 N`/`未暂存 N`/`未跟踪 N`/`冲突 N · 必须先解决` 红色分区），行=状态字母（M 琥珀/A 绿/D 红/U 灰）+ 勾选框 + 路径（单行省略）；`Partial` 行加「部分暂存」徽标 + title 提示；MM 文件双分区各出现一行；冲突行无勾选框。组底提交区：textarea（rows=2）+ 右上角 sparkles 图标钮（生成）+ 全宽 primary「提交 N 个文件」；message 空或有冲突 → 按钮禁用 + 红字提示。勾选=进提交（本地 state）。
- 验证：`npm run build` 0 错误。

### 任务 14：diff 预览（双行号）
- 文件：`web/src/components/WorkspaceGitDiff.tsx`（新）
- 要做的：props `{ diff: GitDiff }`；右侧栏容器：头部=状态字母+路径+`+n -m`；主体=行列表：左旧号列/右新号列（等宽字体、右对齐、tabular-nums），add 行绿底绿字、del 行红底红字、hunk 头灰底；`binary:true` 显示「二进制文件，无法预览」。行点击无动作（纯展示）。
- 验证：`npm run build` 0 错误。

### 任务 15：冲突解决视图
- 文件：`web/src/components/WorkspaceGitConflict.tsx`（新）
- 要做的：props `{ workspaceId, repo, path, onResolved }`；拉取 `git/diff` 不适用——冲突内容读文件原文（`/file/read` 同款 `readWorkspaceText`）→ 前端切块展示（块结构与后端 `GitConflictParser` 对齐，块索引=后端 blockIndex）；每块左右两栏（左「当前分支 · HEAD」绿标头/右「传入 · MERGE_HEAD」蓝标头，含行号），块级按钮：取左侧/取右侧/都保留（选定态蓝底，调 `/git/resolveConflict` side=ours/theirs/both）；文件头「全部取左侧/全部取右侧」；底部进度「已解决 x/N」+「标记为已解决」（`/git/finishConflict` action=mark）+ 红色「中止合并」（action=abort，`ConfirmActionDialog` 二次确认）。
- 验证：`npm run build` 0 错误。

### 任务 16：WorkspacePanel 接线 + 图标页签
- 文件：`web/src/components/WorkspacePanel.tsx`（改）；`web/src/lib/gitPanel.ts`（如有遗漏补）
- 要做的：
  - `PanelTab` 类型加 `'git'`（`WorkspacePanel.tsx:178`）；面板挂载时后台 `loadRepos`（不阻塞），结果存 `createSignal<GitRepo[]>`，`gitRepos().length>0` 才渲染 git 页签（显隐逻辑对齐 `hasTodoTab` 写法）。
  - 三个页签改图标+`title`：文件→`file` 图标+title「文件」、待办→`check` 图标+title「待办」、git→`git` 图标+title「git 管理」（用 `Icon` 组件，`Icons.tsx` 已有这三个）；保留 `ws-mode-count` 徽标（待办数），git 页签加红色冲突计数徽标。文字不再显示（`t('workspacePanel.files')` 等移入 title）。
  - `git` 模式渲染 `<WorkspaceGitPanel>`；操作成功回调里重拉 repos/status（规格「操作后刷新约定」）。
  - 页签切换与 `display:none` 显隐约束不变（文件区不卸载）。
- 验证：`npm run build` 0 错误。

### 任务 17：样式
- 文件：`web/src/styles.css`（追加 `── git 管理页签 ──` 段）
- 要做的：`.ws-git-*` 类族（分组头、三态分区标题、文件行、状态字母色、MM 徽标、提交区、diff 行号列、冲突块卡片、按钮紧凑 26px 变体）；全部按钮 `white-space: nowrap`；风格对齐现有 `.btn`/`.ws-*` 变量（`--border`/`--text-dim`/`--accent` 等，不引新色）。视觉稿对照 `docs/superpowers/specs/2026-12-08-git-panel-mockup-v3.png`。
- 验证：`npm run build` 0 错误。

---

## 阶段 D：整体验证（任务 18）

- `dotnet build LubanAgent.slnx` 0 错误；`dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj` 全绿（回归 1088+ 新增）。
- `cd web && npm run build` 0 错误；`node web/src/i18n/check.mjs` 通过。
- 手动冒烟（用户提供环境时）：真实工作区（`luban/` 双仓库）打开面板 → git 页签出现 → 三态/勾选提交/diff 行号/LLM 生成/分支切换/拉取推送/冲突流。
- 产物对照视觉稿 v3 与冲突视图 v2。

## 任务依赖

1-6 互相独立（可并行）→ 7 依赖 3/4/5/6 的类型 → 8 依赖 1/2/3/4/7 → 9 依赖 5/6/8 → 10 依赖 8/9 → 11/12 独立 → 13 依赖 11/12 → 14 依赖 12 → 15 依赖 5/12 → 16 依赖 13/14/15 → 17 依赖 13-16 → 18 收尾。
