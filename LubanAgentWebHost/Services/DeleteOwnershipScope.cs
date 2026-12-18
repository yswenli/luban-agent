/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：DeleteOwnershipScope
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/18
*描述：删除会话/工作区的归属判定——把「本人可删、他人需管理员」的规则集中成纯计算，
*      供 Web 服务与单测共用，避免规则散落在请求处理流程里。
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>删除操作的归属判定结果。</summary>
public enum DeleteOwnershipOutcome
{
    /// <summary>允许删除，按目标归属用户创建请求作用域后执行。</summary>
    Allowed,

    /// <summary>资源不存在。</summary>
    NotFound,

    /// <summary>资源属于他人且当前用户不是管理员。</summary>
    Forbidden
}

/// <summary>
/// 删除会话/工作区的归属判定：本人可删，管理员可删任何人的，其余拒绝。
/// </summary>
/// <remarks>
/// 用户隔离服务按请求作用域里的用户身份构造，因此允许删除时必须返回真实归属用户，
/// 由调用方以该用户创建作用域执行物理清理，否则清理器仍按当前用户过滤而删不掉目标数据。
/// </remarks>
public sealed record DeleteOwnershipScope
{
    /// <summary>判定结果。</summary>
    public DeleteOwnershipOutcome Outcome { get; init; }

    /// <summary>允许删除时用于创建请求作用域的归属用户；其余结果为 null。</summary>
    public string? TargetUserId { get; init; }

    /// <summary>
    /// 按资源归属与当前身份解析删除权限。
    /// </summary>
    /// <param name="ownerUserId">资源归属用户；null 或空白表示资源不存在。</param>
    /// <param name="currentUserId">当前请求用户。</param>
    /// <param name="isAdmin">当前请求用户是否管理员。</param>
    /// <returns>判定结果；允许删除时带出目标归属用户。</returns>
    public static DeleteOwnershipScope Resolve(string? ownerUserId, string currentUserId, bool isAdmin)
    {
        if (string.IsNullOrWhiteSpace(ownerUserId))
        {
            return new DeleteOwnershipScope { Outcome = DeleteOwnershipOutcome.NotFound };
        }

        var owner = ownerUserId.Trim();
        var self = string.Equals(owner, currentUserId.Trim(), StringComparison.Ordinal);
        if (!self && !isAdmin)
        {
            return new DeleteOwnershipScope { Outcome = DeleteOwnershipOutcome.Forbidden };
        }

        return new DeleteOwnershipScope
        {
            Outcome = DeleteOwnershipOutcome.Allowed,
            TargetUserId = owner
        };
    }
}
