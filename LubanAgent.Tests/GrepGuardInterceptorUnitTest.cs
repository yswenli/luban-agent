/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：GrepGuardInterceptorUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/24
*描述：Grep 收敛守卫拦截器的单元测试：范围收敛、匹配一切拒绝、同回合同条件且文件未变更时短路。
*
*****************************************************************************/

using LuBan.AIAgent.Abstractions;
using LubanAgentCore.Configuration;
using LubanAgentCore.Hosting;
using LubanAgentCore.Infrastructure;
using Microsoft.Extensions.AI;

namespace LubanAgent.Tests;

[TestClass]
public sealed class GrepGuardInterceptorUnitTest
{
    [TestMethod]
    public async Task 收敛_全库检索被拒绝并给出替代做法()
    {
        var interceptor = new GrepGuardToolInterceptor(new TokenBudgetOptions());

        var hit = await interceptor.TryInterceptAsync(GrepContext("c1", "openid"), CancellationToken.None);

        Assert.IsNotNull(hit, "既无 rootPath 又无 filePattern 的全库检索必须被拦下");
        var result = (ToolResult<string>)hit!.Result!;
        Assert.IsFalse(result.IsSuccess);
        StringAssert.Contains(result.Message, "缩小范围");
        StringAssert.Contains(result.Message, "rootPath");
    }

    [TestMethod]
    public async Task 收敛_匹配一切的模式被拒绝()
    {
        var interceptor = new GrepGuardToolInterceptor(new TokenBudgetOptions());

        foreach (var pattern in new[] { ".", ".*", "^", "^.*$" })
        {
            var hit = await interceptor.TryInterceptAsync(
                GrepContext("c-" + pattern, pattern, rootPath: "src"), CancellationToken.None);
            Assert.IsNotNull(hit, $"匹配一切的模式 {pattern} 必须被拦下");
            var result = (ToolResult<string>)hit!.Result!;
            Assert.IsFalse(result.IsSuccess);
            StringAssert.Contains(result.Message, "匹配一切");
        }
    }

    [TestMethod]
    public async Task 收敛_点路径等同于全库检索()
    {
        var interceptor = new GrepGuardToolInterceptor(new TokenBudgetOptions());

        foreach (var root in new[] { ".", "./" })
        {
            var hit = await interceptor.TryInterceptAsync(
                GrepContext("c-" + root, "openid", rootPath: root), CancellationToken.None);
            Assert.IsNotNull(hit, $"rootPath={root} 等于工作区根，应视为全库检索");
            Assert.IsFalse(((ToolResult<string>)hit!.Result!).IsSuccess);
        }
    }

    [TestMethod]
    public async Task 收敛_带文件过滤的检索放行()
    {
        var interceptor = new GrepGuardToolInterceptor(new TokenBudgetOptions());

        var hit = await interceptor.TryInterceptAsync(
            GrepContext("c1", "openid", filePattern: "*.java"), CancellationToken.None);

        Assert.IsNull(hit, "给了 filePattern 就属于有效收敛，不能拦");
    }

    [TestMethod]
    public async Task 收敛_框架提示词示例均放行_无文件过滤时点路径仍拒绝()
    {
        // 与框架三处提示词示例口径对齐：AgentProfileBase / SubAgentFactory / TaskToolGroup 的写法都必须能跑通
        var root = NewTempDir();
        try
        {
            var interceptor = new GrepGuardToolInterceptor(new TokenBudgetOptions(), new FakeSessionContext(root));

            var allowed = new (string? Root, string? FilePattern)[]
            {
                ("src", "*.cs"),                                  // Grep(rootPath="src", filePattern="*.cs", ...)
                (root, "*.cs"),                                   // Grep(rootPath="<工作区根>", filePattern="*.cs", ...)
                (null, "*.cs"),                                   // Grep(filePattern="*.cs", ...)
            };
            foreach (var (rootPath, filePattern) in allowed)
            {
                Assert.IsNull(
                    await interceptor.TryInterceptAsync(
                        GrepContext("ok-" + Guid.NewGuid().ToString("N"), "openid", rootPath: rootPath, filePattern: filePattern),
                        CancellationToken.None),
                    $"框架示例 rootPath={rootPath ?? "null"} filePattern={filePattern} 必须放行");
            }

            // 只给工作区根（无 filePattern）等于全库检索：与 "." 同口径拒绝
            Assert.IsNotNull(await interceptor.TryInterceptAsync(
                GrepContext("root-only", "openid", rootPath: root), CancellationToken.None),
                "只给工作区根且无 filePattern 应视为未收敛");
        }
        finally
        {
            TryDelete(root);
        }
    }

