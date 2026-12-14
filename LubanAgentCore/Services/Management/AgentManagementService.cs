/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management
*文件名：AgentManagementService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：Agent 管理实现：列表与用量、详情与能力状态、保存查重、删除、发布、
*
*      复制降级与分组重命名。只依赖仓储与三个查询缝，便于脱离数据库单测。
*
*****************************************************************************/

using System.Text.Json;
using LubanAgentCore.Entities;
using LubanAgentCore.Models;
using LubanAgentCore.Repositories;
using LubanAgentCore.Services.Agents;
using LubanAgentCore.Services.Management.Models;

namespace LubanAgentCore.Services.Management;

/// <summary>
/// Agent 管理服务。
/// </summary>
public sealed class AgentManagementService : IAgentManagementService
{
    /// <summary>详情里返回的最近会话条数。</summary>
    private const int RecentSessionLimit = 5;

    /// <summary>名称与分组列宽。</summary>
    private const int MaxNameLength = 64;

    /// <summary>描述列宽。</summary>
    private const int MaxDescriptionLength = 200;

    /// <summary>行为定义长度上限；草稿卡与详情编辑框同口径。</summary>
    private const int MaxDefinitionLength = 8000;

    private readonly IManagedAgentRepository _repository;
    private readonly IAgentCatalogService _catalog;
    private readonly IAgentWorkspaceLookup _workspaceLookup;
    private readonly IAgentModelLookup _modelLookup;

    /// <summary>
    /// 创建 Agent 管理服务。
    /// </summary>
    /// <param name="repository">Agent 仓储。</param>
    /// <param name="catalog">能力目录。</param>
    /// <param name="workspaceLookup">按用户查询工作区。</param>
    /// <param name="modelLookup">按用户查询默认模型。</param>
    public AgentManagementService(
        IManagedAgentRepository repository,
        IAgentCatalogService catalog,
        IAgentWorkspaceLookup workspaceLookup,
        IAgentModelLookup modelLookup)
    {
        _repository = repository ?? throw new ArgumentNullException(nameof(repository));
        _catalog = catalog ?? throw new ArgumentNullException(nameof(catalog));
        _workspaceLookup = workspaceLookup ?? throw new ArgumentNullException(nameof(workspaceLookup));
        _modelLookup = modelLookup ?? throw new ArgumentNullException(nameof(modelLookup));
    }

    /// <inheritdoc />
    public async Task<IReadOnlyList<AgentSummary>> ListAsync(string userId)
    {
        var agents = await _repository.ListVisibleAsync(userId).ConfigureAwait(false);
        return await BuildSummariesAsync(userId, agents).ConfigureAwait(false);
    }

    /// <inheritdoc />
    public async Task<AgentDetail?> GetDetailAsync(string userId, string agentId)
    {
        var agent = await _repository.GetAsync(agentId).ConfigureAwait(false);
        if (agent is null)
            return null;

        var isOwner = agent.UserId == userId;
        if (!isOwner && agent.Visibility != AgentVisibility.Shared)
            return null;

        var summary = (await BuildSummariesAsync(userId, [agent]).ConfigureAwait(false)).Single();

        // 目录按查看者解析：他人共享的 Agent 不能借用作者的默认项目工程作用域。
        var catalog = await GetCatalogAsync(userId, isOwner ? agent.DefaultWorkspaceId : null).ConfigureAwait(false);
        var sessions = await _repository.GetRecentSessionsAsync(agentId, userId, RecentSessionLimit)
            .ConfigureAwait(false);

        return new AgentDetail(
            summary,
            agent.Definition,
            agent.Provider,
            agent.ModelName,
            agent.DefaultWorkspaceId,
            MapCapabilities(agent.SkillKeys, catalog.Skills, isOwner),
            MapCapabilities(agent.McpKeys, catalog.Mcps, isOwner),
            MapCapabilities(agent.ConnectorKeys, catalog.Connectors, isOwner),
            sessions.Select(s => new AgentSessionRef(s.SessionId, s.Title ?? string.Empty, s.UpdatedAt, s.TotalTokens))
                .ToList());
    }

