/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services
*文件名：SessionManager
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/7/27
*描述：Session 管理服务实现
*
*****************************************************************************/

namespace LubanAgentCore.Services;

/// <summary>
/// Session 管理服务实现 - 使用 SQLite 数据库
/// </summary>
public class SessionManager : LuBan.AIAgent.Sessions.ISessionManager, LuBan.AIAgent.Sessions.ISessionUsageStore, LuBan.AIAgent.Sessions.ISubAgentUsageRecorder, LuBan.AIAgent.Sessions.ISubAgentUsageQuery, ICurrentSessionNotifier, IWorkspaceSessionCleaner, IInterruptedMessageStore, IPendingUserMessageStore
{
    /// <summary>
    /// 「发送即落库」但尚未收尾的用户消息状态值。
    /// </summary>
    /// <remarks>
    /// 落库即带此状态，收尾收编时清掉（写空串而不是 NULL，见 <c>SetAgentIdAsync</c> 的说明）。
    /// 带此状态的行只用于历史展示，不进入模型上下文：它已经作为本轮输入送进模型一次了。
    /// </remarks>
    public const string PendingUserMessageStatus = "pending";

    private readonly SessionRepository _sessionRepo;
    private readonly SessionMessageRepository _messageRepo;
    private readonly SubAgentUsageRepository _subAgentUsageRepo;
    private readonly SessionDataPurger _purger;
    private readonly string _userId;

    /// <summary>台账写入串行化：同一用户的上报 fire-and-forget 并发到达时按顺序整体替换。</summary>
    private readonly SemaphoreSlim _subAgentUsageLock = new(1, 1);

    /// <summary>
    /// 当前活动会话（进程级「活动会话」指针）。
    /// </summary>
    /// <remarks>
    /// 单用户宿主下仅供 UI 标记当前选中会话（CLI 活动槽位、Codex 页脚/侧栏），
    /// 不承载跨用户/会话的业务数据，故随单例保留，不再下沉作用域。
    /// </remarks>
    private SessionInfo? _currentSession;

    /// <summary>
    /// 创建 SessionManager 实例（绑定用户）。
    /// </summary>
    /// <param name="userId">归属用户标识。</param>
    /// <remarks>
    /// 工作区绑定由调用方在 <see cref="CreateSessionAsync"/> 中显式传入 workspaceId，
    /// 不再依赖全局「当前工作区」静态访问器。
    /// </remarks>
    public SessionManager(string userId)
    {
        _userId = string.IsNullOrWhiteSpace(userId) ? LubanAgentCore.Hosting.LocalUserDefaults.DefaultUserId : userId;
        _sessionRepo = new SessionRepository();
        _messageRepo = new SessionMessageRepository();
        _subAgentUsageRepo = new SubAgentUsageRepository();
        _purger = new SessionDataPurger(_sessionRepo, _messageRepo, new WorktreeSessionRepository(), _subAgentUsageRepo);
    }

    /// <summary>
    /// 当前活动会话
    /// </summary>
    public SessionInfo? CurrentSession => _currentSession;

    /// <summary>当前活动会话变更时触发。</summary>
    public event Action<string>? CurrentSessionChanged;

    /// <summary>
    /// 创建新会话（归属当前绑定用户，绑定调用方显式指定的工作区）
    /// </summary>
    public async Task<SessionInfo> CreateSessionAsync(string? title = null, string? workspaceId = null)
    {
        var sessionId = Guid.NewGuid().ToString("N");
        var session = new DbSession
        {
            SessionId = sessionId,
            UserId = _userId,
            Title = title ?? "新对话",
            CreateTime = DateTime.Now,
            // 同步 UpdateTime，避免 GetLatestSessionAsync 排序时多个 NULL 并列的不确定性
            UpdateTime = DateTime.Now,
            IsDelete = false,
            // 绑定调用方显式传入的工作区，避免依赖全局静态状态被并发会话串改
            WorkspaceId = workspaceId
        };

        await _sessionRepo.InsertAsync(session);

        _currentSession = ToSessionInfo(session);
        CurrentSessionChanged?.Invoke(sessionId);
        return _currentSession;
    }

