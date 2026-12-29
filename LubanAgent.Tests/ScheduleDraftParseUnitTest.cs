/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：ScheduleDraftParseUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：定时任务解析用途默认任务配置单测
*
*****************************************************************************/

using LubanAgentCore.Auxiliary;
using LubanAgentCore.Entities;
using Microsoft.Extensions.Configuration;

namespace LubanAgent.Tests;

[TestClass]
public class ScheduleDraftParseUnitTest
{
    [TestMethod]
    public void AuxUsagePurposes_ScheduleParse_默认任务已配置()
    {
        var task = AuxiliaryOptionsLoader.GetDefaultTask(AuxUsagePurposes.ScheduleParse);
        Assert.AreEqual(AuxBackendKind.Llm, task.Backend);
        Assert.AreEqual(90, task.TimeoutSeconds);
    }

    [TestMethod]
    public void AuxiliaryOptionsLoader_Load_补出ScheduleParse任务()
    {
        var options = AuxiliaryOptionsLoader.Load(new ConfigurationBuilder().Build());
        Assert.IsTrue(options.Tasks.ContainsKey(AuxUsagePurposes.ScheduleParse));
        Assert.AreEqual(90, options.Tasks[AuxUsagePurposes.ScheduleParse].TimeoutSeconds);
    }
}
