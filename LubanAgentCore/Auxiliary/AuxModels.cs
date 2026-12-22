/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Auxiliary
*文件名：AuxModels
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/22
*描述：一次性辅助模型调用的请求、结果、本地模型插件与后端抽象契约
*
*****************************************************************************/

namespace LubanAgentCore.Auxiliary;

/// <summary>一次辅助调用的归属身份（用量落库与模型解析）。</summary>
/// <param name="UserId">归属用户；为空时落空串。</param>
/// <param name="WorkspaceId">归属工作区；为空时落空串。</param>
/// <param name="SessionId">会话标识；用于按会话解析模型，非会话任务为空。</param>
/// <param name="Repo">子仓库相对路径；非 Git 任务为空。</param>
public sealed record AuxAttribution(
    string? UserId = null,
    string? WorkspaceId = null,
    string? SessionId = null,
    string? Repo = null);

/// <summary>本地非 LLM 模型输入。</summary>
/// <param name="Purpose">调用用途。</param>
/// <param name="Text">主要待处理文本（如待审脚本、对话原文）。</param>
/// <param name="Metadata">补充结构化上下文（如工具名、工作目录、工作区根）。</param>
public sealed record AuxLocalInput(
    string Purpose,
    string Text,
    IReadOnlyDictionary<string, string?>? Metadata = null);

/// <summary>本地非 LLM 模型输出。</summary>
/// <param name="Answered">是否给出可用结论；false 表示未作答，按后端链回退。</param>
/// <param name="Text">输出文本（如 JSON 判定）；未作答时可为空。</param>
/// <param name="Confidence">置信度（0~1）。</param>
public sealed record AuxLocalOutput(bool Answered, string? Text, double Confidence = 0);

/// <summary>本地非 LLM 模型插件（ONNX 嵌入/分类器、规则引擎等）。</summary>
public interface IAuxLocalModel
{
    /// <summary>模型标识。</summary>
    string ModelId { get; }

    /// <summary>支持的用途集合（取值见 <see cref="AuxUsagePurposes"/>）。</summary>
    IReadOnlyCollection<string> Purposes { get; }

    /// <summary>模型当前是否可用（未加载/未就绪时为 false）。</summary>
    bool IsAvailable { get; }

    /// <summary>执行一次本地推理。</summary>
    /// <param name="input">输入。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>本地输出。</returns>
    Task<AuxLocalOutput> PredictAsync(AuxLocalInput input, CancellationToken ct = default);
}

/// <summary>本地模型目录：按用途与模型标识查找可用的本地模型。</summary>
public sealed class AuxLocalModelCatalog
{
    private readonly IReadOnlyList<IAuxLocalModel> _models;

    /// <summary>创建目录。</summary>
    /// <param name="models">已注册的本地模型实现（可为空）。</param>
    public AuxLocalModelCatalog(IEnumerable<IAuxLocalModel>? models = null)
    {
        _models = models?.Where(static m => m is not null).ToList() ?? [];
    }

    /// <summary>
    /// 查找匹配的本地模型。
    /// </summary>
    /// <param name="purpose">调用用途。</param>
    /// <param name="modelId">限定模型标识；为空时取第一个支持该用途的可用模型。</param>
    /// <returns>可用的本地模型；无匹配时返回 null。</returns>
    public IAuxLocalModel? Find(string purpose, string? modelId = null)
    {
        foreach (var model in _models)
        {
            if (!model.IsAvailable) continue;
            if (!model.Purposes.Contains(purpose, StringComparer.OrdinalIgnoreCase)) continue;
            if (!string.IsNullOrWhiteSpace(modelId)
                && !string.Equals(model.ModelId, modelId.Trim(), StringComparison.OrdinalIgnoreCase))
            {
                continue;
            }

            return model;
        }

        return null;
    }
}

