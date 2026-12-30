/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Market
*文件名：McpRegistryClient
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：官方 MCP Registry 检索客户端（服务端出站，浏览器不直连）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services.Market;

using System.Collections.Concurrent;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;

/// <summary>
/// 官方 MCP Registry 检索客户端。
/// </summary>
/// <remarks>
/// <para>
/// 只打一个公开接口：<c>GET https://registry.modelcontextprotocol.io/v0/servers</c>，参数
/// <c>version=latest&amp;limit={n}[&amp;search={q}][&amp;cursor={c}]</c>，返回
/// <c>{ servers:[{ server, _meta }], metadata:{ nextCursor } }</c>。
/// </para>
/// <para>
/// mcpservers.org 在前端只作「外链逛逛」入口：整站挂在 Cloudflare 挑战后面，服务端抓不到，也不当数据源。
/// 结果缓存 10 分钟（分页游标是稳定的，翻回来不该再打上游）；任何失败都归一成
/// <see cref="McpMarketUnavailableException"/>，由控制器映射成 503。
/// </para>
/// </remarks>
public sealed class McpRegistryClient
{
    /// <summary>检索接口。</summary>
    internal const string SearchEndpoint = "https://registry.modelcontextprotocol.io/v0/servers";

    /// <summary>默认每页条数（抽屉一屏能读完，也贴近注册表默认值）。</summary>
    internal const int DefaultLimit = 30;

    /// <summary>每页上限，超过按上限截。</summary>
    internal const int MaxLimit = 50;

    /// <summary>请求超时：交互路径，宁可报不可用也不要卡住抽屉。</summary>
    internal static readonly TimeSpan RequestTimeout = TimeSpan.FromSeconds(6);

    /// <summary>结果缓存时长。</summary>
    internal static readonly TimeSpan CacheTtl = TimeSpan.FromMinutes(10);

    /// <summary>对外统一文案（控制器原样透出）。</summary>
    internal const string UnavailableMessage = "MCP 市场暂不可用";

    /// <summary>结果缓存上限，超出直接清空（检索结果是短命数据，不值得精细淘汰）。</summary>
    private const int CacheCapacity = 200;

    private static readonly HttpClient Shared = CreateSharedClient();

    private static readonly ConcurrentDictionary<string, (DateTime At, McpMarketPage Page)> Cache = new(StringComparer.Ordinal);

    private readonly HttpClient _http;

    /// <summary>
    /// 构造客户端。
    /// </summary>
    /// <param name="handler">自定义消息处理器（单测注入）；留空用共享客户端。</param>
    public McpRegistryClient(HttpMessageHandler? handler = null)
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
    /// 检索注册表。
    /// </summary>
    /// <param name="query">检索词，空表示浏览全量列表。</param>
    /// <param name="limit">每页条数，归一为 1..50（小于 1 回落 30）。</param>
    /// <param name="cursor">上一页给的游标，空表示第一页。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>去重后的一页；失败抛 <see cref="McpMarketUnavailableException"/>。</returns>
    public async Task<McpMarketPage> SearchAsync(string? query, int limit, string? cursor, CancellationToken ct = default)
    {
        var q = (query ?? "").Trim();
        var size = NormalizeLimit(limit);
        var pageCursor = string.IsNullOrWhiteSpace(cursor) ? null : cursor.Trim();
        var cacheKey = $"{q.ToLowerInvariant()}|{size}|{pageCursor}";
        if (Cache.TryGetValue(cacheKey, out var cached) && DateTime.UtcNow - cached.At < CacheTtl)
        {
            return cached.Page;
        }

        var url = BuildUrl(q, size, pageCursor);
        string body;
        try
        {
            using var response = await _http.GetAsync(url, ct).ConfigureAwait(false);
            if (!response.IsSuccessStatusCode)
            {
                throw new McpMarketUnavailableException(UnavailableMessage);
            }

            body = await response.Content.ReadAsStringAsync(ct).ConfigureAwait(false);
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested)
        {
            throw new McpMarketUnavailableException(UnavailableMessage);
        }
        catch (HttpRequestException)
        {
            throw new McpMarketUnavailableException(UnavailableMessage);
        }

        var page = ParsePage(body);
        if (Cache.Count > CacheCapacity)
        {
            Cache.Clear();
        }

        Cache[cacheKey] = (DateTime.UtcNow, page);
        return page;
    }

    /// <summary>
    /// 解析响应；HTML 错误页 / 空 body / 非对象结构一律按不可用处理，不当空列表。
    /// </summary>
    /// <param name="body">响应体。</param>
    internal static McpMarketPage ParsePage(string body)
    {
        try
        {
            if (JsonNode.Parse(body) is not JsonObject root)
            {
                throw new McpMarketUnavailableException(UnavailableMessage);
            }

            return McpRegistryMapper.MapPage(root);
        }
        catch (JsonException)
        {
            throw new McpMarketUnavailableException(UnavailableMessage);
        }
    }

    /// <summary>
    /// 拼检索地址（版本固定取最新，避免同一条目多版本重复占据一页）。
    /// </summary>
    /// <param name="q">已 Trim 的检索词。</param>
    /// <param name="limit">已归一的每页条数。</param>
    /// <param name="cursor">已 Trim 的游标。</param>
    internal static string BuildUrl(string q, int limit, string? cursor)
    {
        var builder = new StringBuilder(SearchEndpoint)
            .Append("?version=latest&limit=")
            .Append(limit);
        if (q.Length > 0)
        {
            builder.Append("&search=").Append(Uri.EscapeDataString(q));
        }

        if (!string.IsNullOrEmpty(cursor))
        {
            builder.Append("&cursor=").Append(Uri.EscapeDataString(cursor));
        }

        return builder.ToString();
    }

    private static int NormalizeLimit(int limit) => limit switch
    {
        < 1 => DefaultLimit,
        > MaxLimit => MaxLimit,
        _ => limit
    };

    private static HttpClient CreateSharedClient()
    {
        var client = new HttpClient { Timeout = RequestTimeout };
        client.DefaultRequestHeaders.UserAgent.ParseAdd("LubanAgent-WebHost");
        return client;
    }
}
