/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Git
*文件名：GitDtos
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：Git 管理页签 DTO（读侧仓库摘要/状态四分区/双行号 diff 行；写侧入参与结果）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services.Git;

/// <summary>
/// 仓库摘要（相对工作区根定位 + 分支/上游/变更计数）。
/// </summary>
/// <param name="Root">仓库相对工作区根的路径（<c>/</c> 分隔，根仓库为 <c>.</c>）。</param>
/// <param name="Branch">当前分支名；detached HEAD（空输出）时为 null。</param>
/// <param name="Ahead">领先上游的提交数；无上游时为 null。</param>
/// <param name="Behind">落后上游的提交数；无上游时为 null。</param>
/// <param name="HasUpstream">是否配置了可比对的上游分支。</param>
/// <param name="ChangeCount">变更条目数（含未跟踪与冲突）。</param>
/// <param name="ConflictCount">合并冲突条目数。</param>
public sealed record GitRepoDto(string Root, string? Branch, int? Ahead, int? Behind, bool HasUpstream, int ChangeCount, int ConflictCount);

/// <summary>
/// 单文件状态条目（同一复合态条目可在多个分区各出一条）。
/// </summary>
/// <param name="Path">仓库内相对路径（rename 取新路径）。</param>
/// <param name="State">状态码：未跟踪取 <c>U</c>，合并冲突取双字母（如 <c>UU</c>），
/// 其余取 XY 中非空格者（单态如 <c>M</c>，复合态如 <c>MM</c>）。</param>
/// <param name="Staged">索引侧有变更。</param>
/// <param name="Unstaged">工作区侧有变更。</param>
/// <param name="Untracked">未跟踪。</param>
/// <param name="Unmerged">合并冲突。</param>
/// <param name="Partial">复合态：索引与工作区均有变更。</param>
public sealed record GitFileEntryDto(string Path, string State, bool Staged, bool Unstaged, bool Untracked, bool Unmerged, bool Partial);

/// <summary>
/// <c>git status --porcelain</c> 状态四分区（冲突条目只进 <see cref="Conflicts"/>）。
/// </summary>
/// <param name="Staged">已暂存区（含复合态条目）。</param>
/// <param name="Unstaged">未暂存区（含复合态条目）。</param>
/// <param name="Untracked">未跟踪区。</param>
/// <param name="Conflicts">合并冲突区。</param>
public sealed record GitStatusDto(IReadOnlyList<GitFileEntryDto> Staged, IReadOnlyList<GitFileEntryDto> Unstaged, IReadOnlyList<GitFileEntryDto> Untracked, IReadOnlyList<GitFileEntryDto> Conflicts);

/// <summary>
/// 统一 diff 单行标注。
/// </summary>
/// <param name="OldNo">旧行号（<c>add</c>/hunk 行为 null）。</param>
/// <param name="NewNo">新行号（<c>del</c>/hunk 行为 null）。</param>
/// <param name="Kind">行类型：<c>hunk</c>/<c>add</c>/<c>del</c>/<c>ctx</c>。</param>
/// <param name="Text">行内容（add/del/ctx 已去掉首字符标记）。</param>
public sealed record GitDiffLineDto(int? OldNo, int? NewNo, string Kind, string Text);

/// <summary>
/// 单文件 diff 结果。
/// </summary>
/// <param name="Binary">二进制 diff（不产出行）。</param>
/// <param name="Lines">标注行列表。</param>
/// <param name="Added">新增行数（<c>Kind=add</c>）。</param>
/// <param name="Removed">删除行数（<c>Kind=del</c>）。</param>
public sealed record GitDiffDto(bool Binary, IReadOnlyList<GitDiffLineDto> Lines, int Added, int Removed);

/// <summary>
/// 一个冲突块（我们侧 / 传入侧内容行，供前端按块左右对比）。
/// </summary>
/// <param name="StartLine">1 基 <c>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</c> 头行所在行号（与解决端点入参语义一致）。</param>
/// <param name="Ours">我们侧内容行（OldNo/NewNo 为 null、Kind=<c>ctx</c>）。</param>
/// <param name="Theirs">传入侧内容行（OldNo/NewNo 为 null、Kind=<c>ctx</c>）。</param>
public sealed record GitConflictBlockDto(int StartLine, IReadOnlyList<GitDiffLineDto> Ours, IReadOnlyList<GitDiffLineDto> Theirs);

