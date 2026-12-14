/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Repositories
*文件名：ManagedAgentDraftRepository
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：AI Agent 草稿对话仓储（按用户读写、过期清理）
*
*****************************************************************************/

namespace LubanAgentCore.Repositories;

/// <summary>
/// AI Agent 草稿对话仓储契约。
/// </summary>
/// <remarks>
/// 草稿是临时数据：结束创建即物理删除，超过保留期的草稿在下一次开始时清理。
/// </remarks>
public interface IManagedAgentDraftRepository
{
    /// <summary>
    /// 按草稿标识取指定用户的草稿。
    /// </summary>
    /// <param name="draftId">草稿标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <returns>草稿；不存在、不属于该用户或已删除时为 <c>null</c>。</returns>
    Task<DbAgentDraft?> GetAsync(string draftId, string userId);

    /// <summary>
    /// 新增草稿。
    /// </summary>
    /// <param name="draft">草稿实体。</param>
    /// <returns>是否写入成功。</returns>
    Task<bool> InsertAsync(DbAgentDraft draft);

    /// <summary>
    /// 按主键更新草稿。
    /// </summary>
    /// <param name="draft">带主键的草稿实体。</param>
    /// <returns>是否更新到行。</returns>
    Task<bool> UpdateAsync(DbAgentDraft draft);

    /// <summary>
    /// 物理删除指定用户的草稿（结束创建时调用）。
    /// </summary>
    /// <param name="draftId">草稿标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <returns>删除的行数。</returns>
    Task<int> DeleteAsync(string draftId, string userId);

    /// <summary>
    /// 物理删除指定用户在给定时间之前创建的草稿。
    /// </summary>
    /// <param name="userId">归属用户。</param>
    /// <param name="before">保留边界（创建时间早于此值的草稿被删除）。</param>
    /// <returns>删除的行数。</returns>
    Task<int> DeleteExpiredAsync(string userId, DateTime before);
}

/// <summary>
/// AI Agent 草稿对话仓储。
/// </summary>
public class ManagedAgentDraftRepository : AgentRepository<DbAgentDraft>, IManagedAgentDraftRepository
{
    /// <summary>
    /// 创建草稿仓储实例。
    /// </summary>
    /// <param name="tenantId">租户ID，默认使用系统默认租户。</param>
    public ManagedAgentDraftRepository(long tenantId = LuBanOrmConst.DefaultTenantId)
        : base(tenantId)
    {
    }

    /// <inheritdoc />
    public Task<DbAgentDraft?> GetAsync(string draftId, string userId)
        => GetFirstAsync(d => d.DraftId == draftId && d.UserId == userId && !d.IsDelete);

    /// <inheritdoc />
    public new Task<bool> InsertAsync(DbAgentDraft draft) => base.InsertAsync(draft);

    /// <inheritdoc />
    public new Task<bool> UpdateAsync(DbAgentDraft draft) => base.UpdateAsync(draft);

    /// <inheritdoc />
    public Task<int> DeleteAsync(string draftId, string userId)
        => Context.Deleteable<DbAgentDraft>()
            .Where(d => d.DraftId == draftId && d.UserId == userId)
            .ExecuteCommandAsync();

    /// <inheritdoc />
    /// <remarks>用非空的创建时间做边界，避免 UpdateTime 为空的历史行漏清理。</remarks>
    public Task<int> DeleteExpiredAsync(string userId, DateTime before)
        => Context.Deleteable<DbAgentDraft>()
            .Where(d => d.UserId == userId && d.CreateTime < before)
            .ExecuteCommandAsync();
}