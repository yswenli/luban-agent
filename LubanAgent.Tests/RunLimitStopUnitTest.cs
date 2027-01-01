/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：RunLimitStopUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2027/1/2
*描述：单回合收口软停：轮次计量标志、主智能体管线出站前中止与子智能体豁免口径
*
*****************************************************************************/

using LuBan.AIAgent.Abstractions;
using Microsoft.Extensions.AI;

namespace LubanAgent.Tests;

/// <summary>
/// 单回合收口软停：验证软停标志生命周期与出站前检查的豁免口径。
/// </summary>
/// <remarks>
/// 软停是「1b 收口宽限」的核心机制：熔断触发后主智能体在下一次模型请求出站前中止，
/// 在途子智能体按 <c>ToolConfirmationContext.IsInSubAgentScope</c> 豁免，享受宽限期继续收尾。
/// 豁免口径靠测试锁死：漏掉豁免会把正在收尾的子智能体一起打死，宽限就失去意义。
/// </remarks>
[TestClass]
public class RunLimitStopUnitTest
{
    [TestMethod]
    public void RequestGracefulStop_置位后Reset清零()
    {
        var metrics = new LubanAgentCore.Infrastructure.TurnMetrics();

        Assert.IsFalse(metrics.StopRequested);
        metrics.RequestGracefulStop();
        Assert.IsTrue(metrics.StopRequested);

        // 自动续跑复用同一份轮次计量实例：Reset 必须清掉软停标志，否则新一轮出站即中止
        metrics.Reset();
        Assert.IsFalse(metrics.StopRequested);
    }

    [TestMethod]
    public async Task 软停置位后主管线流式请求出站前中止()
    {
        var runMetrics = new LubanAgentCore.Infrastructure.TurnMetrics();
        runMetrics.RequestGracefulStop();
        using var scope = LubanAgentCore.Infrastructure.TokenBudgetScope.Enter(
            sessionId: "s-soft-stop",
            purpose: "turn",
            runMetrics: runMetrics);

        var client = new LubanAgentCore.Infrastructure.TurnMetricsChatClient(
            new StubChatClient(), trackLiveToolResults: false);

        await Assert.ThrowsExactlyAsync<LubanAgentCore.Infrastructure.RunLimitStopException>(async () =>
        {
            await foreach (var _ in client.GetStreamingResponseAsync(
                new[] { new ChatMessage(ChatRole.User, "hi") }))
            {
            }
        });

        await Assert.ThrowsExactlyAsync<LubanAgentCore.Infrastructure.RunLimitStopException>(async () =>
        {
            await client.GetResponseAsync(new[] { new ChatMessage(ChatRole.User, "hi") });
        });
    }

    [TestMethod]
    public async Task 子智能体作用域内软停不生效_宽限期内可继续收尾()
    {
        var runMetrics = new LubanAgentCore.Infrastructure.TurnMetrics();
        runMetrics.RequestGracefulStop();
        using var scope = LubanAgentCore.Infrastructure.TokenBudgetScope.Enter(
            sessionId: "s-sub-agent",
            purpose: "turn",
            runMetrics: runMetrics);
        using var subAgentScope = ToolConfirmationContext.EnterSubAgentScope();

        var client = new LubanAgentCore.Infrastructure.TurnMetricsChatClient(
            new StubChatClient(), trackLiveToolResults: false);

        // 子智能体管线的原始轮次必须照常出站：宽限期的意义就是让它跑完并返回结果
        var updates = 0;
        await foreach (var _ in client.GetStreamingResponseAsync(
            new[] { new ChatMessage(ChatRole.User, "hi") }))
        {
            updates++;
        }

        Assert.AreEqual(1, updates);
    }

    [TestMethod]
    public async Task 非turn用途软停不生效_辅助调用不受收口影响()
    {
        var runMetrics = new LubanAgentCore.Infrastructure.TurnMetrics();
        runMetrics.RequestGracefulStop();
        using var scope = LubanAgentCore.Infrastructure.TokenBudgetScope.Enter(
            sessionId: "s-compaction",
            purpose: "compaction",
            runMetrics: runMetrics);

        var client = new LubanAgentCore.Infrastructure.TurnMetricsChatClient(
            new StubChatClient(), trackLiveToolResults: false);

        var updates = 0;
        await foreach (var _ in client.GetStreamingResponseAsync(
            new[] { new ChatMessage(ChatRole.User, "hi") }))
        {
            updates++;
        }

        Assert.AreEqual(1, updates);
    }

    /// <summary>最小流式桩：一帧正文后结束，用于验证装饰器的出站行为。</summary>
    private sealed class StubChatClient : IChatClient
    {
        public Task<ChatResponse> GetResponseAsync(
            IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default)
            => Task.FromResult(new ChatResponse(new ChatMessage(ChatRole.Assistant, "ok")));

        public async IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(
            IEnumerable<ChatMessage> messages, ChatOptions? options = null,
            [System.Runtime.CompilerServices.EnumeratorCancellation] CancellationToken cancellationToken = default)
        {
            await Task.Yield();
            yield return new ChatResponseUpdate(ChatRole.Assistant, "ok");
        }

        public object? GetService(Type serviceType, object? serviceKey = null) => null;

        public void Dispose()
        {
        }
    }
}
