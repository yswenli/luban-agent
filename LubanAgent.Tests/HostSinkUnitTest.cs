/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：HostSinkUnitTest
*版本号：V2.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/22
*描述：宿主出口单测——锁定「作用域适配器把事件送到单例总线，总线按会话分发给订阅方」
*
*****************************************************************************/

using LuBan.AIAgent;
using LuBan.AIAgent.Tools.SubAgent;
using LuBan.AIAgent.Orchestration.Models;
using LubanAgentCore.Services;
using Microsoft.Extensions.Configuration;

namespace LubanAgent.Tests;

/// <summary>
/// 宿主出口的单例总线 + 作用域适配器拓扑回归测试。
/// </summary>
/// <remarks>
/// 真实拓扑：框架在会话运行时作用域里解析 <c>ISubAgentActivitySink</c> / <c>IOrchestrationProgressSink</c>，
/// 宿主在每轮对话作用域里订阅。这里用「多个适配器实例 + 同一个总线」模拟两个不同作用域，
/// 断言事件只落到同会话的订阅方——若退回「按作用域注册可订阅对象」的旧写法，这条断言会失败。
/// </remarks>
[TestClass]
public class HostSinkUnitTest
{
    [TestMethod]
    public void 子智能体活动_按会话路由_只投给同会话订阅方()
    {
        var bus = new HostSubAgentActivitySink();
        var sessionA = new SessionScopedSubAgentActivitySink(() => "session-a", bus);
        var sessionB = new SessionScopedSubAgentActivitySink(() => "session-b", bus);
        var receivedA = new List<string>();
        var receivedB = new List<string>();
        using var a = bus.Subscribe("session-a", (callId, _) => receivedA.Add(callId));
        using var b = bus.Subscribe("session-b", (callId, _) => receivedB.Add(callId));

        sessionA.Publish("call-1", NodeActivityItem.ToolCall("Read", "{}", "inner-1"));
        sessionB.Publish("call-2", NodeActivityItem.Thinking("想一想"));

        CollectionAssert.AreEqual(new[] { "call-1" }, receivedA, "会话 a 只应收到自己的活动");
        CollectionAssert.AreEqual(new[] { "call-2" }, receivedB, "会话 b 只应收到自己的活动");
    }

    [TestMethod]
    public void 子智能体活动_缺少会话标识_不投递也不抛()
    {
        var bus = new HostSubAgentActivitySink();
        var orphan = new SessionScopedSubAgentActivitySink(() => null, bus);
        var received = 0;
        using var subscription = bus.Subscribe("session-a", (_, _) => received++);

        orphan.Publish("call-1", NodeActivityItem.Thinking("无家可归"));

        Assert.AreEqual(0, received, "会话标识缺失时应丢弃，不得猜投到任意会话");
    }

    [TestMethod]
    public void 子智能体活动_退订后不再投递且可重复释放()
    {
        var bus = new HostSubAgentActivitySink();
        var publisher = new SessionScopedSubAgentActivitySink(() => "session-a", bus);
        var received = 0;
        var subscription = bus.Subscribe("session-a", (_, _) => received++);

        subscription.Dispose();
        subscription.Dispose();
        publisher.Publish("call-1", NodeActivityItem.Thinking("退订后"));

        Assert.AreEqual(0, received);
    }

    [TestMethod]
    public void 子智能体活动_同一会话多个订阅方_都收到()
    {
        var bus = new HostSubAgentActivitySink();
        var publisher = new SessionScopedSubAgentActivitySink(() => "session-a", bus);
        var first = 0;
        var second = 0;
        using var a = bus.Subscribe("session-a", (_, _) => first++);
        using var b = bus.Subscribe("session-a", (_, _) => second++);

        publisher.Publish("call-1", NodeActivityItem.Text("正文"));

        Assert.AreEqual(1, first);
        Assert.AreEqual(1, second);
    }

    [TestMethod]
    public void 子智能体活动_某个订阅方抛异常_不影响同会话其余订阅方()
    {
        var bus = new HostSubAgentActivitySink();
        var publisher = new SessionScopedSubAgentActivitySink(() => "session-a", bus);
        var received = 0;
        using var bad = bus.Subscribe("session-a", (_, _) => throw new InvalidOperationException("界面炸了"));
        using var good = bus.Subscribe("session-a", (_, _) => received++);

        publisher.Publish("call-1", NodeActivityItem.Text("正文"));

        Assert.AreEqual(1, received, "订阅方异常不得截断同会话其他订阅方");
    }

