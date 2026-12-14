/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：GitDiffAnnotatorUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：GitDiffAnnotator 统一 diff 双行号标注纯函数（hunk 头解析/行号递增/文件头忽略）
*
*****************************************************************************/

using LubanAgentWebHost.Services.Git;

namespace LubanAgent.Tests;

[TestClass]
public class GitDiffAnnotatorUnitTest
{
    // ---- 单 hunk 三行对照（1 ctx + 1 del + 1 add）----

    [TestMethod]
    public void Annotate_SingleHunk_CtxDelAdd_LineNumbersCorrect()
    {
        var diff = "@@ -1,3 +1,3 @@\n ctx line\n-removed\n+added";

        var lines = GitDiffAnnotator.Annotate(diff);

        Assert.AreEqual(4, lines.Count);

        Assert.IsNull(lines[0].OldNo);
        Assert.IsNull(lines[0].NewNo);
        Assert.AreEqual("hunk", lines[0].Kind);
        Assert.AreEqual("@@ -1,3 +1,3 @@", lines[0].Text);

        Assert.AreEqual(1, lines[1].OldNo);
        Assert.AreEqual(1, lines[1].NewNo);
        Assert.AreEqual("ctx", lines[1].Kind);
        Assert.AreEqual("ctx line", lines[1].Text);

        Assert.AreEqual(2, lines[2].OldNo);
        Assert.IsNull(lines[2].NewNo);
        Assert.AreEqual("del", lines[2].Kind);
        Assert.AreEqual("removed", lines[2].Text);

        Assert.IsNull(lines[3].OldNo);
        Assert.AreEqual(2, lines[3].NewNo);
        Assert.AreEqual("add", lines[3].Kind);
        Assert.AreEqual("added", lines[3].Text);
    }

    // ---- hunk 头变体：-0,0 新增文件形态 / 单行省略计数形态 ----

    [TestMethod]
    public void Annotate_HunkHeaderZeroOldCount_NewFileForm_Parses()
    {
        var diff = "@@ -0,0 +1,2 @@\n+line one\n+line two";

        var lines = GitDiffAnnotator.Annotate(diff);

        Assert.AreEqual(3, lines.Count);
        Assert.AreEqual("hunk", lines[0].Kind);
        Assert.AreEqual("@@ -0,0 +1,2 @@", lines[0].Text);

        Assert.IsNull(lines[1].OldNo);
        Assert.AreEqual(1, lines[1].NewNo);
        Assert.AreEqual("add", lines[1].Kind);
        Assert.AreEqual("line one", lines[1].Text);

        Assert.IsNull(lines[2].OldNo);
        Assert.AreEqual(2, lines[2].NewNo);
        Assert.AreEqual("add", lines[2].Kind);
        Assert.AreEqual("line two", lines[2].Text);
    }

    [TestMethod]
    public void Annotate_HunkHeaderOmittedCounts_SingleLineForm_Parses()
    {
        var diff = "@@ -5 +5,3 @@\n ctx\n+add one\n+add two";

        var lines = GitDiffAnnotator.Annotate(diff);

        Assert.AreEqual(4, lines.Count);
        Assert.AreEqual("hunk", lines[0].Kind);
        Assert.AreEqual("@@ -5 +5,3 @@", lines[0].Text);

        Assert.AreEqual(5, lines[1].OldNo);
        Assert.AreEqual(5, lines[1].NewNo);
        Assert.AreEqual("ctx", lines[1].Kind);

        Assert.IsNull(lines[2].OldNo);
        Assert.AreEqual(6, lines[2].NewNo);
        Assert.AreEqual("add", lines[2].Kind);
        Assert.AreEqual("add one", lines[2].Text);

        Assert.IsNull(lines[3].OldNo);
        Assert.AreEqual(7, lines[3].NewNo);
        Assert.AreEqual("add", lines[3].Kind);
        Assert.AreEqual("add two", lines[3].Text);
    }

    // ---- 多 hunk：第二个 hunk 行号从其头部值重新计 ----

