/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：TodoSingleSourceUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/15
*描述：待办单一真值源产品侧单测——旧会话历史回放与清空会话空快照构造
*
*****************************************************************************/

using LuBan.AIAgent.Tools.Todo;

using LubanAgentCore.Entities;
using LubanAgentCore.Repositories;

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class TodoSingleSourceUnitTest
{
    private static DbSessionMessage AssistantCall(string argumentsJson)
        => new()
        {
            Role = "assistant",
            ToolCalls = JsonSerializer.Serialize(new[]
            {
                new { name = "TodoWrite", callId = "call-1", arguments = argumentsJson }
            })
        };

    [TestMethod]
    public void 回放旧会话_缺mode按replace_merge未命中按追加()
    {
        var messages = new List<DbSessionMessage>
        {
            AssistantCall("""{"todos":[{"content":"补单元测试","status":"pending"},{"content":"补文档","status":"pending"}]}"""),
            AssistantCall("""{"mode":"merge","todos":[{"content":"补单元测试","status":"completed"},{"content":"补集成测试","status":"pending"}]}""")
        };

        var state = DbTodoStateStore.ReplayLegacyMessages(messages);

        Assert.IsNotNull(state);
        Assert.AreEqual(1, state!.Revision);
        Assert.AreEqual(3, state.NextId);
        Assert.AreEqual(3, state.Todos.Count);
        Assert.AreEqual("t1", state.Todos[0].Id);
        Assert.AreEqual("补单元测试", state.Todos[0].Content);
        Assert.AreEqual("completed", state.Todos[0].Status);
        Assert.AreEqual("t2", state.Todos[1].Id);
        Assert.AreEqual("补文档", state.Todos[1].Content);
        Assert.AreEqual("pending", state.Todos[1].Status);
        Assert.AreEqual("t3", state.Todos[2].Id);
        Assert.AreEqual("补集成测试", state.Todos[2].Content);
    }

    [TestMethod]
    public void 回放旧会话_重复content折叠保留首现位置并取末次状态()
    {
        var messages = new List<DbSessionMessage>
        {
            AssistantCall("""{"todos":[{"content":"补单元测试","status":"pending"},{"content":"补文档","status":"pending"}]}"""),
            AssistantCall("""{"todos":[{"content":"补单元测试","status":"completed"},{"content":"补文档","status":"in_progress","activeForm":"正在补文档"},{"content":" 补单元测试 ","status":"in_progress","activeForm":"正在补测试"}]}""")
        };

        var state = DbTodoStateStore.ReplayLegacyMessages(messages);

        Assert.IsNotNull(state);
        Assert.AreEqual(2, state!.Todos.Count);
        Assert.AreEqual("补单元测试", state.Todos[0].Content);
        Assert.AreEqual("in_progress", state.Todos[0].Status);
        Assert.AreEqual("正在补测试", state.Todos[0].ActiveForm);
        Assert.AreEqual("补文档", state.Todos[1].Content);
        Assert.AreEqual("in_progress", state.Todos[1].Status);
        Assert.AreEqual(2, state.NextId);
    }

    [TestMethod]
    public void 回放旧会话_裸数组参数与空merge()
    {
        var messages = new List<DbSessionMessage>
        {
            AssistantCall("""[{"content":"甲","status":"pending"}]"""),
            AssistantCall("""{"mode":"merge","todos":[]}""")
        };

        var state = DbTodoStateStore.ReplayLegacyMessages(messages);

        Assert.IsNotNull(state);
        Assert.AreEqual(1, state!.Todos.Count);
        Assert.AreEqual("甲", state.Todos[0].Content);
    }

    [TestMethod]
    public void 回放旧会话_未知mode与空content调用跳过()
    {
        var messages = new List<DbSessionMessage>
        {
            AssistantCall("""{"mode":"append","todos":[{"content":"不该出现","status":"pending"}]}"""),
            AssistantCall("""{"todos":[{"content":"  ","status":"pending"}]}"""),
            AssistantCall("""{"todos":[{"content":"保留","status":"pending"}]}""")
        };

        var state = DbTodoStateStore.ReplayLegacyMessages(messages);

        Assert.IsNotNull(state);
        Assert.AreEqual(1, state!.Todos.Count);
        Assert.AreEqual("保留", state.Todos[0].Content);
        Assert.AreEqual("t1", state.Todos[0].Id);
    }

    [TestMethod]
    public void 回放旧会话_没有TodoWrite时返回空()
    {
        var messages = new List<DbSessionMessage>
        {
            new() { Role = "assistant", ToolCalls = """[{"name":"ReadFile","callId":"c1","arguments":"{}"}]""" },
            new() { Role = "user", Content = "TodoWrite 文本不算调用" },
            new() { Role = "assistant", ToolCalls = null }
        };

        Assert.IsNull(DbTodoStateStore.ReplayLegacyMessages(messages));
        Assert.IsNull(DbTodoStateStore.ReplayLegacyMessages(new List<DbSessionMessage>()));
    }

    [TestMethod]
    public void 回放旧会话_清空后返回空()
    {
        var messages = new List<DbSessionMessage>
        {
            AssistantCall("""{"todos":[{"content":"甲","status":"pending"}]}"""),
            AssistantCall("""{"todos":[]}""")
        };

        Assert.IsNull(DbTodoStateStore.ReplayLegacyMessages(messages));
    }

    [TestMethod]
    public void 清空会话构造空快照_递增revision并保留nextId()
    {
        var current = new TodoState
        {
            Revision = 3,
            UpdatedAt = 100L,
            NextId = 5,
            Todos = [new TodoItem { Id = "t1", Content = "甲", Status = "pending" }]
        };

        var cleared = WebSessionService.BuildClearedTodoState(current);

        Assert.IsNotNull(cleared);
        Assert.AreEqual(4, cleared!.Revision);
        Assert.AreEqual(5, cleared.NextId);
        Assert.AreEqual(0, cleared.Todos.Count);
        Assert.IsTrue(cleared.UpdatedAt > 0);
    }

    [TestMethod]
    public void 清空会话构造空快照_从未建立待办时保持无行()
    {
        Assert.IsNull(WebSessionService.BuildClearedTodoState(null));
        Assert.IsNull(WebSessionService.BuildClearedTodoState(new TodoState { Revision = 0 }));
    }
}
