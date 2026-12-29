/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：SessionExportMarkdown
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/15
*描述：会话导出的 Markdown 构建器：标题 / 逐条消息 / 思考 / 工具调用 / 附件
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 会话导出的 Markdown 构建器。
/// </summary>
/// <remarks>
/// 纯函数，只做格式化不碰 IO。段落 JSON（segments / toolCalls）落库为 camelCase、
/// 附件 JSON（attachments）落库为 PascalCase，解析一律大小写不敏感，兼容旧数据。
/// 正文保留 Markdown 源文不二次转义；工具入参与失败原因截断到 200 字。
/// </remarks>
public static class SessionExportMarkdown
{
    /// <summary>工具入参与失败原因的截断长度。</summary>
    private const int DetailMaxChars = 200;

    /// <summary>导出文件名里标题的最大长度。</summary>
    private const int FileNameMaxChars = 80;

    /// <summary>标题为空时的占位（与界面「未命名会话」口径一致）。</summary>
    private const string Untitled = "未命名会话";

    /// <summary>文件名为空时的回退。</summary>
    private const string FallbackFileName = "会话导出";

    /// <summary>构建导出 Markdown。</summary>
    /// <param name="title">会话标题；空标题用占位文案。</param>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="messages">按时间正序的全量消息。</param>
    /// <returns>Markdown 全文。</returns>
    public static string Build(string? title, string sessionId, IReadOnlyList<SessionMessage> messages)
    {
        var visibleCount = messages.Count(m => !string.Equals(m.Role, "skill", StringComparison.Ordinal));
        var builder = new StringBuilder();
        builder.Append("# ").AppendLine(string.IsNullOrWhiteSpace(title) ? Untitled : title.Trim());
        builder.AppendLine();
        builder.Append("- 会话 ID：").AppendLine(sessionId);
        builder.Append("- 导出时间：").AppendLine(DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss"));
        builder.Append("- 消息数：").Append(visibleCount.ToString()).AppendLine();
        builder.AppendLine();
        builder.AppendLine("---");

        if (visibleCount == 0)
        {
            builder.AppendLine();
            builder.AppendLine("（该会话暂无消息）");
            return builder.ToString();
        }

        foreach (var message in messages)
        {
            // Skill 记录（role=skill）是喂模型的上下文元数据，不导出到对话正文
            if (string.Equals(message.Role, "skill", StringComparison.Ordinal))
                continue;

            builder.AppendLine();
            AppendMessage(builder, message);
        }

        return builder.ToString();
    }

    /// <summary>构建导出文件名：标题净化 + 截断，空标题回退「会话导出」。</summary>
    /// <param name="title">会话标题。</param>
    /// <returns>形如 <c>{净化标题}.md</c> 的文件名。</returns>
    public static string BuildFileName(string? title)
    {
        var builder = new StringBuilder();
        foreach (var ch in (title ?? string.Empty).Trim())
        {
            if (ch is '\\' or '/' or ':' or '*' or '?' or '"' or '<' or '>' or '|' || char.IsControl(ch))
            {
                continue;
            }

            builder.Append(ch);
            if (builder.Length >= FileNameMaxChars)
            {
                break;
            }
        }

        var name = builder.ToString().Trim();
        return $"{(name.Length == 0 ? FallbackFileName : name)}.md";
    }

    /// <summary>渲染单条消息：标题行 + 正文 + 思考 / 工具调用 / 附件。</summary>
    private static void AppendMessage(StringBuilder builder, SessionMessage message)
    {
        var stamp = message.CreatedAt.ToString("yyyy-MM-dd HH:mm:ss");
        // 状态只对助手气泡有意义（中断轮次）；用户行的 pending 是「发送即落库、尚未收尾」的内部标记，
        // 导出时不该把落库细节写进正文标题
        var status = string.Equals(message.Role, "assistant", StringComparison.OrdinalIgnoreCase)
            && !string.IsNullOrWhiteSpace(message.Status)
            ? $"（{message.Status}）"
            : string.Empty;
        builder.Append("## ").Append(RoleLabel(message.Role)).Append(" · ").Append(stamp).AppendLine(status);
        builder.AppendLine();

        if (string.Equals(message.Role, "qa", StringComparison.OrdinalIgnoreCase))
        {
            AppendQaRecord(builder, message);
            AppendAttachments(builder, message.Attachments);
            return;
        }

        var segments = TryParseArray(message.Segments);
        var renderedFromSegments = false;
        if (string.Equals(message.Role, "assistant", StringComparison.OrdinalIgnoreCase) && segments is { Count: > 0 })
        {
            renderedFromSegments = true;
            AppendSegments(builder, segments);
        }

        if (!renderedFromSegments)
        {
            if (!string.IsNullOrWhiteSpace(message.Content))
            {
                builder.AppendLine(message.Content.TrimEnd());
                builder.AppendLine();
            }

            if (!string.IsNullOrWhiteSpace(message.Thinking))
            {
                AppendDetails(builder, "思考", message.Thinking!.Trim());
            }

            if (!string.IsNullOrWhiteSpace(message.ToolCalls))
            {
                AppendLegacyToolCalls(builder, message.ToolCalls!);
            }
        }

        AppendAttachments(builder, message.Attachments);
    }

    /// <summary>按发生顺序渲染段落：正文直出、思考折叠、连续工具调用合并为一个折叠块。</summary>
    private static void AppendSegments(StringBuilder builder, IReadOnlyList<JsonElement> segments)
    {
        var tools = new List<JsonElement>();
        foreach (var segment in segments)
        {
            var kind = GetString(segment, "kind");
            if (string.Equals(kind, "tool", StringComparison.OrdinalIgnoreCase))
            {
                tools.Add(segment);
                continue;
            }

            FlushTools(builder, tools);
            var text = GetString(segment, "text");
            if (string.IsNullOrWhiteSpace(text))
            {
                continue;
            }

            if (string.Equals(kind, "thinking", StringComparison.OrdinalIgnoreCase))
            {
                AppendDetails(builder, "思考", text.Trim());
            }
            else
            {
                builder.AppendLine(text.TrimEnd());
                builder.AppendLine();
            }
        }

        FlushTools(builder, tools);
    }

    /// <summary>输出一段攒下的连续工具调用。</summary>
    private static void FlushTools(StringBuilder builder, List<JsonElement> tools)
    {
        if (tools.Count == 0)
        {
            return;
        }

        var lines = new List<string>();
        foreach (var tool in tools)
        {
            var name = GetString(tool, "name");
            var status = GetString(tool, "status");
            var args = Truncate(GetString(tool, "arguments"));
            var line = new StringBuilder("- ")
                .Append(string.IsNullOrWhiteSpace(name) ? "unknown" : name.Trim());
            if (!string.IsNullOrWhiteSpace(status))
            {
                line.Append('（').Append(status.Trim()).Append('）');
            }

            if (!string.IsNullOrWhiteSpace(args))
            {
                line.Append('`').Append(args).Append('`');
            }

            var error = Truncate(GetString(tool, "error"));
            if (!string.IsNullOrWhiteSpace(error))
            {
                line.Append(" ← ").Append(error);
            }

            lines.Add(line.ToString());
        }

        tools.Clear();
        AppendDetails(builder, $"工具调用（{lines.Count}）", string.Join('\n', lines));
    }

    /// <summary>无段落旧数据的工具调用：解析 <c>[{"name","arguments"}]</c> 成列表，坏 JSON 原文兜底。</summary>
    private static void AppendLegacyToolCalls(StringBuilder builder, string raw)
    {
        var items = TryParseArray(raw);
        if (items is null)
        {
            AppendDetails(builder, "工具调用", raw.Trim());
            return;
        }

        var lines = new List<string>();
        foreach (var item in items)
        {
            var name = GetString(item, "name");
            var args = Truncate(GetString(item, "arguments"));
            var line = new StringBuilder("- ")
                .Append(string.IsNullOrWhiteSpace(name) ? "unknown" : name.Trim());
            if (!string.IsNullOrWhiteSpace(args))
            {
                line.Append('`').Append(args).Append('`');
            }

            lines.Add(line.ToString());
        }

        if (lines.Count == 0)
        {
            return;
        }

        AppendDetails(builder, $"工具调用（{lines.Count}）", string.Join('\n', lines));
    }

    /// <summary>渲染 qa 留痕卡片：逐题列出题型、问题与答案；取消作答逐题标注已跳过。</summary>
    private static void AppendQaRecord(StringBuilder builder, SessionMessage message)
    {
        if (!TryParseQa(message.Segments, out var cancelled, out var questions))
        {
            // segments 损坏时退回正文摘要，保证不丢行
            if (!string.IsNullOrWhiteSpace(message.Content))
            {
                builder.AppendLine(message.Content.TrimEnd());
                builder.AppendLine();
            }
            return;
        }

        if (questions.Count == 0)
        {
            builder.AppendLine(cancelled ? "已跳过作答" : "已作答 0 题");
            builder.AppendLine();
            return;
        }

        foreach (var question in questions)
        {
            var kind = GetString(question, "kind");
            var header = GetString(question, "header");
            var text = GetString(question, "question");
            var line = new StringBuilder("- ");
            line.Append('【').Append(QaKindLabel(kind)).Append('】');
            if (!string.IsNullOrWhiteSpace(header))
            {
                line.Append(header.Trim()).Append("：");
            }
            line.Append(string.IsNullOrWhiteSpace(text) ? "（未命名问题）" : text.Trim());
            builder.AppendLine(line.ToString());

            if (cancelled)
            {
                builder.AppendLine("  - 已跳过");
                continue;
            }

            var labels = GetStringArray(question, "labels");
            if (labels.Count > 0)
            {
                builder.AppendLine("  - 选择：" + string.Join("、", labels));
            }

            var freeText = GetString(question, "freeText");
            if (!string.IsNullOrWhiteSpace(freeText))
            {
                builder.AppendLine("  - 文本：" + freeText.Trim());
            }
        }

        builder.AppendLine();
    }

    /// <summary>附件文件名列表；解析失败或无文件名整段省略。</summary>
    private static void AppendAttachments(StringBuilder builder, string? raw)
    {
        var items = TryParseArray(raw);
        if (items is null)
        {
            return;
        }

        var names = new List<string>();
        foreach (var item in items)
        {
            var name = GetString(item, "FileName");
            if (!string.IsNullOrWhiteSpace(name))
            {
                names.Add(name.Trim());
            }
        }

        if (names.Count == 0)
        {
            return;
        }

        builder.Append("- 附件：").AppendLine(string.Join('、', names));
    }

    /// <summary>折叠块：<c>&lt;details&gt;</c> 包一段正文（思考、工具调用列表等）。</summary>
    private static void AppendDetails(StringBuilder builder, string summary, string body)
    {
        builder.Append("<details><summary>").Append(summary).AppendLine("</summary>");
        builder.AppendLine();
        builder.AppendLine(body);
        builder.AppendLine();
        builder.AppendLine("</details>");
        builder.AppendLine();
    }

    /// <summary>角色中文标签；未知角色原样输出。</summary>
    private static string RoleLabel(string role) => role.ToLowerInvariant() switch
    {
        "user" => "用户",
        "assistant" => "助手",
        "system" => "系统",
        "summary" => "摘要",
        "qa" => "问答",
        _ => role,
    };

    /// <summary>解析 JSON 数组；坏 JSON 返回 null（调用方按「省略 / 兜底」处理）。</summary>
    private static IReadOnlyList<JsonElement>? TryParseArray(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw))
        {
            return null;
        }

