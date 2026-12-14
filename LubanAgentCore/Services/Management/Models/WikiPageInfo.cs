/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management.Models
*文件名：WikiPageInfo
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：wiki 页面条目（知识库页面卡片的一行）。
*
*****************************************************************************/

namespace LubanAgentCore.Services.Management.Models;

/// <summary>wiki 页面条目（来自 wiki 目录与页面 frontmatter）。</summary>
/// <param name="RelativePath">相对 wiki 根的文件路径，统一用 '/' 分隔。</param>
/// <param name="Title">标题；页面没有 frontmatter 时取文件名。</param>
/// <param name="Type">页面类型：overview|index|entity|concept|query|source。</param>
/// <param name="Summary">摘要；取 index.md 摘要或正文首行，空串表示没有可展示的摘要。</param>
/// <param name="Updated">更新时间；frontmatter 优先，否则取文件修改时间。</param>
/// <param name="ChunkCount">该页面的索引切块数；未索引为 0。</param>
public sealed record WikiPageInfo(
    string RelativePath,
    string Title,
    string Type,
    string Summary,
    DateTime Updated,
    int ChunkCount);