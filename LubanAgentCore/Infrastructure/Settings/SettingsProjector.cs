/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Infrastructure.Settings
*文件名：SettingsProjector
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：全局技能/规则/MCP 的设置表与文件目录双向同步
*
*****************************************************************************/

namespace LubanAgentCore.Infrastructure.Settings;

/// <summary>
/// 单个文件内容：文本存 <see cref="Text"/>，二进制存 Base64 的 <see cref="Base64"/>。
/// </summary>
public sealed class SettingFileBlob
{
    /// <summary>文本内容（UTF-8）。</summary>
    [JsonPropertyName("text")]
    public string? Text { get; set; }

    /// <summary>二进制内容的 Base64。</summary>
    [JsonPropertyName("base64")]
    public string? Base64 { get; set; }
}

/// <summary>
/// 设置表与文件目录的衔接。
/// </summary>
/// <remarks>
/// 全局作用域：数据库为真源，<see cref="Project"/> 在启动时把库内容还原到目录；
/// 工作区作用域：文件为真源，<see cref="MirrorWorkspace"/> 只把目录内容写成
/// <c>&lt;键&gt;@&lt;workspaceId&gt;</c> 镜像，不反向覆盖文件。
/// 两个镜像方法只写设置表，<see cref="Project"/> 只写文件目录；它们都不做权限判断。
/// 镜像失败时留下标记，<see cref="Project"/> 据此跳过对应键，避免用旧库覆盖较新的文件。
/// </remarks>
public static class SettingsProjector
{
    /// <summary>全局技能设置键。</summary>
    public const string SkillKey = "skill.files";

    /// <summary>全局规则设置键。</summary>
    public const string RuleKey = "rule.files";

    /// <summary>全局 MCP 设置键。</summary>
    public const string McpKey = "mcp.files";

    private static readonly object Sync = new();

    private static readonly JsonSerializerOptions JsonOpts = new() { PropertyNameCaseInsensitive = true };

    private static readonly UTF8Encoding StrictUtf8 = new(encoderShouldEmitUTF8Identifier: false, throwOnInvalidBytes: true);

    /// <summary>镜像失败标记的文件名前缀；存在时对应键跳过启动投影。</summary>
    private const string MirrorFailedPrefix = ".mirror-failed-";

    /// <summary>把设置表中的全局技能/规则/MCP 投影到默认全局目录。</summary>
    /// <param name="store">设置存储。</param>
    public static void Project(ISettingStore store) => Project(store, GlobalLubanAgentPath.Root);

    /// <summary>把设置表中的全局技能/规则/MCP 投影到指定根目录。</summary>
    /// <param name="store">设置存储。</param>
    /// <param name="root">全局根目录（其下含 <c>skills</c> / <c>rules</c> / <c>mcps</c>）。</param>
    public static void Project(ISettingStore store, string root)
    {
        ArgumentNullException.ThrowIfNull(store);
        ArgumentException.ThrowIfNullOrWhiteSpace(root);

        lock (Sync)
        {
            var skills = ReadForProject(store, root, SkillKey);
            if (!string.IsNullOrWhiteSpace(skills)) ProjectSkills(skills, Path.Combine(root, "skills"));

            var rules = ReadForProject(store, root, RuleKey);
            if (!string.IsNullOrWhiteSpace(rules)) ProjectTextFiles(rules, Path.Combine(root, "rules"));

            var mcps = ReadForProject(store, root, McpKey);
            if (!string.IsNullOrWhiteSpace(mcps)) ProjectTextFiles(mcps, Path.Combine(root, "mcps"));
        }
    }

    /// <summary>把默认全局目录的指定类型镜像到设置表。</summary>
    /// <param name="store">设置存储。</param>
    /// <param name="key">设置键（<see cref="SkillKey"/> / <see cref="RuleKey"/> / <see cref="McpKey"/>）。</param>
    /// <param name="updateUser">更新人。</param>
    public static void MirrorGlobal(ISettingStore store, string key, string updateUser)
        => MirrorGlobal(store, key, GlobalLubanAgentPath.Root, updateUser);

