/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebFileManageService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
*描述：工作区文件管理（新建、重命名、移动、删除到回收目录）
*
*****************************************************************************/

using LubanAgentWebHost.Models;

namespace LubanAgentWebHost.Services;

/// <summary>
/// 工作区条目的新建、重命名、移动与删除。
/// </summary>
/// <remarks>
/// <para>
/// 所有写操作共用同一套边界校验：路径必须落在工作区内（含符号链接解析），
/// 工作区根、配置目录（<c>.luban-agent</c>）与根下的 <c>.git</c> 不允许被改名、移动或删除——
/// 一次误点就会毁掉运行时配置或整个版本库。
/// </para>
/// <para>
/// 覆盖前先收集会被替换的条目并回 409，由前端确认后带 <c>overwrite</c> 重发；
/// 目录覆盖按合并处理（见 <see cref="WebFileMerge"/>），目标目录里其它内容不会丢。
/// 新建不参与覆盖：同名条目直接拒绝，避免「新建」意外清空已有文件。
/// </para>
/// <para>
/// 删除不做物理删除：条目被改名移入 <c>&lt;工作区&gt;/&lt;配置目录&gt;/temp</c>（见 <see cref="WebFileTrash"/>）。
/// </para>
/// </remarks>
public static class WebFileManageService
{
    /// <summary>409 响应里最多带回的冲突条目数：足够说明问题，又不会把响应撑大。</summary>
    private const int MaxConflictEntries = 50;

    /// <summary>新建空文件。</summary>
    /// <param name="payload">包装后的 <see cref="FileCreateRequest"/> JSON。</param>
    /// <returns>新文件的相对路径，或失败响应壳。</returns>
    public static Task<ActionResult> CreateFileAsync(string? payload) => CreateAsync(payload, isDirectory: false);

    /// <summary>新建目录。</summary>
    /// <param name="payload">包装后的 <see cref="FileCreateRequest"/> JSON。</param>
    /// <returns>新目录的相对路径，或失败响应壳。</returns>
    public static Task<ActionResult> CreateDirectoryAsync(string? payload) => CreateAsync(payload, isDirectory: true);

    /// <summary>重命名条目（同目录内改名）。</summary>
    /// <param name="payload">包装后的 <see cref="FileRenameRequest"/> JSON。</param>
    /// <returns>改名后的相对路径，或失败响应壳。</returns>
    public static Task<ActionResult> RenameAsync(string? payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<FileRenameRequest>(payload, out var input) || input is null)
        {
            return WebApi.FailJson(400, "请求格式不正确");
        }

        if (string.IsNullOrWhiteSpace(input.WorkspaceId))
        {
            return WebApi.FailJson(400, "缺少工作区");
        }

        var requestPath = NormalizeRelative(input.Path);
        if (requestPath.Length == 0)
        {
            return WebApi.FailJson(400, "缺少文件路径");
        }

        var newName = input.NewName?.Trim();
        if (!WebFilePath.IsValidEntryName(newName))
        {
            return WebApi.FailJson(400, "新名字不合法");
        }

        var workspace = await ResolveWorkspaceAsync(input.WorkspaceId).ConfigureAwait(false);
        if (workspace is not { } ws)
        {
            return WebApi.FailJson(404, "工作区不存在或已被删除");
        }

        if (ws.IsReadOnly && !await WebApi.RequireAdminAsync().ConfigureAwait(false))
        {
            return WebApi.FailJson(403, WebWorkspaceWriteGuard.SharedViewOnlyMessage);
        }

        if (!WebFilePath.TryResolveEntry(ws.Root, requestPath, out var sourceFull, out var isDirectory))
        {
            return WebApi.FailJson(404, "文件或目录不存在");
        }

        if (IsProtected(ws, sourceFull))
        {
            return WebApi.FailJson(403, "该位置受保护，不能重命名");
        }

        var parentRelative = ParentOf(requestPath);
        var targetRelative = JoinRelative(parentRelative, newName!);
        if (!WebFilePath.TryResolveForWrite(ws.Root, targetRelative, out var targetFull))
        {
            return WebApi.FailJson(400, "路径不合法");
        }

