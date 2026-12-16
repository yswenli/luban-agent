/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Models
*文件名：CapabilityVisibility
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：能力资产可见性取值
*
*****************************************************************************/

namespace LubanAgentCore.Models;

/// <summary>
/// 能力资产可见性取值。system 表示系统内置条目，按公开处理。
/// </summary>
public static class CapabilityVisibility
{
    /// <summary>
    /// 私有：仅归属人可见。
    /// </summary>
    public const string Private = "private";

    /// <summary>
    /// 公开：所有人可见，非归属人只读。
    /// </summary>
    public const string Public = "public";

    /// <summary>
    /// 系统内置：所有人可见，非管理员不可改。
    /// </summary>
    public const string System = "system";

    /// <summary>
    /// 判断是否为公开可见（含系统内置）。
    /// </summary>
    public static bool IsOpen(string? visibility)
        => string.Equals(visibility, Public, StringComparison.OrdinalIgnoreCase)
           || string.Equals(visibility, System, StringComparison.OrdinalIgnoreCase);

    /// <summary>
    /// 是否可读取：管理员直通；否则本人或非私有条目。
    /// </summary>
    public static bool CanRead(string currentUserId, bool isAdmin, string ownerUserId, string visibility)
    {
        if (isAdmin)
        {
            return true;
        }

        if (string.Equals(currentUserId, ownerUserId, StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        return IsOpen(visibility);
    }

    /// <summary>
    /// 是否可写入：管理员直通；否则仅本人。
    /// 公开条目的非归属人只读。
    /// </summary>
    public static bool CanWrite(string currentUserId, bool isAdmin, string ownerUserId)
    {
        if (isAdmin)
        {
            return true;
        }

        return string.Equals(currentUserId, ownerUserId, StringComparison.OrdinalIgnoreCase);
    }
}