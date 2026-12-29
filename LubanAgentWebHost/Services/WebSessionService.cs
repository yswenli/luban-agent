/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebSessionService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/10
*描述：会话业务：列表 / 详情 / 增删改 / 消息 / 统计
*
*****************************************************************************/



namespace LubanAgentWebHost.Services;

/// <summary>
/// 会话业务。
/// </summary>
/// <remarks>
/// 会话归属校验统一走 <see cref="SessionRepository.GetOwnerUserIdAsync"/>：
/// 不存在按 404、不属于当前用户按 403，与对话接口同口径。
/// </remarks>
public static class WebSessionService
{
    /// <summary>正在手动压缩的会话（用户 + 会话），避免多标签页并发触发重复摘要。</summary>
    private static readonly ConcurrentDictionary<string, byte> CompactingSessions = new(StringComparer.Ordinal);

    /// <summary>Web 历史首屏/翻页条数。</summary>
    private const int DefaultHistoryPageSize = 30;

    /// <summary>Web 历史单页条数上限。</summary>
    private const int MaxHistoryPageSize = 100;

    /// <summary>用量按模型汇总时，模型名缺失一档的显示文案键。</summary>
    private const string UnknownModelKey = "usage.model.unknown";

    /// <summary>当前用户的会话列表。</summary>
    /// <returns>会话列表。</returns>
    public static Task<ActionResult> ListAsync() => WebApi.RunGuardedAsync(async () =>
    {
        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var sessions = await scope.GetRequiredService<SessionRepository>()
            .GetUserSessionsAsync(WebApi.UserId, includeScheduled: false)
            .ConfigureAwait(false);
        return WebApi.OkJson(sessions.Select(ToSessionInfo).ToList());
    });

    /// <summary>把数据库会话投影成浏览器端摘要（列表与分页共用，避免字段漂移）。</summary>
    private static SessionSummaryDto ToSummaryDto(DbSession s, IReadOnlyDictionary<string, int> compactionCounts)
        => new(
            s.SessionId,
            s.Title,
            s.CreateTime,
            s.UpdateTime,
            s.MessageCount,
            s.TotalTokens,
            s.WorkspaceId,
            s.Provider,
            s.ModelName,
            s.TitleTokens,
            s.LastInputTokens,
            compactionCounts.GetValueOrDefault(s.SessionId));

    /// <summary>当前用户的会话摘要列表（含工作区与模型，浏览器端会话列表用）。</summary>
    /// <returns>按更新时间倒序的会话摘要。</returns>
    public static Task<ActionResult> ListDetailedAsync() => WebApi.RunGuardedAsync(async () =>
    {
        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var sessions = await scope.GetRequiredService<SessionRepository>()
            .GetUserSessionsAsync(WebApi.UserId, includeScheduled: false)
            .ConfigureAwait(false);

        var compactionCounts = await scope.GetRequiredService<SessionMessageRepository>()
            .GetSummaryCountsAsync(sessions.Select(s => s.SessionId).ToList())
            .ConfigureAwait(false);

        return WebApi.OkJson(sessions
            .OrderByDescending(s => s.UpdateTime ?? s.CreateTime)
            .Select(s => ToSummaryDto(s, compactionCounts))
            .ToList());
    });

    /// <summary>当前用户的会话摘要分页列表（DB 级分页，浏览器端全部会话页用）。</summary>
    /// <param name="page">页码，从 1 开始。</param>
    /// <param name="pageSize">页容量，1..50。</param>
    public static Task<ActionResult> ListPageAsync(string? page, string? pageSize) => WebApi.RunGuardedAsync(async () =>
    {
        var pageNo = 1;
        if (!string.IsNullOrWhiteSpace(page) && (!int.TryParse(page, out pageNo) || pageNo <= 0))
        {
            return WebApi.FailJson(400, "page 必须是正整数");
        }

        var size = 12;
        if (!string.IsNullOrWhiteSpace(pageSize) && (!int.TryParse(pageSize, out size) || size <= 0 || size > 50))
        {
            return WebApi.FailJson(400, "pageSize 必须是 1..50");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);

        // 与前端 wikiWorkspaceIds() 同口径：本人 LlmWiki + 他人可见公共知识库
        var wikiIds = (await scope.GetRequiredService<IWorkspaceManager>()
            .GetVisibleLlmWikisAsync().ConfigureAwait(false))
            .Select(w => w.WorkspaceId)
            .Where(id => !string.IsNullOrWhiteSpace(id))
            .Distinct(StringComparer.Ordinal)
            .ToArray();

        var paged = await scope.GetRequiredService<SessionRepository>()
            .GetUserSessionPageAsync(WebApi.UserId, pageNo, size, wikiIds, includeScheduled: false)
            .ConfigureAwait(false);

        var compactionCounts = await scope.GetRequiredService<SessionMessageRepository>()
            .GetSummaryCountsAsync(paged.Items.Select(s => s.SessionId).ToList())
            .ConfigureAwait(false);

        var items = paged.Items.Select(s => ToSummaryDto(s, compactionCounts)).ToList();
        return WebApi.OkJson(items.ToPagedList(paged.Total, pageNo, size));
    });

