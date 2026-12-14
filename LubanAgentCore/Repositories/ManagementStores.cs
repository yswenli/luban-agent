/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Repositories
*文件名：ManagementStores
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/10/27
*描述：管理服务（工作区/会话/LLM Wiki）所需的仓储能力最小抽象。
*
*      目的：管理服务只依赖自己真正用到的方法，既可脱离数据库做单测，
*      也避免把整张 ORM 仓储类型泄漏到服务契约里。
*
*****************************************************************************/

namespace LubanAgentCore.Repositories;

/// <summary>
/// 会话的工作区查询（<c>/session -list</c> 与 Codex 会话树的数据源）。
/// </summary>
public interface ISessionWorkspaceQuery
{
    /// <summary>
    /// 获取工作区下指定用户的有效会话（更新时间倒序）。
    /// </summary>
    /// <param name="workspaceId">工作区标识；为空时返回空列表。</param>
    /// <param name="userId">归属用户。</param>
    Task<List<DbSession>> GetByWorkspaceAsync(string workspaceId, string userId);

    /// <summary>
    /// 取会话绑定的工作区标识。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="userId">归属用户。</param>
    /// <returns>工作区标识；会话不存在、不属于该用户或未绑定工作区时为 null。</returns>
    Task<string?> GetSessionWorkspaceIdAsync(string sessionId, string userId);
}

/// <summary>
/// 工作区共用场景下的会话读取（工作区缓存回收判断跨用户引用）。
/// </summary>
/// <remarks>
/// 与 <see cref="ISessionWorkspaceQuery"/> 分开：后者有 HTTP 客户端实现，本能力只在宿主侧使用，
/// 不应为它新增一条服务端接口。
/// </remarks>
public interface IWorkspaceSharedSessionQuery
{
    /// <summary>
    /// 取绑定到指定工作区的全部会话标识（不按用户过滤）。
    /// </summary>
    /// <remarks>
    /// 同一目录可被多个用户「共用」登记（<c>WorkspaceId</c> 由路径派生，跨用户相同）。
    /// 清理该目录下的附件时，必须把共用者的会话一并计入引用集合，否则会误删他人仍在使用的附件。
    /// </remarks>
    /// <param name="workspaceIds">工作区标识集合。</param>
    /// <returns>会话标识列表；入参为空时返回空列表。</returns>
    Task<IReadOnlyList<string>> GetAllSessionIdsByWorkspacesAsync(IReadOnlyCollection<string> workspaceIds);
}

/// <summary>
/// 会话消息的预览查询（<c>/session -list</c> 的列表预览）。
/// </summary>
public interface ISessionMessageQuery
{
    /// <summary>
    /// 批量取各会话首条用户消息的截断预览。
    /// </summary>
    /// <param name="sessionIds">会话标识集合。</param>
    /// <param name="maxLength">单条预览最大长度。</param>
    /// <returns>会话标识到预览文本的映射；无用户消息的会话不出现。</returns>
    Task<Dictionary<string, string>> GetFirstUserMessagePreviewAsync(IEnumerable<string> sessionIds, int maxLength = 60);
}

/// <summary>
/// 会话消息附件元数据的读取（工作区缓存回收时判断附件是否仍被历史消息引用）。
/// </summary>
public interface ISessionAttachmentQuery
{
    /// <summary>
    /// 批量取会话消息的附件元数据 JSON（仅未删除消息、附件列非空）。
    /// </summary>
    /// <param name="sessionIds">会话标识集合。</param>
    /// <returns>附件元数据 JSON 列表；入参为空时返回空列表。</returns>
    Task<IReadOnlyList<string>> GetAttachmentsJsonAsync(IReadOnlyCollection<string> sessionIds);
}

/// <summary>
/// LLM Wiki 文件索引的读取与按工作区清理。
/// </summary>
public interface ILlmWikiFileStore
{
    /// <summary>获取工作区内有效的已索引文件（索引时间倒序）。</summary>
    /// <param name="workspaceId">工作区标识。</param>
    Task<List<DbLlmWikiFile>> GetByWorkspaceAsync(string workspaceId);

    /// <summary>物理删除工作区的全部文件索引。</summary>
    /// <param name="workspaceId">工作区标识。</param>
    Task DeleteByWorkspaceAsync(string workspaceId);
}

/// <summary>
/// LLM Wiki 切块索引的计数与按工作区清理。
/// </summary>
public interface ILlmWikiChunkStore
{
    /// <summary>获取工作区有效切块数量。</summary>
    /// <param name="workspaceId">工作区标识。</param>
    Task<int> CountByWorkspaceAsync(string workspaceId);

    /// <summary>物理删除工作区的全部切块。</summary>
    /// <param name="workspaceId">工作区标识。</param>
    Task DeleteByWorkspaceAsync(string workspaceId);
}