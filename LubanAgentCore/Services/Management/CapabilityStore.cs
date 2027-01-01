/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management
*文件名：CapabilityStore
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：能力资产存储实现
*
*****************************************************************************/

namespace LubanAgentCore.Services.Management;

/// <summary>
/// 能力资产存储实现。三类能力共用归属/可见性规则，专有字段各自映射。
/// </summary>
public class CapabilityStore : ICapabilityStore
{
    private readonly CapabilityRuleRepository _rules = new();
    private readonly CapabilitySkillRepository _skills = new();
    private readonly CapabilitySkillFileRepository _skillFiles = new();
    private readonly CapabilityMcpRepository _mcps = new();
    private readonly AgentUserRepository _users = new();

    /// <inheritdoc />
    public async Task<List<CapabilityListItem>> ListAsync(string kind, string currentUserId, bool isAdmin, string? ownerFilter, CancellationToken ct = default, bool desensitize = true)
    {
        var items = kind switch
        {
            CapabilityKind.Rule => await ListRulesAsync(currentUserId, isAdmin, ownerFilter, ct).ConfigureAwait(false),
            CapabilityKind.Skill => await ListSkillsAsync(currentUserId, isAdmin, ownerFilter, ct).ConfigureAwait(false),
            CapabilityKind.Mcp => await ListMcpsAsync(currentUserId, isAdmin, ownerFilter, ct, desensitize).ConfigureAwait(false),
            _ => throw new ArgumentOutOfRangeException(nameof(kind), kind, "未知的能力类别")
        };

        var names = await GetOwnerNamesAsync(items.Select(x => x.OwnerUserId), ct).ConfigureAwait(false);
        foreach (var item in items)
        {
            item.OwnerUserName = names.GetValueOrDefault(item.OwnerUserId, item.OwnerUserId);
            item.CanWrite = CapabilityVisibility.CanWrite(currentUserId, isAdmin, item.OwnerUserId);
        }

        return items;
    }

    /// <inheritdoc />
    public async Task<CapabilityListItem?> GetAsync(string kind, long id, string currentUserId, bool isAdmin, CancellationToken ct = default)
    {
        var all = await ListAsync(kind, currentUserId, isAdmin, null, ct).ConfigureAwait(false);
        return all.FirstOrDefault(x => x.Id == id);
    }

    /// <inheritdoc />
    public async Task<CapabilityListItem> SaveAsync(string kind, CapabilitySaveRequest request, string currentUserId, bool isAdmin, CancellationToken ct = default)
    {
        var (owner, visibility) = ValidateSave(request, currentUserId, isAdmin);

        return kind switch
        {
            CapabilityKind.Rule => await SaveRuleAsync(request, owner, visibility, currentUserId, isAdmin, ct).ConfigureAwait(false),
            CapabilityKind.Skill => await SaveSkillAsync(request, owner, visibility, currentUserId, isAdmin, ct).ConfigureAwait(false),
            CapabilityKind.Mcp => await SaveMcpAsync(request, owner, visibility, currentUserId, isAdmin, ct).ConfigureAwait(false),
            _ => throw new ArgumentOutOfRangeException(nameof(kind), kind, "未知的能力类别")
        };
    }

    /// <inheritdoc />
    public async Task DeleteAsync(string kind, long id, string currentUserId, bool isAdmin, CancellationToken ct = default)
    {
        var existing = await GetAsync(kind, id, currentUserId, isAdmin, ct).ConfigureAwait(false)
            ?? throw new KeyNotFoundException($"条目不存在：{id}");

        if (!CapabilityVisibility.CanWrite(currentUserId, isAdmin, existing.OwnerUserId))
        {
            throw new UnauthorizedAccessException("无权删除该条目");
        }

        switch (kind)
        {
            case CapabilityKind.Rule:
                await _rules.Context.Deleteable<DbCapabilityRule>().In(id).IsLogic().ExecuteCommandAsync().ConfigureAwait(false);
                break;
            case CapabilityKind.Skill:
                await _skillFiles.Context.Deleteable<DbCapabilitySkillFile>().Where(x => x.SkillId == id).IsLogic().ExecuteCommandAsync().ConfigureAwait(false);
                await _skills.Context.Deleteable<DbCapabilitySkill>().In(id).IsLogic().ExecuteCommandAsync().ConfigureAwait(false);
                break;
            case CapabilityKind.Mcp:
                await _mcps.Context.Deleteable<DbCapabilityMcp>().In(id).IsLogic().ExecuteCommandAsync().ConfigureAwait(false);
                break;
            default:
                throw new ArgumentOutOfRangeException(nameof(kind), kind, "未知的能力类别");
        }
    }

