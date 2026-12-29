/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebSessionSearchService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/11
*描述：会话搜索：当前用户的会话标题 + 消息正文
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 会话搜索的文本规则：智能大小写、命中计数与上下文片段。
/// </summary>
/// <remarks>
/// 与前端会话内搜索保持同一口径：查询里出现大写字母时区分大小写，
/// 全小写或中文时忽略大小写；片段前后各留固定字数，避免把整段消息回给浏览器。
/// </remarks>
internal static class SessionSearchText
{
    /// <summary>片段向前保留的字符数。</summary>
    public const int SnippetBefore = 26;

    /// <summary>片段向后保留的字符数。</summary>
    public const int SnippetAfter = 52;

    /// <summary>查询是否含 ASCII 大写字母（含大写即区分大小写）。</summary>
    public static bool IsCaseSensitive(string query) => query.Any(ch => ch is >= 'A' and <= 'Z');

    /// <summary>按智能大小写判断文本是否包含查询。</summary>
    public static bool Contains(string text, string query)
    {
        if (string.IsNullOrEmpty(text) || string.IsNullOrEmpty(query)) return false;
        var comparison = IsCaseSensitive(query) ? StringComparison.Ordinal : StringComparison.OrdinalIgnoreCase;
        return text.IndexOf(query, comparison) >= 0;
    }

    /// <summary>按智能大小写统计查询在文本中出现的次数（不重叠）。</summary>
    public static int CountOccurrences(string text, string query)
    {
        if (string.IsNullOrEmpty(text) || string.IsNullOrEmpty(query)) return 0;
        var comparison = IsCaseSensitive(query) ? StringComparison.Ordinal : StringComparison.OrdinalIgnoreCase;
        var count = 0;
        var from = 0;
        while (from <= text.Length - query.Length)
        {
            var index = text.IndexOf(query, from, comparison);
            if (index < 0) break;
            count++;
            from = index + query.Length;
        }
        return count;
    }

    /// <summary>取命中位置前后的上下文片段，换行压成空格并补省略号。</summary>
    public static string Snippet(string text, string query)
    {
        if (string.IsNullOrEmpty(text)) return string.Empty;
        var comparison = IsCaseSensitive(query) ? StringComparison.Ordinal : StringComparison.OrdinalIgnoreCase;
        var index = string.IsNullOrEmpty(query) ? -1 : text.IndexOf(query, comparison);
        if (index < 0)
        {
            var head = text.Length > SnippetAfter ? text[..SnippetAfter] : text;
            return Flatten(head) + (text.Length > SnippetAfter ? "…" : string.Empty);
        }

        var start = Math.Max(0, index - SnippetBefore);
        var end = Math.Min(text.Length, index + query.Length + SnippetAfter);
        var snippet = Flatten(text[start..end]);
        return (start > 0 ? "…" : string.Empty) + snippet + (end < text.Length ? "…" : string.Empty);
    }

    private static string Flatten(string text) =>
        text.Replace("\r\n", " ")
            .Replace('\n', ' ')
            .Replace('\r', ' ')
            .Replace('\t', ' ')
            // 搜索结果只做纯文本预览：去掉最常见的行内标记，避免片段里满是反引号和星号
            .Replace("`", string.Empty)
            .Replace("**", string.Empty)
            .Trim();
}

/// <summary>
/// 会话搜索业务：只搜当前用户、未删除的会话；标题命中优先，其次最近更新。
/// </summary>
public static class WebSessionSearchService
{
    /// <summary>单次最多下发的会话数。</summary>
    private const int MaxSessions = 50;

    /// <summary>命中次数超过该值时标记结果已截断（片段仍按会话封顶）。</summary>
    private const int MaxMatches = 100;

    /// <summary>正文粗筛最多读取的消息行数，避免一次搜索扫全表。</summary>
    private const int MaxContentRows = 2000;

    /// <summary>每个会话最多下发的片段数。</summary>
    private const int SnippetsPerSession = 3;

    /// <summary>关键词长度上限，防止异常长字符串拖慢 LIKE。</summary>
    private const int MaxQueryLength = 200;

