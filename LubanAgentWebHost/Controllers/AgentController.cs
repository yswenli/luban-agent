/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：AgentController
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/5
*描述：Agent 接口：对话（非流式 / SSE 流式 / 确认 / 取消 / 重建）与 Agent 管理（列表 / 详情 / 保存 / 元数据更新 / 删除 / 发布 / 复制 / 分组重命名 / 开会话 / 会话内切换 / 能力目录 / 对话创建草稿）
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// Agent 对话与管理接口。
/// </summary>
/// <remarks>
/// 只做路由与参数透传，对话业务在 <see cref="WebAgentService"/>，
/// Agent 管理与草稿业务在 <see cref="WebAgentManagementService"/> / <see cref="WebAgentDraftService"/>。
/// </remarks>
public sealed class AgentController : Controller
{
    /// <summary>非流式对话（不装配工具，返回正文 + 思考 + 附件摘要）。</summary>
    /// <param name="payload">包装后的 <see cref="AgentChatRequest"/> JSON。</param>
    /// <returns>对话结果。</returns>
    [HttpPost]
    public Task<ActionResult> Send(string payload) => WebAgentService.SendAsync(payload);

    /// <summary>流式对话（SSE，装配工具与确认）。</summary>
    /// <param name="payload">包装后的 <see cref="AgentChatRequest"/> JSON。</param>
    /// <returns>SSE 标记结果。</returns>
    [HttpPost]
    public Task<ActionResult> Chat(string payload) => WebAgentService.ChatAsync(payload);

    /// <summary>探活：该会话是否有正在进行的回合。</summary>
    /// <param name="payload">包装后的 <see cref="AgentActiveRequest"/> JSON。</param>
    /// <returns><c>{ active, runId, startedAt }</c>。</returns>
    [HttpPost]
    public Task<ActionResult> Active(string payload) => WebAgentService.ActiveAsync(payload);

    /// <summary>列出当前用户正在进行的回合及其等待状态（侧栏批量运行指示）。</summary>
    /// <returns>活跃会话状态集合；无则空数组。</returns>
    [HttpPost]
    public Task<ActionResult> ActiveList() => WebAgentService.ActiveListAsync();

    /// <summary>接上该会话正在进行的回合（SSE）；无活跃回合返回 204。</summary>
    /// <param name="payload">包装后的 <see cref="AgentAttachRequest"/> JSON。</param>
    /// <returns>SSE 标记结果。</returns>
    [HttpPost]
    public Task<ActionResult> Attach(string payload) => WebAgentService.AttachAsync(payload);

    /// <summary>回传工具确认结果。</summary>
    /// <param name="payload">包装后的 <see cref="AgentConfirmRequest"/> JSON。</param>
    /// <returns>是否写入成功。</returns>
    [HttpPost]
    public Task<ActionResult> Confirm(string payload) => WebAgentService.ConfirmAsync(payload);

    /// <summary>回传用户对提问的回答（或取消）。</summary>
    /// <param name="payload">包装后的 <see cref="AgentAnswerRequest"/> JSON。</param>
    /// <returns>是否写入成功。</returns>
    [HttpPost]
    public Task<ActionResult> Answer(string payload) => WebAgentService.AnswerAsync(payload);

    /// <summary>读取会话当前生效的思考档位与上下文预算档位。</summary>
    /// <param name="sessionId">会话标识；缺省返回全局默认与全局模型的档位。</param>
    /// <returns>生效值、可选档位与模型窗口。</returns>
    [HttpGet]
    public Task<ActionResult> SessionSettings(string? sessionId) => WebAgentService.SessionSettingsAsync(sessionId);

    /// <summary>写入思考档位与上下文预算档位：给定会话写会话覆盖，缺省会话写全局默认。</summary>
    /// <param name="payload">包装后的 <see cref="SessionGenerationSettingsRequest"/> JSON。</param>
    /// <returns>保存结果。</returns>
    [HttpPost]
    public Task<ActionResult> SaveSessionSettings(string payload)
        => WebAgentService.SaveSessionSettingsAsync(payload);

    /// <summary>取消指定会话正在进行的回合。</summary>
    /// <param name="payload">包装后的 <see cref="AgentCancelRequest"/> JSON。</param>
    /// <returns>是否确有回合被取消。</returns>
    [HttpPost]
    public Task<ActionResult> Cancel(string payload) => WebAgentService.CancelAsync(payload);

    /// <summary>停止本轮中指定的工具调用（回合继续，模型收到「已被用户停止」的结果）。</summary>
    /// <param name="payload">包装后的 <see cref="AgentToolStopRequest"/> JSON。</param>
    /// <returns>是否确有工具调用被停止。</returns>
    [HttpPost]
    public Task<ActionResult> StopTool(string payload) => WebAgentService.StopToolAsync(payload);

    /// <summary>把输入框内容改写成更清晰的需求表述（不装配工具、不读会话历史）。</summary>
    /// <param name="payload">包装后的 <see cref="AgentOptimizeRequest"/> JSON。</param>
    /// <returns>改写结果。</returns>
    [HttpPost]
    public Task<ActionResult> Optimize(string payload) => WebAgentService.OptimizeAsync(payload);

    /// <summary>把一段对话内容概括成不超过 25 字的会话主题（不装配工具、不读会话历史）。</summary>
    /// <param name="payload">包装后的 <see cref="AgentAutoSessionNameRequest"/> JSON。</param>
    /// <returns>主题（标题）。</returns>
    [HttpPost]
    public Task<ActionResult> AutoSessionName(string payload) => WebAgentService.AutoSessionNameAsync(payload);

