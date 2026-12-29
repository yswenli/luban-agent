/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Entities
*文件名：DbSession
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/7/27
*描述：Session 数据库实体
*
*****************************************************************************/

namespace LubanAgentCore.Entities;

/// <summary>
/// 会话实体
/// </summary>
[SugarTable("ai_session", "AI 会话")]
public class DbSession : EntityBase
{
    /// <summary>
    /// 会话ID（唯一标识）
    /// </summary>
    [SugarColumn(ColumnDescription = "会话ID", Length = 64, IsNullable = false, UniqueGroupNameList = new[] { "session_id_unique" })]
    public string SessionId { get; set; } = "";

    /// <summary>
    /// 用户ID
    /// </summary>
    [SugarColumn(ColumnDescription = "用户ID", Length = 64, IsNullable = true)]
    public string? UserId { get; set; }

    /// <summary>
    /// 会话标题
    /// </summary>
    [SugarColumn(ColumnDescription = "会话标题", Length = 256, IsNullable = true)]
    public string? Title { get; set; }

    /// <summary>
    /// 模型名称
    /// </summary>
    [SugarColumn(ColumnDescription = "模型名称", Length = 128, IsNullable = true)]
    public string? ModelName { get; set; }

    /// <summary>
    /// Provider 名称
    /// </summary>
    [SugarColumn(ColumnDescription = "Provider", Length = 64, IsNullable = true)]
    public string? Provider { get; set; }

    /// <summary>
    /// 消息数量
    /// </summary>
    [SugarColumn(ColumnDescription = "消息数量", IsNullable = false)]
    public int MessageCount { get; set; } = 0;

    /// <summary>
    /// 总 Token 数
    /// </summary>
    [SugarColumn(ColumnDescription = "总Token数", IsNullable = false)]
    public int TotalTokens { get; set; } = 0;

    /// <summary>
    /// 自动命名（标题生成）消耗的 Token；未触发或未采集到时为 null。
    /// </summary>
    [SugarColumn(ColumnDescription = "标题Token数", IsNullable = true)]
    public int? TitleTokens { get; set; }

    /// <summary>
    /// 当前上下文占用（最近一次真实请求的输入 Token；手动压缩后为压缩估算，下一轮请求后覆盖）；未采集到时为 null。
    /// </summary>
    [SugarColumn(ColumnDescription = "最近输入Token", IsNullable = true)]
    public int? LastInputTokens { get; set; }

    /// <summary>
    /// 工作区ID
    /// </summary>
    [SugarColumn(ColumnDescription = "工作区ID", Length = 64, IsNullable = true)]
    public string? WorkspaceId { get; set; }

    /// <summary>
    /// 会话单独选择的思考强度（ReasoningEffort 枚举名）；空表示跟随全局默认。
    /// </summary>
    [SugarColumn(ColumnDescription = "思考强度", Length = 32, IsNullable = true)]
    public string? ReasoningEffort { get; set; }

    /// <summary>
    /// 会话单独选择的上下文预算档位（token）；空表示跟随全局默认。
    /// </summary>
    [SugarColumn(ColumnDescription = "上下文档位", IsNullable = true)]
    public int? ContextTier { get; set; }

    /// <summary>
    /// 会话来源 Agent 标识；空表示不是从 Agent 打开的会话。
    /// </summary>
    /// <remarks>
    /// 只记录来源，不设外键：Agent 被软删除后历史会话仍然保留，读取时按空处理。
    /// </remarks>
    [SugarColumn(ColumnDescription = "Agent标识", Length = 64, IsNullable = true)]
    public string? AgentId { get; set; }

    /// <summary>
    /// 由定时任务创建或复用时的任务标识；空表示普通会话。
    /// </summary>
    /// <remarks>
    /// 空串哨兵：写入用空串而非 NULL，「清除关联」才能确定落库；读取侧统一用
    /// <c>IsNullOrEmpty</c> 判断，旧库补列的 NULL 一并视为空。
    /// </remarks>
    [SugarColumn(ColumnDescription = "定时任务标识", Length = 64, IsNullable = true)]
    public string? ScheduleTaskId { get; set; }

    /// <summary>
    /// 会话待办权威状态 JSON（TodoState：revision / updatedAt / nextId / todos）；空表示从未建立待办。
    /// </summary>
    [SugarColumn(ColumnDescription = "待办状态", ColumnDataType = "text", IsNullable = true)]
    public string? TodoStateJson { get; set; }

    /// <summary>会话待办单调版本号（与 TodoStateJson 同步维护）。</summary>
    [SugarColumn(ColumnDescription = "待办版本", IsNullable = true)]
    public int? TodoRevision { get; set; }

    /// <summary>会话待办最近提交时刻（Unix 毫秒）。</summary>
    [SugarColumn(ColumnDescription = "待办更新时间", IsNullable = true)]
    public long? TodoUpdatedAt { get; set; }
}

/// <summary>
/// 会话消息实体
/// </summary>
[SugarTable("ai_session_message", "AI 会话消息")]
public class DbSessionMessage : EntityBase
{
    /// <summary>
    /// 会话ID
    /// </summary>
    [SugarColumn(ColumnDescription = "会话ID", Length = 64, IsNullable = false)]
    public string SessionId { get; set; } = "";

    /// <summary>
    /// 消息角色（user, assistant, system, tool）
    /// </summary>
    [SugarColumn(ColumnDescription = "消息角色", Length = 32, IsNullable = false)]
    public string Role { get; set; } = "";

