/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：AuxiliaryInvokerUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*描述：一次性辅助模型调用统一执行器（双后端、降级、超时/取消、用量落库、配置兼容）单测
*
*****************************************************************************/

using LubanAgentCore.Auxiliary;
using LubanAgentCore.Infrastructure;
using Microsoft.Extensions.AI;

namespace LubanAgent.Tests;

/// <summary>
/// AuxChatInvoker/AuxilarityOptionsLoader/AuxUsageMapper 单测：不连真实模型，全部用桩。
/// </summary>
[TestClass]
public class AuxiliaryInvokerUnitTest
{
    private const string Model = "deepseek:deepseek-chat";

    private static AuxiliaryOptions WithTask(string purpose, Action<AuxTaskOptions>? configure = null)
    {
        var task = AuxiliaryOptionsLoader.GetDefaultTask(purpose);
        configure?.Invoke(task);
        return new AuxiliaryOptions
        {
            Tasks = new Dictionary<string, AuxTaskOptions>(StringComparer.OrdinalIgnoreCase)
            {
                [purpose] = task
            }
        };
    }

    private static AuxRequest Request(
        string purpose,
        AuxAttribution? attribution = null,
        AuxLocalInput? localInput = null,
        TimeSpan? timeout = null)
        => new()
        {
            Purpose = purpose,
            Messages =
            [
                new ChatMessage(ChatRole.System, "sys"),
                new ChatMessage(ChatRole.User, "user")
            ],
            LocalInput = localInput ?? new AuxLocalInput(purpose, "user"),
            Attribution = attribution ?? new AuxAttribution("u1", "ws1", "s1"),
            Timeout = timeout
        };

    private static AuxChatInvoker CreateInvoker(
        FakeSelection? selection,
        FakeRouter? router,
        AuxiliaryOptions? options = null,
        IAuxLocalModel[]? locals = null,
        FakeUsageStore? store = null)
        => new(selection, router, options ?? new AuxiliaryOptions(), new AuxLocalModelCatalog(locals), store ?? new FakeUsageStore());

    [TestMethod]
    public async Task InvokeAsync_LlmPath_SetsScopeOptionsAndRecordsUsage()
    {
        var client = new FakeChatClient(Response(
            "ok",
            new UsageDetails
            {
                InputTokenCount = 1200,
                OutputTokenCount = 30,
                CachedInputTokenCount = 400,
                ReasoningTokenCount = 0
            }));
        var selection = new FakeSelection(Model);
        var router = new FakeRouter(client);
        var store = new FakeUsageStore();
        var options = WithTask(AuxUsagePurposes.ToolSecurityReview);
        var invoker = CreateInvoker(selection, router, options, store: store);

        var result = await invoker.InvokeAsync(Request(AuxUsagePurposes.ToolSecurityReview));

        Assert.IsTrue(result.Ok);
        Assert.AreEqual("ok", result.Text);
        Assert.AreEqual(AuxBackendKind.Llm, result.Backend);
        Assert.AreEqual(Model, result.Model);
        Assert.AreEqual("s1", selection.LastSessionId);
        Assert.AreEqual(1, router.Requested.Count);
        Assert.AreEqual(Model, router.Requested[0]);

        // TokenBudgetScope 用途/归属标注 & 任务 ChatOptions
        Assert.AreEqual(AuxUsagePurposes.ToolSecurityReview, client.SeenPurpose);
        Assert.AreEqual("s1", client.SeenSessionId);
        Assert.AreEqual("u1", client.SeenUserId);
        Assert.AreEqual("ws1", client.SeenWorkspaceId);
        Assert.IsNotNull(client.LastOptions);
        Assert.AreEqual(ReasoningEffort.None, client.LastOptions!.Reasoning?.Effort);
        Assert.AreEqual(0f, client.LastOptions.Temperature);
        // 安全审查默认输出上限 512：reasoning 模型的思考 token 也占输出预算，200 易截断 JSON
        Assert.AreEqual(512, client.LastOptions.MaxOutputTokens);

        // 用量归一化 + 落库
        Assert.IsNotNull(result.Usage);
        Assert.AreEqual(1230, result.Usage!.TotalTokens);
        Assert.AreEqual("deepseek", result.Usage.Provider);
        Assert.AreEqual("deepseek-chat", result.Usage.ModelName);
        Assert.AreEqual(1, store.Rows.Count);
        var row = store.Rows[0];
        Assert.AreEqual("u1", row.UserId);
        Assert.AreEqual("ws1", row.WorkspaceId);
        Assert.AreEqual(AuxUsagePurposes.ToolSecurityReview, row.Purpose);
        Assert.AreEqual("deepseek", row.Provider);
        Assert.AreEqual("deepseek-chat", row.ModelName);
        Assert.AreEqual(1230, row.Tokens);
        Assert.AreEqual(1200, row.InputTokens);
        Assert.AreEqual(30, row.OutputTokens);
        Assert.AreEqual(400, row.CachedInputTokens);
        Assert.AreEqual(0, row.ReasoningTokens);
        Assert.AreEqual(1, row.RequestCount);
    }