    /// <inheritdoc />
    public async Task SaveSkillFilesAsync(long skillId, IReadOnlyList<CapabilitySkillFileInput> files, CancellationToken ct = default)
    {
        await _skillFiles.Context.Deleteable<DbCapabilitySkillFile>().Where(x => x.SkillId == skillId).ExecuteCommandAsync().ConfigureAwait(false);
        if (files.Count == 0)
        {
            return;
        }

        var rows = files.Select(f => new DbCapabilitySkillFile
        {
            SkillId = skillId,
            RelativePath = f.RelativePath,
            Content = f.Content,
            IsBinary = f.IsBinary,
            Size = f.Size
        }).ToList();

        await _skillFiles.Context.Insertable(rows).ExecuteCommandAsync().ConfigureAwait(false);
    }

    /// <inheritdoc />
    public async Task<List<CapabilityOwnerInfo>> ListOwnersAsync(CancellationToken ct = default)
    {
        var users = await _users.Context.Queryable<DbAgentUser>()
            .Select(x => new CapabilityOwnerInfo { UserId = x.UserId, DisplayName = x.DisplayName ?? x.UserName })
            .ToListAsync().ConfigureAwait(false);

        return users.OrderBy(x => x.UserId, StringComparer.OrdinalIgnoreCase).ToList();
    }

    private async Task<Dictionary<string, string>> GetOwnerNamesAsync(IEnumerable<string> ownerIds, CancellationToken ct)
    {
        var ids = ownerIds.Where(x => !string.IsNullOrWhiteSpace(x)).Distinct(StringComparer.OrdinalIgnoreCase).ToList();
        if (ids.Count == 0)
        {
            return [];
        }

        var users = await _users.Context.Queryable<DbAgentUser>()
            .Where(x => ids.Contains(x.UserId))
            .Select(x => new CapabilityOwnerInfo { UserId = x.UserId, DisplayName = x.DisplayName ?? x.UserName })
            .ToListAsync().ConfigureAwait(false);

        return users.ToDictionary(x => x.UserId, x => x.DisplayName, StringComparer.OrdinalIgnoreCase);
    }

    private async Task<List<CapabilityListItem>> ListRulesAsync(string currentUserId, bool isAdmin, string? ownerFilter, CancellationToken ct)
    {
        var query = _rules.Context.Queryable<DbCapabilityRule>();
        if (isAdmin && !string.IsNullOrWhiteSpace(ownerFilter))
        {
            query = query.Where(x => x.OwnerUserId == ownerFilter);
        }
        else if (!isAdmin)
        {
            query = query.Where(x => x.OwnerUserId == currentUserId
                || x.Visibility == CapabilityVisibility.Public
                || x.Visibility == CapabilityVisibility.System);
        }

        var rows = await query.OrderBy(x => x.Id, OrderByType.Desc).ToListAsync().ConfigureAwait(false);
        return rows.Select(r => new CapabilityListItem
        {
            Id = r.Id,
            Kind = CapabilityKind.Rule,
            Name = r.Name,
            Description = r.Description,
            OwnerUserId = r.OwnerUserId,
            Visibility = r.Visibility,
            Enabled = r.Enabled,
            UpdateTime = r.UpdateTime,
            Extra = new Dictionary<string, object?>
            {
                ["actionTypePattern"] = r.ActionTypePattern,
                ["targetPattern"] = r.TargetPattern,
                ["action"] = r.Action,
                ["priority"] = r.Priority,
                ["content"] = r.Content,
                ["source"] = r.Source,
                ["assetKey"] = r.AssetKey
            }
        }).ToList();
    }

