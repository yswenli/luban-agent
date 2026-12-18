/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebAuthService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/27
*描述：Web 端登录 / 注册 / 登出与邀请码接口
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 认证接口业务。
/// </summary>
/// <remarks>
/// 登录成功后把 JWT 写进 HttpOnly Cookie（<c>luban_auth</c>），前端拿不到也不落 localStorage；
/// 之后的同源请求由门禁从 Cookie 解出用户身份。
/// </remarks>
public static class WebAuthService
{
    /// <summary>
    /// 登录页公开状态：是否允许注册、当前是否已登录。
    /// </summary>
    /// <remarks>
    /// 内置管理员由宿主启动时创建（<c>Program</c> 调 <c>EnsureBuiltInAdminAsync</c>），
    /// 这里不再查库回填 <c>initialized</c>：公开接口不该让人探测管理员是否已初始化。
    /// </remarks>
    /// <returns>状态。</returns>
    public static Task<ActionResult> StatusAsync() => WebApi.RunAsync(async () =>
    {
        var runtime = WebApi.Runtime;

        AuthUserDto? user = null;
        if (WebApi.CurrentClaims is { } claims
            && await runtime.Auth.ValidateAsync(claims).ConfigureAwait(false) is { } current)
        {
            user = UserAuthService.ToDto(current);
        }
        else if (WebApi.IsBearerRequest
                 && await runtime.Auth.GetUserAsync(runtime.UserId).ConfigureAwait(false) is { } host)
        {
            user = UserAuthService.ToDto(host);
        }

        return WebApi.OkJson(new AuthStatusDto(true, true, user));
    });

    /// <summary>
    /// 登录并下发登录 Cookie。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="LoginRequest"/> JSON。</param>
    /// <returns>用户与到期时刻。</returns>
    public static Task<ActionResult> LoginAsync(string payload) => WebApi.RunAsync(async () =>
    {
        if (!WebApi.TryReadPayload<LoginRequest>(payload, out var request))
        {
            return WebApi.FailJson(400, "请求体不合法");
        }

        try
        {
            var (user, token, expiresAt) = await WebApi.Runtime.Auth
                .LoginAsync(request!.UserName, request.Password, request.RememberMe)
                .ConfigureAwait(false);

            SetAuthCookie(token, request.RememberMe);
            return WebApi.OkJson(new AuthSessionDto(UserAuthService.ToDto(user), expiresAt));
        }
        catch (AuthException ex)
        {
            return WebApi.FailJson(ex.Code, WebApi.L(ex.Message, ex.Args));
        }
    });

    /// <summary>
    /// 凭邀请码注册并下发登录 Cookie。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="RegisterRequest"/> JSON。</param>
    /// <returns>用户与到期时刻。</returns>
    public static Task<ActionResult> RegisterAsync(string payload) => WebApi.RunAsync(async () =>
    {
        if (!WebApi.TryReadPayload<RegisterRequest>(payload, out var request))
        {
            return WebApi.FailJson(400, "请求体不合法");
        }

        try
        {
            var (user, token, expiresAt) = await WebApi.Runtime.Auth
                .RegisterAsync(request!)
                .ConfigureAwait(false);

            SetAuthCookie(token, request!.RememberMe);
            return WebApi.OkJson(new AuthSessionDto(UserAuthService.ToDto(user), expiresAt));
        }
        catch (AuthException ex)
        {
            return WebApi.FailJson(ex.Code, WebApi.L(ex.Message, ex.Args));
        }
    });

    /// <summary>
    /// 登出：清掉登录 Cookie（令牌是无状态的，只能靠客户端不再携带）。
    /// </summary>
    /// <returns>成功壳。</returns>
    public static Task<ActionResult> LogoutAsync() => WebApi.RunAsync(() =>
    {
        WebApi.Response.Headers["Set-Cookie"] = WebHostAccess.BuildClearAuthCookie(IsSecureRequest());
        return Task.FromResult(WebApi.OkJson());
    });

