/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：TurnBudgetGuardUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/19
*描述：方案二回合预算守卫（影子骨架）单元测试：阈值 OR 判定、影子透传、回合内工具计数、
*      跨轮历史排除、辅助用途不计数、回合作用域重置、总开关。全部使用 fake IChatClient，不发真实请求。
*
*****************************************************************************/

using LubanAgentCore.Configuration;
using LubanAgentCore.Infrastructure;
using Microsoft.Extensions.AI;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace LubanAgent.Tests;

[TestClass]
public class TurnBudgetGuardUnitTest
{
    [TestMethod]
    public void 阈值判定_默认初值_OR规则与软硬边界()
    {
        var o = new TurnBudgetOptions(); // 软 10/15，硬 16/24

        Assert.AreEqual(TurnBudgetLevel.None,
            TurnBudgetPolicy.Evaluate(new TurnBudgetState { Requests = 9, ToolCalls = 14 }, o));

        // 请求数达软阈值（工具未达）
        Assert.AreEqual(TurnBudgetLevel.Soft,
            TurnBudgetPolicy.Evaluate(new TurnBudgetState { Requests = 10, ToolCalls = 0 }, o));

        // 工具数达软阈值（请求未达）
        Assert.AreEqual(TurnBudgetLevel.Soft,
            TurnBudgetPolicy.Evaluate(new TurnBudgetState { Requests = 0, ToolCalls = 15 }, o));

        // 软区间上沿：15 请求 / 23 工具仍为 Soft
        Assert.AreEqual(TurnBudgetLevel.Soft,
            TurnBudgetPolicy.Evaluate(new TurnBudgetState { Requests = 15, ToolCalls = 23 }, o));

        // 任一达硬阈值即 Hard（OR）
        Assert.AreEqual(TurnBudgetLevel.Hard,
            TurnBudgetPolicy.Evaluate(new TurnBudgetState { Requests = 16, ToolCalls = 0 }, o));
        Assert.AreEqual(TurnBudgetLevel.Hard,
            TurnBudgetPolicy.Evaluate(new TurnBudgetState { Requests = 0, ToolCalls = 24 }, o));
        Assert.AreEqual(TurnBudgetLevel.Hard,
            TurnBudgetPolicy.Evaluate(new TurnBudgetState { Requests = 10, ToolCalls = 24 }, o));

        // 总开关关闭：即使超阈值也不判定
        var disabled = new TurnBudgetOptions { Enabled = false };
        Assert.AreEqual(TurnBudgetLevel.None,
            TurnBudgetPolicy.Evaluate(new TurnBudgetState { Requests = 99, ToolCalls = 99 }, disabled));
    }

    [TestMethod]
    public async Task 影子模式_透传同一消息引用_累计请求与本回合工具()
    {
        using var scope = TokenBudgetScope.Enter("s1", null, "turn");
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions { ShadowMode = true });

        var messages = new List<ChatMessage>
        {
            new(ChatRole.User, "问一个问题"),
            new(ChatRole.Assistant, [new FunctionCallContent("c1", "Read", null)])
        };

        await client.GetResponseAsync(messages);

