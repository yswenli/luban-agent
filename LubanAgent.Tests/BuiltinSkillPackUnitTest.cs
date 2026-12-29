/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：BuiltinSkillPackUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/1
*描述：内置技能包（superpowers 快照）的装载与按工作区播种策略
*
*****************************************************************************/

namespace LubanAgent.Tests;

using System.Security.Cryptography;
using System.Text;
using LubanAgentCore.Skills;

/// <summary>
/// 内置技能包：整树嵌入、按工作区播种，且只覆盖用户没改过的副本。
/// </summary>
[TestClass]
public class BuiltinSkillPackUnitTest
{
    /// <summary>随程序集发布的内容快照：15 个技能 / 80 个文件（superpowers 7.0.2）。</summary>
    private const int SnapshotFileCount = 80;

    private static string NewTempDirectory()
        => Path.Combine(Path.GetTempPath(), "luban-builtin-pack-" + Guid.NewGuid().ToString("N"));

    private static void TryDelete(string path)
    {
        try
        {
            if (Directory.Exists(path)) Directory.Delete(path, recursive: true);
        }
        catch
        {
            // 测试清理失败不影响结论
        }
    }

    private static string ReadText(string relativePath)
    {
        var file = BuiltinSkillPack.Files.FirstOrDefault(
            item => item.RelativePath.Equals(relativePath, StringComparison.OrdinalIgnoreCase));
        Assert.IsNotNull(file, $"内置技能包缺少文件：{relativePath}");
        return Encoding.UTF8.GetString(file!.Content);
    }

    /// <summary>合成一个只含 SKILL.md 的技能包文件。</summary>
    private static BuiltinSkillPack.PackFile Pack(string content)
        => new("demo", "demo/SKILL.md", Encoding.UTF8.GetBytes(content));

    /// <summary>合成一个附属文件。</summary>
    private static BuiltinSkillPack.PackFile Extra(string content)
        => new("demo", "demo/ref.md", Encoding.UTF8.GetBytes(content));

    [TestMethod]
    public void EmbeddedPack_ContainsAllFifteenSkills()
    {
        var files = BuiltinSkillPack.Files;

        Assert.AreEqual(SnapshotFileCount, files.Count, "内置技能包文件数应与快照一致");
        Assert.AreEqual(15, BuiltinSkillPack.SkillIds.Count, "内置技能包应包含 15 个技能");

        foreach (var id in new[]
                 {
                     "brainstorming",
                     "diagnosing-superpowers",
                     "subagent-driven-development",
                     "using-superpowers",
                     "writing-skills"
                 })
        {
            Assert.IsTrue(BuiltinSkillPack.SkillIds.Contains(id), $"缺少技能：{id}");
        }

        // 没有 SKILL.md 的目录不会被 SkillLoader 识别，必须逐个校验
        foreach (var id in BuiltinSkillPack.SkillIds)
        {
            Assert.IsTrue(
                files.Any(file => file.RelativePath.Equals($"{id}/SKILL.md", StringComparison.OrdinalIgnoreCase)),
                $"{id} 缺少 SKILL.md");
        }
    }

    /// <summary>
    /// 内置内容必须是适配过的那份：视觉伴侣走宿主工具，个人技能目录写成 Luban 的路径。
    /// </summary>
    [TestMethod]
    public void EmbeddedPack_IsAdaptedToLubanHost()
    {
        var visual = ReadText("brainstorming/visual-companion.md");
        StringAssert.Contains(visual, "StartVisualCompanion");
        StringAssert.Contains(visual, "VisualCompanionStatus");
        Assert.IsFalse(
            visual.Contains("bash scripts/start-server.sh", StringComparison.Ordinal),
            "适配版不应再让模型执行视觉伴侣启动脚本");

        var writing = ReadText("writing-skills/SKILL.md");
        StringAssert.Contains(writing, "~/.luban-agent/skills/");
        StringAssert.Contains(writing, "<workspace>/.luban-agent/skills/");
    }

