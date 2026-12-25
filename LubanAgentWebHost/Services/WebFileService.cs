/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebFileService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/16
*描述：按工作区根目录直出文件原文（会话里点相对链接即看内容）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 工作区文件读取业务。
/// </summary>
/// <remarks>
/// <para>
/// 教育与问答输出里常有 <c>[overview.md](overview.md)</c> 这类相对链接，浏览器按页面地址解析会落到
/// 站点静态根，必然 404。前端把这类链接改写到本接口，由宿主按工作区根目录（含 <c>wiki/</c> 回落）读原文。
/// </para>
/// <para>
/// 只回传工作区内已存在、且经 <see cref="WebFileKinds"/> 判定为文本、图片或音视频的文件：路径越界必须在这里拦住
/// （见 <see cref="WebFilePath"/>），未知格式与超限文件一律回「不支持预览」，不把任意本机文件交给浏览器。
/// </para>
/// </remarks>
public static class WebFileService
{
    /// <summary>提示页的响应类型。</summary>
    private const string HtmlContentType = "text/html; charset=utf-8";

    /// <summary>下载响应的类型：浏览器按二进制处理，不会尝试内联渲染。</summary>
    private const string DownloadContentType = "application/octet-stream";

    /// <summary>单个目录一次最多回传的条目数（超出部分由前端提示改用筛选或显示忽略项）。</summary>
    public const int MaxEntriesPerDirectory = 2000;

    /// <summary>递归列举单页默认条数（输入框 `@ 文件` 候选分页）。</summary>
    public const int RecursiveDefaultLimit = 30;

    /// <summary>递归列举单页条数上限，避免一次返回过量条目。</summary>
    public const int RecursiveMaxLimit = 100;

    /// <summary>递归列举最多访问的目录与文件数（含目录项本身），与文件搜索同一道硬上限。</summary>
    private const int RecursiveMaxVisited = 1_000_000;

