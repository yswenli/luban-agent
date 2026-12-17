/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Entities
*文件名：DbCapabilityConnector
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/17
*描述：连接器资产表实体
*
*****************************************************************************/

namespace LubanAgentCore.Entities;

/// <summary>
/// 连接器资产表。归属与可见性由基类承载，Provider 决定工厂，非敏感参数以 JSON 存 SettingsJson。
/// 凭据不落本表：统一写归属用户 config.json 的 Integrations（connector:&lt;name&gt;:*）。
/// </summary>
[SugarTable("ai_capability_connector")]
public class DbCapabilityConnector : CapabilityEntityBase
{
    /// <summary>
    /// 提供方键（如 aliyunDevOps），对应 ConnectorFactoryRegistry 的注册项。
    /// </summary>
    [SugarColumn(Length = 64)]
    public string Provider { get; set; } = "";

    /// <summary>
    /// 非敏感参数 JSON 对象（键值对，可空）。
    /// </summary>
    [SugarColumn(ColumnDataType = "TEXT", IsNullable = true)]
    public string? SettingsJson { get; set; }
}
