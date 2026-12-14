/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Models
*文件名：WorkspaceVisibility
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：知识库可见性常量
*
*****************************************************************************/

namespace LubanAgentCore.Models;

/// <summary>
/// 知识库可见性取值。
/// </summary>
public static class WorkspaceVisibility
{
    /// <summary>仅作者可见。</summary>
    public const string Private = "private";

    /// <summary>全站可见（他人只读）。</summary>
    public const string Public = "public";
}