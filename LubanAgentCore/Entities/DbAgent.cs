/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Entities
*文件名：DbAgent
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：AI Agent 与草稿对话实体
*
*****************************************************************************/

namespace LubanAgentCore.Entities;

/// <summary>
/// 用户创建的 AI Agent（人设 + 能力引用 + 默认模型/项目）。
/// </summary>
/// <remarks>
/// 同一用户同一分组内的名称唯一性由保存前查重保证，不建整表唯一索引：
/// 软删除的历史行会继续占用名称，删除后就无法用同一名称重建。
/// </remarks>
[SugarTable("ai_agent", "AI Agent")]
public class DbAgent : EntityBase
{
    /// <summary>Agent 标识（GUID，唯一）。</summary>
    [SugarColumn(ColumnDescription = "Agent标识", Length = 64, IsNullable = false,
        UniqueGroupNameList = new[] { "agent_id_unique" })]
    public string AgentId { get; set; } = "";

    /// <summary>归属用户（共享 Agent 也有 owner）。</summary>
    [SugarColumn(ColumnDescription = "归属用户", Length = 64, IsNullable = false)]
    public string UserId { get; set; } = "";

    /// <summary>分组名；空串表示未分组。</summary>
    /// <remarks>不用 NULL，避免「未分组」与「无值」出现两套判断口径。</remarks>
    [SugarColumn(ColumnDescription = "分组名", Length = 64, IsNullable = false)]
    public string GroupName { get; set; } = "";

    /// <summary>Agent 名称（同一用户同一分组内唯一，不含已软删除行）。</summary>
    [SugarColumn(ColumnDescription = "名称", Length = 64, IsNullable = false)]
    public string Name { get; set; } = "";

    /// <summary>一句话用途。</summary>
    [SugarColumn(ColumnDescription = "描述", Length = 200, IsNullable = true)]
    public string? Description { get; set; }

    /// <summary>行为定义（系统提示词正文）。</summary>
    [SugarColumn(ColumnDescription = "行为定义", ColumnDataType = "text", IsNullable = false)]
    public string Definition { get; set; } = "";

    /// <summary>已引用的技能 key（JSON 字符串数组）。</summary>
    [SugarColumn(ColumnDescription = "技能引用", ColumnDataType = "text", IsNullable = true)]
    public string? SkillKeys { get; set; }

    /// <summary>已引用的规则 key（JSON 字符串数组）。</summary>
    [SugarColumn(ColumnDescription = "规则引用", ColumnDataType = "text", IsNullable = true)]
    public string? RuleKeys { get; set; }

    /// <summary>已引用的 MCP key（JSON 字符串数组）。</summary>
    [SugarColumn(ColumnDescription = "MCP引用", ColumnDataType = "text", IsNullable = true)]
    public string? McpKeys { get; set; }

    /// <summary>已引用的连接器 key（JSON 字符串数组）。</summary>
    [SugarColumn(ColumnDescription = "连接器引用", ColumnDataType = "text", IsNullable = true)]
    public string? ConnectorKeys { get; set; }

    /// <summary>默认项目；空表示每次开聊时选。</summary>
    [SugarColumn(ColumnDescription = "默认项目", Length = 64, IsNullable = true)]
    public string? DefaultWorkspaceId { get; set; }

    /// <summary>默认模型供应商；空表示跟随全局。</summary>
    [SugarColumn(ColumnDescription = "Provider", Length = 64, IsNullable = true)]
    public string? Provider { get; set; }

    /// <summary>默认模型名；空表示跟随全局。</summary>
    [SugarColumn(ColumnDescription = "模型名称", Length = 128, IsNullable = true)]
    public string? ModelName { get; set; }

    /// <summary>可见性：<c>private</c> 仅自己可见，<c>shared</c> 全站可查看（只读）。</summary>
    [SugarColumn(ColumnDescription = "可见性", Length = 16, IsNullable = false)]
    public string Visibility { get; set; } = "private";

    /// <summary>首次发布 / 最近发布时间。</summary>
    [SugarColumn(ColumnDescription = "发布时间", IsNullable = true)]
    public DateTime? PublishedAt { get; set; }

    /// <summary>组内排序值。</summary>
    [SugarColumn(ColumnDescription = "组内排序", IsNullable = false)]
    public int SortOrder { get; set; }
}

/// <summary>
/// Agent 创建对话的草稿：多轮消息与当前草稿 JSON。
/// </summary>
/// <remarks>
/// 草稿对话不计入会话列表与用量统计，token 只累计在本表。
/// </remarks>
[SugarTable("ai_agent_draft", "AI Agent 草稿")]
public class DbAgentDraft : EntityBase
{
    /// <summary>草稿标识（GUID）。</summary>
    [SugarColumn(ColumnDescription = "草稿标识", Length = 64, IsNullable = false)]
    public string DraftId { get; set; } = "";

    /// <summary>归属用户。</summary>
    [SugarColumn(ColumnDescription = "归属用户", Length = 64, IsNullable = false)]
    public string UserId { get; set; } = "";

    /// <summary>消息数组（JSON，上限 40 条）。</summary>
    [SugarColumn(ColumnDescription = "消息", ColumnDataType = "text", IsNullable = false)]
    public string Messages { get; set; } = "";

    /// <summary>当前草稿（JSON，与接口返回结构同构）。</summary>
    [SugarColumn(ColumnDescription = "草稿", ColumnDataType = "text", IsNullable = false)]
    public string Draft { get; set; } = "";

    /// <summary>草稿对话累计 token（不并入会话统计）。</summary>
    [SugarColumn(ColumnDescription = "累计Token", IsNullable = false)]
    public int TotalTokens { get; set; }
}