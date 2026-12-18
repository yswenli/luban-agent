/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Security
*文件名：UserAuthService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/27
*描述：Web 宿主用户注册、登录与 JWT 签发（内置管理员不可删除）
*
*****************************************************************************/

using LubanAgentCore.PetSocial;

namespace LubanAgentCore.Security;

/// <summary>内置管理员初始化结果。</summary>
/// <param name="Created">本次是否新建了管理员。</param>
/// <param name="InitialPassword">新建时生成的初始密码；配置里显式给了密码或已存在时为 <c>null</c>。</param>
public sealed record AuthBootstrapResult(bool Created, string? InitialPassword);

/// <summary>
/// Web 宿主用户认证：内置管理员、邀请码注册、登录与令牌签发。
/// </summary>
/// <remarks>
/// 只负责用户与令牌本身；请求级鉴权（Cookie / <c>?t=</c> 的放行）由门禁调用
/// <see cref="TryValidateToken"/> 与 <see cref="ValidateAsync"/> 完成。
/// </remarks>
public sealed class UserAuthService
{
    /// <summary>内置管理员用户标识（不可改名、不可删除）。</summary>
    public const string BuiltInAdminUserId = "yswenli";

    /// <summary>内置管理员的显示名。</summary>
    public const string BuiltInAdminDisplayName = "管理员";

    /// <summary>密码最小长度。</summary>
    public const int MinPasswordLength = 8;

    /// <summary>显示名最大长度（列宽 128，这里收紧，避免顶栏与列表被超长文本撑破）。</summary>
    public const int MaxDisplayNameLength = 64;

    private const string UserNamePattern = "^[A-Za-z][A-Za-z0-9._-]{2,31}$";
    private const string InviteAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private const int InviteCodeLength = 8;

    private readonly JwtTokenService _tokens;
    private readonly TimeProvider _time;
    private readonly TimeSpan _lifetime;
    private readonly TimeSpan _maxLifetime;
    private readonly AgentUserRepository _users = new();
    private readonly InviteCodeRepository _invites = new();
    private readonly PetRepository _pets = new();

    /// <summary>创建认证服务。</summary>
    /// <param name="tokens">JWT 签发器。</param>
    /// <param name="lifetime">未勾选「保持登录」时的令牌有效期（随页面活动续期）。</param>
    /// <param name="maxLifetime">勾选「保持登录」后的空闲有效期（每次活动顺延）；<see cref="TimeSpan.Zero"/> 时按 24 小时。</param>
    /// <param name="time">时间源（单测注入）。</param>
    public UserAuthService(JwtTokenService tokens, TimeSpan lifetime, TimeSpan maxLifetime, TimeProvider? time = null)
    {
        _tokens = tokens ?? throw new ArgumentNullException(nameof(tokens));
        if (lifetime <= TimeSpan.Zero)
        {
            throw new ArgumentOutOfRangeException(nameof(lifetime), "令牌有效期必须大于 0");
        }

        if (maxLifetime < TimeSpan.Zero)
        {
            throw new ArgumentOutOfRangeException(nameof(maxLifetime), "会话绝对上限不能为负数");
        }

        _lifetime = lifetime;
        _maxLifetime = maxLifetime;
        _time = time ?? TimeProvider.System;
    }

    /// <summary>未勾选「保持登录」时的令牌有效期（页面活动时剩余过半即续期）。</summary>
    public TimeSpan TokenLifetime => _lifetime;

    /// <summary>勾选「保持登录」后的空闲有效期；配置未给出正数时按 24 小时。</summary>
    public TimeSpan RememberLifetime => _maxLifetime > TimeSpan.Zero ? _maxLifetime : TimeSpan.FromHours(24);

    /// <summary>当前时间（UTC）。</summary>
    public DateTimeOffset Now => _time.GetUtcNow();

    /// <summary>
    /// 确保内置管理员存在；<paramref name="configuredPassword"/> 为空时生成随机初始密码。
    /// </summary>
    /// <param name="configuredPassword">配置中显式指定的管理员密码。</param>
    /// <returns>初始化结果；新建且未配置密码时带回初始密码。</returns>
    /// <exception cref="AuthException">已有同标识账号既不是管理员也不是内置账号（数据被手工改动）。</exception>
    public async Task<AuthBootstrapResult> EnsureBuiltInAdminAsync(string? configuredPassword)
    {
        // 含软删：内置账号被软删后同样占着 user_id 唯一索引，直接新插会撞约束、宿主起不来
        var existing = await _users.GetAnyByUserIdAsync(BuiltInAdminUserId).ConfigureAwait(false);
        if (existing is { IsDelete: false })
        {
            if (!existing.IsBuiltIn || !existing.IsAdmin)
            {
                await _users.UpdateAsync(
                    u => new DbAgentUser { IsBuiltIn = true, IsAdmin = true, UpdateTime = DateTime.Now },
                    u => u.Id == existing.Id).ConfigureAwait(false);
            }

            return new AuthBootstrapResult(false, null);
        }

        var generated = string.IsNullOrWhiteSpace(configuredPassword);
        var password = generated ? CreateRandomPassword() : configuredPassword!.Trim();
        if (password.Length < MinPasswordLength)
        {
            throw new AuthException(400, "管理员密码至少 {min} 位", MinPasswordLength);
        }

        if (existing is not null)
        {
            existing.UserName = BuiltInAdminUserId;
            existing.DisplayName = BuiltInAdminDisplayName;
            existing.PasswordHash = PasswordHasher.Hash(password);
            existing.IsAdmin = true;
            existing.IsBuiltIn = true;
            existing.Disabled = false;
            existing.TokenVersion++;
            existing.FailedLoginCount = 0;
            existing.LockedUntil = null;
            existing.IsDelete = false;
            existing.UpdateTime = DateTime.Now;
            if (!await _users.ReactivateAsync(existing).ConfigureAwait(false))
            {
                // 并发：另一个进程已抢先恢复该行，此时密码以对方写入的为准，不再回报本次生成的初始密码
                return new AuthBootstrapResult(false, null);
            }

            return new AuthBootstrapResult(true, generated ? password : null);
        }

        await _users.InsertAsync(new DbAgentUser
        {
            UserId = BuiltInAdminUserId,
            UserName = BuiltInAdminUserId,
            DisplayName = BuiltInAdminDisplayName,
            PasswordHash = PasswordHasher.Hash(password),
            IsAdmin = true,
            IsBuiltIn = true,
            TokenVersion = 1,
            CreateTime = DateTime.Now
        }).ConfigureAwait(false);

        return new AuthBootstrapResult(true, generated ? password : null);
    }