    private async Task<List<CapabilityListItem>> ListSkillsAsync(string currentUserId, bool isAdmin, string? ownerFilter, CancellationToken ct)
    {
        var query = _skills.Context.Queryable<DbCapabilitySkill>();
        if (isAdmin && !string.IsNullOrWhiteSpace(ownerFilter))
        {
            query = query.Where(x => x.OwnerUserId == ownerFilter);
        }
        else if (!isAdmin)
        {
            query = query.Where(x => x.OwnerUserId == currentUserId
                || x.Visibility == CapabilityVisibility.Public
                || x.Visibility == CapabilityVisibility.System);
        }

        var rows = await query.OrderBy(x => x.Id, OrderByType.Desc).ToListAsync().ConfigureAwait(false);
        var ids = rows.Select(r => r.Id).ToList();
        var counts = ids.Count == 0
            ? []
            : (await _skillFiles.Context.Queryable<DbCapabilitySkillFile>()
                .Where(x => ids.Contains(x.SkillId))
                .Select(x => x.SkillId)
                .ToListAsync().ConfigureAwait(false))
              .GroupBy(x => x)
              .ToDictionary(g => g.Key, g => g.Count());

        return rows.Select(r => new CapabilityListItem
        {
            Id = r.Id,
            Kind = CapabilityKind.Skill,
            Name = r.Name,
            Description = r.Description ?? r.Category,
            OwnerUserId = r.OwnerUserId,
            Visibility = r.Visibility,
            Enabled = r.Enabled,
            UpdateTime = r.UpdateTime,
            Extra = new Dictionary<string, object?>
            {
                ["category"] = r.Category,
                ["triggerKeywords"] = r.TriggerKeywords,
                ["promptTemplate"] = r.PromptTemplate,
                ["examples"] = r.Examples,
                ["content"] = r.Content,
                ["fileCount"] = counts.GetValueOrDefault(r.Id, 0),
                ["source"] = r.Source,
                ["assetKey"] = r.AssetKey,
                ["contentHash"] = r.ContentHash,
                ["seedVersion"] = r.SeedVersion,
                ["origin"] = r.Origin,
                ["originRepo"] = r.OriginRepo,
                ["originPath"] = r.OriginPath,
                ["originRef"] = r.OriginRef,
                ["originInstalledAt"] = r.OriginInstalledAt
            }
        }).ToList();
    }

    private async Task<List<CapabilityListItem>> ListMcpsAsync(string currentUserId, bool isAdmin, string? ownerFilter, CancellationToken ct, bool desensitize = true)
    {
        var query = _mcps.Context.Queryable<DbCapabilityMcp>();
        if (isAdmin && !string.IsNullOrWhiteSpace(ownerFilter))
        {
            query = query.Where(x => x.OwnerUserId == ownerFilter);
        }
        else if (!isAdmin)
        {
            query = query.Where(x => x.OwnerUserId == currentUserId
                || x.Visibility == CapabilityVisibility.Public
                || x.Visibility == CapabilityVisibility.System);
        }

        var rows = await query.OrderBy(x => x.Id, OrderByType.Desc).ToListAsync().ConfigureAwait(false);
        return rows.Select(r => new CapabilityListItem
        {
            Id = r.Id,
            Kind = CapabilityKind.Mcp,
            Name = r.Name,
            Description = r.Description,
            OwnerUserId = r.OwnerUserId,
            Visibility = r.Visibility,
            Enabled = r.Enabled,
            UpdateTime = r.UpdateTime,
            Extra = BuildMcpExtra(r, desensitize)
        }).ToList();
    }

    /// <summary>
    /// 构造 MCP 条目对外的 Extra 字段。
    /// args 是命令行参数数组，不是按键存取的键值对，脱敏后无法逐键回填，
    /// 编辑保存会把占位符写回库中造成不可逆损坏，因此始终返回原文。
    /// headers/environment 是键值对，可按 <paramref name="desensitize"/> 脱敏。
    /// </summary>
    internal static Dictionary<string, object?> BuildMcpExtra(DbCapabilityMcp r, bool desensitize)
        => new()
        {
            ["transport"] = r.Transport,
            ["command"] = r.Command,
            ["url"] = r.Url,
            ["args"] = r.ArgsJson,
            ["headers"] = desensitize ? Desensitize(r.HeadersJson) : r.HeadersJson,
            ["environment"] = desensitize ? Desensitize(r.EnvironmentJson) : r.EnvironmentJson,
            ["source"] = r.Source,
            ["assetKey"] = r.AssetKey
        };

    internal static Dictionary<string, object?> BuildMcpExtraForTest(DbCapabilityMcp r, bool desensitize)
        => BuildMcpExtra(r, desensitize);

