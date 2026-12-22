/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Auxiliary
*文件名：AuxUsageStore
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/22
*描述：辅助调用用量归一化与落库的唯一实现（DbAuxUsage）
*
*****************************************************************************/

namespace LubanAgentCore.Auxiliary;

/// <summary>辅助调用用量落库缝（便于单测替换）。</summary>
public interface IAuxUsageStore
{
    /// <summary>追加一行辅助调用用量。</summary>
    /// <param name="usage">用量行。</param>
    Task AddAsync(DbAuxUsage usage);
}

/// <summary>默认实现：每次新建仓储写入 <c>ai_aux_usage</c>。</summary>
public sealed class DbAuxUsageStore : IAuxUsageStore
{
    /// <inheritdoc />
    public Task AddAsync(DbAuxUsage usage) => new AuxUsageRepository().AddAsync(usage);
}

/// <summary>供应商 UsageDetails → 归一化 AuxUsage / DbAuxUsage 行。</summary>
public static class AuxUsageMapper
{
    /// <summary>
    /// 把供应商返回的用量映射为归一化用量；无用量或合计不大于 0 时返回 null。
    /// </summary>
    /// <param name="usage">供应商用量明细。</param>
    /// <param name="qualifiedModel">限定模型名 <c>provider:model</c>。</param>
    /// <returns>归一化用量；无需记账时为 null。</returns>
    public static AuxUsage? FromUsage(UsageDetails? usage, string? qualifiedModel)
    {
        if (usage is null)
        {
            return null;
        }

        var input = ToInt(usage.InputTokenCount);
        var output = ToInt(usage.OutputTokenCount);
        var cached = ToInt(usage.CachedInputTokenCount);
        var reasoning = ToInt(usage.ReasoningTokenCount);
        var total = ToInt(usage.TotalTokenCount) ?? (input, output) switch
        {
            (null, null) => null,
            _ => (input ?? 0) + (output ?? 0)
        };
        if (total is not > 0)
        {
            return null;
        }

        var (provider, modelName) = SplitQualifiedModel(qualifiedModel);
        return new AuxUsage(provider, modelName, total.Value, input, cached, reasoning, output);
    }

    /// <summary>
    /// 把归一化用量映射为 <see cref="DbAuxUsage"/> 行。
    /// </summary>
    /// <param name="usage">归一化用量；为空或合计不大于 0 时返回 null。</param>
    /// <param name="purpose">调用用途。</param>
    /// <param name="attribution">归属身份。</param>
    /// <returns>待落库的用量行；无需记账时为 null。</returns>
    public static DbAuxUsage? ToRow(AuxUsage? usage, string purpose, AuxAttribution attribution)
    {
        if (usage is null || usage.TotalTokens <= 0)
        {
            return null;
        }

        return new DbAuxUsage
        {
            UserId = attribution.UserId ?? string.Empty,
            WorkspaceId = attribution.WorkspaceId ?? string.Empty,
            Purpose = purpose,
            Repo = string.IsNullOrWhiteSpace(attribution.Repo) ? null : attribution.Repo.Trim(),
            Provider = usage.Provider,
            ModelName = usage.ModelName,
            Tokens = usage.TotalTokens,
            InputTokens = usage.InputTokens,
            CachedInputTokens = usage.CachedInputTokens,
            ReasoningTokens = usage.ReasoningTokens,
            OutputTokens = usage.OutputTokens,
            RequestCount = 1,
            CreateTime = DateTime.Now
        };
    }

    /// <summary>供应商计数转为 int（超界钳制，非负）。</summary>
    /// <param name="value">供应商计数。</param>
    /// <returns>转换后的 int；空值保持 null。</returns>
    public static int? ToInt(long? value)
        => value is null ? null : (int)Math.Clamp(value.Value, 0, int.MaxValue);

    /// <summary>拆分限定模型名 <c>provider:model</c>；无冒号时整体作为模型名。</summary>
    /// <param name="qualified">限定模型名。</param>
    /// <returns>供应商与模型名。</returns>
    public static (string? Provider, string? ModelName) SplitQualifiedModel(string? qualified)
    {
        var text = qualified?.Trim();
        if (string.IsNullOrEmpty(text))
        {
            return (null, null);
        }

        var idx = text.IndexOf(':');
        return idx > 0 && idx < text.Length - 1
            ? (text[..idx], text[(idx + 1)..])
            : (null, text);
    }
}