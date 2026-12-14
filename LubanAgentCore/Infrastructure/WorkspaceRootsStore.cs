/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Infrastructure
*文件名：WorkspaceRootsStore
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/27
*描述：Web 宿主机级别的「工作区根目录」白名单
*
*****************************************************************************/

namespace LubanAgentCore.Infrastructure;

using LubanAgentCore.Infrastructure.Settings;
using LubanAgentCore.Services;

/// <summary>
/// 工作区根目录白名单（全局设置键 <c>workspace.roots</c>，文件 <c>~/.luban-agent/workspace-roots.json</c> 为投影）。
/// </summary>
/// <remarks>
/// <para>
/// 机器级配置：不按用户隔离，Web 宿主的所有用户共用同一份允许创建目录。
/// 默认值为 <see cref="AgentHome.Root"/>（<c>~/.luban-agent</c>），因此从 git 克隆的项目
/// 默认落在白名单内；环境变量 <c>LUBAN_AGENT_HOME</c> 会一并改变默认值。
/// </para>
/// <para>
/// 只约束「在哪里新建工作区」，不约束已登记工作区的使用与删除：
/// 从白名单移除某个根目录后，既有工作区仍可切换与访问。
/// </para>
/// </remarks>
public static class WorkspaceRootsStore
{
    /// <summary>配置文件名。</summary>
    public const string FileName = "workspace-roots.json";

    /// <summary>全局设置键。</summary>
    public const string SettingKey = "workspace.roots";

    private static readonly object Sync = new();

    private static ISettingStore? _settings;

