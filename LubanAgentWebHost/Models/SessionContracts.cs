/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Models
*文件名：SessionContracts
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/10
*描述：会话接口的浏览器端响应模型
*
*****************************************************************************/

namespace LubanAgentWebHost.Models;

/// <summary>会话摘要（含工作区与模型）。</summary>
/// <param name="SessionId">会话标识。</param>
/// <param name="Title">标题。</param>
/// <param name="CreatedAt">创建时间。</param>
/// <param name="UpdatedAt">更新时间；未更新过为 null。</param>
/// <param name="MessageCount">消息数。</param>
/// <param name="TotalTokens">累计 Token。</param>
/// <param name="WorkspaceId">所属工作区。</param>
/// <param name="Provider">模型供应商。</param>
/// <param name="ModelName">模型名。</param>
/// <param name="TitleTokens">自动命名消耗的 Token；未触发或未采集到时为 null。</param>
/// <param name="LastInputTokens">当前上下文占用（最近一次真实请求的输入 Token；手动压缩后为压缩估算，下一轮请求后覆盖）；未采集到时为 null。</param>
/// <param name="CompactionCount">已压缩次数（`summary` 消息条数）；未压缩过为 0。</param>
public sealed record SessionSummaryDto(
    string SessionId,
    string? Title,
    DateTime CreatedAt,
    DateTime? UpdatedAt,
    int MessageCount,
    int TotalTokens,
    string? WorkspaceId,
    string? Provider,
    string? ModelName,
    int? TitleTokens = null,
    int? LastInputTokens = null,
    int CompactionCount = 0);

/// <summary>会话搜索中的一条消息片段。</summary>
/// <param name="MessageId">消息标识。</param>
/// <param name="Role">消息角色（user / assistant）。</param>
/// <param name="Content">带省略号的上下文片段。</param>
/// <param name="CreatedAt">消息时间。</param>
public sealed record SessionSearchSnippetDto(
    long MessageId,
    string Role,
    string Content,
    DateTime CreatedAt);

/// <summary>会话搜索结果中的单个会话。</summary>
/// <param name="SessionId">会话标识。</param>
/// <param name="Title">标题。</param>
/// <param name="CreatedAt">创建时间。</param>
/// <param name="UpdatedAt">更新时间。</param>
/// <param name="MessageCount">消息数。</param>
/// <param name="TotalTokens">累计 Token。</param>
/// <param name="WorkspaceId">所属工作区。</param>
/// <param name="TitleMatched">标题是否命中。</param>
/// <param name="MatchCount">命中总数：标题命中记 1，内容按出现次数累计。</param>
/// <param name="Snippets">最多 3 条内容片段。</param>
public sealed record SessionSearchSessionDto(
    string SessionId,
    string? Title,
    DateTime CreatedAt,
    DateTime? UpdatedAt,
    int MessageCount,
    int TotalTokens,
    string? WorkspaceId,
    bool TitleMatched,
    int MatchCount,
    IReadOnlyList<SessionSearchSnippetDto> Snippets);

/// <summary>会话搜索结果。</summary>
/// <param name="Query">归一化后的关键词。</param>
/// <param name="TotalSessions">命中的会话总数（未按展示上限截断）。</param>
/// <param name="TotalMatches">命中总次数（未按展示上限截断）。</param>
/// <param name="Truncated">是否因结果过多只下发了部分会话。</param>
/// <param name="Sessions">命中会话（标题命中优先，其次最近更新）。</param>
public sealed record SessionSearchResultDto(
    string Query,
    int TotalSessions,
    int TotalMatches,
    bool Truncated,
    IReadOnlyList<SessionSearchSessionDto> Sessions);

