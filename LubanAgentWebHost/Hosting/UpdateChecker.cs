/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Hosting
*文件名：UpdateChecker
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/10
*描述：从 GitHub Release 读最新版本，供浏览器端「关于」弹窗提示升级
*
*****************************************************************************/

using System.Text.Json;

namespace LubanAgentWebHost.Hosting;

/// <summary>
/// 最新版本检查：读 GitHub 的 <c>releases/latest</c>，与当前宿主版本比较。
/// </summary>
/// <remarks>
/// 只在用户打开「关于」弹窗时被调用，因此：
/// <list type="bullet">
/// <item>结果按成功 30 分钟 / 失败 5 分钟缓存，反复开关弹窗不会反复打 GitHub（匿名接口限流 60 次/小时）。</item>
/// <item>超时只给 4 秒；离网、被墙、限流都按「查不到」处理，不弹错误、不影响弹窗其余内容。</item>
/// <item>只在服务端请求：浏览器直连 <c>api.github.com</c> 会受 CORS 与网络环境影响，且本地实例可能只是内网可访问。</item>
/// </list>
/// </remarks>
internal static class UpdateChecker
{
    /// <summary>仓库最新 Release 接口。</summary>
    private const string LatestReleaseApi = "https://api.github.com/repos/yswenli/luban-agent/releases/latest";

    /// <summary>查不到时给出的兜底地址：Releases 列表页，用户仍能自己找。</summary>
    private const string ReleasesPage = "https://github.com/yswenli/luban-agent/releases";

    /// <summary>成功结果缓存时长。</summary>
    private static readonly TimeSpan SuccessTtl = TimeSpan.FromMinutes(30);

    /// <summary>失败结果缓存时长：短一些，网络恢复后能较快重新探测。</summary>
    private static readonly TimeSpan FailureTtl = TimeSpan.FromMinutes(5);

    /// <summary>单次探测的等待上限：弹窗是交互路径，宁可查不到也不要卡住。</summary>
    private static readonly TimeSpan RequestTimeout = TimeSpan.FromSeconds(4);

    /// <summary>共享的 HTTP 客户端（<see cref="HttpClient"/> 应复用，避免每次请求新建连接池）。</summary>
    private static readonly HttpClient Http = new() { Timeout = RequestTimeout };

    /// <summary>缓存互斥：并发打开弹窗时只让一个请求打到 GitHub。</summary>
    private static readonly SemaphoreSlim Gate = new(1, 1);

    private static UpdateCheckDto? _cached;
    private static DateTime _cachedAtUtc = DateTime.MinValue;
    private static TimeSpan _cachedTtl = TimeSpan.Zero;

    /// <summary>
    /// 取最新版本信息；任何失败都退化成「没有新版本」，调用方无需处理异常。
    /// </summary>
    /// <returns>当前版本、最新版本、下载地址与是否有更新。</returns>
    public static async Task<UpdateCheckDto> CheckAsync()
    {
        var current = HostRuntimeInfo.HostVersion;
        if (TryReadCache(current) is { } cached)
        {
            return cached;
        }

        await Gate.WaitAsync().ConfigureAwait(false);
        try
        {
            // 排队等锁期间可能已有请求填好缓存
            if (TryReadCache(current) is { } filled)
            {
                return filled;
            }

            var (result, ttl) = await FetchAsync(current).ConfigureAwait(false);
            _cached = result;
            _cachedAtUtc = DateTime.UtcNow;
            _cachedTtl = ttl;
            return result;
        }
        finally
        {
            Gate.Release();
        }
    }

    /// <summary>命中缓存时返回结果；版本变了（进程内不会变）或已过期则返回 <c>null</c>。</summary>
    /// <param name="current">当前宿主版本。</param>
    /// <returns>缓存结果或 <c>null</c>。</returns>
    private static UpdateCheckDto? TryReadCache(string current)
    {
        var cached = _cached;
        if (cached is null || cached.Current != current)
        {
            return null;
        }

        return DateTime.UtcNow - _cachedAtUtc < _cachedTtl ? cached : null;
    }

    /// <summary>请求 GitHub 并解析；失败按「查不到」返回，同时给出较短的缓存时长。</summary>
    /// <param name="current">当前宿主版本。</param>
    /// <returns>结果与应采用的缓存时长。</returns>
    private static async Task<(UpdateCheckDto Dto, TimeSpan Ttl)> FetchAsync(string current)
    {
        try
        {
            using var request = new HttpRequestMessage(HttpMethod.Get, LatestReleaseApi);
            // GitHub 要求带 User-Agent；Accept 固定版本头，避免将来默认版本变化导致字段差异
            request.Headers.UserAgent.ParseAdd("LubanAgentWebHost");
            request.Headers.Accept.ParseAdd("application/vnd.github+json");

            using var response = await Http.SendAsync(request, HttpCompletionOption.ResponseHeadersRead).ConfigureAwait(false);
            if (!response.IsSuccessStatusCode)
            {
                return (NoUpdate(current), FailureTtl);
            }

            await using var stream = await response.Content.ReadAsStreamAsync().ConfigureAwait(false);
            using var document = await JsonDocument.ParseAsync(stream).ConfigureAwait(false);
            var root = document.RootElement;

            var latest = Normalize(root.TryGetProperty("tag_name", out var tag) ? tag.GetString() : null);
            var url = root.TryGetProperty("html_url", out var link) ? link.GetString() : null;
            if (latest is null)
            {
                return (NoUpdate(current), FailureTtl);
            }

            return (new UpdateCheckDto(
                current,
                latest,
                string.IsNullOrWhiteSpace(url) ? ReleasesPage : url!,
                IsNewer(latest, current)), SuccessTtl);
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException or JsonException or IOException or NotSupportedException)
        {
            // 离网、DNS 失败、超时、代理拦截、响应不是 JSON：都当作查不到
            return (NoUpdate(current), FailureTtl);
        }
    }

    /// <summary>「没有新版本」的结果：最新版本留空，前端不显示升级提示。</summary>
    /// <param name="current">当前宿主版本。</param>
    /// <returns>结果。</returns>
    private static UpdateCheckDto NoUpdate(string current) => new(current, null, ReleasesPage, false);

    /// <summary>把 tag 归一化成纯版本号：去掉前缀 <c>v</c>、预发布后缀与构建元数据。</summary>
    /// <param name="tag">形如 <c>v3.26.12.101</c> 的标签。</param>
    /// <returns>版本号；无法识别时返回 <c>null</c>。</returns>
    private static string? Normalize(string? tag)
    {
        if (string.IsNullOrWhiteSpace(tag))
        {
            return null;
        }

        var value = tag.Trim();
        if (value.StartsWith('v') || value.StartsWith('V'))
        {
            value = value[1..];
        }

        var cut = value.IndexOfAny(['-', '+']);
        if (cut >= 0)
        {
            value = value[..cut];
        }

        return Version.TryParse(value, out _) ? value : null;
    }

    /// <summary>比较版本：任一侧解析失败都按「没有更新」处理，避免误报。</summary>
    /// <param name="latest">最新版本。</param>
    /// <param name="current">当前版本。</param>
    /// <returns>最新版本更高时为 <c>true</c>。</returns>
    private static bool IsNewer(string latest, string current) =>
        Version.TryParse(latest, out var newer)
        && Version.TryParse(current, out var older)
        && newer > older;
}
