/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：CapabilityMigratorTests
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：能力资产迁移器测试（临时目录，不触碰真实配置）
*
*****************************************************************************/

using System.IO.Compression;
using System.Text.Json.Nodes;
using LubanAgentCore.Skills;

namespace LubanAgent.Tests;

/// <summary>
/// 迁移器行为：演练不删文件、归档与清单生成、实际执行后源清理。
/// 全部在临时目录内进行，不触碰用户真实 ~/.luban-agent。
/// </summary>
[TestClass]
public class CapabilityMigratorTests
{
    private string _root = "";

    /// <summary>
    /// 每个用例各自准备独立的临时根目录。
    /// </summary>
    [TestInitialize]
    public void Setup()
    {
        _root = Path.Combine(Path.GetTempPath(), "luban-cap-mig-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(_root);
    }

    /// <summary>
    /// 清理临时根目录。
    /// </summary>
    [TestCleanup]
    public void Cleanup()
    {
        if (Directory.Exists(_root))
        {
            Directory.Delete(_root, true);
        }
    }

    /// <summary>
    /// 演练模式：写入存储、生成归档和清单，但绝不删除源文件。
    /// </summary>
    [TestMethod]
    public async Task 演练模式不删除源文件()
    {
        var (configPath, skillDir) = ArrangeSources();

        var store = new FakeStore();
        var migrator = new CapabilityMigrator(store);

        var result = await migrator.RunAsync(new CapabilityMigrationOptions
        {
            GlobalConfigRoot = _root,
            DeleteSource = false,
            SystemOwnerUserId = "yswenli"
        });

        Assert.IsTrue(result.DryRun);
        Assert.AreEqual(1, result.RulesWritten);
        Assert.AreEqual(1, result.McpsWritten);
        Assert.AreEqual(2, result.SkillsWritten);
        Assert.AreEqual(2, result.SkillFilesWritten);

        Assert.IsTrue(File.Exists(configPath), "演练不得删除 config.json");
        Assert.IsTrue(Directory.Exists(skillDir), "演练不得删除技能目录");
        Assert.IsTrue(File.Exists(result.ArchivePath), "必须生成归档包");
        Assert.IsTrue(File.Exists(result.ManifestPath), "必须生成映射清单");

        using var zip = System.IO.Compression.ZipFile.OpenRead(result.ArchivePath!);
        Assert.AreEqual(3, zip.Entries.Count, $"归档应含 config.json + SKILL.md + run.ps1，实际 {zip.Entries.Count}");
    }

    /// <summary>
    /// 实际执行：清空 config.json 的三数组并删除技能目录，归档仍在。
    /// </summary>
    [TestMethod]
    public async Task 实际执行清空配置并删除技能目录()
    {
        var (configPath, skillDir) = ArrangeSources();

        var migrator = new CapabilityMigrator(new FakeStore());
        var result = await migrator.RunAsync(new CapabilityMigrationOptions
        {
            GlobalConfigRoot = _root,
            DeleteSource = true,
            SystemOwnerUserId = "yswenli"
        });

        Assert.IsFalse(result.DryRun);
        Assert.AreEqual(1, result.ConfigFilesCleared);
        Assert.AreEqual(1, result.SourcesDeleted);
        Assert.IsFalse(Directory.Exists(skillDir), "实际执行后技能目录应被删除");
        Assert.IsTrue(File.Exists(result.ArchivePath), "归档必须保留");

        var json = JsonNode.Parse(File.ReadAllText(configPath))!.AsObject();
        Assert.AreEqual(0, json["CustomRules"]!.AsArray().Count);
        Assert.AreEqual(0, json["CustomSkills"]!.AsArray().Count);
        Assert.AreEqual(0, json["McpServers"]!.AsArray().Count);
    }

    /// <summary>
    /// 校验失败（存储未真正写入）时必须抛异常，且不删除任何源文件。
    /// </summary>
    [TestMethod]
    public async Task 校验失败时中止且不删除()
    {
        var (configPath, skillDir) = ArrangeSources();

        var migrator = new CapabilityMigrator(new DroppingStore());

        await AssertEx.ThrowsAsync<InvalidOperationException>(() => migrator.RunAsync(new CapabilityMigrationOptions
        {
            GlobalConfigRoot = _root,
            DeleteSource = true,
            SystemOwnerUserId = "yswenli"
        }));

        Assert.IsTrue(File.Exists(configPath), "校验失败不得删除 config.json");
        Assert.IsTrue(Directory.Exists(skillDir), "校验失败不得删除技能目录");
    }

    /// <summary>
    /// 根目录不存在时直接拒绝，避免误判为空迁移。
    /// </summary>
    [TestMethod]
    public async Task 根目录不存在时抛异常()
    {
        var migrator = new CapabilityMigrator(new FakeStore());

        await AssertEx.ThrowsAsync<DirectoryNotFoundException>(() => migrator.RunAsync(new CapabilityMigrationOptions
        {
            GlobalConfigRoot = Path.Combine(_root, "not-exist"),
            DeleteSource = true
        }));
    }

    /// <summary>
    /// 迁移后条目归属内置管理员且为系统可见性。
    /// </summary>
    [TestMethod]
    public async Task 条目归属内置管理员且为系统可见性()
    {
        ArrangeSources();
        var store = new FakeStore();

        await new CapabilityMigrator(store).RunAsync(new CapabilityMigrationOptions
        {
            GlobalConfigRoot = _root,
            DeleteSource = false,
            SystemOwnerUserId = "yswenli"
        });

        Assert.IsTrue(store.Saved.Count > 0);
        Assert.IsTrue(store.Saved.All(x => x.OwnerUserId == "yswenli"));
        Assert.IsTrue(store.Saved.All(x => x.Visibility == CapabilityVisibility.System));
    }

    /// <summary>
    /// 内置技能由文件播种并在运行期始终从目录加载，迁移必须跳过它们，
    /// 且实际执行时不得删除其目录，否则内置能力会从产品里消失。
    /// </summary>
    [TestMethod]
    public async Task 内置技能目录不迁移也不删除()
    {
        var (_, skillDir) = ArrangeSources();

        var builtinId = BuiltinSkillPack.SkillIds.First();
        var builtinDir = Path.Combine(_root, "skills", builtinId);
        Directory.CreateDirectory(builtinDir);
        File.WriteAllText(Path.Combine(builtinDir, "SKILL.md"), "# builtin");

        var result = await new CapabilityMigrator(new FakeStore()).RunAsync(new CapabilityMigrationOptions
        {
            GlobalConfigRoot = _root,
            DeleteSource = true,
            SystemOwnerUserId = "yswenli"
        });

        // 仍然只有配置技能 + file-skill 两条，内置技能不进表
        Assert.AreEqual(2, result.SkillsWritten);
        Assert.IsTrue(result.Skipped.Any(x => x.Contains(builtinId)), "跳过原因应记录内置技能目录");

        Assert.IsTrue(Directory.Exists(builtinDir), "实际执行后内置技能目录必须保留");
        Assert.IsFalse(Directory.Exists(skillDir), "普通技能目录仍应被删除");
    }

    private (string ConfigPath, string SkillDir) ArrangeSources()
    {
        var userDir = Path.Combine(_root, "users", "alice");
        Directory.CreateDirectory(userDir);
        var configPath = Path.Combine(userDir, "config.json");
        File.WriteAllText(configPath, """
        {
          "CustomRules": [
            { "Id": "r1", "Name": "禁止推送", "ActionTypePattern": "git:*", "TargetPattern": "push", "Action": "deny", "Priority": 10, "Enabled": true }
          ],
          "CustomSkills": [
            { "Id": "s1", "Name": "配置技能", "Description": "d", "PromptTemplate": "p", "TriggerKeywords": ["k"], "Examples": ["e"] }
          ],
          "McpServers": [
            { "Name": "local-mcp", "Description": "m", "Transport": "stdio", "Command": "npx", "Args": ["-y"], "Headers": { "h": "1" }, "Environment": { "E": "1" }, "Enabled": true }
          ]
        }
        """);

        var skillDir = Path.Combine(_root, "skills", "file-skill");
        Directory.CreateDirectory(Path.Combine(skillDir, "scripts"));
        File.WriteAllText(Path.Combine(skillDir, "SKILL.md"), "# file skill");
        File.WriteAllText(Path.Combine(skillDir, "scripts", "run.ps1"), "echo hi");

        return (configPath, skillDir);
    }

    private sealed class FakeStore : ICapabilityStore
    {
        public List<CapabilityListItem> Saved { get; } = [];

        public Dictionary<long, int> FileCounts { get; } = [];

        private long _seq;

        public Task<List<CapabilityListItem>> ListAsync(string kind, string currentUserId, bool isAdmin, string? ownerFilter, CancellationToken ct = default, bool desensitize = true)
            => Task.FromResult(Saved.Where(x => x.Kind == kind).ToList());

        public Task<CapabilityListItem?> GetAsync(string kind, long id, string currentUserId, bool isAdmin, CancellationToken ct = default)
            => Task.FromResult(Saved.FirstOrDefault(x => x.Kind == kind && x.Id == id));

        public Task<CapabilityListItem> SaveAsync(string kind, CapabilitySaveRequest request, string currentUserId, bool isAdmin, CancellationToken ct = default)
        {
            var owner = string.IsNullOrWhiteSpace(request.OwnerUserId) ? currentUserId : request.OwnerUserId!;
            var existing = Saved.FirstOrDefault(x => x.Kind == kind && x.Id == request.Id && request.Id > 0);
            var item = existing ?? new CapabilityListItem { Id = ++_seq, Kind = kind };
            item.Name = request.Name;
            item.OwnerUserId = owner;
            item.Visibility = request.Visibility;
            item.Enabled = request.Enabled;
            item.Extra = request.Extra.ToDictionary(x => x.Key, x => (object?)x.Value);
            item.Extra["fileCount"] = existing is null ? 0 : item.Extra.GetValueOrDefault("fileCount");
            if (existing is null)
            {
                Saved.Add(item);
            }

            return Task.FromResult(item);
        }

        public Task DeleteAsync(string kind, long id, string currentUserId, bool isAdmin, CancellationToken ct = default)
            => throw new NotSupportedException();

        public Task SaveSkillFilesAsync(long skillId, IReadOnlyList<CapabilitySkillFileInput> files, CancellationToken ct = default)
        {
            FileCounts[skillId] = files.Count;
            var item = Saved.FirstOrDefault(x => x.Id == skillId);
            if (item is not null)
            {
                item.Extra["fileCount"] = files.Count;
            }

            return Task.CompletedTask;
        }

        public Task<List<CapabilityOwnerInfo>> ListOwnersAsync(CancellationToken ct = default)
            => Task.FromResult(new List<CapabilityOwnerInfo>());
    }

    private sealed class DroppingStore : ICapabilityStore
    {
        public Task<List<CapabilityListItem>> ListAsync(string kind, string currentUserId, bool isAdmin, string? ownerFilter, CancellationToken ct = default, bool desensitize = true)
            => Task.FromResult(new List<CapabilityListItem>());

        public Task<CapabilityListItem?> GetAsync(string kind, long id, string currentUserId, bool isAdmin, CancellationToken ct = default)
            => Task.FromResult<CapabilityListItem?>(null);

        public Task<CapabilityListItem> SaveAsync(string kind, CapabilitySaveRequest request, string currentUserId, bool isAdmin, CancellationToken ct = default)
            => Task.FromResult(new CapabilityListItem { Id = 1, Kind = kind, Name = request.Name });

        public Task DeleteAsync(string kind, long id, string currentUserId, bool isAdmin, CancellationToken ct = default)
            => Task.CompletedTask;

        public Task SaveSkillFilesAsync(long skillId, IReadOnlyList<CapabilitySkillFileInput> files, CancellationToken ct = default)
            => Task.CompletedTask;

        public Task<List<CapabilityOwnerInfo>> ListOwnersAsync(CancellationToken ct = default)
            => Task.FromResult(new List<CapabilityOwnerInfo>());
    }
}

/// <summary>
/// 异步异常断言辅助。
/// </summary>
internal static class AssertEx
{
    /// <summary>
    /// 断言异步操作抛出指定异常。
    /// </summary>
    public static async Task ThrowsAsync<T>(Func<Task> action) where T : Exception
    {
        try
        {
            await action();
        }
        catch (T)
        {
            return;
        }

        Assert.Fail($"预期抛出 {typeof(T).Name}");
    }

    /// <summary>
    /// 断言同步操作抛出指定异常。
    /// </summary>
    public static void ThrowsSync<T>(Action action) where T : Exception
    {
        try
        {
            action();
        }
        catch (T)
        {
            return;
        }

        Assert.Fail($"预期抛出 {typeof(T).Name}");
    }
}
