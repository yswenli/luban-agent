/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：AgentManagementServiceUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：Agent 管理服务单测——用内存假仓储覆盖同名冲突、可见性、复制降级、
*
*      发布权限与详情能力状态，不触发 LuBanOrm。
*
*****************************************************************************/

using LubanAgentCore.Models;
using LubanAgentCore.Services.Agents;
using LubanAgentCore.Services.Management;
using LubanAgentCore.Services.Management.Models;

namespace LubanAgent.Tests;

[TestClass]
public class AgentManagementServiceUnitTest
{
    private static AgentManagementService Create(FakeRepo repo) =>
        new(repo, FakeCatalog.Empty, new FakeWorkspaceLookup(), new FakeModelLookup());

    private static AgentManagementService Create(FakeRepo repo, IAgentCatalogService catalog) =>
        new(repo, catalog, new FakeWorkspaceLookup(), new FakeModelLookup());

    private static AgentManagementService Create(FakeRepo repo, IAgentWorkspaceLookup workspaces) =>
        new(repo, FakeCatalog.Empty, workspaces, new FakeModelLookup());

    [TestMethod]
    public async Task Save_同名_抛冲突()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent { AgentId = "a1", UserId = "u1", Name = "发布巡检", GroupName = "" });
        var svc = Create(repo);

        await Assert.ThrowsExactlyAsync<AgentNameConflictException>(() =>
            svc.SaveAsync("u1", new SaveAgentCommand(null, "发布巡检", "", "", "定义", null, null, null, [], [], [])));
    }

    [TestMethod]
    public async Task List_只含自己的与共享的()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent { AgentId = "mine", UserId = "u1", Name = "我的" });
        repo.Rows.Add(new DbAgent { AgentId = "shared", UserId = "u2", Name = "共享", Visibility = "shared" });
        repo.Rows.Add(new DbAgent { AgentId = "private", UserId = "u2", Name = "他人私有" });

        var list = await Create(repo).ListAsync("u1");

        CollectionAssert.AreEquivalent(new[] { "mine", "shared" }, list.Select(x => x.AgentId).ToArray());
        Assert.IsFalse(list.Single(x => x.AgentId == "shared").IsOwner);
    }

    [TestMethod]
    public async Task List_用量字段按轮次会话Token顺序映射()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent { AgentId = "a1", UserId = "u1", Name = "x" });
        repo.UsageRows.Add(new AgentUsageRow("a1", Sessions: 3, Turns: 7, Tokens: 42));

        var summary = (await Create(repo).ListAsync("u1")).Single();

        Assert.AreEqual(7, summary.Usage.Turns);
        Assert.AreEqual(3, summary.Usage.Sessions);
        Assert.AreEqual(42L, summary.Usage.Tokens);
    }

    [TestMethod]
    public async Task Copy_清空不可用的项目与模型并追加副本序号()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent
        {
            AgentId = "a1", UserId = "u2", Name = "共享", Visibility = "shared",
            DefaultWorkspaceId = "w-other", Provider = "p-local", ModelName = "m-local"
        });
        repo.Rows.Add(new DbAgent { AgentId = "a2", UserId = "u1", Name = "共享 副本" });
        var svc = Create(repo);

        var copy = await svc.CopyAsync("u1", "a1");

        Assert.AreEqual("共享 副本 2", copy!.Summary.Name);
        Assert.IsTrue(copy.Warnings.Count > 0, "清空不可用默认值时必须给出提示");
        Assert.IsNull(repo.Rows.Single(x => x.AgentId == copy.Summary.AgentId).DefaultWorkspaceId);
        Assert.IsNull(repo.Rows.Single(x => x.AgentId == copy.Summary.AgentId).ModelName);
    }

    [TestMethod]
    public async Task Publish_非作者的私有_不可见()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent { AgentId = "a1", UserId = "u1", Name = "x" });

        Assert.IsNull(await Create(repo).SetPublishedAsync("u2", "a1", true, false));
        Assert.IsNull(await Create(repo).SetPublishedAsync("u2", "a1", true, true), "管理员也不能替别人发布私有 Agent");
    }

    [TestMethod]
    public async Task Detail_他人私有_返回空()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent { AgentId = "a1", UserId = "u2", Name = "他人私有" });

        Assert.IsNull(await Create(repo).GetDetailAsync("u1", "a1"));
    }

    [TestMethod]
    public async Task Detail_能力状态_按查看者的目录判定()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent
        {
            AgentId = "a1", UserId = "u1", Name = "共享", Visibility = "shared",
            SkillKeys = JsonSerializer.Serialize(new[] { "s-missing", "s-disabled" })
        });
        var catalog = new FakeCatalog(new AgentCatalog(
            [new AgentCapability("s-disabled", "停用技能", "disabled")],
            [],
            []));
        var owner = await Create(repo, catalog).GetDetailAsync("u1", "a1");
        var ownerStates = owner!.Skills.ToDictionary(x => x.Key, x => x.State);
        Assert.AreEqual("missing", ownerStates["s-missing"]);
        Assert.AreEqual("disabled", ownerStates["s-disabled"]);

        var other = await Create(repo).GetDetailAsync("u2", "a1");
        Assert.IsTrue(other!.Skills.All(x => x.State == "author-only"),
            "别人的目录里没有的条目对查看者只能是 author-only");
    }

    [TestMethod]
    public async Task Detail_目录重复key_不抛异常()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent
        {
            AgentId = "a1", UserId = "u1", Name = "x",
            SkillKeys = JsonSerializer.Serialize(new[] { "s-dup" })
        });
        var catalog = new FakeCatalog(new AgentCatalog(
            [new AgentCapability("s-dup", "旧名", "disabled"), new AgentCapability("s-dup", "新名", "enabled")],
            [],
            []));

        var detail = await Create(repo, catalog).GetDetailAsync("u1", "a1");

        var skill = detail!.Skills.Single();
        Assert.AreEqual("s-dup", skill.Key);
        Assert.AreEqual("disabled", skill.State, "重复 key 取目录中的第一项");
    }

    [TestMethod]
    public async Task Detail_共享_默认值对查看者只读可见()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent
        {
            AgentId = "a1", UserId = "u1", Name = "共享", Visibility = "shared",
            DefaultWorkspaceId = "w-own", Provider = "p-own", ModelName = "m-own"
        });
        var svc = Create(repo);

        var owner = await svc.GetDetailAsync("u1", "a1");
        Assert.AreEqual("w-own", owner!.DefaultWorkspaceId);
        Assert.AreEqual("m-own", owner.ModelName);

        var other = await svc.GetDetailAsync("u2", "a1");
        Assert.AreEqual("w-own", other!.DefaultWorkspaceId, "默认值对查看者只读可见，是否套用由开会话规则决定");
        Assert.AreEqual("p-own", other.Provider);
        Assert.AreEqual("m-own", other.ModelName);
    }

    [TestMethod]
    public async Task Save_默认项目不可见_抛参数异常()
    {
        var svc = Create(new FakeRepo());

        await Assert.ThrowsExactlyAsync<ArgumentException>(() =>
            svc.SaveAsync("u1", new SaveAgentCommand(
                null, "新 Agent", "", "", "定义", null, null, "w-other", [], [], [])));
    }

    [TestMethod]
    public async Task Save_默认项目是知识库_抛参数异常()
    {
        var lookup = new FakeWorkspaceLookup();
        lookup.Items.Add(new AgentWorkspaceRef("w-wiki", WorkspaceTypes.LlmWiki, "知识库"));
        var svc = Create(new FakeRepo(), lookup);

        var ex = await Assert.ThrowsExactlyAsync<ArgumentException>(() =>
            svc.SaveAsync("u1", new SaveAgentCommand(
                null, "新 Agent", "", "", "定义", null, null, "w-wiki", [], [], [])));

        StringAssert.Contains(ex.Message, "知识库");
    }

    [TestMethod]
    public async Task Save_定义为空_抛参数异常()
    {
        var svc = Create(new FakeRepo());

        await Assert.ThrowsExactlyAsync<ArgumentException>(() =>
            svc.SaveAsync("u1", new SaveAgentCommand(
                null, "新 Agent", "", "", "   ", null, null, null, [], [], [])));
    }

    [TestMethod]
    public async Task Save_定义超长_抛参数异常()
    {
        var svc = Create(new FakeRepo());
        var definition = new string('定', 8001);

        await Assert.ThrowsExactlyAsync<ArgumentException>(() =>
            svc.SaveAsync("u1", new SaveAgentCommand(
                null, "新 Agent", "", "", definition, null, null, null, [], [], [])));
    }

    [TestMethod]
    public async Task Save_定义恰好八千字_保存成功()
    {
        var repo = new FakeRepo();
        var svc = Create(repo);
        var definition = new string('定', 8000);

        var result = await svc.SaveAsync("u1", new SaveAgentCommand(
            null, "新 Agent", "", "", definition, null, null, null, [], [], []));

        Assert.AreEqual(definition, repo.Rows.Single(x => x.AgentId == result!.AgentId).Definition);
    }

    [TestMethod]
    public async Task Save_新建_排序值为同组最大值加一()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent { AgentId = "a1", UserId = "u1", Name = "旧", GroupName = "g", SortOrder = 4 });
        var svc = Create(repo);

        await svc.SaveAsync("u1", new SaveAgentCommand(
            null, "新", "g", "", "定义", null, null, null, [], [], []));

        Assert.AreEqual(5, repo.Rows.Single(x => x.Name == "新").SortOrder);
    }

    [TestMethod]
    public async Task Save_未知能力_丢弃并告警()
    {
        var repo = new FakeRepo();
        var svc = Create(repo);

        var result = await svc.SaveAsync("u1", new SaveAgentCommand(
            null, "新", "", "", "定义", null, null, null, ["s-unknown"], ["m-unknown"], ["c-unknown"]));

        Assert.IsTrue(result!.Warnings.Count > 0);
        var row = repo.Rows.Single(x => x.AgentId == result.AgentId);
        Assert.IsTrue(string.IsNullOrEmpty(row.SkillKeys));
        Assert.IsTrue(string.IsNullOrEmpty(row.McpKeys));
        Assert.IsTrue(string.IsNullOrEmpty(row.ConnectorKeys));
    }

    [TestMethod]
    public async Task Publish_作者发布_变为共享()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent { AgentId = "a1", UserId = "u1", Name = "x" });

        var summary = await Create(repo).SetPublishedAsync("u1", "a1", true, false);

        Assert.AreEqual("shared", summary!.Visibility);
        Assert.AreEqual("shared", repo.Rows.Single(x => x.AgentId == "a1").Visibility);
        Assert.IsNotNull(repo.Rows.Single(x => x.AgentId == "a1").PublishedAt);
    }

    [TestMethod]
    public async Task 取消共享_管理员允许_作者也可()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent { AgentId = "a1", UserId = "u2", Name = "共享", Visibility = "shared" });

        var byAdmin = await Create(repo).SetPublishedAsync("admin", "a1", false, true);

        Assert.IsNotNull(byAdmin);
        Assert.AreEqual("private", repo.Rows.Single(x => x.AgentId == "a1").Visibility);
    }

    [TestMethod]
    public async Task Delete_共享_管理员可删_普通用户不可()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent { AgentId = "a1", UserId = "u2", Name = "共享", Visibility = "shared" });
        var svc = Create(repo);

        Assert.IsFalse(await svc.DeleteAsync("u1", "a1", false));
        Assert.IsTrue(await svc.DeleteAsync("admin", "a1", true));
        Assert.IsTrue(repo.Rows.Single(x => x.AgentId == "a1").IsDelete);
    }

    [TestMethod]
    public async Task Copy_自己的_保留可用的默认值与模型()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent
        {
            AgentId = "a1", UserId = "u1", Name = "自己的",
            DefaultWorkspaceId = "w-own", Provider = "p-own", ModelName = "m-own"
        });

        var copy = await Create(repo).CopyAsync("u1", "a1");

        var row = repo.Rows.Single(x => x.AgentId == copy!.Summary.AgentId);
        Assert.AreEqual("w-own", row.DefaultWorkspaceId);
        Assert.AreEqual("m-own", row.ModelName);
        Assert.AreEqual(0, copy!.Warnings.Count);
    }

    [TestMethod]
    public async Task RenameGroup_正常_移动全部成员()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent { AgentId = "a1", UserId = "u1", Name = "甲", GroupName = "旧" });
        repo.Rows.Add(new DbAgent { AgentId = "a2", UserId = "u1", Name = "乙", GroupName = "旧" });
        repo.Rows.Add(new DbAgent { AgentId = "a3", UserId = "u1", Name = "丙", GroupName = "新" });

        var count = await Create(repo).RenameGroupAsync("u1", "旧", "新");

        Assert.AreEqual(2, count);
        Assert.AreEqual(0, repo.Rows.Count(r => r.GroupName == "旧"), "原分组应清空");
        Assert.AreEqual(3, repo.Rows.Count(r => r.GroupName == "新"), "目标组应包含原有成员与新成员");
    }

    [TestMethod]
    public async Task RenameGroup_目标组同名_抛冲突且不改行()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent { AgentId = "a1", UserId = "u1", Name = "同名", GroupName = "旧" });
        repo.Rows.Add(new DbAgent { AgentId = "a2", UserId = "u1", Name = "同名", GroupName = "新" });

        await Assert.ThrowsExactlyAsync<AgentNameConflictException>(() =>
            Create(repo).RenameGroupAsync("u1", "旧", "新"));

        Assert.AreEqual("旧", repo.Rows.Single(r => r.AgentId == "a1").GroupName, "冲突时整批不生效");
        Assert.AreEqual("新", repo.Rows.Single(r => r.AgentId == "a2").GroupName);
    }

    [TestMethod]
    public async Task PatchMeta_作者改名并移动分组_只改元数据()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent
        {
            AgentId = "a1", UserId = "u1", Name = "旧名", GroupName = "旧组", SortOrder = 0,
            Definition = "原定义", DefaultWorkspaceId = "w-own",
            SkillKeys = JsonSerializer.Serialize(new[] { "s1" })
        });
        repo.Rows.Add(new DbAgent { AgentId = "a2", UserId = "u1", Name = "同伴", GroupName = "新组", SortOrder = 6 });
        var svc = Create(repo);

        var summary = await svc.PatchMetaAsync("u1", "a1", "  新名  ", "新组");

        Assert.AreEqual("新名", summary!.Name, "名称应去掉首尾空白");
        Assert.AreEqual("新组", summary.GroupName);
        var row = repo.Rows.Single(x => x.AgentId == "a1");
        Assert.AreEqual("原定义", row.Definition, "重命名不能改定义");
        Assert.AreEqual("w-own", row.DefaultWorkspaceId, "重命名不能改默认项目");
        Assert.AreEqual("[\"s1\"]", row.SkillKeys, "重命名不能改能力");
        Assert.AreEqual(7, row.SortOrder, "换组时排到目标组末尾");
        Assert.IsNotNull(row.UpdateTime);
    }

    [TestMethod]
    public async Task PatchMeta_非作者_返回空且不改行()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent { AgentId = "a1", UserId = "u2", Name = "他人", GroupName = "" });

        Assert.IsNull(await Create(repo).PatchMetaAsync("u1", "a1", "改名", ""));
        Assert.AreEqual("他人", repo.Rows.Single().Name);
    }

    [TestMethod]
    public async Task PatchMeta_目标组同名_抛冲突且不改行()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent { AgentId = "a1", UserId = "u1", Name = "甲", GroupName = "旧组" });
        repo.Rows.Add(new DbAgent { AgentId = "a2", UserId = "u1", Name = "乙", GroupName = "新组" });

        await Assert.ThrowsExactlyAsync<AgentNameConflictException>(() =>
            Create(repo).PatchMetaAsync("u1", "a1", "乙", "新组"));

        Assert.AreEqual("甲", repo.Rows.Single(x => x.AgentId == "a1").Name, "冲突时不能改行");
        Assert.AreEqual("旧组", repo.Rows.Single(x => x.AgentId == "a1").GroupName);
    }

    [TestMethod]
    public async Task PatchMeta_同组内改名_保持原排序()
    {
        var repo = new FakeRepo();
        repo.Rows.Add(new DbAgent { AgentId = "a1", UserId = "u1", Name = "旧名", GroupName = "组", SortOrder = 3 });
        var svc = Create(repo);

        await svc.PatchMetaAsync("u1", "a1", "新名", "组");

        Assert.AreEqual(3, repo.Rows.Single(x => x.AgentId == "a1").SortOrder, "同组改名不重排");
    }

    private sealed class FakeRepo : IManagedAgentRepository
    {
        public List<DbAgent> Rows { get; } = [];

        public List<AgentUsageRow> UsageRows { get; } = [];

        public Task<List<DbAgent>> ListVisibleAsync(string userId) =>
            Task.FromResult(Rows
                .Where(a => !a.IsDelete && (a.UserId == userId || a.Visibility == "shared"))
                .ToList());

        public Task<DbAgent?> GetAsync(string agentId) =>
            Task.FromResult(Rows.FirstOrDefault(a => a.AgentId == agentId && !a.IsDelete));

        public Task<bool> IsNameTakenAsync(string userId, string groupName, string name, string? excludeAgentId) =>
            Task.FromResult(Rows.Any(a => !a.IsDelete
                && a.UserId == userId
                && a.GroupName == groupName
                && a.Name == name
                && a.AgentId != excludeAgentId));

        public Task<bool> InsertAsync(DbAgent agent)
        {
            Rows.Add(agent);
            return Task.FromResult(true);
        }

        public Task<bool> UpdateAsync(DbAgent agent) => Task.FromResult(Rows.Contains(agent));

        public Task<bool> LogicDeleteAsync(string agentId, string userId)
        {
            var row = Rows.FirstOrDefault(a => a.AgentId == agentId && a.UserId == userId && !a.IsDelete);
            if (row is null)
                return Task.FromResult(false);

            row.IsDelete = true;
            return Task.FromResult(true);
        }

        public Task<int> RenameGroupAsync(string userId, string fromGroupName, string toGroupName)
        {
            var rows = Rows
                .Where(a => !a.IsDelete && a.UserId == userId && a.GroupName == fromGroupName)
                .ToList();
            foreach (var row in rows)
                row.GroupName = toGroupName;

            return Task.FromResult(rows.Count);
        }

        public Task<IReadOnlyList<AgentUsageRow>> GetUsageAsync(IReadOnlyCollection<string> agentIds)
        {
            var rows = UsageRows.Where(r => agentIds.Contains(r.AgentId)).ToList();
            foreach (var id in agentIds)
            {
                if (rows.All(r => r.AgentId != id))
                    rows.Add(new AgentUsageRow(id, 0, 0, 0));
            }

            return Task.FromResult<IReadOnlyList<AgentUsageRow>>(rows);
        }

        public Task<IReadOnlyList<AgentSessionRow>> GetRecentSessionsAsync(string agentId, string userId, int limit) =>
            Task.FromResult<IReadOnlyList<AgentSessionRow>>([]);

        public Task<IReadOnlyDictionary<string, string>> GetOwnerNamesAsync(IReadOnlyCollection<string> userIds) =>
            Task.FromResult<IReadOnlyDictionary<string, string>>(userIds
                .ToDictionary(id => id, id => "用户" + id, StringComparer.Ordinal));
    }

    private sealed class FakeWorkspaceLookup : IAgentWorkspaceLookup
    {
        public List<AgentWorkspaceRef> Items { get; } =
            [new AgentWorkspaceRef("w-own", WorkspaceTypes.Normal, "我的项目")];

        public Task<AgentWorkspaceRef?> GetAsync(string userId, string workspaceId) =>
            Task.FromResult(Items.FirstOrDefault(w => w.WorkspaceId == workspaceId));

        public Task<IReadOnlyList<AgentWorkspaceRef>> ListAsync(string userId) =>
            Task.FromResult<IReadOnlyList<AgentWorkspaceRef>>(Items);
    }

    private sealed class FakeModelLookup : IAgentModelLookup
    {
        public Task<bool> ExistsAsync(string? provider, string? modelName) =>
            Task.FromResult(provider == "p-own" && modelName == "m-own");
    }

    private sealed class FakeCatalog(AgentCatalog catalog) : IAgentCatalogService
    {
        public static FakeCatalog Empty { get; } = new(new AgentCatalog([], [], []));

        public Task<AgentCatalog> GetAsync(string? workspaceRoot, CancellationToken ct = default) =>
            Task.FromResult(catalog);
    }
}
