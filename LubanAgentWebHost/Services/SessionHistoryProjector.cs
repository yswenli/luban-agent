/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：SessionHistoryProjector
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/9
*描述：会话历史消息的 Web 投影：去掉 segments 已覆盖的重复字段，不截断工具入参
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 会话历史消息投影。
/// </summary>
/// <remarks>
/// assistant 消息一旦有 <c>segments</c>，前端历史回放只读它（见 web 端 parseSegments /
/// historyBlocks），再下发 <c>thinking/toolCalls</c> 只会把同一份内容重复一遍；
/// 正文保留作段落 JSON 损坏时的回退，占比很小。这里仅做字段选择，不解析、不改写
/// <c>segments</c>，因此工具入参保持原样。
/// </remarks>
internal static class SessionHistoryProjector
{
    /// <summary>投影一组消息。</summary>
    /// <param name="messages">按时间正序的消息。</param>
    /// <param name="webView">是否启用 Web 投影；false 时原样保留旧字段。</param>
    /// <returns>投影后的响应模型。</returns>
    public static List<SessionHistoryMessageDto> Project(
        IReadOnlyList<SessionMessage> messages,
        bool webView)
    {
        var result = new List<SessionHistoryMessageDto>(messages.Count);
        foreach (var message in messages)
        {
            // Skill 记录（role=skill）是喂模型的上下文元数据，不进入会话历史展示
            if (string.Equals(message.Role, "skill", StringComparison.Ordinal))
                continue;

            result.Add(Project(message, webView));
        }

        return result;
    }

    /// <summary>投影单条消息。</summary>
    /// <param name="message">消息。</param>
    /// <param name="webView">是否启用 Web 投影。</param>
    /// <returns>响应模型。</returns>
    public static SessionHistoryMessageDto Project(SessionMessage message, bool webView)
    {
        var hasSegments = !string.IsNullOrWhiteSpace(message.Segments)
            && !string.Equals(message.Segments.Trim(), "[]", StringComparison.Ordinal);

        // assistant 有 segments：思考/工具调用已包含在 segments 里，不再重复下发；
        // 正文保留作为 segments 损坏时的回退（占比很小，避免历史回放出现空气泡）。
        if (webView && string.Equals(message.Role, "assistant", StringComparison.Ordinal) && hasSegments)
        {
            return new SessionHistoryMessageDto(
                message.Id,
                message.SessionId,
                message.Role,
                Content: message.Content,
                Thinking: null,
                ToolCalls: null,
                Segments: message.Segments,
                Attachments: message.Attachments,
                Tokens: message.Tokens,
                DurationMs: message.DurationMs,
                Status: message.Status,
                CreatedAt: message.CreatedAt);
        }

        // user / summary / 无 segments 的 assistant：保留旧字段；user 的 segments/思考/工具调用无历史展示用途。
        if (webView && string.Equals(message.Role, "user", StringComparison.Ordinal))
        {
            return new SessionHistoryMessageDto(
                message.Id,
                message.SessionId,
                message.Role,
                Content: message.Content,
                Thinking: null,
                ToolCalls: null,
                Segments: null,
                Attachments: message.Attachments,
                Tokens: message.Tokens,
                DurationMs: message.DurationMs,
                Status: message.Status,
                CreatedAt: message.CreatedAt);
        }

        return new SessionHistoryMessageDto(
            message.Id,
            message.SessionId,
            message.Role,
            message.Content,
            message.Thinking,
            message.ToolCalls,
            message.Segments,
            message.Attachments,
            message.Tokens,
            message.DurationMs,
            message.Status,
            message.CreatedAt);
    }
}