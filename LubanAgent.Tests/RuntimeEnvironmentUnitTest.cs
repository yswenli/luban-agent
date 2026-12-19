/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：RuntimeEnvironmentUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/19
*描述：个人中心运行环境检测服务测试
*
*****************************************************************************/

using LubanAgentWebHost.Models;
using LubanAgentWebHost.Services;

using Microsoft.Extensions.Configuration;

namespace LubanAgent.Tests;

[TestClass]
public sealed class RuntimeEnvironmentUnitTest
{
    [TestMethod]
    public async Task CheckAsync_返回九项且汇总一致()
    {
        var service = new RuntimeEnvironmentService(BuildConfiguration());

        var report = await service.CheckAsync();

        Assert.AreEqual(9, report.Items.Count);
        Assert.AreEqual(report.Items.Count, report.Summary.Total);
        Assert.AreEqual(
            report.Summary.Total,
            report.Summary.Ok + report.Summary.Warn + report.Summary.Missing + report.Summary.Error + report.Summary.Disabled);
        CollectionAssert.Contains(report.Items.Select(item => item.Id).ToList(), "python");
        CollectionAssert.Contains(report.Items.Select(item => item.Id).ToList(), "sqlite-native");
        CollectionAssert.Contains(report.Items.Select(item => item.Id).ToList(), "onnx-native");
    }

    [TestMethod]
    public void StartInstall_未知组件拒绝()
    {
        var service = new RuntimeEnvironmentService(BuildConfiguration());

        var result = service.StartInstall("not-a-component");

        Assert.IsFalse(result.Started);
        Assert.AreEqual("unknown-component", result.ErrorCode);
        Assert.IsNull(result.Job);
    }

    [TestMethod]
    public void GetJob_未知任务返回空()
    {
        var service = new RuntimeEnvironmentService(BuildConfiguration());

        Assert.IsNull(service.GetJob("missing-job"));
        Assert.IsNull(service.GetJob(null));
    }

    private static IConfiguration BuildConfiguration()
        => new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["LuBanAgent:Tools:Retrieval:Enabled"] = "true",
                ["LuBanAgent:Tools:Retrieval:ModelId"] = "bge-small-zh-v1.5",
                ["LuBanAgent:Tools:Browser:Enabled"] = "true",
                ["LuBanAgent:Tools:Browser:Engine"] = "chromium",
                ["LuBanAgent:Tools:Browser:Headless"] = "true",
                ["LuBanAgent:Tools:Script:Enabled"] = "true",
                ["LuBanAgent:Tools:Script:PythonPath"] = "python"
            })
            .Build();
}