    /// <summary>
    /// 当前登录用户。
    /// </summary>
    /// <returns>用户信息。</returns>
    public static Task<ActionResult> MeAsync() => WebApi.RunGuardedAsync(
        async () =>
        {
            if (WebApi.CurrentClaims is { } claims
                && await WebApi.Runtime.Auth.ValidateAsync(claims).ConfigureAwait(false) is { } user)
            {
                return WebApi.OkJson(UserAuthService.ToDto(user));
            }

            var host = await WebApi.Runtime.Auth.GetUserAsync(WebApi.UserId).ConfigureAwait(false);
            return host is null
                ? WebApi.FailJson(404, "当前身份没有对应用户")
                : WebApi.OkJson(UserAuthService.ToDto(host));
        },
        ensureUser: false);

    /// <summary>
    /// 邀请码列表（仅管理员）。
    /// </summary>
    /// <returns>邀请码列表。</returns>
    public static Task<ActionResult> InvitesAsync() => WebApi.RunGuardedAsync(
        async () =>
        {
            if (await EnsureAdminAsync().ConfigureAwait(false) is { } denied)
            {
                return denied;
            }

            var list = await WebApi.Runtime.Auth.ListInvitesAsync().ConfigureAwait(false);
            return WebApi.OkJson(list);
        },
        ensureUser: false);

    /// <summary>
    /// 创建邀请码（仅管理员）。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="InviteCreateRequest"/> JSON。</param>
    /// <returns>新建的邀请码。</returns>
    public static Task<ActionResult> CreateInviteAsync(string payload) => WebApi.RunGuardedAsync(
        async () =>
        {
            if (await EnsureAdminAsync().ConfigureAwait(false) is { } denied)
            {
                return denied;
            }

            var days = WebApi.TryReadPayload<InviteCreateRequest>(payload, out var request)
                ? request?.ValidDays
                : null;

            try
            {
                var invite = await WebApi.Runtime.Auth.CreateInviteAsync(WebApi.UserId, days).ConfigureAwait(false);
                return WebApi.OkJson(invite);
            }
            catch (AuthException ex)
            {
                return WebApi.FailJson(ex.Code, WebApi.L(ex.Message, ex.Args));
            }
        },
        ensureUser: false);

    /// <summary>
    /// 获取本人可分享的邀请码（任意已登录用户，不限角色）。
    /// </summary>
    /// <remarks>
    /// 已有「未使用、未过期」的码会原样返回，被使用后下次调用自动换新码。
    /// </remarks>
    /// <returns>邀请码。</returns>
    public static Task<ActionResult> ShareInviteAsync() => WebApi.RunGuardedAsync(async () =>
    {
        var invite = await WebApi.Runtime.Auth
            .GetOrCreateShareInviteAsync(WebApi.UserId)
            .ConfigureAwait(false);
        return WebApi.OkJson(invite);
    });

    /// <summary>
    /// 作废邀请码（仅管理员，且只限未使用的）。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="InviteCodeRequest"/> JSON。</param>
    /// <returns>是否作废成功。</returns>
    public static Task<ActionResult> RevokeInviteAsync(string payload) => WebApi.RunGuardedAsync(
        async () =>
        {
            if (await EnsureAdminAsync().ConfigureAwait(false) is { } denied)
            {
                return denied;
            }

            if (!WebApi.TryReadPayload<InviteCodeRequest>(payload, out var request)
                || string.IsNullOrWhiteSpace(request?.Code))
            {
                return WebApi.FailJson(400, "邀请码不能为空");
            }

            var removed = await WebApi.Runtime.Auth
                .RevokeInviteAsync(request!.Code.Trim().ToUpperInvariant())
                .ConfigureAwait(false);
            return removed
                ? WebApi.OkJson()
                : WebApi.FailJson(404, "邀请码不存在或已被使用");
        },
        ensureUser: false);

