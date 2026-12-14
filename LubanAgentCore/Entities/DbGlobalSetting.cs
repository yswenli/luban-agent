/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Entities
*文件名：DbGlobalSetting
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：全局设置键值实体（仅管理员可写）
*
*****************************************************************************/

namespace LubanAgentCore.Entities;

/// <summary>
/// 全局设置：一个键一行，值为 JSON 文本。
/// </summary>
/// <remarks>
/// 全局级设置（工作区根目录、全局技能/规则/MCP 快照等）统一落在这里，
/// 写入入口必须做管理员校验；键名由调用方约定，本实体不感知业务语义。
/// </remarks>
[SugarTable("ai_global_setting", "全局设置")]
public class DbGlobalSetting : EntityBase
{
    /// <summary>设置键（唯一）。</summary>
    [SugarColumn(ColumnDescription = "设置键", Length = 128, IsNullable = false,
        UniqueGroupNameList = ["ux_ai_global_setting_key"])]
    public string SettingKey { get; set; } = "";

    /// <summary>设置值（JSON 文本，原样保存）。</summary>
    [SugarColumn(ColumnDescription = "设置值", ColumnDataType = "text", IsNullable = false)]
    public string Value { get; set; } = "";

    /// <summary>最后更新人（账号标识）。</summary>
    [SugarColumn(ColumnDescription = "更新人", Length = 64, IsNullable = true)]
    public string? UpdateBy { get; set; }
}