    /// <inheritdoc />
    public async Task<AgentSummary?> GetSummaryAsync(string userId, string agentId)
    {
        var agent = await _repository.GetAsync(agentId).ConfigureAwait(false);
        if (agent is null)
            return null;

        var isOwner = agent.UserId == userId;
        if (!isOwner && agent.Visibility != AgentVisibility.Shared)
            return null;

        var rows = await BuildSummariesAsync(userId, [agent]).ConfigureAwait(false);
        return rows.Count == 0 ? null : rows[0];
    }

    /// <inheritdoc />
    public async Task<SaveAgentResult?> SaveAsync(string userId, SaveAgentCommand command)
    {
        ArgumentNullException.ThrowIfNull(command);

        var name = (command.Name ?? string.Empty).Trim();
        if (name.Length == 0)
            throw new ArgumentException("Agent 名称不能为空", nameof(command));
        if (name.Length > MaxNameLength)
            throw new ArgumentException($"Agent 名称不能超过 {MaxNameLength} 字", nameof(command));

        var groupName = (command.GroupName ?? string.Empty).Trim();
        if (groupName.Length > MaxNameLength)
            throw new ArgumentException($"分组名不能超过 {MaxNameLength} 字", nameof(command));

        var description = (command.Description ?? string.Empty).Trim();
        if (description.Length > MaxDescriptionLength)
            throw new ArgumentException($"描述不能超过 {MaxDescriptionLength} 字", nameof(command));

        var definition = (command.Definition ?? string.Empty).Trim();
        if (definition.Length == 0)
            throw new ArgumentException("Agent 定义不能为空", nameof(command));
        if (definition.Length > MaxDefinitionLength)
            throw new ArgumentException($"Agent 定义不能超过 {MaxDefinitionLength} 字", nameof(command));

        // 更新只对作者开放；他人的 Agent 一律按不存在处理。
        DbAgent? existing = null;
        if (!string.IsNullOrEmpty(command.AgentId))
        {
            existing = await _repository.GetAsync(command.AgentId).ConfigureAwait(false);
            if (existing is null || existing.UserId != userId)
                return null;
        }

        if (await _repository
                .IsNameTakenAsync(userId, groupName, name, existing?.AgentId)
                .ConfigureAwait(false))
        {
            throw new AgentNameConflictException(name, groupName);
        }

        var defaultWorkspaceId = string.IsNullOrWhiteSpace(command.DefaultWorkspaceId)
            ? null
            : command.DefaultWorkspaceId.Trim();

        // 默认项目必须属于当前用户；取不到直接判参数错误，不静默清空。
        // 知识库工作区不能作为默认项目：Agent 定义会顶掉知识库人设里的检索硬约束。
        if (defaultWorkspaceId is not null)
        {
            var workspace = await _workspaceLookup.GetAsync(userId, defaultWorkspaceId).ConfigureAwait(false);
            if (workspace is null)
            {
                throw new ArgumentException($"默认项目不存在或不可用：{defaultWorkspaceId}", nameof(command));
            }

            if (workspace.Type == WorkspaceTypes.LlmWiki)
            {
                throw new ArgumentException("默认项目不能是知识库工作区", nameof(command));
            }
        }

        var warnings = new List<string>();
        var provider = string.IsNullOrWhiteSpace(command.Provider) ? null : command.Provider;
        var modelName = string.IsNullOrWhiteSpace(command.ModelName) ? null : command.ModelName;

        // 默认模型对当前用户不可用时清空，避免保存后才在会话起跑阶段报错。
        if ((provider is not null || modelName is not null)
            && !await _modelLookup.ExistsAsync(provider, modelName).ConfigureAwait(false))
        {
            warnings.Add("默认模型不可用，已清空");
            provider = null;
            modelName = null;
        }

        var catalog = await GetCatalogAsync(userId, defaultWorkspaceId).ConfigureAwait(false);
        var skillKeys = FilterKeys(command.SkillKeys, catalog.Skills, "技能", warnings);
        var mcpKeys = FilterKeys(command.McpKeys, catalog.Mcps, "MCP", warnings);
        var connectorKeys = FilterKeys(command.ConnectorKeys, catalog.Connectors, "连接器", warnings);

        if (existing is null)
        {
            existing = new DbAgent
            {
                AgentId = Guid.NewGuid().ToString("N"),
                UserId = userId,
                Visibility = AgentVisibility.Private,
                SortOrder = await NextSortOrderAsync(userId, groupName).ConfigureAwait(false)
            };

            Apply(existing, name, groupName, description, definition, provider, modelName,
                defaultWorkspaceId, skillKeys, mcpKeys, connectorKeys);

            if (!await _repository.InsertAsync(existing).ConfigureAwait(false))
                throw new InvalidOperationException("新建 Agent 失败");
        }
        else
        {
            // 换组时排到目标组末尾；同组内保持原排序。
            if (existing.GroupName != groupName)
                existing.SortOrder = await NextSortOrderAsync(userId, groupName).ConfigureAwait(false);

            Apply(existing, name, groupName, description, definition, provider, modelName,
                defaultWorkspaceId, skillKeys, mcpKeys, connectorKeys);

            if (!await _repository.UpdateAsync(existing).ConfigureAwait(false))
                return null;
        }

        return new SaveAgentResult(existing.AgentId, warnings);
    }

