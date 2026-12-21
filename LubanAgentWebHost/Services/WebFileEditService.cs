/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebFileEditService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
*描述：工作区文本文件的在线编辑读写（保原编码、保换行、原子替换、并发冲突检测）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 工作区文本文件的读写业务。
/// </summary>
/// <remarks>
/// <para>
/// 读取与 <see cref="WebFileService.ReadAsync"/> 分开：预览接口把内容统一转成 UTF-8 回传，
/// 会丢掉原编码与 BOM，不能用来做「编辑后写回」。这里回传编码、换行与内容指纹，
/// 保存时按同一编码与换行还原，并在写入前用指纹判断文件是否被 Agent 或外部编辑器改过。
/// </para>
/// <para>
/// 路径边界复用 <see cref="WebFilePath"/> 的校验（越界、符号链接 / junction 逃逸、备用数据流），
/// 只允许写回已存在、且经 <see cref="WebFileKinds"/> 判定为文本的文件，不承担新建文件的能力。
/// </para>
/// </remarks>
public static class WebFileEditService
{
    /// <summary>读取可编辑文本（正文 + 编码 + 换行 + 指纹）。</summary>
    /// <param name="workspaceId">工作区标识；必填。</param>
    /// <param name="path">相对工作区根的文件路径。</param>
    /// <returns>文本快照，或失败响应壳。</returns>
    public static Task<ActionResult> ReadAsync(string? workspaceId, string? path) => WebApi.RunGuardedAsync(async () =>
    {
        var requestPath = path?.Trim();
        if (string.IsNullOrWhiteSpace(requestPath))
        {
            return WebApi.FailJson(400, "缺少文件路径");
        }

        if (string.IsNullOrWhiteSpace(workspaceId))
        {
            return WebApi.FailJson(400, "缺少工作区");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var workspace = await scope.GetRequiredService<IWorkspaceManager>()
            .GetWorkspaceAsync(workspaceId.Trim())
            .ConfigureAwait(false);
        if (string.IsNullOrWhiteSpace(workspace?.RootPath))
        {
            return WebApi.FailJson(404, "工作区不存在或已被删除");
        }

        if (!WebFilePath.TryResolve(workspace.RootPath, requestPath, out var fullPath) || !File.Exists(fullPath))
        {
            return WebApi.FailJson(404, "文件不存在");
        }

        if (WorkspaceRootsStore.IsDeniedPath(fullPath, WebApi.UserId))
        {
            return WebApi.FailJson(403, "该路径属于宿主私有数据");
        }

        if (!await WebFileKinds.IsEditableTextAsync(fullPath).ConfigureAwait(false))
        {
            return WebApi.FailJson(415, "只有文本文件支持在线编辑");
        }

        var length = new FileInfo(fullPath).Length;
        if (length > WebFileKinds.MaxTextBytes)
        {
            return WebApi.FailJson(413, WebApi.L("err.file.tooLargeToEdit", WebFileKinds.MaxTextBytes / (1024 * 1024)));
        }

        byte[] bytes;
        try
        {
            // FileShare.ReadWrite：编辑期间 Agent 或其它工具可能正在读同一文件
            bytes = await ReadAllBytesSharedAsync(fullPath).ConfigureAwait(false);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            AgentWebRuntime.Log($"读取待编辑文件失败：{fullPath}：{ex}");
            return WebApi.FailJson(500, "文件读取失败，可能被其他程序占用或权限不足");
        }

        if (!WebTextFile.TryDecode(bytes, out var snapshot) || snapshot is null)
        {
            return WebApi.FailJson(415, "无法识别该文件的文本编码，请下载到本地编辑");
        }

        WebFilePath.TryGetRelative(workspace.RootPath, fullPath, out var relative);
        return WebApi.OkJson(new FileTextDto(
            relative,
            snapshot.Text,
            snapshot.EncodingName,
            snapshot.HasBom,
            snapshot.Eol,
            WebTextFile.ComputeHash(bytes),
            bytes.LongLength,
            File.GetLastWriteTimeUtc(fullPath)));
    });

    /// <summary>保存编辑器内容（按原编码 / BOM / 换行写回）。</summary>
    /// <param name="payload">包装后的 <see cref="FileSaveRequest"/> JSON。</param>
    /// <returns>写入后的指纹与元信息，或失败响应壳。</returns>
    public static Task<ActionResult> SaveAsync(string? payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<FileSaveRequest>(payload, out var input) || input is null)
        {
            return WebApi.FailJson(400, "请求格式不正确");
        }

        if (string.IsNullOrWhiteSpace(input.WorkspaceId))
        {
            return WebApi.FailJson(400, "缺少工作区");
        }

        if (string.IsNullOrWhiteSpace(input.Path))
        {
            return WebApi.FailJson(400, "缺少文件路径");
        }

        if (input.Text is null)
        {
            return WebApi.FailJson(400, "缺少正文");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        var workspace = await scope.GetRequiredService<IWorkspaceManager>()
            .GetWorkspaceAsync(input.WorkspaceId.Trim())
            .ConfigureAwait(false);
        if (string.IsNullOrWhiteSpace(workspace?.RootPath))
        {
            return WebApi.FailJson(404, "工作区不存在或已被删除");
        }

        if (await WebWorkspaceWriteGuard.EnsureWritableAsync(workspace!, WebWorkspaceWriteGuard.SharedViewOnlyMessage)
                .ConfigureAwait(false) is { } deniedWrite)
        {
            return deniedWrite;
        }

        if (!WebFilePath.TryResolve(workspace.RootPath, input.Path.Trim(), out var fullPath) || !File.Exists(fullPath))
        {
            return WebApi.FailJson(404, "文件不存在");
        }

        if (WorkspaceRootsStore.IsDeniedPath(fullPath, WebApi.UserId))
        {
            return WebApi.FailJson(403, "该路径属于宿主私有数据");
        }

        if (!await WebFileKinds.IsEditableTextAsync(fullPath).ConfigureAwait(false))
        {
            return WebApi.FailJson(415, "只有文本文件支持在线编辑");
        }

        if (File.GetAttributes(fullPath).HasFlag(FileAttributes.ReadOnly))
        {
            return WebApi.FailJson(403, "文件是只读的，请先取消只读属性");
        }

        byte[] currentBytes;
        try
        {
            currentBytes = await ReadAllBytesSharedAsync(fullPath).ConfigureAwait(false);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            AgentWebRuntime.Log($"保存前读取文件失败：{fullPath}：{ex}");
            return WebApi.FailJson(500, "文件读取失败，可能被其他程序占用或权限不足");
        }

        var currentHash = WebTextFile.ComputeHash(currentBytes);
        if (!input.Force && !string.Equals(currentHash, input.ExpectedHash?.Trim(), StringComparison.OrdinalIgnoreCase))
        {
            // 409 由前端弹「重新加载 / 仍然覆盖」；data.hash 让前端覆盖时可直接重发
            return WebApi.FailJson(
                409,
                "文件已被其他程序修改，请重新加载后再保存",
                new { hash = currentHash, modified = File.GetLastWriteTimeUtc(fullPath) });
        }

        // 编码与换行以磁盘现状为准，不信任客户端传来的值：被改过的编码会直接写坏文件
        if (!WebTextFile.TryDecode(currentBytes, out var snapshot) || snapshot is null)
        {
            return WebApi.FailJson(415, "无法识别该文件的文本编码，请在本地编辑");
        }

        byte[] output;
        try
        {
            output = WebTextFile.Encode(input.Text, snapshot.EncodingName, snapshot.HasBom, snapshot.Eol);
        }
        catch (EncoderFallbackException)
        {
            return WebApi.FailJson(400, WebApi.L("err.arg.bodyContainsEncoding", snapshot.EncodingName));
        }

        if (output.LongLength > WebFileKinds.MaxTextBytes)
        {
            return WebApi.FailJson(413, WebApi.L("err.file.tooLargeAfterSave", WebFileKinds.MaxTextBytes / (1024 * 1024)));
        }

        try
        {
            await WriteAtomicallyAsync(fullPath, output).ConfigureAwait(false);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or NotSupportedException)
        {
            AgentWebRuntime.Log($"保存工作区文件失败：{fullPath}：{ex}");
            return WebApi.FailJson(500, "文件保存失败，可能被其他程序占用或权限不足");
        }

        return WebApi.OkJson(new FileSaveResult(
            WebTextFile.ComputeHash(output),
            output.LongLength,
            File.GetLastWriteTimeUtc(fullPath),
            snapshot.EncodingName,
            snapshot.HasBom,
            snapshot.Eol));
    });

