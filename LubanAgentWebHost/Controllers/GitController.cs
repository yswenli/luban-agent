/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：GitController
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：工作区 git 管理接口
*
*****************************************************************************/

using LubanAgentWebHost.Services.Git;

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// 工作区 git 管理接口（仓库 / 状态 / diff / 分支 / 提交 / 推送 / 拉取 / 切换 / 冲突 / 生成提交信息）。
/// </summary>
/// <remarks>
/// 只做路由与参数透传，业务在 <see cref="WorkspaceGitService"/>（守卫、payload 解析与错误壳都在那里）。
/// </remarks>
public sealed class GitController : Controller
{
    /// <summary>列出工作区内全部仓库摘要。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <returns>仓库列表及其变更计数、当前分支、上游领先/落后数。</returns>
    [HttpGet]
    public Task<ActionResult> Repos(string? workspaceId)
        => WorkspaceGitService.ReposAsync(workspaceId);

    /// <summary>读取单仓库状态（按 Staged / Unstaged / Untracked / Conflicts 四分区）。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="repo">仓库相对工作区根的路径（根仓库为 <c>.</c>）。</param>
    /// <returns>四分区的文件条目列表。</returns>
    [HttpGet]
    public Task<ActionResult> Status(string? workspaceId, string? repo)
        => WorkspaceGitService.StatusAsync(workspaceId, repo);

    /// <summary>读取单文件 diff（未跟踪文件自动转 <c>diff --no-index</c>）。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="repo">仓库相对工作区根的路径。</param>
    /// <param name="path">仓库内文件相对路径。</param>
    /// <param name="staged">是否取暂存区 diff：<c>1</c>/<c>true</c>（忽略大小写）为暂存区，其余（含缺省）为工作区。</param>
    /// <param name="base">比较基准：<c>head</c> 与最后一次提交比较，其余值等同不传。</param>
    /// <returns>带行号的 diff 行与增删计数；二进制文件只回标记。</returns>
    [HttpGet]
    public Task<ActionResult> Diff(string? workspaceId, string? repo, string? path, string? staged, string? @base)
        => WorkspaceGitService.DiffAsync(workspaceId, repo, path, WorkspaceGitService.ParseStagedFlag(staged), @base);

    /// <summary>读取单文件提交历史（最近 50 条）。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="repo">仓库相对工作区根的路径。</param>
    /// <param name="path">仓库内文件相对路径。</param>
    /// <returns>提交号、作者、时间与标题列表。</returns>
    [HttpGet]
    public Task<ActionResult> Log(string? workspaceId, string? repo, string? path)
        => WorkspaceGitService.LogAsync(workspaceId, repo, path);

    /// <summary>读取仓库级提交历史（分页，新→旧）。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="repo">仓库相对工作区根的路径。</param>
    /// <param name="skip">跳过条数（上一批已加载条数）。</param>
    /// <param name="limit">本页条数，缺省 30。</param>
    /// <param name="query">按提交信息大小写不敏感的字面量过滤（git log --grep -F -i）。</param>
    /// <returns>当前页提交与历史总数。</returns>
    [HttpGet]
    public Task<ActionResult> LogRepo(string? workspaceId, string? repo, string? skip, string? limit, string? query)
        => WorkspaceGitService.LogRepoAsync(workspaceId, repo, ParseCount(skip), ParseCount(limit, 30), query);

    /// <summary>读取单次提交的文件变更清单（状态 / 路径 / 增删行）。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="repo">仓库相对工作区根的路径。</param>
    /// <param name="hash">完整或短提交号。</param>
    /// <returns>变更文件条目列表。</returns>
    [HttpGet]
    public Task<ActionResult> CommitFiles(string? workspaceId, string? repo, string? hash)
        => WorkspaceGitService.CommitFilesAsync(workspaceId, repo, hash);

    /// <summary>列出本地分支及当前分支。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="repo">仓库相对工作区根的路径。</param>
    /// <returns>分支名与当前分支标记。</returns>
    [HttpGet]
    public Task<ActionResult> Branches(string? workspaceId, string? repo)
        => WorkspaceGitService.BranchesAsync(workspaceId, repo);

    /// <summary>读取单文件冲突块（两侧行 + 两侧标签），供冲突解决视图按块左右对比。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="repo">仓库相对工作区根的路径。</param>
    /// <param name="path">含冲突标记的文件相对路径。</param>
    /// <returns>冲突块列表与两侧标签；文件已无冲突标记时 <c>blocks</c> 为空数组。</returns>
    [HttpGet]
    public Task<ActionResult> Conflict(string? workspaceId, string? repo, string? path)
        => WorkspaceGitService.ConflictAsync(workspaceId, repo, path);

