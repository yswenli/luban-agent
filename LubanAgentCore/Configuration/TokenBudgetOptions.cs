/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Configuration
*文件名：TokenBudgetOptions
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：WebHost 等宿主共用的 token 预算开关。集中控制上下文档位、工具结果裁剪、
*
*      召回重排、审计与辅助调用降本；全部可配置，出问题可单独关闭而不回滚代码。
*
*****************************************************************************/

namespace LubanAgentCore.Configuration;

/// <summary>
/// token 预算配置（绑定 <c>LuBanAgent:TokenBudget</c>）。
/// </summary>
public sealed class TokenBudgetOptions
{
    /// <summary>总开关；关闭后所有装饰器原样透传，行为回到改动前。</summary>
    public bool Enabled { get; set; } = true;

    /// <summary>是否记录每次模型调用的 token 审计（只记元数据，不记正文）。</summary>
    public bool AuditEnabled { get; set; } = true;

    /// <summary>审计文件目录；相对路径按应用基目录解析。</summary>
    public string AuditDirectory { get; set; } = "logs";

    /// <summary>是否把 <c>[记忆上下文]</c> 从历史前部移到本轮用户消息之前。</summary>
    public bool RecallRelocationEnabled { get; set; } = true;

    /// <summary>
    /// 未显式选择档位时的首选上下文档位（token）。0 表示沿用窗口末档。
    /// 仅在模型档位集合包含该值时生效，避免把 128K 模型强行抬到 300K。
    /// </summary>
    public int DefaultContextTier { get; set; } = 300_000;

    /// <summary>未显式设置思考强度时的默认值；空表示跟随模型。</summary>
    public string? DefaultReasoningEffort { get; set; } = "medium";

    /// <summary>
    /// 工具组预设：full / balanced / coding / office / minimal。
    /// 默认 full：不裁剪任何组，MCP / 连接器 / Skill 管理工具始终可用。
    /// </summary>
    public string ToolPreset { get; set; } = "full";

    /// <summary>是否启用工具结果预算（截断与旧结果清理）。</summary>
    public bool ToolResultBudgetEnabled { get; set; } = true;

    /// <summary>单条工具结果保留的最大 token 数（按 <c>ContextCompactor.EstimateTokens</c> 口径估算）；超出按头尾截断。</summary>
    public int ToolResultMaxTokens { get; set; } = 24_000;

    /// <summary>
    /// 是否把超长工具结果落盘到会话工作区、只在上下文里留占位提示。
    /// 代码默认关闭以保持旧行为（结果只截断不落盘）；由 WebHost 配置开启。
    /// </summary>
    public bool ToolResultSpillEnabled { get; set; } = false;

    /// <summary>
    /// 工具结果超过该 token 数才落盘（小于单条上限时仍走截断路径）。
    /// </summary>
    public int ToolResultSpillThresholdTokens { get; set; } = 12_000;

    /// <summary>落盘后上下文里保留的结果头部字符数，便于模型判断内容。</summary>
    public int ToolResultSpillHeadChars { get; set; } = 4_000;

    /// <summary>落盘后上下文里保留的结果尾部字符数（常含错误收尾）。</summary>
    public int ToolResultSpillTailChars { get; set; } = 1_000;

    /// <summary>
    /// 本轮（最后一条用户消息之后）工具结果允许占用的最大 token 数；0 表示不限制。
    /// 仅在 <see cref="ToolResultCurrentTurnPercent"/> &lt;= 0 或会话上下文预算不可解析时作为固定上限使用。
    /// </summary>
    public int ToolResultCurrentTurnMaxTokens { get; set; } = 0;

    /// <summary>
    /// 本轮工具结果上限占会话上下文压缩阈值（token）的百分比；默认 40。
    /// &lt;= 0 表示不按会话预算联动，退回 <see cref="ToolResultCurrentTurnMaxTokens"/> 固定值。
    /// </summary>
    public int ToolResultCurrentTurnPercent { get; set; } = 40;

    /// <summary>动态本轮上限的下限（token）；会话预算很小时兜底。</summary>
    public int ToolResultCurrentTurnMinTokens { get; set; } = 4_000;

    /// <summary>动态本轮上限的上限（token）；避免大窗口模型单次请求被工具结果推得过高。</summary>
    public int ToolResultCurrentTurnCeilingTokens { get; set; } = 120_000;

    /// <summary>
    /// 触发本轮压缩后压到的水位线（占本轮上限的百分比）；默认 60。
    /// 水位线越低单次释放越多，两次裁剪间隔越长，前缀缓存越稳定；过高会导致每步都刚过线、反复重写前缀。
    /// </summary>
    public int ToolResultCurrentTurnTargetPercent { get; set; } = 60;

    /// <summary>单条结果截断时保留的头部字符数。</summary>
    public int ToolResultHeadChars { get; set; } = 12_000;

    /// <summary>单条结果截断时保留的尾部字符数。</summary>
    public int ToolResultTailChars { get; set; } = 2_000;

