/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Services
*文件名： WebFileSearchService
*描述：工作区文件名/目录名搜索，返回只含命中链的项目管理器视图树
*
*****************************************************************************/

#nullable enable

namespace LubanAgentWebHost.Services;

/// <summary>
/// 工作区文件搜索：全工作区受限遍历，按名字打分，返回命中项及其祖先链组成的视图树。
/// </summary>
/// <remarks>
/// 只匹配条目名，不读文件内容、不拼相对路径；忽略规则与越界判定复用目录列举的口径。
/// 遍历用显式栈而非递归，访问量与返回量都有硬上限。
/// </remarks>
public static class WebFileSearchService
{
    /// <summary>最多返回的命中条目数。</summary>
    public const int MaxResults = 200;

    /// <summary>单次搜索最多访问的目录与文件数（含目录项本身）。</summary>
    public const int MaxVisited = 1_000_000;

    /// <summary>搜索端点。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="query">搜索词；空白表示空结果。</param>
    /// <param name="showIgnored">是否包含默认忽略的目录；<c>1</c>/<c>true</c> 为包含。</param>
    /// <returns>视图树根、命中总数与截断标记。</returns>
    public static Task<ActionResult> SearchAsync(string? workspaceId, string? query, string? showIgnored = null)
        => WebApi.RunGuardedAsync(async () =>
        {
            if (string.IsNullOrWhiteSpace(workspaceId))
            {
                return WebApi.FailJson(400, "workspaceId 不能为空");
            }

            var keyword = query?.Trim() ?? string.Empty;
            if (keyword.Length == 0)
            {
                return Ok(workspaceId.Trim(), keyword, 0, false, []);
            }

            await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
            var workspace = await scope.GetRequiredService<IWorkspaceManager>()
                .GetWorkspaceAsync(workspaceId.Trim())
                .ConfigureAwait(false);

            if (string.IsNullOrWhiteSpace(workspace?.RootPath))
            {
                return WebApi.FailJson(404, "未找到工作区");
            }

            if (!WebFilePath.TryResolveDirectory(workspace.RootPath, string.Empty, out var root))
            {
                return WebApi.FailJson(404, "工作区根目录不存在");
            }

            var includeIgnored = string.Equals(showIgnored, "1", StringComparison.Ordinal)
                || string.Equals(showIgnored, "true", StringComparison.OrdinalIgnoreCase);

            var matcher = new WebFileNameMatcher(keyword);
            var hits = new List<WebFileSearchHit>();
            var visitedDirs = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            var stack = new Stack<string>();
            stack.Push(root);
            var visited = 0;
            var truncated = false;

            while (stack.Count > 0)
            {
                var directory = stack.Pop();
                if (!visitedDirs.Add(directory)) continue;
                if (++visited > MaxVisited)
                {
                    truncated = true;
                    break;
                }

                try
                {
                    // 流式枚举，不为每个目录物化整张列表
                    foreach (var info in new DirectoryInfo(directory).EnumerateFileSystemInfos())
                    {
                        if (++visited > MaxVisited)
                        {
                            truncated = true;
                            break;
                        }

                        if (WebFileService.EscapesWorkspace(root, info)) continue;
                        if (!includeIgnored && WebFileIgnore.IsIgnored(info.Name, info is DirectoryInfo)) continue;

                        var isDirectory = info is DirectoryInfo;
                        var score = matcher.Score(info.Name);
                        if (score > 0)
                        {
                            hits.Add(new WebFileSearchHit(
                                Path.GetRelativePath(root, info.FullName).Replace('\\', '/'),
                                info.Name,
                                isDirectory ? "dir" : "file",
                                score));
                        }

                        if (isDirectory) stack.Push(info.FullName);
                    }
                }
                catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or DirectoryNotFoundException)
                {
                    // 枚举中途失败：保留已收集结果，继续下一个目录
                }

                if (truncated) break;
            }

            var total = hits.Count;
            if (total > MaxResults) truncated = true;

            var top = hits
                .OrderByDescending(hit => hit.Score)
                .ThenBy(hit => hit.Type == "dir" ? 0 : 1)
                .ThenBy(hit => hit.Name, StringComparer.OrdinalIgnoreCase)
                .Take(MaxResults)
                .ToList();

            return Ok(workspace.WorkspaceId, keyword, total, truncated, WebFileSearchTree.Build(top));
        });

    private static ActionResult Ok(string workspaceId, string query, int total, bool truncated, IReadOnlyList<WebFileSearchNode> roots)
        => WebApi.OkJson(new
        {
            workspaceId,
            query,
            total,
            truncated,
            roots,
        });
}

/// <summary>一条命中；路径相对工作区根，统一用 <c>/</c> 分隔。</summary>
/// <param name="Path">相对路径。</param>
/// <param name="Name">条目名。</param>
/// <param name="Type"><c>dir</c> 或 <c>file</c>。</param>
/// <param name="Score">匹配分，范围 1–4。</param>
public sealed record WebFileSearchHit(string Path, string Name, string Type, int Score);

/// <summary>搜索结果视图树里的一个节点。</summary>
public sealed class WebFileSearchNode
{
    /// <summary>相对工作区根的路径。</summary>
    public required string Path { get; init; }

    /// <summary>条目名。</summary>
    public required string Name { get; init; }

    /// <summary><c>dir</c> 或 <c>file</c>。</summary>
    public required string Type { get; init; }

