/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：InterruptedHistoryReplayUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/7
*描述：中断轮次回放口径的单测。
*
*     中断轮次不再整条丢弃（丢弃会留下「用户说了话、助手没回」的悬空轮次，
*     重发「继续」时模型只能把同一段内容从头重跑），改为以 assistant 身份回放正文，
*     尾部标注本轮被截断、工具结果未知。本文件锁死该口径。
*
*****************************************************************************/

using LuBan.AIAgent.Abstractions.Models;
using Microsoft.Agents.AI;

namespace LubanAgent.Tests;

[TestClass]
public class InterruptedHistoryReplayUnitTest
{
    private const string Marker = "[本轮回复被中断]";

    [TestMethod]
    public async Task 中断轮次按助手身份回放且带中断标记()
    {
        var provider = NewProvider(
            Msg("user", "继续"),
            Msg("assistant", "构建成功（EXIT =0）。现在核对实际测试结果。", SessionMessageStatus.Interrupted),
            Msg("user", "继续"));

        var history = await BuildAsync(provider);

        // 顺序与条数不变：中断轮次占回它原本的位置，不产生悬空 user 轮次
        Assert.AreEqual(3, history.Count);
        Assert.AreEqual(ChatRole.User, history[0].Role);
        Assert.AreEqual(ChatRole.Assistant, history[1].Role);
        Assert.AreEqual(ChatRole.User, history[2].Role);

        StringAssert.Contains(history[1].Text, "构建成功");
        StringAssert.Contains(history[1].Text, Marker);
        StringAssert.Contains(history[1].Text, "结果未知");
    }

    [TestMethod]
    public async Task 中断时未产出正文也留下标记()
    {
        var provider = NewProvider(
            Msg("user", "继续"),
            Msg("assistant", "", SessionMessageStatus.Interrupted));

        var history = await BuildAsync(provider);

        Assert.AreEqual(2, history.Count);
        Assert.AreEqual(ChatRole.Assistant, history[1].Role);
        StringAssert.StartsWith(history[1].Text, Marker);
        StringAssert.Contains(history[1].Text, "产出正文前");
    }

    [TestMethod]
    public async Task 正常轮次不带中断标记()
    {
        var provider = NewProvider(
            Msg("user", "继续"),
            Msg("assistant", "已完成。"),
            Msg("user", "再来"));

        var history = await BuildAsync(provider);

        Assert.AreEqual(3, history.Count);
        Assert.AreEqual("已完成。", history[1].Text);
        Assert.IsFalse(history[1].Text.Contains(Marker), "正常收尾的轮次不应被标成中断");
    }

    [TestMethod]
    public async Task 超长中断正文截断到上限并标注()
    {
        var provider = NewProvider(
            Msg("user", "继续"),
            Msg("assistant", new string('长', 2500), SessionMessageStatus.Interrupted));

        var history = await BuildAsync(provider);

        var text = history[1].Text;
        Assert.AreEqual(new string('长', 2000), text[..2000], "应只保留开头 2000 字");
        StringAssert.Contains(text, "（后续内容被截断）");
        StringAssert.Contains(text, Marker);
    }

    [TestMethod]
    public async Task 中断轮次的历史原文不受回放改写影响()
    {
        const string original = "构建成功（EXIT =0）。现在核对实际测试结果。";
        var interrupted = Msg("assistant", original, SessionMessageStatus.Interrupted);
        var provider = NewProvider(Msg("user", "继续"), interrupted);

        await BuildAsync(provider);

        // 回放只读，不改库内内容：前端历史仍显示原文，标记只加在模型上下文里
        Assert.AreEqual(original, interrupted.Content);
        Assert.AreEqual(SessionMessageStatus.Interrupted, interrupted.Status);
    }

    private static SessionMessage Msg(string role, string content, string? status = null)
        => new() { Id = Interlocked.Increment(ref _nextId), Role = role, Content = content, Status = status, CreatedAt = DateTime.Now };

    private static int _nextId;

    private static SessionChatHistoryProvider NewProvider(params SessionMessage[] messages)
        => new(
            new FakeSessionContext("s-1"),
            new FakeSessionManager(messages),
            chatClient: null!);

