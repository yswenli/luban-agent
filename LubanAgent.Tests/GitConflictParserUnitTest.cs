/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：GitConflictParserUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：GitConflictParser 冲突标记切块与解决写回纯函数（冲突块解析/diff3 基线跳过/取舍写回）
*
*****************************************************************************/

using LubanAgentWebHost.Services.Git;

namespace LubanAgent.Tests;

[TestClass]
public class GitConflictParserUnitTest
{
    private const string SingleBlockContent =
        "top\n" +
        "<<<<<<< HEAD\n" +
        "ours text\n" +
        "=======\n" +
        "theirs text\n" +
        ">>>>>>> feature\n" +
        "bottom";

    // ---- 单块解析：StartLine、Ours/Theirs 行数与内容 ----

    [TestMethod]
    public void Parse_SingleBlock_StartLineAndSidesCorrect()
    {
        var content = "line before\n" +
                      "<<<<<<< HEAD\n" +
                      "ours one\n" +
                      "ours two\n" +
                      "=======\n" +
                      "theirs one\n" +
                      ">>>>>>> feature\n" +
                      "line after";

        var blocks = GitConflictParser.Parse(content);

        Assert.AreEqual(1, blocks.Count);
        Assert.AreEqual(2, blocks[0].StartLine);

        Assert.AreEqual(2, blocks[0].Ours.Count);
        Assert.IsNull(blocks[0].Ours[0].OldNo);
        Assert.IsNull(blocks[0].Ours[0].NewNo);
        Assert.AreEqual("ctx", blocks[0].Ours[0].Kind);
        Assert.AreEqual("ours one", blocks[0].Ours[0].Text);
        Assert.AreEqual("ours two", blocks[0].Ours[1].Text);

        Assert.AreEqual(1, blocks[0].Theirs.Count);
        Assert.IsNull(blocks[0].Theirs[0].OldNo);
        Assert.IsNull(blocks[0].Theirs[0].NewNo);
        Assert.AreEqual("ctx", blocks[0].Theirs[0].Kind);
        Assert.AreEqual("theirs one", blocks[0].Theirs[0].Text);
    }

    // ---- 双块解析：按原文顺序产出两个块 ----

    [TestMethod]
    public void Parse_TwoBlocks_ParsedInOrder()
    {
        var content = "<<<<<<< HEAD\n" +
                      "a1\n" +
                      "=======\n" +
                      "b1\n" +
                      ">>>>>>> branch\n" +
                      "middle\n" +
                      "<<<<<<< HEAD\n" +
                      "a2\n" +
                      "a3\n" +
                      "=======\n" +
                      "b2\n" +
                      ">>>>>>> branch";

        var blocks = GitConflictParser.Parse(content);

        Assert.AreEqual(2, blocks.Count);

        Assert.AreEqual(1, blocks[0].StartLine);
        Assert.AreEqual(1, blocks[0].Ours.Count);
        Assert.AreEqual("a1", blocks[0].Ours[0].Text);
        Assert.AreEqual(1, blocks[0].Theirs.Count);
        Assert.AreEqual("b1", blocks[0].Theirs[0].Text);

        Assert.AreEqual(7, blocks[1].StartLine);
        Assert.AreEqual(2, blocks[1].Ours.Count);
        Assert.AreEqual("a2", blocks[1].Ours[0].Text);
        Assert.AreEqual("a3", blocks[1].Ours[1].Text);
        Assert.AreEqual(1, blocks[1].Theirs.Count);
        Assert.AreEqual("b2", blocks[1].Theirs[0].Text);
    }

    // ---- diff3 风格：||||||| 基线段跳过不产出 ----

    [TestMethod]
    public void Parse_Diff3Style_BaseLinesSkipped()
    {
        var content = "<<<<<<< HEAD\n" +
                      "ours line\n" +
                      "||||||| merged common ancestors\n" +
                      "base one\n" +
                      "base two\n" +
                      "=======\n" +
                      "theirs line\n" +
                      ">>>>>>> feature";

        var blocks = GitConflictParser.Parse(content);

        Assert.AreEqual(1, blocks.Count);
        Assert.AreEqual(1, blocks[0].StartLine);
        Assert.AreEqual(1, blocks[0].Ours.Count);
        Assert.AreEqual("ours line", blocks[0].Ours[0].Text);
        Assert.AreEqual(1, blocks[0].Theirs.Count);
        Assert.AreEqual("theirs line", blocks[0].Theirs[0].Text);
        foreach (var line in blocks[0].Ours.Concat(blocks[0].Theirs))
        {
            Assert.IsFalse(line.Text.Contains("base"));
        }
    }

