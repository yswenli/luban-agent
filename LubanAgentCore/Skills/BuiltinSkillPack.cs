/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Skills
*文件名： BuiltinSkillPack
*版本号： V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/1
*描述：内置技能包——随程序集发布的 superpowers 技能树，按工作区播种到 .luban-agent/skills
*
*****************************************************************************/

namespace LubanAgentCore.Skills;

using System.Security.Cryptography;
using System.Text.Json;
using LubanAgentCore.Configuration;

/// <summary>
/// 内置技能包：整棵技能目录随程序集内嵌，工作区初始化时播种到 <c>.luban-agent/skills</c>。
/// </summary>
/// <remarks>
/// <para>
/// 资源名固定为 <c>LubanAgentCore.Skills.Builtin/&lt;技能目录&gt;/&lt;相对路径&gt;</c>，
/// 由 csproj 的 <c>LogicalName</c> 生成；装载时按路径还原目录结构。
/// </para>
/// <para>
/// 覆盖策略与旧的内置技能播种一致：只刷新「用户没改过」的副本。
/// 用 <c>.seeded-superpowers.json</c> 记录上次播种时每个文件的哈希；
/// 哈希一致才允许覆盖，用户改过的文件保留、被用户删掉的文件不回填。
/// 升级迁移：工作区里由旧版「硬编码内置技能」播种的 <c>SKILL.md</c>
/// 记在框架的 <c>.seeded.json</c> 中，哈希命中同样视为可覆盖的旧副本。
/// </para>
/// <para>
/// 播种是尽力而为：单个文件失败只记日志，不影响工作区初始化。
/// </para>
/// </remarks>
internal static class BuiltinSkillPack
{
    /// <summary>嵌入资源名前缀（与 csproj 中的 LogicalName 保持一致）。</summary>
    internal const string ResourcePrefix = "LubanAgentCore.Skills.Builtin/";

    /// <summary>技能包播种清单文件名（位于技能根目录）。</summary>
    internal const string ManifestFileName = ".seeded-superpowers.json";

    /// <summary>旧版硬编码内置技能的播种清单文件名（只用于升级迁移时识别旧副本）。</summary>
    private const string FrameworkSeedManifestFileName = ".seeded.json";

    private static readonly object SyncGate = new();

    private static readonly Lazy<IReadOnlyList<PackFile>> PackFiles =
        new(ReadCore, LazyThreadSafetyMode.ExecutionAndPublication);

    /// <summary>技能包内的全部技能 Id（目录名，忽略大小写）。</summary>
    internal static IReadOnlySet<string> SkillIds { get; } =
        PackFiles.Value.Select(file => file.SkillId).ToHashSet(StringComparer.OrdinalIgnoreCase);

    /// <summary>技能包内的全部文件。</summary>
    internal static IReadOnlyList<PackFile> Files => PackFiles.Value;

    /// <summary>
    /// 按工作区技能目录播种技能包。
    /// </summary>
    /// <param name="skillsDir">技能根目录，通常是 <c>&lt;工作区&gt;/.luban-agent/skills</c>。</param>
    internal static void Sync(string skillsDir) => Sync(skillsDir, PackFiles.Value);

