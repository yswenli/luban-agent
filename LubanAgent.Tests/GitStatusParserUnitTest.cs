/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：GitStatusParserUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：GitStatusParser porcelain 状态解析纯函数（XY 三态/MM 复合态/rename 新路径/引号路径）
*
*****************************************************************************/

using LubanAgentWebHost.Services.Git;

namespace LubanAgent.Tests;

[TestClass]
public class GitStatusParserUnitTest
{
    // ---- XY 三态判定 ----

    [TestMethod]
    public void Parse_Untracked_MarksUntrackedOnly()
    {
        var entries = GitStatusParser.Parse("?? file.txt");

        Assert.AreEqual(1, entries.Count);
        Assert.AreEqual("file.txt", entries[0].Path);
        Assert.AreEqual('?', entries[0].X);
        Assert.AreEqual('?', entries[0].Y);
        Assert.IsTrue(entries[0].Untracked);
        Assert.IsFalse(entries[0].Staged);
        Assert.IsFalse(entries[0].Unstaged);
        Assert.IsFalse(entries[0].Partial);
    }

    [TestMethod]
    public void Parse_StagedOnly_MarksStagedNotUnstaged()
    {
        var entries = GitStatusParser.Parse("M  a.txt");

        Assert.AreEqual(1, entries.Count);
        Assert.AreEqual("a.txt", entries[0].Path);
        Assert.AreEqual('M', entries[0].X);
        Assert.AreEqual(' ', entries[0].Y);
        Assert.IsTrue(entries[0].Staged);
        Assert.IsFalse(entries[0].Unstaged);
        Assert.IsFalse(entries[0].Untracked);
        Assert.IsFalse(entries[0].Partial);
    }

    [TestMethod]
    public void Parse_UnstagedOnly_MarksUnstagedNotStaged()
    {
        var entries = GitStatusParser.Parse(" M b.txt");

        Assert.AreEqual(1, entries.Count);
        Assert.AreEqual("b.txt", entries[0].Path);
        Assert.AreEqual(' ', entries[0].X);
        Assert.AreEqual('M', entries[0].Y);
        Assert.IsFalse(entries[0].Staged);
        Assert.IsTrue(entries[0].Unstaged);
        Assert.IsFalse(entries[0].Untracked);
        Assert.IsFalse(entries[0].Partial);
    }

    [TestMethod]
    public void Parse_MM_PartialMarksBothStagedAndUnstaged()
    {
        var entries = GitStatusParser.Parse("MM c.txt");

        Assert.AreEqual(1, entries.Count);
        Assert.AreEqual("c.txt", entries[0].Path);
        Assert.IsTrue(entries[0].Partial);
        Assert.IsTrue(entries[0].Staged);
        Assert.IsTrue(entries[0].Unstaged);
        Assert.IsFalse(entries[0].Untracked);
    }

    [TestMethod]
    public void Parse_AddDeleteStatusCodes_StagedUnstagedJudgedCorrectly()
    {
        var entries = GitStatusParser.Parse("A  new.txt\n D gone.txt\nD  gone2.txt");

        Assert.AreEqual(3, entries.Count);

        // A 新增已进索引
        Assert.AreEqual("new.txt", entries[0].Path);
        Assert.IsTrue(entries[0].Staged);
        Assert.IsFalse(entries[0].Unstaged);

        // 工作区删除（未暂存）
        Assert.AreEqual("gone.txt", entries[1].Path);
        Assert.IsFalse(entries[1].Staged);
        Assert.IsTrue(entries[1].Unstaged);

        // 删除已进索引
        Assert.AreEqual("gone2.txt", entries[2].Path);
        Assert.IsTrue(entries[2].Staged);
        Assert.IsFalse(entries[2].Unstaged);
    }

    // ---- 合并冲突 ----

    [TestMethod]
    public void Parse_UnmergedStatusCodes_AllMarkUnmerged()
    {
        var entries = GitStatusParser.Parse("UU con.txt\nAA con2.txt\nDD x1\nAU x2\nUD x3\nUA x4\nDU x5");

        Assert.AreEqual(7, entries.Count);
        foreach (var entry in entries)
        {
            Assert.IsTrue(entry.Unmerged, entry.Path);
            Assert.IsFalse(entry.Untracked, entry.Path);
        }

        Assert.AreEqual("con.txt", entries[0].Path);
        Assert.AreEqual("con2.txt", entries[1].Path);
    }

    // ---- rename / copy 取新路径 ----

