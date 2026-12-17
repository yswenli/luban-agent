/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WorkspaceMapping
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/10
*描述：工作区实体到对外模型的统一映射
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 工作区映射：避免各服务各自复制一遍字段投影。
/// </summary>
public static class WorkspaceMapping
{
    /// <summary>把工作区实体映射为对外模型。</summary>
    /// <param name="workspace">工作区实体。</param>
    /// <returns>对外模型。</returns>
    /// <remarks>
    /// <c>HasGit</c> 来自根目录的一次存在性探测（<see cref="WorkspaceGit.IsRepository"/>）：
    /// 工作区列表、创建 / 重命名 / 删除等所有出参都在这里映射，
    /// 放在单一映射点避免各服务各写一遍、口径不一致。
    /// </remarks>
    public static WorkspaceDto ToDto(WorkspaceInfo workspace) => new(
        workspace.WorkspaceId,
        workspace.Name,
        workspace.RootPath,
        workspace.Type,
        workspace.UserId,
        workspace.ConfigPath,
        workspace.LastActiveAt,
        workspace.IsAuthorized,
        WorkspaceGit.IsRepository(workspace.RootPath),
        string.IsNullOrWhiteSpace(workspace.Visibility) ? WorkspaceVisibility.Private : workspace.Visibility,
        workspace.IsReadOnly);
}