/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Models
*文件名：SessionUsageContracts
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/10
*描述：会话 Token 用量统计接口的响应模型
*
*****************************************************************************/

namespace LubanAgentWebHost.Models;

/// <summary>单个子智能体任务在本轮内的用量。</summary>
/// <param name="CallId">派发该子智能体的 TaskSubAgent 调用标识（编排子智能体为节点标识）。</param>
/// <param name="Name">子智能体任务名称（TaskSubAgent 的 description）。</param>
/// <param name="InputTokens">输入合计。</param>
/// <param name="CachedInputTokens">输入命中缓存。</param>
/// <param name="ReasoningTokens">思考 Token。</param>
/// <param name="OutputTokens">输出合计。</param>
/// <param name="TotalTokens">子智能体合计用量。</param>
/// <param name="RequestCount">子智能体的 LLM 请求次数。</param>
public sealed record SessionTurnSubAgentUsageDto(
    string? CallId,
    string? Name,
    int? InputTokens,
    int? CachedInputTokens,
    int? ReasoningTokens,
    int? OutputTokens,
    int? TotalTokens,
    int? RequestCount);

/// <summary>单轮（一次用户输入到最终回复）的用量。</summary>
/// <param name="Name">轮次名称：用户输入前 20 字。</param>
/// <param name="InputTokens">输入合计（含子智能体）；未采集到明细时为 null。</param>
/// <param name="CachedInputTokens">输入命中缓存（含子智能体）；未采集到时为 null。</param>
/// <param name="ReasoningTokens">思考 Token（含子智能体）；未采集到时为 null。</param>
/// <param name="OutputTokens">输出合计（含子智能体）；未采集到时为 null。</param>
/// <param name="CachedOutputTokens">输出命中缓存；供应商不提供时为 null。</param>
/// <param name="TotalTokens">本轮合计用量（含子智能体）。</param>
/// <param name="LastInputTokens">本轮最近一次主智能体请求的输入 Token（当前上下文占用）；未采集到时为 null。</param>
/// <param name="RequestCount">本轮 LLM 请求次数（主智能体与子智能体合计）；未采集到时为 null。</param>
/// <param name="PeakInputTokens">本轮单次请求的输入 Token 峰值（上下文贴顶信号）；未采集到时为 null。</param>
/// <param name="TrimRequests">本轮触发工具结果裁剪的请求次数（上下文前缀被改写的信号）；未采集到时为 null。</param>
/// <param name="StartedAt">轮次开始时间（用户消息落库时间）。</param>
/// <param name="SubAgents">本轮各子智能体的用量明细；无子智能体或旧数据时为 null。</param>
public sealed record SessionTurnUsageDto(
    string Name,
    int? InputTokens,
    int? CachedInputTokens,
    int? ReasoningTokens,
    int? OutputTokens,
    int? CachedOutputTokens,
    int TotalTokens,
    int? LastInputTokens,
    int? RequestCount,
    int? PeakInputTokens,
    int? TrimRequests,
    DateTime StartedAt,
    IReadOnlyList<SessionTurnSubAgentUsageDto>? SubAgents = null);

/// <summary>单个会话的用量统计。</summary>
/// <param name="SessionId">会话标识。</param>
/// <param name="Title">会话标题。</param>
/// <param name="TitleTokens">自动命名消耗；未触发或未采集到时为 null。</param>
/// <param name="TotalTokens">会话累计 Token（与现有会话列表口径一致）。</param>
/// <param name="UpdatedAt">最近更新时间。</param>
/// <param name="WorkspaceId">所属工作区；未绑定为 null。</param>
/// <param name="LastInputTokens">当前上下文占用（最近一次真实请求的输入 Token；手动压缩后为压缩估算，下一轮请求后覆盖）；未采集到时为 null。</param>
/// <param name="Turns">逐轮用量（时间正序）。</param>
public sealed record SessionUsageDto(
    string SessionId,
    string? Title,
    int? TitleTokens,
    int TotalTokens,
    DateTime? UpdatedAt,
    string? WorkspaceId,
    int? LastInputTokens,
    IReadOnlyList<SessionTurnUsageDto> Turns);

/// <summary>项目级辅助调用用量：不绑定会话的模型调用按项目（工作区）汇总。</summary>
/// <param name="WorkspaceId">所属工作区；旧数据或未归属时为 null。</param>
/// <param name="TotalTokens">项目辅助调用合计 Token。</param>
/// <param name="InputTokens">输入合计。</param>
/// <param name="CachedInputTokens">输入命中缓存合计。</param>
/// <param name="ReasoningTokens">思考合计。</param>
/// <param name="OutputTokens">输出合计。</param>
/// <param name="RequestCount">模型请求次数。</param>
public sealed record WorkspaceAuxUsageDto(
    string? WorkspaceId,
    long TotalTokens,
    long InputTokens,
    long CachedInputTokens,
    long ReasoningTokens,
    long OutputTokens,
    int RequestCount);

