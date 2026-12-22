/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Prd
*文件名：PrdSplitService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/20
*描述：PRD 拆分预览：同步来源 + 一次性非流式模型调用 + 输出归一化
*
*****************************************************************************/

namespace LubanAgentWebHost.Services.Prd;

/// <summary>
/// PRD 拆分预览服务。
/// </summary>
/// <remarks>
/// 采用统一辅助模型执行器发起一次性非流式调用（与提示词改写同口径）：不装配工具、不带会话历史，
/// 只把同步结果与补充文档交给模型，要求其直接返回 JSON 计划；
/// 模型解析、客户端创建、超时与用量由执行器统一处理。
/// </remarks>
public sealed class PrdSplitService
{
    private readonly PrdSyncService _sync;
    private readonly IAuxChatInvoker _invoker;
    private readonly IUserContext? _userContext;

    /// <summary>
    /// 创建拆分预览服务。
    /// </summary>
    /// <param name="sync">同步服务。</param>
    /// <param name="invoker">统一辅助模型调用执行器。</param>
    /// <param name="userContext">当前用户上下文（用量归属）。</param>
    public PrdSplitService(PrdSyncService sync, IAuxChatInvoker invoker, IUserContext? userContext = null)
    {
        _sync = sync;
        _invoker = invoker ?? throw new ArgumentNullException(nameof(invoker));
        _userContext = userContext;
    }

    /// <summary>
    /// 生成拆分预览。
    /// </summary>
    /// <param name="request">拆分请求。</param>
    /// <param name="cancellationToken">取消令牌。</param>
    /// <returns>拆分计划；模型未配置 / 超时 / 输出不可解析时返回失败信封。</returns>
    public async Task<YunxiaoWorkbenchResult<PrdSplitPreviewResult>> PreviewAsync(
        PrdSplitRequest request,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.ProjectId))
            return YunxiaoWorkbenchResult<PrdSplitPreviewResult>.Failure(400, "项目 ID 不能为空");

        var documents = (request.Documents ?? [])
            .Where(d => !string.IsNullOrWhiteSpace(d.Content))
            .ToList();

        var sync = await _sync.SyncAsync(new PrdSyncRequest(request.ProjectId, request.SprintId), cancellationToken)
            .ConfigureAwait(false);
        if (!sync.Ok)
            return YunxiaoWorkbenchResult<PrdSplitPreviewResult>.Failure(sync.Code, sync.Message ?? "同步失败");

        var source = sync.Data!;
        if (source.Requirements.Count == 0 && documents.Count == 0)
        {
            var reason = string.IsNullOrWhiteSpace(source.Message)
                ? "没有可拆分的内容：云效同步为空，请指定迭代或上传本地 PRD 后重试"
                : $"没有可拆分的内容：{source.Message}";
            return YunxiaoWorkbenchResult<PrdSplitPreviewResult>.Failure(400, reason);
        }

        var prompt = PrdSplitPlanner.BuildUserPrompt(source, documents);

        var result = await _invoker.InvokeAsync(new AuxRequest
        {
            Purpose = AuxUsagePurposes.PrdSplit,
            Messages =
            [
                new ChatMessage(ChatRole.System, PrdSplitPlanner.SystemInstruction),
                new ChatMessage(ChatRole.User, prompt)
            ],
            LocalInput = new AuxLocalInput(AuxUsagePurposes.PrdSplit, prompt),
            Attribution = new AuxAttribution(UserId: _userContext?.UserId)
        }, cancellationToken).ConfigureAwait(false);

        if (!result.Ok)
        {
            return result.Failure switch
            {
                AuxFailureKind.MissingSelection or AuxFailureKind.Disabled
                    => YunxiaoWorkbenchResult<PrdSplitPreviewResult>.Failure(503, "模型能力未就绪：请先在设置里完成模型配置"),
                AuxFailureKind.NoModelSelected
                    => YunxiaoWorkbenchResult<PrdSplitPreviewResult>.Failure(503, "尚未选择模型：请先在设置里选定模型"),
                AuxFailureKind.MissingRouter
                    => YunxiaoWorkbenchResult<PrdSplitPreviewResult>.Failure(503, "未配置模型供应商：请先在设置里填写模型供应商与 API Key"),
                AuxFailureKind.ModelUnavailable
                    => YunxiaoWorkbenchResult<PrdSplitPreviewResult>.Failure(503, "当前模型不可用：请检查供应商配置后重试"),
                AuxFailureKind.Timeout
                    => YunxiaoWorkbenchResult<PrdSplitPreviewResult>.Failure(504, "拆分超时，请稍后重试"),
                _ => YunxiaoWorkbenchResult<PrdSplitPreviewResult>.Failure(
                    502, $"模型调用失败：{result.ErrorMessage ?? "未取得有效结果"}")
            };
        }

        var (plan, error) = PrdSplitPlanner.Parse(result.Text);
        if (plan is null)
            return YunxiaoWorkbenchResult<PrdSplitPreviewResult>.Failure(502, $"模型输出无法解析：{error}");

        if (!string.IsNullOrWhiteSpace(request.IterationName) && plan.Iteration is not null)
            plan.Iteration.Name = request.IterationName.Trim();

        var warnings = new List<string>();
        warnings.AddRange(source.Warnings);
        warnings.AddRange(plan.Warnings);

        return YunxiaoWorkbenchResult<PrdSplitPreviewResult>.Success(new PrdSplitPreviewResult
        {
            Plan = plan,
            SyncStatus = source.Status,
            RequirementCount = source.Requirements.Count,
            DocumentNames = documents.Select(d => d.Name).ToList(),
            Warnings = warnings
        });
    }
}
