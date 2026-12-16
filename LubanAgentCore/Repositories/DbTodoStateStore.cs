/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Repositories
*文件名：DbTodoStateStore
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/15
*描述：会话待办权威状态的 SQLite 持久化实现（DbSession 列 + CAS 提交 + 旧会话历史回放）
*
*****************************************************************************/

using LuBan.AIAgent.Tools.Todo;

namespace LubanAgentCore.Repositories;

/// <summary>
/// 会话待办状态存储：落库在 <c>ai_session</c> 行的 <c>TodoStateJson / TodoRevision / TodoUpdatedAt</c> 三列。
/// </summary>
public sealed class DbTodoStateStore : ITodoStateStore
{
    /// <summary>工具名：待办写入。</summary>
    private const string TodoToolName = "TodoWrite";

    private readonly SessionRepository _sessionRepo;
    private readonly SessionMessageRepository _messageRepo;
    private readonly ConcurrentDictionary<string, byte> _legacyReplayMisses = new(StringComparer.Ordinal);

    private static readonly JsonSerializerOptions StateJsonOptions = new(JsonSerializerDefaults.Web);

    /// <summary>创建存储。</summary>
    /// <param name="sessionRepo">会话仓储。</param>
    /// <param name="messageRepo">会话消息仓储（旧会话首次读取时回放 TodoWrite 历史）。</param>
    public DbTodoStateStore(SessionRepository sessionRepo, SessionMessageRepository messageRepo)
    {
        _sessionRepo = sessionRepo;
        _messageRepo = messageRepo;
    }

    /// <inheritdoc />
    public async Task<TodoState?> GetAsync(string sessionId, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(sessionId)) return null;

        var row = await ReadSessionAsync(sessionId).ConfigureAwait(false);
        if (row is null) return null;

        if (!string.IsNullOrWhiteSpace(row.TodoStateJson))
        {
            try
            {
                var state = JsonSerializer.Deserialize<TodoState>(row.TodoStateJson!, StateJsonOptions);
                if (state is null)
                {
                    Logger.Warn($"会话待办状态 JSON 解析为空，按该版本空清单处理：sessionId={sessionId}");
                    return BuildCorruptEmptyState(row);
                }
                state.Revision = row.TodoRevision ?? state.Revision;
                state.UpdatedAt = row.TodoUpdatedAt ?? state.UpdatedAt;
                state.Todos ??= [];
                return state;
            }
            catch (JsonException ex)
            {
                Logger.Warn($"会话待办状态 JSON 损坏，按该版本空清单处理：sessionId={sessionId} {ex.Message}");
                // 带上库中版本号返回空清单：否则调用方会以 expectedRevision=0 提交，
                // 与列上既有版本始终冲突导致后续 TodoWrite 永远失败；返回同版本空状态后
                // 下一次提交可用 expectedRevision=列版本成功覆盖，历史/门禁也按空清单降级。
                return BuildCorruptEmptyState(row);
            }
        }

        // 已确认过「旧历史里没有 TodoWrite」的会话不再重复全量回放（同一存储实例内缓存）
        if (_legacyReplayMisses.ContainsKey(sessionId)) return null;

