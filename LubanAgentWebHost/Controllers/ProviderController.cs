/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：ProviderController
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/9
*描述：供应商与模型接口（浏览器端设置页的供应商维护、模型清单维护与全局模型选择）
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// 供应商与模型接口。
/// </summary>
/// <remarks>
/// 只做路由与参数透传，供应商类动作在 <see cref="WebProviderService"/>，
/// 模型清单类动作在 <see cref="WebModelService"/>。
/// <para>
/// 供应商与模型是同一份配置的两个半边（模型必须挂在某个供应商下），因此收在同一个控制器里。
/// 两边各有 <c>List</c> 与 <c>Delete</c>，合并后动作名冲突，故模型侧改名为
/// <see cref="ModelList"/> 与 <see cref="ModelDelete"/>，并用显式路由模板保住
/// <c>/provider/model/*</c> 的层级语义。
/// </para>
/// <para>
/// 模型侧只读本地清单（内置预设 + 缓存 + 自定义），不触发远端刷新；
/// 远端刷新走 <see cref="Models"/>，全局模型选择走 <see cref="Select"/>。
/// </para>
/// </remarks>
public sealed class ProviderController : Controller
{
    // ── 全局模型选择 ──────────────────────────────────────────────────────

    /// <summary>读取全局模型选择。</summary>
    /// <param name="owner">管理员代管时指定查看的用户；普通用户或本人留空。</param>
    /// <returns><c>{ providerId, modelId }</c>；未设置时两者为 null。</returns>
    [HttpGet]
    public Task<ActionResult> Selection(string? owner = null) => WebProviderService.SelectionAsync(owner);

    /// <summary>切换全局模型选择。</summary>
    /// <param name="payload">包装后的 <see cref="ModelSelectRequest"/> JSON。</param>
    /// <returns>切换后的选择。</returns>
    [HttpPost]
    public Task<ActionResult> Select(string payload) => WebProviderService.SelectAsync(payload);

    /// <summary>
    /// 拉取指定供应商的可用模型。
    /// </summary>
    /// <remarks>
    /// 与桌面端设置页「刷新模型」同一入口：有 API Key 时向远端刷新并写入该用户缓存，失败自动回落本地列表；
    /// 没有只读缓存接口可用，所以首屏 bootstrap 拿到的模型可能是空的（缓存未建），由前端在需要时调用本接口补齐。
    /// </remarks>
    /// <param name="providerId">供应商名（即 <c>ProviderConfig.Name</c>）。</param>
    /// <param name="owner">管理员代管时指定查看的用户；普通用户或本人留空。</param>
    /// <returns><c>{ providerId, models }</c>。</returns>
    [HttpGet]
    public Task<ActionResult> Models(string? providerId, string? owner = null) => WebProviderService.ModelsAsync(providerId, owner);

    // ── 供应商维护 ────────────────────────────────────────────────────────

    /// <summary>内置供应商预设清单（「新建」下拉用）。</summary>
    /// <returns><c>{ items }</c>，顺序与框架预设表一致，末项为「自定义」。</returns>
    [HttpGet]
    public Task<ActionResult> Presets() => WebProviderService.PresetsAsync();

    /// <summary>列出供应商（API Key 掩码）。</summary>
    /// <param name="owner">管理员代管时指定查看的用户；普通用户或本人留空。</param>
    /// <returns>供应商清单。</returns>
    [HttpGet]
    public Task<ActionResult> List(string? owner = null) => WebProviderService.ListAsync(owner);

    /// <summary>
    /// 新建或更新供应商。
    /// </summary>
    /// <remarks>
    /// 与桌面端设置页同一语义：同名只更新密钥与基址，显示名 / 超时 / 自定义模型按表单差值落盘；
    /// <see cref="ProviderSaveRequest.ApiKey"/> 留空表示沿用已有密钥（新建时不接受留空）；
    /// 提交 <see cref="ProviderSaveRequest.OriginalName"/> 且与新标识不同时按重命名处理。
    /// </remarks>
    /// <param name="payload">包装后的 <see cref="ProviderSaveRequest"/> JSON。</param>
    /// <returns>保存后的供应商项（密钥仍为掩码）。</returns>
    [HttpPost]
    public Task<ActionResult> Save(string payload) => WebProviderService.SaveAsync(payload);

    /// <summary>删除供应商；当前模型属于该供应商时一并清空选择。</summary>
    /// <param name="payload">包装后的 <see cref="ProviderDeleteRequest"/> JSON。</param>
    /// <returns>空结果。</returns>
    [HttpPost]
    public Task<ActionResult> Delete(string payload) => WebProviderService.DeleteAsync(payload);

    // ── 模型清单维护 ──────────────────────────────────────────────────────

    /// <summary>按供应商列出模型清单。</summary>
    /// <param name="providerId">供应商名；缺省返回全部供应商。</param>
    /// <param name="owner">管理员代管时指定查看的用户；普通用户或本人留空。</param>
    /// <returns>按供应商分组的模型清单。</returns>
    [HttpGet("provider/model/list")]
    public Task<ActionResult> ModelList(string? providerId, string? owner = null) => WebModelService.ListAsync(providerId, owner);

    /// <summary>读取模型能力档案（档位与上下文窗口）。</summary>
    /// <param name="providerId">供应商标识。</param>
    /// <param name="modelId">模型标识。</param>
    /// <param name="owner">管理员代管时指定查看的用户；普通用户或本人留空。</param>
    /// <returns>档案与派生档位。</returns>
    [HttpGet("provider/model/profile")]
    public Task<ActionResult> Profile(string? providerId, string? modelId, string? owner = null)
        => WebModelService.GetProfileAsync(providerId, modelId, owner);

    /// <summary>写入模型能力档案；<c>reset=true</c> 时删除用户登记，恢复内置默认。</summary>
    /// <param name="payload">包装后的 <see cref="ModelProfileSaveRequest"/> JSON。</param>
    /// <returns>写入后的档案。</returns>
    [HttpPost("provider/model/saveProfile")]
    public Task<ActionResult> SaveProfile(string payload) => WebModelService.SaveProfileAsync(payload);

    /// <summary>新增自定义模型。</summary>
    /// <param name="payload">包装后的 <see cref="ModelAddRequest"/> JSON。</param>
    /// <returns>新增后的模型条目。</returns>
    [HttpPost("provider/model/add")]
    public Task<ActionResult> Add(string payload) => WebModelService.AddAsync(payload);

    /// <summary>重命名自定义模型。</summary>
    /// <param name="payload">包装后的 <see cref="ModelRenameRequest"/> JSON。</param>
    /// <returns>重命名后的模型条目。</returns>
    [HttpPost("provider/model/rename")]
    public Task<ActionResult> Rename(string payload) => WebModelService.RenameAsync(payload);

    /// <summary>删除自定义模型。</summary>
    /// <param name="payload">包装后的 <see cref="ModelTargetRequest"/> JSON。</param>
    /// <returns>空结果。</returns>
    [HttpPost("provider/model/delete")]
    public Task<ActionResult> ModelDelete(string payload) => WebModelService.DeleteAsync(payload);
}