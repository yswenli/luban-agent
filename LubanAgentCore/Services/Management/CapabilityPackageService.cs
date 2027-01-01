/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management
*文件名：CapabilityPackageService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：能力资产导入导出（技能 ZIP / MCP JSON），文件只作搬运载体，落点仍是能力表
*
*****************************************************************************/

namespace LubanAgentCore.Services.Management;

using System.IO.Compression;

/// <summary>
/// 能力资产导入导出。
/// </summary>
/// <remarks>
/// <para>
/// 数据库是唯一真源，本服务只负责「标准结构目录 / ZIP → 表」与「表 → ZIP / JSON」的搬运，
/// 运行期不会扫描工作区或全局目录。
/// </para>
/// <para>
/// 导入一律不覆盖既有条目（含内置）：同 Id / 同名时自动改名 <c>name1</c>、<c>name2</c>…，
/// 并在结果里回显 <see cref="CapabilityImportResult.Renamed"/>，符合「保留两者」的既定口径。
/// </para>
/// </remarks>
public sealed class CapabilityPackageService(
    ICapabilityStore store,
    ICapabilityChangeNotifier notifier)
{
    private const int MaxImportEntries = 500;
    private const long MaxImportTotalBytes = 16 * 1024 * 1024;

    /// <summary>
    /// 导入技能 ZIP：目录形态 <c>&lt;prefix&gt;/&lt;skill&gt;/SKILL.md</c>，同目录下其余文件作为附件一并入库。
    /// </summary>
    /// <param name="zip">ZIP 流。</param>
    /// <param name="userId">归属用户。</param>
    /// <param name="ct">取消令牌。</param>
    public async Task<CapabilityImportResult> ImportSkillsZipAsync(Stream zip, string userId, CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(zip);

        using var archive = new ZipArchive(zip, ZipArchiveMode.Read, leaveOpen: true);
        if (archive.Entries.Count > MaxImportEntries)
        {
            throw new InvalidOperationException($"ZIP 条目数超过上限 {MaxImportEntries}，请拆分后再导入。");
        }

        var entries = new List<(string Path, byte[] Content)>();
        var ignored = new List<string>();
        long totalBytes = 0;

        foreach (var entry in archive.Entries)
        {
            if (entry.FullName.EndsWith('/') || entry.FullName.EndsWith('\\')) continue;

            var normalized = entry.FullName.Replace('\\', '/').TrimStart('/');
            var segments = normalized.Split('/', StringSplitOptions.RemoveEmptyEntries);
            if (segments.Length < 2)
            {
                ignored.Add(normalized);
                continue;
            }

            totalBytes += entry.Length;
            if (totalBytes > MaxImportTotalBytes)
            {
                throw new InvalidOperationException($"ZIP 解压后总大小超过上限 {MaxImportTotalBytes / 1024 / 1024}MB，请拆分后再导入。");
            }

            using var ms = new MemoryStream();
            using (var source = entry.Open()) source.CopyTo(ms);
            entries.Add((string.Join('/', segments), ms.ToArray()));
        }

        // 技能根目录 = 最近的（最深的）含 SKILL.md 的祖先目录；子目录里的附件归到同一技能，
        // 不再按「文件的父目录」分组，避免 references/ scripts/ 被误拆成独立技能。
        var skillRoots = entries
            .Where(e => e.Path.EndsWith("/SKILL.md", StringComparison.OrdinalIgnoreCase))
            .Select(e => e.Path[..^"/SKILL.md".Length])
            .OrderByDescending(x => x.Length)
            .ToList();

        var groups = new Dictionary<string, List<(string RelativePath, byte[] Content)>>(StringComparer.OrdinalIgnoreCase);

        foreach (var (path, content) in entries)
        {
            var root = skillRoots.FirstOrDefault(r =>
                path.StartsWith(r + "/", StringComparison.OrdinalIgnoreCase));
            if (root is null)
            {
                ignored.Add(path);
                continue;
            }

            var relative = path[(root.Length + 1)..];

            if (!groups.TryGetValue(root, out var files))
            {
                groups[root] = files = [];
            }

            files.Add((relative, content));
        }

        var groupNames = groups.Keys.ToDictionary(
            root => root,
            root => root[(root.LastIndexOf('/') + 1)..],
            StringComparer.OrdinalIgnoreCase);

        var rows = await store.ListAsync(CapabilityKind.Skill, userId, false, null, ct).ConfigureAwait(false);
        var usedNames = new HashSet<string>(rows.Select(x => x.Name), StringComparer.OrdinalIgnoreCase);
        var usedKeys = new HashSet<string>(
            rows.Select(x => AsString(x, "assetKey")).Where(x => !string.IsNullOrWhiteSpace(x))!,
            StringComparer.OrdinalIgnoreCase);

        var imported = new List<string>();
        var renamed = new List<string>();
        var skipped = new List<string>();

        foreach (var (root, files) in groups)
        {
            ct.ThrowIfCancellationRequested();

            var saved = await SaveSkillGroupAsync(groupNames[root], files, userId, usedNames, usedKeys, null, renamed, skipped, ct).ConfigureAwait(false);
            if (saved is not null)
            {
                imported.Add(saved.Name);
            }
        }

        if (imported.Count > 0)
        {
            notifier.Notify(CapabilityKind.Skill);
        }

        return new CapabilityImportResult(imported, renamed, skipped, ignored);
    }

    /// <summary>
    /// 安装单个技能目录（技能市场引入用）：文件已按相对路径解好，直接落库。
    /// </summary>
    /// <param name="dir">目录名，仅用于兜底名称与 <c>assetKey</c>。</param>
    /// <param name="files">目录内文件（相对路径 + 字节内容），必须含 <c>SKILL.md</c>。</param>
    /// <param name="userId">归属用户。</param>
    /// <param name="options">装机选项（来源元数据 / 可见性 / 启停 / 覆盖目标）。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>落库结果；目录里没有 SKILL.md 时抛 <see cref="InvalidOperationException"/>。</returns>
    public async Task<SkillInstallResult> InstallSkillAsync(
        string dir,
        IReadOnlyList<(string RelativePath, byte[] Content)> files,
        string userId,
        SkillInstallOptions options,
        CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(files);
        ArgumentException.ThrowIfNullOrWhiteSpace(dir);
        ArgumentNullException.ThrowIfNull(options);

        if (files.Count > MaxImportEntries)
        {
            throw new InvalidOperationException($"技能文件数超过上限 {MaxImportEntries}，请拆分后再导入。");
        }

        if (files.Sum(f => (long)f.Content.Length) > MaxImportTotalBytes)
        {
            throw new InvalidOperationException($"技能解压后总大小超过上限 {MaxImportTotalBytes / 1024 / 1024}MB，请拆分后再导入。");
        }

        var renamed = new List<string>();
        var skipped = new List<string>();

        HashSet<string> usedNames = new(StringComparer.OrdinalIgnoreCase);
        HashSet<string> usedKeys = new(StringComparer.OrdinalIgnoreCase);
        if (options.OverwriteId <= 0)
        {
            var rows = await store.ListAsync(CapabilityKind.Skill, userId, false, null, ct).ConfigureAwait(false);
            usedNames = new HashSet<string>(rows.Select(x => x.Name), StringComparer.OrdinalIgnoreCase);
            usedKeys = new HashSet<string>(
                rows.Select(x => AsString(x, "assetKey")).Where(x => !string.IsNullOrWhiteSpace(x))!,
                StringComparer.OrdinalIgnoreCase);
        }

        var saved = await SaveSkillGroupAsync(dir, files.ToList(), userId, usedNames, usedKeys, options, renamed, skipped, ct)
                    .ConfigureAwait(false)
                    ?? throw new InvalidOperationException($"{dir}（缺少 SKILL.md）");

        notifier.Notify(CapabilityKind.Skill);
        return saved;
    }

    /// <summary>
    /// 落库单个技能目录：解析 SKILL.md、算内容哈希、写条目与附件。ZIP 导入与市场安装共用。
    /// </summary>
    /// <param name="dir">目录名。</param>
    /// <param name="files">目录内文件。</param>
    /// <param name="userId">归属用户。</param>
    /// <param name="usedNames">已占用名称集合（新增时用于改重名）。</param>
    /// <param name="usedKeys">已占用 <c>assetKey</c> 集合。</param>
    /// <param name="options">装机选项；<c>null</c> 表示普通 ZIP 导入。</param>
    /// <param name="renamed">改重名回显。</param>
    /// <param name="skipped">跳过回显。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>落库结果；缺少 SKILL.md 时返回 <c>null</c> 并写入 <paramref name="skipped"/>。</returns>
    private async Task<SkillInstallResult?> SaveSkillGroupAsync(
        string dir,
        List<(string RelativePath, byte[] Content)> files,
        string userId,
        HashSet<string> usedNames,
        HashSet<string> usedKeys,
        SkillInstallOptions? options,
        List<string> renamed,
        List<string> skipped,
        CancellationToken ct)
    {
        var skillFile = files.FirstOrDefault(f => string.Equals(f.RelativePath, "SKILL.md", StringComparison.OrdinalIgnoreCase));
        if (skillFile.Content is null)
        {
            skipped.Add($"{dir}（缺少 SKILL.md）");
            return null;
        }

        var parsed = SkillMdParser.Parse(Encoding.UTF8.GetString(skillFile.Content), dir, $"{dir}/SKILL.md")
                     ?? new FileSkillConfig { Id = dir, Name = dir };

        var body = parsed.PromptTemplate ?? "";
        var hash = CapabilityContentHash.Compute(files);
        var category = string.IsNullOrWhiteSpace(parsed.Category)
            ? options?.CategoryFallback ?? "imported"
            : parsed.Category;
        var keywords = string.Join(',', parsed.TriggerKeywords ?? []);
        var origin = BuildOriginExtra(options);

        // 覆盖：原地替换内容，名称 / 可见性 / 启停 / assetKey 保持不动
        if (options is { OverwriteId: > 0 })
        {
            var existing = await store.GetAsync(CapabilityKind.Skill, options.OverwriteId, userId, false, ct).ConfigureAwait(false)
                           ?? throw new KeyNotFoundException($"技能不存在：{options.OverwriteId}");

            if (!existing.CanWrite)
            {
                throw new UnauthorizedAccessException("无权覆盖该技能");
            }

            if (string.Equals(AsString(existing, "source"), CapabilityAssetSource.Builtin, StringComparison.OrdinalIgnoreCase))
            {
                throw new InvalidOperationException("内置技能不可覆盖");
            }

            var overwrite = new CapabilitySaveRequest
            {
                Id = existing.Id,
                Name = existing.Name,
                Description = string.IsNullOrWhiteSpace(parsed.Description) ? existing.Description : parsed.Description,
                Visibility = existing.Visibility,
                Enabled = existing.Enabled,
                Extra =
                {
                    ["assetKey"] = AsString(existing, "assetKey") ?? CapabilityStore.BuildAssetKey(existing.Name),
                    ["content"] = body,
                    ["promptTemplate"] = body,
                    ["category"] = category,
                    ["triggerKeywords"] = keywords,
                    ["contentHash"] = hash
                }
            };
            foreach (var (extraKey, extraValue) in origin)
            {
                overwrite.Extra[extraKey] = extraValue;
            }

            var updated = await store.SaveAsync(CapabilityKind.Skill, overwrite, userId, false, ct).ConfigureAwait(false);
            await store.SaveSkillFilesAsync(updated.Id, ToFileInputs(files), ct).ConfigureAwait(false);
            return new SkillInstallResult(updated.Id, updated.Name, false, true, files.Count, hash);
        }

        var originalName = string.IsNullOrWhiteSpace(options?.Name)
            ? string.IsNullOrWhiteSpace(parsed.Name) ? dir : parsed.Name
            : options!.Name!.Trim();
        var originalKey = CapabilityStore.BuildAssetKey(dir);

        var name = Unique(originalName, usedNames);
        var key = Unique(originalKey, usedKeys);

        if (!string.Equals(name, originalName, StringComparison.OrdinalIgnoreCase))
        {
            renamed.Add($"{originalName} → {name}");
        }

        var save = new CapabilitySaveRequest
        {
            Name = name,
            Description = parsed.Description ?? "",
            Visibility = options?.Visibility ?? CapabilityVisibility.Private,
            Enabled = options?.Enabled ?? true,
            Extra =
            {
                ["assetKey"] = key,
                ["source"] = CapabilityAssetSource.Import,
                ["content"] = body,
                ["promptTemplate"] = body,
                ["category"] = category,
                ["triggerKeywords"] = keywords,
                ["contentHash"] = hash
            }
        };
        foreach (var (extraKey, extraValue) in origin)
        {
            save.Extra[extraKey] = extraValue;
        }

        var saved = await store.SaveAsync(CapabilityKind.Skill, save, userId, false, ct).ConfigureAwait(false);
        await store.SaveSkillFilesAsync(saved.Id, ToFileInputs(files), ct).ConfigureAwait(false);

        return new SkillInstallResult(
            saved.Id,
            name,
            !string.Equals(name, originalName, StringComparison.OrdinalIgnoreCase),
            false,
            files.Count,
            hash);
    }

    /// <summary>把来源元数据摊成 <c>extra</c> 键（空值不写，避免覆盖时清掉原有来源）。</summary>
    private static List<(string Key, string Value)> BuildOriginExtra(SkillInstallOptions? options)
    {
        var pairs = new List<(string Key, string Value)>();
        if (options is null)
        {
            return pairs;
        }

        void Add(string key, string? value)
        {
            if (!string.IsNullOrWhiteSpace(value))
            {
                pairs.Add((key, value!));
            }
        }

        Add("origin", options.Origin);
        Add("originRepo", options.OriginRepo);
        Add("originPath", options.OriginPath);
        Add("originRef", options.OriginRef);
        // 根目录技能（OriginPath 为空串）也要留来源路径键：覆盖更新时据此识别「根即技能目录」，
        // 否则会退回按目录名匹配而找不到根候选
        if (!string.IsNullOrWhiteSpace(options.Origin) && !pairs.Any(x => x.Key == "originPath"))
        {
            pairs.Add(("originPath", ""));
        }
        Add("originInstalledAt", options.OriginInstalledAt ?? (string.IsNullOrWhiteSpace(options.Origin) ? null : DateTime.UtcNow.ToString("O")));
        return pairs;
    }

    /// <summary>把内存文件转成附件写入入参。</summary>
    private static List<CapabilitySkillFileInput> ToFileInputs(IReadOnlyList<(string RelativePath, byte[] Content)> files) =>
        files.Select(f => new CapabilitySkillFileInput
        {
            RelativePath = f.RelativePath,
            Content = Convert.ToBase64String(f.Content),
            IsBinary = true,
            Size = f.Content.Length
        }).ToList();

    /// <summary>
    /// 导出当前用户的技能为 ZIP（每个技能一个目录，含全部附件）。
    /// </summary>
    /// <param name="userId">归属用户。</param>
    /// <param name="ct">取消令牌。</param>
    public async Task<byte[]> ExportSkillsZipAsync(string userId, CancellationToken ct = default)
    {
        var rows = await store.ListAsync(
            CapabilityKind.Skill,
            userId,
            isAdmin: true,
            ownerFilter: userId,
            ct: ct,
            desensitize: false).ConfigureAwait(false);

        using var ms = new MemoryStream();
        using (var archive = new ZipArchive(ms, ZipArchiveMode.Create, leaveOpen: true))
        {
            foreach (var row in rows)
            {
                ct.ThrowIfCancellationRequested();

                var key = AsString(row, "assetKey") ?? CapabilityStore.BuildAssetKey(row.Name);
                var files = await CapabilityStore.ListSkillFileRowsAsync(row.Id, ct).ConfigureAwait(false);

                if (files.Count == 0)
                {
                    var entry = archive.CreateEntry($"{key}/SKILL.md");
                    await using var writer = new StreamWriter(entry.Open());
                    await writer.WriteAsync(AsString(row, "content") ?? "").ConfigureAwait(false);
                    continue;
                }

                foreach (var file in files)
                {
                    var entry = archive.CreateEntry($"{key}/{file.RelativePath}");
                    await using var target = entry.Open();
                    var bytes = CapabilityContentHash.ToBytes(file);
                    await target.WriteAsync(bytes, ct).ConfigureAwait(false);
                }
            }
        }

        return ms.ToArray();
    }

    /// <summary>
    /// 导入 MCP 声明：接受 <c>{"mcpServers":{...}}</code> 或配置数组。同名自动改名，不覆盖既有条目。
    /// </summary>
    /// <param name="json">JSON 文本。</param>
    /// <param name="userId">归属用户。</param>
    /// <param name="ct">取消令牌。</param>
    public async Task<CapabilityImportResult> ImportMcpJsonAsync(string json, string userId, CancellationToken ct = default)
    {
        var configs = ParseMcpConfigs(json);
        var rows = await store.ListAsync(CapabilityKind.Mcp, userId, false, null, ct).ConfigureAwait(false);
        var usedNames = new HashSet<string>(rows.Select(x => x.Name), StringComparer.OrdinalIgnoreCase);

        var imported = new List<string>();
        var renamed = new List<string>();

        foreach (var config in configs)
        {
            ct.ThrowIfCancellationRequested();

            var original = config.Name;
            var name = Unique(original, usedNames);

            if (!string.Equals(name, original, StringComparison.OrdinalIgnoreCase))
            {
                renamed.Add($"{original} → {name}");
            }

            var save = new CapabilitySaveRequest
            {
                Name = name,
                Description = config.Description,
                Visibility = CapabilityVisibility.Private,
                Enabled = config.Enabled,
                Extra =
                {
                    ["assetKey"] = name.ToLowerInvariant(),
                    ["source"] = CapabilityAssetSource.Import,
                    ["transport"] = string.IsNullOrWhiteSpace(config.Transport) ? "stdio" : config.Transport,
                    ["command"] = config.Command,
                    ["url"] = config.Url,
                    ["args"] = JsonSerializer.Serialize(config.Args ?? []),
                    ["headers"] = JsonSerializer.Serialize(config.Headers ?? new Dictionary<string, string>()),
                    ["environment"] = JsonSerializer.Serialize(config.Environment ?? new Dictionary<string, string>())
                }
            };

            await store.SaveAsync(CapabilityKind.Mcp, save, userId, false, ct).ConfigureAwait(false);
            imported.Add(name);
        }

        if (imported.Count > 0)
        {
            notifier.Notify(CapabilityKind.Mcp);
        }

        return new CapabilityImportResult(imported, renamed, [], []);
    }

    /// <summary>
    /// 导出当前用户的 MCP 声明为 Claude / Codex 兼容的 <c>mcpServers</c> JSON。
    /// </summary>
    /// <param name="userId">归属用户。</param>
    /// <param name="ct">取消令牌。</param>
    public async Task<string> ExportMcpJsonAsync(string userId, CancellationToken ct = default)
    {
        var rows = await store.ListAsync(
            CapabilityKind.Mcp,
            userId,
            isAdmin: true,
            ownerFilter: userId,
            ct: ct,
            desensitize: false).ConfigureAwait(false);

        var servers = new Dictionary<string, object?>();
        foreach (var row in rows)
        {
            servers[row.Name] = new
            {
                transport = AsString(row, "transport"),
                command = AsString(row, "command"),
                url = AsString(row, "url"),
                args = ParseStringList(AsString(row, "args")),
                headers = ParseStringMap(AsString(row, "headers")),
                environment = ParseStringMap(AsString(row, "environment")),
                enabled = row.Enabled
            };
        }

        return JsonSerializer.Serialize(new { mcpServers = servers }, new JsonSerializerOptions { WriteIndented = true });
    }

    /// <summary>
    /// 导入规则 JSON：接受 <c>{"rules":[...]}</c> 或数组。同名自动改名，不覆盖既有条目与内置规则。
    /// </summary>
    /// <param name="json">JSON 文本。</param>
    /// <param name="userId">归属用户。</param>
    /// <param name="ct">取消令牌。</param>
    public async Task<CapabilityImportResult> ImportRulesJsonAsync(string json, string userId, CancellationToken ct = default)
    {
        var rules = ParseRuleItems(json);
        var rows = await store.ListAsync(CapabilityKind.Rule, userId, false, null, ct).ConfigureAwait(false);
        var usedNames = new HashSet<string>(rows.Select(x => x.Name), StringComparer.OrdinalIgnoreCase);

        var imported = new List<string>();
        var renamed = new List<string>();

        foreach (var rule in rules)
        {
            ct.ThrowIfCancellationRequested();

            if (string.IsNullOrWhiteSpace(rule.Name))
            {
                continue;
            }

            var original = rule.Name.Trim();
            var name = Unique(original, usedNames);

            if (!string.Equals(name, original, StringComparison.OrdinalIgnoreCase))
            {
                renamed.Add($"{original} → {name}");
            }

            var save = new CapabilitySaveRequest
            {
                Name = name,
                Description = rule.Description ?? "",
                Visibility = CapabilityVisibility.Private,
                Enabled = rule.Enabled ?? true,
                Extra =
                {
                    ["source"] = CapabilityAssetSource.Import,
                    ["actionTypePattern"] = rule.ActionTypePattern ?? "",
                    ["targetPattern"] = rule.TargetPattern ?? "",
                    ["action"] = rule.Action ?? "",
                    ["priority"] = (rule.Priority ?? 0).ToString(),
                    ["content"] = rule.Content ?? ""
                }
            };

            await store.SaveAsync(CapabilityKind.Rule, save, userId, false, ct).ConfigureAwait(false);
            imported.Add(name);
        }

        if (imported.Count > 0)
        {
            notifier.Notify(CapabilityKind.Rule);
        }

        return new CapabilityImportResult(imported, renamed, [], []);
    }

    /// <summary>
    /// 导出当前用户的规则（不含内置规则）为 <c>{"rules":[...]}</c> JSON。
    /// </summary>
    /// <param name="userId">归属用户。</param>
    /// <param name="ct">取消令牌。</param>
    public async Task<string> ExportRulesJsonAsync(string userId, CancellationToken ct = default)
    {
        var rows = await store.ListAsync(
            CapabilityKind.Rule,
            userId,
            isAdmin: true,
            ownerFilter: userId,
            ct: ct,
            desensitize: false).ConfigureAwait(false);

        var rules = rows
            .Where(row => !string.Equals(AsString(row, "source"), CapabilityAssetSource.Builtin, StringComparison.OrdinalIgnoreCase))
            .Select(row => new
            {
                name = row.Name,
                description = row.Description,
                actionTypePattern = AsString(row, "actionTypePattern"),
                targetPattern = AsString(row, "targetPattern"),
                action = AsString(row, "action"),
                priority = int.TryParse(AsString(row, "priority"), out var priority) ? priority : 0,
                enabled = row.Enabled,
                content = AsString(row, "content")
            })
            .ToList();

        return JsonSerializer.Serialize(new { rules }, new JsonSerializerOptions { WriteIndented = true });
    }

    private static List<RulePackageItem> ParseRuleItems(string json)
    {
        if (string.IsNullOrWhiteSpace(json))
        {
            throw new InvalidOperationException("规则声明为空。");
        }

        using var doc = JsonDocument.Parse(json);
        var root = doc.RootElement;
        var body = root.ValueKind == JsonValueKind.Array
            ? json
            : root.ValueKind == JsonValueKind.Object && root.TryGetProperty("rules", out var rules) && rules.ValueKind == JsonValueKind.Array
                ? rules.GetRawText()
                : throw new InvalidOperationException("规则声明需为数组，或包含 rules 数组的对象。");

        var items = JsonSerializer.Deserialize<List<RulePackageItem>>(
            body,
            new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? [];

        if (items.Count == 0)
        {
            throw new InvalidOperationException("未解析到任何规则。");
        }

        return items;
    }

    private static List<McpServerConfig> ParseMcpConfigs(string json)
    {
        if (string.IsNullOrWhiteSpace(json))
        {
            throw new InvalidOperationException("MCP 声明为空。");
        }

        // 导出 JSON 与 Claude / Codex 配置都是小写键（command / args / environment），按大小写不敏感读入
        var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };

        using var doc = JsonDocument.Parse(json);
        var root = doc.RootElement;

        List<McpServerConfig> configs = [];
        if (root.ValueKind == JsonValueKind.Array)
        {
            configs = JsonSerializer.Deserialize<List<McpServerConfig>>(json, options) ?? [];
        }
        else if (root.TryGetProperty("mcpServers", out var servers) && servers.ValueKind == JsonValueKind.Object)
        {
            foreach (var property in servers.EnumerateObject())
            {
                var config = JsonSerializer.Deserialize<McpServerConfig>(property.Value.GetRawText(), options)
                             ?? new McpServerConfig();
                if (string.IsNullOrWhiteSpace(config.Name)) config.Name = property.Name;
                configs.Add(config);
            }
        }

        if (configs.Count == 0)
        {
            throw new InvalidOperationException("未解析到任何 MCP 服务器声明。");
        }

        foreach (var config in configs)
        {
            if (string.IsNullOrWhiteSpace(config.Name))
            {
                throw new InvalidOperationException("MCP 声明缺少名称。");
            }
        }

        return configs;
    }

    private static string Unique(string name, HashSet<string> used)
    {
        var baseName = string.IsNullOrWhiteSpace(name) ? "capability" : name.Trim();
        if (used.Add(baseName)) return baseName;

        for (var i = 1; i < 1000; i++)
        {
            var candidate = $"{baseName}{i}";
            if (used.Add(candidate)) return candidate;
        }

        var fallback = $"{baseName}-{Guid.NewGuid():N}";
        used.Add(fallback);
        return fallback;
    }

    private static List<string> ParseStringList(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return [];
        try { return JsonSerializer.Deserialize<List<string>>(raw) ?? []; }
        catch (JsonException) { return raw.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).ToList(); }
    }

    private static Dictionary<string, string> ParseStringMap(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return [];
        try { return JsonSerializer.Deserialize<Dictionary<string, string>>(raw) ?? []; }
        catch (JsonException) { return []; }
    }

    private static string? AsString(CapabilityListItem item, string key)
        => item.Extra.TryGetValue(key, out var value) ? value?.ToString() : null;
}

/// <summary>
/// 规则导入条目（导入格式与 Web 端编辑字段一致）。
/// </summary>
internal sealed class RulePackageItem
{
    public string? Name { get; set; }
    public string? Description { get; set; }
    public string? ActionTypePattern { get; set; }
    public string? TargetPattern { get; set; }
    public string? Action { get; set; }
    public int? Priority { get; set; }
    public bool? Enabled { get; set; }
    public string? Content { get; set; }
}

/// <summary>
/// 导入结果。
/// </summary>
/// <param name="Imported">成功写入的条目名。</param>
/// <param name="Renamed">因重名被自动改名的条目（原 → 新）。</param>
/// <param name="Skipped">被跳过的条目（原因）。</param>
/// <param name="Ignored">不被识别的文件路径。</param>
public sealed record CapabilityImportResult(
    List<string> Imported,
    List<string> Renamed,
    List<string> Skipped,
    List<string> Ignored);
