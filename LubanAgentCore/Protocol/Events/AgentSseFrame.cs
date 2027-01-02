/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Protocol.Events
*文件名：AgentSseFrame
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/9
*描述：SSE 帧的文本编解码（event + data + 空行结束）
*
*****************************************************************************/

namespace LubanAgentCore.Protocol.Events;

/// <summary>
/// 一个 SSE 帧：事件名 + 单行 JSON 载荷。
/// </summary>
/// <remarks>
/// 线格式固定为 <c>event: {name}\ndata: {json}\n\n</c>；轮次内帧还会先写一行 <c>id: {seq}</c>，
/// 客户端据此记录已收到的最大序号，重连时作为 <c>fromSeq</c> 续传。心跳为注释行 <c>: ping\n\n</c>，
/// 客户端读到注释行直接丢弃，用于保活并探测连接是否仍然可写。
/// </remarks>
/// <param name="Name">事件名，见 <see cref="AgentSseEventNames"/>。</param>
/// <param name="Data">载荷 JSON 文本。</param>
public sealed record AgentSseFrame(string Name, string Data)
{
    /// <summary>轮次内序号；<c>0</c> 表示未分配（直接构造的帧、错误帧等非轮次帧不写 <c>id:</c> 行）。</summary>
    public int Seq { get; init; }
    /// <summary>心跳注释行（不含结尾空行）。</summary>
    public const string HeartbeatComment = ": ping";

    /// <summary>心跳完整文本（含结尾空行）。</summary>
    public const string HeartbeatText = HeartbeatComment + "\n\n";

    /// <summary>用载荷对象构造帧；载荷按框架口径序列化（camelCase、不转义中文）。</summary>
    /// <param name="name">事件名。</param>
    /// <param name="payload">载荷对象。</param>
    /// <returns>帧。</returns>
    public static AgentSseFrame Create(string name, object payload)
        => new(name, AgentEventProtocol.SerializePayload(payload));

    /// <summary>会话首帧。</summary>
    /// <param name="sessionId">实际使用的会话标识。</param>
    /// <param name="created">是否为本轮新建。</param>
    /// <param name="runId">本轮标识；客户端取消时回传，避免迟到取消命中新回合。</param>
    /// <returns>帧。</returns>
    public static AgentSseFrame ForSession(string sessionId, bool created, string? runId = null)
        => Create(AgentSseEventNames.Session, new { sessionId, created, runId });

    /// <summary>结束帧。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="todos">服务端权威待办完整清单；从未建立待办时传 null，载荷保持原样。</param>
    /// <param name="todoUpdatedAt">权威待办更新时间（Unix 毫秒）。</param>
    /// <param name="todoRevision">权威待办单调版本号。</param>
    /// <returns>帧。</returns>
    public static AgentSseFrame ForDone(string sessionId, object? todos = null, long todoUpdatedAt = 0, int todoRevision = 0)
        => todos is null
            ? Create(AgentSseEventNames.Done, new { sessionId })
            : Create(AgentSseEventNames.Done, new { sessionId, todos, todoRevision, todoUpdatedAt });

    /// <summary>错误帧。</summary>
    /// <param name="message">错误文案（兜底展示）。</param>
    /// <param name="reason">中断/失败原因；可空，前端优先展示。</param>
    /// <param name="code">中断分类码（如 <c>run-limit</c>/<c>user-cancel</c>/<c>failed</c>）；可空。</param>
    /// <param name="runId">本轮标识；可空。</param>
    /// <param name="todos">未完成待办清单；可空。</param>
    /// <param name="detail">可选技术细节，与落库中断元数据一致；可空。</param>
    /// <param name="completedCount">已完成待办数；可空。</param>
    /// <param name="totalCount">待办总数；可空。</param>
    /// <returns>帧。</returns>
    public static AgentSseFrame ForError(
        string message,
        string? reason = null,
        string? code = null,
        string? runId = null,
        object? todos = null,
        string? detail = null,
        int? completedCount = null,
        int? totalCount = null)
    {
        var payload = new Dictionary<string, object?> { ["message"] = message };
        if (!string.IsNullOrWhiteSpace(reason)) payload["reason"] = reason;
        if (!string.IsNullOrWhiteSpace(code)) payload["code"] = code;
        if (!string.IsNullOrWhiteSpace(runId)) payload["runId"] = runId;
        if (todos is not null) payload["todos"] = todos;
        if (!string.IsNullOrWhiteSpace(detail)) payload["detail"] = detail;
        if (completedCount.HasValue) payload["completedCount"] = completedCount.Value;
        if (totalCount.HasValue) payload["totalCount"] = totalCount.Value;
        return Create(AgentSseEventNames.Error, payload);
    }

    /// <summary>转成可写入响应流的文本（含结尾空行）。</summary>
    /// <returns>SSE 文本；已分配序号时带 <c>id:</c> 行。</returns>
    public string ToText()
        => Seq > 0
            ? $"id: {Seq}\nevent: {Name}\ndata: {Data}\n\n"
            : $"event: {Name}\ndata: {Data}\n\n";

    /// <summary>把 <see cref="Data"/> 反序列化为强类型载荷。</summary>
    /// <typeparam name="T">目标类型。</typeparam>
    /// <returns>载荷；解析失败返回 default。</returns>
    public T? GetPayload<T>()
    {
        try
        {
            return AgentApiJson.Deserialize<T>(Data);
        }
        catch (System.Text.Json.JsonException)
        {
            return default;
        }
    }

    /// <summary>判断一行是否为心跳注释。</summary>
    /// <param name="line">行文本（不含换行）。</param>
    /// <returns>是否心跳。</returns>
    public static bool IsHeartbeat(string? line)
        => string.IsNullOrWhiteSpace(line) || line.TrimStart().StartsWith(':');

    /// <summary>
    /// 解析一个事件块（已按空行切分好的若干行）。
    /// </summary>
    /// <param name="block">事件块文本（可含换行）。</param>
    /// <param name="frame">解析结果。</param>
    /// <returns>是否解析出有效帧（纯心跳块返回 false）。</returns>
    public static bool TryParse(string? block, [System.Diagnostics.CodeAnalysis.NotNullWhen(true)] out AgentSseFrame? frame)
    {
        frame = null;
        if (string.IsNullOrWhiteSpace(block))
        {
            return false;
        }

        string? name = null;
        var dataLines = new List<string>();
        var seq = 0;
        foreach (var rawLine in block.Split('\n'))
        {
            var line = rawLine.TrimEnd('\r');
            if (IsHeartbeat(line))
            {
                continue;
            }

            if (line.StartsWith("event:", StringComparison.Ordinal))
            {
                name = line[6..].Trim();
            }
            else if (line.StartsWith("data:", StringComparison.Ordinal))
            {
                dataLines.Add(line[5..].TrimStart());
            }
            else if (line.StartsWith("id:", StringComparison.Ordinal))
            {
                // 非数字序号按「未分配」处理，不因一行坏数据丢整帧；
                // 解析失败时保留已解析到的序号，避免后面的坏行把前面的好值清零
                if (int.TryParse(line[3..].Trim(), out var parsed))
                {
                    seq = parsed;
                }
            }
        }

        if (string.IsNullOrWhiteSpace(name))
        {
            return false;
        }

        frame = new AgentSseFrame(name, string.Join("\n", dataLines)) { Seq = seq };
        return true;
    }
}