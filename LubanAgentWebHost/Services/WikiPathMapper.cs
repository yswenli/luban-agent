/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WikiPathMapper
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：知识库公共读路径脱敏
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 知识库路径展示映射：公共读者只看到相对知识库根的路径。
/// </summary>
internal static class WikiPathMapper
{
    /// <summary>把绝对路径转为相对知识库根的路径；越界时回落文件名。</summary>
    /// <param name="root">知识库根目录。</param>
    /// <param name="path">原始文件路径。</param>
    /// <returns>展示用路径（统一使用 <c>/</c>）。</returns>
    public static string Relative(string root, string path)
    {
        if (string.IsNullOrWhiteSpace(path)) return "";
        if (!Path.IsPathFullyQualified(path)) return path.Replace('\\', '/').TrimStart('/');
        if (string.IsNullOrWhiteSpace(root)) return Path.GetFileName(path);

        var relative = Path.GetRelativePath(root, path).Replace('\\', '/');
        // 跨盘符时 GetRelativePath 会原样返回绝对路径，也必须回落文件名。
        return relative.StartsWith("..", StringComparison.Ordinal) || Path.IsPathRooted(relative)
            ? Path.GetFileName(path)
            : relative;
    }
}