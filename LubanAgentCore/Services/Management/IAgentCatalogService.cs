/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management
*文件名：IAgentCatalogService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：当前作用域可关联的技能 / MCP / 连接器目录；管理服务据此过滤未知 key
*
*      并计算详情里的能力状态。
*
*****************************************************************************/

using LubanAgentCore.Services.Management.Models;

namespace LubanAgentCore.Services.Management;

/// <summary>
/// 当前作用域的可关联能力目录。
/// </summary>
/// <param name="Skills">可用技能。</param>
/// <param name="Mcps">可用 MCP。</param>
/// <param name="Connectors">可用连接器。</param>
public sealed record AgentCatalog(
    IReadOnlyList<AgentCapability> Skills,
    IReadOnlyList<AgentCapability> Mcps,
    IReadOnlyList<AgentCapability> Connectors)
{
    /// <summary>空目录。</summary>
    public static AgentCatalog Empty { get; } = new([], [], []);
}

/// <summary>
/// 按作用域查询可关联能力目录。
/// </summary>
public interface IAgentCatalogService
{
    /// <summary>
    /// 查询能力目录。
    /// </summary>
    /// <param name="workspaceRoot">工作区根目录；null 表示只合并全局来源。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>技能、MCP 与连接器目录。</returns>
    Task<AgentCatalog> GetAsync(string? workspaceRoot, CancellationToken ct = default);
}
