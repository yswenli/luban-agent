/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：SettingsProjectionUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：全局技能/规则/MCP 的设置表投影与镜像单测
*
*****************************************************************************/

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
    public void ProjectKeepsDiskFileWhenMirrorFailedMarkerExists()
    {
        var store = new InMemorySettingStore();
        store.SetGlobal(
            SettingsProjector.SkillKey,
            "{\"demo\":{\"SKILL.md\":{\"text\":\"# old\"}}}",
            "admin");

        var file = Path.Combine(_root, "skills", "demo", "SKILL.md");
        Directory.CreateDirectory(Path.GetDirectoryName(file)!);
        File.WriteAllText(file, "# new");

        var failing = new FailingGlobalStore(store, SettingsProjector.SkillKey);
        Assert.ThrowsExactly<InvalidOperationException>(() =>
            SettingsProjector.MirrorGlobal(failing, SettingsProjector.SkillKey, _root, "admin"));

        SettingsProjector.Project(store, _root);

        Assert.AreEqual("# new", File.ReadAllText(file), "镜像失败后启动投影不得用旧库覆盖磁盘文件");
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

    /// <summary>指定键写库失败、其余键透传的测试替身。</summary>
    private sealed class FailingGlobalStore : ISettingStore
    {
        private readonly ISettingStore _inner;
        private readonly string _failKey;

        public FailingGlobalStore(ISettingStore inner, string failKey)
        {
            _inner = inner;
            _failKey = failKey;
        }

        public string? GetGlobal(string key) => _inner.GetGlobal(key);

        public void SetGlobal(string key, string value, string updateUser)
        {
            if (key == _failKey) throw new InvalidOperationException("模拟写库失败");
            _inner.SetGlobal(key, value, updateUser);
        }

        public string? GetUser(string userId, string key) => _inner.GetUser(userId, key);

        public void SetUser(string userId, string key, string value) => _inner.SetUser(userId, key, value);

        public IReadOnlyDictionary<string, string> GetAllUser(string userId) => _inner.GetAllUser(userId);
    }
}
