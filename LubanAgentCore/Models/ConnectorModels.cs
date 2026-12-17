/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Models
*文件名：ConnectorModels
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/17
*描述：连接器资产传输模型
*
*****************************************************************************/

namespace LubanAgentCore.Models;

/// <summary>
/// 连接器凭据键的脱敏信息：只暴露键名与固定掩码，不回传明文。
/// </summary>
public class ConnectorCredentialInfo
{
    /// <summary>完整凭据键（connector:&lt;实例名&gt;:&lt;字段&gt;）。</summary>
    public string Key { get; set; } = "";

    /// <summary>固定掩码占位符。</summary>
    public string Masked { get; set; } = "******";
}

/// <summary>
/// 连接器资产列表项。CanWrite 反映当前用户能否修改（公开/内置条目的非归属人只读）。
/// </summary>
public class ConnectorAssetItem
{
    /// <summary>主键。</summary>
    public long Id { get; set; }

    /// <summary>实例名（全局唯一）。</summary>
    public string Name { get; set; } = "";

    /// <summary>提供方键。</summary>
    public string Provider { get; set; } = "";

    /// <summary>说明。</summary>
    public string? Description { get; set; }

    /// <summary>是否启用。</summary>
    public bool Enabled { get; set; } = true;

    /// <summary>可见性：private / public / system。</summary>
    public string Visibility { get; set; } = CapabilityVisibility.Private;

    /// <summary>归属用户 id。</summary>
    public string OwnerUserId { get; set; } = "";

    /// <summary>归属用户显示名。</summary>
    public string? OwnerUserName { get; set; }

    /// <summary>当前用户能否修改。</summary>
    public bool CanWrite { get; set; }

    /// <summary>非敏感参数（不区分大小写）。</summary>
    public Dictionary<string, string?> Settings { get; set; } = new(StringComparer.OrdinalIgnoreCase);

    /// <summary>归属用户下该连接器已保存的凭据键与掩码。</summary>
    public List<ConnectorCredentialInfo> CredentialKeys { get; set; } = [];
}

/// <summary>
/// 连接器资产保存请求。
/// </summary>
public class ConnectorAssetSaveRequest
{
    /// <summary>主键；为 0 表示新增。</summary>
    public long Id { get; set; }

    /// <summary>实例名（新增可填；已有条目不可改名）。</summary>
    public string Name { get; set; } = "";

    /// <summary>提供方键。</summary>
    public string Provider { get; set; } = "";

    /// <summary>说明。</summary>
    public string? Description { get; set; }

    /// <summary>是否启用。</summary>
    public bool Enabled { get; set; } = true;

    /// <summary>可见性。</summary>
    public string Visibility { get; set; } = CapabilityVisibility.Private;

    /// <summary>管理员代管时指定归属用户；留空时新增归当前用户、更新保持原归属。</summary>
    public string? OwnerUserId { get; set; }

    /// <summary>非敏感参数；疑似令牌必须使用 $credential:&lt;键&gt; 引用。</summary>
    public Dictionary<string, string?>? Settings { get; set; }

    /// <summary>
    /// 凭据键值对（键为完整凭据键 connector:&lt;实例名&gt;:&lt;字段&gt;）。
    /// 值为空或掩码表示不修改。
    /// </summary>
    public Dictionary<string, string?>? Credentials { get; set; }
}
