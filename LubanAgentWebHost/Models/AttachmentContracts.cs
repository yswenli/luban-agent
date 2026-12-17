/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Models
*文件名：AttachmentContracts
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/10
*描述：浏览器端附件上传的请求 / 响应模型
*
*****************************************************************************/

namespace LubanAgentWebHost.Models;

/// <summary>附件上传请求。</summary>
public sealed record AttachmentUploadRequest
{
    /// <summary>目标会话；草稿会话尚未创建时可不传，改由 <see cref="WorkspaceId"/> 指定落盘工作区。</summary>
    public string? SessionId { get; init; }

    /// <summary>草稿会话所属工作区；<see cref="SessionId"/> 为空时必填（不回落任何默认工作区）。</summary>
    public string? WorkspaceId { get; init; }

    /// <summary>待上传文件。</summary>
    public IReadOnlyList<AttachmentUploadFile>? Files { get; init; }
}

/// <summary>单个待上传文件。</summary>
public sealed record AttachmentUploadFile
{
    /// <summary>原始文件名（只取末段，不接受路径）。</summary>
    public string FileName { get; init; } = string.Empty;

    /// <summary>文件内容（Base64）。</summary>
    public string ContentBase64 { get; init; } = string.Empty;
}

/// <summary>附件上传结果。</summary>
/// <param name="Accepted">已落盘文件。</param>
/// <param name="Rejected">被拒文件与原因。</param>
public sealed record AttachmentUploadResult(
    IReadOnlyList<AcceptedAttachmentDto> Accepted,
    IReadOnlyList<RejectedAttachmentDto> Rejected);

/// <summary>已落盘附件。</summary>
/// <param name="Path">绝对路径（发送时放进 <c>AgentChatRequest.Attachments</c>）。</param>
/// <param name="FileName">落盘文件名。</param>
/// <param name="MediaType">媒体类型。</param>
/// <param name="Size">字节数。</param>
/// <param name="WebPath">相对工作区根的路径，供前端 <c>/file/read</c> 预览；落在工作区外时为空串。</param>
public sealed record AcceptedAttachmentDto(string Path, string FileName, string MediaType, long Size, string WebPath);

/// <summary>被拒附件。</summary>
/// <param name="FileName">原始文件名。</param>
/// <param name="Reason">中文原因。</param>
public sealed record RejectedAttachmentDto(string FileName, string Reason);