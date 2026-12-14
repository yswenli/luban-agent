/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：InterruptedSegmentSerializationUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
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
                    Arguments = rawArguments,
                    Status = "failed",
                    Error = "未找到匹配内容"
                }
            }
        };

        var json = AgentRunHandle.SerializeSegments(segments);

        Assert.IsNotNull(json);
        StringAssert.Contains(json, "中文内容");
        Assert.IsFalse(json.Contains("\\u4e2d"), "工具参数里的中文不应被转义成 \\uXXXX");
        StringAssert.Contains(json, "\"kind\":\"tool\"", "字段名仍须是 camelCase");
        StringAssert.Contains(json, "\"status\":\"failed\"", "工具结果状态必须落库，否则失败率无法统计");
        StringAssert.Contains(json, "\"error\":\"未找到匹配内容\"", "失败原因必须落库");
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
