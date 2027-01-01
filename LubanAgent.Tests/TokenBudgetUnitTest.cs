/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：TokenBudgetUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：token 预算相关单元测试：召回重排、工具结果截断/清理、工具预设、审计落盘。
*
*      全部使用 fake IChatClient，不发真实模型请求。
*
*****************************************************************************/

using LubanAgentCore.Agents;
using LubanAgentCore.Infrastructure;

namespace LubanAgent.Tests;

[TestClass]
public class TokenBudgetUnitTest
{
    // ---------------- 召回重排 ----------------

    [TestMethod]
    public async Task 召回重排_文本消息并入本轮用户消息且不留系统召回()
    {
        var inner = new CapturingChatClient();
        var client = new RecallRelocationChatClient(inner, enabled: true);

        var messages = new List<ChatMessage>
        {
            new(ChatRole.System, "[对话摘要] 之前讨论了缓存"),
            new(ChatRole.System, "[记忆上下文]\n- 用户偏好简洁"),
            new(ChatRole.User, "第一问"),
            new(ChatRole.Assistant, "第一答"),
            new(ChatRole.User, "第二问")
        };

        await client.GetResponseAsync(messages);

        var sent = inner.LastMessages!;
        Assert.AreEqual(4, sent.Count, "召回消息应被移除并并入用户消息");
        Assert.IsTrue(sent[0].Text!.StartsWith("[对话摘要]"));
        Assert.IsFalse(sent.Any(m => m.Role == ChatRole.System && m.Text!.Contains("[记忆上下文]")),
            "历史前部不应再有系统召回");
        Assert.AreEqual(ChatRole.User, sent[^1].Role);
        StringAssert.Contains(sent[^1].Text!, "[记忆上下文]");
        StringAssert.Contains(sent[^1].Text!, "第二问");
    }

    [TestMethod]
    public async Task 召回重排_多模态用户消息前单插一条且不动原内容()
    {
        var inner = new CapturingChatClient();
        var client = new RecallRelocationChatClient(inner, enabled: true);

        var image = new DataContent(new byte[] { 1, 2, 3 }, "image/png");
        var messages = new List<ChatMessage>
        {
            new(ChatRole.System, "[记忆上下文]\n- 用户在看图"),
            new(ChatRole.User, [new TextContent("这张图是什么"), image])
        };

        await client.GetResponseAsync(messages);

        var sent = inner.LastMessages!;
        Assert.AreEqual(2, sent.Count);
        StringAssert.Contains(sent[0].Text!, "[记忆上下文]");
        Assert.AreEqual(ChatRole.User, sent[1].Role);
        Assert.IsTrue(sent[1].Contents.OfType<DataContent>().Any(), "原图片内容不能丢");
    }

    // ---------------- 工具结果预算 ----------------