    [TestMethod]
    public async Task 去重_同回合同条件且文件未变更时短路()
    {
        var dir = NewTempDir();
        try
        {
            var file = Path.Combine(dir, "src", "a.java");
            Directory.CreateDirectory(Path.GetDirectoryName(file)!);
            await File.WriteAllTextAsync(file, "openid");
            var interceptor = new GrepGuardToolInterceptor(new TokenBudgetOptions(), new FakeSessionContext(dir));

            using var scope = TokenBudgetScope.Enter("s-grep", null, "turn");
            var state = TokenBudgetScope.TurnMetrics!;
            var first = GrepContext("c1", "openid", rootPath: "src");

            // 首次放行，真实执行成功后登记锚点
            Assert.IsNull(await interceptor.TryInterceptAsync(first, CancellationToken.None));
            interceptor.OnInvoked(first, ToolResult.Ok("src/a.java:1: openid = x"));
            state.LiveToolCallIds = new HashSet<string>(StringComparer.Ordinal) { "c1" };

            var hit = await interceptor.TryInterceptAsync(
                GrepContext("c2", "openid", rootPath: "src"), CancellationToken.None);

            Assert.IsNotNull(hit, "同一回合内同条件且文件未变更必须短路");
            var result = (ToolResult<string>)hit!.Result!;
            Assert.IsTrue(result.IsSuccess);
            StringAssert.Contains(result.Data, "检索短路");
            StringAssert.Contains(result.Data, "c1", "指针要指向上一次调用");
            StringAssert.Contains(result.Data, "openid = x", "上下文里已看不到原结果时仍要带一段可用证据");
        }
        finally
        {
            TryDelete(dir);
        }
    }

    [TestMethod]
    public async Task 去重_命中的文件被修改后放行()
    {
        var dir = NewTempDir();
        try
        {
            var file = Path.Combine(dir, "src", "a.java");
            Directory.CreateDirectory(Path.GetDirectoryName(file)!);
            await File.WriteAllTextAsync(file, "openid");
            var interceptor = new GrepGuardToolInterceptor(new TokenBudgetOptions(), new FakeSessionContext(dir));

            using var scope = TokenBudgetScope.Enter("s-grep-change", null, "turn");
            var state = TokenBudgetScope.TurnMetrics!;
            var first = GrepContext("c1", "openid", rootPath: "src");
            Assert.IsNull(await interceptor.TryInterceptAsync(first, CancellationToken.None));
            interceptor.OnInvoked(first, ToolResult.Ok("src/a.java:1: openid = x"));
            state.LiveToolCallIds = new HashSet<string>(StringComparer.Ordinal) { "c1" };

            File.SetLastWriteTimeUtc(file, DateTime.UtcNow.AddMinutes(5));

            Assert.IsNull(await interceptor.TryInterceptAsync(
                GrepContext("c2", "openid", rootPath: "src"), CancellationToken.None),
                "命中文件已变更时不得短路，否则模型会拿到过时结果");
        }
        finally
        {
            TryDelete(dir);
        }
    }

    [TestMethod]
    public async Task 去重_命中目录新增文件后放行()
    {
        var dir = NewTempDir();
        try
        {
            var file = Path.Combine(dir, "src", "a.java");
            Directory.CreateDirectory(Path.GetDirectoryName(file)!);
            await File.WriteAllTextAsync(file, "openid");
            var interceptor = new GrepGuardToolInterceptor(new TokenBudgetOptions(), new FakeSessionContext(dir));

            using var scope = TokenBudgetScope.Enter("s-grep-newfile", null, "turn");
            var state = TokenBudgetScope.TurnMetrics!;
            var first = GrepContext("c1", "openid", rootPath: "src");
            Assert.IsNull(await interceptor.TryInterceptAsync(first, CancellationToken.None));
            interceptor.OnInvoked(first, ToolResult.Ok("src/a.java:1: openid = x"));
            state.LiveToolCallIds = new HashSet<string>(StringComparer.Ordinal) { "c1" };

            // 同目录新增一个可能命中的文件：上次结果已不完整，必须放行重跑
            await File.WriteAllTextAsync(Path.Combine(dir, "src", "b.java"), "openid");

            Assert.IsNull(await interceptor.TryInterceptAsync(
                GrepContext("c2", "openid", rootPath: "src"), CancellationToken.None),
                "命中目录新增文件后不得短路");
        }
        finally
        {
            TryDelete(dir);
        }
    }