    // ---- Apply：Ours / Theirs / Both 三种取舍 ----

    [TestMethod]
    public void Apply_ChooseOurs_ReplacesWithOursSide()
    {
        var blocks = GitConflictParser.Parse(SingleBlockContent);

        var result = GitConflictParser.Apply(SingleBlockContent, blocks, new[] { ConflictSide.Ours });

        Assert.AreEqual("top\nours text\nbottom", result);
    }

    [TestMethod]
    public void Apply_ChooseTheirs_ReplacesWithTheirsSide()
    {
        var blocks = GitConflictParser.Parse(SingleBlockContent);

        var result = GitConflictParser.Apply(SingleBlockContent, blocks, new[] { ConflictSide.Theirs });

        Assert.AreEqual("top\ntheirs text\nbottom", result);
    }

    [TestMethod]
    public void Apply_ChooseBoth_ConcatenatesOursThenTheirs()
    {
        var blocks = GitConflictParser.Parse(SingleBlockContent);

        var result = GitConflictParser.Apply(SingleBlockContent, blocks, new[] { ConflictSide.Both });

        Assert.AreEqual("top\nours text\ntheirs text\nbottom", result);
    }

    // ---- Apply 后无标记残留，且再 Parse 得空列表 ----

    [TestMethod]
    public void Apply_Output_HasNoConflictMarkers_AndReparsesEmpty()
    {
        var content = "head\n" +
                      "<<<<<<< HEAD\n" +
                      "o1\n" +
                      "=======\n" +
                      "t1\n" +
                      ">>>>>>> f\n" +
                      "mid\n" +
                      "<<<<<<< HEAD\n" +
                      "o2\n" +
                      "=======\n" +
                      "t2\n" +
                      ">>>>>>> f\n" +
                      "tail";
        var blocks = GitConflictParser.Parse(content);

        var result = GitConflictParser.Apply(content, blocks, new[] { ConflictSide.Ours, ConflictSide.Both });

        Assert.AreEqual("head\no1\nmid\no2\nt2\ntail", result);
        Assert.IsFalse(result.Contains("<<<<<<<"));
        Assert.IsFalse(result.Contains("======="));
        Assert.IsFalse(result.Contains(">>>>>>>"));
        Assert.AreEqual(0, GitConflictParser.Parse(result).Count);
    }

    // ---- 残缺标记：缺 >>>>>>> / 缺 ======= 均抛 FormatException ----

    [TestMethod]
    public void Parse_MissingEndMarker_ThrowsFormatException()
    {
        var content = "<<<<<<< HEAD\nours\n=======\ntheirs";

        Assert.ThrowsExactly<FormatException>(() => GitConflictParser.Parse(content));
    }

    [TestMethod]
    public void Parse_MissingSeparator_ThrowsFormatException()
    {
        var content = "<<<<<<< HEAD\nours\n>>>>>>> feature";

        Assert.ThrowsExactly<FormatException>(() => GitConflictParser.Parse(content));
    }

    // ---- Apply：blocks/choices 数量不一致或越界抛 ArgumentException ----

    [TestMethod]
    public void Apply_BlocksAndChoicesCountMismatch_ThrowsArgumentException()
    {
        var blocks = GitConflictParser.Parse(SingleBlockContent);

        Assert.ThrowsExactly<ArgumentException>(
            () => GitConflictParser.Apply(SingleBlockContent, blocks, Array.Empty<ConflictSide>()));
    }

    [TestMethod]
    public void Apply_BlockStartLineOutOfRange_ThrowsArgumentException()
    {
        var blocks = new[] { new ConflictBlock(99, Array.Empty<DiffLine>(), Array.Empty<DiffLine>()) };

        Assert.ThrowsExactly<ArgumentException>(
            () => GitConflictParser.Apply(SingleBlockContent, blocks, new[] { ConflictSide.Ours }));
    }

    // ---- 空/null 输入：空列表，普通行不产出 ----

    [TestMethod]
    public void Parse_NullOrEmpty_ReturnsEmptyList()
    {
        Assert.AreEqual(0, GitConflictParser.Parse(null).Count);
        Assert.AreEqual(0, GitConflictParser.Parse("").Count);
        Assert.AreEqual(0, GitConflictParser.Parse("plain text without markers").Count);
    }
}
