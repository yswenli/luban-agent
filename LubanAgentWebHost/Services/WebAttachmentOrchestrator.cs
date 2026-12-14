/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebAttachmentOrchestrator
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：Web 端附件编排：@ 引用由 WebAgentService 预先解析，这里只负责处理已校验的绝对路径
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

using LuBan.AIAgent.Attachments;

/// <summary>
/// Web 端附件编排。
/// </summary>
/// <remarks>
/// <see cref="IAgentAttachmentOrchestrator.ExtractReferences"/> 在 <c>AgentHost</c> 解析工作区之前执行，
/// 此时没有可靠的工作区根；因此 WebHost 在 <see cref="WebAgentService"/> 中先按工作区解析 <c>@</c> 引用，
/// 本实现只把已经校验过的绝对路径交给处理器。
/// </remarks>
public sealed class WebAttachmentOrchestrator(
    AttachmentService attachments,
    IModelCapabilityGate gate) : IAgentAttachmentOrchestrator
{
    /// <inheritdoc />
    public (string Text, IReadOnlyList<string> Paths) ExtractReferences(string input)
        => (input, Array.Empty<string>());

    /// <inheritdoc />
    public Task<AttachmentProcessingResult> ProcessAsync(
        IReadOnlyList<string> paths, CancellationToken ct = default)
        => attachments.ProcessWithDiagnosticsAsync(paths, generateThumbnails: false, ct);

    /// <inheritdoc />
    public string? Validate(string modelId, IReadOnlyList<ProcessedAttachment> attachments)
        => attachments.Count == 0 || gate.CanAttach(modelId, attachments)
            ? null
            : gate.GetUnsupportedMessage(modelId, attachments);

    /// <inheritdoc />
    public IModelCapabilityProbe? CreateProbe(string modelId, bool hasImage)
        => gate.CreateProbe(modelId, hasImage);
}