/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Models
*文件名：SkillInstallModels
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：技能安装（含技能市场引入）的可选参数与结果
*
*****************************************************************************/

namespace LubanAgentCore.Models;

/// <summary>
/// 装机选项：市场引入时携带上游来源，普通 ZIP 导入传 <c>null</c> 即保持原行为。
/// </summary>
/// <remarks>
/// <para>
/// <see cref="OverwriteId"/> 大于 0 表示「原地覆盖」既有技能：名称 / 可见性 / 启停 / <c>assetKey</c> 保持不变，
/// 说明 / 分类 / 关键词 / 正文 / 内容哈希与附件整批替换。覆盖是破坏性动作，调用方必须先拿到用户确认。
/// </para>
/// <para>
/// 其余情况一律「保留两者」：服务端 <c>Unique()</c> 加数字后缀（<c>name</c> → <c>name1</c>），
/// 与 ZIP 导入既有口径一致。
/// </para>
/// </remarks>
public sealed class SkillInstallOptions
{
    /// <summary>上游来源标记，如 <c>skills.sh</c>；本地导入留空。</summary>
    public string? Origin { get; init; }

    /// <summary>上游仓库 <c>owner/repo</c>。</summary>
    public string? OriginRepo { get; init; }

    /// <summary>上游仓库内技能目录。</summary>
    public string? OriginPath { get; init; }

    /// <summary>上游 commit sha。</summary>
    public string? OriginRef { get; init; }

    /// <summary>安装时间（ISO8601）；留空时由服务端填当前时间。</summary>
    public string? OriginInstalledAt { get; init; }

    /// <summary>新装条目的可见性，默认私有。</summary>
    public string Visibility { get; init; } = CapabilityVisibility.Private;

    /// <summary>新装条目是否启用，默认启用。</summary>
    public bool Enabled { get; init; } = true;

    /// <summary>SKILL.md 未声明分类时的兜底分类。</summary>
    public string? CategoryFallback { get; init; }

    /// <summary>显式指定的名称；留空时取 SKILL.md 的 name，再退回落目录名。</summary>
    public string? Name { get; init; }

    /// <summary>覆盖目标主键；0 表示新增。</summary>
    public long OverwriteId { get; init; }
}

/// <summary>
/// 单个技能的落库结果。
/// </summary>
/// <param name="Id">主键。</param>
/// <param name="Name">实际落库名称（可能带数字后缀）。</param>
/// <param name="Renamed">是否因重名被改过名。</param>
/// <param name="Overwritten">是否为覆盖既有条目。</param>
/// <param name="FileCount">写入的附件数。</param>
/// <param name="ContentHash">目录树内容哈希。</param>
public sealed record SkillInstallResult(
    long Id,
    string Name,
    bool Renamed,
    bool Overwritten,
    int FileCount,
    string ContentHash);
