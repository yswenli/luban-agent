/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：TurnBudgetOverrideRegistryUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/19
*描述：#14-b2 D1 跨 turn 用户提额 Registry 单元测试：写入字段、AllowUserOverride 开关、空会话、
*      增量 clamp、TTL 过期、应用次数上限、同会话覆盖重置、MarkUsed/Remove、TryGet 不递增，
*      以及 Evaluate 提额增量对软/硬阈值的放宽。全部使用可控时钟，不发真实请求。
*
*****************************************************************************/

using LubanAgentCore.Configuration;
using LubanAgentCore.Infrastructure;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace LubanAgent.Tests;

[TestClass]
public class TurnBudgetOverrideRegistryUnitTest
{
    private static TurnBudgetOptions DefaultOptions() => new()
    {
        AllowUserOverride = true,
        OverrideExtraRequests = 8,
        OverrideExtraToolCalls = 12,
        OverrideTtlMinutes = 30,
        OverrideMaxPerTurn = 1
    };

    [TestMethod]
    public void Grant_有效会话_写入字段正确且初始未使用()
    {
        var now = new DateTimeOffset(2026, 12, 19, 10, 0, 0, TimeSpan.Zero);
        var registry = new TurnBudgetOverrideRegistry(DefaultOptions(), () => now);

        var grant = registry.Grant("s1", 3, 5, "user");

        Assert.IsNotNull(grant);
        Assert.AreEqual("s1", grant!.SessionId);
        Assert.AreEqual(3, grant.ExtraRequests);
        Assert.AreEqual(5, grant.ExtraToolCalls);
        Assert.AreEqual("user", grant.Source);
        Assert.AreEqual("ExtendThreshold", grant.OverrideMode);
        Assert.AreEqual(0, grant.UsedCount);
        Assert.AreEqual(now, grant.GrantedAt);
        Assert.AreEqual(now.AddMinutes(30), grant.ExpiresAt);

        Assert.IsTrue(registry.TryGet("s1", out var got));
        Assert.AreSame(grant, got);
    }

    [TestMethod]
    public void Grant_AllowUserOverride关闭_返回null且不写入()
    {
        var now = new DateTimeOffset(2026, 12, 19, 10, 0, 0, TimeSpan.Zero);
        var registry = new TurnBudgetOverrideRegistry(
            new TurnBudgetOptions { AllowUserOverride = false }, () => now);

        Assert.IsNull(registry.Grant("s1", 1, 1, "user"));
        Assert.IsFalse(registry.TryGet("s1", out _));
    }

    [TestMethod]
    public void Grant_空或空白会话_返回null()
    {
        var registry = new TurnBudgetOverrideRegistry(DefaultOptions(), () => DateTimeOffset.UtcNow);

        Assert.IsNull(registry.Grant(null, 1, 1, "user"));
        Assert.IsNull(registry.Grant("   ", 1, 1, "user"));
    }

    [TestMethod]
    public void Grant_增量超上限clamp_空或非正用配置默认()
    {
        var now = new DateTimeOffset(2026, 12, 19, 10, 0, 0, TimeSpan.Zero);
        var registry = new TurnBudgetOverrideRegistry(DefaultOptions(), () => now);

        var oversized = registry.Grant("a", 999, 999, "user");
        Assert.AreEqual(8, oversized!.ExtraRequests);
        Assert.AreEqual(12, oversized.ExtraToolCalls);

        var nullValues = registry.Grant("b", null, null, "user");
        Assert.AreEqual(8, nullValues!.ExtraRequests, "客户端未指定时用服务端配置默认增量");
        Assert.AreEqual(12, nullValues.ExtraToolCalls);

        var explicitValues = registry.Grant("c", 3, 4, "user");
        Assert.AreEqual(3, explicitValues!.ExtraRequests);
        Assert.AreEqual(4, explicitValues.ExtraToolCalls);

        var nonPositive = registry.Grant("d", -5, 0, "user");
        Assert.AreEqual(8, nonPositive!.ExtraRequests, "非正增量回退配置默认");
        Assert.AreEqual(12, nonPositive.ExtraToolCalls);
    }

    [TestMethod]
    public void TryGet_TTL过期_惰性移除并返回false()
    {
        var now = new DateTimeOffset(2026, 12, 19, 10, 0, 0, TimeSpan.Zero);
        var registry = new TurnBudgetOverrideRegistry(DefaultOptions(), () => now);
        registry.Grant("s1", 1, 1, "user");

        Assert.IsTrue(registry.TryGet("s1", out _));

        now = now.AddMinutes(31); // 超过 30 分钟 TTL
        Assert.IsFalse(registry.TryGet("s1", out _));
    }

    [TestMethod]
    public void TryGet_应用次数达上限_返回false()
    {
        var now = new DateTimeOffset(2026, 12, 19, 10, 0, 0, TimeSpan.Zero);
        var registry = new TurnBudgetOverrideRegistry(DefaultOptions(), () => now); // MaxPerTurn=1
        registry.Grant("s1", 1, 1, "user");

        Assert.IsTrue(registry.TryGet("s1", out var grant));
        registry.MarkUsed("s1");
        Assert.AreEqual(1, grant!.UsedCount);

        Assert.IsFalse(registry.TryGet("s1", out _), "应用一次后达到 OverrideMaxPerTurn，应失效");
    }

