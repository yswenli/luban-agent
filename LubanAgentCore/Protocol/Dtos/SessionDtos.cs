/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Protocol.Dtos
*文件名：SessionDtos
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/9
*描述：会话接口的传输入参（响应直接复用框架的会话模型）
*
*****************************************************************************/

namespace LubanAgentCore.Protocol.Dtos;

/// <summary>新建会话。</summary>
public sealed record SessionCreateRequest
{
    /// <summary>标题；null 用服务端默认标题。</summary>
    public string? Title { get; init; }

    /// <summary>绑定的工作区；null 表示不绑定。</summary>
    public string? WorkspaceId { get; init; }
}

/// <summary>清空会话。</summary>
public sealed record SessionClearAllRequest
{
    /// <summary>
    /// 目标工作区。<see cref="AllWorkspaces"/> 为 true 时仅作为清空后重建新会话的绑定目标
    /// （省略或不属于当前用户时不重建）；否则必填，只清该工作区的会话且不重建。
    /// </summary>
    public string? WorkspaceId { get; init; }

    /// <summary>是否清空该用户的全部会话（含知识库工作区与未绑定工作区的会话）。</summary>
    public bool AllWorkspaces { get; init; }
}

/// <summary>重命名会话。</summary>
public sealed record SessionRenameRequest
{
    /// <summary>会话标识。</summary>
    public string SessionId { get; init; } = "";

    /// <summary>新标题。</summary>
    public string Title { get; init; } = "";
}

/// <summary>仅带会话标识的请求。</summary>
public sealed record SessionIdRequest
{
    /// <summary>会话标识。</summary>
    public string SessionId { get; init; } = "";
}

/// <summary>追加消息。</summary>
public sealed record SessionAddMessageRequest
{
    /// <summary>会话标识。</summary>
    public string SessionId { get; init; } = "";

    /// <summary>角色（user / assistant / system）。</summary>
    public string Role { get; init; } = "";

    /// <summary>正文。</summary>
    public string Content { get; init; } = "";

    /// <summary>Token 数。</summary>
    public int? Tokens { get; init; }

    /// <summary>思考内容。</summary>
    public string? Thinking { get; init; }

    /// <summary>附件元数据 JSON。</summary>
    public string? Attachments { get; init; }

    /// <summary>工具调用信息 JSON。</summary>
    public string? ToolCalls { get; init; }

    /// <summary>有序段落 JSON。</summary>
    public string? Segments { get; init; }

    /// <summary>本轮回复耗时（毫秒）。</summary>
    public int? DurationMs { get; init; }
}

/// <summary>标记消息为已压缩。</summary>
public sealed record SessionCompactionRequest
{
    /// <summary>会话标识。</summary>
    public string SessionId { get; init; } = "";

    /// <summary>消息标识集合。</summary>
    public IReadOnlyList<long> MessageIds { get; init; } = [];
}