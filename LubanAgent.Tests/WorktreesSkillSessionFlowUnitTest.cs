/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： WorktreesSkillSessionFlowUnitTest
*描述：端到端验证 @using-git-worktrees 会话流程：
*     首轮提及后技能模板注入并持久化为 role=skill；模型调用 Skill 工具不重复写库；
*     次轮不再提及（只说「开工」）仍从持久化记录恢复模板并注入。
*
*****************************************************************************/

using System.Text.Json;
using LuBan.AIAgent;
using LuBan.AIAgent.Abstractions;
using LuBan.AIAgent.Abstractions.Models;
using LuBan.AIAgent.Configuration;
using LuBan.AIAgent.Defaults;
using LuBan.AIAgent.Sessions;
using LuBan.AIAgent.Skills;
using LuBan.AIAgent.Tools.Skill;
using LuBan.DI;
using LubanAgentCore.Skills;
using Microsoft.Agents.AI;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace LubanAgent.Tests;

[TestClass]
public class WorktreesSkillSessionFlowUnitTest
{
    private const string SkillId = "using-git-worktrees";

    [TestMethod]
    public async Task 首轮提及技能后次轮仅说开工仍能带出完整技能模板()
    {
        var workspace = Path.Combine(Path.GetTempPath(), "luban-worktrees-flow-" + Guid.NewGuid().ToString("N"));
        LuBanAgent? agent = null;
        try
        {
            // 用真实内置技能包播种临时工作区，验证真实 SKILL.md 的加载、持久化与注入
            var skillsDir = Path.Combine(workspace, ".luban-agent", "skills");
            BuiltinSkillPack.Sync(skillsDir);

            var registry = new SkillRegistry(Array.Empty<ISkill>());
            registry.LoadFromWorkspace(workspace);
            Assert.IsNotNull(registry.Get(SkillId), $"内置技能包应已播种 {SkillId}");

            var options = new LuBanAgentOptions
            {
                SystemPrompt = "测试系统提示词",
                MaxToolLoopIterations = 10,
                DeferredTools = new DeferredToolOptions { Enabled = false },
                Tools = new ToolGroupOptions
                {
                    Skill = new SkillToolOptions { Enabled = true, CatalogEnabled = true }
                }
            };

            var sessions = new InMemorySessionManager();
            var session = await sessions.CreateSessionAsync("worktree 技能验证");
            var sessionContext = new StubSessionContext(session.SessionId, workspace);

            var services = new ServiceCollection();
            services.AddSingleton<ISessionManager>(sessions);
            services.AddSingleton<ISessionContext>(sessionContext);
            services.AddSingleton(registry);
            services.AddLogging();
            using var provider = services.BuildServiceProvider();
            var container = provider.AsDiContainer();

            var client = new ScriptedChatClient();
            // 第 1 轮：模型先调用 Skill 工具加载技能，再给出最终回复
            client.EnqueueToolCall("call-skill-1", "Skill",
                new Dictionary<string, object?> { ["id"] = SkillId });
            client.EnqueueText("已按 using-git-worktrees 技能开始执行。");
            // 第 2 轮：用户只说「开工，继续」
            client.EnqueueText("继续执行剩余步骤。");

            var plugins = new ToolPluginRegistry(
                new ILuBanToolPlugin[] { new SkillToolPlugin(Options.Create(options)) },
                Options.Create(options));
            var factory = new LuBanAgentFactory(client, plugins, Options.Create(options), container);
            agent = await factory.CreateAsync(useSessionHistory: true);

            // 第 1 轮：用户带 @using-git-worktrees 提及
            await agent.RunAsync($"请按 @{SkillId} 开始实现新功能");

            // 第 2 轮：不再 @提及，只说「开工」
            await agent.RunAsync("开工，继续");

            Assert.AreEqual(3, client.Calls.Count, "两轮应共发生 3 次模型请求（首轮含一次工具回合）");

            // ① 首轮第一次请求：@前缀提及应把完整技能模板作为 System 消息注入
            var firstSkillPrompt = client.Calls[0].LastOrDefault(m =>
                m.Role == ChatRole.System && m.Text?.Contains("已加载 Skill") == true);
            Assert.IsNotNull(firstSkillPrompt, "首轮应注入技能模板 System 消息");
            StringAssert.Contains(firstSkillPrompt.Text, "Using Git Worktrees");
            StringAssert.Contains(firstSkillPrompt.Text, "Step 0: Detect Existing Isolation");
            StringAssert.Contains(firstSkillPrompt.Text, skillsDir, "模板注入应附带真实技能目录");

            // ② 技能工具调用返回完整模板（技能消费路径可用）
            var toolResult = client.Calls[1]
                .SelectMany(m => m.Contents ?? Enumerable.Empty<AIContent>())
                .OfType<FunctionResultContent>()
                .SingleOrDefault();
            Assert.IsNotNull(toolResult, "第二次请求应包含 Skill 工具返回结果");
            var resultRaw = toolResult.Result switch
            {
                JsonElement element => element.GetRawText(),
                null => "",
                _ => JsonSerializer.Serialize(toolResult.Result)
            };
            Assert.IsTrue(IsSuccessPayload(toolResult.Result, resultRaw),
                $"Skill 工具调用应成功，实际结果：{resultRaw[..Math.Min(200, resultRaw.Length)]}");
            StringAssert.Contains(resultRaw, "Step 0: Detect Existing Isolation",
                "Skill 工具返回应包含真实技能模板，而非仅索引信息");

            // ③ 库中 skill 记录只写一次：@提及与 Skill 工具调用同轮不重复写库
            var persistedSkills = (await sessions.GetActiveMessagesAsync(session.SessionId))
                .Where(m => m.Role == "skill")
                .ToList();
            Assert.AreEqual(1, persistedSkills.Count, "同一技能在本会话只应持久化一条 role=skill 记录");
            StringAssert.Contains(persistedSkills[0].Content, $"\"Id\":\"{SkillId}\"");
            StringAssert.Contains(persistedSkills[0].Content, "Step 0: Detect Existing Isolation");

            // ④ 次轮请求：用户未再提及，仍从持久化记录恢复模板，且普通历史完整保留
            var secondSkillPrompt = client.Calls[2].LastOrDefault(m =>
                m.Role == ChatRole.System && m.Text?.Contains("已加载 Skill") == true);
            Assert.IsNotNull(secondSkillPrompt, "次轮应继续注入已持久化的技能模板");
            StringAssert.Contains(secondSkillPrompt.Text, "Using Git Worktrees");
            StringAssert.Contains(secondSkillPrompt.Text, "Step 0: Detect Existing Isolation");
            Assert.IsTrue(client.Calls[2].Any(m => m.Role == ChatRole.User && m.Text == "开工，继续"),
                "次轮用户输入应进入请求");
            Assert.IsTrue(client.Calls[2].Any(m => m.Role == ChatRole.Assistant
                    && m.Text?.Contains("已按 using-git-worktrees 技能开始执行。") == true),
                "首轮助手回复应作为历史进入次轮请求");
            Assert.IsFalse(client.Calls[2].Any(m => (m.Role == ChatRole.User || m.Role == ChatRole.Assistant)
                    && m.Text?.Contains("\"PromptTemplate\"") == true),
                "持久化的技能记录不应作为普通正文回放给模型");

            // ⑤ 次轮结束后仍只有一条 skill 记录
            persistedSkills = (await sessions.GetActiveMessagesAsync(session.SessionId))
                .Where(m => m.Role == "skill")
                .ToList();
            Assert.AreEqual(1, persistedSkills.Count, "次轮不应重复写入 skill 记录");
        }
        finally
        {
            agent?.Dispose();
            try { Directory.Delete(workspace, recursive: true); } catch { /* 临时目录清理失败不影响断言 */ }
        }
    }