    /// <summary>
    /// 工具结果总量超过该 token 数时开始清理旧结果。
    /// 仅在 <see cref="ToolResultTriggerPercent"/> &lt;= 0 或会话上下文预算不可解析时作为固定阈值使用。
    /// </summary>
    public int ToolResultTriggerTokens { get; set; } = 60_000;

    /// <summary>
    /// 工具结果总量触发清理占会话上下文压缩阈值（token）的百分比；默认 60。
    /// &lt;= 0 表示不按会话预算联动，退回 <see cref="ToolResultTriggerTokens"/> 固定值。
    /// </summary>
    public int ToolResultTriggerPercent { get; set; } = 60;

    /// <summary>
    /// 每次清理至少释放的 token 数，避免频繁改动前缀导致缓存失效。
    /// </summary>
    public int ToolResultClearAtLeastTokens { get; set; } = 12_000;

    /// <summary>
    /// 会话上下文预算解析不到（回合作用域缺失 / 预算尚未落库）时用于派生的兜底窗口（token）。
    /// 0 表示沿用旧行为：退回固定 <see cref="ToolResultTriggerTokens"/> / <see cref="ToolResultCurrentTurnMaxTokens"/>。
    /// 宿主配置为 1M：未知窗口应放宽而不是收紧——固定 60k/32k 会把大窗口会话反复裁剪，打断前缀缓存。
    /// 留白与压缩阈值同 <see cref="CompactionOptions"/> 默认口径（窗口 15%，下限 16k）。
    /// </summary>
    public int ToolResultUnknownBudgetWindowTokens { get; set; } = 0;

    /// <summary>
    /// 是否启用重复读取短路（P1-1）：同一回合内对同一文件同一区间重复 Read 且文件未变更时，
    /// 返回指向上下文已有结果的短指针，跳过真实读取与整段内容的重复回放。
    /// </summary>
    public bool ReadDedupEnabled { get; set; } = true;

    /// <summary>
    /// 单次清理至少释放触发线的百分比（%）。待清理的合格结果释放量不足该比例时本次不清理，
    /// 等总量继续累积后一次性清理，避免「裁掉少量字符、废掉大段缓存前缀」。
    /// 同时作用于「总量超阈值」与「本轮硬上限」两条清理路径；0 表示关闭该守卫（旧行为）。
    /// </summary>
    public int ToolResultTrimMinReleasePercent { get; set; } = 0;

    /// <summary>
    /// 清理旧结果时是否从最旧开始（旧行为，默认 true）。配置为 false 时从最新朝最旧清理，
    /// 改动尽量贴近本轮末尾，保留更长的稳定前缀（供应商前缀缓存命中更高）。
    /// </summary>
    public bool ToolResultTrimOldestFirst { get; set; } = true;

    /// <summary>无论总量多少都保留的最近工具结果条数。</summary>
    public int ToolResultKeepRecent { get; set; } = 3;

    /// <summary>
    /// 本轮（最后一条用户消息之后）最多保护的工具结果条数，默认 12。
    /// </summary>
    /// <remarks>
    /// 同一轮并发读 5–8 个文件很常见，只按"最近 3 条"保护会把本轮较早的结果清成占位符，
    /// 模型只能重读，反而多花 token。本轮结果按位置保护，但设 12 条上限：
    /// 单轮调用几十个工具时仍允许清理最早的结果，否则上下文会直接超窗。
    /// </remarks>
    public int ToolResultKeepCurrentTurn { get; set; } = 12;

    /// <summary>小于该 token 数的工具结果不参与清理（保留细节的成本很低）。</summary>
    public int ToolResultKeepSmallTokens { get; set; } = 2_000;

    /// <summary>
    /// 是否启用工具<b>参数</b>预算：Write/Edit 的正文属于 assistant 消息的
    /// <c>FunctionCallContent.Arguments</c>，结果预算管不到它，写完会在后续每次请求里重发。
    /// </summary>
    public bool ToolArgumentBudgetEnabled { get; set; } = true;

    /// <summary>单个参数值达到该字符数才考虑压缩（约 300 token，短参数压了没有净收益）。</summary>
    public int ToolArgumentKeepChars { get; set; } = 1_200;

    /// <summary>压缩后净省的 token 数低于该值时不改写，避免为了小值反复改动前缀。</summary>
    public int ToolArgumentMinSaveTokens { get; set; } = 300;

    /// <summary>自动命名输入截断字符数。</summary>
    public int AutoNameMaxChars { get; set; } = 800;

    /// <summary>自动命名专用模型（provider:model）；空表示沿用会话模型。</summary>
    public string? AutoNameModel { get; set; }

    /// <summary>是否等首个正文/思考增量出现后再触发自动命名（避免失败回合白付命名成本）。</summary>
    public bool AutoNameAfterFirstToken { get; set; } = true;

    /// <summary>
    /// 是否启用单回合上限：模型请求次数或累计输入超过阈值时自动收口并落一张结论卡，
    /// 避免单个回合无限长跑（一轮打几百次请求，成本按步数平方增长）。
    /// </summary>
    public bool RunLimitEnabled { get; set; } = true;

    /// <summary>单回合允许的模型请求次数上限；达到后收口。</summary>
    public int RunMaxRequests { get; set; } = 120;