    [TestMethod]
    public async Task InvokeAsync_ConfiguredModelUnavailable_FallsBackToSessionModel()
    {
        var client = new FakeChatClient(Response("ok"));
        var selection = new FakeSelection(Model);
        var router = new FakeRouter(client)
        {
            FailFor = "ollama:qwen3:4b"
        };
        var options = WithTask(AuxUsagePurposes.SessionTitle, t =>
        {
            t.LlmModel = "ollama:qwen3:4b";
            t.AllowSessionFallback = true;
        });
        var invoker = CreateInvoker(selection, router, options);

        var result = await invoker.InvokeAsync(Request(AuxUsagePurposes.SessionTitle));

        Assert.IsTrue(result.Ok);
        Assert.AreEqual(Model, result.Model);
        CollectionAssert.AreEqual(new[] { "ollama:qwen3:4b", Model }, router.Requested);
    }

    [TestMethod]
    public async Task InvokeAsync_ConfiguredModelUnavailable_NoFallback_ReturnsModelUnavailable()
    {
        var client = new FakeChatClient(Response("ok"));
        var selection = new FakeSelection(Model);
        var router = new FakeRouter(client) { FailFor = "ollama:qwen3:4b" };
        var options = WithTask(AuxUsagePurposes.SessionTitle, t =>
        {
            t.LlmModel = "ollama:qwen3:4b";
            t.AllowSessionFallback = false;
        });
        var invoker = CreateInvoker(selection, router, options);

        var result = await invoker.InvokeAsync(Request(AuxUsagePurposes.SessionTitle));

        Assert.IsFalse(result.Ok);
        Assert.AreEqual(AuxFailureKind.ModelUnavailable, result.Failure);
        Assert.AreEqual(0, selection.Calls, "关闭回退后不应解析会话模型");
        CollectionAssert.AreEqual(new[] { "ollama:qwen3:4b" }, router.Requested);
    }

    [TestMethod]
    public async Task InvokeAsync_ModelResolutionFailures_MapToSpecificFailures()
    {
        var request = Request(AuxUsagePurposes.PromptOptimize);

        var missingSelection = await CreateInvoker(null, new FakeRouter(new FakeChatClient(Response("ok"))))
            .InvokeAsync(request);
        Assert.AreEqual(AuxFailureKind.MissingSelection, missingSelection.Failure);

        var noModel = await CreateInvoker(new FakeSelection(null), new FakeRouter(new FakeChatClient(Response("ok"))))
            .InvokeAsync(request);
        Assert.AreEqual(AuxFailureKind.NoModelSelected, noModel.Failure);

        var missingRouter = await CreateInvoker(new FakeSelection(Model), null).InvokeAsync(request);
        Assert.AreEqual(AuxFailureKind.MissingRouter, missingRouter.Failure);

        var unavailableRouter = new FakeRouter(new FakeChatClient(Response("ok"))) { FailAll = true };
        var unavailable = await CreateInvoker(new FakeSelection(Model), unavailableRouter).InvokeAsync(request);
        Assert.AreEqual(AuxFailureKind.ModelUnavailable, unavailable.Failure);
    }

    [TestMethod]
    public async Task InvokeAsync_SelfTimeout_ReturnsTimeout()
    {
        var client = new FakeChatClient(async ct =>
        {
            await Task.Delay(Timeout.Infinite, ct);
            return Response("never");
        });
        var router = new FakeRouter(client);
        var store = new FakeUsageStore();

        var result = await CreateInvoker(new FakeSelection(Model), router, store: store)
            .InvokeAsync(Request(AuxUsagePurposes.PromptOptimize, timeout: TimeSpan.FromMilliseconds(50)));

        Assert.IsFalse(result.Ok);
        Assert.AreEqual(AuxFailureKind.Timeout, result.Failure);
        Assert.AreEqual(AuxBackendKind.Llm, result.Backend);
        Assert.AreEqual(0, store.Rows.Count);
    }

