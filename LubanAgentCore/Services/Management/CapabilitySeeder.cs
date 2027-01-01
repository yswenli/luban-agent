/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management
*文件名：CapabilitySeeder
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：内置技能 / 内置规则 seed 进能力表（幂等、可升级、保留启停）
*
*****************************************************************************/

namespace LubanAgentCore.Services.Management;

using System.Reflection;
using LubanAgentCore.Skills;

/// <summary>
/// 内置能力种子：把内置技能包（嵌入资源）、代码内置技能、代码内置规则写进能力表。
/// </summary>
/// <remarks>
/// <para>
/// 幂等口径：以 <c>Source=builtin</c> + <c>AssetKey</c> 定位行；<c>SeedVersion</c> 未变则不动，
/// 变了只刷新内容与附件、<b>不覆盖</b> <c>Enabled</c>（用户/管理员的停用状态必须保留）。
/// </para>
/// <para>
/// 命名冲突：内置包与代码内置同名时两边都保留，后者按 <c>name1</c>、<c>name2</c>… 自动改名
/// （AssetKey 同步加 <c>-1</c>、<c>-2</c>），符合「保留两者」的既定口径。
/// </para>
/// <para>
/// 已从清单中移除的旧内置行只置 <c>Enabled=false</c>，不物理删除，便于回滚与历史引用。
/// </para>
/// </remarks>
public sealed class CapabilitySeeder
{
    /// <summary>内置条目的归属用户（系统）。</summary>
    public const string SystemOwnerUserId = "system";

    private readonly CapabilitySkillRepository _skills = new();
    private readonly CapabilitySkillFileRepository _skillFiles = new();
    private readonly CapabilityRuleRepository _rules = new();
    private readonly BuiltinSkillCatalog? _codeSkills;
    private readonly BuiltinRuleCatalog? _codeRules;
    private readonly string _seedVersion;

    /// <summary>
    /// 进程内串行化：首启多用户并发准备（每个用户各触发一次 seed）时避免重复插入内置行。
    /// </summary>
    private static readonly SemaphoreSlim SeedGate = new(1, 1);

    /// <summary>
    /// 创建种子服务。
    /// </summary>
    /// <param name="codeSkills">代码内置技能目录；可为 null（仅 seed 内置包）。</param>
    /// <param name="codeRules">代码内置规则目录；可为 null（不 seed 规则）。</param>
    /// <param name="seedVersion">覆盖 seed 版本；默认取产品程序集版本。</param>
    public CapabilitySeeder(
        BuiltinSkillCatalog? codeSkills = null,
        BuiltinRuleCatalog? codeRules = null,
        string? seedVersion = null)
    {
        _codeSkills = codeSkills;
        _codeRules = codeRules;
        _seedVersion = seedVersion ?? ResolveVersion();
    }

    /// <summary>
    /// 执行 seed。
    /// </summary>
    /// <param name="ct">取消令牌。</param>
    /// <returns>过程消息（逐条可日志输出）。</returns>
    public async Task<List<string>> RunAsync(CancellationToken ct = default)
    {
        await SeedGate.WaitAsync(ct).ConfigureAwait(false);
        try
        {
            return await RunCoreAsync(ct).ConfigureAwait(false);
        }
        finally
        {
            SeedGate.Release();
        }
    }

    private async Task<List<string>> RunCoreAsync(CancellationToken ct)
    {
        var messages = new List<string>();

        var allSkills = await _skills.Context.Queryable<DbCapabilitySkill>().ToListAsync().ConfigureAwait(false);
        var existingSkills = allSkills
            .Where(x => string.Equals(x.Source, CapabilityAssetSource.Builtin, StringComparison.OrdinalIgnoreCase))
            .ToList();

        var definitions = CollectSkillDefinitions().ToList();

        var usedNames = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var usedKeys = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var row in allSkills)
        {
            // Source=builtin 的行都是 seed 自己的：不参与占位，否则带后缀的历史内置键（key-1）
            // 下次启动会再被当成已占用，导致同一技能反复生成新后缀行并把旧行停用。
            if (string.Equals(row.Source, CapabilityAssetSource.Builtin, StringComparison.OrdinalIgnoreCase)) continue;

            usedNames.Add(row.Name);
            if (!string.IsNullOrWhiteSpace(row.AssetKey)) usedKeys.Add(row.AssetKey!);
        }