    /// <summary>把指定全局根目录的指定类型镜像到设置表。</summary>
    /// <param name="store">设置存储。</param>
    /// <param name="key">设置键（<see cref="SkillKey"/> / <see cref="RuleKey"/> / <see cref="McpKey"/>）。</param>
    /// <param name="root">全局根目录。</param>
    /// <param name="updateUser">更新人。</param>
    public static void MirrorGlobal(ISettingStore store, string key, string root, string updateUser)
    {
        ArgumentNullException.ThrowIfNull(store);

        lock (Sync)
        {
            try
            {
                store.SetGlobal(key, Capture(key, root), updateUser);
                ClearMirrorFailure(root, key);
            }
            catch
            {
                // 文件已更新但库没写成：留标记让下次启动跳过投影，等重试成功再清掉
                MarkMirrorFailure(root, key);
                throw;
            }
        }
    }

    /// <summary>把工作区目录的指定类型镜像到 <c>&lt;键&gt;@&lt;workspaceId&gt;</c>。</summary>
    /// <param name="store">设置存储。</param>
    /// <param name="key">设置键（<see cref="SkillKey"/> / <see cref="RuleKey"/> / <see cref="McpKey"/>）。</param>
    /// <param name="workspaceRoot">工作区根目录。</param>
    /// <param name="workspaceId">工作区标识。</param>
    /// <param name="updateUser">更新人。</param>
    public static void MirrorWorkspace(ISettingStore store, string key, string workspaceRoot, string workspaceId, string updateUser)
    {
        ArgumentNullException.ThrowIfNull(store);
        ArgumentException.ThrowIfNullOrWhiteSpace(workspaceId);

        lock (Sync)
        {
            // 工作区的技能/规则/MCP 目录固定在 <工作区>/.luban-agent 下
            store.SetGlobal($"{key}@{workspaceId}", Capture(key, Path.Combine(workspaceRoot, ".luban-agent")), updateUser);
        }
    }

    /// <summary>读取投影用的库值；该键上次镜像失败时返回 null，保留磁盘上的较新文件。</summary>
    private static string? ReadForProject(ISettingStore store, string root, string key)
    {
        if (File.Exists(MirrorFailurePath(root, key)))
        {
            Logger.Warn($"设置键 {key} 上次镜像失败，保留磁盘文件，跳过启动投影");
            return null;
        }

        return store.GetGlobal(key);
    }

    private static string MirrorFailurePath(string root, string key)
        => Path.Combine(root, MirrorFailedPrefix + key);

    private static void MarkMirrorFailure(string root, string key)
    {
        try
        {
            File.WriteAllText(MirrorFailurePath(root, key), DateTimeOffset.Now.ToString("O"));
        }
        catch (Exception ex)
        {
            Logger.Error($"写入镜像失败标记失败：{key}", ex);
        }
    }

    private static void ClearMirrorFailure(string root, string key)
    {
        try
        {
            var path = MirrorFailurePath(root, key);
            if (File.Exists(path)) File.Delete(path);
        }
        catch (Exception ex)
        {
            Logger.Warn($"清理镜像失败标记失败：{key} ({ex.Message})");
        }
    }

    // ---------------- 投影：设置表 -> 目录 ----------------

    private static void ProjectSkills(string json, string skillsRoot)
    {
        var map = Deserialize<Dictionary<string, Dictionary<string, SettingFileBlob>>>(json);
        if (map is null) return;

        foreach (var (id, files) in map)
        {
            if (!IsSafeSegment(id) || files is null) continue;

            var dir = Path.Combine(skillsRoot, id);
            foreach (var (relativePath, blob) in files)
            {
                if (blob is null) continue;

                var target = ResolveRelativePath(dir, relativePath);
                if (target is null) continue;

                var bytes = blob.Base64 is not null
                    ? Convert.FromBase64String(blob.Base64)
                    : Encoding.UTF8.GetBytes(blob.Text ?? "");
                WriteAtomic(target, bytes);
            }
        }
    }

    private static void ProjectTextFiles(string json, string dir)
    {
        var map = Deserialize<Dictionary<string, string>>(json);
        if (map is null) return;

        foreach (var (key, text) in map)
        {
            if (!IsSafeSegment(key)) continue;

            WriteAtomic(Path.Combine(dir, key + ".json"), Encoding.UTF8.GetBytes(text ?? ""));
        }
    }

