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

    private sealed class ExposedNormalAgentProfile : NormalAgentProfile
    {
        public string Build(WorkspaceDescriptor workspace)
            => BuildFullPrompt(workspace, new RuleEngine([]));
    }
}