    /// <summary>以共享读方式读全部字节：编辑期间文件可能被 Agent 同时打开。</summary>
    private static async Task<byte[]> ReadAllBytesSharedAsync(string fullPath)
    {
        await using var stream = new FileStream(fullPath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite);
        using var buffer = new MemoryStream(stream.CanSeek ? (int)Math.Min(stream.Length, int.MaxValue) : 0);
        await stream.CopyToAsync(buffer).ConfigureAwait(false);
        return buffer.ToArray();
    }

    /// <summary>
    /// 原子替换：先写同目录的临时文件，再整体替换目标，避免写到一半失败留下半截文件。
    /// </summary>
    /// <remarks>
    /// 同目录保证同一卷，<see cref="File.Move(string, string, bool)"/> 才能走重命名而不是复制。
    /// 代价是新文件不继承原文件的自定义 ACL 与只读/隐藏属性；只读属性已在保存前拒绝。
    /// </remarks>
    private static async Task WriteAtomicallyAsync(string fullPath, byte[] bytes)
    {
        var directory = Path.GetDirectoryName(fullPath)
            ?? throw new IOException($"无法确定目录：{fullPath}");
        var tempPath = Path.Combine(directory, $".{Path.GetFileName(fullPath)}.{Guid.NewGuid():N}.tmp");

        try
        {
            await File.WriteAllBytesAsync(tempPath, bytes).ConfigureAwait(false);
            File.Move(tempPath, fullPath, overwrite: true);
        }
        finally
        {
            if (File.Exists(tempPath))
            {
                try
                {
                    File.Delete(tempPath);
                }
                catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
                {
                    AgentWebRuntime.Log($"清理临时文件失败：{tempPath}：{ex}");
                }
            }
        }
    }
}