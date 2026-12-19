/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：UsageBreakdownService
*版本号：V1.0.0.0
*唯一标识：新建
*创建人：yswenli
*创建时间：2026/12/18
*描述：输入构成 P0 聚合：读 llm-audit JSONL 的请求体字符画像，按字符份额把权威
*      input/cached 总量分配到 system/toolDefinition/history/toolResult 四类。
*      审计只存字符数不存正文，故份额用字符权重、总量锚定供应商/逐轮权威值；
*      缓存为前缀级命中、供应商不返回分项 cached，P0 按 input 份额同比例估算。
*
*****************************************************************************/

using System.IO;
using LubanAgentWebHost.Models;

namespace LubanAgentWebHost.Services;

/// <summary>
/// 会话输入构成聚合（P0 审计字符估算）。
/// </summary>
/// <remarks>
/// 纯静态、无状态依赖：审计目录缺省与 <c>LlmCallAuditChatClient</c> 一致（相对 AppContext.BaseDirectory 的 logs）。
/// 结果按「会话 + 权威总量」做 60 秒进程内缓存，避免面板重复点击时反复扫文件。
/// 任何异常都降级为 <see cref="InputBreakdownDto.Available"/>=false，不向控制器抛 500。
/// </remarks>
public static class UsageBreakdownService
{
    /// <summary>缓存有效期：回合结束后权威总量变化会使缓存键变化，同值短 TTL 仅用于防抖。</summary>
    private static readonly TimeSpan CacheTtl = TimeSpan.FromSeconds(60);

    /// <summary>单次会话最多扫描的审计文件数（按文件名日期升序取最新），防止极端长期运行扫过多文件。</summary>
    private const int MaxAuditFiles = 400;

    private static readonly ConcurrentDictionary<string, CacheEntry> Cache = new();

    private sealed record CacheEntry(DateTime CachedAt, InputBreakdownDto Dto);

    /// <summary>
    /// 聚合指定会话的输入构成。
    /// </summary>
    /// <param name="sessionId">Web 会话标识（与审计行 session 字段一致）。</param>
    /// <param name="authoritativeInput">权威输入总量（会话各轮 InputTokens 求和）；为 0 时回退审计估算和。</param>
    /// <param name="authoritativeCached">权威缓存总量（会话各轮 CachedInputTokens 求和）。</param>
    /// <param name="auditDirectory">审计目录；null/空白用默认 logs（相对 AppContext.BaseDirectory）。</param>
    /// <returns>构成明细；审计不可用时 <see cref="InputBreakdownDto.Available"/>=false。</returns>
    public static InputBreakdownDto Aggregate(
        string sessionId,
        long authoritativeInput,
        long authoritativeCached,
        string? auditDirectory)
    {
        var cacheKey = $"{sessionId}:{authoritativeInput}:{authoritativeCached}";
        if (Cache.TryGetValue(cacheKey, out var hit)
            && hit is not null
            && DateTime.UtcNow - hit.CachedAt < CacheTtl)
        {
            return hit.Dto;
        }

        var dto = AggregateCore(sessionId, authoritativeInput, authoritativeCached, auditDirectory);
        Cache[cacheKey] = new CacheEntry(DateTime.UtcNow, dto);
        return dto;
    }

