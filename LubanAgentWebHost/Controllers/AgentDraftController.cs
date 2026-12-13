/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Controllers
*文件名： AgentDraftController
*描述：Agent 创建对话接口：开始 / 推进一轮 / 结束创建
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// Agent 创建对话接口。
/// </summary>
/// <remarks>
/// 只做路由与参数透传，业务在 <see cref="WebAgentDraftService"/>。
/// 对话只用于新建，不支持对话式修改已有 Agent。
/// </remarks>
public sealed class AgentDraftController : Controller
{
    /// <summary>开始草稿对话（固定开场白，不调用模型）。</summary>
    /// <returns>草稿标识、开场白与空草稿。</returns>
    [HttpPost("agentDraft/start")]
    public Task<ActionResult> Start() => WebAgentDraftService.StartAsync();

    /// <summary>推进一步草稿对话。</summary>
    /// <param name="payload">包装后的 <see cref="AgentDraftChatRequest"/> JSON。</param>
    /// <returns>本轮回复、合并后的草稿与降级提示。</returns>
    [HttpPost("agentDraft/chat")]
    public Task<ActionResult> Chat(string payload) => WebAgentDraftService.ChatAsync(payload);

    /// <summary>结束草稿对话并按草稿新建 Agent。</summary>
    /// <param name="payload">包装后的 <see cref="AgentDraftFinishRequest"/> JSON。</param>
    /// <returns>新 Agent 标识与降级提示。</returns>
    [HttpPost("agentDraft/finish")]
    public Task<ActionResult> Finish(string payload) => WebAgentDraftService.FinishAsync(payload);
}