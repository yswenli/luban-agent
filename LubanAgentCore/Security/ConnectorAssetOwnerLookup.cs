/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Security
*文件名：ConnectorAssetOwnerLookup
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/17
*描述：连接器资产归属查询（凭据键 -> 归属用户）
*
*****************************************************************************/

namespace LubanAgentCore.Security;

/// <summary>
/// 连接器资产归属查询（<b>单例</b>）：按 <c>connector:&lt;实例名&gt;:&lt;字段&gt;</c> 凭据键解析
/// 资产行归属用户，供 <see cref="CredentialStore"/> 在同步读取路径按归属用户路由凭据。
/// </summary>
/// <remarks>
/// <para>
/// 实例名全局唯一（见 <c>ConnectorAssetStore</c> 名称唯一约束），至多命中一条资产行。
/// 无资产行（文件式声明的旧连接器、非连接器键、格式不符）返回 <c>null</c>，由调用方回落默认用户。
/// </para>
/// <para>
/// 凭据读取是同步路径，这里刻意用同步查询，不在读取路径上 <c>.GetAwaiter().GetResult()</c>。
/// </para>
/// </remarks>
public class ConnectorAssetOwnerLookup
{
    private CapabilityConnectorRepository? _connectors;

    /// <summary>延迟创建仓储：构造查询器本身不触达数据库，仅在真正查询时才解析 ORM。</summary>
    private CapabilityConnectorRepository Connectors => _connectors ??= new CapabilityConnectorRepository();

    /// <summary>
    /// 从归一化后的凭据键拆出连接器实例名。
    /// </summary>
    /// <param name="normalizedKey">归一化后的凭据键。</param>
    /// <param name="instanceName">拆出的实例名（小写）。</param>
    /// <returns>形如 <c>connector:&lt;实例名&gt;:&lt;字段&gt;</c> 且实例名与字段均非空时返回 <c>true</c>。</returns>
    public static bool TryResolveConnectorName(string? normalizedKey, out string instanceName)
    {
        instanceName = string.Empty;
        if (!CredentialKeys.TryParseConnectorKey(normalizedKey, out var name, out var field)
            || string.IsNullOrWhiteSpace(name)
            || string.IsNullOrWhiteSpace(field))
        {
            return false;
        }

        instanceName = name;
        return true;
    }

    /// <summary>
    /// 按归一化后的完整凭据键查归属用户。
    /// </summary>
    /// <param name="normalizedKey">归一化后的凭据键（如 <c>connector:myconn:token</c>）。</param>
    /// <returns>归属用户 id；非连接器键、格式不符或无资产行时返回 <c>null</c>。</returns>
    public virtual string? FindOwnerByKey(string? normalizedKey)
        => TryResolveConnectorName(normalizedKey, out var instanceName)
            ? FindOwnerByName(instanceName)
            : null;

    /// <summary>
    /// 按连接器实例名查归属用户（忽略大小写）。
    /// </summary>
    /// <param name="connectorName">实例名。</param>
    /// <returns>归属用户 id；无资产行时返回 <c>null</c>。</returns>
    public virtual string? FindOwnerByName(string? connectorName)
    {
        if (string.IsNullOrWhiteSpace(connectorName))
        {
            return null;
        }

        var name = connectorName.Trim();
        try
        {
            // 实例名可在资产里保留大小写，而凭据键已归一化为小写，故在内存做忽略大小写匹配
            var rows = Connectors.Context.Queryable<DbCapabilityConnector>()
                .Where(x => !x.IsDelete)
                .ToList();
            var row = rows.FirstOrDefault(x => string.Equals(x.Name, name, StringComparison.OrdinalIgnoreCase));
            return string.IsNullOrWhiteSpace(row?.OwnerUserId) ? null : row!.OwnerUserId;
        }
        catch (Exception ex)
        {
            // 资产表不可用（未初始化/测试环境）时回落默认用户，不阻断凭据读取
            Logger.Debug($"查询连接器资产归属失败，回落默认用户：{name}", ex);
            return null;
        }
    }
}