    /// <summary>
    /// 获取会话
    /// </summary>
    public async Task<SessionInfo?> GetSessionAsync(string sessionId)
    {
        var session = await _sessionRepo.GetBySessionIdAsync(sessionId, _userId);
        if (session == null)
            return null;

        return ToSessionInfo(session);
    }

    /// <summary>
    /// 获取当前用户的所有会话
    /// </summary>
    public async Task<IEnumerable<SessionInfo>> GetUserSessionsAsync()
    {
        var sessions = await _sessionRepo.GetUserSessionsAsync(_userId);
        return sessions.Select(ToSessionInfo);
    }

    /// <summary>
    /// 获取所有会话（指定工作区）
    /// </summary>
    public async Task<IEnumerable<SessionInfo>> GetAllSessionsAsync(string? workspaceId = null)
    {
        if (string.IsNullOrEmpty(workspaceId))
            return Enumerable.Empty<SessionInfo>();

        var sessions = await _sessionRepo.GetByWorkspaceAsync(workspaceId, _userId);
        return sessions.Select(ToSessionInfo);
    }

    /// <summary>
    /// 更新会话标题
    /// </summary>
    public async Task UpdateSessionTitleAsync(string sessionId, string title)
    {
        await _sessionRepo.UpdateTitleAsync(sessionId, title, _userId);

        if (_currentSession?.SessionId == sessionId)
        {
            _currentSession.Title = title;
        }
    }

    /// <summary>
    /// 删除会话（物理删除会话行、消息与 worktree 登记）
    /// </summary>
    public async Task DeleteSessionAsync(string sessionId)
    {
        // 越权防护在 purger 内按用户完成：非本用户会话不删任何数据
        var deleted = await _purger.PurgeSessionAsync(sessionId, _userId).ConfigureAwait(false);
        if (!deleted)
        {
            Logger.Warn($"删除会话被拒：会话不属于当前用户或不存在。sessionId={sessionId}, userId={_userId}");
            return;
        }

        if (_currentSession?.SessionId == sessionId)
        {
            _currentSession = null;
        }
    }

    /// <summary>
    /// 添加消息到会话
    /// </summary>
    public Task<SessionMessage> AddMessageAsync(string sessionId, string role, string content, int? tokens = null, string? thinking = null, string? attachments = null, string? toolCalls = null, string? segments = null, int? durationMs = null)
        => AddMessageCoreAsync(sessionId, role, content, tokens, thinking, attachments, toolCalls, segments, durationMs, status: null);

    /// <summary>
    /// 写入助手消息并同时持久化本轮用量明细（输入 / 缓存 / 思考 / 输出）。
    /// </summary>
    public Task<SessionMessage> AddMessageWithUsageAsync(
        string sessionId, string role, string content, int? tokens, string? thinking,
        string? attachments, string? toolCalls, string? segments, int? durationMs,
        LuBan.AIAgent.Sessions.TurnUsageDetails usage)
        => AddMessageCoreAsync(sessionId, role, content, tokens, thinking, attachments, toolCalls,
            segments, durationMs, status: null, usage: usage);

    /// <summary>
    /// 记录自动命名消耗的 Token。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="tokens">标题生成消耗。</param>
    public async Task SetTitleTokensAsync(string sessionId, int tokens)
    {
        if (tokens <= 0) return;
        await _sessionRepo.SetTitleTokensAsync(sessionId, _userId, tokens);
        if (_currentSession?.SessionId == sessionId)
        {
            _currentSession.TitleTokens = tokens;
        }
    }