        try
        {
            using var document = JsonDocument.Parse(raw);
            if (document.RootElement.ValueKind != JsonValueKind.Array)
            {
                return null;
            }

            var list = new List<JsonElement>();
            foreach (var item in document.RootElement.EnumerateArray())
            {
                if (item.ValueKind == JsonValueKind.Object)
                {
                    list.Add(item.Clone());
                }
            }

            return list;
        }
        catch (JsonException)
        {
            return null;
        }
    }

    /// <summary>解析 qa 留痕 segments：结构为 <c>{ cancelled, questions:[{question,header,kind,labels,freeText}], callId? }</c>。
    /// <c>callId</c> 是发起提问的工具调用标识，只供前端把留痕卡吸附到调用位置，导出不读取。</summary>
    private static bool TryParseQa(string? raw, out bool cancelled, out IReadOnlyList<JsonElement> questions)
    {
        cancelled = false;
        questions = Array.Empty<JsonElement>();
        if (string.IsNullOrWhiteSpace(raw))
        {
            return false;
        }

        try
        {
            using var document = JsonDocument.Parse(raw);
            if (document.RootElement.ValueKind != JsonValueKind.Object)
            {
                return false;
            }

            cancelled = GetBool(document.RootElement, "cancelled");
            if (document.RootElement.TryGetProperty("questions", out var qs) && qs.ValueKind == JsonValueKind.Array)
            {
                var list = new List<JsonElement>();
                foreach (var item in qs.EnumerateArray())
                {
                    if (item.ValueKind == JsonValueKind.Object)
                    {
                        list.Add(item.Clone());
                    }
                }
                questions = list;
            }

            return true;
        }
        catch (JsonException)
        {
            return false;
        }
    }

    /// <summary>取布尔属性，缺省 false。</summary>
    private static bool GetBool(JsonElement element, string name)
    {
        foreach (var property in element.EnumerateObject())
        {
            if (string.Equals(property.Name, name, StringComparison.OrdinalIgnoreCase))
            {
                return property.Value.ValueKind == JsonValueKind.True;
            }
        }

        return false;
    }

    /// <summary>取字符串数组属性，缺省空列表；逐项去空白。</summary>
    private static IReadOnlyList<string> GetStringArray(JsonElement element, string name)
    {
        foreach (var property in element.EnumerateObject())
        {
            if (!string.Equals(property.Name, name, StringComparison.OrdinalIgnoreCase))
            {
                continue;
            }

            if (property.Value.ValueKind != JsonValueKind.Array)
            {
                return Array.Empty<string>();
            }

            var list = new List<string>();
            foreach (var item in property.Value.EnumerateArray())
            {
                var value = item.ValueKind == JsonValueKind.String ? item.GetString() : item.ToString();
                if (!string.IsNullOrWhiteSpace(value))
                {
                    list.Add(value.Trim());
                }
            }

            return list;
        }

        return Array.Empty<string>();
    }

    /// <summary>qa 题型角标文案（导出 Markdown 口径）。</summary>
    private static string QaKindLabel(string? kind) => kind switch
    {
        "multi" => "多选",
        "text" => "问答",
        _ => "单选",
    };

    /// <summary>按名取字符串属性；对象属性大小写不敏感（segments/toolCalls camelCase、attachments PascalCase 并存）。</summary>
    private static string? GetString(JsonElement element, string name)
    {
        foreach (var property in element.EnumerateObject())
        {
            if (string.Equals(property.Name, name, StringComparison.OrdinalIgnoreCase))
            {
                return property.Value.ValueKind == JsonValueKind.String
                    ? property.Value.GetString()
                    : property.Value.ToString();
            }
        }

        return null;
    }

    /// <summary>截断到 200 字，超出追加省略号。</summary>
    private static string? Truncate(string? value)
    {
        if (string.IsNullOrEmpty(value) || value.Length <= DetailMaxChars)
        {
            return value;
        }

        return value[..DetailMaxChars] + "…";
    }
}
