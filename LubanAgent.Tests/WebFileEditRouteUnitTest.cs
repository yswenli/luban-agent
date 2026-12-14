/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WebFileEditRouteUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
*描述：工作区文本在线编辑路由：动作名与参数名必须与前端约定一致
*
*****************************************************************************/

using System.Reflection;
using LubanAgentWebHost.Controllers;
using SAEA.MVC.Attributes;

namespace LubanAgent.Tests;

[TestClass]
public class WebFileEditRouteUnitTest
{
    /// <summary>动作必须是返回 <c>Task&lt;ActionResult&gt;</c> 的异步方法。</summary>
    private static MethodInfo RequireAsyncAction(string name)
    {
        var method = typeof(FileController).GetMethod(name);
        Assert.IsNotNull(method, $"FileController 缺少 {name} 动作，前端请求会落到 404。");
        Assert.IsTrue(
            method.ReturnType.IsGenericType && method.ReturnType.GetGenericTypeDefinition() == typeof(Task<>),
            $"{name} 必须是异步动作（返回 Task<>）。");
        return method;
    }

    [TestMethod]
    public void ReadTextRouteTakesWorkspaceIdAndPath()
    {
        var method = RequireAsyncAction("ReadText");

        Assert.IsNotNull(method.GetCustomAttribute<HttpGetAttribute>(), "ReadText 必须走 GET：前端按查询串传参。");
        var parameters = method.GetParameters().Select(parameter => parameter.Name).ToArray();
        CollectionAssert.Contains(parameters, "workspaceId");
        CollectionAssert.Contains(parameters, "path");
    }

    [TestMethod]
    public void SaveTextRouteTakesPayload()
    {
        var method = RequireAsyncAction("SaveText");

        Assert.IsNotNull(method.GetCustomAttribute<HttpPostAttribute>(), "SaveText 必须走 POST：正文走 payload 包装。");
        var parameters = method.GetParameters().Select(parameter => parameter.Name).ToArray();
        CollectionAssert.AreEqual(new[] { "payload" }, parameters);
    }

    [TestMethod]
    public void FileManageRoutesTakePayload()
    {
        // 前端按 `/file/<动作名>` 调 POST，动作名与参数名任一改动都会 404 或读不到入参
        foreach (var name in new[] { "CreateFile", "CreateDir", "Rename", "Move", "Delete" })
        {
            var method = RequireAsyncAction(name);

            Assert.IsNotNull(
                method.GetCustomAttribute<HttpPostAttribute>(),
                $"{name} 必须走 POST：文件管理动作都带请求体。");
            var parameters = method.GetParameters().Select(parameter => parameter.Name).ToArray();
            CollectionAssert.AreEqual(new[] { "payload" }, parameters, $"{name} 的入参必须是 payload。");
        }
    }
}