/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Services
*文件名： WebAgentManagementService
*描述：Agent 管理接口：列表 / 详情 / 保存 / 删除 / 发布 / 复制 / 分组重命名 / 能力目录 / 从 Agent 开会话
*
*****************************************************************************/

using LubanAgentCore.Services.Agents;
using LubanAgentCore.Services.Management.Models;

namespace LubanAgentWebHost.Services;

/// <summary>
/// Agent 管理业务。
/// </summary>
/// <remarks>
/// 领域逻辑在核心管理服务；这里只做请求作用域解析、归属判定与错误码映射。
/// 错误码口径：参数 / 校验 400，不存在或无权 404，同名冲突 409，能力目录 / 模型不可用 503。
/// </remarks>
public static class WebAgentManagementService
{
    /// <summary>当前用户可见的 Agent 列表。</summary>
    /// <returns>Agent 列表；空列表也返回 200。</returns>
    public static Task<ActionResult> ListAsync() => WebApi.RunGuardedAsync(async () =>
    {
        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var service = scope.GetRequiredService<IAgentManagementService>();
        var items = await service.ListAsync(WebApi.UserId).ConfigureAwait(false);
        return WebApi.OkJson(new AgentListResponse(items));
    });

    /// <summary>取 Agent 详情。</summary>
    /// <param name="agentId">Agent 标识。</param>
    /// <returns>详情；不存在或不可见返回 404。</returns>
    public static Task<ActionResult> DetailAsync(string? agentId) => WebApi.RunGuardedAsync(async () =>
    {
        if (string.IsNullOrWhiteSpace(agentId))
        {
            return WebApi.FailJson(400, "agentId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var service = scope.GetRequiredService<IAgentManagementService>();
        var detail = await service.GetDetailAsync(WebApi.UserId, agentId.Trim()).ConfigureAwait(false);
        return detail is null
            ? WebApi.FailJson(404, "Agent 不存在或无权访问")
            : WebApi.OkJson(detail);
    });

    /// <summary>新建或更新 Agent。</summary>
    /// <param name="payload">包装后的 <see cref="AgentSaveRequest"/> JSON。</param>
    /// <returns><c>{ agentId, warnings }</c>。</returns>
    public static Task<ActionResult> SaveAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<AgentSaveRequest>(payload, out var input) || input is null)
        {
            return WebApi.FailJson(400, "请求体不是合法的 JSON");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var service = scope.GetRequiredService<IAgentManagementService>();

        var command = new SaveAgentCommand(
            string.IsNullOrWhiteSpace(input.AgentId) ? null : input.AgentId.Trim(),
            input.Name ?? string.Empty,
            input.GroupName ?? string.Empty,
            input.Description ?? string.Empty,
            input.Definition ?? string.Empty,
            string.IsNullOrWhiteSpace(input.Provider) ? null : input.Provider.Trim(),
            string.IsNullOrWhiteSpace(input.ModelName) ? null : input.ModelName.Trim(),
            string.IsNullOrWhiteSpace(input.DefaultWorkspaceId) ? null : input.DefaultWorkspaceId.Trim(),
            input.SkillKeys ?? [],
            input.McpKeys ?? [],
            input.ConnectorKeys ?? []);

        try
        {
            var result = await service.SaveAsync(WebApi.UserId, command).ConfigureAwait(false);
            return result is null
                ? WebApi.FailJson(404, "Agent 不存在或无权修改")
                : WebApi.OkJson(new { agentId = result.AgentId, warnings = result.Warnings });
        }
        catch (AgentNameConflictException ex)
        {
            return WebApi.FailJson(409, ex.Message);
        }
        catch (ArgumentException ex)
        {
            return WebApi.FailJson(400, ex.Message);
        }
        catch (InvalidOperationException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
    });

    /// <summary>软删除 Agent。</summary>
    /// <param name="payload">包装后的 <see cref="AgentIdRequest"/> JSON。</param>
    /// <returns><c>{ deleted: true }</c>。</returns>
    public static Task<ActionResult> DeleteAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<AgentIdRequest>(payload, out var input) || input is null
            || string.IsNullOrWhiteSpace(input.AgentId))
        {
            return WebApi.FailJson(400, "agentId 不能为空");
        }