    [TestMethod]
    public async Task 去重_短路指针不会被登记成新锚点()
    {
        var dir = NewTempDir();
        try
        {
            var file = Path.Combine(dir, "src", "a.java");
            Directory.CreateDirectory(Path.GetDirectoryName(file)!);
            await File.WriteAllTextAsync(file, "openid");
            var interceptor = new GrepGuardToolInterceptor(new TokenBudgetOptions(), new FakeSessionContext(dir));

            using var scope = TokenBudgetScope.Enter("s-grep-pointer", null, "turn");
            var state = TokenBudgetScope.TurnMetrics!;
            var first = GrepContext("c1", "openid", rootPath: "src");
            Assert.IsNull(await interceptor.TryInterceptAsync(first, CancellationToken.None));
            interceptor.OnInvoked(first, ToolResult.Ok("src/a.java:1: openid = x"));
            state.LiveToolCallIds = new HashSet<string>(StringComparer.Ordinal) { "c1" };

            var pointer = await interceptor.TryInterceptAsync(
                GrepContext("c2", "openid", rootPath: "src"), CancellationToken.None);
            Assert.IsNotNull(pointer);

            // 框架对短路结果也可能回调 OnInvoked：指针本身不能覆盖真实锚点
            interceptor.OnInvoked(GrepContext("c2", "openid", rootPath: "src"), pointer!.Result);
            state.LiveToolCallIds = new HashSet<string>(StringComparer.Ordinal) { "c1", "c2" };

            var next = await interceptor.TryInterceptAsync(
                GrepContext("c3", "openid", rootPath: "src"), CancellationToken.None);
            Assert.IsNotNull(next);
            StringAssert.Contains(((ToolResult<string>)next!.Result!).Data, "c1", "后续指针仍应指向真实的第一次检索");
            Assert.IsFalse(((ToolResult<string>)next!.Result!).Data!.Contains("c2", StringComparison.Ordinal),
                "不能指向一次短路指针");
        }
        finally
        {
            TryDelete(dir);
        }
    }

    [TestMethod]
    public async Task 去重_跨回合或条件不同或锚点不可见时放行()
    {
        var dir = NewTempDir();
        try
        {
            var file = Path.Combine(dir, "src", "a.java");
            Directory.CreateDirectory(Path.GetDirectoryName(file)!);
            await File.WriteAllTextAsync(file, "openid");
            var interceptor = new GrepGuardToolInterceptor(new TokenBudgetOptions(), new FakeSessionContext(dir));
            var first = GrepContext("c1", "openid", rootPath: "src");

            using (var scope = TokenBudgetScope.Enter("s-grep-scope1", null, "turn"))
            {
                Assert.IsNull(await interceptor.TryInterceptAsync(first, CancellationToken.None));
                interceptor.OnInvoked(first, ToolResult.Ok("src/a.java:1: openid = x"));
            }

            // 新回合：跨回合不生效
            using (var scope = TokenBudgetScope.Enter("s-grep-scope2", null, "turn"))
            {
                var state = TokenBudgetScope.TurnMetrics!;
                state.LiveToolCallIds = new HashSet<string>(StringComparer.Ordinal) { "c1" };
                Assert.IsNull(await interceptor.TryInterceptAsync(
                    GrepContext("c2", "openid", rootPath: "src"), CancellationToken.None), "跨回合不得短路");

                // 同回合同条件但锚点结果已不在上下文：不能指向看不见的内容
                Assert.IsNull(await interceptor.TryInterceptAsync(
                    GrepContext("c3", "openid", rootPath: "src"), CancellationToken.None));
            }

            using (var scope = TokenBudgetScope.Enter("s-grep-scope3", null, "turn"))
            {
                var state = TokenBudgetScope.TurnMetrics!;
                Assert.IsNull(await interceptor.TryInterceptAsync(first, CancellationToken.None));
                interceptor.OnInvoked(first, ToolResult.Ok("src/a.java:1: openid = x"));
                state.LiveToolCallIds = new HashSet<string>(StringComparer.Ordinal) { "c1" };

                // 条件不同：目录 / 模式不同都不命中
                Assert.IsNull(await interceptor.TryInterceptAsync(
                    GrepContext("c4", "openid", rootPath: "peony-mobile"), CancellationToken.None));
                Assert.IsNull(await interceptor.TryInterceptAsync(
                    GrepContext("c5", "getOpenid", rootPath: "src"), CancellationToken.None));
            }
        }
        finally
        {
            TryDelete(dir);
        }
    }

    [TestMethod]
    public async Task 去重_模式等价时同样短路()
    {
        var dir = NewTempDir();
        try
        {
            var file = Path.Combine(dir, "a.java");
            await File.WriteAllTextAsync(file, "openid");
            var interceptor = new GrepGuardToolInterceptor(new TokenBudgetOptions(), new FakeSessionContext(dir));

            using var scope = TokenBudgetScope.Enter("s-grep-equiv", null, "turn");
            var state = TokenBudgetScope.TurnMetrics!;
            var first = GrepContext("c1", "openid", filePattern: "*.java");
            Assert.IsNull(await interceptor.TryInterceptAsync(first, CancellationToken.None));
            interceptor.OnInvoked(first, ToolResult.Ok("a.java:1: openid"));
            state.LiveToolCallIds = new HashSet<string>(StringComparer.Ordinal) { "c1" };

            // 正则不区分大小写，openid 与 openid|openId 等价
            var hit = await interceptor.TryInterceptAsync(
                GrepContext("c2", "openid|openId", filePattern: "*.java"), CancellationToken.None);
            Assert.IsNotNull(hit);
        }
        finally
        {
            TryDelete(dir);
        }
    }