    private static InputBreakdownDto AggregateCore(
        string sessionId,
        long authoritativeInput,
        long authoritativeCached,
        string? auditDirectory)
    {
        var unavailable = new InputBreakdownDto(
            Array.Empty<InputBreakdownItemDto>(),
            authoritativeInput,
            authoritativeCached,
            CachedEstimated: true,
            Basis: "audit-chars",
            Available: false);

        try
        {
            var directory = ResolveDirectory(auditDirectory);
            if (!Directory.Exists(directory))
            {
                return unavailable;
            }

            var files = Directory.EnumerateFiles(directory, "llm-audit-*.jsonl", SearchOption.TopDirectoryOnly)
                .OrderBy(path => Path.GetFileName(path), StringComparer.OrdinalIgnoreCase)
                .TakeLast(MaxAuditFiles)
                .ToList();
            if (files.Count == 0)
            {
                return unavailable;
            }

            // 四类字符权重与按行分配后的输入 token（double 累加，最后统一取整与尾差修正）
            double systemWeight = 0, toolDefinitionWeight = 0, historyWeight = 0, toolResultWeight = 0;
            double auditInputSum = 0;
            var matchedRows = 0;

            foreach (var file in files)
            {
                string[] lines;
                try
                {
                    lines = File.ReadAllLines(file);
                }
                catch (IOException)
                {
                    // 文件正被追加写：跳过本轮读取，下一次调用再试
                    continue;
                }
                catch (UnauthorizedAccessException)
                {
                    continue;
                }

                foreach (var line in lines)
                {
                    if (string.IsNullOrWhiteSpace(line))
                    {
                        continue;
                    }

                    if (!TryParseRow(line, sessionId, out var row))
                    {
                        continue;
                    }

                    matchedRows++;
                    auditInputSum += row.Input;

                    var systemChars = row.SystemChars + row.InstructionsChars;
                    var toolDefinitionChars = row.ToolsChars;
                    var historyChars = row.HistoryChars;
                    var toolResultChars = row.ToolResultChars;
                    var totalChars = systemChars + toolDefinitionChars + historyChars + toolResultChars;
                    if (totalChars <= 0)
                    {
                        continue;
                    }

                    // 该行权威/估算 input 按字符权重分配到四类；权重为 0 的类别自然得 0
                    systemWeight += row.Input * systemChars / totalChars;
                    toolDefinitionWeight += row.Input * toolDefinitionChars / totalChars;
                    historyWeight += row.Input * historyChars / totalChars;
                    toolResultWeight += row.Input * toolResultChars / totalChars;
                }
            }

            if (matchedRows == 0 || auditInputSum <= 0)
            {
                return unavailable;
            }

            // 总量锚定：优先用逐轮权威 input；审计与权威口径有偏差时等比缩放，保证分项之和=柱顶总量
            var inputTotal = authoritativeInput > 0 ? authoritativeInput : (long)Math.Round(auditInputSum);
            var scale = authoritativeInput > 0 && auditInputSum > 0
                ? authoritativeInput / auditInputSum
                : 1.0;

            var rawInputs = new Dictionary<string, double>
            {
                ["system"] = systemWeight * scale,
                ["toolDefinition"] = toolDefinitionWeight * scale,
                ["history"] = historyWeight * scale,
                ["toolResult"] = toolResultWeight * scale,
            };

            var inputTokens = AllocateIntegers(rawInputs, inputTotal);

            // 缓存分项：P0 按 input 份额同比例估算（供应商不返回分项 cached）
            Dictionary<string, long>? cachedTokens = null;
            if (authoritativeCached > 0 && inputTotal > 0)
            {
                var rawCached = inputTokens.ToDictionary(
                    pair => pair.Key,
                    pair => (double)authoritativeCached * pair.Value / inputTotal);
                cachedTokens = AllocateIntegers(rawCached, authoritativeCached);
            }

            var items = new List<InputBreakdownItemDto>(4);
            AddItem(items, "system", inputTokens, cachedTokens, "systemChars+instructionsChars");
            AddItem(items, "toolDefinition", inputTokens, cachedTokens, "toolsChars");
            AddItem(items, "history", inputTokens, cachedTokens, "historyChars");
            AddItem(items, "toolResult", inputTokens, cachedTokens, "toolResultChars");

            if (items.Count == 0)
            {
                return unavailable;
            }

            return new InputBreakdownDto(
                items,
                inputTotal,
                authoritativeCached,
                CachedEstimated: true,
                Basis: "audit-chars",
                Available: true);
        }
        catch (Exception)
        {
            // 审计聚合是增强能力：任何意外都降级为不可用，不影响用量面板主功能
            return unavailable;
        }
    }

