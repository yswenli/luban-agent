/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management
*文件名：CapabilityMigrator
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：能力资产迁移器，把旧文件/配置迁移进数据表
*
*=================================================
*修改标记
*修改时间：2026/12/16
*修改人： yswenli
*版本号： V1.0.0.0
*描述：内置技能目录保留在文件系统，迁移阶段跳过，避免删除阶段误删内置能力
*
*****************************************************************************/

using LubanAgentCore.Skills;

namespace LubanAgentCore.Services.Management;

/// <summary>
/// 迁移选项。
/// </summary>
public class CapabilityMigrationOptions
{
    /// <summary>
    /// 全局配置根目录（即 ~/.luban-agent）。skills 目录与 users/*/config.json 在此之下。
    /// </summary>
    public string GlobalConfigRoot { get; set; } = "";

    /// <summary>
    /// 归档输出目录。为空时落在 全局配置根/backup 下。
    /// </summary>
    public string? ArchiveRoot { get; set; }

    /// <summary>
    /// 是否真正删除源文件。false 时只演练（默认只演练）。
    /// </summary>
    public bool DeleteSource { get; set; }

    /// <summary>
    /// 系统内置条目的归属用户，即内置管理员 id。
    /// </summary>
    public string SystemOwnerUserId { get; set; } = "yswenli";
}

/// <summary>
/// 迁移结果。
/// </summary>
public class CapabilityMigrationResult
{
    /// <summary>归档包路径。</summary>
    public string? ArchivePath { get; set; }

    /// <summary>路径映射清单路径。</summary>
    public string? ManifestPath { get; set; }

    /// <summary>写入的规则条数。</summary>
    public int RulesWritten { get; set; }

    /// <summary>写入的技能条数。</summary>
    public int SkillsWritten { get; set; }

    /// <summary>写入的技能附件条数。</summary>
    public int SkillFilesWritten { get; set; }

    /// <summary>写入的 MCP 条数。</summary>
    public int McpsWritten { get; set; }

    /// <summary>已清空的 config.json 数量。</summary>
    public int ConfigFilesCleared { get; set; }

    /// <summary>已删除的源条目数。</summary>
    public int SourcesDeleted { get; set; }

    /// <summary>是否真正删除了源文件。</summary>
    public bool DeleteSource { get; set; }

    /// <summary>是否只演练。</summary>
    public bool DryRun => !DeleteSource;


    /// <summary>跳过的条目说明。</summary>
    public List<string> Skipped { get; } = [];

    /// <summary>
    /// 生成报告文本。
    /// </summary>
    public string ToReport()
    {
        var lines = new List<string>
        {
            DryRun ? "模式：演练（未删除任何文件）" : "模式：实际执行",
            $"归档：{ArchivePath ?? "(未生成)"}",
            $"清单：{ManifestPath ?? "(未生成)"}",
            $"规则：{RulesWritten}；技能：{SkillsWritten}；技能附件：{SkillFilesWritten}；MCP：{McpsWritten}",
            $"清空 config.json：{ConfigFilesCleared}；删除源条目：{SourcesDeleted}",
            $"跳过：{Skipped.Count}"
        };
        lines.AddRange(Skipped.Select(x => "  - " + x));
        return string.Join(Environment.NewLine, lines);
    }
}

/// <summary>
/// 能力资产迁移器。
/// 四个阶段不可调换：归档 → 写入 → 校验 → 删除。任一步失败即中止且不删除。
/// </summary>
public class CapabilityMigrator
{
    private readonly ICapabilityStore _store;

    /// <summary>
    /// 构造迁移器。
    /// </summary>
    /// <param name="store">能力存储。</param>
    public CapabilityMigrator(ICapabilityStore store)
    {
        _store = store;
    }