    /// <summary>
    /// 按给定文件集合播种（单测注入合成清单用）。
    /// </summary>
    /// <param name="skillsDir">技能根目录。</param>
    /// <param name="files">要播种的文件集合。</param>
    internal static void Sync(string skillsDir, IReadOnlyList<PackFile> files)
    {
        if (string.IsNullOrWhiteSpace(skillsDir) || files.Count == 0) return;

        string root;
        try
        {
            root = Path.GetFullPath(skillsDir);
        }
        catch (Exception ex)
        {
            Logger.Warn($"内置技能包目录非法，跳过播种：{skillsDir}（{ex.Message}）");
            return;
        }

        lock (SyncGate)
        {
            var manifestPath = Path.Combine(root, ManifestFileName);
            var manifest = ReadManifest(manifestPath);
            var frameworkSeed = ReadManifest(Path.Combine(root, FrameworkSeedManifestFileName));
            var next = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);

            var written = 0;
            var kept = 0;
            var failed = 0;

            foreach (var file in files)
            {
                try
                {
                    var relative = NormalizeRelativePath(file.RelativePath);
                    if (relative is null)
                    {
                        kept++;
                        continue;
                    }

                    var target = Path.GetFullPath(Path.Combine(root, relative));
                    if (!IsWithin(root, target))
                    {
                        kept++;
                        continue;
                    }

                    var contentHash = Hash(file.Content);

                    if (!File.Exists(target))
                    {
                        // 清单记过但文件不在：用户主动删除，不回填
                        if (manifest.ContainsKey(relative))
                        {
                            kept++;
                            continue;
                        }

                        Directory.CreateDirectory(Path.GetDirectoryName(target)!);
                        File.WriteAllBytes(target, file.Content);
                        next[relative] = contentHash;
                        written++;
                        continue;
                    }

                    var actualHash = Hash(File.ReadAllBytes(target));
                    if (string.Equals(actualHash, contentHash, StringComparison.Ordinal))
                    {
                        // 已是最新内置内容：刷新基线（首次迁移或清单丢失时也能建立）
                        next[relative] = contentHash;
                        continue;
                    }

                    if (IsUnmodifiedSeed(relative, actualHash, manifest, frameworkSeed))
                    {
                        File.WriteAllBytes(target, file.Content);
                        next[relative] = contentHash;
                        written++;
                        continue;
                    }

                    // 用户改过：保留，且不写清单（此后不再视为可覆盖副本）
                    kept++;
                }
                catch (Exception ex)
                {
                    failed++;
                    Logger.Warn($"写入内置技能文件失败：{file.RelativePath}（{ex.Message}）");
                }
            }

            if (!SameManifest(manifest, next)) WriteManifest(manifestPath, next);

            if (written > 0 || failed > 0)
            {
                Logger.Info($"内置技能包已同步：写入 {written}，保留 {kept}，失败 {failed}（{root}）");
            }
        }
    }

    /// <summary>
    /// 读取程序集里的技能包资源。
    /// </summary>
    /// <returns>按相对路径排序的文件集合；资源缺失时返回空集合。</returns>
    private static IReadOnlyList<PackFile> ReadCore()
    {
        var assembly = typeof(BuiltinSkillPack).Assembly;
        var files = new List<PackFile>();

        foreach (var name in assembly.GetManifestResourceNames())
        {
            if (!name.StartsWith(ResourcePrefix, StringComparison.Ordinal)) continue;

            // LogicalName 里 %(RecursiveDir) 的目录分隔符随构建平台变化（Windows 为 '\\'）
            var relative = name[ResourcePrefix.Length..].Replace('\\', '/').Trim('/');
            var slash = relative.IndexOf('/');
            if (slash <= 0 || slash == relative.Length - 1) continue; // 根级文件不是技能

            using var stream = assembly.GetManifestResourceStream(name);
            if (stream is null) continue;

            using var buffer = new MemoryStream();
            stream.CopyTo(buffer);
            files.Add(new PackFile(relative[..slash], relative, buffer.ToArray()));
        }

        if (files.Count == 0)
        {
            Logger.Warn("内置技能包资源缺失：程序集里没有找到任何技能文件。");
        }

        return files.OrderBy(file => file.RelativePath, StringComparer.OrdinalIgnoreCase).ToList();
    }

    /// <summary>
    /// 判断已存在的文件是否仍是「宿主播种、用户未改过」的副本。
    /// </summary>
    /// <param name="relative">相对路径（<c>/</c> 分隔）。</param>
    /// <param name="actualHash">目标文件当前内容的哈希。</param>
    /// <param name="manifest">技能包自己的播种清单。</param>
    /// <param name="frameworkSeed">旧版硬编码内置技能的播种清单。</param>
    /// <returns>可安全覆盖返回 true。</returns>
    private static bool IsUnmodifiedSeed(
        string relative, string actualHash,
        IReadOnlyDictionary<string, string> manifest,
        IReadOnlyDictionary<string, string> frameworkSeed)
    {
        if (manifest.TryGetValue(relative, out var recorded)
            && string.Equals(recorded, actualHash, StringComparison.Ordinal))
        {
            return true;
        }

        // 升级迁移：旧版播种的 <技能>/SKILL.md 记在框架清单里（键为技能 Id）
        if (relative.LastIndexOf('/') != relative.IndexOf('/')) return false;
        if (!relative.EndsWith("/SKILL.md", StringComparison.OrdinalIgnoreCase)) return false;

        var skillId = relative[..relative.IndexOf('/')];
        return frameworkSeed.TryGetValue(skillId, out var seedHash)
               && string.Equals(seedHash, actualHash, StringComparison.Ordinal);
    }

    /// <summary>
    /// 规整相对路径；根目录、<c>.</c>、<c>..</c>、盘符等一律判为非法。
    /// </summary>
    /// <param name="path">待检查的相对路径。</param>
    /// <returns>规整后的 <c>/</c> 分隔路径；非法时返回 null。</returns>
    private static string? NormalizeRelativePath(string? path)
    {
        if (string.IsNullOrWhiteSpace(path)) return null;

        var normalized = path.Replace('\\', '/').Trim();
        if (normalized.StartsWith('/') || normalized.Contains(':')) return null;

        var segments = normalized.Split('/');
        if (segments.Any(segment =>
                segment.Length == 0
                || segment == "."
                || segment == ".."))
        {
            return null;
        }

        return string.Join('/', segments);
    }

    /// <summary>判断目标路径是否仍在技能根目录内。</summary>
    private static bool IsWithin(string root, string path)
    {
        var prefix = root.TrimEnd(Path.DirectorySeparatorChar) + Path.DirectorySeparatorChar;
        // Windows 路径不区分大小写，类 Unix 区分
        var comparison = OperatingSystem.IsWindows()
            ? StringComparison.OrdinalIgnoreCase
            : StringComparison.Ordinal;
        return path.StartsWith(prefix, comparison);
    }

    /// <summary>与旧播种清单一致的哈希：UTF-8 内容的 SHA256 大写十六进制。</summary>
    private static string Hash(byte[] content)
        => Convert.ToHexString(SHA256.HashData(content));

    private static Dictionary<string, string> ReadManifest(string path)
    {
        try
        {
            if (!File.Exists(path))
            {
                return new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
            }

            var map = JsonSerializer.Deserialize(File.ReadAllText(path), ConfigJsonContext.Default.DictionaryStringString);
            return map is null
                ? new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
                : new Dictionary<string, string>(map, StringComparer.OrdinalIgnoreCase);
        }
        catch (Exception ex)
        {
            // 清单损坏按「无记录」处理：既有文件一律保留，不冒覆盖用户改动的风险
            Logger.Warn($"读取技能包播种清单失败，按无记录处理：{path}（{ex.Message}）");
            return new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        }
    }

    private static bool SameManifest(
        IReadOnlyDictionary<string, string> left, IReadOnlyDictionary<string, string> right)
    {
        if (left.Count != right.Count) return false;

        foreach (var pair in right)
        {
            if (!left.TryGetValue(pair.Key, out var value)
                || !string.Equals(value, pair.Value, StringComparison.Ordinal))
            {
                return false;
            }
        }

        return true;
    }

    private static void WriteManifest(string path, Dictionary<string, string> hashes)
    {
        try
        {
            var ordered = hashes
                .OrderBy(pair => pair.Key, StringComparer.OrdinalIgnoreCase)
                .ToDictionary(pair => pair.Key, pair => pair.Value, StringComparer.OrdinalIgnoreCase);
            File.WriteAllText(path, JsonSerializer.Serialize(ordered, ConfigJsonContext.Default.DictionaryStringString));
        }
        catch (Exception ex)
        {
            Logger.Warn($"写入技能包播种清单失败：{path}（{ex.Message}）");
        }
    }

    /// <summary>技能包内的一个文件。</summary>
    /// <param name="SkillId">所属技能目录名（资源路径的第一段）。</param>
    /// <param name="RelativePath">相对技能根目录的路径（<c>/</c> 分隔）。</param>
    /// <param name="Content">文件原始内容。</param>
    internal sealed record PackFile(string SkillId, string RelativePath, byte[] Content);
}