        var seededKeys = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var written = 0;
        var updated = 0;

        foreach (var definition in definitions)
        {
            ct.ThrowIfCancellationRequested();

            var key = UniqueKey(definition.AssetKey, usedKeys);
            var existing = existingSkills.FirstOrDefault(x =>
                string.Equals(x.AssetKey, key, StringComparison.OrdinalIgnoreCase));

            // 已存在的行沿用库里名字（管理员可能手工改名）；新行才按去重规则取名
            var name = existing?.Name ?? UniqueName(definition.Name, usedNames);
            if (existing is not null) usedNames.Add(name);

            var contentHash = CapabilityContentHash.Compute(definition.Files.Select(f => (f.RelativePath, f.Content)));

            if (existing is null)
            {
                var entity = new DbCapabilitySkill
                {
                    OwnerUserId = SystemOwnerUserId,
                    Visibility = CapabilityVisibility.System,
                    Name = name,
                    Description = definition.Description,
                    Category = definition.Category,
                    TriggerKeywords = definition.TriggerKeywords,
                    PromptTemplate = definition.PromptTemplate,
                    Content = definition.Body,
                    Enabled = true,
                    Source = CapabilityAssetSource.Builtin,
                    AssetKey = key,
                    ContentHash = contentHash,
                    SeedVersion = _seedVersion
                };

                await _skills.Context.Insertable(entity).ExecuteCommandAsync().ConfigureAwait(false);
                await SaveFilesAsync(entity.Id, definition.Files).ConfigureAwait(false);
                seededKeys.Add(key);
                written++;
            }
            else
            {
                seededKeys.Add(key);
                if (string.Equals(existing.SeedVersion, _seedVersion, StringComparison.Ordinal)
                    && string.Equals(existing.ContentHash, contentHash, StringComparison.Ordinal))
                {
                    continue;
                }

                existing.Name = name;
                existing.Description = definition.Description;
                existing.Category = definition.Category;
                existing.TriggerKeywords = definition.TriggerKeywords;
                existing.PromptTemplate = definition.PromptTemplate;
                existing.Content = definition.Body;
                existing.ContentHash = contentHash;
                existing.SeedVersion = _seedVersion;

                await _skills.Context.Updateable(existing).ExecuteCommandAsync().ConfigureAwait(false);
                await SaveFilesAsync(existing.Id, definition.Files).ConfigureAwait(false);
                updated++;
            }
        }

        // 旧版内置项（清单里已不存在）：只停用，不删
        foreach (var row in existingSkills)
        {
            if (!string.IsNullOrWhiteSpace(row.AssetKey) && seededKeys.Contains(row.AssetKey!))
            {
                continue;
            }

            if (!row.Enabled) continue;

            row.Enabled = false;
            await _skills.Context.Updateable(row).UpdateColumns(x => new { x.Enabled }).ExecuteCommandAsync().ConfigureAwait(false);
        }

        messages.Add($"内置技能 seed 完成：新增 {written}，更新 {updated}（版本 {_seedVersion}）");

