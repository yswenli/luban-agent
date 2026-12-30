/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebLlmWikiService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/10
*描述：LLM Wiki 知识库业务（创建 / 删除 / 列文件 / 索引 / 检索 / 状态 / lint / 重建 / ingest / 清空）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// LLM Wiki 知识库业务，对应 <c>/llmwiki</c> 命令与 Codex 知识库窗口。
/// </summary>
/// <remarks>
/// 每个动作都按请求开一个用户作用域：知识库的仓储、检索与 wiki 服务都在宿主进程内，
/// 客户端只传工作区标识与入参。后台任务（<c>Start*</c>）需要宿主侧进度回调，
/// 客户端拿不到进度，故客户端的 <c>Start*</c> 会降级为同步调用。
/// </remarks>
public static class WebLlmWikiService
{
    /// <summary>创建知识库工作区。</summary>
    /// <param name="payload">包装后的 <see cref="LlmWikiCreateRequest"/> JSON。</param>
    /// <returns>新工作区。</returns>
    public static Task<ActionResult> CreateAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<LlmWikiCreateRequest>(payload, out var input)
            || string.IsNullOrWhiteSpace(input?.RootPath))
        {
            return WebApi.FailJson(400, "rootPath 不能为空");
        }

        var rootPath = input!.RootPath.Trim();
        if (!Path.IsPathFullyQualified(rootPath))
        {
            return WebApi.FailJson(400, "rootPath 必须是绝对路径");
        }

        if (input.GroupName?.Trim().Length > 64)
        {
            return WebApi.FailJson(400, "分组名不能超过 64 字");
        }

        // 未填名称时默认取目录名（与项目一致）；盘根等取不到目录名时交给核心层的知识库默认名
        var name = string.IsNullOrWhiteSpace(input.Name)
            ? Path.GetFileName(Path.TrimEndingDirectorySeparator(rootPath))
            : input.Name.Trim();

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var manager = scope.GetRequiredService<IWorkspaceManager>();

        // ensure 幂等：当前用户已有同一根的知识库 → 直接复用；同路径是项目则拒绝。
        var existing = await manager.GetByRootPathAsync(rootPath).ConfigureAwait(false);
        if (existing is not null)
        {
            if (!string.Equals(existing.Type, WorkspaceTypes.LlmWiki, StringComparison.Ordinal))
            {
                return WebApi.FailJson(409, "该地址已被项目使用，请换一个目录", new { reason = "in-use" });
            }

            if (!string.IsNullOrWhiteSpace(input.GroupName))
            {
                await manager.UpdateLlmWikiGroupAsync(existing.WorkspaceId, input.GroupName.Trim())
                    .ConfigureAwait(false);
            }

            if (input.IsPublic.HasValue)
            {
                await manager.SetLlmWikiVisibilityAsync(existing.WorkspaceId, input.IsPublic.Value, isAdmin: false)
                    .ConfigureAwait(false);
            }

            return WebApi.OkJson(WorkspaceMapping.ToDto(existing));
        }

        WebWorkspacePathGuard.EnsureDefaultRoots(WebApi.UserId);
        if (WebWorkspacePathGuard.RejectIfNotAllowed(rootPath, WebApi.UserId) is { } denied)
        {
            return denied;
        }

        if (await manager.IsRootPathUsedByAnyUserAsync(rootPath).ConfigureAwait(false))
        {
            return WebApi.FailJson(409, "该工作区已被其他用户登记；当前版本不支持共享工作区");
        }

        var workspace = await scope.GetRequiredService<ILlmWikiManagementService>()
            .CreateAsync(
                rootPath,
                string.IsNullOrWhiteSpace(name) ? null : name,
                input.GroupName?.Trim(),
                input.IsPublic == true)
            .ConfigureAwait(false);
        await WebWorkspaceService.AuthorizeCreatedAsync(manager, workspace).ConfigureAwait(false);
        return WebApi.OkJson(WorkspaceMapping.ToDto(workspace));
    });

    /// <summary>知识库列表：本人全部 + 他人公共。</summary>
    /// <returns>知识库列表。</returns>
    public static Task<ActionResult> ListAsync() => WebApi.RunGuardedAsync(async () =>
    {
        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var workspaces = await scope.GetRequiredService<IWorkspaceManager>()
            .GetVisibleLlmWikisAsync()
            .ConfigureAwait(false);

        var ownerIds = workspaces
            .Where(ws => !string.Equals(ws.UserId, WebApi.UserId, StringComparison.Ordinal))
            .Select(ws => ws.UserId ?? "")
            .Where(id => id.Length > 0)
            .Distinct(StringComparer.Ordinal)
            .ToList();
        var names = ownerIds.Count == 0
            ? new Dictionary<string, string>(StringComparer.Ordinal)
            : (await new AgentUserRepository().GetDisplayNamesAsync(ownerIds).ConfigureAwait(false))
                .ToDictionary(pair => pair.Key, pair => pair.Value, StringComparer.Ordinal);

        return WebApi.OkJson(workspaces.Select(ws => ToBaseDto(ws, names)).ToList());
    });

    /// <summary>设置知识库可见性。</summary>
    /// <param name="payload">包装后的 <see cref="LlmWikiPublishRequest"/> JSON。</param>
    /// <returns>更新后的知识库。</returns>
    public static Task<ActionResult> PublishAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<LlmWikiPublishRequest>(payload, out var input)
            || string.IsNullOrWhiteSpace(input?.WorkspaceId))
        {
            return WebApi.FailJson(400, "workspaceId 不能为空");
        }

        var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);
        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var workspace = await scope.GetRequiredService<IWorkspaceManager>()
            .SetLlmWikiVisibilityAsync(input!.WorkspaceId.Trim(), input.Public, isAdmin)
            .ConfigureAwait(false);
        if (workspace is null)
        {
            return WebApi.FailJson(404, "知识库不存在或无权设置");
        }

        return WebApi.OkJson(await ToBaseDtoAsync(workspace).ConfigureAwait(false));
    });

    /// <summary>修改知识库显示名/分组。</summary>
    /// <param name="payload">包装后的 <see cref="LlmWikiPatchMetaRequest"/> JSON。</param>
    /// <returns>更新后的知识库。</returns>
    public static Task<ActionResult> PatchMetaAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<LlmWikiPatchMetaRequest>(payload, out var input)
            || string.IsNullOrWhiteSpace(input?.WorkspaceId))
        {
            return WebApi.FailJson(400, "workspaceId 不能为空");
        }

        var workspaceId = input!.WorkspaceId.Trim();
        if (input.GroupName?.Trim().Length > 64)
        {
            return WebApi.FailJson(400, "分组名不能超过 64 字");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var manager = scope.GetRequiredService<IWorkspaceManager>();
        var current = await manager.GetWorkspaceAsync(workspaceId).ConfigureAwait(false);
        if (current is null || !string.Equals(current.Type, WorkspaceTypes.LlmWiki, StringComparison.Ordinal))
        {
            return WebApi.FailJson(404, "知识库不存在");
        }

        if (!string.IsNullOrWhiteSpace(input.Name))
        {
            await manager.RenameWorkspaceAsync(workspaceId, input.Name.Trim()).ConfigureAwait(false);
        }

        if (input.GroupName is not null)
        {
            await manager.UpdateLlmWikiGroupAsync(workspaceId, input.GroupName).ConfigureAwait(false);
        }

        var updated = await manager.GetVisibleWorkspaceAsync(workspaceId).ConfigureAwait(false);
        if (updated is null)
        {
            return WebApi.FailJson(404, "知识库不存在");
        }

        return WebApi.OkJson(await ToBaseDtoAsync(updated).ConfigureAwait(false));
    });

    /// <summary>重命名本人知识库分组。</summary>
    /// <param name="payload">包装后的 <see cref="LlmWikiRenameGroupRequest"/> JSON。</param>
    /// <returns>受影响行数。</returns>
    public static Task<ActionResult> RenameGroupAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<LlmWikiRenameGroupRequest>(payload, out var input)
            || string.IsNullOrWhiteSpace(input?.From))
        {
            return WebApi.FailJson(400, "from 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var renamed = await scope.GetRequiredService<IWorkspaceManager>()
            .RenameLlmWikiGroupAsync(input!.From, input.To ?? "")
            .ConfigureAwait(false);
        return WebApi.OkJson(new LlmWikiGroupRenamedDto(renamed));
    });

