/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services
*文件名：WorkspaceShareMigrator
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：收敛历史共享工作区：同一物理根只保留最早登记者，清理无法区分归属的 Wiki 索引
*
*****************************************************************************/

namespace LubanAgentCore.Services;

/// <summary>
/// 历史共享工作区迁移。
/// </summary>
/// <remarks>
/// 旧版本允许同一 RootPath 被多个用户登记，导致同一 WorkspaceId 下的会话/索引/临时文件无法区分归属。
/// 迁移只保留最早登记者，软删其余记录；共享 WorkspaceId 的 Wiki 索引归属无法判断，统一清空由 owner 重建。
/// 不删除 <c>.luban-agent</c>，避免误删用户技能/规则。
/// </remarks>
public static class WorkspaceShareMigrator
{
    /// <summary>
    /// 执行迁移；返回面向日志的说明。
    /// </summary>
    /// <returns>迁移说明。</returns>
    public static async Task<IReadOnlyList<string>> NormalizeAsync()
    {
        var messages = new List<string>();
        var repo = new WorkspaceRepository();
        var all = await repo.GetAllIncludingDeletedAsync();
        var groups = all
            .Where(w => !w.IsDelete && !string.IsNullOrWhiteSpace(w.RootPath))
            .GroupBy(w => w.RootPath, StringComparer.OrdinalIgnoreCase)
            .Where(g => g.Count() > 1)
            .ToList();

        foreach (var group in groups)
        {
            var ordered = group
                .OrderBy(w => w.CreateTime)
                .ThenBy(w => w.Id)
                .ToList();
            var owner = ordered[0];
            var workspaceId = owner.WorkspaceId;

            foreach (var duplicate in ordered.Skip(1))
            {
                await repo.SoftDeleteByIdAsync(duplicate.Id);
                messages.Add($"共享工作区收敛：root={owner.RootPath}，保留 {owner.UserId}，软删 {duplicate.UserId}");
            }

            // Wiki 表只按 WorkspaceId 存，无法区分 A/B 归属；清空后由 owner 重建。
            await new LlmWikiFileRepository().DeleteByWorkspaceAsync(workspaceId);
            await new LlmWikiChunkRepository().DeleteByWorkspaceAsync(workspaceId);
            messages.Add($"共享工作区 Wiki 索引已清空（归属无法区分）：{owner.RootPath}");
        }

        return messages;
    }
}