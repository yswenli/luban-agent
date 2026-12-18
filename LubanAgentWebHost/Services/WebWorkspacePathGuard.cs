/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebWorkspacePathGuard
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：工作区根的 Web 侧统一守卫：白名单 + 宿主私有路径 + 真实路径
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 工作区目录白名单与私有路径守卫。
/// </summary>
internal static class WebWorkspacePathGuard
{
    /// <summary>确保当前用户的默认根目录存在。</summary>
    /// <param name="userId">用户标识。</param>
    public static void EnsureDefaultRoots(string? userId) => WorkspaceRootsStore.EnsureDefaultRoots(userId);

    /// <summary>校验路径能否作为工作区根；越界、含宿主私有数据或直接落在共享配置根上时返回 403。</summary>
    /// <param name="path">待校验的绝对路径。</param>
    /// <param name="userId">当前用户。</param>
    /// <returns>拒绝响应；放行返回 null。</returns>
    public static ActionResult? RejectIfNotAllowed(string path, string? userId)
    {
        var roots = WorkspaceRootsStore.Load(userId);
        var physical = WorkspaceSubPath.ResolvePhysicalPath(path);

        if (WorkspaceRootsStore.IsAllowed(path, roots, userId)
            && WorkspaceRootsStore.IsAllowed(physical, roots, userId))
        {
            // 管理员配置的共享根本身不能再登记为工作区：否则会看到该根下其他用户的项目。
            // 按用户隔离的默认根允许直接作为工作区（其下只有当前用户的项目）。
            if (IsExactConfiguredRoot(path, roots) && !IsDefaultUserRoot(path, userId))
            {
                return WebApi.FailJson(
                    403,
                    WebApi.L("err.workspace.rootAsWorkspace", path));
            }

            return null;
        }

        return WebApi.FailJson(
            403,
            WebApi.L("err.workspace.outsideAllowedRoots", path, string.Join('、', roots)));
    }

    private static bool IsExactConfiguredRoot(string path, IReadOnlyList<string> roots)
        => roots.Any(root => SamePath(root, path));

    private static bool IsDefaultUserRoot(string path, string? userId)
        => WorkspaceRootsStore.DefaultRoots(userId).Any(root => SamePath(root, path));

    private static bool SamePath(string left, string right)
        => string.Equals(
            WorkspaceIdGenerator.Normalize(left),
            WorkspaceIdGenerator.Normalize(right),
            OperatingSystem.IsWindows() ? StringComparison.OrdinalIgnoreCase : StringComparison.Ordinal);
}