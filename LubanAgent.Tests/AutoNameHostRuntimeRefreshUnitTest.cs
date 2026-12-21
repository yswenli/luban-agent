/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：AutoNameHostRuntimeRefreshUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/21
*描述：回合入口对「会话已存在运行时」的上下文刷新语义。
*
*      背景：运行循环只在启动时快照一次 ExecutionContext。会话运行时若在回合作用域之外
*      先被创建（打开会话、切换工作区等），循环内就永远读不到回合作用域，审计行的会话标识
*      会落空，用量面板按会话归因时拿不到数据。回合入口必须在运行时已存在时刷新基础上下文，
*      而不是直接返回。
*
*****************************************************************************/

using LuBan.AIAgent;
using LubanAgentCore.Infrastructure;
using Microsoft.Extensions.Logging;

namespace LubanAgent.Tests;

/// <summary>
/// <see cref="AutoNameAgentHost"/> 的运行时预热分支：运行时已存在时必须刷新基础
/// <see cref="ExecutionContext"/>，否则回合作用域无法进入运行循环。
/// </summary>
[TestClass]
public class AutoNameHostRuntimeRefreshUnitTest
{
    private static readonly TimeSpan WaitTimeout = TimeSpan.FromSeconds(10);

    /// <summary>运行时在回合作用域之外创建、经回合入口刷新后，循环内应能看到回合作用域。</summary>
    [TestMethod]
    public async Task 运行时已存在_回合入口应刷新基础上下文()
    {
        var root = CreateWorkspaceRoot();
        await using var provider = Build(root);
        var runtimes = provider.GetRequiredService<SessionRuntimeManager>();

        // 关键前提：运行时在没有任何 TokenBudgetScope 的流程里先建出来（模拟打开会话时预热），
        // 此刻运行循环的基础上下文为空。
        var runtime = runtimes.GetOrCreate("s-refresh", "local", "ws", root);
        Assert.IsNotNull(runtime);

        // 走真实回合入口：进入 TokenBudgetScope 后应把当前上下文刷进已存在的运行时。
        var host = new AutoNameAgentHost(new StubAgentHost(), provider);
        await ConsumeAsync(host.RunStreamingAsync(new AgentRunRequest { SessionId = "s-refresh", Input = "hi" }));

        // 入队侧捕获被抑制（Capture() 返回 null），只能靠刷新过的基础上下文兜底；
        // 这正是在旧实现（运行时已存在即 return）下会读不到会话标识的路径。
        var observed = await EnqueueAndReadSessionAsync(runtime);

        Assert.AreEqual("s-refresh", observed,
            "回合入口必须把已存在运行时的基础上下文刷新成本回合作用域，否则运行循环内读不到会话标识");
    }

    /// <summary>对照：未经回合入口刷新时，运行循环内读不到回合作用域（证明上面的断言有区分度）。</summary>
    [TestMethod]
    public async Task 未刷新时_运行循环内读不到回合作用域()
    {
        var root = CreateWorkspaceRoot();
        await using var provider = Build(root);
        var runtimes = provider.GetRequiredService<SessionRuntimeManager>();

        var runtime = runtimes.GetOrCreate("s-control", "local", "ws", root);

        var observed = await EnqueueAndReadSessionAsync(runtime);

        Assert.IsNull(observed, "没有刷新基础上下文时，循环内应为空（旧实现的行为）");
    }

    /// <summary>在抑制流的情况下入队一个回合，读取回合执行期间可见的会话标识。</summary>
    private static async Task<string?> EnqueueAndReadSessionAsync(SessionRuntime runtime)
    {
        var seen = new TaskCompletionSource<string?>(TaskCreationOptions.RunContinuationsAsynchronously);
        var turn = new RuntimeTurn
        {
            Text = "probe",
            RunAsync = (_, _) =>
            {
                seen.TrySetResult(TokenBudgetScope.SessionId);
                return Task.CompletedTask;
            }
        };

        using (ExecutionContext.SuppressFlow())
        {
            await runtime.EnqueueAsync(turn);
        }

        var completed = await Task.WhenAny(seen.Task, Task.Delay(WaitTimeout)) == seen.Task;
        Assert.IsTrue(completed, "探针回合应在超时前完成");
        return await seen.Task;
    }

    private static async Task ConsumeAsync(IAsyncEnumerable<AgentStreamEvent> events)
    {
        await foreach (var _ in events)
        {
        }
    }

    private static string CreateWorkspaceRoot()
    {
        var root = Path.Combine(Path.GetTempPath(), "luban-autoname-runtime-test", Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(root);
        return root;
    }

    private static DiContainer Build(string workspaceRoot)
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

        return container.Build(validateScopes: false, validateOnBuild: false);
    }

    /// <summary>不做任何事的内部宿主：只用于把回合入口的装饰逻辑跑起来。</summary>
    private sealed class StubAgentHost : IAgentHost
    {
        public bool IsInitialized => true;

        public DiContainer Services => new();

        public string? CurrentSessionId => null;

        public Task InitializeAsync(string sessionId, CancellationToken ct = default, AgentBuildOverrides? overrides = null)
            => Task.CompletedTask;

        public void Reset(string? sessionId = null)
        {
        }

        public async IAsyncEnumerable<AgentStreamEvent> RunStreamingAsync(
            AgentRunRequest request,
            [System.Runtime.CompilerServices.EnumeratorCancellation] CancellationToken ct = default)
        {
            await Task.CompletedTask;
            yield break;
        }
    }
}