    [TestMethod]
    public async Task InvokeAsync_ExternalCancellation_Rethrows()
    {
        var client = new FakeChatClient(async ct =>
        {
            await Task.Delay(Timeout.Infinite, ct);
            return Response("never");
        });
        var invoker = CreateInvoker(new FakeSelection(Model), new FakeRouter(client));
        using var cts = new CancellationTokenSource(50);

        await Assert.ThrowsAsync<OperationCanceledException>(
            () => invoker.InvokeAsync(Request(AuxUsagePurposes.PromptOptimize), cts.Token));
    }

    [TestMethod]
    public async Task InvokeAsync_UsageStoreThrows_StillReturnsSuccess()
    {
        var client = new FakeChatClient(Response("ok", new UsageDetails { InputTokenCount = 10, OutputTokenCount = 5 }));
        var store = new FakeUsageStore { Throw = true };
        var invoker = CreateInvoker(new FakeSelection(Model), new FakeRouter(client), store: store);

        var result = await invoker.InvokeAsync(Request(AuxUsagePurposes.AgentDraft));

        Assert.IsTrue(result.Ok);
        Assert.AreEqual("ok", result.Text);
        Assert.AreEqual(15, result.Usage?.TotalTokens);
    }

    [TestMethod]
    public async Task InvokeAsync_NoUsage_DoesNotRecord()
    {
        var client = new FakeChatClient(Response("ok"));
        var store = new FakeUsageStore();
        var invoker = CreateInvoker(new FakeSelection(Model), new FakeRouter(client), store: store);

        var result = await invoker.InvokeAsync(Request(AuxUsagePurposes.GitCommitMessage));

        Assert.IsTrue(result.Ok);
        Assert.IsNull(result.Usage);
        Assert.AreEqual(0, store.Rows.Count);
    }

    [TestMethod]
    public async Task InvokeAsync_TemperatureMismatch_UsesAllowedTemperatureAndRetriesOnce()
    {
        var calls = 0;
        var client = new FakeChatClient(_ =>
        {
            calls++;
            if (calls == 1)
            {
                throw new HttpRequestException(
                    "HTTP 400 bad request: {\"error\":\"invalid temperature: only 0.6 is allowed for this model\"}");
            }

            return Task.FromResult(Response("ok", new UsageDetails { InputTokenCount = 10, OutputTokenCount = 5 }));
        });
        var router = new FakeRouter(client);
        var store = new FakeUsageStore();
        var options = WithTask(AuxUsagePurposes.ToolSecurityReview, t => t.Temperature = 0);
        var invoker = CreateInvoker(new FakeSelection(Model), router, options, store: store);

        var result = await invoker.InvokeAsync(Request(AuxUsagePurposes.ToolSecurityReview));

        Assert.IsTrue(result.Ok);
        Assert.AreEqual("ok", result.Text);
        Assert.AreEqual(2, calls);
        Assert.AreEqual(0f, client.SeenOptions[0]!.Temperature);
        Assert.AreEqual(0.6f, client.SeenOptions[1]!.Temperature);
        Assert.AreEqual(1, router.Requested.Count, "降级重试不应重新选模型");
        Assert.AreEqual(AuxUsagePurposes.ToolSecurityReview, client.SeenPurpose);
        Assert.AreEqual(1, store.Rows.Count);
    }

    [TestMethod]
    public async Task InvokeAsync_TemperatureMismatch_WithoutAllowedValue_StripsTemperature()
    {
        var calls = 0;
        var client = new FakeChatClient(_ =>
        {
            calls++;
            return calls == 1
                ? throw new HttpRequestException("HTTP 400 invalid temperature for this model")
                : Task.FromResult(Response("ok"));
        });
        var options = WithTask(AuxUsagePurposes.ToolSecurityReview, t => t.Temperature = 0);
        var invoker = CreateInvoker(new FakeSelection(Model), new FakeRouter(client), options);

        var result = await invoker.InvokeAsync(Request(AuxUsagePurposes.ToolSecurityReview));

        Assert.IsTrue(result.Ok);
        Assert.AreEqual(2, calls);
        Assert.AreEqual(0f, client.SeenOptions[0]!.Temperature);
        Assert.IsNull(client.SeenOptions[1]!.Temperature, "解析不到允许值时剥离 temperature 参数");
    }

