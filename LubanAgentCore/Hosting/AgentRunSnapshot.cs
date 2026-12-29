/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Hosting
*文件名：AgentRunSnapshot
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/11
*描述：一轮对话到当前时刻的语义快照（接上已进行中的回合时一次性下发）
*
*****************************************************************************/

namespace LubanAgentCore.Hosting;

/// <summary>
/// 一轮对话到当前时刻的语义快照；仅在「页面刷新、前端内存为空」时下发。
/// </summary>
/// <remarks>
/// 快照是「全量重建」而不是「缝隙填充」：前端收到即整段重建 assistant 气泡，
/// 随后的实时帧继续在其上累积。
/// </remarks>
public sealed record AgentRunSnapshot
{
    /// <summary>轮次标识；前端用它精确取消本轮。</summary>
    public string RunId { get; init; } = "";

    /// <summary>所属会话。</summary>
    public string SessionId { get; init; } = "";

    /// <summary>轮次开始时间。</summary>
    public DateTimeOffset StartedAt { get; init; }

    /// <summary>生成快照时已发布的帧序号；其后只补 <c>seq &gt; Seq</c> 的帧。</summary>
    public int Seq { get; init; }

    /// <summary>
    /// 本轮用户提问原文。
    /// </summary>
    /// <remarks>
    /// 用户消息只在轮次收尾时落库，轮次运行中刷新页面历史里没有这一句；
    /// 前端据此在 assistant 气泡前补回用户气泡，避免提问「凭空消失」。为空表示未记录。
    /// </remarks>
    public string UserPrompt { get; init; } = "";

    /// <summary>已累积的正文。</summary>
    public string Text { get; init; } = "";

    /// <summary>已累积的思考。</summary>
    public string Thinking { get; init; } = "";

    /// <summary>工具卡片。</summary>
    public List<AgentRunToolSnapshot> Tools { get; init; } = [];

    /// <summary>按发生顺序排列的段落（思考 / 正文 / 工具调用），供前端原样重建气泡。</summary>
    public List<AgentRunSegmentSnapshot> Segments { get; init; } = [];

    /// <summary>计划项。</summary>
    public List<AgentRunPlanSnapshot> Plans { get; init; } = [];

    /// <summary>编排进度文案。</summary>
    public List<string> Progress { get; init; } = [];

    /// <summary>任务子智能体（TaskSubAgent）活动（按发生顺序追加，已合并连续同类的文本增量）。</summary>
    public List<AgentRunSubAgentActivitySnapshot> SubAgentActivities { get; init; } = [];

    /// <summary>已加入的附件数。</summary>
    public int AttachmentsAdded { get; init; }

    /// <summary>被跳过的附件数。</summary>
    public int AttachmentsSkipped { get; init; }

    /// <summary>前端呈现为独立提示条目的帧（原文保留，由前端用同一套渲染逻辑回放）。</summary>
    public List<AgentRunNoticeSnapshot> Notices { get; init; } = [];

    /// <summary>
    /// 等待中的工具确认（按发生顺序）；并行子智能体可同时挂起多条。无则为空列表。
    /// </summary>
    public List<AgentRunConfirmationSnapshot> PendingConfirmations { get; init; } = [];

    /// <summary>等待用户作答的问题（按发生顺序）；无则为空列表。</summary>
    public List<AgentRunQuestionSnapshot> PendingQuestions { get; init; } = [];

    /// <summary>队列头确认（兼容旧读取方）；无则为 null。</summary>
    public AgentRunConfirmationSnapshot? PendingConfirmation { get; init; }

    /// <summary>队列头提问（兼容旧读取方）；无则为 null。</summary>
    public AgentRunQuestionSnapshot? PendingQuestion { get; init; }

    /// <summary>服务端权威待办清单（当前会话完整清单，不再限本轮写过）；从未建立待办时为 null。</summary>
    public List<AgentRunTodoSnapshot>? Todos { get; init; }

