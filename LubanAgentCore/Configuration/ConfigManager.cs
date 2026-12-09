/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*Author：yswenli
*命名空间：LubanAgentCore.Configuration
*文件名： ConfigManager
*版本号： V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人： yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/8/7
*描述：应用配置管理器，负责配置的加载、保存及各类配置项的增删改查
*
*****************************************************************************/

namespace LubanAgentCore.Configuration;

using LubanAgentCore.Infrastructure.Settings;

/// <summary>
/// 应用配置管理器，负责配置文件的加载与保存，并提供 Provider、Skill、规则、MCP 服务器及模型等配置项的读写操作
/// </summary>
public class ConfigManager : IAppConfigReader, IConnectorConfigWriter
{
    /// <summary>用户设置键：供应商列表。</summary>
    private const string SettingProviderList = "provider.list";
    /// <summary>用户设置键：当前选中模型。</summary>
    private const string SettingProviderSelected = "provider.selected";
    /// <summary>用户设置键：模型能力档案。</summary>
    private const string SettingModelProfiles = "model.profiles";
    /// <summary>用户设置键：模型多模态能力登记。</summary>
    private const string SettingModelCapabilities = "model.capabilities";
    /// <summary>用户设置键：默认生成参数。</summary>
    private const string SettingModelDefaults = "model.defaults";
    /// <summary>用户设置键：内置功能禁用清单。</summary>
    private const string SettingDisabledBuiltin = "config.disabled_builtin";

    private readonly string _configPath;
    private AppConfig _config = new();
    private readonly ProviderService? _providerService;
    private readonly ISettingStore? _settings;
    private readonly string? _userId;

    List<ProviderConfigData> IAppConfigReader.Providers =>
        _config.Providers.Select(p => new ProviderConfigData
        {
            Name = p.Name,
            ApiKey = p.ApiKey,
            Endpoint = p.BaseUrl,
            Models = p.CustomModels
        }).ToList();

    string? IAppConfigReader.SelectedModel => _config.SelectedModel;
    List<CustomSkillConfig> IAppConfigReader.CustomSkills => _config.CustomSkills;
    List<CustomRuleConfig> IAppConfigReader.CustomRules => _config.CustomRules;
    List<McpServerConfig> IAppConfigReader.McpServers => _config.McpServers;
    List<ConnectorConfig> IAppConfigReader.Connectors => _config.Connectors;
    List<string> IAppConfigReader.DisabledBuiltinSkills => _config.DisabledBuiltinSkills;
    List<string> IAppConfigReader.DisabledBuiltinRules => _config.DisabledBuiltinRules;
    List<string> IAppConfigReader.DisabledBuiltinMcpClients => _config.DisabledBuiltinMcpClients;

    /// <summary>
    /// 已配置的 Provider 列表
    /// </summary>
    public List<ProviderConfig> Providers => _config.Providers;

    /// <summary>
    /// 当前选中的模型（格式：providerName:modelName）
    /// </summary>
    public string? SelectedModel => _config.SelectedModel;

    /// <summary>
    /// 自定义 Skill 配置列表
    /// </summary>
    public List<CustomSkillConfig> CustomSkills => _config.CustomSkills;

    /// <summary>
    /// 自定义规则配置列表
    /// </summary>
    public List<CustomRuleConfig> CustomRules => _config.CustomRules;

    /// <summary>
    /// MCP 服务器配置列表
    /// </summary>
    public List<McpServerConfig> McpServers => _config.McpServers;

    /// <summary>
    /// 连接器声明列表（可用性 + 非敏感参数）。
    /// </summary>
    public List<ConnectorConfig> Connectors => _config.Connectors;

    /// <summary>
    /// 已禁用的内置 Skill 标识列表
    /// </summary>
    public List<string> DisabledBuiltinSkills => _config.DisabledBuiltinSkills;

    /// <summary>
    /// 已禁用的内置规则标识列表
    /// </summary>
    public List<string> DisabledBuiltinRules => _config.DisabledBuiltinRules;

    /// <summary>
    /// 已禁用的内置 MCP 客户端名称列表
    /// </summary>
    public List<string> DisabledBuiltinMcpClients => _config.DisabledBuiltinMcpClients;

    /// <summary>
    /// 是否已选中模型
    /// </summary>
    public bool HasSelectedModel => !string.IsNullOrEmpty(SelectedModel);

    /// <summary>
    /// 创建 ConfigManager 实例
    /// </summary>
    /// <param name="configPath">配置文件路径</param>
    /// <param name="providerService">Provider 门面（可为 null，此时模型列表使用本地回退缓存）</param>
    /// <param name="settings">用户设置存储（可为 null，此时仅使用 config.json）</param>
    /// <param name="userId">用户标识（设置存储的隔离键；为 null 时不读写设置存储）</param>
    public ConfigManager(
        string configPath,
        ProviderService? providerService = null,
        ISettingStore? settings = null,
        string? userId = null)
    {
        _configPath = configPath ?? throw new ArgumentNullException(nameof(configPath));
        _providerService = providerService;
        _settings = settings;
        _userId = userId;
    }