    [TestMethod]
    public void 编排进度_按会话路由_只投给同会话订阅方()
    {
        var bus = new HostOrchestrationProgressSink();
        var sessionA = new SessionScopedOrchestrationProgressSink(() => "session-a", bus);
        var sessionB = new SessionScopedOrchestrationProgressSink(() => "session-b", bus);
        var receivedA = 0;
        var receivedB = 0;
        using var a = bus.Subscribe("session-a", _ => receivedA++);
        using var b = bus.Subscribe("session-b", _ => receivedB++);

        sessionA.Publish(new OrchestrationProgress { EventType = ProgressEventType.NodeStarted, NodeId = "n1" });
        sessionB.Publish(new OrchestrationProgress { EventType = ProgressEventType.NodeCompleted, NodeId = "n2" });

        Assert.AreEqual(1, receivedA);
        Assert.AreEqual(1, receivedB);
    }

    [TestMethod]
    public void 编排进度_会话内进度不再重复送到全局订阅()
    {
        var bus = new HostOrchestrationProgressSink();
        var sessionA = new SessionScopedOrchestrationProgressSink(() => "session-a", bus);
        var global = 0;
        var receivedA = 0;
        bus.Progress += _ => global++;
        using var a = bus.Subscribe("session-a", _ => receivedA++);

        sessionA.Publish(new OrchestrationProgress { EventType = ProgressEventType.NodeStarted, NodeId = "n1" });

        Assert.AreEqual(1, receivedA);
        Assert.AreEqual(0, global, "已归属会话的进度不得再走全局事件，否则多会话会串流");
    }

    [TestMethod]
    public void 编排进度_单会话宿主的全局订阅仍然可用()
    {
        var bus = new HostOrchestrationProgressSink();
        var global = 0;
        bus.Progress += _ => global++;

        // CLI 把总线直接当作 IOrchestrationProgressSink 注册，框架经接口 Publish，界面订阅 Progress
        ((LuBan.AIAgent.Orchestration.IOrchestrationProgressSink)bus)
            .Publish(new OrchestrationProgress { EventType = ProgressEventType.PlanningStarted });

        Assert.AreEqual(1, global, "单会话宿主的全局事件不得因引入会话路由而失效");
    }

    /// <summary>
    /// 装配回归：框架从<b>会话运行时作用域</b>解析出口，宿主在<b>根容器</b>订阅，两处必须是同一条通路。
    /// </summary>
    /// <remarks>
    /// 这是线上故障的原始拓扑：旧实现把可订阅对象按作用域注册，框架在运行时作用域拿到 A、宿主在回合作用域拿到 B，
    /// 事件发到无人订阅的 A 上被静默丢弃（弹窗里只剩「已派发，等待首个动作…」）。本用例走真实容器装配，
    /// 覆盖注册顺序（框架先 TryAdd、宿主后 Replace）与作用域解析两件事。
    /// </remarks>
    [TestMethod]
    public async Task 装配_会话运行时作用域解析出口_事件能到根容器订阅方()
    {
        var workspaceRoot = Path.Combine(Path.GetTempPath(), "luban-sink-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(workspaceRoot);

        try
        {
            var configuration = new ConfigurationBuilder()
                .AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["LuBanAgent:WorkspaceRoot"] = workspaceRoot,
                    ["LuBanAgent:DefaultModel"] = "test:stub"
                })
                .Build();

            var services = new ServiceCollection();
            services.AddSingleton<IConfiguration>(configuration);
            services.AddLogging();

            var container = new DiContainer(services);
            container.AddLuBanAgentDefaults(configuration);
            container.AddLuBanAgentHost();
            // 与 WebHost 一致：框架注册完后再替换出口
            container.AddSessionScopedHostSinks();

            await using var provider = container.Build(validateScopes: true, validateOnBuild: false);

            var runtimes = provider.GetRequiredService<SessionRuntimeManager>();
            var runtime = runtimes.GetOrCreate("s-sink", "local", "ws", workspaceRoot);

            var bus = provider.GetRequiredService<HostSubAgentActivitySink>();
            var received = new List<string>();
            using var subscription = bus.Subscribe("s-sink", (callId, _) => received.Add(callId));

            // TaskSubAgent 拿出口的真实路径：Agent 由会话运行时作用域里的工厂构建
            var publisher = runtime.Services.GetRequiredService<ISubAgentActivitySink>();
            publisher.Publish("call-1", NodeActivityItem.Thinking("在会话作用域里发布"));

            // 另一个会话的运行时作用域发布，不得串到本会话订阅方
            var other = runtimes.GetOrCreate("s-sink-other", "local", "ws", workspaceRoot);
            other.Services.GetRequiredService<ISubAgentActivitySink>()
                .Publish("call-9", NodeActivityItem.Thinking("别的会话"));

            CollectionAssert.AreEqual(new[] { "call-1" }, received,
                "运行时作用域发布的子智能体活动必须到达根容器上按会话订阅的宿主，且不串会话");
        }
        finally
        {
            try
            {
                Directory.Delete(workspaceRoot, recursive: true);
            }
            catch (IOException)
            {
                // 清理失败不影响断言结论
            }
        }
    }
}