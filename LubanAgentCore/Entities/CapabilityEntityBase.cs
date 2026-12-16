/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Entities
*文件名：CapabilityEntityBase
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：能力资产（规则/技能/MCP）公共字段基类
*
*****************************************************************************/

namespace LubanAgentCore.Entities;

/// <summary>
/// 能力资产公共字段。归属与可见性由基类统一承载，
/// 三类能力各有专有字段，不做压平。
/// </summary>
public abstract class CapabilityEntityBase : EntityBase
{
    /// <summary>
    /// 归属用户 id。系统内置条目归内置管理员。
    /// </summary>
    [SugarColumn(Length = 64, IsNullable = true)]
    public string OwnerUserId { get; set; } = "";

    /// <summary>
    /// 可见性：private / public / system。system 视为公开。
    /// </summary>
    [SugarColumn(Length = 32)]
    public string Visibility { get; set; } = CapabilityVisibility.Private;

    /// <summary>
    /// 条目名称，同一类别内唯一。
    /// </summary>
    [SugarColumn(Length = 128)]
    public string Name { get; set; } = "";

    /// <summary>
    /// 是否启用。
    /// </summary>
    public bool Enabled { get; set; } = true;

    /// <summary>
    /// 条目说明。
    /// </summary>
    [SugarColumn(Length = 512, IsNullable = true)]
    public string? Description { get; set; }
}