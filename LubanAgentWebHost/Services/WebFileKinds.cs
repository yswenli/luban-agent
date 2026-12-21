/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebFileKinds
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/16
*描述：工作区文件预览的类型判定与体积上限（纯逻辑，便于单测）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>文件预览的处置方式。</summary>
public enum WebFilePreviewKind
{
    /// <summary>不支持预览：未知格式或超出体积上限。</summary>
    Unsupported,

    /// <summary>按纯文本回传。</summary>
    Text,

    /// <summary>按图片回传。</summary>
    Image,

    /// <summary>按视频流回传。</summary>
    Video,

    /// <summary>按音频流回传。</summary>
    Audio
}

/// <summary>
/// 哪些工作区文件允许回传浏览器。
/// </summary>
/// <remarks>
/// <para>
/// 只认文本、常见位图与浏览器原生音视频：会话里点击一个路径不等于授权宿主把任意文件交给浏览器。
/// 扩展名白名单未命中的文件（无扩展名 dotfile、<c>.lock</c> 等）再由 <see cref="SniffTextAsync"/>
/// 做内容嗅探：前 <see cref="SniffBytes"/> 字节无 NUL 即按文本渲染；含 NUL 的二进制、可执行文件、
/// 压缩包等仍回「不支持预览」。
/// </para>
/// <para>
/// <c>.svg</c> 归入文本而不是图片：同源直出 SVG 会让其中的脚本以本页权限执行，
/// 而页面持有宿主访问凭据；按源码文本展示没有这个风险。
/// </para>
/// </remarks>
public static class WebFileKinds
{
    /// <summary>文本类单文件上限（字节）。</summary>
    public const int MaxTextBytes = 2 * 1024 * 1024;

    /// <summary>图片类单文件上限（字节）。</summary>
    public const int MaxImageBytes = 10 * 1024 * 1024;

    /// <summary>音频类单文件上限（字节）。</summary>
    public const int MaxAudioBytes = 50 * 1024 * 1024;

    /// <summary>视频类单文件上限（字节）。</summary>
    /// <remarks>音视频走流式回传，不读进内存；上限只兜住「误点一个十几 G 的录制文件」这类情况。</remarks>
    public const int MaxVideoBytes = 200 * 1024 * 1024;

    /// <summary>按文本回传的内容类型。</summary>
    public const string TextContentType = "text/plain; charset=utf-8";

    /// <summary>内容嗅探读取的文件头字节数：前几 KB 不含 NUL 即按文本处理。</summary>
    public const int SniffBytes = 4 * 1024;

