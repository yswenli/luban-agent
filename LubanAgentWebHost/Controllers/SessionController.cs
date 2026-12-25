/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：SessionController
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/5
*描述：会话接口：列表 / 详情 / 增删改 / 消息 / 统计
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// 会话接口。
/// </summary>
/// <remarks>
/// 只做路由与参数透传，业务在 <see cref="WebSessionService"/>。
/// 会话归属校验统一走 <see cref="SessionRepository.GetOwnerUserIdAsync"/>：
/// 不存在按 404、不属于当前用户按 403，与对话接口同口径。
/// </remarks>
public sealed class SessionController : Controller
{
    /// <summary>当前用户的会话列表。</summary>
    /// <returns>会话列表。</returns>
    [HttpGet]
    public Task<ActionResult> List() => WebSessionService.ListAsync();

    /// <summary>当前用户的会话摘要列表（含工作区与模型，浏览器端会话列表用）。</summary>
    /// <returns>按更新时间倒序的会话摘要。</returns>
    [HttpGet]
    public Task<ActionResult> ListDetailed() => WebSessionService.ListDetailedAsync();

    /// <summary>当前用户的会话摘要分页列表（页码从 1 开始）。</summary>
    /// <param name="page">页码；缺省 1。</param>
    /// <param name="pageSize">页容量；缺省 12，上限 50。</param>
    /// <returns>会话摘要分页结果。</returns>
    [HttpGet]
    public Task<ActionResult> ListPage(string? page, string? pageSize)
        => WebSessionService.ListPageAsync(page, pageSize);

    /// <summary>指定工作区下的会话列表（更新时间倒序）。</summary>
    /// <param name="workspaceId">工作区标识。</param>
    /// <returns>会话列表。</returns>
    [HttpGet]
    public Task<ActionResult> ListByWorkspace(string? workspaceId) => WebSessionService.ListByWorkspaceAsync(workspaceId);

    /// <summary>批量取各会话首条用户消息预览。</summary>
    /// <param name="sessionIds">逗号分隔的会话标识。</param>
    /// <param name="maxLength">预览最大长度；缺省 60。</param>
    /// <returns>会话标识到预览文本的映射。</returns>
    [HttpGet]
    public Task<ActionResult> Previews(string? sessionIds, string? maxLength)
        => WebSessionService.PreviewsAsync(sessionIds, maxLength);

    /// <summary>搜索当前用户的会话标题与消息正文。</summary>
    /// <param name="query">关键词。</param>
    /// <param name="workspaceId">可选工作区过滤。</param>
    /// <param name="scope">all / title / content。</param>
    /// <returns>命中的会话、次数与上下文片段。</returns>
    [HttpGet]
    public Task<ActionResult> Search(string? query, string? workspaceId, string? scope)
        => WebSessionSearchService.SearchAsync(query, workspaceId, scope);

    /// <summary>按标识取会话。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <returns>会话详情。</returns>
    [HttpGet]
    public Task<ActionResult> Get(string? sessionId) => WebSessionService.GetAsync(sessionId);

    /// <summary>当前活动会话。</summary>
    /// <returns>会话详情；尚未确定活动会话时 data 为 null。</returns>
    /// <remarks>
    /// 远程模式下客户端不持有会话数据，据此刷新本地镜像。
    /// </remarks>
    [HttpGet]
    public Task<ActionResult> Current() => WebSessionService.CurrentAsync();

    /// <summary>会话绑定的工作区标识。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <returns>工作区标识；会话不存在或未绑定工作区时 data 为 null。</returns>
    [HttpGet]
    public Task<ActionResult> WorkspaceId(string? sessionId) => WebSessionService.WorkspaceIdAsync(sessionId);

    /// <summary>新建会话。</summary>
    /// <param name="payload">包装后的 <see cref="SessionCreateRequest"/> JSON；必须带 <c>workspaceId</c>。</param>
    /// <returns>新会话。</returns>
    [HttpPost]
    public Task<ActionResult> Create(string payload) => WebSessionService.CreateAsync(payload);

