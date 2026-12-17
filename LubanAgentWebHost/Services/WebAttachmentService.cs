/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebAttachmentService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/10
*描述：浏览器端附件上传业务（JSON + Base64，落盘到工作区暂存目录）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 附件上传业务。
/// </summary>
/// <remarks>
/// <para>
/// 不走 multipart：SAEA 的 multipart 解析随体积超线性变慢（1MB 约 4 秒、5MB 约 77 秒），
/// 同样的文件走 JSON 只需约 2 秒。代价是请求体约为文件体积的 1.37 倍。
/// </para>
/// <para>
/// 只写工作区固定子目录 <c>.luban-agent/temp/uploads/&lt;yyyyMMdd&gt;/</c>，
/// 不接受调用方指定路径。
/// </para>
/// </remarks>
public static class WebAttachmentService
{
    /// <summary>
    /// 上传附件。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="AttachmentUploadRequest"/> JSON。</param>
    /// <returns>已落盘与被拒文件清单。</returns>
    public static Task<ActionResult> UploadAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        // 先按长度挡，再解码：控制器已把请求体整体绑定成 UTF-16 字符串，
        // 此时按字符串长度粗判就能挡下明显超限的请求，不必再反序列化出对象图与 Base64 子串。
        if (WebAttachmentLimits.IsPayloadOversized(payload))
        {
            return WebApi.FailJson(400, WebAttachmentLimits.OverRequestLimitReason());
        }

        if (!WebApi.TryReadPayload<AttachmentUploadRequest>(payload, out var input) || input is null)
        {
            return WebApi.FailJson(400, "请求体不是合法的 JSON");
        }

        var files = input.Files ?? Array.Empty<AttachmentUploadFile>();
        if (files.Count == 0)
        {
            return WebApi.FailJson(400, "files 不能为空");
        }

        // 整包总量先判：载荷在进这个方法之前就已全部解析成字符串，逐个解码前先挡住整包超限
        var totalBytes = files.Sum(file => WebAttachmentLimits.EstimateDecodedBytes(file.ContentBase64));
        if (totalBytes > WebAttachmentLimits.MaxRequestUploadBytes)
        {
            return WebApi.FailJson(400, WebAttachmentLimits.OverRequestLimitReason());
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);

        string? workspaceId;
        if (!string.IsNullOrWhiteSpace(input.SessionId))
        {
            workspaceId = await scope.GetRequiredService<ISessionWorkspaceQuery>()
                .GetSessionWorkspaceIdAsync(input.SessionId.Trim(), WebApi.UserId)
                .ConfigureAwait(false);
            if (workspaceId is null)
            {
                return WebApi.FailJson(404, "会话不存在或未绑定工作区");
            }
        }
        else if (!string.IsNullOrWhiteSpace(input.WorkspaceId))
        {
            // 草稿会话尚未创建：只接受当前用户可见且可写的本人工作区，不静默回落到其他工作区
            var visible = await scope.GetRequiredService<IWorkspaceManager>()
                .GetVisibleWorkspaceAsync(input.WorkspaceId.Trim())
                .ConfigureAwait(false);
            if (visible is null || visible.IsReadOnly)
            {
                return WebApi.FailJson(404, "工作区不存在或已被删除");
            }
            workspaceId = visible.WorkspaceId;
        }
        else
        {
            return WebApi.FailJson(400, "sessionId 不能为空");
        }

        var workspace = await scope.GetRequiredService<IWorkspaceManager>()
            .GetWorkspaceAsync(workspaceId)
            .ConfigureAwait(false);
        if (workspace is null)
        {
            return WebApi.FailJson(404, "工作区不存在或已被删除");
        }

        var directory = Path.Combine(
            workspace.RootPath,
            string.IsNullOrWhiteSpace(workspace.ConfigPath) ? ".luban-agent" : workspace.ConfigPath!,
            "temp",
            "uploads",
            DateTime.Now.ToString("yyyyMMdd"));
        Directory.CreateDirectory(directory);

        var accepted = new List<AcceptedAttachmentDto>();
        var rejected = new List<RejectedAttachmentDto>();

