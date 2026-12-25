/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management
*文件名：ConnectorAssetStore
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/17
*描述：连接器资产存储实现
*
*****************************************************************************/

using System.Text.RegularExpressions;

using LubanAgentCore.Security;

namespace LubanAgentCore.Services.Management;

/// <summary>
/// 连接器资产存储实现。资产行存实例名、提供方、可见性与非敏感参数；
/// 凭据写归属用户 config.json 的 Integrations（connector:&lt;name&gt;:*），读取只回传掩码。
/// </summary>
public class ConnectorAssetStore : IConnectorAssetStore
{
    /// <summary>实例名格式：字母开头，1-64 位，只含字母、数字、点、下划线与连字符。</summary>
    private static readonly Regex NamePattern = new("^[A-Za-z][A-Za-z0-9._-]{0,63}$", RegexOptions.Compiled | RegexOptions.CultureInvariant);

    private readonly ConnectorFactoryRegistry _factories;
    private readonly UserContextRegistry _users;
    private readonly ConnectorAssetOwnerLookup? _owners;
    private readonly CapabilityConnectorRepository _connectors = new();
    private readonly AgentUserRepository _agentUsers = new();

    /// <summary>
    /// 创建连接器资产存储。
    /// </summary>
    /// <param name="factories">连接器工厂表（单例），用于校验提供方已注册。</param>
    /// <param name="users">用户状态注册表（单例），按归属用户读写凭据。</param>
    /// <param name="owners">连接器归属查询（单例，可空）：保存/删除后失效其归属缓存；未注入时不失效。</param>
    public ConnectorAssetStore(
        ConnectorFactoryRegistry factories,
        UserContextRegistry users,
        ConnectorAssetOwnerLookup? owners = null)
    {
        _factories = factories ?? throw new ArgumentNullException(nameof(factories));
        _users = users ?? throw new ArgumentNullException(nameof(users));
        _owners = owners;
    }

    /// <inheritdoc />
    public async Task<List<ConnectorAssetItem>> ListAsync(string currentUserId, bool isAdmin, string? ownerFilter, CancellationToken ct = default)
    {
        var query = _connectors.Context.Queryable<DbCapabilityConnector>().Where(x => !x.IsDelete);
        if (isAdmin && !string.IsNullOrWhiteSpace(ownerFilter))
        {
            var owner = ownerFilter.Trim();
            query = query.Where(x => x.OwnerUserId == owner);
        }
        else if (!isAdmin)
        {
            query = query.Where(x => x.OwnerUserId == currentUserId
                || x.Visibility == CapabilityVisibility.Public
                || x.Visibility == CapabilityVisibility.System);
        }

        var rows = await query.OrderBy(x => x.Id, OrderByType.Desc).ToListAsync().ConfigureAwait(false);
        var names = await GetOwnerNamesAsync(rows.Select(x => x.OwnerUserId)).ConfigureAwait(false);
        return rows.Select(row => BuildItem(row, currentUserId, isAdmin, names)).ToList();
    }

    /// <inheritdoc />
    public async Task<ConnectorAssetItem?> GetAsync(long id, string currentUserId, bool isAdmin, CancellationToken ct = default)
    {
        var row = await _connectors.GetByIdAsync(id).ConfigureAwait(false);
        if (row is null)
        {
            return null;
        }

        if (!CapabilityVisibility.CanRead(currentUserId, isAdmin, row.OwnerUserId, row.Visibility))
        {
            return null;
        }

        var names = await GetOwnerNamesAsync([row.OwnerUserId]).ConfigureAwait(false);
        return BuildItem(row, currentUserId, isAdmin, names);
    }

    /// <inheritdoc />
    public List<ConnectorConfig> ListVisibleConfigs(string currentUserId)
    {
        var rows = _connectors.Context.Queryable<DbCapabilityConnector>()
            .Where(x => !x.IsDelete && x.Enabled
                && (x.OwnerUserId == currentUserId
                    || x.Visibility == CapabilityVisibility.Public
                    || x.Visibility == CapabilityVisibility.System))
            .OrderBy(x => x.Id, OrderByType.Asc)
            .ToList();

        return rows.Select(row => new ConnectorConfig
        {
            Name = row.Name,
            Provider = row.Provider,
            Enabled = row.Enabled,
            Settings = new Dictionary<string, string?>(DeserializeSettings(row.SettingsJson), StringComparer.OrdinalIgnoreCase)
        }).ToList();
    }