    /// <summary>删除会话。</summary>
    /// <param name="payload">包装后的 <see cref="SessionIdRequest"/> JSON。</param>
    /// <returns>删除结果。</returns>
    [HttpPost]
    public Task<ActionResult> Delete(string payload) => WebSessionService.DeleteAsync(payload);

    /// <summary>重命名会话。</summary>
    /// <param name="payload">包装后的 <see cref="SessionRenameRequest"/> JSON。</param>
    /// <returns>重命名结果。</returns>
    [HttpPost]
    public Task<ActionResult> Rename(string payload) => WebSessionService.RenameAsync(payload);

    /// <summary>会话消息。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="limit">限制条数；缺省取全部。</param>
    /// <param name="view">视图口径：<c>web</c> 时启用投影；缺省为旧口径。</param>
    /// <returns>消息列表。</returns>
    [HttpGet]
    public Task<ActionResult> Messages(string? sessionId, string? limit, string? view)
        => WebSessionService.MessagesAsync(sessionId, limit, view);

    /// <summary>会话历史分页（Web 首屏 30 条，向上翻页 30 条）。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="limit">单页条数；缺省 30。</param>
    /// <param name="beforeId">游标：取严格早于该消息 Id 的更早一页。</param>
    /// <param name="view">视图口径：<c>web</c> 默认，<c>legacy</c> 返回旧字段。</param>
    /// <returns>分页结果。</returns>
    [HttpGet]
    public Task<ActionResult> History(string? sessionId, string? limit, string? beforeId, string? view)
        => WebSessionService.HistoryAsync(sessionId, limit, beforeId, view);

    /// <summary>会话最近 N 条消息。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="count">条数；缺省 20。</param>
    /// <param name="view">视图口径：<c>web</c> 时启用投影；缺省为旧口径。</param>
    /// <returns>消息列表（时间正序）。</returns>
    [HttpGet]
    public Task<ActionResult> LatestMessages(string? sessionId, string? count, string? view)
        => WebSessionService.LatestMessagesAsync(sessionId, count, view);

    /// <summary>会话活跃消息（未压缩）。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <returns>消息列表。</returns>
    [HttpGet]
    public Task<ActionResult> ActiveMessages(string? sessionId) => WebSessionService.ActiveMessagesAsync(sessionId);

    /// <summary>导出会话（Markdown 文件流下载）。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <returns>Markdown 文件流（Content-Disposition 附件）；失败为 JSON 错误壳。</returns>
    [HttpGet]
    public Task<ActionResult> Export(string? sessionId) => WebSessionService.ExportAsync(sessionId);

    /// <summary>追加一条消息。</summary>
    /// <param name="payload">包装后的 <see cref="SessionAddMessageRequest"/> JSON。</param>
    /// <returns>新消息。</returns>
    [HttpPost]
    public Task<ActionResult> AddMessage(string payload) => WebSessionService.AddMessageAsync(payload);

    /// <summary>标记消息为已压缩。</summary>
    /// <param name="payload">包装后的 <see cref="SessionCompactionRequest"/> JSON。</param>
    /// <returns>标记结果。</returns>
    [HttpPost]
    public Task<ActionResult> MarkCompacted(string payload) => WebSessionService.MarkCompactedAsync(payload);

    /// <summary>会话统计。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <returns>统计信息。</returns>
    [HttpGet]
    public Task<ActionResult> Stats(string? sessionId) => WebSessionService.StatsAsync(sessionId);

    /// <summary>全局统计。</summary>
    /// <param name="days">限定最近 N 天；缺省统计全部。</param>
    /// <returns>全局统计。</returns>
    [HttpGet]
    public Task<ActionResult> GlobalStats(string? days) => WebSessionService.GlobalStatsAsync(days);

    /// <summary>单个会话的逐轮 Token 用量。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <returns>会话用量与轮次列表。</returns>
    [HttpGet]
    public Task<ActionResult> Usage(string? sessionId) => WebSessionService.UsageAsync(sessionId);

