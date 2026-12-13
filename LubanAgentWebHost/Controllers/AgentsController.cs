/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Controllers
*文件名： AgentsController
*描述：Agent 管理接口：列表 / 详情 / 保存 / 元数据更新 / 删除 / 发布 / 复制 / 分组重命名 / 开会话 / 能力目录
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// Agent 管理接口。
/// </summary>
/// <remarks>
/// 只做路由与参数透传，业务在 <see cref="WebAgentManagementService"/>。
/// </remarks>
public sealed class AgentsController : Controller
{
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
}