    /// <inheritdoc />
    public async Task<AgentSummary?> PatchMetaAsync(string userId, string agentId, string name, string? groupName)
    {
        // 归属先判：他人的 Agent 一律按不存在处理，不暴露名称/分组校验规则。
        var agent = await _repository.GetAsync(agentId).ConfigureAwait(false);
        if (agent is null || agent.UserId != userId)
            return null;

        var trimmedName = (name ?? string.Empty).Trim();
        if (trimmedName.Length == 0)
            throw new ArgumentException("Agent 名称不能为空", nameof(name));
        if (trimmedName.Length > MaxNameLength)
            throw new ArgumentException($"Agent 名称不能超过 {MaxNameLength} 字", nameof(name));

        var trimmedGroup = (groupName ?? string.Empty).Trim();
        if (trimmedGroup.Length > MaxNameLength)
            throw new ArgumentException($"分组名不能超过 {MaxNameLength} 字", nameof(groupName));

        if (await _repository
                .IsNameTakenAsync(userId, trimmedGroup, trimmedName, agent.AgentId)
                .ConfigureAwait(false))
        {
            throw new AgentNameConflictException(trimmedName, trimmedGroup);
        }

        // 换组时排到目标组末尾；同组内保持原排序。定义与能力不在本方法职责内。
        if (agent.GroupName != trimmedGroup)
            agent.SortOrder = await NextSortOrderAsync(userId, trimmedGroup).ConfigureAwait(false);

        agent.Name = trimmedName;
        agent.GroupName = trimmedGroup;
        agent.UpdateTime = DateTime.Now;

        if (!await _repository.UpdateAsync(agent).ConfigureAwait(false))
            return null;

        return (await BuildSummariesAsync(userId, [agent]).ConfigureAwait(false)).Single();
    }

    /// <inheritdoc />
    public async Task<bool> DeleteAsync(string userId, string agentId, bool isAdmin)
    {
        var agent = await _repository.GetAsync(agentId).ConfigureAwait(false);
        if (agent is null)
            return false;

        var isOwner = agent.UserId == userId;

        // 管理员看不到他人的私有 Agent，实际只能删他人的共享 Agent。
        if (!isOwner && (!isAdmin || agent.Visibility != AgentVisibility.Shared))
            return false;

        // 仓储的删除谓词带归属用户；管理员删共享时传作者标识，而不是当前管理员。
        return await _repository.LogicDeleteAsync(agentId, agent.UserId).ConfigureAwait(false);
    }

