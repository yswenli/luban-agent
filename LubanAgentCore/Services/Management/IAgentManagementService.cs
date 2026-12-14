/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management
*文件名：IAgentManagementService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：Agent 管理契约：列表、详情、保存、删除、发布、复制与分组重命名。
*
*****************************************************************************/

using LubanAgentCore.Services.Management.Models;

namespace LubanAgentCore.Services.Management;

/// <summary>
/// Agent 管理服务。
/// </summary>
/// <remarks>
/// 所有方法按 <paramref name="userId"/> 做归属过滤：他人的私有 Agent 一律按不存在处理。
/// 共享 Agent 只读，他人的唯一写路径是复制。
/// </remarks>
public interface IAgentManagementService
{
    /// <summary>
    /// 列出对当前用户可见的 Agent：自己的全部 + 他人已共享的。
    /// </summary>
    /// <param name="userId">当前用户。</param>
    /// <returns>Agent 列表（含用量摘要与共享作者显示名）。</returns>
    Task<IReadOnlyList<AgentSummary>> ListAsync(string userId);

    /// <summary>
    /// 取 Agent 详情。
    /// </summary>
    /// <param name="userId">当前用户。</param>
    /// <param name="agentId">Agent 标识。</param>
    /// <returns>详情；不存在、已删除或他人私有时为 <c>null</c>。</returns>
    Task<AgentDetail?> GetDetailAsync(string userId, string agentId);

    /// <summary>
    /// 取单个 Agent 的列表行（含用量摘要），不加载能力目录与最近会话。
    /// </summary>
    /// <param name="userId">当前用户。</param>
    /// <param name="agentId">Agent 标识。</param>
    /// <returns>列表行；不存在、已删除或他人私有时为 <c>null</c>。</returns>
    Task<AgentSummary?> GetSummaryAsync(string userId, string agentId);

    /// <summary>
    /// 新建或更新 Agent。
    /// </summary>
    /// <param name="userId">当前用户。</param>
    /// <param name="command">保存命令。</param>
    /// <returns>保存结果；更新时目标不存在或不属于当前用户时为 <c>null</c>。</returns>
    /// <exception cref="AgentNameConflictException">同一用户同一分组内已有同名 Agent。</exception>
    /// <exception cref="ArgumentException">名称为空、超长或默认项目不可用 / 为知识库工作区。</exception>
    Task<SaveAgentResult?> SaveAsync(string userId, SaveAgentCommand command);

    /// <summary>
    /// 只更新名称与分组（重命名 / 移动），不改定义、能力与默认值。
    /// </summary>
    /// <param name="userId">当前用户。</param>
    /// <param name="agentId">Agent 标识。</param>
    /// <param name="name">新名称，同一分组内唯一。</param>
    /// <param name="groupName">目标分组；空串表示未分组。</param>
    /// <returns>更新后的列表行；不存在或非作者时为 <c>null</c>。</returns>
    /// <exception cref="AgentNameConflictException">同一用户同一分组内已有同名 Agent。</exception>
    /// <exception cref="ArgumentException">名称为空、超长或分组名超长。</exception>
    Task<AgentSummary?> PatchMetaAsync(string userId, string agentId, string name, string? groupName);

    /// <summary>
    /// 删除 Agent（软删除）。
    /// </summary>
    /// <param name="userId">当前用户。</param>
    /// <param name="agentId">Agent 标识。</param>
    /// <param name="isAdmin">当前用户是否为管理员。</param>
    /// <returns>是否删除成功；非作者仅管理员可删除他人的共享 Agent。</returns>
    Task<bool> DeleteAsync(string userId, string agentId, bool isAdmin);

    /// <summary>
    /// 发布或取消发布 Agent。
    /// </summary>
    /// <param name="userId">当前用户。</param>
    /// <param name="agentId">Agent 标识。</param>
    /// <param name="shared"><c>true</c> 发布为共享；<c>false</c> 取消发布。</param>
    /// <param name="isAdmin">当前用户是否为管理员。</param>
    /// <returns>更新后的列表行；无权或不可见时为 <c>null</c>。</returns>
    /// <remarks>发布只允许作者；取消发布允许作者或管理员。</remarks>
    Task<AgentSummary?> SetPublishedAsync(string userId, string agentId, bool shared, bool isAdmin);

    /// <summary>
    /// 复制为当前用户的私有 Agent。
    /// </summary>
    /// <param name="userId">当前用户。</param>
    /// <param name="agentId">被复制的 Agent 标识。</param>
    /// <returns>复制出的列表行与清空提示；不存在或不可见时为 <c>null</c>。</returns>
    /// <remarks>复制结果固定为未分组、私有，名称依次追加「副本 N」。</remarks>
    Task<CopyAgentResult?> CopyAsync(string userId, string agentId);

    /// <summary>
    /// 重命名分组；把成员移到未分组即删除分组。
    /// </summary>
    /// <param name="userId">当前用户。</param>
    /// <param name="fromGroupName">原分组名。</param>
    /// <param name="toGroupName">新分组名；空串表示未分组。</param>
    /// <returns>受影响的 Agent 数。</returns>
    /// <exception cref="AgentNameConflictException">目标分组内已有同名 Agent；整批不生效。</exception>
    Task<int> RenameGroupAsync(string userId, string fromGroupName, string toGroupName);
}
