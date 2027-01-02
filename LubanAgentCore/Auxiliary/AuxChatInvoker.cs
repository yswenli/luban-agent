/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Auxiliary
*文件名：AuxChatInvoker
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/22
*描述：一次性辅助模型调用统一执行器：LLM（云端/本地）与本地非 LLM 模型双后端、
*      模型解析回退、超时/取消分类、TokenBudgetScope 标注、统一用量落库
*
*****************************************************************************/

namespace LubanAgentCore.Auxiliary;

/// <summary>一次性辅助模型调用统一入口。</summary>
public interface IAuxChatInvoker
{
    /// <summary>执行一次辅助调用。</summary>
    /// <param name="request">调用请求。</param>
    /// <param name="ct">外部取消令牌；外部取消导致的 OCE 会原样抛出。</param>
    /// <returns>调用结果（成功文本/失败分类/用量）。</returns>
    Task<AuxInvocationResult> InvokeAsync(AuxRequest request, CancellationToken ct = default);
}

/// <summary>
/// 统一执行器：所有一次性辅助模型调用（命名、提交信息、安全审查、改写、草稿、PRD 拆分、迭代用例）
/// 都经此发起。不装配工具、不读会话历史、不进入当前 agent 上下文。
/// </summary>
public sealed class AuxChatInvoker(
    IAgentModelSelection? selection,
    IProviderRouter? router,
    AuxiliaryOptions options,
    AuxLocalModelCatalog localModels,
    IAuxUsageStore usageStore) : IAuxChatInvoker
{
    private readonly IAgentModelSelection? _selection = selection;
    private readonly IProviderRouter? _router = router;
    private readonly AuxiliaryOptions _options = options ?? new AuxiliaryOptions();
    private readonly AuxLocalModelCatalog _localModels = localModels ?? new AuxLocalModelCatalog();
    private readonly IAuxUsageStore _usageStore = usageStore ?? throw new ArgumentNullException(nameof(usageStore));

    /// <inheritdoc />
    public async Task<AuxInvocationResult> InvokeAsync(AuxRequest request, CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        var task = AuxiliaryOptionsLoader.ResolveTask(_options, request.Purpose);
        var backend = task.Backend ?? _options.DefaultBackend;
        if (!task.Enabled)
        {
            return Fail(AuxFailureKind.Disabled, backend);
        }

        var attribution = request.Attribution ?? new AuxAttribution();
        var timeout = ResolveTimeout(request, task);
        // 一次辅助调用的整体超时：本地模型与回退的 LLM 共享同一份预算，避免串行叠加（安全审查最多等 2×5s）
        using var timeoutCts = CancellationTokenSource.CreateLinkedTokenSource(ct);
        timeoutCts.CancelAfter(timeout);
        var tryLocal = backend is AuxBackendKind.Auto or AuxBackendKind.Local;
        var tryLlm = backend == AuxBackendKind.Llm
                     || backend == AuxBackendKind.Auto
                     || (backend == AuxBackendKind.Local && task.FallbackToLlm);

        if (tryLocal)
        {
            var localFailure = AuxFailureKind.None;
            IAuxLocalModel? localModel = null;
            if (request.LocalInput is null)
            {
                localFailure = AuxFailureKind.LocalUnavailable;
            }
            else
            {
                localModel = _localModels.Find(request.Purpose, task.LocalModelId);
                if (localModel is null)
                {
                    localFailure = AuxFailureKind.LocalUnavailable;
                }
                else
                {
                    try
                    {
                        var startedAt = Environment.TickCount64;
                        var output = await localModel
                            .PredictAsync(request.LocalInput, timeoutCts.Token)
                            .ConfigureAwait(false);

                        var minConfidence = task.MinLocalConfidence is >= 0 and <= 1
                            ? task.MinLocalConfidence
                            : 0.75;
                        if (output.Answered
                            && !string.IsNullOrWhiteSpace(output.Text)
                            && output.Confidence >= minConfidence)
                        {
                            Logger.Info(
                                $"辅助模型调用（本地）：purpose={request.Purpose}, model={localModel.ModelId}, " +
                                $"sessionId={attribution.SessionId}, answered=true, confidence={output.Confidence:F2}, " +
                                $"elapsedMs={Environment.TickCount64 - startedAt}");
                            return new AuxInvocationResult
                            {
                                Ok = true,
                                Text = output.Text,
                                Confidence = output.Confidence,
                                Backend = AuxBackendKind.Local,
                                Model = localModel.ModelId
                            };
                        }

                        localFailure = AuxFailureKind.NotAnswered;
                    }
                    catch (OperationCanceledException) when (ct.IsCancellationRequested)
                    {
                        throw;
                    }
                    catch (OperationCanceledException)
                    {
                        Logger.Warn(
                            $"辅助本地模型超时：purpose={request.Purpose}, model={localModel.ModelId}, timeout={timeout.TotalSeconds:0.##}s");
                        localFailure = AuxFailureKind.NotAnswered;
                    }
                    catch (Exception ex)
                    {
                        Logger.Warn(
                            $"辅助本地模型异常：purpose={request.Purpose}, model={localModel.ModelId}, error={ex.Message}");
                        localFailure = AuxFailureKind.NotAnswered;
                    }
                }
            }

            if (!tryLlm)
            {
                return Fail(
                    localFailure == AuxFailureKind.None ? AuxFailureKind.NotAnswered : localFailure,
                    AuxBackendKind.Local,
                    localModel?.ModelId);
            }
        }

        if (_selection is null)
        {
            return Fail(AuxFailureKind.MissingSelection, AuxBackendKind.Llm);
        }

        var candidates = new List<string>();
        var configuredModel = !string.IsNullOrWhiteSpace(request.LlmModelOverride)
            ? request.LlmModelOverride
            : task.LlmModel;
        AddCandidate(candidates, configuredModel);

        if (string.IsNullOrWhiteSpace(configuredModel) || task.AllowSessionFallback)
        {
            try
            {
                var sessionModel = await _selection
                    .ResolveQualifiedModelNameAsync(attribution.SessionId, ct)
                    .ConfigureAwait(false);
                AddCandidate(candidates, sessionModel);
            }
            catch (OperationCanceledException) when (ct.IsCancellationRequested)
            {
                throw;
            }
            catch (Exception ex)
            {
                Logger.Warn(
                    $"辅助模型调用：解析模型失败。purpose={request.Purpose}, sessionId={attribution.SessionId}, error={ex.Message}");
                if (candidates.Count == 0)
                {
                    return Fail(AuxFailureKind.Error, AuxBackendKind.Llm, message: ex.Message);
                }
            }
        }

        if (candidates.Count == 0)
        {
            return Fail(AuxFailureKind.NoModelSelected, AuxBackendKind.Llm);
        }

        if (_router is null)
        {
            return Fail(AuxFailureKind.MissingRouter, AuxBackendKind.Llm, candidates[0]);
        }

        IChatClient? client = null;
        string? chosenModel = null;
        Exception? lastCreateError = null;
        foreach (var candidate in candidates)
        {
            try
            {
                client = _router.CreateChatClient(candidate);
                chosenModel = candidate;
                break;
            }
            catch (Exception ex)
            {
                lastCreateError = ex;
                Logger.Warn(
                    $"辅助模型调用：创建客户端失败。purpose={request.Purpose}, model={candidate}, error={ex.Message}");
            }
        }

        if (client is null || chosenModel is null)
        {
            return Fail(
                AuxFailureKind.ModelUnavailable,
                AuxBackendKind.Llm,
                candidates[0],
                lastCreateError?.Message);
        }

        var chatOptions = BuildChatOptions(request, task);

        try
        {
            ChatResponse? response;
            // 辅助调用显式标注用途：独立于当前回合（不占回合预算、审计可区分），并带上归属身份
            using (TokenBudgetScope.Enter(
                       attribution.SessionId,
                       null,
                       request.Purpose,
                       null,
                       attribution.UserId,
                       attribution.WorkspaceId))
            {
                try
                {
                    response = await client
                        .GetResponseAsync(request.Messages, chatOptions, timeoutCts.Token)
                        .ConfigureAwait(false);
                }
                catch (Exception ex) when (CanRetryWithTemperatureFallback(ex, chatOptions, timeoutCts))
                {
                    var fallback = TryParseAllowedTemperature(ex);
                    // 使用全新 ChatOptions：避免就地改写已交给客户端审计/日志的对象引用
                    var retryOptions = BuildChatOptions(request, task);
                    retryOptions.Temperature = fallback;
                    Logger.Warn(
                        $"辅助模型调用参数降级重试：purpose={request.Purpose}, model={chosenModel}, " +
                        $"temperature={(fallback.HasValue ? fallback.Value.ToString(System.Globalization.CultureInfo.InvariantCulture) : "unset")}, " +
                        $"error={ex.Message}");
                    using (TokenBudgetScope.Enter(
                               attribution.SessionId,
                               null,
                               request.Purpose,
                               null,
                               attribution.UserId,
                               attribution.WorkspaceId))
                    {
                        response = await client
                            .GetResponseAsync(request.Messages, retryOptions, timeoutCts.Token)
                            .ConfigureAwait(false);
                    }
                }
            }

            var usage = AuxUsageMapper.FromUsage(response?.Usage, chosenModel);
            if (request.RecordUsage)
            {
                await RecordUsageAsync(usage, request.Purpose, attribution).ConfigureAwait(false);
            }

            return new AuxInvocationResult
            {
                Ok = true,
                Text = response?.Text,
                Backend = AuxBackendKind.Llm,
                Model = chosenModel,
                Usage = usage
            };
        }
        catch (OperationCanceledException) when (ct.IsCancellationRequested)
        {
            // 外部取消：交给调用方/框架按取消处理，不吞
            throw;
        }
        catch (OperationCanceledException)
        {
            Logger.Warn(
                $"辅助模型调用超时：purpose={request.Purpose}, model={chosenModel}, timeout={timeout.TotalSeconds:0.##}s");
            return Fail(AuxFailureKind.Timeout, AuxBackendKind.Llm, chosenModel);
        }
        catch (Exception ex)
        {
            Logger.Warn(
                $"辅助模型调用异常：purpose={request.Purpose}, model={chosenModel}, error={ex.Message}");
            return Fail(AuxFailureKind.Error, AuxBackendKind.Llm, chosenModel, ex.Message);
        }
    }

    /// <summary>只对显式携带 temperature 且明确报参数不兼容的失败做一次降级重试；取消/超时/其他错误不重试。</summary>
    private static bool CanRetryWithTemperatureFallback(
        Exception ex,
        ChatOptions options,
        CancellationTokenSource timeoutCts)
        => options.Temperature.HasValue
           && !timeoutCts.IsCancellationRequested
           && IsTemperatureMismatch(ex);

    private static bool IsTemperatureMismatch(Exception ex)
    {
        var text = CollectExceptionMessages(ex);
        if (text.IndexOf("temperature", StringComparison.OrdinalIgnoreCase) < 0) return false;
        return text.IndexOf("invalid", StringComparison.OrdinalIgnoreCase) >= 0
               || text.IndexOf("only", StringComparison.OrdinalIgnoreCase) >= 0
               || text.IndexOf("allowed", StringComparison.OrdinalIgnoreCase) >= 0
               || text.IndexOf("unsupported", StringComparison.OrdinalIgnoreCase) >= 0
               || text.IndexOf("not supported", StringComparison.OrdinalIgnoreCase) >= 0;
    }

    /// <summary>从错误信息中提取模型要求的固定温度（如 only 0.6 is allowed）；解析不到则返回 null 表示剥离该参数。</summary>
    private static float? TryParseAllowedTemperature(Exception ex)
    {
        var match = System.Text.RegularExpressions.Regex.Match(
            CollectExceptionMessages(ex),
            @"only\s+(\d+(?:\.\d+)?)\s+is\s+allowed",
            System.Text.RegularExpressions.RegexOptions.IgnoreCase);
        if (!match.Success) return null;
        return float.TryParse(
            match.Groups[1].Value,
            System.Globalization.NumberStyles.Float,
            System.Globalization.CultureInfo.InvariantCulture,
            out var value)
            ? value
            : null;
    }

    private static string CollectExceptionMessages(Exception ex)
    {
        var sb = new System.Text.StringBuilder();
        for (var current = ex; current is not null; current = current.InnerException)
        {
            if (!string.IsNullOrWhiteSpace(current.Message)) sb.Append(current.Message).Append(' ');
            if (current is AggregateException aggregate)
            {
                foreach (var inner in aggregate.InnerExceptions)
                {
                    if (!string.IsNullOrWhiteSpace(inner.Message)) sb.Append(inner.Message).Append(' ');
                }
            }
        }

        return sb.ToString();
    }

    private TimeSpan ResolveTimeout(AuxRequest request, AuxTaskOptions task)
    {
        if (request.Timeout is { } requestTimeout && requestTimeout > TimeSpan.Zero)
        {
            return requestTimeout;
        }

        var seconds = task.TimeoutSeconds is > 0
            ? task.TimeoutSeconds.Value
            : (_options.DefaultTimeoutSeconds > 0 ? _options.DefaultTimeoutSeconds : 30);
        return TimeSpan.FromSeconds(seconds);
    }

    private static ChatOptions BuildChatOptions(AuxRequest request, AuxTaskOptions task)
    {
        var chatOptions = new ChatOptions();
        var disableReasoning = request.DisableReasoning ?? task.DisableReasoning;
        if (disableReasoning)
        {
            chatOptions.Reasoning = new ReasoningOptions { Effort = ReasoningEffort.None };
        }

        if (request.Temperature is { } requestTemperature)
        {
            chatOptions.Temperature = (float)requestTemperature;
        }
        else if (task.Temperature is { } taskTemperature)
        {
            chatOptions.Temperature = (float)taskTemperature;
        }

        if (request.MaxOutputTokens is { } requestMax)
        {
            chatOptions.MaxOutputTokens = requestMax;
        }
        else if (task.MaxOutputTokens is { } taskMax)
        {
            chatOptions.MaxOutputTokens = taskMax;
        }

        return chatOptions;
    }

    private async Task RecordUsageAsync(AuxUsage? usage, string purpose, AuxAttribution attribution)
    {
        var row = AuxUsageMapper.ToRow(usage, purpose, attribution);
        if (row is null)
        {
            return;
        }

        try
        {
            await _usageStore.AddAsync(row).ConfigureAwait(false);
        }
        catch (Exception ex)
        {
            // 用量落库失败不影响调用结果
            Logger.Warn(
                $"辅助调用用量落库失败：purpose={purpose}, workspaceId={attribution.WorkspaceId}, error={ex.Message}");
        }
    }

    private static void AddCandidate(List<string> candidates, string? model)
    {
        var trimmed = model?.Trim();
        if (string.IsNullOrWhiteSpace(trimmed)) return;
        if (candidates.Any(c => string.Equals(c, trimmed, StringComparison.OrdinalIgnoreCase))) return;
        candidates.Add(trimmed);
    }

    private static AuxInvocationResult Fail(
        AuxFailureKind failure,
        AuxBackendKind backend,
        string? model = null,
        string? message = null)
        => new()
        {
            Ok = false,
            Failure = failure,
            Backend = backend,
            Model = model,
            ErrorMessage = message
        };
}