    /// <summary>
    /// 删除邀请码（仅管理员，任意状态）。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="InviteCodeRequest"/> JSON。</param>
    /// <returns>是否删除成功。</returns>
    public static Task<ActionResult> DeleteInviteAsync(string payload) => WebApi.RunGuardedAsync(
        async () =>
        {
            if (await EnsureAdminAsync().ConfigureAwait(false) is { } denied)
            {
                return denied;
            }

            if (!WebApi.TryReadPayload<InviteCodeRequest>(payload, out var request)
                || string.IsNullOrWhiteSpace(request?.Code))
            {
                return WebApi.FailJson(400, "邀请码不能为空");
            }

            var removed = await WebApi.Runtime.Auth
                .DeleteInviteAsync(request!.Code.Trim().ToUpperInvariant())
                .ConfigureAwait(false);
            return removed
                ? WebApi.OkJson()
                : WebApi.FailJson(404, "邀请码不存在");
        },
        ensureUser: false);

    /// <summary>
    /// 修改本人密码；成功后给当前浏览器换发新 Cookie，其他设备上的旧令牌立即失效。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="ChangePasswordRequest"/> JSON。</param>
    /// <returns>成功壳。</returns>
    public static Task<ActionResult> ChangePasswordAsync(string payload) => WebApi.RunGuardedAsync(
        async () =>
        {
            if (!WebApi.TryReadPayload<ChangePasswordRequest>(payload, out var request) || request is null)
            {
                return WebApi.FailJson(400, "请求体不合法");
            }

            try
            {
                var user = await WebApi.Runtime.Auth
                    .ChangePasswordAsync(WebApi.UserId, request.OldPassword, request.NewPassword)
                    .ConfigureAwait(false);

                // 令牌版本已递增，旧 Cookie 从下一次动作起失效；Bearer 客户端不持有 Cookie，无需换发
                if (!WebApi.IsBearerRequest)
                {
                    var entry = await WebApi.Runtime.Auth
                        .CreateEntryTokenAsync(user.UserId, WebApi.CurrentClaims?.RememberMe == true)
                        .ConfigureAwait(false);
                    SetAuthCookie(entry.Token, WebApi.CurrentClaims?.RememberMe == true);
                }

                return WebApi.OkJson();
            }
            catch (AuthException ex)
            {
                return WebApi.FailJson(ex.Code, WebApi.L(ex.Message, ex.Args));
            }
        },
        ensureUser: false);

    /// <summary>
    /// 修改本人显示名；空值回退登录名，不影响登录名与用户标识。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="UpdateProfileRequest"/> JSON。</param>
    /// <returns>更新后的用户信息。</returns>
    public static Task<ActionResult> UpdateProfileAsync(string payload) => WebApi.RunGuardedAsync(
        async () =>
        {
            if (!WebApi.TryReadPayload<UpdateProfileRequest>(payload, out var request))
            {
                return WebApi.FailJson(400, "请求体不合法");
            }

            try
            {
                var user = await WebApi.Runtime.Auth
                    .UpdateDisplayNameAsync(WebApi.UserId, request!.DisplayName)
                    .ConfigureAwait(false);
                return WebApi.OkJson(user);
            }
            catch (AuthException ex)
            {
                return WebApi.FailJson(ex.Code, WebApi.L(ex.Message, ex.Args));
            }
        },
        ensureUser: false);

    /// <summary>
    /// 修改本人界面语言；只接受白名单内的代码。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="UpdateLanguageRequest"/> JSON。</param>
    /// <returns>更新后的用户信息。</returns>
    public static Task<ActionResult> UpdateLanguageAsync(string payload) => WebApi.RunGuardedAsync(
        async () =>
        {
            if (!WebApi.TryReadPayload<UpdateLanguageRequest>(payload, out var request))
            {
                return WebApi.FailJson(400, "请求体不合法");
            }

            try
            {
                var user = await WebApi.Runtime.Auth
                    .UpdateLanguageAsync(WebApi.UserId, request!.Language)
                    .ConfigureAwait(false);
                return WebApi.OkJson(user);
            }
            catch (AuthException ex)
            {
                return WebApi.FailJson(ex.Code, WebApi.L(ex.Message, ex.Args));
            }
        },
        ensureUser: false);