    /// <summary>
    /// 补写中断轮次的用户输入。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="content">用户原始输入。</param>
    public Task SaveUserMessageAsync(string sessionId, string content)
        => AddMessageCoreAsync(sessionId, "user", content, EstimateTokens(content), thinking: null, attachments: null, toolCalls: null, segments: null, durationMs: null, status: null);

    /// <summary>
    /// 写入中断轮次已产出的部分输出，状态标记为「已中断」。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="content">已产出的正文。</param>
    /// <param name="thinking">已产出的思考内容。</param>
    /// <param name="segments">有序段落 JSON。</param>
    /// <param name="durationMs">本轮已运行的耗时（毫秒）。</param>
    /// <param name="tokens">Token 估算值；为空时按正文估算。</param>
    /// <param name="usage">本轮真实用量明细；未采集到时为 null（沿用正文估算）。</param>
    /// <param name="interrupt">中断分类与原因元数据。</param>
    /// <param name="toolCalls">本轮工具调用 JSON；口径与正常轮一致，为空表示没有。</param>
    public Task SaveInterruptedMessageAsync(string sessionId, string content, string? thinking, string? segments, int? durationMs, int? tokens, LuBan.AIAgent.Sessions.TurnUsageDetails? usage = null, InterruptMeta? interrupt = null, string? toolCalls = null)
        => AddMessageCoreAsync(sessionId, "assistant", content, tokens ?? EstimateTokens(content), thinking, attachments: null, toolCalls, segments, durationMs, SessionMessageStatus.Interrupted, usage, SerializeInterrupt(interrupt));

    /// <summary>序列化中断元数据；为空返回 null（不落库空列）。</summary>
    private static string? SerializeInterrupt(InterruptMeta? interrupt)
        => interrupt is null
            ? null
            : JsonSerializer.Serialize(interrupt, SubAgentUsageJsonOptions);

    /// <summary>
    /// 子智能体用量台账写入：整体替换为最新累计值（单调保护）。
    /// </summary>
    /// <param name="record">用量快照（累计值）。</param>
    /// <remarks>
    /// 会话归属从回合作用域解析（TokenBudgetScope 的 AsyncLocal 在上报调用链上可达）；
    /// 无会话归属或无调用标识时忽略。写入失败向上抛由调用方记日志，不打断模型调用链。
    /// </remarks>
    public async Task RecordAsync(LuBan.AIAgent.Sessions.SubAgentUsageRecord record)
    {
        var sessionId = Infrastructure.TokenBudgetScope.SessionId;
        if (string.IsNullOrWhiteSpace(sessionId) || string.IsNullOrWhiteSpace(record.CallId)) return;

        await _subAgentUsageLock.WaitAsync().ConfigureAwait(false);
        try
        {
            await _subAgentUsageRepo.UpsertAsync(sessionId, record).ConfigureAwait(false);
        }
        finally
        {
            _subAgentUsageLock.Release();
        }
    }

    /// <summary>
    /// 取归属指定回合的子智能体用量明细（台账），供收尾落库合并。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="turnStartedAt">回合开始时刻（与写入侧同源值）。</param>
    public async Task<IReadOnlyList<LuBan.AIAgent.Sessions.SubAgentUsageDetails>> GetTurnUsagesAsync(string sessionId, DateTime turnStartedAt)
        => await _subAgentUsageRepo.GetByTurnAsync(sessionId, turnStartedAt).ConfigureAwait(false);

    /// <summary>
    /// 发送即落库：写入本轮用户提问，标记为「待收尾」。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="content">本轮提问（与收尾写入同口径的正文）。</param>
    /// <remarks>
    /// 先清掉上一轮遗留的待收尾行（进程在收尾前退出等）：它的正文早已在库里，
    /// 留着会与本轮这条一起被当成「同一条」收编。
    /// </remarks>
    public async Task SaveUserMessageOnSendAsync(string sessionId, string content)
    {
        // 越权防护：转正遗留行会改别的会话的落库状态，必须先确认会话属于当前用户
        if (!await _sessionRepo.ExistsForUserAsync(sessionId, _userId).ConfigureAwait(false))
        {
            Logger.Warn($"发送时写入用户提问被拒：会话不属于当前用户或不存在。sessionId={sessionId}, userId={_userId}");
            return;
        }

        await _messageRepo.FinalizePendingUserMessagesAsync(sessionId).ConfigureAwait(false);

        await AddMessageCoreAsync(sessionId, "user", content, EstimateTokens(content), thinking: null, attachments: null, toolCalls: null, segments: null, durationMs: null, status: PendingUserMessageStatus).ConfigureAwait(false);
    }

