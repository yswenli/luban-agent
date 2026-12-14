/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management.Models
*文件名：AgentModels
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：Agent 管理对外模型：用量、能力、摘要、详情、保存命令与同名冲突异常。
*
*****************************************************************************/

namespace LubanAgentCore.Services.Management.Models;

/// <summary>
/// Agent 可见性取值。
/// </summary>
public static class AgentVisibility
{
    /// <summary>仅作者可见。</summary>
    public const string Private = "private";

    /// <summary>全站可见（他人只读）。</summary>
    public const string Shared = "shared";
}

/// <summary>
/// Agent 用量摘要。
/// </summary>
/// <param name="Turns">使用次数：关联会话中用户消息的条数（共享 Agent 为全站合计）。</param>
/// <param name="Sessions">会话数：关联且未删除的会话数。</param>
/// <param name="Tokens">累计 Token：关联会话的 Token 之和。</param>
public sealed record AgentUsage(int Turns, int Sessions, long Tokens)
{
    /// <summary>空用量，用于没有会话的 Agent。</summary>
    public static AgentUsage Empty { get; } = new(0, 0, 0);
}

/// <summary>
/// Agent 引用的一项能力（技能 / MCP / 连接器）。
/// </summary>
/// <param name="Key">能力 key。</param>
/// <param name="Name">展示名；目录里没有该条目时回退为 key。</param>
/// <param name="State">
/// 状态：<c>enabled</c> 可用、<c>disabled</c> 已停用、<c>disconnected</c> 已启用但未连接、
/// <c>missing</c> 作者环境缺失、<c>author-only</c> 仅在作者环境可用。
/// </param>
public sealed record AgentCapability(string Key, string Name, string State)
{
    /// <summary>能力可用。</summary>
    public const string Enabled = "enabled";

    /// <summary>能力存在但已停用。</summary>
    public const string Disabled = "disabled";

    /// <summary>能力已启用但当前未连接（如未连接的 MCP）。</summary>
    public const string Disconnected = "disconnected";

    /// <summary>作者自己的目录里也找不到。</summary>
    public const string Missing = "missing";

    /// <summary>查看者不是作者，且其目录里找不到。</summary>
    public const string AuthorOnly = "author-only";
}

/// <summary>
/// Agent 列表行。
/// </summary>
/// <param name="AgentId">Agent 标识。</param>
/// <param name="Name">名称。</param>
/// <param name="GroupName">分组名；空串表示未分组。</param>
/// <param name="Description">一句话用途。</param>
/// <param name="Visibility"><c>private</c> 或 <c>shared</c>。</param>
/// <param name="IsOwner">查看者是否为作者。</param>
/// <param name="OwnerName">作者显示名；仅他人共享的 Agent 有值。</param>
/// <param name="Usage">用量摘要。</param>
public sealed record AgentSummary(
    string AgentId,
    string Name,
    string GroupName,
    string Description,
    string Visibility,
    bool IsOwner,
    string? OwnerName,
    AgentUsage Usage);

/// <summary>
/// Agent 详情里的最近会话。
/// </summary>
/// <param name="SessionId">会话标识。</param>
/// <param name="Title">会话标题。</param>
/// <param name="UpdatedAt">最近更新时间。</param>
/// <param name="TotalTokens">会话累计 Token。</param>
public sealed record AgentSessionRef(string SessionId, string Title, DateTime? UpdatedAt, int TotalTokens);

/// <summary>
/// Agent 详情。
/// </summary>
/// <param name="Summary">列表行信息与用量。</param>
/// <param name="Definition">行为定义。</param>
/// <param name="Provider">默认模型供应商（只读展示，非作者开会话时不套用）。</param>
/// <param name="ModelName">默认模型名（只读展示，非作者开会话时不套用）。</param>
/// <param name="DefaultWorkspaceId">默认项目（只读展示，非作者开会话时不套用）。</param>
/// <param name="Skills">技能引用与状态。</param>
/// <param name="Mcps">MCP 引用与状态。</param>
/// <param name="Connectors">连接器引用与状态。</param>
/// <param name="RecentSessions">当前查看者自己的最近会话。</param>
public sealed record AgentDetail(
    AgentSummary Summary,
    string Definition,
    string? Provider,
    string? ModelName,
    string? DefaultWorkspaceId,
    IReadOnlyList<AgentCapability> Skills,
    IReadOnlyList<AgentCapability> Mcps,
    IReadOnlyList<AgentCapability> Connectors,
    IReadOnlyList<AgentSessionRef> RecentSessions);

/// <summary>
/// 新建或更新 Agent 的命令。
/// </summary>
/// <param name="AgentId">为空表示新建；非空表示更新。</param>
/// <param name="Name">名称，同一用户同一分组内唯一。</param>
/// <param name="GroupName">分组名；空串表示未分组。</param>
/// <param name="Description">一句话用途。</param>
/// <param name="Definition">行为定义。</param>
/// <param name="Provider">默认模型供应商。</param>
/// <param name="ModelName">默认模型名。</param>
/// <param name="DefaultWorkspaceId">默认项目。</param>
/// <param name="SkillKeys">技能 key 集合。</param>
/// <param name="McpKeys">MCP key 集合。</param>
/// <param name="ConnectorKeys">连接器 key 集合。</param>
public sealed record SaveAgentCommand(
    string? AgentId,
    string Name,
    string GroupName,
    string Description,
    string Definition,
    string? Provider,
    string? ModelName,
    string? DefaultWorkspaceId,
    IReadOnlyList<string> SkillKeys,
    IReadOnlyList<string> McpKeys,
    IReadOnlyList<string> ConnectorKeys);

/// <summary>
/// 保存结果。
/// </summary>
/// <param name="AgentId">保存后的 Agent 标识。</param>
/// <param name="Warnings">校验中丢弃或清空内容时的提示。</param>
public sealed record SaveAgentResult(string AgentId, IReadOnlyList<string> Warnings);

/// <summary>
/// 复制结果。
/// </summary>
/// <param name="Summary">复制出的 Agent 列表行。</param>
/// <param name="Warnings">因当前用户环境不可用而被清空的默认值提示。</param>
public sealed record CopyAgentResult(AgentSummary Summary, IReadOnlyList<string> Warnings);

/// <summary>
/// 同一用户同一分组内已存在同名 Agent。
/// </summary>
public sealed class AgentNameConflictException : Exception
{
    /// <summary>
    /// 创建同名冲突异常。
    /// </summary>
    /// <param name="name">冲突的名称。</param>
    /// <param name="groupName">冲突所在分组；空串表示未分组。</param>
    public AgentNameConflictException(string name, string groupName)
        : base(string.IsNullOrEmpty(groupName)
            ? $"已存在同名 Agent：{name}"
            : $"分组「{groupName}」内已存在同名 Agent：{name}")
    {
        Name = name;
        GroupName = groupName;
    }

    /// <summary>冲突的名称。</summary>
    public string Name { get; }

    /// <summary>冲突所在分组；空串表示未分组。</summary>
    public string GroupName { get; }
}