    /// <inheritdoc />
    public async Task<ConnectorAssetItem> SaveAsync(ConnectorAssetSaveRequest request, string currentUserId, bool isAdmin, CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        var name = request.Name?.Trim() ?? string.Empty;
        ValidateName(name);
        var provider = ValidateProvider(request.Provider);

        var existing = request.Id > 0
            ? await _connectors.GetByIdAsync(request.Id).ConfigureAwait(false)
            : null;
        if (request.Id > 0 && existing is null)
        {
            throw new KeyNotFoundException("连接器不存在");
        }

        if (existing is not null)
        {
            if (!CapabilityVisibility.CanWrite(currentUserId, isAdmin, existing.OwnerUserId))
            {
                throw new UnauthorizedAccessException("无权修改该连接器");
            }

            if (!string.Equals(existing.Name, name, StringComparison.OrdinalIgnoreCase))
            {
                throw new ArgumentException("连接器实例名不可修改");
            }
        }

        var (owner, visibility) = ResolveOwnership(request, currentUserId, isAdmin, existing?.OwnerUserId);
        if (existing is null && !string.Equals(owner, currentUserId, StringComparison.OrdinalIgnoreCase))
        {
            var target = await _agentUsers.GetByUserIdAsync(owner).ConfigureAwait(false);
            if (target is null)
            {
                throw new KeyNotFoundException("用户不存在");
            }
        }

        if (await _connectors.ExistsNameAsync(name, existing?.Id ?? 0).ConfigureAwait(false))
        {
            throw new ArgumentException($"连接器 '{name}' 已存在");
        }

        var settingsJson = SerializeSettings(request.Settings);

        var entity = existing ?? new DbCapabilityConnector();
        entity.Name = name;
        entity.Provider = provider;
        entity.Description = request.Description;
        entity.Enabled = request.Enabled;
        entity.Visibility = visibility;
        entity.SettingsJson = settingsJson;

        if (existing is null)
        {
            entity.OwnerUserId = owner;
            await _connectors.Context.Insertable(entity).ExecuteCommandAsync().ConfigureAwait(false);
        }
        else
        {
            await _connectors.Context.Updateable(entity).ExecuteCommandAsync().ConfigureAwait(false);
        }

        WriteCredentials(owner, name, request.Credentials);
        _owners?.Invalidate(name);
        return (await GetAsync(entity.Id, currentUserId, isAdmin, ct).ConfigureAwait(false))!;
    }