    /// <summary>
    /// 添加消息到会话（带消息状态）。
    /// </summary>
    private async Task<SessionMessage> AddMessageCoreAsync(string sessionId, string role, string content, int? tokens, string? thinking, string? attachments, string? toolCalls, string? segments, int? durationMs, string? status, LuBan.AIAgent.Sessions.TurnUsageDetails? usage = null, string? interruptJson = null)
    {
        // 越权防护：拒绝向非本用户会话写入。计数更新虽已按 userId 过滤，但消息行本身无用户列，
        // 若不前置拦截会向他人会话落库孤儿消息。命中时返回未持久化的消息（Id=0），不抛异常以保持框架运行链路稳定。
        // 一次查询同时完成越权校验与取用 provider/model，避免为回填这两列再打一次库。
        var ownerSession = await _sessionRepo.GetBySessionIdAsync(sessionId, _userId);
        if (ownerSession is null)
        {
            Logger.Warn($"写入会话消息被拒：会话不属于当前用户或不存在。sessionId={sessionId}, userId={_userId}, role={role}");
            return new SessionMessage
            {
                SessionId = sessionId,
                Role = role,
                Content = content,
                Thinking = thinking,
                Attachments = attachments,
                ToolCalls = toolCalls,
                Segments = segments,
                Tokens = tokens,
                InputTokens = usage?.InputTokens,
                CachedInputTokens = usage?.CachedInputTokens,
                ReasoningTokens = usage?.ReasoningTokens,
                OutputTokens = usage?.OutputTokens,
                CachedOutputTokens = usage?.CachedOutputTokens,
                LastInputTokens = usage?.LastInputTokens,
                RequestCount = usage?.RequestCount,
                DurationMs = durationMs,
                Status = status,
                CreatedAt = DateTime.Now
            };
        }

        // 发送时已经把本轮提问写进库：收尾写入不再插第二行，改为补全同一条（附件/用量）。
        // 否则历史里同一句会出现两条用户消息，刷新后用户会以为重发了两次。
        // 发送这一次自己也要写，不参与收编（status 就是待收尾），否则新提问会被上一条遗留吞掉。
        if (string.Equals(role, "user", StringComparison.Ordinal)
            && !string.Equals(status, PendingUserMessageStatus, StringComparison.Ordinal)
            && await _messageRepo.GetPendingUserMessageAsync(sessionId).ConfigureAwait(false) is { } pendingUser)
        {
            await _messageRepo.FinalizeUserMessageAsync(pendingUser.Id, tokens, attachments).ConfigureAwait(false);
            var written = await _messageRepo.GetMessageByIdAsync(pendingUser.Id).ConfigureAwait(false);
            if (written is not null)
            {
                return ToSessionMessage(written);
            }

            // 行已被删除（用户清空历史等）：退回普通插入，至少不让本轮提问彻底丢失
        }

        // 峰值/裁剪来自轮次级累计（含子智能体），只有带用量的助手消息才有意义
        var runMetrics = usage is null ? null : Infrastructure.TokenBudgetScope.RunMetrics;

        var message = new DbSessionMessage
        {
            SessionId = sessionId,
            Role = role,
            Content = content,
            Thinking = thinking,
            Tokens = tokens,
            InputTokens = usage?.InputTokens,
            CachedInputTokens = usage?.CachedInputTokens,
            ReasoningTokens = usage?.ReasoningTokens,
            OutputTokens = usage?.OutputTokens,
            CachedOutputTokens = usage?.CachedOutputTokens,
            LastInputTokens = usage?.LastInputTokens,
            RequestCount = usage?.RequestCount,
            PeakInputTokens = runMetrics is null ? null : ToNullableInt(runMetrics.PeakInputTokens),
            TrimRequests = runMetrics is { TrimRequests: > 0 } ? runMetrics.TrimRequests : null,
            Provider = ownerSession.Provider,
            ModelName = ownerSession.ModelName,
            SubAgentUsage = SerializeSubAgents(usage?.SubAgents),
            DurationMs = durationMs,
            Attachments = attachments,
            ToolCalls = toolCalls,
            Segments = segments,
            Status = status,
            InterruptJson = interruptJson,
            CreateTime = DateTime.Now,
            IsDelete = false
        };

        var id = await _messageRepo.InsertReturnIdentityAsync(message);
        message.Id = id;

        if (role == "summary")
        {
            // 摘要消息：token 计入，消息数不计
            await _sessionRepo.IncrementTokenCountAsync(sessionId, tokens ?? 0, _userId);
            if (_currentSession?.SessionId == sessionId)
            {
                _currentSession.TotalTokens += tokens ?? 0;
            }
        }
        else if (role == "skill" || role == "qa")
        {
            // Skill 记录：会话级上下文元数据；qa 记录：问答留痕卡片。二者都不计入消息数与 token 累计
        }
        else
        {
            // 用户消息的估算 token 已包含在助手请求的 input 里；再计入会话累计会重复计数。
            // 消息数照常 +1，token 只对助手消息计入（摘要消息走上面的分支）。
            var countedTokens = string.Equals(role, "assistant", StringComparison.Ordinal) ? tokens ?? 0 : 0;
            await _sessionRepo.IncrementMessageCountAsync(sessionId, countedTokens, _userId);
            if (_currentSession?.SessionId == sessionId)
            {
                _currentSession.MessageCount++;
                _currentSession.TotalTokens += countedTokens;
            }
        }

        if (usage is not null && string.Equals(role, "assistant", StringComparison.Ordinal))
        {
            await _sessionRepo.SetLastInputTokensAsync(sessionId, _userId, usage.LastInputTokens);
            if (_currentSession?.SessionId == sessionId)
            {
                _currentSession.LastInputTokens = usage.LastInputTokens;
            }
        }

        return ToSessionMessage(message);
    }

