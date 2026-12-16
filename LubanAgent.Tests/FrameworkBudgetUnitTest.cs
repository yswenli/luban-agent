/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：FrameworkBudgetUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：框架侧 token 预算改造的回归测试：Read 原生行数/字符预算、TodoWrite 增量合并。
*
*      只用临时目录与纯内存状态，不访问网络、不启动 Agent。
*
*****************************************************************************/

using LuBan.AIAgent.Abstractions;
using LuBan.AIAgent.Configuration;
using LuBan.AIAgent.Hosting;
using LuBan.AIAgent.Tools.FileSystem;
using LuBan.AIAgent.Infrastructure;
using LuBan.AIAgent.Tools.Script;
using LuBan.AIAgent.Tools.Todo;
using System.Text.Json;

namespace LubanAgent.Tests;

[TestClass]
public class FrameworkBudgetUnitTest
{
    private string _tempRoot = string.Empty;

    [TestInitialize]
    public void Setup()
    {
        _tempRoot = Path.Combine(Path.GetTempPath(), "luban-fw-budget-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(_tempRoot);
    }

    [TestCleanup]
    public void Cleanup()
    {
        try
        {
            if (Directory.Exists(_tempRoot)) Directory.Delete(_tempRoot, recursive: true);
        }
        catch (IOException)
        {
            // 临时目录清理失败不影响断言结论
        }
    }

    // ---------------- Read 原生预算 ----------------

    [TestMethod]
    public async Task Read_不传limit时按默认行数截断并给出续读offset()
    {
        var file = WriteLines("many.txt", 1000);

        var group = new FileSystemToolGroup(
            new AlwaysAllowConfirmation(),
            new FileSystemToolOptions { DefaultReadLines = 800, MaxReadLines = 2000, MaxReadChars = 96 * 1024 });

        var result = await group.ReadFileAsync(file);

        Assert.IsTrue(result.IsSuccess);
        StringAssert.Contains(result.Data!, "[分页] 本次返回第 1-800 行", "默认应只返回配置的 800 行");
        StringAssert.Contains(result.Data!, "offset=801", "应提示下一次续读的 offset");
    }

    [TestMethod]
    public async Task Read_显式limit不得超过最大行数()
    {
        var file = WriteLines("many.txt", 1000);

        var group = new FileSystemToolGroup(
            new AlwaysAllowConfirmation(),
            new FileSystemToolOptions { DefaultReadLines = 800, MaxReadLines = 900, MaxReadChars = 96 * 1024 });

        var result = await group.ReadFileAsync(file, limit: 5000);

        Assert.IsTrue(result.IsSuccess);
        StringAssert.Contains(result.Data!, "[分页] 本次返回第 1-900 行", "limit 应被 MaxReadLines 夹到 900");
    }

    [TestMethod]
    public async Task Read_字符预算优先于行数预算()
    {
        var file = WriteLines("wide.txt", 100, lineWidth: 200);

        var group = new FileSystemToolGroup(
            new AlwaysAllowConfirmation(),
            new FileSystemToolOptions { DefaultReadLines = 100, MaxReadLines = 200, MaxReadChars = 4096 });

        var result = await group.ReadFileAsync(file);

        Assert.IsTrue(result.IsSuccess);
        Assert.IsTrue(result.Data!.Length < 4096 + 512,
            $"字符预算是 4096，实际返回 {result.Data!.Length} 字符，说明没有按字符截断");
        StringAssert.Contains(result.Data!, "[分页] 本次返回第 1-");
    }

    // ---------------- Grep / Glob 结果上限 ----------------

    [TestMethod]
    public async Task Grep_单行超长按配置截断()
    {
        var file = Path.Combine(_tempRoot, "long.js");
        await File.WriteAllTextAsync(file, new string('x', 2000));

        var group = new FileSystemToolGroup(
            new AlwaysAllowConfirmation(),
            new FileSystemToolOptions { MaxGrepLineChars = 100, MaxGrepResults = 3 });

        var result = await group.GrepAsync(_tempRoot, "x", maxResults: 100);

        Assert.IsTrue(result.IsSuccess);
        StringAssert.Contains(result.Data!, "[单行已截断", "超长单行应被截断并标注");
        Assert.IsTrue(result.Data!.Length < 1000,
            $"单行 2000 字符应截到 100 字符以内，实际结果长度 {result.Data!.Length}");
    }

    [TestMethod]
    public async Task Glob_结果条数收敛到配置上限()
    {
        for (var i = 0; i < 10; i++)
        {
            await File.WriteAllTextAsync(Path.Combine(_tempRoot, $"f{i}.txt"), "x");
        }

        var group = new FileSystemToolGroup(
            new AlwaysAllowConfirmation(),
            new FileSystemToolOptions { MaxSearchResults = 3 });

        var result = await group.SearchFilesAsync(_tempRoot, "*.txt", maxResults: 100);

        Assert.IsTrue(result.IsSuccess);
        StringAssert.Contains(result.Data!, "找到 3 个匹配文件", "模型传入的 maxResults 应被配置上限夹住");
    }

    // ---------------- Bash 大输出落盘 ----------------

    [TestMethod]
    public async Task Bash_大输出落盘并只保留头尾()
    {
        var group = new ScriptToolGroup(
            new ScriptToolOptions
            {
                ForegroundOutputSpillChars = 1000,
                ForegroundOutputHeadChars = 200,
                ForegroundOutputTailChars = 100,
                DefaultTimeout = 60_000
            },
            new ProcessRunner(),
            new LuaScriptRunner(),
            new ShellEnvironmentDetector(),
            new AlwaysAllowConfirmation());

        // echo 在 pwsh / bash / cmd 下都可用；用重复参数制造超过阈值的输出
        var command = "echo " + string.Join(" ", Enumerable.Repeat("abcdef", 3000));
        var result = await group.RunShellAsync(command);

        try
        {
            Assert.IsTrue(result.IsSuccess, result.Message);
            StringAssert.Contains(result.Data!, "\"stdoutLog\"", "大输出应把完整日志路径写进结果");
            StringAssert.Contains(result.Data!, "已省略", "内联部分应标注省略字符数");
            Assert.IsTrue(result.Data!.Length < 5000,
                $"内联结果应只保留头尾，实际 {result.Data!.Length} 字符");

            using var document = JsonDocument.Parse(result.Data!);
            if (document.RootElement.TryGetProperty("stdoutLog", out var logPath)
                && logPath.ValueKind == JsonValueKind.String
                && File.Exists(logPath.GetString()))
            {
                var full = await File.ReadAllTextAsync(logPath.GetString()!);
                Assert.IsTrue(full.Length > 10_000, "落盘日志应保留完整输出");
                File.Delete(logPath.GetString()!);
            }
        }
        finally
        {
            // 落盘目录为空时顺手清理，避免测试残留
            var dir = Path.Combine(Path.GetTempPath(), "luban-agent", "shells");
            if (Directory.Exists(dir) && !Directory.EnumerateFileSystemEntries(dir).Any())
            {
                Directory.Delete(dir);
            }
        }
    }

    // ---------------- 统一 token 估算 ----------------

    [TestMethod]
    public void TokenEstimation_中文按1字符1token其余按4字符1token()
    {
        Assert.AreEqual(0, TokenEstimation.EstimateTokens(null));
        Assert.AreEqual(3, TokenEstimation.EstimateTokens("中文ab"), "2 个 CJK + 2 个 ASCII = 2 + 1");
        Assert.AreEqual(3, TokenEstimation.EstimateTokens("中文abcd"), "2 个 CJK + 4 个 ASCII = 2 + 1");
        Assert.AreEqual(1, TokenEstimation.EstimateTokens("abcd"), "4 个 ASCII = 1 token");
    }

    // ---------------- TodoWrite 增量 ----------------

    [TestMethod]
    public async Task TodoWrite_merge只传变更项并保留其余项()
    {
        var scope = "scope-" + Guid.NewGuid().ToString("N");
        var group = new TodoToolGroup(scopeKeyProvider: () => scope);

        var first = await group.TodoWriteAsync(
        [
            new TodoItem { Content = "补单元测试", Status = "pending" },
            new TodoItem { Content = "补文档", Status = "pending" },
        ], mode: "replace");
        Assert.IsTrue(first.IsSuccess);

        var merged = await group.TodoWriteAsync(
            [new TodoItem { Content = "补单元测试", Status = "completed" }],
            mode: "merge");

        Assert.IsTrue(merged.IsSuccess);
        StringAssert.Contains(merged.Data!, "1/2 已完成", "merge 应保留未提及的项");
        StringAssert.Contains(merged.Data!, "- [t1] [x] 补单元测试");
        StringAssert.Contains(merged.Data!, "- [t2] [ ] 补文档", "未提及的项不应被丢弃");
    }

    [TestMethod]
    public async Task TodoWrite_merge可顺手移除已完成项()
    {
        var scope = "scope-" + Guid.NewGuid().ToString("N");
        var group = new TodoToolGroup(scopeKeyProvider: () => scope);

        await group.TodoWriteAsync(
        [
            new TodoItem { Content = "补单元测试", Status = "completed" },
            new TodoItem { Content = "补文档", Status = "pending" },
        ], mode: "replace");

        var merged = await group.TodoWriteAsync(
            [new TodoItem { Content = "补文档", Status = "in_progress", ActiveForm = "正在补文档" }],
            mode: "merge",
            removeCompleted: true);

        Assert.IsTrue(merged.IsSuccess);
        Assert.IsFalse(merged.Data!.Contains("补单元测试"), "removeCompleted 应剔除已完成项");
        StringAssert.Contains(merged.Data!, "正在补文档");
    }

    [TestMethod]
    public async Task TodoWrite_未知mode直接失败()
    {
        var group = new TodoToolGroup(scopeKeyProvider: () => "scope-" + Guid.NewGuid().ToString("N"));

        var result = await group.TodoWriteAsync([new TodoItem { Content = "补文档" }], mode: "append");

        Assert.IsFalse(result.IsSuccess);
        StringAssert.Contains(result.Message!, "replace");
    }

    [TestMethod]
    public async Task TodoWrite_replace仍为整体覆盖()
    {
        var scope = "scope-" + Guid.NewGuid().ToString("N");
        var group = new TodoToolGroup(scopeKeyProvider: () => scope);

        await group.TodoWriteAsync(
        [
            new TodoItem { Content = "A", Status = "pending" },
            new TodoItem { Content = "B", Status = "pending" },
        ], mode: "replace");

        var replaced = await group.TodoWriteAsync([new TodoItem { Content = "C", Status = "pending" }], mode: "replace");

        Assert.IsTrue(replaced.IsSuccess);
        Assert.IsFalse(replaced.Data!.Contains("A"), "replace 不应保留旧项");
        StringAssert.Contains(replaced.Data!, "C");
    }

    private string WriteLines(string name, int count, int lineWidth = 40)
    {
        var path = Path.Combine(_tempRoot, name);
        var content = string.Join("\n", Enumerable.Range(1, count)
            .Select(i => $"line-{i:0000}" + new string('x', Math.Max(0, lineWidth - 9))));
        File.WriteAllText(path, content + "\n");
        return path;
    }

    /// <summary>永远允许的确认服务桩：只读测试不关心确认流程。</summary>
    private sealed class AlwaysAllowConfirmation : IToolConfirmationService
    {
        public Task<EnumConfirmationOutcome> EvaluateAsync(
            string toolName, string? path, IReadOnlyDictionary<string, object?> arguments)
            => Task.FromResult(EnumConfirmationOutcome.Allowed);

        public Task<bool> RequestConfirmation(string toolName, IReadOnlyDictionary<string, object?> arguments)
            => Task.FromResult(true);

        public Task<bool> TryConfirmByPath(
            string toolName, string path, IReadOnlyDictionary<string, object?> arguments)
            => Task.FromResult(true);

        public HashSet<string> AutoConfirmTools { get; set; } = new();

        public HashSet<string> AlwaysConfirmTools { get; set; } = new();

        public HashSet<string> ReadOnlyTools { get; set; } = new();

        public string FormatArguments(IReadOnlyDictionary<string, object?> arguments, int maxLength = 200)
            => string.Empty;
    }
}
