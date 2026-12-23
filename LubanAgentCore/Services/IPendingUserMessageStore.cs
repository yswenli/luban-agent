/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services
*文件名：IPendingUserMessageStore
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/23
*描述：发送即落库的「本轮用户提问」写入能力
*
*****************************************************************************/

namespace LubanAgentCore.Services;

/// <summary>
/// 在用户按下发送时就写入本轮提问，收尾时只补全同一条。
/// </summary>
/// <remarks>
/// <para>
/// 框架的 <c>SessionChatHistoryProvider.StoreChatHistoryAsync</c> 只在**一轮结束**时一次性写
/// 用户 + 助手两条消息，用户消息因此长期不存在于库里：轮次运行中刷新或重开页面，
/// 历史里没有这一句、快照也只带助手侧内容，用户看到的就是「自己的提问凭空消失」，
/// 而且只要这一轮不收尾就一直看不见。
/// </para>
/// <para>
/// 因此发送时先落一条用户消息（本轮未收尾期间由 <c>SessionManager</c> 排除在模型上下文之外，
/// 避免同一句话既当历史又当本轮输入喂两遍）；收尾时框架的用户写入会「收编」这一条，
/// 只补 tokens/附件，不再插入第二行。
/// </para>
/// <para>
/// 只有本地写库的宿主（WebHost）能实现；HTTP 客户端侧的数据在服务端，注册为空实现。
/// 只在「经轮次中心起跑」的对话里调用：轮次中心保证同一会话同时只有一个轮次（抢占或 409），
/// 库里因此最多一条待收尾行；不经轮次中心的路径不写，避免同一会话出现两条无从分辨的待收尾。
/// </para>
/// </remarks>
public interface IPendingUserMessageStore
{
    /// <summary>
    /// 发送即落库：写入本轮用户提问，并登记为「本轮待收尾」的消息行。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="content">本轮提问（与收尾写入的内容同口径，避免历史里出现两种正文）。</param>
    Task SaveUserMessageOnSendAsync(string sessionId, string content);
}

/// <summary>
/// 不支持写库的宿主（HTTP 客户端侧）使用的空实现：消息由服务端在收尾时写入。
/// </summary>
internal sealed class NullPendingUserMessageStore : IPendingUserMessageStore
{
    /// <summary>共享实例。</summary>
    public static readonly NullPendingUserMessageStore Instance = new();

    /// <inheritdoc />
    public Task SaveUserMessageOnSendAsync(string sessionId, string content) => Task.CompletedTask;
}
