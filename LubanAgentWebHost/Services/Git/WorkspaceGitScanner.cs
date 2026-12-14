/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Git
*文件名：WorkspaceGitScanner
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：Git 管理页签的工作区仓库递归发现纯函数（DFS/深度上限/目录跳过）
*
*****************************************************************************/

using System.Security;

namespace LubanAgentWebHost.Services.Git;

/// <summary>
/// 递归发现工作区内的 Git 仓库根（纯函数，仅遍历目录元数据）。
/// </summary>
/// <remarks>
/// DFS 遍历：目录含 <c>.git</c>（目录或文件两形态）即记为仓库并继续下钻寻找嵌套子仓库（方案 A）；
/// 目录名命中跳过名单（<c>node_modules</c>/<c>bin</c>/<c>obj</c>/<c>.venv</c>/<c>target</c>/<c>dist</c>/<c>.git</c>）则整棵跳过。
/// 返回相对工作区根的 <c>/</c> 分隔路径（根仓库为 <c>.</c>），按 ordinal 稳定排序；
/// 子树 IO 异常仅跳过该子树，不中断整体扫描。
/// </remarks>
public static class WorkspaceGitScanner
{
    /// <summary>git 元数据项名。</summary>
    private const string GitEntryName = ".git";

    /// <summary>整棵跳过的目录名（依赖产物 / git 元数据）。</summary>
    private static readonly HashSet<string> SkippedDirectoryNames = new(StringComparer.OrdinalIgnoreCase)
    {
        "node_modules", "bin", "obj", ".venv", "target", "dist", GitEntryName,
    };

    /// <summary>
    /// 发现工作区内所有 Git 仓库根，返回相对工作区根的路径列表。
    /// </summary>
    /// <param name="workspaceRoot">工作区根目录的绝对路径。</param>
    /// <param name="maxDepth">最大扫描深度：根自身 depth 0，直接子目录 depth 1；depth 不小于该值的目录不进。</param>
    /// <returns>相对路径（<c>/</c> 分隔，根仓库为 <c>.</c>），按 ordinal 升序；根空白或不存在时为空列表。</returns>
    public static IReadOnlyList<string> Discover(string? workspaceRoot, int maxDepth = 3)
    {
        if (string.IsNullOrWhiteSpace(workspaceRoot))
        {
            return Array.Empty<string>();
        }

        string rootFull;
        try
        {
            rootFull = Path.TrimEndingDirectorySeparator(Path.GetFullPath(workspaceRoot));
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or SecurityException or ArgumentException or NotSupportedException)
        {
            return Array.Empty<string>();
        }

        if (!Directory.Exists(rootFull))
        {
            return Array.Empty<string>();
        }

        var found = new List<string>();
        Walk(rootFull, ".", 0, maxDepth, found);
        found.Sort(StringComparer.Ordinal);
        return found;
    }

    /// <summary>
    /// DFS 访问单个目录：命中 <c>.git</c> 则记录并继续下钻（方案 A），否则仅继续下钻。
    /// </summary>
    private static void Walk(string absolute, string relative, int depth, int maxDepth, List<string> found)
    {
        if (depth >= maxDepth)
        {
            return;
        }

        try
        {
            var gitEntry = Path.Combine(absolute, GitEntryName);
            if (Directory.Exists(gitEntry) || File.Exists(gitEntry))
            {
                found.Add(relative);
            }

            foreach (var child in Directory.GetDirectories(absolute))
            {
                var name = Path.GetFileName(child);
                if (SkippedDirectoryNames.Contains(name))
                {
                    continue;
                }

                var childRelative = relative == "." ? name : relative + "/" + name;
                Walk(child, childRelative, depth + 1, maxDepth, found);
            }
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or SecurityException)
        {
            // 子树不可访问时跳过，不中断整体扫描
        }
    }
}
