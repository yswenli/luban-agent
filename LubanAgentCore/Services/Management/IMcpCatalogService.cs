/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management
*文件名：IMcpCatalogService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/25
*描述：当前会话可用 MCP 服务器查询（三端 @ MCP 候选的唯一数据源）。
*
*****************************************************************************/

namespace LubanAgentCore.Services.Management;

/// <summary>
/// 当前会话可用 MCP 服务器查询。
/// </summary>
/// <remarks>
/// 数据源是会话 / 工作区作用域的 <see cref="IMcpManagementService"/> 合并视图：
/// 只返回「已启用」的 MCP 服务器并附带连接状态，与设置页的数据库资产视图口径不同。
/// </remarks>
public interface IMcpCatalogService
{
    /// <summary>
    /// 列出当前可手动引用的 MCP 服务器。
    /// </summary>
    /// <param name="sessionId">
    /// 会话标识；非空时按该会话绑定的工作区取数，为空或未绑定工作区时只保留全局来源。
    /// </param>
    /// <param name="workspaceId">
    /// 草稿会话所属工作区；<paramref name="sessionId"/> 为空时按它解析工作区根目录。
    /// </param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>已启用的 MCP 服务器清单（含连接状态）。</returns>
    Task<IReadOnlyList<AvailableMcpItem>> ListLoadedAsync(
        string? sessionId = null,
        string? workspaceId = null,
        CancellationToken ct = default);
}
