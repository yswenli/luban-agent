/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management
*文件名： IConnectorManagementService
*版本号： V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/10/27
*描述：连接器管理（厂商实现的声明、启用与探测）。 方法面 = 现有 Codex 设置页的能力，不新增能力。
*
*=================================================
*修改标记
*修改时间：2026/10/27
*修改人： yswenli
*版本号： V1.0.0.0
*描述：连接器管理（厂商实现的声明、启用与探测）。 方法面 = 现有 Codex 设置页的能力，不新增能力。
*
*****************************************************************************/

namespace LubanAgentCore.Services.Management;

/// <summary>
/// 连接器管理（厂商实现的声明、启用与探测）。
/// 方法面 = 现有 Codex 设置页的能力，不新增能力。
/// </summary>
public interface IConnectorManagementService
{
    /// <summary>已声明的连接器及状态。</summary>
    /// <param name="workspaceRoot">工作区根；为 null 时只合并全局与 config 声明。</param>
    /// <param name="ct">取消令牌。</param>
    Task<IReadOnlyList<ConnectorStatus>> ListAsync(string? workspaceRoot = null, CancellationToken ct = default);

    /// <summary>新增或更新连接器配置（启用状态只能落在工作区）。</summary>
    /// <param name="config">连接器配置。</param>
    /// <param name="workspaceRoot">工作区根；为空时直接失败。</param>
    /// <param name="ct">取消令牌。</param>
    Task AddAsync(ConnectorConfig config, string? workspaceRoot = null, CancellationToken ct = default);

    /// <summary>删除连接器配置（启用状态只能落在工作区）。</summary>
    /// <param name="name">连接器名。</param>
    /// <param name="workspaceRoot">工作区根；为空时直接失败。</param>
    /// <param name="ct">取消令牌。</param>
    Task DeleteAsync(string name, string? workspaceRoot = null, CancellationToken ct = default);

    /// <summary>启用/停用连接器。</summary>
    /// <param name="name">连接器名。</param>
    /// <param name="enabled">是否启用。</param>
    /// <param name="workspaceRoot">工作区根；为空时直接失败。</param>
    /// <param name="ct">取消令牌。</param>
    Task SetEnabledAsync(string name, bool enabled, string? workspaceRoot = null, CancellationToken ct = default);

    /// <summary>探测连接器暴露的 MCP 服务器与凭据是否可用。</summary>
    /// <param name="name">连接器名。</param>
    /// <param name="workspaceRoot">工作区根；为 null 时只按 config.json 声明探测。</param>
    /// <param name="ct">取消令牌。</param>
    Task<ConnectorTestResult> TestAsync(string name, string? workspaceRoot = null, CancellationToken ct = default);
}