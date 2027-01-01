/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Market
*文件名：GitHubSkillClient
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：GitHub 侧取数（仓库元信息 / 目录树 / 提交 sha / 源码文本 / 仓库快照 zip）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services.Market;

/// <summary>
/// GitHub 取数客户端。
/// </summary>
/// <remarks>
/// <para>
/// 只用三个固定主机：<c>api.github.com</c>（元信息 / 目录树 / 提交）、
/// <c>raw.githubusercontent.com</c>（预览读 SKILL.md）、<c>codeload.github.com</c>（下载仓库快照 ZIP）。
/// 用户输入只参与拼路径，从不当作完整 URL 使用，避免 SSRF。
/// </para>
/// <para>
/// 匿名接口限流 60 次/小时：仓库元信息与目录树各缓存 10 分钟，一次安装约 2 次 API 调用。
/// ZIP 下载不吃 API 配额，但有 40MB 硬上限（monorepo 也够用，超限给可读报错）。
/// </para>
/// </remarks>
public sealed class GitHubSkillClient
{
    /// <summary>API 基址。</summary>
    internal const string ApiBase = "https://api.github.com";

    /// <summary>原始文本基址。</summary>
    internal const string RawBase = "https://raw.githubusercontent.com";

    /// <summary>仓库快照 ZIP 基址。</summary>
    internal const string CodeloadBase = "https://codeload.github.com";

    /// <summary>单个仓库快照 ZIP 的体积上限。</summary>
    internal const long MaxZipBytes = 40L * 1024 * 1024;

    /// <summary>API 请求超时。</summary>
    internal static readonly TimeSpan ApiTimeout = TimeSpan.FromSeconds(10);

    /// <summary>ZIP 下载超时（整仓可能几 MB，给宽一点）。</summary>
    internal static readonly TimeSpan DownloadTimeout = TimeSpan.FromSeconds(90);

    /// <summary>元信息 / 目录树缓存时长（匿名限流 60 次/小时，必须缓存）。</summary>
    internal static readonly TimeSpan MetaTtl = TimeSpan.FromMinutes(10);

    private const int CacheCapacity = 100;

    private static readonly HttpClient ApiHttp = CreateApiClient();

    private static readonly HttpClient DownloadHttp = new() { Timeout = DownloadTimeout };

    private static readonly ConcurrentDictionary<string, (DateTime At, SkillRepoInfo Value)> RepoCache = new(StringComparer.OrdinalIgnoreCase);

    private static readonly ConcurrentDictionary<string, (DateTime At, IReadOnlyList<GitHubTreeEntry> Value)> TreeCache = new(StringComparer.OrdinalIgnoreCase);

    private readonly HttpClient _api;

    private readonly HttpClient _download;

    private readonly HttpClient _raw;

    /// <summary>
    /// 构造客户端。
    /// </summary>
    /// <param name="handler">自定义消息处理器（单测注入）；留空用共享客户端。</param>
    public GitHubSkillClient(HttpMessageHandler? handler = null)
    {
        if (handler is null)
        {
            _api = ApiHttp;
            _download = DownloadHttp;
            _raw = ApiHttp;
            return;
        }

        _api = CreateApiClient(handler);
        _download = new HttpClient(handler) { Timeout = DownloadTimeout };
        _raw = _api;
    }

    /// <summary>仓库 <c>owner/repo</c> 是否合法（拼 URL 前的唯一闸门）。</summary>
    /// <param name="repo">仓库。</param>
    /// <returns>合法返回 true。</returns>
    public static bool IsValidRepo(string? repo)
        => !string.IsNullOrWhiteSpace(repo)
           && repo.Length <= 160
           && Regex.IsMatch(repo, @"^[A-Za-z0-9._-]+/[A-Za-z0-9._-]+$");

    /// <summary>分支 / 提交引用是否合法。</summary>
    /// <param name="gitRef">引用。</param>
    /// <returns>合法返回 true。</returns>
    public static bool IsValidRef(string? gitRef)
        => !string.IsNullOrWhiteSpace(gitRef)
           && gitRef.Length <= 128
           && Regex.IsMatch(gitRef, @"^[A-Za-z0-9._/-]+$")
           && !gitRef.Contains("..", StringComparison.Ordinal);

    /// <summary>仓库内相对路径是否合法。</summary>
    /// <param name="path">路径。</param>
    /// <returns>合法返回 true。</returns>
    public static bool IsValidPath(string? path)
        => !string.IsNullOrWhiteSpace(path)
           && path.Length <= 256
           && Regex.IsMatch(path, @"^[A-Za-z0-9._/-]+$")
           && !path.Contains("..", StringComparison.Ordinal)
           && !path.StartsWith('/');

