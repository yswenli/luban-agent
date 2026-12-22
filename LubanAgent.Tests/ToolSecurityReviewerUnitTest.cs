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

using LubanAgentCore.Auxiliary;
using LubanAgentCore.Entities;
using LubanAgentWebHost.Services.Security;
using Microsoft.Extensions.AI;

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

    [TestMethod]
    public void BuildAuxUsage_MapsProviderModelAndTokensWithDedicatedPurpose()
    {
        var usage = new UsageDetails
        {
            InputTokenCount = 1200,
            OutputTokenCount = 30,
            CachedInputTokenCount = 400,
            ReasoningTokenCount = 0
        };

        var mapped = AuxUsageMapper.FromUsage(usage, "deepseek:deepseek-chat");
        var row = AuxUsageMapper.ToRow(
            mapped,
            AuxUsagePurposes.ToolSecurityReview,
            new AuxAttribution(UserId: "u1", WorkspaceId: "ws1"));

        Assert.IsNotNull(row);
        Assert.AreEqual("u1", row.UserId);
        Assert.AreEqual("ws1", row.WorkspaceId);
        Assert.AreEqual(AuxUsagePurposes.ToolSecurityReview, row.Purpose);
        Assert.AreEqual("deepseek", row.Provider);
        Assert.AreEqual("deepseek-chat", row.ModelName);
        Assert.AreEqual(1230, row.Tokens, "无 TotalTokenCount 时应按 input + output 回算");
        Assert.AreEqual(1200, row.InputTokens);
        Assert.AreEqual(30, row.OutputTokens);
        Assert.AreEqual(400, row.CachedInputTokens);
        Assert.AreEqual(0, row.ReasoningTokens);
        Assert.AreEqual(1, row.RequestCount);
    }

    [TestMethod]
    public void BuildAuxUsage_MissingUsageOrZeroTokens_ReturnsNull()
    {
        Assert.IsNull(AuxUsageMapper.FromUsage(null, "deepseek:deepseek-chat"));
        Assert.IsNull(AuxUsageMapper.FromUsage(new UsageDetails(), "deepseek:deepseek-chat"));
        Assert.IsNull(AuxUsageMapper.FromUsage(
            new UsageDetails { InputTokenCount = 0, OutputTokenCount = 0 }, "deepseek:deepseek-chat"));
        Assert.IsNull(AuxUsageMapper.ToRow(null, AuxUsagePurposes.ToolSecurityReview, new AuxAttribution()));
    }

    [TestMethod]
    public void BuildAuxUsage_ModelWithoutProviderPrefix_KeptAsModelName()
    {
        var mapped = AuxUsageMapper.FromUsage(
            new UsageDetails { TotalTokenCount = 99 }, "gpt-x");
        var row = AuxUsageMapper.ToRow(mapped, AuxUsagePurposes.ToolSecurityReview, new AuxAttribution());

        Assert.IsNotNull(row);
        Assert.IsNull(row.Provider);
        Assert.AreEqual("gpt-x", row.ModelName);
        Assert.AreEqual(99, row.Tokens);
        Assert.AreEqual(string.Empty, row.UserId);
        Assert.AreEqual(string.Empty, row.WorkspaceId);
    }

    [TestMethod]
    public async Task ReviewAsync_InvokerSuccess_ParsesVerdictAndPassesScriptMetadata()
    {
        AuxRequest? captured = null;
        var invoker = new FakeInvoker(req =>
        {
            captured = req;
            return new AuxInvocationResult
            {
                Ok = true,
                Text = "{\"verdict\":\"alert\",\"reason\":\"删除工作区外文件\"}",
                Backend = AuxBackendKind.Llm,
                Model = "deepseek:deepseek-chat"
            };
        });
        var reviewer = new ToolSecurityReviewer(invoker, "/repo", "s1", "u1", "ws1");

        var review = await reviewer.ReviewAsync(
            "RunShellAsync",
            new Dictionary<string, object?> { ["command"] = "rm -rf /etc" },
            CancellationToken.None);

        Assert.IsNotNull(review);
        Assert.AreEqual(ToolSecurityVerdict.Alert, review.Verdict);
        Assert.AreEqual("删除工作区外文件", review.Reason);
        Assert.IsNotNull(captured);
        Assert.AreEqual(AuxUsagePurposes.ToolSecurityReview, captured.Purpose);
        Assert.AreEqual("s1", captured.Attribution.SessionId);
        Assert.AreEqual("ws1", captured.Attribution.WorkspaceId);
        Assert.AreEqual("rm -rf /etc", captured.LocalInput?.Text);
        Assert.AreEqual("Bash", captured.LocalInput?.Metadata?["toolName"]);
    }

    [TestMethod]
    public async Task ReviewAsync_InvokerFailureOrMissing_ReturnsNull()
    {
        var reviewer = new ToolSecurityReviewer(
            new FakeInvoker(_ => new AuxInvocationResult { Ok = false, Failure = AuxFailureKind.Timeout }),
            "/repo", "s1", "u1", "ws1");
        Assert.IsNull(await reviewer.ReviewAsync(
            "RunShellAsync", new Dictionary<string, object?> { ["command"] = "git status" }, CancellationToken.None));

        var noInvoker = new ToolSecurityReviewer(null, "/repo", "s1", "u1", "ws1");
        Assert.IsNull(await noInvoker.ReviewAsync(
            "RunShellAsync", new Dictionary<string, object?> { ["command"] = "git status" }, CancellationToken.None));
    }

    private sealed class FakeInvoker(Func<AuxRequest, AuxInvocationResult> handler) : IAuxChatInvoker
    {
        public Task<AuxInvocationResult> InvokeAsync(AuxRequest request, CancellationToken ct = default)
            => Task.FromResult(handler(request));
    }
}