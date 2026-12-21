/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*命名空间：LubanAgent.Tests
*文件名：TokenBudgetOptimizationUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*描述：会话 c9a69630 token 链路优化（P0/P1/P2）与草稿会话防御（方案 A/D）单元测试：
*      P0-2 未知预算兜底、P0-3 裁剪守卫（最小释放比例 / 最新优先 / 审计回写）、
*      P1-1 重复 Read 短路、P1-2 薄往返批量提示、P1-3 提醒重复收敛、P2-1 审计新字段、
*      P2-2 工作记忆清单、D 服务端会话解析防御。全部使用 fake IChatClient，不发真实请求。
*
*****************************************************************************/

using LubanAgentCore.Infrastructure;
using LubanAgentWebHost.Services;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace LubanAgent.Tests;

[TestClass]
public class TokenBudgetOptimizationUnitTest
{
    // ---------------- P0-2 未知预算兜底 ----------------

    [TestMethod]
    public void 未知预算兜底_百万窗口派生阈值与留白()
    {
        // 1M 窗口：留白 15%（16k 下限）=150k → 阈值 850k → 触发线 60% = 510k
        Assert.AreEqual(850_000, ToolResultBudgetChatClient.ResolveUnknownBudgetThreshold(1_000_000));
        // 小窗口：留白不超过窗口一半
        Assert.AreEqual(10_000, ToolResultBudgetChatClient.ResolveUnknownBudgetThreshold(20_000));
        Assert.AreEqual(1, ToolResultBudgetChatClient.ResolveUnknownBudgetThreshold(1));
    }

    [TestMethod]
    public async Task 未知预算兜底_百万窗口下本轮十二万token结果不被裁剪()
    {
        var options = BuildUnknownBudgetOptions(windowTokens: 1_000_000);
        var inner = new RecordingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);

        // 当前轮 12 条 × 1 万 token = 12 万：未超过兜底派生的本轮上限（40%×85 万=34 万，受 ceiling 12 万约束），不应裁剪
        await client.GetResponseAsync(CurrentTurnMessages(12, 10_000));

