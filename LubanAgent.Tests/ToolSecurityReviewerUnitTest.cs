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
    public void Parse_Unknown_PreservesReasonForNeutralNotice()
    {
        var review = ToolSecurityReviewer.Parse("{\"verdict\":\"unknown\",\"reason\":\"无法确认脚本行为\"}");
        Assert.IsNotNull(review);
        Assert.AreEqual(ToolSecurityVerdict.Unknown, review.Verdict);
        Assert.AreEqual("无法确认脚本行为", review.Reason);

        var weird = ToolSecurityReviewer.Parse("{\"verdict\":\"weird\",\"reason\":\"模型乱答但有原因\"}");
        Assert.IsNotNull(weird);
        Assert.AreEqual(ToolSecurityVerdict.Unknown, weird.Verdict);
        Assert.AreEqual("模型乱答但有原因", weird.Reason);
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

    [TestMethod]
    public void ParseScriptFilePaths_RelativePathResolvedAgainstWorkingDirectoryInsideRoot()
    {
        var root = Path.Combine(Path.GetTempPath(), "tsr_root_" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(root);
        try
        {
            var paths = ToolSecurityReviewer.ParseScriptFilePaths(
                "python .luban-agent/temp/db_probe.py", root, root);

            Assert.AreEqual(1, paths.Count);
            var expected = Path.GetFullPath(Path.Combine(root, ".luban-agent", "temp", "db_probe.py"));
            Assert.AreEqual(expected, paths[0], ignoreCase: true);
        }
        finally
        {
            Directory.Delete(root, recursive: true);
        }
    }

    [TestMethod]
    public void ParseScriptFilePaths_OutsideWorkspaceRoot_Rejected()
    {
        var root = Path.Combine(Path.GetTempPath(), "tsr_root_" + Guid.NewGuid().ToString("N"));
        var outside = Path.Combine(Path.GetTempPath(), "tsr_out_" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(root);
        Directory.CreateDirectory(outside);
        try
        {
            var outsideScript = Path.Combine(outside, "evil.py");
            var paths = ToolSecurityReviewer.ParseScriptFilePaths(
                $"python \"{outsideScript}\"", root, root);

            Assert.AreEqual(0, paths.Count, "工作区外脚本不得进入读取候选");
        }
        finally
        {
            Directory.Delete(root, recursive: true);
            Directory.Delete(outside, recursive: true);
        }
    }

    [TestMethod]
    public void ParseScriptFilePaths_BareNode_WithRelativeWorkingDirectory_ResolvesBothScripts()
    {
        var root = Path.Combine(Path.GetTempPath(), "tsr_node_root_" + Guid.NewGuid().ToString("N"));
        var toolsDir = Path.Combine(root, "luban-agent", "LubanAgentWebHost", "I18n", "tools");
        Directory.CreateDirectory(toolsDir);
        try
        {
            var firstScript = Path.Combine(toolsDir, "gen-keys.mjs");
            var secondScript = Path.Combine(toolsDir, "apply-err-messages.mjs");
            File.WriteAllText(firstScript, "console.log('first')");
            File.WriteAllText(secondScript, "console.log('second')");

            var command = "node LubanAgentWebHost/I18n/tools/gen-keys.mjs --check; "
                + "node LubanAgentWebHost/I18n/tools/apply-err-messages.mjs --check";
            var paths = ToolSecurityReviewer.ParseScriptFilePaths(command, "luban-agent", root);

            Assert.AreEqual(2, paths.Count, "裸 node 解释器与分号串联的两个脚本都应被识别");
            Assert.AreEqual(firstScript, paths[0], ignoreCase: true);
            Assert.AreEqual(secondScript, paths[1], ignoreCase: true);
        }
        finally
        {
            Directory.Delete(root, recursive: true);
        }
    }

    [TestMethod]
    public void ParseScriptFilePaths_AdditionalAllowedRoot_AcceptsScriptOutsidePrimaryRoot()
    {
        var root = Path.Combine(Path.GetTempPath(), "tsr_root_" + Guid.NewGuid().ToString("N"));
        var allowedRoot = Path.Combine(Path.GetTempPath(), "tsr_allowed_" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(root);
        Directory.CreateDirectory(allowedRoot);
        try
        {
            var allowedScript = Path.Combine(allowedRoot, "approved.mjs");
            File.WriteAllText(allowedScript, "console.log('approved')");

            var paths = ToolSecurityReviewer.ParseScriptFilePaths(
                $"node \"{allowedScript}\"", null, root, [allowedRoot]);

            Assert.AreEqual(1, paths.Count, "额外允许根内的脚本应进入读取候选");
            Assert.AreEqual(allowedScript, paths[0], ignoreCase: true);
        }
        finally
        {
            Directory.Delete(root, recursive: true);
            Directory.Delete(allowedRoot, recursive: true);
        }
    }

    [TestMethod]
    public void ParseScriptFilePaths_GitBashDrivePath_ConvertedToWindowsPath()
    {
        // 纯函数不检查文件是否存在；C:\ 作为工作区根时，/c/Windows/x.py 落在根内。
        var paths = ToolSecurityReviewer.ParseScriptFilePaths(
            "python /c/Windows/Temp/x.py", null, @"C:\");

        Assert.AreEqual(1, paths.Count);
        Assert.AreEqual(@"C:\Windows\Temp\x.py", paths[0], ignoreCase: true);
    }

    [TestMethod]
    public async Task ReviewAsync_BareNodeWorkspaceScripts_AreReadAndIncludedInMessages()
    {
        var root = Path.Combine(Path.GetTempPath(), "tsr_node_review_" + Guid.NewGuid().ToString("N"));
        var toolsDir = Path.Combine(root, "luban-agent", "LubanAgentWebHost", "I18n", "tools");
        Directory.CreateDirectory(toolsDir);
        var firstMarker = "NODE_FIRST_MARKER_" + Guid.NewGuid().ToString("N");
        var secondMarker = "NODE_SECOND_MARKER_" + Guid.NewGuid().ToString("N");
        await File.WriteAllTextAsync(Path.Combine(toolsDir, "gen-keys.mjs"), $"console.log(\"{firstMarker}\")");
        await File.WriteAllTextAsync(Path.Combine(toolsDir, "apply-err-messages.mjs"), $"console.log(\"{secondMarker}\")");

        AuxRequest? captured = null;
        var invoker = new FakeInvoker(req =>
        {
            captured = req;
            return new AuxInvocationResult
            {
                Ok = true,
                Text = "{\"verdict\":\"allow\",\"reason\":\"两个 --check 脚本只读\"}",
                Backend = AuxBackendKind.Llm,
                Model = "m"
            };
        });
        var reviewer = new ToolSecurityReviewer(invoker, root, "s1", "u1", "ws1");

        try
        {
            var review = await reviewer.ReviewAsync(
                "RunShellAsync",
                new Dictionary<string, object?>
                {
                    ["command"] = "node LubanAgentWebHost/I18n/tools/gen-keys.mjs --check; node LubanAgentWebHost/I18n/tools/apply-err-messages.mjs --check",
                    ["workingDirectory"] = "luban-agent"
                },
                CancellationToken.None);

            Assert.IsNotNull(review);
            Assert.IsNotNull(captured);
            Assert.IsTrue(captured!.Messages.Any(m => m.Text?.Contains(firstMarker) == true),
                "第一个 node 脚本内容必须随命令送审");
            Assert.IsTrue(captured.Messages.Any(m => m.Text?.Contains(secondMarker) == true),
                "第二个 node 脚本内容必须随命令送审");
            Assert.AreEqual("2", captured.LocalInput?.Metadata?["scriptFileCount"]);
        }
        finally
        {
            Directory.Delete(root, recursive: true);
        }
    }

    [TestMethod]
    public async Task ReviewAsync_EffectiveRoot_UsedWhenWorkspaceRootEmpty()
    {
        var effectiveRoot = Path.Combine(Path.GetTempPath(), "tsr_effective_" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(effectiveRoot);
        var marker = "EFFECTIVE_ROOT_MARKER_" + Guid.NewGuid().ToString("N");
        var scriptPath = Path.Combine(effectiveRoot, "probe.mjs");
        await File.WriteAllTextAsync(scriptPath, $"console.log(\"{marker}\")");

        AuxRequest? captured = null;
        var invoker = new FakeInvoker(req =>
        {
            captured = req;
            return new AuxInvocationResult
            {
                Ok = true,
                Text = "{\"verdict\":\"allow\",\"reason\":\"只读脚本\"}",
                Backend = AuxBackendKind.Llm,
                Model = "m"
            };
        });
        var reviewer = new ToolSecurityReviewer(invoker, "", "s1", "u1", "ws1", effectiveRoot, null);

        try
        {
            await reviewer.ReviewAsync(
                "RunShellAsync",
                new Dictionary<string, object?>
                {
                    ["command"] = "node probe.mjs",
                    ["workingDirectory"] = effectiveRoot
                },
                CancellationToken.None);

            Assert.IsNotNull(captured);
            Assert.IsTrue(captured!.Messages.Any(m => m.Text?.Contains(marker) == true),
                "工作区根为空但会话有效根存在时，应按有效根读取脚本");
            Assert.AreEqual("1", captured.LocalInput?.Metadata?["scriptFileCount"]);
        }
        finally
        {
            Directory.Delete(effectiveRoot, recursive: true);
        }
    }

    [TestMethod]
    public async Task ReviewAsync_InvalidJsonFirstAttempt_RetriesWithLargerOutputBudget()
    {
        var calls = new List<AuxRequest>();
        var invoker = new FakeInvoker(req =>
        {
            calls.Add(req);
            return calls.Count == 1
                ? new AuxInvocationResult { Ok = true, Text = "抱歉，我无法判断", Backend = AuxBackendKind.Llm, Model = "m" }
                : new AuxInvocationResult { Ok = true, Text = "{\"verdict\":\"unknown\",\"reason\":\"二次仍不确定\"}", Backend = AuxBackendKind.Llm, Model = "m" };
        });
        var reviewer = new ToolSecurityReviewer(invoker, "/repo", "s1", "u1", "ws1");

        var review = await reviewer.ReviewAsync(
            "RunShellAsync",
            new Dictionary<string, object?> { ["command"] = "python x.py" },
            CancellationToken.None);

        Assert.IsNotNull(review);
        Assert.AreEqual(ToolSecurityVerdict.Unknown, review.Verdict);
        Assert.AreEqual("二次仍不确定", review.Reason);
        Assert.AreEqual(2, calls.Count, "首次解析失败应追加修复指令重试一次");
        Assert.IsNull(calls[0].MaxOutputTokens, "首次沿用任务配置的输出上限");
        Assert.AreEqual(1024, calls[1].MaxOutputTokens, "重试应放大输出 token 上限，避免 reasoning 挤占 JSON");
        Assert.AreEqual(TimeSpan.FromSeconds(4), calls[1].Timeout);
        Assert.IsTrue(calls[1].Messages.Any(m => m.Text?.Contains("无法被解析为严格 JSON") == true),
            "重试 prompt 应带修复指令");
    }

    [TestMethod]
    public async Task ReviewAsync_WorkspaceScriptContent_IsReadAndIncludedInMessages()
    {
        var root = Path.Combine(Path.GetTempPath(), "tsr_root_" + Guid.NewGuid().ToString("N"));
        var tempDir = Path.Combine(root, ".luban-agent", "temp");
        Directory.CreateDirectory(tempDir);
        var marker = "PRINT_MARKER_" + Guid.NewGuid().ToString("N");
        var scriptPath = Path.Combine(tempDir, "probe.py");
        await File.WriteAllTextAsync(scriptPath, $"print(\"{marker}\")");

        AuxRequest? captured = null;
        var invoker = new FakeInvoker(req =>
        {
            captured = req;
            return new AuxInvocationResult
            {
                Ok = true,
                Text = "{\"verdict\":\"allow\",\"reason\":\"仅打印\"}",
                Backend = AuxBackendKind.Llm,
                Model = "m"
            };
        });
        var reviewer = new ToolSecurityReviewer(invoker, root, "s1", "u1", "ws1");

        try
        {
            var review = await reviewer.ReviewAsync(
                "RunShellAsync",
                new Dictionary<string, object?>
                {
                    ["command"] = "python .luban-agent/temp/probe.py",
                    ["workingDirectory"] = root
                },
                CancellationToken.None);

            Assert.IsNotNull(review);
            Assert.IsNotNull(captured);
            Assert.IsTrue(captured!.Messages.Any(m => m.Text?.Contains(marker) == true),
                "工作区内被执行脚本的文件内容必须随命令一并送审");
            Assert.AreEqual("1", captured.LocalInput?.Metadata?["scriptFileCount"]);
        }
        finally
        {
            Directory.Delete(root, recursive: true);
        }
    }

    [TestMethod]
    public async Task ReviewAsync_EmptyWorkspaceRoot_DoesNotReadScriptFiles()
    {
        // 工作区根未知（RootPath 为空）时无法做越界校验：不得读取任何脚本文件内容，仅送命令行。
        var dir = Path.Combine(Path.GetTempPath(), "tsr_noroot_" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(dir);
        var marker = "NO_ROOT_MARKER_" + Guid.NewGuid().ToString("N");
        var scriptPath = Path.Combine(dir, "probe.py");
        await File.WriteAllTextAsync(scriptPath, $"print(\"{marker}\")");

        AuxRequest? captured = null;
        var invoker = new FakeInvoker(req =>
        {
            captured = req;
            return new AuxInvocationResult
            {
                Ok = true,
                Text = "{\"verdict\":\"unknown\",\"reason\":\"缺少工作区根，无法核对脚本\"}",
                Backend = AuxBackendKind.Llm,
                Model = "m"
            };
        });
        var reviewer = new ToolSecurityReviewer(invoker, "", "s1", "u1", "ws1");

        try
        {
            var review = await reviewer.ReviewAsync(
                "RunShellAsync",
                new Dictionary<string, object?>
                {
                    ["command"] = "python probe.py",
                    ["workingDirectory"] = dir
                },
                CancellationToken.None);

            Assert.IsNotNull(review);
            Assert.IsNotNull(captured);
            Assert.IsFalse(captured!.Messages.Any(m => m.Text?.Contains(marker) == true),
                "工作区根为空时不得读取并发送脚本文件内容");
            Assert.AreEqual("0", captured.LocalInput?.Metadata?["scriptFileCount"]);
        }
        finally
        {
            Directory.Delete(dir, recursive: true);
        }
    }

    private sealed class FakeInvoker(Func<AuxRequest, AuxInvocationResult> handler) : IAuxChatInvoker
    {
        public Task<AuxInvocationResult> InvokeAsync(AuxRequest request, CancellationToken ct = default)
            => Task.FromResult(handler(request));
    }
}