    /// <summary>单回合累计输入 token 上限；达到后收口。</summary>
    public int RunMaxInputTokens { get; set; } = 8_000_000;

    /// <summary>
    /// 是否启用软预算提醒：达到常规上限的软阈值比例时，在下一次请求末尾注入收尾提醒，不中断对话。
    /// </summary>
    public bool RunSoftBudgetEnabled { get; set; } = true;

    /// <summary>软预算提醒触发比例（%），按 <see cref="RunMaxRequests"/> 与 <see cref="RunMaxInputTokens"/> 派生；默认 70。</summary>
    public int RunSoftThresholdPercent { get; set; } = 70;

    /// <summary>
    /// 单回合上限触发后是否自动续跑：自动收口并开启新一轮（沿用待办与工作区），用户无需手动回复「继续」。
    /// </summary>
    public bool RunAutoContinueEnabled { get; set; } = true;

    /// <summary>单回合内最多自动续跑次数；超过后达到上限即停止，等待用户手动继续。默认 2。</summary>
    public int RunMaxAutoContinues { get; set; } = 2;

    /// <summary>单回合（含自动续跑）累计输入 token 总上限；超过后不再自动续跑。默认 2400 万。</summary>
    public int RunMaxTotalInputTokens { get; set; } = 24_000_000;

    /// <summary>
    /// 是否在软阈值（<see cref="RunSoftThresholdPercent"/>）到达时提前收口并自动续跑，
    /// 用新一轮的干净上下文继续任务，避免在超大上下文里继续按步重发。
    /// 仅在 <see cref="RunAutoContinueEnabled"/> 开启且宿主支持自动续跑时生效；代码默认关闭以保持旧行为。
    /// </summary>
    public bool RunSoftCheckpointEnabled { get; set; } = false;

    /// <summary>自动续跑时注入的用户输入；默认「继续」。</summary>
    public string RunAutoContinuePrompt { get; set; } = "继续";

    /// <summary>
    /// 单回合收口触发后等待在途子智能体返回结果的宽限秒数；0 或负数表示立即取消（旧行为）。默认 120。
    /// </summary>
    /// <remarks>
    /// 宽限只在时间线上存在仍在运行的 TaskSubAgent 派发时生效：触发即软停——主智能体不再发起新的
    /// 模型请求，在途子智能体继续收尾（新的派发被闸门拒绝），宽限到期仍未结束则强制取消，
    /// 已返回结果的部分随中断轮落库并进入续跑交接摘要。没有在途派发时收口保持旧行为立即取消。
    /// </remarks>
    public int RunLimitGraceSeconds { get; set; } = 120;

    /// <summary>
    /// 是否启用极端硬兜底：仅当请求次数或累计输入达到常规上限的 <see cref="RunHardLimitMultiplier"/> 倍时才熔断。
    /// 与 <see cref="RunLimitEnabled"/> 独立，关闭常规熔断后仍可防止无限长跑。
    /// </summary>
    public bool RunHardLimitEnabled { get; set; } = true;

    /// <summary>极端硬兜底相对常规上限的倍数；默认 3。</summary>
    public int RunHardLimitMultiplier { get; set; } = 3;

    /// <summary>
    /// 是否启用 Grep 收敛守卫：拒绝「既无 rootPath 又无 filePattern」的全库检索与匹配一切的模式，
    /// 并对同一回合内同条件、且文件未变更的重复检索短路。全库宽模式 Grep 的结果会长期驻留上下文，是单项最大的输入浪费。
    /// </summary>
    public bool GrepGuardEnabled { get; set; } = true;

    /// <summary>
    /// 是否启用长任务阶段收敛提醒：工具调用数达到阈值后，在下一次模型请求中注入阶段闭环提示。
    /// 只提醒、不中断；默认开启。
    /// </summary>
    public bool StageCheckpointEnabled { get; set; } = true;

    /// <summary>触发首次阶段收敛提醒所需的累计工具调用数；默认 40。</summary>
    public int StageCheckpointToolCalls { get; set; } = 40;

    /// <summary>两次阶段收敛提醒之间至少新增的工具调用数；默认 40。</summary>
    public int StageCheckpointRepeatToolCalls { get; set; } = 40;

    /// <summary>单个执行尝试内最多注入的阶段收敛提醒次数；0 表示不注入；默认 2。</summary>
    public int StageCheckpointMaxReminders { get; set; } = 2;

    /// <summary>
    /// 是否启用「无新证据收敛」守卫：同一回合内尚未输出正文、未写入文件，且连续多次工具调用都在重复访问
    /// 同一批文件/目录时，下一次模型请求剥离全部工具并要求直接给出结论；若模型仍调用工具则按单回合上限收口。
    /// 只提醒拦不住「只调工具不出结论」的空转回合（例如反复用不同措辞检索同一批文件）。
    /// </summary>
    public bool NoEvidenceConvergeEnabled { get; set; } = true;

    /// <summary>触发强制收口所需的「连续无新证据」工具调用次数；默认 10。</summary>
    public int NoEvidenceConvergeCalls { get; set; } = 10;
}