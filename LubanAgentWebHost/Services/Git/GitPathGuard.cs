/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Git
*文件名：GitPathGuard
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：Git 管理页签的路径解析防逃逸校验纯函数（相对路径归一/前缀约束/仓库根校验）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services.Git;

using LubanAgentCore.Services;

/// <summary>
/// Git 路径解析的防逃逸校验（纯函数，仅做字符串与目录元数据判定）。
/// </summary>
/// <remarks>
/// 相对路径以 <c>/</c> 归一（同时接受 <c>\</c> 分隔符），拒绝绝对路径（Unix <c>/</c> 开头、
/// Windows 盘符、UNC）与含 <c>..</c> 的路径段；解析结果必须落在根目录内（等于根或以其加
/// 目录分隔符为前缀），防止相对路径逃逸出工作区 / 仓库。
/// </remarks>
public static class GitPathGuard
{
    /// <summary>
    /// 把相对仓库路径解析为绝对目录，并校验其确为 git 仓库根。
    /// </summary>
    /// <param name="workspaceRoot">工作区根目录的绝对路径。</param>
    /// <param name="repoRelative">仓库相对工作区的相对路径（<c>/</c> 或 <c>\</c> 分隔，<c>.</c> 表示根自身）。</param>
    /// <param name="repoRoot">成功时为仓库根绝对路径；失败时为 <see cref="string.Empty"/>。</param>
    /// <returns>解析成功且根下存在 <c>.git</c>（目录或文件）时为 <c>true</c>。</returns>
    public static bool TryResolveRepo(string? workspaceRoot, string? repoRelative, out string repoRoot)
    {
        if (!TryResolveWithin(workspaceRoot, repoRelative, out repoRoot))
        {
            return false;
        }

        if (!WorkspaceGit.IsRepository(repoRoot))
        {
            repoRoot = string.Empty;
            return false;
        }

        return true;
    }

    /// <summary>
    /// 把仓库内相对路径解析为绝对文件路径（允许文件尚不存在，供 diff 场景使用）。
    /// </summary>
    /// <param name="repoRoot">仓库根目录的绝对路径。</param>
    /// <param name="relativePath">相对路径（<c>/</c> 或 <c>\</c> 分隔，允许单段文件名）。</param>
    /// <param name="fullPath">成功时为绝对路径；失败时为 <see cref="string.Empty"/>。</param>
    /// <returns>解析成功且未逃逸出根目录时为 <c>true</c>，不校验 <c>.git</c> 与文件是否存在。</returns>
    public static bool TryResolveFilePath(string? repoRoot, string? relativePath, out string fullPath)
    {
        return TryResolveWithin(repoRoot, relativePath, out fullPath);
    }

    /// <summary>
    /// 归一相对路径并解析到绝对路径，校验结果仍落在根目录内。
    /// </summary>
    private static bool TryResolveWithin(string? root, string? relative, out string fullPath)
    {
        fullPath = string.Empty;

        if (string.IsNullOrWhiteSpace(root) || string.IsNullOrWhiteSpace(relative))
        {
            return false;
        }

        if (!TryNormalizeRelative(relative, out var normalized))
        {
            return false;
        }

        try
        {
            var rootFull = Path.TrimEndingDirectorySeparator(Path.GetFullPath(root));
            var resolved = Path.TrimEndingDirectorySeparator(Path.GetFullPath(Path.Combine(root, normalized)));

            // 中间段 junction/symlink 可能把逻辑路径带到根外；边界判断用物理路径，返回值保留逻辑路径。
            var physicalRoot = Path.TrimEndingDirectorySeparator(WorkspaceSubPath.ResolvePhysicalPath(rootFull));
            var physicalResolved = Path.TrimEndingDirectorySeparator(WorkspaceSubPath.ResolvePhysicalPath(resolved));
            var rootPrefix = Path.EndsInDirectorySeparator(physicalRoot)
                ? physicalRoot
                : physicalRoot + Path.DirectorySeparatorChar;

            if (!string.Equals(physicalResolved, physicalRoot, StringComparison.Ordinal)
                && !physicalResolved.StartsWith(rootPrefix, StringComparison.Ordinal))
            {
                return false;
            }

            fullPath = resolved;
            return true;
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or ArgumentException or NotSupportedException)
        {
            return false;
        }
    }

    /// <summary>
    /// 相对路径归一：反斜杠转 <c>/</c>，拒绝绝对路径与 <c>..</c> 段，去掉空段与 <c>.</c> 段。
    /// </summary>
    private static bool TryNormalizeRelative(string relative, out string normalized)
    {
        normalized = string.Empty;

        var unified = relative.Replace('\\', '/');

        // Unix 绝对路径；UNC 形态 \\server\x 归一后为 //server/x，同样以 / 开头
        if (unified.StartsWith('/'))
        {
            return false;
        }

        // Windows 盘符形态（C: 与 C:/x 均拒绝）
        if (unified.Length >= 2 && char.IsLetter(unified[0]) && unified[1] == ':')
        {
            return false;
        }

        var kept = new List<string>();
        foreach (var segment in unified.Split('/'))
        {
            if (segment.Length == 0 || segment == ".")
            {
                continue;
            }

            if (segment == "..")
            {
                return false;
            }

            kept.Add(segment);
        }

        // 全为 . / 空段时归一为空，代表根目录自身
        normalized = string.Join('/', kept);
        return true;
    }
}
