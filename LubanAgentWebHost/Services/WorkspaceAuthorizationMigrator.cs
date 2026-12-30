/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WorkspaceAuthorizationMigrator
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/18
*描述：存量工作区补授权：历史「未授权」目录一次性置为已授权
*
*****************************************************************************/

using SqlSugar;

namespace LubanAgentWebHost.Services;

/// <summary>
/// 存量工作区补授权。
/// </summary>
/// <remarks>
/// 项目/知识库在创建时就已授权（新建项目无需再手工点「授权目录访问」），
/// 历史版本创建的记录仍停在 <c>IsAuthorized=false</c>，且界面已无授权入口，
/// 故启动时一次性补成已授权。幂等：只更新未授权的行，重复启动不产生写入。
/// </remarks>
public static class WorkspaceAuthorizationMigrator
{
    /// <summary>
    /// 把当前库内所有未授权工作区标记为已授权；返回面向日志的说明。
    /// </summary>
    /// <returns>迁移说明；无待补记录时为空集合。</returns>
    public static async Task<IReadOnlyList<string>> NormalizeAsync()
    {
        var affected = await new WorkspaceRepository().Context.Updateable<DbWorkspace>()
            .SetColumns(w => w.IsAuthorized == true)
            .SetColumns(w => w.UpdateTime == DateTime.Now)
            .Where(w => !w.IsDelete && !w.IsAuthorized)
            .ExecuteCommandAsync()
            .ConfigureAwait(false);

        return affected > 0
            ? [$"存量工作区补授权：{affected} 个目录标记为已授权"]
            : [];
    }
}
