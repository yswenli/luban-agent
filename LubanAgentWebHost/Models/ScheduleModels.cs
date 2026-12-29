/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Models
*文件名：ScheduleModels
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：定时任务接口的请求 DTO
*
*****************************************************************************/

namespace LubanAgentWebHost.Models;

/// <summary>
/// 新建或编辑定时任务的请求。
/// </summary>
/// <param name="TaskId">任务标识；为空表示新建。</param>
/// <param name="Name">任务名称。</param>
/// <param name="AgentId">关联的智能体标识。</param>
/// <param name="WorkspaceId">工作目录标识。</param>
/// <param name="TriggerType">触发类型：<c>Cron</c> / <c>Once</c>。</param>
/// <param name="Cron">cron 表达式（5 段）。</param>
/// <param name="RunAt">一次性执行时间（服务器本地时间，<c>yyyy-MM-ddTHH:mm</c>）。</param>
/// <param name="Prompt">执行指令。</param>
/// <param name="Enabled">是否启用。</param>
/// <param name="NewSessionEachRun">是否每次任务新建会话。</param>
/// <param name="TimeoutMinutes">单次执行超时（分钟）；为空保留原值（新建 30）。</param>
public sealed record ScheduleSaveRequest(
    string? TaskId,
    string? Name,
    string? AgentId,
    string? WorkspaceId,
    string? TriggerType,
    string? Cron,
    string? RunAt,
    string? Prompt,
    bool Enabled,
    bool NewSessionEachRun,
    int? TimeoutMinutes);

/// <summary>
/// 只带任务标识的请求（删除 / 详情等）。
/// </summary>
/// <param name="TaskId">任务标识。</param>
public sealed record ScheduleTaskIdRequest(string? TaskId);

/// <summary>
/// 启用或停用定时任务的请求。
/// </summary>
/// <param name="TaskId">任务标识。</param>
/// <param name="Enabled">是否启用。</param>
public sealed record ScheduleToggleRequest(string? TaskId, bool Enabled);

/// <summary>
/// 对话创建历史中的一条消息。
/// </summary>
/// <param name="Role">角色：<c>user</c> 或 <c>assistant</c>。</param>
/// <param name="Content">消息正文。</param>
public sealed record ScheduleChatTurn(string Role, string Content);

/// <summary>
/// 对话创建定时任务的一轮请求。
/// </summary>
/// <param name="Message">用户本轮输入。</param>
/// <param name="Previous">当前配置卡（上一轮草稿）；首次对话为 null。</param>
/// <param name="History">对话历史（最多保留最后 10 条，每条截断 2000 字）。</param>
public sealed record ScheduleParseRequest(
    string? Message,
    LubanAgentCore.Models.ScheduleDraftData? Previous,
    IReadOnlyList<ScheduleChatTurn>? History);
