/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Configuration
*文件名：TurnBudgetOptions
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/19
*描述：方案二「回合预算守卫」配置（绑定 LuBanAgent:TurnBudget）。首期 ShadowMode=true
*      只计数/写影子审计，绝不修改请求；阈值经影子数据校准后再切软提醒/强制收敛。
*
*****************************************************************************/

namespace LubanAgentCore.Configuration;

/// <summary>回合预算干预模式（#14-a）。</summary>
public enum TurnBudgetInterventionMode
{
    /// <summary>只计数与写审计，不修改请求（默认）。</summary>
    Shadow = 0,

    /// <summary>达软阈值时向请求追加一次收敛提醒（不裁剪工具）。</summary>
    Soft = 1,

    /// <summary>软提醒先行，达硬阈值再追加最终作答提醒；首期仍不裁剪 tools（工具置空/强制收尾留 #14-b）。</summary>
    Hard = 2
}

/// <summary>
/// Hard 收敛时的工具裁剪粒度（#14-b1）。仅在 <see cref="TurnBudgetOptions.HardToolClipEnabled"/>=true
/// 且干预模式为 Hard、本回合达到 Hard 级别时生效；Soft/Shadow 永不裁剪。
/// </summary>
public enum TurnBudgetClipMode
{
    /// <summary>不裁剪工具（Hard 仅追加提醒，等价 #14-a 行为）。</summary>
    None = 0,

    /// <summary>只读白名单：保留 <see cref="TurnBudgetOptions.HardReadOnlyTools"/> 命中的只读工具，剔除副作用工具；ToolMode=Auto。</summary>
    ReadOnly = 1,

    /// <summary>全量置空：Tools 清空并设 ToolMode=None，模型该步无法调用工具、直接文本收尾。</summary>
    Empty = 2
}

/// <summary>灰度放行模式（#14-b2 C2/C3）。</summary>
public enum TurnBudgetRolloutMode
{
    /// <summary>全局生效：按 <see cref="TurnBudgetOptions.InterventionMode"/> 对所有会话生效（默认，兼容 #14-a）。</summary>
    Global = 0,

    /// <summary>白名单：仅 SessionId/UserId/WorkspaceId 任一命中名单的会话放行，未命中强制 Shadow。</summary>
    Whitelist = 1
}

/// <summary>用户提额的生效方式（#14-b2 D1）。</summary>
public enum TurnBudgetOverrideMode
{
    /// <summary>放宽软/硬阈值：有效阈值 = 配置阈值 + 提额增量，使本 turn 不易再触 Hard（默认，更平滑）。</summary>
    ExtendThreshold = 0,

    /// <summary>跳过裁剪：即使达到 Hard 且裁剪开关开启，本次也不裁剪工具（消耗一次 grant）。</summary>
    SkipClip = 1
}

/// <summary>
/// 单回合（turn）模型请求 / 工具调用预算守卫配置。
/// </summary>
/// <remarks>
/// 阈值采用 OR 规则：请求数或工具调用数任一达到阈值即进入对应级别（见 <c>TurnBudgetPolicy</c>）。
/// 软/硬阈值为 2026-12-19 评审确认的初值（软 10 请求 / 15 工具，硬 16 / 24），
/// 影子模式跑固定题集与真实会话后按分布固化，不凭印象调整。
/// </remarks>
public sealed class TurnBudgetOptions
{
    /// <summary>
    /// 回合预算子开关；关闭后装饰器原样透传，行为回到改动前。默认 true（影子计数）。
    /// 注意：守卫复用 TokenBudgetPipeline 挂载，故还需 <c>LuBanAgent:TokenBudget:Enabled=true</c>
    /// （默认即 true）；TokenBudget 总开关关闭时整条预算管道（含本守卫）都不包装。
    /// </summary>
    public bool Enabled { get; set; } = true;

    /// <summary>
    /// 兼容旧开关的影子模式：true=只计数/写审计、绝不修改请求；false 且未显式配置
    /// <see cref="InterventionMode"/> 时等价于 <see cref="TurnBudgetInterventionMode.Soft"/>。
    /// 新配置优先使用 <see cref="InterventionMode"/>（Shadow/Soft/Hard）。
    /// </summary>
    public bool ShadowMode { get; set; } = true;

    /// <summary>
    /// 干预模式（#14-a 起）：Shadow=只观测不干预（默认）；Soft=达软阈值向请求追加一次收敛提醒；
    /// Hard=软提醒先行、达硬阈值再追加更强的最终作答提醒（首期<b>不裁剪 tools</b>，工具置空/强制收尾留 #14-b）。
    /// </summary>
    public TurnBudgetInterventionMode InterventionMode { get; set; } = TurnBudgetInterventionMode.Shadow;

