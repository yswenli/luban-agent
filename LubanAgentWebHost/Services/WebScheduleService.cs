/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebScheduleService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：定时任务接口编排：参数校验、请求作用域解析、领域异常到状态码的映射
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 定时任务接口编排。
/// </summary>
/// <remarks>
/// 领域逻辑在核心 <see cref="IScheduleService"/>；这里只做入参解析、校验与错误码映射：
/// 参数 / 校验 400，不存在或无权 404，冲突 409，模型未配置 / 不可用 503，模型超时 504。
/// </remarks>
public static class WebScheduleService
{
    /// <summary>对话创建本轮消息的长度上限。</summary>
    private const int MaxParseMessageLength = 4000;

    /// <summary>对话创建保留的历史条数上限。</summary>
    private const int MaxHistoryCount = 10;

    /// <summary>对话创建每条历史消息的长度上限。</summary>
    private const int MaxHistoryContentLength = 2000;

    /// <summary>
    /// 投递「立即执行」的委托：由调度器（<c>ScheduleRunner.RunNowAsync</c>）在启动时注入；
    /// 为空时返回 503（调度器尚未启动）。
    /// </summary>
    /// <param name="userId">当前用户。</param>
    /// <param name="taskId">任务标识。</param>
    /// <returns>执行记录标识。</returns>
    public static Func<string, string, Task<string>>? RunNowLauncher { get; set; }

    /// <summary>列出当前用户的定时任务。</summary>
    /// <returns><c>{ items, serverUtcOffsetMinutes }</c>。</returns>
    public static Task<ActionResult> ListAsync() => WebApi.RunGuardedAsync(async () =>
    {
        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var items = await scope.GetRequiredService<IScheduleService>().ListAsync(WebApi.UserId).ConfigureAwait(false);
        var offset = (int)TimeZoneInfo.Local.GetUtcOffset(DateTime.Now).TotalMinutes;
        return WebApi.OkJson(new { items, serverUtcOffsetMinutes = offset });
    });

    /// <summary>取定时任务详情。</summary>
    /// <param name="taskId">任务标识。</param>
    /// <returns>任务详情。</returns>
    public static Task<ActionResult> DetailAsync(string? taskId) => WebApi.RunGuardedAsync(async () =>
    {
        if (string.IsNullOrWhiteSpace(taskId)) return WebApi.FailJson(400, "taskId 不能为空");

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        try
        {
            var detail = await scope.GetRequiredService<IScheduleService>()
                .GetDetailAsync(WebApi.UserId, taskId.Trim()).ConfigureAwait(false);
            return WebApi.OkJson(detail);
        }
        catch (ScheduleNotFoundException ex)
        {
            return WebApi.FailJson(404, ex.Message);
        }
    });

