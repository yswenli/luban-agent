/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Agents
*文件名：AgentSessionTarget
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：从 Agent 发起会话时的目标解析——决定用哪个工作区、是否套用 Agent 默认模型、
*
*      失败时返回哪个错误码；纯计算，不依赖存储。
*      另附工作区引用模型与查询抽象，供宿主按用户维度查工作区。
*
*****************************************************************************/

using LubanAgentCore.Models;

namespace LubanAgentCore.Services.Agents;

/// <summary>
/// 工作区引用：会话发起时只需要标识、类型与展示信息，不携带完整工作区实体。
/// </summary>
/// <param name="WorkspaceId">工作区标识。</param>
/// <param name="Type">工作区类型，取值见 <see cref="WorkspaceTypes"/>。</param>
/// <param name="Name">工作区名称，仅用于展示。</param>
/// <param name="RootPath">工作区根目录，仅用于展示与提示。</param>
public sealed record AgentWorkspaceRef(string WorkspaceId, string Type, string Name = "", string RootPath = "");

/// <summary>
/// 会话目标解析结果。
/// </summary>
/// <param name="WorkspaceId">选中的工作区标识；解析失败时为 null。</param>
/// <param name="ApplyDefaultModel">是否套用 Agent 的默认模型。</param>
/// <param name="ErrorCode">失败错误码；成功时为 null。</param>
public sealed record AgentSessionTarget(string? WorkspaceId, bool ApplyDefaultModel, string? ErrorCode)
{
    /// <summary>
    /// 没有可用工作区：调用方未指定，且默认工作区对该调用方不适用。
    /// </summary>
    public const string WorkspaceRequired = "workspace_required";

    /// <summary>
    /// 选中的工作区是知识库类型，Agent 会话不支持。
    /// </summary>
    public const string WorkspaceLlmWiki = "workspace_llm_wiki";

    /// <summary>
    /// 解析会话目标。
    /// </summary>
    /// <param name="callerIsOwner">调用方是否为 Agent 作者。</param>
    /// <param name="requested">调用方显式指定的工作区，未指定传 null。</param>
    /// <param name="agentDefault">Agent 的默认工作区，未配置传 null。</param>
    /// <returns>解析结果。</returns>
    public static AgentSessionTarget Resolve(bool callerIsOwner, AgentWorkspaceRef? requested, AgentWorkspaceRef? agentDefault)
    {
        // 显式指定优先；默认工作区按用户维度存储，只有作者本人能用
        var selected = requested ?? (callerIsOwner ? agentDefault : null);
        if (selected is null)
        {
            return new AgentSessionTarget(null, callerIsOwner, WorkspaceRequired);
        }

        if (selected.Type == WorkspaceTypes.LlmWiki)
        {
            return new AgentSessionTarget(null, callerIsOwner, WorkspaceLlmWiki);
        }

        return new AgentSessionTarget(selected.WorkspaceId, callerIsOwner, null);
    }
}

/// <summary>
/// 按用户维度查询工作区，供会话发起时校验与展示。
/// </summary>
public interface IAgentWorkspaceLookup
{
    /// <summary>
    /// 查询指定用户下的单个工作区。
    /// </summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="workspaceId">工作区标识。</param>
    /// <returns>找到时返回工作区引用，否则返回 null。</returns>
    Task<AgentWorkspaceRef?> GetAsync(string userId, string workspaceId);

    /// <summary>
    /// 列出指定用户下的全部工作区。
    /// </summary>
    /// <param name="userId">用户标识。</param>
    /// <returns>工作区引用列表。</returns>
    Task<IReadOnlyList<AgentWorkspaceRef>> ListAsync(string userId);
}