    /// <summary>
    /// 子任务必须走宿主内建的任务子智能体，不得在 Bash 里起外部编码 CLI 并把日志回灌主会话。
    /// </summary>
    [TestMethod]
    public void EmbeddedPack_RoutesSubagentsThroughTaskSubAgent()
    {
        var usingSuperpowers = ReadText("using-superpowers/SKILL.md");
        StringAssert.Contains(usingSuperpowers, "TaskSubAgent", "using-superpowers 应指明子任务用 TaskSubAgent 派发");
        StringAssert.Contains(usingSuperpowers, "opencode", "using-superpowers 应明确禁止用 Bash 起 opencode 跑子任务");

        var sdd = ReadText("subagent-driven-development/SKILL.md");
        StringAssert.Contains(sdd, "TaskSubAgent", "SDD 应指明派发子代理使用 TaskSubAgent");
        StringAssert.Contains(sdd, "opencode", "SDD 应明确禁止用 Bash 起 opencode 跑子任务");

        // 其余带派发块的模板也必须走 TaskSubAgent，不得残留旧 harness 的 Subagent (general-purpose): 写法
        var parallel = ReadText("dispatching-parallel-agents/SKILL.md");
        StringAssert.Contains(parallel, "TaskSubAgent", "并行派发模板应改用 TaskSubAgent");
        Assert.IsFalse(parallel.Contains("Subagent (general-purpose):", StringComparison.Ordinal),
            "并行派发模板不应残留旧 Subagent (general-purpose): 写法");

        var reviewerTemplate = ReadText("requesting-code-review/code-reviewer.md");
        StringAssert.Contains(reviewerTemplate, "TaskSubAgent:", "code reviewer 模板派发块应改用 TaskSubAgent");
        StringAssert.Contains(reviewerTemplate, "agentType: \"reviewer\"");
        Assert.IsFalse(reviewerTemplate.Contains("Subagent (general-purpose):", StringComparison.Ordinal),
            "code reviewer 模板不应残留旧 Subagent (general-purpose): 写法");

        var reviewerSkill = ReadText("requesting-code-review/SKILL.md");
        StringAssert.Contains(reviewerSkill, "TaskSubAgent", "requesting-code-review 应指明用 TaskSubAgent 派发");
        Assert.IsFalse(reviewerSkill.Contains("`general-purpose` subagent", StringComparison.Ordinal),
            "requesting-code-review 不应再指示派发 general-purpose subagent");

        var builderCheck = ReadText("brainstorming/builder-check-prompt.md");
        StringAssert.Contains(builderCheck, "TaskSubAgent", "builder check 模板应指明用 TaskSubAgent 派发");
        Assert.IsFalse(builderCheck.Contains("general-purpose subagent", StringComparison.Ordinal),
            "builder check 模板不应再指示派发 general-purpose subagent");
    }

    [TestMethod]
    public void Sync_SeedsAllFilesIntoEmptyDirectory()
    {
        var root = NewTempDirectory();
        try
        {
            BuiltinSkillPack.Sync(root);

            foreach (var file in BuiltinSkillPack.Files)
            {
                var target = Path.Combine(root, file.RelativePath.Replace('/', Path.DirectorySeparatorChar));
                Assert.IsTrue(File.Exists(target), $"缺少文件：{file.RelativePath}");
            }

            Assert.IsTrue(
                File.Exists(Path.Combine(root, BuiltinSkillPack.ManifestFileName)),
                "播种后应写入技能包清单");
        }
        finally
        {
            TryDelete(root);
        }
    }

    [TestMethod]
    public void Sync_OverwritesUnmodifiedCopy_ButKeepsUserEdits()
    {
        var root = NewTempDirectory();
        try
        {
            var target = Path.Combine(root, "demo", "SKILL.md");

            BuiltinSkillPack.Sync(root, [Pack("v1")]);
            Assert.AreEqual("v1", File.ReadAllText(target));

            BuiltinSkillPack.Sync(root, [Pack("v2")]);
            Assert.AreEqual("v2", File.ReadAllText(target), "未改动的播种副本应随内置更新刷新");

            File.WriteAllText(target, "用户改过");
            BuiltinSkillPack.Sync(root, [Pack("v1")]);
            Assert.AreEqual("用户改过", File.ReadAllText(target), "用户改过的副本必须保留");
        }
        finally
        {
            TryDelete(root);
        }
    }

