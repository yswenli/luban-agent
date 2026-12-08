/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Services.Git
*文件名： WorkspaceGitService
*描述：Git 管理页签读侧服务（仓库列表/状态四分区/diff 标注，路径防逃逸 + 内部可测钩子）
*
*****************************************************************************/

using System.Runtime.InteropServices;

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

    /// <summary>
    /// git 命令执行器。<b>仅测试用</b>替换为假对象，不做公共抽象。
    /// </summary>
    internal static IGitRunner Runner { get; set; } = new GitRunner();

    /// <summary>
    /// 工作区根路径解析委托（入参为已 Trim 的 workspaceId，返回根绝对路径，无根返回 null）。
    /// <b>仅测试用</b>替换；默认走 <c>WebApi.Runtime</c> 请求作用域里的 <c>IWorkspaceManager</c>。
    /// </summary>
    internal static Func<string, Task<string?>> WorkspaceRootResolver { get; set; } = ResolveWorkspaceRootAsync;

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
    public static Task<ActionResult> DiffAsync(string? workspaceId, string? repo, string? path, bool staged)
        => WebApi.RunGuardedAsync(() => DiffCoreAsync(workspaceId, repo, path, staged));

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
    internal static async Task<ActionResult> DiffCoreAsync(string? workspaceId, string? repo, string? path, bool staged)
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

        try
        {
            // 未跟踪探测：首条 ?? 才按未跟踪处理（rename 等形态不会误判）
            var probe = await Runner.RunAsync(repoRoot, new[] { "status", "--porcelain", "--", requestPath! }, GitTimeout).ConfigureAwait(false);
            var untracked = probe.ExitCode == 0
                && GitStatusParser.Parse(probe.StdOut) is { Count: > 0 } probed
                && probed[0].Untracked;

            string stdout;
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
                var args = staged
                    ? new[] { "diff", "--cached", "--", requestPath! }
                    : new[] { "diff", "--", requestPath! };
                var diff = await Runner.RunAsync(repoRoot, args, GitTimeout).ConfigureAwait(false);
                if (diff.ExitCode > 1)
                {
                    return WebApi.FailJson(500, "git diff 执行失败");
                }

                stdout = diff.StdOut;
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
        catch (GitNotFoundException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
    }

    // ---- 内部工具 ----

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

        string? branch = null;
        var branchResult = await Runner.RunAsync(repoRoot, new[] { "branch", "--show-current" }, GitTimeout).ConfigureAwait(false);
        if (branchResult.ExitCode == 0)
        {
            // detached HEAD 时输出为空
            var name = branchResult.StdOut.Trim();
            branch = name.Length == 0 ? null : name;
        }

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
