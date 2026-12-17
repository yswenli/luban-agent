/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Security
*文件名：CredentialStore
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/10/16
*描述：产品宿主凭据存储 - 落在全局 config.json（与 Provider.ApiKey 同基线）
*
*****************************************************************************/

namespace LubanAgentCore.Security;

/// <summary>
/// 产品宿主凭据存储：读写全局 <c>config.json</c> 的 <c>Integrations</c> 节。
/// </summary>
/// <remarks>
/// <para>
/// <b>单例</b>设计：注册为 <see cref="ICredentialStore"/> 后会被云效连接器（单例）与凭据提供者（单例）消费，
/// 故不能直接注入 <c>ConfigManager</c>（它按用户 scope 注册）。改为经 <see cref="UserContextRegistry"/>
/// 按 <see cref="LocalUserDefaults.DefaultUserId"/> 取「该用户的配置管理器」——与设置页 scoped 门面
/// 解析到的是<b>同一个实例</b>，读写不分裂。
/// </para>
/// <para>
/// 存储基线沿用宿主既有策略（与 LLM <c>ApiKey</c> 同基线，不加额外加密层），环境变量兜底见
/// <see cref="CredentialKeys.GetEnvironmentVariableName"/>。
/// </para>
/// </remarks>
public sealed class CredentialStore : ICredentialStore
{
    private readonly ICredentialKeyAliases _aliases;
    private readonly ConnectorAssetOwnerLookup? _owners;
    private readonly Func<string, ConfigManager> _configResolver;

    /// <summary>
    /// 创建凭据存储。
    /// </summary>
    /// <param name="users">用户状态注册表（单例）。</param>
    /// <param name="aliases">凭据键别名（宿主注册的云效别名表；未注入时回落产品默认实现）。</param>
    /// <param name="owners">连接器资产归属查询（单例）；未注入时全部凭据按默认用户读写。</param>
    public CredentialStore(
        UserContextRegistry users,
        ICredentialKeyAliases? aliases = null,
        ConnectorAssetOwnerLookup? owners = null)
        : this(users, aliases, owners, null)
    {
    }

    /// <summary>
    /// 测试接缝：允许以外部解析器替代 <see cref="UserContextRegistry"/> 取目标用户配置（避免触盘）。
    /// </summary>
    internal CredentialStore(
        UserContextRegistry users,
        ICredentialKeyAliases? aliases,
        ConnectorAssetOwnerLookup? owners,
        Func<string, ConfigManager>? configResolver)
    {
        var registry = users ?? throw new ArgumentNullException(nameof(users));
        _aliases = aliases ?? AliyunCredentialKeyAliases.Instance;
        _owners = owners;
        _configResolver = configResolver ?? (userId => registry.GetOrCreate(userId).Config);
    }

    /// <summary>当前用户的配置管理器（桌面端为单用户，固定默认用户）。</summary>
    private ConfigManager Config => _configResolver(LocalUserDefaults.DefaultUserId);

    /// <summary>
    /// 按凭据键解析归属用户的配置管理器：<c>connector:&lt;实例名&gt;:*</c> 路由到连接器资产归属用户；
    /// 查不到资产行（旧文件式连接器、非连接器键）回落默认用户。
    /// </summary>
    /// <param name="normalizedKey">归一化后的凭据键。</param>
    /// <returns>归属用户的配置管理器。</returns>
    private ConfigManager ConfigFor(string normalizedKey)
    {
        var owner = _owners?.FindOwnerByKey(normalizedKey);
        return _configResolver(string.IsNullOrWhiteSpace(owner) ? LocalUserDefaults.DefaultUserId : owner);
    }

    /// <inheritdoc />
    public Task<string?> GetAsync(string key, CancellationToken cancellationToken = default)
    {
        var normalized = _aliases.Resolve(key);
        var config = ConfigFor(normalized);

        var configured = config.GetIntegration(normalized) ?? ReadLegacyIntegration(normalized, config);
        if (!string.IsNullOrWhiteSpace(configured))
            return Task.FromResult<string?>(configured);

        return Task.FromResult(ReadEnvironment(normalized));
    }

    /// <inheritdoc />
    /// <remarks>值按归一化键写入归属用户的 config.json；<c>null</c>/空表示删除该键。</remarks>
    public Task SetAsync(string key, string? value, CancellationToken cancellationToken = default)
    {
        var normalized = _aliases.Resolve(key);
        ConfigFor(normalized).SetIntegration(normalized, string.IsNullOrWhiteSpace(value) ? null : value.Trim());
        return Task.CompletedTask;
    }

    /// <inheritdoc />
    public bool Contains(string key)
    {
        var normalized = _aliases.Resolve(key);
        var config = ConfigFor(normalized);
        return !string.IsNullOrWhiteSpace(config.GetIntegration(normalized)) ||
               !string.IsNullOrWhiteSpace(ReadLegacyIntegration(normalized, config)) ||
               !string.IsNullOrWhiteSpace(ReadEnvironment(normalized));
    }

    /// <inheritdoc />
    public IReadOnlyCollection<string> Keys =>
        Config.Integrations.Keys.Select(_aliases.Resolve).Distinct(StringComparer.OrdinalIgnoreCase).ToArray();

    /// <summary>
    /// 按历史键拼写回退读取（凭据键泛化的兜底）。
    /// </summary>
    /// <remarks>
    /// 迁移由 <c>ConfigManager.Load</c> 一次性完成并落盘；若配置文件只读或迁移未落盘，
    /// 这里保证旧键（如 <c>yunxiao_pat</c>）写入的凭据仍能被读到。
    /// </remarks>
    /// <param name="normalizedKey">归一化后的规范键。</param>
    /// <param name="config">该键归属用户的配置管理器。</param>
    /// <returns>历史键上的值；均未命中时返回 <c>null</c>。</returns>
    private string? ReadLegacyIntegration(string normalizedKey, ConfigManager config)
    {
        foreach (var alias in _aliases.GetLegacyAliases(normalizedKey))
        {
            var value = config.GetIntegration(alias);
            if (!string.IsNullOrWhiteSpace(value))
                return value;
        }

        return null;
    }

    private string? ReadEnvironment(string key)
    {
        var value = ReadEnvironmentVariable(CredentialKeys.GetEnvironmentVariableName(key));
        if (!string.IsNullOrWhiteSpace(value))
            return value;

        // 厂商历史环境变量名（如 LUBAN_YUNXIAO_PAT）由别名表提供
        var legacyVariable = _aliases.GetLegacyEnvironmentVariableName(key);
        return string.IsNullOrWhiteSpace(legacyVariable) ? null : ReadEnvironmentVariable(legacyVariable);
    }

    private static string? ReadEnvironmentVariable(string variable)
    {
        if (string.IsNullOrWhiteSpace(variable))
            return null;

        var value = Environment.GetEnvironmentVariable(variable);
        return string.IsNullOrWhiteSpace(value) ? null : value;
    }
}