    /// <summary>
    /// 用户列表（仅管理员）。
    /// </summary>
    /// <returns>全部未删除用户。</returns>
    public static Task<ActionResult> UsersAsync() => WebApi.RunGuardedAsync(
        async () =>
        {
            if (await EnsureAdminAsync().ConfigureAwait(false) is { } denied)
            {
                return denied;
            }

            var list = await WebApi.Runtime.Auth.ListUsersAsync().ConfigureAwait(false);
            return WebApi.OkJson(list);
        },
        ensureUser: false);

    /// <summary>
    /// 重置指定用户密码（仅管理员）；新密码只在本响应里返回一次。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="ResetPasswordRequest"/> JSON。</param>
    /// <returns>被重置的用户与新密码。</returns>
    public static Task<ActionResult> ResetPasswordAsync(string payload) => WebApi.RunGuardedAsync(
        async () =>
        {
            if (await EnsureAdminAsync().ConfigureAwait(false) is { } denied)
            {
                return denied;
            }

            if (!WebApi.TryReadPayload<ResetPasswordRequest>(payload, out var request)
                || string.IsNullOrWhiteSpace(request?.UserId))
            {
                return WebApi.FailJson(400, "用户标识不能为空");
            }

            var userId = request!.UserId.Trim();

            // 自我重置会在响应的同时使当前会话失效；新密码只返回一次，响应丢失即锁死。
            // 本人改密走「修改密码」，那里校验旧密码并在同一响应里换发 Cookie。
            if (string.Equals(userId, WebApi.UserId, StringComparison.Ordinal))
            {
                return WebApi.FailJson(400, "不能重置自己的密码，请使用「修改密码」");
            }

            try
            {
                var password = await WebApi.Runtime.Auth.ResetPasswordAsync(userId).ConfigureAwait(false);
                return WebApi.OkJson(new ResetPasswordResult(userId, password));
            }
            catch (AuthException ex)
            {
                return WebApi.FailJson(ex.Code, WebApi.L(ex.Message, ex.Args));
            }
        },
        ensureUser: false);

    /// <summary>
    /// 内置管理员分配角色：不能改自己，内置管理员自身角色固定。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="SetRoleRequest"/> JSON。</param>
    /// <returns>更新后的用户信息。</returns>
    public static Task<ActionResult> SetRoleAsync(string payload) => WebApi.RunGuardedAsync(
        async () =>
        {
            if (await EnsureBuiltInAdminAsync().ConfigureAwait(false) is { } denied)
            {
                return denied;
            }

            if (!WebApi.TryReadPayload<SetRoleRequest>(payload, out var request)
                || string.IsNullOrWhiteSpace(request?.UserId))
            {
                return WebApi.FailJson(400, "用户标识不能为空");
            }

            var userId = request!.UserId.Trim();

            // 自己的角色不能改：内置管理员是最上层账号，自降后可能没人能再管理宿主。
            if (string.Equals(userId, WebApi.UserId, StringComparison.Ordinal))
            {
                return WebApi.FailJson(400, "不能修改自己的角色");
            }

            try
            {
                var user = await WebApi.Runtime.Auth
                    .SetRoleAsync(userId, request.IsAdmin)
                    .ConfigureAwait(false);
                return WebApi.OkJson(user);
            }
            catch (AuthException ex)
            {
                return WebApi.FailJson(ex.Code, WebApi.L(ex.Message, ex.Args));
            }
        },
        ensureUser: false);

    /// <summary>
    /// 手动锁定指定用户（仅管理员）：写入人工锁定并立即作废其登录状态；不能锁定自己。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="LockAccountRequest"/> JSON。</param>
    /// <returns>成功壳。</returns>
    public static Task<ActionResult> LockAsync(string payload) => WebApi.RunGuardedAsync(
        async () =>
        {
            if (await EnsureAdminAsync().ConfigureAwait(false) is { } denied)
            {
                return denied;
            }

            if (!WebApi.TryReadPayload<LockAccountRequest>(payload, out var request)
                || string.IsNullOrWhiteSpace(request?.UserId))
            {
                return WebApi.FailJson(400, "用户标识不能为空");
            }

            var userId = request!.UserId.Trim();

            if (string.Equals(userId, WebApi.UserId, StringComparison.Ordinal))
            {
                return WebApi.FailJson(400, "不能锁定自己");
            }

            try
            {
                await WebApi.Runtime.Auth.LockAsync(userId).ConfigureAwait(false);
                return WebApi.OkJson(new { locked = true });
            }
            catch (AuthException ex)
            {
                return WebApi.FailJson(ex.Code, WebApi.L(ex.Message, ex.Args));
            }
        },
        ensureUser: false);

