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
*描述：Web 宿主侧待办收尾指令的触发条件、指令文案与停止豁免
*
*****************************************************************************/

using LuBan.AIAgent.Tools.Todo;

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class WebAgentTodoGateUnitTest
{
    private static TodoSnapshot Snapshot(params (string Id, string Content, string Status)[] items)
        => new()
        {
            Revision = 1,
            UpdatedAt = 100L,
            Todos = items.Select(item => new TodoItem
            {
                Id = item.Id,
                Content = item.Content,
                Status = item.Status
            }).ToList()
        };

    [TestMethod]
    public void 快照存在未完成项时触发()
    {
        var snapshot = Snapshot(
            ("t1", "步骤一", "completed"),
            ("t2", "步骤二", "in_progress"));

        Assert.IsTrue(WebAgentService.HasIncompleteTodos(snapshot));
        Assert.IsTrue(WebAgentService.ShouldInjectTodoDirective(snapshot, userAskedToStop: false));
    }

    [TestMethod]
    public void 快照全部完成时不触发()
    {
        var snapshot = Snapshot(
            ("t1", "步骤一", "completed"),
            ("t2", "步骤二", "COMPLETED"));

        Assert.IsFalse(WebAgentService.HasIncompleteTodos(snapshot));
        Assert.IsFalse(WebAgentService.ShouldInjectTodoDirective(snapshot, userAskedToStop: false));
    }

    [TestMethod]
    public void 没有待办状态时不触发()
    {
        Assert.IsFalse(WebAgentService.HasIncompleteTodos(null));
        Assert.IsFalse(WebAgentService.HasIncompleteTodos(new TodoSnapshot()));
        Assert.IsFalse(WebAgentService.ShouldInjectTodoDirective(null, userAskedToStop: false));
    }

    [TestMethod]
    public void 空merge后清单仍有未完成项时继续触发()
    {
        // 纯追问轮次允许空数组 merge（清单不变）：待办仍为 pending，下一轮仍应注入收尾
        var snapshot = Snapshot(("t1", "步骤一", "pending"));

        Assert.IsTrue(WebAgentService.ShouldInjectTodoDirective(snapshot, userAskedToStop: false));
    }

    [TestMethod]
    public void 用户要求停止时不注入()
    {
        var snapshot = Snapshot(("t1", "步骤一", "pending"));

        Assert.IsFalse(WebAgentService.ShouldInjectTodoDirective(snapshot, userAskedToStop: true));
    }

    [TestMethod]
    public void 收尾指令附带权威清单并声明用户指令优先()
    {
        var snapshot = Snapshot(
            ("t1", "补单元测试", "pending"),
            ("t2", "补文档", "in_progress"));

        var directive = WebAgentService.BuildTodoEnforcementDirective(snapshot);

        StringAssert.Contains(directive, "## 待办收尾（本轮强制）");
        StringAssert.Contains(directive, "- [t1] 补单元测试 (pending)");
        StringAssert.Contains(directive, "- [t2] 补文档 (in_progress)");
        StringAssert.Contains(directive, "用户本轮指令优先");
        StringAssert.Contains(directive, "TodoWrite(mode=replace)");
        StringAssert.Contains(directive, "TodoWrite(mode=merge)");
        StringAssert.Contains(directive, "空数组");
        StringAssert.Contains(directive, "一次只发一个 TodoWrite");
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