    [TestMethod]
    public async Task InvokeAsync_OtherHttpError_NoRetry()
    {
        var calls = 0;
        var client = new FakeChatClient(_ =>
        {
            calls++;
            throw new HttpRequestException("HTTP 500 internal server error");
        });
        var options = WithTask(AuxUsagePurposes.ToolSecurityReview, t => t.Temperature = 0);
        var invoker = CreateInvoker(new FakeSelection(Model), new FakeRouter(client), options);

        var result = await invoker.InvokeAsync(Request(AuxUsagePurposes.ToolSecurityReview));

        Assert.IsFalse(result.Ok);
        Assert.AreEqual(AuxFailureKind.Error, result.Failure);
        Assert.AreEqual(1, calls);
    }

    [TestMethod]
    public async Task InvokeAsync_TemperatureMismatch_NoTemperatureSet_NoRetry()
    {
        var calls = 0;
        var client = new FakeChatClient(_ =>
        {
            calls++;
            throw new HttpRequestException("HTTP 400 invalid temperature: only 0.6 is allowed for this model");
        });
        var options = WithTask(AuxUsagePurposes.ToolSecurityReview, t => t.Temperature = null);
        var invoker = CreateInvoker(new FakeSelection(Model), new FakeRouter(client), options);

        var result = await invoker.InvokeAsync(Request(AuxUsagePurposes.ToolSecurityReview));

        Assert.IsFalse(result.Ok);
        Assert.AreEqual(AuxFailureKind.Error, result.Failure);
        Assert.AreEqual(1, calls);
    }

    [TestMethod]
    public async Task InvokeAsync_Auto_LocalHighConfidence_DoesNotCallLlmNorRecordUsage()
    {
        var local = new FakeLocalModel("local-sec", [AuxUsagePurposes.ToolSecurityReview], (_, _) =>
            Task.FromResult(new AuxLocalOutput(true, "{\"verdict\":\"allow\"}", 0.95)));
        var selection = new FakeSelection(Model);
        var router = new FakeRouter(new FakeChatClient(Response("llm")));
        var store = new FakeUsageStore();
        var options = WithTask(AuxUsagePurposes.ToolSecurityReview); // 默认 Auto
        var invoker = CreateInvoker(selection, router, options, [local], store);

        var result = await invoker.InvokeAsync(Request(AuxUsagePurposes.ToolSecurityReview));

        Assert.IsTrue(result.Ok);
        Assert.AreEqual(AuxBackendKind.Local, result.Backend);
        Assert.AreEqual("local-sec", result.Model);
        Assert.AreEqual(0.95, result.Confidence);
        Assert.IsNull(result.Usage);
        Assert.IsTrue(local.Called);
        Assert.AreEqual(0, selection.Calls);
        Assert.AreEqual(0, router.Requested.Count);
        Assert.AreEqual(0, store.Rows.Count);
    }

    [TestMethod]
    public async Task InvokeAsync_Auto_LocalLowConfidence_FallsBackToLlm()
    {
        var local = new FakeLocalModel("local-sec", [AuxUsagePurposes.ToolSecurityReview], (_, _) =>
            Task.FromResult(new AuxLocalOutput(true, "{\"verdict\":\"alert\",\"reason\":\"x\"}", 0.5)));
        var router = new FakeRouter(new FakeChatClient(Response("llm", new UsageDetails { TotalTokenCount = 40 })));
        var store = new FakeUsageStore();
        var options = WithTask(AuxUsagePurposes.ToolSecurityReview);
        var invoker = CreateInvoker(new FakeSelection(Model), router, options, [local], store);

        var result = await invoker.InvokeAsync(Request(AuxUsagePurposes.ToolSecurityReview));

        Assert.IsTrue(result.Ok);
        Assert.AreEqual(AuxBackendKind.Llm, result.Backend);
        Assert.IsTrue(local.Called);
        Assert.AreEqual(Model, result.Model);
        Assert.AreEqual(1, store.Rows.Count);
    }

