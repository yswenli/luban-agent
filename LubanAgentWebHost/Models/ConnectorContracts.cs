/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Models
*文件名：ConnectorContracts
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/17
*描述：连接器实例（资产化）的请求 / 响应模型
*
*****************************************************************************/

namespace LubanAgentWebHost.Models;

/// <summary>连接器提供方选项（下拉展示用）。</summary>
/// <param name="Key">提供方键（如 <c>aliyunDevOps</c>）。</param>
/// <param name="DisplayName">显示名；未登记时回落提供方键。</param>
public sealed record ConnectorProviderDto(string Key, string DisplayName);

/// <summary>连接器列表项。</summary>
/// <param name="Id">主键。</param>
/// <param name="Name">实例名（全局唯一）。</param>
/// <param name="Provider">提供方键。</param>
/// <param name="ProviderDisplayName">提供方显示名。</param>
/// <param name="Description">说明。</param>
/// <param name="Enabled">是否启用。</param>
/// <param name="Visibility">可见性：private / public / system。</param>
/// <param name="OwnerUserId">归属用户 id。</param>
/// <param name="OwnerUserName">归属用户显示名。</param>
/// <param name="CanWrite">当前用户能否修改（公开 / 内置条目的非归属人只读）。</param>
/// <param name="Settings">非敏感参数。</param>
/// <param name="CredentialKeys">已保存凭据键与固定掩码（不含明文）。</param>
public sealed record ConnectorListItemDto(
    long Id,
    string Name,
    string Provider,
    string ProviderDisplayName,
    string? Description,
    bool Enabled,
    string Visibility,
    string OwnerUserId,
    string? OwnerUserName,
    bool CanWrite,
    Dictionary<string, string?> Settings,
    List<ConnectorCredentialInfo> CredentialKeys);

/// <summary>保存连接器实例（新增或更新）。</summary>
public sealed record ConnectorSaveRequest
{
    /// <summary>主键；为 0 表示新增。</summary>
    public long Id { get; init; }

    /// <summary>实例名（新建可填；已有条目不可改名）。</summary>
    public string Name { get; init; } = string.Empty;

    /// <summary>提供方键。</summary>
    public string Provider { get; init; } = string.Empty;

    /// <summary>说明。</summary>
    public string? Description { get; init; }

    /// <summary>是否启用。</summary>
    public bool Enabled { get; init; } = true;

    /// <summary>可见性：private / public / system（仅管理员）。</summary>
    public string Visibility { get; init; } = CapabilityVisibility.Private;

    /// <summary>管理员代管时指定的归属用户；普通用户或本人留空。</summary>
    public string? OwnerUserId { get; init; }

    /// <summary>非敏感参数；疑似令牌必须使用 <c>$credential:&lt;键&gt;</c> 引用。</summary>
    public Dictionary<string, string?>? Settings { get; init; }

    /// <summary>凭据键值对（键为完整凭据键 <c>connector:&lt;实例名&gt;:&lt;字段&gt;</c>）；值为空或掩码表示不修改。</summary>
    public Dictionary<string, string?>? Credentials { get; init; }
}

/// <summary>删除连接器实例。</summary>
public sealed record ConnectorDeleteRequest
{
    /// <summary>主键。</summary>
    public long Id { get; init; }

    /// <summary>管理员代管时指定归属用户（仅作视角校验用，实际归属以资产行为准）。</summary>
    public string? OwnerUserId { get; init; }
}

/// <summary>测试连接：<see cref="Id"/> 优先；草稿模式仅在资产行已存在时可用。</summary>
public sealed record ConnectorTestRequest
{
    /// <summary>已保存资产主键；大于 0 时按下发资产测试。</summary>
    public long Id { get; init; }

    /// <summary>草稿实例名（资产行须已存在）。</summary>
    public string? Name { get; init; }

    /// <summary>草稿提供方键（留空取资产行）。</summary>
    public string? Provider { get; init; }

    /// <summary>管理员代管时指定归属用户；普通用户或本人留空。</summary>
    public string? OwnerUserId { get; init; }

    /// <summary>草稿非敏感参数（留空取资产行）。</summary>
    public Dictionary<string, string?>? Settings { get; init; }
}

/// <summary>测试连接结果。</summary>
/// <param name="Ok">是否初始化成功。</param>
/// <param name="McpCount">初始化成功后暴露的 MCP 数量。</param>
/// <param name="Message">可展示的结果说明。</param>
public sealed record ConnectorTestResultDto(bool Ok, int McpCount, string Message);