    /// <summary>新建或编辑定时任务。</summary>
    /// <param name="payload">包装后的 <see cref="ScheduleSaveRequest"/> JSON。</param>
    /// <returns><c>{ taskId }</c>。</returns>
    public static Task<ActionResult> SaveAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<ScheduleSaveRequest>(payload, out var input) || input is null)
            return WebApi.FailJson(400, "请求体不是合法的 JSON");

        DateTime? runAt = null;
        if (!string.IsNullOrWhiteSpace(input.RunAt))
        {
            if (!TryParseLocalTime(input.RunAt, out var parsed))
                return WebApi.FailJson(400, "执行时间必须在将来");
            runAt = parsed;
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        try
        {
            var taskId = await scope.GetRequiredService<IScheduleService>().SaveAsync(
                WebApi.UserId,
                new ScheduleSaveCommand(
                    input.TaskId,
                    input.Name,
                    input.AgentId,
                    input.WorkspaceId,
                    input.TriggerType,
                    input.Cron,
                    runAt,
                    input.Prompt,
                    input.Enabled,
                    input.NewSessionEachRun,
                    input.TimeoutMinutes)).ConfigureAwait(false);
            return WebApi.OkJson(new { taskId });
        }
        catch (ScheduleValidationException ex)
        {
            return WebApi.FailJson(400, ex.Message);
        }
        catch (ScheduleNotFoundException ex)
        {
            return WebApi.FailJson(404, ex.Message);
        }
    });

    /// <summary>删除定时任务。</summary>
    /// <param name="payload">包装后的 <see cref="ScheduleTaskIdRequest"/> JSON。</param>
    /// <returns><c>{ deleted: true }</c>。</returns>
    public static Task<ActionResult> DeleteAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<ScheduleTaskIdRequest>(payload, out var input) || input is null)
            return WebApi.FailJson(400, "请求体不是合法的 JSON");
        if (string.IsNullOrWhiteSpace(input.TaskId)) return WebApi.FailJson(400, "taskId 不能为空");

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        try
        {
            await scope.GetRequiredService<IScheduleService>()
                .DeleteAsync(WebApi.UserId, input.TaskId.Trim()).ConfigureAwait(false);
            return WebApi.OkJson(new { deleted = true });
        }
        catch (ScheduleNotFoundException ex)
        {
            return WebApi.FailJson(404, ex.Message);
        }
    });

    /// <summary>启用或停用定时任务。</summary>
    /// <param name="payload">包装后的 <see cref="ScheduleToggleRequest"/> JSON。</param>
    /// <returns>更新后的任务摘要。</returns>
    public static Task<ActionResult> ToggleAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<ScheduleToggleRequest>(payload, out var input) || input is null)
            return WebApi.FailJson(400, "请求体不是合法的 JSON");
        if (string.IsNullOrWhiteSpace(input.TaskId)) return WebApi.FailJson(400, "taskId 不能为空");

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        try
        {
            var summary = await scope.GetRequiredService<IScheduleService>()
                .ToggleAsync(WebApi.UserId, input.TaskId.Trim(), input.Enabled).ConfigureAwait(false);
            return WebApi.OkJson(summary);
        }
        catch (ScheduleNotFoundException ex)
        {
            return WebApi.FailJson(404, ex.Message);
        }
        catch (ScheduleConflictException ex)
        {
            return WebApi.FailJson(409, ex.Message);
        }
        catch (ScheduleValidationException ex)
        {
            return WebApi.FailJson(400, ex.Message);
        }
    });

    /// <summary>立即执行一次定时任务（后台启动，立即返回执行记录标识）。</summary>
    /// <param name="payload">包装后的 <see cref="ScheduleTaskIdRequest"/> JSON。</param>
    /// <returns><c>{ runId }</c>。</returns>
    public static Task<ActionResult> RunNowAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<ScheduleTaskIdRequest>(payload, out var input) || input is null)
            return WebApi.FailJson(400, "请求体不是合法的 JSON");
        if (string.IsNullOrWhiteSpace(input.TaskId)) return WebApi.FailJson(400, "taskId 不能为空");

        var launcher = RunNowLauncher;
        if (launcher is null) return WebApi.FailJson(503, "定时任务调度器尚未启动");

        try
        {
            var runId = await launcher(WebApi.UserId, input.TaskId.Trim()).ConfigureAwait(false);
            return WebApi.OkJson(new { runId });
        }
        catch (ScheduleNotFoundException ex)
        {
            return WebApi.FailJson(404, ex.Message);
        }
        catch (ScheduleConflictException ex)
        {
            return WebApi.FailJson(409, ex.Message);
        }
    });

    /// <summary>列出任务的执行记录与统计。</summary>
    /// <param name="taskId">任务标识。</param>
    /// <returns><c>{ items, total, success, failed, avgDurationMs }</c>。</returns>
    public static Task<ActionResult> RunsAsync(string? taskId) => WebApi.RunGuardedAsync(async () =>
    {
        if (string.IsNullOrWhiteSpace(taskId)) return WebApi.FailJson(400, "taskId 不能为空");

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        try
        {
            var page = await scope.GetRequiredService<IScheduleService>()
                .ListRunsAsync(WebApi.UserId, taskId.Trim()).ConfigureAwait(false);
            return WebApi.OkJson(new
            {
                items = page.Items,
                total = page.Total,
                success = page.Success,
                failed = page.Failed,
                avgDurationMs = page.AvgDurationMs
            });
        }
        catch (ScheduleNotFoundException ex)
        {
            return WebApi.FailJson(404, ex.Message);
        }
    });

    /// <summary>对话创建定时任务：解析本轮输入并结合上一版草稿返回配置。</summary>
    /// <param name="payload">包装后的 <see cref="ScheduleParseRequest"/> JSON。</param>
    /// <returns><c>{ reply, draft, warnings }</c>。</returns>
    public static Task<ActionResult> ParseAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<ScheduleParseRequest>(payload, out var input) || input is null)
            return WebApi.FailJson(400, "请求体不是合法的 JSON");

        var message = (input.Message ?? string.Empty).Trim();
        if (ValidateParseMessage(message) is { } messageError)
            return WebApi.FailJson(400, messageError);

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        try
        {
            var agents = await scope.GetRequiredService<IManagedAgentRepository>()
                .ListVisibleAsync(WebApi.UserId).ConfigureAwait(false);
            var workspaces = await scope.GetRequiredService<IWorkspaceManagementService>()
                .ListAsync().ConfigureAwait(false);

            var ownedAgents = agents.Where(a => !a.IsDelete && a.UserId == WebApi.UserId).ToList();
            var usableWorkspaces = workspaces
                .Where(w => !string.Equals(w.Type, WorkspaceTypes.LlmWiki, StringComparison.OrdinalIgnoreCase))
                .ToList();

            var now = DateTime.Now;
            var systemPrompt = SchedulePrompt.Build(
                ownedAgents.Select(a => (a.AgentId, a.Name ?? string.Empty, a.Description)).ToList(),
                usableWorkspaces.Select(w => (w.WorkspaceId, w.Name ?? string.Empty)).ToList(),
                now);

            var messages = BuildParseMessages(input.History, message);
            var completion = await scope.GetRequiredService<IScheduleDraftModel>()
                .CompleteAsync(systemPrompt, messages, WebApi.Runtime.ShutdownToken)
                .ConfigureAwait(false);

            var catalog = new ScheduleDraftCatalog(
                ownedAgents.Select(a => a.AgentId).ToList(),
                usableWorkspaces.Select(w => w.WorkspaceId).ToList());
            var previous = input.Previous ?? ScheduleDraftData.Empty;
            var turn = ScheduleParser.Parse(completion.Text, previous, catalog, now);

            return WebApi.OkJson(new { reply = turn.Reply, draft = turn.Draft, warnings = turn.Warnings });
        }
        catch (TimeoutException ex)
        {
            return WebApi.FailJson(504, ex.Message);
        }
        catch (InvalidOperationException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
    });

    /// <summary>
    /// 校验对话创建的本轮消息；合法时返回 <c>null</c>，否则返回错误文案。
    /// </summary>
    /// <param name="message">本轮用户输入。</param>
    /// <returns>错误文案；合法时为 <c>null</c>。</returns>
    public static string? ValidateParseMessage(string? message)
    {
        var text = (message ?? string.Empty).Trim();
        if (text.Length == 0) return "消息不能为空";
        if (text.Length > MaxParseMessageLength) return "消息过长，请精简后再试";
        return null;
    }

    /// <summary>
    /// 裁剪对话历史：只保留最后 10 条，每条截断到 2000 字；空消息丢弃。
    /// </summary>
    /// <param name="history">原始历史。</param>
    /// <returns>裁剪后的历史。</returns>
    public static List<ScheduleChatTurn> TrimHistory(IReadOnlyList<ScheduleChatTurn>? history)
    {
        if (history is null || history.Count == 0) return [];

        var kept = new List<ScheduleChatTurn>(MaxHistoryCount);
        var start = Math.Max(0, history.Count - MaxHistoryCount);
        for (var i = start; i < history.Count; i++)
        {
            var turn = history[i];
            var content = (turn.Content ?? string.Empty).Trim();
            if (content.Length == 0) continue;
            if (content.Length > MaxHistoryContentLength) content = content[..MaxHistoryContentLength];
            kept.Add(new ScheduleChatTurn(turn.Role, content));
        }

        return kept;
    }

    /// <summary>组装对话创建发给模型的用户消息（历史在前，本轮在后）。</summary>
    private static List<ChatMessage> BuildParseMessages(IReadOnlyList<ScheduleChatTurn>? history, string message)
    {
        var turns = TrimHistory(history);
        var messages = new List<ChatMessage>(turns.Count + 1);
        foreach (var turn in turns)
        {
            var role = string.Equals(turn.Role, "assistant", StringComparison.OrdinalIgnoreCase)
                ? ChatRole.Assistant
                : ChatRole.User;
            messages.Add(new ChatMessage(role, turn.Content));
        }

        messages.Add(new ChatMessage(ChatRole.User, message));
        return messages;
    }

    /// <summary>解析本地时间字符串：支持 <c>yyyy-MM-ddTHH:mm</c>、<c>yyyy-MM-dd HH:mm</c> 与带秒的写法。</summary>
    private static bool TryParseLocalTime(string text, out DateTime value)
    {
        var raw = text.Trim();
        string[] formats = ["yyyy-MM-ddTHH:mm", "yyyy-MM-dd HH:mm", "yyyy-MM-ddTHH:mm:ss", "yyyy-MM-dd HH:mm:ss"];
        return DateTime.TryParseExact(
            raw,
            formats,
            System.Globalization.CultureInfo.InvariantCulture,
            System.Globalization.DateTimeStyles.None,
            out value);
    }
}
