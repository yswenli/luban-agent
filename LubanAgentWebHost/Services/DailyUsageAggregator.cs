/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：DailyUsageAggregator
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：用量按天聚合的纯计算逻辑
*
*****************************************************************************/

using System.Globalization;

namespace LubanAgentWebHost.Services;

/// <summary>
/// 单条用量消息的聚合输入。仅保留聚合需要的字段，便于脱离数据库测试。
/// </summary>
/// <param name="When">消息时间。</param>
/// <param name="Tokens">合计 Token。</param>
/// <param name="ModelName">消息上的模型名，可空。</param>
/// <param name="Provider">消息上的供应商，可空。</param>
/// <param name="InputTokens">输入 Token。</param>
/// <param name="CachedInputTokens">缓存命中输入 Token。</param>
/// <param name="ReasoningTokens">推理 Token。</param>
/// <param name="OutputTokens">输出 Token。</param>
public sealed record UsageMessage(
    DateTime When,
    int Tokens,
    string? ModelName,
    string? Provider = null,
    int InputTokens = 0,
    int CachedInputTokens = 0,
    int ReasoningTokens = 0,
    int OutputTokens = 0);

/// <summary>
/// 用量按天聚合。纯函数，不接触数据库，便于验证趋势图数据口径。
/// </summary>
public static class DailyUsageAggregator
{
    /// <summary>
    /// 把天数参数限制在 1-365，缺省 30。
    /// </summary>
    /// <param name="days">原始参数。</param>
    public static int NormalizeDays(string? days)
    {
        if (!int.TryParse(days, out var parsed) || parsed <= 0)
        {
            return 30;
        }

        return parsed > 365 ? 365 : parsed;
    }

    /// <summary>
    /// 生成逐日用量点：窗口内每天都有点，无数据补零，保证折线连续。
    /// </summary>
    /// <param name="messages">用量消息。</param>
    /// <param name="days">统计天数。</param>
    /// <param name="today">当天零点，用于确定窗口。</param>
    public static List<DailyUsagePoint> BuildPoints(IEnumerable<UsageMessage> messages, int days, DateTime today)
    {
        var span = days <= 0 ? 30 : days;
        var since = today.Date.AddDays(-(span - 1));

        var buckets = new Dictionary<string, long>(StringComparer.Ordinal);
        var inputBuckets = new Dictionary<string, long>(StringComparer.Ordinal);
        var cachedBuckets = new Dictionary<string, long>(StringComparer.Ordinal);
        var reasoningBuckets = new Dictionary<string, long>(StringComparer.Ordinal);
        var outputBuckets = new Dictionary<string, long>(StringComparer.Ordinal);
        for (var i = 0; i < span; i++)
        {
            var day = since.AddDays(i).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
            buckets[day] = 0;
            inputBuckets[day] = 0;
            cachedBuckets[day] = 0;
            reasoningBuckets[day] = 0;
            outputBuckets[day] = 0;
        }

        foreach (var message in messages)
        {
            var when = message.When.Date;
            if (when < since)
            {
                continue;
            }

            var key = when.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
            if (buckets.ContainsKey(key))
            {
                buckets[key] += message.Tokens;
                inputBuckets[key] += message.InputTokens;
                cachedBuckets[key] += message.CachedInputTokens;
                reasoningBuckets[key] += message.ReasoningTokens;
                outputBuckets[key] += message.OutputTokens;
            }
        }

        return buckets
            .OrderBy(x => x.Key, StringComparer.Ordinal)
            .Select(x => new DailyUsagePoint(
                x.Key,
                (int)Math.Min(inputBuckets[x.Key], int.MaxValue),
                (int)Math.Min(cachedBuckets[x.Key], int.MaxValue),
                (int)Math.Min(reasoningBuckets[x.Key], int.MaxValue),
                (int)Math.Min(outputBuckets[x.Key], int.MaxValue),
                (int)Math.Min(x.Value, int.MaxValue)))
            .ToList();
    }

    /// <summary>
    /// 按「供应商 + 模型」汇总用量。两者任一为空时回落到已知值，
    /// 不与其它供应商的同名模型合并，避免不同计价口径的数据被混算。
    /// </summary>
    /// <param name="messages">用量消息。</param>
    public static List<ModelUsageSlice> BuildModelSlices(IEnumerable<UsageMessage> messages)
    {
        var byModel = new Dictionary<string, long>(StringComparer.Ordinal);
        foreach (var message in messages)
        {
            var model = string.IsNullOrWhiteSpace(message.ModelName) ? "未知" : message.ModelName;
            var key = string.IsNullOrWhiteSpace(message.Provider)
                ? model
                : $"{message.Provider} / {model}";
            byModel[key] = byModel.GetValueOrDefault(key) + message.Tokens;
        }

        return byModel
            .OrderByDescending(x => x.Value)
            .ThenBy(x => x.Key, StringComparer.Ordinal)
            .Select(x => new ModelUsageSlice(x.Key, x.Value))
            .ToList();
    }

    /// <summary>
    /// 按项目（工作区）汇总项目级辅助调用用量（不绑定会话的模型调用）。
    /// </summary>
    /// <param name="rows">辅助调用用量行。</param>
    /// <returns>按合计用量降序的项目汇总；无记录时为空列表。</returns>
    public static List<WorkspaceAuxUsageDto> BuildWorkspaceAuxSlices(IEnumerable<DbAuxUsage> rows)
        => rows
            .GroupBy(row => row.WorkspaceId ?? string.Empty, StringComparer.Ordinal)
            .Select(group => new WorkspaceAuxUsageDto(
                string.IsNullOrEmpty(group.Key) ? null : group.Key,
                group.Sum(row => (long)row.Tokens),
                group.Sum(row => (long)(row.InputTokens ?? 0)),
                group.Sum(row => (long)(row.CachedInputTokens ?? 0)),
                group.Sum(row => (long)(row.ReasoningTokens ?? 0)),
                group.Sum(row => (long)(row.OutputTokens ?? 0)),
                group.Sum(row => row.RequestCount)))
            .OrderByDescending(slice => slice.TotalTokens)
            .ThenBy(slice => slice.WorkspaceId, StringComparer.Ordinal)
            .ToList();
}