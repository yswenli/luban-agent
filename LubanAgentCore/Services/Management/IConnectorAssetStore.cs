/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management
*文件名：IConnectorAssetStore
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/17
*描述：连接器资产存储抽象
*
*****************************************************************************/

namespace LubanAgentCore.Services.Management;

/// <summary>
/// 连接器资产存储。归属、可见性与凭据键读写在此层统一实现，上层不再重复判断。
/// </summary>
public interface IConnectorAssetStore
{
    /// <summary>
    /// 列出连接器资产。管理员可看全部（可按归属过滤）；普通用户看本人 + 公开 + 内置。
    /// </summary>
    /// <param name="currentUserId">当前用户 id。</param>
    /// <param name="isAdmin">当前用户是否管理员。</param>
    /// <param name="ownerFilter">管理员按归属过滤；留空表示不限。</param>
    /// <param name="ct">取消令牌。</param>
    Task<List<ConnectorAssetItem>> ListAsync(string currentUserId, bool isAdmin, string? ownerFilter, CancellationToken ct = default);

    /// <summary>
    /// 读取单个连接器资产；不可读或不存在时返回 null。
    /// </summary>
    Task<ConnectorAssetItem?> GetAsync(long id, string currentUserId, bool isAdmin, CancellationToken ct = default);

    /// <summary>
    /// 供运行时装配：返回启用中且对当前用户可见的资产，映射为框架连接器声明。
    /// 以 <c>connector:&lt;name&gt;:*</c> 凭据键的归属语义读取，只读非敏感参数。
    /// </summary>
    /// <param name="currentUserId">当前用户 id。</param>
    List<ConnectorConfig> ListVisibleConfigs(string currentUserId);

    /// <summary>
    /// 新增或更新连接器资产并写入归属用户凭据；不可写时抛 <see cref="UnauthorizedAccessException"/>，
    /// 校验失败抛 <see cref="ArgumentException"/>，目标用户不存在抛 <see cref="KeyNotFoundException"/>。
    /// </summary>
    Task<ConnectorAssetItem> SaveAsync(ConnectorAssetSaveRequest request, string currentUserId, bool isAdmin, CancellationToken ct = default);

    /// <summary>
    /// 软删除连接器资产并清理归属用户 <c>connector:&lt;name&gt;:*</c> 全部凭据。
    /// </summary>
    Task DeleteAsync(long id, string currentUserId, bool isAdmin, CancellationToken ct = default);
}