    /// <summary>
    /// 解锁指定用户（仅管理员）：清零失败计数并清除锁定。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="UnlockAccountRequest"/> JSON。</param>
    /// <returns>是否清除了锁定状态。</returns>
    public static Task<ActionResult> UnlockAsync(string payload) => WebApi.RunGuardedAsync(
        async () =>
        {
            if (await EnsureAdminAsync().ConfigureAwait(false) is { } denied)
            {
                return denied;
            }

            if (!WebApi.TryReadPayload<UnlockAccountRequest>(payload, out var request)
                || string.IsNullOrWhiteSpace(request?.UserId))
            {
                return WebApi.FailJson(400, "用户标识不能为空");
            }

            try
            {
                var cleared = await WebApi.Runtime.Auth
                    .UnlockAsync(request!.UserId.Trim())
                    .ConfigureAwait(false);
                return WebApi.OkJson(new { unlocked = cleared });
            }
            catch (AuthException ex)
            {
                return WebApi.FailJson(ex.Code, WebApi.L(ex.Message, ex.Args));
            }
        },
        ensureUser: false);

    /// <summary>
    /// 删除指定用户（仅管理员）：软删除账号并立即失效其登录状态；桌宠档案由核心层随账号删除，这里再清本进程的用户状态。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="DeleteUserRequest"/> JSON。</param>
    /// <returns>成功壳。</returns>
    public static Task<ActionResult> DeleteUserAsync(string payload) => WebApi.RunGuardedAsync(
        async () =>
        {
            if (await EnsureAdminAsync().ConfigureAwait(false) is { } denied)
            {
                return denied;
            }

            if (!WebApi.TryReadPayload<DeleteUserRequest>(payload, out var request)
                || string.IsNullOrWhiteSpace(request?.UserId))
            {
                return WebApi.FailJson(400, "用户标识不能为空");
            }

            var userId = request!.UserId.Trim();

            // 删自己会让当前管理员立即掉线，且可能删掉唯一可用账号；本人注销不在本接口范围内。
            if (string.Equals(userId, WebApi.UserId, StringComparison.Ordinal))
            {
                return WebApi.FailJson(400, "不能删除自己的账号");
            }

            try
            {
                await WebApi.Runtime.Auth.DeleteUserAsync(userId).ConfigureAwait(false);

                // 账号真的删掉了才释放进程内状态：宠物档案本身已由核心层随账号删除，
                // 此处清与「本进程」绑定、核心层看不到的部分（桌宠社交状态、用户桶、准备任务与闸门）。
                CleanupDeletedUserState(userId);

                return WebApi.OkJson(new { deleted = true });
            }
            catch (AuthException ex)
            {
                return WebApi.FailJson(ex.Code, WebApi.L(ex.Message, ex.Args));
            }
        },
        ensureUser: false);

    /// <summary>
    /// 注销本人账号：校验当前密码后软删除（桌宠档案由核心层随账号删除），清掉本进程用户状态与登录 Cookie。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="DeleteAccountRequest"/> JSON。</param>
    /// <returns>成功壳。</returns>
    public static Task<ActionResult> DeleteAccountAsync(string payload) => WebApi.RunGuardedAsync(
        async () =>
        {
            if (!WebApi.TryReadPayload<DeleteAccountRequest>(payload, out var request))
            {
                return WebApi.FailJson(400, "请求体不合法");
            }

            var userId = WebApi.UserId;

            try
            {
                await WebApi.Runtime.Auth
                    .DeleteOwnAccountAsync(userId, request!.Password)
                    .ConfigureAwait(false);

                // 与管理员删人一致：宠物档案由核心层随账号删除，这里只清本进程状态（尽力而为，失败不影响结果）
                CleanupDeletedUserState(userId);

                WebApi.Response.Headers["Set-Cookie"] = WebHostAccess.BuildClearAuthCookie(IsSecureRequest());
                return WebApi.OkJson(new { deleted = true });
            }
            catch (AuthException ex)
            {
                return WebApi.FailJson(ex.Code, WebApi.L(ex.Message, ex.Args));
            }
        },
        ensureUser: false);

