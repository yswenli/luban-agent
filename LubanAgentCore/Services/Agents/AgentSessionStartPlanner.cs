/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Agents
*文件名：AgentSessionStartPlanner
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：从 Agent 发起会话的完整决策：可见性、显式 / 默认项目解析、是否套用默认模型。
*
*      输入全部显式传入，工作区查询走 IAgentWorkspaceLookup 小缝，便于脱离数据库单测。
*
*****************************************************************************/

namespace LubanAgentCore.Services.Agents;

/// <summary>
/// 从 Agent 发起会话的输入。
/// </summary>
/// <param name="AgentOwnerId">Agent 作者标识。</param>
/// <param name="AgentVisibility">Agent 可见性：<c>private</c> 或 <c>shared</c>。</param>
/// <param name="AgentDefaultWorkspaceId">Agent 登记的默认项目，可为空。</param>
/// <param name="ViewerId">发起会话的查看者标识。</param>
/// <param name="RequestedWorkspaceId">查看者显式指定的项目，可为空。</param>
public sealed record AgentSessionStartRequest(
    string AgentOwnerId,
    string AgentVisibility,
    string? AgentDefaultWorkspaceId,
    string ViewerId,
    string? RequestedWorkspaceId);

/// <summary>
/// 从 Agent 发起会话的决策结果。
/// </summary>
/// <param name="WorkspaceId">选中的项目；失败时为 null。</param>
/// <param name="ApplyDefaultModel">是否套用 Agent 的默认模型（仅作者本人）。</param>
/// <param name="ErrorCode">失败错误码；成功时为 null。</param>
public sealed record AgentSessionStartPlan(string? WorkspaceId, bool ApplyDefaultModel, string? ErrorCode)
{
    /// <summary>没有可用项目：未显式指定，且默认项目对当前查看者不适用。</summary>
    public const string WorkspaceRequired = AgentSessionTarget.WorkspaceRequired;

    /// <summary>选中的项目是知识库类型，Agent 会话不支持。</summary>
    public const string WorkspaceLlmWiki = AgentSessionTarget.WorkspaceLlmWiki;

    /// <summary>显式指定的项目不存在或不属于查看者。</summary>
    public const string WorkspaceNotFound = "workspace_not_found";

    /// <summary>Agent 不存在、已删除，或他人的私有 Agent（不暴露存在性）。</summary>
    public const string AgentNotFound = "agent_not_found";

    /// <summary>
    /// 解析会话目标。
    /// </summary>
    /// <param name="request">显式输入的 Agent 与查看者信息。</param>
    /// <param name="lookup">按查看者维度查询项目的缝。</param>
    /// <returns>目标项目、是否套用默认模型与错误码。</returns>
    /// <remarks>
    /// 规则：他人私有 Agent 一律不可见；显式项目优先且必须是查看者自己的项目；
    /// 默认项目只对作者本人生效；知识库项目一律拒绝。
    /// </remarks>
    public static async Task<AgentSessionStartPlan> ResolveAsync(
        AgentSessionStartRequest request,
        IAgentWorkspaceLookup lookup)
    {
        ArgumentNullException.ThrowIfNull(request);
        ArgumentNullException.ThrowIfNull(lookup);

        var isOwner = string.Equals(request.AgentOwnerId, request.ViewerId, StringComparison.Ordinal);
        if (!isOwner && !string.Equals(request.AgentVisibility, SharedVisibility, StringComparison.Ordinal))
        {
            return new AgentSessionStartPlan(null, false, AgentNotFound);
        }

        // 显式指定的项目必须属于发起者；给了但查不到时不回退默认项目，避免悄悄开到别的目录
        AgentWorkspaceRef? requested = null;
        if (!string.IsNullOrWhiteSpace(request.RequestedWorkspaceId))
        {
            requested = await lookup
                .GetAsync(request.ViewerId, request.RequestedWorkspaceId.Trim())
                .ConfigureAwait(false);
            if (requested is null)
            {
                return new AgentSessionStartPlan(null, isOwner, WorkspaceNotFound);
            }
        }

        // 默认项目按用户维度存储，只有作者本人能用；他人共享一律现场选
        AgentWorkspaceRef? agentDefault = null;
        if (isOwner && !string.IsNullOrWhiteSpace(request.AgentDefaultWorkspaceId))
        {
            agentDefault = await lookup
                .GetAsync(request.ViewerId, request.AgentDefaultWorkspaceId.Trim())
                .ConfigureAwait(false);
        }

        var target = AgentSessionTarget.Resolve(isOwner, requested, agentDefault);
        return new AgentSessionStartPlan(target.WorkspaceId, target.ApplyDefaultModel, target.ErrorCode);
    }

    /// <summary>共享可见性。</summary>
    private const string SharedVisibility = "shared";
}