    /// <inheritdoc />
    public async Task<AgentSummary?> SetPublishedAsync(string userId, string agentId, bool shared, bool isAdmin)
    {
        var agent = await _repository.GetAsync(agentId).ConfigureAwait(false);
        if (agent is null)
            return null;

        var isOwner = agent.UserId == userId;
        if (!isOwner)
        {
            // 发布只允许作者；取消发布允许管理员，但只能作用于已共享的 Agent。
            if (agent.Visibility != AgentVisibility.Shared)
                return null;
            if (shared || !isAdmin)
                return null;
        }

        agent.Visibility = shared ? AgentVisibility.Shared : AgentVisibility.Private;
        agent.PublishedAt = shared ? DateTime.Now : null;

        if (!await _repository.UpdateAsync(agent).ConfigureAwait(false))
            return null;

        return (await BuildSummariesAsync(userId, [agent]).ConfigureAwait(false)).Single();
    }

    /// <inheritdoc />
    public async Task<CopyAgentResult?> CopyAsync(string userId, string agentId)
    {
        var source = await _repository.GetAsync(agentId).ConfigureAwait(false);
        if (source is null)
            return null;

        var isOwner = source.UserId == userId;
        if (!isOwner && source.Visibility != AgentVisibility.Shared)
            return null;

        var warnings = new List<string>();

        // 复制到自己的环境：作者登记的默认项目 / 模型对自己不可用时清空并提示。
        var defaultWorkspaceId = source.DefaultWorkspaceId;
        if (!string.IsNullOrWhiteSpace(defaultWorkspaceId)
            && await _workspaceLookup.GetAsync(userId, defaultWorkspaceId).ConfigureAwait(false) is null)
        {
            defaultWorkspaceId = null;
            warnings.Add("默认项目不可用，已清空");
        }

        var provider = source.Provider;
        var modelName = source.ModelName;
        if ((provider is not null || modelName is not null)
            && !await _modelLookup.ExistsAsync(provider, modelName).ConfigureAwait(false))
        {
            provider = null;
            modelName = null;
            warnings.Add("默认模型不可用，已清空");
        }

        var copy = new DbAgent
        {
            AgentId = Guid.NewGuid().ToString("N"),
            UserId = userId,
            GroupName = string.Empty,
            Name = await BuildCopyNameAsync(userId, source.Name).ConfigureAwait(false),
            Description = source.Description,
            Definition = source.Definition,
            SkillKeys = source.SkillKeys,
            McpKeys = source.McpKeys,
            ConnectorKeys = source.ConnectorKeys,
            DefaultWorkspaceId = defaultWorkspaceId,
            Provider = provider,
            ModelName = modelName,
            Visibility = AgentVisibility.Private,
            PublishedAt = null,
            SortOrder = await NextSortOrderAsync(userId, string.Empty).ConfigureAwait(false)
        };

        if (!await _repository.InsertAsync(copy).ConfigureAwait(false))
            return null;

        var summary = (await BuildSummariesAsync(userId, [copy]).ConfigureAwait(false)).Single();
        return new CopyAgentResult(summary, warnings);
    }

    /// <inheritdoc />
    public async Task<int> RenameGroupAsync(string userId, string fromGroupName, string toGroupName)
    {
        var from = (fromGroupName ?? string.Empty).Trim();
        var to = (toGroupName ?? string.Empty).Trim();

        if (from.Length == 0)
            throw new ArgumentException("原分组名不能为空", nameof(fromGroupName));
        if (from.Length > MaxNameLength || to.Length > MaxNameLength)
            throw new ArgumentException($"分组名不能超过 {MaxNameLength} 字", nameof(toGroupName));
        if (string.Equals(from, to, StringComparison.Ordinal))
            return 0;

        // 先查目标组同名：批量改名是一条 SQL，若中途遇到同名会留下半应用状态
        var owned = (await _repository.ListVisibleAsync(userId).ConfigureAwait(false))
            .Where(a => a.UserId == userId && !a.IsDelete)
            .ToList();
        var members = owned.Where(a => a.GroupName == from).ToList();
        if (members.Count == 0)
            return 0;

        var targetNames = owned
            .Where(a => a.GroupName == to)
            .Select(a => a.Name)
            .ToHashSet(StringComparer.Ordinal);
        var conflict = members.FirstOrDefault(a => targetNames.Contains(a.Name));
        if (conflict is not null)
            throw new AgentNameConflictException(conflict.Name, to);

        return await _repository.RenameGroupAsync(userId, from, to).ConfigureAwait(false);
    }