    [TestMethod]
    public void Annotate_MultipleHunks_SecondHunkRestartsFromHeaderNumbers()
    {
        var diff = "@@ -1,2 +1,2 @@\n a\n b\n@@ -10,2 +20,2 @@\n c\n d";

        var lines = GitDiffAnnotator.Annotate(diff);

        Assert.AreEqual(6, lines.Count);
        Assert.AreEqual("hunk", lines[0].Kind);
        Assert.AreEqual("hunk", lines[3].Kind);
        Assert.AreEqual("@@ -10,2 +20,2 @@", lines[3].Text);

        Assert.AreEqual(1, lines[1].OldNo);
        Assert.AreEqual(1, lines[1].NewNo);
        Assert.AreEqual(2, lines[2].OldNo);
        Assert.AreEqual(2, lines[2].NewNo);

        Assert.AreEqual(10, lines[4].OldNo);
        Assert.AreEqual(20, lines[4].NewNo);
        Assert.AreEqual("ctx", lines[4].Kind);
        Assert.AreEqual("c", lines[4].Text);

        Assert.AreEqual(11, lines[5].OldNo);
        Assert.AreEqual(21, lines[5].NewNo);
        Assert.AreEqual("ctx", lines[5].Kind);
        Assert.AreEqual("d", lines[5].Text);
    }

    // ---- \ No newline at end of file 跳过 ----

    [TestMethod]
    public void Annotate_NoNewlineMarkerLine_IsSkipped()
    {
        var diff = "@@ -1 +1 @@\n-old\n+new\n\\ No newline at end of file";

        var lines = GitDiffAnnotator.Annotate(diff);

        Assert.AreEqual(3, lines.Count);
        foreach (var line in lines)
        {
            Assert.IsFalse(line.Text.Contains("No newline"));
        }
        Assert.AreEqual("add", lines[2].Kind);
        Assert.AreEqual("new", lines[2].Text);
    }

    // ---- 文件头垃圾行忽略 ----

    [TestMethod]
    public void Annotate_FileHeaderLines_BeforeFirstHunk_AreIgnored()
    {
        var diff = "diff --git a/a.txt b/a.txt\n" +
                   "index 1234567..89abcde 100644\n" +
                   "--- a/a.txt\n" +
                   "+++ b/a.txt\n" +
                   "@@ -1 +1 @@\n" +
                   "-x\n" +
                   "+y";

        var lines = GitDiffAnnotator.Annotate(diff);

        Assert.AreEqual(3, lines.Count);
        Assert.AreEqual("hunk", lines[0].Kind);
        Assert.AreEqual("@@ -1 +1 @@", lines[0].Text);
        Assert.AreEqual("del", lines[1].Kind);
        Assert.AreEqual(1, lines[1].OldNo);
        Assert.AreEqual("add", lines[2].Kind);
        Assert.AreEqual(1, lines[2].NewNo);
    }

    // ---- hunk 头尾部上下文 ----

    [TestMethod]
    public void Annotate_HunkHeaderWithTrailingContext_ParsesWholeLineAsText()
    {
        var diff = "@@ -1,2 +1,2 @@ function name\n a\n b";

        var lines = GitDiffAnnotator.Annotate(diff);

        Assert.AreEqual(3, lines.Count);
        Assert.AreEqual("hunk", lines[0].Kind);
        Assert.AreEqual("@@ -1,2 +1,2 @@ function name", lines[0].Text);
        Assert.IsNull(lines[0].OldNo);
        Assert.IsNull(lines[0].NewNo);

        Assert.AreEqual(1, lines[1].OldNo);
        Assert.AreEqual(1, lines[1].NewNo);
        Assert.AreEqual("ctx", lines[1].Kind);
        Assert.AreEqual("a", lines[1].Text);

        Assert.AreEqual(2, lines[2].OldNo);
        Assert.AreEqual(2, lines[2].NewNo);
        Assert.AreEqual("ctx", lines[2].Kind);
        Assert.AreEqual("b", lines[2].Text);
    }

    // ---- 空/null 输入 ----

    [TestMethod]
    public void Annotate_NullOrEmpty_ReturnsEmptyList()
    {
        Assert.AreEqual(0, GitDiffAnnotator.Annotate(null).Count);
        Assert.AreEqual(0, GitDiffAnnotator.Annotate("").Count);
    }

    // ---- 无活动 hunk 时非 hunk 头行忽略 / hunk 体畸形行按 ctx ----

    [TestMethod]
    public void Annotate_NoActiveHunk_NonHeaderLine_IsIgnored()
    {
        var lines = GitDiffAnnotator.Annotate("garbage line\nanother junk");

        Assert.AreEqual(0, lines.Count);
    }

    [TestMethod]
    public void Annotate_MalformedLineInsideHunk_TreatedAsCtx()
    {
        var diff = "@@ -1,2 +1,2 @@\n a\ndiff --git a/x b/x";

        var lines = GitDiffAnnotator.Annotate(diff);

        Assert.AreEqual(3, lines.Count);
        Assert.AreEqual("ctx", lines[2].Kind);
        Assert.AreEqual(2, lines[2].OldNo);
        Assert.AreEqual(2, lines[2].NewNo);
    }
}