    /// <summary>
    /// 获取会话消息
    /// </summary>
    public async Task<IEnumerable<SessionMessage>> GetMessagesAsync(string sessionId, int? limit = null)
    {
        if (!await _sessionRepo.ExistsForUserAsync(sessionId, _userId))
            return Enumerable.Empty<SessionMessage>();

        var messages = await _messageRepo.GetSessionMessagesAsync(sessionId, limit);
        return messages.Select(ToSessionMessage);
    }

    /// <summary>
    /// 获取会话最近 N 条消息。
    /// </summary>
    public async Task<IEnumerable<SessionMessage>> GetLatestMessagesAsync(string sessionId, int count)
    {
        if (!await _sessionRepo.ExistsForUserAsync(sessionId, _userId))
            return Enumerable.Empty<SessionMessage>();

        var messages = await _messageRepo.GetLatestMessagesAsync(sessionId, count);
        return messages.Select(ToSessionMessage);
    }

    /// <summary>
    /// 清除会话消息
    /// </summary>
    public async Task ClearMessagesAsync(string sessionId)
    {
        // 越权防护：非本用户会话拒绝清除，消息表按 sessionId 物理删除且无用户列
        if (!await _sessionRepo.ExistsForUserAsync(sessionId, _userId))
        {
            Logger.Warn($"清除会话消息被拒：会话不属于当前用户或不存在。sessionId={sessionId}, userId={_userId}");
            return;
        }

        await _messageRepo.ClearMessagesAsync(sessionId);

        if (_currentSession?.SessionId == sessionId)
        {
            _currentSession.MessageCount = 0;
            _currentSession.TotalTokens = 0;
        }
    }