        var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var service = scope.GetRequiredService<IAgentManagementService>();
        var deleted = await service
            .DeleteAsync(WebApi.UserId, input.AgentId.Trim(), isAdmin)
            .ConfigureAwait(false);

        return deleted
            ? WebApi.OkJson(new { deleted = true })
            : WebApi.FailJson(404, "Agent 不存在或无权删除");
    });

    /// <summary>发布或取消发布 Agent。</summary>
    /// <param name="payload">包装后的 <see cref="AgentPublishRequest"/> JSON。</param>
    /// <returns>更新后的列表行。</returns>
    public static Task<ActionResult> PublishAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<AgentPublishRequest>(payload, out var input) || input is null
            || string.IsNullOrWhiteSpace(input.AgentId))
        {
            return WebApi.FailJson(400, "agentId 不能为空");
        }

        var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var service = scope.GetRequiredService<IAgentManagementService>();
        var summary = await service
            .SetPublishedAsync(WebApi.UserId, input.AgentId.Trim(), input.Shared, isAdmin)
            .ConfigureAwait(false);

        return summary is null
            ? WebApi.FailJson(404, "Agent 不存在或无权发布")
            : WebApi.OkJson(summary);
    });

    /// <summary>复制为当前用户的私有 Agent。</summary>
    /// <param name="payload">包装后的 <see cref="AgentIdRequest"/> JSON。</param>
    /// <returns><c>{ agent, warnings }</c>。</returns>
    public static Task<ActionResult> CopyAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<AgentIdRequest>(payload, out var input) || input is null
            || string.IsNullOrWhiteSpace(input.AgentId))
        {
            return WebApi.FailJson(400, "agentId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var service = scope.GetRequiredService<IAgentManagementService>();
        var result = await service.CopyAsync(WebApi.UserId, input.AgentId.Trim()).ConfigureAwait(false);

        return result is null
            ? WebApi.FailJson(404, "Agent 不存在或无权复制")
            : WebApi.OkJson(new { agent = result.Summary, warnings = result.Warnings });
    });

    /// <summary>重命名分组；<c>to</c> 为空串表示把成员移到未分组。</summary>
    /// <param name="payload">包装后的 <see cref="AgentGroupRenameRequest"/> JSON。</param>
    /// <returns><c>{ renamed }</c>：受影响的 Agent 数。</returns>
    public static Task<ActionResult> RenameGroupAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<AgentGroupRenameRequest>(payload, out var input) || input is null
            || string.IsNullOrWhiteSpace(input.From))
        {
            return WebApi.FailJson(400, "from 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var service = scope.GetRequiredService<IAgentManagementService>();
        try
        {
            var renamed = await service
                .RenameGroupAsync(WebApi.UserId, input.From.Trim(), input.To ?? string.Empty)
                .ConfigureAwait(false);
            return WebApi.OkJson(new { renamed });
        }
        catch (AgentNameConflictException ex)
        {
            return WebApi.FailJson(409, ex.Message);
        }
        catch (ArgumentException ex)
        {
            return WebApi.FailJson(400, ex.Message);
        }
    });

    /// <summary>当前用户在某项目作用域下可关联的能力目录。</summary>
    /// <param name="workspaceId">项目标识；缺省时只返回全局来源。</param>
    /// <returns>技能 / MCP / 连接器目录。</returns>
    public static Task<ActionResult> CatalogAsync(string? workspaceId) => WebApi.RunGuardedAsync(async () =>
    {
        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);

        string? root = null;
        if (!string.IsNullOrWhiteSpace(workspaceId))
        {
            var workspace = await scope.GetRequiredService<IAgentWorkspaceLookup>()
                .GetAsync(WebApi.UserId, workspaceId.Trim())
                .ConfigureAwait(false);
            if (workspace is null)
            {
                return WebApi.FailJson(404, "项目不存在或无权访问");
            }

            root = string.IsNullOrWhiteSpace(workspace.RootPath) ? null : workspace.RootPath;
        }

        try
        {
            var catalog = await scope.GetRequiredService<IAgentCatalogService>()
                .GetAsync(root, WebApi.Runtime.ShutdownToken)
                .ConfigureAwait(false);
            return WebApi.OkJson(new AgentCatalogResponse(catalog.Skills, catalog.Mcps, catalog.Connectors));
        }
        catch (OperationCanceledException)
        {
            throw;
        }
        catch (Exception ex) when (ex is InvalidOperationException or IOException)
        {
            return WebApi.FailJson(503, "加载能力目录失败，请稍后重试");
        }
    });

    /// <summary>从 Agent 发起会话：解析项目、建会话、绑定 Agent 与默认模型。</summary>
    /// <param name="payload">包装后的 <see cref="AgentStartSessionRequest"/> JSON。</param>
    /// <returns><c>{ sessionId }</c>。</returns>
    public static Task<ActionResult> StartSessionAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<AgentStartSessionRequest>(payload, out var input) || input is null
            || string.IsNullOrWhiteSpace(input.AgentId))
        {
            return WebApi.FailJson(400, "agentId 不能为空");
        }

        var userId = WebApi.UserId;
        await using var scope = WebApi.Runtime.CreateRequestScope(userId);
        var management = scope.GetRequiredService<IAgentManagementService>();
        var agentId = input.AgentId.Trim();

        AgentDetail? detail;
        try
        {
            detail = await management.GetDetailAsync(userId, agentId).ConfigureAwait(false);
        }
        catch (InvalidOperationException)
        {
            return WebApi.FailJson(503, "加载 Agent 失败，请稍后重试");
        }

        if (detail is null)
        {
            return WebApi.FailJson(404, "Agent 不存在或无权访问");
        }

        var isOwner = detail.Summary.IsOwner;
        var lookup = scope.GetRequiredService<IAgentWorkspaceLookup>();

        // 显式指定的项目必须属于当前用户；给了但查不到时不再回退默认项目，避免悄悄开到别的目录
        AgentWorkspaceRef? requested = null;
        if (!string.IsNullOrWhiteSpace(input.WorkspaceId))
        {
            requested = await lookup.GetAsync(userId, input.WorkspaceId.Trim()).ConfigureAwait(false);
            if (requested is null)
            {
                return WebApi.FailJson(400, "选中的项目不存在或无权访问，请重新选择");
            }
        }

        // 默认项目按用户维度存储，只有作者本人能用；他人共享一律现场选
        AgentWorkspaceRef? agentDefault = null;
        if (isOwner && !string.IsNullOrWhiteSpace(detail.DefaultWorkspaceId))
        {
            agentDefault = await lookup.GetAsync(userId, detail.DefaultWorkspaceId).ConfigureAwait(false);
        }

        var target = AgentSessionTarget.Resolve(isOwner, requested, agentDefault);
        if (target.ErrorCode is not null)
        {
            return WebApi.FailJson(400, DescribeSessionError(target.ErrorCode));
        }

        try
        {
            var sessions = scope.GetRequiredService<ISessionManager>();
            var session = await sessions
                .CreateSessionAsync(detail.Summary.Name, target.WorkspaceId)
                .ConfigureAwait(false);

            var repository = scope.GetRequiredService<SessionRepository>();
            await repository.SetAgentIdAsync(session.SessionId, userId, agentId).ConfigureAwait(false);

            // 共享 Agent 的默认模型只对作者生效，避免他人会话起跑时报「模型不可用」
            if (target.ApplyDefaultModel
                && !string.IsNullOrWhiteSpace(detail.Provider)
                && !string.IsNullOrWhiteSpace(detail.ModelName))
            {
                await repository
                    .UpdateModelAsync(session.SessionId, userId, detail.Provider, detail.ModelName)
                    .ConfigureAwait(false);
            }

            return WebApi.OkJson(new AgentStartSessionResponse(session.SessionId));
        }
        catch (Exception ex) when (ex is InvalidOperationException or IOException)
        {
            return WebApi.FailJson(503, "创建会话失败，请稍后重试");
        }
    });

    /// <summary>会话目标解析失败时的用户文案。</summary>
    /// <param name="errorCode"><see cref="AgentSessionTarget"/> 的错误码。</param>
    /// <returns>面向用户的提示。</returns>
    private static string DescribeSessionError(string errorCode) => errorCode switch
    {
        AgentSessionTarget.WorkspaceLlmWiki => "知识库项目不支持 Agent 会话，请选择其他项目",
        _ => "请先选择要打开的项目"
    };
}