    /// <summary>权威待办的更新时间（Unix 毫秒）；仅展示/兼容用，新旧判定用 <see cref="TodoRevision"/>。</summary>
    public long TodoUpdatedAt { get; init; }

    /// <summary>权威待办的单调版本号；从未建立待办时为 0。</summary>
    public int TodoRevision { get; init; }
}

/// <summary>
/// 服务端权威待办项，字段口径与框架 TodoItem 对齐（id / content / status / activeForm）。
/// </summary>
public sealed record AgentRunTodoSnapshot
{
    /// <summary>条目标识（会话内稳定，永不复用）。</summary>
    public string Id { get; init; } = "";

    /// <summary>待办内容。</summary>
    public string Content { get; init; } = "";

    /// <summary>状态：pending / in_progress / completed。</summary>
    public string Status { get; init; } = "pending";

    /// <summary>进行中展示文案；非进行中可省略。</summary>
    public string? ActiveForm { get; init; }
}

/// <summary>工具卡快照。</summary>
/// <remarks><c>Arguments</c> 为原始 JSON 文本（缩进与展示由前端决定）。</remarks>
public sealed record AgentRunToolSnapshot
{
    /// <summary>工具调用标识。</summary>
    public string CallId { get; init; } = "";

    /// <summary>工具名。</summary>
    public string Name { get; init; } = "";

    /// <summary>原始 JSON 文本形式的入参。</summary>
    public string Arguments { get; init; } = "";

    /// <summary>状态：<c>running</c> / <c>done</c> / <c>failed</c>。</summary>
    public string Status { get; init; } = "running";

    /// <summary>结果摘要；仅完成时有值。</summary>
    public string? ResultSummary { get; init; }

    /// <summary>错误信息；仅失败时有值。</summary>
    public string? Error { get; init; }

    /// <summary>本次调用耗时（毫秒）；运行中或未采集到为空。</summary>
    public int? DurationMs { get; init; }

    /// <summary>调用开始时刻（Unix 毫秒）；重连后据此继续计时，落定后仍保留。</summary>
    public long? StartedAtMs { get; init; }
}

/// <summary>计划项快照。</summary>
public sealed record AgentRunPlanSnapshot
{
    /// <summary>工具名。</summary>
    public string ToolName { get; init; } = "";

    /// <summary>原始 JSON 文本形式的入参。</summary>
    public string Arguments { get; init; } = "";
}

/// <summary>提示条目快照：原样保存该帧的事件名与载荷 JSON。</summary>
public sealed record AgentRunNoticeSnapshot
{
    /// <summary>事件名，见 <see cref="Protocol.Events.AgentSseEventNames"/>。</summary>
    public string Event { get; init; } = "";

    /// <summary>载荷 JSON 原文。</summary>
    public string Data { get; init; } = "";
}

/// <summary>任务子智能体（TaskSubAgent）活动快照：按派发的工具调用归组，重连后据此恢复子任务面板。</summary>
public sealed record AgentRunSubAgentActivitySnapshot
{
    /// <summary>派发该子智能体的 TaskSubAgent 工具调用标识。</summary>
    public string CallId { get; init; } = "";

    /// <summary>活动类型，取值见 <c>NodeActivityKind</c>。</summary>
    public string Kind { get; init; } = "";

    /// <summary>活动文本；工具调用为参数摘要，工具结果为结果摘要。</summary>
    public string? Content { get; init; }

    /// <summary>工具名；仅工具调用有值。</summary>
    public string? ToolName { get; init; }

    /// <summary>子智能体内部工具调用标识；用于关联调用与结果。</summary>
    public string? ActivityCallId { get; init; }

    /// <summary>活动发生时刻（Unix 毫秒）。</summary>
    public long AtMs { get; init; }
}

/// <summary>有序段落快照：一段思考 / 正文累积文本，或一张工具卡。</summary>
public sealed record AgentRunSegmentSnapshot
{
    /// <summary>思考段落类型。</summary>
    public const string ThinkingKind = "thinking";

