/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Git
*文件名：WorkspaceGitService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：Git 管理页签服务（读侧仓库列表/状态/diff；写侧提交/推送/拉取/分支/冲突解决/LLM 生成提交信息）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services.Git;

/// <summary>
/// Git 管理页签读侧：仓库列表、状态四分区与单文件 diff 标注。
/// </summary>
/// <remarks>
/// <para>
/// 公开入口走 <see cref="WebApi.RunGuardedAsync"/>；核心逻辑在 internal Core 方法中，
/// 经 <see cref="Runner"/>（git 执行器）与 <see cref="WorkspaceRootResolver"/>（工作区根解析）
/// 两个 internal 钩子供单测注入——不真跑 git、不依赖数据库。
/// </para>
/// <para>
/// 仓库与文件路径一律经 <see cref="GitPathGuard"/> 防逃逸解析；仓库内单条 git 命令失败
/// （非 0 退出）只让对应字段留默认，不炸整体；找不到 git 可执行文件
/// （<see cref="GitNotFoundException"/>）转 503。
/// </para>
/// </remarks>
public static class WorkspaceGitService
{
    /// <summary>单条 git 命令超时。</summary>
    private static readonly TimeSpan GitTimeout = TimeSpan.FromSeconds(30);

    /// <summary>远端网络命令（push/pull）超时。</summary>
    private static readonly TimeSpan RemoteTimeout = TimeSpan.FromSeconds(120);

    /// <summary>回传给前端的 stderr 截断长度。</summary>
    private const int StderrLimit = 500;

    /// <summary>生成提交信息时 diff 摘要上限（32KB）。</summary>
    private const int DiffSummaryLimit = 32 * 1024;

    /// <summary>允许切过去的分支名字符集（拒绝 shell 元字符等）。</summary>
    private static readonly Regex BranchNamePattern = new(@"^[A-Za-z0-9._/\-]+$", RegexOptions.Compiled);

    /// <summary>分支列表命令：短名 + 是否当前分支。</summary>
    private static readonly string[] BranchListArgs = { "branch", "--format=%(refname:short)\t%(HEAD)" };

    /// <summary>
    /// git 命令执行器。<b>仅测试用</b>替换为假对象，不做公共抽象。
    /// </summary>
    internal static IGitRunner Runner { get; set; } = new GitRunner();

    /// <summary>
    /// 仓库远端凭据解析委托：读 <c>remote.origin.url</c>，按当前请求用户查已保存的 HTTPS 凭据。
    /// <b>仅测试用</b>替换；置 null 时远端命令一律匿名执行。
    /// </summary>
    internal static Func<string, Task<GitRemoteCredential?>>? RemoteCredentials { get; set; } = ResolveRemoteCredentialAsync;

    /// <summary>
    /// 工作区根路径解析委托（入参为已 Trim 的 workspaceId，返回根绝对路径，无根返回 null）。
    /// <b>仅测试用</b>替换；默认走 <c>WebApi.Runtime</c> 请求作用域里的 <c>IWorkspaceManager</c>。
    /// </summary>
    internal static Func<string, Task<string?>> WorkspaceRootResolver { get; set; } = ResolveWorkspaceRootAsync;

    /// <summary>
    /// 写操作权限守卫委托（入参为已 Trim 的 workspaceId，可写返回 null，拒绝返回失败壳）。
    /// 默认走 <see cref="WebWorkspaceWriteGuard.EnsureWritableAsync(string)"/>（共享只读工作区对非管理员 403）；
    /// <b>仅测试用</b>替换或置 null（置 null 时不做写守卫）。
    /// </summary>
    internal static Func<string, Task<ActionResult?>>? WorkspaceWriteGuard { get; set; } = DefaultEnsureWritableAsync;

    /// <summary>
    /// 提交信息生成委托（入参：diff 摘要、工作区标识、仓库相对路径、取消令牌；返回提交信息与本次调用用量）。
    /// 默认接线到 <see cref="DefaultGenerateMessageAsync"/>（请求作用域里的统一辅助执行器 + <see cref="GitCommitMessageGenerator"/>，用量由执行器统一记账）；
    /// <b>仅测试用</b>替换或置 null——置 null 时 <see cref="GenerateMessageAsync"/> 回 503。
    /// </summary>
    internal static Func<string, string, string?, CancellationToken, Task<GitCommitMessageResult?>>? MessageGenerator { get; set; } = DefaultGenerateMessageAsync;

    // ---- 公开入口（守卫 + 兜底）----

    /// <summary>列出工作区内全部仓库的摘要。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <returns><see cref="GitRepoDto"/> 列表。</returns>
    public static Task<ActionResult> ReposAsync(string? workspaceId)
        => WebApi.RunGuardedAsync(() => ReposCoreAsync(workspaceId));

    /// <summary>读取单仓库状态并按 Staged/Unstaged/Untracked/Conflicts 四分区。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="repo">仓库相对工作区根的路径（根仓库为 <c>.</c>）。</param>
    /// <returns><see cref="GitStatusDto"/>。</returns>
    public static Task<ActionResult> StatusAsync(string? workspaceId, string? repo)
        => WebApi.RunGuardedAsync(() => StatusCoreAsync(workspaceId, repo));

    /// <summary>读取单文件 diff（untracked 自动转 <c>diff --no-index</c>）。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="repo">仓库相对工作区根的路径。</param>
    /// <param name="path">仓库内文件相对路径。</param>
    /// <param name="staged">true 取暂存区 diff（<c>--cached</c>），false 取工作区 diff。</param>
    /// <returns><see cref="GitDiffDto"/>。</returns>
    public static Task<ActionResult> DiffAsync(string? workspaceId, string? repo, string? path, bool staged, string? baseRef = null)
        => WebApi.RunGuardedAsync(() => DiffCoreAsync(workspaceId, repo, path, staged, baseRef));

    /// <summary>读取单文件冲突块（两侧行 + 两侧标签），供冲突解决视图按块左右对比。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="repo">仓库相对工作区根的路径。</param>
    /// <param name="path">含冲突标记的文件相对路径。</param>
    /// <returns><see cref="GitConflictDetailDto"/>；文件已无冲突标记时 <c>Blocks</c> 为空列表。</returns>
    public static Task<ActionResult> ConflictAsync(string? workspaceId, string? repo, string? path)
        => WebApi.RunGuardedAsync(() => ConflictCoreAsync(workspaceId, repo, path));

    /// <summary>勾选式统一提交：未勾选的已暂存路径先 <c>restore --staged</c>，再统一 <c>commit</c>。</summary>
    /// <param name="payload"><see cref="GitCommitRequest"/> 的 JSON。</param>
    /// <returns><c>{ committed: true }</c>；参数非法 400、存在未解决冲突 409。</returns>
    public static Task<ActionResult> CommitAsync(string? payload)
        => WebApi.RunGuardedAsync(() => CommitCoreAsync(payload));

    /// <summary>推送当前分支到上游。</summary>
    /// <param name="payload"><see cref="GitRepoRequest"/> 的 JSON。</param>
    /// <returns><c>{ pushed: true }</c>；失败 400 带 stderr。</returns>
    public static Task<ActionResult> PushAsync(string? payload)
        => WebApi.RunGuardedAsync(() => PushCoreAsync(payload));

    /// <summary>拉取上游（<c>--no-rebase</c>）；产生的冲突不算失败。</summary>
    /// <param name="payload"><see cref="GitRepoRequest"/> 的 JSON。</param>
    /// <returns><c>{ conflicts: [...] }</c>（未解决冲突的文件路径）；失败 400 带 stderr。</returns>
    public static Task<ActionResult> PullAsync(string? payload)
        => WebApi.RunGuardedAsync(() => PullCoreAsync(payload));

    /// <summary>列出本地分支及当前分支。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="repo">仓库相对工作区根的路径。</param>
    /// <returns><see cref="GitBranchDto"/> 列表。</returns>
    public static Task<ActionResult> BranchesAsync(string? workspaceId, string? repo)
        => WebApi.RunGuardedAsync(() => BranchesCoreAsync(workspaceId, repo));

    /// <summary>切换到已存在的本地分支（分支名先过字符集正则与存在性校验）。</summary>
    /// <param name="payload"><see cref="GitCheckoutRequest"/> 的 JSON。</param>
    /// <returns><c>{ ok: true }</c>；分支名非法/不存在 400。</returns>
    public static Task<ActionResult> CheckoutAsync(string? payload)
        => WebApi.RunGuardedAsync(() => CheckoutCoreAsync(payload));

    /// <summary>解决文件中单个冲突块（其余块的标记原样保留）。</summary>
    /// <param name="payload"><see cref="GitConflictResolveRequest"/> 的 JSON。</param>
    /// <returns><c>{ remaining: 剩余冲突块数 }</c>。</returns>
    public static Task<ActionResult> ResolveConflictAsync(string? payload)
        => WebApi.RunGuardedAsync(() => ResolveConflictCoreAsync(payload));