    /// <inheritdoc />
    public async Task DeleteAsync(long id, string currentUserId, bool isAdmin, CancellationToken ct = default)
    {
        var existing = await _connectors.GetByIdAsync(id).ConfigureAwait(false)
            ?? throw new KeyNotFoundException("连接器不存在");

        if (!CapabilityVisibility.CanWrite(currentUserId, isAdmin, existing.OwnerUserId))
        {
            throw new UnauthorizedAccessException("无权删除该连接器");
        }

        await _connectors.Context.Deleteable<DbCapabilityConnector>()
            .In(id)
            .IsLogic()
            .ExecuteCommandAsync()
            .ConfigureAwait(false);
        _owners?.Invalidate(existing.Name);

        var config = _users.GetOrCreate(existing.OwnerUserId).Config;
        var prefix = ConnectorPrefix(existing.Name);
        foreach (var key in config.Integrations.Keys
                     .Where(k => k.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
                     .ToList())
        {
            config.SetIntegration(key, null);
        }
    }

    /// <summary>
    /// 校验实例名格式：非空、字母开头、1-64 位、只含字母数字与点/下划线/连字符。
    /// </summary>
    /// <param name="name">实例名。</param>
    /// <exception cref="ArgumentException">格式不合法。</exception>
    public static void ValidateName(string? name)
    {
        if (string.IsNullOrWhiteSpace(name) || !NamePattern.IsMatch(name.Trim()))
        {
            throw new ArgumentException("实例名需以字母开头，1–64 位，只含字母、数字、点、下划线与连字符");
        }
    }

    /// <summary>
    /// 解析归属与可见性：沿用能力资产规则（非管理员只能管自己、不能设系统可见性）；
    /// 已有条目保持原归属，不允许借保存改归属。
    /// </summary>
    /// <param name="request">保存请求。</param>
    /// <param name="currentUserId">当前用户 id。</param>
    /// <param name="isAdmin">当前用户是否管理员。</param>
    /// <param name="existingOwner">已有条目的归属用户；新增时为 null。</param>
    /// <returns>归一化后的归属用户与可见性。</returns>
    public static (string Owner, string Visibility) ResolveOwnership(
        ConnectorAssetSaveRequest request,
        string currentUserId,
        bool isAdmin,
        string? existingOwner)
    {
        ArgumentNullException.ThrowIfNull(request);

        var visibility = NormalizeVisibility(request.Visibility);
        var owner = existingOwner is not null
            ? existingOwner
            : string.IsNullOrWhiteSpace(request.OwnerUserId) ? currentUserId : request.OwnerUserId.Trim();

        if (!isAdmin && !string.Equals(owner, currentUserId, StringComparison.OrdinalIgnoreCase))
        {
            throw new UnauthorizedAccessException("只能管理自己的连接器");
        }

        if (visibility == CapabilityVisibility.System && !isAdmin)
        {
            throw new UnauthorizedAccessException("只有管理员可以设置系统可见性");
        }

        return (owner, visibility);
    }

    /// <summary>
    /// 校验参数并序列化为 JSON：疑似令牌必须使用 $credential:&lt;键&gt; 引用，不得写明文。
    /// </summary>
    /// <param name="settings">非敏感参数。</param>
    /// <returns>JSON 文本；空参数返回 null。</returns>
    public static string? SerializeSettings(Dictionary<string, string?>? settings)
    {
        if (settings is null || settings.Count == 0)
        {
            return null;
        }

        var error = ConnectorSettingsSecurityValidator.Validate(settings);
        if (!string.IsNullOrWhiteSpace(error))
        {
            throw new ArgumentException(error);
        }

        var normalized = new Dictionary<string, string?>(StringComparer.OrdinalIgnoreCase);
        foreach (var (key, value) in settings)
        {
            if (string.IsNullOrWhiteSpace(key))
            {
                continue;
            }

            normalized[key.Trim()] = value;
        }

        return normalized.Count == 0 ? null : JsonSerializer.Serialize(normalized);
    }

    /// <summary>
    /// 反序列化参数 JSON 为忽略大小写的字典。
    /// </summary>
    /// <param name="json">库中的 JSON；可空。</param>
    public static Dictionary<string, string?> DeserializeSettings(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
        {
            return new Dictionary<string, string?>(StringComparer.OrdinalIgnoreCase);
        }

        try
        {
            var parsed = JsonSerializer.Deserialize<Dictionary<string, string?>>(json);
            return parsed is null || parsed.Count == 0
                ? new Dictionary<string, string?>(StringComparer.OrdinalIgnoreCase)
                : new Dictionary<string, string?>(parsed, StringComparer.OrdinalIgnoreCase);
        }
        catch (JsonException)
        {
            return new Dictionary<string, string?>(StringComparer.OrdinalIgnoreCase);
        }
    }

    /// <summary>
    /// 归一化并校验凭据键：必须是 <c>connector:&lt;name&gt;:&lt;field&gt;</c> 且实例名与当前连接器一致。
    /// </summary>
    /// <param name="rawKey">原始凭据键。</param>
    /// <param name="connectorName">连接器实例名。</param>
    /// <returns>归一化（小写）后的完整键。</returns>
    /// <exception cref="ArgumentException">格式不符或实例名不匹配。</exception>
    public static string NormalizeCredentialKey(string? rawKey, string connectorName)
    {
        var name = connectorName.Trim().ToLowerInvariant();
        if (string.IsNullOrWhiteSpace(rawKey))
        {
            throw new ArgumentException($"凭据键必须形如 connector:{name}:<字段>");
        }
        var normalized = CredentialKeys.Normalize(rawKey);
        if (!CredentialKeys.TryParseConnectorKey(normalized, out var instanceName, out var field)
            || !string.Equals(instanceName, name, StringComparison.Ordinal)
            || string.IsNullOrWhiteSpace(field))
        {
            throw new ArgumentException($"凭据键必须形如 connector:{name}:<字段>");
        }

        return normalized;
    }

    private string ValidateProvider(string? provider)
    {
        var trimmed = provider?.Trim() ?? string.Empty;
        if (string.IsNullOrEmpty(trimmed))
        {
            throw new ArgumentException("提供方不能为空");
        }

        if (!_factories.Has(trimmed))
        {
            throw new ArgumentException($"未知的连接器提供方：{trimmed}");
        }

        return trimmed;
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

    private static string ConnectorPrefix(string name)
        => $"{CredentialKeys.ConnectorPrefix}{name.Trim().ToLowerInvariant()}:";

    private void WriteCredentials(string ownerUserId, string name, Dictionary<string, string?>? credentials)
    {
        if (credentials is null || credentials.Count == 0)
        {
            return;
        }

        var pending = new List<(string Key, string Value)>();
        foreach (var (rawKey, rawValue) in credentials)
        {
            if (string.IsNullOrWhiteSpace(rawKey))
            {
                continue;
            }

            var key = NormalizeCredentialKey(rawKey, name);
            var value = rawValue?.Trim();
            if (string.IsNullOrEmpty(value) || value == CapabilityStore.SecretMask)
            {
                continue;
            }

            pending.Add((key, value));
        }

        if (pending.Count == 0)
        {
            return;
        }

        var config = _users.GetOrCreate(ownerUserId).Config;
        foreach (var (key, value) in pending)
        {
            config.SetIntegration(key, value);
        }
    }

    private ConnectorAssetItem BuildItem(
        DbCapabilityConnector row,
        string currentUserId,
        bool isAdmin,
        Dictionary<string, string> ownerNames)
    {
        var credentialKeys = new List<ConnectorCredentialInfo>();
        if (!string.IsNullOrWhiteSpace(row.OwnerUserId))
        {
            var prefix = ConnectorPrefix(row.Name);
            var config = _users.GetOrCreate(row.OwnerUserId).Config;
            credentialKeys = config.Integrations.Keys
                .Where(k => k.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
                .OrderBy(k => k, StringComparer.OrdinalIgnoreCase)
                .Select(k => new ConnectorCredentialInfo { Key = k, Masked = CapabilityStore.SecretMask })
                .ToList();
        }

        return new ConnectorAssetItem
        {
            Id = row.Id,
            Name = row.Name,
            Provider = row.Provider,
            Description = row.Description,
            Enabled = row.Enabled,
            Visibility = row.Visibility,
            OwnerUserId = row.OwnerUserId,
            OwnerUserName = ownerNames.GetValueOrDefault(row.OwnerUserId, row.OwnerUserId),
            CanWrite = CapabilityVisibility.CanWrite(currentUserId, isAdmin, row.OwnerUserId),
            Settings = DeserializeSettings(row.SettingsJson),
            CredentialKeys = credentialKeys
        };
    }

    private async Task<Dictionary<string, string>> GetOwnerNamesAsync(IEnumerable<string> ownerIds)
    {
        var ids = ownerIds.Where(x => !string.IsNullOrWhiteSpace(x)).Distinct(StringComparer.OrdinalIgnoreCase).ToList();
        if (ids.Count == 0)
        {
            return [];
        }

        var users = await _agentUsers.Context.Queryable<DbAgentUser>()
            .Where(x => ids.Contains(x.UserId))
            .Select(x => new CapabilityOwnerInfo { UserId = x.UserId, DisplayName = x.DisplayName ?? x.UserName })
            .ToListAsync()
            .ConfigureAwait(false);

        return users.ToDictionary(x => x.UserId, x => x.DisplayName, StringComparer.OrdinalIgnoreCase);
    }
}
