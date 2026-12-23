/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：AgentConfigJson
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/23
*描述：智能体全局配置（LuBanAgent 配置节）的 JSON 归一化、深合并、校验与配置节还原。
*
*****************************************************************************/

#nullable enable

using System.Text.Encodings.Web;

namespace LubanAgentWebHost.Services;

/// <summary>
/// 智能体全局配置节的 JSON 纯函数工具：归一化 / 深合并 / 校验 / 从配置节还原。
/// </summary>
/// <remarks>
/// <para>
/// 「节内 JSON」指 <c>LuBanAgent</c> 配置节自身的对象，不含外层 <c>LuBanAgent</c> 包装，
/// 例如 <c>{"DefaultModel":"deepseek:v4.1flash","Session":{"IdleUnloadMinutes":30}}</c>。
/// </para>
/// <para>
/// 外部写入的文本容忍两种形态：带外层 <c>LuBanAgent</c> 包装的整段，或裸节对象；
/// 归一化后一律只保留裸节，保证库内格式单一。
/// </para>
/// <para>纯静态、不触碰数据库与宿主状态，只依赖 <see cref="JsonNode"/> 与配置抽象。</para>
/// </remarks>
public static class AgentConfigJson
{
    /// <summary>
    /// 配置节名称（外层包装键名）。
    /// </summary>
    private const string SectionName = "LuBanAgent";

    /// <summary>
    /// 输出 JSON 的序列化选项：紧凑（<c>WriteIndented = false</c>）且关闭中文转义。
    /// </summary>
    /// <remarks>
    /// 默认编码器会把中文转成 <c>\uXXXX</c>，虽语法合法、回读等价，但落库值与前端「高级配置」文本域里
    /// 全是转义串，人工编辑一次即永久固化；此处与仓库既有序列化口径统一用
    /// <see cref="JavaScriptEncoder.UnsafeRelaxedJsonEscaping"/>。选项不可变且与用户无关，进程级缓存。
    /// </remarks>
    private static readonly JsonSerializerOptions CompactOptions = new()
    {
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping
    };

    /// <summary>
    /// 归一化：把外部文本统一成裸节 JSON。
    /// </summary>
    /// <param name="raw">原始文本；容忍 <c>{"LuBanAgent":{...}}</c> 包装与裸节 <c>{...}</c> 两种写法。</param>
    /// <returns>
    /// 裸节 JSON（紧凑格式）；入参为 <c>null</c>/空白、不是合法 JSON、根不是对象时返回 <c>null</c>。
    /// </returns>
    public static string? Normalize(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return null;

        try
        {
            if (JsonNode.Parse(raw) is not JsonObject root) return null;

            // 外层键只有 LuBanAgent 一个且值是对象时脱掉包装，否则按裸节处理
            return Unwrap(root).ToJsonString(CompactOptions);
        }
        catch (Exception ex) when (ex is JsonException or ArgumentException)
        {
            // JSON 语法错误，或同名键重复导致对象无法构建
            return null;
        }
    }

    /// <summary>
    /// 深合并两份节内 JSON：<paramref name="overrideJson"/> 优先。
    /// </summary>
    /// <param name="baselineJson">基线节内 JSON；<c>null</c>/空白视为空对象。</param>
    /// <param name="overrideJson">覆盖节内 JSON；<c>null</c>/空白视为空对象。</param>
    /// <returns>合并后的紧凑 JSON。</returns>
    /// <exception cref="JsonException">
    /// 任一入参不是合法 JSON，或任一根不是 JSON 对象。
    /// </exception>
    /// <remarks>
    /// 两边同为对象时逐键递归合并；数组、标量以及键缺失或类型不同时整体以覆盖侧为准（数组不逐项合并）。
    /// 覆盖侧显式写 <c>null</c> 也按覆盖处理（结果该键为 null）。
    /// 两侧的 <c>LuBanAgent</c> 外层包装都会被脱掉后再合并。
    /// </remarks>
    public static string Merge(string? baselineJson, string? overrideJson)
    {
        var baseline = ParseSectionObject(baselineJson, nameof(baselineJson));
        var overrides = ParseSectionObject(overrideJson, nameof(overrideJson));

        return MergeObjects(baseline, overrides).ToJsonString(CompactOptions);
    }