    /// <summary>结束冲突：<c>mark</c> 暂存已解决文件，<c>abort</c> 中止 rebase/merge。</summary>
    /// <param name="payload"><see cref="GitConflictFinishRequest"/> 的 JSON。</param>
    /// <returns><c>{ ok: true }</c>；未知操作 400。</returns>
    public static Task<ActionResult> FinishConflictAsync(string? payload)
        => WebApi.RunGuardedAsync(() => FinishConflictCoreAsync(payload));

    /// <summary>按 diff 摘要生成一条提交信息（真实 LLM 经 <see cref="MessageGenerator"/> 钩子接入）。</summary>
    /// <param name="payload"><see cref="GitGenerateMessageRequest"/> 的 JSON。</param>
    /// <returns><c>{ message }</c>；模型未接线 503、生成失败 502。</returns>
    public static Task<ActionResult> GenerateMessageAsync(string? payload)
        => WebApi.RunGuardedAsync(() => GenerateMessageCoreAsync(payload, CancellationToken.None));

    /// <summary>撤销单文件本地更改：未跟踪删除；索引新增先退回再删除；已跟踪恢复到 HEAD。</summary>
    /// <param name="payload"><see cref="GitFileRequest"/> 的 JSON。</param>
    /// <returns><c>{ ok: true }</c>；路径非法或无可撤销变更 400。</returns>
    public static Task<ActionResult> UndoAsync(string? payload)
        => WebApi.RunGuardedAsync(() => UndoCoreAsync(payload));

    /// <summary>忽略单文件：已跟踪先 <c>rm --cached</c>，再写入仓库根 .gitignore。</summary>
    /// <param name="payload"><see cref="GitFileRequest"/> 的 JSON。</param>
    /// <returns><c>{ ok: true, wasTracked, appended }</c>；路径非法或写入失败 400。</returns>
    public static Task<ActionResult> IgnoreAsync(string? payload)
        => WebApi.RunGuardedAsync(() => IgnoreCoreAsync(payload));

    /// <summary>读取单文件提交历史（最近 50 条）。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="repo">仓库相对工作区根的路径。</param>
    /// <param name="path">仓库内文件相对路径。</param>
    /// <returns><see cref="GitCommitDto"/> 列表。</returns>
    public static Task<ActionResult> LogAsync(string? workspaceId, string? repo, string? path)
        => WebApi.RunGuardedAsync(() => LogCoreAsync(workspaceId, repo, path));

    /// <summary>读取仓库级提交历史（分页，每页 <paramref name="limit"/> 条，新→旧）。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="repo">仓库相对工作区根的路径。</param>
    /// <param name="skip">跳过条数（无限滚动上一批已加载条数）。</param>
    /// <param name="limit">本页条数，后端兜底 1–100。</param>
    /// <param name="query">按提交信息大小写不敏感的字面量过滤。</param>
    /// <returns><see cref="GitCommitLogPageDto"/>。</returns>
    public static Task<ActionResult> LogRepoAsync(string? workspaceId, string? repo, int skip, int limit, string? query)
        => WebApi.RunGuardedAsync(() => LogRepoCoreAsync(workspaceId, repo, skip, limit, query));

    /// <summary>读取单次提交的文件变更清单。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="repo">仓库相对工作区根的路径。</param>
    /// <param name="hash">完整或短提交号。</param>
    /// <returns><see cref="GitCommitFileDto"/> 列表。</returns>
    public static Task<ActionResult> CommitFilesAsync(string? workspaceId, string? repo, string? hash)
        => WebApi.RunGuardedAsync(() => CommitFilesCoreAsync(workspaceId, repo, hash));

    /// <summary>
    /// 解析查询串里的 <c>staged</c> 标记：<c>1</c>/<c>true</c>（忽略大小写与首尾空白）为 true，其余（含 null/空串）为 false。
    /// </summary>
    /// <param name="staged">前端查询串原值。</param>
    /// <returns>true 取暂存区 diff（<c>--cached</c>），false 取工作区 diff。</returns>
    internal static bool ParseStagedFlag(string? staged)
        => staged?.Trim().ToLowerInvariant() is "1" or "true";

    // ---- 核心逻辑（单测入口）----

