/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Schedules
*文件名：ScheduleParser
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：把模型输出解析成定时任务草稿：容忍代码围栏与解释文字，失败时保留旧草稿；
*
*      成功后逐字段合并并按候选清单校验智能体与工作目录。
*
*****************************************************************************/

using System.Globalization;
using System.Text.Json;
using LubanAgentCore.Models;

namespace LubanAgentCore.Services.Schedules;

/// <summary>
/// 定时任务草稿解析器。纯函数，不依赖模型与存储。
/// </summary>
public static class ScheduleParser
{
    /// <summary>名称的最大长度。</summary>
    public const int MaxNameLength = 64;

    /// <summary>执行指令的最大长度。</summary>
    public const int MaxPromptLength = 8000;

    /// <summary>历史消息的最大条数。</summary>
    public const int MaxHistoryCount = 10;

    /// <summary>单条历史消息的最大长度。</summary>
    public const int MaxHistoryContentLength = 2000;

    /// <summary>一次性执行时间的标准格式（服务器本地时间，不带时区）。</summary>
    public const string RunAtFormat = "yyyy-MM-ddTHH:mm";

    /// <summary>解析失败时的固定提示。</summary>
    public const string ParseFailedWarning = "配置解析失败";

    /// <summary>
    /// 解析模型输出并与上一版草稿合并。
    /// </summary>
    /// <param name="raw">模型原始输出，可能带代码围栏或前后解释文字。</param>
    /// <param name="previous">上一版草稿；字段缺失或为 null 时沿用。</param>
    /// <param name="catalog">可选的智能体与工作目录清单，用于丢弃清单外的值。</param>
    /// <param name="now">当前服务器本地时间，用于判断一次性执行时间是否已过去。</param>
    /// <returns>本轮回复、合并后的草稿与降级提示；解析失败时保留旧草稿且不抛异常。</returns>
    public static ScheduleDraftTurn Parse(
        string raw, ScheduleDraftData previous, ScheduleDraftCatalog catalog, DateTime now)
    {
        ArgumentNullException.ThrowIfNull(previous);
        ArgumentNullException.ThrowIfNull(catalog);

        var text = (raw ?? string.Empty).Trim();
        var document = ReadRootObject(text);
        if (document is null)
            return new ScheduleDraftTurn(text, previous, [ParseFailedWarning]);

        using (document)
        {
            var warnings = new List<string>();
            var reply = ReadString(document.RootElement, "reply") ?? string.Empty;
            var payload = document.RootElement.TryGetProperty("draft", out var draftElement)
                          && draftElement.ValueKind == JsonValueKind.Object
                ? draftElement
                : (JsonElement?)null;

            var draft = Merge(previous, payload, catalog, now, warnings);
            return new ScheduleDraftTurn(reply, draft, warnings);
        }
    }

    /// <summary>按上一版草稿与模型输出合并出新的草稿。</summary>
    private static ScheduleDraftData Merge(
        ScheduleDraftData previous,
        JsonElement? payload,
        ScheduleDraftCatalog catalog,
        DateTime now,
        List<string> warnings)
    {
        var name = payload is null ? previous.Name : ReadString(payload.Value, "name")?.Trim() ?? previous.Name;
        name = Truncate(name, MaxNameLength, "任务名称", warnings);

        var prompt = payload is null ? previous.Prompt : ReadString(payload.Value, "prompt")?.Trim() ?? previous.Prompt;
        if (string.IsNullOrEmpty(prompt)) prompt = previous.Prompt;
        prompt = Truncate(prompt, MaxPromptLength, "执行指令", warnings);

        var agentId = ResolveCandidate(
            payload, "agentId", previous.AgentId, catalog.AgentIds, "所选智能体不可用，请手动选择", warnings);
        var workspaceId = ResolveCandidate(
            payload, "workspaceId", previous.WorkspaceId, catalog.WorkspaceIds, "所选工作目录不可用，请手动选择", warnings);

        var triggerType = ResolveTriggerType(payload, previous.TriggerType);
        var cron = ResolveCron(payload, triggerType, previous.Cron, warnings);
        var runAt = ResolveRunAt(payload, triggerType, previous.RunAt, now, warnings);
        var newSessionEachRun = ReadBool(payload, "newSessionEachRun") ?? previous.NewSessionEachRun;

        return new ScheduleDraftData(
            name, agentId, workspaceId, prompt, triggerType, cron, runAt, newSessionEachRun);
    }

    /// <summary>
    /// 校验清单类字段：模型给了清单外的值就告警并回退旧值（旧值也无效则置 null）；
    /// 模型没给字段则沿用旧值。
    /// </summary>
    private static string? ResolveCandidate(
        JsonElement? payload,
        string propertyName,
        string? previous,
        IReadOnlyList<string> allowed,
        string invalidWarning,
        List<string> warnings)
    {
        var allowedSet = new HashSet<string>(allowed, StringComparer.Ordinal);
        var value = payload is null ? null : ReadString(payload.Value, propertyName);
        if (value is not null)
        {
            if (allowedSet.Contains(value)) return value;
            warnings.Add(invalidWarning);
        }

        return previous is not null && allowedSet.Contains(previous) ? previous : null;
    }