    [TestMethod]
    public void Sync_DoesNotRestoreUserDeletedFile_AndAddsNewFiles()
    {
        var root = NewTempDirectory();
        try
        {
            BuiltinSkillPack.Sync(root, [Pack("v1")]);
            var target = Path.Combine(root, "demo", "SKILL.md");
            File.Delete(target);

            BuiltinSkillPack.Sync(root, [Pack("v1")]);
            Assert.IsFalse(File.Exists(target), "清单记录过、用户删掉的文件不应回填");

            BuiltinSkillPack.Sync(root, [Pack("v1"), Extra("ref")]);
            Assert.IsTrue(
                File.Exists(Path.Combine(root, "demo", "ref.md")),
                "内置新增的附属文件必须补齐");
        }
        finally
        {
            TryDelete(root);
        }
    }

    [TestMethod]
    public void Sync_RejectsPathsOutsideSkillRoot()
    {
        var root = NewTempDirectory();
        try
        {
            BuiltinSkillPack.Sync(root,
            [
                new BuiltinSkillPack.PackFile("demo", "../evil.md", Encoding.UTF8.GetBytes("x")),
                new BuiltinSkillPack.PackFile("demo", "C:/evil.md", Encoding.UTF8.GetBytes("x")),
                new BuiltinSkillPack.PackFile("demo", "demo/../evil.md", Encoding.UTF8.GetBytes("x"))
            ]);

            Assert.IsFalse(File.Exists(Path.Combine(Path.GetDirectoryName(root)!, "evil.md")), "不得越出技能根目录");
            Assert.IsFalse(File.Exists(Path.Combine(root, "evil.md")));
        }
        finally
        {
            TryDelete(root);
        }
    }

    /// <summary>
    /// 升级迁移：工作区里的 SKILL.md 可能是旧版硬编码内置技能的播种副本，
    /// 其哈希记在框架清单 .seeded.json 中，应允许被技能包覆盖。
    /// </summary>
    [TestMethod]
    public void Sync_OverwritesLegacyFrameworkSeededSkillMd()
    {
        var root = NewTempDirectory();
        try
        {
            var skillDirectory = Path.Combine(root, "demo");
            Directory.CreateDirectory(skillDirectory);
            var target = Path.Combine(skillDirectory, "SKILL.md");
            const string legacy = "---\nname: 旧版\n---\n旧正文";
            File.WriteAllText(target, legacy);

            var hash = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(legacy)));
            File.WriteAllText(Path.Combine(root, ".seeded.json"), "{\"demo\":\"" + hash + "\"}");

            BuiltinSkillPack.Sync(root, [Pack("新版")]);

            Assert.AreEqual("新版", File.ReadAllText(target), "哈希命中的旧播种副本应被升级覆盖");
        }
        finally
        {
            TryDelete(root);
        }
    }

    /// <summary>
    /// 播种出来的目录必须能被 SkillLoader 识别：id、名称、技能目录三项都要对，
    /// 且工作区级副本要压过用户级同名技能。
    /// </summary>
    [TestMethod]
    public void SeededPack_IsLoadableAndOverridesUserLevelCopies()
    {
        var root = NewTempDirectory();
        try
        {
            var skillsDir = Path.Combine(root, ".luban-agent", "skills");
            BuiltinSkillPack.Sync(skillsDir);

            var registry = new SkillRegistry(Array.Empty<ISkill>());
            registry.LoadFromWorkspace(root);

            foreach (var id in BuiltinSkillPack.SkillIds)
            {
                var skill = registry.Get(id);
                Assert.IsNotNull(skill, $"播种后的技能未被加载：{id}");
                Assert.IsFalse(string.IsNullOrWhiteSpace(skill!.Description), $"{id} 缺少描述");
                Assert.IsNotNull(skill.SourceDirectory, $"{id} 缺少技能目录");
                Assert.IsTrue(
                    Path.GetFullPath(skill.SourceDirectory!).StartsWith(
                        Path.GetFullPath(skillsDir) + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase),
                    $"{id} 应加载自工作区播种目录，实际：{skill.SourceDirectory}");
            }

            // superpowers: 前缀引用在加载后也应能解析
            Assert.IsNotNull(registry.Get("superpowers:subagent-driven-development"));
        }
        finally
        {
            TryDelete(root);
        }
    }
}