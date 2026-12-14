/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Entities
*文件名：DbLlmWikiMeta
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：LLM Wiki 知识库元数据（分组与可见性）
*
*****************************************************************************/

namespace LubanAgentCore.Entities;

/// <summary>
/// 知识库元数据：与 <c>ai_workspace</c> 按 <see cref="WorkspaceId"/> 一一对应，
/// 只承载知识库专有的分组与可见性，不污染项目工作区表。
/// </summary>
[SugarTable("ai_llmwiki_meta", "LLM Wiki 元数据")]
public class DbLlmWikiMeta : EntityBase
{
    /// <summary>知识库工作区标识（逻辑外键）。</summary>
    [SugarColumn(ColumnDescription = "工作区ID", Length = 64, IsNullable = false)]
    public string WorkspaceId { get; set; } = "";

    /// <summary>分组名；空串表示未分组。</summary>
    [SugarColumn(ColumnDescription = "分组名", Length = 64, IsNullable = false)]
    public string GroupName { get; set; } = "";

    /// <summary>可见性：private / public。</summary>
    [SugarColumn(ColumnDescription = "可见性", Length = 16, IsNullable = false)]
    public string Visibility { get; set; } = LubanAgentCore.Models.WorkspaceVisibility.Private;

    /// <summary>首次/最近设为公共的时间；取消公共时清空。</summary>
    [SugarColumn(ColumnDescription = "发布时间", IsNullable = true)]
    public DateTime? PublishedAt { get; set; }
}