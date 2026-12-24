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

using LubanAgentWebHost.Models;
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
    /// 按「供应商 + 模型」汇总：同名模型跨供应商不合并，缺模型名的落到调用方给的未知文案。
    /// </summary>
    [TestMethod]
    public void 模型汇总合并且缺名用未知文案()
    {
        var messages = new[]
        {
            new UsageMessage(Today, 100, "gpt-5", "openai"),
            new UsageMessage(Today, 50, null, "deepseek-chat"),
            new UsageMessage(Today, 25, "gpt-5", "openai")
        };

        var slices = DailyUsageAggregator.BuildModelSlices(messages, "未知");

        Assert.AreEqual(2, slices.Count);
        Assert.AreEqual("openai / gpt-5", slices[0].Model);
        Assert.AreEqual(125L, slices[0].TotalTokens);
        Assert.AreEqual("deepseek-chat / 未知", slices[1].Model);
    }

    /// <summary>
    /// 缺模型名的文案随调用方所给语言变化，聚合自身不再写死中文。
    /// </summary>
    [TestMethod]
    public void 未知模型文案随调用方语言变化()
    {
        var messages = new[]
        {
            new UsageMessage(Today, 50, " ", "deepseek-chat"),
            new UsageMessage(Today, 30, null, null)
        };

        var slices = DailyUsageAggregator.BuildModelSlices(messages, "Unknown");

        Assert.AreEqual(2, slices.Count);
        Assert.AreEqual("deepseek-chat / Unknown", slices[0].Model);
        Assert.AreEqual("Unknown", slices[1].Model);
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

        var slices = DailyUsageAggregator.BuildModelSlices(messages, "未知");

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

    /// <summary>
    /// range 参数只认 today/7d/30d/all（忽略大小写与首尾空白）；
    /// 缺省、空白或非法值一律返回 null，由调用方回落到旧 days / 全历史口径。
    /// </summary>
    [TestMethod]
    public void Range解析只认四档与缺省()
    {
        Assert.IsNull(DailyUsageAggregator.ParseRange(null));
        Assert.IsNull(DailyUsageAggregator.ParseRange("   "));
        Assert.IsNull(DailyUsageAggregator.ParseRange("abc"));
        Assert.IsNull(DailyUsageAggregator.ParseRange("5d"));
        Assert.IsNull(DailyUsageAggregator.ParseRange("365d"));

        var today = DailyUsageAggregator.ParseRange("today");
        Assert.IsTrue(today.HasValue);
        Assert.AreEqual(new UsageRange(1, false), today!.Value);
        Assert.IsTrue(today.Value.IsToday);
        Assert.IsFalse(today.Value.IsUnbounded);

        var week = DailyUsageAggregator.ParseRange(" 7D ");
        Assert.AreEqual(new UsageRange(7, false), week);

        var month = DailyUsageAggregator.ParseRange("30d");
        Assert.AreEqual(new UsageRange(30, false), month);

        var all = DailyUsageAggregator.ParseRange("all");
        Assert.AreEqual(new UsageRange(null, true), all);
        Assert.IsTrue(all!.Value.IsUnbounded);
        Assert.IsFalse(all.Value.IsToday);
    }

    /// <summary>
    /// 范围窗口起点：today 从今日零点起；N 天从 (N-1) 天前零点起；all/缺省为无下界。
    /// </summary>
    [TestMethod]
    public void Range窗口起点计算()
    {
        var now = new DateTime(2026, 12, 16, 10, 30, 0);

        Assert.AreEqual(new DateTime(2026, 12, 16), new UsageRange(1, false).Since(now));
        Assert.AreEqual(new DateTime(2026, 12, 10), new UsageRange(7, false).Since(now));
        Assert.AreEqual(new DateTime(2026, 11, 17), new UsageRange(30, false).Since(now));
        Assert.IsNull(new UsageRange(null, true).Since(now));
        Assert.IsTrue(new UsageRange(null, false).IsUnbounded);
        Assert.IsNull(new UsageRange(null, false).Since(now));
    }

    /// <summary>
    /// 「全部」范围下没有任何用量时返回空列表，而不是补零出一堆空点。
    /// </summary>
    [TestMethod]
    public void 全部范围无数据返回空列表()
    {
        var points = DailyUsageAggregator.BuildAllPoints([], Today);

        Assert.AreEqual(0, points.Count);
    }

    /// <summary>
    /// 「全部」范围从最早消息所在自然日补零到今天，日期连续、用量口径与按天聚合一致。
    /// </summary>
    [TestMethod]
    public void 全部范围从最早消息补零到今天()
    {
        var messages = new[]
        {
            new UsageMessage(Today.AddDays(-3), 120, "m1", "openai", 80, 20, 5, 15),
            new UsageMessage(Today.AddDays(-1), 300, "m1", "openai", 200, 50, 10, 40),
            new UsageMessage(Today, 50, "m1", "openai", 30, 10, 0, 20)
        };

        var points = DailyUsageAggregator.BuildAllPoints(messages, Today);

        Assert.AreEqual(4, points.Count);
        Assert.AreEqual("2026-12-13", points[0].Date);
        Assert.AreEqual("2026-12-16", points[^1].Date);
        Assert.AreEqual(120, points[0].TotalTokens);
        Assert.AreEqual(0, points[1].TotalTokens);
        Assert.AreEqual(300, points[2].TotalTokens);
        Assert.AreEqual(50, points[3].TotalTokens);
        Assert.AreEqual(470L, points.Sum(x => x.TotalTokens));
    }

    /// <summary>
    /// 轮次范围过滤：since 为 null 原样返回；否则只保留 StartedAt 不早于 since 的轮次（含边界）。
    /// </summary>
    [TestMethod]
    public void 轮次过滤按起点裁剪并保留边界()
    {
        var since = new DateTime(2026, 12, 10);
        var turns = new[]
        {
            Turn(since.AddSeconds(-1), 100),
            Turn(since, 200),
            Turn(since.AddDays(2), 300)
        };

        var all = DailyUsageAggregator.FilterTurns(turns, null);
        Assert.AreEqual(3, all.Count);
        Assert.AreEqual(600, all.Sum(t => t.TotalTokens));

        var filtered = DailyUsageAggregator.FilterTurns(turns, since);
        Assert.AreEqual(2, filtered.Count);
        Assert.AreEqual(500, filtered.Sum(t => t.TotalTokens));
    }

    /// <summary>
    /// 响应 DTO 末尾追加的 Range 字段必须可省略，保证旧调用方与旧断言不受影响。
    /// </summary>
    [TestMethod]
    public void 响应区间字段可省略()
    {
        var daily = new UsageDailyDto(7, [], []);
        Assert.IsNull(daily.Range);

        var withRange = new UsageDailyDto(7, [], [], "7d");
        Assert.AreEqual("7d", withRange.Range);

        var overview = new SessionUsageOverviewDto(0, 0, 0, 0, 0, 0, 0, []);
        Assert.IsNull(overview.Range);

        var overviewWithRange = new SessionUsageOverviewDto(0, 0, 0, 0, 0, 0, 0, [], null, "all");
        Assert.AreEqual("all", overviewWithRange.Range);
    }

    private static SessionTurnUsageDto Turn(DateTime startedAt, int totalTokens)
        => new("轮次", null, null, null, null, null, totalTokens, null, null, null, null, startedAt);
}