    [TestMethod]
    public void Grant_同会话重复写入_覆盖并重置使用计数()
    {
        var now = new DateTimeOffset(2026, 12, 19, 10, 0, 0, TimeSpan.Zero);
        var registry = new TurnBudgetOverrideRegistry(DefaultOptions(), () => now);

        var first = registry.Grant("s1", 3, 3, "user");
        registry.MarkUsed("s1");
        Assert.AreEqual(1, first!.UsedCount);

        var second = registry.Grant("s1", 5, 6, "api");
        Assert.AreNotSame(first, second);
        Assert.AreEqual(0, second!.UsedCount, "重复 Grant 应重置计数");
        Assert.AreEqual(5, second.ExtraRequests);
        Assert.AreEqual(6, second.ExtraToolCalls);
        Assert.AreEqual("api", second.Source);

        Assert.IsTrue(registry.TryGet("s1", out var current));
        Assert.AreSame(second, current);
    }

    [TestMethod]
    public void MarkUsed_会话不存在_不抛异常()
    {
        var registry = new TurnBudgetOverrideRegistry(DefaultOptions(), () => DateTimeOffset.UtcNow);
        registry.MarkUsed("not-exist");
    }

    [TestMethod]
    public void Remove_存在则移除_再次返回false()
    {
        var registry = new TurnBudgetOverrideRegistry(DefaultOptions(), () => DateTimeOffset.UtcNow);
        registry.Grant("s1", 1, 1, "user");

        Assert.IsTrue(registry.Remove("s1"));
        Assert.IsFalse(registry.TryGet("s1", out _));
        Assert.IsFalse(registry.Remove("s1"));
    }

    [TestMethod]
    public void TryGet_不递增UsedCount_连续读取仍为0()
    {
        var registry = new TurnBudgetOverrideRegistry(DefaultOptions(), () => DateTimeOffset.UtcNow);
        registry.Grant("s1", 1, 1, "user");

        Assert.IsTrue(registry.TryGet("s1", out var first));
        Assert.AreEqual(0, first!.UsedCount);
        Assert.IsTrue(registry.TryGet("s1", out var second));
        Assert.AreEqual(0, second!.UsedCount, "TryGet 只读取，实际应用由 MarkUsed 计数");
    }

    [TestMethod]
    public void TryGet_OverrideMaxPerTurn为0_兜底按1次()
    {
        var now = new DateTimeOffset(2026, 12, 19, 10, 0, 0, TimeSpan.Zero);
        var registry = new TurnBudgetOverrideRegistry(
            new TurnBudgetOptions { OverrideMaxPerTurn = 0 }, () => now);
        registry.Grant("s1", 1, 1, "user");

        registry.MarkUsed("s1");
        Assert.IsFalse(registry.TryGet("s1", out _), "MaxPerTurn<=0 应按 1 处理");
    }

    [TestMethod]
    public void Grant_TTL为0_兜底30分钟()
    {
        var now = new DateTimeOffset(2026, 12, 19, 10, 0, 0, TimeSpan.Zero);
        var registry = new TurnBudgetOverrideRegistry(
            new TurnBudgetOptions { OverrideTtlMinutes = 0 }, () => now);
        registry.Grant("s1", 1, 1, "user");

        Assert.IsTrue(registry.TryGet("s1", out _));
        now = now.AddMinutes(31);
        Assert.IsFalse(registry.TryGet("s1", out _));
    }

    [TestMethod]
    public void Evaluate_提额增量_放宽请求与工具软硬阈值()
    {
        var options = new TurnBudgetOptions
        {
            SoftRequests = 10,
            HardRequests = 16,
            SoftToolCalls = 15,
            HardToolCalls = 24
        };

        // 请求维度：18 无提额触 Hard；+8 后硬阈值 24、软阈值 18，恰好降为 Soft。
        var requests = new TurnBudgetState { Requests = 18, ToolCalls = 0 };
        Assert.AreEqual(TurnBudgetLevel.Hard, TurnBudgetPolicy.Evaluate(requests, options));
        Assert.AreEqual(TurnBudgetLevel.Soft,
            TurnBudgetPolicy.Evaluate(requests, options, new TurnBudgetOverride(8, 0)));

        // 工具维度：28 无提额触 Hard；+12 后硬阈值 36、软阈值 27，降为 Soft。
        var tools = new TurnBudgetState { Requests = 0, ToolCalls = 28 };
        Assert.AreEqual(TurnBudgetLevel.Hard, TurnBudgetPolicy.Evaluate(tools, options));
        Assert.AreEqual(TurnBudgetLevel.Soft,
            TurnBudgetPolicy.Evaluate(tools, options, new TurnBudgetOverride(0, 12)));

        // 增量不足以跨过软阈值时仍为 Hard（防滥用 clamp 后仍可能收敛）。
        var stillHard = new TurnBudgetState { Requests = 16, ToolCalls = 0 };
        Assert.AreEqual(TurnBudgetLevel.Hard,
            TurnBudgetPolicy.Evaluate(stillHard, options, new TurnBudgetOverride(0, 0)));
    }
}
