/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Models
*文件名：AgentDraft
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：Agent 创建对话的草稿数据、能力目录与单轮解析结果。
*
*****************************************************************************/

namespace LubanAgentCore.Models;

/// <summary>
/// 对话产出的 Agent 草稿。字段与保存结构同构，便于草稿卡直接回填。
/// </summary>
/// <param name="Name">Agent 名称。</param>
/// <param name="GroupName">分组名；空串表示未分组。</param>
/// <param name="Description">一句话描述。</param>
/// <param name="Definition">行为定义（人设与规则）。</param>
/// <param name="Provider">默认模型供应商；null 表示跟随全局。</param>
/// <param name="ModelName">默认模型名；null 表示跟随全局。</param>
/// <param name="DefaultWorkspaceId">默认项目；null 表示每次开聊时选。</param>
/// <param name="SkillKeys">已引用的技能 key。</param>
/// <param name="McpKeys">已引用的 MCP key。</param>
/// <param name="ConnectorKeys">已引用的连接器 key。</param>
public sealed record AgentDraftData(
    string Name,
    string GroupName,
    string Description,
    string Definition,
    string? Provider,
    string? ModelName,
    string? DefaultWorkspaceId,
    IReadOnlyList<string> SkillKeys,
    IReadOnlyList<string> McpKeys,
    IReadOnlyList<string> ConnectorKeys)
{
    /// <summary>
    /// 空草稿，用于新建对话的起始值与解析失败时的兜底。
    /// </summary>
    public static AgentDraftData Empty { get; } = new(
        string.Empty,
        string.Empty,
        string.Empty,
        string.Empty,
        null,
        null,
        null,
        Array.Empty<string>(),
        Array.Empty<string>(),
        Array.Empty<string>());
}

/// <summary>
/// 草稿可引用的能力目录；解析时据此丢弃未知 key。
/// </summary>
/// <param name="SkillKeys">可选的技能 key。</param>
/// <param name="McpKeys">可选的 MCP key。</param>
/// <param name="ConnectorKeys">可选的连接器 key。</param>
/// <param name="WorkspaceIds">当前用户可见的项目 id。</param>
public sealed record AgentDraftCatalog(
    IReadOnlyList<string> SkillKeys,
    IReadOnlyList<string> McpKeys,
    IReadOnlyList<string> ConnectorKeys,
    IReadOnlyList<string> WorkspaceIds);

/// <summary>
/// 草稿对话的单轮结果。
/// </summary>
/// <param name="Reply">给用户看的自然语言回复。</param>
/// <param name="Draft">与上一版合并后的草稿。</param>
/// <param name="Warnings">解析与校验中的降级提示，供前端展示。</param>
public sealed record AgentDraftTurn(
    string Reply,
    AgentDraftData Draft,
    IReadOnlyList<string> Warnings);