    /// <summary>触发类型仅允许 <c>Cron</c> / <c>Once</c>，其余保留旧值。</summary>
    private static string? ResolveTriggerType(JsonElement? payload, string? previous)
    {
        var value = payload is null ? null : ReadString(payload.Value, "triggerType");
        if (value is null) return previous;

        var trimmed = value.Trim();
        if (string.Equals(trimmed, ScheduleTriggerTypes.Cron, StringComparison.OrdinalIgnoreCase))
            return ScheduleTriggerTypes.Cron;
        if (string.Equals(trimmed, ScheduleTriggerTypes.Once, StringComparison.OrdinalIgnoreCase))
            return ScheduleTriggerTypes.Once;
        return previous;
    }

    /// <summary><c>Cron</c> 时校验 5 段表达式；<c>Once</c> 时强制 null。</summary>
    private static string? ResolveCron(JsonElement? payload, string? triggerType, string? previous, List<string> warnings)
    {
        if (triggerType == ScheduleTriggerTypes.Once) return null;

        var value = payload is null ? null : ReadString(payload.Value, "cron");
        if (value is null) return previous;
        var trimmed = value.Trim();
        if (string.IsNullOrEmpty(trimmed)) return previous;

        if (ScheduleClock.IsValidCron(trimmed)) return trimmed;

        warnings.Add("cron 表达式不合法（需 5 段：分 时 日 月 周），请手动填写");
        return null;
    }

    /// <summary><c>Once</c> 时解析本地时间并校验是否已过去；<c>Cron</c> 时强制 null。</summary>
    private static string? ResolveRunAt(
        JsonElement? payload, string? triggerType, string? previous, DateTime now, List<string> warnings)
    {
        if (triggerType != ScheduleTriggerTypes.Once) return null;

        var value = payload is null ? null : ReadString(payload.Value, "runAt");
        if (value is null) return previous;
        var trimmed = value.Trim();
        if (string.IsNullOrEmpty(trimmed)) return previous;

        if (TryParseRunAt(trimmed, out var parsed) && parsed > now)
            return parsed.ToString(RunAtFormat, CultureInfo.InvariantCulture);

        warnings.Add("执行时间无法识别或已过去，请手动选择");
        return null;
    }

    /// <summary>解析 <c>yyyy-MM-ddTHH:mm</c> 或 <c>yyyy-MM-dd HH:mm</c>（按服务器本地时间理解）。</summary>
    private static bool TryParseRunAt(string text, out DateTime result)
    {
        string[] formats = [RunAtFormat, "yyyy-MM-dd HH:mm", "yyyy-MM-ddTHH:mm:ss", "yyyy-MM-dd HH:mm:ss"];
        return DateTime.TryParseExact(
            text, formats, CultureInfo.InvariantCulture, DateTimeStyles.None, out result);
    }

    /// <summary>先按原样解析，再尝试剥掉代码围栏、截取首尾花括号之间的 JSON 对象。</summary>
    private static JsonDocument? ReadRootObject(string text)
    {
        foreach (var candidate in Candidates(text))
        {
            JsonDocument document;
            try
            {
                document = JsonDocument.Parse(candidate);
            }
            catch (JsonException)
            {
                continue;
            }

            if (document.RootElement.ValueKind == JsonValueKind.Object)
                return document;

            document.Dispose();
        }

        return null;
    }

    private static IEnumerable<string> Candidates(string text)
    {
        var body = StripCodeFence(text);
        if (body is not null)
            yield return body;

        yield return text;

        var start = text.IndexOf('{');
        var end = text.LastIndexOf('}');
        if (start >= 0 && end > start)
            yield return text[start..(end + 1)];
    }

    /// <summary>剥掉 Markdown 代码围栏：以围栏开头时取第二个围栏之前的内容，语言标记不作判断。</summary>
    private static string? StripCodeFence(string text)
    {
        var open = text.IndexOf("```", StringComparison.Ordinal);
        if (open != 0)
            return null;

        var bodyStart = text.IndexOf('\n', open + 3);
        if (bodyStart < 0)
            return null;

        var close = text.IndexOf("```", bodyStart, StringComparison.Ordinal);
        var body = close < 0 ? text[(bodyStart + 1)..] : text[(bodyStart + 1)..close];
        return body.Trim();
    }

    private static string Truncate(string value, int maxLength, string label, List<string> warnings)
    {
        if (value.Length <= maxLength) return value;

        warnings.Add($"{label}超过 {maxLength} 字，已截断");
        return value[..maxLength];
    }

    private static string? ReadString(JsonElement element, string propertyName) =>
        element.TryGetProperty(propertyName, out var value) && value.ValueKind == JsonValueKind.String
            ? value.GetString()
            : null;

    private static bool? ReadBool(JsonElement? payload, string propertyName)
    {
        if (payload is null) return null;
        if (!payload.Value.TryGetProperty(propertyName, out var element)) return null;

        return element.ValueKind switch
        {
            JsonValueKind.True => true,
            JsonValueKind.False => false,
            _ => null,
        };
    }
}