    /// <summary>丢弃该会话服务端缓存的 Agent（配置变更后按最新配置重建）。</summary>
    /// <param name="payload">包装后的 <see cref="AgentResetRequest"/> JSON；<c>payload</c> 可为空。</param>
    /// <returns>固定成功。</returns>
    [HttpPost]
    public Task<ActionResult> Reset(string payload) => WebAgentService.ResetAsync(payload);

    /// <summary>当前用户可见的 Agent 列表。</summary>
    /// <returns>Agent 列表。</returns>
    [HttpGet]
    public Task<ActionResult> List() => WebAgentManagementService.ListAsync();

    /// <summary>取 Agent 详情。</summary>
    /// <param name="agentId">Agent 标识。</param>
    /// <returns>详情。</returns>
    [HttpGet]
    public Task<ActionResult> Detail(string? agentId) => WebAgentManagementService.DetailAsync(agentId);

    /// <summary>当前项目作用域下可关联的能力目录。</summary>
    /// <param name="workspaceId">项目标识；缺省时只返回全局来源。</param>
    /// <returns>技能 / MCP / 连接器目录。</returns>
    [HttpGet]
    public Task<ActionResult> Catalog(string? workspaceId) => WebAgentManagementService.CatalogAsync(workspaceId);

    /// <summary>新建或更新 Agent。</summary>
    /// <param name="payload">包装后的 <see cref="AgentSaveRequest"/> JSON。</param>
    /// <returns>保存结果。</returns>
    [HttpPost]
    public Task<ActionResult> Save(string payload) => WebAgentManagementService.SaveAsync(payload);

    /// <summary>删除 Agent（软删除）。</summary>
    /// <param name="payload">包装后的 <see cref="AgentIdRequest"/> JSON。</param>
    /// <returns>删除结果。</returns>
    [HttpPost]
    public Task<ActionResult> Delete(string payload) => WebAgentManagementService.DeleteAsync(payload);

    /// <summary>只更新 Agent 的名称与分组（重命名 / 移动）。</summary>
    /// <param name="payload">包装后的 <see cref="AgentPatchMetaRequest"/> JSON。</param>
    /// <returns><c>{ agent }</c>。</returns>
    [HttpPost]
    public Task<ActionResult> PatchMeta(string payload) => WebAgentManagementService.PatchMetaAsync(payload);

    /// <summary>发布或取消发布 Agent。</summary>
    /// <param name="payload">包装后的 <see cref="AgentPublishRequest"/> JSON。</param>
    /// <returns>更新后的列表行。</returns>
    [HttpPost]
    public Task<ActionResult> Publish(string payload) => WebAgentManagementService.PublishAsync(payload);

    /// <summary>复制为当前用户的私有 Agent。</summary>
    /// <param name="payload">包装后的 <see cref="AgentIdRequest"/> JSON。</param>
    /// <returns>复制结果。</returns>
    [HttpPost]
    public Task<ActionResult> Copy(string payload) => WebAgentManagementService.CopyAsync(payload);

    /// <summary>重命名分组；`to` 为空串表示把成员移到未分组。</summary>
    /// <param name="payload">包装后的 <see cref="AgentGroupRenameRequest"/> JSON。</param>
    /// <returns><c>{ renamed }</c>：受影响的 Agent 数。</returns>
    [HttpPost]
    public Task<ActionResult> RenameGroup(string payload) => WebAgentManagementService.RenameGroupAsync(payload);

    /// <summary>从 Agent 发起会话。</summary>
    /// <param name="payload">包装后的 <see cref="AgentStartSessionRequest"/> JSON。</param>
    /// <returns>新会话标识。</returns>
    [HttpPost]
    public Task<ActionResult> StartSession(string payload) => WebAgentManagementService.StartSessionAsync(payload);

    /// <summary>读取会话当前绑定的 Agent。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <returns><c>{ agent }</c>；未绑定或已不可见时为 null。</returns>
    [HttpGet]
    public Task<ActionResult> SessionAgent(string? sessionId) => WebAgentManagementService.SessionAgentAsync(sessionId);

    /// <summary>把已有会话切换到指定 Agent（空 AgentId 表示清除）。</summary>
    /// <param name="payload">包装后的 <see cref="AgentAttachSessionRequest"/> JSON。</param>
    /// <returns><c>{ agent }</c>：切换后的当前 Agent。</returns>
    [HttpPost]
    public Task<ActionResult> AttachSession(string payload) => WebAgentManagementService.AttachSessionAsync(payload);

    /// <summary>开始草稿对话（固定开场白，不调用模型）。</summary>
    /// <returns>草稿标识、开场白与空草稿。</returns>
    [HttpPost]
    public Task<ActionResult> StartDraft() => WebAgentDraftService.StartAsync();

    /// <summary>推进一步草稿对话。</summary>
    /// <param name="payload">包装后的 <see cref="AgentDraftChatRequest"/> JSON。</param>
    /// <returns>本轮回复、合并后的草稿与降级提示。</returns>
    [HttpPost]
    public Task<ActionResult> ChatDraft(string payload) => WebAgentDraftService.ChatAsync(payload);

    /// <summary>结束草稿对话并按草稿新建 Agent。</summary>
    /// <param name="payload">包装后的 <see cref="AgentDraftFinishRequest"/> JSON。</param>
    /// <returns>新 Agent 标识与降级提示。</returns>
    [HttpPost]
    public Task<ActionResult> FinishDraft(string payload) => WebAgentDraftService.FinishAsync(payload);
}