    private static T? Deserialize<T>(string json)
        where T : class
    {
        try
        {
            return JsonSerializer.Deserialize<T>(json, JsonOpts);
        }
        catch (JsonException ex)
        {
            Logger.Warn($"设置值不是合法 JSON，跳过投影：{ex.Message}");
            return null;
        }
    }

    private static string? ResolveRelativePath(string baseDir, string relativePath)
    {
        if (string.IsNullOrWhiteSpace(relativePath)) return null;

        var segments = relativePath
            .Replace('\\', '/')
            .Split('/', StringSplitOptions.RemoveEmptyEntries);
        if (segments.Length == 0) return null;
        if (segments.Any(static s => s == "." || s == "..")) return null;

        return Path.Combine(baseDir, string.Join(Path.DirectorySeparatorChar, segments));
    }

    private static void WriteAtomic(string path, byte[] bytes)
    {
        var dir = Path.GetDirectoryName(path);
        if (!string.IsNullOrEmpty(dir)) Directory.CreateDirectory(dir);

        var temp = path + ".tmp-" + Guid.NewGuid().ToString("N");
        File.WriteAllBytes(temp, bytes);
        File.Move(temp, path, overwrite: true);
    }

    // ---------------- 镜像：目录 -> 设置表 ----------------

    private static string Capture(string key, string root)
    {
        var (dirName, isSkillTree) = key switch
        {
            SkillKey => ("skills", true),
            RuleKey => ("rules", false),
            McpKey => ("mcps", false),
            _ => throw new ArgumentOutOfRangeException(nameof(key), key, "未知的设置键")
        };

        var dir = Path.Combine(root, dirName);
        return isSkillTree
            ? JsonSerializer.Serialize(CaptureSkills(dir), JsonOpts)
            : JsonSerializer.Serialize(CaptureTextFiles(dir), JsonOpts);
    }

    private static Dictionary<string, Dictionary<string, SettingFileBlob>> CaptureSkills(string dir)
    {
        var result = new Dictionary<string, Dictionary<string, SettingFileBlob>>(StringComparer.Ordinal);
        if (!Directory.Exists(dir)) return result;

        foreach (var skillDir in Directory.GetDirectories(dir))
        {
            var id = Path.GetFileName(skillDir);
            if (!IsSafeSegment(id)) continue;

            var files = new Dictionary<string, SettingFileBlob>(StringComparer.Ordinal);
            foreach (var file in Directory.GetFiles(skillDir, "*", SearchOption.AllDirectories))
            {
                try
                {
                    var relative = Path.GetRelativePath(skillDir, file).Replace('\\', '/');
                    files[relative] = Encode(File.ReadAllBytes(file));
                }
                catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
                {
                    Logger.Warn($"读取技能文件失败，跳过镜像：{file} ({ex.Message})");
                }
            }

            result[id] = files;
        }

        return result;
    }

    private static Dictionary<string, string> CaptureTextFiles(string dir)
    {
        var result = new Dictionary<string, string>(StringComparer.Ordinal);
        if (!Directory.Exists(dir)) return result;

        foreach (var file in Directory.GetFiles(dir, "*.json"))
        {
            try
            {
                result[Path.GetFileNameWithoutExtension(file)] = File.ReadAllText(file);
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
            {
                Logger.Warn($"读取配置文件失败，跳过镜像：{file} ({ex.Message})");
            }
        }

        return result;
    }

    private static SettingFileBlob Encode(byte[] bytes)
    {
        if (TryDecodeText(bytes, out var text)) return new SettingFileBlob { Text = text };

        return new SettingFileBlob { Base64 = Convert.ToBase64String(bytes) };
    }

    private static bool TryDecodeText(byte[] bytes, out string text)
    {
        try
        {
            text = StrictUtf8.GetString(bytes);
            return text.IndexOf('\0') < 0;
        }
        catch (DecoderFallbackException)
        {
            text = "";
            return false;
        }
    }

    private static bool IsSafeSegment(string? value)
        => !string.IsNullOrWhiteSpace(value)
           && value is not "." and not ".."
           && !value.Contains("..", StringComparison.Ordinal)
           && value.IndexOfAny(Path.GetInvalidFileNameChars()) < 0
           && !value.Contains(Path.DirectorySeparatorChar)
           && !value.Contains(Path.AltDirectorySeparatorChar);
}