    [TestMethod]
    public async Task InvokeAsync_Auto_LocalThrows_FallsBackToLlm()
    {
        var local = new FakeLocalModel("local-sec", [AuxUsagePurposes.ToolSecurityReview], (_, _) =>
            throw new InvalidOperationException("onnx broken"));
        var router = new FakeRouter(new FakeChatClient(Response("llm")));
        var options = WithTask(AuxUsagePurposes.ToolSecurityReview);
        var invoker = CreateInvoker(new FakeSelection(Model), router, options, [local]);

        var result = await invoker.InvokeAsync(Request(AuxUsagePurposes.ToolSecurityReview));

        Assert.IsTrue(result.Ok);
        Assert.AreEqual(AuxBackendKind.Llm, result.Backend);
        Assert.IsTrue(local.Called);
        Assert.AreEqual(1, router.Requested.Count);
    }

    [TestMethod]
    public async Task InvokeAsync_Auto_LocalUnavailableOrModelIdMismatch_FallsBackToLlm()
    {
        var unavailable = new FakeLocalModel("local-sec", [AuxUsagePurposes.ToolSecurityReview], (_, _) =>
            Task.FromResult(new AuxLocalOutput(true, "local", 1)), available: false);
        var router = new FakeRouter(new FakeChatClient(Response("llm")));
        var options = WithTask(AuxUsagePurposes.ToolSecurityReview);
        var invoker = CreateInvoker(new FakeSelection(Model), router, options, [unavailable]);

        var result = await invoker.InvokeAsync(Request(AuxUsagePurposes.ToolSecurityReview));

        Assert.IsTrue(result.Ok);
        Assert.AreEqual(AuxBackendKind.Llm, result.Backend);
        Assert.IsFalse(unavailable.Called);
        Assert.AreEqual(1, router.Requested.Count);

        var otherModel = new FakeLocalModel("local-other", [AuxUsagePurposes.ToolSecurityReview], (_, _) =>
            Task.FromResult(new AuxLocalOutput(true, "local", 1)));
        var mismatchedRouter = new FakeRouter(new FakeChatClient(Response("llm")));
        var mismatchedOptions = WithTask(AuxUsagePurposes.ToolSecurityReview, t => t.LocalModelId = "wanted-model");
        var mismatchInvoker = CreateInvoker(new FakeSelection(Model), mismatchedRouter, mismatchedOptions, [otherModel]);

        var mismatchResult = await mismatchInvoker.InvokeAsync(Request(AuxUsagePurposes.ToolSecurityReview));

        Assert.IsTrue(mismatchResult.Ok);
        Assert.AreEqual(AuxBackendKind.Llm, mismatchResult.Backend);
        Assert.IsFalse(otherModel.Called);
        Assert.AreEqual(1, mismatchedRouter.Requested.Count);
    }

    [TestMethod]
    public async Task InvokeAsync_Auto_LocalBlankText_FallsBackToLlm()
    {
        var local = new FakeLocalModel("local-sec", [AuxUsagePurposes.ToolSecurityReview], (_, _) =>
            Task.FromResult(new AuxLocalOutput(true, "   ", 0.99)));
        var router = new FakeRouter(new FakeChatClient(Response("llm")));
        var options = WithTask(AuxUsagePurposes.ToolSecurityReview);
        var invoker = CreateInvoker(new FakeSelection(Model), router, options, [local]);

        var result = await invoker.InvokeAsync(Request(AuxUsagePurposes.ToolSecurityReview));

        Assert.IsTrue(result.Ok);
        Assert.AreEqual(AuxBackendKind.Llm, result.Backend);
        Assert.IsTrue(local.Called);
        Assert.AreEqual(1, router.Requested.Count);
    }

