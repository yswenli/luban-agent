/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Repositories
*文件名：AgentUserRepository
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/27
*描述：Web 宿主用户仓储
*
*****************************************************************************/

namespace LubanAgentCore.Repositories;

/// <summary>
/// Web 宿主用户仓储。
/// </summary>
public class AgentUserRepository : AgentRepository<DbAgentUser>
{
    /// <summary>创建仓储。</summary>
    /// <param name="tenantId">租户ID，默认使用系统默认租户。</param>
    public AgentUserRepository(long tenantId = LuBanOrmConst.DefaultTenantId)
        : base(tenantId)
    {
    }

    /// <summary>按用户标识查找（未删除）。</summary>
    /// <param name="userId">用户标识。</param>
    /// <returns>用户；不存在时为 <c>null</c>。</returns>
    public Task<DbAgentUser?> GetByUserIdAsync(string userId)
        => GetFirstAsync(u => u.UserId == userId && !u.IsDelete);

    /// <summary>批量取用户显示名，键为用户标识。</summary>
    /// <param name="userIds">用户标识集合。</param>
    /// <returns>显示名映射；不存在的用户不返回。</returns>
    public async Task<IReadOnlyDictionary<string, string>> GetDisplayNamesAsync(
        IReadOnlyCollection<string> userIds)
    {
        var ids = userIds.Where(id => !string.IsNullOrWhiteSpace(id)).Distinct(StringComparer.Ordinal).ToList();
        if (ids.Count == 0) return new Dictionary<string, string>(StringComparer.Ordinal);

        var users = await AsQueryable()
            .Where(u => ids.Contains(u.UserId) && !u.IsDelete)
            .Select(u => new { u.UserId, u.UserName, u.DisplayName })
            .ToListAsync()
            .ConfigureAwait(false);

        return users.ToDictionary(
            u => u.UserId,
            u => string.IsNullOrWhiteSpace(u.DisplayName) ? u.UserName : u.DisplayName!,
            StringComparer.Ordinal);
    }

    /// <summary>按用户标识查找（含已删除，仅用于注册时判重）。</summary>
    /// <remarks>
    /// 必须绕开软删过滤器：<c>user_id</c> 上的唯一索引不含删除条件，软删行仍占着登录名，
    /// 若这里看不到它就判为可注册，插入必然撞唯一约束。
    /// 只清 <see cref="IDeletedFilter"/>，保留租户等其它全局过滤器，避免跨租户误判。
    /// </remarks>
    /// <param name="userId">用户标识。</param>
    /// <returns>用户；不存在时为 <c>null</c>。</returns>
    public async Task<DbAgentUser?> GetAnyByUserIdAsync(string userId)
        => await AsQueryable()
            .ClearFilter<IDeletedFilter>()
            .Where(u => u.UserId == userId)
            .FirstAsync()
            .ConfigureAwait(false);

    /// <summary>用给定内容整体覆盖一行并把软删标记恢复为未删除。</summary>
    /// <remarks>
    /// 走实体更新而不是 <c>SetColumns</c>：后者会被自动附加的 <c>is_delete = 0</c> 更新过滤器挡掉，
    /// 对软删行的实际影响行数为 0。
    /// </remarks>
    /// <param name="user">已带主键与完整字段的用户行。</param>
    /// <returns>更新到行返回 true；该行已被别人恢复或消失时返回 false。</returns>
    public Task<bool> ReactivateAsync(DbAgentUser user)
        => UpdateAsync(user, u => u.Id == user.Id && u.IsDelete == true);

    /// <summary>按登录名查找（大小写不敏感，未删除）。</summary>
    /// <param name="userName">登录名。</param>
    /// <returns>用户；不存在时为 <c>null</c>。</returns>
    public Task<DbAgentUser?> GetByUserNameAsync(string userName)
    {
        var normalized = userName.Trim().ToLowerInvariant();
        return GetFirstAsync(u => u.UserId == normalized && !u.IsDelete);
    }

