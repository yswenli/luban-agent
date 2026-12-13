/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentCore.Services.Management
*文件名： AgentCatalogService
*创建时间：2026/12/13
*描述：Agent 能力目录实现——按作用域合并技能、MCP 与连接器，并把各自启用状态
*      映射成 Agent 能力的 enabled / disabled。
*
*****************************************************************************/

namespace LubanAgentCore.Services.Management;

/// <summary>
/// Agent 能力目录实现：把三个管理服务的指定作用域列表合并为可关联能力。
/// </summary>
/// <remarks>
/// <c>workspaceRoot</c> 原样传给三个管理服务：它们的契约就是空根只合并全局与 config，
/// 本服务不自行拼全局路径。同一来源返回重复 key 时保留首个，避免下游按 key 建字典时抛异常。
/// </remarks>
public sealed class AgentCatalogService(
    ISkillManagementService skills,
    IMcpManagementService mcps,
    IConnectorManagementService connectors) : IAgentCatalogService
{
    /// <inheritdoc />
    public async Task<AgentCatalog> GetAsync(string? workspaceRoot, CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();

        var skillItems = await skills.ListAsync(workspaceRoot, ct).ConfigureAwait(false);
        var mcpItems = await mcps.ListAsync(workspaceRoot, ct).ConfigureAwait(false);
        var connectorItems = await connectors.ListAsync(workspaceRoot, ct).ConfigureAwait(false);

        return new AgentCatalog(
            Map(skillItems, s => s.Id, s => s.Name, s => s.IsEnabled),
            Map(mcpItems, m => m.Name, m => m.Name, m => m.IsEnabled && m.IsConnected),
            Map(connectorItems, c => c.Name, c => c.Name, c => c.State == ConnectorState.Enabled));
    }

    /// <summary>
    /// 把来源条目映射为能力项：保留首个 key，状态只取 <c>enabled</c> / <c>disabled</c>。
    /// </summary>
    private static IReadOnlyList<AgentCapability> Map<T>(
        IReadOnlyList<T> items,
        Func<T, string> keySelector,
        Func<T, string> nameSelector,
        Func<T, bool> enabledSelector)
    {
        if (items.Count == 0)
            return [];

        var seen = new HashSet<string>(StringComparer.Ordinal);
        var result = new List<AgentCapability>(items.Count);
        foreach (var item in items)
        {
            var key = keySelector(item);
            if (!seen.Add(key))
                continue;

            result.Add(new AgentCapability(
                key,
                nameSelector(item),
                enabledSelector(item) ? AgentCapability.Enabled : AgentCapability.Disabled));
        }

        return result;
    }
}