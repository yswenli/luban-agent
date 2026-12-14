/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentCore.Models
*文件名： WorkspaceVisibility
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