    [TestMethod]
    public async Task 去重_失败结果不登记且非Grep不拦截()
    {
        var dir = NewTempDir();
        try
        {
            var file = Path.Combine(dir, "src", "a.java");
            Directory.CreateDirectory(Path.GetDirectoryName(file)!);
            await File.WriteAllTextAsync(file, "openid");
            var interceptor = new GrepGuardToolInterceptor(new TokenBudgetOptions(), new FakeSessionContext(dir));

            using var scope = TokenBudgetScope.Enter("s-grep-fail", null, "turn");
            var state = TokenBudgetScope.TurnMetrics!;
            var first = GrepContext("c1", "openid", rootPath: "src");
            Assert.IsNull(await interceptor.TryInterceptAsync(first, CancellationToken.None));
            interceptor.OnInvoked(first, ToolResult.Fail<string>("boom"));
            state.LiveToolCallIds = new HashSet<string>(StringComparer.Ordinal) { "c1" };

            Assert.IsNull(await interceptor.TryInterceptAsync(
                GrepContext("c2", "openid", rootPath: "src"), CancellationToken.None),
                "失败结果不能作为去重锚点");

            Assert.IsNull(await interceptor.TryInterceptAsync(
                NonGrepContext("c3", "Read"), CancellationToken.None));
        }
        finally
        {
            TryDelete(dir);
        }
    }

    [TestMethod]
    public async Task 关闭守卫后全部放行()
    {
        var interceptor = new GrepGuardToolInterceptor(new TokenBudgetOptions { GrepGuardEnabled = false });

        Assert.IsNull(await interceptor.TryInterceptAsync(GrepContext("c1", "."), CancellationToken.None));
        Assert.IsNull(await interceptor.TryInterceptAsync(GrepContext("c2", "openid"), CancellationToken.None));
    }

    /// <summary>构造一次 Grep 调用上下文。</summary>
    private static FunctionInvocationContext GrepContext(
        string callId,
        string pattern,
        string? rootPath = null,
        string? filePattern = null)
    {
        var args = new Dictionary<string, object?> { ["pattern"] = pattern };
        if (rootPath is not null) args["rootPath"] = rootPath;
        if (filePattern is not null) args["filePattern"] = filePattern;

        return new FunctionInvocationContext
        {
            Function = AIFunctionFactory.Create((Func<string, string>)(_ => "ok"), "Grep"),
            Arguments = new AIFunctionArguments(args),
            CallContent = new FunctionCallContent(callId, "Grep", args)
        };
    }

    /// <summary>构造一次非 Grep 调用上下文。</summary>
    private static FunctionInvocationContext NonGrepContext(string callId, string toolName)
    {
        var args = new Dictionary<string, object?> { ["path"] = "a.ts" };
        return new FunctionInvocationContext
        {
            Function = AIFunctionFactory.Create((Func<string, string>)(_ => "ok"), toolName),
            Arguments = new AIFunctionArguments(args),
            CallContent = new FunctionCallContent(callId, toolName, args)
        };
    }

    private static string NewTempDir()
    {
        var dir = Path.Combine(Path.GetTempPath(), "luban-greptool-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(dir);
        return dir;
    }

    private static void TryDelete(string dir)
    {
        try
        {
            Directory.Delete(dir, recursive: true);
        }
        catch
        {
            // 清理失败不影响测试结论
        }
    }

    /// <summary>只提供有效根目录的会话上下文替身。</summary>
    private sealed class FakeSessionContext : ISessionContext
    {
        public FakeSessionContext(string root) => EffectiveRoot = root;

        public string? SessionId => "s-grep";

        public string EffectiveRoot { get; }

        public LuBan.AIAgent.Abstractions.Models.WorktreeSession? ActiveWorktree => null;

        public IReadOnlyList<string> AllowedRoots => [EffectiveRoot];

        public string ResolveTempDirectory() => Path.GetTempPath();

        public bool IsWithinEffectiveRoot(string path)
            => Path.GetFullPath(path).StartsWith(
                Path.GetFullPath(EffectiveRoot).TrimEnd(Path.DirectorySeparatorChar) + Path.DirectorySeparatorChar,
                StringComparison.OrdinalIgnoreCase);
    }
}
