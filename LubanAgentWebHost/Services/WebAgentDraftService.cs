/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebAgentDraftService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：Agent 草稿对话接口与草稿模型实现（一次性非流式补全）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// Agent 草稿对话业务。
/// </summary>
/// <remarks>
/// 编排在核心 <see cref="IAgentDraftService"/>；这里只做请求作用域解析与错误码映射：
/// 草稿不存在 404、缺必填项 / 参数非法 400、同名冲突 409、目录 / 模型不可用 503。
/// </remarks>
public static class WebAgentDraftService
{
    /// <summary>开始草稿对话（不调用模型）。</summary>
    /// <returns>草稿标识、固定开场白与空草稿。</returns>
    public static Task<ActionResult> StartAsync() => WebApi.RunGuardedAsync(async () =>
    {
        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        try
        {
            var start = await scope.GetRequiredService<IAgentDraftService>()
                .StartAsync(WebApi.UserId, WebApi.Runtime.ShutdownToken)
                .ConfigureAwait(false);
            return WebApi.OkJson(new AgentDraftStartResponse(start.DraftId, start.Reply, start.Draft));
        }
        catch (InvalidOperationException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
    });

    /// <summary>推进一步草稿对话。</summary>
    /// <param name="payload">包装后的 <see cref="AgentDraftChatRequest"/> JSON。</param>
    /// <returns><c>{ reply, draft, warnings }</c>。</returns>
    public static Task<ActionResult> ChatAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<AgentDraftChatRequest>(payload, out var input) || input is null)
        {
            return WebApi.FailJson(400, "请求体不是合法的 JSON");
        }

        if (string.IsNullOrWhiteSpace(input.DraftId))
        {
            return WebApi.FailJson(400, "draftId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        try
        {
            var turn = await scope.GetRequiredService<IAgentDraftService>()
                .ChatAsync(WebApi.UserId, input.DraftId.Trim(), input.Message ?? string.Empty,
                    WebApi.Runtime.ShutdownToken)
                .ConfigureAwait(false);
            return WebApi.OkJson(new AgentDraftChatResponse(turn.Reply, turn.Draft, turn.Warnings));
        }
        catch (AgentDraftNotFoundException ex)
        {
            return WebApi.FailJson(404, ex.Message);
        }
        catch (AgentDraftIncompleteException ex)
        {
            return WebApi.FailJson(400, ex.Message);
        }
        catch (TimeoutException ex)
        {
            return WebApi.FailJson(504, ex.Message);
        }
        catch (ArgumentException ex)
        {
            return WebApi.FailJson(400, ex.Message);
        }
        catch (InvalidOperationException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
    });

    /// <summary>结束草稿对话并按草稿新建 Agent。</summary>
    /// <param name="payload">包装后的 <see cref="AgentDraftFinishRequest"/> JSON。</param>
    /// <returns><c>{ agentId, warnings }</c>。</returns>
    public static Task<ActionResult> FinishAsync(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<AgentDraftFinishRequest>(payload, out var input) || input is null
            || string.IsNullOrWhiteSpace(input.DraftId))
        {
            return WebApi.FailJson(400, "draftId 不能为空");
        }

        await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
        try
        {
            var result = await scope.GetRequiredService<IAgentDraftService>()
                .FinishAsync(WebApi.UserId, input.DraftId.Trim(), input.Draft, WebApi.Runtime.ShutdownToken)
                .ConfigureAwait(false);
            return result is null
                ? WebApi.FailJson(404, "草稿不存在或已失效，请重新开始创建")
                : WebApi.OkJson(new { agentId = result.AgentId, warnings = result.Warnings });
        }
        catch (AgentDraftNotFoundException ex)
        {
            return WebApi.FailJson(404, ex.Message);
        }
        catch (AgentDraftIncompleteException ex)
        {
            return WebApi.FailJson(400, ex.Message);
        }
        catch (AgentNameConflictException ex)
        {
            return WebApi.FailJson(409, ex.Message);
        }
        catch (ArgumentException ex)
        {
            return WebApi.FailJson(400, ex.Message);
        }
        catch (InvalidOperationException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
    });
}

/// <summary>
/// 草稿对话的模型实现：用当前用户的全局模型做一次性非流式补全。
/// </summary>
/// <remarks>
/// 与提示词改写 / 自动命名同口径：不装配工具、不读会话历史，只把固定系统指令与草稿消息交给模型。
/// 未选模型或供应商不可用抛 <see cref="InvalidOperationException"/>，由接口层转成 503。
/// </remarks>
public sealed class WebAgentDraftModel : IAgentDraftModel
{
    private const string AssistantRole = "assistant";

    private readonly IAuxChatInvoker _invoker;
    private readonly IUserContext? _userContext;

    /// <summary>
    /// 创建草稿模型。
    /// </summary>
    /// <param name="invoker">统一辅助模型调用执行器（按 agent_draft 任务配置解析全局模型）。</param>
    /// <param name="userContext">当前用户上下文（用量归属）。</param>
    public WebAgentDraftModel(IAuxChatInvoker invoker, IUserContext? userContext = null)
    {
        _invoker = invoker ?? throw new ArgumentNullException(nameof(invoker));
        _userContext = userContext;
    }

    /// <inheritdoc />
    public async Task<AgentDraftCompletion> CompleteAsync(
        string systemPrompt,
        IReadOnlyList<AgentDraftMessage> messages,
        CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(systemPrompt);
        ArgumentNullException.ThrowIfNull(messages);

        var chat = new List<ChatMessage>(messages.Count + 1)
        {
            new(ChatRole.System, systemPrompt)
        };
        foreach (var message in messages)
        {
            var role = string.Equals(message.Role, AssistantRole, StringComparison.OrdinalIgnoreCase)
                ? ChatRole.Assistant
                : ChatRole.User;
            chat.Add(new ChatMessage(role, message.Content));
        }

        var result = await _invoker.InvokeAsync(new AuxRequest
        {
            Purpose = AuxUsagePurposes.AgentDraft,
            Messages = chat,
            Attribution = new AuxAttribution(UserId: _userContext?.UserId)
        }, ct).ConfigureAwait(false);

        if (!result.Ok)
        {
            switch (result.Failure)
            {
                case AuxFailureKind.MissingSelection:
                case AuxFailureKind.NoModelSelected:
                case AuxFailureKind.Disabled:
                    throw new InvalidOperationException("尚未选择模型：请先在设置里选定模型再创建 Agent");
                case AuxFailureKind.MissingRouter:
                case AuxFailureKind.ModelUnavailable:
                    throw new InvalidOperationException("当前模型不可用：请检查供应商配置后重试");
                case AuxFailureKind.Timeout:
                    throw new TimeoutException("Agent 草稿对话超时，请稍后重试");
                default:
                    throw new InvalidOperationException("Agent 草稿对话失败，请稍后重试");
            }
        }

        return new AgentDraftCompletion(result.Text ?? string.Empty, result.Usage?.TotalTokens ?? 0);
    }
}