    /// <summary>
    /// 从磁盘加载配置；<b>解析失败时保留磁盘原文件不动</b>（绝不用空模型覆盖用户配置）。
    /// </summary>
    /// <remarks>
    /// 只有两种情况允许随后迁移落盘：① 配置读取成功；② 首次运行（文件本就不存在）。
    /// 解析失败时内存里是空模型，若照常落盘会把 Providers（ApiKey）/ Integrations（PAT）/
    /// SelectedModel / Skills / Rules 全部抹掉。
    /// </remarks>
    public void Load()
    {
        var exists = File.Exists(_configPath);

        // 允许落盘的唯一依据：确实读到过磁盘内容，或本来就是首次运行
        var canPersist = !exists;

        try
        {
            if (exists)
            {
                var json = File.ReadAllText(_configPath);
                var config = JsonSerializer.Deserialize(json, ConfigJsonOptions.Pretty.GetTypeInfo(typeof(AppConfig))) as AppConfig;
                if (config != null)
                {
                    _config = config;
                    canPersist = true;

                    // 手改配置可能把节点显式写成 null：补齐新节点，避免后续读写空引用
                    _config.ModelProfiles ??= new Dictionary<string, ModelProfile>();
                    _config.Defaults ??= new GenerationDefaults();

                    foreach (var p in _config.Providers)
                    {
                        if (!string.IsNullOrEmpty(p.Name))
                            p.Name = p.Name.Trim().ToLowerInvariant();
                    }
                    if (!string.IsNullOrEmpty(_config.SelectedModel))
                    {
                        var colonIdx = _config.SelectedModel.IndexOf(':');
                        if (colonIdx > 0)
                            _config.SelectedModel = _config.SelectedModel[..colonIdx].Trim().ToLowerInvariant() + _config.SelectedModel[colonIdx..];
                    }
                }
                else
                {
                    Logger.Warn($"ConfigManager.Load 反序列化结果为空，已忽略且不覆盖磁盘文件: {_configPath}");
                }
            }
        }
        catch (Exception ex)
        {
            Logger.Error("ConfigManager.Load 加载配置失败（保留磁盘原文件，不落盘覆盖）", ex, _configPath);
            _config = new AppConfig();
            canPersist = false;
        }

        // 用户设置表优先：库内有值即覆盖文件值（供应商/模型），connectors/integrations 仍由文件承载
        ApplySettingsOverrides();

        if (!canPersist)
            return;

        // 配置迁移（Q15 凭据键泛化 + 连接器声明补种）：一次性、失败不阻断启动
        try
        {
            if (MigrateIfNeeded())
            {
                TryBackupOnce();
                Save();
            }
        }
        catch (Exception ex)
        {
            Logger.Error("ConfigManager 配置迁移失败", ex, _configPath);
        }
    }

    /// <summary>
    /// 迁移落盘前对既有配置做一次性备份（<c>config.json.bak</c>；已存在则不覆盖）。
    /// </summary>
    private void TryBackupOnce()
    {
        try
        {
            if (!File.Exists(_configPath)) return;

            var backupPath = _configPath + ".bak";
            if (File.Exists(backupPath)) return;

            File.Copy(_configPath, backupPath);
        }
        catch (Exception ex)
        {
            Logger.Warn($"ConfigManager 备份配置失败（继续迁移）: {ex.Message}");
        }
    }

    /// <summary>
    /// 需要落盘的一次性配置迁移。
    /// </summary>
    /// <remarks>
    /// <para>
    /// ① <b>凭据键泛化（Q15）</b>：把历史拼写键（<c>yunxiao_pat</c> / <c>codeup:pat</c> 等）的值
    /// 复制到规范键（<c>connector:&lt;实例名&gt;:token</c>）。旧键<b>保留不删</b>，供读取回退与回滚。
    /// </para>
    /// <para>
    /// ② <b>连接器声明补种</b>：老安装的 <c>config.json</c> 无该实例声明时补一条默认声明（按实例名判重），
    /// 使插件清单里的 <c>mcpServers: ["yunxiao"]</c> 仍能解析；<c>enabled=false</c> 表示「声明可用但
    /// 不默认启用」，避免连接器工具被无差别暴露给所有会话（启用仍由工作区显式开启）。
    /// </para>
    /// </remarks>
    /// <returns>有变动需要保存时返回 <c>true</c>。</returns>
    private bool MigrateIfNeeded()
    {
        var changed = false;

        // ① 凭据键泛化（历史拼写 → 规范键，由产品侧别名表解析；旧键保留不删）
        foreach (var kvp in _config.Integrations.ToList())
        {
            if (string.IsNullOrWhiteSpace(kvp.Key) || string.IsNullOrWhiteSpace(kvp.Value))
                continue;

            var canonical = AliyunCredentialKeyAliases.Instance.Resolve(kvp.Key);
            if (string.Equals(canonical, kvp.Key, StringComparison.OrdinalIgnoreCase))
                continue;
            if (_config.Integrations.ContainsKey(canonical))
                continue;

            _config.Integrations[canonical] = kvp.Value;
            changed = true;
        }

        // ② 连接器声明补种：按「实例名是否已声明」判重，而非「列表是否为空」——
        //    否则用户只要声明了别的连接器，插件清单里的 mcpServers: ["yunxiao"] 就永久解析不到。
        if (!_config.Connectors.Any(c =>
                string.Equals(c?.Name?.Trim(), YunxiaoConnector.DefaultName, StringComparison.OrdinalIgnoreCase)))
        {
            _config.Connectors.Add(new ConnectorConfig
            {
                Name = YunxiaoConnector.DefaultName,
                Provider = YunxiaoConnector.ProviderKey,
                Enabled = false
            });
            changed = true;
        }

        return changed;
    }

    /// <summary>
    /// 已登记的模型多模态能力记录（键为 "provider:model" 小写归一化，值为是否支持图片输入）。
    /// </summary>
    public IReadOnlyDictionary<string, bool> ModelCapabilities => _config.ModelCapabilities;