    /// <summary>当前会话的输入构成估算（P0：审计字符画像聚合，懒加载）。</summary>
    /// <param name="sessionId">会话标识。</param>
    /// <returns>输入构成明细（system/工具定义/历史/工具结果）；审计不可用时 Available=false。</returns>
    [HttpGet]
    public Task<ActionResult> UsageBreakdown(string? sessionId) => WebSessionService.UsageBreakdownAsync(sessionId);

    /// <summary>全部会话的 Token 用量总览。</summary>
    /// <param name="limit">最多返回的会话数；缺省 200。</param>
    /// <param name="owner">管理员视角下指定查看的用户；留空在管理员下表示全部用户，非管理员传入无效。</param>
    /// <param name="range">时间区间：today / 7d / 30d / all；缺省或 all 保持全历史口径。</param>
    /// <returns>总览与逐会话轮次列表。</returns>
    [HttpGet]
    public Task<ActionResult> UsageOverview(string? limit, string? owner = null, string? range = null) => WebSessionService.UsageOverviewAsync(limit, owner, range);

    /// <summary>按项目（工作区）汇总的词元用量。</summary>
    /// <param name="range">时间区间：today / 7d / 30d / all；缺省或 all 为全历史口径。</param>
    /// <returns>逐项目用量（会话累计 + 项目级辅助调用）。</returns>
    [HttpGet]
    public Task<ActionResult> WorkspaceTokens(string? range = null) => WebSessionService.WorkspaceTokensAsync(range);

    /// <summary>按天聚合的 Token 用量趋势，供个人中心图表使用。</summary>
    /// <param name="days">统计天数，1-365，缺省 30；未传 range 时生效。</param>
    /// <param name="owner">管理员视角下指定查看的用户；留空在管理员下表示全部用户，非管理员传入无效。</param>
    /// <param name="range">时间区间：today / 7d / 30d / all。</param>
    /// <returns>逐日用量点与按模型汇总。</returns>
    [HttpGet]
    public Task<ActionResult> UsageDaily(string? days, string? owner = null, string? range = null) => WebSessionService.UsageDailyAsync(days, owner, range);

    /// <summary>手动压缩会话上下文（摘要 + 归档）。</summary>
    /// <param name="payload">包装后的 <see cref="SessionIdRequest"/> JSON。</param>
    /// <returns>压缩结果；没有可压缩内容时 compressed=false。</returns>
    [HttpPost]
    public Task<ActionResult> Compact(string payload) => WebSessionService.CompactAsync(payload);

    /// <summary>清空会话消息。</summary>
    /// <param name="payload">包装后的 <see cref="SessionIdRequest"/> JSON。</param>
    /// <returns>清空结果。</returns>
    [HttpPost]
    public Task<ActionResult> ClearMessages(string payload) => WebSessionService.ClearMessagesAsync(payload);

    /// <summary>物理删除全部会话（<c>allWorkspaces</c> 时可重建一个空会话，按项目清理则只删不建）。</summary>
    /// <param name="payload">包装后的 <see cref="SessionClearAllRequest"/> JSON；非清全部时必须带 <c>workspaceId</c>。</param>
    /// <returns>清空结果。</returns>
    [HttpPost]
    public Task<ActionResult> ClearAll(string payload) => WebSessionService.ClearAllAsync(payload);

    /// <summary>切换当前会话（仅影响宿主内的「活动会话」指针）。</summary>
    /// <param name="payload">包装后的 <see cref="SessionIdRequest"/> JSON。</param>
    /// <returns>切换结果。</returns>
    [HttpPost]
    public Task<ActionResult> Switch(string payload) => WebSessionService.SwitchAsync(payload);

    /// <summary>设置会话单独使用的模型（只影响该会话，不改全局默认）。</summary>
    /// <param name="payload">包装后的 <see cref="SessionModelRequest"/> JSON。</param>
    /// <returns>切换后的选择。</returns>
    [HttpPost]
    public Task<ActionResult> SelectModel(string payload) => WebSessionService.SelectModelAsync(payload);
}