/// <summary>删除知识库工作区并清理会话、索引与 .luban-agent 配置目录。</summary>
    /// <param name="payload">包装后的 <see cref="LlmWikiWorkspaceRequest"/> JSON。</param>
    /// <returns>删除结果。</returns>
    public static Task<ActionResult> DeleteAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!TryReadWorkspaceId(payload, out var workspaceId))
        {
            return WebApi.FailJson(400, "workspaceId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);

        if (!await OwnsWorkspaceAsync(scope, workspaceId).ConfigureAwait(false))
        {
            return WebApi.FailJson(404, "工作区不存在");
        }

        // 彼此独立的守卫先放行：级联删除会连同会话一起清掉，其中有正在跑的轮次时先拒绝
        var sessions = await scope.GetRequiredService<ISessionWorkspaceQuery>()
            .GetByWorkspaceAsync(workspaceId, WebApi.UserId)
            .ConfigureAwait(false);
        if (sessions.Any(s => WebApi.Runtime.Runs.IsRunning(WebApi.UserId, s.SessionId)))
        {
            return WebApi.FailJson(409, "该工作区下有正在进行中的会话，请先停止");
        }

        await scope.GetRequiredService<ILlmWikiManagementService>()
            .DeleteAsync(workspaceId)
            .ConfigureAwait(false);
        return WebApi.OkJson(new { deleted = true });
    });

    /// <summary>列出已索引文件。</summary>
    /// <param name="workspaceId">知识库工作区标识。</param>
    /// <returns>已索引文件列表。</returns>
    public static Task<ActionResult> ListFilesAsync(string? workspaceId) => WebApi.RunGuardedAsync(async () =>
    {
        if (string.IsNullOrWhiteSpace(workspaceId))
        {
            return WebApi.FailJson(400, "workspaceId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var workspace = await scope.GetRequiredService<IWorkspaceManager>()
            .GetVisibleWorkspaceAsync(workspaceId.Trim())
            .ConfigureAwait(false);
        if (workspace is null)
        {
            return WebApi.FailJson(404, "工作区不存在");
        }

        var files = await scope.GetRequiredService<ILlmWikiManagementService>()
            .ListFilesAsync(workspaceId.Trim())
            .ConfigureAwait(false);
        return WebApi.OkJson(files.Select(file => new WikiFileDto(
            workspace.IsReadOnly ? WikiPathMapper.Relative(workspace.RootPath, file.FilePath) : file.FilePath,
            file.Language,
            file.ChunkCount,
            file.IndexedTime)).ToList());
    });

    /// <summary>列出 wiki 页面。</summary>
    /// <param name="workspaceId">知识库工作区标识。</param>
    /// <returns>页面列表（含类型、摘要与更新时间）。</returns>
    public static Task<ActionResult> ListPagesAsync(string? workspaceId) => WebApi.RunGuardedAsync(async () =>
    {
        if (string.IsNullOrWhiteSpace(workspaceId))
        {
            return WebApi.FailJson(400, "workspaceId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (await scope.GetRequiredService<IWorkspaceManager>()
                .GetVisibleWorkspaceAsync(workspaceId.Trim())
                .ConfigureAwait(false) is null)
        {
            return WebApi.FailJson(404, "工作区不存在");
        }

        var pages = await scope.GetRequiredService<ILlmWikiManagementService>()
            .ListPagesAsync(workspaceId.Trim())
            .ConfigureAwait(false);
        return WebApi.OkJson(pages.Select(page => new WikiPageDto(
            page.RelativePath,
            page.Title,
            page.Type,
            page.Summary,
            page.Updated,
            page.ChunkCount)).ToList());
    });

    /// <summary>同步索引原始资料。</summary>
    /// <param name="payload">包装后的 <see cref="LlmWikiIndexRequest"/> JSON。</param>
    /// <returns>索引报告。</returns>
    /// <remarks>索引属长耗时动作，受宿主同步等待上限约束（<c>LubanAgentWeb:TimeoutSeconds</c>）。</remarks>
    public static Task<ActionResult> IndexAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<LlmWikiIndexRequest>(payload, out var input)
            || string.IsNullOrWhiteSpace(input?.WorkspaceId))
        {
            return WebApi.FailJson(400, "workspaceId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (!await OwnsWorkspaceAsync(scope, input!.WorkspaceId).ConfigureAwait(false))
        {
            return WebApi.FailJson(404, "工作区不存在");
        }

        var report = await scope.GetRequiredService<ILlmWikiManagementService>()
            .IndexFilesAsync(input.WorkspaceId.Trim(), NormalizeGlob(input.Glob))
            .ConfigureAwait(false);
        return WebApi.OkJson(report);
    });

    /// <summary>后台索引原始资料；宿主未启用后台任务服务时返回 null。</summary>
    /// <param name="payload">包装后的 <see cref="LlmWikiIndexRequest"/> JSON。</param>
    /// <returns>后台任务信息。</returns>
    public static Task<ActionResult> StartIndexAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<LlmWikiIndexRequest>(payload, out var input)
            || string.IsNullOrWhiteSpace(input?.WorkspaceId))
        {
            return WebApi.FailJson(400, "workspaceId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (!await OwnsWorkspaceAsync(scope, input!.WorkspaceId).ConfigureAwait(false))
        {
            return WebApi.FailJson(404, "工作区不存在");
        }

        var task = await scope.GetRequiredService<ILlmWikiManagementService>()
            .StartIndexAsync(input.WorkspaceId.Trim(), NormalizeGlob(input.Glob))
            .ConfigureAwait(false);
        return WebApi.OkJson(task);
    });

    /// <summary>检索知识库。</summary>
    /// <param name="payload">包装后的 <see cref="LlmWikiSearchRequest"/> JSON。</param>
    /// <returns>命中列表。</returns>
    public static Task<ActionResult> SearchAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<LlmWikiSearchRequest>(payload, out var input)
            || string.IsNullOrWhiteSpace(input?.WorkspaceId))
        {
            return WebApi.FailJson(400, "workspaceId 不能为空");
        }

        if (string.IsNullOrWhiteSpace(input!.Query))
        {
            return WebApi.FailJson(400, "query 不能为空");
        }

        var searchScope = WikiSearchScope.WikiThenRaw;
        if (!string.IsNullOrWhiteSpace(input.Scope)
            && !Enum.TryParse(input.Scope, ignoreCase: true, out searchScope))
        {
            return WebApi.FailJson(400, "scope 必须是 WikiThenRaw / WikiOnly / RawOnly");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var workspace = await scope.GetRequiredService<IWorkspaceManager>()
            .GetVisibleWorkspaceAsync(input.WorkspaceId.Trim())
            .ConfigureAwait(false);
        if (workspace is null)
        {
            return WebApi.FailJson(404, "工作区不存在");
        }

        var results = await scope.GetRequiredService<ILlmWikiManagementService>()
            .SearchAsync(input.WorkspaceId.Trim(), input.Query.Trim(), searchScope)
            .ConfigureAwait(false);
        return WebApi.OkJson(results.Select(hit => new WikiSearchHitDto(
            hit.ChunkId,
            workspace.IsReadOnly ? WikiPathMapper.Relative(workspace.RootPath, hit.FilePath) : hit.FilePath,
            hit.StartLine,
            hit.EndLine,
            hit.ChunkType,
            hit.SymbolName,
            string.Empty,
            hit.Content,
            hit.Score)).ToList());
    });

    /// <summary>读取知识库统计。</summary>
    /// <param name="workspaceId">知识库工作区标识（必填）。</param>
    /// <returns>统计。</returns>
    public static Task<ActionResult> StatusAsync(string? workspaceId) => WebApi.RunGuardedAsync(async () =>
    {
        if (string.IsNullOrWhiteSpace(workspaceId))
        {
            return WebApi.FailJson(400, "workspaceId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (await scope.GetRequiredService<IWorkspaceManager>()
                .GetVisibleWorkspaceAsync(workspaceId.Trim())
                .ConfigureAwait(false) is null)
        {
            return WebApi.FailJson(404, "工作区不存在");
        }

        var status = await scope.GetRequiredService<ILlmWikiManagementService>()
            .GetStatusAsync(workspaceId.Trim())
            .ConfigureAwait(false);
        return WebApi.OkJson(status);
    });

    /// <summary>客观项 lint。</summary>
    /// <param name="payload">包装后的 <see cref="LlmWikiWorkspaceRequest"/> JSON。</param>
    /// <returns>lint 报告。</returns>
    public static Task<ActionResult> LintAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!TryReadWorkspaceId(payload, out var workspaceId))
        {
            return WebApi.FailJson(400, "workspaceId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (await scope.GetRequiredService<IWorkspaceManager>()
                .GetVisibleWorkspaceAsync(workspaceId)
                .ConfigureAwait(false) is null)
        {
            return WebApi.FailJson(404, "工作区不存在");
        }

        var report = await scope.GetRequiredService<ILlmWikiManagementService>()
            .LintAsync(workspaceId)
            .ConfigureAwait(false);
        return WebApi.OkJson(report);
    });

    /// <summary>同步重建 wiki 向量索引。</summary>
    /// <param name="payload">包装后的 <see cref="LlmWikiWorkspaceRequest"/> JSON。</param>
    /// <returns>重建报告。</returns>
    public static Task<ActionResult> RebuildAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!TryReadWorkspaceId(payload, out var workspaceId))
        {
            return WebApi.FailJson(400, "workspaceId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (!await OwnsWorkspaceAsync(scope, workspaceId).ConfigureAwait(false))
        {
            return WebApi.FailJson(404, "工作区不存在");
        }

        var report = await scope.GetRequiredService<ILlmWikiManagementService>()
            .RebuildAsync(workspaceId)
            .ConfigureAwait(false);
        return WebApi.OkJson(report);
    });

    /// <summary>后台重建 wiki 向量索引；宿主未启用后台任务服务时返回 null。</summary>
    /// <param name="payload">包装后的 <see cref="LlmWikiWorkspaceRequest"/> JSON。</param>
    /// <returns>后台任务信息。</returns>
    public static Task<ActionResult> StartRebuildAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!TryReadWorkspaceId(payload, out var workspaceId))
        {
            return WebApi.FailJson(400, "workspaceId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (!await OwnsWorkspaceAsync(scope, workspaceId).ConfigureAwait(false))
        {
            return WebApi.FailJson(404, "工作区不存在");
        }

        var task = await scope.GetRequiredService<ILlmWikiManagementService>()
            .StartRebuildAsync(workspaceId)
            .ConfigureAwait(false);
        return WebApi.OkJson(task);
    });

    /// <summary>同步提取 ingest 源文件并合并为工作区内临时 markdown。</summary>
    /// <param name="payload">包装后的 <see cref="LlmWikiIngestRequest"/> JSON。</param>
    /// <returns>合并草稿。</returns>
    public static Task<ActionResult> PrepareIngestAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<LlmWikiIngestRequest>(payload, out var input)
            || string.IsNullOrWhiteSpace(input?.WorkspaceId))
        {
            return WebApi.FailJson(400, "workspaceId 不能为空");
        }

        if (string.IsNullOrWhiteSpace(input!.Target))
        {
            return WebApi.FailJson(400, "target 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (!await OwnsWorkspaceAsync(scope, input.WorkspaceId).ConfigureAwait(false))
        {
            return WebApi.FailJson(404, "工作区不存在");
        }

        // 逐文件进度只在宿主侧可见，客户端不传 IProgress
        var draft = await scope.GetRequiredService<ILlmWikiManagementService>()
            .PrepareIngestAsync(input.WorkspaceId.Trim(), input.Target.Trim(), progress: null)
            .ConfigureAwait(false);
        return WebApi.OkJson(draft);
    });

    /// <summary>后台提取 ingest 源文件；宿主未启用后台任务服务时返回 null。</summary>
    /// <param name="payload">包装后的 <see cref="LlmWikiIngestRequest"/> JSON。</param>
    /// <returns>后台任务信息。</returns>
    public static Task<ActionResult> StartIngestAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<LlmWikiIngestRequest>(payload, out var input)
            || string.IsNullOrWhiteSpace(input?.WorkspaceId))
        {
            return WebApi.FailJson(400, "workspaceId 不能为空");
        }

        if (string.IsNullOrWhiteSpace(input!.Target))
        {
            return WebApi.FailJson(400, "target 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (!await OwnsWorkspaceAsync(scope, input.WorkspaceId).ConfigureAwait(false))
        {
            return WebApi.FailJson(404, "工作区不存在");
        }

        var task = await scope.GetRequiredService<ILlmWikiManagementService>()
            .StartIngestAsync(input.WorkspaceId.Trim(), input.Target.Trim())
            .ConfigureAwait(false);
        return WebApi.OkJson(task);
    });

    /// <summary>清空指定工作区的文件与切块索引（不删除工作区记录）。</summary>
    /// <param name="payload">包装后的 <see cref="LlmWikiWorkspaceRequest"/> JSON。</param>
    /// <returns>清空结果。</returns>
    public static Task<ActionResult> ClearAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!TryReadWorkspaceId(payload, out var workspaceId))
        {
            return WebApi.FailJson(400, "workspaceId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (!await OwnsWorkspaceAsync(scope, workspaceId).ConfigureAwait(false))
        {
            return WebApi.FailJson(404, "工作区不存在");
        }

        await scope.GetRequiredService<ILlmWikiManagementService>()
            .ClearAsync(workspaceId)
            .ConfigureAwait(false);
        return WebApi.OkJson(new { cleared = true });
    });

    /// <summary>把单个工作区映射为知识库列表行（按需补作者显示名）。</summary>
    private static async Task<LlmWikiBaseDto> ToBaseDtoAsync(WorkspaceInfo workspace)
    {
        var isOwner = string.Equals(workspace.UserId, WebApi.UserId, StringComparison.Ordinal);
        var names = new Dictionary<string, string>(StringComparer.Ordinal);
        if (!isOwner && !string.IsNullOrWhiteSpace(workspace.UserId))
        {
            names = (await new AgentUserRepository()
                    .GetDisplayNamesAsync([workspace.UserId!])
                    .ConfigureAwait(false))
                .ToDictionary(pair => pair.Key, pair => pair.Value, StringComparer.Ordinal);
        }

        return ToBaseDto(workspace, names);
    }

    /// <summary>把工作区映射为知识库列表行。</summary>
    private static LlmWikiBaseDto ToBaseDto(
        WorkspaceInfo workspace,
        IReadOnlyDictionary<string, string> ownerNames)
    {
        var isOwner = string.Equals(workspace.UserId, WebApi.UserId, StringComparison.Ordinal);
        return new LlmWikiBaseDto(
            workspace.WorkspaceId,
            workspace.Name,
            workspace.GroupName,
            workspace.Visibility,
            isOwner,
            isOwner || string.IsNullOrWhiteSpace(workspace.UserId)
                ? null
                : ownerNames.GetValueOrDefault(workspace.UserId),
            isOwner ? workspace.RootPath : null,
            isOwner && workspace.IsAuthorized,
            workspace.PublishedAt,
            workspace.LastActiveAt);
    }

    /// <summary>解析只带工作区标识的入参。</summary>
    private static bool TryReadWorkspaceId(string? payload, out string workspaceId)
    {
        workspaceId = "";
        if (!WebApi.TryReadPayload<LlmWikiWorkspaceRequest>(payload, out var input)
            || string.IsNullOrWhiteSpace(input?.WorkspaceId))
        {
            return false;
        }

        workspaceId = input!.WorkspaceId.Trim();
        return true;
    }

    /// <summary>写操作要求工作区为当前用户自有的知识库（共享只读工作区与普通工作区均视为不存在）。</summary>
    private static async Task<bool> OwnsWorkspaceAsync(DiContainer scope, string workspaceId)
    {
        var workspace = await scope.GetRequiredService<IWorkspaceManager>()
            .GetWorkspaceAsync(workspaceId.Trim())
            .ConfigureAwait(false);
        return workspace is not null
            && !workspace.IsReadOnly
            && string.Equals(workspace.Type, WorkspaceTypes.LlmWiki, StringComparison.Ordinal);
    }

    private static string? NormalizeGlob(string? glob)
        => string.IsNullOrWhiteSpace(glob) ? null : glob.Trim();
}