    /// <summary>
    /// 校验节内 JSON 是否可用于运行期。
    /// </summary>
    /// <param name="sectionJson">节内 JSON；容忍外层 <c>LuBanAgent</c> 包装。</param>
    /// <returns>合法返回 <c>null</c>，否则返回中文原因。</returns>
    /// <remarks>
    /// <para><c>Models</c> 为数组，每项是一个 <c>provider:model</c> 组合；同一 Provider 可配置多个模型，
    /// 但 <c>ApiKey</c> / <c>BaseUrl</c> 必须一致（运行期每个 Provider 只建一个客户端）。
    /// 该键**可省略**：本产品 WebHost 的模型清单在用户级 <c>provider.list</c>，配置节里通常不携带 Models；
    /// 省略时只校验 <c>DefaultModel</c> 的 <c>provider:model</c> 格式，不做归属校验。</para>
    /// <para><c>Provider</c> 不限于内置名单：内置项可省略 <c>BaseUrl</c>（有内置端点），名单外项
    /// （自建网关、代理、未收录的厂商）只要显式配了合法 <c>BaseUrl</c> 即视为自定义 Provider 放行。</para>
    /// <para><c>DefaultModel</c> 可省略；一旦配置，则必须是合法 <c>provider:model</c> 格式，
    /// 且在 <c>Models</c> 非空时必须能在其中找到对应项。</para>
    /// </remarks>
    public static string? Validate(string? sectionJson)
    {
        if (string.IsNullOrWhiteSpace(sectionJson)) return "缺少智能体配置";

        try
        {
            if (JsonNode.Parse(sectionJson) is not JsonObject root) return "智能体配置的根必须是 JSON 对象";

            return ValidateSection(Unwrap(root));
        }
        catch (Exception ex) when (ex is JsonException or ArgumentException)
        {
            return $"智能体配置不是合法 JSON：{ex.Message}";
        }
    }

    /// <summary>
    /// 把配置节按展平键值还原成节内 JSON。
    /// </summary>
    /// <param name="section">配置节，例如 <c>configuration.GetSection("LuBanAgent")</c>。</param>
    /// <returns>节内 JSON（紧凑格式）；节内无键时返回 <c>{}</c>。</returns>
    /// <exception cref="ArgumentNullException"><paramref name="section"/> 为 null。</exception>
    /// <remarks>
    /// <para>
    /// 配置系统只有「展平成 <c>键:子键</c>」一种视图，没有现成的反向 <c>ToJson</c>；
    /// 直接序列化 <see cref="IConfigurationSection"/> 得到的是它自身的属性而非配置键，故在此手工重组。
    /// </para>
    /// <para>
    /// 值一律按字符串保留（配置系统不携带类型信息）；子键全为非负连续整数时还原为数组
    /// （<c>X:0</c>、<c>X:1</c> → <c>"X":[...]</c>），否则还原为对象。
    /// 同一个键既是叶子又有子键时以子键为准（以父节点承载值的情况在配置里无意义）。
    /// 值为 <c>null</c> 的中间节点会被跳过，值为空串的叶子保留。
    /// </para>
    /// </remarks>
    public static string FromConfiguration(IConfigurationSection section)
    {
        ArgumentNullException.ThrowIfNull(section);

        var delimiter = ConfigurationPath.KeyDelimiter;
        var prefix = string.IsNullOrEmpty(section.Path) ? string.Empty : section.Path + delimiter;
        var root = new ConfigNode();

        foreach (var entry in section.AsEnumerable())
        {
            if (entry.Value is null) continue;

            var key = entry.Key;
            if (prefix.Length > 0 && !key.StartsWith(prefix, StringComparison.Ordinal)) continue;

            var relative = key[prefix.Length..];
            if (relative.Length == 0) continue;

            var node = root;
            foreach (var segment in relative.Split(delimiter))
            {
                if (segment.Length == 0) continue;

                if (!node.Children.TryGetValue(segment, out var child))
                {
                    child = new ConfigNode();
                    node.Children[segment] = child;
                }

                node = child;
            }

            node.Value = entry.Value;
        }

        return (ToJson(root) ?? new JsonObject()).ToJsonString(CompactOptions);
    }

    /// <summary>
    /// 脱掉 <c>LuBanAgent</c> 外层包装：外层键只有一个且值是对象时取其值，否则原样返回。
    /// </summary>
    private static JsonObject Unwrap(JsonObject root)
    {
        if (root.Count == 1
            && root.TryGetPropertyValue(SectionName, out var wrapped)
            && wrapped is JsonObject section)
        {
            return section;
        }

        return root;
    }

