/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：UsageBreakdownServiceUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*创建人：yswenli
*创建时间：2026/12/18
*描述：输入构成 P0 聚合服务 UsageBreakdownService 的纯逻辑测试：
*      字符份额分配、权威总量锚定、缓存同比例估算、会话/用途过滤、
*      取整尾差修正与审计缺失降级。
*
*****************************************************************************/

using LubanAgentWebHost.Models;
using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class UsageBreakdownServiceUnitTest
{
    /// <summary>构造一个独立临时审计目录（每个用例唯一，避免静态缓存与文件互相干扰）。</summary>
    private static string NewAuditDir()
    {
        var dir = Path.Combine(Path.GetTempPath(), "ubd-test-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(dir);
        return dir;
    }

    private static void WriteAudit(string dir, params string[] lines)
        => File.WriteAllLines(Path.Combine(dir, "llm-audit-20261218.jsonl"), lines);

    /// <summary>构造一行审计 JSONL；purpose 传 null 时省略该字段（模拟旧行缺省）。</summary>
    private static string AuditRow(
        string session,
        string? purpose,
        long input,
        long systemChars,
        long instructionsChars,
        long toolsChars,
        long historyChars,
        long toolResultChars)
    {
        var purposePart = purpose is null ? string.Empty : $",\"purpose\":\"{purpose}\"";
        return $"{{\"session\":\"{session}\"{purposePart},\"input\":{input}," +
               $"\"systemChars\":{systemChars},\"instructionsChars\":{instructionsChars}," +
               $"\"toolsChars\":{toolsChars},\"historyChars\":{historyChars},\"toolResultChars\":{toolResultChars}}}";
    }

    private static long InputOf(InputBreakdownDto dto, string key)
        => dto.Items.First(i => i.Key == key).InputTokens;

    private static long? CachedOf(InputBreakdownDto dto, string key)
        => dto.Items.First(i => i.Key == key).CachedTokens;

    [TestMethod]
    public void 份额分配_按字符权重且分项之和等于权威总量()
    {
        var dir = NewAuditDir();
        try
        {
            // system=100+100=200，toolDefinition=300，history=200，toolResult=300，合计 1000 字符
            WriteAudit(dir, AuditRow("s-share", "turn", 1000, 100, 100, 300, 200, 300));

            var dto = UsageBreakdownService.Aggregate("s-share", 1000, 0, dir);

            Assert.IsTrue(dto.Available);
            Assert.AreEqual(1000L, dto.InputTotal);
            Assert.AreEqual(4, dto.Items.Count);
            Assert.AreEqual(200L, InputOf(dto, "system"));
            Assert.AreEqual(300L, InputOf(dto, "toolDefinition"));
            Assert.AreEqual(200L, InputOf(dto, "history"));
            Assert.AreEqual(300L, InputOf(dto, "toolResult"));
            Assert.AreEqual(1000L, dto.Items.Sum(i => i.InputTokens));
        }
        finally
        {
            TryDelete(dir);
        }
    }

    [TestMethod]
    public void 权威锚定_审计和与权威不一致时等比缩放()
    {
        var dir = NewAuditDir();
        try
        {
            // 审计 input 和为 1000，逐轮权威为 2000：scale=2，分项之和必须等于 2000
            WriteAudit(dir, AuditRow("s-anchor", "turn", 1000, 100, 100, 300, 200, 300));

            var dto = UsageBreakdownService.Aggregate("s-anchor", 2000, 0, dir);

            Assert.IsTrue(dto.Available);
            Assert.AreEqual(2000L, dto.InputTotal);
            Assert.AreEqual(400L, InputOf(dto, "system"));
            Assert.AreEqual(600L, InputOf(dto, "toolDefinition"));
            Assert.AreEqual(400L, InputOf(dto, "history"));
            Assert.AreEqual(600L, InputOf(dto, "toolResult"));
            Assert.AreEqual(2000L, dto.Items.Sum(i => i.InputTokens));
        }
        finally
        {
            TryDelete(dir);
        }
    }

    [TestMethod]
    public void 缓存分项_按输入份额同比例估算且之和等于权威缓存()
    {
        var dir = NewAuditDir();
        try
        {
            WriteAudit(dir, AuditRow("s-cached", "turn", 1000, 100, 100, 300, 200, 300));

            var dto = UsageBreakdownService.Aggregate("s-cached", 1000, 500, dir);

            Assert.IsTrue(dto.Available);
            Assert.IsTrue(dto.CachedEstimated);
            Assert.AreEqual(500L, dto.CachedTotal);
            Assert.AreEqual(100L, CachedOf(dto, "system"));
            Assert.AreEqual(150L, CachedOf(dto, "toolDefinition"));
            Assert.AreEqual(100L, CachedOf(dto, "history"));
            Assert.AreEqual(150L, CachedOf(dto, "toolResult"));
            Assert.AreEqual(500L, dto.Items.Sum(i => i.CachedTokens ?? 0));
        }
        finally
        {
            TryDelete(dir);
        }
    }

    [TestMethod]
    public void 会话与用途过滤_异会话和辅助回合不计入()
    {
        var dir = NewAuditDir();
        try
        {
            WriteAudit(dir,
                AuditRow("s-filter", "turn", 1000, 1000, 0, 0, 0, 0),
                AuditRow("other-session", "turn", 1000, 1000, 0, 0, 0, 0),
                AuditRow("s-filter", "compaction", 1000, 1000, 0, 0, 0, 0));

            var dto = UsageBreakdownService.Aggregate("s-filter", 1000, 0, dir);

            Assert.IsTrue(dto.Available);
            Assert.AreEqual(1, dto.Items.Count);
            Assert.AreEqual("system", dto.Items[0].Key);
            Assert.AreEqual(1000L, dto.Items[0].InputTokens);
        }
        finally
        {
            TryDelete(dir);
        }
    }

    [TestMethod]
    public void 无权威缓存时_缓存分项全部为空()
    {
        var dir = NewAuditDir();
        try
        {
            WriteAudit(dir, AuditRow("s-nocache", "turn", 1000, 100, 100, 300, 200, 300));

            var dto = UsageBreakdownService.Aggregate("s-nocache", 1000, 0, dir);

            Assert.IsTrue(dto.Available);
            Assert.AreEqual(0L, dto.CachedTotal);
            Assert.IsTrue(dto.Items.All(i => i.CachedTokens is null));
        }
        finally
        {
            TryDelete(dir);
        }
    }

    [TestMethod]
    public void 取整尾差_补到最大项使分项之和严格等于总量()
    {
        var dir = NewAuditDir();
        try
        {
            // 四类字符各 1（合计 4），input=1001：每类 250.25 取整 250，尾差 1 补到首个最大项 system
            WriteAudit(dir, AuditRow("s-round", "turn", 1001, 1, 0, 1, 1, 1));

            var dto = UsageBreakdownService.Aggregate("s-round", 1001, 0, dir);

            Assert.IsTrue(dto.Available);
            Assert.AreEqual(1001L, dto.Items.Sum(i => i.InputTokens));
            Assert.AreEqual(251L, InputOf(dto, "system"));
            Assert.AreEqual(250L, InputOf(dto, "toolDefinition"));
            Assert.AreEqual(250L, InputOf(dto, "history"));
            Assert.AreEqual(250L, InputOf(dto, "toolResult"));
        }
        finally
        {
            TryDelete(dir);
        }
    }

    [TestMethod]
    public void 审计缺失_目录不存在或无文件或全坏行均降级不可用()
    {
        // 1) 目录不存在
        var missing = Path.Combine(Path.GetTempPath(), "ubd-missing-" + Guid.NewGuid().ToString("N"));
        var dtoMissing = UsageBreakdownService.Aggregate("s-missing", 123, 45, missing);
        Assert.IsFalse(dtoMissing.Available);
        Assert.AreEqual(0, dtoMissing.Items.Count);
        Assert.AreEqual(123L, dtoMissing.InputTotal);
        Assert.AreEqual(45L, dtoMissing.CachedTotal);

        // 2) 目录存在但无审计文件
        var empty = NewAuditDir();
        try
        {
            var dtoEmpty = UsageBreakdownService.Aggregate("s-empty", 100, 0, empty);
            Assert.IsFalse(dtoEmpty.Available);
            Assert.AreEqual(0, dtoEmpty.Items.Count);
        }
        finally
        {
            TryDelete(empty);
        }

        // 3) 有文件但全是坏 JSON / 不匹配会话
        var bad = NewAuditDir();
        try
        {
            WriteAudit(bad, "{not-json", AuditRow("other", "turn", 100, 100, 0, 0, 0, 0));
            var dtoBad = UsageBreakdownService.Aggregate("s-bad", 100, 0, bad);
            Assert.IsFalse(dtoBad.Available);
            Assert.AreEqual(0, dtoBad.Items.Count);
        }
        finally
        {
            TryDelete(bad);
        }
    }

    private static void TryDelete(string dir)
    {
        try
        {
            if (Directory.Exists(dir))
            {
                Directory.Delete(dir, recursive: true);
            }
        }
        catch
        {
            // 临时目录清理失败不影响测试结论
        }
    }
}