    private static async Task<List<ChatMessage>> BuildAsync(SessionChatHistoryProvider provider)
    {
        var request = new[] { new ChatMessage(ChatRole.User, "继续") };

        // InvokingContext 在 Agents.AI 里标了实验性，与框架侧调用同样按需抑制；
        // agent 只是上下文载体的必填项，构建历史不会触达模型
#pragma warning disable MAAI001
        var context = new ChatHistoryProvider.InvokingContext(
            new ChatClientAgent(new ThrowingChatClient()), null, request);
#pragma warning restore MAAI001

        var feed = (await provider.InvokingAsync(context, CancellationToken.None)).ToList();

        // InvokingAsync 会把本轮请求消息接在历史之后，这里只取历史部分
        Assert.IsTrue(feed.Count > request.Length, "返回值应包含历史与本轮请求两部分");
        return feed.Take(feed.Count - request.Length).ToList();
    }

    /// <summary>构建历史不应发起模型调用，被调用即视为用例设计有误。</summary>
    private sealed class ThrowingChatClient : IChatClient
    {
        public Task<ChatResponse> GetResponseAsync(
            IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
            => throw new NotSupportedException("用例只构建历史，不发起模型调用");

        public IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(
            IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
            => throw new NotSupportedException("用例只构建历史，不发起模型调用");

        public object? GetService(Type serviceType, object? serviceKey = null) => null;

        public void Dispose() { }
    }

    private sealed class FakeSessionContext(string sessionId) : ISessionContext
    {
        public string? SessionId { get; } = sessionId;
        public string EffectiveRoot => "";
        public WorktreeSession? ActiveWorktree => null;
        public IReadOnlyList<string> AllowedRoots => Array.Empty<string>();
        public string ResolveTempDirectory() => Path.GetTempPath();
        public bool IsWithinEffectiveRoot(string path) => true;
    }

    /// <summary>只提供活跃消息；压缩相关成员在本次断言里不会被触达。</summary>
    private sealed class FakeSessionManager(IEnumerable<SessionMessage> messages) : ISessionManager
    {
        private readonly List<SessionMessage> _messages = messages.ToList();

        public SessionInfo? CurrentSession => null;

        public Task<IEnumerable<SessionMessage>> GetActiveMessagesAsync(string sessionId)
            => Task.FromResult<IEnumerable<SessionMessage>>(_messages);

        public Task MarkMessagesCompactedAsync(string sessionId, IEnumerable<long> messageIds)
            => Task.CompletedTask;

        public Task<SessionMessage> AddMessageAsync(string sessionId, string role, string content, int? tokens = null,
            string? thinking = null, string? attachments = null, string? toolCalls = null, string? segments = null, int? durationMs = null)
            => Task.FromResult(new SessionMessage { SessionId = sessionId, Role = role, Content = content });

        public Task<SessionInfo> CreateSessionAsync(string? title = null, string? workspaceId = null)
            => throw new NotSupportedException();

        public Task<SessionInfo?> GetSessionAsync(string sessionId)
            => throw new NotSupportedException();

        public Task<IEnumerable<SessionInfo>> GetUserSessionsAsync()
            => throw new NotSupportedException();

        public Task UpdateSessionTitleAsync(string sessionId, string title)
            => throw new NotSupportedException();

        public Task DeleteSessionAsync(string sessionId)
            => throw new NotSupportedException();

        public Task<IEnumerable<SessionMessage>> GetMessagesAsync(string sessionId, int? limit = null)
            => throw new NotSupportedException();

        public Task<IEnumerable<SessionMessage>> GetLatestMessagesAsync(string sessionId, int count)
            => throw new NotSupportedException();

        public Task ClearMessagesAsync(string sessionId)
            => throw new NotSupportedException();

        public Task<SessionStats> GetSessionStatsAsync(string sessionId)
            => throw new NotSupportedException();

        public Task SetCurrentSessionAsync(string sessionId)
            => throw new NotSupportedException();

        public void ClearCurrentSession() => throw new NotSupportedException();

        public Task ClearAllSessionsAsync(string? workspaceId = null)
            => throw new NotSupportedException();

        public Task<GlobalSessionStats> GetGlobalStatsAsync(int? days = null)
            => throw new NotSupportedException();
    }
}