/// <summary>
/// 单文件冲突块详情（冲突解决视图的数据源）。
/// </summary>
/// <param name="Path">仓库内文件相对路径。</param>
/// <param name="OursBranch">当前分支名；detached HEAD 或解析失败时为 null。</param>
/// <param name="TheirsRef">传入侧引用（merge 取 <c>MERGE_HEAD</c>，rebase 取 <c>REBASE_HEAD</c>）；
/// 无合并/变基现场或解析失败时为 null。</param>
/// <param name="Blocks">冲突块列表（原文顺序）；文件已无冲突标记时为空列表。</param>
public sealed record GitConflictDetailDto(string Path, string? OursBranch, string? TheirsRef, IReadOnlyList<GitConflictBlockDto> Blocks);

// ---- 写侧入参 / 结果 ----

/// <summary>
/// 勾选式统一提交入参。
/// </summary>
/// <param name="WorkspaceId">工作区标识；必填。</param>
/// <param name="Repo">仓库相对工作区根的路径（根仓库为 <c>.</c>）。</param>
/// <param name="Message">提交说明（不可空白）。</param>
/// <param name="Paths">勾选的仓库内相对路径集合；为空表示不勾选任何项。</param>
public sealed record GitCommitRequest(string? WorkspaceId, string? Repo, string? Message, IReadOnlyList<string>? Paths);

/// <summary>
/// 单仓库操作入参（push/pull 等只需定位仓库的动作）。
/// </summary>
/// <param name="WorkspaceId">工作区标识；必填。</param>
/// <param name="Repo">仓库相对工作区根的路径。</param>
public sealed record GitRepoRequest(string? WorkspaceId, string? Repo);

/// <summary>
/// 切分支入参。
/// </summary>
/// <param name="WorkspaceId">工作区标识；必填。</param>
/// <param name="Repo">仓库相对工作区根的路径。</param>
/// <param name="Branch">目标分支名（须已存在且字符集受限）。</param>
public sealed record GitCheckoutRequest(string? WorkspaceId, string? Repo, string? Branch);

/// <summary>
/// 解决单个冲突块入参。
/// </summary>
/// <param name="WorkspaceId">工作区标识；必填。</param>
/// <param name="Repo">仓库相对工作区根的路径。</param>
/// <param name="Path">含冲突标记的文件相对路径。</param>
/// <param name="BlockIndex">冲突块序号（0 基，按文件中出现顺序）。</param>
/// <param name="Side">取舍方式：<c>ours</c>/<c>theirs</c>/<c>both</c>。</param>
public sealed record GitConflictResolveRequest(string? WorkspaceId, string? Repo, string? Path, int BlockIndex, string? Side);

/// <summary>
/// 结束冲突（标记已解决 / 中止合并）入参。
/// </summary>
/// <param name="WorkspaceId">工作区标识；必填。</param>
/// <param name="Repo">仓库相对工作区根的路径。</param>
/// <param name="Path">已解决的文件相对路径（<c>mark</c> 用）。</param>
/// <param name="Action">操作：<c>mark</c>（<c>add</c> 该文件）或 <c>abort</c>（中止 rebase/merge）。</param>
public sealed record GitConflictFinishRequest(string? WorkspaceId, string? Repo, string? Path, string? Action);

/// <summary>
/// 生成提交信息入参。
/// </summary>
/// <param name="WorkspaceId">工作区标识；必填。</param>
/// <param name="Repo">仓库相对工作区根的路径。</param>
/// <param name="Paths">参与生成的文件相对路径集合；为空表示全部变更。</param>
public sealed record GitGenerateMessageRequest(string? WorkspaceId, string? Repo, IReadOnlyList<string>? Paths);

