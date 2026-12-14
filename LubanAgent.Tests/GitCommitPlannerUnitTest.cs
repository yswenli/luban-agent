/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：GitCommitPlannerUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：GitCommitPlanner 勾选式统一提交命令计划纯函数（add/restore/commit 序列、MM 去重、冲突门禁）
*
*****************************************************************************/

using LubanAgentWebHost.Services.Git;

namespace LubanAgent.Tests;

/// <summary>
/// <see cref="GitCommitPlanner.Plan"/> 纯函数契约单测：把「勾选→add、未勾选已暂存→restore、
/// 末尾 commit」的命令序列与冲突/未知路径门禁钉死。
/// </summary>
/// <remarks>
/// 返回的是<b>命令参数数组序列</b>（不含 <c>git</c> 与 <c>-C &lt;root&gt;</c>，由执行层补），
/// 故逐项断言每个参数数组的元素；路径一律经 <c>--</c> 分隔且整段单元素（含空格不拆分）。
/// </remarks>
[TestClass]
public class GitCommitPlannerUnitTest
{
    // ---- 命令序列生成 ----

    [TestMethod]
    public void Plan_TwoUnstagedCheckedPlusOneStagedUnchecked_AddsThenRestoreThenCommit()
    {
        var entries = new[]
        {
            new GitStatusEntry("a.txt", ' ', 'M'),
            new GitStatusEntry("b.txt", ' ', 'M'),
            new GitStatusEntry("c.txt", 'M', ' '),
        };
        var checkedPaths = new[] { "a.txt", "b.txt" };

        var plan = GitCommitPlanner.Plan(entries, checkedPaths, "fix: 修复两处");

        Assert.AreEqual(4, plan.Count);
        AssertCommand(plan[0], "add", "--", "a.txt");
        AssertCommand(plan[1], "add", "--", "b.txt");
        AssertCommand(plan[2], "restore", "--staged", "--", "c.txt");
        AssertCommand(plan[3], "commit", "-m", "fix: 修复两处");
    }

    [TestMethod]
    public void Plan_AllCheckedIncludingStaged_NoRestoreAndAddOnlyUnstagedOrUntracked()
    {
        var entries = new[]
        {
            new GitStatusEntry("a.txt", ' ', 'M'),
            new GitStatusEntry("b.txt", 'M', ' '),
            new GitStatusEntry("c.txt", '?', '?'),
        };
        var checkedPaths = new[] { "a.txt", "b.txt", "c.txt" };

        var plan = GitCommitPlanner.Plan(entries, checkedPaths, "msg");

        Assert.AreEqual(3, plan.Count);
        AssertCommand(plan[0], "add", "--", "a.txt");
        AssertCommand(plan[1], "add", "--", "c.txt");
        AssertCommand(plan[2], "commit", "-m", "msg");
        foreach (var command in plan)
        {
            Assert.IsFalse(command.Contains("restore"), "全勾时不应出现 restore");
        }
    }

    [TestMethod]
    public void Plan_UntrackedChecked_AddWithPathAfterDoubleDash()
    {
        var entries = new[] { new GitStatusEntry("new.txt", '?', '?') };

        var plan = GitCommitPlanner.Plan(entries, new[] { "new.txt" }, "msg");

        Assert.AreEqual(2, plan.Count);
        AssertCommand(plan[0], "add", "--", "new.txt");
        AssertCommand(plan[1], "commit", "-m", "msg");
    }

    [TestMethod]
    public void Plan_UntrackedPathWithSpaces_StaysSingleArgument()
    {
        var entries = new[] { new GitStatusEntry("my draft file.txt", '?', '?') };

        var plan = GitCommitPlanner.Plan(entries, new[] { "my draft file.txt" }, "msg");

        Assert.AreEqual(2, plan.Count);
        var add = plan[0];
        Assert.AreEqual(3, add.Length, "add 命令应恰为 3 个参数");
        Assert.AreEqual("add", add[0]);
        Assert.AreEqual("--", add[1]);
        Assert.AreEqual("my draft file.txt", add[2], "含空格路径必须整段单元素，不拆分");
    }

