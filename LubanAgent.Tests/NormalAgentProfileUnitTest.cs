/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：NormalAgentProfileUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/2
*描述：普通工作区系统提示词注入工作区根目录 AGENTS.md 的回归测试
*
*****************************************************************************/

using LuBan.AIAgent.Hosting;
using LuBan.AIAgent.Rules;
using LubanAgentCore.Agents;

namespace LubanAgent.Tests;

[TestClass]
public class NormalAgentProfileUnitTest
{
    [TestMethod]
    public void BuildFullPrompt_IncludesWorkspaceRootAgentsMd()
    {
        var root = Path.Combine(
            Path.GetTempPath(), "luban-normal-agentsmd-test", Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(root);
        try
        {
            File.WriteAllText(Path.Combine(root, "AGENTS.md"), "项目规约：先读文档再改代码");
            var nested = Path.Combine(root, "repo");
            Directory.CreateDirectory(nested);
            File.WriteAllText(Path.Combine(nested, "AGENTS.md"), "子目录规约不应自动注入");

            var prompt = new ExposedNormalAgentProfile().Build(
                new WorkspaceDescriptor("w", "W", root, "normal"));

            StringAssert.Contains(prompt, "项目规约：先读文档再改代码");
            Assert.IsFalse(prompt.Contains("子目录规约不应自动注入", StringComparison.Ordinal));
        }
        finally
        {
            try
            {
                Directory.Delete(root, recursive: true);
            }
            catch
            {
                // 临时目录清理失败不影响测试结论
            }
        }
    }

    [TestMethod]
    public void BuildFullPrompt_IncludesTodoGuidance()
    {
        var root = Path.Combine(
            Path.GetTempPath(), "luban-normal-todo-prompt", Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(root);
        try
        {
            var prompt = new ExposedNormalAgentProfile().Build(
                new WorkspaceDescriptor("w", "W", root, "normal"));

            StringAssert.Contains(prompt, "## 待办清单（强制）");
            StringAssert.Contains(prompt, "TodoWrite");
            StringAssert.Contains(prompt, "in_progress");
            StringAssert.Contains(prompt, "规划或只读核对阶段一律用 pending");
            StringAssert.Contains(prompt, "本轮多步执行（至少两次工具调用）时，回复结束前最后一次工具调用必须是 TodoWrite");
            StringAssert.Contains(prompt, "不得把未完成项标成 completed");
        }
        finally
        {
            try
            {
                Directory.Delete(root, recursive: true);
            }
            catch
            {
                // 临时目录清理失败不影响测试结论
            }
        }
    }

    [TestMethod]
    public void BuildFullPrompt_RoutesSubagentsThroughTaskSubAgent()
    {
        var root = Path.Combine(
            Path.GetTempPath(), "luban-normal-subagent-prompt", Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(root);
        try
        {
            var prompt = new ExposedNormalAgentProfile().Build(
                new WorkspaceDescriptor("w", "W", root, "normal"));

            StringAssert.Contains(prompt, "TaskSubAgent");
            StringAssert.Contains(prompt, "opencode");
        }
        finally
        {
            try
            {
                Directory.Delete(root, recursive: true);
            }
            catch
            {
                // 临时目录清理失败不影响测试结论
            }
        }
    }

    [TestMethod]
    public void BuildFullPrompt_ConfiguredSystem_IsPrependedBeforeDefaultPersona()
    {
        var root = Path.Combine(
            Path.GetTempPath(), "luban-normal-configured-prompt", Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(root);
        try
        {
            var profile = new ExposedNormalAgentProfile { ConfiguredSystemPrompt = "配置前缀人设" };
            var prompt = profile.Build(new WorkspaceDescriptor("w", "W", root, "normal"));

            // 精确到拼接样式：前缀 + 空行 + 完整默认人设，保证与框架 PrependConfiguredSystemPrompt 同口径
            StringAssert.StartsWith(prompt, $"配置前缀人设\n\n{new NormalAgentProfile().SystemPrompt}");
            StringAssert.Contains(prompt, "## 待办清单（强制）");
            StringAssert.Contains(prompt, "## 工具使用原则");
            Assert.IsTrue(prompt.IndexOf("配置前缀人设", StringComparison.Ordinal)
                < prompt.IndexOf("## 待办清单（强制）", StringComparison.Ordinal));
            Assert.IsTrue(prompt.IndexOf("配置前缀人设", StringComparison.Ordinal)
                < prompt.IndexOf("你是一个智能助手，可以帮助用户完成各类任务。", StringComparison.Ordinal),
                "配置前缀必须在默认人设之前");
        }
        finally
        {
            try
            {
                Directory.Delete(root, recursive: true);
            }
            catch
            {
                // 临时目录清理失败不影响测试结论
            }
        }
    }

    [TestMethod]
    public void BuildFullPrompt_BlankConfiguredSystem_MatchesDefaultPromptExactly()
    {
        var root = Path.Combine(
            Path.GetTempPath(), "luban-normal-blank-configured-prompt", Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(root);
        try
        {
            var ws = new WorkspaceDescriptor("w", "W", root, "normal");
            var withBlank = new ExposedNormalAgentProfile { ConfiguredSystemPrompt = "  \n " }.Build(ws);
            var noConfig = new ExposedNormalAgentProfile().Build(ws);

            // 空白前缀不能多出空行或改变提示词，否则每轮提示词稳定性被破坏
            Assert.AreEqual(noConfig, withBlank);
        }
        finally
        {
            try
            {
                Directory.Delete(root, recursive: true);
            }
            catch
            {
                // 临时目录清理失败不影响测试结论
            }
        }
    }

    [TestMethod]
    public void BuildFullPrompt_PerTurnOverride_KeepsOverrideOnly()
    {
        var root = Path.Combine(
            Path.GetTempPath(), "luban-normal-override-prompt", Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(root);
        try
        {
            var profile = new ExposedNormalAgentProfile { ConfiguredSystemPrompt = "配置前缀人设" };
            var prompt = profile.Build(new WorkspaceDescriptor("w", "W", root, "normal"),
                new AgentBuildOverrides { SystemPrompt = "本轮人设" });

            // 本轮人设整体替换基段：前缀与默认人设都不应出现
            StringAssert.StartsWith(prompt, "本轮人设");
            Assert.IsFalse(prompt.Contains("配置前缀人设"));
            Assert.IsFalse(prompt.Contains("## 待办清单（强制）"));
            Assert.IsFalse(prompt.Contains("## 工具使用原则"));
        }
        finally
        {
            try
            {
                Directory.Delete(root, recursive: true);
            }
            catch
            {
                // 临时目录清理失败不影响测试结论
            }
        }
    }

    private sealed class ExposedNormalAgentProfile : NormalAgentProfile
    {
        public string Build(WorkspaceDescriptor workspace)
            => BuildFullPrompt(workspace, new RuleEngine([]));

        public string Build(WorkspaceDescriptor workspace, AgentBuildOverrides overrides)
            => BuildFullPrompt(workspace, new RuleEngine([]), overrides);
    }
}