    private async Task<CapabilityListItem> SaveRuleAsync(CapabilitySaveRequest request, string owner, string visibility, string currentUserId, bool isAdmin, CancellationToken ct)
    {
        var existing = request.Id > 0
            ? await _rules.Context.Queryable<DbCapabilityRule>().In(request.Id).FirstAsync().ConfigureAwait(false)
            : null;

        if (existing is not null && !CapabilityVisibility.CanWrite(currentUserId, isAdmin, existing.OwnerUserId))
        {
            throw new UnauthorizedAccessException("无权修改该条目");
        }

        var entity = existing ?? new DbCapabilityRule { OwnerUserId = owner };
        entity.Name = request.Name.Trim();
        entity.Description = request.Description;
        entity.Visibility = visibility;
        entity.Enabled = request.Enabled;
        entity.ActionTypePattern = GetExtra(request, "actionTypePattern");
        entity.TargetPattern = GetExtra(request, "targetPattern");
        entity.Action = GetExtra(request, "action");
        entity.Content = GetExtra(request, "content");
        entity.Priority = int.TryParse(GetExtra(request, "priority"), out var p) ? p : 0;
        if (existing is null)
        {
            entity.OwnerUserId = owner;
            entity.Source = GetExtra(request, "source") ?? CapabilityAssetSource.User;
        }

        await (existing is null
            ? _rules.Context.Insertable(entity).ExecuteCommandAsync()
            : _rules.Context.Updateable(entity).ExecuteCommandAsync()).ConfigureAwait(false);

        return (await GetAsync(CapabilityKind.Rule, entity.Id, currentUserId, isAdmin, ct).ConfigureAwait(false))!;
    }

    private async Task<CapabilityListItem> SaveSkillAsync(CapabilitySaveRequest request, string owner, string visibility, string currentUserId, bool isAdmin, CancellationToken ct)
    {
        var existing = request.Id > 0
            ? await _skills.Context.Queryable<DbCapabilitySkill>().In(request.Id).FirstAsync().ConfigureAwait(false)
            : null;

        if (existing is not null && !CapabilityVisibility.CanWrite(currentUserId, isAdmin, existing.OwnerUserId))
        {
            throw new UnauthorizedAccessException("无权修改该条目");
        }

        var entity = existing ?? new DbCapabilitySkill { OwnerUserId = owner };
        entity.Name = request.Name.Trim();
        entity.Description = request.Description;
        entity.Visibility = visibility;
        entity.Enabled = request.Enabled;
        entity.Category = GetExtra(request, "category");
        entity.TriggerKeywords = GetExtra(request, "triggerKeywords");
        entity.PromptTemplate = GetExtra(request, "promptTemplate");
        entity.Examples = GetExtra(request, "examples");
        entity.Content = GetExtra(request, "content");
        entity.AssetKey = GetExtra(request, "assetKey")
                          ?? existing?.AssetKey
                          ?? BuildAssetKey(request.Name);
        entity.ContentHash = GetExtra(request, "contentHash") ?? existing?.ContentHash;

        // 上游来源：编辑普通技能时不传这些键 → 保留原值，不会因为一次改名把来源抹掉
        entity.Origin = GetExtra(request, "origin") ?? existing?.Origin;
        entity.OriginRepo = GetExtra(request, "originRepo") ?? existing?.OriginRepo;
        entity.OriginPath = GetExtra(request, "originPath") ?? existing?.OriginPath;
        entity.OriginRef = GetExtra(request, "originRef") ?? existing?.OriginRef;
        entity.OriginInstalledAt = GetExtra(request, "originInstalledAt") ?? existing?.OriginInstalledAt;
        if (existing is null)
        {
            entity.OwnerUserId = owner;
            entity.Source = GetExtra(request, "source") ?? CapabilityAssetSource.User;
            entity.SeedVersion = GetExtra(request, "seedVersion");
        }

        await (existing is null
            ? _skills.Context.Insertable(entity).ExecuteCommandAsync()
            : _skills.Context.Updateable(entity).ExecuteCommandAsync()).ConfigureAwait(false);

        return (await GetAsync(CapabilityKind.Skill, entity.Id, currentUserId, isAdmin, ct).ConfigureAwait(false))!;
    }

