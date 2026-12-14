/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.NET 10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：LogController
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：日志管理接口（清单 / 分段 / 下载 / 删除 / 清理）
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// 日志管理接口。
/// </summary>
/// <remarks>
/// 只做路由与参数透传，业务在 <see cref="WebLogService"/>。
/// 查询参数一律声明为 <c>string?</c>：SAEA.MVC 对缺省的数值形参会抛空引用，
/// 数值解析与夹取放在服务层。
/// </remarks>
public sealed class LogController : Controller
{
    /// <summary>列出日志文件并计算统计。</summary>
    /// <returns>目录、统计与文件清单。</returns>
    [HttpGet]
    public Task<ActionResult> List() => WebLogService.ListAsync();

    /// <summary>读取一个日志分段。</summary>
    /// <param name="source">来源标识（log/audit）。</param>
    /// <param name="name">文件名。</param>
    /// <param name="offset">起始字节偏移。</param>
    /// <param name="limit">窗口大小。</param>
    /// <param name="tail">是否读末尾窗口。</param>
    /// <param name="line">可选行号。</param>
    /// <returns>分段结果。</returns>
    [HttpGet]
    public Task<ActionResult> Chunk(
        string? source,
        string? name,
        string? offset,
        string? limit,
        string? tail,
        string? line)
        => WebLogService.ChunkAsync(source, name, offset, limit, tail, line);

    /// <summary>流式下载整个日志文件。</summary>
    /// <param name="source">来源标识。</param>
    /// <param name="name">文件名。</param>
    /// <returns>文件流。</returns>
    [HttpGet]
    public Task<ActionResult> Download(string? source, string? name)
        => WebLogService.DownloadAsync(source, name);

    /// <summary>删除一个历史日志归档。</summary>
    /// <param name="payload">包装后的 <see cref="LogDeleteRequest"/> JSON。</param>
    /// <returns>删除结果。</returns>
    [HttpPost]
    public Task<ActionResult> Delete(string payload) => WebLogService.DeleteAsync(payload);

    /// <summary>清理指定天数之前的日志归档。</summary>
    /// <param name="payload">包装后的 <see cref="LogCleanupRequest"/> JSON。</param>
    /// <returns>清理结果。</returns>
    [HttpPost]
    public Task<ActionResult> Cleanup(string payload) => WebLogService.CleanupAsync(payload);
}