    /// <summary>
    /// 批量构建列表行：一次聚合用量，一次取作者显示名。
    /// </summary>
    private async Task<IReadOnlyList<AgentSummary>> BuildSummariesAsync(
        string userId, IReadOnlyList<DbAgent> agents)
    {
        if (agents.Count == 0)
            return [];

        var usageRows = await _repository
            .GetUsageAsync(agents.Select(a => a.AgentId).ToList())
            .ConfigureAwait(false);
        var usageById = usageRows.ToDictionary(x => x.AgentId, StringComparer.Ordinal);

        IReadOnlyDictionary<string, string>? ownerNames = null;
        var ownerIds = agents
            .Where(a => a.UserId != userId)
            .Select(a => a.UserId)
            .Distinct(StringComparer.Ordinal)
            .ToList();
        if (ownerIds.Count > 0)
            ownerNames = await _repository.GetOwnerNamesAsync(ownerIds).ConfigureAwait(false);

        return agents
            .Select(agent => ToSummary(userId, agent, usageById, ownerNames))
            .ToList();
    }

    private static AgentSummary ToSummary(
        string userId,
        DbAgent agent,
        IReadOnlyDictionary<string, AgentUsageRow> usageById,
        IReadOnlyDictionary<string, string>? ownerNames)
    {
        usageById.TryGetValue(agent.AgentId, out var usage);

        var isOwner = agent.UserId == userId;
        string? ownerName = null;
        if (!isOwner && ownerNames is not null)
            ownerNames.TryGetValue(agent.UserId, out ownerName);

        return new AgentSummary(
            agent.AgentId,
            agent.Name,
            agent.GroupName,
            agent.Description ?? string.Empty,
            agent.Visibility,
            isOwner,
            ownerName,
            usage is null
                ? AgentUsage.Empty
                : new AgentUsage(usage.Turns, usage.Sessions, usage.Tokens));
    }

    /// <summary>
    /// 取当前用户在该项目作用域下的能力目录；未配置默认项目时只取全局来源。
    /// </summary>
    private async Task<AgentCatalog> GetCatalogAsync(string userId, string? defaultWorkspaceId)
    {
        if (string.IsNullOrEmpty(defaultWorkspaceId))
            return await _catalog.GetAsync(null).ConfigureAwait(false);

        var workspace = await _workspaceLookup.GetAsync(userId, defaultWorkspaceId).ConfigureAwait(false);
        var root = string.IsNullOrWhiteSpace(workspace?.RootPath) ? null : workspace.RootPath;
        return await _catalog.GetAsync(root).ConfigureAwait(false);
    }

    /// <summary>
    /// 把已存的能力 key 映射为展示状态。
    /// </summary>
    /// <remarks>
    /// 目录里有的按启用状态展示；目录里没有时，作者看到 <c>missing</c>，
    /// 其他查看者看到 <c>author-only</c>（该能力可能只存在于作者的工作区）。
    /// </remarks>
    private static IReadOnlyList<AgentCapability> MapCapabilities(
        string? json, IReadOnlyList<AgentCapability> catalogItems, bool isOwner)
    {
        var keys = ParseKeys(json);
        if (keys.Count == 0)
            return [];

        var byKey = catalogItems
            .GroupBy(x => x.Key, StringComparer.Ordinal)
            .ToDictionary(g => g.Key, g => g.First(), StringComparer.Ordinal);
        var result = new List<AgentCapability>(keys.Count);
        foreach (var key in keys)
        {
            if (byKey.TryGetValue(key, out var item))
            {
                var name = string.IsNullOrEmpty(item.Name) ? key : item.Name;
                var state = string.IsNullOrEmpty(item.State) ? AgentCapability.Enabled : item.State;
                result.Add(new AgentCapability(key, name, state));
            }
            else
            {
                result.Add(new AgentCapability(
                    key,
                    key,
                    isOwner ? AgentCapability.Missing : AgentCapability.AuthorOnly));
            }
        }

        return result;
    }