    /// <summary>
    /// 获取会话统计信息
    /// </summary>
    public async Task<SessionStats> GetSessionStatsAsync(string sessionId)
    {
        if (!await _sessionRepo.ExistsForUserAsync(sessionId, _userId))
        {
            return new SessionStats();
        }

        var (total, userMsgs, assistantMsgs, totalTokens) = await _messageRepo.GetStatsAsync(sessionId);

        return new SessionStats
        {
            TotalMessages = total,
            UserMessages = userMsgs,
            AssistantMessages = assistantMsgs,
            TotalTokens = totalTokens,
            AverageMessageLength = total > 0 ? totalTokens / (double)total : 0
        };
    }

    /// <summary>
    /// 设置当前活动会话
    /// </summary>
    public async Task SetCurrentSessionAsync(string sessionId)
    {
        _currentSession = await GetSessionAsync(sessionId);
        CurrentSessionChanged?.Invoke(sessionId);
    }

    /// <summary>
    /// 清除当前会话（切换到无会话状态）
    /// </summary>
    public void ClearCurrentSession()
    {
        _currentSession = null;
    }

    /// <summary>
    /// 物理删除全部会话及其消息、worktree 登记
    /// </summary>
    /// <param name="workspaceId">清除后需重建「新会话」时绑定的工作区ID（可选；为空时不重建）。</param>
    public async Task ClearAllSessionsAsync(string? workspaceId = null)
    {
        // 仅清理当前用户数据：会话行与消息、worktree 登记一起物理删除（含此前软删的会话）
        await _purger.PurgeAllForUserAsync(_userId).ConfigureAwait(false);
        _currentSession = null;

        // 保持"有当前工作区必有当前会话"不变量：清空后立即重建“新会话”，
        // 否则对话持久化前提（CurrentSession 非空）被破坏，每轮对话再次孤立
        if (!string.IsNullOrEmpty(workspaceId))
        {
            await CreateSessionAsync(title: "新会话", workspaceId: workspaceId);
        }
    }

    /// <summary>
    /// 物理删除指定工作区下当前用户的会话及其消息、worktree 登记（不重建活动会话）
    /// </summary>
    /// <remarks>
    /// 只清理该工作区（含此前软删的会话），不波及其它工作区；活动会话指针只在其
    /// 本身被删时清空，是否补建空会话由调用方按「当前工作区」决定。
    /// </remarks>
    /// <param name="workspaceId">目标工作区；为空时不做任何删除。</param>
    public async Task ClearWorkspaceSessionsAsync(string workspaceId)
    {
        if (string.IsNullOrWhiteSpace(workspaceId)) return;

        var purgedSessionIds = await _purger.PurgeWorkspaceAsync(workspaceId, _userId).ConfigureAwait(false);

        // 活动会话不在被删集合里时保持指针不变：清理其它工作区不能影响当前工作区的活动会话
        if (_currentSession is not null && purgedSessionIds.Contains(_currentSession.SessionId))
        {
            _currentSession = null;
        }
    }

    /// <summary>
    /// 获取全局会话统计
    /// </summary>
    public async Task<GlobalSessionStats> GetGlobalStatsAsync(int? days = null)
    {
        var since = days.HasValue ? DateTime.Now.AddDays(-days.Value) : (DateTime?)null;
        var (sessions, messages, tokens, earliest) = await _sessionRepo.GetGlobalStatsAsync(since, _userId);

        var spanDays = days ?? (earliest.HasValue
            ? Math.Max(1, (int)(DateTime.Now - earliest.Value).TotalDays + 1)
            : 1);

        return new GlobalSessionStats
        {
            TotalSessions = sessions,
            TotalMessages = messages,
            TotalTokens = tokens,
            Days = spanDays,
            AverageDailyTokens = spanDays > 0 ? tokens / (double)spanDays : 0
        };
    }