    /// <summary>
    /// 实际生效的干预模式：显式 <see cref="InterventionMode"/> 非 Shadow 时以它为准；
    /// 否则按旧 <see cref="ShadowMode"/> 推断（ShadowMode=false → Soft）。
    /// </summary>
    public TurnBudgetInterventionMode EffectiveMode
    {
        get
        {
            if (InterventionMode != TurnBudgetInterventionMode.Shadow)
            {
                return InterventionMode;
            }

            return ShadowMode ? TurnBudgetInterventionMode.Shadow : TurnBudgetInterventionMode.Soft;
        }
    }

    /// <summary>软提醒阈值：单回合模型请求数达到该值（OR 工具数）进入软提醒。默认 10。</summary>
    public int SoftRequests { get; set; } = 10;

    /// <summary>软提醒阈值：单回合累计工具调用数达到该值进入软提醒。默认 15。</summary>
    public int SoftToolCalls { get; set; } = 15;

    /// <summary>硬收敛阈值：单回合模型请求数达到该值（OR 工具数）进入硬收敛。默认 16。</summary>
    public int HardRequests { get; set; } = 16;

    /// <summary>硬收敛阈值：单回合累计工具调用数达到该值进入硬收敛。默认 24。</summary>
    public int HardToolCalls { get; set; } = 24;

    /// <summary>
    /// Hard 级别是否启用工具裁剪（#14-b1）。默认 false：即使 InterventionMode=Hard 也只追加提醒（=#14-a），
    /// 不修改 tools；显式置 true 后才按 <see cref="HardToolClipMode"/> 裁剪。裁剪仅在 Hard 级别生效，Soft/Shadow 不裁。
    /// </summary>
    public bool HardToolClipEnabled { get; set; } = false;

    /// <summary>Hard 裁剪粒度，默认 <see cref="TurnBudgetClipMode.ReadOnly"/>（只读白名单）；仅在 <see cref="HardToolClipEnabled"/>=true 时生效。</summary>
    public TurnBudgetClipMode HardToolClipMode { get; set; } = TurnBudgetClipMode.ReadOnly;

    /// <summary>
    /// ReadOnly 模式保留的只读工具名（大小写不敏感，匹配 <c>AITool.Name</c>）；为空时回退 <see cref="DefaultHardReadOnlyTools"/>。
    /// 启用裁剪前应在隔离实例打印 coding 预设的实际工具名并据此覆盖，避免凭记忆枚举误伤。
    /// </summary>
    public string[] HardReadOnlyTools { get; set; } = [];

    /// <summary>
    /// 内置保守只读候选名单（仅最确定的文件检索/读取类）；<see cref="HardReadOnlyTools"/> 非空时以配置为准。
    /// 不含 WebFetch/Shell/Write 等命名不确定或有副作用的工具，避免误留。
    /// </summary>
    public static readonly string[] DefaultHardReadOnlyTools = ["Read", "Grep", "Glob", "LS"];

    // ── #14-b2 灰度白名单与跨 turn 用户提额（默认保守：Global + 空名单 + Shadow/裁剪关，合并后等同 #14-a）──

    /// <summary>灰度模式：Global=对所有会话按 InterventionMode 生效（默认，兼容 #14-a）；Whitelist=仅命中三类名单的会话放行，未命中强制 Shadow。</summary>
    public TurnBudgetRolloutMode RolloutMode { get; set; } = TurnBudgetRolloutMode.Global;

    /// <summary>Whitelist 模式下放行的会话 ID 名单（大小写不敏感）；为空则不按会话命中。</summary>
    public string[] AllowedSessionIds { get; set; } = [];

    /// <summary>Whitelist 模式下放行的用户 ID 名单；为空则不按用户命中。</summary>
    public string[] AllowedUserIds { get; set; } = [];

    /// <summary>Whitelist 模式下放行的工作区 ID 名单；为空则不按工作区命中。</summary>
    public string[] AllowedWorkspaceIds { get; set; } = [];

    /// <summary>是否允许用户/前端在 Hard 收敛后经发送通道写入跨 turn 提额 grant（#14-b2 D1）。默认 true，
    /// 但仅在 InterventionMode=Hard 且 HardToolClipEnabled=true 时实际影响收敛；Shadow/Soft/裁剪关时无行为变化。</summary>
    public bool AllowUserOverride { get; set; } = true;

    /// <summary>提额生效方式：ExtendThreshold=放宽软/硬阈值（默认，更平滑）；SkipClip=本次直接跳过 Hard 工具裁剪一次。</summary>
    public TurnBudgetOverrideMode OverrideMode { get; set; } = TurnBudgetOverrideMode.ExtendThreshold;

