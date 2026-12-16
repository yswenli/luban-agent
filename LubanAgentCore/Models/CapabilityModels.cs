/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Models
*文件名：CapabilityModels
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：能力资产传输模型
*
*****************************************************************************/

namespace LubanAgentCore.Models;

/// <summary>
/// 能力类别。
/// </summary>
public static class CapabilityKind
{
    /// <summary>规则。</summary>
    public const string Rule = "rule";

    /// <summary>技能。</summary>
    public const string Skill = "skill";

    /// <summary>MCP 服务。</summary>
    public const string Mcp = "mcp";

    /// <summary>全部类别。</summary>
    public static readonly string[] All = [Rule, Skill, Mcp];
}

/// <summary>
/// 能力资产列表项。管理员视图下 CanWrite 反映当前用户能否修改。
/// </summary>
public class CapabilityListItem
{
    /// <summary>主键。</summary>
    public long Id { get; set; }

    /// <summary>类别。</summary>
    public string Kind { get; set; } = "";

    /// <summary>名称。</summary>
    public string Name { get; set; } = "";

    /// <summary>说明。</summary>
    public string? Description { get; set; }

    /// <summary>归属用户 id。</summary>
    public string OwnerUserId { get; set; } = "";

    /// <summary>归属用户显示名。</summary>
    public string? OwnerUserName { get; set; }

    /// <summary>可见性。</summary>
    public string Visibility { get; set; } = CapabilityVisibility.Private;

    /// <summary>是否启用。</summary>
    public bool Enabled { get; set; }

    /// <summary>当前用户能否修改；公开非本人为 false（界面显示只读）。</summary>
    public bool CanWrite { get; set; }

    /// <summary>更新时间。</summary>
    public DateTime? UpdateTime { get; set; }

    /// <summary>专有字段集合（按类别解释）。</summary>
    public Dictionary<string, object?> Extra { get; set; } = [];
}

/// <summary>
/// 能力资产保存请求。
/// </summary>
public class CapabilitySaveRequest
{
    /// <summary>主键；为 0 表示新增。</summary>
    public long Id { get; set; }

    /// <summary>名称。</summary>
    public string Name { get; set; } = "";

    /// <summary>说明。</summary>
    public string? Description { get; set; }

    /// <summary>可见性。</summary>
    public string Visibility { get; set; } = CapabilityVisibility.Private;

    /// <summary>是否启用。</summary>
    public bool Enabled { get; set; } = true;

    /// <summary>管理员代管时指定归属用户；留空表示归属当前用户。</summary>
    public string? OwnerUserId { get; set; }

    /// <summary>专有字段集合（按类别解释）。</summary>
    public Dictionary<string, string?> Extra { get; set; } = [];
}

/// <summary>
/// 技能附件写入项。
/// </summary>
public class CapabilitySkillFileInput
{
    /// <summary>相对技能根目录的路径，统一正斜杠。</summary>
    public string RelativePath { get; set; } = "";

    /// <summary>文本内容；二进制为 Base64。</summary>
    public string? Content { get; set; }

    /// <summary>是否为二进制。</summary>
    public bool IsBinary { get; set; }

    /// <summary>字节数。</summary>
    public long Size { get; set; }
}

/// <summary>
/// 用户简要信息，用于归属列展示。
/// </summary>
public class CapabilityOwnerInfo
{
    /// <summary>用户 id。</summary>
    public string UserId { get; set; } = "";

    /// <summary>显示名。</summary>
    public string DisplayName { get; set; } = "";
}