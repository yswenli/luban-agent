/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：SkillInstallOptionsUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：技能市场安装选项：来源写入、重名改名、覆盖保留原字段与权限闸门
*
*****************************************************************************/

namespace LubanAgent.Tests;

using System.Text;
using LubanAgentCore.Models;
using LubanAgentCore.Services.Management;

/// <summary>
/// <see cref="CapabilityPackageService.InstallSkillAsync"/> 的装机语义。
/// </summary>
[TestClass]
public class SkillInstallOptionsUnitTest
{
    private static readonly byte[] SkillMd = Encoding.UTF8.GetBytes("---\nname: pdf\ndescription: Read PDFs\ncategory: docs\n---\nbody");

    /// <summary>
    /// 市场安装要把上游来源摊成 extra 键，并自动补安装时间。
    /// </summary>
    [TestMethod]
    public async Task 市场安装写入来源元数据()
    {
        var store = new CapturingStore();
        var service = new CapabilityPackageService(store, new FakeNotifier());

        var result = await service.InstallSkillAsync(
            "pdf",
            [("SKILL.md", SkillMd), ("references/guide.md", Encoding.UTF8.GetBytes("guide"))],
            "alice",
            new SkillInstallOptions
            {
                Origin = "skills.sh",
                OriginRepo = "anthropics/skills",
                OriginPath = "skills/pdf",
                OriginRef = "0123456789abcdef",
                CategoryFallback = "imported"
            });

        var saved = store.Items.Single();
        Assert.AreEqual("pdf", result.Name);
        Assert.IsFalse(result.Renamed);
        Assert.IsFalse(result.Overwritten);
        Assert.AreEqual(2, result.FileCount);
        Assert.AreEqual("skills.sh", saved.Extra["origin"]);
        Assert.AreEqual("anthropics/skills", saved.Extra["originRepo"]);
        Assert.AreEqual("skills/pdf", saved.Extra["originPath"]);
        Assert.AreEqual("0123456789abcdef", saved.Extra["originRef"]);
        Assert.IsFalse(string.IsNullOrWhiteSpace(Convert.ToString(saved.Extra["originInstalledAt"])), "安装时间应由服务端补齐");
        Assert.AreEqual("docs", saved.Extra["category"], "SKILL.md 声明的分类优先于兜底分类");
        Assert.AreEqual(CapabilityAssetSource.Import, Convert.ToString(saved.Extra["source"]));
    }

    /// <summary>
    /// 同名默认「保留两者」：新装条目加数字后缀，既有条目原样保留。
    /// </summary>
    [TestMethod]
    public async Task 同名默认保留并加数字后缀()
    {
        var store = new CapturingStore();
        store.Items.Add(Skill("pdf", id: 1, owner: "alice"));

        var service = new CapabilityPackageService(store, new FakeNotifier());
        var result = await service.InstallSkillAsync("pdf", [("SKILL.md", SkillMd)], "alice", new SkillInstallOptions
        {
            Origin = "skills.sh",
            Name = "pdf"
        });

        Assert.AreEqual("pdf1", result.Name, "后缀是数字而不是连字符");
        Assert.IsTrue(result.Renamed);
        Assert.IsFalse(result.Overwritten);
        Assert.AreEqual("pdf", store.Items[0].Name, "既有条目不得被动");
        Assert.AreEqual(2, store.Items.Count);
    }

    /// <summary>
    /// 覆盖只换内容：名称 / 可见性 / 启停 / assetKey 与来源以外的一切保持原值，附件整批替换。
    /// </summary>
    [TestMethod]
    public async Task 覆盖保留名称可见性与启停()
    {
        var store = new CapturingStore();
        var existing = Skill("pdf", id: 7, owner: "alice");
        existing.Visibility = CapabilityVisibility.Public;
        existing.Enabled = false;
        existing.Extra["assetKey"] = "pdf-key";
        store.Items.Add(existing);

        var service = new CapabilityPackageService(store, new FakeNotifier());
        var result = await service.InstallSkillAsync(
            "pdf-beta",
            [("SKILL.md", SkillMd)],
            "alice",
            new SkillInstallOptions
            {
                OverwriteId = 7,
                Name = "换个名字也不生效",
                Visibility = CapabilityVisibility.System,
                Enabled = true,
                Origin = "skills.sh",
                OriginRepo = "anthropics/skills",
                OriginRef = "feedface"
            });

        var saved = store.Items.Last();
        Assert.IsTrue(result.Overwritten);
        Assert.IsFalse(result.Renamed);
        Assert.AreEqual("pdf", saved.Name, "覆盖不改名称");
        Assert.AreEqual(CapabilityVisibility.Public, saved.Visibility, "覆盖不改可见性");
        Assert.IsFalse(saved.Enabled, "覆盖不改启停");
        Assert.AreEqual("pdf-key", saved.Extra["assetKey"], "覆盖不改 assetKey");
        Assert.AreEqual("skills.sh", saved.Extra["origin"]);
        Assert.AreEqual("feedface", saved.Extra["originRef"]);
        Assert.AreEqual(1, store.Files.Count, "覆盖应整批替换附件");
        CollectionAssert.AreEquivalent(new[] { "SKILL.md" }, store.Files[0].Files.Select(f => f.RelativePath).ToArray());
    }

    /// <summary>内置技能不可覆盖。</summary>
    [TestMethod]
    public async Task 内置技能拒绝覆盖()
    {
        var store = new CapturingStore();
        var builtin = Skill("pdf", id: 3, owner: "system");
        builtin.Extra["source"] = CapabilityAssetSource.Builtin;
        store.Items.Add(builtin);

        var service = new CapabilityPackageService(store, new FakeNotifier());

        await Assert.ThrowsExactlyAsync<InvalidOperationException>(() => service.InstallSkillAsync(
            "pdf",
            [("SKILL.md", SkillMd)],
            "alice",
            new SkillInstallOptions { OverwriteId = 3 }));
    }

    /// <summary>无权写入的条目（他人公开技能）拒绝覆盖。</summary>
    [TestMethod]
    public async Task 只读技能拒绝覆盖()
    {
        var store = new CapturingStore();
        var others = Skill("pdf", id: 5, owner: "bob");
        others.CanWrite = false;
        store.Items.Add(others);

        var service = new CapabilityPackageService(store, new FakeNotifier());

        await Assert.ThrowsExactlyAsync<UnauthorizedAccessException>(() => service.InstallSkillAsync(
            "pdf",
            [("SKILL.md", SkillMd)],
            "alice",
            new SkillInstallOptions { OverwriteId = 5 }));
    }

    private static CapabilityListItem Skill(string name, long id, string owner) => new()
    {
        Id = id,
        Kind = CapabilityKind.Skill,
        Name = name,
        Enabled = true,
        OwnerUserId = owner,
        CanWrite = true,
        Visibility = CapabilityVisibility.Private,
        Extra = new Dictionary<string, object?>
        {
            ["source"] = CapabilityAssetSource.Import,
            ["assetKey"] = name
        }
    };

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
                CanWrite = true,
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