    /// <summary>
    /// 解析一份节内 JSON 并脱掉可能的外层包装，得到可安全读取的对象。
    /// </summary>
    private static JsonObject ParseSectionObject(string? json, string paramName)
    {
        if (string.IsNullOrWhiteSpace(json)) return new JsonObject();

        JsonNode? node;
        try
        {
            node = JsonNode.Parse(json);
        }
        catch (Exception ex) when (ex is JsonException or ArgumentException)
        {
            // 语法错误与同名键重复都视为非法输入，统一按 JsonException 抛出
            throw new JsonException($"{paramName} 不是合法 JSON：{ex.Message}", ex);
        }

        if (node is not JsonObject root) throw new JsonException($"{paramName} 的根必须是 JSON 对象");

        try
        {
            // 脱包装后克隆一份：合并过程中要把节点挂到新对象上，不能与解析结果共享实例
            return (JsonObject)Unwrap(root).DeepClone()!;
        }
        catch (ArgumentException ex)
        {
            // 同名键重复的对象要到读取键集合时才报错
            throw new JsonException($"{paramName} 不是合法 JSON：{ex.Message}", ex);
        }
    }

    /// <summary>
    /// 递归深合并两个对象：同为对象则逐键递归，否则以覆盖侧整体替换。
    /// </summary>
    private static JsonObject MergeObjects(JsonObject baseline, JsonObject overrides)
    {
        var result = new JsonObject();

        foreach (var (key, value) in baseline)
        {
            result[key] = value?.DeepClone();
        }

        foreach (var (key, value) in overrides)
        {
            if (result.TryGetPropertyValue(key, out var existing)
                && existing is JsonObject existingObject
                && value is JsonObject overrideObject)
            {
                result[key] = MergeObjects(existingObject, overrideObject);
            }
            else
            {
                result[key] = value?.DeepClone();
            }
        }

        return result;
    }

    /// <summary>
    /// 对一个已脱包装的节对象执行完整性校验。
    /// </summary>
    private static string? ValidateSection(JsonObject root)
    {
        var entries = new List<ModelEntry>();

        // Models 是框架侧（AddLuBanAgentOpenAI 读 LuBanAgent:Models）的可选项。本产品 WebHost 的模型清单
        // 存在用户级 provider.list（ConfigManager.CreateChatClient），配置节里通常没有这个键，
        // 因此缺省不视为错误；配了就照下面的规则校验。
        var modelsNode = root["Models"];
        if (modelsNode is not null && modelsNode is not JsonArray) return "Models 必须是数组";

        var models = modelsNode as JsonArray ?? new JsonArray();

        for (var i = 0; i < models.Count; i++)
        {
            var label = $"Models[{i}]";
            if (models[i] is not JsonObject item) return $"{label} 不是 JSON 对象";

            var provider = ReadString(item["Provider"])?.Trim();
            if (string.IsNullOrWhiteSpace(provider)) return $"缺少 {label}.Provider";

            // 内置 Provider 有内置端点，可省略 BaseUrl；名单外 Provider（自建网关/代理）必须显式给出，
            // 否则运行期会静默落到某个默认端点，保存期是唯一能提前拦住的地方
            var baseUrl = ReadString(item["BaseUrl"])?.Trim();
            var isBuiltInProvider = ProviderDefaults.ProviderIds
                .Any(p => string.Equals(p, provider, StringComparison.OrdinalIgnoreCase));
            if (!isBuiltInProvider && string.IsNullOrWhiteSpace(baseUrl))
            {
                return $"{label}.Provider '{provider}' 是自定义 Provider，必须显式配置 BaseUrl" +
                       $"（内置可用：{string.Join(", ", ProviderDefaults.ProviderIds)}）";
            }

            var model = ReadString(item["Model"])?.Trim();
            if (string.IsNullOrWhiteSpace(model)) return $"缺少 {label}.Model";

            var apiKey = ReadString(item["ApiKey"])?.Trim();
            if (string.IsNullOrWhiteSpace(apiKey)) return $"缺少 {label}.ApiKey";

            // 非法 BaseUrl 要到真正发请求时才抛，保存期是唯一能提前拦住的地方
            if (!IsValidBaseUrl(baseUrl)) return $"{label}.BaseUrl 不是合法的 http(s) 地址";

            entries.Add(new ModelEntry(provider, model, apiKey, baseUrl));
        }

        // 同一 Provider 允许多个模型，但凭据/端点必须一致，否则无法只建一个客户端
        foreach (var group in entries.GroupBy(e => e.Provider, StringComparer.OrdinalIgnoreCase))
        {
            var first = group.First();
            foreach (var other in group.Skip(1))
            {
                if (!SameCredentials(first, other))
                    return $"Models 中 Provider '{first.Provider}' 出现多条但 ApiKey/BaseUrl 不一致";
            }
        }

        // DefaultModel 可省略；给定时必须是 provider:model 且能在 Models 中找到
        var defaultModel = ReadString(root["DefaultModel"])?.Trim();
        if (string.IsNullOrEmpty(defaultModel)) return null;

        var separation = defaultModel.IndexOf(':');
        if (separation <= 0 || separation >= defaultModel.Length - 1)
            return $"DefaultModel '{defaultModel}' 格式应为 provider:model";

        var dmProvider = defaultModel[..separation];
        var dmModel = defaultModel[(separation + 1)..];
        if (entries.Count > 0
            && !entries.Any(e => string.Equals(e.Provider, dmProvider, StringComparison.OrdinalIgnoreCase)
                                 && string.Equals(e.Model, dmModel, StringComparison.Ordinal)))
        {
            return $"DefaultModel '{defaultModel}' 未在 Models 数组中找到对应项";
        }

        return null;
    }

