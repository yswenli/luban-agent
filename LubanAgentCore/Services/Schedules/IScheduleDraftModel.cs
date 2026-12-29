/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Schedules
*文件名：IScheduleDraftModel
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：定时任务对话创建的模型缝（真实实现由宿主提供，测试用固定输出的假件）
*
*****************************************************************************/

using Microsoft.Extensions.AI;

namespace LubanAgentCore.Services.Schedules;

/// <summary>
/// 定时任务对话创建的一次补全结果。
/// </summary>
/// <param name="Text">模型原始输出。</param>
/// <param name="Tokens">本次消耗的 token 数，未知时传 0。</param>
public sealed record ScheduleDraftCompletion(string Text, int Tokens);

/// <summary>
/// 定时任务对话创建的模型缝：一次性非流式补全。
/// </summary>
public interface IScheduleDraftModel
{
    /// <summary>
    /// 一次性补全。
    /// </summary>
    /// <param name="systemPrompt">服务端固定的系统指令（含可选清单与当前服务器时间）。</param>
    /// <param name="messages">按时间顺序排列的对话消息（含本轮用户输入）。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>模型原文与 token 用量。</returns>
    Task<ScheduleDraftCompletion> CompleteAsync(
        string systemPrompt,
        IReadOnlyList<ChatMessage> messages,
        CancellationToken ct = default);
}