    [TestMethod]
    public void Plan_MmCompositeSamePathTwice_Checked_AddOnlyOnce()
    {
        var entries = new[]
        {
            new GitStatusEntry("a.txt", 'M', 'M'),
            new GitStatusEntry("a.txt", 'M', 'M'),
        };

        var plan = GitCommitPlanner.Plan(entries, new[] { "a.txt" }, "msg");

        Assert.AreEqual(2, plan.Count);
        AssertCommand(plan[0], "add", "--", "a.txt");
        AssertCommand(plan[1], "commit", "-m", "msg");
    }

    [TestMethod]
    public void Plan_MmCompositeSamePathTwice_Unchecked_RestoreOnlyOnce()
    {
        var entries = new[]
        {
            new GitStatusEntry("a.txt", 'M', 'M'),
            new GitStatusEntry("a.txt", 'M', 'M'),
        };

        var plan = GitCommitPlanner.Plan(entries, Array.Empty<string>(), "msg");

        Assert.AreEqual(2, plan.Count);
        AssertCommand(plan[0], "restore", "--staged", "--", "a.txt");
        AssertCommand(plan[1], "commit", "-m", "msg");
    }

    // ---- 校验门禁 ----

    [TestMethod]
    public void Plan_EmptyMessage_ThrowsArgumentException()
    {
        var entries = new[] { new GitStatusEntry("a.txt", ' ', 'M') };

        Assert.ThrowsExactly<ArgumentException>(
            () => GitCommitPlanner.Plan(entries, new[] { "a.txt" }, string.Empty));
        Assert.ThrowsExactly<ArgumentException>(
            () => GitCommitPlanner.Plan(entries, new[] { "a.txt" }, "   "));
    }

    [TestMethod]
    public void Plan_NullMessage_ThrowsArgumentException()
    {
        var entries = new[] { new GitStatusEntry("a.txt", ' ', 'M') };

        Assert.ThrowsExactly<ArgumentException>(
            () => GitCommitPlanner.Plan(entries, new[] { "a.txt" }, null));
    }

    [TestMethod]
    public void Plan_UnmergedEntry_ThrowsInvalidOperationExceptionEvenWithEmptyChecked()
    {
        var entries = new[]
        {
            new GitStatusEntry("conflict.txt", 'U', 'U'),
            new GitStatusEntry("a.txt", ' ', 'M'),
        };

        Assert.ThrowsExactly<InvalidOperationException>(
            () => GitCommitPlanner.Plan(entries, Array.Empty<string>(), "msg"));
    }

    [TestMethod]
    public void Plan_CheckedPathNotInEntries_ThrowsArgumentException()
    {
        var entries = new[] { new GitStatusEntry("a.txt", ' ', 'M') };

        Assert.ThrowsExactly<ArgumentException>(
            () => GitCommitPlanner.Plan(entries, new[] { "a.txt", "ghost.txt" }, "msg"));
    }

    [TestMethod]
    public void Plan_NullEntries_ThrowsArgumentNullException()
    {
        Assert.ThrowsExactly<ArgumentNullException>(
            () => GitCommitPlanner.Plan(null!, new[] { "a.txt" }, "msg"));
    }

    [TestMethod]
    public void Plan_NullCheckedPaths_ThrowsArgumentNullException()
    {
        var entries = new[] { new GitStatusEntry("a.txt", ' ', 'M') };

        Assert.ThrowsExactly<ArgumentNullException>(
            () => GitCommitPlanner.Plan(entries, null!, "msg"));
    }

    // ---- 断言辅助 ----

    /// <summary>逐项断言一条命令的参数数组（个数与每个元素）。</summary>
    private static void AssertCommand(string[] actual, params string[] expected)
    {
        Assert.AreEqual(expected.Length, actual.Length, "命令参数个数不符：" + string.Join(' ', actual));
        for (var i = 0; i < expected.Length; i++)
        {
            Assert.AreEqual(expected[i], actual[i], $"第 {i} 个参数不符（实际：{string.Join(' ', actual)}）");
        }
    }
}
