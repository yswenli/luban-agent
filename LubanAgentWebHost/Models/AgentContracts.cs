/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Models
*文件名：AgentContracts
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：Agent 管理、能力目录与草稿对话接口的请求 / 响应模型
*
*****************************************************************************/

using LubanAgentCore.Models;
using LubanAgentCore.Services.Management.Models;

namespace LubanAgentWebHost.Models;

/// <summary>Agent 列表响应。</summary>
/// <param name="Items">当前用户可见的 Agent 列表行。</param>
public sealed record AgentListResponse(IReadOnlyList<AgentSummary> Items);

/// <summary>新建或更新 Agent 的请求。</summary>
/// <param name="AgentId">为空表示新建；非空表示更新。</param>
/// <param name="Name">名称。</param>
/// <param name="GroupName">分组名；空串表示未分组。</param>
/// <param name="Description">一句话描述。</param>
/// <param name="Definition">行为定义。</param>
/// <param name="Provider">默认模型供应商。</param>
/// <param name="ModelName">默认模型名。</param>
/// <param name="DefaultWorkspaceId">默认项目。</param>
/// <param name="SkillKeys">技能 key 集合。</param>
/// <param name="McpKeys">MCP key 集合。</param>
/// <param name="ConnectorKeys">连接器 key 集合。</param>
public sealed record AgentSaveRequest(
    string? AgentId,
    string? Name,
    string? GroupName,
    string? Description,
    string? Definition,
    string? Provider,
    string? ModelName,
    string? DefaultWorkspaceId,
    IReadOnlyList<string>? SkillKeys,
    IReadOnlyList<string>? McpKeys,
    IReadOnlyList<string>? ConnectorKeys);

/// <summary>只带 Agent 标识的请求（删除 / 复制）。</summary>
/// <param name="AgentId">Agent 标识。</param>
public sealed record AgentIdRequest(string? AgentId);

/// <summary>只更新 Agent 的名称与分组的请求（重命名 / 移动）。</summary>
/// <param name="AgentId">Agent 标识。</param>
/// <param name="Name">新名称。</param>
/// <param name="GroupName">目标分组；空串表示未分组。</param>
public sealed record AgentPatchMetaRequest(string? AgentId, string? Name, string? GroupName);

/// <summary>发布或取消发布请求。</summary>
/// <param name="AgentId">Agent 标识。</param>
/// <param name="Shared"><c>true</c> 发布为共享；<c>false</c> 取消发布。</param>
public sealed record AgentPublishRequest(string? AgentId, bool Shared);

/// <summary>从 Agent 发起会话的请求。</summary>
/// <param name="AgentId">Agent 标识。</param>
/// <param name="WorkspaceId">显式指定的项目；缺省时作者可用 Agent 的默认项目。</param>
public sealed record AgentStartSessionRequest(string? AgentId, string? WorkspaceId);

/// <summary>从 Agent 发起会话的响应。</summary>
/// <param name="SessionId">新建的会话标识。</param>
public sealed record AgentStartSessionResponse(string SessionId);

/// <summary>把已有会话切换到某个 Agent（或缺省清除）的请求。</summary>
/// <param name="SessionId">会话标识。</param>
/// <param name="AgentId">目标 Agent；空表示清除当前 Agent。</param>
public sealed record AgentAttachSessionRequest(string? SessionId, string? AgentId);

/// <summary>会话当前 Agent 的响应。</summary>
/// <param name="Agent">当前 Agent 的列表行；未绑定或已不可见时为 null。</param>
public sealed record AgentSessionAgentResponse(AgentSummary? Agent);

/// <summary>能力目录响应。</summary>
/// <param name="Skills">可关联技能。</param>
/// <param name="Mcps">可关联 MCP。</param>
/// <param name="Connectors">可关联连接器。</param>
public sealed record AgentCatalogResponse(
    IReadOnlyList<AgentCapability> Skills,
    IReadOnlyList<AgentCapability> Mcps,
    IReadOnlyList<AgentCapability> Connectors);

/// <summary>
/// 单条活跃会话状态（侧栏批量展示运行 / 待授权 / 待提问指示）。
/// </summary>
/// <param name="SessionId">所属会话。</param>
/// <param name="RunId">本轮标识。</param>
/// <param name="StartedAt">轮次开始时间。</param>
/// <param name="Kind">状态：<c>running</c> / <c>waiting_approval</c> / <c>waiting_question</c>。</param>
/// <param name="InteractionId">授权 / 提问交互标识。</param>
/// <param name="ToolName">待授权工具名。</param>
/// <param name="QuestionCount">待回答问题数量。</param>
/// <param name="ExpiresAt">等待交互截止时刻；永久等待或运行中为空。</param>
public sealed record AgentActiveStatusItem(
    string SessionId,
    string RunId,
    DateTimeOffset StartedAt,
    string Kind,
    string? InteractionId,
    string? ToolName,
    int? QuestionCount,
    DateTimeOffset? ExpiresAt);

/// <summary>开始草稿对话的响应。</summary>
/// <param name="DraftId">草稿标识。</param>
/// <param name="Reply">固定开场白。</param>
/// <param name="Draft">空草稿。</param>
public sealed record AgentDraftStartResponse(string DraftId, string Reply, AgentDraftData Draft);

/// <summary>草稿对话的一轮请求。</summary>
/// <param name="DraftId">草稿标识。</param>
/// <param name="Message">用户本轮输入。</param>
public sealed record AgentDraftChatRequest(string? DraftId, string? Message);

/// <summary>草稿对话的一轮响应。</summary>
/// <param name="Reply">给用户看的自然语言回复。</param>
/// <param name="Draft">与上一版合并后的草稿。</param>
/// <param name="Warnings">解析与校验中的降级提示。</param>
public sealed record AgentDraftChatResponse(
    string Reply,
    AgentDraftData Draft,
    IReadOnlyList<string> Warnings);

/// <summary>结束草稿对话的请求。</summary>
/// <param name="DraftId">草稿标识。</param>
/// <param name="Draft">草稿卡上的最终字段；缺省时按服务端保存的草稿创建。</param>
public sealed record AgentDraftFinishRequest(string? DraftId, AgentDraftData? Draft);

/// <summary>重命名分组的请求。</summary>
/// <param name="From">原分组名。</param>
/// <param name="To">新分组名；空串表示移到未分组。</param>
public sealed record AgentGroupRenameRequest(string? From, string? To);