    [TestMethod]
    public async Task 未提及技能但模型调用Skill工具加载后次轮仍能带出模板()
    {
        var workspace = Path.Combine(Path.GetTempPath(), "luban-worktrees-flow-" + Guid.NewGuid().ToString("N"));
        LuBanAgent? agent = null;
        try
        {
            var skillsDir = Path.Combine(workspace, ".luban-agent", "skills");
            BuiltinSkillPack.Sync(skillsDir);

            var registry = new SkillRegistry(Array.Empty<ISkill>());
            registry.LoadFromWorkspace(workspace);
            Assert.IsNotNull(registry.Get(SkillId));

            var options = new LuBanAgentOptions
            {
                SystemPrompt = "测试系统提示词",
                MaxToolLoopIterations = 10,
                DeferredTools = new DeferredToolOptions { Enabled = false },
                Tools = new ToolGroupOptions
                {
                    Skill = new SkillToolOptions { Enabled = true, CatalogEnabled = true }
                }
            };

            var sessions = new InMemorySessionManager();
            var session = await sessions.CreateSessionAsync("worktree 工具加载验证");
            var sessionContext = new StubSessionContext(session.SessionId, workspace);

            var services = new ServiceCollection();
            services.AddSingleton<ISessionManager>(sessions);
            services.AddSingleton<ISessionContext>(sessionContext);
            services.AddSingleton(registry);
            services.AddLogging();
            using var provider = services.BuildServiceProvider();

            var client = new ScriptedChatClient();
            // 首轮用户不 @提及，由模型自行调用 Skill 工具加载
            client.EnqueueToolCall("call-skill-2", "Skill",
                new Dictionary<string, object?> { ["id"] = SkillId });
            client.EnqueueText("已加载 worktrees 技能。");
            // 次轮只说「开工」
            client.EnqueueText("继续。");

            var plugins = new ToolPluginRegistry(
                new ILuBanToolPlugin[] { new SkillToolPlugin(Options.Create(options)) },
                Options.Create(options));
            var factory = new LuBanAgentFactory(client, plugins, Options.Create(options), provider.AsDiContainer());
            agent = await factory.CreateAsync(useSessionHistory: true);

            await agent.RunAsync("请先加载隔离开发流程技能，再开始实现新功能");

            var persisted = (await sessions.GetActiveMessagesAsync(session.SessionId))
                .Where(m => m.Role == "skill")
                .ToList();
            Assert.AreEqual(1, persisted.Count, "模型通过 Skill 工具加载的技能应落库为 role=skill");
            StringAssert.Contains(persisted[0].Content, $"\"Id\":\"{SkillId}\"");

            await agent.RunAsync("开工");

            Assert.AreEqual(3, client.Calls.Count);
            var secondSkillPrompt = client.Calls[2].LastOrDefault(m =>
                m.Role == ChatRole.System && m.Text?.Contains("已加载 Skill") == true);
            Assert.IsNotNull(secondSkillPrompt, "次轮应从持久化记录恢复技能模板");
            StringAssert.Contains(secondSkillPrompt.Text, "Using Git Worktrees");
            StringAssert.Contains(secondSkillPrompt.Text, "Step 0: Detect Existing Isolation");
        }
        finally
        {
            agent?.Dispose();
            try { Directory.Delete(workspace, recursive: true); } catch { /* 临时目录清理失败不影响断言 */ }
        }
    }