    [TestMethod]
    public async Task InvokeAsync_Auto_LocalTimeout_SharesOverallBudgetWithLlm()
    {
        var local = new FakeLocalModel("local-sec", [AuxUsagePurposes.ToolSecurityReview], async (_, ct) =>
        {
            await Task.Delay(Timeout.Infinite, ct);
            return new AuxLocalOutput(true, "never", 1);
        });
        var llmSawCanceledToken = false;
        var client = new FakeChatClient(ct =>
        {
            llmSawCanceledToken = ct.IsCancellationRequested;
            if (llmSawCanceledToken)
            {
                throw new OperationCanceledException(ct);
            }

            return Task.FromResult(Response("llm"));
        });
        var router = new FakeRouter(client);
        var options = WithTask(AuxUsagePurposes.ToolSecurityReview);
        var invoker = CreateInvoker(new FakeSelection(Model), router, options, [local]);

        var result = await invoker.InvokeAsync(
            Request(AuxUsagePurposes.ToolSecurityReview, timeout: TimeSpan.FromMilliseconds(60)));

        Assert.IsFalse(result.Ok);
        Assert.AreEqual(AuxFailureKind.Timeout, result.Failure);
        Assert.IsTrue(local.Called);
        Assert.AreEqual(1, router.Requested.Count);
        Assert.IsTrue(llmSawCanceledToken, "本地模型与回退 LLM 应共享同一整体超时预算，本地耗尽后 LLM 不得重新计时");
    }

    [TestMethod]
    public async Task InvokeAsync_LlmBackend_SkipsLocal()
    {
        var local = new FakeLocalModel("local-sec", [AuxUsagePurposes.ToolSecurityReview], (_, _) =>
            throw new InvalidOperationException("should not be called"));
        var router = new FakeRouter(new FakeChatClient(Response("llm")));
        var options = WithTask(AuxUsagePurposes.ToolSecurityReview, t => t.Backend = AuxBackendKind.Llm);
        var invoker = CreateInvoker(new FakeSelection(Model), router, options, [local]);

        var result = await invoker.InvokeAsync(Request(AuxUsagePurposes.ToolSecurityReview));

        Assert.IsTrue(result.Ok);
        Assert.AreEqual(AuxBackendKind.Llm, result.Backend);
        Assert.IsFalse(local.Called);
    }

    [TestMethod]
    public async Task InvokeAsync_LocalOnly_NoFallback_ReturnsNotAnsweredWithoutCallingLlm()
    {
        var local = new FakeLocalModel("local-sec", [AuxUsagePurposes.ToolSecurityReview], (_, _) =>
            Task.FromResult(new AuxLocalOutput(true, "{\"verdict\":\"alert\",\"reason\":\"x\"}", 0.4)));
        var router = new FakeRouter(new FakeChatClient(Response("llm")));
        var options = WithTask(AuxUsagePurposes.ToolSecurityReview, t =>
        {
            t.Backend = AuxBackendKind.Local;
            t.FallbackToLlm = false;
        });
        var invoker = CreateInvoker(new FakeSelection(Model), router, options, [local]);

        var result = await invoker.InvokeAsync(Request(AuxUsagePurposes.ToolSecurityReview));

        Assert.IsFalse(result.Ok);
        Assert.AreEqual(AuxFailureKind.NotAnswered, result.Failure);
        Assert.AreEqual(AuxBackendKind.Local, result.Backend);
        Assert.AreEqual("local-sec", result.Model);
        Assert.IsTrue(local.Called);
        Assert.AreEqual(0, router.Requested.Count);
    }

    [TestMethod]
    public async Task InvokeAsync_LocalOnly_NoLocalModel_ReturnsLocalUnavailable()
    {
        var router = new FakeRouter(new FakeChatClient(Response("llm")));
        var options = WithTask(AuxUsagePurposes.ToolSecurityReview, t =>
        {
            t.Backend = AuxBackendKind.Local;
            t.FallbackToLlm = false;
        });
        var invoker = CreateInvoker(new FakeSelection(Model), router, options);

        var result = await invoker.InvokeAsync(Request(AuxUsagePurposes.ToolSecurityReview));

        Assert.IsFalse(result.Ok);
        Assert.AreEqual(AuxFailureKind.LocalUnavailable, result.Failure);
        Assert.AreEqual(0, router.Requested.Count);
    }

    [TestMethod]
    public async Task InvokeAsync_DisabledTask_ReturnsDisabledWithoutAnyModelCall()
    {
        var selection = new FakeSelection(Model);
        var router = new FakeRouter(new FakeChatClient(Response("llm")));
        var options = WithTask(AuxUsagePurposes.ToolSecurityReview, t => t.Enabled = false);
        var invoker = CreateInvoker(selection, router, options);

        var result = await invoker.InvokeAsync(Request(AuxUsagePurposes.ToolSecurityReview));

        Assert.IsFalse(result.Ok);
        Assert.AreEqual(AuxFailureKind.Disabled, result.Failure);
        Assert.AreEqual(0, selection.Calls);
        Assert.AreEqual(0, router.Requested.Count);
    }