        // 影子模式绝不改写请求：内层收到同一引用
        Assert.AreSame(messages, inner.LastMessages);
        Assert.IsNotNull(TokenBudgetScope.TurnBudget);
        Assert.AreEqual(1, TokenBudgetScope.TurnBudget!.Requests);
        Assert.AreEqual(1, TokenBudgetScope.TurnBudget.ToolCalls);
    }

    [TestMethod]
    public async Task 工具计数_只算最后一条user之后_跨轮历史不计()
    {
        using var scope = TokenBudgetScope.Enter("s1", null, "turn");
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions());

        var messages = new List<ChatMessage>
        {
            new(ChatRole.User, "上一轮问题"),
            new(ChatRole.Assistant, [new FunctionCallContent("old1", "Grep", null)]),
            new(ChatRole.Tool, [new FunctionResultContent("old1", "result")]),
            new(ChatRole.User, "本轮问题"),
            new(ChatRole.Assistant, [new FunctionCallContent("new1", "Read", null)])
        };

        await client.GetResponseAsync(messages);

        Assert.AreEqual(1, TokenBudgetScope.TurnBudget!.Requests);
        Assert.AreEqual(1, TokenBudgetScope.TurnBudget.ToolCalls,
            "最后一条 user 之前的上一轮工具调用不应计入本回合");
    }

    [TestMethod]
    public async Task 非turn用途_不计数但正常透传()
    {
        using var scope = TokenBudgetScope.Enter("s1", null, "compaction");
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions());

        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "压缩摘要")]);

        Assert.IsNotNull(inner.LastMessages);
        Assert.AreEqual(0, TokenBudgetScope.TurnBudget!.Requests, "compaction 辅助调用不占用 turn 预算");
        Assert.AreEqual(0, TokenBudgetScope.TurnBudget.ToolCalls);
    }

    [TestMethod]
    public async Task 回合作用域重置_新scope计数从零开始()
    {
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions());

        using (var first = TokenBudgetScope.Enter("s1", null, "turn"))
        {
            await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q1")]);
            await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q2")]);
            Assert.AreEqual(2, TokenBudgetScope.TurnBudget!.Requests);
        }

        using (var second = TokenBudgetScope.Enter("s1", null, "turn"))
        {
            await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q3")]);
            Assert.AreEqual(1, TokenBudgetScope.TurnBudget!.Requests, "新回合作用域应从零计数，不跨回合累积");
        }
    }

    [TestMethod]
    public async Task 总开关关闭_完全透传且不计数()
    {
        using var scope = TokenBudgetScope.Enter("s1", null, "turn");
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions { Enabled = false });

        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q")]);

        Assert.IsNotNull(inner.LastMessages);
        Assert.AreEqual(0, TokenBudgetScope.TurnBudget!.Requests);
    }

    [TestMethod]
    public async Task Pipeline挂载_启用TurnBudget_最外层为守卫且在turn作用域计数()
    {
        var inner = new StubChatClient();
        var budget = new TokenBudgetOptions
        {
            Enabled = true,
            AuditEnabled = false,
            ToolResultBudgetEnabled = false,
            RecallRelocationEnabled = false
        };
        var turn = new TurnBudgetOptions { Enabled = true };

        var client = TokenBudgetPipeline.Wrap(inner, budget, turnBudget: turn);

        // 关闭其余装饰器后，最外层应正好是回合预算守卫。
        Assert.IsInstanceOfType(client, typeof(TurnBudgetChatClient));

        using var scope = TokenBudgetScope.Enter("s1", null, "turn");
        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q")]);
        Assert.AreEqual(1, TokenBudgetScope.TurnBudget!.Requests);
    }

    [TestMethod]
    public void Pipeline挂载_TokenBudget总开关关闭_即使传TurnBudget也原样返回()
    {
        var inner = new StubChatClient();
        var budget = new TokenBudgetOptions { Enabled = false };
        var turn = new TurnBudgetOptions { Enabled = true };

        var client = TokenBudgetPipeline.Wrap(inner, budget, turnBudget: turn);

        // TokenBudget 总开关关闭时整条管道不包装，TurnBudget 作为子能力一并短路。
        Assert.AreSame(inner, client);
    }

    [TestMethod]
    public async Task 审计目录_绝对路径_写入指定目录且含会话与计数()
    {
        var dir = Path.Combine(Path.GetTempPath(), "turn-budget-test-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(dir);
        try
        {
            using var scope = TokenBudgetScope.Enter("s1", null, "turn");
            var inner = new StubChatClient();
            var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
            {
                AuditEnabled = true,
                AuditDirectory = dir
            });

            await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q")]);

            var files = Directory.GetFiles(dir, "turn-budget-audit-*.jsonl");
            Assert.AreEqual(1, files.Length, "绝对 AuditDirectory 应直接落盘到该目录（WebHost 覆盖为数据根绝对路径的场景）");
            var line = await File.ReadAllTextAsync(files[0]);
            StringAssert.Contains(line, "\"session\":\"s1\"");
            StringAssert.Contains(line, "\"requests\":1");
            StringAssert.Contains(line, "\"shadow\":true");
            StringAssert.Contains(line, "\"intervened\":false");
            StringAssert.Contains(line, "\"interventionType\":\"none\"");
        }
        finally
        {
            try { Directory.Delete(dir, recursive: true); } catch { /* 临时目录清理失败不影响测试结论 */ }
        }
    }

    [TestMethod]
    public async Task Soft模式_达阈值_追加提醒且原消息列表不被修改()
    {
        using var scope = TokenBudgetScope.Enter("s1", null, "turn");
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Soft,
            SoftRequests = 2,
            AuditEnabled = false
        });

        var messages = new List<ChatMessage> { new(ChatRole.User, "问一个问题") };

        // 第 1 次：Requests=1 未达软阈值，原样透传同一引用。
        await client.GetResponseAsync(messages);
        Assert.AreSame(messages, inner.LastMessages);

        // 第 2 次：Requests=2 触软，新建列表追加提醒；原列表仍只有 1 条且未被改写。
        await client.GetResponseAsync(messages);
        Assert.AreEqual(1, messages.Count, "原消息列表不得被追加/修改");
        Assert.AreEqual(1, messages[0].Contents.Count);
        Assert.IsNotNull(inner.LastMessages);
        Assert.AreEqual(2, inner.LastMessages.Count);
        Assert.AreEqual(ChatRole.User, inner.LastMessages[1].Role);
        StringAssert.Contains(GetText(inner.LastMessages[1]), "回合预算提醒");
        Assert.AreEqual(TurnBudgetLevel.Soft, TokenBudgetScope.TurnBudget!.InjectedLevel);
    }

    [TestMethod]
    public async Task Soft模式_同级别每回合仅注入一次_后续请求不重复追加()
    {
        using var scope = TokenBudgetScope.Enter("s1", null, "turn");
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Soft,
            SoftRequests = 1,
            AuditEnabled = false
        });

        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q1")]);
        Assert.AreEqual(2, inner.LastMessages!.Count, "首次触软应追加提醒");

        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q2")]);
        Assert.AreEqual(1, inner.LastMessages!.Count, "同级别已注入，第二次不应重复追加");

        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q3")]);
        Assert.AreEqual(1, inner.LastMessages!.Count, "同级别已注入，第三次不应重复追加");
    }

    [TestMethod]
    public async Task Shadow模式_即使超阈值也不注入且透传原引用()
    {
        using var scope = TokenBudgetScope.Enter("s1", null, "turn");
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Shadow,
            SoftRequests = 1,
            HardRequests = 1,
            AuditEnabled = false
        });

        var messages = new List<ChatMessage> { new(ChatRole.User, "q") };
        await client.GetResponseAsync(messages);
        Assert.AreSame(messages, inner.LastMessages);
        Assert.AreEqual(TurnBudgetLevel.None, TokenBudgetScope.TurnBudget!.InjectedLevel);
    }

    [TestMethod]
    public async Task Hard模式_达硬阈值_注入最终提醒且ChatOptions原样传递不裁剪()
    {
        using var scope = TokenBudgetScope.Enter("s1", null, "turn");
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Hard,
            HardRequests = 1,
            AuditEnabled = false
        });

        var chatOptions = new ChatOptions();
        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q")], chatOptions);

        Assert.IsNotNull(inner.LastMessages);
        Assert.AreEqual(2, inner.LastMessages.Count);
        StringAssert.Contains(GetText(inner.LastMessages[1]), "不要再调用工具");
        Assert.AreSame(chatOptions, inner.LastOptions, "首期 Hard 不裁剪 tools，ChatOptions 必须原样透传");
        Assert.AreEqual(TurnBudgetLevel.Hard, TokenBudgetScope.TurnBudget!.InjectedLevel);
    }

    [TestMethod]
    public async Task Hard模式_软提醒后升级硬提醒_分别注入且软阶段不重复()
    {
        using var scope = TokenBudgetScope.Enter("s1", null, "turn");
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Hard,
            SoftRequests = 1,
            HardRequests = 3,
            AuditEnabled = false
        });

        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q1")]);
        Assert.AreEqual(2, inner.LastMessages!.Count, "第1次 Requests=1 达软阈值，注入软提醒");
        StringAssert.Contains(GetText(inner.LastMessages[1]), "收敛");

        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q2")]);
        Assert.AreEqual(1, inner.LastMessages!.Count, "第2次仍 Soft 且已注入，不重复");

        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q3")]);
        Assert.AreEqual(2, inner.LastMessages!.Count, "第3次 Requests=3 达硬阈值，升级注入硬提醒");
        StringAssert.Contains(GetText(inner.LastMessages[1]), "不要再调用工具");
        Assert.AreEqual(TurnBudgetLevel.Hard, TokenBudgetScope.TurnBudget!.InjectedLevel);
    }

    [TestMethod]
    public async Task 非turn用途_Soft模式也不注入()
    {
        using var scope = TokenBudgetScope.Enter("s1", null, "compaction");
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Soft,
            SoftRequests = 1,
            AuditEnabled = false
        });

        var messages = new List<ChatMessage> { new(ChatRole.User, "压缩摘要") };
        await client.GetResponseAsync(messages);
        Assert.AreSame(messages, inner.LastMessages);
        Assert.AreEqual(0, TokenBudgetScope.TurnBudget!.Requests);
        Assert.AreEqual(TurnBudgetLevel.None, TokenBudgetScope.TurnBudget.InjectedLevel);
    }

    [TestMethod]
    public void 干预模式_EffectiveMode_显式优先且兼容旧ShadowMode()
    {
        Assert.AreEqual(TurnBudgetInterventionMode.Shadow, new TurnBudgetOptions().EffectiveMode);
        Assert.AreEqual(TurnBudgetInterventionMode.Soft,
            new TurnBudgetOptions { ShadowMode = false }.EffectiveMode);
        Assert.AreEqual(TurnBudgetInterventionMode.Hard,
            new TurnBudgetOptions { InterventionMode = TurnBudgetInterventionMode.Hard, ShadowMode = true }.EffectiveMode);
        Assert.AreEqual(TurnBudgetInterventionMode.Soft,
            new TurnBudgetOptions { InterventionMode = TurnBudgetInterventionMode.Soft }.EffectiveMode);
    }

    [TestMethod]
    public async Task Hard裁剪_开关开ReadOnly_仅保留白名单且原Options不被修改()
    {
        using var scope = TokenBudgetScope.Enter("s1", null, "turn");
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Hard,
            HardRequests = 1,
            HardToolClipEnabled = true,
            HardToolClipMode = TurnBudgetClipMode.ReadOnly,
            HardReadOnlyTools = ["Read", "Grep"],
            AuditEnabled = false
        });

        var original = new ChatOptions { Tools = BuildTools("Read", "Grep", "Write", "Shell") };
        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q")], original);

        Assert.IsNotNull(inner.LastOptions);
        Assert.AreNotSame(original, inner.LastOptions, "裁剪必须走 Clone 副本，不得改调用方原对象");
        Assert.AreEqual(4, original.Tools!.Count, "原 ChatOptions.Tools 集合不得被修改");
        Assert.AreEqual(2, inner.LastOptions!.Tools!.Count);
        var keptNames = inner.LastOptions.Tools.Select(t => t.Name).ToList();
        CollectionAssert.AreEquivalent(new[] { "Read", "Grep" }, keptNames);
        Assert.AreEqual(ChatToolMode.Auto, inner.LastOptions.ToolMode);
        Assert.IsNull(original.ToolMode, "原 options 的 ToolMode 不应被写入");
    }

    [TestMethod]
    public async Task Hard裁剪_Empty模式_工具清空且ToolMode为None()
    {
        using var scope = TokenBudgetScope.Enter("s1", null, "turn");
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Hard,
            HardRequests = 1,
            HardToolClipEnabled = true,
            HardToolClipMode = TurnBudgetClipMode.Empty,
            AuditEnabled = false
        });

        var original = new ChatOptions { Tools = BuildTools("Read", "Write") };
        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q")], original);

        Assert.AreNotSame(original, inner.LastOptions);
        Assert.AreEqual(0, inner.LastOptions!.Tools!.Count);
        Assert.AreEqual(ChatToolMode.None, inner.LastOptions.ToolMode);
        Assert.AreEqual(2, original.Tools!.Count, "原集合不得被修改");
    }

    [TestMethod]
    public async Task Soft模式_裁剪开关开也不裁剪_Options原样透传()
    {
        using var scope = TokenBudgetScope.Enter("s1", null, "turn");
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Soft,
            SoftRequests = 1,
            HardToolClipEnabled = true,
            HardToolClipMode = TurnBudgetClipMode.ReadOnly,
            HardReadOnlyTools = ["Read"],
            AuditEnabled = false
        });

        var original = new ChatOptions { Tools = BuildTools("Read", "Write") };
        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q")], original);

        Assert.AreSame(original, inner.LastOptions, "Soft 模式永不裁剪");
        Assert.AreEqual(2, original.Tools!.Count);
    }

    [TestMethod]
    public async Task Shadow模式_裁剪开关开也不裁剪_Options原样透传()
    {
        using var scope = TokenBudgetScope.Enter("s1", null, "turn");
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Shadow,
            HardRequests = 1,
            HardToolClipEnabled = true,
            HardToolClipMode = TurnBudgetClipMode.Empty,
            AuditEnabled = false
        });

        var original = new ChatOptions { Tools = BuildTools("Read", "Write") };
        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q")], original);

        Assert.AreSame(original, inner.LastOptions, "Shadow 模式永不裁剪");
        Assert.AreEqual(2, original.Tools!.Count);
    }

    [TestMethod]
    public async Task Hard裁剪_自定义白名单_仅保留配置命中项()
    {
        using var scope = TokenBudgetScope.Enter("s1", null, "turn");
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Hard,
            HardRequests = 1,
            HardToolClipEnabled = true,
            HardToolClipMode = TurnBudgetClipMode.ReadOnly,
            HardReadOnlyTools = ["MyRead"],
            AuditEnabled = false
        });

        var original = new ChatOptions { Tools = BuildTools("Read", "MyRead", "Write") };
        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q")], original);

        Assert.AreEqual(1, inner.LastOptions!.Tools!.Count);
        Assert.AreEqual("MyRead", inner.LastOptions.Tools[0].Name);
        Assert.AreEqual(ChatToolMode.Auto, inner.LastOptions.ToolMode);
    }

    [TestMethod]
    public async Task Hard裁剪_ReadOnly空白名单_回退内置保守候选()
    {
        using var scope = TokenBudgetScope.Enter("s1", null, "turn");
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Hard,
            HardRequests = 1,
            HardToolClipEnabled = true,
            HardToolClipMode = TurnBudgetClipMode.ReadOnly,
            // HardReadOnlyTools 保持默认空数组，验证回退 DefaultHardReadOnlyTools（Read/Grep/Glob/LS）
            AuditEnabled = false
        });

        var original = new ChatOptions { Tools = BuildTools("Read", "Glob", "Write", "Shell") };
        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q")], original);

        var keptNames = inner.LastOptions!.Tools!.Select(t => t.Name).ToList();
        CollectionAssert.AreEquivalent(new[] { "Read", "Glob" }, keptNames);
        Assert.AreEqual(ChatToolMode.Auto, inner.LastOptions.ToolMode);
    }

    [TestMethod]
    public async Task Hard裁剪_审计记录_含clipMode与kept_dropped()
    {
        var dir = Path.Combine(Path.GetTempPath(), "turn-budget-clip-test-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(dir);
        try
        {
            using var scope = TokenBudgetScope.Enter("s1", null, "turn");
            var inner = new StubChatClient();
            var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
            {
                InterventionMode = TurnBudgetInterventionMode.Hard,
                HardRequests = 1,
                HardToolClipEnabled = true,
                HardToolClipMode = TurnBudgetClipMode.ReadOnly,
                HardReadOnlyTools = ["Read"],
                AuditEnabled = true,
                AuditDirectory = dir
            });

            var original = new ChatOptions { Tools = BuildTools("Read", "Write", "Shell") };
            await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q")], original);

            var files = Directory.GetFiles(dir, "turn-budget-audit-*.jsonl");
            Assert.AreEqual(1, files.Length);
            var line = await File.ReadAllTextAsync(files[0]);
            StringAssert.Contains(line, "\"toolsClipped\":true");
            StringAssert.Contains(line, "\"clipMode\":\"readonly\"");
            StringAssert.Contains(line, "\"toolsKept\":1");
            StringAssert.Contains(line, "\"toolsDropped\":2");
        }
        finally
        {
            try { Directory.Delete(dir, recursive: true); } catch { /* 临时目录清理失败不影响测试结论 */ }
        }
    }

    [TestMethod]
    public async Task Hard裁剪_流式路径_同样裁剪Options()
    {
        using var scope = TokenBudgetScope.Enter("s1", null, "turn");
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Hard,
            HardRequests = 1,
            HardToolClipEnabled = true,
            HardToolClipMode = TurnBudgetClipMode.ReadOnly,
            HardReadOnlyTools = ["Read"],
            AuditEnabled = false
        });

        var original = new ChatOptions { Tools = BuildTools("Read", "Write") };
        await foreach (var _ in client.GetStreamingResponseAsync([new ChatMessage(ChatRole.User, "q")], original))
        {
            // 空流：仅触发守卫流式路径与 options 裁剪
        }

        Assert.IsNotNull(inner.LastOptions);
        Assert.AreNotSame(original, inner.LastOptions);
        Assert.AreEqual(1, inner.LastOptions!.Tools!.Count);
        Assert.AreEqual(ChatToolMode.Auto, inner.LastOptions.ToolMode);
    }

    [TestMethod]
    public async Task Hard模式_裁剪开关默认关_带Tools也原样透传()
    {
        using var scope = TokenBudgetScope.Enter("s1", null, "turn");
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Hard,
            HardRequests = 1,
            AuditEnabled = false
            // 不显式设置 HardToolClipEnabled，验证默认 false：即使 Hard 且带 Tools 也不裁剪
        });

        var original = new ChatOptions { Tools = BuildTools("Read", "Write") };
        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q")], original);

        Assert.AreSame(original, inner.LastOptions, "默认关闭时必须零行为变化，Options 原样透传");
        Assert.AreEqual(2, original.Tools!.Count);
    }

    [TestMethod]
    public void 作用域身份_写入UserIdWorkspaceId_内层释放恢复外层()
    {
        Assert.IsNull(TokenBudgetScope.UserId);
        Assert.IsNull(TokenBudgetScope.WorkspaceId);

        using var outer = TokenBudgetScope.Enter("s1", purpose: "turn", userId: "u1", workspaceId: "w1");
        Assert.AreEqual("u1", TokenBudgetScope.UserId);
        Assert.AreEqual("w1", TokenBudgetScope.WorkspaceId);

        using (var inner = TokenBudgetScope.Enter("s1", purpose: "turn", userId: "u2", workspaceId: "w2"))
        {
            Assert.AreEqual("u2", TokenBudgetScope.UserId);
            Assert.AreEqual("w2", TokenBudgetScope.WorkspaceId);
        }

        Assert.AreEqual("u1", TokenBudgetScope.UserId, "内层 Dispose 后应恢复外层用户身份");
        Assert.AreEqual("w1", TokenBudgetScope.WorkspaceId);
    }

    [TestMethod]
    public async Task 白名单_Whitelist未命中_即使全局Hard也强制Shadow不干预不裁剪()
    {
        using var scope = TokenBudgetScope.Enter("s1", purpose: "turn"); // 无 userId/workspaceId
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Hard,
            HardRequests = 1,
            HardToolClipEnabled = true,
            HardToolClipMode = TurnBudgetClipMode.ReadOnly,
            HardReadOnlyTools = ["Read"],
            RolloutMode = TurnBudgetRolloutMode.Whitelist,
            AllowedSessionIds = ["other-session"],
            AllowedUserIds = ["u9"],
            AllowedWorkspaceIds = ["w9"],
            AuditEnabled = false
        });

        var original = new ChatOptions { Tools = BuildTools("Read", "Write") };
        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q")], original);

        Assert.AreSame(original, inner.LastOptions, "未命中白名单强制 Shadow，不得裁剪 tools");
        Assert.AreEqual(1, inner.LastMessages!.Count, "Shadow 不追加收敛提醒");
    }

    [TestMethod]
    public async Task 白名单_命中Session_放行Hard并执行裁剪()
    {
        using var scope = TokenBudgetScope.Enter("s1", purpose: "turn", userId: "u1", workspaceId: "w1");
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Hard,
            HardRequests = 1,
            HardToolClipEnabled = true,
            HardToolClipMode = TurnBudgetClipMode.ReadOnly,
            HardReadOnlyTools = ["Read"],
            RolloutMode = TurnBudgetRolloutMode.Whitelist,
            AllowedSessionIds = ["s1"],
            AuditEnabled = false
        });

        var original = new ChatOptions { Tools = BuildTools("Read", "Write") };
        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q")], original);

        Assert.AreEqual(2, inner.LastMessages!.Count, "命中 session 放行 Hard，应注入硬提醒");
        Assert.AreEqual(1, inner.LastOptions!.Tools!.Count, "命中后应执行只读裁剪");
    }

    [TestMethod]
    public async Task 白名单_命中User_放行Hard并执行裁剪()
    {
        using var scope = TokenBudgetScope.Enter("s1", purpose: "turn", userId: "u1", workspaceId: "w1");
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Hard,
            HardRequests = 1,
            HardToolClipEnabled = true,
            HardToolClipMode = TurnBudgetClipMode.ReadOnly,
            HardReadOnlyTools = ["Read"],
            RolloutMode = TurnBudgetRolloutMode.Whitelist,
            AllowedUserIds = ["u1"],
            AuditEnabled = false
        });

        var original = new ChatOptions { Tools = BuildTools("Read", "Write") };
        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q")], original);

        Assert.AreEqual(1, inner.LastOptions!.Tools!.Count, "命中 user 应放行 Hard 并裁剪");
    }

    [TestMethod]
    public async Task 白名单_命中Workspace_放行Hard并执行裁剪()
    {
        using var scope = TokenBudgetScope.Enter("s1", purpose: "turn", userId: "u1", workspaceId: "w1");
        var inner = new StubChatClient();
        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Hard,
            HardRequests = 1,
            HardToolClipEnabled = true,
            HardToolClipMode = TurnBudgetClipMode.ReadOnly,
            HardReadOnlyTools = ["Read"],
            RolloutMode = TurnBudgetRolloutMode.Whitelist,
            AllowedWorkspaceIds = ["w1"],
            AuditEnabled = false
        });

        var original = new ChatOptions { Tools = BuildTools("Read", "Write") };
        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q")], original);

        Assert.AreEqual(1, inner.LastOptions!.Tools!.Count, "命中 workspace 应放行 Hard 并裁剪");
    }

    [TestMethod]
    public async Task 提额_ExtendThreshold_硬收敛点grant放宽后不注入不裁剪并写审计()
    {
        var dir = Path.Combine(Path.GetTempPath(), "turn-budget-b2-extend-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(dir);
        try
        {
            using var scope = TokenBudgetScope.Enter("s1", purpose: "turn");
            var inner = new StubChatClient();
            var registry = new TurnBudgetOverrideRegistry(new TurnBudgetOptions
            {
                OverrideExtraRequests = 8,
                OverrideExtraToolCalls = 12,
                OverrideMaxPerTurn = 1
            });
            registry.Grant("s1", 8, 12, "user");

            var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
            {
                InterventionMode = TurnBudgetInterventionMode.Hard,
                HardRequests = 1,
                SoftRequests = 1,
                HardToolClipEnabled = true,
                HardToolClipMode = TurnBudgetClipMode.ReadOnly,
                HardReadOnlyTools = ["Read"],
                OverrideMode = TurnBudgetOverrideMode.ExtendThreshold,
                AuditEnabled = true,
                AuditDirectory = dir
            }, overrideRegistry: registry);

            var original = new ChatOptions { Tools = BuildTools("Read", "Write") };
            await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q")], original);

            // Requests=1 原始判定触 Hard；grant +8 后硬/软阈值均为 9，1<9 → 降为 None，不注入、不裁剪。
            Assert.AreEqual(1, inner.LastMessages!.Count, "提额放宽后本 turn 不再触 Hard，不应追加提醒");
            Assert.AreSame(original, inner.LastOptions, "未触 Hard 不应裁剪 tools");

            var files = Directory.GetFiles(dir, "turn-budget-audit-*.jsonl");
            Assert.AreEqual(1, files.Length);
            var line = await File.ReadAllTextAsync(files[0]);
            StringAssert.Contains(line, "\"rolloutHit\":\"global\"");
            StringAssert.Contains(line, "\"overrideGranted\":true");
            StringAssert.Contains(line, "\"overrideMode\":\"extendthreshold\"");
            StringAssert.Contains(line, "\"overrideExtra\":\"+8/+12\"");
        }
        finally
        {
            try { Directory.Delete(dir, recursive: true); } catch { /* 临时目录清理失败不影响结论 */ }
        }
    }

    [TestMethod]
    public async Task 提额_SkipClip_Hard裁剪命中grant时跳过裁剪但仍注入提醒并计数()
    {
        using var scope = TokenBudgetScope.Enter("s1", purpose: "turn");
        var inner = new StubChatClient();
        var registry = new TurnBudgetOverrideRegistry(new TurnBudgetOptions
        {
            OverrideMode = TurnBudgetOverrideMode.SkipClip,
            OverrideMaxPerTurn = 1
        });
        var grant = registry.Grant("s1", 8, 12, "user");

        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Hard,
            HardRequests = 1,
            HardToolClipEnabled = true,
            HardToolClipMode = TurnBudgetClipMode.ReadOnly,
            HardReadOnlyTools = ["Read"],
            OverrideMode = TurnBudgetOverrideMode.SkipClip,
            AuditEnabled = false
        }, overrideRegistry: registry);

        var original = new ChatOptions { Tools = BuildTools("Read", "Write") };
        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q")], original);

        Assert.AreSame(original, inner.LastOptions, "SkipClip 提额命中时本次不得裁剪 tools");
        Assert.AreEqual(2, inner.LastMessages!.Count, "SkipClip 只跳过工具裁剪，Hard 收敛提醒仍应注入");
        Assert.AreEqual(1, grant!.UsedCount, "grant 被守卫实际应用一次");
    }

    [TestMethod]
    public async Task 提额_过期grant_不生效仍按Hard正常裁剪()
    {
        var now = new DateTimeOffset(2026, 12, 19, 10, 0, 0, TimeSpan.Zero);
        using var scope = TokenBudgetScope.Enter("s1", purpose: "turn");
        var inner = new StubChatClient();
        var registry = new TurnBudgetOverrideRegistry(
            new TurnBudgetOptions { OverrideTtlMinutes = 30 }, () => now);
        registry.Grant("s1", 8, 12, "user");
        now = now.AddMinutes(31); // grant 已过期

        var client = new TurnBudgetChatClient(inner, new TurnBudgetOptions
        {
            InterventionMode = TurnBudgetInterventionMode.Hard,
            HardRequests = 1,
            HardToolClipEnabled = true,
            HardToolClipMode = TurnBudgetClipMode.ReadOnly,
            HardReadOnlyTools = ["Read"],
            OverrideMode = TurnBudgetOverrideMode.ExtendThreshold,
            AuditEnabled = false
        }, overrideRegistry: registry);

        var original = new ChatOptions { Tools = BuildTools("Read", "Write") };
        await client.GetResponseAsync([new ChatMessage(ChatRole.User, "q")], original);

        Assert.AreEqual(1, inner.LastOptions!.Tools!.Count, "过期 grant 不可用，仍应执行 Hard 只读裁剪");
    }

    private static List<AITool> BuildTools(params string[] names)
        => names
            .Select(name => AIFunctionFactory.Create((Func<string>)(() => "ok"), name))
            .Cast<AITool>()
            .ToList();

    private static string GetText(ChatMessage message)
        => string.Concat(message.Contents.OfType<TextContent>().Select(content => content.Text));

    /// <summary>记录最终请求消息与选项的假客户端；直接保存引用，便于断言影子模式未改写、options 未裁剪。</summary>
    private sealed class StubChatClient : IChatClient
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
}
