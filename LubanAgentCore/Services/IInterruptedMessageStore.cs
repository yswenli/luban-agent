/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services
*文件名：IInterruptedMessageStore
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：中断轮次的兜底落库能力
*
*****************************************************************************/

namespace LubanAgentCore.Services;

/// <summary>
/// 把「被中断轮次」已产出的内容补进会话历史。
/// </summary>
/// <remarks>
/// <para>
/// 正常收尾的落库由框架的 <c>SessionChatHistoryProvider.StoreChatHistoryAsync</c> 完成；
/// 轮次被取消或异常终止时该链路不会执行，本轮的用户输入与助手输出就只活在前端气泡里：
/// 刷新即消失，用户重发同一句时又会从同一份历史生成内容相同的新气泡。
/// </para>
/// <para>
/// 因此收尾时由轮次中心调用本接口补写。助手消息带
/// <see cref="LuBan.AIAgent.Sessions.SessionMessageStatus.Interrupted"/> 状态，
/// 只用于历史回放，构建模型上下文时会被过滤掉。
/// </para>
/// <para>
/// 只有本地写库的宿主（WebHost）能实现；HTTP 客户端侧的数据在服务端，注册为空实现。
/// </para>
/// </remarks>
public interface IInterruptedMessageStore
{
    /// <summary>
    /// 补写本轮用户输入（正常收尾时由历史提供者写入，中断时由此兜底）。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="content">用户原始输入。</param>
    Task SaveUserMessageAsync(string sessionId, string content);

    /// <summary>
    /// 写入本轮已产出的部分输出，状态标记为「已中断」。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="content">已产出的正文。</param>
    /// <param name="thinking">已产出的思考内容；为空表示没有。</param>
    /// <param name="segments">有序段落 JSON（思考/正文/工具按发生顺序）；为空表示没有段落。</param>
    /// <param name="durationMs">本轮已运行的耗时（毫秒）。</param>
    /// <param name="tokens">Token 估算值；为空时由实现估算。</param>
    /// <param name="usage">本轮真实用量明细（输入/缓存/思考/输出/请求数）；未采集到时为 null。</param>
    /// <param name="interrupt">中断分类与原因元数据；正常收尾或实现不支持时为 null。</param>
    /// <param name="toolCalls">
    /// 本轮模型发起的工具调用 JSON（口径与正常轮一致：名称/调用标识/参数）；
    /// 中断轮此前不落该列，工具调用只藏在段落 JSON 里，「有哪些调用」无法按列查询。
    /// </param>
    Task SaveInterruptedMessageAsync(
        string sessionId,
        string content,
        string? thinking,
        string? segments,
        int? durationMs,
        int? tokens,
        LuBan.AIAgent.Sessions.TurnUsageDetails? usage = null,
        InterruptMeta? interrupt = null,
        string? toolCalls = null);
}

/// <summary>
/// 不支持写库的宿主（HTTP 客户端侧）使用的空实现：轮次收尾照常进行，不补写任何内容。
/// </summary>
internal sealed class NullInterruptedMessageStore : IInterruptedMessageStore
{
    /// <summary>共享实例。</summary>
    public static readonly NullInterruptedMessageStore Instance = new();

    /// <inheritdoc />
    public Task SaveUserMessageAsync(string sessionId, string content) => Task.CompletedTask;

    /// <inheritdoc />
    public Task SaveInterruptedMessageAsync(
        string sessionId,
        string content,
        string? thinking,
        string? segments,
        int? durationMs,
        int? tokens,
        LuBan.AIAgent.Sessions.TurnUsageDetails? usage = null,
        InterruptMeta? interrupt = null,
        string? toolCalls = null) => Task.CompletedTask;
}
