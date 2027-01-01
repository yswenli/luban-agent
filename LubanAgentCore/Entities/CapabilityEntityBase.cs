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

    /// <summary>
    /// 资产来源：builtin / user / import。系统内置条目为 builtin；导入条目为 import。
    /// </summary>
    [SugarColumn(Length = 16)]
    public string Source { get; set; } = Models.CapabilityAssetSource.User;

    /// <summary>
    /// 稳定外部标识（技能 slug / MCP 名称小写化 / 规则为空）。
    /// 运行时 <c>CustomSkill.Id</c> 取它，保证 <c>@</c> 面板、UseSkill 与工具写入的 Id 一致。
    /// </summary>
    [SugarColumn(Length = 128, IsNullable = true)]
    public string? AssetKey { get; set; }

    /// <summary>
    /// 技能内容哈希（目录树全部文件按路径排序后计算），用于物化缓存增量更新。
    /// </summary>
    [SugarColumn(Length = 64, IsNullable = true)]
    public string? ContentHash { get; set; }

    /// <summary>
    /// 内置条目的 seed 版本（产品版本串）。宿主升级时据此判断是否需要刷新内容，不覆盖 Enabled。
    /// </summary>
    [SugarColumn(Length = 32, IsNullable = true)]
    public string? SeedVersion { get; set; }
}