/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：AgentSessionStartPlannerUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：从 Agent 发起会话的完整决策单测——显式项目优先、知识库拒绝、非作者默认项目不适用、
*
*      他人私有不可见、显式项目必须属于查看者。使用假查询缝，不触发 LuBanOrm。
*
*****************************************************************************/

using LubanAgentCore.Models;
using LubanAgentCore.Services.Agents;

namespace LubanAgent.Tests;

[TestClass]
public class AgentSessionStartPlannerUnitTest
{
    private const string OwnerId = "u-owner";
    private const string ViewerId = "u-viewer";

    private static AgentSessionStartRequest Request(
        string visibility = "private",
        string? agentDefault = null,
        string? requested = null,
        string ownerId = OwnerId,
        string viewerId = OwnerId) =>
        new(ownerId, visibility, agentDefault, viewerId, requested);

    [TestMethod]
    public async Task Plan_显式普通项目_优先于默认()
    {
        var lookup = new FakeLookup();
        lookup.Add(OwnerId, "w-explicit", WorkspaceTypes.Normal);
        lookup.Add(OwnerId, "w-default", WorkspaceTypes.Normal);

        var plan = await AgentSessionStartPlan.ResolveAsync(
            Request(agentDefault: "w-default", requested: "w-explicit"), lookup);

        Assert.IsNull(plan.ErrorCode);
        Assert.AreEqual("w-explicit", plan.WorkspaceId);
        Assert.IsTrue(plan.ApplyDefaultModel);
    }

    [TestMethod]
    public async Task Plan_显式知识库项目_返回知识库错误()
    {
        var lookup = new FakeLookup();
        lookup.Add(OwnerId, "w-wiki", WorkspaceTypes.LlmWiki);

        var plan = await AgentSessionStartPlan.ResolveAsync(Request(requested: "w-wiki"), lookup);

        Assert.AreEqual(AgentSessionStartPlan.WorkspaceLlmWiki, plan.ErrorCode);
        Assert.IsNull(plan.WorkspaceId);
    }

    [TestMethod]
    public async Task Plan_非作者未指定项目_要求选择且不套用默认模型()
    {
        var lookup = new FakeLookup();
        lookup.Add(OwnerId, "w-default", WorkspaceTypes.Normal);

        var plan = await AgentSessionStartPlan.ResolveAsync(
            Request(visibility: "shared", agentDefault: "w-default", viewerId: ViewerId), lookup);

        Assert.AreEqual(AgentSessionStartPlan.WorkspaceRequired, plan.ErrorCode);
        Assert.IsNull(plan.WorkspaceId);
        Assert.IsFalse(plan.ApplyDefaultModel, "共享 Agent 的默认模型只对作者生效");
    }

    [TestMethod]
    public async Task Plan_作者使用默认普通项目_套用默认模型()
    {
        var lookup = new FakeLookup();
        lookup.Add(OwnerId, "w-default", WorkspaceTypes.Normal);

        var plan = await AgentSessionStartPlan.ResolveAsync(
            Request(agentDefault: "w-default"), lookup);

        Assert.IsNull(plan.ErrorCode);
        Assert.AreEqual("w-default", plan.WorkspaceId);
        Assert.IsTrue(plan.ApplyDefaultModel);
    }

    [TestMethod]
    public async Task Plan_他人私有Agent_不可见()
    {
        var lookup = new FakeLookup();

        var plan = await AgentSessionStartPlan.ResolveAsync(
            Request(visibility: "private", viewerId: ViewerId), lookup);

        Assert.AreEqual(AgentSessionStartPlan.AgentNotFound, plan.ErrorCode);
        Assert.IsNull(plan.WorkspaceId);
        Assert.IsFalse(plan.ApplyDefaultModel);
    }

    [TestMethod]
    public async Task Plan_非作者显式项目_允许且不套用默认模型()
    {
        var lookup = new FakeLookup();
        lookup.Add(ViewerId, "w-viewer", WorkspaceTypes.Normal);

        var plan = await AgentSessionStartPlan.ResolveAsync(
            Request(visibility: "shared", requested: "w-viewer", viewerId: ViewerId), lookup);

        Assert.IsNull(plan.ErrorCode);
        Assert.AreEqual("w-viewer", plan.WorkspaceId);
        Assert.IsFalse(plan.ApplyDefaultModel);
    }

    [TestMethod]
    public async Task Plan_显式项目不属于查看者_返回项目不存在()
    {
        var lookup = new FakeLookup();
        lookup.Add(OwnerId, "w-owner", WorkspaceTypes.Normal);

        var plan = await AgentSessionStartPlan.ResolveAsync(
            Request(visibility: "shared", requested: "w-owner", viewerId: ViewerId), lookup);

        Assert.AreEqual(AgentSessionStartPlan.WorkspaceNotFound, plan.ErrorCode);
    }

    private sealed class FakeLookup : IAgentWorkspaceLookup
    {
        private readonly Dictionary<string, Dictionary<string, AgentWorkspaceRef>> _byUser =
            new(StringComparer.Ordinal);

        public void Add(string userId, string workspaceId, string type)
        {
            if (!_byUser.TryGetValue(userId, out var workspaces))
            {
                workspaces = new Dictionary<string, AgentWorkspaceRef>(StringComparer.Ordinal);
                _byUser[userId] = workspaces;
            }

            workspaces[workspaceId] = new AgentWorkspaceRef(workspaceId, type);
        }

        public Task<AgentWorkspaceRef?> GetAsync(string userId, string workspaceId) =>
            Task.FromResult(_byUser.TryGetValue(userId, out var workspaces)
                && workspaces.TryGetValue(workspaceId, out var workspace)
                    ? workspace
                    : null);

        public Task<IReadOnlyList<AgentWorkspaceRef>> ListAsync(string userId) =>
            Task.FromResult<IReadOnlyList<AgentWorkspaceRef>>(_byUser.TryGetValue(userId, out var workspaces)
                ? workspaces.Values.ToList()
                : []);
    }
}