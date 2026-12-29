/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Entities
*文件名：DbScheduleTask
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：定时任务与执行记录实体
*
*****************************************************************************/

namespace LubanAgentCore.Entities;

/// <summary>
/// 定时任务：触发规则 + 关联智能体 + 执行指令。
/// </summary>
/// <remarks>
/// 时间列一律存服务器本地时间（<see cref="DateTimeKind.Unspecified"/>），不设时区列。
/// </remarks>
[SugarTable("ai_schedule_task", "定时任务")]
public class DbScheduleTask : EntityBase
{
    /// <summary>任务标识（GUID，唯一）。</summary>
    [SugarColumn(ColumnDescription = "任务标识", Length = 64, IsNullable = false,
        UniqueGroupNameList = new[] { "schedule_task_id_unique" })]
    public string TaskId { get; set; } = "";

    /// <summary>归属用户。</summary>
    [SugarColumn(ColumnDescription = "归属用户", Length = 64, IsNullable = false)]
    public string UserId { get; set; } = "";

    /// <summary>任务名称（不要求唯一，允许同名）。</summary>
    [SugarColumn(ColumnDescription = "名称", Length = 64, IsNullable = false)]
    public string Name { get; set; } = "";

    /// <summary>关联的智能体标识（作者本人私有）。</summary>
    [SugarColumn(ColumnDescription = "智能体标识", Length = 64, IsNullable = false)]
    public string AgentId { get; set; } = "";

    /// <summary>工作目录标识（非知识库工作区）。</summary>
    [SugarColumn(ColumnDescription = "工作目录标识", Length = 64, IsNullable = false)]
    public string WorkspaceId { get; set; } = "";

    /// <summary>执行指令。</summary>
    [SugarColumn(ColumnDescription = "执行指令", ColumnDataType = "text", IsNullable = false)]
    public string Prompt { get; set; } = "";

    /// <summary>触发类型：<c>Cron</c> 或 <c>Once</c>。</summary>
    [SugarColumn(ColumnDescription = "触发类型", Length = 16, IsNullable = false)]
    public string TriggerType { get; set; } = "Cron";

    /// <summary>5 段 cron 表达式；触发类型为 <c>Cron</c> 时非空。</summary>
    [SugarColumn(ColumnDescription = "Cron表达式", Length = 64, IsNullable = true)]
    public string? Cron { get; set; }

    /// <summary>一次性执行时间（服务器本地时间）；触发类型为 <c>Once</c> 时非空。</summary>
    [SugarColumn(ColumnDescription = "执行时间", IsNullable = true)]
    public DateTime? RunAt { get; set; }

    /// <summary>是否启用。</summary>
    [SugarColumn(ColumnDescription = "是否启用", IsNullable = false)]
    public bool Enabled { get; set; } = true;

    /// <summary>一次性任务已执行过（终态）；Cron 恒 false。</summary>
    [SugarColumn(ColumnDescription = "已完成", IsNullable = false)]
    public bool Completed { get; set; }

    /// <summary>每次任务新建会话；false 表示复用最近一次执行所用会话。</summary>
    [SugarColumn(ColumnDescription = "每次新建会话", IsNullable = false)]
    public bool NewSessionEachRun { get; set; } = true;

    /// <summary>重叠策略；当前版本固定为 <c>skip</c>。</summary>
    [SugarColumn(ColumnDescription = "重叠策略", Length = 16, IsNullable = false)]
    public string OverlapPolicy { get; set; } = "skip";

    /// <summary>单次执行超时（分钟），范围 1–1440。</summary>
    [SugarColumn(ColumnDescription = "超时分钟数", IsNullable = false)]
    public int TimeoutMinutes { get; set; } = 30;

    /// <summary>工具策略；当前版本固定为 <c>BypassPermissions</c>。</summary>
    [SugarColumn(ColumnDescription = "工具策略", Length = 32, IsNullable = false)]
    public string ToolPolicy { get; set; } = "BypassPermissions";

    /// <summary>下次应执行时刻（服务器本地时间）；停用时为 null。</summary>
    [SugarColumn(ColumnDescription = "下次执行时间", IsNullable = true)]
    public DateTime? NextRunAt { get; set; }

    /// <summary>最近一次触发（开始执行）时刻。</summary>
    [SugarColumn(ColumnDescription = "最近执行时间", IsNullable = true)]
    public DateTime? LastRunAt { get; set; }

    /// <summary>最近一次执行终态：<c>Success</c> / <c>Failed</c> / <c>Skipped</c>。</summary>
    [SugarColumn(ColumnDescription = "最近执行状态", Length = 16, IsNullable = true)]
    public string? LastRunStatus { get; set; }

    /// <summary>最近一次执行记录标识。</summary>
    [SugarColumn(ColumnDescription = "最近执行记录标识", Length = 64, IsNullable = true)]
    public string? LastRunId { get; set; }
}

/// <summary>
/// 定时任务的一次执行记录。
/// </summary>
[SugarTable("ai_schedule_run", "定时任务执行记录")]
public class DbScheduleRun : EntityBase
{
    /// <summary>执行记录标识（GUID，唯一）。</summary>
    [SugarColumn(ColumnDescription = "执行记录标识", Length = 64, IsNullable = false,
        UniqueGroupNameList = new[] { "schedule_run_id_unique" })]
    public string RunId { get; set; } = "";

    /// <summary>所属任务。</summary>
    [SugarColumn(ColumnDescription = "任务标识", Length = 64, IsNullable = false)]
    public string TaskId { get; set; } = "";

    /// <summary>归属用户（冗余，列表按用户过滤）。</summary>
    [SugarColumn(ColumnDescription = "归属用户", Length = 64, IsNullable = false)]
    public string UserId { get; set; } = "";

    /// <summary>本次使用的会话；确定会话后写入。</summary>
    [SugarColumn(ColumnDescription = "会话标识", Length = 64, IsNullable = true)]
    public string? SessionId { get; set; }

    /// <summary>触发来源：<c>Scheduled</c> / <c>Manual</c> / <c>CatchUp</c>。</summary>
    [SugarColumn(ColumnDescription = "触发来源", Length = 16, IsNullable = false)]
    public string TriggerKind { get; set; } = "Scheduled";

    /// <summary>执行状态：<c>Running</c> / <c>Success</c> / <c>Failed</c> / <c>Skipped</c>。</summary>
    [SugarColumn(ColumnDescription = "执行状态", Length = 16, IsNullable = false)]
    public string Status { get; set; } = "Running";

    /// <summary>开始时刻。</summary>
    [SugarColumn(ColumnDescription = "开始时间", IsNullable = false)]
    public DateTime StartedAt { get; set; }

    /// <summary>终态时刻。</summary>
    [SugarColumn(ColumnDescription = "结束时间", IsNullable = true)]
    public DateTime? EndedAt { get; set; }

    /// <summary>耗时毫秒。</summary>
    [SugarColumn(ColumnDescription = "耗时毫秒", IsNullable = true)]
    public int? DurationMs { get; set; }

    /// <summary>本轮 Token 合计。</summary>
    [SugarColumn(ColumnDescription = "Token合计", IsNullable = false)]
    public int TotalTokens { get; set; }

    /// <summary>助手正文摘要（截断）。</summary>
    [SugarColumn(ColumnDescription = "摘要", ColumnDataType = "text", IsNullable = true)]
    public string? Summary { get; set; }

    /// <summary>失败原因（截断）。</summary>
    [SugarColumn(ColumnDescription = "失败原因", ColumnDataType = "text", IsNullable = true)]
    public string? Error { get; set; }
}