/// <summary>全部会话的用量总览。</summary>
/// <param name="TotalSessions">会话数。</param>
/// <param name="TotalTurns">轮次数。</param>
/// <param name="InputTokens">输入合计（含项目辅助调用）。</param>
/// <param name="CachedInputTokens">输入命中缓存合计（含项目辅助调用）。</param>
/// <param name="ReasoningTokens">思考合计（含项目辅助调用）。</param>
/// <param name="OutputTokens">输出合计（含项目辅助调用）。</param>
/// <param name="TotalTokens">总用量（含项目辅助调用）。</param>
/// <param name="Sessions">按最近更新时间倒序的会话用量。</param>
/// <param name="AuxUsages">按项目汇总的辅助调用用量（如提交信息生成）；无记录时为 null。</param>
/// <param name="Range">生效的时间区间（today / 7d / 30d / all）；未传 range 时为 null（全历史）。</param>
public sealed record SessionUsageOverviewDto(
    int TotalSessions,
    int TotalTurns,
    long InputTokens,
    long CachedInputTokens,
    long ReasoningTokens,
    long OutputTokens,
    long TotalTokens,
    IReadOnlyList<SessionUsageDto> Sessions,
    IReadOnlyList<WorkspaceAuxUsageDto>? AuxUsages = null,
    string? Range = null);

/// <summary>单个项目的词元用量（会话累计 + 项目级辅助调用）。</summary>
/// <param name="WorkspaceId">项目（工作区）标识。</param>
/// <param name="SessionTokens">该项目下会话的累计 Token。</param>
/// <param name="AuxTokens">该项目下不绑定会话的辅助调用 Token。</param>
/// <param name="TotalTokens">两项之和。</param>
public sealed record WorkspaceTokenUsageDto(
    string WorkspaceId,
    long SessionTokens,
    long AuxTokens,
    long TotalTokens);

/// <summary>按项目汇总的词元用量。</summary>
/// <param name="TotalTokens">全部项目合计。</param>
/// <param name="Items">逐项目用量，按合计降序。</param>
/// <param name="Range">生效的时间区间（today / 7d / 30d / all）；未传时为 null（全历史）。</param>
public sealed record WorkspaceTokensDto(
    long TotalTokens,
    IReadOnlyList<WorkspaceTokenUsageDto> Items,
    string? Range = null);

/// <summary>单日 Token 用量点。</summary>
/// <param name="Date">日期，格式 yyyy-MM-dd。</param>
/// <param name="InputTokens">输入合计。</param>
/// <param name="CachedInputTokens">输入命中缓存。</param>
/// <param name="ReasoningTokens">思考 Token。</param>
/// <param name="OutputTokens">输出合计。</param>
/// <param name="TotalTokens">当日合计。</param>
public sealed record DailyUsagePoint(
    string Date,
    int InputTokens,
    int CachedInputTokens,
    int ReasoningTokens,
    int OutputTokens,
    int TotalTokens);

/// <summary>按模型汇总的用量切片，用于分布图。</summary>
/// <param name="Model">模型名称。</param>
/// <param name="TotalTokens">该模型合计用量。</param>
public sealed record ModelUsageSlice(string Model, long TotalTokens);

/// <summary>按天聚合的用量趋势。</summary>
/// <param name="Days">统计天数；range=all 时为实际点数（无数据为 0）。</param>
/// <param name="Points">逐日用量点，日期升序、无缺口。</param>
/// <param name="Models">按模型汇总，用量降序。</param>
/// <param name="Range">生效的时间区间（today / 7d / 30d / all）；未传 range 时为 null（走旧 days 语义）。</param>
public sealed record UsageDailyDto(
    int Days,
    List<DailyUsagePoint> Points,
    List<ModelUsageSlice> Models,
    string? Range = null);

/// <summary>输入构成的一个类别（内容构成维度；P0 为审计字符份额估算，P1 起可由逐轮落库提供）。</summary>
/// <param name="Key">类别键：system / toolDefinition / history / toolResult（P0 四类；skill、lastUser 在 P1 拆分）。</param>
/// <param name="InputTokens">该类输入 Token；分项之和锚定 <see cref="InputBreakdownDto.InputTotal"/>。</param>
/// <param name="CachedTokens">该类缓存命中 Token；无缓存权威值时为 null。</param>
/// <param name="Estimated">true=字符估算/份额分配；P0 恒为 true。</param>
/// <param name="Source">来源说明（审计字段名），仅用于展示与排查，可空。</param>
public sealed record InputBreakdownItemDto(
    string Key,
    long InputTokens,
    long? CachedTokens,
    bool Estimated,
    string? Source);

/// <summary>会话输入构成明细（P0：审计 JSONL 字符画像份额估算；缓存为同比例估算）。</summary>
/// <param name="Items">构成项，按稳定前缀到易变尾部排序。</param>
/// <param name="InputTotal">权威输入总量（会话各轮 InputTokens 求和）；审计缺失时回退审计估算和。</param>
/// <param name="CachedTotal">权威缓存总量（会话各轮 CachedInputTokens 求和）。</param>
/// <param name="CachedEstimated">缓存分项是否为估算；P0 恒为 true（供应商不返回分项 cached）。</param>
/// <param name="Basis">数据来源：audit-chars（P0）/ turn-metrics（P1）/ provider（P2）。</param>
/// <param name="Available">是否取到可用的审计构成；false 时前端不展示明细卡。</param>
public sealed record InputBreakdownDto(
    IReadOnlyList<InputBreakdownItemDto> Items,
    long InputTotal,
    long CachedTotal,
    bool CachedEstimated,
    string Basis,
    bool Available);