    /// <summary>
    /// 读取 JSON 节点的字符串值；节点缺失、为 null 或不是字符串时返回 null。
    /// </summary>
    private static string? ReadString(JsonNode? node)
        => node is JsonValue value && value.TryGetValue<string>(out var text) ? text : null;

    /// <summary>
    /// BaseUrl 合法性：留空视为合法（是否有内置端点由调用方判定），否则必须是绝对的 http(s) 地址。
    /// </summary>
    private static bool IsValidBaseUrl(string? baseUrl)
    {
        if (string.IsNullOrWhiteSpace(baseUrl)) return true;

        return Uri.TryCreate(baseUrl, UriKind.Absolute, out var uri)
               && (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);
    }

    /// <summary>
    /// 两条模型配置是否指向同一份凭据：ApiKey 相同且生效端点相同（省略 BaseUrl 时取内置端点）。
    /// </summary>
    private static bool SameCredentials(ModelEntry a, ModelEntry b)
        => string.Equals(a.ApiKey, b.ApiKey, StringComparison.Ordinal)
           && string.Equals(
               NormalizeUrl(EffectiveBaseUrl(a)),
               NormalizeUrl(EffectiveBaseUrl(b)),
               StringComparison.OrdinalIgnoreCase);

    /// <summary>
    /// 生效端点：显式 BaseUrl 优先，否则回退该 Provider 的内置端点。
    /// </summary>
    private static string? EffectiveBaseUrl(ModelEntry entry)
        => string.IsNullOrWhiteSpace(entry.BaseUrl)
            ? ProviderDefaults.GetDefaultBaseUrl(entry.Provider)
            : entry.BaseUrl;

    /// <summary>
    /// 端点比较用的归一化：去空白并去掉尾部的分隔斜杠。
    /// </summary>
    private static string NormalizeUrl(string? url) => url?.Trim().TrimEnd('/') ?? string.Empty;

    /// <summary>
    /// 把配置节重组树转成 JSON：子键为连续整数下标时转数组，否则转对象。
    /// </summary>
    private static JsonNode? ToJson(ConfigNode node)
    {
        if (node.Children.Count == 0)
        {
            if (node.Value is null) return null;

            return JsonValue.Create(node.Value);
        }

        if (TryBuildArray(node, out var array)) return array;

        var obj = new JsonObject();
        foreach (var (key, child) in node.Children)
        {
            obj[key] = ToJson(child);
        }

        return obj;
    }

    /// <summary>
    /// 子键恰好是 0..n-1 的连续整数下标时，按序组装成 JSON 数组。
    /// </summary>
    private static bool TryBuildArray(ConfigNode node, out JsonArray array)
    {
        array = new JsonArray();

        var count = node.Children.Count;
        if (count == 0) return false;

        var ordered = new ConfigNode?[count];
        foreach (var (key, child) in node.Children)
        {
            if (!int.TryParse(key, NumberStyles.None, CultureInfo.InvariantCulture, out var index)) return false;
            if (index < 0 || index >= count) return false;
            if (ordered[index] is not null) return false;

            ordered[index] = child;
        }

        foreach (var child in ordered)
        {
            array.Add(ToJson(child!));
        }

        return true;
    }

    /// <summary>
    /// 配置节展平树的重组节点：子键字典与叶子值。
    /// </summary>
    private sealed class ConfigNode
    {
        /// <summary>子节点（按插入顺序保留配置键原有顺序）。</summary>
        public Dictionary<string, ConfigNode> Children { get; } = new(StringComparer.Ordinal);

        /// <summary>叶子值；中间节点为 null。</summary>
        public string? Value { get; set; }
    }

    /// <summary>
    /// 校验时用到的单条模型配置（字段已 Trim）。
    /// </summary>
    private readonly record struct ModelEntry(string Provider, string? Model, string? ApiKey, string? BaseUrl);
}