    /// <summary>读仓库元信息（默认分支 / Stars / 是否归档）。</summary>
    /// <param name="repo">仓库。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>元信息。</returns>
    public async Task<SkillRepoInfo> GetRepoAsync(string repo, CancellationToken ct = default)
    {
        if (!IsValidRepo(repo))
        {
            throw new ArgumentException("仓库格式应为 owner/repo", nameof(repo));
        }

        if (RepoCache.TryGetValue(repo, out var cached) && DateTime.UtcNow - cached.At < MetaTtl)
        {
            return cached.Value;
        }

        using var doc = await GetJsonAsync($"{ApiBase}/repos/{repo}", ct).ConfigureAwait(false);
        var branch = doc.RootElement.TryGetProperty("default_branch", out var b) && b.ValueKind == JsonValueKind.String ? b.GetString() : null;
        if (string.IsNullOrWhiteSpace(branch))
        {
            throw new SkillMarketUnavailableException("仓库元信息里没有默认分支");
        }

        var stars = doc.RootElement.TryGetProperty("stargazers_count", out var s) && s.TryGetInt64(out var count) ? count : 0;
        var archived = doc.RootElement.TryGetProperty("archived", out var a) && a.ValueKind == JsonValueKind.True;
        var info = new SkillRepoInfo(repo, branch!, stars, archived);

        if (RepoCache.Count > CacheCapacity)
        {
            RepoCache.Clear();
        }

        RepoCache[repo] = (DateTime.UtcNow, info);
        return info;
    }

    /// <summary>读仓库目录树（递归）。</summary>
    /// <param name="repo">仓库。</param>
    /// <param name="gitRef">分支或提交。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>条目（路径 / 类型 / 大小）。</returns>
    public async Task<IReadOnlyList<GitHubTreeEntry>> GetTreeAsync(string repo, string gitRef, CancellationToken ct = default)
    {
        if (!IsValidRepo(repo) || !IsValidRef(gitRef))
        {
            throw new ArgumentException("仓库或引用不合法");
        }

        var cacheKey = $"{repo}@{gitRef}";
        if (TreeCache.TryGetValue(cacheKey, out var cached) && DateTime.UtcNow - cached.At < MetaTtl)
        {
            return cached.Value;
        }

        var url = $"{ApiBase}/repos/{repo}/git/trees/{Uri.EscapeDataString(gitRef)}?recursive=1";
        using var doc = await GetJsonAsync(url, ct).ConfigureAwait(false);
        if (!doc.RootElement.TryGetProperty("tree", out var tree) || tree.ValueKind != JsonValueKind.Array)
        {
            throw new SkillMarketUnavailableException("目录树响应缺 tree 字段");
        }

        var items = new List<GitHubTreeEntry>();
        foreach (var node in tree.EnumerateArray())
        {
            var path = node.TryGetProperty("path", out var p) && p.ValueKind == JsonValueKind.String ? p.GetString() : null;
            var type = node.TryGetProperty("type", out var t) && t.ValueKind == JsonValueKind.String ? t.GetString() : null;
            if (string.IsNullOrWhiteSpace(path) || string.IsNullOrWhiteSpace(type))
            {
                continue;
            }

            var size = node.TryGetProperty("size", out var s) && s.TryGetInt64(out var bytes) ? bytes : 0;
            items.Add(new GitHubTreeEntry(path!, type!, size));
        }

        if (TreeCache.Count > CacheCapacity)
        {
            TreeCache.Clear();
        }

        TreeCache[cacheKey] = (DateTime.UtcNow, items);
        return items;
    }

    /// <summary>读某路径最近一次提交的 sha（不含 path 时取分支最新提交）。</summary>
    /// <param name="repo">仓库。</param>
    /// <param name="path">仓库内路径；留空表示不限路径。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>sha；查不到返回 <c>null</c>。</returns>
    public async Task<string?> GetLatestRefAsync(string repo, string? path = null, CancellationToken ct = default)
    {
        if (!IsValidRepo(repo))
        {
            throw new ArgumentException("仓库格式应为 owner/repo", nameof(repo));
        }

        var url = $"{ApiBase}/repos/{repo}/commits?per_page=1";
        if (!string.IsNullOrWhiteSpace(path))
        {
            if (!IsValidPath(path))
            {
                throw new ArgumentException("路径不合法", nameof(path));
            }

            url += $"&path={Uri.EscapeDataString(path)}";
        }

        using var doc = await GetJsonAsync(url, ct).ConfigureAwait(false);
        if (doc.RootElement.ValueKind != JsonValueKind.Array || doc.RootElement.GetArrayLength() == 0)
        {
            return null;
        }

        var first = doc.RootElement[0];
        return first.TryGetProperty("sha", out var sha) && sha.ValueKind == JsonValueKind.String ? sha.GetString() : null;
    }

