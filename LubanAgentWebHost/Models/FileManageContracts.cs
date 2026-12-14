/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Models
*文件名：FileManageContracts
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
*描述：工作区文件管理的请求 / 响应模型（新建、重命名、移动、删除）
*
*****************************************************************************/

namespace LubanAgentWebHost.Models;

/// <summary>新建文件 / 新建目录的请求。</summary>
public sealed record FileCreateRequest
{
    /// <summary>工作区标识；必填。</summary>
    public string? WorkspaceId { get; init; }

    /// <summary>父目录的相对路径；空白表示工作区根。</summary>
    public string? DirPath { get; init; }

    /// <summary>新条目名（只含文件名，不含分隔符）；必填。</summary>
    public string? Name { get; init; }
}

/// <summary>重命名的请求（同目录内改名）。</summary>
public sealed record FileRenameRequest
{
    /// <summary>工作区标识；必填。</summary>
    public string? WorkspaceId { get; init; }

    /// <summary>源条目的相对路径；必填。</summary>
    public string? Path { get; init; }

    /// <summary>新名字（只含文件名，不含目录）；必填。</summary>
    public string? NewName { get; init; }

    /// <summary>目标已存在时是否覆盖（同名目录按合并处理）。</summary>
    public bool Overwrite { get; init; }
}

/// <summary>移动的请求。</summary>
public sealed record FileMoveRequest
{
    /// <summary>工作区标识；必填。</summary>
    public string? WorkspaceId { get; init; }

    /// <summary>源条目的相对路径；必填。</summary>
    public string? Path { get; init; }

    /// <summary>目标目录的相对路径；空白表示工作区根。</summary>
    public string? TargetDirPath { get; init; }

    /// <summary>目标位置已有同名条目时是否覆盖（同名目录按合并处理）。</summary>
    public bool Overwrite { get; init; }
}

/// <summary>删除的请求。</summary>
public sealed record FileDeleteRequest
{
    /// <summary>工作区标识；必填。</summary>
    public string? WorkspaceId { get; init; }

    /// <summary>待删除条目的相对路径；必填。</summary>
    public string? Path { get; init; }
}

/// <summary>文件操作成功后的结果。</summary>
/// <param name="Path">操作后的相对路径（分隔符统一为 <c>/</c>）。</param>
/// <param name="Type">条目类型：<c>dir</c> / <c>file</c>。</param>
/// <param name="TrashPath">删除时移入的回收路径；其它操作为空。</param>
public sealed record FileOperationResult(string Path, string Type, string? TrashPath = null);

/// <summary>冲突清单里的一项：目标位置已存在的条目。</summary>
/// <param name="Path">相对工作区根的路径。</param>
/// <param name="Type">条目类型：<c>dir</c> / <c>file</c>。</param>
public sealed record FileConflictDto(string Path, string Type);