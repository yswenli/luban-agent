/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Entities
*文件名：DbCapabilitySkillFile
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：技能目录树附件实体
*
*****************************************************************************/

namespace LubanAgentCore.Entities;

/// <summary>
/// 技能目录树附件。一个技能可有多个文件（SKILL.md、scripts、references 等）。
/// </summary>
[SugarTable("ai_capability_skill_file")]
public class DbCapabilitySkillFile : EntityBase
{
    /// <summary>
    /// 所属技能 id。
    /// </summary>
    public long SkillId { get; set; }

    /// <summary>
    /// 相对技能根目录的路径，统一用正斜杠。
    /// </summary>
    [SugarColumn(Length = 512)]
    public string RelativePath { get; set; } = "";

    /// <summary>
    /// 文本内容；二进制文件为 Base64。
    /// </summary>
    [SugarColumn(ColumnDataType = "TEXT", IsNullable = true)]
    public string? Content { get; set; }

    /// <summary>
    /// 是否为二进制文件。
    /// </summary>
    public bool IsBinary { get; set; }

    /// <summary>
    /// 文件字节数。
    /// </summary>
    public long Size { get; set; }
}