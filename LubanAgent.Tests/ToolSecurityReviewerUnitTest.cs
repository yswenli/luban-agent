/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：ToolSecurityReviewerUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/22
*描述：脚本工具安全审查器解析与脚本提取单测
*
*****************************************************************************/

using LubanAgentWebHost.Services.Security;

namespace LubanAgent.Tests;

[TestClass]
public class ToolSecurityReviewerUnitTest
{
    [TestMethod]
    public void Parse_Allow()
    {
        var review = ToolSecurityReviewer.Parse("{\"verdict\":\"allow\"}");
        Assert.IsNotNull(review);
        Assert.AreEqual(ToolSecurityVerdict.Allow, review.Verdict);
    }

    [TestMethod]
    public void Parse_AlertWithReason()
    {
        var review = ToolSecurityReviewer.Parse("{\"verdict\":\"alert\",\"reason\":\"写入系统目录 C:\\\\Windows\"}");
        Assert.IsNotNull(review);
        Assert.AreEqual(ToolSecurityVerdict.Alert, review.Verdict);
        Assert.AreEqual("写入系统目录 C:\\Windows", review.Reason);
    }

    [TestMethod]
    public void Parse_AlertWithoutOrEmptyReason_IsUnknown()
    {
        var missing = ToolSecurityReviewer.Parse("{\"verdict\":\"alert\"}");
        Assert.IsNotNull(missing);
        Assert.AreEqual(ToolSecurityVerdict.Unknown, missing.Verdict);

        var blank = ToolSecurityReviewer.Parse("{\"verdict\":\"alert\",\"reason\":\"   \"}");
        Assert.IsNotNull(blank);
        Assert.AreEqual(ToolSecurityVerdict.Unknown, blank.Verdict);
    }

    [TestMethod]
    public void Parse_UnknownOrUnrecognized_IsUnknown()
    {
        var unknown = ToolSecurityReviewer.Parse("{\"verdict\":\"unknown\"}");
        Assert.IsNotNull(unknown);
        Assert.AreEqual(ToolSecurityVerdict.Unknown, unknown.Verdict);

        var weird = ToolSecurityReviewer.Parse("{\"verdict\":\"something-else\"}");
        Assert.IsNotNull(weird);
        Assert.AreEqual(ToolSecurityVerdict.Unknown, weird.Verdict);
    }

    [TestMethod]
    public void Parse_WithCodeFenceAndSurroundingText()
    {
        var raw = "好的，审查结果如下：\n```json\n{\"verdict\":\"allow\",\"reason\":\"只读查询\"}\n```\n以上。";
        var review = ToolSecurityReviewer.Parse(raw);
        Assert.IsNotNull(review);
        Assert.AreEqual(ToolSecurityVerdict.Allow, review.Verdict);
    }

    [TestMethod]
    public void Parse_NullEmptyInvalidOrMissingVerdict_ReturnsNull()
    {
        Assert.IsNull(ToolSecurityReviewer.Parse(null));
        Assert.IsNull(ToolSecurityReviewer.Parse(""));
        Assert.IsNull(ToolSecurityReviewer.Parse("   "));
        Assert.IsNull(ToolSecurityReviewer.Parse("not json at all"));
        Assert.IsNull(ToolSecurityReviewer.Parse("{\"reason\":\"x\"}"));
        Assert.IsNull(ToolSecurityReviewer.Parse("{\"verdict\":1}"));
    }

    [TestMethod]
    public void ExtractScript_ShellPythonLua()
    {
        Assert.AreEqual("git status", ToolSecurityReviewer.ExtractScript(
            "RunShellAsync", new Dictionary<string, object?> { ["command"] = "git status" }));
        Assert.AreEqual("print(1)", ToolSecurityReviewer.ExtractScript(
            "RunPythonAsync", new Dictionary<string, object?> { ["script"] = "print(1)" }));
        Assert.AreEqual("print('hi')", ToolSecurityReviewer.ExtractScript(
            "RunLuaAsync", new Dictionary<string, object?> { ["script"] = "print('hi')" }));
    }

    [TestMethod]
    public void ExtractScript_OtherToolsOrMissingOrBlank_ReturnsNull()
    {
        Assert.IsNull(ToolSecurityReviewer.ExtractScript(
            "ReadFileAsync", new Dictionary<string, object?> { ["path"] = "a.txt" }));
        Assert.IsNull(ToolSecurityReviewer.ExtractScript("BashOutputAsync", new Dictionary<string, object?>()));
        Assert.IsNull(ToolSecurityReviewer.ExtractScript("RunShellAsync", new Dictionary<string, object?>()));
        Assert.IsNull(ToolSecurityReviewer.ExtractScript(
            "RunShellAsync", new Dictionary<string, object?> { ["command"] = "   " }));
        Assert.IsNull(ToolSecurityReviewer.ExtractScript(
            "RunPythonAsync", new Dictionary<string, object?> { ["command"] = "wrong key" }));
    }

    [TestMethod]
    public void ExtractScript_TruncatesLongScript()
    {
        var longScript = new string('a', 9000);
        var extracted = ToolSecurityReviewer.ExtractScript(
            "RunShellAsync", new Dictionary<string, object?> { ["command"] = longScript });
        Assert.IsNotNull(extracted);
        Assert.IsTrue(extracted.Length < 8300, "超长脚本应被截断");
        Assert.IsTrue(extracted.EndsWith("（已截断）"));
    }
}