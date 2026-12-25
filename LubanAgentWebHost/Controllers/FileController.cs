/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：FileController
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/16
*描述：工作区文件原文接口（会话内相对链接点击后打开）
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// 工作区文件接口。
/// </summary>
/// <remarks>
/// 只做路由与参数透传：读取与列举在 <see cref="WebFileService"/>，在线编辑在 <see cref="WebFileEditService"/>。
/// </remarks>
public sealed class FileController : Controller
{
    /// <summary>读取工作区内文件原文。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="path">相对工作区根的路径（链接原值，可带 <c>./</c>、查询串或锚点）。</param>
    /// <returns>纯文本内容，或浏览器可直接展示的提示页。</returns>
    [HttpGet]
    public Task<ActionResult> Read(string? workspaceId, string? path) => WebFileService.ReadAsync(workspaceId, path);

    /// <summary>下载工作区内文件（不受预览白名单与体积上限限制）。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="path">相对工作区根的文件路径（链接原值，可带 <c>./</c>、查询串或锚点）。</param>
    /// <returns>文件二进制流；路径越界或文件不存在时回提示页。</returns>
    [HttpGet]
    public Task<ActionResult> Download(string? workspaceId, string? path) => WebFileService.DownloadAsync(workspaceId, path);

    /// <summary>列举工作区内某目录的直接子项（不递归，越界路径拒绝）。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="path">相对工作区根的目录路径；空白表示工作区根。</param>
    /// <param name="showIgnored">是否包含默认忽略的构建产物目录（<c>1</c>/<c>true</c> 为包含）。</param>
    /// <returns>子目录与文件清单。</returns>
    [HttpGet]
    public Task<ActionResult> List(string? workspaceId, string? path, string? showIgnored)
        => WebFileService.ListAsync(workspaceId, path, showIgnored);

    /// <summary>递归列举工作区内文件（扁平分页，只含文件），供输入框 `@ 文件` 候选面板。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="offset">跳过的条目数；默认 0。</param>
    /// <param name="limit">本页条数；默认 30，上限 100。</param>
    /// <param name="showIgnored">是否包含默认忽略的构建产物目录（<c>1</c>/<c>true</c> 为包含）。</param>
    /// <returns>本页文件条目、命中总数与截断标记。</returns>
    [HttpGet]
    public Task<ActionResult> ListRecursive(string? workspaceId, string? offset, string? limit, string? showIgnored)
        => WebFileService.ListRecursiveAsync(
            workspaceId,
            ParseNonNegative(offset),
            ParseCount(limit, WebFileService.RecursiveDefaultLimit),
            showIgnored);

    /// <summary>查询串计数解析：非法或缺省回退 <paramref name="fallback"/>。</summary>
    private static int ParseCount(string? raw, int fallback)
        => int.TryParse(raw?.Trim(), out var value) ? value : fallback;

    /// <summary>查询串偏移解析：非法、负数或缺省回退 0。</summary>
    private static int ParseNonNegative(string? raw)
        => int.TryParse(raw?.Trim(), out var value) && value >= 0 ? value : 0;

    /// <summary>在整个工作区内按目录名或文件名搜索，返回只含命中链的视图树。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="query">搜索词；大小写不敏感，按子序列匹配。</param>
    /// <param name="showIgnored">是否包含默认忽略的构建产物目录（<c>1</c>/<c>true</c> 为包含）。</param>
    /// <returns>命中总数、截断标记与视图树根列表。</returns>
    [HttpGet]
    public Task<ActionResult> Search(string? workspaceId, string? query, string? showIgnored)
        => WebFileSearchService.SearchAsync(workspaceId, query, showIgnored);

    /// <summary>读取可在线编辑的文本（正文 + 原编码 + 换行风格 + 内容指纹）。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="path">相对工作区根的文件路径。</param>
    /// <returns>文本快照；不可编辑时返回对应失败壳。</returns>
    [HttpGet]
    public Task<ActionResult> ReadText(string? workspaceId, string? path)
        => WebFileEditService.ReadAsync(workspaceId, path);

    /// <summary>保存在线编辑的文本（按原编码、BOM 与换行写回，指纹不一致时返回 409）。</summary>
    /// <param name="payload">包装后的 <see cref="FileSaveRequest"/> JSON。</param>
    /// <returns>写入后的指纹与元信息。</returns>
    [HttpPost]
    public Task<ActionResult> SaveText(string payload) => WebFileEditService.SaveAsync(payload);

    /// <summary>新建空文件。</summary>
    /// <param name="payload">包装后的 <see cref="FileCreateRequest"/> JSON。</param>
    /// <returns>新文件的相对路径；同名条目已存在时返回 409 与冲突清单。</returns>
    [HttpPost]
    public Task<ActionResult> CreateFile(string payload) => WebFileManageService.CreateFileAsync(payload);

    /// <summary>新建目录。</summary>
    /// <param name="payload">包装后的 <see cref="FileCreateRequest"/> JSON。</param>
    /// <returns>新目录的相对路径；同名条目已存在时返回 409 与冲突清单。</returns>
    [HttpPost]
    public Task<ActionResult> CreateDir(string payload) => WebFileManageService.CreateDirectoryAsync(payload);

    /// <summary>重命名条目（同目录内改名；目标已存在时按覆盖 / 合并处理）。</summary>
    /// <param name="payload">包装后的 <see cref="FileRenameRequest"/> JSON。</param>
    /// <returns>改名后的相对路径；需要用户确认覆盖时返回 409 与冲突清单。</returns>
    [HttpPost]
    public Task<ActionResult> Rename(string payload) => WebFileManageService.RenameAsync(payload);

    /// <summary>把条目移动到另一个目录（保持原名）。</summary>
    /// <param name="payload">包装后的 <see cref="FileMoveRequest"/> JSON。</param>
    /// <returns>移动后的相对路径；需要用户确认覆盖时返回 409 与冲突清单。</returns>
    [HttpPost]
    public Task<ActionResult> Move(string payload) => WebFileManageService.MoveAsync(payload);

    /// <summary>删除条目：改名移入工作区临时目录，可手动找回。</summary>
    /// <param name="payload">包装后的 <see cref="FileDeleteRequest"/> JSON。</param>
    /// <returns>原路径与回收路径。</returns>
    [HttpPost]
    public Task<ActionResult> Delete(string payload) => WebFileManageService.DeleteAsync(payload);

    /// <summary>
    /// 上传附件（JSON + Base64，落盘到工作区暂存目录）。
    /// </summary>
    /// <remarks>
    /// 不走 multipart：SAEA 的 multipart 解析随体积超线性变慢，故客户端改传 JSON + Base64。
    /// </remarks>
    /// <param name="payload">包装后的 <see cref="AttachmentUploadRequest"/> JSON。</param>
    /// <returns>已落盘与被拒文件清单。</returns>
    [HttpPost("file/upload")]
    public Task<ActionResult> Upload(string payload) => WebAttachmentService.UploadAsync(payload);
}