/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WebAgentTodoGateUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/7
*描述：Web 宿主侧待办收尾指令的触发条件与停止豁免
*
*****************************************************************************/

using LuBan.AIAgent.Sessions;

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class WebAgentTodoGateUnitTest
{
    private static string ToolCalls(params (string Name, string Arguments)[] calls)
        => System.Text.Json.JsonSerializer.Serialize(calls.Select(call => new
        {
            name = call.Name,
            callId = "call-" + call.Name,
            arguments = call.Arguments
        }));

    private static string TodoArgs(params string[] statuses)
        => System.Text.Json.JsonSerializer.Serialize(new
        {
            todos = statuses.Select(status => new { content = "步骤", status })
        });

    [TestMethod]
    public void 最近一份待办未完成时触发()
    {
        var json = ToolCalls(("Read", "{}"), ("TodoWrite", TodoArgs("completed", "in_progress")));

        Assert.IsTrue(WebAgentService.HasIncompleteTodos(json));
    }

    [TestMethod]
    public void 最近一份待办已全部完成时不再触发()
    {
        var json = ToolCalls(
            ("TodoWrite", TodoArgs("pending")),
            ("TodoWrite", TodoArgs("completed", "completed")));

        Assert.IsFalse(WebAgentService.HasIncompleteTodos(json));
    }

    [TestMethod]
    public void 没有待办工具调用时不触发()
    {
        var json = ToolCalls(("Read", "{}"), ("Grep", "{}"));

        Assert.IsFalse(WebAgentService.HasIncompleteTodos(json));
        Assert.IsFalse(WebAgentService.HasIncompleteTodos(null));
        Assert.IsFalse(WebAgentService.HasIncompleteTodos("{坏 JSON"));
    }

    [TestMethod]
    public void 状态别名按完成口径归一()
    {
        Assert.IsFalse(WebAgentService.HasIncompleteTodos(
            ToolCalls(("TodoWrite", TodoArgs("done", "COMPLETE")))));
        Assert.IsTrue(WebAgentService.HasIncompleteTodos(
            ToolCalls(("TodoWrite", TodoArgs("completed", "pending")))));
    }

    [TestMethod]
    public void 后面的普通工具调用不算清单完成()
    {
        var history = new[]
        {
            new SessionMessage { Role = "assistant", ToolCalls = ToolCalls(("TodoWrite", TodoArgs("pending"))) },
            new SessionMessage { Role = "assistant", ToolCalls = ToolCalls(("Read", "{}")) }
        };

        Assert.IsTrue(WebAgentService.ShouldInjectTodoDirective(history, userAskedToStop: false));
    }

    [TestMethod]
    public void 最近一份清单已完成时不注入()
    {
        var history = new[]
        {
            new SessionMessage { Role = "assistant", ToolCalls = ToolCalls(("TodoWrite", TodoArgs("pending"))) },
            new SessionMessage { Role = "assistant", ToolCalls = ToolCalls(("TodoWrite", TodoArgs("completed"))) }
        };

        Assert.IsFalse(WebAgentService.ShouldInjectTodoDirective(history, userAskedToStop: false));
    }

    [TestMethod]
    public void 用户要求停止时不注入()
    {
        var history = new[]
        {
            new SessionMessage { Role = "assistant", ToolCalls = ToolCalls(("TodoWrite", TodoArgs("pending"))) }
        };

        Assert.IsFalse(WebAgentService.ShouldInjectTodoDirective(history, userAskedToStop: true));
    }

    [TestMethod]
    public void 用户明确要求停止工具调用时豁免()
    {
        Assert.IsTrue(WebAgentService.UserAskedToStop("你要求停止工具调用，我遵循这一要求"));
        Assert.IsTrue(WebAgentService.UserAskedToStop("先不要执行了，等我确认"));
        Assert.IsTrue(WebAgentService.UserAskedToStop("Please stop tool calls now"));
        Assert.IsFalse(WebAgentService.UserAskedToStop("帮我写个停止操作的接口"));
        Assert.IsFalse(WebAgentService.UserAskedToStop("先不要执行第三步，其他照做"));
        Assert.IsFalse(WebAgentService.UserAskedToStop("继续执行计划"));
        Assert.IsFalse(WebAgentService.UserAskedToStop(""));
    }
}