    /// <summary>
    /// 登录并签发令牌。
    /// </summary>
    /// <param name="userName">登录名。</param>
    /// <param name="password">明文密码。</param>
    /// <param name="rememberMe">是否勾选「保持登录」：是则签发长期令牌并写持久 Cookie。</param>
    /// <returns>用户、令牌与到期时刻。</returns>
    /// <exception cref="AuthException">用户名或密码错误、账号被禁用。</exception>
    public async Task<(DbAgentUser User, string Token, DateTimeOffset ExpiresAt)> LoginAsync(
        string? userName, string? password, bool rememberMe = false)
    {
        if (string.IsNullOrWhiteSpace(userName) || string.IsNullOrEmpty(password))
        {
            throw new AuthException(400, "用户名和密码不能为空");
        }

        var nowUtc = _time.GetUtcNow().UtcDateTime;
        var user = await _users.GetByUserNameAsync(userName).ConfigureAwait(false);

        // 未知用户名同样回通用 401：不落失败计数，否则等于给出用户名字典探测通道
        if (user is null)
        {
            throw new AuthException(401, LoginLockoutPolicy.InvalidCredentialsMessage);
        }

        if (LoginLockoutPolicy.IsLocked(user.LockedUntil, nowUtc))
        {
            throw new AuthException(429, LoginLockoutPolicy.BuildLockedTemplate(user.LockedUntil, nowUtc, out var lockArgs), lockArgs);
        }

        // 上次锁定已到期：从零重新计数，避免「到期后再错一次又锁 30 分钟」
        if (user.LockedUntil is not null || user.FailedLoginCount >= LoginLockoutPolicy.MaxFailedAttempts)
        {
            await _users.ClearLoginFailureAsync(user.UserId).ConfigureAwait(false);
            user.FailedLoginCount = 0;
            user.LockedUntil = null;
        }

        if (!PasswordHasher.Verify(password, user.PasswordHash))
        {
            // 计数用单条 UPDATE 自增拿到真实值，再按规则决定是否落锁定
            var failed = await _users.RegisterLoginFailureAsync(user.UserId).ConfigureAwait(false);
            var lockedUntil = LoginLockoutPolicy.NextLockedUntil(failed, user.LockedUntil, nowUtc);
            if (lockedUntil != user.LockedUntil)
            {
                await _users.SetLoginLockAsync(user.UserId, failed, lockedUntil).ConfigureAwait(false);
            }

            if (LoginLockoutPolicy.IsLocked(lockedUntil, nowUtc))
            {
                throw new AuthException(429, LoginLockoutPolicy.BuildLockedTemplate(lockedUntil, nowUtc, out var lockArgs), lockArgs);
            }

            throw new AuthException(401, LoginLockoutPolicy.InvalidCredentialsMessage);
        }

        if (user.Disabled)
        {
            throw new AuthException(403, "账号已被禁用，请联系管理员");
        }

        // 历史数据修复：早期账号可能把密码误存成显示名，登录时能拿到明文，一比即可判定并回退登录名
        if (!string.IsNullOrWhiteSpace(user.DisplayName)
            && string.Equals(user.DisplayName.Trim(), password, StringComparison.Ordinal))
        {
            await _users.UpdateDisplayNameAsync(user.UserId, user.UserName).ConfigureAwait(false);
            user.DisplayName = user.UserName;
        }

        await _users.TouchLoginAsync(user.UserId, _time.GetUtcNow().UtcDateTime).ConfigureAwait(false);
        user.LastLoginAt = _time.GetUtcNow().UtcDateTime;

        var claims = BuildClaims(user, _time.GetUtcNow(), rememberMe);
        return (user, _tokens.Create(claims), claims.ExpiresAt);
    }