    /// <summary>
    /// 读取工作区内文件原文。
    /// </summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="path">会话里链接的相对路径。</param>
    /// <returns>纯文本内容，或可用于浏览器直接展示的提示页。</returns>
    public static Task<ActionResult> ReadAsync(string? workspaceId, string? path) => WebApi.RunGuardedAsync(async () =>
    {
        var requestPath = path?.Trim();
        if (string.IsNullOrWhiteSpace(requestPath))
        {
            return MessagePage(400, "缺少文件路径", "链接里没有可读取的文件路径。");
        }

        if (string.IsNullOrWhiteSpace(workspaceId))
        {
            return MessagePage(400, "缺少工作区", "链接里没有工作区标识，无法定位文件所在项目。");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var workspace = await scope.GetRequiredService<IWorkspaceManager>()
            .GetWorkspaceAsync(workspaceId.Trim())
            .ConfigureAwait(false);

        if (string.IsNullOrWhiteSpace(workspace?.RootPath))
        {
            return MessagePage(404, "未找到工作区", "该链接所属的工作区不存在或已被删除，无法读取文件。");
        }

        if (!WebFilePath.TryResolve(workspace.RootPath, requestPath, out var fullPath))
        {
            return MessagePage(
                404,
                "文件不存在",
                $"工作区「{workspace.Name}」中找不到 {requestPath}；若该文件已被移动或删除，请在会话里重新确认路径。");
        }

        if (WorkspaceRootsStore.IsDeniedPath(fullPath, WebApi.UserId))
        {
            return MessagePage(403, "无法访问", "该路径属于宿主私有数据。");
        }

        var kind = WebFileKinds.Classify(fullPath, out var contentType);
        if (kind == WebFilePreviewKind.Unsupported)
        {
            // 扩展名白名单未命中：用内容嗅探兜底（前几 KB 无 NUL 即按文本），
            // 让 .python-version / Jenkinsfile / uv.lock / .sdkmanrc 这类纯文本配置也能页内预览
            if (await WebFileKinds.SniffTextAsync(fullPath).ConfigureAwait(false))
            {
                kind = WebFilePreviewKind.Text;
                contentType = WebFileKinds.TextContentType;
            }
            else
            {
                return MessagePage(
                    415,
                    "不支持预览",
                    $"{requestPath} 不是可预览的文本、图片或音视频格式；请在本地打开该文件。");
            }
        }

        try
        {
            var length = new FileInfo(fullPath).Length;
            var limit = WebFileKinds.LimitOf(kind);
            if (length > limit)
            {
                return MessagePage(
                    413,
                    "不支持预览",
                    $"{requestPath} 的体积为 {length / (1024.0 * 1024.0):0.##} MB，超过 {limit / (1024 * 1024)} MB 上限；"
                    + "请在本地打开该文件。");
            }

            if (kind == WebFilePreviewKind.Image)
            {
                var bytes = await File.ReadAllBytesAsync(fullPath).ConfigureAwait(false);
                return new FileResult(new MemoryStream(bytes), contentType, HttpStatusCode.OK);
            }

            if (kind is WebFilePreviewKind.Video or WebFilePreviewKind.Audio)
            {
                // 音视频可能是上百 MB：交给 BigDataResult 流式写出，不能整段读进内存。
                // BigDataResult 会解析单区间 Range（206/416 + Accept-Ranges），进度条可拖动；
                // 前提是流可定位，FileStream 满足；流由框架负责关闭（leaveOpen 默认 false）。
                var stream = new FileStream(fullPath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite);
                return new BigDataResult(stream, contentType, HttpStatusCode.OK);
            }

            var text = await ReadTextAsync(fullPath).ConfigureAwait(false);
            if (text is null)
            {
                return MessagePage(415, "不支持预览", $"{requestPath} 看起来是二进制文件，无法在浏览器中预览。");
            }

            // 会话过程中文件会被改写；ContentResult 由 SAEA 统一带 Cache-Control: no-cache，重新打开即取新内容
            return new ContentResult(text, Encoding.UTF8, WebFileKinds.TextContentType);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or NotSupportedException)
        {
            // 文件被独占、权限不足或读取中途被删除：动作层兜底会回 JSON 壳，浏览器新标签里看不懂
            AgentWebRuntime.Log($"工作区文件预览失败：{fullPath}：{ex}");
            return MessagePage(
                500,
                "无法读取文件",
                $"{requestPath} 读取失败：可能被其他程序占用或权限不足，请在本地打开该文件。");
        }
    });

    /// <summary>
    /// 下载工作区内的文件。
    /// </summary>
    /// <remarks>
    /// 与 <see cref="ReadAsync"/> 共用同一套路径边界校验（见 <see cref="WebFilePath"/>），但**不套预览白名单与体积上限**：
    /// 预览只放行文本、图片、音视频，下载要能取回 <c>.jar</c>、<c>.zip</c> 这类任意文件。
    /// 传输按流式交给 <see cref="BigDataResult"/>，不把大文件整段读进内存。
    /// </remarks>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="path">相对工作区根的文件路径。</param>
    /// <returns>二进制流；路径越界或文件不存在时回提示页。</returns>
    public static Task<ActionResult> DownloadAsync(string? workspaceId, string? path) => WebApi.RunGuardedAsync(async () =>
    {
        var requestPath = path?.Trim();
        if (string.IsNullOrWhiteSpace(requestPath))
        {
            return MessagePage(400, "缺少文件路径", "下载链接里没有可读取的文件路径。");
        }

        if (string.IsNullOrWhiteSpace(workspaceId))
        {
            return MessagePage(400, "缺少工作区", "下载链接里没有工作区标识，无法定位文件所在项目。");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var workspace = await scope.GetRequiredService<IWorkspaceManager>()
            .GetWorkspaceAsync(workspaceId.Trim())
            .ConfigureAwait(false);

        if (string.IsNullOrWhiteSpace(workspace?.RootPath))
        {
            return MessagePage(404, "未找到工作区", "该文件所属的工作区不存在或已被删除，无法下载。");
        }

        if (!WebFilePath.TryResolve(workspace.RootPath, requestPath, out var fullPath) || Directory.Exists(fullPath))
        {
            return MessagePage(
                404,
                "文件不存在",
                $"工作区「{workspace.Name}」中找不到 {requestPath}；若该文件已被移动或删除，请重新确认路径。");
        }

        if (WorkspaceRootsStore.IsDeniedPath(fullPath, WebApi.UserId))
        {
            return MessagePage(403, "无法访问", "该路径属于宿主私有数据。");
        }

        try
        {
            // FileShare.ReadWrite：工作区里的文件常被编辑器或脚本同时占用，下载不应因此失败
            var stream = new FileStream(fullPath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite);
            return new BigDataResult(stream, DownloadContentType, HttpStatusCode.OK);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or NotSupportedException)
        {
            AgentWebRuntime.Log($"工作区文件下载失败：{fullPath}：{ex}");
            return MessagePage(500, "无法读取文件", $"{requestPath} 读取失败：可能被其他程序占用或权限不足。");
        }
    });

    /// <summary>
    /// 列举工作区内某个目录的直接子项（不递归）。
    /// </summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="path">相对工作区根的目录路径；空白表示工作区根。</param>
    /// <param name="showIgnored">是否包含 <see cref="WebFileIgnore"/> 默认跳过的目录；<c>1</c>/<c>true</c> 为包含。</param>
    /// <returns>子目录与文件清单（相对路径、类型、大小、修改时间），超出单目录上限时带 <c>truncated</c>。</returns>
    public static Task<ActionResult> ListAsync(string? workspaceId, string? path, string? showIgnored = null) => WebApi.RunGuardedAsync(async () =>
    {
        if (string.IsNullOrWhiteSpace(workspaceId))
        {
            return WebApi.FailJson(400, "workspaceId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var workspace = await scope.GetRequiredService<IWorkspaceManager>()
            .GetWorkspaceAsync(workspaceId.Trim())
            .ConfigureAwait(false);

        if (string.IsNullOrWhiteSpace(workspace?.RootPath))
        {
            return WebApi.FailJson(404, "未找到工作区");
        }

        var requested = path?.Trim() ?? string.Empty;
        if (!WebFilePath.TryResolveDirectory(workspace.RootPath, requested, out var directory))
        {
            return WebApi.FailJson(404, string.IsNullOrEmpty(requested) ? WebApi.L("err.workspace.rootMissing") : WebApi.L("err.dir.notInWorkspace"));
        }

        if (WorkspaceRootsStore.IsDeniedPath(directory, WebApi.UserId))
        {
            return WebApi.FailJson(403, "该目录属于宿主私有数据");
        }

        try
        {
            var includeIgnored = string.Equals(showIgnored, "1", StringComparison.Ordinal)
                || string.Equals(showIgnored, "true", StringComparison.OrdinalIgnoreCase);

            var items = new DirectoryInfo(directory)
                .EnumerateFileSystemInfos()
                .Where(info => !EscapesWorkspace(directory, info))
                .Where(info => includeIgnored || !WebFileIgnore.IsIgnored(info.Name, info is DirectoryInfo))
                .OrderByDescending(info => info is DirectoryInfo)
                .ThenBy(info => info.Name, StringComparer.OrdinalIgnoreCase)
                .Take(MaxEntriesPerDirectory + 1)
                .Select(info =>
                {
                    var isDirectory = info is DirectoryInfo;
                    var size = info is FileInfo file ? file.Length : (long?)null;
                    return new
                    {
                        name = info.Name,
                        path = ToRelative(workspace.RootPath, info.FullName),
                        type = isDirectory ? "dir" : "file",
                        size,
                        modified = info.LastWriteTimeUtc
                    };
                })
                .ToList();

            var truncated = items.Count > MaxEntriesPerDirectory;
            if (truncated) items.RemoveRange(MaxEntriesPerDirectory, items.Count - MaxEntriesPerDirectory);

            return WebApi.OkJson(new
            {
                workspaceId = workspace.WorkspaceId,
                path = ToRelative(workspace.RootPath, directory),
                entries = items,
                truncated
            });
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or DirectoryNotFoundException)
        {
            AgentWebRuntime.Log($"工作区目录列举失败：{directory}：{ex}");
            return WebApi.FailJson(500, WebApi.L("err.dir.readFailedWithDetail", ex.Message));
        }
    });

    /// <summary>
    /// 递归列举工作区内文件（扁平分页，只含文件）。
    /// </summary>
    /// <remarks>
    /// 与 <see cref="ListAsync"/> 共用工作区解析、忽略规则与越界判定；排序在分页前完成，保证跨页顺序稳定。
    /// </remarks>
    public static Task<ActionResult> ListRecursiveAsync(string? workspaceId, int offset, int limit, string? showIgnored = null) => WebApi.RunGuardedAsync(async () =>
    {
        if (string.IsNullOrWhiteSpace(workspaceId))
        {
            return WebApi.FailJson(400, "workspaceId 不能为空");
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
            return WebApi.FailJson(404, WebApi.L("err.workspace.rootMissing"));
        }

        if (WorkspaceRootsStore.IsDeniedPath(root, WebApi.UserId))
        {
            return WebApi.FailJson(403, "该目录属于宿主私有数据");
        }

        var includeIgnored = string.Equals(showIgnored, "1", StringComparison.Ordinal)
            || string.Equals(showIgnored, "true", StringComparison.OrdinalIgnoreCase);

        var skip = Math.Max(0, offset);
        var take = limit < 1 ? RecursiveDefaultLimit : Math.Min(limit, RecursiveMaxLimit);

        var skipAttributes = FileAttributes.Hidden | FileAttributes.System | FileAttributes.ReparsePoint;

        var collected = new List<(string Path, FileInfo File)>();
        var visited = 0;
        var truncated = false;

        // 内置递归枚举器只能按属性裁剪、无法按目录名剪枝；忽略目录（node_modules/bin/.git 等）
        // 若不手动整棵跳过，其内部文件仍会被枚举出来。这里用手写栈在目录入栈前剪枝。
        var pending = new Stack<string>();
        pending.Push(root);

        while (pending.Count > 0 && !truncated)
        {
            var current = pending.Pop();
            FileSystemInfo[] entries;
            try
            {
                entries = new DirectoryInfo(current).GetFileSystemInfos();
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or DirectoryNotFoundException)
            {
                AgentWebRuntime.Log($"工作区递归列举失败：{current}：{ex}");
                truncated = true;
                continue;
            }

            foreach (var info in entries)
            {
                if (++visited > RecursiveMaxVisited)
                {
                    truncated = true;
                    break;
                }
                if ((info.Attributes & skipAttributes) != 0) continue;

                if (info is DirectoryInfo subDir)
                {
                    if (!includeIgnored && WebFileIgnore.IsIgnored(subDir.Name, true)) continue;
                    pending.Push(subDir.FullName);
                    continue;
                }

                if (info is not FileInfo file) continue;
                if (EscapesWorkspace(root, file)) continue;
                collected.Add((ToRelative(workspace.RootPath, file.FullName), file));
            }
        }

        collected.Sort((left, right) => StringComparer.OrdinalIgnoreCase.Compare(left.Path, right.Path));

        var total = collected.Count;
        var page = collected
            .Skip(skip)
            .Take(take)
            .Select(entry =>
            {
                var file = entry.File;
                return new
                {
                    name = file.Name,
                    path = entry.Path,
                    type = "file",
                    size = file.Length,
                    modified = file.LastWriteTimeUtc
                };
            })
            .ToList();

        return WebApi.OkJson(new
        {
            workspaceId = workspace.WorkspaceId,
            offset = skip,
            limit = take,
            total,
            truncated,
            entries = page
        });
    });

    /// <summary>
    /// 子项是否通过 junction/符号链接越出被列举目录（越界的直接跳过，不交给浏览器）。
    /// </summary>
    /// <param name="directory">被列举目录的真实路径。</param>
    /// <param name="info">子项。</param>
    /// <returns>越界返回 true。</returns>
    internal static bool EscapesWorkspace(string directory, FileSystemInfo info)
    {
        try
        {
            // 绝大多数条目不是链接：先用 Attributes 快筛，避免逐条跨托管/原生边界解析链接
            if ((info.Attributes & FileAttributes.ReparsePoint) == 0) return false;
            var target = info.ResolveLinkTarget(returnFinalTarget: true);
            return target is not null && !WebFilePath.IsWithin(directory, target.FullName);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            // 无法判定链接落点时按越界处理
            return true;
        }
    }

    /// <summary>绝对路径转工作区相对路径（分隔符统一为 <c>/</c>）。</summary>
    /// <param name="rootPath">工作区根目录。</param>
    /// <param name="fullPath">绝对路径。</param>
    /// <returns>相对路径；与根相同时为 <c>.</c>。</returns>
    private static string ToRelative(string rootPath, string fullPath)
        => Path.GetRelativePath(rootPath, fullPath).Replace('\\', '/');

    /// <summary>
    /// 读取文本正文：按 BOM 识别编码，识别后仍含 NUL 的按二进制处理。
    /// </summary>
    /// <remarks>
    /// 只按 UTF-8 解码并把 NUL 当二进制，会把带 BOM 的 UTF-16 中文文本误判成二进制；
    /// 这里交给 <see cref="StreamReader"/> 做 BOM 探测（UTF-8/UTF-16LE/UTF-16BE）。
    /// </remarks>
    /// <param name="fullPath">绝对路径。</param>
    /// <returns>文本内容；判定为二进制时返回 null。</returns>
    private static async Task<string?> ReadTextAsync(string fullPath)
    {
        await using var stream = new FileStream(fullPath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite);
        using var reader = new StreamReader(stream, Encoding.UTF8, detectEncodingFromByteOrderMarks: true);
        var text = await reader.ReadToEndAsync().ConfigureAwait(false);
        return text.Contains('\0') ? null : text;
    }

    /// <summary>
    /// 生成提示页：浏览器直接打开链接时至少能看懂原因，而不是空白 404。
    /// </summary>
    /// <param name="status">HTTP 状态码。</param>
    /// <param name="title">标题。</param>
    /// <param name="detail">正文说明。</param>
    /// <returns>HTML 结果。</returns>
    private static ActionResult MessagePage(int status, string title, string detail)
    {
        var html = $$"""
            <!doctype html>
            <html lang="zh-CN">
            <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <title>{{WebUtility.HtmlEncode(title)}}</title>
            <style>
            :root { color-scheme: light dark; }
            body { margin: 0; min-height: 100vh; display: grid; place-items: center;
                   font: 14px/1.6 system-ui, -apple-system, "Segoe UI", sans-serif; }
            main { max-width: 34rem; padding: 2rem; }
            h1 { font-size: 1.1rem; margin: 0 0 .75rem; }
            p { margin: 0; opacity: .78; word-break: break-word; }
            </style>
            </head>
            <body>
            <main>
            <h1>{{WebUtility.HtmlEncode(title)}}</h1>
            <p>{{WebUtility.HtmlEncode(detail)}}</p>
            </main>
            </body>
            </html>
            """;

        return new ContentResult(html, Encoding.UTF8, HtmlContentType) { Status = (HttpStatusCode)status };
    }
}