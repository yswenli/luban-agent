/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Entities
*文件名：DbCapabilityMcp
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：MCP 能力表实体
*
*****************************************************************************/

namespace LubanAgentCore.Entities;

/// <summary>
/// MCP 能力表。Transport 成列以便筛选；Args/Headers/Environment 以 JSON 存储。
/// Headers 与 Environment 可能含令牌，对外输出必须脱敏。
/// </summary>
[SugarTable("ai_capability_mcp")]
public class DbCapabilityMcp : CapabilityEntityBase
{
    /// <summary>
    /// 传输方式：stdio / http / sse。
    /// </summary>
    [SugarColumn(Length = 32, IsNullable = true)]
    public string? Transport { get; set; }

    /// <summary>
    /// stdio 启动命令。
    /// </summary>
    [SugarColumn(Length = 512, IsNullable = true)]
    public string? Command { get; set; }

    /// <summary>
    /// 服务地址（http/sse）。
    /// </summary>
    [SugarColumn(Length = 1024, IsNullable = true)]
    public string? Url { get; set; }

    /// <summary>
    /// 启动参数，JSON 数组。
    /// </summary>
    [SugarColumn(ColumnDataType = "TEXT", IsNullable = true)]
    public string? ArgsJson { get; set; }

    /// <summary>
    /// 请求头，JSON 对象，含敏感值。
    /// </summary>
    [SugarColumn(ColumnDataType = "TEXT", IsNullable = true)]
    public string? HeadersJson { get; set; }

    /// <summary>
    /// 环境变量，JSON 对象，含敏感值。
    /// </summary>
    [SugarColumn(ColumnDataType = "TEXT", IsNullable = true)]
    public string? EnvironmentJson { get; set; }
}