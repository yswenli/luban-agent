/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Models
*文件名：ProfileContracts
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/17
*描述：个人中心账号信息页的概览响应模型
*
*****************************************************************************/

namespace LubanAgentWebHost.Models;

/// <summary>
/// 账号信息页概览：用户资料 + 归属统计。
/// </summary>
/// <param name="UserId">用户标识。</param>
/// <param name="UserName">登录名。</param>
/// <param name="DisplayName">显示名；为空时前端回落到登录名。</param>
/// <param name="IsAdmin">是否管理员。</param>
/// <param name="IsBuiltIn">是否内置账号。</param>
/// <param name="Language">界面语言。</param>
/// <param name="CreatedAt">创建时间。</param>
/// <param name="LastLoginAt">最近登录时间；从未登录为 null。</param>
/// <param name="IsSelf">查看的是否为当前登录用户本人。</param>
/// <param name="WorkspaceCount">所属工作区数。</param>
/// <param name="SessionCount">会话数。</param>
/// <param name="RuleCount">规则条目数。</param>
/// <param name="SkillCount">技能条目数。</param>
/// <param name="McpCount">MCP 条目数。</param>
/// <param name="CredentialCount">Git 凭据数。</param>
/// <param name="LockedUntil">账号锁定到期时间（UTC）；为空表示未锁定。</param>
/// <param name="FailedLoginCount">连续登录失败次数。</param>
public sealed record ProfileSummaryDto(
    string UserId,
    string UserName,
    string? DisplayName,
    bool IsAdmin,
    bool IsBuiltIn,
    string? Language,
    DateTime CreatedAt,
    DateTime? LastLoginAt,
    bool IsSelf,
    int WorkspaceCount,
    int SessionCount,
    int RuleCount,
    int SkillCount,
    int McpCount,
    int CredentialCount,
    DateTime? LockedUntil = null,
    int FailedLoginCount = 0);
