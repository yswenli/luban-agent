/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.NET 10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WebLogRoutesUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：日志管理路由契约：控制器名、动作名、参数名与 HTTP 谓词
*
*****************************************************************************/

using System.Reflection;
using LubanAgentWebHost.Controllers;
using SAEA.MVC.Attributes;

namespace LubanAgent.Tests;

[TestClass]
public class WebLogRoutesUnitTest
{
    [TestMethod]
    public void ControllerNameMapsToLogPrefix()
    {
        // SAEA 按 {controller}/{action} 派发；前端固定调用 /log/...。
        Assert.AreEqual("LogController", typeof(LogController).Name);
    }

    [TestMethod]
    public void QueryActionsKeepStringParametersAndHttpGet()
    {
        AssertStringAction("List", Array.Empty<string>());
        AssertStringAction("Chunk", new[] { "source", "name", "offset", "limit", "tail", "line" });
        AssertStringAction("Download", new[] { "source", "name" });
    }

    [TestMethod]
    public void MutatingActionsUsePayloadAndHttpPost()
    {
        AssertPostAction("Delete");
        AssertPostAction("Cleanup");
    }

    private static void AssertStringAction(string name, string[] expectedParameters)
    {
        var method = typeof(LogController).GetMethod(name);
        Assert.IsNotNull(method, $"LogController 缺少 {name} 动作");
        Assert.IsTrue(
            method.GetCustomAttributes(typeof(HttpGetAttribute), inherit: false).Any(),
            $"{name} 必须标注 [HttpGet]");

        var parameters = method.GetParameters();
        CollectionAssert.AreEquivalent(expectedParameters, parameters.Select(parameter => parameter.Name).ToArray());
        Assert.IsTrue(
            parameters.All(parameter => parameter.ParameterType == typeof(string)),
            $"{name} 的查询参数必须是 string（规避 SAEA 数值形参缺省崩溃）");
    }

    private static void AssertPostAction(string name)
    {
        var method = typeof(LogController).GetMethod(name);
        Assert.IsNotNull(method, $"LogController 缺少 {name} 动作");
        Assert.IsTrue(
            method.GetCustomAttributes(typeof(HttpPostAttribute), inherit: false).Any(),
            $"{name} 必须标注 [HttpPost]");

        var parameters = method.GetParameters();
        Assert.AreEqual(1, parameters.Length, $"{name} 只接受 payload");
        Assert.AreEqual("payload", parameters[0].Name);
        Assert.AreEqual(typeof(string), parameters[0].ParameterType);
    }
}