    /// <summary>
    /// 持久化模型能力记录（更新内存配置并保存到磁盘）；值为 <c>null</c> 时删除该模型的登记。
    /// </summary>
    /// <param name="modelId">模型标识（已归一化为小写）。</param>
    /// <param name="supportsVision">是否支持图片输入；<c>null</c> 表示删除该模型的登记。</param>
    public void PersistModelCapability(string modelId, bool? supportsVision)
    {
        if (string.IsNullOrWhiteSpace(modelId))
            return;

        try
        {
            if (supportsVision is { } value)
            {
                _config.ModelCapabilities[modelId] = value;
            }
            else
            {
                // 字典比较器为默认（大小写敏感），而登记键在写侧已是小写；
                // 磁盘上若存在历史的大小写不一致键，必须做一次不敏感匹配，否则删除会静默失效
                var key = NormalizeModelKey(modelId);
                var existingKey = _config.ModelCapabilities.Keys
                    .FirstOrDefault(k => string.Equals(k, key, StringComparison.OrdinalIgnoreCase));
                if (existingKey is null)
                    return;
                _config.ModelCapabilities.Remove(existingKey);
            }

            Save();
        }
        catch (Exception ex)
        {
            Logger.Error("ConfigManager 保存模型能力记录失败", ex, modelId);
        }
    }

    /// <summary>
    /// 取模型能力档案：用户登记优先，其次内置表（按模型 id 匹配，与供应商无关），都没有即未知（返回 <c>null</c>）。
    /// </summary>
    /// <param name="modelKey"><c>provider:model</c>（大小写不敏感）。</param>
    /// <returns>档案副本；未知时返回 <c>null</c>。</returns>
    public ModelProfile? GetModelProfile(string? modelKey)
    {
        var key = NormalizeModelKey(modelKey);
        if (key.Length == 0) return null;

        var userKey = _config.ModelProfiles.Keys.FirstOrDefault(k =>
            string.Equals(k, key, StringComparison.OrdinalIgnoreCase));
        if (userKey is not null && _config.ModelProfiles[userKey] is { } userProfile)
        {
            return userProfile.Clone();
        }

        return ModelProfileDefaults.Get(key);
    }

    /// <summary>
    /// 用户是否手工登记过该模型的档案（决定「恢复内置默认」是否可用）。
    /// </summary>
    /// <param name="modelKey"><c>provider:model</c>（大小写不敏感）。</param>
    public bool HasModelProfileOverride(string? modelKey)
    {
        var key = NormalizeModelKey(modelKey);
        return key.Length != 0
            && _config.ModelProfiles.Keys.Any(k => string.Equals(k, key, StringComparison.OrdinalIgnoreCase));
    }

    /// <summary>
    /// 写入模型能力档案并落盘；<paramref name="profile"/> 为 <c>null</c> 时删除用户登记（恢复内置默认）。
    /// </summary>
    /// <param name="modelKey"><c>provider:model</c>（写入时统一小写）。</param>
    /// <param name="profile">档案；<c>null</c> 表示删除。</param>
    public void SetModelProfile(string? modelKey, ModelProfile? profile)
    {
        var key = NormalizeModelKey(modelKey);
        if (key.Length == 0) throw new ArgumentException("模型标识不能为空", nameof(modelKey));

        var existingKey = _config.ModelProfiles.Keys.FirstOrDefault(k =>
            string.Equals(k, key, StringComparison.OrdinalIgnoreCase));

        if (profile is null)
        {
            if (existingKey is null) return;

            _config.ModelProfiles.Remove(existingKey);
            Save();
            return;
        }

        if (existingKey is not null && !string.Equals(existingKey, key, StringComparison.Ordinal))
        {
            _config.ModelProfiles.Remove(existingKey);
        }

        _config.ModelProfiles[key] = profile.Clone();
        Save();
    }

    /// <summary>全局默认生成参数副本。</summary>
    public GenerationDefaults GetDefaults() => _config.Defaults.Clone();

    /// <summary>写入全局默认生成参数并落盘。</summary>
    /// <param name="defaults">默认值；null 等同全部跟随模型。</param>
    public void SetDefaults(GenerationDefaults? defaults)
    {
        _config.Defaults = defaults?.Clone() ?? new GenerationDefaults();
        Save();
    }

    /// <summary>把 <c>provider:model</c> 归一化为小写键。</summary>
    private static string NormalizeModelKey(string? modelKey)
        => string.IsNullOrWhiteSpace(modelKey) ? string.Empty : modelKey.Trim().ToLowerInvariant();

    /// <summary>
    /// 将当前配置序列化并保存到磁盘，目录不存在时自动创建
    /// </summary>
    /// <exception cref="InvalidOperationException">保存失败时抛出</exception>
    public void Save()
    {
        try
        {
            var json = JsonSerializer.Serialize(_config, ConfigJsonOptions.Pretty.GetTypeInfo(typeof(AppConfig)));
            var directory = Path.GetDirectoryName(_configPath);
            if (!string.IsNullOrEmpty(directory) && !Directory.Exists(directory))
                Directory.CreateDirectory(directory);

            // 先写用户设置表再落文件：库是读取时的优先来源，写库失败就不落文件，
            // 避免「文件已新、库仍旧」在下次 Load 被旧库值静默覆盖回去
            PersistSettings();

            // 原子落盘：先写临时文件再替换，避免进程中断/断电留下半截 JSON
            // （半截文件会在下次启动解析失败，若当时仍无条件落盘就会抹掉用户配置）
            var tempPath = _configPath + ".tmp";
            File.WriteAllText(tempPath, json);
            File.Move(tempPath, _configPath, overwrite: true);
        }
        catch (Exception ex)
        {
            Logger.Error("ConfigManager.Save 保存配置失败", ex, _configPath);
            throw new InvalidOperationException($"保存配置失败: {ex.Message}", ex);
        }
    }