        for (var index = 0; index < files.Count; index++)
        {
            var file = files[index];
            var originalName = string.IsNullOrWhiteSpace(file.FileName) ? "未命名文件" : file.FileName.Trim();

            // 超出本批次上限：明确拒绝，不做静默截断
            if (index >= AttachmentService.MaxAttachmentsPerMessage)
            {
                rejected.Add(new RejectedAttachmentDto(
                    originalName,
                    $"超出单次上限（最多 {AttachmentService.MaxAttachmentsPerMessage} 个）"));
                continue;
            }

            var safeName = SafeFileName(originalName);
            var extension = Path.GetExtension(safeName);

            if (string.IsNullOrEmpty(extension)
                || !MediaTypeUtil.ExtensionToMediaType.ContainsKey(extension))
            {
                rejected.Add(new RejectedAttachmentDto(originalName, "不支持的文件类型"));
                continue;
            }

            if (MediaTypeUtil.IsHeicLike(safeName))
            {
                rejected.Add(new RejectedAttachmentDto(originalName, "HEIC/HEIF 无法解码，请先转换为 PNG 或 JPEG"));
                continue;
            }

            var isImage = MediaTypeUtil.IsImage(safeName);
            var maxBytes = WebAttachmentLimits.MaxBytesOf(isImage);

            // 先按 Base64 长度估算，避免为超限载荷先分配解码缓冲
            if (WebAttachmentLimits.EstimateDecodedBytes(file.ContentBase64) > maxBytes)
            {
                rejected.Add(new RejectedAttachmentDto(originalName, WebAttachmentLimits.OverLimitReason(isImage)));
                continue;
            }

            byte[] bytes;
            try
            {
                bytes = Convert.FromBase64String(file.ContentBase64 ?? string.Empty);
            }
            catch (FormatException)
            {
                rejected.Add(new RejectedAttachmentDto(originalName, "文件内容不是合法的 Base64"));
                continue;
            }

            if (bytes.Length == 0)
            {
                rejected.Add(new RejectedAttachmentDto(originalName, "文件内容为空"));
                continue;
            }

            if (bytes.LongLength > maxBytes)
            {
                rejected.Add(new RejectedAttachmentDto(originalName, WebAttachmentLimits.OverLimitReason(isImage)));
                continue;
            }

            // 图片只读头判像素总数：整幅解码要占 宽×高×4 字节，拦在落盘之前
            if (isImage && WebAttachmentLimits.ValidateImage(bytes) is { } reason)
            {
                rejected.Add(new RejectedAttachmentDto(originalName, reason));
                continue;
            }

            var storedName = $"{Guid.NewGuid():N}"[..8] + "_" + safeName;
            var path = Path.Combine(directory, storedName);
            await System.IO.File.WriteAllBytesAsync(path, bytes).ConfigureAwait(false);

            // 相对路径供前端 /file/read 预览；落盘目录固定在工作区的 temp 子目录下，正常必命中
            WebFilePath.TryGetRelative(workspace.RootPath, path, out var webPath);

            accepted.Add(new AcceptedAttachmentDto(
                path,
                storedName,
                MediaTypeUtil.ResolveMediaType(safeName),
                bytes.LongLength,
                webPath));
        }

        return WebApi.OkJson(new AttachmentUploadResult(accepted, rejected));
    });

    /// <summary>
    /// 去掉路径与非法字符，限制长度；只保留文件名本身。
    /// </summary>
    /// <param name="fileName">调用方给的文件名。</param>
    /// <returns>可安全落盘的文件名。</returns>
    private static string SafeFileName(string fileName)
    {
        var name = Path.GetFileName(fileName.Replace('\\', '/'));
        var invalid = Path.GetInvalidFileNameChars();
        name = new string(name.Where(c => !invalid.Contains(c)).ToArray()).Trim();
        if (name.Length == 0)
        {
            return "attachment";
        }

        if (name.Length <= 120)
        {
            return name;
        }

        var extension = Path.GetExtension(name);
        var stem = name[..^extension.Length];
        return stem[..Math.Min(80, stem.Length)] + extension;
    }
}