    /// <summary>
    /// 用邀请码注册并签发令牌。
    /// </summary>
    /// <param name="request">注册入参。</param>
    /// <returns>用户、令牌与到期时刻。</returns>
    /// <exception cref="AuthException">入参不合法、邀请码无效或用户名已存在。</exception>
    public async Task<(DbAgentUser User, string Token, DateTimeOffset ExpiresAt)> RegisterAsync(RegisterRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);

        var userName = NormalizeUserName(request.UserName);
        if (!Regex.IsMatch(userName, UserNamePattern, RegexOptions.CultureInvariant))
        {
            throw new AuthException(400, "用户名需以字母开头，3–32 位，只含字母、数字、点、下划线与连字符");
        }

        if (string.Equals(userName, BuiltInAdminUserId, StringComparison.OrdinalIgnoreCase))
        {
            throw new AuthException(409, "该用户名不可用");
        }

        var password = RequirePassword(request.Password);

        // 显示名误填成密码（密码管理器自动填充、手滑粘贴等）时直接拒绝：
        // 落库后它会在账号页与顶栏明文展示口令。
        var requestedDisplayName = (request.DisplayName ?? string.Empty).Trim();
        if (requestedDisplayName.Length > 0
            && string.Equals(requestedDisplayName, password, StringComparison.Ordinal))
        {
            throw new AuthException(400, "显示名不能与密码相同");
        }

        var displayName = SanitizeDisplayName(requestedDisplayName, userName);

        // 桌宠名称可选：填了就是「注册即领养」，留空不建档案（之后可在设置页申请）
        var petName = string.Empty;
        var requestedPetName = (request.PetName ?? string.Empty).Trim();
        if (requestedPetName.Length > 0 && !PetNames.TryValidate(requestedPetName, out petName))
        {
            throw new AuthException(400, "桌宠名称需为 2–10 个字符，且不能含不可见字符");
        }

        // 语言只是展示偏好，非法值不值得让注册失败：按未设置处理
        var language = SupportedLanguages.TryNormalize(request.Language, out var normalizedLanguage)
            ? normalizedLanguage
            : null;

        var code = (request.InviteCode ?? string.Empty).Trim().ToUpperInvariant();
        if (string.IsNullOrEmpty(code))
        {
            throw new AuthException(400, "请填写邀请码");
        }

        var invite = await _invites.GetByCodeAsync(code).ConfigureAwait(false);
        if (invite is null)
        {
            throw new AuthException(400, "邀请码无效");
        }

        if (invite.UsedBy is not null)
        {
            throw new AuthException(409, "邀请码已被使用");
        }

        if (invite.ExpiresAt <= _time.GetUtcNow().UtcDateTime)
        {
            throw new AuthException(400, "邀请码已过期");
        }

        var userId = userName.ToLowerInvariant();
        var existing = await _users.GetAnyByUserIdAsync(userId).ConfigureAwait(false);
        if (existing is { IsDelete: false })
        {
            throw new AuthException(409, "用户名已存在");
        }

        // 桌宠名字先占位再建账号：档案查重键全局唯一，等账号建成才发现重名就得连用户和邀请码一起回滚
        if (petName.Length > 0)
        {
            if (await _pets.IsNameKeyTakenAsync(PetNames.Normalize(petName), userId).ConfigureAwait(false))
            {
                throw new AuthException(409, "桌宠名称已被占用");
            }

            try
            {
                await _pets.UpsertAsync(userId, petName).ConfigureAwait(false);
            }
            catch (InvalidOperationException)
            {
                // 并发同名由唯一索引兜底，仓储已把冲突翻译成 InvalidOperationException
                throw new AuthException(409, "桌宠名称已被占用");
            }
        }

