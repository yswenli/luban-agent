/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Auxiliary
*文件名：AuxiliaryOptions
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/22
*描述：一次性辅助模型调用的任务配置（LLM / 本地模型双后端与按任务覆盖）
*
*****************************************************************************/

namespace LubanAgentCore.Auxiliary;

/// <summary>一次辅助调用的后端策略。</summary>
public enum AuxBackendKind
{
    /// <summary>优先本地模型，本地不可用/未作答/低置信时回退 LLM。</summary>
    Auto = 0,

    /// <summary>只走 LLM（云端或本地部署的 LLM 均由模型限定名决定）。</summary>
    Llm = 1,

    /// <summary>尝试本地非 LLM 模型；是否回退 LLM 由 <see cref="AuxTaskOptions.FallbackToLlm"/> 决定。</summary>
    Local = 2
}

/// <summary>一次性辅助模型调用总配置（LuBanAgent:Auxiliary）。</summary>
public sealed class AuxiliaryOptions
{
    /// <summary>未按任务指定后端时的默认策略。</summary>
    public AuxBackendKind DefaultBackend { get; set; } = AuxBackendKind.Auto;

    /// <summary>未按任务指定超时时的默认超时（秒）。</summary>
    public int DefaultTimeoutSeconds { get; set; } = 30;

    /// <summary>按用途（<see cref="AuxUsagePurposes"/>）索引的任务配置。</summary>
    public Dictionary<string, AuxTaskOptions> Tasks { get; set; } = new(StringComparer.OrdinalIgnoreCase);
}

/// <summary>单个辅助任务的后端/模型/超时配置。</summary>
public sealed class AuxTaskOptions
{
    /// <summary>是否启用；false 时执行器直接返回 Disabled，不调用模型。</summary>
    public bool Enabled { get; set; } = true;

    /// <summary>后端策略；为空时回退 <see cref="AuxiliaryOptions.DefaultBackend"/>。</summary>
    public AuxBackendKind? Backend { get; set; }

    /// <summary>
    /// 首选 LLM 限定名（如 <c>deepseek:deepseek-chat</c> 或本地 LLM <c>ollama:qwen3:4b</c>）；
    /// 为空时使用会话/全局当前选中模型。
    /// </summary>
    public string? LlmModel { get; set; }

    /// <summary>指定 <see cref="LlmModel"/> 创建客户端失败时，是否回退到会话/全局选中模型。</summary>
    public bool AllowSessionFallback { get; set; } = true;

    /// <summary>任务超时（秒）；为空或非正时用默认超时。</summary>
    public int? TimeoutSeconds { get; set; }

    /// <summary>模型输出 Token 上限；为空时不设置。</summary>
    public int? MaxOutputTokens { get; set; }

    /// <summary>采样温度；为空时不设置（沿用供应商默认）。</summary>
    public double? Temperature { get; set; }

    /// <summary>是否关闭思考（Reasoning=None）；默认 true。</summary>
    public bool DisableReasoning { get; set; } = true;

    /// <summary>限定本地非 LLM 模型标识；为空时选用第一个支持该用途的可用本地模型。</summary>
    public string? LocalModelId { get; set; }

    /// <summary>本地模型结果被采用所需的最低置信度（0~1）。</summary>
    public double MinLocalConfidence { get; set; } = 0.75;

    /// <summary><see cref="AuxBackendKind.Local"/> 模式下本地模型失败或低置信时是否回退 LLM。</summary>
    public bool FallbackToLlm { get; set; } = true;
}

/// <summary>辅助配置加载：绑定 LuBanAgent:Auxiliary，并兼容旧配置键。</summary>
public static class AuxiliaryOptionsLoader
{
    /// <summary>
    /// 从配置加载辅助调用选项。
    /// </summary>
    /// <param name="configuration">应用配置。</param>
    /// <returns>合并旧配置别名后的选项。</returns>
    public static AuxiliaryOptions Load(IConfiguration configuration)
    {
        ArgumentNullException.ThrowIfNull(configuration);

        var options = configuration.GetSection("LuBanAgent:Auxiliary").Get<AuxiliaryOptions>() ?? new AuxiliaryOptions();
        options.Tasks ??= new Dictionary<string, AuxTaskOptions>(StringComparer.OrdinalIgnoreCase);
        ApplyDefaults(options);

        // 旧配置：TokenBudget:AutoNameModel → title 的首选命名模型（新配置 LlmModel 优先）
        var title = GetOrCreate(options, AuxUsagePurposes.SessionTitle);
        if (string.IsNullOrWhiteSpace(title.LlmModel)
            && configuration["LuBanAgent:TokenBudget:AutoNameModel"] is { Length: > 0 } legacyTitleModel)
        {
            title.LlmModel = legacyTitleModel.Trim();
        }

        // 旧配置：ToolSecurityReview:Enabled / TimeoutSeconds → tool_security_review 任务（新配置同名字段优先）
        var review = GetOrCreate(options, AuxUsagePurposes.ToolSecurityReview);
        var reviewPrefix = $"LuBanAgent:Auxiliary:Tasks:{AuxUsagePurposes.ToolSecurityReview}";
        if (configuration[$"{reviewPrefix}:Enabled"] is null
            && bool.TryParse(configuration["LuBanAgent:ToolSecurityReview:Enabled"], out var legacyEnabled))
        {
            review.Enabled = legacyEnabled;
        }

        if (configuration[$"{reviewPrefix}:TimeoutSeconds"] is null
            && int.TryParse(configuration["LuBanAgent:ToolSecurityReview:TimeoutSeconds"], out var legacyTimeout)
            && legacyTimeout > 0)
        {
            review.TimeoutSeconds = legacyTimeout;
        }

        return options;
    }