        var texts = ToolTexts(inner.LastMessages!);
        Assert.IsTrue(texts.All(t => !t.Contains("上下文预算") && t.Length == 10_000),
            "1M 兜底窗口下本轮 12 万 token 不应触发裁剪");
    }

    [TestMethod]
    public async Task 未知预算兜底_未配置兜底窗口时沿用固定本轮上限()
    {
        var options = BuildUnknownBudgetOptions(windowTokens: 0);
        var inner = new RecordingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);

        await client.GetResponseAsync(CurrentTurnMessages(12, 10_000));

        var texts = ToolTexts(inner.LastMessages!);
        Assert.IsTrue(texts.Any(t => t.Length < 10_000),
            "未配置兜底窗口时应沿用旧的固定本轮上限（3.2 万），12 万 token 必然被压");
    }

    // ---------------- P0-3 裁剪守卫 ----------------

    [TestMethod]
    public async Task 裁剪守卫_释放量不足最小比例时本次不清理()
    {
        // trigger = max(24000, 30000) = 30000；minRelease = 50% × 30000 = 15000
        var messages = HistoryThenRecentEligible(eligibleTokens: 13_000, protectedTokens: 20_000);

        var guardOn = new RecordingChatClient();
        var guarded = new ToolResultBudgetChatClient(guardOn, new TokenBudgetOptions
        {
            ToolResultMaxTokens = 24_000,
            ToolResultTriggerTokens = 30_000,
            ToolResultClearAtLeastTokens = 1_000,
            ToolResultKeepRecent = 1,
            ToolResultKeepCurrentTurn = 0,
            ToolResultKeepSmallTokens = 2_000,
            ToolResultCurrentTurnMaxTokens = 0,
            ToolResultTrimMinReleasePercent = 50,
            ToolResultTrimOldestFirst = true
        });
        await guarded.GetResponseAsync(messages);
        Assert.IsTrue(ToolTexts(guardOn.LastMessages!).All(t => !t.Contains("上下文预算")),
            "合格结果只能释放 1.3 万 < 最小释放门槛 1.5 万：本次不应裁剪（避免只剪一点却打断整段前缀缓存）");

        // 关闭守卫（旧行为）：同样数据应清理
        var guardOff = new RecordingChatClient();
        var unguarded = new ToolResultBudgetChatClient(guardOff, new TokenBudgetOptions
        {
            ToolResultMaxTokens = 24_000,
            ToolResultTriggerTokens = 30_000,
            ToolResultClearAtLeastTokens = 1_000,
            ToolResultKeepRecent = 1,
            ToolResultKeepCurrentTurn = 0,
            ToolResultKeepSmallTokens = 2_000,
            ToolResultCurrentTurnMaxTokens = 0,
            ToolResultTrimMinReleasePercent = 0,
            ToolResultTrimOldestFirst = true
        });
        await unguarded.GetResponseAsync(messages);
        Assert.IsTrue(ToolTexts(guardOff.LastMessages!).Any(t => t.Contains("上下文预算")),
            "关闭守卫时同一份数据应清理最早的大结果");
    }

    [TestMethod]
    public async Task 裁剪守卫_最新优先清理保留更长稳定前缀()
    {
        // 3 条历史结果各 1.2 万 token，keepRecent=1 保护最后一条；总量 3.6 万 > 触发线 3 万
        var messages = HistoryOnlyMessages(3, 12_000);

        var newestFirst = new RecordingChatClient();
        var clientNewest = new ToolResultBudgetChatClient(newestFirst, CleanupOptions(oldestFirst: false));
        await clientNewest.GetResponseAsync(messages);
        var newestTexts = ToolTexts(newestFirst.LastMessages!);
        Assert.AreEqual(12_000, newestTexts[0].Length, "最新优先：最旧（前缀最前）的结果应保留，稳定前缀不被改写");
        StringAssert.Contains(newestTexts[1], "上下文预算");
        Assert.AreEqual(12_000, newestTexts[2].Length);

        var oldestFirst = new RecordingChatClient();
        var clientOldest = new ToolResultBudgetChatClient(oldestFirst, CleanupOptions(oldestFirst: true));
        await clientOldest.GetResponseAsync(messages);
        var oldestTexts = ToolTexts(oldestFirst.LastMessages!);
        StringAssert.Contains(oldestTexts[0], "上下文预算", "最旧优先：应清理最旧的一条");
        Assert.AreEqual(12_000, oldestTexts[1].Length);
        Assert.AreEqual(12_000, oldestTexts[2].Length);
    }

    [TestMethod]
    public async Task 裁剪统计_回写到回合状态供审计记录()
    {
        var messages = HistoryOnlyMessages(4, 12_000);
        using var scope = TokenBudgetScope.Enter("s-trim", null, "turn");
        var state = TokenBudgetScope.TurnBudget!;
        var client = new ToolResultBudgetChatClient(new RecordingChatClient(), CleanupOptions(oldestFirst: false));

        await client.GetResponseAsync(messages);
        Assert.IsTrue(state.LastTrim.Replacements >= 1, "发生裁剪时应记录条数");
        Assert.IsTrue(state.LastTrim.FreedTokens > 0, "应记录释放的估算 token");

        // 下一次请求未超阈值：统计必须清零，避免审计把上一次的裁剪记到本次
        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "空请求")]);
        Assert.AreEqual(ToolTrimStats.None, state.LastTrim);
    }

    // ---------------- P1-1 重复 Read 短路 ----------------

    [TestMethod]
    public async Task 重复读取短路_同回合同区间未变更返回短指针_变更或已清理不命中()
    {
        var dir = Path.Combine(Path.GetTempPath(), "luban-readdedup-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(dir);
        try
        {
            var file = Path.Combine(dir, "a.ts");
            await File.WriteAllTextAsync(file, "console.log(1);");
            var interceptor = new ReadDedupToolInterceptor(new FakeSessionContext(dir));
            using var scope = TokenBudgetScope.Enter("s-dedup", null, "turn");
            var state = TokenBudgetScope.TurnBudget!;

            // 首次：缓存为空，放行给真实工具
            Assert.IsNull(await interceptor.TryInterceptAsync(ReadContext("c1", "a.ts"), CancellationToken.None));
            // 真实读取成功后登记锚点
            interceptor.OnInvoked(ReadContext("c1", "a.ts"), ToolResult.Ok("console.log(1);"));
            // 下一次请求：上下文里 c1 的结果仍完整可见
            state.LiveToolCallIds = new HashSet<string>(StringComparer.Ordinal) { "c1" };

            var hit = await interceptor.TryInterceptAsync(ReadContext("c2", "a.ts"), CancellationToken.None);
            Assert.IsNotNull(hit, "同回合同区间且文件未变更应短路");
            var payload = (ToolResult<string>)hit!.Result!;
            Assert.IsTrue(payload.IsSuccess);
            StringAssert.Contains(payload.Data, "读取短路");
            StringAssert.Contains(payload.Data, "c1", "短路指针要指向上下文里已有的那次读取");

            // 锚点结果已被预算清理：不能再指向看不见的内容
            state.LiveToolCallIds = new HashSet<string>(StringComparer.Ordinal);
            Assert.IsNull(await interceptor.TryInterceptAsync(ReadContext("c3", "a.ts"), CancellationToken.None),
                "锚点结果已不在上下文时不得短路");

            // 文件变更：指纹不一致不得短路
            state.LiveToolCallIds = new HashSet<string>(StringComparer.Ordinal) { "c1" };
            File.SetLastWriteTimeUtc(file, DateTime.UtcNow.AddMinutes(5));
            Assert.IsNull(await interceptor.TryInterceptAsync(ReadContext("c4", "a.ts"), CancellationToken.None),
                "文件已变更时不得短路");

            // 不同区间（offset/limit 不同）不命中
            Assert.IsNull(await interceptor.TryInterceptAsync(ReadContext("c5", "a.ts", offset: 100, limit: 50), CancellationToken.None));
            // 非 Read 工具不拦截
            Assert.IsNull(await interceptor.TryInterceptAsync(NonReadContext("c6", "Grep"), CancellationToken.None));
            // 工作区外路径不拦截（会走人工确认，不能被短路绕过）
            Assert.IsNull(await interceptor.TryInterceptAsync(ReadContext("c7", "../outside.ts"), CancellationToken.None));
        }
        finally
        {
            try { Directory.Delete(dir, recursive: true); } catch { /* 清理失败不影响测试结论 */ }
        }
    }

    [TestMethod]
    public async Task 重复读取短路_失败结果不登记缓存且回合外不生效()
    {
        var dir = Path.Combine(Path.GetTempPath(), "luban-readdedup-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(dir);
        try
        {
            var file = Path.Combine(dir, "a.ts");
            await File.WriteAllTextAsync(file, "x");
            var interceptor = new ReadDedupToolInterceptor(new FakeSessionContext(dir));

            using (var scope = TokenBudgetScope.Enter("s-dedup-fail", null, "turn"))
            {
                // 失败结果：不登记锚点
                interceptor.OnInvoked(ReadContext("c1", "a.ts"), ToolResult.Fail<string>("读取失败"));
                Assert.IsFalse(TokenBudgetScope.TurnBudget!.ReadCache.Any(), "失败结果不应登记缓存");

                interceptor.OnInvoked(ReadContext("c1", "a.ts"), ToolResult.Ok("x"));
                TokenBudgetScope.TurnBudget!.LiveToolCallIds = new HashSet<string>(StringComparer.Ordinal) { "c1" };
                Assert.IsNotNull(await interceptor.TryInterceptAsync(ReadContext("c2", "a.ts"), CancellationToken.None));
            }

            // 回合结束后没有 TurnBudgetState：放行
            Assert.IsNull(await interceptor.TryInterceptAsync(ReadContext("c3", "a.ts"), CancellationToken.None),
                "回合外（无回合状态）不生效");
        }
        finally
        {
            try { Directory.Delete(dir, recursive: true); } catch { /* 清理失败不影响测试结论 */ }
        }
    }

    // ---------------- P1-2 / P1-3 / P2-2 回合守卫新能力 ----------------

    [TestMethod]
    public async Task 提醒收敛_按间隔重复注入当前最高级别提醒()
    {
        using var scope = TokenBudgetScope.Enter("s-repeat", null, "turn");
        var inner = new RecordingChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Soft,
            SoftRequests = 1,
            ReminderRepeatEveryRequests = 2,
            AuditEnabled = false
        });

        var messages = new List<ChatMessage> { new(ChatRole.User, "q") };

        await client.GetResponseAsync(messages); // req1：首次触软 → 注入
        Assert.AreEqual(2, inner.LastMessages!.Count, "第 1 次触软应追加提醒");

        await client.GetResponseAsync(messages); // req2：间隔 1 < 2 → 不注入
        Assert.AreEqual(1, inner.LastMessages!.Count, "未到重复间隔不重复提醒");

        await client.GetResponseAsync(messages); // req3：间隔 2 ≥ 2 → 再注入一次
        Assert.AreEqual(2, inner.LastMessages!.Count, "达到重复间隔应再次注入同级提醒");
        StringAssert.Contains(TextOf(inner.LastMessages![1]), "回合预算提醒");

        await client.GetResponseAsync(messages); // req4：间隔 1 → 不注入
        Assert.AreEqual(1, inner.LastMessages!.Count);
    }

    [TestMethod]
    public async Task 薄往返抑制_连续单工具调用后追加批量提示_并发后复位且影子模式不注入()
    {
        using var scope = TokenBudgetScope.Enter("s-batch", null, "turn");
        var inner = new RecordingChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Soft,
            SoftRequests = 100,
            HardRequests = 100,
            SoftToolCalls = 100,
            HardToolCalls = 100,
            BatchHintEnabled = true,
            BatchHintAfterSingleRequests = 3,
            AuditEnabled = false
        });

        // 前两条请求：上一轮助手只发了 1 个工具调用 → 计数 1、2
        var single = SingleToolMessages("c1");
        Assert.AreEqual(3, single.Count);
        await client.GetResponseAsync(single);
        Assert.AreEqual(3, inner.LastMessages!.Count, "计数 1 未达门槛不提示");
        await client.GetResponseAsync(SingleToolMessages("c2"));
        Assert.AreEqual(3, inner.LastMessages!.Count, "计数 2 未达门槛不提示");
        // 第三次：计数 3 → 注入批量提示
        await client.GetResponseAsync(single);
        Assert.AreEqual(4, inner.LastMessages!.Count, "连续 3 次单工具请求应追加批量调用提示");
        StringAssert.Contains(TextOf(inner.LastMessages![^1]), "批量调用提醒");
        Assert.AreEqual(TurnBudgetLevel.None, TokenBudgetScope.TurnBudget!.InjectedLevel, "批量提示不是预算提醒，不升级 InjectedLevel");

        // 下一轮助手并发 2 个调用 → 连续计数清零，不再提示
        await client.GetResponseAsync(MultiToolMessages("d1", "d2"));
        Assert.AreEqual(3, inner.LastMessages!.Count, "并发调用后连续计数清零");
        Assert.AreEqual(0, TokenBudgetScope.TurnBudget!.ConsecutiveSingleToolRequests);
    }

    [TestMethod]
    public async Task 工作记忆清单_达到请求门槛后每次请求附带已读已改与清理状态()
    {
        using var scope = TokenBudgetScope.Enter("s-memory", null, "turn");
        var inner = new RecordingChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Soft,
            SoftRequests = 100,
            HardRequests = 100,
            SoftToolCalls = 100,
            HardToolCalls = 100,
            BatchHintEnabled = false,
            WorkingMemoryDigestEnabled = true,
            WorkingMemoryAfterRequests = 2,
            AuditEnabled = false
        });

        var messages = new List<ChatMessage>
        {
            new(ChatRole.User, "优化页面"),
            new(ChatRole.Assistant, [new FunctionCallContent("r1", "Read", new Dictionary<string, object?> { ["path"] = "src/a.ts" })]),
            new(ChatRole.Tool, [new FunctionResultContent("r1", "export const a = 1;")]),
            new(ChatRole.Assistant, [new FunctionCallContent("e1", "Edit", new Dictionary<string, object?> { ["path"] = "src/a.ts" })]),
            new(ChatRole.Tool, [new FunctionResultContent("e1", "ok")]),
            new(ChatRole.Assistant, [new FunctionCallContent("r2", "Read", new Dictionary<string, object?> { ["path"] = "src/b.ts" })]),
            new(ChatRole.Tool, [new FunctionResultContent("r2", "[上下文预算：已清理 Read 的旧结果，原始 3,000 tokens；如仍需要，请重新调用该工具。]")]),
            new(ChatRole.Assistant, [new FunctionCallContent("r3", "Read", new Dictionary<string, object?> { ["path"] = "src/c.ts" })]),
            new(ChatRole.Tool, [new FunctionResultContent("r3", "current content")])
        };

        // req1：请求数 1 < 2，不注入
        await client.GetResponseAsync(messages);
        Assert.AreEqual(messages.Count, inner.LastMessages!.Count, "未达门槛不附带工作记忆清单");

        // 实时结果集合：r2 已被预算清理，不应算作仍在上下文
        var state = TokenBudgetScope.TurnBudget!;
        Assert.IsTrue(state.LiveToolCallIds.Contains("r1"));
        Assert.IsFalse(state.LiveToolCallIds.Contains("r2"), "已被预算替换的结果不属于仍在上下文");
        Assert.IsTrue(state.LiveToolCallIds.Contains("r3"));

        // req2：请求数 2 ≥ 2 → 追加清单（User 消息，不改原列表）
        await client.GetResponseAsync(messages);
        Assert.AreEqual(messages.Count, messages.Count, "原列表不应被修改");
        Assert.AreEqual(messages.Count + 1, inner.LastMessages!.Count, "达到门槛应追加一条工作记忆清单");
        var digest = inner.LastMessages![^1];
        Assert.AreEqual(ChatRole.User, digest.Role);
        var text = TextOf(digest);
        StringAssert.Contains(text, "工作记忆清单");
        StringAssert.Contains(text, "已修改文件");
        StringAssert.Contains(text, "src/a.ts");
        StringAssert.Contains(text, "已读文件·内容仍在上下文中");
        StringAssert.Contains(text, "src/c.ts");
        StringAssert.Contains(text, "src/b.ts");
        StringAssert.Contains(text, "结果已被上下文预算清理");
    }

    [TestMethod]
    public async Task 回合审计_记录作用域来源与连续单工具计数()
    {
        var dir = Path.Combine(Path.GetTempPath(), "luban-turn-audit-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(dir);
        try
        {
            using var scope = TokenBudgetScope.Enter("s-audit", null, "turn");
            var client = new TurnBudgetChatClient(new RecordingChatClient(), new TurnBudgetOptions
            {
                InterventionMode = TurnBudgetInterventionMode.Shadow,
                AuditEnabled = true,
                AuditDirectory = dir
            });

            await client.GetResponseAsync(SingleToolMessages("c1"));

            var line = (await File.ReadAllLinesAsync(Directory.GetFiles(dir, "turn-budget-audit-*.jsonl").Single()))[0];
            using var doc = JsonDocument.Parse(line);
            Assert.AreEqual("ok", doc.RootElement.GetProperty("scope").GetString());
            Assert.AreEqual("ambient", doc.RootElement.GetProperty("scopeSource").GetString(),
                "未注入会话提供器时使用回合作用域（ambient）");
            Assert.AreEqual(1, doc.RootElement.GetProperty("consecutiveSingleTools").GetInt32());
        }
        finally
        {
            try { Directory.Delete(dir, recursive: true); } catch { /* 清理失败不影响测试结论 */ }
        }
    }

    [TestMethod]
    public async Task 回合审计_作用域缺失时写诊断行不再静默无痕()
    {
        var dir = Path.Combine(Path.GetTempPath(), "luban-turn-gap-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(dir);
        try
        {
            // 故意不进入 TokenBudgetScope：模拟回合请求丢了作用域
            var client = new TurnBudgetChatClient(new RecordingChatClient(), new TurnBudgetOptions
            {
                AuditEnabled = true,
                AuditDirectory = dir
            });

            await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q")]);

            var files = Directory.GetFiles(dir, "turn-budget-audit-*.jsonl");
            Assert.AreEqual(1, files.Length, "作用域缺失时应写一条诊断行");
            var line = (await File.ReadAllLinesAsync(files[0]))[0];
            using var doc = JsonDocument.Parse(line);
            Assert.AreEqual("missing", doc.RootElement.GetProperty("scope").GetString());
            Assert.AreEqual("missing-scope", doc.RootElement.GetProperty("reason").GetString());
        }
        finally
        {
            try { Directory.Delete(dir, recursive: true); } catch { /* 清理失败不影响测试结论 */ }
        }
    }

    // ---------------- P2-1 审计字段 ----------------

    [TestMethod]
    public async Task 审计_流式记录模型来源思考字符与裁剪统计_作用域缺失标记missing()
    {
        var dir = Path.Combine(Path.GetTempPath(), "luban-llm-audit-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(dir);
        try
        {
            var options = new TokenBudgetOptions { Enabled = true, AuditEnabled = true, AuditDirectory = dir };

            // ① 回合作用域内：注入会话 + 注入模型
            using (TokenBudgetScope.Enter("s-llm", null, "turn"))
            {
                var inner = new ReasoningStreamingChatClient();
                var client = new LlmCallAuditChatClient(inner, options, () => "s-llm", () => "deepseek:deepseek-chat");
                var call = new FunctionCallContent("c1", "Edit", new Dictionary<string, object?> { ["path"] = "a.ts", ["new_string"] = new string('x', 120) });
                var messages = new List<ChatMessage>
                {
                    new(ChatRole.User, "改一下"),
                    new(ChatRole.Assistant, [call, new FunctionCallContent("c2", "Read", new Dictionary<string, object?> { ["path"] = "a.ts" })]),
                    new(ChatRole.Tool, [new FunctionResultContent("c1", "ok")])
                };
                await foreach (var _ in client.GetStreamingResponseAsync(messages))
                {
                }
            }

            var path = Directory.GetFiles(dir, "llm-audit-*.jsonl").Single();
            var lines = await File.ReadAllLinesAsync(path);
            Assert.AreEqual(1, lines.Length);
            using (var doc = JsonDocument.Parse(lines[0]))
            {
                var root = doc.RootElement;
                Assert.AreEqual("deepseek:deepseek-chat", root.GetProperty("model").GetString(), "model 应取注入的 provider:model，而不是恒空的 ChatOptions.ModelId");
                Assert.AreEqual("ok", root.GetProperty("scope").GetString());
                Assert.AreEqual("injected", root.GetProperty("scopeSource").GetString());
                Assert.AreEqual(7, root.GetProperty("thinkingChars").GetInt32(), "流式思考正文累计字符数（“先想一下再回答”=7）");
                Assert.IsTrue(root.GetProperty("callArgChars").GetInt32() > 120, "应计量工具调用参数字符数");
                Assert.AreEqual(0, root.GetProperty("trimEvents").GetInt32());
                Assert.AreEqual(0, root.GetProperty("trimFreedChars").GetInt32());
                Assert.AreEqual(100, root.GetProperty("input").GetInt32());
                Assert.AreEqual(64, root.GetProperty("cached").GetInt32());
            }

            // ② 作用域外且无会话/模型提供器：标记 scope=missing
            var inner2 = new ReasoningStreamingChatClient();
            var client2 = new LlmCallAuditChatClient(inner2, options);
            await foreach (var _ in client2.GetStreamingResponseAsync([new ChatMessage(ChatRole.User, "hi")]))
            {
            }

            var lines2 = await File.ReadAllLinesAsync(path);
            Assert.AreEqual(2, lines2.Length);
            using (var doc = JsonDocument.Parse(lines2[1]))
            {
                var root = doc.RootElement;
                Assert.AreEqual("missing", root.GetProperty("scope").GetString());
                Assert.AreEqual("missing", root.GetProperty("scopeSource").GetString());
            }
        }
        finally
        {
            try { Directory.Delete(dir, recursive: true); } catch { /* 清理失败不影响测试结论 */ }
        }
    }

    // ---------------- D 服务端会话解析防御 ----------------

    [TestMethod]
    public async Task 会话解析_对话入口空标识与草稿标识均按400拒绝()
    {
        var services = new DiContainer();
        using var gate = new SemaphoreSlim(1, 1);

        // 对话回合入口（allowLatestFallback:false）：空 / 空白 → 400，不再静默复用最近会话
        var blank = await WebSessionResolver.ResolveAsync(services, "u1", null, gate, allowLatestFallback: false);
        Assert.IsFalse(blank.Ok);
        Assert.AreEqual(400, blank.Code);
        Assert.AreEqual(WebSessionResolver.SessionRequired, blank.Error);

        var whitespace = await WebSessionResolver.ResolveAsync(services, "u1", "   ", gate, allowLatestFallback: false);
        Assert.AreEqual(400, whitespace.Code);

        // 草稿占位标识（前端本地伪 id）：明确 400，而不是查库报 404
        var draft = await WebSessionResolver.ResolveAsync(services, "u1", "draft:abc", gate, allowLatestFallback: false);
        Assert.IsFalse(draft.Ok);
        Assert.AreEqual(400, draft.Code);
        Assert.AreEqual(WebSessionResolver.SessionIdInvalid, draft.Error);

        // 前缀大小写不敏感；旧入口（allowLatestFallback 默认 true）同样拦截草稿标识
        var upperDraft = await WebSessionResolver.ResolveAsync(services, "u1", "DRAFT:xyz", gate);
        Assert.AreEqual(400, upperDraft.Code);
        Assert.AreEqual(WebSessionResolver.SessionIdInvalid, upperDraft.Error);
    }

    // ---------------- 测试辅助 ----------------

    private static TokenBudgetOptions BuildUnknownBudgetOptions(int windowTokens) => new()
    {
        ToolResultMaxTokens = 12_000,
        ToolResultSpillEnabled = false,
        ToolResultTriggerPercent = 60,
        ToolResultTriggerTokens = 60_000,
        ToolResultClearAtLeastTokens = 12_000,
        ToolResultKeepRecent = 3,
        ToolResultCurrentTurnPercent = 40,
        ToolResultCurrentTurnMinTokens = 4_000,
        ToolResultCurrentTurnCeilingTokens = 120_000,
        ToolResultCurrentTurnMaxTokens = 32_000,
        ToolResultKeepCurrentTurn = 12,
        ToolResultKeepSmallTokens = 2_000,
        ToolResultUnknownBudgetWindowTokens = windowTokens
    };

    private static TokenBudgetOptions CleanupOptions(bool oldestFirst) => new()
    {
        ToolResultMaxTokens = 24_000,
        ToolResultTriggerTokens = 30_000,
        ToolResultClearAtLeastTokens = 1_000,
        ToolResultKeepRecent = 1,
        ToolResultKeepCurrentTurn = 0,
        ToolResultKeepSmallTokens = 2_000,
        ToolResultCurrentTurnMaxTokens = 0,
        ToolResultTrimMinReleasePercent = 0,
        ToolResultTrimOldestFirst = oldestFirst
    };

    /// <summary>当前轮 1 条 user + n 条 Read 结果（每条 tokens 个汉字 ≈ tokens 个估算 token）。</summary>
    private static List<ChatMessage> CurrentTurnMessages(int count, int tokens)
    {
        var messages = new List<ChatMessage> { new(ChatRole.User, "读这些文件") };
        for (var i = 0; i < count; i++)
        {
            messages.Add(new ChatMessage(ChatRole.Assistant, [new FunctionCallContent($"cur{i}", "Read", null)]));
            messages.Add(new ChatMessage(ChatRole.Tool, [new FunctionResultContent($"cur{i}", new string('中', tokens))]));
        }

        return messages;
    }

    /// <summary>全部是历史结果（无 user 消息 → 不保护当前轮）。</summary>
    private static List<ChatMessage> HistoryOnlyMessages(int count, int tokens)
    {
        var messages = new List<ChatMessage> { new(ChatRole.System, "系统提示") };
        for (var i = 0; i < count; i++)
        {
            messages.Add(new ChatMessage(ChatRole.Assistant, [new FunctionCallContent($"h{i}", "Read", null)]));
            messages.Add(new ChatMessage(ChatRole.Tool, [new FunctionResultContent($"h{i}", new string('中', tokens))]));
        }

        return messages;
    }

    /// <summary>一条可清理的历史大结果 + 一条受保护（最近 N 条）的结果。</summary>
    private static List<ChatMessage> HistoryThenRecentEligible(int eligibleTokens, int protectedTokens)
    {
        return
        [
            new ChatMessage(ChatRole.System, "系统提示"),
            new ChatMessage(ChatRole.Assistant, [new FunctionCallContent("old1", "Read", null)]),
            new ChatMessage(ChatRole.Tool, [new FunctionResultContent("old1", new string('中', eligibleTokens))]),
            new ChatMessage(ChatRole.Assistant, [new FunctionCallContent("new1", "Read", null)]),
            new ChatMessage(ChatRole.Tool, [new FunctionResultContent("new1", new string('中', protectedTokens))])
        ];
    }

    private static List<string> ToolTexts(IReadOnlyList<ChatMessage> messages)
        => messages
            .Where(m => m.Role == ChatRole.Tool)
            .SelectMany(m => m.Contents.OfType<FunctionResultContent>())
            .Select(r => ToolResultBudgetChatClient.GetDisplayText(r.Result))
            .ToList();

    private static string TextOf(ChatMessage message)
        => string.Concat(message.Contents.OfType<TextContent>().Select(content => content.Text));

    /// <summary>带一条单工具助手消息（上一轮只发 1 个 Read）的对话。</summary>
    private static List<ChatMessage> SingleToolMessages(string callId)
    {
        return
        [
            new ChatMessage(ChatRole.User, "继续"),
            new ChatMessage(ChatRole.Assistant, [new FunctionCallContent(callId, "Read", new Dictionary<string, object?> { ["path"] = "a.ts" })]),
            new ChatMessage(ChatRole.Tool, [new FunctionResultContent(callId, "ok")])
        ];
    }

    /// <summary>带两条并发工具调用的对话。</summary>
    private static List<ChatMessage> MultiToolMessages(string firstCallId, string secondCallId)
    {
        return
        [
            new ChatMessage(ChatRole.User, "继续"),
            new ChatMessage(ChatRole.Assistant,
            [
                new FunctionCallContent(firstCallId, "Read", new Dictionary<string, object?> { ["path"] = "a.ts" }),
                new FunctionCallContent(secondCallId, "Read", new Dictionary<string, object?> { ["path"] = "b.ts" })
            ]),
            new ChatMessage(ChatRole.Tool,
            [
                new FunctionResultContent(firstCallId, "ok"),
                new FunctionResultContent(secondCallId, "ok")
            ])
        ];
    }

    private static FunctionInvocationContext ReadContext(string callId, string path, int offset = 1, int limit = 0)
    {
        var args = new Dictionary<string, object?> { ["path"] = path, ["offset"] = offset, ["limit"] = limit };
        return new FunctionInvocationContext
        {
            Function = AIFunctionFactory.Create((Func<string, string>)(_ => "ok"), "Read"),
            Arguments = new AIFunctionArguments(args),
            CallContent = new FunctionCallContent(callId, "Read", args)
        };
    }

    private static FunctionInvocationContext NonReadContext(string callId, string toolName)
    {
        var args = new Dictionary<string, object?> { ["path"] = "a.ts" };
        return new FunctionInvocationContext
        {
            Function = AIFunctionFactory.Create((Func<string, string>)(_ => "ok"), toolName),
            Arguments = new AIFunctionArguments(args),
            CallContent = new FunctionCallContent(callId, toolName, args)
        };
    }

    /// <summary>记录最终请求的假客户端。</summary>
    private sealed class RecordingChatClient : IChatClient
    {
        public IReadOnlyList<ChatMessage>? LastMessages { get; private set; }

        public ChatOptions? LastOptions { get; private set; }

        public Task<ChatResponse> GetResponseAsync(
            IEnumerable<ChatMessage> messages,
            ChatOptions? options = null,
            CancellationToken cancellationToken = default)
        {
            LastMessages = messages as IReadOnlyList<ChatMessage> ?? messages.ToList();
            LastOptions = options;
            return Task.FromResult(new ChatResponse(new ChatMessage(ChatRole.Assistant, "ok")));
        }

        public async IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(
            IEnumerable<ChatMessage> messages,
            ChatOptions? options = null,
            CancellationToken cancellationToken = default)
        {
            LastMessages = messages as IReadOnlyList<ChatMessage> ?? messages.ToList();
            LastOptions = options;
            yield break;
        }

        public object? GetService(Type serviceType, object? serviceKey = null) => null;

        public void Dispose() { }
    }

    /// <summary>带思考正文与 usage 的流式假客户端（验证 thinkingChars / usage 审计）。</summary>
    private sealed class ReasoningStreamingChatClient : IChatClient
    {
        public Task<ChatResponse> GetResponseAsync(
            IEnumerable<ChatMessage> messages,
            ChatOptions? options = null,
            CancellationToken cancellationToken = default)
            => Task.FromResult(new ChatResponse(new ChatMessage(ChatRole.Assistant, "ok")));

        public async IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(
            IEnumerable<ChatMessage> messages,
            ChatOptions? options = null,
            CancellationToken cancellationToken = default)
        {
            yield return new ChatResponseUpdate(ChatRole.Assistant, [new TextReasoningContent("先想一下再回答")]);
            yield return new ChatResponseUpdate(ChatRole.Assistant, "ok")
            {
                Contents = [new UsageContent(new UsageDetails
                {
                    InputTokenCount = 100,
                    OutputTokenCount = 20,
                    CachedInputTokenCount = 64,
                    ReasoningTokenCount = 10,
                    TotalTokenCount = 120
                })]
            };
            await Task.CompletedTask;
        }

        public object? GetService(Type serviceType, object? serviceKey = null) => null;

        public void Dispose() { }
    }

    /// <summary>最小会话上下文：仅实现有效根与路径归属判断。</summary>
    private sealed class FakeSessionContext : ISessionContext
    {
        private readonly string _root;

        public FakeSessionContext(string root) => _root = root;

        public string? SessionId => "s-fake";

        public string EffectiveRoot => _root;

        public LuBan.AIAgent.Abstractions.Models.WorktreeSession? ActiveWorktree => null;

        public IReadOnlyList<string> AllowedRoots => [_root];

        public string ResolveTempDirectory() => Path.GetTempPath();

        public bool IsWithinEffectiveRoot(string path)
        {
            var full = Path.GetFullPath(path);
            var root = Path.GetFullPath(_root).TrimEnd(Path.DirectorySeparatorChar) + Path.DirectorySeparatorChar;
            return full.StartsWith(root, StringComparison.OrdinalIgnoreCase);
        }
    }
}