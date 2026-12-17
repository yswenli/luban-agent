/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Configuration
*文件名：CapabilityConfigReader
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：能力配置读取装饰器，三类能力改由数据表提供
*
*****************************************************************************/

namespace LubanAgentCore.Configuration;

/// <summary>
/// 能力配置装饰器。只覆盖规则、技能、MCP 三类集合，其余成员原样转发给内层读取器。
/// 供应商与选中模型必须原样转发，否则模型客户端构建不出来。
/// </summary>
public class CapabilityConfigReader : IAppConfigReader
{
    private readonly IAppConfigReader _inner;
    private readonly ICapabilityStore _store;
    private readonly string _currentUserId;
    private readonly bool _isAdmin;
    private readonly IConnectorAssetStore? _connectors;

    /// <summary>
    /// 构造装饰器。
    /// </summary>
    /// <param name="inner">内层读取器，提供供应商、模型与禁用清单。</param>
    /// <param name="store">能力存储。</param>
    /// <param name="currentUserId">当前用户 id。</param>
    /// <param name="isAdmin">当前用户是否管理员。</param>
    /// <param name="connectors">连接器资产存储；未注入时沿用内层声明。</param>
    public CapabilityConfigReader(
        IAppConfigReader inner,
        ICapabilityStore store,
        string currentUserId,
        bool isAdmin,
        IConnectorAssetStore? connectors = null)
    {
        _inner = inner;
        _store = store;
        _currentUserId = currentUserId;
        _isAdmin = isAdmin;
        _connectors = connectors;
    }

    /// <inheritdoc />
    public List<ProviderConfigData> Providers => _inner.Providers;

    /// <inheritdoc />
    public string? SelectedModel => _inner.SelectedModel;

    /// <inheritdoc />
    public List<CustomSkillConfig> CustomSkills => Map(
        _store.ListAsync(CapabilityKind.Skill, _currentUserId, _isAdmin, null).GetAwaiter().GetResult(),
        ToSkillConfig);

    /// <inheritdoc />
    public List<CustomRuleConfig> CustomRules => Map(
        _store.ListAsync(CapabilityKind.Rule, _currentUserId, _isAdmin, null, desensitize: false).GetAwaiter().GetResult(),
        ToRuleConfig);

    /// <inheritdoc />
    public List<McpServerConfig> McpServers => Map(
        _store.ListAsync(CapabilityKind.Mcp, _currentUserId, _isAdmin, null, desensitize: false).GetAwaiter().GetResult(),
        ToMcpConfig);

    /// <inheritdoc />
    /// <remarks>
    /// 以内层声明为基（兼容既有每用户 config.json 声明），合并数据库里对当前用户可见的启用连接器资产；
    /// 同名以资产行为准（覆盖 / 补齐）。
    /// </remarks>
    public List<ConnectorConfig> Connectors => MergeConnectors(
        _inner.Connectors,
        _connectors?.ListVisibleConfigs(_currentUserId) ?? []);

    private static List<ConnectorConfig> MergeConnectors(List<ConnectorConfig> inner, List<ConnectorConfig> assets)
    {
        if (assets.Count == 0)
        {
            return inner;
        }

        var merged = new List<ConnectorConfig>(inner);
        foreach (var asset in assets)
        {
            var index = merged.FindIndex(x => string.Equals(x.Name, asset.Name, StringComparison.OrdinalIgnoreCase));
            if (index >= 0)
            {
                merged[index] = asset;
            }
            else
            {
                merged.Add(asset);
            }
        }

        return merged;
    }

    /// <inheritdoc />
    public List<string> DisabledBuiltinSkills => _inner.DisabledBuiltinSkills;

    /// <inheritdoc />
    public List<string> DisabledBuiltinRules => _inner.DisabledBuiltinRules;

    /// <inheritdoc />
    public List<string> DisabledBuiltinMcpClients => _inner.DisabledBuiltinMcpClients;

    /// <summary>
    /// 只转换启用中的条目；停用条目等同于不存在。
    /// </summary>
    private static List<T> Map<T>(List<CapabilityListItem> items, Func<CapabilityListItem, T> map)
        => items.Where(x => x.Enabled).Select(map).ToList();

    private static CustomRuleConfig ToRuleConfig(CapabilityListItem item) => new()
    {
        Id = item.Id.ToString(),
        Name = item.Name,
        Description = item.Description ?? string.Empty,
        ActionTypePattern = AsString(item, "actionTypePattern") ?? "*",
        TargetPattern = AsString(item, "targetPattern") ?? "*",
        Action = AsString(item, "action") ?? string.Empty,
        Priority = AsInt(item, "priority"),
        Enabled = item.Enabled
    };

    private static CustomSkillConfig ToSkillConfig(CapabilityListItem item) => new()
    {
        Id = item.Id.ToString(),
        Name = item.Name,
        Description = item.Description ?? string.Empty,
        Category = AsString(item, "category") ?? "custom",
        PromptTemplate = AsString(item, "promptTemplate") ?? string.Empty,
        TriggerKeywords = AsStringList(item, "triggerKeywords"),
        Examples = AsStringList(item, "examples")
    };

    private static McpServerConfig ToMcpConfig(CapabilityListItem item) => new()
    {
        Name = item.Name,
        Description = item.Description ?? string.Empty,
        Transport = AsString(item, "transport") ?? string.Empty,
        Command = AsString(item, "command") ?? string.Empty,
        Url = AsString(item, "url") ?? string.Empty,
        Args = AsStringList(item, "args"),
        Headers = AsStringMap(item, "headers"),
        Environment = AsStringMap(item, "environment"),
        Enabled = item.Enabled
    };

    private static string? AsString(CapabilityListItem item, string key)
        => item.Extra.TryGetValue(key, out var v) ? v?.ToString() : null;

    private static int AsInt(CapabilityListItem item, string key)
        => int.TryParse(AsString(item, key), out var n) ? n : 0;

    private static List<string> AsStringList(CapabilityListItem item, string key)
    {
        var raw = AsString(item, key);
        if (string.IsNullOrWhiteSpace(raw))
        {
            return [];
        }

        try
        {
            return JsonSerializer.Deserialize<List<string>>(raw) ?? [];
        }
        catch (JsonException)
        {
            // 兼容逗号分隔的历史写法
            return raw.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).ToList();
        }
    }

    private static Dictionary<string, string> AsStringMap(CapabilityListItem item, string key)
    {
        var raw = AsString(item, key);
        if (string.IsNullOrWhiteSpace(raw))
        {
            return [];
        }

        try
        {
            return JsonSerializer.Deserialize<Dictionary<string, string>>(raw) ?? [];
        }
        catch (JsonException)
        {
            return [];
        }
    }
}