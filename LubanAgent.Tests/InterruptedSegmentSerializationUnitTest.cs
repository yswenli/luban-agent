/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： InterruptedSegmentSerializationUnitTest
*描述：中断回合段落落库的序列化口径：中文保留原样、camelCase 字段名不变。
*
*****************************************************************************/

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class InterruptedSegmentSerializationUnitTest
{
    [TestMethod]
    public void 中断段落落库保留中文原文()
    {
        const string rawArguments = "{\"content\":\"中文内容\"}";
        var segments = new List<AgentRunSegmentSnapshot>
        {
            new()
            {
                Kind = AgentRunSegmentSnapshot.ToolKind,
                Tool = new AgentRunToolSnapshot
                {
                    CallId = "call-1",
                    Name = "Write",
                    Arguments = rawArguments
                }
            }
        };

        var json = AgentRunHandle.SerializeSegments(segments);

        Assert.IsNotNull(json);
        StringAssert.Contains(json, "中文内容");
        Assert.IsFalse(json.Contains("\\u4e2d"), "工具参数里的中文不应被转义成 \\uXXXX");
        StringAssert.Contains(json, "\"kind\":\"tool\"", "字段名仍须是 camelCase");
    }

    [TestMethod]
    public void 展示名优先取当前工具的对外名称()
    {
        var previous = ToolInvocationRegistry.CurrentToolName;
        try
        {
            ToolInvocationRegistry.CurrentToolName = "Bash";
            Assert.AreEqual("Bash", WebAgentService.DisplayToolName("RunShellAsync"));
        }
        finally
        {
            ToolInvocationRegistry.CurrentToolName = previous;
        }

        Assert.AreEqual("WriteFileAsync", WebAgentService.DisplayToolName("WriteFileAsync"), "无对外名时回退原名");
    }
}
