/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： FrameworkBudgetUnitTest
*描述：框架侧 token 预算改造的回归测试：Read 原生行数/字符预算、TodoWrite 增量合并。
*      只用临时目录与纯内存状态，不访问网络、不启动 Agent。
*
*****************************************************************************/

using LuBan.AIAgent.Abstractions;
using LuBan.AIAgent.Configuration;
using LuBan.AIAgent.Tools.FileSystem;
using LuBan.AIAgent.Tools.Todo;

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

    // ---------------- TodoWrite 增量 ----------------

    [TestMethod]
    public void TodoWrite_merge只传变更项并保留其余项()
    {
        var scope = "scope-" + Guid.NewGuid().ToString("N");
        var group = new TodoToolGroup(() => scope);

        var first = group.TodoWriteAsync(
        [
            new TodoItem { Content = "补单元测试", Status = "pending" },
            new TodoItem { Content = "补文档", Status = "pending" },
        ]);
        Assert.IsTrue(first.IsSuccess);

        var merged = group.TodoWriteAsync(
            [new TodoItem { Content = "补单元测试", Status = "completed" }],
            mode: "merge");

        Assert.IsTrue(merged.IsSuccess);
        StringAssert.Contains(merged.Data!, "1/2 已完成", "merge 应保留未提及的项");
        StringAssert.Contains(merged.Data!, "补文档", "未提及的项不应被丢弃");
        StringAssert.Contains(merged.Data!, "增量合并");
    }

    [TestMethod]
    public void TodoWrite_merge可顺手移除已完成项()
    {
        var scope = "scope-" + Guid.NewGuid().ToString("N");
        var group = new TodoToolGroup(() => scope);

        group.TodoWriteAsync(
        [
            new TodoItem { Content = "补单元测试", Status = "completed" },
            new TodoItem { Content = "补文档", Status = "pending" },
        ]);

        var merged = group.TodoWriteAsync(
            [new TodoItem { Content = "补文档", Status = "in_progress", ActiveForm = "正在补文档" }],
            mode: "merge",
            removeCompleted: true);

        Assert.IsTrue(merged.IsSuccess);
        Assert.IsFalse(merged.Data!.Contains("补单元测试"), "removeCompleted 应剔除已完成项");
        StringAssert.Contains(merged.Data!, "正在补文档");
    }

    [TestMethod]
    public void TodoWrite_未知mode直接失败()
    {
        var group = new TodoToolGroup(() => "scope-" + Guid.NewGuid().ToString("N"));

        var result = group.TodoWriteAsync([new TodoItem { Content = "补文档" }], mode: "append");

        Assert.IsFalse(result.IsSuccess);
        StringAssert.Contains(result.Message!, "replace");
    }

    [TestMethod]
    public void TodoWrite_replace仍为整体覆盖()
    {
        var scope = "scope-" + Guid.NewGuid().ToString("N");
        var group = new TodoToolGroup(() => scope);

        group.TodoWriteAsync(
        [
            new TodoItem { Content = "A", Status = "pending" },
            new TodoItem { Content = "B", Status = "pending" },
        ]);

        var replaced = group.TodoWriteAsync([new TodoItem { Content = "C", Status = "pending" }]);

        Assert.IsTrue(replaced.IsSuccess);
        Assert.IsFalse(replaced.Data!.Contains("A"), "默认 replace 不应保留旧项");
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