    private static readonly JsonSerializerOptions WriteOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = true,
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
    };

    private static readonly JsonSerializerOptions ReadOptions = new()
    {
        PropertyNameCaseInsensitive = true,
        ReadCommentHandling = JsonCommentHandling.Skip,
        AllowTrailingCommas = true,
    };

    /// <summary>配置文件的绝对路径。</summary>
    public static string FilePath => Path.Combine(AgentHome.Root, FileName);

    /// <summary>默认根目录：用户数据根下的按用户隔离目录。</summary>
    public static string DefaultRoot => DefaultRoots(null)[0];

    /// <summary>
    /// 默认根目录（按用户隔离）：<c>~/.luban-agent/workspaces/&lt;user&gt;</c> 与
    /// <c>~/.luban-agent/repositories/&lt;user&gt;</c>。
    /// </summary>
    /// <param name="userId">用户标识；空时使用 <c>default</c> 段。</param>
    /// <returns>默认根列表。</returns>
    public static IReadOnlyList<string> DefaultRoots(string? userId = null)
    {
        var segment = SafeUserSegment(userId);
        return
        [
            WorkspaceIdGenerator.Normalize(Path.Combine(AgentHome.WorkspacesDirectory, segment)),
            WorkspaceIdGenerator.Normalize(Path.Combine(AgentHome.RepositoriesDirectory, segment)),
        ];
    }

    /// <summary>确保按用户隔离的默认根目录存在。</summary>
    /// <param name="userId">用户标识。</param>
    public static void EnsureDefaultRoots(string? userId = null)
    {
        foreach (var root in DefaultRoots(userId))
        {
            try
            {
                Directory.CreateDirectory(root);
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
            {
                Logger.Warn($"创建默认工作区根目录失败：{root}", ex);
            }
        }
    }

    /// <summary>
    /// 判断路径是否属于宿主私有数据，不能作为工作区根或文件访问目标。
    /// </summary>
    /// <param name="path">待判断路径（绝对路径）。</param>
    /// <param name="userId">当前用户；为空时跳过“按用户段”判断（通用路径工具用）。</param>
    /// <returns>属于私有数据返回 true。</returns>
    public static bool IsDeniedPath(string? path, string? userId = null)
    {
        if (string.IsNullOrWhiteSpace(path))
        {
            return false;
        }

        string normalized;
        try
        {
            normalized = WorkspaceIdGenerator.Normalize(path);
        }
        catch
        {
            return true;
        }

        if (normalized.Length == 0)
        {
            return false;
        }

        // 中间段 junction/symlink 可能把路径带到私有目录；逻辑路径与物理路径各判一次。
        var physical = WorkspaceSubPath.ResolvePhysicalPath(normalized);
        return IsDeniedCore(normalized, userId) || IsDeniedCore(physical, userId);
    }

    private static bool IsDeniedCore(string normalized, string? userId)
    {
        var root = WorkspaceIdGenerator.Normalize(AgentHome.Root);
        if (string.Equals(normalized, root, PathComparison))
        {
            return true;
        }

        if (IsSameOrUnder(normalized, root, ".luban-agent"))
        {
            return true;
        }

        foreach (var sensitive in SensitiveDirectories)
        {
            var candidate = WorkspaceIdGenerator.Normalize(Path.Combine(AgentHome.Root, sensitive));
            if (IsSameOrUnder(normalized, candidate, string.Empty))
            {
                return true;
            }
        }

        foreach (var sensitiveFile in SensitiveFiles())
        {
            var candidate = WorkspaceIdGenerator.Normalize(sensitiveFile);
            if (string.Equals(normalized, candidate, PathComparison)
                || string.Equals(normalized, candidate + "-wal", PathComparison)
                || string.Equals(normalized, candidate + "-shm", PathComparison)
                || string.Equals(normalized, candidate + "-journal", PathComparison))
            {
                return true;
            }
        }

        var workspacesRoot = WorkspaceIdGenerator.Normalize(AgentHome.WorkspacesDirectory);
        if (string.Equals(normalized, workspacesRoot, PathComparison))
        {
            return true;
        }

        var repositoriesRoot = WorkspaceIdGenerator.Normalize(AgentHome.RepositoriesDirectory);
        if (string.Equals(normalized, repositoriesRoot, PathComparison))
        {
            return true;
        }

        // 父目录本身拒绝；逐用户的默认根由 WorkspaceRootsStore.Load(userId) 过滤，
// 不在这里按“第一段是否 userId”判断——旧版 repositories/<repo> 不是按用户分层，
// 按用户段拒绝会把既有项目全部隐藏；跨用户访问由 WorkspaceManager 的 DB owner 过滤兜底。
        return false;
    }

    private static readonly string[] SensitiveDirectories =
    [
        "webhost",
        "users",
        "plugins",
        "models",
        "logs",
        "skills",
        "rules",
        "mcps",
    ];

    private static IEnumerable<string> SensitiveFiles()
    {
        yield return AgentHome.DatabasePath;
        yield return AgentHome.LocalMemoryDatabasePath;
        yield return AgentHome.ConfigFile;
        yield return AgentHome.WebHostInfoFile;
        yield return AgentHome.WebHostCertificateFile;
        yield return FilePath;
    }

    private static bool IsSameOrUnder(string path, string root, string relativePrefix)
    {
        if (string.Equals(path, root, PathComparison))
        {
            return true;
        }

        if (!IsStrictlyUnder(path, root))
        {
            return false;
        }

        if (string.IsNullOrEmpty(relativePrefix))
        {
            return true;
        }

        var relative = path[root.Length..].Trim('/', '\\');
        return string.Equals(relative, relativePrefix, PathComparison)
            || relative.StartsWith(relativePrefix + "/", PathComparison)
            || relative.StartsWith(relativePrefix + "\\", PathComparison);
    }

    private static bool IsStrictlyUnder(string path, string root)
    {
        var prefix = root.EndsWith(Path.DirectorySeparatorChar)
            ? root
            : root + Path.DirectorySeparatorChar;
        return path.StartsWith(prefix, PathComparison);
    }

    private static StringComparison PathComparison => OperatingSystem.IsWindows()
        ? StringComparison.OrdinalIgnoreCase
        : StringComparison.Ordinal;

    /// <summary>
    /// 用户标识收敛成合法的单段目录名；拒绝上跳、保留设备名与尾点/空格。
    /// </summary>
    /// <param name="userId">用户标识。</param>
    /// <returns>可安全拼到默认根下的目录名。</returns>
    public static string SafeUserSegment(string? userId)
    {
        var text = (userId ?? string.Empty).Trim();
        if (text.Length == 0)
        {
            return "default";
        }

        var invalid = Path.GetInvalidFileNameChars();
        var chars = text
            .Select(ch => invalid.Contains(ch) || ch is '/' or '\\' ? '_' : ch)
            .ToArray();
        var value = new string(chars).Trim().TrimEnd('.', ' ');
        if (value.Length > 64)
        {
            value = value[..64].TrimEnd('.', ' ');
        }

        if (value.Length == 0 || value is "." or "..")
        {
            return "default";
        }

        var stem = value.Split('.')[0];
        if (ReservedNames.Contains(stem))
        {
            return "default";
        }

        return OperatingSystem.IsWindows() ? value.ToUpperInvariant() : value;
    }

    private static readonly HashSet<string> ReservedNames = new(StringComparer.OrdinalIgnoreCase)
    {
        "CON", "PRN", "AUX", "NUL", "CONIN$", "CONOUT$",
        "COM0", "COM1", "COM2", "COM3", "COM4", "COM5", "COM6", "COM7", "COM8", "COM9",
        "LPT0", "LPT1", "LPT2", "LPT3", "LPT4", "LPT5", "LPT6", "LPT7", "LPT8", "LPT9",
    };

    /// <summary>
    /// 读取根目录列表：库内有值优先；否则读文件；都没有时返回按用户隔离的默认根。
    /// </summary>
    /// <param name="userId">当前用户；用于过滤按用户隔离的默认根。</param>
    /// <returns>规范化后的根目录列表（至少一项）。</returns>
    public static IReadOnlyList<string> Load(string? userId = null)
    {
        lock (Sync)
        {
            return LoadFromSettings(userId) ?? LoadCore(userId);
        }
    }

    /// <summary>
    /// 保存根目录列表：写库（真源）并同步写文件（投影），原子替换。
    /// </summary>
    /// <param name="roots">根目录；空白项忽略，至少保留一项。</param>
    /// <param name="updateUser">更新人（写入全局设置表）。</param>
    /// <returns>实际写入的规范化列表。</returns>
    /// <exception cref="ArgumentException">某个值不是绝对路径、指向文件，或列表为空。</exception>
    public static IReadOnlyList<string> Save(IEnumerable<string> roots, string? updateUser = null)
    {
        var normalized = NormalizeForSave(roots);

        lock (Sync)
        {
            AgentHome.EnsureRoot();

            // 先写库（读取时的优先来源）：写库失败直接抛出，不落文件，
            // 避免「文件已新、库仍旧」在下次 Load 被旧库值覆盖回去
            SaveToSettings(normalized, updateUser);

            var temp = FilePath + ".tmp";
            var payload = new WorkspaceRootsFile { Roots = normalized.ToList() };
            File.WriteAllText(temp, JsonSerializer.Serialize(payload, WriteOptions));
            File.Move(temp, FilePath, overwrite: true);
        }

        return normalized;
    }

    /// <summary>
    /// 注入设置存储（Web 宿主启动时调用；远程客户端不调用，此时只读写文件）。
    /// </summary>
    /// <param name="settings">设置存储；null 表示退回纯文件模式。</param>
    public static void Initialize(ISettingStore? settings)
    {
        lock (Sync)
        {
            _settings = settings;
        }
    }

    /// <summary>从全局设置表读取根目录；无值或非法时返回 <c>null</c>。</summary>
    private static IReadOnlyList<string>? LoadFromSettings(string? userId)
    {
        if (_settings is null) return null;

        string? raw;
        try
        {
            raw = _settings.GetGlobal(SettingKey);
        }
        catch (Exception ex)
        {
            Logger.Error("读取工作区根目录设置失败，回落配置文件", ex);
            return null;
        }

        if (string.IsNullOrWhiteSpace(raw)) return null;

        try
        {
            var roots = JsonSerializer.Deserialize<List<string>>(raw, ReadOptions);
            var list = NormalizeForRead(roots, userId);
            return list.Count > 0 ? list : null;
        }
        catch (Exception ex)
        {
            Logger.Warn("解析工作区根目录设置失败，回落配置文件", ex);
            return null;
        }
    }

    /// <summary>把根目录写入全局设置表；失败直接抛出，由调用方回错误而不是静默分叉。</summary>
    private static void SaveToSettings(IReadOnlyList<string> roots, string? updateUser)
    {
        if (_settings is null) return;

        _settings.SetGlobal(SettingKey, JsonSerializer.Serialize(roots), updateUser ?? "system");
    }

    /// <summary>
    /// 判断路径是否位于某个根目录之下（含根目录本身）。
    /// </summary>
    /// <param name="path">待判断路径（绝对路径）。</param>
    /// <param name="root">根目录。</param>
    /// <returns>位于其下为 true。</returns>
    public static bool IsWithin(string path, string root)
    {
        if (string.IsNullOrWhiteSpace(path) || string.IsNullOrWhiteSpace(root)) return false;

        string normalizedPath;
        string normalizedRoot;
        try
        {
            normalizedPath = WorkspaceIdGenerator.Normalize(path);
            normalizedRoot = WorkspaceIdGenerator.Normalize(root);
        }
        catch
        {
            return false;
        }

        if (normalizedPath.Length == 0 || normalizedRoot.Length == 0) return false;
        if (string.Equals(normalizedPath, normalizedRoot, PathComparison)) return true;

        // 带上分隔符再比较，避免 D:\data 命中 D:\data-evil
        var prefix = normalizedRoot.EndsWith(Path.DirectorySeparatorChar)
            ? normalizedRoot
            : normalizedRoot + Path.DirectorySeparatorChar;
        return normalizedPath.StartsWith(prefix, PathComparison);
    }

    /// <summary>
    /// 判断路径是否被任一允许根目录覆盖，且不属于宿主私有数据。
    /// </summary>
    /// <param name="path">待判断路径。</param>
    /// <param name="roots">允许的根目录列表（应按当前用户 Load）。</param>
    /// <param name="userId">当前用户；用于私有路径的用户段判断。</param>
    /// <returns>命中任一且未被拒绝时为 true。</returns>
    public static bool IsAllowed(string path, IReadOnlyList<string> roots, string? userId = null)
        => roots.Any(root => IsWithin(path, root)) && !IsDeniedPath(path, userId);

    /// <summary>读取并规范化根目录（文件缺失/损坏时回落到按用户默认根）。</summary>
    private static IReadOnlyList<string> LoadCore(string? userId)
    {
        if (!File.Exists(FilePath))
        {
            return DefaultRoots(userId);
        }

        try
        {
            var file = JsonSerializer.Deserialize<WorkspaceRootsFile>(File.ReadAllText(FilePath), ReadOptions);
            var list = NormalizeForRead(file?.Roots, userId);
            return list.Count > 0 ? list : DefaultRoots(userId);
        }
        catch (Exception ex)
        {
            Logger.Warn("读取工作区根目录配置失败，回落默认根目录", ex, FilePath);
            return DefaultRoots(userId);
        }
    }

    /// <summary>写入前校验：绝对路径、非文件、去重；空列表拒绝。</summary>
    private static List<string> NormalizeForSave(IEnumerable<string> roots)
    {
        var list = new List<string>();
        foreach (var raw in roots)
        {
            if (string.IsNullOrWhiteSpace(raw)) continue;

            var value = raw.Trim();
            if (!Path.IsPathFullyQualified(value))
            {
                throw new ArgumentException($"根目录必须是绝对路径：{value}", nameof(roots));
            }

            if (File.Exists(value))
            {
                throw new ArgumentException($"根目录不能是文件：{value}", nameof(roots));
            }

            var normalized = WorkspaceIdGenerator.Normalize(value);
            if (normalized.Length == 0) continue;
            if (IsDeniedPath(normalized))
            {
                throw new ArgumentException($"根目录包含宿主私有数据：{value}", nameof(roots));
            }

            if (!list.Contains(normalized, StringComparer.Ordinal))
            {
                list.Add(normalized);
            }
        }

        if (list.Count == 0)
        {
            throw new ArgumentException("至少保留一个工作区根目录", nameof(roots));
        }

        return list;
    }

    /// <summary>读取时宽松处理：非法项/私有路径/其他用户默认根跳过，不因单个坏值让整份配置失效。</summary>
    private static List<string> NormalizeForRead(IEnumerable<string>? roots, string? userId)
    {
        var list = new List<string>();
        if (roots is null) return list;

        var workspacesRoot = WorkspaceIdGenerator.Normalize(AgentHome.WorkspacesDirectory);
        var repositoriesRoot = WorkspaceIdGenerator.Normalize(AgentHome.RepositoriesDirectory);
        var userSegment = SafeUserSegment(userId);

        foreach (var raw in roots)
        {
            if (string.IsNullOrWhiteSpace(raw)) continue;

            try
            {
                var normalized = WorkspaceIdGenerator.Normalize(raw.Trim());
                if (normalized.Length == 0 || IsDeniedPath(normalized, userId)) continue;

                // 默认根父目录下的按用户目录：非当前用户的子目录不进入白名单。
                if (userId is not null)
                {
                    var parent = IsStrictlyUnder(normalized, workspacesRoot)
                        ? workspacesRoot
                        : IsStrictlyUnder(normalized, repositoriesRoot) ? repositoriesRoot : null;
                    if (parent is not null)
                    {
                        var relative = normalized[parent.Length..].Trim('/', '\\');
                        var first = relative.Split(['/', '\\'], StringSplitOptions.RemoveEmptyEntries).FirstOrDefault();
                        if (!string.Equals(first, userSegment, PathComparison)) continue;
                    }
                }

                if (!list.Contains(normalized, StringComparer.Ordinal))
                {
                    list.Add(normalized);
                }
            }
            catch
            {
                // 单个坏值只跳过
            }
        }

        return list;
    }

    /// <summary>配置文件形状。</summary>
    private sealed class WorkspaceRootsFile
    {
        /// <summary>允许的工作区根目录。</summary>
        public List<string> Roots { get; set; } = [];
    }
}