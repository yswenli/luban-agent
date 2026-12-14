/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Agents
*文件名：AgentDraftParser
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：把模型输出解析成草稿轮次：容忍代码围栏与解释文字，失败时保留旧草稿；
*
*      成功后逐字段合并并按目录过滤能力 key。
*
*****************************************************************************/

namespace LubanAgentCore.Services.Agents;

/// <summary>
/// 草稿对话输出解析器。纯函数，不依赖模型与存储。
/// </summary>
public static class AgentDraftParser
{
    /// <summary>行为定义的最大长度。</summary>
    public const int MaxDefinitionLength = 8000;

    /// <summary>名称的最大长度。</summary>
    public const int MaxNameLength = 64;

    /// <summary>描述的最大长度。</summary>
    public const int MaxDescriptionLength = 200;

    /// <summary>分组名的最大长度，与 Agent 表的分组列宽一致。</summary>
    private const int MaxGroupNameLength = 64;

    /// <summary>
    /// 解析模型输出并与上一版草稿合并。
    /// </summary>
    /// <param name="raw">模型原始输出，可能带代码围栏或前后解释文字。</param>
    /// <param name="previous">上一版草稿，字段缺失或为 null 时沿用。</param>
    /// <param name="catalog">当前可引用的能力与项目目录，用于丢弃未知 key。</param>
    /// <returns>本轮回复、合并后的草稿与降级提示；解析失败时保留旧草稿且不抛异常。</returns>
    public static AgentDraftTurn Parse(string raw, AgentDraftData previous, AgentDraftCatalog catalog)
    {
        ArgumentNullException.ThrowIfNull(previous);
        ArgumentNullException.ThrowIfNull(catalog);

        var text = (raw ?? string.Empty).Trim();
        var document = ReadRootObject(text);
        if (document is null)
            return new AgentDraftTurn(text, previous, ["草稿解析失败"]);

        using (document)
        {
            var warnings = new List<string>();
            var reply = ReadString(document.RootElement, "reply") ?? string.Empty;
            var payload = document.RootElement.TryGetProperty("draft", out var draftElement)
                          && draftElement.ValueKind == JsonValueKind.Object
                ? draftElement
                : (JsonElement?)null;

            var draft = Merge(previous, payload, catalog, warnings);
            return new AgentDraftTurn(reply, draft, warnings);
        }
    }

    /// <summary>
    /// 先按原样解析，再尝试剥掉代码围栏、截取首尾花括号之间的 JSON 对象。
    /// </summary>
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

    /// <summary>
    /// 剥掉 Markdown 代码围栏：以围栏开头时取第二个围栏之前的内容，语言标记不作判断。
    /// </summary>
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

    private static AgentDraftData Merge(
        AgentDraftData previous,
        JsonElement? payload,
        AgentDraftCatalog catalog,
        List<string> warnings)
    {
        var name = payload is null ? previous.Name : ReadString(payload.Value, "name") ?? previous.Name;
        var groupName = payload is null ? previous.GroupName : ReadString(payload.Value, "groupName") ?? previous.GroupName;
        var description = payload is null ? previous.Description : ReadString(payload.Value, "description") ?? previous.Description;
        var definition = payload is null ? previous.Definition : ReadString(payload.Value, "definition") ?? previous.Definition;
        var provider = payload is null ? previous.Provider : ReadString(payload.Value, "provider") ?? previous.Provider;
        var modelName = payload is null ? previous.ModelName : ReadString(payload.Value, "modelName") ?? previous.ModelName;
        var workspaceId = payload is null ? previous.DefaultWorkspaceId : ReadString(payload.Value, "defaultWorkspaceId") ?? previous.DefaultWorkspaceId;

        var skillKeys = ReadKeys(payload, "skillKeys", previous.SkillKeys);
        var mcpKeys = ReadKeys(payload, "mcpKeys", previous.McpKeys);
        var connectorKeys = ReadKeys(payload, "connectorKeys", previous.ConnectorKeys);

        name = Truncate(name, MaxNameLength, "名称", warnings);
        groupName = Truncate(groupName, MaxGroupNameLength, "分组", warnings);
        description = Truncate(description, MaxDescriptionLength, "描述", warnings);
        definition = Truncate(definition, MaxDefinitionLength, "定义", warnings);

        if (workspaceId is not null && !catalog.WorkspaceIds.Contains(workspaceId, StringComparer.Ordinal))
        {
            warnings.Add($"默认项目不在可选范围内：{workspaceId}");
            workspaceId = null;
        }

        return new AgentDraftData(
            name,
            groupName,
            description,
            definition,
            provider,
            modelName,
            workspaceId,
            FilterKeys(skillKeys, catalog.SkillKeys, "技能", warnings),
            FilterKeys(mcpKeys, catalog.McpKeys, "MCP", warnings),
            FilterKeys(connectorKeys, catalog.ConnectorKeys, "连接器", warnings));
    }

    /// <summary>
    /// 数组字段存在即覆盖（空数组合法）；缺失或为 null 时沿用上一版。
    /// </summary>
    private static IReadOnlyList<string> ReadKeys(JsonElement? payload, string propertyName, IReadOnlyList<string> previous)
    {
        if (payload is null
            || !payload.Value.TryGetProperty(propertyName, out var element)
            || element.ValueKind != JsonValueKind.Array)
            return previous;

        var keys = new List<string>(element.GetArrayLength());
        foreach (var item in element.EnumerateArray())
        {
            if (item.ValueKind != JsonValueKind.String)
                continue;

            var key = item.GetString();
            if (key is not null)
                keys.Add(key);
        }

        return keys;
    }

    private static IReadOnlyList<string> FilterKeys(
        IReadOnlyList<string> keys,
        IReadOnlyList<string> allowed,
        string label,
        List<string> warnings)
    {
        var allowedSet = new HashSet<string>(allowed, StringComparer.Ordinal);
        var kept = new List<string>(keys.Count);
        foreach (var key in keys)
        {
            if (allowedSet.Contains(key))
                kept.Add(key);
            else
                warnings.Add($"未知的{label}：{key}");
        }

        return kept;
    }

    private static string Truncate(string value, int maxLength, string label, List<string> warnings)
    {
        if (value.Length <= maxLength)
            return value;

        warnings.Add($"{label}超过 {maxLength} 字，已截断");
        return value[..maxLength];
    }

    private static string? ReadString(JsonElement element, string propertyName) =>
        element.TryGetProperty(propertyName, out var value) && value.ValueKind == JsonValueKind.String
            ? value.GetString()
            : null;
}