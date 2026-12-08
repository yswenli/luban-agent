/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Services.Git
*文件名： GitDtos
*描述：Git 管理页签读侧 DTO（仓库摘要/状态四分区/双行号 diff 行）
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
