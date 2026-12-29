/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Protocol.Events
*文件名：SubAgentActivityPayload
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/2
*描述：任务子智能体（TaskSubAgent）活动（subagent.activity）的传输载荷
*
*****************************************************************************/

namespace LubanAgentCore.Protocol.Events;

/// <summary>
/// 任务子智能体（TaskSubAgent）活动的传输载荷。
/// </summary>
/// <remarks>
/// 子智能体在 TaskSubAgent 工具调用内部执行，活动不经过对话流；宿主订阅
/// <c>ISubAgentActivitySink</c> 后按本载荷逐条推给客户端。
/// <see cref="CallId"/> 是派发该子智能体的 TaskSubAgent 工具调用标识，界面据此把活动挂到对应行上；
/// <see cref="ActivityCallId"/> 则是子智能体自己发起的工具调用标识。
/// 类型用字符串而不是枚举数值：与快照字段同一口径，前端无需维护枚举映射。
/// </remarks>
public sealed record SubAgentActivityPayload
{
    /// <summary>派发该子智能体的 TaskSubAgent 工具调用标识。</summary>
    public required string CallId { get; init; }

    /// <summary>活动类型：<c>Thinking</c> / <c>Text</c> / <c>ToolCall</c> / <c>ToolResult</c>。</summary>
    public required string Kind { get; init; }

    /// <summary>活动文本；工具调用为参数摘要，工具结果为结果摘要。</summary>
    public string? Content { get; init; }

    /// <summary>工具名；仅工具调用有值。</summary>
    public string? ToolName { get; init; }

    /// <summary>子智能体内部工具调用标识；用于关联调用与结果。</summary>
    public string? ActivityCallId { get; init; }

    /// <summary>活动发生时刻（Unix 毫秒）。</summary>
    public long At { get; init; }
}