    /// <summary>各辅助任务的代码默认值（配置未显式给出时生效）。</summary>
    /// <param name="purpose">调用用途。</param>
    /// <returns>任务默认配置。</returns>
    public static AuxTaskOptions GetDefaultTask(string purpose)
    {
        var task = new AuxTaskOptions();
        switch (purpose)
        {
            case AuxUsagePurposes.SessionTitle:
                task.TimeoutSeconds = 10;
                task.AllowSessionFallback = true;
                break;
            case AuxUsagePurposes.GitCommitMessage:
                task.Backend = AuxBackendKind.Llm;
                task.TimeoutSeconds = 30;
                task.MaxOutputTokens = 2048;
                break;
            case AuxUsagePurposes.ToolSecurityReview:
                task.Enabled = true;
                task.Backend = AuxBackendKind.Auto;
                task.TimeoutSeconds = 5;
                // 512：带 reasoning 的模型（如 deepseek-v4.1-flash）思考 token 也占输出预算，200 易截断 JSON
                task.MaxOutputTokens = 512;
                task.Temperature = 0;
                task.AllowSessionFallback = true;
                task.MinLocalConfidence = 0.75;
                break;
            case AuxUsagePurposes.PromptOptimize:
                task.Backend = AuxBackendKind.Llm;
                task.TimeoutSeconds = 30;
                break;
            case AuxUsagePurposes.AgentDraft:
                task.Backend = AuxBackendKind.Llm;
                task.TimeoutSeconds = 90;
                break;
            case AuxUsagePurposes.PrdSplit:
                task.Backend = AuxBackendKind.Llm;
                task.TimeoutSeconds = 300;
                task.MaxOutputTokens = 32000;
                break;
            case AuxUsagePurposes.IterationTestCases:
                task.Backend = AuxBackendKind.Llm;
                task.TimeoutSeconds = 300;
                task.MaxOutputTokens = 32000;
                break;
            case AuxUsagePurposes.ScheduleParse:
                task.Backend = AuxBackendKind.Llm;
                task.TimeoutSeconds = 90;
                break;
        }

        return task;
    }

    private static void ApplyDefaults(AuxiliaryOptions options)
    {
        string[] known =
        [
            AuxUsagePurposes.SessionTitle,
            AuxUsagePurposes.GitCommitMessage,
            AuxUsagePurposes.ToolSecurityReview,
            AuxUsagePurposes.PromptOptimize,
            AuxUsagePurposes.AgentDraft,
            AuxUsagePurposes.PrdSplit,
            AuxUsagePurposes.IterationTestCases,
            AuxUsagePurposes.ScheduleParse
        ];

        foreach (var purpose in known)
        {
            var task = GetOrCreate(options, purpose);
            var defaults = GetDefaultTask(purpose);
            task.Backend ??= defaults.Backend;
            // TimeoutSeconds 显式配成 0/负数时回退该任务的代码默认值（如安全审查 5s），而不是全局默认 30s
            if (task.TimeoutSeconds is null or <= 0)
            {
                task.TimeoutSeconds = defaults.TimeoutSeconds;
            }

            if (task.MaxOutputTokens is null or <= 0)
            {
                task.MaxOutputTokens = defaults.MaxOutputTokens;
            }

            // 注意：不强制提升用户显式配置的 MaxOutputTokens（即使小于默认值）；
            // reasoning 模型截断 JSON 的场景由审查器「解析失败 → 1024 token 修复重试一次」兜底。

            task.Temperature ??= defaults.Temperature;
        }
    }

    /// <summary>按用途解析任务配置（键名不区分大小写）；未配置时返回默认任务配置。</summary>
    /// <param name="options">总配置。</param>
    /// <param name="purpose">用途。</param>
    /// <returns>任务配置。</returns>
    public static AuxTaskOptions ResolveTask(AuxiliaryOptions options, string purpose)
    {
        if (options.Tasks is not null)
        {
            if (options.Tasks.TryGetValue(purpose, out var exact) && exact is not null)
            {
                return exact;
            }

            foreach (var pair in options.Tasks)
            {
                if (string.Equals(pair.Key, purpose, StringComparison.OrdinalIgnoreCase) && pair.Value is not null)
                {
                    return pair.Value;
                }
            }
        }

        return new AuxTaskOptions();
    }

    private static AuxTaskOptions GetOrCreate(AuxiliaryOptions options, string purpose)
    {
        if (options.Tasks is null)
        {
            options.Tasks = new Dictionary<string, AuxTaskOptions>(StringComparer.OrdinalIgnoreCase);
        }

        foreach (var key in options.Tasks.Keys.ToList())
        {
            if (string.Equals(key, purpose, StringComparison.OrdinalIgnoreCase))
            {
                return options.Tasks[key] ??= new AuxTaskOptions();
            }
        }

        var created = new AuxTaskOptions();
        options.Tasks[purpose] = created;
        return created;
    }
}