    /// <summary>列出全部未删除用户。</summary>
    /// <returns>用户列表。</returns>
    public Task<List<DbAgentUser>> ListAsync()
        => AsQueryable()
            .Where(u => !u.IsDelete)
            .OrderBy(u => u.CreateTime)
            .ToListAsync();

    /// <summary>记录一次成功登录，同时清零失败计数与锁定状态。</summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="at">登录时间（UTC）。</param>
    /// <returns>是否更新到行。</returns>
    public Task<bool> TouchLoginAsync(string userId, DateTime at)
        => UpdateAsync(
            u => new DbAgentUser
            {
                LastLoginAt = at,
                FailedLoginCount = 0,
                LockedUntil = null,
                UpdateTime = DateTime.Now
            },
            u => u.UserId == userId && !u.IsDelete);

    /// <summary>失败计数原子加一，并返回加一后的真实值。</summary>
    /// <remarks>
    /// 计数用单条 UPDATE 自增，避免并发登录各读各写漏计；读取回真实值后再由业务层决定是否落锁定。
    /// </remarks>
    /// <param name="userId">用户标识。</param>
    /// <returns>本次失败后的连续失败次数；用户不存在时为 0。</returns>
    public async Task<int> RegisterLoginFailureAsync(string userId)
    {
        await Context.Updateable<DbAgentUser>()
            .SetColumns(u => u.FailedLoginCount == u.FailedLoginCount + 1)
            .SetColumns(u => u.UpdateTime == DateTime.Now)
            .Where(u => u.UserId == userId && !u.IsDelete)
            .ExecuteCommandAsync()
            .ConfigureAwait(false);

        var user = await GetByUserIdAsync(userId).ConfigureAwait(false);
        return user?.FailedLoginCount ?? 0;
    }

    /// <summary>写入失败计数与锁定到期时间。</summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="failedCount">失败次数。</param>
    /// <param name="lockedUntil">锁定到期时间（UTC）；为空表示未锁定。</param>
    /// <returns>是否更新到行。</returns>
    public Task<bool> SetLoginLockAsync(string userId, int failedCount, DateTime? lockedUntil)
        => UpdateAsync(
            u => new DbAgentUser
            {
                FailedLoginCount = failedCount,
                LockedUntil = lockedUntil,
                UpdateTime = DateTime.Now
            },
            u => u.UserId == userId && !u.IsDelete);

    /// <summary>清零失败计数并解除锁定（管理员解锁、锁定到期后重新计数、改密重置）。</summary>
    /// <param name="userId">用户标识。</param>
    /// <returns>是否更新到行。</returns>
    public Task<bool> ClearLoginFailureAsync(string userId)
        => UpdateAsync(
            u => new DbAgentUser { FailedLoginCount = 0, LockedUntil = null, UpdateTime = DateTime.Now },
            u => u.UserId == userId && !u.IsDelete);

    /// <summary>修改显示名。</summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="displayName">显示名（非空；空白已在业务层回退登录名）。</param>
    /// <returns>是否更新到行。</returns>
    public Task<bool> UpdateDisplayNameAsync(string userId, string displayName)
        => UpdateAsync(
            u => new DbAgentUser { DisplayName = displayName, UpdateTime = DateTime.Now },
            u => u.UserId == userId && !u.IsDelete);

    /// <summary>修改界面语言。</summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="language">界面语言代码（已由业务层校验）。</param>
    /// <returns>是否更新到行。</returns>
    public Task<bool> UpdateLanguageAsync(string userId, string language)
        => UpdateAsync(
            u => new DbAgentUser { Language = language, UpdateTime = DateTime.Now },
            u => u.UserId == userId && !u.IsDelete);

    /// <summary>修改角色（是否管理员）。</summary>
    /// <param name="userId">用户标识。</param>
    /// <param name="isAdmin">是否管理员。</param>
    /// <returns>是否更新到行。</returns>
    public Task<bool> UpdateIsAdminAsync(string userId, bool isAdmin)
        => UpdateAsync(
            u => new DbAgentUser { IsAdmin = isAdmin, UpdateTime = DateTime.Now },
            u => u.UserId == userId && !u.IsDelete);
}