    private async Task<CapabilityListItem> SaveMcpAsync(CapabilitySaveRequest request, string owner, string visibility, string currentUserId, bool isAdmin, CancellationToken ct)
    {
        var existing = request.Id > 0
            ? await _mcps.Context.Queryable<DbCapabilityMcp>().In(request.Id).FirstAsync().ConfigureAwait(false)
            : null;

        if (existing is not null && !CapabilityVisibility.CanWrite(currentUserId, isAdmin, existing.OwnerUserId))
        {
            throw new UnauthorizedAccessException("无权修改该条目");
        }

        var entity = existing ?? new DbCapabilityMcp { OwnerUserId = owner };
        entity.Name = request.Name.Trim();
        entity.Description = request.Description;
        entity.Visibility = visibility;
        entity.Enabled = request.Enabled;
        entity.Transport = GetExtra(request, "transport");
        entity.Command = GetExtra(request, "command");
        entity.Url = GetExtra(request, "url");
        // 脱敏值不落库，避免把占位符当真实值写回
        entity.ArgsJson = RestoreSecret(request, "args", existing?.ArgsJson);
        entity.HeadersJson = RestoreSecret(request, "headers", existing?.HeadersJson);
        entity.EnvironmentJson = RestoreSecret(request, "environment", existing?.EnvironmentJson);
        entity.AssetKey = GetExtra(request, "assetKey")
                          ?? existing?.AssetKey
                          ?? entity.Name.ToLowerInvariant();
        if (existing is null)
        {
            entity.OwnerUserId = owner;
            entity.Source = GetExtra(request, "source") ?? CapabilityAssetSource.User;
            entity.SeedVersion = GetExtra(request, "seedVersion");
        }

        await (existing is null
            ? _mcps.Context.Insertable(entity).ExecuteCommandAsync()
            : _mcps.Context.Updateable(entity).ExecuteCommandAsync()).ConfigureAwait(false);

        return (await GetAsync(CapabilityKind.Mcp, entity.Id, currentUserId, isAdmin, ct).ConfigureAwait(false))!;
    }

    /// <summary>
    /// 读取某技能的附件清单（不含二进制内容，仅路径与大小）。
    /// </summary>
    /// <param name="skillId">技能主键。</param>
    public static async Task<List<CapabilitySkillFileInput>> ListSkillFilesAsync(long skillId)
    {
        var repo = new CapabilitySkillFileRepository();
        var rows = await repo.Context.Queryable<DbCapabilitySkillFile>()
            .Where(x => x.SkillId == skillId)
            .OrderBy(x => x.RelativePath)
            .ToListAsync().ConfigureAwait(false);

        return rows.Select(x => new CapabilitySkillFileInput
        {
            RelativePath = x.RelativePath,
            Content = x.IsBinary ? null : x.Content,
            IsBinary = x.IsBinary,
            Size = x.Size
        }).ToList();
    }

    /// <summary>
    /// 保存前的前置校验：名称非空、非管理员只能管自己的条目、只有管理员能设系统可见性。
    /// </summary>
    /// <param name="request">保存请求。</param>
    /// <param name="currentUserId">当前用户 id。</param>
    /// <param name="isAdmin">是否管理员。</param>
    /// <returns>归一化后的归属用户与可见性。</returns>
    public static (string Owner, string Visibility) ValidateSave(CapabilitySaveRequest request, string currentUserId, bool isAdmin)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
        {
            throw new ArgumentException("名称不能为空", nameof(request));
        }

        var visibility = NormalizeVisibility(request.Visibility);
        var owner = string.IsNullOrWhiteSpace(request.OwnerUserId) ? currentUserId : request.OwnerUserId.Trim();

        if (!isAdmin && !string.Equals(owner, currentUserId, StringComparison.OrdinalIgnoreCase))
        {
            throw new UnauthorizedAccessException("只能管理自己的条目");
        }

        if (visibility == CapabilityVisibility.System && !isAdmin)
        {
            throw new UnauthorizedAccessException("只有管理员可以设置系统可见性");
        }