/// <summary>一次辅助调用的请求。</summary>
public sealed class AuxRequest
{
    /// <summary>用途（取值见 <see cref="AuxUsagePurposes"/>），决定任务配置与记账用途。</summary>
    public required string Purpose { get; init; }

    /// <summary>发给 LLM 的消息（System + User，或草稿多轮消息）；一次性调用不带历史与工具。</summary>
    public required IReadOnlyList<ChatMessage> Messages { get; init; }

    /// <summary>本地非 LLM 模型输入；为空时本地后端视为不可用。</summary>
    public AuxLocalInput? LocalInput { get; init; }

    /// <summary>归属身份。</summary>
    public AuxAttribution Attribution { get; init; } = new();

    /// <summary>本次调用专用超时；为空时使用任务配置默认超时。</summary>
    public TimeSpan? Timeout { get; init; }

    /// <summary>本次调用专用模型覆盖；为空时使用任务配置 LlmModel，再退回会话/全局模型。</summary>
    public string? LlmModelOverride { get; init; }

    /// <summary>本次输出 Token 上限；为空时使用任务配置。</summary>
    public int? MaxOutputTokens { get; init; }

    /// <summary>本次采样温度；为空时使用任务配置。</summary>
    public double? Temperature { get; init; }

    /// <summary>本次是否关闭思考；为空时使用任务配置（默认关闭）。</summary>
    public bool? DisableReasoning { get; init; }

    /// <summary>是否把 LLM 用量写入 <see cref="DbAuxUsage"/>；默认 true。</summary>
    public bool RecordUsage { get; init; } = true;
}

/// <summary>归一化后的辅助调用用量（由供应商 UsageDetails 映射）。</summary>
public sealed record AuxUsage(
    string? Provider,
    string? ModelName,
    int TotalTokens,
    int? InputTokens,
    int? CachedInputTokens,
    int? ReasoningTokens,
    int? OutputTokens);

/// <summary>辅助调用失败分类（用于各角色映射既有对外错误文案）。</summary>
public enum AuxFailureKind
{
    /// <summary>成功。</summary>
    None = 0,

    /// <summary>任务配置 Enabled=false。</summary>
    Disabled,

    /// <summary>未注册 IAgentModelSelection（模型能力未就绪）。</summary>
    MissingSelection,

    /// <summary>未注册 IProviderRouter（模型供应商未配置）。</summary>
    MissingRouter,

    /// <summary>没有选中任何模型。</summary>
    NoModelSelected,

    /// <summary>候选模型均无法创建客户端（供应商被删/改名或配置缺失）。</summary>
    ModelUnavailable,

    /// <summary>仅本地后端且无可用本地模型。</summary>
    LocalUnavailable,

    /// <summary>本地模型未作答或低置信且无回退后端。</summary>
    NotAnswered,

    /// <summary>任务自身超时。</summary>
    Timeout,

    /// <summary>其他调用异常。</summary>
    Error
}

/// <summary>一次辅助调用的结果。</summary>
public sealed record AuxInvocationResult
{
    /// <summary>是否成功取得模型输出。</summary>
    public bool Ok { get; init; }

    /// <summary>模型原始输出文本；角色继续按自身规则解析/清洗。</summary>
    public string? Text { get; init; }

    /// <summary>本地模型的置信度（0~1）；LLM 后端为 null。</summary>
    public double? Confidence { get; init; }

    /// <summary>实际使用的后端（Llm 或 Local）。</summary>
    public AuxBackendKind Backend { get; init; }

    /// <summary>实际使用的模型限定名或本地模型标识。</summary>
    public string? Model { get; init; }

    /// <summary>本次 LLM 调用的归一化用量；本地后端或无用量时为 null。</summary>
    public AuxUsage? Usage { get; init; }

    /// <summary>失败分类；成功为 None。</summary>
    public AuxFailureKind Failure { get; init; }

    /// <summary>失败时的简短安全摘要（异常类型/原因）；成功为 null。</summary>
    public string? ErrorMessage { get; init; }
}