/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Protocol.Dtos
*文件名：AgentControlRequests
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/9
*描述：工具确认 / 取消回合 / 重置会话运行时的传输入参
*
*****************************************************************************/

namespace LubanAgentCore.Protocol.Dtos;

/// <summary>回传工具确认结果。</summary>
public sealed record AgentConfirmRequest
{
    /// <summary>所属会话。</summary>
    public string SessionId { get; init; } = "";

    /// <summary>确认标识（取自 <c>tool.confirm</c> 帧）。</summary>
    public string ConfirmationId { get; init; } = "";

    /// <summary>用户选择：allow / deny / allowAll / allowSession。</summary>
    public string Result { get; init; } = "";
}

/// <summary>回传单个问题的答案。</summary>
public sealed record AgentQuestionAnswer
{
    /// <summary>对应的问题正文（取自 <c>tool.question</c> 帧）。</summary>
    public string Question { get; init; } = "";

    /// <summary>选中的选项文案，必须属于该题选项。</summary>
    public IReadOnlyList<string> Labels { get; init; } = [];

    /// <summary>「其它」自由输入的原样文本；与选项可并存，未填写为 null。</summary>
    public string? FreeText { get; init; }
}

/// <summary>提问题目元数据（随作答请求回传，用于在对话历史中还原题型与角标）。</summary>
public sealed record AgentQuestionMeta
{
    /// <summary>问题正文。</summary>
    public string Question { get; init; } = "";

    /// <summary>短标题（≤12 字），用作标签页/角标。</summary>
    public string? Header { get; init; }

    /// <summary>是否多选。</summary>
    public bool MultiSelect { get; init; }

    /// <summary>候选项文案；为空表示自由问答题。</summary>
    public IReadOnlyList<string> Options { get; init; } = [];
}

/// <summary>回传用户对提问的回答。</summary>
public sealed record AgentAnswerRequest
{
    /// <summary>所属会话。</summary>
    public string SessionId { get; init; } = "";

    /// <summary>提问标识（取自 <c>tool.question</c> 帧）。</summary>
    public string QuestionId { get; init; } = "";

    /// <summary>用户取消作答；为 true 时忽略 <see cref="Answers"/>。</summary>
    public bool Cancelled { get; init; }

    /// <summary>逐题回答。</summary>
    public IReadOnlyList<AgentQuestionAnswer> Answers { get; init; } = [];

    /// <summary>题目元数据快照；用于落库留痕时还原题型与角标，CLI 等客户端可留空。</summary>
    public IReadOnlyList<AgentQuestionMeta> Questions { get; init; } = [];

    /// <summary>
    /// 发起提问的 AskUserQuestion 工具调用标识（取自 <c>tool.question</c> 帧）。
    /// 随作答一并落库，历史回放据此把问答留痕卡放回调用位置；客户端拿不到时可留空。
    /// </summary>
    public string? CallId { get; init; }
}

/// <summary>取消指定会话正在进行的回合。</summary>
public sealed record AgentCancelRequest
{
    /// <summary>所属会话。</summary>
    public string SessionId { get; init; } = "";

    /// <summary>
    /// 本轮标识（取自 <c>session</c> 帧）；为空表示取消该会话当前登记的回合。
    /// 非空时服务端只在登记仍是本轮时才取消，避免迟到请求误伤新回合。
    /// </summary>
    public string? RunId { get; init; }
}

/// <summary>停止本轮中指定的工具调用（回合继续，模型收到「已被用户停止」的结果）。</summary>
public sealed record AgentToolStopRequest
{
    /// <summary>所属会话。</summary>
    public string SessionId { get; init; } = "";

    /// <summary>本轮标识（取自 <c>session</c> 帧）；非空时只有登记的仍是本轮才处理。</summary>
    public string? RunId { get; init; }

    /// <summary>工具调用标识（取自 <c>tool.started</c> 帧）。</summary>
    public string CallId { get; init; } = "";
}

/// <summary>丢弃服务端缓存的会话运行时（配置变更后重建）。</summary>
public sealed record AgentResetRequest
{
    /// <summary>目标会话；null 表示当前会话。</summary>
    public string? SessionId { get; init; }
}