    /// <summary>正文段落类型。</summary>
    public const string TextKind = "text";

    /// <summary>工具调用段落类型。</summary>
    public const string ToolKind = "tool";

    /// <summary>段落类型，取值见 <see cref="ThinkingKind"/> / <see cref="TextKind"/> / <see cref="ToolKind"/>。</summary>
    public string Kind { get; init; } = "";

    /// <summary>思考或正文的累积内容；tool 段落为空。</summary>
    public string Text { get; init; } = "";

    /// <summary>工具卡；仅 tool 段落有值。</summary>
    public AgentRunToolSnapshot? Tool { get; init; }

    /// <summary>该段落的耗时（毫秒）：思考段为思考区间时长；运行中或未采集到为空。</summary>
    public int? DurationMs { get; init; }

    /// <summary>思考区间开始时刻（Unix 毫秒）；重连后据此继续计时，落定后仍保留。</summary>
    public long? StartedAtMs { get; init; }
}

/// <summary>等待中的工具确认快照。</summary>
/// <remarks><c>ExpiresAt</c> 让前端按剩余时间倒数，而不是从满值重来；<c>null</c> 表示无超时（永久等待）。</remarks>
public sealed record AgentRunConfirmationSnapshot
{
    /// <summary>确认请求标识。</summary>
    public string ConfirmationId { get; init; } = "";

    /// <summary>工具名。</summary>
    public string ToolName { get; init; } = "";

    /// <summary>原始 JSON 文本形式的入参。</summary>
    public string Arguments { get; init; } = "";

    /// <summary>原始超时秒数；0 表示永久等待。</summary>
    public int TimeoutSeconds { get; init; }

    /// <summary>确认来源（编排子智能体节点）；主智能体发起的确认为 <c>null</c>。</summary>
    public ToolConfirmationOrigin? Origin { get; init; }

    /// <summary>本确认所属的工具调用标识；无法关联时为 <c>null</c>（旧客户端可忽略）。</summary>
    public string? CallId { get; init; }

    /// <summary>弹框前的安全审查告警；无告警时为 <c>null</c>。</summary>
    public ToolSecurityAlert? Alert { get; init; }

    /// <summary>安全审查判为不确定但给出原因时的中性提示；无提示时为 <c>null</c>（与 <see cref="Alert"/> 互斥）。</summary>
    public ToolSecurityNotice? Notice { get; init; }

    /// <summary>过期时刻；前端据剩余时间倒数；<c>null</c> 表示无超时（永久等待）。</summary>
    public DateTimeOffset? ExpiresAt { get; init; }
}

/// <summary>等待用户作答的问题快照。</summary>
/// <remarks>
/// <c>QuestionsJson</c> 保留原始数组 JSON 文本（与工具卡 <c>Arguments</c> 同口径），
/// 前端按同一套解析逻辑还原问题与选项，避免两端各写一份模型。
/// </remarks>
public sealed record AgentRunQuestionSnapshot
{
    /// <summary>提问标识。</summary>
    public string QuestionId { get; init; } = "";

    /// <summary>问题数组的原始 JSON 文本。</summary>
    public string QuestionsJson { get; init; } = "";

    /// <summary>原始超时秒数；0 表示永久等待。</summary>
    public int TimeoutSeconds { get; init; }

    /// <summary>提问来源（编排子智能体节点）；主智能体发起的提问为 <c>null</c>。</summary>
    public ToolConfirmationOrigin? Origin { get; init; }

    /// <summary>发起提问的 AskUserQuestion 工具调用标识；无法关联时为 <c>null</c>（旧客户端可忽略）。</summary>
    public string? CallId { get; init; }

    /// <summary>过期时刻；前端据剩余时间倒数；<c>null</c> 表示无超时（永久等待）。</summary>
    public DateTimeOffset? ExpiresAt { get; init; }
}