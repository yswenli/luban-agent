/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Models
*文件名：SettingsContracts
*版本号：V1.1.0.0
*唯一标识：精简
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/10
*修改时间：2026/12/21
*描述：设置页（技能联想 / 导入、用户级设置）的请求 / 响应模型
*
*****************************************************************************/

namespace LubanAgentWebHost.Models;

/// <summary>输入 <c>@</c> 时可选的技能（当前会话可用技能，只含启用项）。</summary>
/// <param name="Id">技能标识（插入输入框的文本）。</param>
/// <param name="Name">展示名。</param>
/// <param name="Description">描述。</param>
/// <param name="Category">分类。</param>
/// <param name="IsBuiltin">是否内置技能。</param>
public sealed record AvailableSkillDto(string Id, string Name, string Description, string Category, bool IsBuiltin);

/// <summary>输入 <c>@</c> 时可选的 MCP 服务器（当前会话可用，只含已启用且已连接项）。</summary>
/// <param name="Id">MCP 标识（插入输入框的文本）。</param>
/// <param name="Name">展示名。</param>
/// <param name="Description">描述。</param>
/// <param name="IsBuiltin">是否内置客户端。</param>
public sealed record AvailableMcpDto(string Id, string Name, string Description, bool IsBuiltin, bool Connected = false);

/// <summary>导入技能 ZIP 包。</summary>
public sealed record SkillImportRequest
{
    /// <summary>作用域（<c>global</c> 或工作区标识）。</summary>
    public string Scope { get; init; } = "global";

    /// <summary>原始文件名（仅用于提示，不参与落盘路径）。</summary>
    public string FileName { get; init; } = string.Empty;

    /// <summary>ZIP 内容的 Base64。</summary>
    public string ContentBase64 { get; init; } = string.Empty;
}

/// <summary>用户级设置项。</summary>
/// <param name="Key">设置键。</param>
/// <param name="Value">设置值（JSON 文本）。</param>
public sealed record UserSettingItemDto(string Key, string Value);

/// <summary>保存用户级设置。</summary>
public sealed record UserSettingSaveRequest
{
    /// <summary>设置键。</summary>
    public string Key { get; init; } = string.Empty;

    /// <summary>设置值（JSON 文本）。</summary>
    public string Value { get; init; } = string.Empty;
}