    /// <summary>
    /// 仓库列表：扫描工作区仓库，逐仓库取状态计数、当前分支与上游领先/落后数。
    /// </summary>
    internal static async Task<ActionResult> ReposCoreAsync(string? workspaceId)
    {
        var (root, failure) = await ResolveRootAsync(workspaceId).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        try
        {
            var repos = new List<GitRepoDto>();
            foreach (var relative in WorkspaceGitScanner.Discover(root))
            {
                // 扫描结果再过防逃逸校验；竞态下目录消失则跳过该仓库
                if (!GitPathGuard.TryResolveRepo(root, relative, out var repoRoot))
                {
                    continue;
                }

                repos.Add(await BuildRepoAsync(relative, repoRoot).ConfigureAwait(false));
            }

            return WebApi.OkJson(repos);
        }
        catch (GitNotFoundException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
    }

    /// <summary>
    /// 单仓库状态四分区：复合态（MM 等）在 Staged 与 Unstaged 各出一条，冲突只进 Conflicts。
    /// </summary>
    internal static async Task<ActionResult> StatusCoreAsync(string? workspaceId, string? repo)
    {
        var (root, failure) = await ResolveRootAsync(workspaceId).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        if (!GitPathGuard.TryResolveRepo(root, repo, out var repoRoot))
        {
            return WebApi.FailJson(400, "仓库路径不合法或不存在");
        }

        try
        {
            var result = await Runner.RunAsync(repoRoot, new[] { "status", "--porcelain" }, GitTimeout).ConfigureAwait(false);
            if (result.ExitCode != 0)
            {
                return WebApi.FailJson(500, "git status 执行失败");
            }

            var entries = GitStatusParser.Parse(result.StdOut);
            return WebApi.OkJson(new GitStatusDto(
                entries.Where(e => e.Staged && !e.Unmerged).Select(ToDto).ToList(),
                entries.Where(e => e.Unstaged && !e.Unmerged).Select(ToDto).ToList(),
                entries.Where(e => e.Untracked).Select(ToDto).ToList(),
                entries.Where(e => e.Unmerged).Select(ToDto).ToList()));
        }
        catch (GitNotFoundException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
    }

    /// <summary>
    /// 单文件 diff：先探未跟踪（<c>status --porcelain -- &lt;path&gt;</c> 首条 <c>??</c>），
    /// 未跟踪走 <c>diff --no-index -- &lt;空设备&gt; &lt;全路径&gt;</c>，否则 <c>diff [--cached] -- &lt;path&gt;</c>；
    /// 二进制输出回 <see cref="GitDiffDto.Binary"/>，文本输出走 <see cref="GitDiffAnnotator.Annotate"/>。
    /// </summary>
    internal static async Task<ActionResult> DiffCoreAsync(string? workspaceId, string? repo, string? path, bool staged, string? baseRef = null)
    {
        var (root, failure) = await ResolveRootAsync(workspaceId).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        if (!GitPathGuard.TryResolveRepo(root, repo, out var repoRoot))
        {
            return WebApi.FailJson(400, "仓库路径不合法或不存在");
        }

        var requestPath = path?.Trim();
        if (!GitPathGuard.TryResolveFilePath(repoRoot, requestPath, out var fullPath))
        {
            return WebApi.FailJson(400, "文件路径不合法");
        }

        string stdout;
        var baseTrim = baseRef?.Trim();

        // 提交内文件视图：base 传 commit:<hash>，取该提交相对其父提交的 diff；根提交退回 git show
        if (baseTrim is { Length: > 7 } && baseTrim.StartsWith("commit:", StringComparison.OrdinalIgnoreCase))
        {
            var commitHash = baseTrim["commit:".Length..].Trim();
            if (!IsSafeCommitRef(commitHash))
            {
                return WebApi.FailJson(400, "提交号不合法");
            }

            try
            {
                var diff = await Runner.RunAsync(
                    repoRoot,
                    new[] { "diff", $"{commitHash}^", commitHash, "--", requestPath! },
                    GitTimeout).ConfigureAwait(false);
                if (diff.ExitCode > 1)
                {
                    // 根提交没有父提交：退回 git show 取该提交引入的文件内容
                    var show = await Runner.RunAsync(
                        repoRoot,
                        new[] { "show", commitHash, "--format=", "--", requestPath! },
                        GitTimeout).ConfigureAwait(false);
                    if (show.ExitCode > 1)
                    {
                        return WebApi.FailJson(500, "git diff 执行失败");
                    }

                    stdout = show.StdOut;
                }
                else
                {
                    stdout = diff.StdOut;
                }
            }
            catch (GitNotFoundException ex)
            {
                return WebApi.FailJson(503, ex.Message);
            }
        }
        else
        {
            try
            {
                // 未跟踪探测：首条 ?? 才按未跟踪处理（rename 等形态不会误判）
                var probe = await Runner.RunAsync(repoRoot, new[] { "status", "--porcelain", "--", requestPath! }, GitTimeout).ConfigureAwait(false);
                var untracked = probe.ExitCode == 0
                    && GitStatusParser.Parse(probe.StdOut) is { Count: > 0 } probed
                    && probed[0].Untracked;

                if (untracked)
                {
                    // git diff --no-index 对有差异/无差异返回 1/0，>1 才是失败
                    var nullDevice = RuntimeInformation.IsOSPlatform(OSPlatform.Windows) ? "NUL" : "/dev/null";
                    var diff = await Runner.RunAsync(repoRoot, new[] { "diff", "--no-index", "--", nullDevice, fullPath }, GitTimeout).ConfigureAwait(false);
                    if (diff.ExitCode > 1)
                    {
                        return WebApi.FailJson(500, "git diff 执行失败");
                    }

                    stdout = diff.StdOut;
                }
                else
                {
                    var useHead = string.Equals(baseTrim, "head", StringComparison.OrdinalIgnoreCase);
                    var args = useHead
                        ? new[] { "diff", "HEAD", "--", requestPath! }
                        : staged
                            ? new[] { "diff", "--cached", "--", requestPath! }
                            : new[] { "diff", "--", requestPath! };
                    var diff = await Runner.RunAsync(repoRoot, args, GitTimeout).ConfigureAwait(false);
                    if (diff.ExitCode > 1)
                    {
                        return WebApi.FailJson(500, "git diff 执行失败");
                    }

                    stdout = diff.StdOut;
                }
            }
            catch (GitNotFoundException ex)
            {
                return WebApi.FailJson(503, ex.Message);
            }
        }

        // git 输出以换行结尾，去掉尾部换行避免 Split 伪空行被按 hunk 畸形 ctx 行计入
        stdout = stdout.TrimEnd('\r', '\n');

        if (stdout.Contains("Binary files") || stdout.Contains("GIT binary patch"))
        {
            return WebApi.OkJson(new GitDiffDto(true, Array.Empty<GitDiffLineDto>(), 0, 0));
        }

        var lines = GitDiffAnnotator.Annotate(stdout)
            .Select(l => new GitDiffLineDto(l.OldNo, l.NewNo, l.Kind, l.Text))
            .ToList();
        return WebApi.OkJson(new GitDiffDto(
            false,
            lines,
            lines.Count(l => l.Kind == "add"),
            lines.Count(l => l.Kind == "del")));
    }

    /// <summary>
    /// 冲突块读取：<see cref="GitConflictParser.Parse"/> 切块，块内两侧行（OldNo/NewNo 为 null、
    /// Kind=<c>ctx</c>）原样映射为 <see cref="GitConflictBlockDto"/>；两侧标签（当前分支 / 传入侧引用）
    /// 由 git 命令探测，命令失败一律降级为 null，不影响读取成功；文件已无冲突标记时 <c>Blocks</c> 为空列表。
    /// </summary>
    internal static async Task<ActionResult> ConflictCoreAsync(string? workspaceId, string? repo, string? path)
    {
        var (repoRoot, failure) = await ResolveRepoAsync(workspaceId, repo).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        var requestPath = path?.Trim();
        if (string.IsNullOrEmpty(requestPath))
        {
            return WebApi.FailJson(400, "文件路径不合法");
        }

        if (!GitPathGuard.TryResolveFilePath(repoRoot, requestPath, out var fullPath))
        {
            return WebApi.FailJson(400, "文件路径不合法");
        }

        if (!File.Exists(fullPath))
        {
            return WebApi.FailJson(400, "文件不存在");
        }

        IReadOnlyList<ConflictBlock> blocks;
        try
        {
            blocks = GitConflictParser.Parse(File.ReadAllText(fullPath));
        }
        catch (FormatException)
        {
            return WebApi.FailJson(400, "冲突标记不完整，请用中止合并或手动处理");
        }

        try
        {
            var oursBranch = await ReadCurrentBranchAsync(repoRoot).ConfigureAwait(false);
            var theirsRef = await ReadTheirsRefAsync(repoRoot).ConfigureAwait(false);

            return WebApi.OkJson(new GitConflictDetailDto(
                requestPath,
                oursBranch,
                theirsRef,
                blocks.Select(ToDto).ToList()));
        }
        catch (GitNotFoundException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
    }

    // ---- 核心逻辑：写侧（单测入口）----

    /// <summary>
    /// 勾选式统一提交：<c>status --porcelain</c> → <see cref="GitCommitPlanner.Plan"/> → 逐条执行；
    /// 任一条非 0 即中止并回传该条 stderr。
    /// </summary>
    internal static async Task<ActionResult> CommitCoreAsync(string? payload)
    {
        if (!WebApi.TryReadPayload<GitCommitRequest>(payload, out var request))
        {
            return WebApi.FailJson(400, "请求参数不合法");
        }

        var (repoRoot, failure) = await ResolveRepoAsync(request!.WorkspaceId, request.Repo, write: true).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        // planner 的文案是「提交说明不能为空」，此处给出面向页签的「提交信息」口径
        if (string.IsNullOrWhiteSpace(request.Message))
        {
            return WebApi.FailJson(400, "提交信息不能为空");
        }

        try
        {
            var status = await Runner.RunAsync(repoRoot, new[] { "status", "--porcelain" }, GitTimeout).ConfigureAwait(false);
            if (status.ExitCode != 0)
            {
                return WebApi.FailJson(400, WebApi.L("err.git.statusFailed", TruncateStderr(status.StdErr)));
            }

            var entries = GitStatusParser.Parse(status.StdOut);
            IReadOnlyList<string[]> plan;
            try
            {
                plan = GitCommitPlanner.Plan(entries, request.Paths ?? Array.Empty<string>(), request.Message);
            }
            catch (ArgumentException ex)
            {
                return WebApi.FailJson(400, ex.Message);
            }
            catch (InvalidOperationException)
            {
                return WebApi.FailJson(409, "存在未解决冲突，无法提交");
            }

            foreach (var args in plan)
            {
                var step = await Runner.RunAsync(repoRoot, args, GitTimeout).ConfigureAwait(false);
                if (step.ExitCode != 0)
                {
                    return WebApi.FailJson(400, WebApi.L("err.git.commandFailed", args[0], TruncateStderr(step.StdErr)));
                }
            }

            return WebApi.OkJson(new { committed = true });
        }
        catch (GitNotFoundException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
    }

    /// <summary>推送当前分支。</summary>
    internal static async Task<ActionResult> PushCoreAsync(string? payload)
    {
        if (!WebApi.TryReadPayload<GitRepoRequest>(payload, out var request))
        {
            return WebApi.FailJson(400, "请求参数不合法");
        }

        var (repoRoot, failure) = await ResolveRepoAsync(request!.WorkspaceId, request.Repo, write: true).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        try
        {
            var push = await RunRemoteAsync(repoRoot, new[] { "push" }).ConfigureAwait(false);
            if (push.Result.ExitCode != 0)
            {
                return WebApi.FailJson(400, RemoteFailureText("push", push.Result.StdErr, push.WithCredential));
            }

            return WebApi.OkJson(new { pushed = true });
        }
        catch (GitNotFoundException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
    }

    /// <summary>拉取上游（<c>--no-rebase</c>），成功后回传未解决冲突的文件路径。</summary>
    internal static async Task<ActionResult> PullCoreAsync(string? payload)
    {
        if (!WebApi.TryReadPayload<GitRepoRequest>(payload, out var request))
        {
            return WebApi.FailJson(400, "请求参数不合法");
        }

        var (repoRoot, failure) = await ResolveRepoAsync(request!.WorkspaceId, request.Repo, write: true).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        try
        {
            var pull = await RunRemoteAsync(repoRoot, new[] { "pull", "--no-rebase" }).ConfigureAwait(false);
            if (pull.Result.ExitCode != 0)
            {
                return WebApi.FailJson(400, RemoteFailureText("pull", pull.Result.StdErr, pull.WithCredential));
            }

            // pull 成功也可能带冲突：冲突不是失败，转成列表交给前端引导解决
            var conflicts = new List<string>();
            var status = await Runner.RunAsync(repoRoot, new[] { "status", "--porcelain" }, GitTimeout).ConfigureAwait(false);
            if (status.ExitCode == 0)
            {
                conflicts.AddRange(GitStatusParser.Parse(status.StdOut)
                    .Where(entry => entry.Unmerged)
                    .Select(entry => entry.Path)
                    .Distinct(StringComparer.Ordinal));
            }

            return WebApi.OkJson(new { conflicts });
        }
        catch (GitNotFoundException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
    }

    /// <summary>
    /// 执行需要访问远端的 git 命令（pull / push）：有当前用户已保存的 HTTPS 凭据就注入，
    /// 没有则匿名执行（公开仓库仍可用）。
    /// </summary>
    /// <param name="repoRoot">仓库根目录。</param>
    /// <param name="args">git 子命令与参数。</param>
    /// <returns>执行结果，以及本次是否注入了用户凭据。</returns>
    private static async Task<(GitRunResult Result, bool WithCredential)> RunRemoteAsync(string repoRoot, string[] args)
    {
        var resolver = RemoteCredentials;
        var credential = resolver is null ? null : await resolver(repoRoot).ConfigureAwait(false);
        if (credential is null)
        {
            return (await Runner.RunAsync(repoRoot, args, RemoteTimeout).ConfigureAwait(false), false);
        }

        return (await Runner
            .RunWithCredentialAsync(repoRoot, args, RemoteTimeout, credential.Url, credential.UserName, credential.Secret)
            .ConfigureAwait(false), true);
    }

    /// <summary>
    /// 远端命令失败文案：认证类失败补可操作指引，区分「用户凭据失效」与「没有凭据」。
    /// </summary>
    /// <param name="action">命令名（pull / push）。</param>
    /// <param name="stderr">git 标准错误。</param>
    /// <param name="credentialApplied">本次是否注入了用户级凭据。</param>
    /// <returns>回传前端的文案。</returns>
    private static string RemoteFailureText(string action, string stderr, bool credentialApplied)
    {
        var text = WebApi.L("err.git.commandFailed", action, TruncateStderr(stderr));
        if (!NeedsCredentialHint(stderr))
        {
            return text;
        }

        return text + WebApi.L(credentialApplied
            ? "err.git.credentialHintApplied"
            : "err.git.credentialHintMissing");
    }

    /// <summary>stderr 是否说明「没有可用凭据，只能交互式要用户名」。</summary>
    /// <param name="stderr">git 标准错误。</param>
    /// <returns>需要提示补凭据时为 true。</returns>
    private static bool NeedsCredentialHint(string stderr) =>
        stderr.Contains("could not read Username", StringComparison.OrdinalIgnoreCase)
        || stderr.Contains("could not read Password", StringComparison.OrdinalIgnoreCase)
        || stderr.Contains("terminal prompts disabled", StringComparison.OrdinalIgnoreCase)
        || stderr.Contains("Authentication failed", StringComparison.OrdinalIgnoreCase)
        || stderr.Contains("Access denied", StringComparison.OrdinalIgnoreCase)
        || stderr.Contains("returned error: 401", StringComparison.OrdinalIgnoreCase)
        || stderr.Contains("returned error: 403", StringComparison.OrdinalIgnoreCase);

    /// <summary>
    /// 读 <c>remote.origin.url</c> 并查当前请求用户已保存的 HTTPS 凭据。
    /// </summary>
    /// <remarks>本地路径 / SSH 地址与没存过凭据的仓库返回 null，由调用方退回匿名执行。</remarks>
    /// <param name="repoRoot">仓库根目录。</param>
    /// <returns>远端地址与凭据；匿名可用时为 null。</returns>
    private static async Task<GitRemoteCredential?> ResolveRemoteCredentialAsync(string repoRoot)
    {
        var remote = await Runner
            .RunAsync(repoRoot, new[] { "remote", "get-url", "origin" }, GitTimeout)
            .ConfigureAwait(false);
        if (remote.ExitCode != 0)
        {
            return null;
        }

        var text = remote.StdOut.Trim();
        if (text.Length == 0 || !GitUrl.TryParse(text, out var url) || !url.SupportsCredential)
        {
            return null;
        }

        var saved = await new GitCredentialRepository()
            .GetAsync(WebApi.UserId, url.Scheme, url.Host, url.Port)
            .ConfigureAwait(false);

        return saved is null ? null : new GitRemoteCredential(url, saved.UserName, saved.Secret);
    }

    /// <summary>本地分支列表（当前分支按 <c>%(HEAD)</c> 标记）。</summary>
    internal static async Task<ActionResult> BranchesCoreAsync(string? workspaceId, string? repo)
    {
        var (repoRoot, failure) = await ResolveRepoAsync(workspaceId, repo).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        var (branches, branchFailure) = await LoadBranchesAsync(repoRoot).ConfigureAwait(false);
        return branchFailure ?? WebApi.OkJson(branches);
    }

    /// <summary>切分支：先校验名字符集，再校验分支存在，最后 <c>checkout</c>。</summary>
    internal static async Task<ActionResult> CheckoutCoreAsync(string? payload)
    {
        if (!WebApi.TryReadPayload<GitCheckoutRequest>(payload, out var request))
        {
            return WebApi.FailJson(400, "请求参数不合法");
        }

        var branch = request!.Branch?.Trim();
        if (string.IsNullOrEmpty(branch) || !BranchNamePattern.IsMatch(branch))
        {
            return WebApi.FailJson(400, "分支名不合法");
        }

        var (repoRoot, failure) = await ResolveRepoAsync(request.WorkspaceId, request.Repo, write: true).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        try
        {
            var (branches, branchFailure) = await LoadBranchesAsync(repoRoot).ConfigureAwait(false);
            if (branchFailure is not null)
            {
                return branchFailure;
            }

            if (!branches!.Any(item => string.Equals(item.Name, branch, StringComparison.Ordinal)))
            {
                return WebApi.FailJson(400, WebApi.L("err.git.branchMissing", branch));
            }

            var checkout = await Runner.RunAsync(repoRoot, new[] { "checkout", branch }, GitTimeout).ConfigureAwait(false);
            if (checkout.ExitCode != 0)
            {
                return WebApi.FailJson(400, WebApi.L("err.git.checkoutFailed", TruncateStderr(checkout.StdErr)));
            }

            return WebApi.OkJson(new { ok = true });
        }
        catch (GitNotFoundException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
    }

    /// <summary>
    /// 解决文件中单个冲突块：裁出该块文本交 <see cref="GitConflictParser.Apply"/>（它按 StartLine
    /// 整段替换且要求块数与原文一致），再把结果拼回原文，其余块的标记原样保留。
    /// </summary>
    internal static async Task<ActionResult> ResolveConflictCoreAsync(string? payload)
    {
        if (!WebApi.TryReadPayload<GitConflictResolveRequest>(payload, out var request))
        {
            return WebApi.FailJson(400, "请求参数不合法");
        }

        var (repoRoot, failure) = await ResolveRepoAsync(request!.WorkspaceId, request.Repo, write: true).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        if (!GitPathGuard.TryResolveFilePath(repoRoot, request.Path, out var fullPath))
        {
            return WebApi.FailJson(400, "文件路径不合法");
        }

        if (!File.Exists(fullPath))
        {
            return WebApi.FailJson(400, "文件不存在");
        }

        var side = ParseSide(request.Side);
        if (side is null)
        {
            return WebApi.FailJson(400, "未知的取舍方式");
        }

        string content;
        IReadOnlyList<ConflictBlock> blocks;
        try
        {
            content = File.ReadAllText(fullPath);
            blocks = GitConflictParser.Parse(content);
        }
        catch (FormatException)
        {
            return WebApi.FailJson(400, "冲突标记不完整，请用中止合并或手动处理");
        }

        if (request.BlockIndex < 0 || request.BlockIndex >= blocks.Count)
        {
            return WebApi.FailJson(400, "冲突块序号越界");
        }

        var updated = ResolveSingleBlock(content, blocks[request.BlockIndex], side.Value);
        File.WriteAllText(fullPath, updated);

        var remaining = GitConflictParser.Parse(updated).Count;
        return WebApi.OkJson(new { remaining });
    }

    /// <summary>结束冲突：<c>mark</c> 暂存文件；<c>abort</c> 按 rebase/merge 现场选择中止命令。</summary>
    internal static async Task<ActionResult> FinishConflictCoreAsync(string? payload)
    {
        if (!WebApi.TryReadPayload<GitConflictFinishRequest>(payload, out var request))
        {
            return WebApi.FailJson(400, "请求参数不合法");
        }

        var (repoRoot, failure) = await ResolveRepoAsync(request!.WorkspaceId, request.Repo, write: true).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        string[] args;
        switch (request.Action?.Trim().ToLowerInvariant())
        {
            case "mark":
                if (!GitPathGuard.TryResolveFilePath(repoRoot, request.Path, out _))
                {
                    return WebApi.FailJson(400, "文件路径不合法");
                }

                // git 侧只认仓库相对路径（分隔符归一为 /）
                args = new[] { "add", "--", request.Path!.Trim().Replace('\\', '/') };
                break;

            case "abort":
                var gitDir = Path.Combine(repoRoot, ".git");
                var rebasing = Directory.Exists(Path.Combine(gitDir, "rebase-merge"))
                    || Directory.Exists(Path.Combine(gitDir, "rebase-apply"));
                args = rebasing ? new[] { "rebase", "--abort" } : new[] { "merge", "--abort" };
                break;

            default:
                return WebApi.FailJson(400, "未知操作");
        }

        try
        {
            var result = await Runner.RunAsync(repoRoot, args, GitTimeout).ConfigureAwait(false);
            if (result.ExitCode != 0)
            {
                return WebApi.FailJson(400, WebApi.L("err.git.commandFailed", args[0], TruncateStderr(result.StdErr)));
            }

            return WebApi.OkJson(new { ok = true });
        }
        catch (GitNotFoundException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
    }

    /// <summary>
    /// 生成提交信息：未勾选时取全部变更路径，拼 <c>--stat</c> + 明细 diff（未跟踪走 <c>--no-index</c>）
    /// 为摘要（超 32KB 截断），交 <see cref="MessageGenerator"/>。
    /// </summary>
    internal static async Task<ActionResult> GenerateMessageCoreAsync(string? payload, CancellationToken ct)
    {
        if (!WebApi.TryReadPayload<GitGenerateMessageRequest>(payload, out var request))
        {
            return WebApi.FailJson(400, "请求参数不合法");
        }

        var generator = MessageGenerator;
        if (generator is null)
        {
            return WebApi.FailJson(503, "模型能力未就绪：请先在设置里完成模型配置");
        }

        var (repoRoot, failure) = await ResolveRepoAsync(request!.WorkspaceId, request.Repo).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        try
        {
            var status = await Runner.RunAsync(repoRoot, new[] { "status", "--porcelain" }, GitTimeout).ConfigureAwait(false);
            if (status.ExitCode != 0)
            {
                return WebApi.FailJson(400, WebApi.L("err.git.statusFailed", TruncateStderr(status.StdErr)));
            }

            var entries = GitStatusParser.Parse(status.StdOut);
            var knownPaths = new HashSet<string>(entries.Select(entry => entry.Path), StringComparer.Ordinal);

            var paths = (request.Paths ?? Array.Empty<string>())
                .Where(path => !string.IsNullOrWhiteSpace(path))
                .Select(path => path.Trim())
                .Distinct(StringComparer.Ordinal)
                .ToList();
            if (paths.Count == 0)
            {
                // 未勾选即取全部变更（未跟踪 + 已暂存 + 未暂存 + 冲突）
                paths = entries.Select(entry => entry.Path).Distinct(StringComparer.Ordinal).ToList();
            }

            var unknown = paths.FirstOrDefault(path => !knownPaths.Contains(path));
            if (unknown is not null)
            {
                return WebApi.FailJson(400, WebApi.L("err.git.pathNotInChanges", unknown));
            }

            var summary = await BuildDiffSummaryAsync(repoRoot, paths, entries).ConfigureAwait(false);

            GitCommitMessageResult? generated;
            try
            {
                generated = await generator(summary, request.WorkspaceId!.Trim(), request.Repo, ct).ConfigureAwait(false);
            }
            catch (Exception ex)
            {
                return WebApi.FailJson(502, WebApi.L("err.kb.generateFailed", ex.Message));
            }

            var message = generated?.Message;
            return string.IsNullOrWhiteSpace(message)
                ? WebApi.FailJson(502, "生成失败：模型未返回内容")
                : WebApi.OkJson(new { message });
        }
        catch (GitNotFoundException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
    }

    /// <summary>
    /// 撤销单文件更改：未跟踪删文件；索引新增（X=A）先 <c>restore --staged</c> 再删；
    /// 已跟踪 <c>restore --source=HEAD --staged --worktree</c>。
    /// </summary>
    internal static async Task<ActionResult> UndoCoreAsync(string? payload)
    {
        if (!WebApi.TryReadPayload<GitFileRequest>(payload, out var request))
        {
            return WebApi.FailJson(400, "请求参数不合法");
        }

        var (repoRoot, failure) = await ResolveRepoAsync(request!.WorkspaceId, request.Repo, write: true).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        // 文件路径不做 Trim：文件名可以合法包含首尾空格，修剪后可能命中另一个文件
        var requestPath = request.Path;
        if (!GitPathGuard.TryResolveFilePath(repoRoot, requestPath, out var fullPath))
        {
            return WebApi.FailJson(400, "文件路径不合法");
        }

        // 撤销只支持单个文件：空路径 / 根目录 / 目录路径都拒绝，避免误恢复或递归删除
        if (string.IsNullOrEmpty(requestPath) || requestPath is "." or "./"
            || requestPath.EndsWith('/') || requestPath.EndsWith('\\')
            || Directory.Exists(fullPath))
        {
            return WebApi.FailJson(400, "只能撤销单个文件");
        }

        var gitPath = requestPath.Replace('\\', '/');
        try
        {
            var probe = await Runner.RunAsync(repoRoot, new[] { "status", "--porcelain", "--", gitPath }, GitTimeout).ConfigureAwait(false);
            if (probe.ExitCode != 0)
            {
                return WebApi.FailJson(400, WebApi.L("err.git.statusFailed", TruncateStderr(probe.StdErr)));
            }

            var entries = GitStatusParser.Parse(probe.StdOut);
            if (entries.Count == 0)
            {
                return WebApi.FailJson(400, "该文件已无未提交变更");
            }

            // pathspec 可能匹配目录前缀：只接受精确的单文件条目，避免把整目录一起恢复
            if (entries.Count != 1 || !string.Equals(entries[0].Path, gitPath, StringComparison.Ordinal))
            {
                return WebApi.FailJson(400, "只能撤销单个文件");
            }

            var entry = entries[0];
            if (entry.Unmerged)
            {
                return WebApi.FailJson(400, "存在未解决冲突，请先解决后再撤销");
            }

            // rename/copy 需要同时处理旧路径，当前状态条目只保留新路径，交给命令行更安全
            if (entry.X is 'R' or 'C' || entry.Y is 'R' or 'C')
            {
                return WebApi.FailJson(400, "重命名或复制的撤销请用命令行处理");
            }

            if (entry.Untracked)
            {
                if (File.Exists(fullPath))
                {
                    File.Delete(fullPath);
                }

                return WebApi.OkJson(new { ok = true });
            }

            if (entry.X == 'A')
            {
                var restore = await Runner.RunAsync(repoRoot, new[] { "restore", "--staged", "--", gitPath }, GitTimeout).ConfigureAwait(false);
                if (restore.ExitCode != 0)
                {
                    return WebApi.FailJson(400, WebApi.L("err.git.restoreFailed", TruncateStderr(restore.StdErr)));
                }

                if (File.Exists(fullPath))
                {
                    File.Delete(fullPath);
                }

                return WebApi.OkJson(new { ok = true });
            }

            var reset = await Runner.RunAsync(
                repoRoot,
                new[] { "restore", "--source=HEAD", "--staged", "--worktree", "--", gitPath },
                GitTimeout).ConfigureAwait(false);
            return reset.ExitCode != 0
                ? WebApi.FailJson(400, WebApi.L("err.git.restoreFailed", TruncateStderr(reset.StdErr)))
                : WebApi.OkJson(new { ok = true });
        }
        catch (GitNotFoundException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            return WebApi.FailJson(400, WebApi.L("err.file.deleteFailed", ex.Message));
        }
    }

    /// <summary>忽略单文件：已跟踪先 <c>git rm --cached -f</c>（保留工作区文件），再追加 .gitignore 规则。</summary>
    internal static async Task<ActionResult> IgnoreCoreAsync(string? payload)
    {
        if (!WebApi.TryReadPayload<GitFileRequest>(payload, out var request))
        {
            return WebApi.FailJson(400, "请求参数不合法");
        }

        var (repoRoot, failure) = await ResolveRepoAsync(request!.WorkspaceId, request.Repo, write: true).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        // 文件路径不做 Trim：文件名可以合法包含首尾空格，修剪后可能命中另一个文件
        var requestPath = request.Path;
        if (!GitPathGuard.TryResolveFilePath(repoRoot, requestPath, out var fullPath))
        {
            return WebApi.FailJson(400, "文件路径不合法");
        }

        if (string.IsNullOrEmpty(requestPath) || requestPath is "." or "./")
        {
            return WebApi.FailJson(400, "文件路径不合法");
        }

        var gitPath = requestPath.Replace('\\', '/');
        if (string.Equals(gitPath.TrimEnd('/'), ".gitignore", StringComparison.OrdinalIgnoreCase))
        {
            return WebApi.FailJson(400, "不能忽略 .gitignore 本身");
        }

        // .gitignore 是逐行规则文件：控制字符会注入额外规则，通配字符会误伤其它文件；
        // 行尾空格会被 git 忽略，无法用当前简单规则准确表达
        if (gitPath.IndexOfAny(new[] { '\n', '\r', '*', '?', '[' }) >= 0 || gitPath.EndsWith(' '))
        {
            return WebApi.FailJson(400, "文件路径包含不支持忽略的字符");
        }

        // 目录条目只写规则，不执行 rm --cached，避免整目录被移出索引
        var isDirectoryEntry = gitPath.EndsWith('/') || Directory.Exists(fullPath);
        try
        {
            var wasTracked = false;
            if (!isDirectoryEntry)
            {
                var probe = await Runner.RunAsync(repoRoot, new[] { "status", "--porcelain", "--", gitPath }, GitTimeout).ConfigureAwait(false);
                if (probe.ExitCode != 0)
                {
                    return WebApi.FailJson(400, WebApi.L("err.git.statusFailed", TruncateStderr(probe.StdErr)));
                }

                foreach (var entry in GitStatusParser.Parse(probe.StdOut))
                {
                    if (entry.Unmerged)
                    {
                        return WebApi.FailJson(400, "存在未解决冲突，请先解决后再忽略");
                    }

                    if (entry.X is 'R' or 'C' || entry.Y is 'R' or 'C')
                    {
                        return WebApi.FailJson(400, "重命名或复制的忽略请用命令行处理");
                    }
                }

                var lsFiles = await Runner.RunAsync(repoRoot, new[] { "ls-files", "--error-unmatch", "--", gitPath }, GitTimeout).ConfigureAwait(false);
                if (lsFiles.ExitCode is not (0 or 1))
                {
                    return WebApi.FailJson(400, WebApi.L("err.git.lsFilesFailed", TruncateStderr(lsFiles.StdErr)));
                }

                wasTracked = lsFiles.ExitCode == 0;
                if (wasTracked)
                {
                    // -f 只覆盖「索引与工作区都有改动」的保护，配合 --cached 不会删本地文件
                    var remove = await Runner.RunAsync(repoRoot, new[] { "rm", "--cached", "-f", "--", gitPath }, GitTimeout).ConfigureAwait(false);
                    if (remove.ExitCode != 0)
                    {
                        return WebApi.FailJson(400, WebApi.L("err.git.rmCachedFailed", TruncateStderr(remove.StdErr)));
                    }
                }
            }

            var rule = "/" + gitPath.TrimStart('/');
            var appended = GitIgnoreRule.Append(Path.Combine(repoRoot, ".gitignore"), rule);
            return WebApi.OkJson(new { ok = true, wasTracked, appended });
        }
        catch (GitNotFoundException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            return WebApi.FailJson(400, WebApi.L("err.git.writeGitignoreFailed", ex.Message));
        }
    }

    /// <summary>单文件提交历史：<c>git log --follow --max-count=50</c>，字段用 US/RS 分隔。</summary>
    internal static async Task<ActionResult> LogCoreAsync(string? workspaceId, string? repo, string? path)
    {
        var (repoRoot, failure) = await ResolveRepoAsync(workspaceId, repo).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        // 文件路径不做 Trim：文件名可以合法包含首尾空格，修剪后可能命中另一个文件
        var requestPath = path;
        if (!GitPathGuard.TryResolveFilePath(repoRoot, requestPath, out var fullPath))
        {
            return WebApi.FailJson(400, "文件路径不合法");
        }

        // 历史只支持单文件：根目录 / 目录路径一律拒绝
        if (string.IsNullOrEmpty(requestPath) || requestPath is "." or "./"
            || requestPath.EndsWith('/') || requestPath.EndsWith('\\')
            || Directory.Exists(fullPath))
        {
            return WebApi.FailJson(400, "只能查看单文件历史");
        }

        var gitPath = requestPath.Replace('\\', '/');
        try
        {
            var log = await Runner.RunAsync(
                repoRoot,
                new[] { "log", "--follow", "--max-count=50", "--pretty=format:%H%x1f%h%x1f%an%x1f%aI%x1f%s%x1e", "--", gitPath },
                GitTimeout).ConfigureAwait(false);
            if (log.ExitCode != 0)
            {
                return WebApi.FailJson(400, WebApi.L("err.git.logFailed", TruncateStderr(log.StdErr)));
            }

            var commits = GitLogParser.Parse(log.StdOut)
                .Select(entry => new GitCommitDto(entry.Hash, entry.ShortHash, entry.Author, entry.Date, entry.Subject, entry.Refs, entry.Parents, entry.Body))
                .ToList();
            return WebApi.OkJson(commits);
        }
        catch (GitNotFoundException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
    }

    /// <summary>仓库级分页历史：<c>git log --skip/--max-count</c>，另取过滤后总数；不一次全量拉取。</summary>
    internal static async Task<ActionResult> LogRepoCoreAsync(string? workspaceId, string? repo, int skip, int limit, string? query)
    {
        var (repoRoot, failure) = await ResolveRepoAsync(workspaceId, repo).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        var safeSkip = Math.Max(0, skip);
        var safeLimit = Math.Clamp(limit <= 0 ? 30 : limit, 1, 100);
        var keyword = (query ?? string.Empty).Trim();

        // 提交信息过滤：字面量（-F）、忽略大小写（-i），避免用户输入被当成正则
        var filterArgs = new List<string>();
        if (keyword.Length > 0)
        {
            filterArgs.Add($"--grep={keyword}");
            filterArgs.Add("-F");
            filterArgs.Add("-i");
        }

        int total;
        try
        {
            var countArgs = new List<string> { "log" };
            countArgs.AddRange(filterArgs);
            countArgs.Add("--pretty=format:%H");
            var count = await Runner.RunAsync(repoRoot, countArgs, GitTimeout).ConfigureAwait(false);
            total = count.ExitCode == 0
                ? count.StdOut.Split('\n', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries).Length
                : 0;
        }
        catch (GitNotFoundException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }

        try
        {
            var logArgs = new List<string>
            {
                "log",
                $"--skip={safeSkip}",
                $"--max-count={safeLimit}",
            };
            logArgs.AddRange(filterArgs);
            logArgs.Add("--pretty=format:%H%x1f%h%x1f%an%x1f%aI%x1f%s%x1f%D%x1f%P%x1f%b%x1e");
            var log = await Runner.RunAsync(repoRoot, logArgs, GitTimeout).ConfigureAwait(false);
            if (log.ExitCode != 0)
            {
                // 空仓库：分支还没有任何提交，按空页处理而不是报错
                if (log.StdErr.Contains("does not have any commits", StringComparison.Ordinal))
                {
                    return WebApi.OkJson(new GitCommitLogPageDto(Array.Empty<GitCommitDto>(), 0));
                }

                return WebApi.FailJson(400, WebApi.L("err.git.logFailed", TruncateStderr(log.StdErr)));
            }

            var commits = GitLogParser.Parse(log.StdOut)
                .Select(entry => new GitCommitDto(entry.Hash, entry.ShortHash, entry.Author, entry.Date, entry.Subject, entry.Refs, entry.Parents, entry.Body))
                .ToList();
            return WebApi.OkJson(new GitCommitLogPageDto(commits, total));
        }
        catch (GitNotFoundException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
    }

    /// <summary>单次提交文件清单：name-status 取状态 / 路径，numstat 取增删行数，按最终路径合并。</summary>
    internal static async Task<ActionResult> CommitFilesCoreAsync(string? workspaceId, string? repo, string? hash)
    {
        var (repoRoot, failure) = await ResolveRepoAsync(workspaceId, repo).ConfigureAwait(false);
        if (failure is not null)
        {
            return failure;
        }

        var commitHash = hash?.Trim()!;
        if (!IsSafeCommitRef(commitHash))
        {
            return WebApi.FailJson(400, "提交号不合法");
        }

        IReadOnlyDictionary<string, (string Status, string Path)> statusByPath;
        IReadOnlyDictionary<string, (int Added, int Removed)> statByPath;
        try
        {
            var status = await Runner.RunAsync(
                repoRoot,
                new[] { "diff-tree", "--no-commit-id", "--name-status", "-r", "-M", commitHash },
                GitTimeout).ConfigureAwait(false);
            if (status.ExitCode != 0)
            {
                return WebApi.FailJson(400, WebApi.L("err.git.logFailed", TruncateStderr(status.StdErr)));
            }

            statusByPath = ParseNameStatus(status.StdOut);

            var numstat = await Runner.RunAsync(
                repoRoot,
                new[] { "diff-tree", "--no-commit-id", "--numstat", "-r", "-M", commitHash },
                GitTimeout).ConfigureAwait(false);
            if (numstat.ExitCode != 0)
            {
                return WebApi.FailJson(400, WebApi.L("err.git.logFailed", TruncateStderr(numstat.StdErr)));
            }

            statByPath = ParseNumstat(numstat.StdOut);
        }
        catch (GitNotFoundException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }

        var files = statusByPath
            .Select(entry =>
            {
                var (added, removed) = statByPath.TryGetValue(entry.Key, out var stat) ? stat : (0, 0);
                return new GitCommitFileDto(
                    entry.Value.Path,
                    Path.GetExtension(entry.Value.Path),
                    entry.Value.Status,
                    added,
                    removed);
            })
            .ToList();
        return WebApi.OkJson(files);
    }

    /// <summary>解析 <c>--name-status</c>：A/M/D 两列，R/C 三列（old→new）；键取最终路径。</summary>
    private static IReadOnlyDictionary<string, (string Status, string Path)> ParseNameStatus(string output)
    {
        var map = new Dictionary<string, (string Status, string Path)>(StringComparer.Ordinal);
        if (string.IsNullOrWhiteSpace(output))
        {
            return map;
        }

        foreach (var raw in output.Split('\n', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries))
        {
            var cols = raw.Split('\t', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries);
            if (cols.Length < 2)
            {
                continue;
            }

            var status = cols[0];
            var path = cols.Length >= 3 ? cols[^1] : cols[1];
            map[path] = (status, path);
        }

        return map;
    }

    /// <summary>解析 <c>--numstat</c>：增删行；二进制 `- -` 记 0/0；rename 行为新路径。</summary>
    private static IReadOnlyDictionary<string, (int Added, int Removed)> ParseNumstat(string output)
    {
        var map = new Dictionary<string, (int Added, int Removed)>(StringComparer.Ordinal);
        if (string.IsNullOrWhiteSpace(output))
        {
            return map;
        }

        foreach (var raw in output.Split('\n', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries))
        {
            var cols = raw.Split('\t', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries);
            if (cols.Length < 3)
            {
                continue;
            }

            var path = cols[^1];
            var added = cols[0] is "-" ? 0 : int.TryParse(cols[0], out var a) ? a : 0;
            var removed = cols[1] is "-" ? 0 : int.TryParse(cols[1], out var r) ? r : 0;
            map[path] = (added, removed);
        }

        return map;
    }

    /// <summary>提交号 / ref 白名单：十六进制短号、完整号或 HEAD~2 这类后缀，拒绝 shell 元字符。</summary>
    private static bool IsSafeCommitRef(string? commitRef)
    {
        if (string.IsNullOrWhiteSpace(commitRef) || commitRef.Length > 48)
        {
            return false;
        }

        foreach (var ch in commitRef)
        {
            if (!char.IsAsciiLetterOrDigit(ch) && ch is not ('^' or '~' or '/' or '_' or '-' or '.'))
            {
                return false;
            }
        }

        return true;
    }

    // ---- 内部工具 ----

    /// <summary>
    /// 解析工作区根并定位仓库根：任一环失败回对应失败壳。
    /// </summary>
    private static async Task<(string RepoRoot, ActionResult? Failure)> ResolveRepoAsync(string? workspaceId, string? repo, bool write = false)
    {
        var (root, failure) = await ResolveRootAsync(workspaceId).ConfigureAwait(false);
        if (failure is not null)
        {
            return (string.Empty, failure);
        }

        if (write && WorkspaceWriteGuard is { } guard)
        {
            var denied = await guard(workspaceId!.Trim()).ConfigureAwait(false);
            if (denied is not null)
            {
                return (string.Empty, denied);
            }
        }

        return GitPathGuard.TryResolveRepo(root, repo, out var repoRoot)
            ? (repoRoot, null)
            : (string.Empty, WebApi.FailJson(400, "仓库路径不合法或不存在"));
    }

    /// <summary>当前分支名；detached HEAD（空输出）或命令失败时为 null。</summary>
    private static async Task<string?> ReadCurrentBranchAsync(string repoRoot)
    {
        var result = await Runner.RunAsync(repoRoot, new[] { "branch", "--show-current" }, GitTimeout).ConfigureAwait(false);
        return result.ExitCode == 0 && !string.IsNullOrWhiteSpace(result.StdOut)
            ? result.StdOut.Trim()
            : null;
    }

    /// <summary>
    /// 传入侧引用名：先 <c>MERGE_HEAD</c>（合并现场），再 <c>REBASE_HEAD</c>（变基现场），
    /// 取首个非 0 且非空白的 <c>name-rev --name-only</c> 输出；都不可用为 null。
    /// </summary>
    private static async Task<string?> ReadTheirsRefAsync(string repoRoot)
    {
        foreach (var reference in new[] { "MERGE_HEAD", "REBASE_HEAD" })
        {
            var result = await Runner.RunAsync(repoRoot, new[] { "name-rev", "--name-only", reference }, GitTimeout).ConfigureAwait(false);
            if (result.ExitCode == 0 && !string.IsNullOrWhiteSpace(result.StdOut))
            {
                return result.StdOut.Trim();
            }
        }

        return null;
    }

    /// <summary>冲突块 → DTO（两侧行按 <see cref="ConflictBlock"/> 的顺序原样映射）。</summary>
    private static GitConflictBlockDto ToDto(ConflictBlock block)
        => new(block.StartLine, block.Ours.Select(ToDto).ToList(), block.Theirs.Select(ToDto).ToList());

    /// <summary>冲突块内单行 → 双行号 DTO（冲突行 OldNo/NewNo 为 null、Kind=<c>ctx</c>）。</summary>
    private static GitDiffLineDto ToDto(DiffLine line) => new(line.OldNo, line.NewNo, line.Kind, line.Text);

    /// <summary>执行分支列表命令并解析；命令失败转 400。</summary>
    private static async Task<(List<GitBranchDto>? Branches, ActionResult? Failure)> LoadBranchesAsync(string repoRoot)
    {
        GitRunResult result;
        try
        {
            result = await Runner.RunAsync(repoRoot, BranchListArgs, GitTimeout).ConfigureAwait(false);
        }
        catch (GitNotFoundException ex)
        {
            return (null, WebApi.FailJson(503, ex.Message));
        }

        return result.ExitCode != 0
            ? (null, WebApi.FailJson(400, WebApi.L("err.git.branchFailed", TruncateStderr(result.StdErr))))
            : (ParseBranches(result.StdOut), null);
    }

    /// <summary>
    /// 解析 <c>branch --format</c> 的 <c>shortName\t*</c> 输出；无短名的行（detached HEAD）跳过。
    /// </summary>
    private static List<GitBranchDto> ParseBranches(string? output)
    {
        var branches = new List<GitBranchDto>();
        if (string.IsNullOrWhiteSpace(output))
        {
            return branches;
        }

        foreach (var rawLine in output.Split('\n'))
        {
            var line = rawLine.TrimEnd('\r');
            var tab = line.IndexOf('\t');
            if (tab < 0)
            {
                continue;
            }

            var name = line[..tab].Trim();
            if (name.Length == 0)
            {
                continue;
            }

            branches.Add(new GitBranchDto(name, line[(tab + 1)..].Trim() == "*"));
        }

        return branches;
    }

    /// <summary>取舍方式文案 → <see cref="ConflictSide"/>；未知返回 null。</summary>
    private static ConflictSide? ParseSide(string? side) => side?.Trim().ToLowerInvariant() switch
    {
        "ours" => ConflictSide.Ours,
        "theirs" => ConflictSide.Theirs,
        "both" => ConflictSide.Both,
        _ => null,
    };

    /// <summary>
    /// 只解决一个冲突块：裁出该块文本（含起止标记）交 <see cref="GitConflictParser.Apply"/> 整段替换，
    /// 再把结果拼回原文——未处理的块标记保持原样。
    /// </summary>
    private static string ResolveSingleBlock(string content, ConflictBlock block, ConflictSide side)
    {
        var lines = content.Split('\n');
        var startIndex = block.StartLine - 1;
        var endIndex = FindBlockEndIndex(lines, startIndex);
        if (endIndex < 0)
        {
            throw new FormatException("冲突标记不完整：缺少结束标记 >>>>>>>。");
        }

        var segment = string.Join('\n', lines[startIndex..(endIndex + 1)]);
        var segmentBlocks = GitConflictParser.Parse(segment);
        var replaced = GitConflictParser.Apply(segment, segmentBlocks, new[] { side });

        return string.Join('\n', lines[..startIndex].Concat(replaced.Split('\n')).Concat(lines[(endIndex + 1)..]));
    }

    /// <summary>从块起始行向下找结束标记行（7 个 <c>&gt;</c>，其后可为行尾或空格 + 标签）。</summary>
    private static int FindBlockEndIndex(string[] lines, int startIndex)
    {
        for (var i = startIndex + 1; i < lines.Length; i++)
        {
            var line = lines[i].TrimEnd('\r');
            if (line.Length >= 7
                && line.AsSpan(0, 7).SequenceEqual(">>>>>>>")
                && (line.Length == 7 || line[7] == ' '))
            {
                return i;
            }
        }

        return -1;
    }

    /// <summary>
    /// 拼生成提交信息用的 diff 摘要：<c>git diff HEAD</c> 的 <c>--stat</c> + 明细（同时覆盖已暂存与未暂存改动，
    /// 均限 paths），未跟踪文件不在 diff 视野内，逐个走 <c>--no-index</c>（0/1 都算成功）；总量超 32KB 截断并标注。
    /// </summary>
    private static async Task<string> BuildDiffSummaryAsync(
        string repoRoot,
        IReadOnlyList<string> paths,
        IReadOnlyList<GitStatusEntry> entries)
    {
        var builder = new StringBuilder();
        var pathArgs = paths as string[] ?? paths.ToArray();

        // 单次调用，路径参数整批展开；非 0 直接忽略该段。
        // 用 HEAD 而非默认索引比较：git diff 只含工作区↔索引，会漏掉已 git add 的暂存改动。
        var stat = await Runner.RunAsync(repoRoot, new[] { "diff", "--stat", "HEAD", "--" }.Concat(pathArgs).ToArray(), GitTimeout).ConfigureAwait(false);
        if (stat.ExitCode == 0)
        {
            AppendSection(builder, stat.StdOut);
        }

        var detail = await Runner.RunAsync(repoRoot, new[] { "diff", "HEAD", "--" }.Concat(pathArgs).ToArray(), GitTimeout).ConfigureAwait(false);
        if (detail.ExitCode == 0)
        {
            AppendSection(builder, detail.StdOut);
        }

        // 未跟踪文件不在 diff 视野内，需以空设备为基准做 --no-index
        var nullDevice = RuntimeInformation.IsOSPlatform(OSPlatform.Windows) ? "NUL" : "/dev/null";
        var untracked = new HashSet<string>(
            entries.Where(entry => entry.Untracked).Select(entry => entry.Path),
            StringComparer.Ordinal);
        foreach (var path in pathArgs.Where(untracked.Contains))
        {
            if (!GitPathGuard.TryResolveFilePath(repoRoot, path, out var fullPath))
            {
                continue;
            }

            var noIndex = await Runner.RunAsync(repoRoot, new[] { "diff", "--no-index", "--", nullDevice, fullPath }, GitTimeout).ConfigureAwait(false);
            if (noIndex.ExitCode <= 1)
            {
                AppendSection(builder, noIndex.StdOut);
            }
        }

        var summary = builder.ToString();
        return summary.Length <= DiffSummaryLimit
            ? summary
            : summary[..DiffSummaryLimit] + "\n...(diff 已截断)";
    }

    /// <summary>追加一段 diff 文本（空段跳过，段间以换行分隔）。</summary>
    private static void AppendSection(StringBuilder builder, string? text)
    {
        if (string.IsNullOrWhiteSpace(text))
        {
            return;
        }

        if (builder.Length > 0)
        {
            builder.Append('\n');
        }

        builder.Append(text.TrimEnd('\r', '\n')).Append('\n');
    }

    /// <summary>stderr 单行化并截断到 <see cref="StderrLimit"/>，供失败文案回传。</summary>
    private static string TruncateStderr(string? stderr)
    {
        var text = (stderr ?? string.Empty).Trim();
        if (text.Length == 0)
        {
            return "（无错误输出）";
        }

        return text.Length <= StderrLimit ? text : text[..StderrLimit] + "…";
    }

    /// <summary>
    /// 解析工作区根：空 workspaceId 回 400，无根路径回 404，成功回根绝对路径。
    /// </summary>
    private static async Task<(string? Root, ActionResult? Failure)> ResolveRootAsync(string? workspaceId)
    {
        if (string.IsNullOrWhiteSpace(workspaceId))
        {
            return (null, WebApi.FailJson(400, "workspaceId 不能为空"));
        }

        var root = await WorkspaceRootResolver(workspaceId.Trim()).ConfigureAwait(false);
        if (string.IsNullOrWhiteSpace(root))
        {
            return (null, WebApi.FailJson(404, "未找到工作区"));
        }

        return (root, null);
    }

    /// <summary>
    /// 默认工作区根解析：请求作用域里的 <c>IWorkspaceManager</c> 取 <c>RootPath</c>。
    /// </summary>
    private static async Task<string?> ResolveWorkspaceRootAsync(string workspaceId)
    {
        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var workspace = await scope.GetRequiredService<IWorkspaceManager>()
            .GetWorkspaceAsync(workspaceId)
            .ConfigureAwait(false);
        return string.IsNullOrWhiteSpace(workspace?.RootPath) ? null : workspace.RootPath;
    }

    /// <summary>
    /// 默认写权限守卫：委托 <see cref="WebWorkspaceWriteGuard.EnsureWritableAsync(string)"/>。
    /// </summary>
    private static Task<ActionResult?> DefaultEnsureWritableAsync(string workspaceId)
        => WebWorkspaceWriteGuard.EnsureWritableAsync(workspaceId);

    /// <summary>
    /// 默认提交信息生成：在请求作用域里取统一辅助模型执行器，构造 <see cref="GitCommitMessageGenerator"/> 调模型；
    /// 用量由执行器按用途写入项目辅助调用用量。
    /// 作用域或模型任一侧不可用（无请求上下文、未配置模型/供应商）都回 <c>null</c>，
    /// 由 <see cref="GenerateMessageAsync"/> 转 503/502，不向上抛。
    /// </summary>
    /// <param name="diffSummary">diff 摘要（已截断）。</param>
    /// <param name="workspaceId">工作区（项目）标识；用量归属对象。</param>
    /// <param name="repo">仓库相对工作区根的路径；仅作记录。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>提交信息与用量；宿主未就绪或模型未配置时返回 <c>null</c>。</returns>
    private static async Task<GitCommitMessageResult?> DefaultGenerateMessageAsync(
        string diffSummary, string workspaceId, string? repo, CancellationToken ct)
    {
        try
        {
            var userId = WebApi.UserId;
            await using var scope = WebApi.Runtime.CreateRequestScope(userId);
            var invoker = scope.GetService(typeof(IAuxChatInvoker)) as IAuxChatInvoker;
            if (invoker is null)
            {
                return null;
            }

            return await new GitCommitMessageGenerator(
                    invoker,
                    new AuxAttribution(UserId: userId, WorkspaceId: workspaceId, Repo: repo))
                .GenerateAsync(diffSummary, ct)
                .ConfigureAwait(false);
        }
        catch (Exception)
        {
            // 宿主未就绪（无运行时/请求上下文）不得炸到路由层：回 null，由上层转 503/502
            return null;
        }
    }

    /// <summary>
    /// 汇总单仓库摘要：状态计数/分支/上游领先落后；单条命令失败该字段留默认。
    /// </summary>
    private static async Task<GitRepoDto> BuildRepoAsync(string relative, string repoRoot)
    {
        var changeCount = 0;
        var conflictCount = 0;
        var status = await Runner.RunAsync(repoRoot, new[] { "status", "--porcelain" }, GitTimeout).ConfigureAwait(false);
        if (status.ExitCode == 0)
        {
            var entries = GitStatusParser.Parse(status.StdOut);
            changeCount = entries.Count;
            conflictCount = entries.Count(e => e.Unmerged);
        }

        // detached HEAD 时输出为空
        var branch = await ReadCurrentBranchAsync(repoRoot).ConfigureAwait(false);

        int? ahead = null;
        int? behind = null;
        var hasUpstream = false;
        var revList = await Runner.RunAsync(repoRoot, new[] { "rev-list", "--left-right", "--count", "@{u}...HEAD" }, GitTimeout).ConfigureAwait(false);
        if (revList.ExitCode == 0 && TryParseLeftRightCount(revList.StdOut, out var left, out var right))
        {
            // left=upstream 侧=behind，right=HEAD 侧=ahead
            hasUpstream = true;
            behind = left;
            ahead = right;
        }

        return new GitRepoDto(relative, branch, ahead, behind, hasUpstream, changeCount, conflictCount);
    }

    /// <summary>
    /// 解析 <c>rev-list --left-right --count</c> 的 <c>a\tb</c> 输出。
    /// </summary>
    private static bool TryParseLeftRightCount(string? output, out int left, out int right)
    {
        left = 0;
        right = 0;
        if (string.IsNullOrWhiteSpace(output))
        {
            return false;
        }

        var parts = output.Trim().Split('\t');
        return parts.Length == 2
            && int.TryParse(parts[0], out left)
            && int.TryParse(parts[1], out right);
    }

    /// <summary>
    /// <see cref="GitStatusEntry"/> → <see cref="GitFileEntryDto"/>：
    /// 未跟踪取 <c>U</c>、冲突取 XY 双字母且其余标记置 false，其余取 XY 非空格字符拼接。
    /// </summary>
    private static GitFileEntryDto ToDto(GitStatusEntry entry)
    {
        if (entry.Unmerged)
        {
            return new GitFileEntryDto(entry.Path, $"{entry.X}{entry.Y}", false, false, false, true, false);
        }

        if (entry.Untracked)
        {
            return new GitFileEntryDto(entry.Path, "U", false, false, true, false, false);
        }

        var state = (entry.X == ' ' ? string.Empty : entry.X.ToString())
            + (entry.Y == ' ' ? string.Empty : entry.Y.ToString());
        return new GitFileEntryDto(entry.Path, state, entry.Staged, entry.Unstaged, false, false, entry.Partial);
    }
}

/// <summary>仓库远端地址与当前用户的 HTTPS 凭据（一次性使用，不落盘）。</summary>
/// <param name="Url">远端地址解析结果。</param>
/// <param name="UserName">用户名。</param>
/// <param name="Secret">密码 / 访问令牌。</param>
internal sealed record GitRemoteCredential(GitUrlInfo Url, string UserName, string Secret);
