/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Market
*文件名：SkillMarketModels
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：技能市场的检索 / 预览 / 安装 DTO 与异常
*
*****************************************************************************/

namespace LubanAgentWebHost.Services.Market;

/// <summary>
/// 检索命中项（对应 skills.sh <c>/api/search</c> 的一条）。
/// </summary>
/// <param name="Id">站点内标识 <c>owner/repo/skill</c>。</param>
/// <param name="Repo">仓库 <c>owner/repo</c>。</param>
/// <param name="Skill">技能 slug。</param>
/// <param name="Name">展示名。</param>
/// <param name="Installs">安装量。</param>
/// <param name="Url">详情页地址。</param>
public sealed record SkillSearchHit(string Id, string Repo, string Skill, string Name, long Installs, string Url);

/// <summary>
/// 仓库元信息。
/// </summary>
/// <param name="Repo">仓库 <c>owner/repo</c>。</param>
/// <param name="Branch">默认分支。</param>
/// <param name="Stars">Stars 数。</param>
/// <param name="Archived">是否已归档。</param>
public sealed record SkillRepoInfo(string Repo, string Branch, long Stars, bool Archived);

/// <summary>
/// 仓库内候选技能目录。
/// </summary>
/// <param name="Path">仓库相对路径（不含结尾 SKILL.md）。</param>
/// <param name="Dir">目录名。</param>
/// <param name="FileCount">文件数。</param>
/// <param name="Bytes">文件总字节。</param>
public sealed record SkillCandidate(string Path, string Dir, int FileCount, long Bytes);

/// <summary>
/// 技能预览。
/// </summary>
/// <param name="Repo">仓库。</param>
/// <param name="Branch">分支。</param>
/// <param name="Ref">提交 sha。</param>
/// <param name="Stars">Stars。</param>
/// <param name="Archived">是否归档。</param>
/// <param name="Path">技能目录。</param>
/// <param name="Dir">目录名。</param>
/// <param name="Name">frontmatter 名称。</param>
/// <param name="Description">frontmatter 说明。</param>
/// <param name="Files">文件清单。</param>
/// <param name="TotalBytes">总字节。</param>
/// <param name="SkillMdHead">SKILL.md 头部原文。</param>
/// <param name="Truncated">原文是否被截断。</param>
public sealed record SkillPreview(
    string Repo,
    string Branch,
    string Ref,
    long Stars,
    bool Archived,
    string Path,
    string Dir,
    string Name,
    string? Description,
    IReadOnlyList<SkillPreviewFile> Files,
    long TotalBytes,
    string SkillMdHead,
    bool Truncated);

/// <summary>
/// 预览里的单个文件。
/// </summary>
/// <param name="Path">相对路径。</param>
/// <param name="Size">字节数。</param>
public sealed record SkillPreviewFile(string Path, long Size);

/// <summary>
/// 详情结果：仓库元信息 + 候选目录 + （唯一命中时）预览。
/// </summary>
/// <param name="Info">仓库元信息。</param>
/// <param name="Ref">用于预览与安装的提交 sha。</param>
/// <param name="Candidates">候选技能目录。</param>
/// <param name="Matched">唯一命中时的预览；多候选时为 <c>null</c>。</param>
public sealed record SkillMarketDetail(
    SkillRepoInfo Info,
    string Ref,
    IReadOnlyList<SkillCandidate> Candidates,
    SkillPreview? Matched);

/// <summary>
/// 安装结果。
/// </summary>
/// <param name="Result">Core 落库结果。</param>
/// <param name="Ref">实际固定的提交 sha。</param>
/// <param name="Path">实际使用的技能目录。</param>
public sealed record SkillInstallOutcome(SkillInstallResult Result, string Ref, string Path);

/// <summary>
/// 更新检查结果。
/// </summary>
/// <param name="Id">技能主键。</param>
/// <param name="LatestRef">上游最新 sha；无来源信息时为 <c>null</c>。</param>
/// <param name="UpToDate">是否已是最新。</param>
/// <param name="Note">补充说明（如「本地技能，无上游来源」）。</param>
public sealed record SkillUpdateStatus(long Id, string? LatestRef, bool UpToDate, string? Note);

/// <summary>
/// 仓库目录树的一条（递归展开）。
/// </summary>
/// <param name="Path">仓库相对路径。</param>
/// <param name="Type">节点类型：blob / tree。</param>
/// <param name="Size">文件字节数（blob 有效）。</param>
public sealed record GitHubTreeEntry(string Path, string Type, long Size);

/// <summary>
/// 安装请求。
/// </summary>
public sealed class SkillMarketInstallRequest
{
    /// <summary>仓库 <c>owner/repo</c>（必填）。</summary>
    public string Repo { get; set; } = "";

    /// <summary>仓库内技能目录；为空时按 <see cref="Skill"/> 匹配。</summary>
    public string? Path { get; set; }

    /// <summary>固定提交；为空时取该目录最新提交。</summary>
    public string? Ref { get; set; }

    /// <summary>skills.sh 的技能 slug，用于唯一匹配目录。</summary>
    public string? Skill { get; set; }

    /// <summary>覆盖用户填写的名称；为空时用 SKILL.md 的 name。</summary>
    public string? Name { get; set; }

    /// <summary>可见性，默认私有。</summary>
    public string? Visibility { get; set; }

    /// <summary>是否启用，默认启用。</summary>
    public bool? Enabled { get; set; }

    /// <summary>覆盖目标主键；0 表示新增。</summary>
    public long OverwriteId { get; set; }
}

/// <summary>
/// 更新检查请求。
/// </summary>
public sealed class SkillMarketCheckRequest
{
    /// <summary>技能主键集合。</summary>
    public long[]? Ids { get; set; }
}

/// <summary>
/// 单条更新请求。
/// </summary>
public sealed class SkillMarketIdRequest
{
    /// <summary>技能主键。</summary>
    public long Id { get; set; }
}

/// <summary>
/// 市场外部依赖不可用（skills.sh 或 GitHub 连不上 / 返回不可解析）。
/// </summary>
public sealed class SkillMarketUnavailableException(string message) : Exception(message);

/// <summary>
/// 仓库或技能路径不存在。
/// </summary>
public sealed class SkillMarketNotFoundException(string message) : Exception(message);

/// <summary>
/// 超出体积 / 文件数上限。
/// </summary>
public sealed class SkillMarketLimitException(string message) : Exception(message);