    [TestMethod]
    public void Parse_RenameStaged_TakesNewPath()
    {
        var entries = GitStatusParser.Parse("R  old.txt -> new.txt");

        Assert.AreEqual(1, entries.Count);
        Assert.AreEqual("new.txt", entries[0].Path);
        Assert.IsTrue(entries[0].Staged);
        Assert.IsFalse(entries[0].Unstaged);
    }

    [TestMethod]
    public void Parse_RenameWithUnstagedModify_TakesNewPath()
    {
        // RM：重命名已暂存 + 新路径又有未暂存改动
        var entries = GitStatusParser.Parse("RM old -> new");

        Assert.AreEqual(1, entries.Count);
        Assert.AreEqual("new", entries[0].Path);
        Assert.IsTrue(entries[0].Staged);
        Assert.IsTrue(entries[0].Unstaged);
        Assert.IsTrue(entries[0].Partial);
    }

    [TestMethod]
    public void Parse_RenameWithArrowInPath_TakesLastSegment()
    {
        var entries = GitStatusParser.Parse("R  a -> b -> c.txt");

        Assert.AreEqual("c.txt", entries[0].Path);
    }

    [TestMethod]
    public void Parse_Copy_TakesNewPath()
    {
        var entries = GitStatusParser.Parse("C  src.txt -> dst.txt");

        Assert.AreEqual("dst.txt", entries[0].Path);
    }

    [TestMethod]
    public void Parse_ArrowInPathWithoutRename_KeepsWholePath()
    {
        // 非 R/C 形态不做 old -> new 拆分
        var entries = GitStatusParser.Parse("?? \"x -> y.txt\"");

        Assert.AreEqual("x -> y.txt", entries[0].Path);
        Assert.IsTrue(entries[0].Untracked);
    }

    // ---- 引号路径 ----

    [TestMethod]
    public void Parse_QuotedPathWithSpace_StripsQuotes()
    {
        var entries = GitStatusParser.Parse("?? \"a b.txt\"");

        Assert.AreEqual(1, entries.Count);
        Assert.AreEqual("a b.txt", entries[0].Path);
    }

    [TestMethod]
    public void Parse_QuotedPathWithEscapes_Unescapes()
    {
        // 路径字面量：a"b\c<TAB>d.txt（git 输出为 "a\"b\\c\td.txt"）
        var entries = GitStatusParser.Parse("?? \"a\\\"b\\\\c\\td.txt\"");

        Assert.AreEqual("a\"b\\c\td.txt", entries[0].Path);
    }

    [TestMethod]
    public void Parse_QuotedRenameWithSpaces_TakesNewPathWithoutQuotes()
    {
        var entries = GitStatusParser.Parse("R  \"old name.txt\" -> \"new name.txt\"");

        Assert.AreEqual("new name.txt", entries[0].Path);
    }

    // ---- 整体输入 ----

    [TestMethod]
    public void Parse_MultiLineMixed_ParsesAllInOrder()
    {
        var entries = GitStatusParser.Parse("M  a.txt\r\n?? new file.txt\r\n R old.txt -> renamed.txt\r\nMM both.txt\r\n");

        Assert.AreEqual(4, entries.Count);
        Assert.AreEqual("a.txt", entries[0].Path);
        Assert.AreEqual("new file.txt", entries[1].Path);
        Assert.IsTrue(entries[1].Untracked);
        Assert.AreEqual("renamed.txt", entries[2].Path);
        Assert.IsTrue(entries[2].Unstaged);
        Assert.AreEqual("both.txt", entries[3].Path);
        Assert.IsTrue(entries[3].Partial);
    }

    [TestMethod]
    public void Parse_NullOrBlank_ReturnsEmptyList()
    {
        Assert.AreEqual(0, GitStatusParser.Parse(null).Count);
        Assert.AreEqual(0, GitStatusParser.Parse("").Count);
        Assert.AreEqual(0, GitStatusParser.Parse("   ").Count);
        Assert.AreEqual(0, GitStatusParser.Parse("\n \t\n\r\n").Count);
    }

    [TestMethod]
    public void Parse_UnknownStatusCodes_DoNotThrow()
    {
        var entries = GitStatusParser.Parse("AB cd\nQ  x\n Y z");

        Assert.AreEqual(3, entries.Count);
        foreach (var entry in entries)
        {
            Assert.IsFalse(entry.Untracked, entry.Path);
            Assert.IsFalse(entry.Unmerged, entry.Path);
        }
    }
}
