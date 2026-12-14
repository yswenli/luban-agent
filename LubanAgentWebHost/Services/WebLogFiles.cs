/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.NET 10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebLogFiles
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：日志目录解析、文件名白名单与来源映射
*
*****************************************************************************/

using System.Globalization;
using System.Text.RegularExpressions;

namespace LubanAgentWebHost.Services;

/// <summary>
/// 日志文件定位规则。
/// </summary>
/// <remarks>
/// 只放行框架滚动规则生成的文件名：目录里可能同时存在用户或插件写入的其它文件，
/// 不接受任意路径是这层白名单存在的原因。日期段必须能按 <c>yyyyMMdd</c> 解析，
/// 防止 <c>info_20261399.txt</c> 这类拼写被当成合法归档。
/// </remarks>
public static class WebLogFiles
{
    /// <summary>主日志目录的来源标识。</summary>
    public const string LogSource = "log";

    /// <summary>审计目录的来源标识。</summary>
    public const string AuditSource = "audit";

    private static readonly string[] ActiveNames =
    [
        "info.txt",
        "debug.txt",
        "warn.txt",
        "error.txt",
        "calllog.txt"
    ];

    private static readonly Regex LogNamePattern = new(
        @"^(?<base>info|debug|warn|error|calllog)(?:_(?<date>\d{8})(?:_(?<seq>\d+))?)?\.txt$",
        RegexOptions.Compiled | RegexOptions.CultureInvariant | RegexOptions.IgnoreCase);

    private static readonly Regex AuditNamePattern = new(
        @"^llm-audit-(?<date>\d{8})\.jsonl$",
        RegexOptions.Compiled | RegexOptions.CultureInvariant | RegexOptions.IgnoreCase);

    private static StringComparison PathComparison =>
        OperatingSystem.IsWindows() ? StringComparison.OrdinalIgnoreCase : StringComparison.Ordinal;

    /// <summary>
    /// 解析运行时生效的日志目录与审计目录。
    /// </summary>
    /// <param name="logDirectory">主日志目录配置值（通常已是绝对路径）。</param>
    /// <param name="auditDirectory">审计目录配置值。</param>
    /// <returns>固定包含 log 与 audit 两个来源；两者指向同一目录时仍分别返回。</returns>
    public static IReadOnlyList<LogLocation> ResolveLocations(string? logDirectory, string? auditDirectory)
    {
        var log = Normalize(logDirectory);
        var audit = Normalize(auditDirectory);
        return
        [
            new LogLocation(LogSource, log),
            new LogLocation(AuditSource, audit)
        ];
    }

    /// <summary>
    /// 把来源 + 文件名解析为绝对路径，并完成白名单与目录边界校验。
    /// </summary>
    /// <param name="location">目录来源。</param>
    /// <param name="name">请求里的文件名。</param>
    /// <param name="fullPath">解析结果（仅在校验通过时非空）。</param>
    /// <returns>校验通过返回 true。</returns>
    public static bool TryResolve(LogLocation location, string? name, out string fullPath)
    {
        fullPath = string.Empty;
        if (string.IsNullOrWhiteSpace(name) || name.Length > 128)
        {
            return false;
        }

        var fileName = name.Trim();
        if (!string.Equals(fileName, Path.GetFileName(fileName), StringComparison.Ordinal))
        {
            return false;
        }

        var pattern = string.Equals(location.Source, AuditSource, StringComparison.OrdinalIgnoreCase)
            ? AuditNamePattern
            : LogNamePattern;
        var match = pattern.Match(fileName);
        if (!match.Success)
        {
            return false;
        }

        if (match.Groups["date"].Success && !IsValidDate(match.Groups["date"].Value))
        {
            return false;
        }

        try
        {
            var directory = Path.GetFullPath(location.Directory);
            if (!Directory.Exists(directory))
            {
                return false;
            }

            var combined = Path.GetFullPath(Path.Combine(directory, fileName));
            var boundary = directory.TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar)
                + Path.DirectorySeparatorChar;
            if (!combined.StartsWith(boundary, PathComparison))
            {
                return false;
            }

            if (File.Exists(combined)
                && File.GetAttributes(combined).HasFlag(FileAttributes.ReparsePoint))
            {
                return false;
            }

            fullPath = combined;
            return true;
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or ArgumentException or NotSupportedException)
        {
            return false;
        }
    }

    /// <summary>是否为正在写入的基础文件（仅对实际存在的文件调用）。</summary>
    /// <param name="name">文件名。</param>
    /// <returns>活动文件返回 true。</returns>
    public static bool IsActive(string name)
        => ActiveNames.Any(active => string.Equals(active, name, StringComparison.OrdinalIgnoreCase));

    /// <summary>按文件名判定日志类型。</summary>
    /// <param name="location">目录来源。</param>
    /// <param name="name">文件名。</param>
    /// <returns>info/debug/warn/error/call/audit。</returns>
    public static string KindOf(LogLocation location, string name)
    {
        if (string.Equals(location.Source, AuditSource, StringComparison.OrdinalIgnoreCase))
        {
            return "audit";
        }

        var match = LogNamePattern.Match(name);
        if (!match.Success)
        {
            return "info";
        }

        var baseName = match.Groups["base"].Value;
        return string.Equals(baseName, "calllog", StringComparison.OrdinalIgnoreCase) ? "call" : baseName.ToLowerInvariant();
    }

    /// <summary>按文件名判定分组。</summary>
    /// <param name="location">目录来源。</param>
    /// <param name="name">文件名。</param>
    /// <returns>active/archive/audit。</returns>
    public static string GroupOf(LogLocation location, string name)
    {
        if (string.Equals(location.Source, AuditSource, StringComparison.OrdinalIgnoreCase))
        {
            return "audit";
        }

        return IsActive(name) ? "active" : "archive";
    }

    private static string Normalize(string? configured)
    {
        var value = string.IsNullOrWhiteSpace(configured) ? "logs" : configured.Trim();
        try
        {
            return Path.GetFullPath(Path.IsPathRooted(value) ? value : Path.Combine(AgentHome.Root, value));
        }
        catch (Exception ex) when (ex is ArgumentException or NotSupportedException or PathTooLongException)
        {
            return Path.Combine(AgentHome.Root, "logs");
        }
    }

    private static bool IsValidDate(string value)
        => DateTime.TryParseExact(
            value,
            "yyyyMMdd",
            CultureInfo.InvariantCulture,
            DateTimeStyles.None,
            out _);
}