/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.NET 10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebLogService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：日志管理接口的业务实现（清单、统计、分段、下载、删除、清理）
*
*****************************************************************************/

using System.Globalization;
using System.Text.Json;

namespace LubanAgentWebHost.Services;

/// <summary>
/// WebHost 日志管理。
/// </summary>
/// <remarks>
/// 只管理主日志目录与审计目录中的框架日志文件，不接受客户端传入路径；所有文件名先经
/// <see cref="WebLogFiles.TryResolve"/> 白名单与目录边界校验。
/// 仅内置管理员可访问，宿主固定令牌（CLI/Codex）视为运维放行。
/// </remarks>
public static class WebLogService
{
    private const int DefaultLimit = 256 * 1024;
    private const int ErrorTailBytes = 512 * 1024;
    private const int DefaultCleanupDays = 30;

    /// <summary>列出日志文件并计算统计。</summary>
    /// <returns>清单与统计。</returns>
    public static Task<ActionResult> ListAsync() => WebApi.RunGuardedAsync(async () =>
    {
        if (await WebApi.RequireBuiltInAdminAsync("仅内置管理员可查看日志").ConfigureAwait(false) is { } denied)
        {
            return denied;
        }

        var locations = ResolveLocations();
        var files = CollectFiles(locations);
        var stats = BuildStats(files, locations[0].Directory);
        return WebApi.OkJson(new LogListDto(
            locations[0].Directory,
            locations[1].Directory,
            stats,
            files.Select(item => item.File).ToList()));
    });

    /// <summary>读取一个日志分段。</summary>
    /// <param name="source">来源标识（log/audit）。</param>
    /// <param name="name">文件名。</param>
    /// <param name="offset">起始偏移（字符串，服务层解析）。</param>
    /// <param name="limit">窗口大小（字符串，服务层解析）。</param>
    /// <param name="tail">是否读末尾（字符串）。</param>
    /// <param name="line">行号（字符串，服务层解析）。</param>
    /// <returns>分段结果或错误壳。</returns>
    public static Task<ActionResult> ChunkAsync(
        string? source,
        string? name,
        string? offset,
        string? limit,
        string? tail,
        string? line) => WebApi.RunGuardedAsync(async () =>
    {
        if (await WebApi.RequireBuiltInAdminAsync("仅内置管理员可查看日志").ConfigureAwait(false) is { } denied)
        {
            return denied;
        }

        if (FindLocation(source) is not { } location)
        {
            return WebApi.FailJson(400, "source 不合法");
        }

        if (!WebLogFiles.TryResolve(location, name, out var fullPath) || !File.Exists(fullPath))
        {
            return WebApi.FailJson(404, "文件已滚动或删除，请刷新");
        }

        if (!TryParseLong(offset, 0, out var offsetValue))
        {
            return WebApi.FailJson(400, "offset 不合法");
        }

        offsetValue = Math.Max(0, offsetValue);

        if (!TryParseInt(limit, DefaultLimit, out var limitValue))
        {
            return WebApi.FailJson(400, "limit 不合法");
        }

        int? lineNumber = null;
        if (!string.IsNullOrWhiteSpace(line))
        {
            if (!int.TryParse(line, NumberStyles.Integer, CultureInfo.InvariantCulture, out var parsedLine) || parsedLine < 1)
            {
                return WebApi.FailJson(400, "行号不合法");
            }

            lineNumber = parsedLine;
        }

        try
        {
            var chunk = WebLogChunkReader.Read(fullPath, offsetValue, limitValue, IsTruthy(tail), lineNumber);
            return WebApi.OkJson(chunk);
        }
        catch (Exception ex) when (ex is FileNotFoundException or DirectoryNotFoundException)
        {
            return WebApi.FailJson(404, "文件已滚动或删除，请刷新");
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or NotSupportedException)
        {
            AgentWebRuntime.Log($"日志分段读取失败：{fullPath}：{ex}");
            return WebApi.FailJson(500, "日志读取失败，文件可能被占用");
        }
    });