    /// <summary>勾选式统一提交（未勾选的已暂存路径先退回，再统一提交）。</summary>
    /// <param name="payload">包装后的 <see cref="GitCommitRequest"/> JSON。</param>
    /// <returns><c>{ committed: true }</c>；参数非法 400、存在未解决冲突 409。</returns>
    [HttpPost]
    public Task<ActionResult> Commit(string? payload)
        => WorkspaceGitService.CommitAsync(payload);

    /// <summary>推送当前分支到上游。</summary>
    /// <param name="payload">包装后的 <see cref="GitRepoRequest"/> JSON。</param>
    /// <returns><c>{ pushed: true }</c>；失败 400 带 stderr。</returns>
    [HttpPost]
    public Task<ActionResult> Push(string? payload)
        => WorkspaceGitService.PushAsync(payload);

    /// <summary>拉取上游（<c>--no-rebase</c>）；产生的冲突不算失败。</summary>
    /// <param name="payload">包装后的 <see cref="GitRepoRequest"/> JSON。</param>
    /// <returns><c>{ conflicts: [...] }</c>（未解决冲突的文件路径）；失败 400 带 stderr。</returns>
    [HttpPost]
    public Task<ActionResult> Pull(string? payload)
        => WorkspaceGitService.PullAsync(payload);

    /// <summary>切换到已存在的本地分支。</summary>
    /// <param name="payload">包装后的 <see cref="GitCheckoutRequest"/> JSON。</param>
    /// <returns><c>{ ok: true }</c>；分支名非法或不存在 400。</returns>
    [HttpPost]
    public Task<ActionResult> Checkout(string? payload)
        => WorkspaceGitService.CheckoutAsync(payload);

    /// <summary>解决文件中单个冲突块（其余块的标记原样保留）。</summary>
    /// <param name="payload">包装后的 <see cref="GitConflictResolveRequest"/> JSON。</param>
    /// <returns><c>{ remaining: 剩余冲突块数 }</c>。</returns>
    [HttpPost]
    public Task<ActionResult> ResolveConflict(string? payload)
        => WorkspaceGitService.ResolveConflictAsync(payload);

    /// <summary>结束冲突：<c>mark</c> 暂存已解决文件，<c>abort</c> 中止 rebase/merge。</summary>
    /// <param name="payload">包装后的 <see cref="GitConflictFinishRequest"/> JSON。</param>
    /// <returns><c>{ ok: true }</c>；未知操作 400。</returns>
    [HttpPost]
    public Task<ActionResult> FinishConflict(string? payload)
        => WorkspaceGitService.FinishConflictAsync(payload);

    /// <summary>按 diff 摘要生成一条提交信息。</summary>
    /// <param name="payload">包装后的 <see cref="GitGenerateMessageRequest"/> JSON。</param>
    /// <returns><c>{ message }</c>；模型未就绪 503、生成失败 502。</returns>
    [HttpPost]
    public Task<ActionResult> GenerateCommitMessage(string? payload)
        => WorkspaceGitService.GenerateMessageAsync(payload);

    /// <summary>撤销单文件本地更改（未跟踪删除 / 索引新增退回 / 已跟踪恢复到 HEAD）。</summary>
    /// <param name="payload">包装后的 <see cref="GitFileRequest"/> JSON。</param>
    /// <returns><c>{ ok: true }</c>；路径非法或无可撤销变更 400。</returns>
    [HttpPost]
    public Task<ActionResult> Undo(string? payload)
        => WorkspaceGitService.UndoAsync(payload);

    /// <summary>忽略单文件并取消跟踪（本地文件保留）。</summary>
    /// <param name="payload">包装后的 <see cref="GitFileRequest"/> JSON。</param>
    /// <returns><c>{ ok: true, wasTracked, appended }</c>；路径非法或写入失败 400。</returns>
    [HttpPost]
    public Task<ActionResult> Ignore(string? payload)
        => WorkspaceGitService.IgnoreAsync(payload);

    /// <summary>查询串计数解析：非法或缺省回退 <paramref name="fallback"/>。</summary>
    private static int ParseCount(string? raw, int fallback = 0)
        => int.TryParse(raw?.Trim(), out var value) ? value : fallback;
}