    /// <summary>文本类扩展名。</summary>
    private static readonly HashSet<string> TextExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".txt", ".log", ".md", ".markdown", ".rst", ".adoc",
        ".json", ".jsonc", ".xml", ".yaml", ".yml", ".toml", ".ini", ".conf", ".cfg", ".properties",
        ".csv", ".tsv", ".http", ".rest", ".graphql", ".proto", ".svg",
        ".cs", ".csproj", ".sln", ".slnx", ".props", ".targets", ".cshtml", ".razor", ".vb", ".fs", ".fsproj",
        ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".css", ".scss", ".less", ".html", ".htm",
        ".vue", ".svelte", ".axaml", ".xaml",
        ".ps1", ".psm1", ".sh", ".bash", ".bat", ".cmd", ".sql",
        ".py", ".java", ".kt", ".kts", ".go", ".rs", ".c", ".h", ".cpp", ".hpp", ".cc",
        ".m", ".swift", ".dart", ".rb", ".php", ".lua", ".r", ".pl", ".scala", ".gradle",
        ".gitignore", ".gitattributes", ".editorconfig", ".env",
    };

    /// <summary>无扩展名但确定是文本的文件名（点开头的文件已由扩展名分支覆盖）。</summary>
    private static readonly HashSet<string> TextFileNames = new(StringComparer.OrdinalIgnoreCase)
    {
        "dockerfile", "makefile", "license", "readme", "changelog", "notice", "authors",
        "gemfile", "rakefile", "procfile"
    };

    /// <summary>图片扩展名 → 内容类型。</summary>
    private static readonly Dictionary<string, string> ImageContentTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        [".png"] = "image/png",
        [".jpg"] = "image/jpeg",
        [".jpeg"] = "image/jpeg",
        [".gif"] = "image/gif",
        [".webp"] = "image/webp",
        [".bmp"] = "image/bmp",
        [".ico"] = "image/x-icon",
    };

    /// <summary>视频扩展名 → 内容类型。</summary>
    /// <remarks>
    /// 只列浏览器原生能放的封装：<c>.mkv</c>、<c>.avi</c>、<c>.wmv</c> 各浏览器支持差异太大，
    /// 归入「不支持预览」比回一个放不出来的流更好排查。
    /// </remarks>
    private static readonly Dictionary<string, string> VideoContentTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        [".mp4"] = "video/mp4",
        [".m4v"] = "video/mp4",
        [".webm"] = "video/webm",
        [".ogv"] = "video/ogg",
        [".mov"] = "video/quicktime",
    };

    /// <summary>音频扩展名 → 内容类型。</summary>
    private static readonly Dictionary<string, string> AudioContentTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        [".mp3"] = "audio/mpeg",
        [".wav"] = "audio/wav",
        [".ogg"] = "audio/ogg",
        [".oga"] = "audio/ogg",
        [".opus"] = "audio/ogg",
        [".m4a"] = "audio/mp4",
        [".aac"] = "audio/aac",
        [".flac"] = "audio/flac",
    };

    /// <summary>
    /// 判定文件预览方式。
    /// </summary>
    /// <param name="path">文件名或相对路径。</param>
    /// <param name="contentType">命中时回传的内容类型；不支持时为空串。</param>
    /// <returns>处置方式。</returns>
    public static WebFilePreviewKind Classify(string? path, out string contentType)
    {
        contentType = string.Empty;
        if (string.IsNullOrWhiteSpace(path)) return WebFilePreviewKind.Unsupported;

        var name = Path.GetFileName(path.Trim());
        if (name.Length == 0) return WebFilePreviewKind.Unsupported;

        if (TextFileNames.Contains(name))
        {
            contentType = TextContentType;
            return WebFilePreviewKind.Text;
        }

        var extension = Path.GetExtension(name);
        if (extension.Length == 0) return WebFilePreviewKind.Unsupported;

        if (TextExtensions.Contains(extension))
        {
            contentType = TextContentType;
            return WebFilePreviewKind.Text;
        }

        if (ImageContentTypes.TryGetValue(extension, out var imageContentType))
        {
            contentType = imageContentType;
            return WebFilePreviewKind.Image;
        }

        if (VideoContentTypes.TryGetValue(extension, out var videoContentType))
        {
            contentType = videoContentType;
            return WebFilePreviewKind.Video;
        }

        if (AudioContentTypes.TryGetValue(extension, out var audioContentType))
        {
            contentType = audioContentType;
            return WebFilePreviewKind.Audio;
        }

        return WebFilePreviewKind.Unsupported;
    }

    /// <summary>
    /// 内容嗅探的纯判定：文件头不含 NUL 字节即视为文本。
    /// </summary>
    /// <param name="head">文件头部字节（建议前 <see cref="SniffBytes"/> 字节）。</param>
    /// <returns>可按文本预览返回 true；含 NUL 的二进制特征返回 false。</returns>
    /// <remarks>
    /// 扩展名白名单漏掉的无扩展名 dotfile（<c>.python-version</c>、<c>.sdkmanrc</c>、<c>Jenkinsfile</c>）
    /// 与未知扩展名（<c>.lock</c>）由 <see cref="SniffTextAsync"/> 读头后走这里兜底。
    /// UTF-16 文本的 ASCII 字符每两字节带一个 NUL，但开头有 BOM（<c>FF FE</c>/<c>FE FF</c>），
    /// 先按 BOM 直接判文本，避免把 UTF-16 源码误杀成二进制；空文件按空文本放行。
    /// </remarks>
    public static bool LooksLikeText(ReadOnlySpan<byte> head)
    {
        if (head.Length == 0) return true;

        if (head.Length >= 2)
        {
            // UTF-16 LE/BE BOM：后续字节即使含 NUL 也属于正常文本编码
            if (head[0] == 0xFF && head[1] == 0xFE) return true;
            if (head[0] == 0xFE && head[1] == 0xFF) return true;
        }

        for (var i = 0; i < head.Length; i++)
        {
            if (head[i] == 0) return false;
        }

        return true;
    }

    /// <summary>
    /// 读文件头做内容嗅探；文件被占用、无权限或读取失败时按非文本处理，
    /// 完整读取阶段（<see cref="WebFileService.ReadAsync"/> 的文本读取）会再报具体错误。
    /// </summary>
    /// <param name="fullPath">文件绝对路径。</param>
    /// <returns>头部无 NUL（或带 UTF-16 BOM）返回 true。</returns>
    public static async Task<bool> SniffTextAsync(string fullPath)
    {
        try
        {
            await using var stream = new FileStream(fullPath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite);
            var buffer = new byte[SniffBytes];
            var read = await stream.ReadAsync(buffer).ConfigureAwait(false);
            return LooksLikeText(buffer.AsSpan(0, read));
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or NotSupportedException)
        {
            return false;
        }
    }

    /// <summary>
    /// 在线编辑链路的文本判定：扩展名命中文本直接放行；未知扩展名再做内容嗅探；
    /// 图片、音视频等非文本类型不可编辑。
    /// </summary>
    /// <param name="fullPath">文件绝对路径。</param>
    /// <returns>可按文本读取/保存返回 true。</returns>
    public static async Task<bool> IsEditableTextAsync(string fullPath)
    {
        var kind = Classify(fullPath, out _);
        if (kind == WebFilePreviewKind.Text) return true;
        if (kind != WebFilePreviewKind.Unsupported) return false;
        return await SniffTextAsync(fullPath).ConfigureAwait(false);
    }

    /// <summary>
    /// 该类型允许的最大字节数。
    /// </summary>
    /// <param name="kind">处置方式。</param>
    /// <returns>上限；不支持的类型为 0。</returns>
    public static long LimitOf(WebFilePreviewKind kind) => kind switch
    {
        WebFilePreviewKind.Text => MaxTextBytes,
        WebFilePreviewKind.Image => MaxImageBytes,
        WebFilePreviewKind.Audio => MaxAudioBytes,
        WebFilePreviewKind.Video => MaxVideoBytes,
        _ => 0
    };
}