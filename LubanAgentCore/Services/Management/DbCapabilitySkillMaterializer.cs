/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management
*文件名：DbCapabilitySkillMaterializer
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：数据库型技能的本地物化缓存（内容哈希增量）
*
*****************************************************************************/

namespace LubanAgentCore.Services.Management;

/// <summary>
/// 把技能附件表物化到 <c>~/.luban-agent/cache/skills/&lt;user&gt;/&lt;assetKey&gt;</c>，
/// 供 <c>UseSkill</c> 告知模型真实技能目录（scripts / references 可被读取）。
/// </summary>
/// <remarks>
/// 每次构建只做「哈希比对 + 目录存在性」：库里的 <c>ContentHash</c> 与目录标记一致即直接复用，
/// 不再读取任何附件内容；不一致才重建。写入走临时目录 + 原子替换，避免并发构建读到半成品。
/// </remarks>
public sealed class DbCapabilitySkillMaterializer
{
    /// <summary>目录标记文件名（内容为构建时的哈希）。</summary>
    public const string MarkerFileName = ".contenthash";

    private static readonly ConcurrentDictionary<string, object> Gates = new(StringComparer.OrdinalIgnoreCase);

    private readonly string _cacheRoot;

    /// <summary>
    /// 创建物化器。
    /// </summary>
    /// <param name="cacheRoot">缓存根目录；默认 <c>~/.luban-agent/cache/skills</c>。</param>
    public DbCapabilitySkillMaterializer(string? cacheRoot = null)
    {
        _cacheRoot = string.IsNullOrWhiteSpace(cacheRoot)
            // 跟随产品数据根（支持 LUBAN_AGENT_HOME 隔离），与能力库 / 配置同根
            ? Path.Combine(AgentHome.Root, "cache", "skills")
            : cacheRoot;
    }

    /// <summary>
    /// 确保技能已物化并返回目录绝对路径。
    /// </summary>
    /// <param name="skillId">技能主键。</param>
    /// <param name="assetKey">稳定资产标识（目录名）；为空时退回 <c>skill-&lt;id&gt;</c>。</param>
    /// <param name="contentHash">库中记录的目录树哈希；为空表示该技能没有附件（返回 null）。</param>
    /// <param name="userId">归属用户（目录隔离）；为空时用 <c>shared</c>。</param>
    /// <returns>目录绝对路径；无附件或不可物化时返回 null。</returns>
    public string? Materialize(long skillId, string? assetKey, string? contentHash, string? userId = null)
    {
        if (string.IsNullOrWhiteSpace(contentHash)) return null;

        var key = SafeSegment(assetKey, $"skill-{skillId}");
        var user = SafeSegment(userId, "shared");
        var target = Path.Combine(_cacheRoot, user, key);
        var marker = Path.Combine(target, MarkerFileName);

        if (Directory.Exists(target) && File.Exists(marker)
            && string.Equals(ReadMarker(marker), contentHash, StringComparison.Ordinal))
        {
            return target;
        }

        lock (Gates.GetOrAdd(target, _ => new object()))
        {
            if (Directory.Exists(target) && File.Exists(marker)
                && string.Equals(ReadMarker(marker), contentHash, StringComparison.Ordinal))
            {
                return target;
            }

            var rows = CapabilityStore.ListSkillFileRowsAsync(skillId).GetAwaiter().GetResult();
            if (rows.Count == 0) return null;

            var actualHash = CapabilityContentHash.Compute(rows);

            var temp = target + ".tmp-" + Guid.NewGuid().ToString("N")[..8];
            try
            {
                Directory.CreateDirectory(temp);
                foreach (var row in rows)
                {
                    var relative = NormalizeRelative(row.RelativePath);
                    if (relative is null) continue;

                    var file = Path.Combine(temp, relative);
                    Directory.CreateDirectory(Path.GetDirectoryName(file)!);
                    File.WriteAllBytes(file, CapabilityContentHash.ToBytes(row));
                }

                File.WriteAllText(Path.Combine(temp, MarkerFileName), actualHash);

                ReplaceDirectory(temp, target);
                return target;
            }
            catch (Exception ex)
            {
                Logger.Warn($"物化技能目录失败（skillId={skillId}）：{ex.Message}");
                TryDelete(temp);
                return Directory.Exists(target) ? target : null;
            }
        }
    }

    /// <summary>
    /// 删除某用户的技能缓存目录（技能被删后调用，失败只记日志）。
    /// </summary>
    /// <param name="assetKey">资产标识。</param>
    /// <param name="userId">归属用户。</param>
    public void Delete(string? assetKey, string? userId)
    {
        try
        {
            var target = Path.Combine(_cacheRoot, SafeSegment(userId, "shared"), SafeSegment(assetKey, "unknown"));
            if (Directory.Exists(target)) Directory.Delete(target, recursive: true);
        }
        catch (Exception ex)
        {
            Logger.Debug($"清理技能缓存失败：{ex.Message}");
        }
    }

    private static void ReplaceDirectory(string temp, string target)
    {
        var backup = target + ".old-" + Guid.NewGuid().ToString("N")[..8];
        if (Directory.Exists(target))
        {
            Directory.Move(target, backup);
        }

        Directory.Move(temp, target);

        if (Directory.Exists(backup))
        {
            TryDelete(backup);
        }
    }

    private static void TryDelete(string dir)
    {
        try
        {
            if (Directory.Exists(dir)) Directory.Delete(dir, recursive: true);
        }
        catch
        {
            // 清理失败不影响主流程
        }
    }

    private static string? ReadMarker(string path)
    {
        try
        {
            return File.Exists(path) ? File.ReadAllText(path).Trim() : null;
        }
        catch
        {
            return null;
        }
    }

    /// <summary>目录名只允许安全字符：其余一律替换，防止路径逃逸。</summary>
    private static string SafeSegment(string? value, string fallback)
    {
        var raw = (value ?? "").Trim();
        if (raw.Length == 0) return fallback;

        var sb = new StringBuilder(raw.Length);
        foreach (var ch in raw)
        {
            sb.Append(char.IsAsciiLetterOrDigit(ch) || ch is '_' or '-' ? ch : '_');
        }

        var safe = sb.ToString().Trim('_');
        return safe.Length == 0 ? fallback : safe;
    }

    /// <summary>校验附件相对路径：拒绝绝对路径、盘符与 <c>..</c>。</summary>
    private static string? NormalizeRelative(string? path)
    {
        if (string.IsNullOrWhiteSpace(path)) return null;

        var normalized = path.Replace('\\', '/').Trim();
        if (normalized.StartsWith('/') || normalized.Contains(':')) return null;

        var segments = normalized.Split('/');
        if (segments.Any(s => s.Length == 0 || s == "." || s == "..")) return null;

        return string.Join('/', segments);
    }
}