    /// <summary>
    /// 用用户设置表的值覆盖文件中的供应商/模型配置（库优先）。
    /// </summary>
    private void ApplySettingsOverrides()
    {
        if (_settings is null || string.IsNullOrEmpty(_userId)) return;

        var providers = ReadUserSetting<List<ProviderConfig>>(SettingProviderList);
        if (providers is not null)
        {
            foreach (var p in providers)
            {
                if (!string.IsNullOrEmpty(p.Name))
                    p.Name = p.Name.Trim().ToLowerInvariant();
            }
            _config.Providers = providers;
        }

        var selected = ReadUserSetting<string>(SettingProviderSelected);
        if (!string.IsNullOrEmpty(selected))
        {
            var colonIdx = selected.IndexOf(':');
            _config.SelectedModel = colonIdx > 0
                ? selected[..colonIdx].Trim().ToLowerInvariant() + selected[colonIdx..]
                : selected;
        }

        _config.ModelProfiles = ReadUserSetting<Dictionary<string, ModelProfile>>(SettingModelProfiles) ?? _config.ModelProfiles;
        _config.ModelCapabilities = ReadUserSetting<Dictionary<string, bool>>(SettingModelCapabilities) ?? _config.ModelCapabilities;
        _config.Defaults = ReadUserSetting<GenerationDefaults>(SettingModelDefaults) ?? _config.Defaults;

        var disabled = ReadUserSetting<DisabledBuiltinSettings>(SettingDisabledBuiltin);
        if (disabled is not null)
        {
            _config.DisabledBuiltinSkills = disabled.Skills;
            _config.DisabledBuiltinRules = disabled.Rules;
            _config.DisabledBuiltinMcpClients = disabled.Mcps;
        }
    }

    /// <summary>
    /// 读取并反序列化用户设置键；不存在或解析失败时返回 <c>null</c>。
    /// </summary>
    private T? ReadUserSetting<T>(string key) where T : class
    {
        string? raw;
        try
        {
            raw = _settings!.GetUser(_userId!, key);
        }
        catch (Exception ex)
        {
            Logger.Error($"ConfigManager 读取用户设置 {key} 失败", ex);
            return null;
        }

        if (string.IsNullOrWhiteSpace(raw)) return null;

        try
        {
            return JsonSerializer.Deserialize<T>(raw);
        }
        catch (JsonException ex)
        {
            Logger.Warn($"ConfigManager 解析用户设置 {key} 失败，忽略该键: {ex.Message}");
            return null;
        }
    }

    /// <summary>
    /// 把内存中的供应商/模型配置回写用户设置表；单键失败只记日志，不影响文件已保存的结果。
    /// </summary>
    private void PersistSettings()
    {
        if (_settings is null || string.IsNullOrEmpty(_userId)) return;

        TryPersistSetting(SettingProviderList, _config.Providers);
        TryPersistSetting(SettingProviderSelected, _config.SelectedModel);
        TryPersistSetting(SettingModelProfiles, _config.ModelProfiles);
        TryPersistSetting(SettingModelCapabilities, _config.ModelCapabilities);
        TryPersistSetting(SettingModelDefaults, _config.Defaults);
        TryPersistSetting(SettingDisabledBuiltin, new DisabledBuiltinSettings
        {
            Skills = _config.DisabledBuiltinSkills,
            Rules = _config.DisabledBuiltinRules,
            Mcps = _config.DisabledBuiltinMcpClients,
        });
    }

    /// <summary>写入单个用户设置键；失败直接抛出，由 <see cref="Save"/> 统一转成保存失败。</summary>
    private void TryPersistSetting<T>(string key, T value)
    {
        _settings!.SetUser(_userId!, key, JsonSerializer.Serialize(value));
    }

    /// <summary>内置功能禁用清单的序列化载体。</summary>
    private sealed class DisabledBuiltinSettings
    {
        public List<string> Skills { get; set; } = new();
        public List<string> Rules { get; set; } = new();
        public List<string> Mcps { get; set; } = new();
    }

    /// <summary>
    /// 外部集成配置与凭据（云效 PAT / 组织 ID 等），键由调用方归一化。
    /// </summary>
    /// <remarks>
    /// 凭据沿用宿主现有配置存储基线（与 <c>Provider.ApiKey</c> 同基线）。
    /// </remarks>
    public IReadOnlyDictionary<string, string> Integrations => _config.Integrations;

    /// <summary>
    /// 读取外部集成配置项。
    /// </summary>
    /// <param name="key">键（不归一化，由调用方负责）。</param>
    /// <returns>配置值；不存在或为空时返回 <c>null</c>。</returns>
    public string? GetIntegration(string key)
        => !string.IsNullOrWhiteSpace(key) && _config.Integrations.TryGetValue(key, out var value) && !string.IsNullOrWhiteSpace(value)
            ? value
            : null;

    /// <summary>
    /// 写入或删除外部集成配置项（立即落盘）。
    /// </summary>
    /// <param name="key">键。</param>
    /// <param name="value">值；为 <c>null</c>/空时删除该键。</param>
    public void SetIntegration(string key, string? value)
    {
        if (string.IsNullOrWhiteSpace(key))
            throw new ArgumentException("集成配置键不能为空", nameof(key));

        if (string.IsNullOrWhiteSpace(value))
            _config.Integrations.Remove(key);
        else
            _config.Integrations[key] = value;

        Save();
    }

    /// <summary>
    /// 添加或更新 Provider，已存在时更新其 API Key 与 Base URL
    /// </summary>
    /// <param name="name">Provider 名称</param>
    /// <param name="apiKey">API 密钥</param>
    /// <param name="baseUrl">API 基础地址，可省略</param>
    public void AddProvider(string name, string apiKey, string? baseUrl = null)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Provider 名称不能为空", nameof(name));
        if (string.IsNullOrWhiteSpace(apiKey))
            throw new ArgumentException("API Key 不能为空", nameof(apiKey));