    /// <summary>
    /// 按目录过滤未知能力 key；重复项只保留一次，未知项写入提示。
    /// </summary>
    private static IReadOnlyList<string> FilterKeys(
        IReadOnlyList<string>? keys,
        IReadOnlyList<AgentCapability> catalogItems,
        string label,
        List<string> warnings)
    {
        if (keys is null || keys.Count == 0)
            return [];

        var allowed = new HashSet<string>(catalogItems.Select(x => x.Key), StringComparer.Ordinal);
        var kept = new List<string>(keys.Count);
        foreach (var key in keys)
        {
            if (string.IsNullOrWhiteSpace(key))
                continue;

            if (!allowed.Contains(key))
            {
                warnings.Add($"未知的{label}：{key}");
                continue;
            }

            if (!kept.Contains(key, StringComparer.Ordinal))
                kept.Add(key);
        }

        return kept;
    }

    /// <summary>
    /// 同组下一个排序值 = 组内最大值 + 1。
    /// </summary>
    private async Task<int> NextSortOrderAsync(string userId, string groupName)
    {
        var agents = await _repository.ListVisibleAsync(userId).ConfigureAwait(false);
        var max = agents
            .Where(a => a.UserId == userId && a.GroupName == groupName)
            .Select(a => a.SortOrder)
            .DefaultIfEmpty(-1)
            .Max();

        return max + 1;
    }

    /// <summary>
    /// 在未分组内生成不重名的副本名称：原名 + 「副本」，重复时追加序号。
    /// </summary>
    private async Task<string> BuildCopyNameAsync(string userId, string sourceName)
    {
        var candidate = BuildCopyName(sourceName, null);
        var sequence = 2;
        while (await _repository.IsNameTakenAsync(userId, string.Empty, candidate, null).ConfigureAwait(false))
        {
            candidate = BuildCopyName(sourceName, sequence);
            sequence++;
        }

        return candidate;
    }

    /// <summary>
    /// 拼副本名称；超长时截断原名部分，保留后缀与列宽一致。
    /// </summary>
    private static string BuildCopyName(string sourceName, int? sequence)
    {
        var suffix = sequence is null ? " 副本" : $" 副本 {sequence}";
        var stem = (sourceName ?? string.Empty).TrimEnd();
        var maxStemLength = Math.Max(0, MaxNameLength - suffix.Length);
        if (stem.Length > maxStemLength)
            stem = stem[..maxStemLength];

        return stem + suffix;
    }

    /// <summary>
    /// 读取能力 key 的 JSON 数组；数据损坏时按空处理，不影响详情打开。
    /// </summary>
    private static IReadOnlyList<string> ParseKeys(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
            return [];

        try
        {
            var keys = JsonSerializer.Deserialize<List<string>>(json);
            if (keys is null)
                return [];

            return keys
                .Where(k => !string.IsNullOrWhiteSpace(k))
                .Distinct(StringComparer.Ordinal)
                .ToList();
        }
        catch (JsonException)
        {
            return [];
        }
    }

    private static void Apply(
        DbAgent agent,
        string name,
        string groupName,
        string description,
        string definition,
        string? provider,
        string? modelName,
        string? defaultWorkspaceId,
        IReadOnlyList<string> skillKeys,
        IReadOnlyList<string> mcpKeys,
        IReadOnlyList<string> connectorKeys)
    {
        agent.Name = name;
        agent.GroupName = groupName;
        agent.Description = string.IsNullOrEmpty(description) ? null : description;
        agent.Definition = definition ?? string.Empty;
        agent.Provider = provider;
        agent.ModelName = modelName;
        agent.DefaultWorkspaceId = defaultWorkspaceId;
        agent.SkillKeys = ToJson(skillKeys);
        agent.McpKeys = ToJson(mcpKeys);
        agent.ConnectorKeys = ToJson(connectorKeys);
    }

    /// <summary>
    /// 空集合落库为 null，避免在库里出现 <c>"[]"</c> 与 null 两套空值口径。
    /// </summary>
    private static string? ToJson(IReadOnlyList<string> keys) =>
        keys.Count == 0 ? null : JsonSerializer.Serialize(keys);
}
