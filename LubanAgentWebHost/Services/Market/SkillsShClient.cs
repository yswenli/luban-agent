/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Market
*文件名：SkillsShClient
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：skills.sh 检索客户端（服务端出站，浏览器不直连）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services.Market;

/// <summary>
/// skills.sh 检索客户端。
/// </summary>
/// <remarks>
/// <para>
/// 只打一个公开接口：<c>GET https://skills.sh/api/search?q=</c>，返回
/// <c>{ query, skills:[{ id, source, skillId, name, installs }] }</c>。站点没有榜单 / 详情 JSON 接口，
/// 所以这里只做检索，预览与安装走 GitHub（见 <see cref="GitHubSkillClient"/>）。
/// </para>
/// <para>
/// 查询不足 2 字符直接返回空（站点本身会 400）；结果缓存 2 分钟，避免连续输入把对方打爆。
/// 任何异常都转 <see cref="SkillMarketUnavailableException"/>，由控制器映射成「市场暂不可用」。
/// </para>
/// </remarks>
public sealed class SkillsShClient
{
    /// <summary>检索接口。</summary>
    internal const string SearchEndpoint = "https://skills.sh/api/search";

    /// <summary>请求超时：交互路径，宁可报不可用也不要卡住抽屉。</summary>
    internal static readonly TimeSpan RequestTimeout = TimeSpan.FromSeconds(8);

    /// <summary>命中结果缓存时长。</summary>
    internal static readonly TimeSpan CacheTtl = TimeSpan.FromMinutes(2);

    /// <summary>结果缓存上限，超出直接清空（检索词是短命数据，不值得精细淘汰）。</summary>
    private const int CacheCapacity = 200;

    private static readonly HttpClient Shared = new() { Timeout = RequestTimeout };

    private static readonly ConcurrentDictionary<string, (DateTime At, IReadOnlyList<SkillSearchHit> Items)> Cache = new(StringComparer.Ordinal);

    private readonly HttpClient _http;

    /// <summary>
    /// 构造客户端。
    /// </summary>
    /// <param name="handler">自定义消息处理器（单测注入）；留空用共享客户端。</param>
    public SkillsShClient(HttpMessageHandler? handler = null)
    {
        if (handler is null)
        {
            _http = Shared;
            return;
        }

        _http = new HttpClient(handler) { Timeout = RequestTimeout };
        _http.DefaultRequestHeaders.UserAgent.ParseAdd("LubanAgent-WebHost");
    }

    /// <summary>
    /// 检索技能。
    /// </summary>
    /// <param name="query">检索词，不足 2 字符返回空。</param>
    /// <param name="limit">最多返回条数。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>命中项，按站点相关度排序。</returns>
    public async Task<IReadOnlyList<SkillSearchHit>> SearchAsync(string? query, int limit, CancellationToken ct = default)
    {
        var q = (query ?? "").Trim();
        if (q.Length < 2)
        {
            return [];
        }

        limit = limit is < 1 or > 100 ? 30 : limit;
        var cacheKey = $"{q.ToLowerInvariant()}|{limit}";
        if (Cache.TryGetValue(cacheKey, out var cached) && DateTime.UtcNow - cached.At < CacheTtl)
        {
            return cached.Items;
        }

        var url = $"{SearchEndpoint}?q={Uri.EscapeDataString(q)}";
        string body;
        try
        {
            using var response = await _http.GetAsync(url, ct).ConfigureAwait(false);
            if (!response.IsSuccessStatusCode)
            {
                throw new SkillMarketUnavailableException($"skills.sh 检索返回 {(int)response.StatusCode}");
            }

            body = await response.Content.ReadAsStringAsync(ct).ConfigureAwait(false);
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested)
        {
            throw new SkillMarketUnavailableException("skills.sh 检索超时");
        }
        catch (HttpRequestException ex)
        {
            throw new SkillMarketUnavailableException($"skills.sh 不可达：{ex.Message}");
        }

        var items = Parse(body, limit);
        if (Cache.Count > CacheCapacity)
        {
            Cache.Clear();
        }

        Cache[cacheKey] = (DateTime.UtcNow, items);
        return items;
    }

    /// <summary>解析检索响应；结构不符时按「不可用」处理，不抛原始 JSON 异常。</summary>
    /// <param name="body">响应体。</param>
    /// <param name="limit">最多返回条数。</param>
    internal static IReadOnlyList<SkillSearchHit> Parse(string body, int limit)
    {
        try
        {
            using var doc = JsonDocument.Parse(body);
            if (doc.RootElement.ValueKind != JsonValueKind.Object
                || !doc.RootElement.TryGetProperty("skills", out var skills)
                || skills.ValueKind != JsonValueKind.Array)
            {
                throw new SkillMarketUnavailableException("skills.sh 返回结构已变化");
            }

            var items = new List<SkillSearchHit>();
            foreach (var node in skills.EnumerateArray())
            {
                var id = ReadString(node, "id");
                var repo = ReadString(node, "source");
                var skill = ReadString(node, "skillId");
                if (string.IsNullOrWhiteSpace(id) || string.IsNullOrWhiteSpace(repo) || string.IsNullOrWhiteSpace(skill))
                {
                    continue;
                }

                var name = ReadString(node, "name") ?? skill;
                var installs = node.TryGetProperty("installs", out var installNode) && installNode.TryGetInt64(out var value) ? value : 0;
                items.Add(new SkillSearchHit(id, repo, skill, name, installs, $"https://www.skills.sh/{id}"));
                if (items.Count >= limit)
                {
                    break;
                }
            }

            return items;
        }
        catch (JsonException)
        {
            throw new SkillMarketUnavailableException("skills.sh 返回不是合法 JSON");
        }
    }

    private static string? ReadString(JsonElement node, string property)
        => node.TryGetProperty(property, out var value) && value.ValueKind == JsonValueKind.String ? value.GetString() : null;
}