    /// <summary>
    /// 获取会话的活跃消息（未被压缩的）
    /// </summary>
    public async Task<IEnumerable<SessionMessage>> GetActiveMessagesAsync(string sessionId)
    {
        if (!await _sessionRepo.ExistsForUserAsync(sessionId, _userId))
            return Enumerable.Empty<SessionMessage>();

        var messages = await _messageRepo.GetActiveMessagesAsync(sessionId);
        // 待收尾的提问已经作为本轮输入送进模型一次了，再当历史回放就是把同一句话喂两遍；
        // 收尾收编后状态清掉，下一轮自然进入上下文。
        // qa 留痕卡片只用于对话历史展示，不作为活跃上下文喂给模型（与 skill 同等待遇）
        return messages
            .Where(m => m.Role != "qa" && !string.Equals(m.Status, PendingUserMessageStatus, StringComparison.Ordinal))
            .Select(ToSessionMessage);
    }

    /// <summary>
    /// 将指定消息标记为已压缩
    /// </summary>
    public async Task MarkMessagesCompactedAsync(string sessionId, IEnumerable<long> messageIds)
    {
        // 越权防护：非本用户会话拒绝标记，避免篡改他人消息的压缩状态
        if (!await _sessionRepo.ExistsForUserAsync(sessionId, _userId))
        {
            Logger.Warn($"标记消息压缩被拒：会话不属于当前用户或不存在。sessionId={sessionId}, userId={_userId}");
            return;
        }

        await _messageRepo.MarkCompactedAsync(sessionId, messageIds);
    }

    /// <summary>
    /// 转换为 SessionInfo
    /// </summary>
    private static SessionInfo ToSessionInfo(DbSession session)
    {
        return new SessionInfo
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
    }

    /// <summary>
    /// 转换为 SessionMessage
    /// </summary>
    private static SessionMessage ToSessionMessage(DbSessionMessage message)
    {
        return new SessionMessage
        {
            Id = message.Id,
            SessionId = message.SessionId,
            Role = message.Role,
            Content = message.Content,
            Thinking = message.Thinking,
            Tokens = message.Tokens,
            InputTokens = message.InputTokens,
            CachedInputTokens = message.CachedInputTokens,
            ReasoningTokens = message.ReasoningTokens,
            OutputTokens = message.OutputTokens,
            CachedOutputTokens = message.CachedOutputTokens,
            LastInputTokens = message.LastInputTokens,
            RequestCount = message.RequestCount,
            DurationMs = message.DurationMs,
            Attachments = message.Attachments,
            ToolCalls = message.ToolCalls,
            Segments = message.Segments,
            Status = message.Status,
            CreatedAt = message.CreateTime
        };
    }

    /// <summary>按正文估算 token 数，与框架落库口径一致。</summary>
    private static int EstimateTokens(string text) => Math.Max(1, text.Length / 4);

    /// <summary>把轮次级累计值转为可空列值：0 视为未采集，写 null 以便界面区分旧数据。</summary>
    private static int? ToNullableInt(long value)
        => value switch
        {
            <= 0 => null,
            > int.MaxValue => int.MaxValue,
            _ => (int)value
        };

    /// <summary>子智能体用量明细的 JSON 序列化选项（camelCase，与 Web 端解析一致）。</summary>
    private static readonly JsonSerializerOptions SubAgentUsageJsonOptions = new(JsonSerializerDefaults.Web);

    /// <summary>把子智能体用量明细序列化为 JSON 列内容；无明细时返回 null。</summary>
    private static string? SerializeSubAgents(IReadOnlyList<SubAgentUsageDetails>? subAgents)
        => subAgents is { Count: > 0 }
            ? JsonSerializer.Serialize(subAgents, SubAgentUsageJsonOptions)
            : null;
}