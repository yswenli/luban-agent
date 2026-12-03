/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： SettingsProjectionUnitTest
*描述：全局技能/规则/MCP 的设置表投影与镜像单测
*
****************************************************************************/

namespace LubanAgent.Tests;

using LubanAgentCore.Infrastructure.Settings;

[TestClass]
public class SettingsProjectionUnitTest
{
    private string _root = "";

    [TestInitialize]
    public void Setup()
    {
        _root = Path.Combine(Path.GetTempPath(), "luban-settings-proj-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(_root);
    }

    [TestCleanup]
    public void Cleanup()
    {
        try
        {
            if (Directory.Exists(_root))
                Directory.Delete(_root, recursive: true);
        }
        catch (IOException)
        {
            // 清理失败不影响断言结论
        }
    }

    [TestMethod]
    public void ProjectRestoresSkillTreeIncludingBinaryAndSubdirs()
    {
        var store = new InMemorySettingStore();
        store.SetGlobal(
            SettingsProjector.SkillKey,
            "{\"demo\":{\"SKILL.md\":{\"text\":\"# demo\"},\"scripts/a.js\":{\"text\":\"x\"},\"img/b.png\":{\"base64\":\"AAEC\"}}}",
            "admin");

        SettingsProjector.Project(store, _root);

        Assert.AreEqual("# demo", File.ReadAllText(Path.Combine(_root, "skills", "demo", "SKILL.md")));
        CollectionAssert.AreEqual(
            new byte[] { 0, 1, 2 },
            File.ReadAllBytes(Path.Combine(_root, "skills", "demo", "img", "b.png")));
    }

    [TestMethod]
    public void ProjectRestoresRulesAndMcps()
    {
        var store = new InMemorySettingStore();
        store.SetGlobal(SettingsProjector.RuleKey, "{\"r1\":\"{\\\"Id\\\":\\\"r1\\\"}\"}", "admin");
        store.SetGlobal(SettingsProjector.McpKey, "{\"m1\":\"{\\\"Name\\\":\\\"m1\\\"}\"}", "admin");

        SettingsProjector.Project(store, _root);

        Assert.AreEqual("{\"Id\":\"r1\"}", File.ReadAllText(Path.Combine(_root, "rules", "r1.json")));
        Assert.AreEqual("{\"Name\":\"m1\"}", File.ReadAllText(Path.Combine(_root, "mcps", "m1.json")));
    }

    [TestMethod]
    public void MirrorGlobalThenProjectRoundTripsFilesByteForByte()
    {
        var store = new InMemorySettingStore();

        var skillDir = Path.Combine(_root, "skills", "demo");
        Directory.CreateDirectory(Path.Combine(skillDir, "img"));
        File.WriteAllText(Path.Combine(skillDir, "SKILL.md"), "# demo\n正文");
        File.WriteAllBytes(Path.Combine(skillDir, "img", "b.png"), new byte[] { 0, 1, 2, 255 });

        Directory.CreateDirectory(Path.Combine(_root, "rules"));
        File.WriteAllText(Path.Combine(_root, "rules", "r1.json"), "{\"Id\":\"r1\"}");

        Directory.CreateDirectory(Path.Combine(_root, "mcps"));
        File.WriteAllText(Path.Combine(_root, "mcps", "m1.json"), "{\"Name\":\"m1\"}");

        SettingsProjector.MirrorGlobal(store, SettingsProjector.SkillKey, _root, "admin");
        SettingsProjector.MirrorGlobal(store, SettingsProjector.RuleKey, _root, "admin");
        SettingsProjector.MirrorGlobal(store, SettingsProjector.McpKey, _root, "admin");

        Directory.Delete(_root, recursive: true);
        SettingsProjector.Project(store, _root);

        Assert.AreEqual("# demo\n正文", File.ReadAllText(Path.Combine(_root, "skills", "demo", "SKILL.md")));
        CollectionAssert.AreEqual(
            new byte[] { 0, 1, 2, 255 },
            File.ReadAllBytes(Path.Combine(_root, "skills", "demo", "img", "b.png")));
        Assert.AreEqual("{\"Id\":\"r1\"}", File.ReadAllText(Path.Combine(_root, "rules", "r1.json")));
        Assert.AreEqual("{\"Name\":\"m1\"}", File.ReadAllText(Path.Combine(_root, "mcps", "m1.json")));
    }

    [TestMethod]
    public void MirrorWorkspaceWritesScopedKeyAndKeepsFiles()
    {
        var workspace = Path.Combine(_root, "ws");
        var skillDir = Path.Combine(workspace, ".luban-agent", "skills", "demo");
        Directory.CreateDirectory(skillDir);
        File.WriteAllText(Path.Combine(skillDir, "SKILL.md"), "# demo");

        var store = new InMemorySettingStore();
        SettingsProjector.MirrorWorkspace(store, SettingsProjector.SkillKey, workspace, "ws1", "u1");

        var mirrored = store.GetGlobal("skill.files@ws1");
        Assert.IsNotNull(mirrored);
        StringAssert.Contains(mirrored, "SKILL.md");
        Assert.IsTrue(File.Exists(Path.Combine(skillDir, "SKILL.md")), "镜像不得删改工作区文件");
        Assert.IsNull(store.GetGlobal(SettingsProjector.SkillKey), "工作区镜像不得写入全局键");
    }

    [TestMethod]
    public void ProjectSkipsPathTraversalEntries()
    {
        var store = new InMemorySettingStore();
        store.SetGlobal(
            SettingsProjector.SkillKey,
            "{\"demo\":{\"../evil.txt\":{\"text\":\"bad\"}}}",
            "admin");

        SettingsProjector.Project(store, _root);

        Assert.IsFalse(File.Exists(Path.Combine(_root, "skills", "evil.txt")));
    }
}