    [TestMethod]
    public void OptionsLoader_LegacyKeysCompatible_AndNewConfigTakesPrecedence()
    {
        var legacy = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                // 模拟仓库 appsettings：新段已存在但未写 Enabled/TimeoutSeconds，旧键（含用户覆盖）仍须生效
                ["LuBanAgent:Auxiliary:Tasks:tool_security_review:Backend"] = "auto",
                ["LuBanAgent:Auxiliary:Tasks:tool_security_review:MaxOutputTokens"] = "200",
                ["LuBanAgent:TokenBudget:AutoNameModel"] = "ollama:qwen3:4b",
                ["LuBanAgent:ToolSecurityReview:Enabled"] = "false",
                ["LuBanAgent:ToolSecurityReview:TimeoutSeconds"] = "7"
            })
            .Build();

        var options = AuxiliaryOptionsLoader.Load(legacy);
        Assert.AreEqual("ollama:qwen3:4b", options.Tasks[AuxUsagePurposes.SessionTitle].LlmModel);
        Assert.IsFalse(options.Tasks[AuxUsagePurposes.ToolSecurityReview].Enabled);
        Assert.AreEqual(7, options.Tasks[AuxUsagePurposes.ToolSecurityReview].TimeoutSeconds);
        // 其余任务仍应用代码默认值
        Assert.AreEqual(AuxBackendKind.Llm, options.Tasks[AuxUsagePurposes.PrdSplit].Backend);
        Assert.AreEqual(32000, options.Tasks[AuxUsagePurposes.PrdSplit].MaxOutputTokens);

        var overridden = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["LuBanAgent:Auxiliary:Tasks:tool_security_review:Backend"] = "auto",
                ["LuBanAgent:Auxiliary:Tasks:tool_security_review:MaxOutputTokens"] = "200",
                ["LuBanAgent:TokenBudget:AutoNameModel"] = "ollama:qwen3:4b",
                ["LuBanAgent:ToolSecurityReview:Enabled"] = "false",
                ["LuBanAgent:ToolSecurityReview:TimeoutSeconds"] = "7",
                ["LuBanAgent:Auxiliary:Tasks:title:LlmModel"] = "deepseek:deepseek-chat",
                ["LuBanAgent:Auxiliary:Tasks:tool_security_review:Enabled"] = "true",
                ["LuBanAgent:Auxiliary:Tasks:tool_security_review:TimeoutSeconds"] = "9",
                ["LuBanAgent:Auxiliary:Tasks:prompt_optimize:TimeoutSeconds"] = "0"
            })
            .Build();

        var newOptions = AuxiliaryOptionsLoader.Load(overridden);
        Assert.AreEqual("deepseek:deepseek-chat", newOptions.Tasks[AuxUsagePurposes.SessionTitle].LlmModel);
        Assert.IsTrue(newOptions.Tasks[AuxUsagePurposes.ToolSecurityReview].Enabled);
        Assert.AreEqual(9, newOptions.Tasks[AuxUsagePurposes.ToolSecurityReview].TimeoutSeconds);
        Assert.AreEqual(30, newOptions.Tasks[AuxUsagePurposes.PromptOptimize].TimeoutSeconds, "非正超时应回退任务默认值而非全局默认");
    }

    [TestMethod]
    public void OptionsLoader_BindsStringEnumsAndTaskFields()
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["LuBanAgent:Auxiliary:DefaultBackend"] = "local",
                ["LuBanAgent:Auxiliary:Tasks:prompt_optimize:Backend"] = "auto",
                ["LuBanAgent:Auxiliary:Tasks:prompt_optimize:TimeoutSeconds"] = "12",
                ["LuBanAgent:Auxiliary:Tasks:prompt_optimize:MaxOutputTokens"] = "123",
                ["LuBanAgent:Auxiliary:Tasks:prompt_optimize:Temperature"] = "0.3",
                ["LuBanAgent:Auxiliary:Tasks:prompt_optimize:DisableReasoning"] = "false"
            })
            .Build();

        var options = AuxiliaryOptionsLoader.Load(configuration);
        Assert.AreEqual(AuxBackendKind.Local, options.DefaultBackend);
        var task = options.Tasks[AuxUsagePurposes.PromptOptimize];
        Assert.AreEqual(AuxBackendKind.Auto, task.Backend);
        Assert.AreEqual(12, task.TimeoutSeconds);
        Assert.AreEqual(123, task.MaxOutputTokens);
        Assert.AreEqual(0.3, task.Temperature);
        Assert.IsFalse(task.DisableReasoning);
        // 未配置的任务仍保留代码默认
        Assert.AreEqual(32000, options.Tasks[AuxUsagePurposes.PrdSplit].MaxOutputTokens);
    }

    private static ChatResponse Response(string text, UsageDetails? usage = null)
        => new(new ChatMessage(ChatRole.Assistant, text)) { Usage = usage };

    private sealed class FakeSelection(string? model) : IAgentModelSelection
    {
        public string? ProviderId => null;

        public string? ModelId => null;

        public string QualifiedModelName => model ?? string.Empty;

        public int Calls { get; private set; }

        public string? LastSessionId { get; private set; }

        public ValueTask<string> ResolveQualifiedModelNameAsync(string? sessionId, CancellationToken ct = default)
        {
            Calls++;
            LastSessionId = sessionId;
            return ValueTask.FromResult(model ?? string.Empty);
        }
    }

    private sealed class FakeRouter(IChatClient client) : IProviderRouter
    {
        public List<string?> Requested { get; } = [];

        public string? FailFor { get; init; }

        public bool FailAll { get; init; }

        public IChatClient CreateChatClient(string? providerModel = null)
        {
            Requested.Add(providerModel);
            if (FailAll || (FailFor is not null && string.Equals(FailFor, providerModel, StringComparison.Ordinal)))
            {
                throw new InvalidOperationException("provider unavailable");
            }

            return client;
        }

        public IReadOnlyList<ProviderInfo> GetAvailableProviders() => [];
    }

    private sealed class FakeChatClient : IChatClient
    {
        private readonly Func<CancellationToken, Task<ChatResponse>> _handler;

        public FakeChatClient(ChatResponse response) : this(_ => Task.FromResult(response)) { }

        public FakeChatClient(Func<CancellationToken, Task<ChatResponse>> handler) => _handler = handler;

        public IReadOnlyList<ChatMessage>? LastMessages { get; private set; }

        public ChatOptions? LastOptions { get; private set; }

        public List<ChatOptions?> SeenOptions { get; } = [];

        public string? SeenPurpose { get; private set; }

        public string? SeenSessionId { get; private set; }

        public string? SeenUserId { get; private set; }

        public string? SeenWorkspaceId { get; private set; }

        public async Task<ChatResponse> GetResponseAsync(
            IEnumerable<ChatMessage> messages,
            ChatOptions? options = null,
            CancellationToken cancellationToken = default)
        {
            LastMessages = messages.ToList();
            LastOptions = options;
            SeenOptions.Add(options);
            SeenPurpose = TokenBudgetScope.Purpose;
            SeenSessionId = TokenBudgetScope.SessionId;
            SeenUserId = TokenBudgetScope.UserId;
            SeenWorkspaceId = TokenBudgetScope.WorkspaceId;
            return await _handler(cancellationToken);
        }

        public IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(
            IEnumerable<ChatMessage> messages,
            ChatOptions? options = null,
            CancellationToken cancellationToken = default)
            => throw new NotSupportedException();

        public object? GetService(Type serviceType, object? serviceKey = null) => null;

        public void Dispose() { }
    }

    private sealed class FakeUsageStore : IAuxUsageStore
    {
        public List<DbAuxUsage> Rows { get; } = [];

        public bool Throw { get; init; }

        public Task AddAsync(DbAuxUsage usage)
        {
            if (Throw)
            {
                throw new InvalidOperationException("db down");
            }

            Rows.Add(usage);
            return Task.CompletedTask;
        }
    }

    private sealed class FakeLocalModel(
        string modelId,
        string[] purposes,
        Func<AuxLocalInput, CancellationToken, Task<AuxLocalOutput>> handler,
        bool available = true) : IAuxLocalModel
    {
        public string ModelId => modelId;

        public IReadOnlyCollection<string> Purposes => purposes;

        public bool IsAvailable => available;

        public bool Called { get; private set; }

        public Task<AuxLocalOutput> PredictAsync(AuxLocalInput input, CancellationToken ct = default)
        {
            Called = true;
            ct.ThrowIfCancellationRequested();
            return handler(input, ct);
        }
    }
}