/// <summary>会话历史的一页消息。</summary>
/// <param name="Items">消息列表（时间正序）。</param>
/// <param name="HasMore">是否还有更早消息。</param>
/// <param name="NextBeforeId">下一页游标（本页最早消息 Id）；没有更早消息时为 null。</param>
/// <param name="Todos">会话当前待办清单（仅首屏下发；从未建立待办时为 null）。</param>
/// <param name="TodoRevision">待办清单单调版本号（仅首屏下发；从未建立待办时为 null）。</param>
/// <param name="TodoUpdatedAt">待办清单最近更新时间（Unix 毫秒，仅首屏下发）。</param>
public sealed record SessionHistoryPageDto(
    IReadOnlyList<SessionHistoryMessageDto> Items,
    bool HasMore,
    long? NextBeforeId,
    IReadOnlyList<AgentRunTodoSnapshot>? Todos = null,
    int? TodoRevision = null,
    long? TodoUpdatedAt = null);

/// <summary>会话历史消息（Web 投影口径：assistant 有 segments 时不再下发重复的 content/thinking/toolCalls）。</summary>
/// <param name="Id">消息标识。</param>
/// <param name="SessionId">会话标识。</param>
/// <param name="Role">消息角色。</param>
/// <param name="Content">正文；assistant 有 segments 时仍保留，作为段落 JSON 损坏时的回退。</param>
/// <param name="Thinking">思考内容；仅无 segments 的 assistant 有值。</param>
/// <param name="ToolCalls">工具调用 JSON；仅无 segments 的 assistant 有值。</param>
/// <param name="Segments">有序段落 JSON；assistant 有值时优先使用。</param>
/// <param name="Attachments">附件元数据 JSON。</param>
/// <param name="Tokens">Token 数。</param>
/// <param name="DurationMs">回复耗时（毫秒）。</param>
/// <param name="Status">消息状态（如 interrupted）。</param>
/// <param name="CreatedAt">创建时间。</param>
public sealed record SessionHistoryMessageDto(
    long Id,
    string SessionId,
    string Role,
    string? Content,
    string? Thinking,
    string? ToolCalls,
    string? Segments,
    string? Attachments,
    int? Tokens,
    int? DurationMs,
    string? Status,
    DateTime CreatedAt);

/// <summary>设置会话单独使用模型。</summary>
/// <param name="SessionId">会话标识。</param>
/// <param name="ProviderId">供应商标识。</param>
/// <param name="ModelId">模型标识。</param>
public sealed record SessionModelRequest(string? SessionId, string? ProviderId, string? ModelId);

/// <summary>会话当前生效的生成参数（思考强度 / 上下文档位）。</summary>
/// <param name="ReasoningEffort">生效的思考强度；null 表示跟随模型。</param>
/// <param name="ContextTier">生效的上下文触发阈值（token，已按窗口留白收敛）；null 表示未知或未设。</param>
/// <param name="ReasoningEfforts">该会话模型可选的思考档位（空串=跟随模型；空集合=不显示控件）。</param>
/// <param name="ContextTiers">该会话模型可选的上下文档位（token；空表示不显示控件）。</param>
/// <param name="ContextWindow">该会话模型上下文窗口。</param>
/// <param name="ContextBudget">选中的上下文预算档位（token，未过窗口留白）；null 表示未知。用于菜单勾选。</param>
/// <param name="SupportsImage">该会话模型是否支持图片输入；<c>null</c> 表示未知（未登记，乐观放行）。</param>
public sealed record SessionGenerationSettingsDto(
    string? ReasoningEffort,
    int? ContextTier,
    IReadOnlyList<string> ReasoningEfforts,
    IReadOnlyList<int> ContextTiers,
    int? ContextWindow,
    int? ContextBudget,
    bool? SupportsImage = null);

/// <summary>写入会话生成参数（整体替换：字段缺省即清除该覆盖）。</summary>
/// <param name="SessionId">会话标识；空表示写全局默认。</param>
/// <param name="ReasoningEffort">思考强度枚举名；null 表示清除覆盖。</param>
/// <param name="ContextTier">上下文预算档位（token）；null 表示清除覆盖。</param>
public sealed record SessionGenerationSettingsRequest
{
    /// <summary>会话标识；空表示写全局默认。</summary>
    public string? SessionId { get; init; }

    /// <summary>思考强度枚举名；null 表示清除覆盖。</summary>
    public string? ReasoningEffort { get; init; }

    /// <summary>上下文预算档位（token）；null 表示清除覆盖。</summary>
    public int? ContextTier { get; init; }
}