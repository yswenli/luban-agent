/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：CapabilityPackageServiceUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：能力包导入导出的目录归组与重名改名
*
*****************************************************************************/

namespace LubanAgent.Tests;

using System.IO.Compression;
using System.Text;
using System.Text.Json;
using LubanAgentCore.Models;
using LubanAgentCore.Services.Management;

/// <summary>
/// <see cref="CapabilityPackageService"/> 的导入行为。
/// </summary>
[TestClass]
public class CapabilityPackageServiceUnitTest
{
    /// <summary>
    /// 同一技能下的 references/ 等子目录必须归到该技能，不能被拆成独立条目。
    /// </summary>
    [TestMethod]
    public async Task 导入技能时子目录附件归到同一技能()
    {
        var store = new CapturingStore();
        var service = new CapabilityPackageService(store, new FakeNotifier());
        using var zip = BuildZip(new Dictionary<string, string>
        {
            ["pack/alpha/SKILL.md"] = "---\nname: alpha\ndescription: A\n---\nbody",
            ["pack/alpha/references/guide.md"] = "guide",
            ["pack/beta/SKILL.md"] = "---\nname: beta\ndescription: B\n---\nbody"
        });

        var result = await service.ImportSkillsZipAsync(zip, "alice");

        Assert.AreEqual(2, result.Imported.Count);
        Assert.AreEqual(0, result.Renamed.Count);
        Assert.AreEqual(0, result.Ignored.Count, "所有文件都应有 SKILL.md 祖先，不应被忽略");

        var alpha = store.Files.Single(x => x.SkillName == "alpha");
        CollectionAssert.AreEquivalent(
            new[] { "SKILL.md", "references/guide.md" },
            alpha.Files.Select(f => f.RelativePath).ToArray());
    }

    /// <summary>
    /// 与既有条目同名时自动改名（保留两者），不覆盖内置行。
    /// </summary>
    [TestMethod]
    public async Task 导入重名时自动改名()
    {
        var store = new CapturingStore();
        store.Items.Add(new CapabilityListItem
        {
            Id = 1,
            Kind = CapabilityKind.Skill,
            Name = "alpha",
            Enabled = true,
            OwnerUserId = "system",
            Extra = new Dictionary<string, object?>
            {
                ["source"] = CapabilityAssetSource.Builtin,
                ["assetKey"] = "alpha"
            }
        });

        var service = new CapabilityPackageService(store, new FakeNotifier());
        using var zip = BuildZip(new Dictionary<string, string>
        {
            ["alpha/SKILL.md"] = "---\nname: alpha\ndescription: A\n---\nbody"
        });

        var result = await service.ImportSkillsZipAsync(zip, "alice");

        Assert.AreEqual(1, result.Imported.Count);
        Assert.AreEqual("alpha1", result.Imported[0]);
        Assert.AreEqual(1, result.Renamed.Count);
        Assert.AreEqual("builtin", store.Items[0].Extra["source"], "内置行不得被导入覆盖");
        Assert.AreEqual(2, store.Items.Count, "内置行保留，导入行另建");
    }

    /// <summary>
    /// 导出 / 外部配置是小写键（command / args / environment），导入必须能识别，否则字段静默丢失。
    /// </summary>
    [TestMethod]
    public async Task 导入小写MCP声明可识别字段()
    {
        var store = new CapturingStore();
        var service = new CapabilityPackageService(store, new FakeNotifier());

        var result = await service.ImportMcpJsonAsync(
            """
            {"mcpServers":{"demo":{"transport":"stdio","command":"npx","args":["-y","pkg"],"environment":{"K":"V"},"description":"desc"}}}
            """,
            "alice");

        Assert.AreEqual(1, result.Imported.Count);
        var saved = store.Items.Single();
        Assert.AreEqual("demo", saved.Name);
        Assert.AreEqual("desc", saved.Description);
        Assert.AreEqual("npx", saved.Extra["command"]);
        Assert.AreEqual("stdio", saved.Extra["transport"]);
        Assert.AreEqual("""["-y","pkg"]""", saved.Extra["args"]);
        Assert.AreEqual("""{"K":"V"}""", saved.Extra["environment"]);
    }

