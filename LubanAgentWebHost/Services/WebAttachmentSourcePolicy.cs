/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebAttachmentSourcePolicy
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：Web 端附件来源策略：只接受工作区内文件，输出绝对路径
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// Web 端附件来源校验。
/// </summary>
/// <remarks>
/// <see cref="LuBan.AIAgent.Hosting.AgentAttachmentResolver"/> 会把相对路径按进程 cwd 转绝对，
/// 因此 Web 层必须先按工作区根解析并输出绝对路径；URL/file URI/工作区外路径一律拒绝。
/// </remarks>
internal static class WebAttachmentSourcePolicy
{
    /// <summary>
    /// 校验并归一化附件来源。
    /// </summary>
    /// <param name="sources">用户提交的来源列表。</param>
    /// <param name="workspaceRoot">当前会话工作区根。</param>
    /// <param name="userId">当前用户。</param>
    /// <param name="absolutePaths">成功时的绝对路径列表（去重）。</param>
    /// <param name="error">失败原因。</param>
    /// <returns>全部合法时返回 true。</returns>
    public static bool TryNormalize(
        IReadOnlyList<string>? sources,
        string workspaceRoot,
        string? userId,
        out List<string> absolutePaths,
        out string error)
    {
        absolutePaths = [];
        error = string.Empty;

        if (sources is null || sources.Count == 0)
        {
            return true;
        }

        if (string.IsNullOrWhiteSpace(workspaceRoot))
        {
            error = "当前会话没有可用工作区，无法接收附件";
            return false;
        }

        foreach (var source in sources)
        {
            if (string.IsNullOrWhiteSpace(source)) continue;

            var text = source.Trim();
            if (text.StartsWith("file://", StringComparison.OrdinalIgnoreCase)
                || text.StartsWith("http://", StringComparison.OrdinalIgnoreCase)
                || text.StartsWith("https://", StringComparison.OrdinalIgnoreCase)
                || text.Contains("://", StringComparison.Ordinal))
            {
                error = "Web 端附件只接受工作区内文件";
                return false;
            }

            string full;
            try
            {
                if (Path.IsPathRooted(text))
                {
                    full = Path.GetFullPath(text);
                }
                else
                {
                    var relative = text.Replace('\\', '/');
                    while (relative.StartsWith("./", StringComparison.Ordinal)) relative = relative[2..];
                    if (relative.Length == 0 || relative.Contains(':')
                        || relative.Split('/', StringSplitOptions.RemoveEmptyEntries).Any(s => s == ".."))
                    {
                        error = "附件路径不在当前工作区内";
                        return false;
                    }

                    full = Path.GetFullPath(Path.Combine(workspaceRoot, relative));
                }
            }
            catch (Exception ex) when (ex is ArgumentException or NotSupportedException or PathTooLongException)
            {
                error = "附件路径不合法";
                return false;
            }

            if (!IsAllowedAbsolute(full, workspaceRoot, userId))
            {
                error = "附件路径不在当前工作区内";
                return false;
            }

            if (!absolutePaths.Contains(full, StringComparer.OrdinalIgnoreCase))
            {
                absolutePaths.Add(full);
            }
        }

        return true;
    }

    /// <summary>绝对路径是否属于当前工作区内的文件（存在时解析真实路径，不存在时只做词法边界）。</summary>
    /// <param name="fullPath">绝对路径。</param>
    /// <param name="workspaceRoot">工作区根。</param>
    /// <param name="userId">当前用户。</param>
    /// <returns>允许返回 true。</returns>
    public static bool IsAllowedAbsolute(string? fullPath, string workspaceRoot, string? userId)
    {
        if (string.IsNullOrWhiteSpace(fullPath) || string.IsNullOrWhiteSpace(workspaceRoot))
        {
            return false;
        }

        string full;
        try
        {
            full = Path.GetFullPath(fullPath);
        }
        catch (Exception ex) when (ex is ArgumentException or NotSupportedException or PathTooLongException)
        {
            return false;
        }

        if (!WebFilePath.IsWithin(workspaceRoot, full)
            || WorkspaceRootsStore.IsDeniedPath(full, userId)
            || Directory.Exists(full))
        {
            return false;
        }

        var physicalRoot = WorkspaceSubPath.ResolvePhysicalPath(workspaceRoot);
        var physicalFull = WorkspaceSubPath.ResolvePhysicalPath(full);
        if (!WebFilePath.IsWithin(physicalRoot, physicalFull)
            || WorkspaceRootsStore.IsDeniedPath(physicalFull, userId))
        {
            return false;
        }

        // 已存在时再走一次根内真实路径解析；不存在时交给框架 fail-soft。
        if (!File.Exists(full))
        {
            return true;
        }

        return WebFilePath.TryGetRelative(workspaceRoot, full, out var relative)
            && WebFilePath.TryResolveEntry(workspaceRoot, relative, out _, out var isDirectory)
            && !isDirectory;
    }
}