/// <summary>
/// 提交信息生成一次模型调用的 Token 用量。
/// </summary>
/// <param name="Provider">供应商名称；限定模型名无法拆分时为 null。</param>
/// <param name="ModelName">模型名称；无法拆分时为限定名原文。</param>
/// <param name="TotalTokens">合计 Token。</param>
/// <param name="InputTokens">输入 Token；供应商未返回时为 null。</param>
/// <param name="CachedInputTokens">输入命中缓存 Token；供应商未返回时为 null。</param>
/// <param name="ReasoningTokens">思考 Token；供应商未返回时为 null。</param>
/// <param name="OutputTokens">输出 Token；供应商未返回时为 null。</param>
public sealed record GitCommitUsage(
    string? Provider,
    string? ModelName,
    int TotalTokens,
    int? InputTokens,
    int? CachedInputTokens,
    int? ReasoningTokens,
    int? OutputTokens);

/// <summary>
/// 提交信息生成结果：文本 + 本次模型调用用量。
/// </summary>
/// <param name="Message">归一化后的提交信息；模型未返回有效内容时为 null。</param>
/// <param name="Usage">本次调用用量；供应商未返回用量时为 null。</param>
public sealed record GitCommitMessageResult(string? Message, GitCommitUsage? Usage);

/// <summary>
/// 单文件操作入参（撤销 / 忽略）。
/// </summary>
/// <param name="WorkspaceId">工作区标识；必填。</param>
/// <param name="Repo">仓库相对工作区根的路径。</param>
/// <param name="Path">仓库内文件相对路径。</param>
public sealed record GitFileRequest(string? WorkspaceId, string? Repo, string? Path);

/// <summary>
/// 单条提交历史。
/// </summary>
/// <param name="Hash">完整提交号。</param>
/// <param name="ShortHash">短提交号。</param>
/// <param name="Author">作者名。</param>
/// <param name="Date">作者时间（ISO 8601）。</param>
/// <param name="Subject">提交标题。</param>
/// <param name="Refs">指向该提交的分支 / 标签引用（<code>%D</code>，已去 <code>HEAD -&gt;</code> 前缀）。</param>
/// <param name="Parents">父提交完整提交号列表（根提交为空；合并提交可有多个）。</param>
/// <param name="Body">提交正文（标题之外的多行说明；旧接口 / 无正文时为 null）。</param>
public sealed record GitCommitDto(
    string Hash,
    string ShortHash,
    string Author,
    string Date,
    string Subject,
    IReadOnlyList<string>? Refs = null,
    IReadOnlyList<string>? Parents = null,
    string? Body = null);

/// <summary>
/// 仓库级提交历史分页结果。
/// </summary>
/// <param name="Commits">当前页提交（新→旧）。</param>
/// <param name="Total">当前 HEAD 历史提交总数，供无限滚动判断是否到底。</param>
public sealed record GitCommitLogPageDto(IReadOnlyList<GitCommitDto> Commits, int Total);

/// <summary>
/// 单次提交的单个文件变更条目。
/// </summary>
/// <param name="Path">文件相对路径（rename 取新路径）。</param>
/// <param name="Ext">扩展名（含点，如 <c>.html</c>；无扩展名为空串）。</param>
/// <param name="Status">变更状态：<c>A</c> 添加 / <c>M</c> 修改 / <c>D</c> 删除 / <c>R</c> 重命名。</param>
/// <param name="Added">新增行数；二进制文件为 0。</param>
/// <param name="Removed">删除行数；二进制文件为 0。</param>
public sealed record GitCommitFileDto(string Path, string Ext, string Status, int Added, int Removed);

/// <summary>
/// 分支条目。
/// </summary>
/// <param name="Name">分支短名。</param>
/// <param name="Current">是否为当前分支（<c>%(HEAD)</c> 为 <c>*</c>）。</param>
public sealed record GitBranchDto(string Name, bool Current);

/// <summary>
/// 仓库冲突总览。
/// </summary>
/// <param name="Total">冲突条目总数。</param>
/// <param name="Resolved">已解决数（前端按本地进度回填）。</param>
/// <param name="Files">冲突文件条目（状态形如 <c>UU</c>）。</param>
public sealed record GitConflictStateDto(int Total, int Resolved, IReadOnlyList<GitFileEntryDto> Files);

