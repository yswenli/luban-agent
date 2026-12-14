/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Tools.VisualCompanion
*文件名：VisualCompanionToolGroup
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/1
*描述：视觉伴侣工具——启动/停止/查询浏览器可视化面板
*
*****************************************************************************/

namespace LubanAgentCore.Tools.VisualCompanion;

using System.ComponentModel;
using System.Security.Cryptography;
using System.Text;

/// <summary>
/// 视觉伴侣工具实现。
/// </summary>
/// <remarks>
/// <para>
/// 面向「把视觉材料给用户看」的场景（界面草图、架构图、方案对比）：宿主提供一块浏览器面板，
/// 模型把 HTML 写到 <c>screen_dir</c> 下的新文件，面板自动刷新显示最新文件；
/// 用户在页面上的点击写入 <c>state_dir/events</c>，模型下一轮读取即可。
/// </para>
/// <para>
/// 面板由宿主实现：终端/桌面是本机 node 服务，Web 宿主用自身 HTTP 端口出页面（服务器部署同样可用），
/// 都不依赖技能目录里的 bash 脚本。
/// </para>
/// </remarks>
public sealed class VisualCompanionToolGroup(
    ISessionContext? sessionContext,
    IVisualCompanionServer server,
    IToolConfirmationService? confirmationService)
{
    /// <summary>会话目录无写入后保留的天数；更早的目录在下一次启动时清理。</summary>
    private const int SessionRetentionDays = 7;

    /// <summary>
    /// 启动视觉伴侣服务；同一会话重复调用复用既有实例。
    /// </summary>
    /// <param name="projectDirectory">
    /// 保存 mockup 的项目目录。给出时文件落在 <c>项目/.superpowers/brainstorm/&lt;时间戳&gt;</c> 下，
    /// 服务停止后仍可查阅；不给出时落在
    /// <c>&lt;工作区&gt;/.luban-agent/temp/visualcompanion/&lt;会话键&gt;/brainstorm</c>，
    /// 会话之间互不可见，超过保留期的会话目录在下次启动时清理。
    /// </param>
    /// <param name="cancellationToken">取消令牌；取消会终止本次启动（用户在状态条上停止该工具）。</param>
    /// <returns>服务连接信息（url / screen_dir / state_dir / pid）。</returns>
    [Description("启动「视觉伴侣」：一个浏览器面板，用来给用户展示界面草图、架构图、方案对比等视觉材料。返回 url 与 screen_dir/state_dir：把 HTML 片段写成 screen_dir 下的新文件，面板会自动显示最新文件；用户的点击会记录到 state_dir/events。返回的 url 必须原样告知用户，不要改写主机或端口，也不要假设它是 localhost。同一会话重复调用会复用已启动的面板。纯文字/表格类问题不要用它。")]
    public async Task<ToolResult<string>> StartVisualCompanionAsync(
        [Description("可选：把 mockup 保存到的项目根目录（绝对路径）。给出后文件永久保存在该项目 .superpowers/brainstorm 下；不给出则保存在工作区 .luban-agent/temp 下按会话隔离的目录，过期后自动清理。")]
        string? projectDirectory = null,
        CancellationToken cancellationToken = default)
    {
        try
        {
            var assetDirectory = ResolveAssetDirectory();
            var brainstormDirectory = ResolveBrainstormDirectory(assetDirectory, projectDirectory);

            // 起进程、建目录都有副作用：交给确认服务统一判定，
            // Plan 模式只记录计划项不执行，工作区外目录按既有路径规则询问用户。
            var outcome = await ConfirmAsync(
                    nameof(StartVisualCompanionAsync),
                    brainstormDirectory,
                    new Dictionary<string, object?>
                    {
                        ["projectDirectory"] = projectDirectory,
                        ["brainstormDirectory"] = brainstormDirectory
                    })
                .ConfigureAwait(false);
            if (outcome == EnumConfirmationOutcome.Planned) return ToolResult.Plan<string>();
            if (outcome != EnumConfirmationOutcome.Allowed) return ToolResult.Denied<string>();

            // 过期会话目录清理有副作用，必须放在确认门之后：Plan 模式只记计划、不执行
            PruneExpiredSessions(assetDirectory);

            var (info, reused) = await server.StartAsync(
                    VisualCompanionSessionKey.Resolve(sessionContext),
                    assetDirectory,
                    brainstormDirectory,
                    cancellationToken,
                    ownerUserId: sessionContext?.UserId)
                .ConfigureAwait(false);

            var payload = new
            {
                url = info.Url,
                port = info.Port,
                screen_dir = info.ScreenDirectory,
                state_dir = info.StateDirectory,
                pid = info.Pid,
                reused
            }.ToJson();

            return ToolResult.Ok<string>(
                payload,
                reused
                    ? $"视觉伴侣已在运行：{info.Url}。新屏幕写到 {info.ScreenDirectory}，用户点击从 {info.StateDirectory}/events 读取。"
                    : $"视觉伴侣已启动：{info.Url}。新屏幕写到 {info.ScreenDirectory}，用户点击从 {info.StateDirectory}/events 读取。请把 url 原样告知用户。");
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            // 用户停止该工具：向上抛出，交由框架按「已被用户停止」收尾
            throw;
        }
        catch (InvalidOperationException ex)
        {
            Logger.Warn($"视觉伴侣启动失败: {ex.Message}");
            return ToolResult.Fail<string>(ex.Message);
        }
        catch (Exception ex)
        {
            Logger.Error("视觉伴侣启动异常", ex);
            return ToolResult.Fail<string>($"视觉伴侣启动失败：{ex.Message}");
        }
    }

    /// <summary>
    /// 停止当前会话的视觉伴侣服务。
    /// </summary>
    /// <returns>被停止的服务信息；未运行时给出说明。</returns>
    /// <remarks>
    /// 不再走确认门：停止是回收动作，Plan 模式下也没有可停的服务；
    /// 若在此处被拦成「计划项」，反而会留下没人收的进程。
    /// </remarks>
    [Description("停止当前会话的视觉伴侣服务。回到纯终端讨论、或本轮不再需要浏览器面板时调用，避免留下长期运行的服务进程。")]
    public Task<ToolResult<string>> StopVisualCompanionAsync()
    {
        var info = server.Stop(VisualCompanionSessionKey.Resolve(sessionContext));
        if (info is null)
        {
            return Task.FromResult(ToolResult.Ok<string>(
                new { stopped = false, url = (string?)null }.ToJson(),
                "视觉伴侣没有在运行。"));
        }

        return Task.FromResult(ToolResult.Ok<string>(
            new { stopped = true, url = info.Url, screen_dir = info.ScreenDirectory }.ToJson(),
            $"视觉伴侣已停止（{info.Url}）。已生成的 mockup 文件仍保留在 {info.ScreenDirectory}。"));
    }

    /// <summary>
    /// 查询当前会话的视觉伴侣服务状态。
    /// </summary>
    /// <returns>运行状态与连接信息。</returns>
    [Description("查询当前会话的视觉伴侣服务是否仍在运行，返回 url 与 screen_dir/state_dir。写新屏幕前若不确定服务是否存活，先调用本工具；返回 running=false 时重新调用 StartVisualCompanion。")]
    public Task<ToolResult<string>> VisualCompanionStatusAsync()
    {
        var info = server.Get(VisualCompanionSessionKey.Resolve(sessionContext));
        if (info is null)
        {
            return Task.FromResult(ToolResult.Ok<string>(
                new { running = false, url = (string?)null }.ToJson(),
                "视觉伴侣未运行。"));
        }

        return Task.FromResult(ToolResult.Ok<string>(
            new
            {
                running = true,
                url = info.Url,
                port = info.Port,
                screen_dir = info.ScreenDirectory,
                state_dir = info.StateDirectory,
                pid = info.Pid
            }.ToJson(),
            $"视觉伴侣运行中：{info.Url}。"));
    }

    /// <summary>经确认服务判定本次调用；无确认服务（孤立容器/单测）时按允许处理。</summary>
    private async Task<EnumConfirmationOutcome> ConfirmAsync(
        string toolName, string? path, Dictionary<string, object?> arguments)
        => confirmationService is null
            ? EnumConfirmationOutcome.Allowed
            : await confirmationService.EvaluateAsync(toolName, path, arguments).ConfigureAwait(false);

    private string ResolveAssetDirectory()
    {
        var temp = sessionContext?.ResolveTempDirectory();
        if (!string.IsNullOrWhiteSpace(temp)) return temp;
        return Path.Combine(Path.GetTempPath(), "luban-agent");
    }

    /// <summary>
    /// 解析 mockup 的内容/状态目录。
    /// </summary>
    /// <remarks>
    /// <para>
    /// 相对路径锚定到工作区根而非进程 CWD（GUI 宿主常为 bin 输出目录），
    /// 与文件工具的口径一致。
    /// </para>
    /// <para>
    /// 未指定项目目录时按会话隔离：<c>&lt;会话临时目录&gt;/visualcompanion/&lt;会话键&gt;/brainstorm</c>。
    /// 会话键可能是工作区路径（没有会话标识时的回落），故必须清洗成单段目录名。
    /// </para>
    /// </remarks>
    private string ResolveBrainstormDirectory(string assetDirectory, string? projectDirectory)
    {
        if (!string.IsNullOrWhiteSpace(projectDirectory))
        {
            var requested = projectDirectory.Trim();
            var workspaceRoot = sessionContext?.EffectiveRoot;
            var projectRoot = Path.IsPathFullyQualified(requested) || string.IsNullOrWhiteSpace(workspaceRoot)
                ? Path.GetFullPath(requested)
                : Path.GetFullPath(Path.Combine(workspaceRoot, requested));

            var stamp = DateTime.Now.ToString("yyyyMMdd-HHmmss");
            return Path.Combine(projectRoot, ".superpowers", "brainstorm", $"{stamp}-{Environment.ProcessId}");
        }

        // 未指定项目目录：落到会话临时目录（按会话键隔离）
        var sessionKey = VisualCompanionSessionKey.Resolve(sessionContext);
        return Path.Combine(assetDirectory, "visualcompanion", ToDirectoryName(sessionKey), "brainstorm");
    }

    /// <summary>
    /// 清理超过保留期的会话目录。
    /// </summary>
    /// <param name="assetDirectory">会话临时目录（<c>visualcompanion/</c> 的上一级）。</param>
    /// <remarks>
    /// <para>
    /// 会话级目录会让工作区 temp 随会话数增长，而框架的临时文件清理只扫顶层文件、
    /// 回收不到这里，故在每次启动时顺带修剪。
    /// </para>
    /// <para>
    /// 按目录内最新写入时间判断年龄（目录自身的修改时间不随深层文件变化）；
    /// 只处理带 <c>brainstorm</c> 子目录的项，避免误删同根下的其它内容。
    /// 清理是尽力而为：被占用的目录留给下一次启动。
    /// </para>
    /// </remarks>
    private void PruneExpiredSessions(string assetDirectory)
    {
        try
        {
            var sessionRoot = Path.Combine(assetDirectory, "visualcompanion");
            if (!Directory.Exists(sessionRoot)) return;

            var current = ToDirectoryName(VisualCompanionSessionKey.Resolve(sessionContext));
            var cutoff = DateTime.UtcNow.AddDays(-SessionRetentionDays);

            // 先取快照再删：边枚举边删目录会让枚举器行为依赖文件系统
            foreach (var directory in Directory.GetDirectories(sessionRoot))
            {
                if (string.Equals(Path.GetFileName(directory), current, StringComparison.OrdinalIgnoreCase))
                {
                    continue;
                }

                if (!Directory.Exists(Path.Combine(directory, "brainstorm"))) continue;
                if (GetNewestWriteTimeUtc(directory) > cutoff) continue;

                try
                {
                    Directory.Delete(directory, recursive: true);
                }
                catch
                {
                    // 被占用或无权限：下次启动再试
                }
            }
        }
        catch (IOException)
        {
            // 目录不可枚举（并发删除/权限）：跳过本次清理
        }
        catch (UnauthorizedAccessException)
        {
            // 同上
        }
    }

    /// <summary>
    /// 取目录内最新的写入时间（UTC）；不可读的文件忽略。
    /// </summary>
    /// <param name="directory">目标目录。</param>
    /// <returns>目录自身与全部后代文件中最大的写入时间；无读取权限时返回目录自身时间。</returns>
    private static DateTime GetNewestWriteTimeUtc(string directory)
    {
        var newest = Directory.GetLastWriteTimeUtc(directory);
        try
        {
            foreach (var file in Directory.EnumerateFiles(directory, "*", SearchOption.AllDirectories))
            {
                try
                {
                    var stamp = File.GetLastWriteTimeUtc(file);
                    if (stamp > newest) newest = stamp;
                }
                catch (IOException)
                {
                    // 文件刚被删除：忽略
                }
                catch (UnauthorizedAccessException)
                {
                    // 无权限：忽略
                }
            }
        }
        catch (IOException)
        {
            // 子目录并发变化：用已取到的时间
        }
        catch (UnauthorizedAccessException)
        {
            // 同上
        }

        return newest;
    }

    /// <summary>
    /// 把会话键转成安全的单段目录名：替换非法字符、去尾部点/空格，过长时截断并附稳定哈希。
    /// </summary>
    /// <param name="sessionKey">会话键（可能是会话标识，也可能是工作区路径）。</param>
    /// <returns>可直接拼接的目录名，非空。</returns>
    private static string ToDirectoryName(string sessionKey)
    {
        var invalid = Path.GetInvalidFileNameChars();
        var builder = new StringBuilder(sessionKey.Length);
        foreach (var ch in sessionKey)
        {
            builder.Append(Array.IndexOf(invalid, ch) >= 0 ? '_' : ch);
        }

        var segment = builder.ToString().Trim().TrimEnd('.', ' ');
        if (segment.Length == 0) return "(default)";
        if (segment.Length <= 64) return segment;

        var hash = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(sessionKey)))[..8];
        return $"{segment[..48]}-{hash}";
    }
}