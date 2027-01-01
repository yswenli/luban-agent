/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Models
*文件名：CapabilityAssetSource
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：能力资产来源取值（内置 / 用户 / 导入）
*
*****************************************************************************/

namespace LubanAgentCore.Models;

/// <summary>
/// 能力资产来源。内置条目由宿主 seed 写入，用户自建与导入条目区分展示与覆盖策略。
/// </summary>
public static class CapabilityAssetSource
{
    /// <summary>宿主内置（随程序集发布，管理员可启停，内容只读）。</summary>
    public const string Builtin = "builtin";

    /// <summary>用户在工作区 / 个人中心自建。</summary>
    public const string User = "user";

    /// <summary>从标准目录或 zip 导入。</summary>
    public const string Import = "import";

    /// <summary>全部来源。</summary>
    public static readonly string[] All = [Builtin, User, Import];

    /// <summary>是否为内置条目。</summary>
    public static bool IsBuiltin(string? source)
        => string.Equals(source, Builtin, StringComparison.OrdinalIgnoreCase);
}