    /// <summary>下载整个日志文件（流式）。</summary>
    /// <param name="source">来源标识。</param>
    /// <param name="name">文件名。</param>
    /// <returns>二进制流或错误壳。</returns>
    public static Task<ActionResult> DownloadAsync(string? source, string? name) => WebApi.RunGuardedAsync(async () =>
    {
        if (await WebApi.RequireBuiltInAdminAsync("仅内置管理员可查看日志").ConfigureAwait(false) is { } denied)
        {
            return denied;
        }

        if (FindLocation(source) is not { } location)
        {
            return WebApi.FailJson(400, "source 不合法");
        }

        if (!WebLogFiles.TryResolve(location, name, out var fullPath) || !File.Exists(fullPath))
        {
            return WebApi.FailJson(404, "文件已滚动或删除，请刷新");
        }

        try
        {
            // 流由 BigDataResult 负责关闭；Content-Disposition 由框架按 fileName 写出。
            var stream = new FileStream(
                fullPath,
                FileMode.Open,
                FileAccess.Read,
                FileShare.ReadWrite | FileShare.Delete,
                64 * 1024,
                FileOptions.SequentialScan);
            return new BigDataResult(
                stream,
                "application/octet-stream",
                HttpStatusCode.OK,
                false,
                Path.GetFileName(fullPath));
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or NotSupportedException)
        {
            AgentWebRuntime.Log($"日志下载失败：{fullPath}：{ex}");
            return WebApi.FailJson(500, "日志下载失败，文件可能被占用");
        }
    });