    /// <summary>
    /// 消息内容
    /// </summary>
    [SugarColumn(ColumnDescription = "消息内容", ColumnDataType = "text", IsNullable = false)]
    public string Content { get; set; } = "";

    /// <summary>
    /// AI 思考内容（reasoning，仅 assistant 消息可能有）
    /// </summary>
    [SugarColumn(ColumnDescription = "思考内容", ColumnDataType = "text", IsNullable = true)]
    public string? Thinking { get; set; }

    /// <summary>
    /// 有序段落 JSON（思考/正文/工具调用按发生顺序，仅 assistant 消息可能有）
    /// </summary>
    [SugarColumn(ColumnDescription = "有序段落", ColumnDataType = "text", IsNullable = true)]
    public string? Segments { get; set; }

    /// <summary>
    /// Token 数量（本轮合计）
    /// </summary>
    [SugarColumn(ColumnDescription = "Token数量", IsNullable = true)]
    public int? Tokens { get; set; }

    /// <summary>本轮输入 Token 合计。</summary>
    [SugarColumn(ColumnDescription = "输入Token", IsNullable = true)]
    public int? InputTokens { get; set; }

    /// <summary>本轮输入中命中供应商缓存的 Token。</summary>
    [SugarColumn(ColumnDescription = "输入缓存Token", IsNullable = true)]
    public int? CachedInputTokens { get; set; }

    /// <summary>本轮思考（reasoning）Token。</summary>
    [SugarColumn(ColumnDescription = "思考Token", IsNullable = true)]
    public int? ReasoningTokens { get; set; }

    /// <summary>本轮输出 Token 合计。</summary>
    [SugarColumn(ColumnDescription = "输出Token", IsNullable = true)]
    public int? OutputTokens { get; set; }

    /// <summary>本轮输出中命中供应商缓存的 Token；多数供应商不提供。</summary>
    [SugarColumn(ColumnDescription = "输出缓存Token", IsNullable = true)]
    public int? CachedOutputTokens { get; set; }

    /// <summary>最近一次 LLM 请求的输入 Token（当前上下文占用）。</summary>
    [SugarColumn(ColumnDescription = "最近输入Token", IsNullable = true)]
    public int? LastInputTokens { get; set; }

    /// <summary>本轮 LLM 请求次数（工具循环往返数）。</summary>
    [SugarColumn(ColumnDescription = "请求次数", IsNullable = true)]
    public int? RequestCount { get; set; }

    /// <summary>本轮单次请求的输入 Token 峰值（上下文贴顶信号）。</summary>
    [SugarColumn(ColumnDescription = "输入峰值Token", IsNullable = true)]
    public int? PeakInputTokens { get; set; }

    /// <summary>本轮触发工具结果裁剪的请求次数（上下文前缀被改写的信号）。</summary>
    [SugarColumn(ColumnDescription = "裁剪请求次数", IsNullable = true)]
    public int? TrimRequests { get; set; }

    /// <summary>本轮子智能体用量明细 JSON（每个子智能体一条）；无子智能体时为 null。</summary>
    [SugarColumn(ColumnDescription = "子智能体用量明细", ColumnDataType = "text", IsNullable = true)]
    public string? SubAgentUsage { get; set; }

    /// <summary>本轮使用的供应商名称（写入时按会话回查补齐）。</summary>
    [SugarColumn(ColumnDescription = "供应商", Length = 64, IsNullable = true)]
    public string? Provider { get; set; }

    /// <summary>本轮使用的模型名称（写入时按会话回查补齐）。</summary>
    [SugarColumn(ColumnDescription = "模型名称", Length = 128, IsNullable = true)]
    public string? ModelName { get; set; }

    /// <summary>
    /// 本轮回复耗时（毫秒，仅 assistant 消息可能有）
    /// </summary>
    [SugarColumn(ColumnDescription = "耗时毫秒", IsNullable = true)]
    public int? DurationMs { get; set; }

    /// <summary>
    /// 工具调用信息（JSON）
    /// </summary>
    [SugarColumn(ColumnDescription = "工具调用", ColumnDataType = "text", IsNullable = true)]
    public string? ToolCalls { get; set; }

    /// <summary>
    /// 附件元数据 JSON。
    /// </summary>
    [SugarColumn(ColumnDescription = "附件", ColumnDataType = "text", IsNullable = true)]
    public string? Attachments { get; set; }

    /// <summary>
    /// 是否已被压缩并入摘要
    /// </summary>
    [SugarColumn(ColumnDescription = "已压缩", IsNullable = false)]
    public bool IsCompacted { get; set; } = false;

    /// <summary>
    /// 消息状态：<c>null</c> 表示正常完成；<c>interrupted</c> 表示轮次中断时落库的部分输出（仅回放，不进上下文）。
    /// </summary>
    [SugarColumn(ColumnDescription = "消息状态", Length = 32, IsNullable = true)]
    public string? Status { get; set; }

    /// <summary>
    /// 中断元数据 JSON（分类/原因/待办进度/未完成项）；仅 <c>interrupted</c> 消息有值，正常收尾为 null。
    /// </summary>
    [SugarColumn(ColumnDescription = "中断元数据", ColumnDataType = "text", IsNullable = true)]
    public string? InterruptJson { get; set; }
}