    /// <summary>
    /// 执行迁移。
    /// </summary>
    /// <param name="options">迁移选项。</param>
    /// <param name="ct">取消令牌。</param>
    public async Task<CapabilityMigrationResult> RunAsync(CapabilityMigrationOptions options, CancellationToken ct = default)
    {
        var result = new CapabilityMigrationResult { DeleteSource = options.DeleteSource };
        var root = options.GlobalConfigRoot;
        if (string.IsNullOrWhiteSpace(root) || !Directory.Exists(root))
        {
            throw new DirectoryNotFoundException($"全局配置根目录不存在：{root}");
        }

        // ---------- 收集来源 ----------
        var configs = LoadUserConfigs(root, result);
        var skillDirs = LoadSkillDirs(root, result);

        // ---------- 阶段 1：归档 ----------
        var archiveRoot = options.ArchiveRoot ?? Path.Combine(root, "backup");
        Directory.CreateDirectory(archiveRoot);
        var stamp = DateTime.Now.ToString("yyyyMMdd-HHmmss");
        var archivePath = Path.Combine(archiveRoot, $"capability-{stamp}.zip");
        var manifestPath = Path.Combine(archiveRoot, $"capability-{stamp}.manifest.json");
        var manifest = new List<object>();

        using (var zip = ZipFile.Open(archivePath, ZipArchiveMode.Create))
        {
            foreach (var (filePath, entryName) in EnumerateArchiveEntries(root, configs, skillDirs))
            {
                zip.CreateEntryFromFile(filePath, entryName, CompressionLevel.Optimal);
            }
        }

        result.ArchivePath = archivePath;
        result.ManifestPath = manifestPath;

        // ---------- 阶段 2：写入 ----------
        var writtenSignatures = new List<(string Kind, string Name, string Owner)>();
        foreach (var group in configs.GroupBy(x => x.OwnerUserId, StringComparer.OrdinalIgnoreCase))
        {
            var owner = group.Key;
            foreach (var cfg in group)
            {
                foreach (var rule in cfg.Rules)
                {
                    if (string.IsNullOrWhiteSpace(rule.Name))
                    {
                        result.Skipped.Add($"规则缺少名称：{cfg.ConfigPath}");
                        continue;
                    }

                    await _store.SaveAsync(CapabilityKind.Rule, new CapabilitySaveRequest
                    {
                        Name = rule.Name,
                        Description = rule.Description,
                        Visibility = CapabilityVisibility.System,
                        Enabled = rule.Enabled,
                        OwnerUserId = options.SystemOwnerUserId,
                        Extra = new Dictionary<string, string?>
                        {
                            ["actionTypePattern"] = rule.ActionTypePattern,
                            ["targetPattern"] = rule.TargetPattern,
                            ["action"] = rule.Action,
                            ["priority"] = rule.Priority.ToString(),
                            ["content"] = rule.Content
                        }
                    }, owner, true, ct).ConfigureAwait(false);

                    result.RulesWritten++;
                    writtenSignatures.Add((CapabilityKind.Rule, rule.Name, options.SystemOwnerUserId));
                }

                foreach (var mcp in cfg.Mcps)
                {
                    if (string.IsNullOrWhiteSpace(mcp.Name))
                    {
                        result.Skipped.Add($"MCP 缺少名称：{cfg.ConfigPath}");
                        continue;
                    }

                    await _store.SaveAsync(CapabilityKind.Mcp, new CapabilitySaveRequest
                    {
                        Name = mcp.Name,
                        Description = mcp.Description,
                        Visibility = CapabilityVisibility.System,
                        Enabled = mcp.Enabled,
                        OwnerUserId = options.SystemOwnerUserId,
                        Extra = new Dictionary<string, string?>
                        {
                            ["transport"] = mcp.Transport,
                            ["command"] = mcp.Command,
                            ["url"] = mcp.Url,
                            ["args"] = JsonSerializer.Serialize(mcp.Args),
                            ["headers"] = JsonSerializer.Serialize(mcp.Headers),
                            ["environment"] = JsonSerializer.Serialize(mcp.Environment)
                        }
                    }, owner, true, ct).ConfigureAwait(false);

                    result.McpsWritten++;
                    writtenSignatures.Add((CapabilityKind.Mcp, mcp.Name, options.SystemOwnerUserId));
                }

                foreach (var skill in cfg.Skills)
                {
                    if (string.IsNullOrWhiteSpace(skill.Name))
                    {
                        result.Skipped.Add($"技能缺少名称：{cfg.ConfigPath}");
                        continue;
                    }

                    await _store.SaveAsync(CapabilityKind.Skill, new CapabilitySaveRequest
                    {
                        Name = skill.Name,
                        Description = skill.Description,
                        Visibility = CapabilityVisibility.System,
                        Enabled = skill.Enabled,
                        OwnerUserId = options.SystemOwnerUserId,
                        Extra = new Dictionary<string, string?>
                        {
                            ["category"] = skill.Category,
                            ["promptTemplate"] = skill.PromptTemplate,
                            ["triggerKeywords"] = JsonSerializer.Serialize(skill.TriggerKeywords),
                            ["examples"] = JsonSerializer.Serialize(skill.Examples)
                        }
                    }, owner, true, ct).ConfigureAwait(false);

                    result.SkillsWritten++;
                    writtenSignatures.Add((CapabilityKind.Skill, skill.Name, options.SystemOwnerUserId));
                }
            }
        }

        foreach (var dir in skillDirs)
        {
            var (files, binary) = ReadSkillFiles(dir.Path);
            var content = files.FirstOrDefault(x => x.RelativePath.Equals("SKILL.md", StringComparison.OrdinalIgnoreCase))?.Content
                          ?? files.FirstOrDefault()?.Content;

            // 迁移进表后运行时不再读文件：必须同时写 AssetKey 与 ContentHash，
            // 否则物化器拿不到内容哈希、该技能的 references/scripts 目录不可用。
            var contentHash = CapabilityContentHash.Compute(files.Select(f => (
                f.RelativePath,
                f.IsBinary ? Convert.FromBase64String(f.Content ?? "") : Encoding.UTF8.GetBytes(f.Content ?? ""))));

            var skillName = Path.GetFileName(dir.Path);
            var saved = await _store.SaveAsync(CapabilityKind.Skill, new CapabilitySaveRequest
            {
                Name = skillName,
                Description = $"{dir.Path}（{files.Count} 个文件）",
                Visibility = CapabilityVisibility.System,
                Enabled = true,
                OwnerUserId = options.SystemOwnerUserId,
                Extra = new Dictionary<string, string?>
                {
                    ["content"] = content,
                    ["promptTemplate"] = content,
                    ["assetKey"] = CapabilityStore.BuildAssetKey(skillName),
                    ["contentHash"] = contentHash
                }
            }, options.SystemOwnerUserId, true, ct).ConfigureAwait(false);

            await _store.SaveSkillFilesAsync(saved.Id, files.Select(f => new CapabilitySkillFileInput
            {
                RelativePath = f.RelativePath,
                Content = f.Content,
                IsBinary = f.IsBinary,
                Size = f.Size
            }).ToList()).ConfigureAwait(false);

            result.SkillsWritten++;
            result.SkillFilesWritten += files.Count;
            writtenSignatures.Add((CapabilityKind.Skill, saved.Name, options.SystemOwnerUserId));
            manifest.Add(new { kind = "skillDir", source = dir.Path, skillId = saved.Id, files = files.Count, binary });
        }

        // ---------- 阶段 3：校验 ----------
        var verifyProblems = new List<string>();
        foreach (var (kind, name, owner) in writtenSignatures)
        {
            var list = await _store.ListAsync(kind, options.SystemOwnerUserId, true, owner, ct).ConfigureAwait(false);
            if (!list.Any(x => string.Equals(x.Name, name, StringComparison.Ordinal)))
            {
                verifyProblems.Add($"{kind}/{name}");
            }
        }

        foreach (var dir in skillDirs)
        {
            var expected = Directory.EnumerateFiles(dir.Path, "*", SearchOption.AllDirectories).Count();
            var list = await _store.ListAsync(CapabilityKind.Skill, options.SystemOwnerUserId, true, options.SystemOwnerUserId, ct).ConfigureAwait(false);
            var item = list.FirstOrDefault(x => string.Equals(x.Name, Path.GetFileName(dir.Path), StringComparison.Ordinal));
            var actual = item is null ? -1 : Convert.ToInt32(item.Extra.GetValueOrDefault("fileCount") ?? 0, CultureInfo.InvariantCulture);
            if (actual != expected)
            {
                verifyProblems.Add($"skill/{Path.GetFileName(dir.Path)} 附件数 {actual} ≠ 源文件数 {expected}");
            }
        }

        if (verifyProblems.Count > 0)
        {
            throw new InvalidOperationException(
                "迁移校验失败，已中止且未删除任何文件：" + string.Join("；", verifyProblems));
        }

        // ---------- 清单落盘（回滚依据）----------
        foreach (var dir in skillDirs)
        {
            manifest.Add(new { kind = "skillDirSource", path = dir.Path, name = Path.GetFileName(dir.Path) });
        }

        File.WriteAllText(manifestPath, JsonSerializer.Serialize(manifest, new JsonSerializerOptions { WriteIndented = true }), Encoding.UTF8);

        if (!options.DeleteSource)
        {
            return result;
        }

        // ---------- 阶段 4：删除 ----------
        foreach (var cfg in configs)
        {
            try
            {
                var json = File.ReadAllText(cfg.ConfigPath);
                var node = JsonNode.Parse(json)?.AsObject();
                if (node is null)
                {
                    continue;
                }

                node["CustomRules"] = new JsonArray();
                node["CustomSkills"] = new JsonArray();
                node["McpServers"] = new JsonArray();
                File.WriteAllText(cfg.ConfigPath, node.ToJsonString(new JsonSerializerOptions { WriteIndented = true }), new UTF8Encoding(false));
                result.ConfigFilesCleared++;
            }
            catch (Exception ex) when (ex is IOException or JsonException)
            {
                result.Skipped.Add($"清空失败（已保留原文件）：{cfg.ConfigPath} — {ex.Message}");
            }
        }

        foreach (var dir in skillDirs)
        {
            try
            {
                Directory.Delete(dir.Path, true);
                result.SourcesDeleted++;
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
            {
                result.Skipped.Add($"删除失败（已保留原目录）：{dir.Path} — {ex.Message}");
            }
        }

        return result;
    }

    private static List<UserConfigSource> LoadUserConfigs(string root, CapabilityMigrationResult result)
    {
        var list = new List<UserConfigSource>();
        var usersDir = Path.Combine(root, "users");
        if (!Directory.Exists(usersDir))
        {
            return list;
        }

        foreach (var userDir in Directory.EnumerateDirectories(usersDir))
        {
            var configPath = Path.Combine(userDir, "config.json");
            if (!File.Exists(configPath))
            {
                continue;
            }

            try
            {
                var doc = JsonNode.Parse(File.ReadAllText(configPath))?.AsObject();
                if (doc is null)
                {
                    continue;
                }

                var owner = Path.GetFileName(userDir);
                list.Add(new UserConfigSource
                {
                    OwnerUserId = owner,
                    ConfigPath = configPath,
                    Rules = ReadArray<CustomRuleConfig>(doc, "CustomRules"),
                    Skills = ReadArray<CustomSkillConfig>(doc, "CustomSkills"),
                    Mcps = ReadArray<McpServerConfig>(doc, "McpServers")
                });
            }
            catch (Exception ex) when (ex is IOException or JsonException)
            {
                result.Skipped.Add($"config.json 解析失败：{configPath} — {ex.Message}");
            }
        }

        return list;
    }

    private static List<T> ReadArray<T>(JsonObject doc, string key)
    {
        if (!doc.TryGetPropertyValue(key, out var node) || node is not JsonArray arr)
        {
            return [];
        }

        try
        {
            return arr.Deserialize<List<T>>() ?? [];
        }
        catch (JsonException)
        {
            return [];
        }
    }

    private static List<SkillDirSource> LoadSkillDirs(string root, CapabilityMigrationResult result)
    {
        var skillsDir = Path.Combine(root, "skills");
        if (!Directory.Exists(skillsDir))
        {
            return [];
        }

        var list = new List<SkillDirSource>();
        foreach (var dir in Directory.EnumerateDirectories(skillsDir))
        {
            var name = Path.GetFileName(dir);

            // 内置技能由 BuiltinSkillPack 按文件播种并在运行期始终从目录加载，
            // 不能迁入数据表，更不能在删除阶段移除，否则内置能力会消失。
            if (BuiltinSkillPack.SkillIds.Contains(name))
            {
                result.Skipped.Add($"内置技能保留在文件系统，未迁移：{dir}");
                continue;
            }

            if (Directory.EnumerateFiles(dir, "*", SearchOption.AllDirectories).Any())
            {
                list.Add(new SkillDirSource { Path = dir });
            }
            else
            {
                result.Skipped.Add($"空技能目录已跳过：{dir}");
            }
        }

        return list;
    }

    private static IEnumerable<(string FilePath, string EntryName)> EnumerateArchiveEntries(
        string root,
        List<UserConfigSource> configs,
        List<SkillDirSource> skillDirs)
    {
        foreach (var cfg in configs)
        {
            yield return (cfg.ConfigPath, Path.GetRelativePath(root, cfg.ConfigPath).Replace('\\', '/'));
        }

        foreach (var dir in skillDirs)
        {
            foreach (var file in Directory.EnumerateFiles(dir.Path, "*", SearchOption.AllDirectories))
            {
                yield return (file, Path.GetRelativePath(root, file).Replace('\\', '/'));
            }
        }
    }

    private static (List<SkillFilePayload> Files, bool HasBinary) ReadSkillFiles(string dir)
    {
        var files = new List<SkillFilePayload>();
        var hasBinary = false;
        foreach (var path in Directory.EnumerateFiles(dir, "*", SearchOption.AllDirectories))
        {
            var rel = Path.GetRelativePath(dir, path).Replace('\\', '/');
            var bytes = File.ReadAllBytes(path);
            var isBinary = IsBinary(bytes);
            hasBinary |= isBinary;
            files.Add(new SkillFilePayload
            {
                RelativePath = rel,
                Content = isBinary ? Convert.ToBase64String(bytes) : Encoding.UTF8.GetString(bytes),
                IsBinary = isBinary,
                Size = bytes.LongLength
            });
        }

        return (files, hasBinary);
    }

    private static bool IsBinary(byte[] bytes)
    {
        var len = Math.Min(bytes.Length, 8000);
        for (var i = 0; i < len; i++)
        {
            if (bytes[i] == 0)
            {
                return true;
            }
        }

        return false;
    }

    private sealed class UserConfigSource
    {
        public string OwnerUserId { get; init; } = "";

        public string ConfigPath { get; init; } = "";

        public List<CustomRuleConfig> Rules { get; init; } = [];

        public List<CustomSkillConfig> Skills { get; init; } = [];

        public List<McpServerConfig> Mcps { get; init; } = [];
    }

    private sealed class SkillDirSource
    {
        public string Path { get; init; } = "";
    }

    private sealed class SkillFilePayload
    {
        public string RelativePath { get; init; } = "";

        public string? Content { get; init; }

        public bool IsBinary { get; init; }

        public long Size { get; init; }
    }
}