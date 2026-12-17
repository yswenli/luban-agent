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

using System.Collections.Concurrent;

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
/// 查询结果按实例名（忽略大小写）缓存在进程内，资产保存/删除后由 <c>ConnectorAssetStore</c>
/// 调用 <see cref="Invalidate"/> 失效；查库失败的结果不缓存，下次调用重试。
/// </para>
/// </remarks>
public class ConnectorAssetOwnerLookup
{
    /// <summary>无归属用户（无资产行或归属为空）的缓存哨兵，区分「未命中」与「命中但为空」。</summary>
    private const string EmptyOwner = "";

    private readonly ConcurrentDictionary<string, string> _cache = new(StringComparer.OrdinalIgnoreCase);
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
    /// 按连接器实例名查归属用户（忽略大小写，命中后缓存）。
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
        if (_cache.TryGetValue(name, out var cached))
        {
            return cached == EmptyOwner ? null : cached;
        }

        try
        {
            var owner = QueryOwner(name);
            _cache[name] = owner ?? EmptyOwner;
            return owner;
        }
        catch (Exception ex)
        {
            // 资产表不可用（未初始化/测试环境）时回落默认用户，不阻断凭据读取；失败结果不缓存
            Logger.Debug($"查询连接器资产归属失败，回落默认用户：{name}", ex);
            return null;
        }
    }

    /// <summary>
    /// 查库解析实例名的归属用户（忽略大小写）。
    /// </summary>
    /// <param name="connectorName">实例名（已去空白）。</param>
    /// <returns>归属用户 id；无资产行或归属为空时返回 <c>null</c>。</returns>
    protected virtual string? QueryOwner(string connectorName)
    {
        // 只取判断所需的两列，避免把整行实体读进内存；实例名允许的字符均为 ASCII，忽略大小写匹配在内存完成
        var rows = Connectors.Context.Queryable<DbCapabilityConnector>()
            .Where(x => !x.IsDelete)
            .Select(x => new { x.Name, x.OwnerUserId })
            .ToList();
        var row = rows.FirstOrDefault(x => string.Equals(x.Name, connectorName, StringComparison.OrdinalIgnoreCase));
        return string.IsNullOrWhiteSpace(row?.OwnerUserId) ? null : row!.OwnerUserId;
    }

    /// <summary>
    /// 失效指定实例名的归属缓存；资产保存/删除后调用。
    /// </summary>
    /// <param name="connectorName">实例名；空白忽略。</param>
    public virtual void Invalidate(string? connectorName)
    {
        if (string.IsNullOrWhiteSpace(connectorName))
        {
            return;
        }

        _cache.TryRemove(connectorName.Trim(), out _);
    }
}
