/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebWorkspaceWriteGuard
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/17
*描述：工作区写权限守卫（共享只读工作区仅创建者或管理员可写）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 工作区写权限守卫：共享只读工作区对非管理员只读，写入口统一复用本守卫与文案。
/// </summary>
public static class WebWorkspaceWriteGuard
{
    /// <summary>共享工作区写操作被拒时的统一文案。</summary>
    public const string SharedReadOnlyMessage = "共享工作区仅创建者或管理员可修改";

    /// <summary>共享工作区只读查看场景的统一文案。</summary>
    public const string SharedViewOnlyMessage = "共享工作区仅可查看";

    /// <summary>
    /// 按工作区 id 守卫写操作：不存在 404；共享只读且非管理员 403；可写返回 null。
    /// </summary>
    /// <param name="workspaceId">工作区 id。</param>
    /// <returns>拒绝响应；可写返回 null。</returns>
    public static async Task<ActionResult?> EnsureWritableAsync(string workspaceId)
    {
        if (string.IsNullOrWhiteSpace(workspaceId))
        {
            return WebApi.FailJson(404, "工作区不存在");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var workspace = await scope.GetRequiredService<IWorkspaceManager>()
            .GetWorkspaceAsync(workspaceId.Trim())
            .ConfigureAwait(false);
        if (workspace is null)
        {
            return WebApi.FailJson(404, "工作区不存在");
        }

        return await EnsureWritableAsync(workspace).ConfigureAwait(false);
    }

    /// <summary>
    /// 按已取到的工作区守卫写操作：共享只读且非管理员 403；可写返回 null。
    /// </summary>
    /// <param name="workspace">工作区信息。</param>
    /// <param name="message">拒绝文案；缺省使用 <see cref="SharedReadOnlyMessage"/>。</param>
    /// <returns>拒绝响应；可写返回 null。</returns>
    public static async Task<ActionResult?> EnsureWritableAsync(
        WorkspaceInfo workspace,
        string message = SharedReadOnlyMessage)
    {
        ArgumentNullException.ThrowIfNull(workspace);

        if (!workspace.IsReadOnly)
        {
            return null;
        }

        return await WebApi.RequireAdminAsync().ConfigureAwait(false)
            ? null
            : WebApi.FailJson(403, message);
    }
}
