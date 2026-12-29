/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：QaRecordSegmentsUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：qa 留痕消息 segments 组装：camelCase 字段、callId 关联键与题目数口径
*
*****************************************************************************/

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class QaRecordSegmentsUnitTest
{
    [TestMethod]
    public void 作答时把callId写入segments供历史回放吸附()
    {
        var input = new AgentAnswerRequest
        {
            SessionId = "s1",
            QuestionId = "q-1",
            CallId = "call-ask-1",
            Questions =
            [
                new AgentQuestionMeta
                {
                    Question = "用哪个库？",
                    Header = "数据库",
                    MultiSelect = false,
                    Options = ["PostgreSQL", "SQLite"]
                }
            ],
            Answers =
            [
                new AgentQuestionAnswer
                {
                    Question = "用哪个库？",
                    Labels = ["PostgreSQL"]
                }
            ]
        };

        var (segments, questionCount) = WebAgentService.BuildQaSegments(input);

        Assert.AreEqual(1, questionCount);
        using var document = JsonDocument.Parse(segments);
        var root = document.RootElement;
        Assert.AreEqual("call-ask-1", root.GetProperty("callId").GetString());
        Assert.IsFalse(root.GetProperty("cancelled").GetBoolean());
        Assert.AreEqual(1, root.GetProperty("questions").GetArrayLength());
        Assert.AreEqual("single", root.GetProperty("questions")[0].GetProperty("kind").GetString());
        Assert.AreEqual("数据库", root.GetProperty("questions")[0].GetProperty("header").GetString());
    }

    [TestMethod]
    public void callId为空时落库为null而不是空串()
    {
        var input = new AgentAnswerRequest
        {
            SessionId = "s1",
            QuestionId = "q-1",
            Cancelled = true,
            CallId = "   ",
            Questions =
            [
                new AgentQuestionMeta { Question = "是否继续？", Options = ["继续", "停止"] }
            ]
        };

        var (segments, _) = WebAgentService.BuildQaSegments(input);

        using var document = JsonDocument.Parse(segments);
        var root = document.RootElement;
        Assert.AreEqual(JsonValueKind.Null, root.GetProperty("callId").ValueKind);
        Assert.IsTrue(root.GetProperty("cancelled").GetBoolean());
    }

    [TestMethod]
    public void 无题目元数据时按答案推断题型并保留callId()
    {
        var input = new AgentAnswerRequest
        {
            SessionId = "s1",
            QuestionId = "q-2",
            CallId = "call-ask-2",
            Answers =
            [
                new AgentQuestionAnswer
                {
                    Question = "补充说明",
                    FreeText = "自建 MySQL 8"
                }
            ]
        };

        var (segments, questionCount) = WebAgentService.BuildQaSegments(input);

        Assert.AreEqual(1, questionCount);
        using var document = JsonDocument.Parse(segments);
        var root = document.RootElement;
        Assert.AreEqual("call-ask-2", root.GetProperty("callId").GetString());
        Assert.AreEqual("text", root.GetProperty("questions")[0].GetProperty("kind").GetString());
        Assert.AreEqual("自建 MySQL 8", root.GetProperty("questions")[0].GetProperty("freeText").GetString());
    }
}