    /// <summary>匹配分；作为祖先保留但未命中的目录为 0。</summary>
    public int Score { get; set; }

    /// <summary>命中的子项及其祖先链。</summary>
    public List<WebFileSearchNode> Children { get; } = [];
}

/// <summary>
/// 把扁平命中列表拼成视图树：每个命中项的祖先目录按需出现，节点只创建一次。
/// </summary>
public static class WebFileSearchTree
{
    /// <summary>按匹配分、目录优先、名称排序。</summary>
    private static readonly IComparer<WebFileSearchNode> NodeOrder = Comparer<WebFileSearchNode>.Create((left, right) =>
    {
        var byScore = right.Score.CompareTo(left.Score);
        if (byScore != 0) return byScore;
        var byType = (left.Type == "dir" ? 0 : 1).CompareTo(right.Type == "dir" ? 0 : 1);
        return byType != 0 ? byType : StringComparer.OrdinalIgnoreCase.Compare(left.Name, right.Name);
    });

    /// <summary>组装视图树。</summary>
    /// <param name="hits">已排序、已限量的命中项。</param>
    /// <returns>按同一口径排序的根列表。</returns>
    public static IReadOnlyList<WebFileSearchNode> Build(IReadOnlyList<WebFileSearchHit> hits)
    {
        var nodes = new Dictionary<string, WebFileSearchNode>(StringComparer.OrdinalIgnoreCase);

        foreach (var hit in hits)
        {
            var parts = hit.Path.Split('/');
            for (var i = 0; i < parts.Length - 1; i++)
            {
                var path = string.Join('/', parts.Take(i + 1));
                if (!nodes.ContainsKey(path))
                {
                    nodes[path] = new WebFileSearchNode { Path = path, Name = parts[i], Type = "dir" };
                }
            }

            if (nodes.TryGetValue(hit.Path, out var existing))
            {
                existing.Score = Math.Max(existing.Score, hit.Score);
                continue;
            }

            nodes[hit.Path] = new WebFileSearchNode
            {
                Path = hit.Path,
                Name = hit.Name,
                Type = hit.Type,
                Score = hit.Score,
            };
        }

        foreach (var node in nodes.Values)
        {
            var slash = node.Path.LastIndexOf('/');
            if (slash > 0 && nodes.TryGetValue(node.Path[..slash], out var parent))
            {
                parent.Children.Add(node);
            }
        }

        foreach (var node in nodes.Values)
        {
            node.Children.Sort(NodeOrder);
        }

        return nodes.Values
            .Where(node => !node.Path.Contains('/'))
            .OrderBy(node => node, NodeOrder)
            .ToList();
    }
}

/// <summary>
/// 不区分大小写的文件名匹配：精确 / 前缀 / 词边界 / 子序列四档打分。
/// </summary>
/// <remarks>
/// 子序列用 Shift-And 位并行推进，单个名字只扫一遍；模式超过 64 字符回退双指针（仍单遍）。
/// </remarks>
public sealed class WebFileNameMatcher
{
    private const int BitLimit = 64;

    private readonly string _pattern;
    private readonly Dictionary<char, ulong> _masks = [];
    private readonly ulong _topBit;
    private readonly bool _bitParallel;

    /// <summary>创建匹配器。</summary>
    /// <param name="pattern">搜索词；大小写不敏感。</param>
    public WebFileNameMatcher(string pattern)
    {
        _pattern = (pattern ?? string.Empty).ToLowerInvariant();
        _bitParallel = _pattern.Length is > 0 and <= BitLimit;
        if (!_bitParallel) return;

        for (var i = 0; i < _pattern.Length; i++)
        {
            var bit = 1UL << i;
            var c = _pattern[i];
            _masks[c] = _masks.GetValueOrDefault(c) | bit;
        }

        _topBit = 1UL << (_pattern.Length - 1);
    }

    /// <summary>是否命中（分数大于 0）。</summary>
    /// <param name="name">条目名。</param>
    public bool Matches(string name) => Score(name) > 0;

    /// <summary>给条目名打分：精确 4 / 前缀 3 / 词边界 2 / 子序列 1 / 不匹配 0。</summary>
    /// <param name="name">条目名。</param>
    public int Score(string name)
    {
        if (string.IsNullOrEmpty(name) || _pattern.Length == 0) return 0;

        var lowered = name.ToLowerInvariant();
        if (string.Equals(lowered, _pattern, StringComparison.Ordinal)) return 4;
        if (lowered.StartsWith(_pattern, StringComparison.Ordinal)) return 3;

        var index = lowered.IndexOf(_pattern, StringComparison.Ordinal);
        while (index >= 0)
        {
            if (index > 0 && IsSeparator(lowered[index - 1])) return 2;
            index = lowered.IndexOf(_pattern, index + 1, StringComparison.Ordinal);
        }

        return IsSubsequence(lowered) ? 1 : 0;
    }

    private static bool IsSeparator(char c) => c is '_' or '-' or '.' or ' ' or '/' or '\\';

    private bool IsSubsequence(string lowered)
    {
        if (_bitParallel)
        {
            ulong state = 0;
            foreach (var c in lowered)
            {
                state |= ((state << 1) | 1UL) & _masks.GetValueOrDefault(c);
            }
            return (state & _topBit) != 0;
        }

        var index = 0;
        foreach (var c in lowered)
        {
            if (index < _pattern.Length && c == _pattern[index]) index++;
        }
        return index == _pattern.Length;
    }
}