        if (IsSamePath(sourceFull, targetFull))
        {
            // 完全相同的路径：无操作
            if (IsSamePathExactly(sourceFull, targetFull))
            {
                return WebApi.OkJson(new FileOperationResult(requestPath, isDirectory ? "dir" : "file"));
            }

            // 仅大小写不同：Windows 的文件系统不区分大小写，直接改名会被当成「目标已存在」
            try
            {
                RenameCaseOnly(sourceFull, targetFull, isDirectory);
            }
            catch (UnauthorizedAccessException ex)
            {
                AgentWebRuntime.Log($"重命名工作区条目失败（无权限）：{sourceFull} → {targetFull}：{ex}");
                return WebApi.FailJson(403, "没有权限重命名该条目");
            }
            catch (IOException ex)
            {
                AgentWebRuntime.Log($"重命名工作区条目失败：{sourceFull} → {targetFull}：{ex}");
                return WebApi.FailJson(500, "重命名失败，条目可能被其他程序占用");
            }

            return WebApi.OkJson(new FileOperationResult(targetRelative, isDirectory ? "dir" : "file"));
        }

        if (IsProtected(ws, targetFull))
        {
            return WebApi.FailJson(403, "该位置受保护，不能覆盖");
        }

        return MoveEntry(ws, sourceFull, isDirectory, parentRelative, targetRelative, targetFull, input.Overwrite);
    });

    /// <summary>把条目移动到另一个目录（保持原名）。</summary>
    /// <param name="payload">包装后的 <see cref="FileMoveRequest"/> JSON。</param>
    /// <returns>移动后的相对路径，或失败响应壳。</returns>
    public static Task<ActionResult> MoveAsync(string? payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<FileMoveRequest>(payload, out var input) || input is null)
        {
            return WebApi.FailJson(400, "请求格式不正确");
        }

        if (string.IsNullOrWhiteSpace(input.WorkspaceId))
        {
            return WebApi.FailJson(400, "缺少工作区");
        }

        var requestPath = NormalizeRelative(input.Path);
        if (requestPath.Length == 0)
        {
            return WebApi.FailJson(400, "缺少文件路径");
        }

        var workspace = await ResolveWorkspaceAsync(input.WorkspaceId).ConfigureAwait(false);
        if (workspace is not { } ws)
        {
            return WebApi.FailJson(404, "工作区不存在或已被删除");
        }

        if (ws.IsReadOnly && !await WebApi.RequireAdminAsync().ConfigureAwait(false))
        {
            return WebApi.FailJson(403, WebWorkspaceWriteGuard.SharedViewOnlyMessage);
        }

        if (!WebFilePath.TryResolveEntry(ws.Root, requestPath, out var sourceFull, out var isDirectory))
        {
            return WebApi.FailJson(404, "文件或目录不存在");
        }

        if (IsProtected(ws, sourceFull))
        {
            return WebApi.FailJson(403, "该位置受保护，不能移动");
        }

        var targetDirRelative = NormalizeRelative(input.TargetDirPath);
        if (!WebFilePath.TryResolveDirectory(ws.Root, targetDirRelative, out var targetDirFull))
        {
            return WebApi.FailJson(404, "目标目录不存在");
        }

        // 目录移进自己或自己的子目录会把整棵树挂到自身下面，先拦住
        if (isDirectory && WebFilePath.IsWithin(sourceFull, targetDirFull))
        {
            return WebApi.FailJson(400, "不能把目录移动到它自己或它的子目录里");
        }

        var targetRelative = JoinRelative(targetDirRelative, Path.GetFileName(sourceFull));
        if (!WebFilePath.TryResolveForWrite(ws.Root, targetRelative, out var targetFull))
        {
            return WebApi.FailJson(400, "路径不合法");
        }

        if (IsSamePath(sourceFull, targetFull))
        {
            return WebApi.OkJson(new FileOperationResult(requestPath, isDirectory ? "dir" : "file"));
        }

        if (IsProtected(ws, targetFull))
        {
            return WebApi.FailJson(403, "该位置受保护，不能写入");
        }

        return MoveEntry(ws, sourceFull, isDirectory, targetDirRelative, targetRelative, targetFull, input.Overwrite);
    });

    /// <summary>删除条目（改名移入工作区临时目录，可手动找回）。</summary>
    /// <param name="payload">包装后的 <see cref="FileDeleteRequest"/> JSON。</param>
    /// <returns>被删除条目的原路径与回收路径，或失败响应壳。</returns>
    public static Task<ActionResult> DeleteAsync(string? payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<FileDeleteRequest>(payload, out var input) || input is null)
        {
            return WebApi.FailJson(400, "请求格式不正确");
        }

        if (string.IsNullOrWhiteSpace(input.WorkspaceId))
        {
            return WebApi.FailJson(400, "缺少工作区");
        }

        var requestPath = NormalizeRelative(input.Path);
        if (requestPath.Length == 0)
        {
            return WebApi.FailJson(400, "缺少文件路径");
        }

        var workspace = await ResolveWorkspaceAsync(input.WorkspaceId).ConfigureAwait(false);
        if (workspace is not { } ws)
        {
            return WebApi.FailJson(404, "工作区不存在或已被删除");
        }

        if (ws.IsReadOnly && !await WebApi.RequireAdminAsync().ConfigureAwait(false))
        {
            return WebApi.FailJson(403, WebWorkspaceWriteGuard.SharedViewOnlyMessage);
        }

        if (!WebFilePath.TryResolveEntry(ws.Root, requestPath, out var sourceFull, out var isDirectory))
        {
            return WebApi.FailJson(404, "文件或目录不存在");
        }

        if (IsProtected(ws, sourceFull))
        {
            return WebApi.FailJson(403, "该位置受保护，不能删除");
        }

        var trashDirectory = WebFileTrash.ResolveDirectory(ws.Root, ws.Config);
        var trashFull = WebFileTrash.BuildPath(ws.Root, ws.Config, sourceFull, DateTimeOffset.Now);

        try
        {
            Directory.CreateDirectory(trashDirectory);
            if (isDirectory)
            {
                Directory.Move(sourceFull, trashFull);
            }
            else
            {
                File.Move(sourceFull, trashFull);
            }
        }
        catch (UnauthorizedAccessException ex)
        {
            AgentWebRuntime.Log($"删除工作区条目失败（无权限）：{sourceFull}：{ex}");
            return WebApi.FailJson(403, "没有权限删除该条目");
        }
        catch (IOException ex)
        {
            AgentWebRuntime.Log($"删除工作区条目失败：{sourceFull}：{ex}");
            return WebApi.FailJson(500, "删除失败，条目可能被其他程序占用");
        }

        var trashRelative = $"{NormalizeRelative(ws.Config)}/{WebFileTrash.TempDirectoryName}/{Path.GetFileName(trashFull)}";
        return WebApi.OkJson(new FileOperationResult(requestPath, isDirectory ? "dir" : "file", trashRelative));
    });

    /// <summary>新建文件 / 目录的共同实现。</summary>
    private static Task<ActionResult> CreateAsync(string? payload, bool isDirectory) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<FileCreateRequest>(payload, out var input) || input is null)
        {
            return WebApi.FailJson(400, "请求格式不正确");
        }

        if (string.IsNullOrWhiteSpace(input.WorkspaceId))
        {
            return WebApi.FailJson(400, "缺少工作区");
        }

        var name = input.Name?.Trim();
        if (!WebFilePath.IsValidEntryName(name))
        {
            return WebApi.FailJson(400, "名字不合法");
        }

        var dirRelative = NormalizeRelative(input.DirPath);
        var targetRelative = JoinRelative(dirRelative, name!);

        var workspace = await ResolveWorkspaceAsync(input.WorkspaceId).ConfigureAwait(false);
        if (workspace is not { } ws)
        {
            return WebApi.FailJson(404, "工作区不存在或已被删除");
        }

        if (ws.IsReadOnly && !await WebApi.RequireAdminAsync().ConfigureAwait(false))
        {
            return WebApi.FailJson(403, WebWorkspaceWriteGuard.SharedViewOnlyMessage);
        }

        if (!WebFilePath.TryResolveForWrite(ws.Root, targetRelative, out var targetFull))
        {
            return WebApi.FailJson(400, "目录不存在或路径不合法");
        }

        if (IsProtected(ws, targetFull))
        {
            return WebApi.FailJson(403, "该位置受保护，不能新建");
        }

        var existsAsDirectory = Directory.Exists(targetFull);
        var existsAsFile = File.Exists(targetFull);

        if (existsAsDirectory || existsAsFile)
        {
            // 新建不做覆盖：同名文件被清空、同名目录「建了等于没建」都不是用户想要的语义
            return WebApi.FailJson(
                409,
                existsAsDirectory ? WebApi.L("err.file.targetDirExists") : WebApi.L("err.file.targetFileExists"));
        }

        try
        {
            Directory.CreateDirectory(Path.GetDirectoryName(targetFull)!);
            if (isDirectory)
            {
                Directory.CreateDirectory(targetFull);
            }
            else
            {
                await using var stream = new FileStream(targetFull, FileMode.CreateNew, FileAccess.Write, FileShare.None);
            }
        }
        catch (UnauthorizedAccessException ex)
        {
            AgentWebRuntime.Log($"新建工作区条目失败（无权限）：{targetFull}：{ex}");
            return WebApi.FailJson(403, "没有权限在该位置新建");
        }
        catch (IOException ex)
        {
            AgentWebRuntime.Log($"新建工作区条目失败：{targetFull}：{ex}");
            return WebApi.FailJson(500, "新建失败，目标可能被其他程序占用");
        }

        return WebApi.OkJson(new FileOperationResult(targetRelative, isDirectory ? "dir" : "file"));
    });

    /// <summary>
    /// 执行移动 / 重命名，并处理目标已存在时的覆盖与目录合并。
    /// </summary>
    /// <param name="ws">工作区根与配置目录。</param>
    /// <param name="sourceFull">源条目绝对路径。</param>
    /// <param name="isDirectory">源是否为目录。</param>
    /// <param name="targetDirRelative">目标所在目录的相对路径（冲突清单以它为基准）。</param>
    /// <param name="targetRelative">目标条目的相对路径。</param>
    /// <param name="targetFull">目标条目绝对路径。</param>
    /// <param name="overwrite">用户已确认覆盖。</param>
    /// <returns>结果响应壳。</returns>
    private static ActionResult MoveEntry(
        WorkspacePaths ws,
        string sourceFull,
        bool isDirectory,
        string targetDirRelative,
        string targetRelative,
        string targetFull,
        bool overwrite)
    {
        var targetIsDirectory = Directory.Exists(targetFull);
        var targetIsFile = File.Exists(targetFull);
        var sourceType = isDirectory ? "dir" : "file";

        try
        {
            if (!targetIsDirectory && !targetIsFile)
            {
                Directory.CreateDirectory(Path.GetDirectoryName(targetFull)!);
                if (isDirectory)
                {
                    Directory.Move(sourceFull, targetFull);
                }
                else
                {
                    File.Move(sourceFull, targetFull);
                }

                return WebApi.OkJson(new FileOperationResult(targetRelative, sourceType));
            }

            // 目录覆盖目录：合并，目标目录里其它内容保留
            if (isDirectory && targetIsDirectory)
            {
                var conflicts = WebFileMerge.CollectConflicts(sourceFull, targetFull);
                if (conflicts.Count > 0 && !overwrite)
                {
                    return WebApi.FailJson(
                        409,
                        WebApi.L("err.file.overwriteConflicts", conflicts.Count),
                        ConflictPayload(targetDirRelative, conflicts.Select(path => new FileConflictDto(JoinRelative(targetDirRelative, path), "file")).ToList()));
                }

                WebFileMerge.MoveInto(sourceFull, targetFull);
                return WebApi.OkJson(new FileOperationResult(targetRelative, "dir"));
            }

            // 文件覆盖文件
            if (!isDirectory && targetIsFile)
            {
                if (!overwrite)
                {
                    return WebApi.FailJson(
                        409,
                        "目标位置已有同名文件，覆盖会替换它的内容",
                        ConflictPayload(targetDirRelative, [new FileConflictDto(targetRelative, "file")]));
                }

                File.Move(sourceFull, targetFull, overwrite: true);
                return WebApi.OkJson(new FileOperationResult(targetRelative, "file"));
            }

            // 文件 ↔ 目录：类型不同，覆盖没有安全语义
            return WebApi.FailJson(
                409,
                targetIsDirectory ? WebApi.L("err.file.targetDirExists") : WebApi.L("err.file.targetFileExists"),
                ConflictPayload(targetDirRelative, [new FileConflictDto(targetRelative, targetIsDirectory ? "dir" : "file")]));
        }
        catch (InvalidOperationException ex)
        {
            // 合并时遇到同名文件/目录类型冲突或符号链接：按冲突回传，不吞成 500
            return WebApi.FailJson(409, ex.Message);
        }
        catch (UnauthorizedAccessException ex)
        {
            AgentWebRuntime.Log($"移动工作区条目失败（无权限）：{sourceFull} → {targetFull}：{ex}");
            return WebApi.FailJson(403, "没有权限移动该条目，目标可能是只读的");
        }
        catch (IOException ex)
        {
            AgentWebRuntime.Log($"移动工作区条目失败：{sourceFull} → {targetFull}：{ex}");
            return WebApi.FailJson(500, "移动失败，条目可能被其他程序占用");
        }
    }

    /// <summary>409 的附加数据：冲突清单与总数。</summary>
    private static object ConflictPayload(string targetDirRelative, IReadOnlyList<FileConflictDto> conflicts) => new
    {
        conflicts = conflicts.Take(MaxConflictEntries).ToArray(),
        count = conflicts.Count,
        target = targetDirRelative,
    };

    /// <summary>工作区根、其真实路径（根本身可能是符号链接）、配置目录与是否共享只读。</summary>
    private readonly record struct WorkspacePaths(string Root, string RealRoot, string Config, bool IsReadOnly);

    /// <summary>取工作区根目录与配置目录；工作区不存在时返回 null。</summary>
    private static async Task<WorkspacePaths?> ResolveWorkspaceAsync(string workspaceId)
    {
        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var workspace = await scope.GetRequiredService<IWorkspaceManager>()
            .GetWorkspaceAsync(workspaceId.Trim())
            .ConfigureAwait(false);
        if (string.IsNullOrWhiteSpace(workspace?.RootPath))
        {
            return null;
        }

        // 条目解析结果都是真实路径；根本身是符号链接时，保护判断必须拿真实根去算相对路径
        if (!WebFilePath.TryResolveDirectory(workspace.RootPath, string.Empty, out var realRoot))
        {
            return null;
        }

        var config = string.IsNullOrWhiteSpace(workspace.ConfigPath)
            ? WebFileTrash.DefaultConfigDirectory
            : workspace.ConfigPath!.Trim();
        return new WorkspacePaths(workspace.RootPath!, realRoot, config, workspace.IsReadOnly);
    }

    /// <summary>工作区根、配置目录与其下的 <c>.git</c> 不允许改名 / 移动 / 删除。</summary>
    private static bool IsProtected(WorkspacePaths ws, string fullPath)
        => WebFilePath.IsProtectedEntry(ws.RealRoot, ws.Config, fullPath)
           || WorkspaceRootsStore.IsDeniedPath(fullPath, WebApi.UserId);

    /// <summary>两个绝对路径是否指向同一位置（Windows 不区分大小写）。</summary>
    private static bool IsSamePath(string left, string right)
        => string.Equals(
            Path.TrimEndingDirectorySeparator(left),
            Path.TrimEndingDirectorySeparator(right),
            OperatingSystem.IsWindows() ? StringComparison.OrdinalIgnoreCase : StringComparison.Ordinal);

    /// <summary>两个绝对路径是否逐字符相同（用于区分「无操作」与「仅大小写改名」）。</summary>
    private static bool IsSamePathExactly(string left, string right)
        => string.Equals(
            Path.TrimEndingDirectorySeparator(left),
            Path.TrimEndingDirectorySeparator(right),
            StringComparison.Ordinal);

    /// <summary>
    /// 只改大小写的重命名。
    /// </summary>
    /// <remarks>
    /// Windows 上 <c>File.Move(source, target)</c> 会把大小写不同的目标当成已存在而失败；
    /// 先改到一个同目录的临时名、再从临时名改到目标名，才能让文件系统真正记录新的大小写。
    /// 第二步失败时把条目改回原名，避免留下一个谁也认不出的临时名。
    /// </remarks>
    /// <param name="sourceFull">源条目绝对路径。</param>
    /// <param name="targetFull">目标绝对路径（与源仅大小写不同）。</param>
    /// <param name="isDirectory">源是否为目录。</param>
    public static void RenameCaseOnly(string sourceFull, string targetFull, bool isDirectory)
    {
        var directory = Path.GetDirectoryName(sourceFull)
            ?? throw new IOException($"无法确定目录：{sourceFull}");
        var tempFull = Path.Combine(directory, $".ws-rename-{Guid.NewGuid():N}");

        if (isDirectory)
        {
            Directory.Move(sourceFull, tempFull);
        }
        else
        {
            File.Move(sourceFull, tempFull);
        }

        try
        {
            if (isDirectory)
            {
                Directory.Move(tempFull, targetFull);
            }
            else
            {
                File.Move(tempFull, targetFull);
            }
        }
        catch
        {
            try
            {
                if (isDirectory)
                {
                    Directory.Move(tempFull, sourceFull);
                }
                else
                {
                    File.Move(tempFull, sourceFull);
                }
            }
            catch (Exception rollback) when (rollback is IOException or UnauthorizedAccessException)
            {
                AgentWebRuntime.Log($"大小写改名回滚失败：{tempFull} → {sourceFull}：{rollback}");
            }

            throw;
        }
    }

    /// <summary>统一成 <c>/</c> 分隔、去掉首尾分隔符的相对路径。</summary>
    private static string NormalizeRelative(string? value)
        => (value ?? string.Empty).Trim().Replace('\\', '/').Trim('/');

    /// <summary>拼相对路径；目录为空表示工作区根。</summary>
    private static string JoinRelative(string dir, string name)
        => string.IsNullOrEmpty(dir) ? name : $"{dir}/{name}";

    /// <summary>相对路径的父目录；根下条目返回空串。</summary>
    private static string ParentOf(string relative)
    {
        var slash = relative.LastIndexOf('/');
        return slash < 0 ? string.Empty : relative[..slash];
    }
}