    private static void AddItem(
        List<InputBreakdownItemDto> items,
        string key,
        IReadOnlyDictionary<string, long> inputTokens,
        IReadOnlyDictionary<string, long>? cachedTokens,
        string sourceField)
    {
        if (!inputTokens.TryGetValue(key, out var input) || input <= 0)
        {
            return;
        }

        long? cached = cachedTokens is not null && cachedTokens.TryGetValue(key, out var cachedValue) && cachedValue > 0
            ? cachedValue
            : null;
        items.Add(new InputBreakdownItemDto(key, input, cached, Estimated: true, Source: sourceField));
    }

    /// <summary>
    /// 把 double 份额取整为 long，并把取整尾差补到最大项，保证分项之和严格等于目标总量。
    /// </summary>
    private static Dictionary<string, long> AllocateIntegers(Dictionary<string, double> raw, long targetTotal)
    {
        var result = new Dictionary<string, long>(raw.Count);
        long sum = 0;
        string? largestKey = null;
        double largestValue = -1;
        foreach (var pair in raw)
        {
            var value = (long)Math.Round(pair.Value, MidpointRounding.AwayFromZero);
            result[pair.Key] = value;
            sum += value;
            if (pair.Value > largestValue)
            {
                largestValue = pair.Value;
                largestKey = pair.Key;
            }
        }

        var delta = targetTotal - sum;
        if (delta != 0 && largestKey is not null && result.TryGetValue(largestKey, out var largest))
        {
            result[largestKey] = Math.Max(0, largest + delta);
        }

        return result;
    }

    private static string ResolveDirectory(string? configured)
    {
        var directory = string.IsNullOrWhiteSpace(configured) ? "logs" : configured.Trim();
        return Path.IsPathRooted(directory)
            ? directory
            : Path.Combine(AppContext.BaseDirectory, directory);
    }

    /// <summary>解析一行审计 JSONL 并做会话/用途过滤；坏行或不匹配返回 false。</summary>
    private static bool TryParseRow(string line, string sessionId, out AuditRow row)
    {
        row = default;
        try
        {
            using var doc = JsonDocument.Parse(line);
            var root = doc.RootElement;
            if (root.ValueKind != JsonValueKind.Object)
            {
                return false;
            }

            var session = GetString(root, "session");
            if (!string.Equals(session, sessionId, StringComparison.Ordinal))
            {
                return false;
            }

            // 主对话回合为 turn；压缩/自动命名等辅助调用不计入主会话构成。
            // 旧行缺 purpose 时按主回合默认值 turn 处理（审计写入始终带 purpose，这里仅防御）。
            var purpose = GetString(root, "purpose");
            if (!string.IsNullOrEmpty(purpose) && !string.Equals(purpose, "turn", StringComparison.OrdinalIgnoreCase))
            {
                return false;
            }

            var input = GetLong(root, "input");
            if (input is null || input.Value <= 0)
            {
                return false;
            }

            row = new AuditRow(
                input.Value,
                GetLong(root, "systemChars") ?? 0,
                GetLong(root, "instructionsChars") ?? 0,
                GetLong(root, "toolsChars") ?? 0,
                GetLong(root, "historyChars") ?? 0,
                GetLong(root, "toolResultChars") ?? 0);
            return true;
        }
        catch (JsonException)
        {
            return false;
        }
    }

    private static string? GetString(JsonElement root, string name)
        => root.TryGetProperty(name, out var element) && element.ValueKind == JsonValueKind.String
            ? element.GetString()
            : null;

    private static long? GetLong(JsonElement root, string name)
    {
        if (!root.TryGetProperty(name, out var element))
        {
            return null;
        }

        return element.ValueKind switch
        {
            JsonValueKind.Number when element.TryGetInt64(out var value) => value,
            JsonValueKind.Number => (long)element.GetDouble(),
            _ => null,
        };
    }

    private readonly record struct AuditRow(
        long Input,
        long SystemChars,
        long InstructionsChars,
        long ToolsChars,
        long HistoryChars,
        long ToolResultChars);
}
