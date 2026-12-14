/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Entities
*文件名：DbUserSetting
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：用户设置键值实体（按用户隔离）
*
*****************************************************************************/

namespace LubanAgentCore.Entities;

/// <summary>
/// 用户设置：一个用户的每个设置键一行，值为 JSON 文本。
/// </summary>
/// <remarks>
/// 用户级设置（供应商/模型、通知、桌宠、数据清理选项等）统一落在这里；
/// 唯一性由 <c>(UserId, SettingKey)</c> 复合唯一索引保证，仓储层按这两列做 upsert。
/// </remarks>
[SugarTable("ai_user_setting", "用户设置")]
public class DbUserSetting : EntityBase
{
    /// <summary>用户标识（Web 账号）。</summary>
    [SugarColumn(ColumnDescription = "用户标识", Length = 64, IsNullable = false,
        UniqueGroupNameList = ["ux_ai_user_setting"])]
    public string UserId { get; set; } = "";

    /// <summary>设置键。</summary>
    [SugarColumn(ColumnDescription = "设置键", Length = 128, IsNullable = false,
        UniqueGroupNameList = ["ux_ai_user_setting"])]
    public string SettingKey { get; set; } = "";

    /// <summary>设置值（JSON 文本，原样保存）。</summary>
    [SugarColumn(ColumnDescription = "设置值", ColumnDataType = "text", IsNullable = false)]
    public string Value { get; set; } = "";
}