    /// <summary>指定工作区下的会话列表（更新时间倒序）。</summary>
    /// <param name="workspaceId">工作区标识。</param>
    /// <returns>会话列表。</returns>
    public static Task<ActionResult> ListByWorkspaceAsync(string? workspaceId) => WebApi.RunGuardedAsync(async () =>
    {
        if (string.IsNullOrWhiteSpace(workspaceId))
        {
            return WebApi.FailJson(400, "workspaceId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var sessions = await scope.GetRequiredService<SessionRepository>()
            .GetByWorkspaceAsync(workspaceId.Trim(), WebApi.UserId, includeScheduled: false)
            .ConfigureAwait(false);
        return WebApi.OkJson(sessions.Select(ToSessionInfo).ToList());
    });

    /// <summary>批量取各会话首条用户消息预览。</summary>
    /// <param name="sessionIds">逗号分隔的会话标识。</param>
    /// <param name="maxLength">预览最大长度；缺省 60。</param>
    /// <returns>会话标识到预览文本的映射。</returns>
    public static Task<ActionResult> PreviewsAsync(string? sessionIds, string? maxLength) => WebApi.RunGuardedAsync(async () =>
    {
        var ids = (sessionIds ?? "")
            .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .ToList();
        if (ids.Count == 0)
        {
            return WebApi.OkJson(new Dictionary<string, string>());
        }

        var take = int.TryParse(maxLength, out var parsed) && parsed > 0 ? parsed : 60;

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);

        // 批量接口按归属过滤：不属于当前用户（或不存在）的会话静默跳过，避免整批失败也避免泄露存在性
        var owned = (await scope.GetRequiredService<ISessionManager>()
                .GetUserSessionsAsync()
                .ConfigureAwait(false))
            .Select(s => s.SessionId)
            .ToHashSet(StringComparer.Ordinal);
        ids = ids.Where(owned.Contains).ToList();
        if (ids.Count == 0)
        {
            return WebApi.OkJson(new Dictionary<string, string>());
        }

        var previews = await scope.GetRequiredService<ISessionMessageQuery>()
            .GetFirstUserMessagePreviewAsync(ids, take)
            .ConfigureAwait(false);
        return WebApi.OkJson(previews);
    });

    /// <summary>按标识取会话。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <returns>会话详情。</returns>
    public static Task<ActionResult> GetAsync(string? sessionId) => WebApi.RunGuardedAsync(async () =>
    {
        if (string.IsNullOrWhiteSpace(sessionId))
        {
            return WebApi.FailJson(400, "sessionId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var session = await scope.GetRequiredService<ISessionManager>()
            .GetSessionAsync(sessionId.Trim())
            .ConfigureAwait(false);
        if (session is null)
        {
            return WebApi.FailJson(404, WebSessionResolver.SessionNotFound);
        }

        if (await CheckOwnerAsync(scope, sessionId).ConfigureAwait(false) is { } failure)
        {
            return failure;
        }

        return WebApi.OkJson(session);
    });

    /// <summary>当前活动会话。</summary>
    /// <returns>会话详情；尚未确定活动会话时 data 为 null。</returns>
    /// <remarks>
    /// 工作区切换后服务端会恢复/新建活动会话，客户端据此刷新本地镜像（远程模式下客户端不持有会话数据）。
    /// </remarks>
    public static Task<ActionResult> CurrentAsync() => WebApi.RunGuardedAsync(async () =>
    {
        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        return WebApi.OkJson(scope.GetRequiredService<ISessionManager>().CurrentSession);
    });

    /// <summary>会话绑定的工作区标识。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <returns>工作区标识；会话不存在或未绑定工作区时 data 为 null。</returns>
    public static Task<ActionResult> WorkspaceIdAsync(string? sessionId) => WebApi.RunGuardedAsync(async () =>
    {
        if (string.IsNullOrWhiteSpace(sessionId))
        {
            return WebApi.FailJson(400, "sessionId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var workspaceId = await scope.GetRequiredService<ISessionWorkspaceQuery>()
            .GetSessionWorkspaceIdAsync(sessionId.Trim(), WebApi.UserId)
            .ConfigureAwait(false);
        return WebApi.OkJson(workspaceId);
    });

    /// <summary>新建会话。</summary>
    /// <param name="payload">包装后的 <see cref="SessionCreateRequest"/> JSON；可为空。</param>
    /// <returns>新会话。</returns>
    public static Task<ActionResult> CreateAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        var input = WebApi.TryReadPayload<SessionCreateRequest>(payload, out var parsed) ? parsed : null;

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var workspaceId = input?.WorkspaceId?.Trim();
        if (string.IsNullOrWhiteSpace(workspaceId))
        {
            return WebApi.FailJson(400, "workspaceId 不能为空");
        }

        // 本人工作区、他人共享的普通工作区，或他人已公共的知识库（只读会话）；其余一律 404。
        // 共享只读工作区允许新建会话（会话归属当前用户，不写创建者登记行）。
        var workspace = await scope.GetRequiredService<IWorkspaceManager>()
            .GetVisibleWorkspaceAsync(workspaceId)
            .ConfigureAwait(false);
        if (workspace is null)
        {
            return WebApi.FailJson(404, "工作区不存在");
        }

        var session = await scope.GetRequiredService<ISessionManager>()
            .CreateSessionAsync(string.IsNullOrWhiteSpace(input?.Title) ? null : input!.Title!.Trim(), workspaceId)
            .ConfigureAwait(false);
        return WebApi.OkJson(session);
    });

    /// <summary>删除会话。</summary>
    /// <param name="payload">包装后的 <see cref="SessionIdRequest"/> JSON。</param>
    /// <returns>删除结果。</returns>
    public static Task<ActionResult> DeleteAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<SessionIdRequest>(payload, out var input)
            || string.IsNullOrWhiteSpace(input?.SessionId))
        {
            return WebApi.FailJson(400, "sessionId 不能为空");
        }

        var sessionId = input!.SessionId.Trim();

        // 归属按跨用户口径解析：本人可删，管理员可代删他人会话，其余拒绝。
        await using var probe = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var owner = await probe.GetRequiredService<SessionRepository>()
            .GetOwnerUserIdAsync(sessionId)
            .ConfigureAwait(false);
        var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);
        var ownership = DeleteOwnershipScope.Resolve(owner, WebApi.UserId, isAdmin);
        if (ownership.Outcome == DeleteOwnershipOutcome.NotFound)
        {
            return WebApi.FailJson(404, WebSessionResolver.SessionNotFound);
        }
        if (ownership.Outcome == DeleteOwnershipOutcome.Forbidden)
        {
            return WebApi.FailJson(403, WebSessionResolver.SessionForbidden);
        }

        // 用户隔离服务按作用域里的身份构造：代删他人会话时须以归属用户建作用域，
        // 否则清理器仍按当前用户过滤，删不掉目标数据。
        var targetUserId = ownership.TargetUserId!;
        await using var scope = WebApi.Runtime.CreateRequestScope(targetUserId);

        // 判定必须早于物理删除：轮次跑完还会往会话里写，删了就成了幽灵写入
        if (WebApi.Runtime.Runs.IsRunning(targetUserId, sessionId))
        {
            return WebApi.FailJson(409, "该会话正在进行中，请先停止再删除");
        }

        await scope.GetRequiredService<ISessionManager>()
            .DeleteSessionAsync(sessionId)
            .ConfigureAwait(false);

        // 会话删掉后其运行时不会再被访问：显式卸载，终止该会话的后台进程与视觉伴侣服务，
        // 否则它们要等到空闲阈值（默认 30 分钟）或宿主退出才回收。
        if (scope.GetService<SessionRuntimeManager>() is { } runtimes)
        {
            await runtimes.UnloadAsync(sessionId).ConfigureAwait(false);
        }

        return WebApi.OkJson(new { deleted = true });
    });

    /// <summary>重命名会话。</summary>
    /// <param name="payload">包装后的 <see cref="SessionRenameRequest"/> JSON。</param>
    /// <returns>重命名结果。</returns>
    public static Task<ActionResult> RenameAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<SessionRenameRequest>(payload, out var input)
            || string.IsNullOrWhiteSpace(input?.SessionId))
        {
            return WebApi.FailJson(400, "sessionId 不能为空");
        }

        if (string.IsNullOrWhiteSpace(input!.Title))
        {
            return WebApi.FailJson(400, "title 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (await CheckOwnerAsync(scope, input.SessionId).ConfigureAwait(false) is { } failure)
        {
            return failure;
        }

        await scope.GetRequiredService<ISessionManager>()
            .UpdateSessionTitleAsync(input.SessionId.Trim(), input.Title.Trim())
            .ConfigureAwait(false);
        return WebApi.OkJson(new { renamed = true });
    });

    /// <summary>会话消息。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="limit">限制条数；缺省取全部。</param>
    /// <param name="view">视图口径：<c>web</c> 时启用投影；缺省/其他值为旧口径。</param>
    /// <returns>消息列表。</returns>
    public static Task<ActionResult> MessagesAsync(string? sessionId, string? limit, string? view = null) => WebApi.RunGuardedAsync(async () =>
    {
        if (string.IsNullOrWhiteSpace(sessionId))
        {
            return WebApi.FailJson(400, "sessionId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (await CheckOwnerAsync(scope, sessionId).ConfigureAwait(false) is { } failure)
        {
            return failure;
        }

        int? take = int.TryParse(limit, out var parsed) && parsed > 0 ? parsed : null;
        var messages = (await scope.GetRequiredService<ISessionManager>()
            .GetMessagesAsync(sessionId.Trim(), take)
            .ConfigureAwait(false)).ToList();
        AttachWebPaths(messages, await ResolveSessionRootPathAsync(scope, sessionId).ConfigureAwait(false));
        return IsWebView(view)
            ? WebApi.OkJson(SessionHistoryProjector.Project(messages, webView: true))
            : WebApi.OkJson(messages);
    });

    /// <summary>导出会话（Markdown 文件流下载）。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <returns>Markdown 文件流；失败为 JSON 错误壳。</returns>
    /// <remarks>
    /// 取全量原始消息（不走 Web 投影，投影会砍思考与工具调用），由
    /// <see cref="SessionExportMarkdown"/> 拼 Markdown；文件名由框架按 fileName 写 Content-Disposition。
    /// </remarks>
    public static Task<ActionResult> ExportAsync(string? sessionId) => WebApi.RunGuardedAsync(async () =>
    {
        if (string.IsNullOrWhiteSpace(sessionId))
        {
            return WebApi.FailJson(400, "sessionId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var session = await scope.GetRequiredService<ISessionManager>()
            .GetSessionAsync(sessionId.Trim())
            .ConfigureAwait(false);
        if (session is null)
        {
            return WebApi.FailJson(404, WebSessionResolver.SessionNotFound);
        }

        if (await CheckOwnerAsync(scope, sessionId).ConfigureAwait(false) is { } failure)
        {
            return failure;
        }

        var messages = (await scope.GetRequiredService<ISessionManager>()
            .GetMessagesAsync(sessionId.Trim(), null)
            .ConfigureAwait(false)).ToList();

        var markdown = SessionExportMarkdown.Build(session.Title, sessionId.Trim(), messages);
        var fileName = SessionExportMarkdown.BuildFileName(session.Title);
        // 流由 BigDataResult 负责关闭
        var stream = new MemoryStream(Encoding.UTF8.GetBytes(markdown));
        return new BigDataResult(stream, "text/markdown; charset=utf-8", HttpStatusCode.OK, false, fileName);
    });

    /// <summary>会话历史分页（Web 首屏 30 条，向上翻页 30 条）。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="limit">单页条数；缺省 30，上限 100。</param>
    /// <param name="beforeId">游标：取严格早于该消息 Id 的更早一页；缺省取最近一页。</param>
    /// <param name="view">视图口径：<c>web</c>（默认）启用投影；<c>legacy</c> 返回旧字段。</param>
    /// <returns>分页结果。</returns>
    /// <remarks>
    /// 先按 Id 倒序取 <c>limit + 1</c> 条判断是否还有更早消息，再反转为正序返回。
    /// Web 的首屏和翻页都走这里；旧 <c>/session/messages</c> 契约保持不变。
    /// </remarks>
    public static Task<ActionResult> HistoryAsync(
        string? sessionId,
        string? limit,
        string? beforeId,
        string? view) => WebApi.RunGuardedAsync(async () =>
    {
        if (string.IsNullOrWhiteSpace(sessionId))
        {
            return WebApi.FailJson(400, "sessionId 不能为空");
        }

        var take = int.TryParse(limit, out var parsed) && parsed > 0
            ? Math.Min(parsed, MaxHistoryPageSize)
            : DefaultHistoryPageSize;
        long? before = long.TryParse(beforeId, out var cursor) && cursor > 0 ? cursor : null;

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (await CheckOwnerAsync(scope, sessionId).ConfigureAwait(false) is { } failure)
        {
            return failure;
        }

        var rows = await scope.GetRequiredService<SessionMessageRepository>()
            .GetMessagePageAsync(sessionId.Trim(), before, take + 1)
            .ConfigureAwait(false);

        var hasMore = rows.Count > take;
        if (hasMore)
        {
            // 倒序多取一条后反转：多出来的是本页最早的一条，丢掉后返回的才是最近 take 条。
            rows.RemoveAt(0);
        }

        var messages = rows.Select(ToSessionMessage).ToList();
        AttachWebPaths(messages, await ResolveSessionRootPathAsync(scope, sessionId).ConfigureAwait(false));

        var webView = !string.Equals(view, "legacy", StringComparison.OrdinalIgnoreCase);
        var items = SessionHistoryProjector.Project(messages, webView);

        // 下一页游标 = 本页最早原始消息 Id；不能用投影后的 items[0]：
        // role=skill 等元数据行会被投影过滤，命中页首时会导致游标错位甚至提前结束分页。
        long? nextBeforeId = hasMore && rows.Count > 0 ? rows[0].Id : null;

        // 首屏附会话权威待办快照（翻页不重复携带）：刷新/重开页面据此恢复待办面板
        IReadOnlyList<AgentRunTodoSnapshot>? todoTodos = null;
        int? todoRevision = null;
        long? todoUpdatedAt = null;
        if (before is null
            && scope.GetService(typeof(ITodoStateStore)) is ITodoStateStore todoStore)
        {
            try
            {
                var state = await todoStore.GetAsync(sessionId.Trim(), CancellationToken.None)
                    .ConfigureAwait(false);
                if (state is not null)
                {
                    todoTodos = AgentRunHandle.ToRunTodos(state.Todos);
                    todoRevision = state.Revision;
                    todoUpdatedAt = state.UpdatedAt;
                }
            }
            catch (Exception ex)
            {
                AgentWebRuntime.Log($"读取会话待办状态失败：sessionId={sessionId} {ex.Message}");
            }
        }

        return WebApi.OkJson(new SessionHistoryPageDto(
            items, hasMore, nextBeforeId, todoTodos, todoRevision, todoUpdatedAt));
    });

    /// <summary>会话最近 N 条消息。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="count">条数；缺省 20。</param>
    /// <param name="view">视图口径：<c>web</c> 时启用投影；缺省/其他值为旧口径。</param>
    /// <returns>消息列表（时间正序）。</returns>
    public static Task<ActionResult> LatestMessagesAsync(string? sessionId, string? count, string? view = null) => WebApi.RunGuardedAsync(async () =>
    {
        if (string.IsNullOrWhiteSpace(sessionId))
        {
            return WebApi.FailJson(400, "sessionId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (await CheckOwnerAsync(scope, sessionId).ConfigureAwait(false) is { } failure)
        {
            return failure;
        }

        var take = int.TryParse(count, out var parsed) && parsed > 0 ? parsed : 20;
        var messages = (await scope.GetRequiredService<ISessionManager>()
            .GetLatestMessagesAsync(sessionId.Trim(), take)
            .ConfigureAwait(false)).ToList();
        AttachWebPaths(messages, await ResolveSessionRootPathAsync(scope, sessionId).ConfigureAwait(false));
        return IsWebView(view)
            ? WebApi.OkJson(SessionHistoryProjector.Project(messages, webView: true))
            : WebApi.OkJson(messages);
    });

    /// <summary>是否 Web 投影口径。</summary>
    private static bool IsWebView(string? view)
        => string.Equals(view, "web", StringComparison.OrdinalIgnoreCase);

    /// <summary>会话活跃消息（未压缩）。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <returns>消息列表。</returns>
    public static Task<ActionResult> ActiveMessagesAsync(string? sessionId) => WebApi.RunGuardedAsync(async () =>
    {
        if (string.IsNullOrWhiteSpace(sessionId))
        {
            return WebApi.FailJson(400, "sessionId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (await CheckOwnerAsync(scope, sessionId).ConfigureAwait(false) is { } failure)
        {
            return failure;
        }

        var messages = (await scope.GetRequiredService<ISessionManager>()
            .GetActiveMessagesAsync(sessionId.Trim())
            .ConfigureAwait(false)).ToList();
        AttachWebPaths(messages, await ResolveSessionRootPathAsync(scope, sessionId).ConfigureAwait(false));
        return WebApi.OkJson(messages);
    });

    /// <summary>追加一条消息。</summary>
    /// <param name="payload">包装后的 <see cref="SessionAddMessageRequest"/> JSON。</param>
    /// <returns>新消息。</returns>
    public static Task<ActionResult> AddMessageAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<SessionAddMessageRequest>(payload, out var input)
            || string.IsNullOrWhiteSpace(input?.SessionId))
        {
            return WebApi.FailJson(400, "sessionId 不能为空");
        }

        if (string.IsNullOrWhiteSpace(input!.Role))
        {
            return WebApi.FailJson(400, "role 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (await CheckOwnerAsync(scope, input.SessionId).ConfigureAwait(false) is { } failure)
        {
            return failure;
        }

        var message = await scope.GetRequiredService<ISessionManager>()
            .AddMessageAsync(
                input.SessionId.Trim(),
                input.Role.Trim(),
                input.Content ?? "",
                input.Tokens,
                input.Thinking,
                input.Attachments,
                input.ToolCalls,
                input.Segments,
                input.DurationMs)
            .ConfigureAwait(false);
        return WebApi.OkJson(message);
    });

    /// <summary>标记消息为已压缩。</summary>
    /// <param name="payload">包装后的 <see cref="SessionCompactionRequest"/> JSON。</param>
    /// <returns>标记结果。</returns>
    public static Task<ActionResult> MarkCompactedAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<SessionCompactionRequest>(payload, out var input)
            || string.IsNullOrWhiteSpace(input?.SessionId))
        {
            return WebApi.FailJson(400, "sessionId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (await CheckOwnerAsync(scope, input!.SessionId).ConfigureAwait(false) is { } failure)
        {
            return failure;
        }

        var ids = input.MessageIds ?? [];
        if (ids.Count > 0)
        {
            await scope.GetRequiredService<ISessionManager>()
                .MarkMessagesCompactedAsync(input.SessionId.Trim(), ids)
                .ConfigureAwait(false);
        }

        return WebApi.OkJson(new { marked = ids.Count });
    });

    /// <summary>会话统计。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <returns>统计信息。</returns>
    public static Task<ActionResult> StatsAsync(string? sessionId) => WebApi.RunGuardedAsync(async () =>
    {
        if (string.IsNullOrWhiteSpace(sessionId))
        {
            return WebApi.FailJson(400, "sessionId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (await CheckOwnerAsync(scope, sessionId).ConfigureAwait(false) is { } failure)
        {
            return failure;
        }

        var stats = await scope.GetRequiredService<ISessionManager>()
            .GetSessionStatsAsync(sessionId.Trim())
            .ConfigureAwait(false);
        return WebApi.OkJson(stats);
    });

    /// <summary>全局统计。</summary>
    /// <param name="days">限定最近 N 天；缺省统计全部。</param>
    /// <returns>全局统计。</returns>
    public static Task<ActionResult> GlobalStatsAsync(string? days) => WebApi.RunGuardedAsync(async () =>
    {
        if (!await WebApi.RequireAdminAsync().ConfigureAwait(false))
        {
            return WebApi.FailJson(403, "仅管理员可访问");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        int? span = int.TryParse(days, out var parsed) && parsed > 0 ? parsed : null;
        var stats = await scope.GetRequiredService<ISessionManager>()
            .GetGlobalStatsAsync(span)
            .ConfigureAwait(false);
        return WebApi.OkJson(stats);
    });

    /// <summary>单个会话的逐轮 Token 用量。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <returns>会话用量与轮次列表。</returns>
    public static Task<ActionResult> UsageAsync(string? sessionId) => WebApi.RunGuardedAsync(async () =>
    {
        if (string.IsNullOrWhiteSpace(sessionId))
        {
            return WebApi.FailJson(400, "sessionId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var id = sessionId.Trim();

        // 归属校验与取会话行合并：一次 ai_session 查询同时拿到归属用户与用量列
        var found = await scope.GetRequiredService<SessionRepository>()
            .GetUsageSessionWithOwnerAsync(id)
            .ConfigureAwait(false);
        if (found is null)
        {
            return WebApi.FailJson(404, WebSessionResolver.SessionNotFound);
        }

        if (!string.Equals(found.Value.OwnerUserId, WebApi.UserId, StringComparison.Ordinal))
        {
            return WebApi.FailJson(403, WebSessionResolver.SessionForbidden);
        }

        // 只取轮次配对需要的列，不加载思考内容、段落、工具调用、附件等大文本列
        var rows = await scope.GetRequiredService<SessionMessageRepository>()
            .GetUsageTurnRowsAsync([id], null)
            .ConfigureAwait(false);
        return WebApi.OkJson(ToSessionUsage(found.Value.Row, rows));
    });

    /// <summary>当前会话的输入构成估算（P0：审计字符画像聚合，懒加载）。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <returns>输入构成明细；审计不可用时 <c>Available=false</c>，前端不展示明细卡。</returns>
    public static Task<ActionResult> UsageBreakdownAsync(string? sessionId) => WebApi.RunGuardedAsync(async () =>
    {
        if (string.IsNullOrWhiteSpace(sessionId))
        {
            return WebApi.FailJson(400, "sessionId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var id = sessionId.Trim();

        // 归属校验与取会话行合并（同 UsageAsync），避免同请求内两次查询 ai_session
        var found = await scope.GetRequiredService<SessionRepository>()
            .GetUsageSessionWithOwnerAsync(id)
            .ConfigureAwait(false);
        if (found is null)
        {
            return WebApi.FailJson(404, WebSessionResolver.SessionNotFound);
        }

        if (!string.Equals(found.Value.OwnerUserId, WebApi.UserId, StringComparison.Ordinal))
        {
            return WebApi.FailJson(403, WebSessionResolver.SessionForbidden);
        }

        var rows = await scope.GetRequiredService<SessionMessageRepository>()
            .GetUsageTurnRowsAsync([id], null)
            .ConfigureAwait(false);
        var usage = ToSessionUsage(found.Value.Row, rows);

        // 权威总量与前端 summary() 同口径：session 顶层无汇总字段，由逐轮求和
        long input = 0;
        long cached = 0;
        foreach (var turn in usage.Turns)
        {
            input += turn.InputTokens ?? 0;
            cached += turn.CachedInputTokens ?? 0;
        }

        string? auditDirectory = null;
        try
        {
            auditDirectory = scope.GetRequiredService<TokenBudgetOptions>().AuditDirectory;
        }
        catch
        {
            // 容器未注册配置时由聚合服务回退默认 logs 目录
        }

        var breakdown = UsageBreakdownService.Aggregate(id, input, cached, auditDirectory);
        return WebApi.OkJson(breakdown);
    });

    /// <summary>全部会话的 Token 用量总览（按最近更新时间倒序）。</summary>
    /// <param name="limit">最多返回的会话数；缺省 200。</param>
    /// <param name="owner">管理员视角下指定查看的用户；留空在管理员下表示全部用户，非管理员传入无效。</param>
    /// <param name="range">时间区间：today / 7d / 30d / all；缺省或 all 时保持全历史口径（兼容对话页用量面板）。</param>
    /// <returns>总览与逐会话轮次列表。</returns>
    public static Task<ActionResult> UsageOverviewAsync(string? limit, string? owner = null, string? range = null) => WebApi.RunGuardedAsync(async () =>
    {
        var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);
        var allUsers = WebProfileService.IsAllOwnerScope(isAdmin, owner);
        var targetUserId = WebProfileService.ResolveTargetUserId(WebApi.UserId, isAdmin, owner);
        await using var scope = WebApi.Runtime.CreateRequestScope(targetUserId);
        var take = int.TryParse(limit, out var parsed) && parsed > 0 ? Math.Min(parsed, 500) : 200;

        // 仅在显式指定非 all 区间时才过滤；缺省与 all 都不过滤（UsagePanel 依赖全历史口径）。
        var parsedRange = DailyUsageAggregator.ParseRange(range);
        DateTime? since = parsedRange is { All: false, Days: { } rangeDays }
            ? DateTime.Today.AddDays(-(rangeDays - 1))
            : null;

        var sessionRepo = scope.GetRequiredService<SessionRepository>();
        var messageRepo = scope.GetRequiredService<SessionMessageRepository>();

        // 会话行只投影用量需要的列，并在 SQL 侧按活跃时间过滤；
        // 不再把待办 JSON 等大文本列一并取回，也不再在内存里二次过滤。
        var sessions = await sessionRepo
            .GetUsageSessionsAsync(allUsers ? null : targetUserId, since)
            .ConfigureAwait(false);
        sessions = sessions
            .OrderByDescending(s => s.UpdateTime ?? s.CreateTime)
            .Take(take)
            .ToList();

        // 一次批量查询取回全部选中会话的轮次配对行（原为逐会话 N+1 往返），
        // 再按会话分组配对，口径与单会话视图一致。
        var turnRows = await messageRepo
            .GetUsageTurnRowsAsync(sessions.Select(s => s.SessionId).ToList(), since)
            .ConfigureAwait(false);
        var rowsBySession = new Dictionary<string, List<SessionUsageMessageRow>>(StringComparer.Ordinal);
        foreach (var row in turnRows)
        {
            if (!rowsBySession.TryGetValue(row.SessionId, out var list))
            {
                list = [];
                rowsBySession[row.SessionId] = list;
            }

            list.Add(row);
        }

        var usages = new List<SessionUsageDto>(sessions.Count);
        foreach (var session in sessions)
        {
            var messages = rowsBySession.GetValueOrDefault(session.SessionId);
            var usage = ToSessionUsage(session, messages ?? [], since);
            if (since is not null && usage.Turns.Count == 0)
            {
                continue;
            }

            usages.Add(usage);
        }

        long input = 0, cached = 0, reasoning = 0, output = 0, total = 0;
        var turns = 0;
        foreach (var usage in usages)
        {
            total += usage.TotalTokens;
            turns += usage.Turns.Count;
            foreach (var turn in usage.Turns)
            {
                input += turn.InputTokens ?? 0;
                cached += turn.CachedInputTokens ?? 0;
                reasoning += turn.ReasoningTokens ?? 0;
                output += turn.OutputTokens ?? 0;
            }
        }

        // 项目级辅助调用（如提交信息生成）单独记账，并入总览合计与按项目展示
        var auxRows = await new AuxUsageRepository()
            .GetAsync(allUsers ? null : targetUserId, since)
            .ConfigureAwait(false);
        var auxUsages = DailyUsageAggregator.BuildWorkspaceAuxSlices(auxRows);
        foreach (var aux in auxUsages)
        {
            total += aux.TotalTokens;
            input += aux.InputTokens;
            cached += aux.CachedInputTokens;
            reasoning += aux.ReasoningTokens;
            output += aux.OutputTokens;
        }

        return WebApi.OkJson(new SessionUsageOverviewDto(
            usages.Count, turns, input, cached, reasoning, output, total, usages, auxUsages,
            parsedRange is null ? null : range!.Trim().ToLowerInvariant()));
    });

    /// <summary>按项目（工作区）汇总的词元用量。</summary>
    /// <param name="range">时间区间：today / 7d / 30d / all；缺省或 all 为全历史口径。</param>
    /// <returns>逐项目用量（会话累计 + 项目级辅助调用）。</returns>
    public static Task<ActionResult> WorkspaceTokensAsync(string? range = null) => WebApi.RunGuardedAsync(async () =>
    {
        if (!await WebApi.RequireAdminAsync().ConfigureAwait(false))
        {
            return WebApi.FailJson(403, "仅管理员可访问");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);

        var parsedRange = DailyUsageAggregator.ParseRange(range);
        DateTime? since = parsedRange is { All: false, Days: { } rangeDays }
            ? DateTime.Today.AddDays(-(rangeDays - 1))
            : null;

        // 会话累计与辅助调用各一次 GROUP BY 查询：不走会话列表分页，不设条数上限，
        // 口径与「使用概览」的累计词元同源（ai_session.TotalTokens 与 ai_aux_usage.Tokens）。
        var sessionTotals = await scope.GetRequiredService<SessionRepository>()
            .GetWorkspaceTokenTotalsAsync(WebApi.UserId, since)
            .ConfigureAwait(false);
        var auxTotals = await new AuxUsageRepository()
            .GetWorkspaceTokenTotalsAsync(WebApi.UserId, since)
            .ConfigureAwait(false);

        var items = DailyUsageAggregator.BuildWorkspaceTokenSlices(sessionTotals, auxTotals);
        return WebApi.OkJson(new WorkspaceTokensDto(
            items.Sum(item => item.TotalTokens),
            items,
            parsedRange is null ? null : range!.Trim().ToLowerInvariant()));
    });

    /// <summary>按天聚合的 Token 用量趋势。</summary>
    /// <param name="days">统计天数，1-365，缺省 30；仅在未传 range 或缺省时生效。</param>
    /// <param name="owner">管理员视角下指定查看的用户；留空在管理员下表示全部用户，非管理员传入无效。</param>
    /// <param name="range">时间区间：today / 7d / 30d / all；缺省时回落到旧 days 语义。</param>
    /// <returns>逐日用量点与按模型汇总。</returns>
    public static Task<ActionResult> UsageDailyAsync(string? days, string? owner = null, string? range = null) => WebApi.RunGuardedAsync(async () =>
    {
        var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);
        var allUsers = WebProfileService.IsAllOwnerScope(isAdmin, owner);
        var targetUserId = WebProfileService.ResolveTargetUserId(WebApi.UserId, isAdmin, owner);
        await using var scope = WebApi.Runtime.CreateRequestScope(targetUserId);
        var parsedRange = DailyUsageAggregator.ParseRange(range);
        var all = parsedRange is { All: true };
        var span = all ? 0 : parsedRange?.Days ?? DailyUsageAggregator.NormalizeDays(days);
        DateTime? since = all ? null : DateTime.Today.AddDays(-(span - 1));

        var sessionRepo = scope.GetRequiredService<SessionRepository>();
        var messageRepo = scope.GetRequiredService<SessionMessageRepository>();

        // 会话行只投影用量需要的列；不再整行取回全部会话
        var sessions = await sessionRepo
            .GetUsageSessionsAsync(allUsers ? null : targetUserId, null)
            .ConfigureAwait(false);

        // 按统计窗口截断，避免取回全部历史消息；一次批量查询覆盖所有会话，
        // 不再逐会话往返。窗口起点按自然日左移，保证首日数据完整；range=all 时 since 为 null。
        var sessionById = new Dictionary<string, SessionUsageRow>(sessions.Count, StringComparer.Ordinal);
        foreach (var session in sessions)
        {
            sessionById[session.SessionId] = session;
        }

        var rows = await messageRepo
            .GetUsageMessagesAsync(sessionById.Keys.ToList(), since)
            .ConfigureAwait(false);

        var messages = new List<UsageMessage>(rows.Count);
        foreach (var row in rows)
        {
            if (!sessionById.TryGetValue(row.SessionId, out var session))
            {
                continue;
            }

            var when = row.CreateTime == default ? session.CreateTime : row.CreateTime;
            var model = string.IsNullOrWhiteSpace(row.ModelName) ? session.ModelName : row.ModelName;
            messages.Add(new UsageMessage(
                when,
                row.Tokens ?? 0,
                model,
                session.Provider,
                row.InputTokens ?? 0,
                row.CachedInputTokens ?? 0,
                row.ReasoningTokens ?? 0,
                row.OutputTokens ?? 0));
        }

        // 项目级辅助调用（如提交信息生成）按时间与模型并入日趋势及模型分布
        var auxRows = await new AuxUsageRepository()
            .GetAsync(allUsers ? null : targetUserId, since)
            .ConfigureAwait(false);
        foreach (var row in auxRows)
        {
            messages.Add(new UsageMessage(
                row.CreateTime,
                row.Tokens,
                row.ModelName,
                row.Provider,
                row.InputTokens ?? 0,
                row.CachedInputTokens ?? 0,
                row.ReasoningTokens ?? 0,
                row.OutputTokens ?? 0));
        }

        var points = all
            ? DailyUsageAggregator.BuildAllPoints(messages, DateTime.Now)
            : DailyUsageAggregator.BuildPoints(messages, span, DateTime.Now);
        var models = DailyUsageAggregator.BuildModelSlices(messages, Localizer.T(UnknownModelKey));
        var daysField = all ? points.Count : span;
        var rangeKey = parsedRange is null ? null : range!.Trim().ToLowerInvariant();

        return WebApi.OkJson(new UsageDailyDto(daysField, points, models, rangeKey));
    });

    /// <summary>手动压缩会话上下文（摘要 + 归档）。</summary>
    /// <param name="payload">包装后的 <see cref="SessionIdRequest"/> JSON。</param>
    /// <returns>压缩结果；没有可压缩内容时 compressed=false。</returns>
    public static Task<ActionResult> CompactAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<SessionIdRequest>(payload, out var input)
            || string.IsNullOrWhiteSpace(input?.SessionId))
        {
            return WebApi.FailJson(400, "sessionId 不能为空");
        }

        var sessionId = input!.SessionId.Trim();
        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (await CheckOwnerAsync(scope, sessionId).ConfigureAwait(false) is { } failure)
        {
            return failure;
        }

        if (WebApi.Runtime.Runs.IsRunning(WebApi.UserId, sessionId))
        {
            return WebApi.FailJson(409, "该会话正在进行中，请等待本轮结束后再压缩");
        }

        var gateKey = $"{WebApi.UserId}\n{sessionId}";
        if (!CompactingSessions.TryAdd(gateKey, 0))
        {
            return WebApi.FailJson(409, "该会话正在压缩中，请稍候");
        }

        try
        {
            var compactor = scope.GetService<ContextCompactor>();
            if (compactor is null)
            {
                return WebApi.FailJson(503, "上下文压缩不可用");
            }

            try
            {
                var settings = scope.GetRequiredService<ISessionGenerationSettings>();
                var budget = (await settings
                    .ResolveContextBudgetAsync(sessionId, WebApi.Runtime.ShutdownToken)
                    .ConfigureAwait(false))?.Threshold;

                var result = await compactor
                    .CompactAsync(sessionId, budget, null, WebApi.Runtime.ShutdownToken)
                    .ConfigureAwait(false);

                if (result is null)
                {
                    // 无结果不一定是失败：正文低于保留窗口时本就没有可归档内容。
                    // 返回原因与构成，避免前端把「固定开销撑高占比」误报成压缩未生效。
                    var diag = await compactor
                        .DescribeAsync(sessionId, budget, WebApi.Runtime.ShutdownToken)
                        .ConfigureAwait(false);
                    var session = await scope.GetRequiredService<ISessionManager>()
                        .GetSessionAsync(sessionId)
                        .ConfigureAwait(false);
                    var contextTokens = session?.LastInputTokens ?? 0;
                    return WebApi.OkJson(new
                    {
                        compressed = false,
                        archivedCount = 0,
                        keptCount = diag.KeptCount,
                        reason = diag.ArchivableCount == 0 ? "nothing-to-archive" : "summary-empty",
                        activeBodyTokens = diag.ActiveBodyTokens,
                        contextTokens,
                        fixedTokens = Math.Max(0, contextTokens - diag.ActiveBodyTokens),
                        keepTokens = diag.KeepTokens,
                        keepMessages = diag.KeepMessages
                    });
                }

                // 压缩后的上下文估算写回会话：刷新页面后顶栏圆环与用量面板都读会话行，
                // 不落库就只能回退到压缩前最后一轮请求的 lastInputTokens；下一轮真实请求结束会覆盖该值。
                // 摘要与归档此时已落库，写回估算失败不能反过来报「压缩失败」，只记日志。
                try
                {
                    await scope.GetRequiredService<SessionRepository>()
                        .SetLastInputTokensAsync(sessionId, WebApi.UserId, result.TokensAfter)
                        .ConfigureAwait(false);
                }
                catch (Exception ex)
                {
                    AgentWebRuntime.Log($"写回压缩后上下文估算失败：sessionId={sessionId}, tokens={result.TokensAfter}, error={ex}");
                }

                return WebApi.OkJson(new
                {
                    compressed = true,
                    archivedCount = result.ArchivedCount,
                    keptCount = result.KeptCount,
                    tokensBefore = result.TokensBefore,
                    tokensAfter = result.TokensAfter,
                    budget = result.Budget
                });
            }
            catch (Exception ex)
            {
                AgentWebRuntime.Log($"手动压缩上下文失败：sessionId={sessionId}, error={ex}");
                return WebApi.FailJson(502, WebApi.SafeErrorMessage(ex));
            }
        }
        finally
        {
            CompactingSessions.TryRemove(gateKey, out _);
        }
    });

    /// <summary>把会话与消息投影成用量视图。</summary>
    /// <param name="session">会话行投影（只含用量所需列）。</param>
    /// <param name="messages">该会话的轮次配对行（时间正序）。</param>
    /// <param name="since">轮次起点下限；null 表示不过滤。</param>
    /// <returns>会话用量。</returns>
    private static SessionUsageDto ToSessionUsage(SessionUsageRow session, IReadOnlyList<SessionUsageMessageRow> messages, DateTime? since = null)
    {
        var turns = DailyUsageAggregator.FilterTurns(BuildTurns(messages), since);
        return new(
            session.SessionId,
            session.Title,
            session.TitleTokens,
            // 面板的「会话合计」按真实轮次用量求和：不用 DbSession.TotalTokens，
            // 避免旧库把用户消息估算重复计入（历史迁移后会一致，但这里不依赖迁移结果）；
            // 按区间过滤轮次后同样按剩余轮次重算，保证合计与列表口径一致。
            turns.Sum(turn => turn.TotalTokens),
            session.UpdateTime,
            session.WorkspaceId,
            session.LastInputTokens,
            turns);
    }

    /// <summary>
    /// 把消息序列配对成「用户输入 → 助手回复」的轮次用量。
    /// </summary>
    /// <remarks>
    /// 助手消息承载本轮用量（含多次工具往返的累加）；轮次名称与开始时间取配对的用户消息。
    /// 旧数据没有明细列时保留合计（<c>Tokens</c>），其余列返回 null，由界面显示为「—」。
    /// </remarks>
    /// <param name="messages">时间正序的消息。</param>
    /// <returns>轮次用量（时间正序）。</returns>
    private static List<SessionTurnUsageDto> BuildTurns(IReadOnlyList<SessionUsageMessageRow> messages)
    {
        const int maxTurns = 2000;
        var turns = new List<SessionTurnUsageDto>();
        string? userName = null;
        DateTime? userAt = null;

        foreach (var message in messages)
        {
            if (string.Equals(message.Role, "user", StringComparison.Ordinal))
            {
                userName = message.Content;
                userAt = message.CreateTime;
                continue;
            }

            if (!string.Equals(message.Role, "assistant", StringComparison.Ordinal) || message.Tokens is null)
            {
                continue;
            }

            turns.Add(new SessionTurnUsageDto(
                TruncateTurnName(userName),
                message.InputTokens,
                message.CachedInputTokens,
                message.ReasoningTokens,
                message.OutputTokens,
                message.CachedOutputTokens,
                message.Tokens.Value,
                message.LastInputTokens,
                message.RequestCount,
                message.PeakInputTokens,
                message.TrimRequests,
                userAt ?? message.CreateTime,
                ParseSubAgents(message.SubAgentUsage)));

            // 一条助手消息对应一轮；中断后半截不会复用上一条用户输入
            userName = null;
            userAt = null;
        }

        return turns.Count > maxTurns ? turns[^maxTurns..] : turns;
    }

    /// <summary>子智能体用量 JSON 的序列化选项：与落库时一致（Web 默认 camelCase）。</summary>
    private static readonly JsonSerializerOptions SubAgentUsageJsonOptions = new(JsonSerializerDefaults.Web);

    /// <summary>
    /// 解析助手消息上的子智能体用量明细 JSON。
    /// </summary>
    /// <param name="json">数据库中的明细 JSON；旧数据为 null。</param>
    /// <returns>子智能体明细；无明细或解析失败时返回 null。</returns>
    private static IReadOnlyList<SessionTurnSubAgentUsageDto>? ParseSubAgents(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return null;
        try
        {
            var items = JsonSerializer.Deserialize<List<SessionTurnSubAgentUsageDto>>(json, SubAgentUsageJsonOptions);
            return items is { Count: > 0 } ? items : null;
        }
        catch (JsonException)
        {
            return null;
        }
    }

    /// <summary>轮次名称：压空白后取前 20 字。</summary>
    /// <param name="text">用户输入。</param>
    /// <returns>用于列表展示的名称。</returns>
    private static string TruncateTurnName(string? text)
    {
        if (string.IsNullOrWhiteSpace(text)) return "(无输入)";

        var compact = string.Join(' ', text.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries));
        return compact.Length <= 20 ? compact : compact[..20] + "…";
    }

    /// <summary>清空会话消息。</summary>
    /// <param name="payload">包装后的 <see cref="SessionIdRequest"/> JSON。</param>
    /// <returns>清空结果。</returns>
    public static Task<ActionResult> ClearMessagesAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<SessionIdRequest>(payload, out var input)
            || string.IsNullOrWhiteSpace(input?.SessionId))
        {
            return WebApi.FailJson(400, "sessionId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (await CheckOwnerAsync(scope, input!.SessionId).ConfigureAwait(false) is { } failure)
        {
            return failure;
        }

        // 清空期间若还有轮次在跑，它会把新一轮消息写回刚清空的会话：先停再清
        var sessionId = input.SessionId.Trim();
        var stopped = await WebApi.Runtime.Runs
            .CancelAndWaitAsync(WebApi.UserId, sessionId)
            .ConfigureAwait(false);
        if (!stopped && WebApi.Runtime.Runs.IsRunning(WebApi.UserId, sessionId))
        {
            return WebApi.FailJson(409, "本轮对话尚未停止，请稍后重试");
        }

        await scope.GetRequiredService<ISessionManager>()
            .ClearMessagesAsync(sessionId)
            .ConfigureAwait(false);

        // 待办状态不删行：写空清单且 revision+1，响应带最新 revision 供前端保持单调基线
        var todoRevision = await ClearTodoStateAsync(scope, sessionId).ConfigureAwait(false);
        return WebApi.OkJson(new { cleared = true, todoRevision });
    });

    /// <summary>
    /// 清空会话待办：写空清单并递增 revision（保留 nextId）；从未建立过待办时保持无行。
    /// </summary>
    /// <returns>最新 revision；未建立过待办或写入失败时为 null。</returns>
    private static async Task<int?> ClearTodoStateAsync(IServiceProvider services, string sessionId)
    {
        if (services.GetService(typeof(ITodoStateStore)) is not ITodoStateStore store)
        {
            return null;
        }

        // CAS 冲突（另一标签页/轮次刚写入）时重读一次再写
        for (var attempt = 0; attempt < 2; attempt++)
        {
            TodoState? current;
            try
            {
                current = await store.GetAsync(sessionId, CancellationToken.None).ConfigureAwait(false);
            }
            catch (Exception ex)
            {
                AgentWebRuntime.Log($"读取会话待办状态失败：sessionId={sessionId} {ex.Message}");
                return null;
            }

            var next = BuildClearedTodoState(current);
            if (next is null)
            {
                return null;
            }

            try
            {
                if (await store.CommitAsync(sessionId, current!.Revision, next, CancellationToken.None)
                    .ConfigureAwait(false))
                {
                    return next.Revision;
                }
            }
            catch (Exception ex)
            {
                AgentWebRuntime.Log($"清空会话待办状态失败：sessionId={sessionId} {ex.Message}");
                return null;
            }
        }

        return null;
    }

    /// <summary>
    /// 构造清空会话后的待办状态：空清单、revision+1、保留 nextId；
    /// 从未建立过待办（null 或 revision<=0）返回 null（保持无行）。
    /// </summary>
    internal static TodoState? BuildClearedTodoState(TodoState? current)
    {
        if (current is null || current.Revision <= 0)
        {
            return null;
        }

        return new TodoState
        {
            Revision = current.Revision + 1,
            UpdatedAt = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(),
            NextId = current.NextId,
            Todos = []
        };
    }

    /// <summary>物理删除会话：指定工作区，或多工作区一次清空（可重建一个空会话）。</summary>
    /// <param name="payload">包装后的 <see cref="SessionClearAllRequest"/> JSON；可为空。</param>
    /// <returns>清空结果。</returns>
    public static Task<ActionResult> ClearAllAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!await WebApi.RequireAdminAsync().ConfigureAwait(false))
        {
            return WebApi.FailJson(403, "仅管理员可访问");
        }

        var input = WebApi.TryReadPayload<SessionClearAllRequest>(payload, out var parsed) ? parsed : null;

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var manager = scope.GetRequiredService<ISessionManager>();
        var workspaces = scope.GetRequiredService<IWorkspaceManager>();

        // 目标工作区按「当前用户名下」校验：既拒绝越权，也让「目标已不存在」能被明确提示而不是假成功
        var ownedWorkspaceIds = (await workspaces.GetUserWorkspacesAsync().ConfigureAwait(false))
            .Select(item => item.WorkspaceId)
            .ToHashSet(StringComparer.Ordinal);
        var clearScope = SessionClearScope.Resolve(
            input?.AllWorkspaces == true,
            input?.WorkspaceId,
            ownedWorkspaceIds.Contains);

        if (clearScope.WorkspaceRequired)
        {
            return WebApi.FailJson(400, "workspaceId 不能为空");
        }

        if (clearScope.MissingWorkspaceId is not null)
        {
            return WebApi.FailJson(404, "工作区不存在");
        }

        // 批量删会话前先判定：删掉之后运行中这一轮的内容无法回填
        var sessionIds = (clearScope.ClearAll
                ? (await manager.GetUserSessionsAsync().ConfigureAwait(false)).Select(session => session.SessionId)
                : (await scope.GetRequiredService<ISessionWorkspaceQuery>()
                    .GetByWorkspaceAsync(clearScope.WorkspaceId!, WebApi.UserId)
                    .ConfigureAwait(false)).Select(session => session.SessionId))
            .ToList();
        if (WebApi.Runtime.Runs.IsAnyRunning(WebApi.UserId, sessionIds))
        {
            return clearScope.ClearAll
                ? WebApi.FailJson(409, "有会话正在进行中，请先停止")
                : WebApi.FailJson(409, "该工作区下有正在进行中的会话，请先停止");
        }

        // 删库前先卸载内存运行时，否则后台 Shell 与视觉伴侣要等空闲阈值（默认 30 分钟）才回收；
        // 清全部按用户补扫、按工作区清空按工作区补扫，顺带收掉库里已无会话行的运行时残留。
        await SessionRuntimeCleanup.UnloadAsync(
            scope,
            sessionIds,
            workspaceId: clearScope.ClearAll ? null : clearScope.WorkspaceId,
            userId: clearScope.ClearAll ? WebApi.UserId : null).ConfigureAwait(false);

        if (clearScope.ClearAll)
        {
            // 框架语义即「清空该用户全部会话」；补建由下面统一处理
            await manager.ClearAllSessionsAsync().ConfigureAwait(false);
        }
        else if (manager is IWorkspaceSessionCleaner cleaner)
        {
            await cleaner.ClearWorkspaceSessionsAsync(clearScope.WorkspaceId!).ConfigureAwait(false);
        }
        else
        {
            return WebApi.FailJson(500, "当前会话管理器不支持按工作区清理");
        }

        // 只有显式「清全部 + 指定工作区」才补建落点（远程客户端依赖）
        if (!string.IsNullOrWhiteSpace(clearScope.RebuildWorkspaceId))
        {
            await manager.CreateSessionAsync(title: "新会话", workspaceId: clearScope.RebuildWorkspaceId)
                .ConfigureAwait(false);
        }

        return WebApi.OkJson(new { cleared = true, current = manager.CurrentSession?.SessionId });
    });

    /// <summary>切换当前会话（仅影响宿主内的「活动会话」指针）。</summary>
    /// <param name="payload">包装后的 <see cref="SessionIdRequest"/> JSON。</param>
    /// <returns>切换结果。</returns>
    public static Task<ActionResult> SwitchAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<SessionIdRequest>(payload, out var input)
            || string.IsNullOrWhiteSpace(input?.SessionId))
        {
            return WebApi.FailJson(400, "sessionId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (await CheckOwnerAsync(scope, input!.SessionId).ConfigureAwait(false) is { } failure)
        {
            return failure;
        }

        await scope.GetRequiredService<ISessionManager>()
            .SetCurrentSessionAsync(input.SessionId.Trim())
            .ConfigureAwait(false);
        return WebApi.OkJson(new { sessionId = input.SessionId.Trim() });
    });

    /// <summary>设置会话单独使用的模型（只影响该会话，不改全局默认）。</summary>
    /// <param name="payload">包装后的 <see cref="SessionModelRequest"/> JSON。</param>
    /// <returns>切换后的选择。</returns>
    public static Task<ActionResult> SelectModelAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<SessionModelRequest>(payload, out var input) || input is null)
        {
            return WebApi.FailJson(400, "请求体不是合法的 JSON");
        }

        if (string.IsNullOrWhiteSpace(input.SessionId))
        {
            return WebApi.FailJson(400, "sessionId 不能为空");
        }

        if (string.IsNullOrWhiteSpace(input.ProviderId) || string.IsNullOrWhiteSpace(input.ModelId))
        {
            return WebApi.FailJson(400, "providerId / modelId 不能为空");
        }

        var sessionId = input.SessionId.Trim();
        var providerId = input.ProviderId.Trim().ToLowerInvariant();
        var modelId = input.ModelId.Trim();

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        if (await CheckOwnerAsync(scope, sessionId).ConfigureAwait(false) is { } failure)
        {
            return failure;
        }

        var updated = await scope.GetRequiredService<SessionRepository>()
            .UpdateModelAsync(sessionId, WebApi.UserId, providerId, modelId)
            .ConfigureAwait(false);
        if (!updated)
        {
            return WebApi.FailJson(404, WebSessionResolver.SessionNotFound);
        }

        return WebApi.OkJson(new ModelSelectionDto(providerId, modelId));
    });

    /// <summary>把数据库会话映射为对外模型。</summary>
    private static SessionInfo ToSessionInfo(DbSession session) => new()
    {
        SessionId = session.SessionId,
        UserId = session.UserId,
        Title = session.Title,
        CreatedAt = session.CreateTime,
        UpdatedAt = session.UpdateTime,
        MessageCount = session.MessageCount,
        TotalTokens = session.TotalTokens,
        TitleTokens = session.TitleTokens,
        LastInputTokens = session.LastInputTokens
    };

    /// <summary>
    /// 取会话所属工作区的根目录。
    /// </summary>
    /// <remarks>
    /// 会话绑定工作区后一旦解析不到（工作区被删除、会话被解绑），必须返回 null：
    /// 用错误的根换算附件绝对路径会得到指向别处的相对路径，点击后 404 或打开错文件。
    /// 返回 null 时附件按「不可点」降级。没有会话上下文时同样返回 null。
    /// </remarks>
    /// <param name="scope">请求作用域。</param>
    /// <param name="sessionId">会话标识。</param>
    /// <returns>工作区根目录；无法确定时返回 null。</returns>
    private static async Task<string?> ResolveSessionRootPathAsync(DiContainer scope, string? sessionId)
    {
        var manager = scope.GetRequiredService<IWorkspaceManager>();

        // 无会话上下文：没有可信的落盘根，附件按不可点降级
        if (string.IsNullOrWhiteSpace(sessionId))
        {
            return null;
        }

        var workspaceId = await scope.GetRequiredService<ISessionWorkspaceQuery>()
            .GetSessionWorkspaceIdAsync(sessionId.Trim(), WebApi.UserId)
            .ConfigureAwait(false);

        // 会话不存在或未绑定工作区：没有可信的落盘根（带 sessionId 上传时该情形会被拒绝）
        if (string.IsNullOrWhiteSpace(workspaceId))
        {
            return null;
        }

        // 绑定的工作区可能已被删除：同样返回 null
        var workspace = await manager.GetWorkspaceAsync(workspaceId).ConfigureAwait(false);
        return workspace?.RootPath;
    }

    /// <summary>
    /// 把数据库消息映射为会话消息模型。
    /// </summary>
    /// <param name="message">数据库消息。</param>
    /// <returns>会话消息。</returns>
    private static SessionMessage ToSessionMessage(DbSessionMessage message) => new()
    {
        Id = message.Id,
        SessionId = message.SessionId,
        Role = message.Role,
        Content = message.Content,
        Thinking = message.Thinking,
        Tokens = message.Tokens,
        DurationMs = message.DurationMs,
        Attachments = message.Attachments,
        ToolCalls = message.ToolCalls,
        Segments = message.Segments,
        Status = message.Status,
        CreatedAt = message.CreateTime
    };

    /// <summary>
    /// 给消息里的附件补上可交给 <c>/file/read</c> 的相对路径（<c>WebPath</c>）。
    /// </summary>
    /// <remarks>
    /// 历史消息的 <see cref="SessionMessage.Attachments"/> 是序列化后的附件数组，其中源路径是绝对路径，
    /// 而 <c>/file/read</c> 只接受工作区内的相对路径。这里逐条换算并追加 <c>WebPath</c>；
    /// 换算不出来（越界、文件已删、JSON 脏数据）就不写该字段，前端据此判定该附件不可点。
    /// </remarks>
    /// <param name="messages">待回给浏览器的消息（原地修改）。</param>
    /// <param name="rootPath">工作区根目录。</param>
    private static void AttachWebPaths(List<SessionMessage> messages, string? rootPath)
    {
        if (string.IsNullOrWhiteSpace(rootPath)) return;

        foreach (var message in messages)
        {
            if (string.IsNullOrWhiteSpace(message.Attachments)) continue;

            JsonNode? node;
            try
            {
                node = JsonNode.Parse(message.Attachments);
            }
            catch (JsonException)
            {
                continue;
            }

            if (node is not JsonArray array) continue;

            var changed = false;
            foreach (var item in array)
            {
                if (item is not JsonObject entry) continue;
                // 已有非空 WebPath 才跳过：上传响应写入的是空串（换算失败），空串必须允许重算
                if (entry["WebPath"] is JsonValue existing
                    && existing.TryGetValue<string>(out var existingPath)
                    && !string.IsNullOrWhiteSpace(existingPath))
                {
                    continue;
                }
                if (entry["SourcePath"] is not { } sourceNode) continue;

                string sourcePath;
                try
                {
                    sourcePath = sourceNode.GetValue<string>();
                }
                catch (InvalidOperationException)
                {
                    continue;
                }

                if (string.IsNullOrWhiteSpace(sourcePath)) continue;
                if (!WebFilePath.TryGetRelative(rootPath, sourcePath, out var webPath)) continue;

                entry["WebPath"] = webPath;
                changed = true;
            }

            if (changed) message.Attachments = array.ToJsonString();
        }
    }

    internal static async Task<ActionResult?> CheckOwnerAsync(DiContainer scope, string sessionId)
    {
        var owner = await scope.GetRequiredService<SessionRepository>()
            .GetOwnerUserIdAsync(sessionId.Trim())
            .ConfigureAwait(false);

        if (owner is null)
        {
            return WebApi.FailJson(404, WebSessionResolver.SessionNotFound);
        }

        return string.Equals(owner, WebApi.UserId, StringComparison.Ordinal)
            ? null
            : WebApi.FailJson(403, WebSessionResolver.SessionForbidden);
    }
}