    /// <summary>会话搜索。</summary>
    /// <param name="query">关键词；空串返回空结果。</param>
    /// <param name="workspaceId">可选工作区过滤；为空表示当前用户全部会话。</param>
    /// <param name="scope">all / title / content；未知值按 all 处理。</param>
    /// <returns>会话结果、命中次数与片段。</returns>
    public static Task<ActionResult> SearchAsync(string? query, string? workspaceId, string? scope) =>
        WebApi.RunGuardedAsync(async () =>
        {
            var keyword = (query ?? string.Empty).Trim();
            if (keyword.Length == 0)
            {
                return WebApi.OkJson(new SessionSearchResultDto(keyword, 0, 0, false, []));
            }
            if (keyword.Length > MaxQueryLength) keyword = keyword[..MaxQueryLength];

            var normalizedScope = NormalizeScope(scope);
            await using var requestScope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);

            var sessions = await requestScope.GetRequiredService<SessionRepository>()
                .GetUserSessionsAsync(WebApi.UserId, includeScheduled: false)
                .ConfigureAwait(false);

            var workspace = (workspaceId ?? string.Empty).Trim();
            if (workspace.Length > 0)
            {
                sessions = sessions.Where(session => session.WorkspaceId == workspace).ToList();
            }

            var contentHits = new Dictionary<string, ContentHit>(StringComparer.Ordinal);
            var rowsTruncated = false;

            if (normalizedScope != "title" && sessions.Count > 0)
            {
                var sessionIds = sessions.Select(session => session.SessionId).ToList();
                var rows = await requestScope.GetRequiredService<SessionMessageRepository>()
                    .SearchContentAsync(sessionIds, keyword, MaxContentRows)
                    .ConfigureAwait(false);

                rowsTruncated = rows.Count >= MaxContentRows;
                contentHits = BuildContentHits(rows, keyword);
            }

            var titleAllowed = normalizedScope != "content";
            var results = new List<SessionSearchSessionDto>();

            foreach (var session in sessions)
            {
                var titleMatched = titleAllowed && SessionSearchText.Contains(session.Title ?? string.Empty, keyword);
                contentHits.TryGetValue(session.SessionId, out var content);
                if (!titleMatched && (content is null || content.Count == 0)) continue;

                results.Add(new SessionSearchSessionDto(
                    session.SessionId,
                    session.Title,
                    session.CreateTime,
                    session.UpdateTime,
                    session.MessageCount,
                    session.TotalTokens,
                    session.WorkspaceId,
                    titleMatched,
                    (content?.Count ?? 0) + (titleMatched ? 1 : 0),
                    content?.Snippets ?? []));
            }

            var ordered = results
                .OrderByDescending(item => item.TitleMatched)
                .ThenByDescending(item => item.UpdatedAt ?? item.CreatedAt)
                .ThenBy(item => item.SessionId, StringComparer.Ordinal)
                .ToList();

            var totalMatches = ordered.Sum(item => item.MatchCount);
            var truncated = rowsTruncated || ordered.Count > MaxSessions || totalMatches > MaxMatches;
            var limited = ordered.Take(MaxSessions).ToList();

            return WebApi.OkJson(new SessionSearchResultDto(
                keyword,
                ordered.Count,
                totalMatches,
                truncated,
                limited));
        });

    /// <summary>把命中的消息按会话归并：累计次数，每个会话最多保留 3 条片段。</summary>
    private static Dictionary<string, ContentHit> BuildContentHits(
        IReadOnlyList<DbSessionMessage> rows,
        string keyword)
    {
        var result = new Dictionary<string, ContentHit>(StringComparer.Ordinal);

        foreach (var row in rows)
        {
            if (!SessionSearchText.Contains(row.Content, keyword)) continue;

            var count = SessionSearchText.CountOccurrences(row.Content, keyword);
            if (count == 0) continue;

            result.TryGetValue(row.SessionId, out var existing);
            var snippets = existing?.Snippets ?? [];
            if (snippets.Count < SnippetsPerSession)
            {
                var snippet = SessionSearchText.Snippet(row.Content, keyword);
                // 同一会话里重复的上下文只保留一条，避免三条片段长得一模一样
                if (snippets.All(item => !string.Equals(item.Content, snippet, StringComparison.Ordinal)))
                {
                    snippets.Add(new SessionSearchSnippetDto(
                        row.Id,
                        row.Role,
                        snippet,
                        row.CreateTime));
                }
            }

            result[row.SessionId] = new ContentHit((existing?.Count ?? 0) + count, snippets);
        }

        return result;
    }

    private static string NormalizeScope(string? scope) =>
        (scope ?? string.Empty).Trim().ToLowerInvariant() switch
        {
            "title" => "title",
            "content" => "content",
            _ => "all",
        };

    private sealed record ContentHit(int Count, List<SessionSearchSnippetDto> Snippets);
}