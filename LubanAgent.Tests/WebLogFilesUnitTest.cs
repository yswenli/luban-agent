/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.NET 10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WebLogFilesUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：日志文件白名单、分组与目录边界
*
*****************************************************************************/

using LubanAgentWebHost.Models;
using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class WebLogFilesUnitTest
{
    private string _directory = string.Empty;

    [TestInitialize]
    public void Setup()
    {
        _directory = Path.Combine(Path.GetTempPath(), "luban-log-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(_directory);
    }

    [TestCleanup]
    public void Cleanup()
    {
        try
        {
            Directory.Delete(_directory, recursive: true);
        }
        catch (IOException)
        {
        }
    }

    [TestMethod]
    [DataRow("info.txt", true)]
    [DataRow("info_20261213.txt", true)]
    [DataRow("info_20261213_2.txt", true)]
    [DataRow("calllog.txt", true)]
    [DataRow("llm-audit-20261214.jsonl", false)]
    [DataRow("other.txt", false)]
    [DataRow("../info.txt", false)]
    [DataRow("info_20261399.txt", false)]
    [DataRow("info_20261213.log", false)]
    public void TryResolve_AppliesLogWhitelist(string name, bool expected)
    {
        var location = new LogLocation(WebLogFiles.LogSource, _directory);
        if (expected)
        {
            File.WriteAllText(Path.Combine(_directory, name), "x");
        }

        Assert.AreEqual(expected, WebLogFiles.TryResolve(location, name, out _));
    }

    [TestMethod]
    public void TryResolve_AllowsTrailingDirectorySeparator()
    {
        File.WriteAllText(Path.Combine(_directory, "info.txt"), "x");
        var location = new LogLocation(
            WebLogFiles.LogSource,
            _directory + Path.DirectorySeparatorChar);

        Assert.IsTrue(WebLogFiles.TryResolve(location, "info.txt", out var fullPath));
        Assert.IsTrue(File.Exists(fullPath));
    }

    [TestMethod]
    public void TryResolve_AuditUsesAuditWhitelist()
    {
        File.WriteAllText(Path.Combine(_directory, "llm-audit-20261214.jsonl"), "{}");
        var location = new LogLocation(WebLogFiles.AuditSource, _directory);

        Assert.IsTrue(WebLogFiles.TryResolve(location, "llm-audit-20261214.jsonl", out _));
        Assert.IsFalse(WebLogFiles.TryResolve(location, "info.txt", out _));
    }

    [TestMethod]
    public void TryResolve_RejectsReparsePoint()
    {
        var target = Path.Combine(_directory, "info.txt");
        var link = Path.Combine(_directory, "warn.txt");
        File.WriteAllText(target, "x");

        try
        {
            File.CreateSymbolicLink(link, target);
        }
        catch (Exception ex) when (ex is UnauthorizedAccessException or IOException or PlatformNotSupportedException)
        {
            Assert.Inconclusive("当前环境无法创建符号链接：" + ex.Message);
            return;
        }

        var location = new LogLocation(WebLogFiles.LogSource, _directory);
        Assert.IsFalse(WebLogFiles.TryResolve(location, "warn.txt", out _));
    }

    [TestMethod]
    public void Classify_MapsKindAndGroup()
    {
        var log = new LogLocation(WebLogFiles.LogSource, _directory);
        var audit = new LogLocation(WebLogFiles.AuditSource, _directory);

        Assert.IsTrue(WebLogFiles.IsActive("info.txt"));
        Assert.IsFalse(WebLogFiles.IsActive("info_20261213.txt"));
        Assert.AreEqual("error", WebLogFiles.KindOf(log, "error_20261212.txt"));
        Assert.AreEqual("call", WebLogFiles.KindOf(log, "calllog.txt"));
        Assert.AreEqual("audit", WebLogFiles.KindOf(audit, "llm-audit-20261214.jsonl"));
        Assert.AreEqual("active", WebLogFiles.GroupOf(log, "warn.txt"));
        Assert.AreEqual("archive", WebLogFiles.GroupOf(log, "warn_20261213.txt"));
        Assert.AreEqual("audit", WebLogFiles.GroupOf(audit, "llm-audit-20261214.jsonl"));
    }

    [TestMethod]
    public void ResolveLocations_KeepsBothSourcesEvenWhenSameDirectory()
    {
        var locations = WebLogFiles.ResolveLocations(null, null);

        Assert.AreEqual(2, locations.Count);
        Assert.AreEqual(WebLogFiles.LogSource, locations[0].Source);
        Assert.AreEqual(WebLogFiles.AuditSource, locations[1].Source);
        Assert.AreEqual(locations[0].Directory, locations[1].Directory);
    }
}