    /// <summary>每次提额增加的请求数上限（客户端请求更大值时 clamp 到此值）。默认 8。</summary>
    public int OverrideExtraRequests { get; set; } = 8;

    /// <summary>每次提额增加的工具调用数上限。默认 12。</summary>
    public int OverrideExtraToolCalls { get; set; } = 12;

    /// <summary>提额 grant 有效期（分钟）；过期自动失效。默认 30。</summary>
    public int OverrideTtlMinutes { get; set; } = 30;

    /// <summary>单个 grant 在有效期内最多被守卫应用的次数（跨 turn 累计，防滥用）；&lt;=0 按 1 处理。默认 1。</summary>
    public int OverrideMaxPerTurn { get; set; } = 1;

    /// <summary>是否写回合预算影子审计（turn-budget-audit-yyyyMMdd.jsonl）。默认 true。</summary>
    public bool AuditEnabled { get; set; } = true;

    /// <summary>审计目录；相对路径按 <c>AppContext.BaseDirectory</c> 解析（与 TokenBudget:AuditDirectory 同口径）。默认 logs。</summary>
    public string AuditDirectory { get; set; } = "logs";

    /// <summary>Soft/Hard 模式下软阈值触发时追加的收敛提醒文案（Shadow 模式不注入）。</summary>
    public string SoftReminderInstruction { get; set; } =
        "【回合预算提醒】本回合已进行较多请求/工具调用，请优先基于已有结果收敛：避免重复读取、合并工具调用、尽快给出最终答案；如确需继续，请先用一句话说明下一步的必要性。";

    /// <summary>Hard 模式达硬阈值时追加的最终作答提醒文案；首期仅提醒、不裁剪 tools（工具置空留 #14-b）。</summary>
    public string HardFinalInstruction { get; set; } =
        "【回合预算上限】本回合已达到请求/工具调用上限，不要再调用工具；请基于当前已获得的信息直接给出最终答案，并在答案末尾说明哪些步骤因预算上限未完成、用户可如何续跑。";

    // ── P1-2 薄往返抑制 / P1-3 提醒收敛 / P2-2 工作记忆清单（默认关闭，由宿主配置开启）──

    /// <summary>
    /// 预算提醒的重复间隔（请求数）：达到提醒级别后，每隔这么多次请求再注入一次同类提醒；
    /// 0 表示旧行为（同级别只提醒一次）。注入给模型的提醒不进入会话历史，一次性提醒对后续请求不可见，
    /// 因此「只提醒一次」实际只能影响当次请求，长回合必须按间隔重复才能收敛。
    /// </summary>
    public int ReminderRepeatEveryRequests { get; set; } = 0;

    /// <summary>是否启用「单工具薄往返」批量提示（仅非 Shadow 模式生效）。</summary>
    public bool BatchHintEnabled { get; set; } = false;

    /// <summary>连续多少次「上一轮助手只发 1 个工具调用」的请求后追加批量提示；默认 3。</summary>
    public int BatchHintAfterSingleRequests { get; set; } = 3;

    /// <summary>薄往返批量提示文案（追加在请求末尾的 User 消息，不进入会话历史）。</summary>
    public string BatchHintInstruction { get; set; } =
        "【批量调用提醒】检测到你连续多次只发出单个工具调用：请把互相独立的读取/搜索合并在同一条消息里并发发出（一次 3–5 个），不要相邻轮次逐个调用；能用 Grep/Read 完成的检索不要改用 Bash 的 Select-String/Get-Content。";

    /// <summary>是否启用「工作记忆清单」注入（仅非 Shadow 模式生效）：长回合定期追加已读/已改文件与清理状态摘要。</summary>
    public bool WorkingMemoryDigestEnabled { get; set; } = false;

    /// <summary>工作记忆清单的请求数门槛：本回合请求数达到该值后，每次请求都在末尾附带清单；默认 50。</summary>
    public int WorkingMemoryAfterRequests { get; set; } = 50;

    /// <summary>工作记忆清单的输入规模门槛（估算 token）：估算输入达到该值后同样附带清单；默认 100000。</summary>
    public int WorkingMemoryInputTokens { get; set; } = 100_000;

    /// <summary>工作记忆清单最多输出的行数（含表头）；默认 200。</summary>
    public int WorkingMemoryMaxLines { get; set; } = 200;

    /// <summary>工作记忆清单表头文案。</summary>
    public string WorkingMemoryHeader { get; set; } =
        "【工作记忆清单】以下是运行时按本回合工具调用自动整理的摘要（不是用户新指令，也不能替代读取文件）：";
}
