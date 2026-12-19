/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Protocol.Dtos
*文件名：TurnBudgetOverrideRequest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/19
*描述：#14-b2 D1 用户“继续/提额”传输对象（复用发送 payload 通道 1）。客户端通常只发空对象或 Source；
*      增量为可选高级覆盖，服务端会 clamp 到 TurnBudgetOptions 上限，生效模式由服务端配置决定（客户端不可任意切换）。
*
*****************************************************************************/

namespace LubanAgentCore.Protocol.Dtos;

/// <summary>
/// 用户“继续/提额”请求（#14-b2）。随下一轮 <see cref="AgentChatRequest.BudgetOverride"/> 下发。
/// </summary>
public sealed record TurnBudgetOverrideRequest
{
    /// <summary>请求增加的请求数；为空或非正时用服务端配置默认增量，超过上限会被 clamp。</summary>
    public int? ExtraRequests { get; init; }

    /// <summary>请求增加的工具调用数；为空或非正时用服务端配置默认增量，超过上限会被 clamp。</summary>
    public int? ExtraToolCalls { get; init; }

    /// <summary>来源标记（user/api），用于审计；为空按 user。</summary>
    public string? Source { get; init; }
}
