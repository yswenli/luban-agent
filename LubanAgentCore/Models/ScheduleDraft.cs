/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Models
*文件名：ScheduleDraft
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：定时任务对话创建的草稿数据、候选目录与单轮解析结果。
*
*****************************************************************************/

namespace LubanAgentCore.Models;

/// <summary>
/// 对话产出的定时任务草稿。字段与配置卡、保存请求同构，便于直接回填。
/// </summary>
/// <param name="Name">任务名称。</param>
/// <param name="AgentId">关联的智能体标识；null 表示尚未确定。</param>
/// <param name="WorkspaceId">工作目录标识；null 表示尚未确定。</param>
/// <param name="Prompt">执行指令。</param>
/// <param name="TriggerType">触发类型：<c>Cron</c> 或 <c>Once</c>；null 表示尚未确定。</param>
/// <param name="Cron">5 段 cron 表达式；<c>Cron</c> 时有效。</param>
/// <param name="RunAt">一次性执行时间（<c>yyyy-MM-ddTHH:mm</c>，服务器本地时间）。</param>
/// <param name="NewSessionEachRun">每次任务新建会话。</param>
public sealed record ScheduleDraftData(
    string Name,
    string? AgentId,
    string? WorkspaceId,
    string Prompt,
    string? TriggerType,
    string? Cron,
    string? RunAt,
    bool NewSessionEachRun)
{
    /// <summary>空草稿，用于新建对话的起始值与解析失败时的兜底。</summary>
    public static ScheduleDraftData Empty { get; } = new(
        string.Empty,
        null,
        null,
        string.Empty,
        null,
        null,
        null,
        true);
}

/// <summary>
/// 草稿可选的智能体与工作目录清单；解析时据此丢弃清单外的值。
/// </summary>
/// <param name="AgentIds">当前用户本人私有的智能体标识。</param>
/// <param name="WorkspaceIds">可选的工作目录标识（排除知识库工作区）。</param>
public sealed record ScheduleDraftCatalog(
    IReadOnlyList<string> AgentIds,
    IReadOnlyList<string> WorkspaceIds);

/// <summary>
/// 草稿对话的单轮结果。
/// </summary>
/// <param name="Reply">给用户看的自然语言回复。</param>
/// <param name="Draft">与上一版合并后的草稿。</param>
/// <param name="Warnings">解析与校验中的降级提示，供前端展示。</param>
public sealed record ScheduleDraftTurn(
    string Reply,
    ScheduleDraftData Draft,
    IReadOnlyList<string> Warnings);
