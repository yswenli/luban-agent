/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management
*文件名：ICapabilityStore
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：能力资产存储抽象
*
*****************************************************************************/

namespace LubanAgentCore.Services.Management;

/// <summary>
/// 能力资产存储。归属过滤在此层统一实现，上层不再重复判断。
/// </summary>
public interface ICapabilityStore
{
    /// <summary>
    /// 列出能力条目。管理员可看全部；普通用户看本人 + 公开 + 系统。
    /// </summary>
    /// <param name="kind">类别：rule / skill / mcp。</param>
    /// <param name="currentUserId">当前用户 id。</param>
    /// <param name="isAdmin">当前用户是否管理员。</param>
    /// <param name="ownerFilter">管理员视角下按归属用户过滤；留空表示不限。</param>
    /// <param name="ct">取消令牌。</param>
    /// <param name="desensitize">是否对 MCP 凭据字段脱敏。Web 展示需脱敏；运行时读取须传 false 取明文。</param>
    Task<List<CapabilityListItem>> ListAsync(string kind, string currentUserId, bool isAdmin, string? ownerFilter, CancellationToken ct = default, bool desensitize = true);

    /// <summary>
    /// 读取单个能力条目；不可读时返回 null。
    /// </summary>
    Task<CapabilityListItem?> GetAsync(string kind, long id, string currentUserId, bool isAdmin, CancellationToken ct = default);

    /// <summary>
    /// 新增或更新能力条目；不可写时抛 <see cref="UnauthorizedAccessException"/>。
    /// </summary>
    Task<CapabilityListItem> SaveAsync(string kind, CapabilitySaveRequest request, string currentUserId, bool isAdmin, CancellationToken ct = default);

    /// <summary>
    /// 删除能力条目（软删除）；不可写时抛 <see cref="UnauthorizedAccessException"/>。
    /// </summary>
    Task DeleteAsync(string kind, long id, string currentUserId, bool isAdmin, CancellationToken ct = default);

    /// <summary>
    /// 列出全部归属用户，供管理员切换视角。
    /// </summary>
    Task<List<CapabilityOwnerInfo>> ListOwnersAsync(CancellationToken ct = default);

    /// <summary>
    /// 覆盖写入技能附件（目录树文件）。不属于任何归属判断，调用方须先校验可写。
    /// </summary>
    Task SaveSkillFilesAsync(long skillId, IReadOnlyList<CapabilitySkillFileInput> files, CancellationToken ct = default);
}