    /// <summary>
    /// 规则导入同名自动改名、不覆盖内置；导出时内置规则不进入包。
    /// </summary>    [TestMethod]
    public async Task 导入规则重名改名且导出排除内置()
    {
        var store = new CapturingStore();
        store.Items.Add(new CapabilityListItem
        {
            Id = 1,
            Kind = CapabilityKind.Rule,
            Name = "guard",
            Enabled = true,
            OwnerUserId = "system",
            Extra = new Dictionary<string, object?>
            {
                ["source"] = CapabilityAssetSource.Builtin,
                ["priority"] = "100"
            }
        });

        var service = new CapabilityPackageService(store, new FakeNotifier());
        var result = await service.ImportRulesJsonAsync(
            """{"rules":[{"name":"guard","description":"mine","actionTypePattern":"bash:*","targetPattern":"rm","action":"ask","priority":10,"enabled":true}]}""",
            "alice");

        Assert.AreEqual(1, result.Imported.Count);
        Assert.AreEqual("guard1", result.Imported[0]);
        Assert.AreEqual(1, result.Renamed.Count);
        Assert.AreEqual("builtin", store.Items[0].Extra["source"], "内置规则不得被导入覆盖");
        Assert.AreEqual(2, store.Items.Count, "内置规则保留，导入规则另建");

        var json = await service.ExportRulesJsonAsync("alice");
        using var doc = JsonDocument.Parse(json);
        var rules = doc.RootElement.GetProperty("rules");
        Assert.AreEqual(1, rules.GetArrayLength(), "导出不应包含内置规则");
        Assert.AreEqual("guard1", rules[0].GetProperty("name").GetString());
        Assert.AreEqual(10, rules[0].GetProperty("priority").GetInt32());
    }

    private static MemoryStream BuildZip(Dictionary<string, string> files)
    {
        var ms = new MemoryStream();
        using (var archive = new ZipArchive(ms, ZipArchiveMode.Create, leaveOpen: true))
        {
            foreach (var (path, content) in files)
            {
                var entry = archive.CreateEntry(path);
                using var writer = new StreamWriter(entry.Open(), Encoding.UTF8);
                writer.Write(content);
            }
        }

        ms.Position = 0;
        return ms;
    }

    private sealed class FakeNotifier : ICapabilityChangeNotifier
    {
        public void Notify(string kind, string? name = null)
        {
        }
    }

    private sealed record SavedFiles(string SkillName, List<CapabilitySkillFileInput> Files);

    private sealed class CapturingStore : ICapabilityStore
    {
        public List<CapabilityListItem> Items { get; } = [];

        public List<SavedFiles> Files { get; } = [];

        public Task<List<CapabilityListItem>> ListAsync(string kind, string currentUserId, bool isAdmin, string? ownerFilter, CancellationToken ct = default, bool desensitize = true)
            => Task.FromResult(Items.Where(x => x.Kind == kind).ToList());

        public Task<CapabilityListItem?> GetAsync(string kind, long id, string currentUserId, bool isAdmin, CancellationToken ct = default)
            => Task.FromResult(Items.FirstOrDefault(x => x.Kind == kind && x.Id == id));

        public Task<CapabilityListItem> SaveAsync(string kind, CapabilitySaveRequest request, string currentUserId, bool isAdmin, CancellationToken ct = default)
        {
            var item = new CapabilityListItem
            {
                Id = Items.Count + 1,
                Kind = kind,
                Name = request.Name,
                Description = request.Description,
                Enabled = request.Enabled,
                Visibility = request.Visibility,
                OwnerUserId = currentUserId,
                Extra = request.Extra.ToDictionary(x => x.Key, x => (object?)x.Value)
            };
            Items.Add(item);
            return Task.FromResult(item);
        }

        public Task DeleteAsync(string kind, long id, string currentUserId, bool isAdmin, CancellationToken ct = default)
        {
            Items.RemoveAll(x => x.Id == id);
            return Task.CompletedTask;
        }

        public Task SaveSkillFilesAsync(long skillId, IReadOnlyList<CapabilitySkillFileInput> files, CancellationToken ct = default)
        {
            var item = Items.Single(x => x.Id == skillId);
            Files.Add(new SavedFiles(item.Name, files.ToList()));
            return Task.CompletedTask;
        }

        public Task<List<CapabilityOwnerInfo>> ListOwnersAsync(CancellationToken ct = default)
            => Task.FromResult(new List<CapabilityOwnerInfo>());
    }
}
