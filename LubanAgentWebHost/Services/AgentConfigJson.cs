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

        // 预算/压缩/会话等数值项：类型不对会在绑定配置时抛异常导致宿主起不来，
        // 越界则会被运行期静默钳制（用户以为生效了其实没生效），保存期统一拦住。
        var rangeError = ValidateNumericSections(root);
        if (rangeError is not null) return rangeError;

        var optionError = ValidateEnumOptions(root);
        if (optionError is not null) return optionError;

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
    /// TokenBudget 节的数值项范围表：下界与运行期钳制口径一致
    /// （如 <c>ToolResultMaxTokens</c> 运行期取 <c>Math.Max(200, …)</c>、<c>ToolResultKeepRecent</c> 取 <c>Math.Max(1, …)</c>），
    /// 上界取 <see cref="int"/> 上限，避免保存一个绑定即溢出或会被静默钳制的值。
    /// </summary>
    private static readonly (string Key, long Min, long Max)[] TokenBudgetRanges =
    [
        ("DefaultContextTier", 0, int.MaxValue),
        ("ToolResultMaxTokens", 200, int.MaxValue),
        ("ToolResultSpillThresholdTokens", 0, int.MaxValue),
        ("ToolResultSpillHeadChars", 0, int.MaxValue),
        ("ToolResultSpillTailChars", 0, int.MaxValue),
        ("ToolResultCurrentTurnMaxTokens", 0, int.MaxValue),
        ("ToolResultCurrentTurnPercent", 0, 100),
        ("ToolResultCurrentTurnMinTokens", 0, int.MaxValue),
        ("ToolResultCurrentTurnCeilingTokens", 0, int.MaxValue),
        ("ToolResultCurrentTurnTargetPercent", 1, 100),
        ("ToolResultHeadChars", 0, int.MaxValue),
        ("ToolResultTailChars", 0, int.MaxValue),
        ("ToolResultTriggerTokens", 0, int.MaxValue),
        ("ToolResultTriggerPercent", 0, 100),
        ("ToolResultClearAtLeastTokens", 0, int.MaxValue),
        ("ToolResultUnknownBudgetWindowTokens", 0, int.MaxValue),
        ("ToolResultTrimMinReleasePercent", 0, 100),
        ("ToolResultKeepRecent", 1, int.MaxValue),
        ("ToolResultKeepCurrentTurn", 0, int.MaxValue),
        ("ToolResultKeepSmallTokens", 0, int.MaxValue),
        ("ToolArgumentKeepChars", 0, int.MaxValue),
        ("ToolArgumentMinSaveTokens", 0, int.MaxValue),
        ("AutoNameMaxChars", 1, int.MaxValue),
        ("RunMaxRequests", 1, int.MaxValue),
        ("RunMaxInputTokens", 1, int.MaxValue),
        ("RunSoftThresholdPercent", 1, 100),
        ("RunMaxAutoContinues", 0, 100),
        ("RunMaxTotalInputTokens", 1, int.MaxValue),
        ("RunHardLimitMultiplier", 1, int.MaxValue),
        ("StageCheckpointToolCalls", 1, int.MaxValue),
        ("StageCheckpointRepeatToolCalls", 1, int.MaxValue),
        ("StageCheckpointMaxReminders", 0, 20),
        ("NoEvidenceConvergeCalls", 1, int.MaxValue),
    ];

    /// <summary>
    /// TokenBudget 节的布尔开关键：绑定器只认 true/false（大小写不敏感），其余文本会让宿主启动失败。
    /// 与 <c>TokenBudgetOptions</c> 的布尔属性一一对应，新增布尔项必须同步补进本表。
    /// </summary>
    private static readonly string[] TokenBudgetBoolKeys =
    [
        "Enabled",
        "AuditEnabled",
        "RecallRelocationEnabled",
        "ToolResultBudgetEnabled",
        "ToolResultSpillEnabled",
        "ReadDedupEnabled",
        "ToolArgumentBudgetEnabled",
        "AutoNameAfterFirstToken",
        "RunLimitEnabled",
        "RunSoftBudgetEnabled",
        "RunAutoContinueEnabled",
        "RunSoftCheckpointEnabled",
        "RunHardLimitEnabled",
        "GrepGuardEnabled",
        "ToolResultTrimOldestFirst",
        "StageCheckpointEnabled",
        "NoEvidenceConvergeEnabled",
    ];

    /// <summary>其他配置节的数值项范围表（会话 / 压缩 / 重试 / 编排）。</summary>
    private static readonly (string Section, string Key, long Min, long Max)[] OtherNumericRanges =
    [
        ("Session", "IdleUnloadMinutes", 0, int.MaxValue),
        ("Session", "CompactTargetMessages", 1, int.MaxValue),
        ("Session", "CompactThreshold", 1, int.MaxValue),
        ("Compaction", "BufferPercent", 1, 90),
        ("Compaction", "MinBufferTokens", 0, int.MaxValue),
        ("Compaction", "KeepTokens", 0, int.MaxValue),
        ("Compaction", "KeepMessages", 1, int.MaxValue),
        ("Compaction", "SummarizePercent", 10, 100),
        ("Compaction", "SummarizeMaxTokens", 0, int.MaxValue),
        ("ApiRetry", "MaxAttempts", 1, 100),
        ("ApiRetry", "BaseDelayMs", 0, int.MaxValue),
        ("ApiRetry", "MaxDelayMs", 0, int.MaxValue),
        ("Orchestration", "MaxNodes", 1, 10_000),
        ("Orchestration", "MaxParallelism", 0, 10_000),
        // 0 = 禁用重规划（只执行一次）/ 不限节点超时 / 不限反思超时；负值在运行期等价于 0（无实际语义），统一不接受
        ("Orchestration", "MaxReplanAttempts", 0, int.MaxValue),
        ("Orchestration", "DefaultNodeTimeoutSeconds", 0, int.MaxValue),
        ("Orchestration", "ReflectionTimeoutSeconds", 0, int.MaxValue),
    ];

    /// <summary>可发出的思考强度枚举名（与 <c>SessionGenerationSettings</c> 的 Sendable 集合一致）。</summary>
    private static readonly string[] EffortNames = ["None", "Low", "Medium", "High", "ExtraHigh"];

    /// <summary>工具组预设名（与 <c>ToolPresets</c> 一致）。</summary>
    private static readonly string[] ToolPresetNames = ["full", "balanced", "coding", "office", "minimal"];

    /// <summary>辅助任务后端策略名（与 <c>AuxBackendKind</c> 及前端下拉一致），大小写不敏感。</summary>
    private static readonly string[] AuxBackendNames = ["auto", "llm", "local"];

    /// <summary>
    /// 校验数值项：接受 JSON 数字或数字字符串（配置系统投影出的值一律是字符串），缺省/null 跳过；
    /// 类型不对或越界时返回中文原因。
    /// </summary>
    private static string? ValidateNumericSections(JsonObject root)
    {
        var topError = ValidateInt(root["MaxToolLoopIterations"], "MaxToolLoopIterations", 1, int.MaxValue);
        if (topError is not null) return topError;

        if (root["TokenBudget"] is { } budgetNode)
        {
            if (budgetNode is not JsonObject budget) return "TokenBudget 必须是 JSON 对象";

            foreach (var (key, min, max) in TokenBudgetRanges)
            {
                var error = ValidateInt(budget[key], $"TokenBudget.{key}", min, max);
                if (error is not null) return error;
            }

            foreach (var key in TokenBudgetBoolKeys)
            {
                var error = ValidateBool(budget[key], $"TokenBudget.{key}");
                if (error is not null) return error;
            }
        }

        foreach (var (section, key, min, max) in OtherNumericRanges)
        {
            if (root[section] is not { } node) continue;
            if (node is not JsonObject obj) return $"{section} 必须是 JSON 对象";

            var error = ValidateInt(obj[key], $"{section}.{key}", min, max);
            if (error is not null) return error;
        }

        if (root["ApiRetry"] is JsonObject retry)
        {
            var error = ValidateDouble(retry["BackoffFactor"], "ApiRetry.BackoffFactor", 1, 60);
            if (error is not null) return error;
        }

        return null;
    }

    /// <summary>
    /// 校验枚举选项（思考强度、工具预设）：空白视为跟随/缺省，其余必须是已知取值。
    /// </summary>
    private static string? ValidateEnumOptions(JsonObject root)
    {
        if (root["TokenBudget"] is JsonObject budget)
        {
            var effort = ReadOptionText(budget["DefaultReasoningEffort"], "TokenBudget.DefaultReasoningEffort", out var effortError);
            if (effortError is not null) return effortError;
            if (!string.IsNullOrEmpty(effort) && !EffortNames.Contains(effort, StringComparer.OrdinalIgnoreCase))
            {
                return $"TokenBudget.DefaultReasoningEffort '{effort}' 不是可用的思考强度" +
                       $"（可选：留空、{string.Join(" / ", EffortNames)}）";
            }

            var preset = ReadOptionText(budget["ToolPreset"], "TokenBudget.ToolPreset", out var presetError);
            if (presetError is not null) return presetError;
            if (!string.IsNullOrEmpty(preset) && !ToolPresetNames.Contains(preset, StringComparer.OrdinalIgnoreCase))
            {
                return $"TokenBudget.ToolPreset '{preset}' 不是可用的工具预设（可选：{string.Join(" / ", ToolPresetNames)}）";
            }
        }

        if (root["Orchestration"] is JsonObject orchestration)
        {
            var planner = ReadOptionText(
                orchestration["PlannerReasoningEffort"], "Orchestration.PlannerReasoningEffort", out var plannerError);
            if (plannerError is not null) return plannerError;
            if (!string.IsNullOrEmpty(planner) && !EffortNames.Contains(planner, StringComparer.OrdinalIgnoreCase))
            {
                return $"Orchestration.PlannerReasoningEffort '{planner}' 不是可用的思考强度" +
                       $"（可选：留空、{string.Join(" / ", EffortNames)}）";
            }
        }

        // Auxiliary 的 DefaultBackend 与 Tasks.*.Backend 绑定为 AuxBackendKind 枚举，
        // 非法字符串会在宿主启动绑定配置时抛异常，保存期必须拦住
        if (root["Auxiliary"] is JsonObject auxiliary)
        {
            var backendError = ValidateAuxBackend(auxiliary["DefaultBackend"], "Auxiliary.DefaultBackend");
            if (backendError is not null) return backendError;

            if (auxiliary["Tasks"] is { } tasksNode)
            {
                if (tasksNode is not JsonObject tasks) return "Auxiliary.Tasks 必须是 JSON 对象";

                foreach (var (taskName, taskNode) in tasks)
                {
                    if (taskNode is null) continue;
                    if (taskNode is not JsonObject task) return $"Auxiliary.Tasks.{taskName} 必须是 JSON 对象";

                    var error = ValidateAuxBackend(task["Backend"], $"Auxiliary.Tasks.{taskName}.Backend");
                    if (error is not null) return error;
                }
            }
        }

        return null;
    }

    /// <summary>校验辅助后端策略枚举；留空表示跟随默认。</summary>
    private static string? ValidateAuxBackend(JsonNode? node, string path)
    {
        var backend = ReadOptionText(node, path, out var error);
        if (error is not null) return error;
        if (!string.IsNullOrEmpty(backend) && !AuxBackendNames.Contains(backend, StringComparer.OrdinalIgnoreCase))
        {
            return $"{path} '{backend}' 不是可用的辅助后端" +
                   $"（可选：留空、{string.Join(" / ", AuxBackendNames)}）";
        }

        return null;
    }

    /// <summary>读取枚举/选项文本；缺失或 null 返回 null，非字符串返回错误原因。</summary>
    private static string? ReadOptionText(JsonNode? node, string path, out string? error)
    {
        error = null;
        if (node is null) return null;

        if (node is JsonValue value && value.TryGetValue<string>(out var text)) return text.Trim();

        error = $"{path} 必须是字符串";
        return null;
    }

    /// <summary>校验整数值：支持 JSON 数字（含整数值的浮点）与数字字符串。</summary>
    private static string? ValidateInt(JsonNode? node, string path, long min, long max)
    {
        if (node is null) return null;
        if (node is not JsonValue value) return $"{path} 必须是整数";

        if (value.TryGetValue<long>(out var integer))
        {
            return integer < min || integer > max ? OutOfRange(path, integer, min, max) : null;
        }

        if (value.TryGetValue<double>(out var real))
        {
            if (!double.IsFinite(real) || Math.Truncate(real) != real) return $"{path} 必须是整数（当前 {real}）";
            return real < min || real > max ? OutOfRange(path, real, min, max) : null;
        }

        if (value.TryGetValue<string>(out var text))
        {
            var trimmed = text.Trim();
            if (trimmed.Length == 0) return $"{path} 必须是整数（当前为空）";
            if (!long.TryParse(trimmed, NumberStyles.Integer, CultureInfo.InvariantCulture, out var parsed))
                return $"{path} 必须是整数（当前 '{text}'）";
            return parsed < min || parsed > max ? OutOfRange(path, parsed, min, max) : null;
        }

        return $"{path} 必须是整数";
    }

    /// <summary>校验浮点值：支持 JSON 数字与数字字符串。</summary>
    private static string? ValidateDouble(JsonNode? node, string path, double min, double max)
    {
        if (node is null) return null;
        if (node is not JsonValue value) return $"{path} 必须是数字";

        double parsed;
        if (value.TryGetValue<double>(out var real))
        {
            parsed = real;
        }
        else if (value.TryGetValue<string>(out var text))
        {
            if (!double.TryParse(text.Trim(), NumberStyles.Float, CultureInfo.InvariantCulture, out parsed))
                return $"{path} 必须是数字（当前 '{text}'）";
        }
        else
        {
            return $"{path} 必须是数字";
        }

        if (!double.IsFinite(parsed)) return $"{path} 必须是有限数字";
        return parsed < min || parsed > max ? OutOfRange(path, parsed, min, max) : null;
    }

    /// <summary>校验布尔值：接受 JSON 布尔或 "true"/"false" 字符串（配置系统绑定口径）。</summary>
    private static string? ValidateBool(JsonNode? node, string path)
    {
        if (node is null) return null;
        if (node is not JsonValue value) return $"{path} 必须是布尔值（true/false）";

        if (value.TryGetValue<bool>(out _)) return null;

        if (value.TryGetValue<string>(out var text)
            && bool.TryParse(text.Trim(), out _))
        {
            return null;
        }

        return $"{path} 必须是布尔值（true/false，当前 {node.ToJsonString()}）";
    }

    /// <summary>越界原因文本。</summary>
    private static string OutOfRange(string path, double value, double min, double max)
        => $"{path} 超出允许范围（应在 {min}..{max} 之间，当前 {value}）";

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