        try
        {
            // 同名账号被删除过时复用那一行：user_id 唯一索引不含删除条件，直接新插会撞约束
            var user = existing ?? new DbAgentUser { UserId = userId, CreateTime = DateTime.Now };
            user.UserName = userName;
            user.DisplayName = displayName;
            user.Language = language;
            user.PasswordHash = PasswordHasher.Hash(password);
            user.IsAdmin = false;
            user.IsBuiltIn = false;
            user.Disabled = false;
            user.TokenVersion = existing is null ? 1 : existing.TokenVersion + 1;
            user.FailedLoginCount = 0;
            user.LockedUntil = null;
            user.LastLoginAt = _time.GetUtcNow().UtcDateTime;
            user.UpdateTime = DateTime.Now;

            try
            {
                if (existing is null)
                {
                    await _users.InsertAsync(user).ConfigureAwait(false);
                }
                else
                {
                    user.IsDelete = false;
                    if (!await _users.ReactivateAsync(user).ConfigureAwait(false))
                    {
                        // 并发：另一个注册已把这一行恢复，按同名占用处理
                        throw new AuthException(409, "用户名已存在");
                    }
                }
            }
            catch (Exception)
            {
                // 并发注册同一用户名：唯一约束在落库时才会失败，回查确认后按 409 返回，避免冒成 500
                if (await _users.GetAnyByUserIdAsync(userId).ConfigureAwait(false) is not null)
                {
                    throw new AuthException(409, "用户名已存在");
                }

                throw;
            }

            // 先建用户再原子占用邀请码：并发下只有一个能抢到，抢不到的账号回滚（软删）
            var claimed = await _invites.TryClaimAsync(code, userId, _time.GetUtcNow().UtcDateTime).ConfigureAwait(false);
            if (!claimed)
            {
                await _users.LogicDeleteAsync(u => u.Id == user.Id).ConfigureAwait(false);
                throw new AuthException(409, "邀请码已被使用");
            }

            var claims = BuildClaims(user, _time.GetUtcNow(), request.RememberMe);
            return (user, _tokens.Create(claims), claims.ExpiresAt);
        }
        catch
        {
            // 账号没建成：释放刚占位的桌宠名字，否则这个名字会被一个不存在的账号长期占住
            if (petName.Length > 0)
            {
                await _pets.DeleteByUserAsync(userId).ConfigureAwait(false);
            }

            throw;
        }
    }

    /// <summary>
    /// 校验令牌签名与有效期（不查库）。
    /// </summary>
    /// <param name="token">JWT。</param>
    /// <param name="claims">校验通过时的声明。</param>
    /// <param name="ignoreExpiry">是否忽略到期时间。</param>
    /// <returns>签名正确且未过期返回 true。</returns>
    public bool TryValidateToken(string? token, out WebTokenClaims? claims, bool ignoreExpiry = false)
        => _tokens.TryValidate(token, out claims, ignoreExpiry);

    /// <summary>
    /// 续签：保留身份与会话起点，只把到期时间往后推。
    /// </summary>
    /// <param name="claims">原声明。</param>
    /// <returns>新 JWT。</returns>
    public string RenewToken(WebTokenClaims claims)
    {
        ArgumentNullException.ThrowIfNull(claims);

        var now = _time.GetUtcNow();
        var expires = ResolveRenewalExpiry(claims, now, _lifetime, RememberLifetime);
        return _tokens.Create(claims with { IssuedAt = now, ExpiresAt = expires });
    }

    /// <summary>
    /// 计算续期后的到期时刻：两种令牌都从当前时刻顺延。
    /// 勾选保持登录的令牌在每次活动时重签，因此页面一直开着就不会掉线；
    /// 关闭页面后没有请求，令牌在最后一次活动 + 窗口时长到期。
    /// </summary>
    /// <param name="claims">原声明。</param>
    /// <param name="now">当前时刻。</param>
    /// <param name="lifetime">未勾选时的短令牌时长。</param>
    /// <param name="rememberLifetime">勾选后的空闲窗口时长。</param>
    /// <returns>续期后的到期时刻。</returns>
    internal static DateTimeOffset ResolveRenewalExpiry(
        WebTokenClaims claims,
        DateTimeOffset now,
        TimeSpan lifetime,
        TimeSpan rememberLifetime)
    {
        ArgumentNullException.ThrowIfNull(claims);
        return now + (claims.RememberMe ? rememberLifetime : lifetime);
    }

    /// <summary>
    /// 按声明复核用户仍然有效：未删除、未禁用、令牌版本一致。
    /// </summary>
    /// <param name="claims">令牌声明。</param>
    /// <returns>用户；无效时为 <c>null</c>。</returns>
    public async Task<DbAgentUser?> ValidateAsync(WebTokenClaims claims)
    {
        ArgumentNullException.ThrowIfNull(claims);

        var user = await _users.GetByUserIdAsync(claims.UserId).ConfigureAwait(false);
        if (user is null || user.Disabled || user.TokenVersion != claims.Version
            || LoginLockoutPolicy.IsManuallyLocked(user.LockedUntil, _time.GetUtcNow().UtcDateTime))
        {
            return null;
        }

        return user;
    }

    /// <summary>按用户标识取用户（未删除）。</summary>
    /// <param name="userId">用户标识。</param>
    /// <returns>用户；不存在时为 <c>null</c>。</returns>
    public Task<DbAgentUser?> GetUserAsync(string userId)
        => _users.GetByUserIdAsync(userId);

    /// <summary>
    /// 为指定用户签发一个入口令牌（供宿主运维入口与二维码使用）。
    /// </summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="rememberMe">是否继承「保持登录」：长期令牌 + 持久 Cookie。</param>
    /// <returns>令牌与到期时刻。</returns>
    /// <exception cref="AuthException">用户不存在。</exception>
    public async Task<(string Token, DateTimeOffset ExpiresAt)> CreateEntryTokenAsync(string userId, bool rememberMe = false)
    {
        var user = await _users.GetByUserIdAsync(userId).ConfigureAwait(false)
                   ?? throw new AuthException(404, "宿主身份对应用户不存在");
        if (user.Disabled)
        {
            throw new AuthException(403, "宿主身份对应账号已被禁用");
        }

        var claims = BuildClaims(user, _time.GetUtcNow(), rememberMe);
        return (_tokens.Create(claims), claims.ExpiresAt);
    }

    /// <summary>
    /// 确保宿主身份对应用户存在（内置管理员已存在时跳过）。
    /// </summary>
    /// <remarks>
    /// <c>--user</c> 指定非默认身份时，数据目录仍按该标识隔离；此账号的密码不对外发放，
    /// 只用于让宿主身份在用户表里有记录、入口令牌能签发。
    /// </remarks>
    /// <param name="userId">宿主身份。</param>
    /// <returns>确保完成的任务。</returns>
    public async Task EnsureHostIdentityAsync(string userId)
    {
        if (string.IsNullOrWhiteSpace(userId)
            || string.Equals(userId, BuiltInAdminUserId, StringComparison.Ordinal))
        {
            return;
        }

        if (await _users.GetByUserIdAsync(userId).ConfigureAwait(false) is not null)
        {
            return;
        }

        await _users.InsertAsync(new DbAgentUser
        {
            UserId = userId,
            UserName = userId,
            DisplayName = userId,
            PasswordHash = PasswordHasher.Hash(CreateRandomPassword()),
            IsAdmin = false,
            IsBuiltIn = false,
            TokenVersion = 1,
            CreateTime = DateTime.Now
        }).ConfigureAwait(false);
    }

    /// <summary>创建邀请码。</summary>
    /// <param name="createdBy">创建者用户标识。</param>
    /// <param name="validDays">有效天数；缺省 7，范围 1–30。</param>
    /// <returns>邀请码信息。</returns>
    public async Task<InviteCodeDto> CreateInviteAsync(string createdBy, int? validDays)
    {
        var days = validDays is >= 1 and <= 30 ? validDays.Value : 7;

        for (var attempt = 0; attempt < 5; attempt++)
        {
            var code = CreateInviteCode();
            if (await _invites.GetByCodeAsync(code).ConfigureAwait(false) is not null)
            {
                continue;
            }

            var entity = new DbInviteCode
            {
                Code = code,
                CreatedBy = createdBy,
                ExpiresAt = _time.GetUtcNow().AddDays(days).UtcDateTime,
                CreateTime = DateTime.Now
            };

            await _invites.InsertAsync(entity).ConfigureAwait(false);
            return ToDto(entity);
        }

        throw new AuthException(500, "邀请码生成失败，请重试");
    }

    /// <summary>列出邀请码（新到旧）。</summary>
    /// <returns>邀请码列表。</returns>
    public async Task<List<InviteCodeDto>> ListInvitesAsync()
    {
        var list = await _invites.ListAsync().ConfigureAwait(false);
        return list.Select(ToDto).ToList();
    }

    /// <summary>
    /// 获取本人可分享的邀请码：已有「未使用、未过期」的直接复用，没有才新建。
    /// </summary>
    /// <remarks>
    /// 固定 7 天有效；每人只保留一条未使用码，反复点击不会在库里堆记录。
    /// 码被邀请对象用掉后失效，下次调用自动换新码。
    /// </remarks>
    /// <param name="userId">当前用户标识。</param>
    /// <returns>邀请码信息。</returns>
    public async Task<InviteCodeDto> GetOrCreateShareInviteAsync(string userId)
    {
        var now = _time.GetUtcNow().UtcDateTime;
        if (await _invites.GetLatestUnusedAsync(userId, now).ConfigureAwait(false) is { } existing)
        {
            return ToDto(existing);
        }

        return await CreateInviteAsync(userId, 7).ConfigureAwait(false);
    }

    /// <summary>作废邀请码（仅限未使用）。</summary>
    /// <param name="code">邀请码。</param>
    /// <returns>作废成功返回 true。</returns>
    public Task<bool> RevokeInviteAsync(string code)
        => _invites.LogicDeleteAsync(c => c.Code == code && c.UsedBy == null);

    /// <summary>删除邀请码（任意状态，软删除后不再出现在列表里）。</summary>
    /// <param name="code">邀请码。</param>
    /// <returns>删除成功返回 true。</returns>
    public Task<bool> DeleteInviteAsync(string code)
        => _invites.LogicDeleteAsync(c => c.Code == code);

    /// <summary>
    /// 修改本人密码：先校验旧密码，成功后递增令牌版本。
    /// </summary>
    /// <remarks>
    /// 令牌版本递增会让所有已签发的旧 JWT 在下次动作校验时失效，因此改密等于把其他设备踢下线；
    /// 当前浏览器需要由调用方换发新 Cookie 才能继续用。
    /// </remarks>
    /// <param name="userId">用户标识。</param>
    /// <param name="oldPassword">当前密码。</param>
    /// <param name="newPassword">新密码。</param>
    /// <returns>令牌版本已递增的用户实体。</returns>
    /// <exception cref="AuthException">用户不存在、旧密码不正确或新密码不合规。</exception>
    public async Task<DbAgentUser> ChangePasswordAsync(string userId, string? oldPassword, string? newPassword)
    {
        var user = await _users.GetByUserIdAsync(userId).ConfigureAwait(false)
                   ?? throw new AuthException(404, "用户不存在");

        if (!PasswordHasher.Verify(oldPassword ?? string.Empty, user.PasswordHash))
        {
            throw new AuthException(400, "当前密码不正确");
        }

        var password = RequirePassword(newPassword);
        await UpdatePasswordAsync(user, password).ConfigureAwait(false);
        return user;
    }

    /// <summary>
    /// 管理员重置他人密码：生成随机新密码并返回一次，旧密码与旧令牌同时失效。
    /// </summary>
    /// <remarks>
    /// 内置管理员的密码默认不能由他人重置：它是最上层账号，被他人重置会绕过「谁掌握宿主」的边界。
    /// 仅在宿主本机离线恢复命令里传 <paramref name="allowBuiltIn"/>=true 才放行。
    /// </remarks>
    /// <param name="targetUserId">被重置的用户标识。</param>
    /// <param name="allowBuiltIn">是否允许重置内置管理员（仅离线恢复使用）。</param>
    /// <returns>新密码明文（仅此一次返回，不落库）。</returns>
    /// <exception cref="AuthException">用户不存在，或目标是内置管理员且未显式放行。</exception>
    public async Task<string> ResetPasswordAsync(string targetUserId, bool allowBuiltIn = false)
    {
        var user = await _users.GetByUserIdAsync(targetUserId).ConfigureAwait(false)
                   ?? throw new AuthException(404, "用户不存在");

        if (user.IsBuiltIn && !allowBuiltIn)
        {
            throw new AuthException(400, "内置管理员的密码不能由他人重置，请由该账号自行修改");
        }

        var password = CreateRandomPassword();
        await UpdatePasswordAsync(user, password).ConfigureAwait(false);
        return password;
    }

    /// <summary>
    /// 管理员解锁：清零失败计数并清除锁定到期时间。
    /// </summary>
    /// <param name="targetUserId">目标用户标识。</param>
    /// <returns>原本处于锁定或计数状态并已清除时返回 true。</returns>
    /// <exception cref="AuthException">用户不存在。</exception>
    public async Task<bool> UnlockAsync(string targetUserId)
    {
        var user = await _users.GetByUserIdAsync(targetUserId).ConfigureAwait(false)
                   ?? throw new AuthException(404, "用户不存在");

        if (user.FailedLoginCount == 0 && user.LockedUntil is null)
        {
            return false;
        }

        await _users.ClearLoginFailureAsync(user.UserId).ConfigureAwait(false);
        user.FailedLoginCount = 0;
        user.LockedUntil = null;
        return true;
    }

    /// <summary>
    /// 管理员手动锁定账号：写入人工锁定并立即作废已有令牌。
    /// </summary>
    /// <remarks>
    /// 写入 <see cref="LoginLockoutPolicy.MaxFailedAttempts"/> 与远晚于自动锁定的到期时间，
    /// 因此已有 <see cref="UnlockAsync"/> 可直接清除人工锁定，无需另写解锁方法。
    /// </remarks>
    /// <param name="targetUserId">目标用户标识。</param>
    /// <returns>锁定成功返回 true。</returns>
    /// <exception cref="AuthException">用户不存在，或目标是内置管理员。</exception>
    public async Task<bool> LockAsync(string targetUserId)
    {
        var user = await _users.GetByUserIdAsync(targetUserId).ConfigureAwait(false)
                   ?? throw new AuthException(404, "用户不存在");

        if (user.IsBuiltIn)
        {
            throw new AuthException(400, "内置管理员不可锁定");
        }

        await _users.SetLoginLockAsync(
            user.UserId,
            LoginLockoutPolicy.MaxFailedAttempts,
            LoginLockoutPolicy.ManualLockUntil(_time.GetUtcNow().UtcDateTime)).ConfigureAwait(false);
        return true;
    }

    /// <summary>
    /// 内置管理员给他人分配角色（管理员 / 普通用户）。
    /// </summary>
    /// <remarks>
    /// 内置管理员自身角色固定，不允许改；调用方（Web 层）另需限制为内置管理员并拒绝修改自己。
    /// 角色改动只更新 <see cref="DbAgentUser.IsAdmin"/>，不递增令牌版本、不踢下线：
    /// 服务端每次鉴权都按库里的值判定，权限立即生效；目标页面刷新后才会更新菜单。
    /// </remarks>
    /// <param name="targetUserId">目标用户标识。</param>
    /// <param name="isAdmin">是否设为管理员。</param>
    /// <returns>更新后的用户信息。</returns>
    /// <exception cref="AuthException">用户不存在，或目标是内置管理员。</exception>
    public async Task<AuthUserDto> SetRoleAsync(string targetUserId, bool isAdmin)
    {
        var user = await _users.GetByUserIdAsync(targetUserId).ConfigureAwait(false)
                   ?? throw new AuthException(404, "用户不存在");

        if (user.IsBuiltIn)
        {
            throw new AuthException(400, "内置管理员的角色不可变更");
        }

        if (user.IsAdmin != isAdmin)
        {
            await _users.UpdateIsAdminAsync(user.UserId, isAdmin).ConfigureAwait(false);
            user.IsAdmin = isAdmin;
        }

        return ToDto(user);
    }

    /// <summary>
    /// 管理员删除他人账号：软删除并立即失效其登录状态。
    /// </summary>
    /// <remarks>
    /// 软删除让审计仍可追溯，同时 <see cref="ValidateAsync"/> 不再返回该用户，已签发的令牌即刻作废。
    /// 账号保存的 Git 凭据里是明文令牌，随账号一起硬删除，避免残留。
    /// 桌宠档案同样硬删除：名字唯一索引只对未删除行生效，但历史行仍占名字，留着会让该名字永久不可用。
    /// 工作区与磁盘文件不动。
    /// </remarks>
    /// <param name="targetUserId">被删除的用户标识。</param>
    /// <exception cref="AuthException">用户不存在，或目标是内置管理员。</exception>
    public async Task DeleteUserAsync(string targetUserId)
    {
        var user = await _users.GetByUserIdAsync(targetUserId).ConfigureAwait(false)
                   ?? throw new AuthException(404, "用户不存在");

        if (user.IsBuiltIn)
        {
            throw new AuthException(400, "内置管理员不可删除");
        }

        await _users.LogicDeleteAsync(u => u.Id == user.Id && !u.IsDelete).ConfigureAwait(false);
        await new GitCredentialRepository().DeleteByUserAsync(user.UserId).ConfigureAwait(false);

        // 桌宠档案与账号生命周期绑定：账号已删，留下的行只会占住名字唯一索引
        await DeletePetProfileAsync(user.UserId).ConfigureAwait(false);
    }

    /// <summary>
    /// 本人注销账号：校验当前密码后软删除，并立即失效其登录状态。
    /// </summary>
    /// <remarks>
    /// 只有内置管理员不能自助注销：它是恢复宿主权限的最后入口，删掉后没人能再管理宿主。
    /// 其余账号（含普通管理员）都允许注销。Git 凭据与桌宠档案随账号删除，工作区与磁盘文件保留。
    /// </remarks>
    /// <param name="userId">当前登录用户标识。</param>
    /// <param name="password">当前密码；用于确认是本人操作。</param>
    /// <exception cref="AuthException">用户不存在、密码不正确，或目标是内置管理员。</exception>
    public async Task DeleteOwnAccountAsync(string userId, string? password)
    {
        var user = await _users.GetByUserIdAsync(userId).ConfigureAwait(false)
                   ?? throw new AuthException(404, "用户不存在");

        if (user.IsBuiltIn)
        {
            throw new AuthException(400, "内置管理员不可注销");
        }

        if (!PasswordHasher.Verify(password ?? string.Empty, user.PasswordHash))
        {
            throw new AuthException(400, "当前密码不正确");
        }

        await _users.LogicDeleteAsync(u => u.Id == user.Id && !u.IsDelete).ConfigureAwait(false);
        await new GitCredentialRepository().DeleteByUserAsync(user.UserId).ConfigureAwait(false);

        // 桌宠档案与账号生命周期绑定：账号已删，留下的行只会占住名字唯一索引
        await DeletePetProfileAsync(user.UserId).ConfigureAwait(false);
    }

    /// <summary>
    /// 尽力删除用户的桌宠档案（账号删除流程内调用）。
    /// </summary>
    /// <remarks>
    /// 账号已经删掉了，宠物清理失败不能反过来把成功操作报成失败，只记日志，孤立行由启动期清理兜底。
    /// 放在核心层是因为账号生命周期属于核心职责：任何宿主都会得到同样的清理，
    /// 而原先只在 Web 侧清理会漏掉非 Web 调用方。
    /// </remarks>
    /// <param name="userId">被删除的用户标识。</param>
    private static async Task DeletePetProfileAsync(string userId)
    {
        try
        {
            await new PetRepository().DeleteByUserAsync(userId).ConfigureAwait(false);
        }
        catch (Exception ex)
        {
            Logger.Error($"删除桌宠档案失败：userId={userId}", ex);
        }
    }

    /// <summary>列出全部未删除用户（管理员视图）。</summary>
    /// <returns>用户列表（按创建时间正序）。</returns>
    public async Task<List<AuthUserDto>> ListUsersAsync()
    {
        var list = await _users.ListAsync().ConfigureAwait(false);
        return list.Select(ToDto).ToList();
    }

    /// <summary>
    /// 修改本人显示名；登录名与用户标识不变。
    /// </summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="displayName">新显示名；空白时回退登录名。</param>
    /// <returns>更新后的用户信息。</returns>
    /// <exception cref="AuthException">用户不存在、显示名超长或与密码相同。</exception>
    public async Task<AuthUserDto> UpdateDisplayNameAsync(string userId, string? displayName)
    {
        var user = await _users.GetByUserIdAsync(userId).ConfigureAwait(false)
                   ?? throw new AuthException(404, "用户不存在");

        var provided = (displayName ?? string.Empty).Trim();
        if (provided.Length > 0 && PasswordHasher.Verify(provided, user.PasswordHash))
        {
            throw new AuthException(400, "显示名不能与密码相同");
        }

        var normalized = SanitizeDisplayName(provided, user.UserName);
        if (!string.Equals(user.DisplayName, normalized, StringComparison.Ordinal))
        {
            await _users.UpdateDisplayNameAsync(user.UserId, normalized).ConfigureAwait(false);
            user.DisplayName = normalized;
        }

        return ToDto(user);
    }

    /// <summary>
    /// 修改本人界面语言。
    /// </summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="language">界面语言代码；必须在 <see cref="SupportedLanguages"/> 白名单内。</param>
    /// <returns>更新后的用户信息。</returns>
    /// <exception cref="AuthException">用户不存在或语言代码不受支持。</exception>
    public async Task<AuthUserDto> UpdateLanguageAsync(string userId, string? language)
    {
        if (!SupportedLanguages.TryNormalize(language, out var normalized))
        {
            throw new AuthException(400, "界面语言不受支持");
        }

        var user = await _users.GetByUserIdAsync(userId).ConfigureAwait(false)
                   ?? throw new AuthException(404, "用户不存在");

        if (!string.Equals(user.Language, normalized, StringComparison.Ordinal))
        {
            await _users.UpdateLanguageAsync(user.UserId, normalized).ConfigureAwait(false);
            user.Language = normalized;
        }

        return ToDto(user);
    }

    /// <summary>把用户实体转成不含密码的传输模型。</summary>
    /// <param name="user">用户实体。</param>
    /// <returns>用户信息。</returns>
    public static AuthUserDto ToDto(DbAgentUser user)
        => new(
            user.UserId,
            user.UserName,
            user.DisplayName,
            user.IsAdmin,
            user.IsBuiltIn,
            user.LastLoginAt,
            user.FailedLoginCount,
            user.LockedUntil,
            user.Language);

    private WebTokenClaims BuildClaims(DbAgentUser user, DateTimeOffset now, bool rememberMe)
    {
        var lifetime = rememberMe ? RememberLifetime : _lifetime;
        var expires = now + lifetime;

        // 未勾选保持登录时只按短令牌 + 活动续期，不设绝对上限；
        // 勾选后每次活动都把空闲窗口顺延一整段，页面开着不会掉线，关闭后从最后一次活动起算。
        return new WebTokenClaims(
            user.UserId,
            user.UserName,
            user.IsAdmin,
            user.TokenVersion,
            now,
            expires,
            now,
            rememberMe);
    }

    private InviteCodeDto ToDto(DbInviteCode code)
        => ToDto(code, _time.GetUtcNow().UtcDateTime);

    /// <summary>把邀请码实体转成传输模型，过期判定使用调用方给出的时间。</summary>
    /// <param name="code">邀请码实体。</param>
    /// <param name="nowUtc">当前时间（UTC）。</param>
    /// <returns>邀请码信息。</returns>
    internal static InviteCodeDto ToDto(DbInviteCode code, DateTime nowUtc)
        => new(
            code.Code,
            code.CreatedBy,
            code.ExpiresAt,
            code.UsedBy,
            code.UsedAt,
            code.ExpiresAt <= nowUtc);

    private static string NormalizeUserName(string? userName)
        => (userName ?? string.Empty).Trim();

    /// <summary>
    /// 收敛显示名：去首尾空白，空白时回退登录名。
    /// </summary>
    /// <param name="value">用户输入。</param>
    /// <param name="userName">登录名（空白时的回退值）。</param>
    /// <returns>可直接落库的显示名。</returns>
    /// <exception cref="AuthException">超过 <see cref="MaxDisplayNameLength"/> 个字符。</exception>
    internal static string SanitizeDisplayName(string? value, string userName)
    {
        var trimmed = (value ?? string.Empty).Trim();
        if (trimmed.Length == 0)
        {
            return userName;
        }

        if (trimmed.Length > MaxDisplayNameLength)
        {
            throw new AuthException(400, "显示名最多 {limit} 个字符", MaxDisplayNameLength);
        }

        return trimmed;
    }

    /// <summary>校验密码长度；不合规直接抛 <see cref="AuthException"/>。</summary>
    /// <param name="password">明文密码。</param>
    /// <returns>原样的密码。</returns>
    private static string RequirePassword(string? password)
    {
        var value = password ?? string.Empty;
        if (value.Length < MinPasswordLength)
        {
            throw new AuthException(400, "密码至少 {min} 位", MinPasswordLength);
        }

        return value;
    }

    /// <summary>换掉密码摘要并递增令牌版本，使旧令牌立即失效。</summary>
    /// <param name="user">目标用户。</param>
    /// <param name="password">新密码明文。</param>
    /// <returns>更新任务。</returns>
    private async Task UpdatePasswordAsync(DbAgentUser user, string password)
    {
        await _users.UpdateAsync(
            u => new DbAgentUser
            {
                PasswordHash = PasswordHasher.Hash(password),
                TokenVersion = user.TokenVersion + 1,
                FailedLoginCount = 0,
                LockedUntil = null,
                UpdateTime = DateTime.Now
            },
            u => u.Id == user.Id).ConfigureAwait(false);

        // 保持内存实体与库一致：调用方随后要按新版本签发令牌
        user.TokenVersion += 1;
        user.FailedLoginCount = 0;
        user.LockedUntil = null;

        // 新密码恰好等于显示名时，显示名会明文泄露口令：回退登录名（显示与「未设置」等价）
        if (!string.IsNullOrWhiteSpace(user.DisplayName)
            && string.Equals(user.DisplayName.Trim(), password, StringComparison.Ordinal))
        {
            await _users.UpdateDisplayNameAsync(user.UserId, user.UserName).ConfigureAwait(false);
            user.DisplayName = user.UserName;
        }
    }

    private static string CreateInviteCode()
    {
        Span<char> buffer = stackalloc char[InviteCodeLength];
        for (var i = 0; i < buffer.Length; i++)
        {
            buffer[i] = InviteAlphabet[RandomNumberGenerator.GetInt32(InviteAlphabet.Length)];
        }

        return new string(buffer);
    }

    private static string CreateRandomPassword()
    {
        const string alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
        Span<char> buffer = stackalloc char[16];
        for (var i = 0; i < buffer.Length; i++)
        {
            buffer[i] = alphabet[RandomNumberGenerator.GetInt32(alphabet.Length)];
        }

        return new string(buffer);
    }
}