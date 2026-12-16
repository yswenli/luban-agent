/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Entities
*文件名：DbCapabilityRule
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：规则能力表实体
*
*****************************************************************************/

namespace LubanAgentCore.Entities;

/// <summary>
/// 规则能力表。字段与规则配置一一对应，Priority 成列以便排序。
/// </summary>
[SugarTable("ai_capability_rule")]
public class DbCapabilityRule : CapabilityEntityBase
{
    /// <summary>
    /// 动作类型匹配模式。
    /// </summary>
    [SugarColumn(Length = 256, IsNullable = true)]
    public string? ActionTypePattern { get; set; }

    /// <summary>
    /// 目标匹配模式。
    /// </summary>
    [SugarColumn(Length = 512, IsNullable = true)]
    public string? TargetPattern { get; set; }

    /// <summary>
    /// 命中后的动作描述。
    /// </summary>
    [SugarColumn(ColumnDataType = "TEXT", IsNullable = true)]
    public string? Action { get; set; }

    /// <summary>
    /// 优先级，数值越大越先匹配。
    /// </summary>
    public int Priority { get; set; }

    /// <summary>
    /// 规则正文，可空。
    /// </summary>
    [SugarColumn(ColumnDataType = "TEXT", IsNullable = true)]
    public string? Content { get; set; }
}