    /// <summary>读仓库内某个文本文件（预览 SKILL.md 用）。</summary>
    /// <param name="repo">仓库。</param>
    /// <param name="gitRef">分支或提交。</param>
    /// <param name="path">仓库内路径。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>文本内容；不存在返回 <c>null</c>。</returns>
    public async Task<string?> ReadTextAsync(string repo, string gitRef, string path, CancellationToken ct = default)
    {
        if (!IsValidRepo(repo) || !IsValidRef(gitRef) || !IsValidPath(path))
        {
            throw new ArgumentException("仓库 / 引用 / 路径不合法");
        }

        var url = $"{RawBase}/{repo}/{gitRef}/{path}";
        try
        {
            using var response = await _raw.GetAsync(url, ct).ConfigureAwait(false);
            if (!response.IsSuccessStatusCode)
            {
                return null;
            }

            return await response.Content.ReadAsStringAsync(ct).ConfigureAwait(false);
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested)
        {
            throw new SkillMarketUnavailableException("读取仓库文件超时");
        }
        catch (HttpRequestException ex)
        {
            throw new SkillMarketUnavailableException($"读取仓库文件失败：{ex.Message}");
        }
    }

    /// <summary>下载仓库快照 ZIP（按固定提交，保证与预览一致）。</summary>
    /// <param name="repo">仓库。</param>
    /// <param name="gitRef">分支或提交。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>ZIP 内容（内存流，不落盘）。</returns>
    public async Task<MemoryStream> DownloadZipAsync(string repo, string gitRef, CancellationToken ct = default)
    {
        if (!IsValidRepo(repo) || !IsValidRef(gitRef))
        {
            throw new ArgumentException("仓库或引用不合法");
        }

        var url = $"{CodeloadBase}/{repo}/zip/{gitRef}";
        try
        {
            using var response = await _download.GetAsync(url, HttpCompletionOption.ResponseHeadersRead, ct).ConfigureAwait(false);
            if (response.StatusCode is HttpStatusCode.NotFound)
            {
                throw new SkillMarketNotFoundException($"仓库快照不存在：{repo}@{gitRef}");
            }

            if (!response.IsSuccessStatusCode)
            {
                throw new SkillMarketUnavailableException($"下载仓库快照失败：{(int)response.StatusCode}");
            }

            var declared = response.Content.Headers.ContentLength;
            if (declared is > MaxZipBytes)
            {
                throw new SkillMarketLimitException($"仓库快照 {declared / 1024 / 1024}MB，超过上限 {MaxZipBytes / 1024 / 1024}MB");
            }

            await using var source = await response.Content.ReadAsStreamAsync(ct).ConfigureAwait(false);
            var buffer = new MemoryStream();
            var chunk = new byte[81920];
            int read;
            while ((read = await source.ReadAsync(chunk, ct).ConfigureAwait(false)) > 0)
            {
                if (buffer.Length + read > MaxZipBytes)
                {
                    throw new SkillMarketLimitException($"仓库快照超过上限 {MaxZipBytes / 1024 / 1024}MB");
                }

                buffer.Write(chunk, 0, read);
            }

            buffer.Position = 0;
            return buffer;
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested)
        {
            throw new SkillMarketUnavailableException("下载仓库快照超时");
        }
        catch (HttpRequestException ex)
        {
            throw new SkillMarketUnavailableException($"下载仓库快照失败：{ex.Message}");
        }
    }

    private static HttpClient CreateApiClient(HttpMessageHandler? handler = null)
    {
        var client = handler is null ? new HttpClient() : new HttpClient(handler);
        client.Timeout = ApiTimeout;
        client.DefaultRequestHeaders.UserAgent.ParseAdd("LubanAgent-WebHost");
        client.DefaultRequestHeaders.Accept.ParseAdd("application/vnd.github+json");
        return client;
    }

    /// <summary>发 API 请求并解析 JSON，把状态码翻成可操作异常。</summary>
    private async Task<JsonDocument> GetJsonAsync(string url, CancellationToken ct)
    {
        try
        {
            using var response = await _api.GetAsync(url, ct).ConfigureAwait(false);
            if (response.StatusCode is HttpStatusCode.NotFound)
            {
                throw new SkillMarketNotFoundException("仓库或路径不存在");
            }

            if (response.StatusCode is HttpStatusCode.Forbidden or HttpStatusCode.TooManyRequests)
            {
                var remaining = response.Headers.TryGetValues("X-RateLimit-Remaining", out var values) ? values.FirstOrDefault() : null;
                throw new SkillMarketUnavailableException(
                    remaining == "0" ? "GitHub 接口限流（匿名 60 次/小时），请稍后重试" : "GitHub 拒绝访问（403）");
            }

            if (!response.IsSuccessStatusCode)
            {
                throw new SkillMarketUnavailableException($"GitHub 接口返回 {(int)response.StatusCode}");
            }

            var body = await response.Content.ReadAsStringAsync(ct).ConfigureAwait(false);
            return JsonDocument.Parse(body);
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested)
        {
            throw new SkillMarketUnavailableException("GitHub 接口超时");
        }
        catch (HttpRequestException ex)
        {
            throw new SkillMarketUnavailableException($"GitHub 不可达：{ex.Message}");
        }
        catch (JsonException)
        {
            throw new SkillMarketUnavailableException("GitHub 接口返回不是合法 JSON");
        }
    }
}
