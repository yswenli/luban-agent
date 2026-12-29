/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebScheduleDraftModel
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：定时任务对话创建的模型实现（走统一辅助模型调用，按 schedule_parse 用途解析全局模型）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 定时任务对话创建的模型实现。
/// </summary>
/// <remarks>
/// 与 Agent 草稿 / 提示词改写同口径：不装配工具、不读会话历史，只把固定系统指令与草稿消息交给模型。
/// 未选模型或供应商不可用抛 <see cref="InvalidOperationException"/>（接口层转 503），
/// 超时抛 <see cref="TimeoutException"/>（接口层转 504）。
/// </remarks>
public sealed class WebScheduleDraftModel : IScheduleDraftModel
{
    private readonly IAuxChatInvoker _invoker;
    private readonly IUserContext? _userContext;

    /// <summary>
    /// 创建定时任务解析模型。
    /// </summary>
    /// <param name="invoker">统一辅助模型调用执行器（按 schedule_parse 任务配置解析全局模型）。</param>
    /// <param name="userContext">当前用户上下文（用量归属）。</param>
    public WebScheduleDraftModel(IAuxChatInvoker invoker, IUserContext? userContext = null)
    {
        _invoker = invoker ?? throw new ArgumentNullException(nameof(invoker));
        _userContext = userContext;
    }

    /// <inheritdoc />
    public async Task<ScheduleDraftCompletion> CompleteAsync(
        string systemPrompt,
        IReadOnlyList<ChatMessage> messages,
        CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(systemPrompt);
        ArgumentNullException.ThrowIfNull(messages);

        var chat = new List<ChatMessage>(messages.Count + 1)
        {
            new(ChatRole.System, systemPrompt)
        };
        chat.AddRange(messages);

        var result = await _invoker.InvokeAsync(new AuxRequest
        {
            Purpose = AuxUsagePurposes.ScheduleParse,
            Messages = chat,
            Attribution = new AuxAttribution(UserId: _userContext?.UserId)
        }, ct).ConfigureAwait(false);

        if (!result.Ok) throw MapAuxError(result.Failure);

        return new ScheduleDraftCompletion(result.Text ?? string.Empty, result.Usage?.TotalTokens ?? 0);
    }

    /// <summary>
    /// 把辅助模型调用的失败分类映射为面向调用方的异常。
    /// </summary>
    /// <param name="failure">失败分类。</param>
    /// <returns>对应的异常实例。</returns>
    public static Exception MapAuxError(AuxFailureKind failure)
    {
        switch (failure)
        {
            case AuxFailureKind.MissingSelection:
            case AuxFailureKind.NoModelSelected:
            case AuxFailureKind.Disabled:
                return new InvalidOperationException("尚未选择模型：请先在设置里选定模型再创建定时任务");
            case AuxFailureKind.MissingRouter:
            case AuxFailureKind.ModelUnavailable:
                return new InvalidOperationException("当前模型不可用：请检查供应商配置后重试");
            case AuxFailureKind.Timeout:
                return new TimeoutException("定时任务解析超时，请稍后重试");
            default:
                return new InvalidOperationException("定时任务解析失败，请稍后重试");
        }
    }
}