    /// <summary>删除一个历史日志归档。</summary>
    /// <param name="payload">包装后的 <see cref="LogDeleteRequest"/>。</param>
    /// <returns>删除结果或错误壳。</returns>
    public static Task<ActionResult> DeleteAsync(string? payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (await WebApi.RequireBuiltInAdminAsync("仅内置管理员可查看日志").ConfigureAwait(false) is { } denied)
        {
            return denied;
        }

        if (!WebApi.TryReadPayload(payload, out LogDeleteRequest? request) || request is null)
        {
            return WebApi.FailJson(400, "请求格式不正确");
        }

        if (FindLocation(request.Source) is not { } location
            || !WebLogFiles.TryResolve(location, request.Name, out var fullPath))
        {
            return WebApi.FailJson(400, "文件名不合法");
        }

        if (string.Equals(location.Source, WebLogFiles.AuditSource, StringComparison.OrdinalIgnoreCase))
        {
            return WebApi.FailJson(409, "审计文件不允许删除");
        }

        if (!File.Exists(fullPath))
        {
            return WebApi.FailJson(404, "文件已滚动或删除，请刷新");
        }

        if (WebLogFiles.IsActive(Path.GetFileName(fullPath)))
        {
            return WebApi.FailJson(409, "活动文件正在写入，不能删除");
        }

        try
        {
            var size = new FileInfo(fullPath).Length;
            File.Delete(fullPath);
            return WebApi.OkJson(new LogDeleteResult(size));
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            AgentWebRuntime.Log($"日志删除失败：{fullPath}：{ex}");
            return WebApi.FailJson(500, "删除失败，文件可能被占用");
        }
    });

    /// <summary>清理指定天数之前的日志归档（不含审计文件）。</summary>
    /// <param name="payload">包装后的 <see cref="LogCleanupRequest"/>。</param>
    /// <returns>清理结果。</returns>
    public static Task<ActionResult> CleanupAsync(string? payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (await WebApi.RequireBuiltInAdminAsync("仅内置管理员可查看日志").ConfigureAwait(false) is { } denied)
        {
            return denied;
        }

        var days = DefaultCleanupDays;
        if (WebApi.TryReadPayload(payload, out LogCleanupRequest? request) && request?.Days is { } requestedDays)
        {
            days = Math.Clamp(requestedDays, 1, 365);
        }

        var cutoff = DateTime.UtcNow.AddDays(-days);
        var files = CollectFiles(ResolveLocations());
        var deleted = 0;
        var failed = 0;
        long bytes = 0;
        var names = new List<string>();

        foreach (var (file, location) in files)
        {
            if (!string.Equals(file.Source, WebLogFiles.LogSource, StringComparison.OrdinalIgnoreCase)
                || !string.Equals(file.Group, "archive", StringComparison.Ordinal)
                || file.ModifiedUtc >= cutoff)
            {
                continue;
            }

            if (!WebLogFiles.TryResolve(location, file.Name, out var fullPath) || !File.Exists(fullPath))
            {
                failed++;
                continue;
            }

            try
            {
                File.Delete(fullPath);
                deleted++;
                bytes += file.Size;
                names.Add(file.Name);
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
            {
                failed++;
            }
        }

        return WebApi.OkJson(new LogCleanupResult(deleted, failed, bytes, names));
    });

    private static IReadOnlyList<LogLocation> ResolveLocations()
    {
        var logDirectory = ConfigUtil.Read("LuBanLoggingOptions:Directory");
        var auditDirectory = ConfigUtil.Read("LuBanAgent:TokenBudget:AuditDirectory");
        return WebLogFiles.ResolveLocations(logDirectory, auditDirectory);
    }

    private static LogLocation? FindLocation(string? source)
    {
        var locations = ResolveLocations();
        var wanted = string.IsNullOrWhiteSpace(source) ? WebLogFiles.LogSource : source.Trim();
        return locations.FirstOrDefault(item => string.Equals(item.Source, wanted, StringComparison.OrdinalIgnoreCase));
    }

    private static List<(LogFileDto File, LogLocation Location)> CollectFiles(IReadOnlyList<LogLocation> locations)
    {
        var files = new List<(LogFileDto File, LogLocation Location)>();
        foreach (var location in locations)
        {
            if (!Directory.Exists(location.Directory))
            {
                continue;
            }

            string[] paths;
            try
            {
                paths = Directory.GetFiles(location.Directory);
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
            {
                continue;
            }

            foreach (var path in paths)
            {
                var name = Path.GetFileName(path);
                if (!WebLogFiles.TryResolve(location, name, out var fullPath))
                {
                    continue;
                }

                try
                {
                    var info = new FileInfo(fullPath);
                    if (!info.Exists)
                    {
                        continue;
                    }

                    files.Add((new LogFileDto(
                        location.Source,
                        name,
                        WebLogFiles.KindOf(location, name),
                        WebLogFiles.GroupOf(location, name),
                        WebLogFiles.IsActive(name) && string.Equals(location.Source, WebLogFiles.LogSource, StringComparison.OrdinalIgnoreCase),
                        info.Length,
                        info.LastWriteTimeUtc), location));
                }
                catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
                {
                    // 文件在一瞬间被滚动/删除：跳过即可。
                }
            }
        }

        return files
            .OrderBy(item => GroupOrder(item.File.Group))
            .ThenBy(item => item.File.Group == "active" ? ActiveOrder(item.File.Name) : int.MaxValue)
            .ThenByDescending(item => item.File.ModifiedUtc)
            .ThenBy(item => item.File.Name, StringComparer.OrdinalIgnoreCase)
            .ToList();
    }

    private static LogStatsDto BuildStats(List<(LogFileDto File, LogLocation Location)> files, string directory)
    {
        var active = files.Where(item => item.File.Active).ToList();
        var (errors, lowerBound) = CountRecentErrors(files);
        return new LogStatsDto(
            files.Sum(item => item.File.Size),
            files.Count,
            active.Sum(item => item.File.Size),
            active.Count,
            errors,
            lowerBound,
            files.Count == 0 ? null : files.Min(item => item.File.ModifiedUtc),
            GetDiskFreeBytes(directory));
    }

    private static (int Count, bool LowerBound) CountRecentErrors(List<(LogFileDto File, LogLocation Location)> files)
    {
        var since = DateTime.Now.AddHours(-24);
        var count = 0;
        var lowerBound = false;

        foreach (var (file, location) in files)
        {
            if (!string.Equals(file.Kind, "error", StringComparison.Ordinal) || file.Size <= 0)
            {
                continue;
            }

            if (!WebLogFiles.TryResolve(location, file.Name, out var fullPath))
            {
                continue;
            }

            try
            {
                var (text, fromStart, startsAtLine) = ReadTail(fullPath, ErrorTailBytes);
                var lines = text.Split('\n');
                var firstParsed = (DateTime?)null;

                for (var index = 0; index < lines.Length; index++)
                {
                    // 从文件中段开始读且首行被截断时，第一段是半行；直接丢弃。
                    if (!startsAtLine && index == 0)
                    {
                        continue;
                    }

                    var line = lines[index].TrimStart('\uFEFF').TrimEnd('\r');
                    if (line.Length == 0)
                    {
                        continue;
                    }

                    if (TryReadCreated(line) is not { } created)
                    {
                        continue;
                    }

                    firstParsed ??= created;
                    if (created >= since)
                    {
                        count++;
                    }
                }

                if (!fromStart && (firstParsed is null || firstParsed > since))
                {
                    lowerBound = true;
                }
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or NotSupportedException)
            {
                // 单个文件不可读不影响其它文件；保守地标记为下界。
                lowerBound = true;
            }
        }

        return (count, lowerBound);
    }

    private static (string Text, bool FromStart, bool StartsAtLine) ReadTail(string path, int maxBytes)
    {
        using var stream = new FileStream(
            path,
            FileMode.Open,
            FileAccess.Read,
            FileShare.ReadWrite | FileShare.Delete,
            16 * 1024,
            FileOptions.SequentialScan);
        var length = stream.Length;
        var start = Math.Max(0, length - maxBytes);
        var startsAtLine = true;
        if (start > 0)
        {
            stream.Position = start - 1;
            startsAtLine = stream.ReadByte() == '\n';
        }

        stream.Position = start;
        var buffer = new byte[(int)Math.Min(maxBytes, length - start)];
        var read = ReadFully(stream, buffer);
        return (Encoding.UTF8.GetString(buffer, 0, read), start == 0, startsAtLine);
    }

    private static int ReadFully(Stream stream, byte[] buffer)
    {
        var total = 0;
        while (total < buffer.Length)
        {
            var read = stream.Read(buffer, total, buffer.Length - total);
            if (read <= 0)
            {
                break;
            }

            total += read;
        }

        return total;
    }

    private static DateTime? TryReadCreated(string line)
    {
        try
        {
            using var document = JsonDocument.Parse(line);
            if (document.RootElement.ValueKind == JsonValueKind.Object
                && document.RootElement.TryGetProperty("created", out var created)
                && created.ValueKind == JsonValueKind.String
                && DateTime.TryParse(
                    created.GetString(),
                    CultureInfo.InvariantCulture,
                    DateTimeStyles.None,
                    out var value))
            {
                return value;
            }
        }
        catch (JsonException)
        {
            // 损坏行不参与统计。
        }

        return null;
    }

    private static long? GetDiskFreeBytes(string directory)
    {
        try
        {
            var root = Path.GetPathRoot(directory);
            return string.IsNullOrEmpty(root) ? null : new DriveInfo(root).AvailableFreeSpace;
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or ArgumentException or NotSupportedException)
        {
            return null;
        }
    }

    private static bool TryParseLong(string? text, long fallback, out long value)
    {
        if (string.IsNullOrWhiteSpace(text))
        {
            value = fallback;
            return true;
        }

        return long.TryParse(text, NumberStyles.Integer, CultureInfo.InvariantCulture, out value);
    }

    private static bool TryParseInt(string? text, int fallback, out int value)
    {
        if (string.IsNullOrWhiteSpace(text))
        {
            value = fallback;
            return true;
        }

        return int.TryParse(text, NumberStyles.Integer, CultureInfo.InvariantCulture, out value);
    }

    private static bool IsTruthy(string? value)
        => value is not null
            && (string.Equals(value, "1", StringComparison.Ordinal)
                || string.Equals(value, "true", StringComparison.OrdinalIgnoreCase)
                || string.Equals(value, "yes", StringComparison.OrdinalIgnoreCase)
                || string.Equals(value, "on", StringComparison.OrdinalIgnoreCase));

    private static int GroupOrder(string group) => group switch
    {
        "active" => 0,
        "archive" => 1,
        _ => 2
    };

    private static int ActiveOrder(string name) => name.ToLowerInvariant() switch
    {
        "info.txt" => 0,
        "warn.txt" => 1,
        "error.txt" => 2,
        "calllog.txt" => 3,
        "debug.txt" => 4,
        _ => 5
    };
}