        // 没有任何持久化状态：尝试回放旧会话历史里的 TodoWrite 调用（只做一次）
        return await ReplayLegacyAsync(sessionId, cancellationToken).ConfigureAwait(false);
    }

    /// <summary>JSON 损坏/解析为空时的降级状态：沿用列上版本号、空清单（使下一次 CAS 可成功覆盖）。</summary>
    private static TodoState BuildCorruptEmptyState(DbSession row)
        => new()
        {
            Revision = row.TodoRevision ?? 0,
            UpdatedAt = row.TodoUpdatedAt ?? 0,
            NextId = 0,
            Todos = []
        };

    /// <inheritdoc />
    public async Task<bool> CommitAsync(
        string sessionId,
        int expectedRevision,
        TodoState newState,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(sessionId) || newState is null) return false;

        var json = JsonSerializer.Serialize(newState, StateJsonOptions);
        var db = _sessionRepo.Context;

        var update = db.Updateable<DbSession>()
            .SetColumns(s => s.TodoStateJson == json)
            .SetColumns(s => s.TodoRevision == newState.Revision)
            .SetColumns(s => s.TodoUpdatedAt == newState.UpdatedAt);

        var affected = expectedRevision <= 0
            ? await update
                .Where(s => s.SessionId == sessionId && !s.IsDelete && (s.TodoRevision == null || s.TodoRevision == 0))
                .ExecuteCommandAsync()
                .ConfigureAwait(false)
            : await update
                .Where(s => s.SessionId == sessionId && !s.IsDelete && s.TodoRevision == expectedRevision)
                .ExecuteCommandAsync()
                .ConfigureAwait(false);

        return affected > 0;
    }

    /// <inheritdoc />
    public async Task DeleteAsync(string sessionId, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(sessionId)) return;

        try
        {
            await _sessionRepo.Context.Updateable<DbSession>()
                .SetColumns(s => s.TodoStateJson == null)
                .SetColumns(s => s.TodoRevision == null)
                .SetColumns(s => s.TodoUpdatedAt == null)
                .Where(s => s.SessionId == sessionId && !s.IsDelete)
                .ExecuteCommandAsync()
                .ConfigureAwait(false);
        }
        catch (Exception ex)
        {
            Logger.Warn($"清除会话待办状态失败：sessionId={sessionId} {ex.Message}");
        }
    }

    private async Task<DbSession?> ReadSessionAsync(string sessionId)
    {
        try
        {
            return await _sessionRepo.Context.Queryable<DbSession>()
                .Where(s => s.SessionId == sessionId && !s.IsDelete)
                .FirstAsync()
                .ConfigureAwait(false);
        }
        catch (Exception ex)
        {
            Logger.Warn($"读取会话待办状态失败：sessionId={sessionId} {ex.Message}");
            return null;
        }
    }

    /// <summary>
    /// 旧会话（无持久化待办状态）首次读取：按时间正序回放历史 TodoWrite 调用参数（按旧框架语义），
    /// 折叠重复 content 后分配 id 并落库。
    /// </summary>
    private async Task<TodoState?> ReplayLegacyAsync(string sessionId, CancellationToken cancellationToken)
    {
        try
        {
            var messages = await _messageRepo.GetSessionMessagesAsync(sessionId).ConfigureAwait(false);
            var state = ReplayLegacyMessages(messages);
            if (state is null)
            {
                _legacyReplayMisses.TryAdd(sessionId, 0);
                return null;
            }

            if (await CommitAsync(sessionId, 0, state, cancellationToken).ConfigureAwait(false))
            {
                return state;
            }

            // 并发回放竞争：对方已落库，重新读取已持久化的状态
            var row = await ReadSessionAsync(sessionId).ConfigureAwait(false);
            if (row is null || string.IsNullOrWhiteSpace(row.TodoStateJson)) return null;
            try
            {
                return JsonSerializer.Deserialize<TodoState>(row.TodoStateJson!, StateJsonOptions);
            }
            catch (JsonException)
            {
                return null;
            }
        }
        catch (Exception ex)
        {
            Logger.Warn($"回放旧会话待办历史失败，按空清单处理：sessionId={sessionId} {ex.Message}");
            _legacyReplayMisses.TryAdd(sessionId, 0);
            return null;
        }
    }

    /// <summary>
    /// 按历史消息（时间正序）回放旧会话 TodoWrite 调用参数（按旧框架语义：缺 mode 按 replace、
    /// merge 未命中按追加、空数组合并保持原清单），折叠重复 content 后分配 id 并生成待办状态。
    /// </summary>
    /// <param name="messages">会话历史消息（时间正序）。</param>
    /// <returns>回放得到的待办状态（revision=1）；没有可回放的 TodoWrite 或结果为空返回 null。</returns>
    internal static TodoState? ReplayLegacyMessages(IReadOnlyList<DbSessionMessage> messages)
    {
        var list = new List<LegacyTodo>();
        var sawTodoWrite = false;

        foreach (var message in messages)
        {
            if (!string.Equals(message.Role, "assistant", StringComparison.OrdinalIgnoreCase)) continue;
            if (string.IsNullOrWhiteSpace(message.ToolCalls)) continue;
            if (!message.ToolCalls!.Contains(TodoToolName, StringComparison.Ordinal)) continue;

            foreach (var arguments in ExtractTodoWriteArguments(message.ToolCalls!))
            {
                if (!TryReadLegacyArguments(arguments, out var items, out var isMerge, out var removeCompleted))
                {
                    continue;
                }

                sawTodoWrite = true;
                list = isMerge
                    ? MergeLegacy(list, items, removeCompleted)
                    : items;
            }
        }

        if (!sawTodoWrite || list.Count == 0)
        {
            return null;
        }

        var folded = FoldDuplicateContent(list);
        return new TodoState
        {
            Revision = 1,
            UpdatedAt = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(),
            NextId = folded.Count,
            Todos = folded.Select((item, index) => new LuBan.AIAgent.Tools.Todo.TodoItem
            {
                Id = "t" + (index + 1),
                Content = item.Content,
                Status = item.Status,
                ActiveForm = item.Status == "in_progress" ? item.ActiveForm : null
            }).ToList()
        };
    }

    /// <summary>从落库的 tool_calls JSON 中按顺序提取 TodoWrite 的参数 JSON 文本。</summary>
    private static IEnumerable<string> ExtractTodoWriteArguments(string toolCallsJson)
    {
        JsonDocument document;
        try
        {
            document = JsonDocument.Parse(toolCallsJson);
        }
        catch (JsonException)
        {
            yield break;
        }

        using (document)
        {
            if (document.RootElement.ValueKind != JsonValueKind.Array) yield break;
            foreach (var call in document.RootElement.EnumerateArray())
            {
                if (call.ValueKind != JsonValueKind.Object) continue;
                if (!call.TryGetProperty("name", out var name)
                    || name.ValueKind != JsonValueKind.String
                    || !string.Equals(name.GetString(), TodoToolName, StringComparison.Ordinal))
                    continue;
                if (call.TryGetProperty("arguments", out var arguments)
                    && arguments.ValueKind == JsonValueKind.String
                    && arguments.GetString() is { } text)
                {
                    yield return text;
                }
            }
        }
    }

    /// <summary>按旧框架语义解析 TodoWrite 的参数 JSON（兼容裸数组与 <c>{ todos, mode, removeCompleted }</c>）。</summary>
    private static bool TryReadLegacyArguments(
        string argumentsJson,
        out List<LegacyTodo> items,
        out bool isMerge,
        out bool removeCompleted)
    {
        items = [];
        isMerge = false;
        removeCompleted = false;

        if (string.IsNullOrWhiteSpace(argumentsJson)) return false;

        JsonDocument document;
        try
        {
            document = JsonDocument.Parse(argumentsJson);
        }
        catch (JsonException)
        {
            return false;
        }

        using (document)
        {
            var root = document.RootElement;
            if (root.ValueKind == JsonValueKind.Array)
            {
                return TryReadLegacyItems(root, out items);
            }

            if (root.ValueKind != JsonValueKind.Object)
            {
                return false;
            }

            if (root.TryGetProperty("mode", out var modeElement) && modeElement.ValueKind == JsonValueKind.String)
            {
                var mode = modeElement.GetString()?.Trim();
                if (string.IsNullOrEmpty(mode))
                {
                    isMerge = false;
                }
                else if (string.Equals(mode, "merge", StringComparison.OrdinalIgnoreCase))
                {
                    isMerge = true;
                }
                else if (string.Equals(mode, "replace", StringComparison.OrdinalIgnoreCase))
                {
                    isMerge = false;
                }
                else
                {
                    // 旧框架对未知 mode 直接失败，不改变状态
                    return false;
                }
            }

            if (root.TryGetProperty("removeCompleted", out var removeElement))
            {
                removeCompleted = removeElement.ValueKind == JsonValueKind.True;
            }

            if (!root.TryGetProperty("todos", out var todosElement) || todosElement.ValueKind == JsonValueKind.Null)
            {
                items = [];
                return true;
            }

            if (todosElement.ValueKind != JsonValueKind.Array) return false;
            return TryReadLegacyItems(todosElement, out items);
        }
    }

    private static bool TryReadLegacyItems(JsonElement array, out List<LegacyTodo> items)
    {
        items = [];
        foreach (var element in array.EnumerateArray())
        {
            if (element.ValueKind != JsonValueKind.Object)
            {
                return false;
            }

            var content = element.TryGetProperty("content", out var c) && c.ValueKind == JsonValueKind.String
                ? c.GetString()?.Trim()
                : null;
            if (string.IsNullOrWhiteSpace(content))
            {
                // 旧框架遇到空 content 整次失败
                return false;
            }

            var statusRaw = element.TryGetProperty("status", out var s) && s.ValueKind == JsonValueKind.String
                ? s.GetString()
                : null;
            var activeForm = element.TryGetProperty("activeForm", out var a) && a.ValueKind == JsonValueKind.String
                ? a.GetString()?.Trim()
                : null;
            if (string.IsNullOrWhiteSpace(activeForm)) activeForm = null;

            items.Add(new LegacyTodo(content!, NormalizeStatus(statusRaw), activeForm));
        }
        return true;
    }

    private static List<LegacyTodo> MergeLegacy(List<LegacyTodo> snapshot, List<LegacyTodo> changes, bool removeCompleted)
    {
        var result = new List<LegacyTodo>(snapshot.Count + changes.Count);
        foreach (var old in snapshot)
        {
            if (removeCompleted && old.Status == "completed") continue;
            var change = changes.FirstOrDefault(c =>
                string.Equals(c.Content, old.Content, StringComparison.OrdinalIgnoreCase));
            if (change is null)
            {
                result.Add(old);
            }
            else
            {
                result.Add(new LegacyTodo(old.Content, change.Status, change.ActiveForm));
            }
        }

        foreach (var change in changes)
        {
            if (result.Any(item => string.Equals(item.Content, change.Content, StringComparison.OrdinalIgnoreCase)))
            {
                continue;
            }
            result.Add(change);
        }
        return result;
    }

    /// <summary>按归一化 content 折叠重复项：保留首次出现位置，状态与 activeForm 取最后一次出现。</summary>
    private static List<LegacyTodo> FoldDuplicateContent(List<LegacyTodo> items)
    {
        var folded = new List<LegacyTodo>();
        var indexByKey = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
        foreach (var item in items)
        {
            var key = TodoContentNormalizer.NormalizeKey(item.Content);
            if (string.IsNullOrEmpty(key)) continue;
            if (indexByKey.TryGetValue(key, out var index))
            {
                folded[index] = new LegacyTodo(folded[index].Content, item.Status, item.ActiveForm);
            }
            else
            {
                indexByKey[key] = folded.Count;
                folded.Add(item);
            }
        }
        return folded;
    }

    private static string NormalizeStatus(string? status)
        => status?.Trim().ToLowerInvariant() switch
        {
            "completed" or "done" or "complete" => "completed",
            "in_progress" or "in-progress" or "inprogress" or "doing" => "in_progress",
            _ => "pending",
        };

    private sealed record LegacyTodo(string Content, string Status, string? ActiveForm);
}
