/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：ConnectorController
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/17
*描述：连接器实例（资产化）接口
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// 连接器实例接口。归属、可见性与凭据归属判定下沉到 <see cref="IConnectorAssetStore"/>，
/// 本控制器只做路由、参数透传与身份判定。
/// </summary>
public sealed class ConnectorController : Controller
{
    /// <summary>列出已注册的连接器提供方。</summary>
    /// <returns><c>{ items: [{ key, displayName }] }</c>。</returns>
    [HttpGet("connector/providers")]
    public Task<ActionResult> Providers() => WebConnectorService.ProvidersAsync();

    /// <summary>列出连接器实例。</summary>
    /// <param name="owner">管理员视角下按归属用户过滤；留空表示不限。</param>
    /// <returns><c>{ items: ConnectorListItemDto[] }</c>。</returns>
    [HttpGet("connector/list")]
    public Task<ActionResult> List(string? owner = null) => WebConnectorService.ListAsync(owner);

    /// <summary>保存连接器实例（新增或更新）。</summary>
    /// <param name="payload">包装后的 <see cref="ConnectorSaveRequest"/> JSON。</param>
    /// <returns>保存后的条目。</returns>
    [HttpPost("connector/save")]
    public Task<ActionResult> Save(string payload) => WebConnectorService.SaveAsync(payload);

    /// <summary>删除连接器实例（软删除并清理归属用户凭据）。</summary>
    /// <param name="payload">包装后的 <see cref="ConnectorDeleteRequest"/> JSON。</param>
    /// <returns><c>{ deleted: true }</c>。</returns>
    [HttpPost("connector/delete")]
    public Task<ActionResult> Delete(string payload) => WebConnectorService.DeleteAsync(payload);

    /// <summary>测试连接（临时实例初始化一次，不复用缓存）。</summary>
    /// <param name="payload">包装后的 <see cref="ConnectorTestRequest"/> JSON。</param>
    /// <returns><c>{ ok, mcpCount, message }</c>。</returns>
    [HttpPost("connector/test")]
    public Task<ActionResult> Test(string payload) => WebConnectorService.TestAsync(payload);
}
