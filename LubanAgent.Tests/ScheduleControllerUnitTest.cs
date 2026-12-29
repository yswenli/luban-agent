/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：ScheduleControllerUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：定时任务接口层可独立验证的纯函数（参数校验、历史截断、模型错误映射）
*
*****************************************************************************/

using LubanAgentCore.Auxiliary;
using LubanAgentWebHost.Models;
using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class ScheduleControllerUnitTest
{
    [TestMethod]
    public void Parse_消息过长_报错文案()
    {
        var err = WebScheduleService.ValidateParseMessage(new string('a', 4001));
        Assert.AreEqual("消息过长，请精简后再试", err);
        Assert.IsNull(WebScheduleService.ValidateParseMessage("帮我建个任务"));
    }

    [TestMethod]
    public void Parse_历史截断到10条_每条截2000()
    {
        var history = Enumerable.Range(0, 15)
            .Select(i => new ScheduleChatTurn("user", "第" + i + "条")).ToList();
        var kept = WebScheduleService.TrimHistory(history);
        Assert.AreEqual(10, kept.Count);
        Assert.AreEqual("第14条", kept[^1].Content);
    }

    [TestMethod]
    public void Draft_模型未配置_抛InvalidOperation()
    {
        var ex = WebScheduleDraftModel.MapAuxError(AuxFailureKind.NoModelSelected);
        Assert.IsInstanceOfType<InvalidOperationException>(ex);
        StringAssert.Contains(ex.Message, "尚未选择模型");

        var timeout = WebScheduleDraftModel.MapAuxError(AuxFailureKind.Timeout);
        Assert.IsInstanceOfType<TimeoutException>(timeout);
        StringAssert.Contains(timeout.Message, "定时任务解析超时");

        var other = WebScheduleDraftModel.MapAuxError(AuxFailureKind.MissingRouter);
        Assert.IsInstanceOfType<InvalidOperationException>(other);
        StringAssert.Contains(other.Message, "当前模型不可用");
    }
}