        name = name.Trim().ToLowerInvariant();
        var existing = Providers.FirstOrDefault(p => p.Name == name);
        if (existing != null)
        {
            existing.ApiKey = apiKey;
            existing.BaseUrl = baseUrl;
        }
        else
        {
            Providers.Add(new ProviderConfig { Name = name, ApiKey = apiKey, BaseUrl = baseUrl });
        }
        Save();
    }

    /// <summary>
    /// 重命名 Provider（原地改标识），并把当前选中模型里的供应商标识一并迁移
    /// </summary>
    /// <param name="oldName">原标识</param>
    /// <param name="newName">新标识</param>
    /// <returns>重命名后的 Provider 配置</returns>
    /// <exception cref="InvalidOperationException">原标识不存在或新标识已被占用时抛出</exception>
    /// <remarks>
    /// 只改标识，API Key / 基址 / 显示名 / 自定义模型原样保留；选中模型前缀与刷新模型缓存一并迁移。
    /// 与 <see cref="AddProvider"/> 一致：名称统一小写。
    /// 已构建的聊天客户端不会因此刷新，调用方如需立即生效应重建 Agent。
    /// </remarks>
    public ProviderConfig RenameProvider(string oldName, string newName)
    {
        if (string.IsNullOrWhiteSpace(newName))
            throw new ArgumentException("Provider 名称不能为空", nameof(newName));

        var normalizedOld = oldName?.Trim().ToLowerInvariant() ?? string.Empty;
        var normalizedNew = newName.Trim().ToLowerInvariant();

        var provider = GetProvider(normalizedOld)
            ?? throw new InvalidOperationException($"Provider '{oldName}' 不存在");

        if (normalizedNew == provider.Name)
            return provider;

        if (GetProvider(normalizedNew) != null)
            throw new InvalidOperationException($"Provider '{normalizedNew}' 已存在");

        var oldPrefix = provider.Name + ":";
        var previousName = provider.Name;
        provider.Name = normalizedNew;
        if (!string.IsNullOrEmpty(_config.SelectedModel)
            && _config.SelectedModel.StartsWith(oldPrefix, StringComparison.OrdinalIgnoreCase))
        {
            _config.SelectedModel = normalizedNew + ":" + _config.SelectedModel[oldPrefix.Length..];
        }

        // 刷新得到的模型缓存按名称存键，跟着改名迁移，否则新标识的模型列表会变空
        _providerService?.MoveFetchedModels(previousName, normalizedNew);

        Save();
        return provider;
    }

    /// <summary>选中模型变更时触发（model 为新值，null 表示清空）。</summary>
    public event Action<string?>? SelectedModelChanged;

    /// <summary>
    /// 设置当前选中的模型
    /// </summary>
    /// <param name="model">模型标识（格式：providerName:modelName）</param>
    public void SetSelectedModel(string model)
    {
        if (string.IsNullOrWhiteSpace(model))
            throw new ArgumentException("模型不能为空", nameof(model));
        _config.SelectedModel = model;
        Save();
        SelectedModelChanged?.Invoke(model);
    }

    /// <summary>
    /// 清空当前选中的模型（用于删除 Provider 后清理）
    /// </summary>
    public void ClearSelectedModel()
    {
        _config.SelectedModel = null;
        Save();
        SelectedModelChanged?.Invoke(null);
    }

    /// <summary>
    /// 清空全部配置并保存
    /// </summary>
    public void Clear()
    {
        _config = new AppConfig();
        Save();
    }

    /// <summary>
    /// 判断指定名称的 Provider 是否已配置
    /// </summary>
    /// <param name="name">Provider 名称</param>
    /// <returns>已配置时返回 true，否则返回 false</returns>
    public bool HasProvider(string name) => Providers.Any(p => p.Name == name.ToLowerInvariant());

    /// <summary>
    /// 按名称获取 Provider 配置
    /// </summary>
    /// <param name="name">Provider 名称</param>
    /// <returns>Provider 配置；不存在时返回 null</returns>
    public ProviderConfig? GetProvider(string name) => Providers.FirstOrDefault(p => p.Name == name.ToLowerInvariant());

    /// <summary>
    /// 添加自定义 Skill，已存在时抛出异常
    /// </summary>
    /// <param name="skill">Skill 配置</param>
    public void AddCustomSkill(CustomSkillConfig skill)
    {
        ArgumentNullException.ThrowIfNull(skill);
        if (string.IsNullOrWhiteSpace(skill.Id))
            throw new ArgumentException("Skill Id 不能为空", nameof(skill));
        skill.Id = skill.Id.ToLowerInvariant();
        if (CustomSkills.Any(s => s.Id == skill.Id))
            throw new InvalidOperationException($"自定义 Skill '{skill.Id}' 已存在");
        CustomSkills.Add(skill);
        Save();
    }

    /// <summary>
    /// 更新自定义 Skill 的可编辑字段
    /// </summary>
    /// <param name="skill">包含更新后数据的 Skill 配置</param>
    public void UpdateCustomSkill(CustomSkillConfig skill)
    {
        ArgumentNullException.ThrowIfNull(skill);
        var existing = CustomSkills.FirstOrDefault(s => s.Id == skill.Id.ToLowerInvariant());
        if (existing == null)
            throw new InvalidOperationException($"自定义 Skill '{skill.Id}' 不存在");
        existing.Name = skill.Name;
        existing.Description = skill.Description;
        existing.Category = skill.Category;
        existing.PromptTemplate = skill.PromptTemplate;
        existing.Examples = skill.Examples;
        Save();
    }

    /// <summary>
    /// 删除指定标识的自定义 Skill
    /// </summary>
    /// <param name="id">Skill 标识</param>
    public void RemoveCustomSkill(string id)
    {
        var removed = CustomSkills.RemoveAll(s => s.Id == id.ToLowerInvariant());
        if (removed > 0) Save();
    }

    /// <summary>
    /// 设置自定义 Skill 的启用状态
    /// </summary>
    /// <param name="id">Skill 标识</param>
    /// <param name="enabled">是否启用</param>
    public void SetCustomSkillEnabled(string id, bool enabled)
    {
        var skill = CustomSkills.FirstOrDefault(s => s.Id == id.ToLowerInvariant());
        if (skill == null) throw new InvalidOperationException($"自定义 Skill '{id}' 不存在");
        skill.Enabled = enabled;
        Save();
    }

    /// <summary>
    /// 设置内置 Skill 的启用状态
    /// </summary>
    /// <param name="id">内置 Skill 标识</param>
    /// <param name="enabled">是否启用</param>
    public void SetBuiltinSkillEnabled(string id, bool enabled)
    {
        id = id.ToLowerInvariant();
        if (enabled) DisabledBuiltinSkills.Remove(id);
        else if (!DisabledBuiltinSkills.Contains(id)) DisabledBuiltinSkills.Add(id);
        Save();
    }

    /// <summary>
    /// 添加自定义规则，已存在时抛出异常
    /// </summary>
    /// <param name="rule">规则配置</param>
    public void AddCustomRule(CustomRuleConfig rule)
    {
        ArgumentNullException.ThrowIfNull(rule);
        if (string.IsNullOrWhiteSpace(rule.Id))
            throw new ArgumentException("规则 Id 不能为空", nameof(rule));
        rule.Id = rule.Id.ToLowerInvariant();
        if (CustomRules.Any(r => r.Id == rule.Id))
            throw new InvalidOperationException($"自定义规则 '{rule.Id}' 已存在");
        CustomRules.Add(rule);
        Save();
    }

    /// <summary>
    /// 更新自定义规则的可编辑字段
    /// </summary>
    /// <param name="rule">包含更新后数据的规则配置</param>
    public void UpdateCustomRule(CustomRuleConfig rule)
    {
        ArgumentNullException.ThrowIfNull(rule);
        var existing = CustomRules.FirstOrDefault(r => r.Id == rule.Id.ToLowerInvariant());
        if (existing == null) throw new InvalidOperationException($"自定义规则 '{rule.Id}' 不存在");
        existing.Name = rule.Name;
        existing.Description = rule.Description;
        existing.ActionTypePattern = rule.ActionTypePattern;
        existing.TargetPattern = rule.TargetPattern;
        existing.Action = rule.Action;
        existing.Priority = rule.Priority;
        Save();
    }

    /// <summary>
    /// 删除指定标识的自定义规则
    /// </summary>
    /// <param name="id">规则标识</param>
    public void RemoveCustomRule(string id)
    {
        var removed = CustomRules.RemoveAll(r => r.Id == id.ToLowerInvariant());
        if (removed > 0) Save();
    }

    /// <summary>
    /// 设置自定义规则的启用状态
    /// </summary>
    /// <param name="id">规则标识</param>
    /// <param name="enabled">是否启用</param>
    public void SetCustomRuleEnabled(string id, bool enabled)
    {
        var rule = CustomRules.FirstOrDefault(r => r.Id == id.ToLowerInvariant());
        if (rule == null) throw new InvalidOperationException($"自定义规则 '{id}' 不存在");
        rule.Enabled = enabled;
        Save();
    }

    /// <summary>
    /// 设置内置规则的启用状态
    /// </summary>
    /// <param name="id">内置规则标识</param>
    /// <param name="enabled">是否启用</param>
    public void SetBuiltinRuleEnabled(string id, bool enabled)
    {
        id = id.ToLowerInvariant();
        if (enabled) DisabledBuiltinRules.Remove(id);
        else if (!DisabledBuiltinRules.Contains(id)) DisabledBuiltinRules.Add(id);
        Save();
    }

    /// <summary>
    /// 添加 MCP 服务器配置，已存在时抛出异常
    /// </summary>
    /// <param name="server">MCP 服务器配置</param>
    public void AddMcpServer(McpServerConfig server)
    {
        ArgumentNullException.ThrowIfNull(server);
        if (string.IsNullOrWhiteSpace(server.Name))
            throw new ArgumentException("服务器名称不能为空", nameof(server));
        server.Name = server.Name.ToLowerInvariant();
        if (McpServers.Any(s => s.Name == server.Name))
            throw new InvalidOperationException($"MCP 服务器 '{server.Name}' 已存在");
        McpServers.Add(server);
        Save();
    }

    /// <summary>
    /// 更新 MCP 服务器的可编辑字段
    /// </summary>
    /// <param name="server">包含更新后数据的 MCP 服务器配置</param>
    public void UpdateMcpServer(McpServerConfig server)
    {
        ArgumentNullException.ThrowIfNull(server);
        var existing = McpServers.FirstOrDefault(s => s.Name == server.Name.ToLowerInvariant());
        if (existing == null) throw new InvalidOperationException($"MCP 服务器 '{server.Name}' 不存在");
        existing.Description = server.Description;
        existing.Transport = server.Transport;
        existing.Command = server.Command;
        existing.Args = server.Args;
        Save();
    }

    /// <summary>
    /// 删除指定名称的 MCP 服务器配置
    /// </summary>
    /// <param name="name">MCP 服务器名称</param>
    public void RemoveMcpServer(string name)
    {
        var removed = McpServers.RemoveAll(s => s.Name == name.ToLowerInvariant());
        if (removed > 0) Save();
    }

    /// <summary>
    /// 设置 MCP 服务器的启用状态
    /// </summary>
    /// <param name="name">MCP 服务器名称</param>
    /// <param name="enabled">是否启用</param>
    public void SetMcpServerEnabled(string name, bool enabled)
    {
        var server = McpServers.FirstOrDefault(s => s.Name == name.ToLowerInvariant());
        if (server == null) throw new InvalidOperationException($"MCP 服务器 '{name}' 不存在");
        server.Enabled = enabled;
        Save();
    }

    /// <summary>
    /// 设置内置 MCP 客户端的启用状态
    /// </summary>
    /// <param name="name">内置 MCP 客户端名称</param>
    /// <param name="enabled">是否启用</param>
    public void SetBuiltinMcpClientEnabled(string name, bool enabled)
    {
        name = name.ToLowerInvariant();
        if (enabled) DisabledBuiltinMcpClients.Remove(name);
        else if (!DisabledBuiltinMcpClients.Contains(name)) DisabledBuiltinMcpClients.Add(name);
        Save();
    }

    /// <summary>
    /// 为指定 Provider 添加自定义模型
    /// </summary>
    /// <param name="providerName">Provider 名称</param>
    /// <param name="modelName">模型名称</param>
    public void AddCustomModel(string providerName, string modelName)
    {
        var provider = GetProvider(providerName);
        if (provider == null) throw new InvalidOperationException($"Provider '{providerName}' 不存在");
        modelName = modelName.Trim();
        if (string.IsNullOrWhiteSpace(modelName))
            throw new ArgumentException("模型名称不能为空", nameof(modelName));
        if (!provider.CustomModels.Contains(modelName))
        {
            provider.CustomModels.Add(modelName);
            Save();
        }
    }

    /// <summary>
    /// 重命名指定 Provider 的自定义模型，同步更新当前选中模型
    /// </summary>
    /// <param name="providerName">Provider 名称</param>
    /// <param name="oldModelName">原模型名称</param>
    /// <param name="newModelName">新模型名称</param>
    public void UpdateCustomModel(string providerName, string oldModelName, string newModelName)
    {
        var provider = GetProvider(providerName);
        if (provider == null) throw new InvalidOperationException($"Provider '{providerName}' 不存在");
        var index = provider.CustomModels.IndexOf(oldModelName);
        if (index >= 0)
        {
            provider.CustomModels[index] = newModelName.Trim();
            if (SelectedModel == $"{provider.Name}:{oldModelName}")
                _config.SelectedModel = $"{provider.Name}:{newModelName.Trim()}";
            Save();
        }
    }

    /// <summary>
    /// 删除指定 Provider 的自定义模型，若其被选中则同时清除选中模型
    /// </summary>
    /// <param name="providerName">Provider 名称</param>
    /// <param name="modelName">模型名称</param>
    public void RemoveCustomModel(string providerName, string modelName)
    {
        var provider = GetProvider(providerName);
        if (provider == null) throw new InvalidOperationException($"Provider '{providerName}' 不存在");
        if (provider.CustomModels.Remove(modelName))
        {
            if (SelectedModel == $"{provider.Name}:{modelName}")
                _config.SelectedModel = null;
            Save();
        }
    }

    /// <summary>
    /// 获取指定 Provider 的全部模型（内置预设与用户自定义模型合并）
    /// </summary>
    /// <param name="providerName">Provider 名称</param>
    /// <returns>完整模型列表；Provider 不存在时返回空列表</returns>
    public List<string> GetAllModels(string providerName)
    {
        var provider = GetProvider(providerName);
        if (provider == null) return new List<string>();
        var models = _providerService is not null
            ? _providerService.GetModels(providerName)
            : ProviderHelper.GetModels(providerName, new ProviderCache());
        var allModels = new List<string>(models);
        foreach (var custom in provider.CustomModels)
        {
            if (!allModels.Contains(custom))
                allModels.Add(custom);
        }
        return allModels;
    }

    /// <summary>
    /// 根据当前选中的模型创建聊天客户端
    /// </summary>
    /// <returns>配置好的 IChatClient 实例</returns>
    /// <exception cref="AgentConfigException">未选中模型、模型格式错误或 Provider 不存在时抛出</exception>
    public IChatClient CreateChatClient()
    {
        if (string.IsNullOrEmpty(SelectedModel))
            throw new AgentConfigException("请先选择模型");

        var parts = SelectedModel.Split(':', 2);
        if (parts.Length != 2)
            throw new AgentConfigException($"模型格式错误: {SelectedModel}");

        var providerName = parts[0].ToLowerInvariant();
        var modelName = parts[1];

        var provider = GetProvider(providerName);
        if (provider == null)
            throw new AgentConfigException($"Provider '{providerName}' 不存在");

        var timeoutSeconds = provider.NetworkTimeoutSeconds ?? 60;
        var clientOptions = new OpenAI.OpenAIClientOptions
        {
            NetworkTimeout = TimeSpan.FromSeconds(timeoutSeconds),
            // 禁用 SDK 内置重试（默认 ClientRetryPolicy.Default 会再重试 3 次），
            // 由 LuBan.AIAgent 的 ResilientChatClient 统一重试，避免次数相乘与不可见重试
            RetryPolicy = new System.ClientModel.Primitives.ClientRetryPolicy(0)
        };
        if (!string.IsNullOrEmpty(provider.BaseUrl))
            clientOptions.Endpoint = new Uri(provider.BaseUrl);

        var credential = new System.ClientModel.ApiKeyCredential(provider.ApiKey);
        var openAIClient = new OpenAI.OpenAIClient(credential, clientOptions);
        return openAIClient.GetChatClient(modelName).AsIChatClient();
    }

    /// <summary>
    /// 获取配置文件路径。userId 为空时返回历史单用户路径（向后兼容 CommandBase 轻量路径）；
    /// 非空时返回该用户的独立配置文件路径，并在首次访问时从历史单用户配置迁移。
    /// </summary>
    /// <param name="userId">用户标识；为空时用历史路径。</param>
    public static string GetDefaultConfigPath(string? userId = null)
    {
        if (string.IsNullOrWhiteSpace(userId))
            return AgentHome.ConfigFile;

        var target = Path.Combine(AgentHome.UsersDirectory, userId, "config.json");
        MigrateLegacyConfig(AgentHome.Root, target);
        return target;
    }

    /// <summary>旧单用户配置存在且用户配置不存在时，复制一份作为初始配置。</summary>
    private static void MigrateLegacyConfig(string root, string target)
    {
        try
        {
            var legacy = Path.Combine(root, "config.json");
            if (File.Exists(target) || !File.Exists(legacy)) return;
            var dir = Path.GetDirectoryName(target);
            if (!string.IsNullOrEmpty(dir) && !Directory.Exists(dir))
                Directory.CreateDirectory(dir);
            File.Copy(legacy, target);
        }
        catch (Exception ex)
        {
            Logger.Warn($"迁移旧配置失败: {ex.Message}");
        }
    }

    #region IConnectorConfigWriter（工作区连接器声明落盘）

    /// <inheritdoc />
    /// <remarks>
    /// <para>
    /// 落点：工作区 <c>.luban-agent/connectors/&lt;name&gt;.json</c>（与框架
    /// <c>ConnectorRegistry.LoadFromWorkspace</c> 的约定一致）。产品侧实现本抽象以便统一
    /// 「写入 → 缓存失效 → 通知」链路；凭据门禁复用框架 <c>ConnectorSettingsSecurityValidator</c>。
    /// </para>
    /// <para>
    /// 本方法<b>不</b>改动用户 <c>config.json</c>（连接器声明的运行期来源是该工作区文件）。
    /// </para>
    /// </remarks>
    public async Task<ToolResult<string>> WriteAsync(
        ConnectorWorkspaceEntry entry,
        bool overwrite,
        string workspaceRoot,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(entry);

        if (string.IsNullOrWhiteSpace(workspaceRoot))
            return ToolResult.Fail<string>("工作区根目录不能为空。");

        var name = entry.ResolveName(string.Empty);
        if (string.IsNullOrWhiteSpace(name))
            return ToolResult.Fail<string>("连接器名称不能为空。");

        if (!IsValidConnectorFileName(name))
            return ToolResult.Fail<string>("连接器名称不能包含路径分隔符或非法文件名字符。");

        var securityError = ConnectorSettingsSecurityValidator.Validate(entry.Settings);
        if (securityError is not null)
            return ToolResult.Fail<string>(securityError);

        var file = ConnectorConfigFilePath(workspaceRoot, name);
        if (File.Exists(file) && !overwrite)
            return ToolResult.Fail<string>($"连接器 '{name}' 已存在，需设置 overwrite=true 覆盖。");

        try
        {
            var directory = Path.GetDirectoryName(file);
            if (!string.IsNullOrEmpty(directory) && !Directory.Exists(directory))
                Directory.CreateDirectory(directory);

            var normalized = new ConnectorWorkspaceEntry
            {
                Name = name,
                Provider = string.IsNullOrWhiteSpace(entry.Provider) ? null : entry.Provider!.Trim(),
                Settings = entry.Settings is null || entry.Settings.Count == 0
                    ? null
                    : new Dictionary<string, string?>(entry.Settings, StringComparer.OrdinalIgnoreCase),
                Enabled = entry.Enabled
            };

            var json = JsonSerializer.Serialize(
                normalized,
                ConfigJsonOptions.Pretty.GetTypeInfo(typeof(ConnectorWorkspaceEntry)));

            await File.WriteAllTextAsync(file, json, cancellationToken).ConfigureAwait(false);

            return ToolResult.Ok(file, $"连接器 '{name}' 配置已写入 {file}");
        }
        catch (Exception ex)
        {
            return ToolResult.Fail<string>($"写入连接器配置失败: {ex.Message}");
        }
    }

    /// <inheritdoc />
    public Task<ToolResult<string>> DeleteAsync(
        string name,
        string workspaceRoot,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(name))
            return Task.FromResult(ToolResult.Fail<string>("连接器名称不能为空。"));

        if (string.IsNullOrWhiteSpace(workspaceRoot))
            return Task.FromResult(ToolResult.Fail<string>("工作区根目录不能为空。"));

        var trimmed = name.Trim();
        if (!IsValidConnectorFileName(trimmed))
            return Task.FromResult(ToolResult.Fail<string>("连接器名称不能包含路径分隔符或非法文件名字符。"));

        var file = ConnectorConfigFilePath(workspaceRoot, trimmed);
        if (!File.Exists(file))
            return Task.FromResult(ToolResult.Fail<string>($"连接器 '{trimmed}' 配置文件不存在。"));

        try
        {
            File.Delete(file);
            return Task.FromResult(ToolResult.Ok(file, $"连接器 '{trimmed}' 已删除。"));
        }
        catch (Exception ex)
        {
            return Task.FromResult(ToolResult.Fail<string>($"删除连接器失败: {ex.Message}"));
        }
    }

    private static string ConnectorConfigFilePath(string workspaceRoot, string name)
        => Path.Combine(workspaceRoot, ".luban-agent", "connectors", $"{name}.json");

    private static bool IsValidConnectorFileName(string name)
        => name.IndexOfAny(Path.GetInvalidFileNameChars()) < 0
           && !name.Contains("..", StringComparison.Ordinal);

    #endregion
}
