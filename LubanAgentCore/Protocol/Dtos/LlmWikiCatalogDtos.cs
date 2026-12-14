/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Protocol.Dtos
*文件名：LlmWikiCatalogDtos
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：知识库公共列表、发布与分组的传输模型
*
*****************************************************************************/

namespace LubanAgentCore.Protocol.Dtos;

/// <summary>知识库列表行。</summary>
/// <param name="WorkspaceId">工作区标识。</param>
/// <param name="Name">显示名。</param>
/// <param name="GroupName">分组名；空串表示未分组。</param>
/// <param name="Visibility">可见性：private / public。</param>
/// <param name="IsOwner">当前用户是否为作者。</param>
/// <param name="OwnerName">作者显示名；本人行为 null。</param>
/// <param name="RootPath">根目录；非作者为 null（不暴露宿主路径）。</param>
/// <param name="IsAuthorized">作者是否已授权目录访问。</param>
/// <param name="PublishedAt">设为公共的时间。</param>
/// <param name="LastActiveAt">最后活跃时间。</param>
public sealed record LlmWikiBaseDto(
    string WorkspaceId,
    string Name,
    string GroupName,
    string Visibility,
    bool IsOwner,
    string? OwnerName,
    string? RootPath,
    bool IsAuthorized,
    DateTime? PublishedAt,
    DateTime? LastActiveAt);

/// <summary>设置知识库可见性。</summary>
public sealed record LlmWikiPublishRequest
{
    /// <summary>知识库工作区标识。</summary>
    public string WorkspaceId { get; init; } = "";

    /// <summary>true 设为公共，false 设为私有。</summary>
    public bool Public { get; init; }
}

/// <summary>修改知识库显示名/分组。</summary>
public sealed record LlmWikiPatchMetaRequest
{
    /// <summary>知识库工作区标识。</summary>
    public string WorkspaceId { get; init; } = "";

    /// <summary>新显示名；null 表示不改。</summary>
    public string? Name { get; init; }

    /// <summary>新分组名；null 表示不改，空串表示移到未分组。</summary>
    public string? GroupName { get; init; }
}

/// <summary>重命名知识库分组。</summary>
public sealed record LlmWikiRenameGroupRequest
{
    /// <summary>原分组名。</summary>
    public string From { get; init; } = "";

    /// <summary>目标分组名；空串表示未分组。</summary>
    public string To { get; init; } = "";
}

/// <summary>分组重命名结果。</summary>
/// <param name="Renamed">受影响的知识库数。</param>
public sealed record LlmWikiGroupRenamedDto(int Renamed);

/// <summary>已索引文件展示行（公共读者使用相对路径）。</summary>
/// <param name="FilePath">文件路径。</param>
/// <param name="Language">语言标识。</param>
/// <param name="ChunkCount">切块数。</param>
/// <param name="IndexedTime">索引时间。</param>
public sealed record WikiFileDto(string FilePath, string? Language, int ChunkCount, DateTime IndexedTime);

/// <summary>wiki 页面展示行。</summary>
/// <param name="RelativePath">相对 wiki 根的文件路径。</param>
/// <param name="Title">标题。</param>
/// <param name="Type">页面类型：overview|index|entity|concept|query|source。</param>
/// <param name="Summary">摘要；空串表示没有可展示的摘要。</param>
/// <param name="Updated">更新时间。</param>
/// <param name="ChunkCount">索引切块数；0 表示未索引。</param>
public sealed record WikiPageDto(
    string RelativePath,
    string Title,
    string Type,
    string Summary,
    DateTime Updated,
    int ChunkCount);

/// <summary>检索命中展示行（公共读者使用相对路径）。</summary>
/// <param name="ChunkId">切块标识。</param>
/// <param name="FilePath">文件路径。</param>
/// <param name="StartLine">起始行。</param>
/// <param name="EndLine">结束行。</param>
/// <param name="ChunkType">切块类型。</param>
/// <param name="SymbolName">符号名。</param>
/// <param name="Language">语言。</param>
/// <param name="Content">内容。</param>
/// <param name="Score">相关度。</param>
public sealed record WikiSearchHitDto(
    long ChunkId,
    string FilePath,
    int StartLine,
    int EndLine,
    string ChunkType,
    string? SymbolName,
    string Language,
    string Content,
    double Score);