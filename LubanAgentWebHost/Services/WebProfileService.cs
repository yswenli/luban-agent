/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebProfileService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/17
*描述：个人中心账号信息页的概览聚合
*
*****************************************************************************/

using SqlSugar;

namespace LubanAgentWebHost.Services;

/// <summary>
/// 账号信息页概览：当前用户资料与其名下资产计数。
/// </summary>
/// <remarks>
/// 「查看他人」只在管理员视角生效：非管理员即使传了 owner 也只看自己的数据，
/// 权限判定在服务端完成，前端不能靠隐藏控件代替。
/// </remarks>
public static class WebProfileService
{
    /// <summary>
    /// 归一视角目标用户：管理员且显式指定 owner 时看该用户，否则看自己。
    /// </summary>
    /// <param name="currentUserId">当前登录用户标识。</param>
    /// <param name="isAdmin">当前用户是否管理员。</param>
    /// <param name="requestedOwner">请求指定的归属用户；可空。</param>
    /// <returns>实际查询的用户标识。</returns>
    public static string ResolveTargetUserId(string currentUserId, bool isAdmin, string? requestedOwner)
        => isAdmin && !string.IsNullOrWhiteSpace(requestedOwner) ? requestedOwner!.Trim() : currentUserId;

    /// <summary>
    /// 管理员未指定归属用户时是否按「全部用户」范围查询。
    /// </summary>
    /// <remarks>
    /// 供跨用户列表视图复用（用量、Git 凭据）：管理员留空 owner 表示全部用户，
    /// 非管理员即使传了 owner 也只统计自己，与 <see cref="ResolveTargetUserId"/> 同口径。
    /// </remarks>
    /// <param name="isAdmin">当前用户是否管理员。</param>
    /// <param name="requestedOwner">请求指定的归属用户；可空。</param>
    /// <returns>为 true 时按全部用户查询；否则按目标用户查询。</returns>
    public static bool IsAllOwnerScope(bool isAdmin, string? requestedOwner)
        => isAdmin && string.IsNullOrWhiteSpace(requestedOwner);

    /// <summary>
    /// 解析代管目标用户并校验用户存在：管理员且目标非本人时查库，不存在返回 404 失败结果。
    /// </summary>
    /// <remarks>
    /// 供按用户隔离的配置类服务（供应商、模型、连接器等）复用：
    /// 非管理员传入的 owner 被忽略、归一到本人；管理员指向不存在的用户时提前失败，避免为脏 id 写入配置。
    /// </remarks>
    /// <param name="requestedOwner">请求指定的归属用户；可空。</param>
    /// <returns>失败结果（如有）与归一后的目标用户标识。</returns>
    public static async Task<(ActionResult? Failure, string TargetUserId)> ResolveOwnerAsync(string? requestedOwner)
    {
        var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);
        var targetUserId = ResolveTargetUserId(WebApi.UserId, isAdmin, requestedOwner);
        if (isAdmin && !string.Equals(targetUserId, WebApi.UserId, StringComparison.Ordinal))
        {
            var user = await new AgentUserRepository().GetByUserIdAsync(targetUserId).ConfigureAwait(false);
            if (user is null)
            {
                return (WebApi.FailJson(404, "用户不存在"), targetUserId);
            }
        }

        return (null, targetUserId);
    }

    /// <summary>
    /// 读取账号概览。
    /// </summary>
    /// <param name="owner">管理员视角下的归属用户；非管理员忽略。</param>
    /// <returns>概览 DTO。</returns>
    public static Task<ActionResult> SummaryAsync(string? owner = null) => WebApi.RunGuardedAsync(async () =>
    {
        var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);
        var currentUserId = WebApi.UserId;
        var targetUserId = ResolveTargetUserId(currentUserId, isAdmin, owner);

        var user = await new AgentUserRepository().GetByUserIdAsync(targetUserId).ConfigureAwait(false);
        if (user is null)
        {
            return WebApi.FailJson(404, "用户不存在");
        }

        // 计数按归属精确过滤：只看目标用户自己的条目，不把他人公开条目混进来。
        // 资产仓储每次取独立连接，逐项 Count 不共享 reader，可安全串行。
        var workspaceCount = await new WorkspaceRepository().Context.Queryable<DbWorkspace>()
            .CountAsync(w => w.UserId == targetUserId && !w.IsDelete).ConfigureAwait(false);
        var sessionCount = await new SessionRepository().Context.Queryable<DbSession>()
            .CountAsync(s => s.UserId == targetUserId && !s.IsDelete).ConfigureAwait(false);
        var ruleCount = await new CapabilityRuleRepository().Context.Queryable<DbCapabilityRule>()
            .CountAsync(x => x.OwnerUserId == targetUserId && !x.IsDelete).ConfigureAwait(false);
        var skillCount = await new CapabilitySkillRepository().Context.Queryable<DbCapabilitySkill>()
            .CountAsync(x => x.OwnerUserId == targetUserId && !x.IsDelete).ConfigureAwait(false);
        var mcpCount = await new CapabilityMcpRepository().Context.Queryable<DbCapabilityMcp>()
            .CountAsync(x => x.OwnerUserId == targetUserId && !x.IsDelete).ConfigureAwait(false);
        var credentialCount = await new GitCredentialRepository().Context.Queryable<DbGitCredential>()
            .CountAsync(x => x.UserId == targetUserId && !x.IsDelete).ConfigureAwait(false);

        var summary = new ProfileSummaryDto(
            user.UserId,
            user.UserName,
            user.DisplayName,
            user.IsAdmin,
            user.IsBuiltIn,
            user.Language,
            user.CreateTime,
            user.LastLoginAt,
            string.Equals(targetUserId, currentUserId, StringComparison.Ordinal),
            workspaceCount,
            sessionCount,
            ruleCount,
            skillCount,
            mcpCount,
            credentialCount,
            user.LockedUntil,
            user.FailedLoginCount);

        return WebApi.OkJson(summary);
    });
}
