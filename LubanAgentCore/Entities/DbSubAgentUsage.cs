/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Entities
*文件名：DbSubAgentUsage
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2027/1/2
*描述：子智能体用量台账（独立落库）：逐次上报整体替换，崩溃/收口强杀不丢已完成轮次
*
*****************************************************************************/

namespace LubanAgentCore.Entities;

/// <summary>
/// 子智能体用量台账：按（会话 + 调用标识）一行，逐次上报整体替换为最新累计值。
/// </summary>
/// <remarks>
/// 与会话消息表解耦：消息行的 <c>sub_agent_usage</c> 快照只在收尾时写一次，
/// 中断/崩溃场景可能缺失或滞后；台账逐次上报，任何时刻都可查询每个派发的累计消耗。
/// 回合归属用 <see cref="TurnStartedAtTicks"/>（回合开始时刻的 Ticks）做精确键，
/// 收尾落库时按它合并回本轮明细。
/// </remarks>
[SugarTable("ai_sub_agent_usage", "子智能体用量台账")]
public class DbSubAgentUsage : EntityBase
{
    /// <summary>归属会话。</summary>
    [SugarColumn(ColumnDescription = "归属会话", Length = 64, IsNullable = false)]
    public string SessionId { get; set; } = "";

    /// <summary>派发该子智能体的 TaskSubAgent 调用标识（编排子智能体为节点标识）。</summary>
    [SugarColumn(ColumnDescription = "调用标识", Length = 128, IsNullable = false)]
    public string CallId { get; set; } = "";

    /// <summary>子智能体任务名称（TaskSubAgent 的 description）；无名称时为 null。</summary>
    [SugarColumn(ColumnDescription = "任务名称", Length = 128, IsNullable = true)]
    public string? Name { get; set; }

    /// <summary>归属回合开始时刻的 Ticks（精确整数键，避免 SQLite 时间精度问题）。</summary>
    [SugarColumn(ColumnDescription = "归属回合开始Ticks", IsNullable = false)]
    public long TurnStartedAtTicks { get; set; }

    /// <summary>输入 Token 合计。</summary>
    [SugarColumn(ColumnDescription = "输入Token数", IsNullable = false)]
    public int InputTokens { get; set; }

    /// <summary>输入命中缓存 Token。</summary>
    [SugarColumn(ColumnDescription = "缓存输入Token数", IsNullable = false)]
    public int CachedInputTokens { get; set; }

    /// <summary>思考 Token。</summary>
    [SugarColumn(ColumnDescription = "思考Token数", IsNullable = false)]
    public int ReasoningTokens { get; set; }

    /// <summary>输出 Token 合计。</summary>
    [SugarColumn(ColumnDescription = "输出Token数", IsNullable = false)]
    public int OutputTokens { get; set; }

    /// <summary>合计 Token。</summary>
    [SugarColumn(ColumnDescription = "合计Token数", IsNullable = false)]
    public int TotalTokens { get; set; }

    /// <summary>LLM 请求次数。</summary>
    [SugarColumn(ColumnDescription = "请求次数", IsNullable = false)]
    public int RequestCount { get; set; }
}
