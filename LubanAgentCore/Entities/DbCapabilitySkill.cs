/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Entities
*文件名：DbCapabilitySkill
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：技能能力表实体
*
*****************************************************************************/

namespace LubanAgentCore.Entities;

/// <summary>
/// 技能能力表。字段对齐配置型技能，目录树文件另存附件表。
/// </summary>
[SugarTable("ai_capability_skill")]
public class DbCapabilitySkill : CapabilityEntityBase
{
    /// <summary>
    /// 技能分类。
    /// </summary>
    [SugarColumn(Length = 64, IsNullable = true)]
    public string? Category { get; set; }

    /// <summary>
    /// 触发关键词，逗号分隔。
    /// </summary>
    [SugarColumn(Length = 512, IsNullable = true)]
    public string? TriggerKeywords { get; set; }

    /// <summary>
    /// 提示词模板。
    /// </summary>
    [SugarColumn(ColumnDataType = "TEXT", IsNullable = true)]
    public string? PromptTemplate { get; set; }

    /// <summary>
    /// 示例，多行文本。
    /// </summary>
    [SugarColumn(ColumnDataType = "TEXT", IsNullable = true)]
    public string? Examples { get; set; }

    /// <summary>
    /// 技能正文（SKILL.md 内容）。
    /// </summary>
    [SugarColumn(ColumnDataType = "TEXT", IsNullable = true)]
    public string? Content { get; set; }
}