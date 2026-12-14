/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Models
*文件名：FileEditContracts
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
*描述：工作区文本在线编辑的请求 / 响应模型
*
*****************************************************************************/

namespace LubanAgentWebHost.Models;

/// <summary>保存文本文件的请求。</summary>
public sealed record FileSaveRequest
{
    /// <summary>工作区标识；必填。</summary>
    public string? WorkspaceId { get; init; }

    /// <summary>相对工作区根的文件路径；必填。</summary>
    public string? Path { get; init; }

    /// <summary>编辑器里的完整正文；允许空串（清空文件）。</summary>
    public string? Text { get; init; }

    /// <summary>打开文件时拿到的内容指纹；与磁盘现状不一致时按冲突拒绝。</summary>
    public string? ExpectedHash { get; init; }

    /// <summary>确认覆盖磁盘上的新内容（仅在用户看过冲突提示后由前端置位）。</summary>
    public bool Force { get; init; }
}

/// <summary>读取文本文件的响应：正文 + 写回所需的编码 / 换行信息。</summary>
/// <param name="Path">相对工作区根的路径（分隔符统一为 <c>/</c>）。</param>
/// <param name="Text">解码后的正文（换行保持原样）。</param>
/// <param name="Encoding">编码标识：<c>utf-8</c> / <c>utf-16le</c> / <c>utf-16be</c> / <c>utf-32le</c> / <c>utf-32be</c> / <c>gb18030</c>。</param>
/// <param name="HasBom">原文件是否带 BOM。</param>
/// <param name="Eol">换行风格：<c>crlf</c> / <c>lf</c> / <c>cr</c>。</param>
/// <param name="Hash">内容指纹（SHA-256 小写十六进制）；保存时回传以检测并发修改。</param>
/// <param name="Size">文件字节数。</param>
/// <param name="Modified">最近修改时间（UTC）。</param>
public sealed record FileTextDto(
    string Path,
    string Text,
    string Encoding,
    bool HasBom,
    string Eol,
    string Hash,
    long Size,
    DateTimeOffset Modified);

/// <summary>保存成功的响应。</summary>
/// <param name="Hash">写入后的内容指纹。</param>
/// <param name="Size">写入后的字节数。</param>
/// <param name="Modified">写入后的修改时间（UTC）。</param>
/// <param name="Encoding">保留下来的编码标识。</param>
/// <param name="HasBom">是否写入 BOM。</param>
/// <param name="Eol">保留下来的换行风格。</param>
public sealed record FileSaveResult(
    string Hash,
    long Size,
    DateTimeOffset Modified,
    string Encoding,
    bool HasBom,
    string Eol);