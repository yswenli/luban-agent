/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Services
*文件名： WikiPathMapper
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
        return relative.StartsWith("..", StringComparison.Ordinal) ? Path.GetFileName(path) : relative;
    }
}