        messages.AddRange(await SeedRulesAsync(ct).ConfigureAwait(false));
        return messages;
    }

    private async Task<List<string>> SeedRulesAsync(CancellationToken ct)
    {
        if (_codeRules is null) return [];

        var existing = await _rules.Context.Queryable<DbCapabilityRule>()
            .Where(x => x.Source == CapabilityAssetSource.Builtin)
            .ToListAsync().ConfigureAwait(false);

        var written = 0;
        var updated = 0;
        var seededIds = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        foreach (var rule in _codeRules.All)
        {
            ct.ThrowIfCancellationRequested();

            seededIds.Add(rule.Id);

            var row = existing.FirstOrDefault(x =>
                string.Equals(x.AssetKey, rule.Id, StringComparison.OrdinalIgnoreCase));

            if (row is null)
            {
                await _rules.Context.Insertable(new DbCapabilityRule
                {
                    OwnerUserId = SystemOwnerUserId,
                    Visibility = CapabilityVisibility.System,
                    Name = rule.Name,
                    Description = rule.Description,
                    ActionTypePattern = "*",
                    TargetPattern = "*",
                    Action = "builtin",
                    Priority = rule.Priority,
                    Enabled = true,
                    Source = CapabilityAssetSource.Builtin,
                    AssetKey = rule.Id,
                    SeedVersion = _seedVersion
                }).ExecuteCommandAsync().ConfigureAwait(false);
                written++;
            }
            else if (!string.Equals(row.SeedVersion, _seedVersion, StringComparison.Ordinal))
            {
                row.Name = rule.Name;
                row.Description = rule.Description;
                row.Priority = rule.Priority;
                row.SeedVersion = _seedVersion;
                await _rules.Context.Updateable(row)
                    .UpdateColumns(x => new { x.Name, x.Description, x.Priority, x.SeedVersion })
                    .ExecuteCommandAsync().ConfigureAwait(false);
                updated++;
            }
        }

        // 已下线的旧内置规则同样只停用，不删除
        foreach (var row in existing)
        {
            if (!string.IsNullOrWhiteSpace(row.AssetKey) && seededIds.Contains(row.AssetKey!)) continue;
            if (!row.Enabled) continue;

            row.Enabled = false;
            await _rules.Context.Updateable(row).UpdateColumns(x => new { x.Enabled }).ExecuteCommandAsync().ConfigureAwait(false);
        }

        return [$"内置规则 seed 完成：新增 {written}，更新 {updated}"];
    }

    private async Task SaveFilesAsync(long skillId, IReadOnlyList<SeedFile> files)
    {
        await _skillFiles.Context.Deleteable<DbCapabilitySkillFile>()
            .Where(x => x.SkillId == skillId)
            .ExecuteCommandAsync().ConfigureAwait(false);

        if (files.Count == 0) return;

        var rows = files.Select(f => new DbCapabilitySkillFile
        {
            SkillId = skillId,
            RelativePath = f.RelativePath,
            Content = f.IsBinary ? Convert.ToBase64String(f.Content) : Encoding.UTF8.GetString(f.Content),
            IsBinary = f.IsBinary,
            Size = f.Content.Length
        }).ToList();

        await _skillFiles.Context.Insertable(rows).ExecuteCommandAsync().ConfigureAwait(false);
    }

    /// <summary>
    /// 收集待 seed 的技能定义：内置包优先，代码内置随后（同名自动改名）。
    /// </summary>
    private IEnumerable<SkillDefinition> CollectSkillDefinitions()
    {
        var pack = BuiltinSkillPack.Files
            .GroupBy(f => f.SkillId, StringComparer.OrdinalIgnoreCase)
            .Select(g => BuildPackDefinition(g.Key, g.ToList()));

        foreach (var definition in pack)
        {
            yield return definition;
        }

        if (_codeSkills is null) yield break;

        // 内置包已覆盖同名 Id（例如 superpowers 的 brainstorming）时不再重复 seed 代码内置，
        // 避免「同 Id 两行」被改名成 brainstorming-1、列表里出现两个同义技能。
        var packIds = BuiltinSkillPack.SkillIds;

        foreach (var skill in _codeSkills.All)
        {
            var id = string.IsNullOrWhiteSpace(skill.Id) ? CapabilityStore.BuildAssetKey(skill.Name) : skill.Id;
            if (packIds.Contains(id)) continue;

            var body = (skill.PromptTemplate ?? "").Trim();
            var full = new StringBuilder();
            full.AppendLine("---");
            full.AppendLine($"name: {skill.Name}");
            full.AppendLine($"description: {skill.Description}");
            full.AppendLine("---");
            full.AppendLine();
            full.AppendLine(body);

            var bytes = Encoding.UTF8.GetBytes(full.ToString());

            yield return new SkillDefinition(
                id,
                string.IsNullOrWhiteSpace(skill.Name) ? id : skill.Name,
                skill.Description ?? "",
                skill.Category ?? "builtin",
                string.Join(',', skill.TriggerKeywords ?? []),
                body,
                body,
                [new SeedFile("SKILL.md", bytes, false)]);
        }
    }

    private static SkillDefinition BuildPackDefinition(string skillId, IReadOnlyList<BuiltinSkillPack.PackFile> files)
    {
        var skillMd = files.FirstOrDefault(f =>
            string.Equals(f.RelativePath, $"{skillId}/SKILL.md", StringComparison.OrdinalIgnoreCase));

        var parsed = skillMd is null
            ? null
            : SkillMdParser.Parse(Encoding.UTF8.GetString(skillMd.Content), skillId, skillMd.RelativePath);

        var body = parsed?.PromptTemplate ?? "";

        var prefix = skillId + "/";
        var seedFiles = files.Select(f => new SeedFile(
            f.RelativePath.StartsWith(prefix, StringComparison.OrdinalIgnoreCase)
                ? f.RelativePath[prefix.Length..]
                : f.RelativePath,
            f.Content,
            false)).ToList();

        return new SkillDefinition(
            skillId,
            parsed?.Name ?? skillId,
            parsed?.Description ?? "",
            parsed?.Category ?? "builtin",
            string.Join(',', parsed?.TriggerKeywords ?? []),
            body,
            body,
            seedFiles);
    }

    private static string UniqueName(string name, HashSet<string> used)
    {
        var baseName = string.IsNullOrWhiteSpace(name) ? "builtin-skill" : name.Trim();
        if (used.Add(baseName)) return baseName;

        for (var i = 1; i < 1000; i++)
        {
            var candidate = $"{baseName}{i}";
            if (used.Add(candidate)) return candidate;
        }

        var fallback = $"{baseName}-{Guid.NewGuid():N}"[..Math.Min(64, baseName.Length + 33)];
        used.Add(fallback);
        return fallback;
    }

    private static string UniqueKey(string key, HashSet<string> used)
    {
        var baseKey = string.IsNullOrWhiteSpace(key) ? "builtin-skill" : key.Trim().ToLowerInvariant();
        if (used.Add(baseKey)) return baseKey;

        for (var i = 1; i < 1000; i++)
        {
            var candidate = $"{baseKey}-{i}";
            if (used.Add(candidate)) return candidate;
        }

        var fallback = $"{baseKey}-{Guid.NewGuid():N}"[..Math.Min(128, baseKey.Length + 33)];
        used.Add(fallback);
        return fallback;
    }

    private static string ResolveVersion()
    {
        var raw = typeof(CapabilitySeeder).Assembly
            .GetCustomAttribute<AssemblyInformationalVersionAttribute>()?.InformationalVersion
            ?? typeof(CapabilitySeeder).Assembly.GetName().Version?.ToString()
            ?? "0.0.0";

        var plus = raw.IndexOf('+');
        if (plus > 0) raw = raw[..plus];

        return raw.Length <= 32 ? raw : raw[..32];
    }

    private sealed record SeedFile(string RelativePath, byte[] Content, bool IsBinary);

    private sealed record SkillDefinition(
        string AssetKey,
        string Name,
        string Description,
        string Category,
        string TriggerKeywords,
        string PromptTemplate,
        string Body,
        IReadOnlyList<SeedFile> Files);
}
