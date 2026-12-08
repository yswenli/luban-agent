/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： TokenBudgetUnitTest
*描述：token 预算相关单元测试：召回重排、工具结果截断/清理、工具预设、审计落盘。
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
            ToolResultMaxChars = 24_000,
            ToolResultTriggerChars = 30_000,
            ToolResultClearAtLeastChars = 12_000,
            ToolResultKeepRecent = 3,
            ToolResultKeepSmallChars = 2_000
        };
        var inner = new CapturingChatClient();
        var client = new ToolResultBudgetChatClient(inner, options);

        var messages = new List<ChatMessage>();
        for (var i = 0; i < 10; i++)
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
    public async Task 工具结果预算_单条超限头尾保留且带截断提示()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxChars = 24_000,
            ToolResultHeadChars = 12_000,
            ToolResultTailChars = 2_000,
            ToolResultTriggerChars = 60_000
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
    public async Task 工具结果预算_低于阈值不改变引用()
    {
        var options = new TokenBudgetOptions
        {
            ToolResultMaxChars = 24_000,
            ToolResultTriggerChars = 60_000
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

    // ---------------- 工具预设 ----------------

    [TestMethod]
    public void 工具预设_full与空值表示全部()
    {
        Assert.IsNull(ToolPresets.Resolve(null));
        Assert.IsNull(ToolPresets.Resolve(""));
        Assert.IsNull(ToolPresets.Resolve("full"));
    }

    [TestMethod]
    public void 工具预设_office去掉Git且未知值回退balanced()
    {
        var office = ToolPresets.Resolve("office")!;
        CollectionAssert.DoesNotContain(office, "git");
        CollectionAssert.Contains(office, "filesystem");

        var unknown = ToolPresets.Resolve("no-such-preset")!;
        CollectionAssert.Contains(unknown, "filesystem");
        CollectionAssert.DoesNotContain(unknown, "mcpmanage");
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

            await client.GetResponseAsync([new ChatMessage(ChatRole.User, "敏感正文不要落盘")]);

            var file = Directory.GetFiles(dir, "llm-audit-*.jsonl").Single();
            var line = File.ReadAllText(file);
            StringAssert.Contains(line, "\"cached\":80");
            StringAssert.Contains(line, "\"session\":\"s-test\"");
            Assert.IsFalse(line.Contains("敏感正文"), "审计只记元数据，不记正文");
        }
        finally
        {
            if (Directory.Exists(dir)) Directory.Delete(dir, recursive: true);
        }
    }

    /// <summary>记录最终请求的假客户端。</summary>
    private sealed class CapturingChatClient : IChatClient
    {
        public IReadOnlyList<ChatMessage>? LastMessages { get; private set; }

        public UsageDetails? Usage { get; init; }

        public Task<ChatResponse> GetResponseAsync(
            IEnumerable<ChatMessage> messages,
            ChatOptions? options = null,
            CancellationToken cancellationToken = default)
        {
            LastMessages = messages.ToList();
            var response = new ChatResponse(new ChatMessage(ChatRole.Assistant, "ok"));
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
}