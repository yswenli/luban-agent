/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：GitControllerUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：Git 管理接口路由（15 个动作的 HTTP 方法与参数名）+ staged 标记解析 + 提交信息生成默认接线
*
*****************************************************************************/

using System.Reflection;
using LubanAgentWebHost.Controllers;
using LubanAgentWebHost.Services.Git;
using SAEA.MVC.Attributes;

namespace LubanAgent.Tests;

[TestClass]
public class GitControllerUnitTest
{
    /// <summary>GET 动作：动作名 → 查询串参数名（顺序即签名顺序）。</summary>
    private static readonly (string Name, string[] Parameters)[] GetActions =
    {
        ("Repos", new[] { "workspaceId" }),
        ("Status", new[] { "workspaceId", "repo" }),
        ("Diff", new[] { "workspaceId", "repo", "path", "staged", "base" }),
        ("Branches", new[] { "workspaceId", "repo" }),
        ("Conflict", new[] { "workspaceId", "repo", "path" }),
        ("Log", new[] { "workspaceId", "repo", "path" }),
        ("LogRepo", new[] { "workspaceId", "repo", "skip", "limit" }),
        ("CommitFiles", new[] { "workspaceId", "repo", "hash" }),
    };

    /// <summary>POST 动作：全部单入参 <c>payload</c>。</summary>
    private static readonly string[] PostActions =
    {
        "Commit", "Push", "Pull", "Checkout", "ResolveConflict", "FinishConflict", "GenerateCommitMessage",
        "Undo", "Ignore",
    };

    /// <summary>控制器里只该有这些公开动作（多一个意味着有端点没进测试表）。</summary>
    private static readonly string[] AllActions = GetActions.Select(item => item.Name).Concat(PostActions).ToArray();

    private Func<string, string, string?, CancellationToken, Task<GitCommitMessageResult?>>? _originalGenerator;

    [TestInitialize]
    public void Initialize() => _originalGenerator = WorkspaceGitService.MessageGenerator;

    [TestCleanup]
    public void Cleanup() => WorkspaceGitService.MessageGenerator = _originalGenerator;

    /// <summary>动作必须是返回 <c>Task&lt;ActionResult&gt;</c> 的异步方法。</summary>
    private static MethodInfo RequireAsyncAction(string name)
    {
        var method = typeof(GitController).GetMethod(name);
        Assert.IsNotNull(method, $"GitController 缺少 {name} 动作，前端请求会落到 404。");
        Assert.IsTrue(
            method.ReturnType.IsGenericType && method.ReturnType.GetGenericTypeDefinition() == typeof(Task<>),
            $"{name} 必须是异步动作（返回 Task<>）。");
        return method;
    }

    [TestMethod]
    public void ControllerExposesExactlySeventeenActions()
    {
        Assert.AreEqual(17, AllActions.Length, "git 管理页签约定 17 个端点（含仓库级分页历史与提交文件清单）。");

        var actual = typeof(GitController)
            .GetMethods(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly)
            .Select(method => method.Name)
            .OrderBy(name => name, StringComparer.Ordinal)
            .ToArray();
        var expected = AllActions.OrderBy(name => name, StringComparer.Ordinal).ToArray();

        CollectionAssert.AreEqual(expected, actual, "动作集合必须与 12 端点表完全一致。");
    }

    [TestMethod]
    public void GetActionsUseHttpGetWithQueryParameters()
    {
        foreach (var (name, parameters) in GetActions)
        {
            var method = RequireAsyncAction(name);

            Assert.IsNotNull(method.GetCustomAttribute<HttpGetAttribute>(), $"{name} 必须走 GET：前端按查询串传参。");
            Assert.IsNull(method.GetCustomAttribute<HttpPostAttribute>(), $"{name} 不应再标 POST。");
            CollectionAssert.AreEqual(
                parameters,
                method.GetParameters().Select(parameter => parameter.Name).ToArray(),
                $"{name} 的参数名必须与前端约定一致。");
            Assert.IsTrue(
                method.GetParameters().All(parameter => parameter.ParameterType == typeof(string)),
                $"{name} 的查询参数必须都是字符串（由服务端自行解析）。");
        }
    }

    [TestMethod]
    public void PostActionsUseHttpPostWithPayload()
    {
        foreach (var name in PostActions)
        {
            var method = RequireAsyncAction(name);

            Assert.IsNotNull(method.GetCustomAttribute<HttpPostAttribute>(), $"{name} 必须走 POST：正文走 payload 包装。");
            Assert.IsNull(method.GetCustomAttribute<HttpGetAttribute>(), $"{name} 不应再标 GET。");
            CollectionAssert.AreEqual(
                new[] { "payload" },
                method.GetParameters().Select(parameter => parameter.Name).ToArray(),
                $"{name} 的入参必须是 payload（原样透传给服务层）。");
            Assert.AreEqual(typeof(string), method.GetParameters()[0].ParameterType, $"{name} 的 payload 必须是字符串。");
        }
    }

    [TestMethod]
    public void ParseStagedFlag_TruthyValuesAreTrue()
    {
        foreach (var value in new[] { "1", "true", "TRUE", " True " })
        {
            Assert.IsTrue(WorkspaceGitService.ParseStagedFlag(value), $"staged=\"{value}\" 应解析为 true（取暂存区 diff）。");
        }
    }

    [TestMethod]
    public void ParseStagedFlag_OtherValuesAreFalse()
    {
        foreach (var value in new string?[] { null, "", "0", "x", "yes" })
        {
            Assert.IsFalse(WorkspaceGitService.ParseStagedFlag(value), $"staged=\"{value}\" 应解析为 false（取工作区 diff）。");
        }
    }

    [TestMethod]
    public void MessageGenerator_DefaultsToRealImplementation()
    {
        Assert.IsNotNull(
            WorkspaceGitService.MessageGenerator,
            "MessageGenerator 默认必须接线到真实实现，否则生成提交信息恒 503「模型能力未就绪」。");
    }

    [TestMethod]
    public void MessageGenerator_CanBeNulledForTestsAndIsRestored()
    {
        WorkspaceGitService.MessageGenerator = null;
        Assert.IsNull(WorkspaceGitService.MessageGenerator, "单测必须能把 MessageGenerator 置 null 走 503 分支。");

        // 复位交给 TestCleanup，保证后续用例仍拿到默认接线
        Cleanup();
        Assert.IsNotNull(WorkspaceGitService.MessageGenerator, "清理后必须恢复默认接线，避免静态钩子串扰。");
    }
}