    /// <summary>把登录令牌写进 HttpOnly Cookie。</summary>
    /// <param name="token">JWT。</param>
    /// <param name="rememberMe">是否勾选「保持登录」：是则写持久 Cookie，关闭浏览器后仍保留。</param>
    private static void SetAuthCookie(string token, bool rememberMe = false)
        => WebApi.Response.Headers["Set-Cookie"] = WebHostAccess.BuildAuthCookie(
            token,
            IsSecureRequest(),
            rememberMe ? (int)WebApi.Runtime.Auth.RememberLifetime.TotalSeconds : null);

    /// <summary>
    /// 账号删除后清理与本进程绑定的用户状态：桌宠社交状态（名字缓存、在线心跳、配对与邀请）
    /// 以及按用户的进程级状态桶、初始化任务与闸门。
    /// </summary>
    /// <remarks>
    /// 桌宠档案本身已由核心层的账号删除流程硬删除，这里不碰数据库，只清核心层看不到的进程内状态。
    /// 每一类各自兜异常：账号已经删掉了，清理失败不能反过来把成功操作报成 500，只记日志。
    /// </remarks>
    /// <param name="userId">被删除的用户标识。</param>
    private static void CleanupDeletedUserState(string userId)
    {
        try
        {
            PetNameCache.Remove(userId);
            WebPetPresenceService.Leave(userId);
            WebPetInviteService.PurgeUser(userId);
        }
        catch (Exception ex)
        {
            AgentWebRuntime.Log($"清理桌宠社交状态失败：userId={userId}，{ex}");
            Logger.Error("清理桌宠社交状态失败", ex);
        }

        try
        {
            // 用户桶里挂着会话/工作区管理器与 Provider 路由；准备任务与闸门按用户索引，一并释放
            WebApi.Runtime.RemoveUser(userId);
            WebApi.Runtime.GetRequiredSingleton<UserContextRegistry>().Remove(userId);
        }
        catch (Exception ex)
        {
            AgentWebRuntime.Log($"清理用户进程级状态失败：userId={userId}，{ex}");
            Logger.Error("清理用户进程级状态失败", ex);
        }
    }

    /// <summary>Cookie 是否要带 <c>Secure</c>：跟请求实际协议走（反代终结 TLS 时看 X-Forwarded-Proto）。</summary>
    /// <returns>HTTPS 返回 true。</returns>
    private static bool IsSecureRequest()
        => string.Equals(
            WebRequestScheme.Resolve(WebApi.Request, WebApi.Runtime.Settings.UseHttps),
            WebRequestScheme.Https,
            StringComparison.Ordinal);

    /// <summary>邀请码与用户管理仅管理员可用；宿主固定令牌视为管理员。</summary>
    /// <returns>拒绝响应；有权限返回 null。</returns>
    private static async Task<ActionResult?> EnsureAdminAsync()
    {
        if (WebApi.IsBearerRequest)
        {
            return null;
        }

        if (WebApi.CurrentClaims is not { } claims
            || await WebApi.Runtime.Auth.ValidateAsync(claims).ConfigureAwait(false) is not { IsAdmin: true })
        {
            return WebApi.FailJson(403, "需要管理员权限");
        }

        return null;
    }

    /// <summary>分配角色仅内置管理员可用；宿主固定令牌视为运维放行。</summary>
    /// <returns>拒绝响应；有权限返回 null。</returns>
    private static Task<ActionResult?> EnsureBuiltInAdminAsync()
        => WebApi.RequireBuiltInAdminAsync("只有内置管理员可以分配角色");
}