    private static bool IsSuccessPayload(object? result, string raw)
    {
        if (result is ToolResult toolResult)
            return toolResult.IsSuccess;

        if (result is JsonElement element && element.ValueKind == JsonValueKind.Object)
        {
            if (element.TryGetProperty("isSuccess", out var camel))
                return camel.ValueKind == JsonValueKind.True;
            if (element.TryGetProperty("IsSuccess", out var pascal))
                return pascal.ValueKind == JsonValueKind.True;
            return false;
        }

        try
        {
            using var doc = JsonDocument.Parse(raw);
            if (doc.RootElement.ValueKind == JsonValueKind.Object)
            {
                if (doc.RootElement.TryGetProperty("isSuccess", out var camel))
                    return camel.ValueKind == JsonValueKind.True;
                if (doc.RootElement.TryGetProperty("IsSuccess", out var pascal))
                    return pascal.ValueKind == JsonValueKind.True;
            }
        }
        catch (JsonException)
        {
            // 非 JSON 响应
        }

        return false;
    }

    private sealed class StubSessionContext(string sessionId, string root) : ISessionContext
    {
        public string? SessionId { get; } = sessionId;
        public string EffectiveRoot => root;
        public WorktreeSession? ActiveWorktree => null;
        public IReadOnlyList<string> AllowedRoots => new[] { root };
        public string ResolveTempDirectory() => Path.Combine(root, ".luban-agent", "temp");
        public bool IsWithinEffectiveRoot(string path) => !string.IsNullOrEmpty(path);
    }

    /// <summary>按脚本顺序返回预设响应的假模型，并记录每次调用收到的消息。</summary>
    private sealed class ScriptedChatClient : IChatClient
    {
        private readonly Queue<ChatResponse> _script = new();

        public List<List<ChatMessage>> Calls { get; } = new();

        public void EnqueueText(string text)
            => _script.Enqueue(new ChatResponse(new ChatMessage(ChatRole.Assistant, text)));

        public void EnqueueToolCall(string callId, string name, IDictionary<string, object?> arguments)
            => _script.Enqueue(new ChatResponse(new ChatMessage(ChatRole.Assistant,
                new List<AIContent> { new FunctionCallContent(callId, name, arguments) })));

        public Task<ChatResponse> GetResponseAsync(
            IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
        {
            Calls.Add(messages.ToList());
            return Task.FromResult(_script.Dequeue());
        }

        public async IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(
            IEnumerable<ChatMessage> messages, ChatOptions? options = null,
            [System.Runtime.CompilerServices.EnumeratorCancellation] CancellationToken cancellationToken = default)
        {
            Calls.Add(messages.ToList());
            var response = _script.Dequeue();
            foreach (var message in response.Messages)
            {
                yield return new ChatResponseUpdate(ChatRole.Assistant, message.Contents.ToList());
            }

            await Task.CompletedTask;
        }

        public object? GetService(Type serviceType, object? serviceKey = null) => null;

        public void Dispose() { }
    }
}