        return (owner, visibility);
    }

    private static string NormalizeVisibility(string? visibility)
    {
        if (string.IsNullOrWhiteSpace(visibility))
        {
            return CapabilityVisibility.Private;
        }

        return visibility.Trim().ToLowerInvariant() switch
        {
            CapabilityVisibility.Public => CapabilityVisibility.Public,
            CapabilityVisibility.System => CapabilityVisibility.System,
            _ => CapabilityVisibility.Private
        };
    }

    private static string? GetExtra(CapabilitySaveRequest request, string key)
        => request.Extra.TryGetValue(key, out var value) ? value : null;

    /// <summary>
    /// 界面回显的脱敏占位符；提交时遇到该值表示用户未修改，沿用库中原值。
    /// </summary>
    public const string SecretMask = "******";

    /// <summary>
    /// 合并敏感字段：界面回显的是逐键脱敏后的 JSON，提交时值为占位符的键必须沿用库中原值，
    /// 否则每保存一次就把真实凭据覆盖成 ******。
    /// </summary>
    private static string? RestoreSecret(CapabilitySaveRequest request, string key, string? current)
    {
        var incoming = GetExtra(request, key);
        if (string.IsNullOrEmpty(incoming) || incoming == SecretMask)
        {
            return current;
        }

        if (!incoming.Contains(SecretMask, StringComparison.Ordinal))
        {
            return incoming;
        }

        try
        {
            if (JsonNode.Parse(incoming) is not JsonObject incomingNode)
            {
                return incoming;
            }

            var storedNode = string.IsNullOrWhiteSpace(current) ? null : JsonNode.Parse(current) as JsonObject;
            foreach (var name in incomingNode.Select(x => x.Key).ToList())
            {
                if (incomingNode[name] is JsonValue value
                    && value.TryGetValue<string>(out var text)
                    && text == SecretMask
                    && storedNode is not null
                    && storedNode.TryGetPropertyValue(name, out var storedValue))
                {
                    incomingNode[name] = storedValue?.DeepClone();
                }
            }

            return incomingNode.ToJsonString();
        }
        catch (JsonException)
        {
            return incoming;
        }
    }

    /// <summary>
    /// 对含敏感值的 JSON（headers/environment/args）做值脱敏，保留键名。
    /// </summary>
    public static string? DesensitizeForTest(string? json) => Desensitize(json);

    /// <summary>
    /// 提交脱敏占位符时沿用库中原值。
    /// </summary>
    public static string? RestoreSecretForTest(CapabilitySaveRequest request, string key, string? current)
        => RestoreSecret(request, key, current);

    /// <summary>
    /// 对含敏感值的 JSON（headers/environment/args）做值脱敏，保留键名。
    /// </summary>
    private static string? Desensitize(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
        {
            return json;
        }

        try
        {
            var node = JsonNode.Parse(json);
            MaskNode(node);
            return node?.ToJsonString();
        }
        catch (JsonException)
        {
            return SecretMask;
        }
    }

    private static void MaskNode(JsonNode? node)
    {
        switch (node)
        {
            case JsonObject obj:
                foreach (var key in obj.Select(x => x.Key).ToList())
                {
                    if (obj[key] is JsonObject or JsonArray)
                    {
                        MaskNode(obj[key]);
                    }
                    else
                    {
                        obj[key] = SecretMask;
                    }
                }
                break;
            case JsonArray arr:
                for (var i = 0; i < arr.Count; i++)
                {
                    if (arr[i] is JsonObject or JsonArray)
                    {
                        MaskNode(arr[i]);
                    }
                    else
                    {
                        arr[i] = SecretMask;
                    }
                }
                break;
        }
    }

    /// <summary>
    /// 读取技能附件原始行（含二进制 Base64 内容），供物化与内容哈希使用。
    /// </summary>
    /// <param name="skillId">技能主键。</param>
    /// <param name="ct">取消令牌。</param>
    internal static async Task<List<DbCapabilitySkillFile>> ListSkillFileRowsAsync(long skillId, CancellationToken ct = default)
    {
        var repo = new CapabilitySkillFileRepository();
        return await repo.Context.Queryable<DbCapabilitySkillFile>()
            .Where(x => x.SkillId == skillId)
            .OrderBy(x => x.RelativePath)
            .ToListAsync().ConfigureAwait(false);
    }

    /// <summary>
    /// 由名称生成稳定的资产标识（小写 ASCII 字母/数字/下划线/中划线）。
    /// 非 ASCII 名称（如中文）无法转写时退回 <c>skill-&lt;哈希前 12 位&gt;</c>，保证跨端稳定。
    /// </summary>
    /// <param name="name">条目名称。</param>
    /// <returns>资产标识。</returns>
    internal static string BuildAssetKey(string? name)
    {
        var raw = (name ?? "").Trim().ToLowerInvariant();
        var sb = new StringBuilder(raw.Length);
        foreach (var ch in raw)
        {
            if (char.IsAsciiLetterOrDigit(ch) || ch is '_' or '-')
            {
                sb.Append(ch);
            }
            else if (char.IsWhiteSpace(ch) || ch is '.' or '/' or '\\')
            {
                if (sb.Length > 0 && sb[^1] != '-') sb.Append('-');
            }
        }

        var key = sb.ToString().Trim('-');
        if (key.Length is > 0 and <= 128 && key.Any(char.IsAsciiLetterOrDigit))
        {
            return key;
        }

        var hash = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(raw))).ToLowerInvariant();
        return $"asset-{hash[..12]}";
    }
}