    [TestMethod]
    public async Task 工具结果预算_超阈值清旧留新并保留失败结果()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 24_000,
            ToolResultTriggerTokens = 30_000,
            ToolResultClearAtLeastTokens = 12_000,
            ToolResultKeepRecent = 3,
            ToolResultKeepSmallTokens = 2_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);

        var messages = new List<ChatMessage>
        {
            new(ChatRole.User, "把这 15 个文件都读一下")
        };
        for (var i = 0; i < 15; i++)
        {
            messages.Add(new ChatMessage(ChatRole.Assistant,
                [new FunctionCallContent($"call{i}", "Read", null)]));
            var text = i == 2 ? "{\"isSuccess\":false,\"message\":\"boom\"}" : new string('x', 10_000);
            messages.Add(new ChatMessage(ChatRole.Tool,
                [new FunctionResultContent($"call{i}", text)]));
        }

        await client.GetResponseAsync(messages);

        var sent = inner.LastMessages!;
        var placeholders = sent
            .Where(m => m.Role == ChatRole.Tool)
            .SelectMany(m => m.Contents.OfType<FunctionResultContent>())
            .Count(r => r.Result is string s && s.Contains("上下文预算"));
        Assert.IsTrue(placeholders >= 1, "应至少清理一条旧结果");

        // 最近 3 条与失败结果必须原样保留
        var toolResults = sent.Where(m => m.Role == ChatRole.Tool)
            .SelectMany(m => m.Contents.OfType<FunctionResultContent>())
            .ToList();
        Assert.IsTrue(toolResults.TakeLast(3).All(r => r.Result is string s && s.Length == 10_000));
        Assert.IsTrue(toolResults.Any(r => r.Result is string s && s.Contains("isSuccess")));
    }

    [TestMethod]
    public async Task 工具结果预算_优先清历史且不改写本轮结果()
    {
        // 回合内改写本轮结果会让后续每次往返都重发新前缀，整轮缓存全部失效。
        // 清理必须先落在「上一轮及更早」的结果上；历史释放量够时本轮结果一条都不能动。
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 24_000,
            ToolResultTriggerTokens = 30_000,
            ToolResultClearAtLeastTokens = 12_000,
            ToolResultKeepRecent = 1,
            ToolResultKeepSmallTokens = 100,
            ToolResultTrimOldestFirst = false
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);

        var messages = new List<ChatMessage> { new(ChatRole.User, "第一轮") };
        for (var i = 0; i < 20; i++)
        {
            messages.Add(new ChatMessage(ChatRole.Assistant,
                [new FunctionCallContent($"old{i}", "Read", null)]));
            messages.Add(new ChatMessage(ChatRole.Tool,
                [new FunctionResultContent($"old{i}", new string('o', 10_000))]));
        }

        messages.Add(new ChatMessage(ChatRole.User, "第二轮"));
        for (var i = 0; i < 2; i++)
        {
            messages.Add(new ChatMessage(ChatRole.Assistant,
                [new FunctionCallContent($"new{i}", "Read", null)]));
            messages.Add(new ChatMessage(ChatRole.Tool,
                [new FunctionResultContent($"new{i}", new string('n', 10_000))]));
        }

        await client.GetResponseAsync(messages);

        var sent = inner.LastMessages!;
        var results = sent
            .Where(m => m.Role == ChatRole.Tool)
            .SelectMany(m => m.Contents.OfType<FunctionResultContent>())
            .ToList();
        var oldResults = results.Take(20).ToList();
        var newResults = results.Skip(20).ToList();

        Assert.IsTrue(
            oldResults.Count(r => r.Result is string s && s.Contains("上下文预算")) > 0,
            "历史结果超过触发线必须被清理");
        Assert.IsTrue(
            newResults.All(r => r.Result is string s && s.Length == 10_000),
            "本轮结果不能被改写：改写会让整轮前缀缓存失效");
    }

    [TestMethod]
    public async Task 单回合上限_请求数超阈值触发熔断()
    {
        // 单回合无限长跑是最大的一笔浪费：每多一步都要重发全部历史，成本近似平方增长。
        // 达到请求上限时必须由轮次入口熔断收口（落结论卡），而不是继续跑下去。
        var options = new TokenBudgetOptions { RunMaxRequests = 2, RunMaxInputTokens = int.MaxValue };
        string? reason = null;
        using var scope = TokenBudgetScope.Enter(
            "s1", null, "turn", null, null, null, new LubanAgentCore.Infrastructure.TurnMetrics(), r => reason = r);
        var client = new TurnMetricsChatClient(new CapturingChatClient(), true, options);

        await client.GetResponseAsync(new List<ChatMessage> { new(ChatRole.User, "第一问") });
        Assert.IsNull(reason, "未达上限不应熔断");

        await client.GetResponseAsync(new List<ChatMessage> { new(ChatRole.User, "第二问") });
        Assert.IsNotNull(reason, "达到请求上限必须熔断");
        StringAssert.Contains(reason, "请求");
    }

    [TestMethod]
    public async Task 软预算提醒_达阈值时注入收尾提示且不熔断()
    {
        var options = new TokenBudgetOptions
        {
            RunLimitEnabled = false,
            RunHardLimitEnabled = false,
            RunMaxRequests = 10,
            RunMaxInputTokens = int.MaxValue,
            RunSoftThresholdPercent = 70,
        };
        string? reason = null;
        var inner = new CapturingChatClient();
        using var scope = TokenBudgetScope.Enter(
            "s1", null, "turn", null, null, null, new LubanAgentCore.Infrastructure.TurnMetrics(), r => reason = r);
        var client = new TurnMetricsChatClient(inner, true, options);

        // 前 7 次调用完成后轮次累计为 7，达到 10 * 70% 的软阈值；第 8 次请求应带上提醒。
        for (var i = 0; i < 8; i++)
        {
            await client.GetResponseAsync(new List<ChatMessage> { new(ChatRole.User, $"第 {i + 1} 问") });
        }

        Assert.IsNull(reason, "软提醒不得触发熔断");
        Assert.IsNotNull(inner.LastMessages);
        StringAssert.Contains(inner.LastMessages[^1].Text!, "[预算提醒]");
        Assert.AreEqual(ChatRole.User, inner.LastMessages[^1].Role);
    }

    [TestMethod]
    public async Task 极端硬兜底_关闭常规熔断后仍拦住无限长跑()
    {
        var options = new TokenBudgetOptions
        {
            RunLimitEnabled = false,
            RunHardLimitEnabled = true,
            RunHardLimitMultiplier = 3,
            RunMaxRequests = 2,
            RunMaxInputTokens = int.MaxValue,
            RunSoftBudgetEnabled = false,
        };
        string? reason = null;
        using var scope = TokenBudgetScope.Enter(
            "s1", null, "turn", null, null, null, new LubanAgentCore.Infrastructure.TurnMetrics(), r => reason = r);
        var client = new TurnMetricsChatClient(new CapturingChatClient(), true, options);

        for (var i = 0; i < 6; i++)
        {
            await client.GetResponseAsync(new List<ChatMessage> { new(ChatRole.User, $"第 {i + 1} 问") });
            if (i == 1) Assert.IsNull(reason, "常规熔断关闭后不应在 2 次请求时收口");
        }

        Assert.IsNotNull(reason, "达到 3 倍硬兜底上限必须收口");
        StringAssert.Contains(reason, "极端兜底上限");
    }

    [TestMethod]
    public async Task 单回合上限_换轮次后重新计量()
    {
        // 聊天客户端实例跨轮复用：上一轮触过熔断后，新一轮必须重新具备上限保护，
        // 否则「只防住一次」等于没防。
        var options = new TokenBudgetOptions { RunMaxRequests = 2, RunMaxInputTokens = int.MaxValue };
        var reasons = new List<string>();
        var client = new TurnMetricsChatClient(new CapturingChatClient(), true, options);

        var run1 = new LubanAgentCore.Infrastructure.TurnMetrics();
        using (TokenBudgetScope.Enter("s1", null, "turn", null, null, null, run1, r => reasons.Add(r)))
        {
            await client.GetResponseAsync(new List<ChatMessage> { new(ChatRole.User, "第一轮 1") });
            await client.GetResponseAsync(new List<ChatMessage> { new(ChatRole.User, "第一轮 2") });
        }

        Assert.AreEqual(1, reasons.Count, "第一轮达到上限应熔断一次");

        var run2 = new LubanAgentCore.Infrastructure.TurnMetrics();
        using (TokenBudgetScope.Enter("s1", null, "turn", null, null, null, run2, r => reasons.Add(r)))
        {
            await client.GetResponseAsync(new List<ChatMessage> { new(ChatRole.User, "第二轮 1") });
            await client.GetResponseAsync(new List<ChatMessage> { new(ChatRole.User, "第二轮 2") });
        }

        Assert.AreEqual(2, reasons.Count, "新一轮必须重新独立计量并再次熔断");
    }

    [TestMethod]
    public async Task 软阈值收口_开启自动续跑时提前触发()
    {
        var options = new TokenBudgetOptions
        {
            RunMaxRequests = 10,
            RunMaxInputTokens = int.MaxValue,
            RunSoftThresholdPercent = 70,
            RunAutoContinueEnabled = true,
            RunSoftCheckpointEnabled = true
        };
        string? reason = null;
        using var scope = TokenBudgetScope.Enter(
            "s1", null, "turn", null, null, null, new LubanAgentCore.Infrastructure.TurnMetrics(), r => reason = r);
        var client = new TurnMetricsChatClient(new CapturingChatClient(), true, options);

        for (var i = 0; i < 7; i++)
        {
            await client.GetResponseAsync(new List<ChatMessage> { new(ChatRole.User, $"第 {i + 1} 问") });
        }

        Assert.IsNotNull(reason, "达到 70% 软阈值应提前收口并交给轮次入口自动续跑");
        StringAssert.Contains(reason, "软阈值");
        StringAssert.Contains(reason, "单回合收口");
    }

    [TestMethod]
    public async Task 阶段收敛提醒_达到工具调用阈值时注入且不熔断()
    {
        var options = new TokenBudgetOptions
        {
            RunLimitEnabled = false,
            RunHardLimitEnabled = false,
            RunSoftBudgetEnabled = false,
            StageCheckpointEnabled = true,
            StageCheckpointToolCalls = 2,
            StageCheckpointRepeatToolCalls = 2,
            StageCheckpointMaxReminders = 2
        };
        string? reason = null;
        var inner = new CapturingChatClient();
        var run = new LubanAgentCore.Infrastructure.TurnMetrics();
        using var scope = TokenBudgetScope.Enter(
            "s1", null, "turn", null, null, null, run, r => reason = r);
        var client = new TurnMetricsChatClient(inner, true, options);

        await client.GetResponseAsync(BuildToolCallMessages(2));
        Assert.IsFalse(HasStageReminder(inner.LastMessages), "首次请求前还没有工具调用累计");

        await client.GetResponseAsync(BuildToolCallMessages(2));
        Assert.IsTrue(HasStageReminder(inner.LastMessages), "达到工具调用阈值后应注入阶段提醒");
        Assert.IsNull(reason, "阶段提醒只能提醒，不能触发熔断");
        Assert.AreEqual(1, run.StageCheckpointReminders);
    }

    [TestMethod]
    public async Task 阶段收敛提醒_请求失败时不提交冷却和审计计数()
    {
        var options = new TokenBudgetOptions
        {
            RunLimitEnabled = false,
            RunHardLimitEnabled = false,
            RunSoftBudgetEnabled = false,
            StageCheckpointEnabled = true,
            StageCheckpointToolCalls = 1,
            StageCheckpointRepeatToolCalls = 1,
            StageCheckpointMaxReminders = 2
        };
        var inner = new CapturingChatClient { ThrowOnResponse = true };
        var run = new LubanAgentCore.Infrastructure.TurnMetrics();
        using var scope = TokenBudgetScope.Enter(
            "s1", null, "turn", null, null, null, run, _ => { });
        var client = new TurnMetricsChatClient(inner, true, options);

        await Assert.ThrowsExactlyAsync<InvalidOperationException>(
            () => client.GetResponseAsync(BuildToolCallMessages(1)));
        Assert.AreEqual(0, run.StageCheckpointReminders, "模型请求失败时不能把提醒计为已注入");

        inner.ThrowOnResponse = false;
        await client.GetResponseAsync(BuildToolCallMessages(1));
        Assert.IsTrue(HasStageReminder(inner.LastMessages));
        Assert.AreEqual(1, run.StageCheckpointReminders);
    }

    [TestMethod]
    public async Task 阶段收敛提醒_冷却期内不重复注入()
    {
        var options = new TokenBudgetOptions
        {
            RunLimitEnabled = false,
            RunHardLimitEnabled = false,
            RunSoftBudgetEnabled = false,
            StageCheckpointEnabled = true,
            StageCheckpointToolCalls = 2,
            StageCheckpointRepeatToolCalls = 4,
            StageCheckpointMaxReminders = 3
        };
        var inner = new CapturingChatClient();
        var run = new LubanAgentCore.Infrastructure.TurnMetrics();
        using var scope = TokenBudgetScope.Enter("s1", null, "turn", null, null, null, run, _ => { });
        var client = new TurnMetricsChatClient(inner, true, options);

        await client.GetResponseAsync(BuildToolCallMessages(2));
        await client.GetResponseAsync(BuildToolCallMessages(2));
        Assert.IsTrue(HasStageReminder(inner.LastMessages));

        await client.GetResponseAsync(BuildToolCallMessages(6));
        Assert.IsFalse(HasStageReminder(inner.LastMessages), "冷却间隔未满足时不得重复提醒");

        await client.GetResponseAsync(BuildToolCallMessages(6));
        Assert.IsTrue(HasStageReminder(inner.LastMessages), "新增工具调用达到冷却间隔后应再次提醒");
        Assert.AreEqual(2, run.StageCheckpointReminders);
    }

    [TestMethod]
    public async Task 阶段收敛提醒_最大次数生效()
    {
        var options = new TokenBudgetOptions
        {
            RunLimitEnabled = false,
            RunHardLimitEnabled = false,
            RunSoftBudgetEnabled = false,
            StageCheckpointEnabled = true,
            StageCheckpointToolCalls = 1,
            StageCheckpointRepeatToolCalls = 1,
            StageCheckpointMaxReminders = 2
        };
        var inner = new CapturingChatClient();
        var run = new LubanAgentCore.Infrastructure.TurnMetrics();
        using var scope = TokenBudgetScope.Enter("s1", null, "turn", null, null, null, run, _ => { });
        var client = new TurnMetricsChatClient(inner, true, options);

        var expected = new[] { false, true, false, true, false, false };
        var counts = new[] { 1, 1, 2, 2, 3, 3 };
        for (var i = 0; i < counts.Length; i++)
        {
            await client.GetResponseAsync(BuildToolCallMessages(counts[i]));
            Assert.AreEqual(expected[i], HasStageReminder(inner.LastMessages), $"第 {i + 1} 次请求提醒状态不符合预期");
        }

        Assert.AreEqual(2, run.StageCheckpointReminders);
    }

    [TestMethod]
    public async Task 阶段收敛提醒_关闭开关或最大次数为零时不注入()
    {
        foreach (var options in new[]
                 {
                     new TokenBudgetOptions
                     {
                         RunLimitEnabled = false,
                         RunHardLimitEnabled = false,
                         RunSoftBudgetEnabled = false,
                         StageCheckpointEnabled = false,
                         StageCheckpointToolCalls = 1,
                         StageCheckpointMaxReminders = 2
                     },
                     new TokenBudgetOptions
                     {
                         RunLimitEnabled = false,
                         RunHardLimitEnabled = false,
                         RunSoftBudgetEnabled = false,
                         StageCheckpointEnabled = true,
                         StageCheckpointToolCalls = 1,
                         StageCheckpointMaxReminders = 0
                     }
                 })
        {
            var inner = new CapturingChatClient();
            var run = new LubanAgentCore.Infrastructure.TurnMetrics();
            using var scope = TokenBudgetScope.Enter("s1", null, "turn", null, null, null, run, _ => { });
            var client = new TurnMetricsChatClient(inner, true, options);

            await client.GetResponseAsync(BuildToolCallMessages(1));
            await client.GetResponseAsync(BuildToolCallMessages(1));

            Assert.IsFalse(HasStageReminder(inner.LastMessages));
            Assert.AreEqual(0, run.StageCheckpointReminders);
        }
    }

    [TestMethod]
    public async Task 阶段收敛提醒_自动续跑Reset后重新计数()
    {
        var options = new TokenBudgetOptions
        {
            RunLimitEnabled = false,
            RunHardLimitEnabled = false,
            RunSoftBudgetEnabled = false,
            StageCheckpointEnabled = true,
            StageCheckpointToolCalls = 1,
            StageCheckpointRepeatToolCalls = 1,
            StageCheckpointMaxReminders = 1
        };
        var inner = new CapturingChatClient();
        var run = new LubanAgentCore.Infrastructure.TurnMetrics();
        using var scope = TokenBudgetScope.Enter("s1", null, "turn", null, null, null, run, _ => { });
        var client = new TurnMetricsChatClient(inner, true, options);

        await client.GetResponseAsync(BuildToolCallMessages(1));
        Assert.IsFalse(HasStageReminder(inner.LastMessages), "首次请求前计量尚未累计本次消息中的工具调用");
        await client.GetResponseAsync(BuildToolCallMessages(1));
        Assert.IsTrue(HasStageReminder(inner.LastMessages));
        await client.GetResponseAsync(BuildToolCallMessages(1));
        Assert.IsFalse(HasStageReminder(inner.LastMessages), "达到最大次数后，同一执行尝试不得继续提醒");
        Assert.AreEqual(1, run.StageCheckpointReminders);

        run.Reset();
        await client.GetResponseAsync(BuildToolCallMessages(1));
        Assert.IsFalse(HasStageReminder(inner.LastMessages), "Reset 后首次请求仍需先重建计量");
        await client.GetResponseAsync(BuildToolCallMessages(1));

        Assert.IsTrue(HasStageReminder(inner.LastMessages), "Reset 后旧的最大次数状态必须随代次重置");
        Assert.AreEqual(1, run.StageCheckpointReminders, "Reset 后审计计数应清零并重新累计");
    }

    [TestMethod]
    public async Task 阶段收敛提醒_与软预算提醒合并追加且不受软提醒开关影响()
    {
        var options = new TokenBudgetOptions
        {
            RunLimitEnabled = false,
            RunHardLimitEnabled = false,
            RunSoftCheckpointEnabled = false,
            RunSoftBudgetEnabled = true,
            RunMaxRequests = 1,
            RunMaxInputTokens = int.MaxValue,
            RunSoftThresholdPercent = 100,
            StageCheckpointEnabled = true,
            StageCheckpointToolCalls = 1,
            StageCheckpointRepeatToolCalls = 1,
            StageCheckpointMaxReminders = 1
        };
        var inner = new CapturingChatClient();
        var run = new LubanAgentCore.Infrastructure.TurnMetrics();
        using var scope = TokenBudgetScope.Enter("s1", null, "turn", null, null, null, run, _ => { });
        var client = new TurnMetricsChatClient(inner, true, options);

        await client.GetResponseAsync(BuildToolCallMessages(1));
        await client.GetResponseAsync(BuildToolCallMessages(1));

        var text = inner.LastMessages!.Last().Text;
        StringAssert.Contains(text, "[阶段收敛提醒]");
        StringAssert.Contains(text, "[预算提醒]");
    }

    [TestMethod]
    public async Task 无新证据收敛_连续重复目录触发强制收口并剥离工具()
    {
        var options = new TokenBudgetOptions
        {
            RunLimitEnabled = false,
            RunHardLimitEnabled = false,
            RunSoftBudgetEnabled = false,
            StageCheckpointEnabled = false,
            NoEvidenceConvergeEnabled = true,
            NoEvidenceConvergeCalls = 3,
        };
        string? reason = null;
        var inner = new CapturingChatClient();
        var run = new LubanAgentCore.Infrastructure.TurnMetrics();
        using var scope = TokenBudgetScope.Enter("s1", null, "turn", null, null, null, run, r => reason = r);
        var client = new TurnMetricsChatClient(inner, true, options);
        var tools = new List<AITool> { AIFunctionFactory.Create((string path) => path, "Read") };

        await client.GetResponseAsync(BuildRepeatedDirMessages(4), new ChatOptions { Tools = tools });

        Assert.IsNull(reason, "首次触发只强制收口，不立即熔断");
        var last = inner.LastMessages![^1];
        Assert.AreEqual(ChatRole.User, last.Role);
        StringAssert.Contains(last.Text, "[强制收口]");
        Assert.IsTrue(inner.LastOptions?.Tools is null or { Count: 0 }, "强制收口请求必须剥离工具，模型无法再发起调用");
    }

    [TestMethod]
    public async Task 无新证据收敛_强制后模型仍调用工具则按单回合上限收口()
    {
        var options = new TokenBudgetOptions
        {
            RunLimitEnabled = false,
            RunHardLimitEnabled = false,
            RunSoftBudgetEnabled = false,
            StageCheckpointEnabled = false,
            NoEvidenceConvergeEnabled = true,
            NoEvidenceConvergeCalls = 2,
        };
        string? reason = null;
        var inner = new CapturingChatClient();
        var run = new LubanAgentCore.Infrastructure.TurnMetrics();
        using var scope = TokenBudgetScope.Enter("s1", null, "turn", null, null, null, run, r => reason = r);
        var client = new TurnMetricsChatClient(inner, true, options);

        await client.GetResponseAsync(BuildRepeatedDirMessages(3));
        Assert.IsNull(reason, "强制收口本身不熔断，先给模型一次直接作答的机会");

        inner.ResponseFactory = () =>
        {
            var message = new ChatMessage(ChatRole.Assistant,
            [
                new FunctionCallContent("call-9", "Grep",
                    new Dictionary<string, object?> { ["rootPath"] = "src/module", ["pattern"] = "again" })
            ]);
            return new ChatResponse(message);
        };
        await client.GetResponseAsync(BuildRepeatedDirMessages(3));

        Assert.IsNotNull(reason, "剥离工具后模型仍返回工具调用，必须按单回合上限收口");
        StringAssert.Contains(reason, "没有带来新证据");
    }

    [TestMethod]
    public async Task 无新证据收敛_流式强制收口期间仍输出工具调用触发收口()
    {
        var options = new TokenBudgetOptions
        {
            RunLimitEnabled = false,
            RunHardLimitEnabled = false,
            RunSoftBudgetEnabled = false,
            StageCheckpointEnabled = false,
            NoEvidenceConvergeEnabled = true,
            NoEvidenceConvergeCalls = 2,
        };
        string? reason = null;
        var run = new LubanAgentCore.Infrastructure.TurnMetrics();
        using var scope = TokenBudgetScope.Enter("s1", null, "turn", null, null, null, run, r => reason = r);
        var client = new TurnMetricsChatClient(new ToolCallStreamingChatClient(), true, options);

        await foreach (var _ in client.GetStreamingResponseAsync(BuildRepeatedDirMessages(3), new ChatOptions { Tools = [AIFunctionFactory.Create((string path) => path, "Read")] }))
        {
        }

        Assert.IsNotNull(reason, "流式路径下强制收口后仍输出工具调用，同样必须收口");
        StringAssert.Contains(reason, "没有带来新证据");
    }

    [TestMethod]
    public async Task 无新证据收敛_新目录或写入或已有正文时不触发()
    {
        var options = new TokenBudgetOptions
        {
            RunLimitEnabled = false,
            RunHardLimitEnabled = false,
            RunSoftBudgetEnabled = false,
            StageCheckpointEnabled = false,
            NoEvidenceConvergeEnabled = true,
            NoEvidenceConvergeCalls = 2,
        };
        var inner = new CapturingChatClient();
        using var scope = TokenBudgetScope.Enter(
            "s1", null, "turn", null, null, null, new LubanAgentCore.Infrastructure.TurnMetrics(), _ => { });
        var client = new TurnMetricsChatClient(inner, true, options);

        // 每次访问新目录：属于新证据
        var newDir = new List<ChatMessage> { new(ChatRole.User, "排查问题") };
        for (var i = 0; i < 5; i++)
        {
            newDir.Add(new ChatMessage(ChatRole.Assistant,
            [
                new FunctionCallContent($"n{i}", "Read",
                    new Dictionary<string, object?> { ["path"] = $"src/part{i}/file.cs" })
            ]));
        }
        await client.GetResponseAsync(newDir);
        Assert.IsFalse(inner.LastMessages!.Any(m => m.Text?.Contains("[强制收口]") == true), "每次都是新目录，不得强制收口");

        // 有写入调用：属于实施类回合，不强制收口
        var mutated = BuildRepeatedDirMessages(4);
        mutated.Add(new ChatMessage(ChatRole.Assistant,
        [
            new FunctionCallContent("w1", "Write",
                new Dictionary<string, object?> { ["path"] = "src/module/a.cs", ["content"] = "x" })
        ]));
        await client.GetResponseAsync(mutated);
        Assert.IsFalse(inner.LastMessages!.Any(m => m.Text?.Contains("[强制收口]") == true), "发生过写入的回合不得强制收口");

        // 模型已经输出过正文：正常在作答，不再强制
        var withText = BuildRepeatedDirMessages(4);
        withText.Insert(1, new ChatMessage(ChatRole.Assistant, "根因已定位：WebHost 未引用 LuBan.Web.Core。"));
        await client.GetResponseAsync(withText);
        Assert.IsFalse(inner.LastMessages!.Any(m => m.Text?.Contains("[强制收口]") == true), "已输出正文的回合不得强制收口");
    }

    [TestMethod]
    public async Task 无新证据收敛_Read同目录换文件算新证据_重复读同文件才累计()
    {
        var options = new TokenBudgetOptions
        {
            RunLimitEnabled = false,
            RunHardLimitEnabled = false,
            RunSoftBudgetEnabled = false,
            StageCheckpointEnabled = false,
            NoEvidenceConvergeEnabled = true,
            NoEvidenceConvergeCalls = 2,
        };
        var inner = new CapturingChatClient();
        using var scope = TokenBudgetScope.Enter(
            "s1", null, "turn", null, null, null, new LubanAgentCore.Infrastructure.TurnMetrics(), _ => { });
        var client = new TurnMetricsChatClient(inner, true, options);

        static ChatMessage ReadCall(string callId, string path) => new(ChatRole.Assistant,
        [
            new FunctionCallContent(callId, "Read", new Dictionary<string, object?> { ["path"] = path })
        ]);

        // 读取类按文件级键：同目录换文件是新证据，只有重复读同一文件才累计
        var messages = new List<ChatMessage>
        {
            new(ChatRole.User, "审查这个目录"),
            ReadCall("r1", "src/module/a.cs"),
            ReadCall("r2", "src/module/b.cs"),
            ReadCall("r3", "src/module/a.cs"),
        };
        await client.GetResponseAsync(messages);
        Assert.IsFalse(inner.LastMessages!.Any(m => m.Text?.Contains("[强制收口]") == true),
            "同目录换文件算新证据，重复读同文件才累计");

        // 再重复读 a.cs：连续 2 次无新证据，触发强制收口
        messages.Add(ReadCall("r4", "src/module/a.cs"));
        await client.GetResponseAsync(messages);
        StringAssert.Contains(inner.LastMessages![^1].Text, "[强制收口]");
    }

    /// <summary>构造 repeat 次同目录 Grep 的消息序列（纯目录重复语义，不受读取类文件级键影响）。</summary>
    private static List<ChatMessage> BuildRepeatedDirMessages(int repeat)
    {
        var messages = new List<ChatMessage>
        {
            new(ChatRole.User, "分析 banner 不显示的原因"),
        };
        for (var i = 1; i <= repeat; i++)
        {
            messages.Add(new ChatMessage(ChatRole.Assistant,
            [
                new FunctionCallContent($"repeat-{i}", "Grep",
                    new Dictionary<string, object?> { ["rootPath"] = "src/module", ["pattern"] = $"keyword-{i}" })
            ]));
        }
        return messages;
    }

    private static List<ChatMessage> BuildToolCallMessages(int toolCallCount)
    {
        var calls = Enumerable.Range(1, toolCallCount)
            .Select(i => (AIContent)new FunctionCallContent(
                $"call-{i}",
                "Read",
                new Dictionary<string, object?> { ["path"] = $"src/file-{i}.cs" }))
            .ToList();

        return
        [
            new ChatMessage(ChatRole.User, "继续实施"),
            new ChatMessage(ChatRole.Assistant, calls)
        ];
    }

    private static bool HasStageReminder(IReadOnlyList<ChatMessage>? messages)
        => messages?.Any(m => m.Text?.Contains("[阶段收敛提醒]", StringComparison.Ordinal) == true) == true;

    [TestMethod]
    public async Task 软阈值收口_不受常规熔断开关门控()
    {
        // 放宽上限（关常规熔断）不该连带关掉「到软阈值就换干净上下文续跑」这条保护：
        // 否则关掉 RunLimitEnabled 后软阈值静默失效，只剩 3 倍硬兜底在拦。
        var options = new TokenBudgetOptions
        {
            RunLimitEnabled = false,
            RunHardLimitEnabled = true,
            RunHardLimitMultiplier = 10,
            RunMaxRequests = 10,
            RunMaxInputTokens = int.MaxValue,
            RunSoftThresholdPercent = 70,
            RunAutoContinueEnabled = true,
            RunSoftCheckpointEnabled = true
        };
        string? reason = null;
        using var scope = TokenBudgetScope.Enter(
            "s1", null, "turn", null, null, null, new LubanAgentCore.Infrastructure.TurnMetrics(), r => reason = r);
        var client = new TurnMetricsChatClient(new CapturingChatClient(), true, options);

        for (var i = 0; i < 7; i++)
        {
            await client.GetResponseAsync(new List<ChatMessage> { new(ChatRole.User, $"第 {i + 1} 问") });
            if (i < 6) Assert.IsNull(reason, "未达软阈值不得收口");
        }

        Assert.IsNotNull(reason, "关闭常规熔断后软阈值收口仍应生效");
        StringAssert.Contains(reason, "软阈值");
    }

    [TestMethod]
    public async Task 单回合上限_同实例重置后重新具备熔断能力()
    {
        // 自动续跑复用同一份轮次计量实例：Reset 后代次自增，熔断标志必须重新归零。
        var options = new TokenBudgetOptions
        {
            RunMaxRequests = 2,
            RunMaxInputTokens = int.MaxValue,
            RunAutoContinueEnabled = false,
            RunSoftCheckpointEnabled = false
        };
        var reasons = new List<string>();
        var run = new LubanAgentCore.Infrastructure.TurnMetrics();
        using var scope = TokenBudgetScope.Enter("s1", null, "turn", null, null, null, run, r => reasons.Add(r));
        var client = new TurnMetricsChatClient(new CapturingChatClient(), true, options);

        await client.GetResponseAsync(new List<ChatMessage> { new(ChatRole.User, "第一轮 1") });
        await client.GetResponseAsync(new List<ChatMessage> { new(ChatRole.User, "第一轮 2") });
        Assert.AreEqual(1, reasons.Count, "第一轮达到上限应熔断一次");

        run.Reset();
        await client.GetResponseAsync(new List<ChatMessage> { new(ChatRole.User, "续跑 1") });
        await client.GetResponseAsync(new List<ChatMessage> { new(ChatRole.User, "续跑 2") });
        Assert.AreEqual(2, reasons.Count, "Reset 后的新一轮必须重新具备上限保护");
    }

    [TestMethod]
    public async Task 工具结果预算_当前轮批量压到水位线而非每步挤牙膏()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 10_000,
            ToolResultTriggerTokens = 1_000_000,
            ToolResultCurrentTurnMaxTokens = 10_000,
            ToolResultCurrentTurnTargetPercent = 60,
            ToolResultTrimMinReleasePercent = 25,
            ToolResultKeepCurrentTurn = 2,
            ToolResultKeepSmallTokens = 0
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);
        var messages = new List<ChatMessage> { new(ChatRole.User, "批量读") };
        for (var i = 0; i < 12; i++)
        {
            messages.Add(new ChatMessage(ChatRole.Assistant, [new FunctionCallContent($"c{i}", "Read", null)]));
            messages.Add(new ChatMessage(ChatRole.Tool, [new FunctionResultContent($"c{i}", new string('中', 1_000))]));
        }

        await client.GetResponseAsync(messages);

        var total = ToolTokens(inner.LastMessages!);
        Assert.IsTrue(total <= 6_000, $"一次应压到 60% 水位线内（≤ 6000），实际 {total}");
        var results = inner.LastMessages!.Where(m => m.Role == ChatRole.Tool)
            .SelectMany(m => m.Contents.OfType<FunctionResultContent>())
            .Select(r => (string)r.Result!)
            .ToList();
        Assert.IsTrue(results.TakeLast(2).All(r => r.Length == 1_000), "最近 2 条仍应保留原文");
    }

    [TestMethod]
    public async Task 工具结果预算_当前轮释放量不足最小比例时本次不裁()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 10_000,
            ToolResultTriggerTokens = 1_000_000,
            ToolResultCurrentTurnMaxTokens = 10_000,
            ToolResultCurrentTurnTargetPercent = 60,
            ToolResultTrimMinReleasePercent = 25,
            ToolResultKeepCurrentTurn = 2,
            ToolResultKeepSmallTokens = 0
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);
        // 1 条候选 1,500 tokens + 2 条受保护 4,500 tokens = 10,500 超上限；
        // 候选只能释放约 1,446 < 25% × 10,000 = 2,500，本次应保持原样等待累计。
        var messages = new List<ChatMessage> { new(ChatRole.User, "读") };
        for (var i = 0; i < 3; i++)
        {
            var len = i == 0 ? 1_500 : 4_500;
            messages.Add(new ChatMessage(ChatRole.Assistant, [new FunctionCallContent($"c{i}", "Read", null)]));
            messages.Add(new ChatMessage(ChatRole.Tool, [new FunctionResultContent($"c{i}", new string('中', len))]));
        }

        await client.GetResponseAsync(messages);

        var results = inner.LastMessages!.Where(m => m.Role == ChatRole.Tool)
            .SelectMany(m => m.Contents.OfType<FunctionResultContent>())
            .Select(r => (string)r.Result!)
            .ToList();
        Assert.AreEqual(1_500, results[0].Length, "释放量不足最小比例时本次不应改写前缀");
    }

    [TestMethod]
    public async Task 工具结果预算_单条超限头尾保留且带截断提示()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 24_000,
            ToolResultHeadChars = 12_000,
            ToolResultTailChars = 2_000,
            ToolResultTriggerTokens = 60_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);

        var big = new string('a', 100_000);
        var messages = new List<ChatMessage>
        {
            new(ChatRole.Assistant, [new FunctionCallContent("c1", "Read", null)]),
            new(ChatRole.Tool, [new FunctionResultContent("c1", big)])
        };

        await client.GetResponseAsync(messages);

        var result = (string)inner.LastMessages![1].Contents.OfType<FunctionResultContent>().Single().Result!;
        Assert.IsTrue(result.Length < 24_000);
        StringAssert.Contains(result, "已截断");
        Assert.IsTrue(result.StartsWith("aaaaaaaa"));
    }

    [TestMethod]
    public async Task 工具结果预算_同一消息多结果按条截断且不串内容()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 24_000,
            ToolResultHeadChars = 12_000,
            ToolResultTailChars = 2_000,
            ToolResultTriggerTokens = 60_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);

        // 两个结果各自未超单条上限，但合计超过：旧实现会把合并文本写到两条结果上。
        var messages = new List<ChatMessage>
        {
            new(ChatRole.Assistant,
            [
                new FunctionCallContent("c1", "Grep", null),
                new FunctionCallContent("c2", "Grep", null)
            ]),
            new(ChatRole.Tool,
            [
                new FunctionResultContent("c1", new string('a', 15_000)),
                new FunctionResultContent("c2", new string('b', 15_000))
            ])
        };

        await client.GetResponseAsync(messages);

        var results = inner.LastMessages![1].Contents.OfType<FunctionResultContent>().ToList();
        Assert.AreEqual(2, results.Count);
        Assert.AreEqual(15_000, ((string)results[0].Result!).Length);
        Assert.AreEqual(15_000, ((string)results[1].Result!).Length);
        Assert.IsTrue(((string)results[0].Result!).All(c => c == 'a'), "第一个结果不应被第二个结果污染");
        Assert.IsTrue(((string)results[1].Result!).All(c => c == 'b'), "第二个结果不应被第一个结果污染");
    }

    [TestMethod]
    public async Task 工具结果预算_同一消息多结果只截断超限的那一条()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 6_000,
            ToolResultHeadChars = 12_000,
            ToolResultTailChars = 2_000,
            ToolResultTriggerTokens = 60_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);

        var big = new string('x', 30_000);
        var small = new string('y', 10_000);
        var messages = new List<ChatMessage>
        {
            new(ChatRole.Assistant,
            [
                new FunctionCallContent("c1", "Read", null),
                new FunctionCallContent("c2", "Read", null)
            ]),
            new(ChatRole.Tool,
            [
                new FunctionResultContent("c1", big),
                new FunctionResultContent("c2", small)
            ])
        };

        await client.GetResponseAsync(messages);

        var results = inner.LastMessages![1].Contents.OfType<FunctionResultContent>().ToList();
        var first = (string)results[0].Result!;
        var second = (string)results[1].Result!;
        StringAssert.Contains(first, "已截断");
        Assert.IsTrue(first.Length < 24_000);
        Assert.AreEqual(small, second, "未超限的结果必须保持原样");
    }

    [TestMethod]
    public async Task 工具结果预算_低于阈值不改变引用()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 24_000,
            ToolResultTriggerTokens = 60_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);

        var tiny = new FunctionResultContent("c1", "ok");
        var messages = new List<ChatMessage>
        {
            new(ChatRole.Tool, [tiny])
        };

        await client.GetResponseAsync(messages);

        Assert.AreSame(tiny, inner.LastMessages![0].Contents.OfType<FunctionResultContent>().Single(),
            "未触发时应原样透传，避免无谓破坏缓存");
    }

    [TestMethod]
    public async Task 工具结果预算_本轮结果受保护而历史结果才会被清理()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 24_000,
            ToolResultTriggerTokens = 20_000,
            ToolResultClearAtLeastTokens = 12_000,
            ToolResultKeepRecent = 3,
            ToolResultKeepCurrentTurn = 12,
            ToolResultKeepSmallTokens = 2_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);

        var messages = new List<ChatMessage>();
        // 历史轮次：5 个大结果，全部来自上一轮
        messages.Add(new ChatMessage(ChatRole.User, "先看这几个文件"));
        for (var i = 0; i < 5; i++)
        {
            messages.Add(new ChatMessage(ChatRole.Assistant,
                [new FunctionCallContent($"old{i}", "Read", null)]));
            messages.Add(new ChatMessage(ChatRole.Tool,
                [new FunctionResultContent($"old{i}", new string('h', 10_000))]));
        }

        // 本轮：最后一条 user 之后又读了 6 个文件
        messages.Add(new ChatMessage(ChatRole.User, "再看这 6 个，然后总结"));
        for (var i = 0; i < 6; i++)
        {
            messages.Add(new ChatMessage(ChatRole.Assistant,
                [new FunctionCallContent($"new{i}", "Read", null)]));
            messages.Add(new ChatMessage(ChatRole.Tool,
                [new FunctionResultContent($"new{i}", new string('c', 10_000))]));
        }

        await client.GetResponseAsync(messages);

        var sent = inner.LastMessages!;
        var results = sent.Where(m => m.Role == ChatRole.Tool)
            .SelectMany(m => m.Contents.OfType<FunctionResultContent>())
            .ToList();

        // 本轮 6 条必须原样保留：它们是当前推理依据，清掉会让模型重读
        var currentTurn = results.TakeLast(6).ToList();
        Assert.IsTrue(currentTurn.All(r => r.Result is string s && s.Length == 10_000),
            "本轮工具结果不应被清理成占位符");

        // 历史轮次至少有一条被清理，否则总量预算形同虚设
        Assert.IsTrue(results.Any(r => r.Result is string s && s.Contains("上下文预算")),
            "历史轮次的大结果应被清理");
    }

    [TestMethod]
    public async Task 工具结果预算_按payload正文计量不被JSON转义虚增()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 24_000,
            ToolResultTriggerTokens = 60_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);

        // 正文 20000 字符，其中 4000 个引号：整段 JSON 序列化后约 24000+，
        // 按 JSON 原文计量会误判超长并截断；按 data 正文计量应原样透传
        var payload = string.Concat(Enumerable.Repeat("\"abcd", 4_000));
        Assert.AreEqual(20_000, payload.Length);
        var json = JsonSerializer.Serialize(new { isSuccess = true, data = payload, message = (string?)null });
        Assert.IsTrue(json.Length > 24_000, $"测试前提：JSON 原文应超过阈值，实际 {json.Length}");

        using var document = JsonDocument.Parse(json);
        var messages = new List<ChatMessage>
        {
            new(ChatRole.User, "读一下"),
            new(ChatRole.Assistant, [new FunctionCallContent("c1", "Read", null)]),
            new(ChatRole.Tool, [new FunctionResultContent("c1", document.RootElement.Clone())])
        };

        await client.GetResponseAsync(messages);

        Assert.AreSame(messages[2], inner.LastMessages![2],
            "正文未超限时不应因 JSON 转义被截断");
    }

    // ---------------- 工具预设 ----------------

    [TestMethod]
    public void 工具预设_full与空值表示全部()
    {
        Assert.IsNull(ToolPresets.Resolve(null));
        Assert.IsNull(ToolPresets.Resolve(""));
        Assert.IsNull(ToolPresets.Resolve("full"));
        Assert.IsNull(ToolPresets.Resolve("full", ["filesystem", "git"]));
    }

    [TestMethod]
    public void 工具预设_未知值不裁剪且保留全部组()
    {
        var all = new[] { "filesystem", "git", "mcpmanage", "connectormanage", "skillmanage", "orchestration" };

        // 拼错预设名不静默降级成别的档：宁可多带工具，也不让能力悄悄变化
        Assert.IsNull(ToolPresets.Resolve("no-such-preset", all));

        // balanced 仍是显式档：只去掉编排，管理组保留
        var balanced = ToolPresets.Resolve("balanced", all)!;
        CollectionAssert.Contains(balanced, "mcpmanage");
        CollectionAssert.Contains(balanced, "connectormanage");
        CollectionAssert.Contains(balanced, "skillmanage");
        CollectionAssert.DoesNotContain(balanced, "orchestration");

        // 以注册表实际组为基准：清单里没出现的组不会被塞进来
        Assert.AreEqual(5, balanced.Length);
    }

    [TestMethod]
    public void 工具预设_office去掉Git但保留管理组()
    {
        var office = ToolPresets.Resolve("office")!;
        CollectionAssert.DoesNotContain(office, "git");
        CollectionAssert.Contains(office, "task", "任务子智能体在所有预设保留");
        CollectionAssert.Contains(office, "filesystem");
        CollectionAssert.Contains(office, "mcpmanage");
        CollectionAssert.Contains(office, "connectormanage");
        CollectionAssert.Contains(office, "skillmanage");
    }

    [TestMethod]
    public void 工具预设_minimal是显式极省档且不为空()
    {
        var minimal = ToolPresets.Resolve("minimal")!;
        Assert.IsTrue(minimal.Length > 0, "空数组会禁用全部工具");
        CollectionAssert.Contains(minimal, "filesystem");
        CollectionAssert.Contains(minimal, "task", "任务子智能体在所有预设保留");
        CollectionAssert.DoesNotContain(minimal, "git");
        CollectionAssert.DoesNotContain(minimal, "mcpmanage");

        // 全部组都被排除时退化为不裁剪，绝不能返回空数组
        Assert.IsNull(ToolPresets.Resolve("minimal", ["git", "mcpmanage", "orchestration"]));
    }

    // ---------------- 审计 ----------------

    [TestMethod]
    public async Task 审计_落盘包含缓存token且不写正文()
    {
        var dir = Path.Combine(Path.GetTempPath(), "luban-token-audit-" + Guid.NewGuid().ToString("N"));
        try
        {
            var options = new TokenBudgetOptions { AuditDirectory = dir, AuditEnabled = true };
            var inner = new CapturingChatClient
            {
                Usage = new UsageDetails
                {
                    InputTokenCount = 100,
                    OutputTokenCount = 20,
                    CachedInputTokenCount = 80
                }
            };
            var client = new LlmCallAuditChatClient(inner, options, () => "s-test");

            var tool = AIFunctionFactory.Create((string path) => "ok", "Read", "读取文件内容");
            await client.GetResponseAsync(
                [new ChatMessage(ChatRole.User, "敏感正文不要落盘")],
                new ChatOptions { Tools = [tool] });

            var file = Directory.GetFiles(dir, "llm-audit-*.jsonl").Single();
            var line = File.ReadAllText(file);
            StringAssert.Contains(line, "\"cached\":80");
            StringAssert.Contains(line, "\"session\":\"s-test\"");
            StringAssert.Contains(line, "\"tools\":1");
            Assert.IsTrue(line.Contains("\"toolsChars\":") && !line.Contains("\"toolsChars\":0"),
                "应记录工具定义字符量，用于评估合并/排序收益");
            Assert.IsFalse(line.Contains("敏感正文"), "审计只记元数据，不记正文");
        }
        finally
        {
            if (Directory.Exists(dir)) Directory.Delete(dir, recursive: true);
        }
    }

    [TestMethod]
    public async Task 审计_未注入会话提供器时从回合作用域取会话()
    {
        var dir = Path.Combine(Path.GetTempPath(), "luban-token-scope-" + Guid.NewGuid().ToString("N"));
        try
        {
            var options = new TokenBudgetOptions { AuditDirectory = dir, AuditEnabled = true };
            // 模拟 ProviderRouter 链路：构造时没有会话提供器
            var client = new LlmCallAuditChatClient(new CapturingChatClient(), options);

            using (TokenBudgetScope.Enter("s-scope"))
            {
                await client.GetResponseAsync([new ChatMessage(ChatRole.User, "hi")]);
            }

            var line = File.ReadAllText(Directory.GetFiles(dir, "llm-audit-*.jsonl").Single());
            StringAssert.Contains(line, "\"session\":\"s-scope\"");
        }
        finally
        {
            if (Directory.Exists(dir)) Directory.Delete(dir, recursive: true);
        }
    }

    [TestMethod]
    public async Task 审计_记录用途固定前缀与工具名()
    {
        var dir = Path.Combine(Path.GetTempPath(), "luban-audit-purpose-" + Guid.NewGuid().ToString("N"));
        try
        {
            var options = new TokenBudgetOptions { AuditDirectory = dir, AuditEnabled = true };
            var client = new LlmCallAuditChatClient(new CapturingChatClient(), options, () => "s");
            var tool = AIFunctionFactory.Create((string path) => "ok", "Read", "读取文件");

            using (TokenBudgetScope.Enter("s", null, "compaction"))
            {
                await client.GetResponseAsync(
                    [new ChatMessage(ChatRole.User, "hi")],
                    new ChatOptions { Instructions = "系统提示", Tools = [tool] });
            }

            var line = File.ReadAllText(Directory.GetFiles(dir, "llm-audit-*.jsonl").Single());
            StringAssert.Contains(line, "\"purpose\":\"compaction\"");
            StringAssert.Contains(line, "\"instructionsChars\":4");
            StringAssert.Contains(line, "\"toolNames\":[\"Read\"]");
        }
        finally
        {
            if (Directory.Exists(dir)) Directory.Delete(dir, recursive: true);
        }
    }

    [TestMethod]
    public async Task 审计_记录落盘工具结果条数与字符数()
    {
        var dir = Path.Combine(Path.GetTempPath(), "luban-audit-spill-" + Guid.NewGuid().ToString("N"));
        try
        {
            var options = new TokenBudgetOptions { AuditDirectory = dir, AuditEnabled = true };
            var client = new LlmCallAuditChatClient(new CapturingChatClient(), options, () => "s-spill");
            var spilled = "[... 全文已落盘：D:/ws/.luban-agent/temp/tool-output/c1_ab12cd34.txt（精确内容见 .raw）；原始 9,000 字符 ...]";

            await client.GetResponseAsync(
            [
                new ChatMessage(ChatRole.Tool, [new FunctionResultContent("c1", spilled)]),
                new ChatMessage(ChatRole.Tool, [new FunctionResultContent("c2", "普通结果")])
            ]);

            var line = File.ReadAllText(Directory.GetFiles(dir, "llm-audit-*.jsonl").Single());
            // 落盘真的接上时审计里能看到 spilled>0；为 0 说明只剩截断在起作用
            StringAssert.Contains(line, "\"spilled\":1", line);
            StringAssert.Contains(line, "\"spilledChars\":" + spilled.Length, line);
        }
        finally
        {
            if (Directory.Exists(dir)) Directory.Delete(dir, recursive: true);
        }
    }

    [TestMethod]
    public async Task 审计_无usage时标记估算输入()
    {
        var dir = Path.Combine(Path.GetTempPath(), "luban-audit-estimate-" + Guid.NewGuid().ToString("N"));
        try
        {
            var options = new TokenBudgetOptions { AuditDirectory = dir, AuditEnabled = true };

            // 无 UsageContent：input 按「汉字 1 字 1 token、其余 4 字符 1 token」估算，output 记 null
            var noUsage = new LlmCallAuditChatClient(new CapturingChatClient(), options, () => "s");
            await noUsage.GetResponseAsync(
                [new ChatMessage(ChatRole.System, "系统提示"), new ChatMessage(ChatRole.User, "你好")]);

            var withUsage = new LlmCallAuditChatClient(
                new CapturingChatClient
                {
                    Usage = new UsageDetails { InputTokenCount = 50, OutputTokenCount = 5 }
                },
                options,
                () => "s");
            await withUsage.GetResponseAsync([new ChatMessage(ChatRole.User, "你好")]);

            var lines = File.ReadAllLines(Directory.GetFiles(dir, "llm-audit-*.jsonl").Single());
            Assert.AreEqual(2, lines.Length);
            StringAssert.Contains(lines[0], "\"usageEstimated\":true");
            StringAssert.Contains(lines[0], "\"input\":6");
            StringAssert.Contains(lines[0], "\"output\":null");
            StringAssert.Contains(lines[1], "\"usageEstimated\":false");
            StringAssert.Contains(lines[1], "\"input\":50");
        }
        finally
        {
            if (Directory.Exists(dir)) Directory.Delete(dir, recursive: true);
        }
    }

    [TestMethod]
    public void 回合作用域_释放后恢复上一层()
    {
        using (TokenBudgetScope.Enter("outer"))
        {
            Assert.AreEqual("outer", TokenBudgetScope.SessionId);
            using (TokenBudgetScope.Enter("inner"))
            {
                Assert.AreEqual("inner", TokenBudgetScope.SessionId);
            }
            Assert.AreEqual("outer", TokenBudgetScope.SessionId);
        }
        Assert.IsNull(TokenBudgetScope.SessionId);
    }

    [TestMethod]
    public void 回合作用域_携带工作区与用途并逐层恢复()
    {
        using (TokenBudgetScope.Enter("outer", @"D:\ws", "turn"))
        {
            Assert.AreEqual("outer", TokenBudgetScope.SessionId);
            Assert.AreEqual(@"D:\ws", TokenBudgetScope.ToolOutputRoot);
            Assert.AreEqual("turn", TokenBudgetScope.Purpose);
            using (TokenBudgetScope.Enter("inner", null, "compaction"))
            {
                Assert.AreEqual("inner", TokenBudgetScope.SessionId);
                Assert.IsNull(TokenBudgetScope.ToolOutputRoot);
                Assert.AreEqual("compaction", TokenBudgetScope.Purpose);
            }
            Assert.AreEqual("outer", TokenBudgetScope.SessionId);
            Assert.AreEqual(@"D:\ws", TokenBudgetScope.ToolOutputRoot);
            Assert.AreEqual("turn", TokenBudgetScope.Purpose);
        }
        Assert.IsNull(TokenBudgetScope.ToolOutputRoot);
        Assert.IsNull(TokenBudgetScope.Purpose);
    }

    [TestMethod]
    public async Task 工具结果预算_失败结果超限也截断且保留头尾()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 4_000,
            ToolResultTriggerTokens = 60_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);

        // 失败结果同样受单条上限约束：工具层已落盘全文，头尾 + 日志路径足够保留错误上下文；
        // 此前「失败永不截断」会让长任务反复失败时无限累积 stderr。
        var failedText = "{\"IsSuccess\": false, \"message\": \"" + new string('y', 30_000) + "\"}";
        var failed = new FunctionResultContent("c1", failedText);
        var messages = new List<ChatMessage>
        {
            new(ChatRole.Tool, [failed])
        };

        await client.GetResponseAsync(messages);

        var sent = inner.LastMessages![0].Contents.OfType<FunctionResultContent>().Single();
        var sentText = (string)sent.Result!;
        Assert.IsTrue(sentText.Length < failedText.Length, "超限的失败结果应被截断");
        StringAssert.Contains(sentText, "已截断");
        Assert.IsTrue(sentText.StartsWith("{\"IsSuccess\": false"), "头部应保留失败标记");
        Assert.IsTrue(sentText.EndsWith("\"}"), "尾部应保留 JSON 收尾");
    }

    [TestMethod]
    public async Task 工具结果预算_超限落盘并保留JSON壳()
    {
        using var ws = new TempWorkspace();
        var options = new TokenBudgetOptions
        {
            ToolResultSpillEnabled = true,
            ToolResultSpillThresholdTokens = 1_000,
            ToolResultSpillHeadChars = 200,
            ToolResultSpillTailChars = 100,
            ToolResultMaxTokens = 24_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options, () => ws.Root);
        var payload = new string('a', 5_000);
        var raw = "{\"isSuccess\":false,\"message\":\"boom\",\"data\":\"" + payload + "\"}";

        await client.GetResponseAsync(
            [new ChatMessage(ChatRole.Assistant, [new FunctionCallContent("c1", "Read", null)]),
             new ChatMessage(ChatRole.Tool, [new FunctionResultContent("c1", raw)])]);

        var sent = (string)inner.LastMessages![1].Contents.OfType<FunctionResultContent>().Single().Result!;
        StringAssert.Contains(sent, "\"isSuccess\":false");
        StringAssert.Contains(sent, "\"message\":\"boom\"");
        StringAssert.Contains(sent, "tool-output");
        StringAssert.Contains(sent, "可能已被清理");
        Assert.IsTrue(sent.Length < 1_000);
    }

    [TestMethod]
    public async Task 工具结果预算_无工作区根时退化为头尾截断()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultSpillEnabled = true,
            ToolResultSpillThresholdTokens = 1_000,
            ToolResultSpillHeadChars = 200,
            ToolResultSpillTailChars = 100,
            ToolResultMaxTokens = 24_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options, () => null);

        var big = new string('a', 100_000);
        await client.GetResponseAsync(
            [new ChatMessage(ChatRole.Assistant, [new FunctionCallContent("c1", "Read", null)]),
             new ChatMessage(ChatRole.Tool, [new FunctionResultContent("c1", big)])]);

        var sent = (string)inner.LastMessages![1].Contents.OfType<FunctionResultContent>().Single().Result!;
        StringAssert.Contains(sent, "已截断");
        Assert.IsTrue(sent.Length < 24_000);
    }

    [TestMethod]
    public async Task 预算管线_把工作区根传给工具结果预算()
    {
        using var ws = new TempWorkspace();
        var options = new TokenBudgetOptions
        {
            ToolResultSpillEnabled = true,
            ToolResultSpillThresholdTokens = 100,
            ToolResultSpillHeadChars = 20,
            ToolResultSpillTailChars = 10
        };
        var inner = new CapturingChatClient();
        var client = TokenBudgetPipeline.Wrap(inner, options, () => "s", () => ws.Root);

        await client.GetResponseAsync(
            [new ChatMessage(ChatRole.Tool, [new FunctionResultContent("c1", new string('x', 1_000))])]);

        var sent = (string)inner.LastMessages![0].Contents.OfType<FunctionResultContent>().Single().Result!;
        StringAssert.Contains(sent, "tool-output");
    }

    [TestMethod]
    public async Task 工具结果预算_落盘后保留失败与取消标记()
    {
        using var ws = new TempWorkspace();
        var options = new TokenBudgetOptions
        {
            ToolResultSpillEnabled = true,
            ToolResultSpillThresholdTokens = 1_000,
            ToolResultSpillHeadChars = 200,
            ToolResultSpillTailChars = 100,
            ToolResultMaxTokens = 24_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options, () => ws.Root);

        var failed = "{\"isSuccess\":false,\"message\":\"boom\",\"data\":\"" + new string('y', 5_000) + "\"}";
        var cancelled = "{\"userCancelled\":true,\"message\":\"stopped\",\"data\":\"" + new string('z', 5_000) + "\"}";
        await client.GetResponseAsync(
            [
                new ChatMessage(ChatRole.Assistant,
                [
                    new FunctionCallContent("c1", "Bash", null),
                    new FunctionCallContent("c2", "Bash", null)
                ]),
                new ChatMessage(ChatRole.Tool,
                [
                    new FunctionResultContent("c1", failed),
                    new FunctionResultContent("c2", cancelled)
                ])
            ]);

        var results = inner.LastMessages![1].Contents.OfType<FunctionResultContent>()
            .Select(r => (string)r.Result!)
            .ToList();
        StringAssert.Contains(results[0], "\"isSuccess\":false");
        StringAssert.Contains(results[0], "\"message\":\"boom\"");
        StringAssert.Contains(results[1], "\"userCancelled\":true");
        StringAssert.Contains(results[1], "\"message\":\"stopped\"");
        foreach (var text in results)
        {
            StringAssert.Contains(text, "tool-output");
            StringAssert.Contains(text, "可能已被清理");
            Assert.IsTrue(text.Length < 1_000);
        }
    }

    [TestMethod]
    public async Task 工具结果预算_低于落盘阈值原样透传()
    {
        using var ws = new TempWorkspace();
        var options = new TokenBudgetOptions
        {
            ToolResultSpillEnabled = true,
            ToolResultSpillThresholdTokens = 1_000,
            ToolResultMaxTokens = 24_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options, () => ws.Root);

        var tiny = new FunctionResultContent("c1", "ok");
        await client.GetResponseAsync([new ChatMessage(ChatRole.Tool, [tiny])]);

        Assert.AreSame(tiny, inner.LastMessages![0].Contents.OfType<FunctionResultContent>().Single(),
            "未超阈值时应原样透传，避免无谓写盘");
        Assert.IsFalse(
            Directory.Exists(Path.Combine(ws.Root, ".luban-agent", "temp", "tool-output")),
            "未超阈值不应创建落盘目录");
    }

    [TestMethod]
    public async Task 工具结果预算_非JSON结果落盘后保留头尾与路径()
    {
        using var ws = new TempWorkspace();
        var options = new TokenBudgetOptions
        {
            ToolResultSpillEnabled = true,
            ToolResultSpillThresholdTokens = 400,
            ToolResultSpillHeadChars = 100,
            ToolResultSpillTailChars = 50,
            ToolResultMaxTokens = 24_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options, () => ws.Root);

        var text = new string('a', 1_950) + new string('z', 50);
        await client.GetResponseAsync(
            [new ChatMessage(ChatRole.Assistant, [new FunctionCallContent("c1", "Bash", null)]),
             new ChatMessage(ChatRole.Tool, [new FunctionResultContent("c1", text)])]);

        var sent = (string)inner.LastMessages![1].Contents.OfType<FunctionResultContent>().Single().Result!;
        Assert.IsTrue(sent.StartsWith(new string('a', 100), StringComparison.Ordinal), "头部应按落盘头长保留");
        Assert.IsTrue(sent.EndsWith(new string('z', 50), StringComparison.Ordinal), "尾部应按落盘尾长保留");
        StringAssert.Contains(sent, "tool-output");
        StringAssert.Contains(sent, "可能已被清理");
        Assert.IsFalse(sent.Contains("已截断", StringComparison.Ordinal), "落盘成功时不应再走截断提示");
    }

    [TestMethod]
    public async Task 工具结果预算_当前轮总量硬上限()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 10_000,
            ToolResultTriggerTokens = 1_000_000,
            ToolResultCurrentTurnMaxTokens = 3_000,
            ToolResultKeepCurrentTurn = 2,
            ToolResultKeepSmallTokens = 2_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);
        var messages = new List<ChatMessage> { new(ChatRole.User, "读") };
        for (var i = 0; i < 6; i++)
        {
            messages.Add(new ChatMessage(ChatRole.Assistant, [new FunctionCallContent($"c{i}", "Read", null)]));
            messages.Add(new ChatMessage(ChatRole.Tool, [new FunctionResultContent($"c{i}", new string('x', 4_000))]));
        }

        await client.GetResponseAsync(messages);

        var total = ToolTokens(inner.LastMessages!);
        Assert.IsTrue(total <= 3_000, $"当前轮应压到上限内，实际 {total} tokens");
        Assert.IsTrue(inner.LastMessages!.Last().Contents.OfType<FunctionResultContent>()
            .Single().Result is string s && s.Length == 4_000, "最后一条应尽量保留");
    }

    [TestMethod]
    public async Task 工具结果预算_当前轮小结果替换为无路径占位符()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 10_000,
            ToolResultTriggerTokens = 1_000_000,
            ToolResultCurrentTurnMaxTokens = 1_000,
            ToolResultKeepCurrentTurn = 2,
            ToolResultKeepSmallTokens = 2_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);
        var messages = new List<ChatMessage> { new(ChatRole.User, "读") };
        for (var i = 0; i < 6; i++)
        {
            messages.Add(new ChatMessage(ChatRole.Assistant, [new FunctionCallContent($"c{i}", "Read", null)]));
            messages.Add(new ChatMessage(ChatRole.Tool, [new FunctionResultContent($"c{i}", new string('x', 1_500))]));
        }

        await client.GetResponseAsync(messages);

        var sent = inner.LastMessages!;
        Assert.IsTrue(ToolTokens(sent) <= 1_000, $"当前轮应压到上限内，实际 {ToolTokens(sent)} tokens");
        var results = sent.Where(m => m.Role == ChatRole.Tool)
            .SelectMany(m => m.Contents.OfType<FunctionResultContent>())
            .Select(r => (string)r.Result!)
            .ToList();
        Assert.IsTrue(results.Any(r => r.Contains("内容较小、已省略")),
            "小结果应被替换为“内容较小、已省略”的占位符");
        Assert.IsFalse(results.Any(r => r.Contains("内容较小、已省略") && r.Contains("tool-output")),
            "小结果占位符不应带落盘路径");
    }

    [TestMethod]
    public async Task 工具结果预算_当前轮失败结果优先保留()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 10_000,
            ToolResultTriggerTokens = 1_000_000,
            ToolResultCurrentTurnMaxTokens = 2_500,
            ToolResultKeepCurrentTurn = 1,
            ToolResultKeepSmallTokens = 2_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);
        var messages = new List<ChatMessage> { new(ChatRole.User, "批量执行") };
        for (var i = 0; i < 6; i++)
        {
            messages.Add(new ChatMessage(ChatRole.Assistant, [new FunctionCallContent($"c{i}", "Bash", null)]));
            var text = i == 1
                ? "{\"isSuccess\":false,\"message\":\"boom\",\"data\":\"" + new string('y', 4_000) + "\"}"
                : new string('x', 4_000);
            messages.Add(new ChatMessage(ChatRole.Tool, [new FunctionResultContent($"c{i}", text)]));
        }

        await client.GetResponseAsync(messages);

        var sent = inner.LastMessages!;
        Assert.IsTrue(ToolTokens(sent) <= 2_500, $"当前轮应压到上限内，实际 {ToolTokens(sent)} tokens");
        var results = sent.Where(m => m.Role == ChatRole.Tool)
            .SelectMany(m => m.Contents.OfType<FunctionResultContent>())
            .Select(r => (string)r.Result!)
            .ToList();
        Assert.IsTrue(results[1].Contains("isSuccess") && results[1].Length > 4_000,
            "失败结果应优先保留原文，先清成功结果");
    }

    [TestMethod]
    public async Task 工具结果预算_无用户消息时当前轮按最近若干条保护()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 10_000,
            ToolResultTriggerTokens = 1_000_000,
            ToolResultCurrentTurnMaxTokens = 2_500,
            ToolResultKeepCurrentTurn = 2,
            ToolResultKeepSmallTokens = 2_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);
        var messages = new List<ChatMessage>();
        for (var i = 0; i < 6; i++)
        {
            messages.Add(new ChatMessage(ChatRole.Assistant, [new FunctionCallContent($"c{i}", "Read", null)]));
            messages.Add(new ChatMessage(ChatRole.Tool, [new FunctionResultContent($"c{i}", new string('x', 4_000))]));
        }

        await client.GetResponseAsync(messages);

        var sent = inner.LastMessages!;
        Assert.IsTrue(ToolTokens(sent) <= 2_500, $"没有 user 消息时也应压到上限内，实际 {ToolTokens(sent)} tokens");
        Assert.IsTrue(sent.Last().Contents.OfType<FunctionResultContent>()
            .Single().Result is string s && s.Length == 4_000, "最近结果仍应保留");
    }

    [TestMethod]
    public async Task 工具结果预算_当前轮只有一条超限结果时降级为头尾截断()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 24_000,
            ToolResultTriggerTokens = 1_000_000,
            ToolResultCurrentTurnMaxTokens = 1_000,
            ToolResultKeepCurrentTurn = 2,
            ToolResultKeepSmallTokens = 2_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);
        var messages = new List<ChatMessage>
        {
            new(ChatRole.User, "读"),
            new(ChatRole.Assistant, [new FunctionCallContent("c0", "Read", null)]),
            new(ChatRole.Tool, [new FunctionResultContent("c0", new string('x', 20_000))])
        };

        await client.GetResponseAsync(messages);

        var text = (string)inner.LastMessages![2].Contents.OfType<FunctionResultContent>().Single().Result!;
        // 唯一一条本轮结果也受保护：不得整条省略，只能压成头尾截断；单条缩不到上限属可接受
        Assert.IsFalse(text.Contains("已省略", StringComparison.Ordinal), "受保护的最近结果不能被整条省略");
        Assert.IsFalse(text.Contains("内容较小", StringComparison.Ordinal), "受保护的最近结果不能换小结果占位符");
        StringAssert.Contains(text, "已截断");
        Assert.IsTrue(text.Length < 20_000, $"应保留可读头尾，实际 {text.Length}");
        Assert.IsTrue(text.StartsWith(new string('x', 100), StringComparison.Ordinal), "头部证据应保留");
        Assert.IsTrue(text.EndsWith(new string('x', 100), StringComparison.Ordinal), "尾部证据应保留");
    }

    [TestMethod]
    public async Task 工具结果预算_生产配置四条一万一千五结果压进上限()
    {
        // 与 WebHost appsettings 一致：单条 12k tokens（头 6k / 尾 2k 字符），本轮上限 32k tokens、保护最近 4 条。
        // 用汉字构造 1 字 1 token：4 × 11,500 tokens 全部落在保护区间内，且单条都未超 12k tokens、
        // 总量未到 60k 触发线，只有受保护结果降级为小头尾才能压下来。
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 12_000,
            ToolResultHeadChars = 6_000,
            ToolResultTailChars = 2_000,
            ToolResultTriggerTokens = 60_000,
            ToolResultCurrentTurnMaxTokens = 32_000,
            ToolResultKeepCurrentTurn = 4,
            ToolResultKeepSmallTokens = 2_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);
        var messages = new List<ChatMessage> { new(ChatRole.User, "并发读 4 个文件") };
        for (var i = 0; i < 4; i++)
        {
            messages.Add(new ChatMessage(ChatRole.Assistant, [new FunctionCallContent($"c{i}", "Read", null)]));
            messages.Add(new ChatMessage(ChatRole.Tool, [new FunctionResultContent($"c{i}", new string('中', 11_500))]));
        }

        await client.GetResponseAsync(messages);

        var sent = inner.LastMessages!;
        var total = ToolTokens(sent);
        Assert.IsTrue(total <= 32_000, $"受保护结果降级后本轮总量应不超上限，实际 {total} tokens");

        var results = sent.Where(m => m.Role == ChatRole.Tool)
            .SelectMany(m => m.Contents.OfType<FunctionResultContent>())
            .Select(r => (string)r.Result!)
            .ToList();
        Assert.AreEqual(4, results.Count);
        Assert.IsFalse(results.Any(r => r.Contains("已省略", StringComparison.Ordinal)),
            "受保护结果不能被整条省略");
        Assert.IsTrue(results.Any(r => r.Contains("已截断", StringComparison.Ordinal)),
            "超出上限时应至少降级一条受保护结果");
        foreach (var text in results)
        {
            Assert.IsTrue(text.Length <= 11_500, $"任何结果都不应比原文更长，实际 {text.Length}");
            Assert.IsTrue(text.StartsWith(new string('中', 100), StringComparison.Ordinal), "头部证据应保留");
            Assert.IsTrue(text.EndsWith(new string('中', 100), StringComparison.Ordinal), "尾部证据应保留");
        }
    }

    [TestMethod]
    public async Task 工具结果预算_受保护短结果截断不越界()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 24_000,
            ToolResultTriggerTokens = 1_000_000,
            ToolResultCurrentTurnMaxTokens = 3_000,
            ToolResultKeepCurrentTurn = 2,
            ToolResultKeepSmallTokens = 2_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);
        // 两条各 8,000 字符都在保护区间内，总长 16,000 超上限：受保护结果会走到头尾截断，
        // 头尾长度（默认 12,000 / 2,000）超过正文长度，截断必须按正文夹取而不是抛异常。
        var messages = new List<ChatMessage> { new(ChatRole.User, "读") };
        for (var i = 0; i < 2; i++)
        {
            messages.Add(new ChatMessage(ChatRole.Assistant, [new FunctionCallContent($"c{i}", "Read", null)]));
            messages.Add(new ChatMessage(ChatRole.Tool, [new FunctionResultContent($"c{i}", new string('x', 8_000))]));
        }

        await client.GetResponseAsync(messages);

        var results = inner.LastMessages!.Where(m => m.Role == ChatRole.Tool)
            .SelectMany(m => m.Contents.OfType<FunctionResultContent>())
            .Select(r => (string)r.Result!)
            .ToList();
        Assert.AreEqual(2, results.Count);
        foreach (var text in results)
        {
            Assert.IsFalse(text.Contains("已省略", StringComparison.Ordinal), "受保护结果不能被整条省略");
            Assert.IsTrue(text.Length <= 8_000, $"结果不应比原文更长，实际 {text.Length}");
            Assert.IsTrue(text.Length >= 1_400, $"应保留可读头尾，实际 {text.Length}");
            Assert.IsTrue(text.StartsWith(new string('x', 100), StringComparison.Ordinal), "头部证据应保留");
            Assert.IsTrue(text.EndsWith(new string('x', 100), StringComparison.Ordinal), "尾部证据应保留");
        }
    }

    [TestMethod]
    public async Task 工具结果预算_当前轮落盘结果压成短预览且保留路径()
    {
        using var ws = new TempWorkspace();
        var options = new TokenBudgetOptions
        {
            ToolResultSpillEnabled = true,
            ToolResultSpillThresholdTokens = 1_000,
            ToolResultSpillHeadChars = 4_000,
            ToolResultSpillTailChars = 1_000,
            ToolResultMaxTokens = 24_000,
            ToolResultTriggerTokens = 1_000_000,
            ToolResultCurrentTurnMaxTokens = 2_000,
            ToolResultKeepCurrentTurn = 1,
            ToolResultKeepSmallTokens = 2_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options, () => ws.Root);
        var messages = new List<ChatMessage> { new(ChatRole.User, "读") };
        for (var i = 0; i < 3; i++)
        {
            messages.Add(new ChatMessage(ChatRole.Assistant, [new FunctionCallContent($"c{i}", "Read", null)]));
            messages.Add(new ChatMessage(ChatRole.Tool, [new FunctionResultContent($"c{i}", new string('x', 5_000))]));
        }

        await client.GetResponseAsync(messages);

        var sent = inner.LastMessages!;
        var results = sent.Where(m => m.Role == ChatRole.Tool)
            .SelectMany(m => m.Contents.OfType<FunctionResultContent>())
            .Select(r => (string)r.Result!)
            .ToList();
        Assert.IsTrue(ToolTokens(sent) <= 2_000, $"当前轮应压到上限内，实际 {ToolTokens(sent)} tokens");
        foreach (var text in results)
        {
            StringAssert.Contains(text, "tool-output");
            StringAssert.Contains(text, ".txt");
            Assert.IsTrue(text.Length < 2_000, $"已落盘结果应压成约 1,000 字符预览 + 路径，实际 {text.Length}");
        }
    }

    [TestMethod]
    public async Task 工具结果预算_当前轮失败结果也需压缩时保留失败语义()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 24_000,
            ToolResultTriggerTokens = 1_000_000,
            ToolResultCurrentTurnMaxTokens = 2_000,
            ToolResultKeepCurrentTurn = 1,
            ToolResultKeepSmallTokens = 2_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);
        var messages = new List<ChatMessage> { new(ChatRole.User, "批量执行") };
        for (var i = 0; i < 5; i++)
        {
            messages.Add(new ChatMessage(ChatRole.Assistant, [new FunctionCallContent($"c{i}", "Bash", null)]));
            var text = i is 1 or 2 or 3
                ? "{\"isSuccess\":false,\"message\":\"boom\",\"data\":\"" + new string('y', 4_000) + "\"}"
                : new string('x', 4_000);
            messages.Add(new ChatMessage(ChatRole.Tool, [new FunctionResultContent($"c{i}", text)]));
        }

        await client.GetResponseAsync(messages);

        var sent = inner.LastMessages!;
        Assert.IsTrue(ToolTokens(sent) <= 2_000, $"当前轮应压到上限内，实际 {ToolTokens(sent)} tokens");
        var results = sent.Where(m => m.Role == ChatRole.Tool)
            .SelectMany(m => m.Contents.OfType<FunctionResultContent>())
            .Select(r => (string)r.Result!)
            .ToList();
        // 成功候选压完仍超限，失败结果才被压缩；占位符必须保留失败语义
        Assert.IsTrue(results.Any(r => r.Contains("失败的工具结果已省略")), "失败结果压缩后应保留失败语义");
        Assert.IsTrue(results.Any(r => r.Contains("失败的工具结果已省略") && r.Contains("错误详情")),
            "失败占位符应提示重新获取错误详情");
        Assert.AreEqual(4_000, results[^1].Length, "受保护的最近结果仍应原样保留");
    }

    [TestMethod]
    public async Task 离线收益_长任务字符下降过半且短任务零改动()
    {
        // A 组：20 步、每步 15K 字符（约 3,750 tokens），总约 75K tokens
        var longMessages = BuildToolLoop(steps: 20, charsPerResult: 15_000);
        var longOriginal = ToolTokens(longMessages);

        var options = new TokenBudgetOptions { ToolResultTriggerTokens = 30_000 };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);
        await client.GetResponseAsync(longMessages);

        var longAfter = ToolTokens(inner.LastMessages!);
        Assert.IsTrue(longAfter < longOriginal * 0.5,
            $"长任务应下降过半：{longOriginal} → {longAfter} tokens");

        // 最近 3 条必须原样保留
        var tail = inner.LastMessages!
            .Where(m => m.Role == ChatRole.Tool)
            .SelectMany(m => m.Contents.OfType<FunctionResultContent>())
            .TakeLast(options.ToolResultKeepRecent)
            .ToList();
        Assert.IsTrue(tail.All(r => ((string)r.Result!).Length == 15_000), "最近结果不能被改动");

        // B 组：5 步、每步 3K（约 750 tokens），低于阈值不改动
        var shortMessages = BuildToolLoop(steps: 5, charsPerResult: 3_000);
        var shortInner = new CapturingChatClient();
        await new ToolResultBudgetChatClient(shortInner, options).GetResponseAsync(shortMessages);

        Assert.AreEqual(
            shortMessages.Where(m => m.Role == ChatRole.Tool).SelectMany(m => m.Contents).OfType<FunctionResultContent>().First(),
            shortInner.LastMessages!.Where(m => m.Role == ChatRole.Tool).SelectMany(m => m.Contents).OfType<FunctionResultContent>().First(),
            "低于阈值时应原样透传");
        Assert.AreEqual(ToolChars(shortMessages), ToolChars(shortInner.LastMessages!));
    }

    [TestMethod]
    public async Task 工具结果预算_按token计量不再按字符数误伤()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 1_000,
            ToolResultTriggerTokens = 1_000_000,
            ToolResultHeadChars = 100,
            ToolResultTailChars = 50
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);

        // 4,000 个 ASCII 字符 ≈ 1,000 tokens，不超 1,000 token 上限
        var ascii = new string('a', 4_000);
        // 2,000 个汉字 = 2,000 tokens，超 1,000 token 上限
        var chinese = new string('中', 2_000);

        await client.GetResponseAsync(
        [
            new ChatMessage(ChatRole.Assistant,
            [
                new FunctionCallContent("c1", "Bash", null),
                new FunctionCallContent("c2", "Bash", null)
            ]),
            new ChatMessage(ChatRole.Tool,
            [
                new FunctionResultContent("c1", ascii),
                new FunctionResultContent("c2", chinese)
            ])
        ]);

        var results = inner.LastMessages![1].Contents.OfType<FunctionResultContent>()
            .Select(r => (string)r.Result!)
            .ToList();
        Assert.AreEqual(ascii, results[0], "ASCII 4 字符折 1 token，4,000 字符未超 1,000 token 上限，应原样保留");
        StringAssert.Contains(results[1], "已截断");
        Assert.IsTrue(results[1].Length < chinese.Length, "汉字 1 字 1 token，2,000 字超上限应被截断");
    }

    [TestMethod]
    public async Task 工具结果预算_同文件同区间重复Read只保留最新结果()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 100_000,
            ToolResultTriggerTokens = 100_000_000,
            ToolResultKeepSmallTokens = 0
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);

        var args = new Dictionary<string, object?>
        {
            ["path"] = "docs\\plan.md",
            ["offset"] = 1,
            ["limit"] = 0
        };
        var messages = new List<ChatMessage>
        {
            new(ChatRole.User, "读计划"),
            new(ChatRole.Assistant, [new FunctionCallContent("c1", "Read", args)]),
            new(ChatRole.Tool, [new FunctionResultContent("c1", "旧版本计划内容")]),
            new(ChatRole.Assistant, [new FunctionCallContent("c2", "Read", args)]),
            new(ChatRole.Tool, [new FunctionResultContent("c2", "新版本计划内容")])
        };

        await client.GetResponseAsync(messages);

        var results = inner.LastMessages!
            .Where(m => m.Role == ChatRole.Tool)
            .SelectMany(m => m.Contents.OfType<FunctionResultContent>())
            .Select(r => (string)r.Result!)
            .ToList();
        StringAssert.Contains(results[0], "已被后续读取取代");
        Assert.AreEqual("新版本计划内容", results[1], "最新读取结果应原样保留");
    }

    [TestMethod]
    public async Task 工具结果预算_同文件不同分页读取不去重()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 100_000,
            ToolResultTriggerTokens = 100_000_000,
            ToolResultKeepSmallTokens = 0
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);

        var first = new Dictionary<string, object?>
        {
            ["path"] = "docs/plan.md",
            ["offset"] = 1,
            ["limit"] = 100
        };
        var second = new Dictionary<string, object?>
        {
            ["path"] = "docs/plan.md",
            ["offset"] = 101,
            ["limit"] = 100
        };
        var messages = new List<ChatMessage>
        {
            new(ChatRole.User, "分段读计划"),
            new(ChatRole.Assistant, [new FunctionCallContent("c1", "Read", first)]),
            new(ChatRole.Tool, [new FunctionResultContent("c1", "第一页内容")]),
            new(ChatRole.Assistant, [new FunctionCallContent("c2", "Read", second)]),
            new(ChatRole.Tool, [new FunctionResultContent("c2", "第二页内容")])
        };

        await client.GetResponseAsync(messages);

        var results = inner.LastMessages!
            .Where(m => m.Role == ChatRole.Tool)
            .SelectMany(m => m.Contents.OfType<FunctionResultContent>())
            .Select(r => (string)r.Result!)
            .ToList();
        Assert.AreEqual("第一页内容", results[0], "不同分页区间不是重复读取，不能被取代");
        Assert.AreEqual("第二页内容", results[1]);
    }

    // ---------------- 会话上下文预算联动（token 口径） ----------------

    [TestMethod]
    public async Task 工具结果预算_按会话压缩阈值动态派生本轮token上限()
    {
        // 300K 窗口默认档：阈值 = 300,000 - 15% = 255,000 tokens
        // 本轮上限 = 255,000 × 40% = 102,000 tokens（汉字按 1 字 1 token 计量）
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 12_000,
            ToolResultSpillEnabled = false,
            ToolResultCurrentTurnPercent = 40,
            ToolResultCurrentTurnMinTokens = 4_000,
            ToolResultCurrentTurnCeilingTokens = 120_000,
            ToolResultTriggerPercent = 60,
            ToolResultKeepCurrentTurn = 12,
            ToolResultKeepSmallTokens = 2_000,
            // 固定回退值故意设小，确认动态值优先
            ToolResultCurrentTurnMaxTokens = 1_000,
            ToolResultTriggerTokens = 1_000_000
        };
        Func<CancellationToken, ValueTask<ContextBudget?>> provider =
            _ => ValueTask.FromResult<ContextBudget?>(new ContextBudget(300_000, 255_000));

        // 40 × 2,500 tokens = 100,000 tokens ≤ 102,000：不裁剪
        var underInner = new CapturingChatClient();
        await new ToolResultBudgetChatClient(underInner, options, sessionBudget: provider)
            .GetResponseAsync(BuildBudgetMessages(40, 2_500));
        var underResults = ToolResults(underInner.LastMessages!);
        Assert.AreEqual(40, underResults.Count);
        Assert.IsTrue(underResults.All(r => r.Length == 2_500), "未超动态上限时不应省略任何结果");

        // 41 × 2,500 tokens = 102,500 tokens > 102,000：触发压缩并压到 80% 水位线内
        var overInner = new CapturingChatClient();
        await new ToolResultBudgetChatClient(overInner, options, sessionBudget: provider)
            .GetResponseAsync(BuildBudgetMessages(41, 2_500));
        Assert.IsTrue(ToolTokens(overInner.LastMessages!) <= 102_000,
            $"应压到动态上限内，实际 {ToolTokens(overInner.LastMessages!)} tokens");
        var overResults = ToolResults(overInner.LastMessages!);
        Assert.IsTrue(overResults.Any(r => r.Contains("已省略")), "超动态上限应省略较早结果");
        Assert.IsTrue(overResults.TakeLast(12).All(r => r.Length == 2_500), "最近 12 条应保留原文");
    }

    [TestMethod]
    public async Task 工具结果预算_大窗口按上限封顶避免工具结果膨胀()
    {
        // 1M 窗口：阈值 891,290 tokens；40% = 356,516，被天花板上限 120,000 截住
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 12_000,
            ToolResultSpillEnabled = false,
            ToolResultCurrentTurnPercent = 40,
            ToolResultCurrentTurnMinTokens = 4_000,
            ToolResultCurrentTurnCeilingTokens = 120_000,
            ToolResultTriggerPercent = 60,
            ToolResultKeepCurrentTurn = 12,
            ToolResultKeepSmallTokens = 2_000
        };
        Func<CancellationToken, ValueTask<ContextBudget?>> provider =
            _ => ValueTask.FromResult<ContextBudget?>(new ContextBudget(1_048_576, 891_290));

        // 50 × 2,500 = 125,000 tokens > 120,000 → 压回上限内
        var inner = new CapturingChatClient();
        await new ToolResultBudgetChatClient(inner, options, sessionBudget: provider)
            .GetResponseAsync(BuildBudgetMessages(50, 2_500));
        Assert.IsTrue(ToolTokens(inner.LastMessages!) <= 120_000,
            $"应被本地上限 120,000 截住，实际 {ToolTokens(inner.LastMessages!)} tokens");
        Assert.IsTrue(ToolResults(inner.LastMessages!).Any(r => r.Contains("已省略")));
    }

    [TestMethod]
    public async Task 工具结果预算_小窗口按token派生且受下限保护()
    {
        // 16K 窗口：阈值 8,000 tokens；40% = 3,200 → 下限 4,000 tokens
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 12_000,
            ToolResultSpillThresholdTokens = 12_000,
            ToolResultSpillEnabled = false,
            ToolResultCurrentTurnPercent = 40,
            ToolResultCurrentTurnMinTokens = 4_000,
            ToolResultCurrentTurnCeilingTokens = 120_000,
            ToolResultTriggerPercent = 60,
            ToolResultKeepCurrentTurn = 12,
            ToolResultKeepSmallTokens = 2_000
        };
        Func<CancellationToken, ValueTask<ContextBudget?>> provider =
            _ => ValueTask.FromResult<ContextBudget?>(new ContextBudget(16_000, 8_000));

        // 2 × 2,500 = 5,000 tokens > 4,000：受保护结果降级为头尾截断
        var inner = new CapturingChatClient();
        await new ToolResultBudgetChatClient(inner, options, sessionBudget: provider)
            .GetResponseAsync(BuildBudgetMessages(2, 2_500));
        Assert.IsTrue(ToolTokens(inner.LastMessages!) <= 4_000,
            $"应压到下限口径 4,000 tokens 内，实际 {ToolTokens(inner.LastMessages!)} tokens");
        Assert.IsTrue(ToolResults(inner.LastMessages!).Any(r => r.Contains("已截断")));
    }

    [TestMethod]
    public async Task 工具结果预算_会话预算不可解析时退回固定tokens上限()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 10_000,
            ToolResultSpillEnabled = false,
            ToolResultTriggerTokens = 1_000_000,
            ToolResultTriggerPercent = 60,
            ToolResultCurrentTurnPercent = 40,
            ToolResultCurrentTurnMaxTokens = 3_000,
            ToolResultKeepCurrentTurn = 2,
            ToolResultKeepSmallTokens = 2_000
        };
        // 6 × 1,000 tokens（ASCII 4,000 字符）超固定上限 3,000 → 应被压缩
        var inner = new CapturingChatClient();
        await new ToolResultBudgetChatClient(
                inner,
                options,
                sessionBudget: _ => ValueTask.FromResult<ContextBudget?>(null))
            .GetResponseAsync(BuildToolLoop(6, 4_000));

        Assert.IsTrue(ToolTokens(inner.LastMessages!) <= 3_000,
            $"无会话预算时应使用固定上限 3,000 tokens，实际 {ToolTokens(inner.LastMessages!)} tokens");
        Assert.IsTrue(ToolResults(inner.LastMessages!).Any(r => r.Contains("已省略")));
    }

    [TestMethod]
    public async Task 预算管线_把会话预算传给工具结果预算()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxTokens = 12_000,
            ToolResultSpillEnabled = false,
            ToolResultCurrentTurnPercent = 40,
            ToolResultCurrentTurnMinTokens = 4_000,
            ToolResultCurrentTurnCeilingTokens = 120_000,
            ToolResultTriggerPercent = 60,
            ToolResultKeepCurrentTurn = 12,
            ToolResultKeepSmallTokens = 2_000,
            ToolResultCurrentTurnMaxTokens = 1_000
        };
        var inner = new CapturingChatClient();
        var client = TokenBudgetPipeline.Wrap(
            inner,
            options,
            sessionId: null,
            workspaceRoot: null,
            sessionBudget: _ => ValueTask.FromResult<ContextBudget?>(new ContextBudget(300_000, 255_000)));

        // 100,000 tokens ≤ 102,000 动态上限：应原样透传（若未透传会被固定值 1,000 压缩）
        await client.GetResponseAsync(BuildBudgetMessages(40, 2_500));

        var results = ToolResults(inner.LastMessages!);
        Assert.AreEqual(40, results.Count);
        Assert.IsTrue(results.All(r => r.Length == 2_500), "管线应把会话预算透传给工具结果预算");
    }

    [TestMethod]
    public void 工具结果预算_作用域携带并恢复会话上下文预算()
    {
        var budget = new ContextBudget(300_000, 255_000);
        Assert.IsNull(TokenBudgetScope.SessionContextBudget);
        using (TokenBudgetScope.Enter("s1", "/tmp/ws", "turn", budget))
        {
            Assert.AreEqual(budget, TokenBudgetScope.SessionContextBudget);
            Assert.AreEqual("s1", TokenBudgetScope.SessionId);
            // 嵌套的辅助作用域（如压缩）不携带预算，释放后恢复本回合预算
            using (TokenBudgetScope.Enter("s1", null, "compaction"))
            {
                Assert.IsNull(TokenBudgetScope.SessionContextBudget);
            }
            Assert.AreEqual(budget, TokenBudgetScope.SessionContextBudget);
        }
        Assert.IsNull(TokenBudgetScope.SessionContextBudget);
    }

    private static List<ChatMessage> BuildBudgetMessages(int count, int tokensPerResult)
    {
        var messages = new List<ChatMessage> { new(ChatRole.User, "分析一下") };
        for (var i = 0; i < count; i++)
        {
            messages.Add(new ChatMessage(ChatRole.Assistant,
                [new FunctionCallContent($"budget{i}", "Read", null)]));
            messages.Add(new ChatMessage(ChatRole.Tool,
                [new FunctionResultContent($"budget{i}", new string('中', tokensPerResult))]));
        }
        return messages;
    }

    private static List<string> ToolResults(IReadOnlyList<ChatMessage> messages)
        => messages
            .Where(m => m.Role == ChatRole.Tool)
            .SelectMany(m => m.Contents.OfType<FunctionResultContent>())
            .Select(r => (string)r.Result!)
            .ToList();

    private static List<ChatMessage> BuildToolLoop(int steps, int charsPerResult)
    {
        var messages = new List<ChatMessage>();
        for (var i = 0; i < steps; i++)
        {
            messages.Add(new ChatMessage(ChatRole.Assistant,
                [new FunctionCallContent($"call{i}", "Read", null)]));
            messages.Add(new ChatMessage(ChatRole.Tool,
                [new FunctionResultContent($"call{i}", new string('x', charsPerResult))]));
        }
        return messages;
    }

    private static int ToolChars(IReadOnlyList<ChatMessage> messages)
        => messages
            .Where(m => m.Role == ChatRole.Tool)
            .SelectMany(m => m.Contents.OfType<FunctionResultContent>())
            .Sum(r => r.Result?.ToString()?.Length ?? 0);

    private static int ToolTokens(IReadOnlyList<ChatMessage> messages)
        => messages
            .Where(m => m.Role == ChatRole.Tool)
            .SelectMany(m => m.Contents.OfType<FunctionResultContent>())
            .Sum(r => LubanAgentCore.Hosting.ContextCompactor.EstimateTokens(
                ToolResultBudgetChatClient.GetDisplayText(r.Result)));

    [TestMethod]
    public void 上下文档位_首选档位只收敛到窗口内合法值且不反转默认()
    {
        const int window1M = 1_048_576;

        // 1M 窗口：180K / 300K 都是合法档位，直接采用
        Assert.AreEqual(180_000, ContextTiers.Normalize(window1M, 180_000));
        Assert.AreEqual(300_000, ContextTiers.Normalize(window1M, 300_000));
        // 600K 是预设档位，仍然合法
        Assert.AreEqual(600_000, ContextTiers.Normalize(window1M, 600_000));
        // 900K 已不在预设档位内：按非法处理，回落到默认末档
        Assert.IsNull(ContextTiers.Normalize(window1M, 900_000));
        // 128K 窗口：300K 非法，回退到窗口本身，不会把模型抬超窗
        Assert.IsNull(ContextTiers.Normalize(131_072, 300_000));
        Assert.AreEqual(131_072, ContextTiers.DefaultTier(131_072));
        // 默认仍取窗口末档：框架「默认不提前压缩」的设计不被反转
        Assert.AreEqual(window1M, ContextTiers.DefaultTier(window1M));
    }

    [TestMethod]
    public void 压缩阈值_取档位与窗口留白的较小值()
    {
        var options = new CompactionOptions();

        // 1M 窗口选 300K：触发线就是 300K，而不是 85% 窗口
        Assert.AreEqual(300_000, options.ResolveThreshold(1_048_576, 300_000));
        // 小窗口选整窗：留白后取窗口减留白
        Assert.IsTrue(options.ResolveThreshold(131_072, 131_072) < 131_072);

        // 摘要输入硬上限默认 60K，1M 档位下不会喂入 80 万 token
        Assert.AreEqual(60_000, options.SummarizeMaxTokens);
    }

    [TestMethod]
    public async Task 审计_流式调用也记录usage与结束原因()
    {
        var dir = Path.Combine(Path.GetTempPath(), "luban-token-stream-" + Guid.NewGuid().ToString("N"));
        try
        {
            var options = new TokenBudgetOptions { AuditDirectory = dir, AuditEnabled = true };
            var inner = new StreamingChatClient();
            var client = new LlmCallAuditChatClient(inner, options, () => "s-stream");

            await foreach (var _ in client.GetStreamingResponseAsync([new ChatMessage(ChatRole.User, "hi")]))
            {
            }

            var line = File.ReadAllText(Directory.GetFiles(dir, "llm-audit-*.jsonl").Single());
            StringAssert.Contains(line, "\"stream\":true", line);
            StringAssert.Contains(line, "\"session\":\"s-stream\"", line);
            StringAssert.Contains(line, "\"input\":100", line);
            StringAssert.Contains(line, "\"cached\":64", line);
            StringAssert.Contains(line, "\"finish\":\"stop\"", line);
        }
        finally
        {
            if (Directory.Exists(dir)) Directory.Delete(dir, recursive: true);
        }
    }

    // ---------------- 工具参数预算 ----------------

    private static readonly JsonSerializerOptions TestJson = new() { Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping };

    private const string SuccessShell = "{\"isSuccess\":true,\"message\":\"ok\",\"data\":\"已写入\"}";
    private const string FailedShell = "{\"isSuccess\":false,\"message\":\"boom\",\"data\":\"\"}";

    private static List<ChatMessage> WriteCall(string content, string resultShell)
    {
        return
        [
            new ChatMessage(ChatRole.User, "写个页面"),
            new ChatMessage(ChatRole.Assistant,
            [
                new FunctionCallContent("c1", "Write", new Dictionary<string, object?>
                {
                    ["path"] = "content.html",
                    ["content"] = content
                })
            ]),
            new ChatMessage(ChatRole.Tool, [new FunctionResultContent("c1", resultShell)])
        ];
    }

    [TestMethod]
    public async Task 工具参数预算_成功写入后正文压缩为占位符且保留路径()
    {
        var content = new string('x', 5_000);
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, new TokenBudgetOptions
        {
            ToolArgumentBudgetEnabled = true,
            ToolArgumentKeepChars = 1_200,
            ToolArgumentMinSaveTokens = 300
        });

        await client.GetResponseAsync(WriteCall(content, SuccessShell));

        var call = inner.LastMessages!.SelectMany(m => m.Contents).OfType<FunctionCallContent>().Single();
        Assert.AreEqual("content.html", call.Arguments!["path"], "路径必须保留，模型还要用它复述与复读");
        var rewritten = call.Arguments["content"] as string;
        Assert.IsNotNull(rewritten);
        StringAssert.Contains(rewritten!, "参数预算");
        Assert.IsTrue(rewritten!.Length < content.Length, "压缩后必须比原文短");
    }

    [TestMethod]
    public async Task 工具参数预算_失败调用不压缩()
    {
        var content = new string('x', 5_000);
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, new TokenBudgetOptions { ToolArgumentBudgetEnabled = true });

        await client.GetResponseAsync(WriteCall(content, FailedShell));

        var call = inner.LastMessages!.SelectMany(m => m.Contents).OfType<FunctionCallContent>().Single();
        Assert.AreEqual(content, call.Arguments!["content"], "失败调用的正文是排错依据，不能动");
    }

    [TestMethod]
    public async Task 工具参数预算_关闭开关时原样透传()
    {
        var content = new string('x', 5_000);
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, new TokenBudgetOptions { ToolArgumentBudgetEnabled = false });

        await client.GetResponseAsync(WriteCall(content, SuccessShell));

        var call = inner.LastMessages!.SelectMany(m => m.Contents).OfType<FunctionCallContent>().Single();
        Assert.AreEqual(content, call.Arguments!["content"]);
    }

    [TestMethod]
    public async Task 工具参数预算_短参数不改写()
    {
        var content = new string('x', 400);
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, new TokenBudgetOptions
        {
            ToolArgumentBudgetEnabled = true,
            ToolArgumentKeepChars = 1_200
        });

        await client.GetResponseAsync(WriteCall(content, SuccessShell));

        var call = inner.LastMessages!.SelectMany(m => m.Contents).OfType<FunctionCallContent>().Single();
        Assert.AreEqual(content, call.Arguments!["content"], "低于 KeepChars 的小参数压了没有净收益");
    }

    [TestMethod]
    public async Task 工具参数预算_MultiEdit数组内的正文也压缩()
    {
        var body = new string('y', 5_000);
        using var edits = JsonDocument.Parse(
            $$"""[{"oldString":"alpha","newString":"{{body}}","replaceAll":false}]""");

        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, new TokenBudgetOptions
        {
            ToolArgumentBudgetEnabled = true,
            ToolArgumentKeepChars = 1_200,
            ToolArgumentMinSaveTokens = 300
        });

        await client.GetResponseAsync(
        [
            new ChatMessage(ChatRole.User, "改个文件"),
            new ChatMessage(ChatRole.Assistant,
            [
                new FunctionCallContent("c2", "MultiEdit", new Dictionary<string, object?>
                {
                    ["path"] = "src/app.js",
                    ["edits"] = edits.RootElement.Clone()
                })
            ]),
            new ChatMessage(ChatRole.Tool, [new FunctionResultContent("c2", SuccessShell)])
        ]);

        var call = inner.LastMessages!.SelectMany(m => m.Contents).OfType<FunctionCallContent>().Single();
        var rewritten = JsonSerializer.Serialize(call.Arguments!["edits"], TestJson);
        Assert.IsFalse(rewritten.Contains(body), "数组元素的正文应被压缩");
        StringAssert.Contains(rewritten, "alpha", rewritten);
        StringAssert.Contains(rewritten, "参数预算", rewritten);
    }

    [TestMethod]
    public async Task 工具参数预算_BatchEdit占位符指向元素自己的路径()
    {
        var body = new string('z', 5_000);
        using var edits = JsonDocument.Parse(
            $$"""[{"path":"pages/index.html","oldString":"head","newString":"{{body}}"}]""");

        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, new TokenBudgetOptions
        {
            ToolArgumentBudgetEnabled = true,
            ToolArgumentKeepChars = 1_200,
            ToolArgumentMinSaveTokens = 300
        });

        await client.GetResponseAsync(
        [
            new ChatMessage(ChatRole.User, "改两个文件"),
            new ChatMessage(ChatRole.Assistant,
            [
                new FunctionCallContent("c3", "BatchEdit", new Dictionary<string, object?>
                {
                    ["edits"] = edits.RootElement.Clone()
                })
            ]),
            new ChatMessage(ChatRole.Tool, [new FunctionResultContent("c3", SuccessShell)])
        ]);

        var call = inner.LastMessages!.SelectMany(m => m.Contents).OfType<FunctionCallContent>().Single();
        var rewritten = JsonSerializer.Serialize(call.Arguments!["edits"], TestJson);
        StringAssert.Contains(rewritten, "pages/index.html", rewritten);
        StringAssert.Contains(rewritten, "参数预算", rewritten);
        Assert.IsFalse(rewritten.Contains(body));
    }

    [TestMethod]
    public async Task 工具参数预算_数组元素含嵌套对象时放弃压缩()
    {
        using var edits = JsonDocument.Parse("""[{"oldString":"a","newString":"bbb","meta":{"k":"v"}}]""");

        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, new TokenBudgetOptions
        {
            ToolArgumentBudgetEnabled = true,
            ToolArgumentKeepChars = 1,
            ToolArgumentMinSaveTokens = 1
        });

        await client.GetResponseAsync(
        [
            new ChatMessage(ChatRole.User, "改个文件"),
            new ChatMessage(ChatRole.Assistant,
            [
                new FunctionCallContent("c4", "MultiEdit", new Dictionary<string, object?>
                {
                    ["path"] = "a.txt",
                    ["edits"] = edits.RootElement.Clone()
                })
            ]),
            new ChatMessage(ChatRole.Tool, [new FunctionResultContent("c4", SuccessShell)])
        ]);

        var call = inner.LastMessages!.SelectMany(m => m.Contents).OfType<FunctionCallContent>().Single();
        var rewritten = JsonSerializer.Serialize(call.Arguments!["edits"], TestJson);
        StringAssert.Contains(rewritten, "bbb", "形状不认识时必须原样透传");
        StringAssert.Contains(rewritten, "\"meta\"", rewritten);
    }

    /// <summary>记录最终请求的假客户端。</summary>
    private sealed class CapturingChatClient : IChatClient
    {
        public IReadOnlyList<ChatMessage>? LastMessages { get; private set; }

        /// <summary>最近一次请求传给内层的选项（用于断言强制收口时工具已剥离）。</summary>
        public ChatOptions? LastOptions { get; private set; }

        /// <summary>自定义非流式响应；null 时返回固定文本 "ok"。</summary>
        public Func<ChatResponse>? ResponseFactory { get; set; }

        public UsageDetails? Usage { get; init; }

        public bool ThrowOnResponse { get; set; }

        public Task<ChatResponse> GetResponseAsync(
            IEnumerable<ChatMessage> messages,
            ChatOptions? options = null,
            CancellationToken cancellationToken = default)
        {
            LastMessages = messages.ToList();
            LastOptions = options;
            if (ThrowOnResponse) throw new InvalidOperationException("simulated request failure");

            var response = ResponseFactory?.Invoke() ?? new ChatResponse(new ChatMessage(ChatRole.Assistant, "ok"));
            if (Usage is not null) response.Usage = Usage;
            return Task.FromResult(response);
        }

        public IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(
            IEnumerable<ChatMessage> messages,
            ChatOptions? options = null,
            CancellationToken cancellationToken = default)
            => throw new NotSupportedException();

        public object? GetService(Type serviceType, object? serviceKey = null) => null;

        public void Dispose() { }
    }

    /// <summary>流式返回一个工具调用的假客户端，模拟「强制收口但仍吐出工具调用」。</summary>
    private sealed class ToolCallStreamingChatClient : IChatClient
    {
        public Task<ChatResponse> GetResponseAsync(
            IEnumerable<ChatMessage> messages,
            ChatOptions? options = null,
            CancellationToken cancellationToken = default)
            => throw new NotSupportedException();

        public async IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(
            IEnumerable<ChatMessage> messages,
            ChatOptions? options = null,
            [System.Runtime.CompilerServices.EnumeratorCancellation] CancellationToken cancellationToken = default)
        {
            yield return new ChatResponseUpdate(ChatRole.Assistant,
            [
                new FunctionCallContent("call-x", "Grep",
                    new Dictionary<string, object?> { ["rootPath"] = "src/module", ["pattern"] = "again" })
            ]);
            await Task.CompletedTask.ConfigureAwait(false);
        }

        public object? GetService(Type serviceType, object? serviceKey = null) => null;

        public void Dispose() { }
    }

    /// <summary>返回流式更新（含用量与结束原因）的假客户端。</summary>
    private sealed class StreamingChatClient : IChatClient
    {
        public Task<ChatResponse> GetResponseAsync(
            IEnumerable<ChatMessage> messages,
            ChatOptions? options = null,
            CancellationToken cancellationToken = default)
            => throw new NotSupportedException();

        public async IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(
            IEnumerable<ChatMessage> messages,
            ChatOptions? options = null,
            [System.Runtime.CompilerServices.EnumeratorCancellation] CancellationToken cancellationToken = default)
        {
            yield return new ChatResponseUpdate(ChatRole.Assistant, "ok");

            var final = new ChatResponseUpdate(ChatRole.Assistant,
                [new UsageContent(new UsageDetails { InputTokenCount = 100, OutputTokenCount = 10, CachedInputTokenCount = 64 })]);
            final.FinishReason = ChatFinishReason.Stop;
            yield return final;

            await Task.CompletedTask.ConfigureAwait(false);
        }

        public object? GetService(Type serviceType, object? serviceKey = null) => null;

        public void Dispose() { }
    }
}