/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：UsageDailyAggregationTests
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：用量按天聚合的纯计算逻辑测试
*
*****************************************************************************/

namespace LubanAgent.Tests;

using LubanAgentWebHost.Services;

/// <summary>
/// 按天聚合的纯函数：补零、按模型汇总、窗口裁剪。
/// 抽成可测静态方法，避免必须起数据库才能验证趋势图数据口径。
/// </summary>
[TestClass]
public class UsageDailyAggregationTests
{
    private static readonly DateTime Today = new(2026, 12, 16, 10, 0, 0, DateTimeKind.Local);

    /// <summary>
    /// 无数据时窗口内每天都要有点，保证折线连续不塌陷。
    /// </summary>
    [TestMethod]
    public void 无数据时按天补零()
    {
        var points = DailyUsageAggregator.BuildPoints([], 7, Today);

        Assert.AreEqual(7, points.Count);
        Assert.IsTrue(points.All(x => x.TotalTokens == 0));
        Assert.AreEqual("2026-12-10", points[0].Date);
        Assert.AreEqual("2026-12-16", points[^1].Date);
    }

    /// <summary>
    /// 窗口外的数据必须被裁掉。
    /// </summary>
    [TestMethod]
    public void 窗口外数据被裁掉()
    {
        var messages = new[]
        {
            new UsageMessage(Today.AddDays(-30), 9999, "m1"),
            new UsageMessage(Today.AddDays(-1), 100, "m1")
        };

        var points = DailyUsageAggregator.BuildPoints(messages, 7, Today);
        var total = points.Sum(x => x.TotalTokens);

        Assert.AreEqual(100L, total);
    }

    /// <summary>
    /// 同日多条消息要累加，不能覆盖。
    /// </summary>
    [TestMethod]
    public void 同日多条消息累加()
    {
        var messages = new[]
        {
            new UsageMessage(Today.AddDays(-1), 100, "m1"),
            new UsageMessage(Today.AddDays(-1), 250, "m1")
        };

        var points = DailyUsageAggregator.BuildPoints(messages, 7, Today);
        var day = points.Single(x => x.Date == "2026-12-15");

        Assert.AreEqual(350L, day.TotalTokens);
    }

    /// <summary>
    /// 按「供应商 + 模型」汇总：同名模型跨供应商不合并，缺模型名的落到「未知」。
    /// </summary>
    [TestMethod]
    public void 模型汇总合并且缺名为未知()
    {
        var messages = new[]
        {
            new UsageMessage(Today, 100, "gpt-5", "openai"),
            new UsageMessage(Today, 50, null, "deepseek-chat"),
            new UsageMessage(Today, 25, "gpt-5", "openai")
        };

        var slices = DailyUsageAggregator.BuildModelSlices(messages);

        Assert.AreEqual(2, slices.Count);
        Assert.AreEqual("openai / gpt-5", slices[0].Model);
        Assert.AreEqual(125L, slices[0].TotalTokens);
        Assert.AreEqual("deepseek-chat / 未知", slices[1].Model);
    }

    /// <summary>
    /// 不同供应商的同名模型必须分开统计，否则计价口径被混算。
    /// </summary>
    [TestMethod]
    public void 同名模型跨供应商分开统计()
    {
        var messages = new[]
        {
            new UsageMessage(Today, 100, "gpt-5", "openai"),
            new UsageMessage(Today, 70, "gpt-5", "azure")
        };

        var slices = DailyUsageAggregator.BuildModelSlices(messages);

        Assert.AreEqual(2, slices.Count);
        Assert.AreEqual("openai / gpt-5", slices[0].Model);
        Assert.AreEqual("azure / gpt-5", slices[1].Model);
    }

    /// <summary>
    /// 四个分项 Token 也必须按天真实累加，不能恒为 0——
    /// 接口声明了这些字段，恒 0 会让调用方误判「没有缓存命中/推理用量」。
    /// </summary>
    [TestMethod]
    public void 分项Token按天累加()
    {
        var messages = new[]
        {
            new UsageMessage(Today.AddDays(-1), 100, "m1", "openai", 60, 20, 5, 15),
            new UsageMessage(Today.AddDays(-1), 250, "m1", "openai", 150, 40, 10, 50)
        };

        var points = DailyUsageAggregator.BuildPoints(messages, 7, Today);
        var day = points.Single(x => x.Date == "2026-12-15");

        Assert.AreEqual(350L, day.TotalTokens);
        Assert.AreEqual(210L, day.InputTokens);
        Assert.AreEqual(60L, day.CachedInputTokens);
        Assert.AreEqual(15L, day.ReasoningTokens);
        Assert.AreEqual(65L, day.OutputTokens);
    }

    /// <summary>
    /// 天数参数要有上下界，防越界扫描。
    /// </summary>
    [TestMethod]
    public void 天数参数被限制在边界内()
    {
        Assert.AreEqual(30, DailyUsageAggregator.NormalizeDays(null));
        Assert.AreEqual(30, DailyUsageAggregator.NormalizeDays("abc"));
        Assert.AreEqual(30, DailyUsageAggregator.NormalizeDays("0"));
        Assert.AreEqual(30, DailyUsageAggregator.NormalizeDays("-5"));
        Assert.AreEqual(365, DailyUsageAggregator.NormalizeDays("99999"));
        Assert.AreEqual(7, DailyUsageAggregator.NormalizeDays("7"));
    }

    /// <summary>
    /// 项目级辅助调用用量按工作区汇总，明细列也需累加，结果按合计用量降序。
    /// </summary>
    [TestMethod]
    public void 辅助调用按项目汇总()
    {
        var rows = new[]
        {
            new DbAuxUsage
            {
                WorkspaceId = "ws-a",
                Tokens = 100,
                InputTokens = 80,
                CachedInputTokens = 30,
                ReasoningTokens = 5,
                OutputTokens = 20,
                RequestCount = 1
            },
            new DbAuxUsage
            {
                WorkspaceId = "ws-a",
                Tokens = 50,
                InputTokens = 40,
                CachedInputTokens = 10,
                ReasoningTokens = 0,
                OutputTokens = 10,
                RequestCount = 1
            },
            new DbAuxUsage
            {
                WorkspaceId = "ws-b",
                Tokens = 30,
                RequestCount = 1
            }
        };

        var slices = DailyUsageAggregator.BuildWorkspaceAuxSlices(rows);

        Assert.AreEqual(2, slices.Count);
        Assert.AreEqual("ws-a", slices[0].WorkspaceId);
        Assert.AreEqual(150L, slices[0].TotalTokens);
        Assert.AreEqual(120L, slices[0].InputTokens);
        Assert.AreEqual(40L, slices[0].CachedInputTokens);
        Assert.AreEqual(5L, slices[0].ReasoningTokens);
        Assert.AreEqual(30L, slices[0].OutputTokens);
        Assert.AreEqual(2, slices[0].RequestCount);
        Assert.AreEqual("ws-b", slices[1].WorkspaceId);
        Assert.AreEqual(30L, slices[1].TotalTokens);
    }
}