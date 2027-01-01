/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management
*文件名：DbCapabilityWriter
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：数据库能力写入实现（技能 / MCP 落表，免重启热生效）
*
*****************************************************************************/

namespace LubanAgentCore.Services.Management;

using System.Text;
using LuBan.AIAgent.Capabilities;
using LuBan.AIAgent.Hosting;
using LuBan.AIAgent.MCP;
using LuBan.AIAgent.Skills;

/// <summary>
/// 数据库能力写入实现：把工具写入的技能 / MCP 落到能力表，并刷新已加载会话。
/// </summary>
/// <remarks>
/// <para>
/// 复用框架同一套 <c>WriteSkill</c> / <c>WriteMcpServer</c> 工具与确认流程，只是落点从工作区文件改为数据表；
/// 数据库是唯一真源，写表后由 <see cref="ICapabilityChangeNotifier"/> 刷新会话注册表，无需重启宿主。
/// </para>
/// <para>
/// 内置行（<c>Source=builtin</c>）只读：工具写入与导入都不得覆盖，命中时按「自动改名」处理或直接失败。
/// </para>
/// </remarks>
public sealed class DbCapabilityWriter : ICapabilityWriter
{
    private readonly ICapabilityStore _store;
    private readonly IUserContext _user;
    private readonly ICapabilityChangeNotifier _notifier;
    private readonly DbCapabilitySkillMaterializer _materializer;
    private readonly SkillRegistry? _skillRegistry;
    private readonly MCPRegistry? _mcpRegistry;

    /// <summary>
    /// 创建数据库写入实现。
    /// </summary>
    /// <param name="store">能力存储。</param>
    /// <param name="user">当前用户上下文。</param>
    /// <param name="notifier">变更通知（刷新已加载会话）。</param>
    /// <param name="materializer">技能物化器。</param>
    /// <param name="skillRegistry">会话技能注册表；写入后即时重读配置。</param>
    /// <param name="mcpRegistry">会话 MCP 注册表；写入后即时重载。</param>
    public DbCapabilityWriter(
        ICapabilityStore store,
        IUserContext user,
        ICapabilityChangeNotifier notifier,
        DbCapabilitySkillMaterializer? materializer = null,
        SkillRegistry? skillRegistry = null,
        MCPRegistry? mcpRegistry = null)
    {
        _store = store;
        _user = user;
        _notifier = notifier;
        _materializer = materializer ?? new DbCapabilitySkillMaterializer();
        _skillRegistry = skillRegistry;
        _mcpRegistry = mcpRegistry;
    }

    /// <inheritdoc />
    public bool RequiresWorkspaceRoot => false;

    /// <inheritdoc />
    public async Task<ToolResult<string>> WriteSkillAsync(SkillWriteRequest request, CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        var userId = _user.UserId ?? "";
        if (string.IsNullOrWhiteSpace(userId))
        {
            return ToolResult.Fail<string>("未解析到当前用户，无法写入技能表。");
        }

        var assetKey = NormalizeKey(request.Id);
        if (string.IsNullOrWhiteSpace(assetKey))
        {
            return ToolResult.Fail<string>("技能 Id 不能为空。");
        }

        try
        {
            ct.ThrowIfCancellationRequested();

            var rows = await _store.ListAsync(CapabilityKind.Skill, userId, false, null, ct).ConfigureAwait(false);

            var sameKey = rows.FirstOrDefault(x => string.Equals(AsString(x, "assetKey"), assetKey, StringComparison.OrdinalIgnoreCase));
            if (sameKey is not null && IsBuiltin(sameKey))
            {
                return ToolResult.Fail<string>($"技能 '{assetKey}' 是内置条目，不可覆盖。");
            }

            if (sameKey is not null && !request.Overwrite)
            {
                return ToolResult.Fail<string>($"技能 Id '{assetKey}' 已存在；如需覆盖请设置 overwrite=true。");
            }

            var sameName = rows.FirstOrDefault(x => string.Equals(x.Name, request.Name, StringComparison.OrdinalIgnoreCase));
            if (sameName is not null && IsBuiltin(sameName))
            {
                return ToolResult.Fail<string>($"技能名 '{request.Name}' 与内置条目冲突，请换一个名字。");
            }

            if (sameName is not null && sameKey is null && !request.Overwrite)
            {
                return ToolResult.Fail<string>($"技能名 '{request.Name}' 已存在；如需覆盖请设置 overwrite=true。");
            }

            var target = sameKey ?? sameName;

            var body = (request.Content ?? "").Trim();
            var skillMd = BuildSkillMarkdown(request.Name, request.Description, body);
            var files = new List<CapabilitySkillFileInput>
            {
                new()
                {
                    RelativePath = "SKILL.md",
                    Content = skillMd,
                    IsBinary = false,
                    Size = Encoding.UTF8.GetByteCount(skillMd)
                }
            };

            var hash = CapabilityContentHash.Compute([("SKILL.md", Encoding.UTF8.GetBytes(skillMd))]);

            var save = new CapabilitySaveRequest
            {
                Id = target?.Id ?? 0,
                Name = request.Name,
                Description = request.Description,
                Visibility = target?.Visibility ?? CapabilityVisibility.Private,
                Enabled = true,
                Extra =
                {
                    ["assetKey"] = assetKey,
                    ["source"] = CapabilityAssetSource.User,
                    ["content"] = body,
                    ["promptTemplate"] = body,
                    ["category"] = AsString(target, "category") ?? "custom",
                    ["contentHash"] = hash
                }
            };

            var saved = await _store.SaveAsync(CapabilityKind.Skill, save, userId, false, ct).ConfigureAwait(false);
            await _store.SaveSkillFilesAsync(saved.Id, files, ct).ConfigureAwait(false);

            _skillRegistry?.LoadFromConfig();
            _notifier.Notify(CapabilityKind.Skill, request.Name);

            return ToolResult.Ok($"skill:{assetKey}", $"技能 '{request.Name}' 已写入能力表（id={saved.Id}），会话内下一轮生效。");
        }
        catch (OperationCanceledException)
        {
            throw;
        }
        catch (Exception ex)
        {
            return ToolResult.Fail<string>($"写入技能表失败: {ex.Message}");
        }
    }

    /// <inheritdoc />
    public async Task<ToolResult<string>> DeleteSkillAsync(string id, string? workspaceRoot, CancellationToken ct = default)
    {
        var userId = _user.UserId ?? "";
        var assetKey = NormalizeKey(id);

        try
        {
            var rows = await _store.ListAsync(CapabilityKind.Skill, userId, false, null, ct).ConfigureAwait(false);
            var target = rows.FirstOrDefault(x =>
                string.Equals(AsString(x, "assetKey"), assetKey, StringComparison.OrdinalIgnoreCase)
                || string.Equals(x.Name, id, StringComparison.OrdinalIgnoreCase));

            if (target is null)
            {
                return ToolResult.Fail<string>($"技能 '{id}' 不存在。");
            }

            if (IsBuiltin(target))
            {
                return ToolResult.Fail<string>($"技能 '{id}' 为内置条目，不可删除。");
            }

            await _store.DeleteAsync(CapabilityKind.Skill, target.Id, userId, false, ct).ConfigureAwait(false);
            _materializer.Delete(AsString(target, "assetKey") ?? assetKey, userId);

            _skillRegistry?.LoadFromConfig();
            _notifier.Notify(CapabilityKind.Skill, target.Name);

            return ToolResult.Ok($"skill:{assetKey}", $"技能 '{target.Name}' 已从能力表删除。");
        }
        catch (OperationCanceledException)
        {
            throw;
        }
        catch (Exception ex)
        {
            return ToolResult.Fail<string>($"删除技能失败: {ex.Message}");
        }
    }

    /// <inheritdoc />
    public async Task<ToolResult<string>> WriteMcpServerAsync(
        McpServerConfig config, bool overwrite, string? workspaceRoot, CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(config);

        var userId = _user.UserId ?? "";
        var name = (config.Name ?? "").Trim();
        if (string.IsNullOrWhiteSpace(userId) || string.IsNullOrWhiteSpace(name))
        {
            return ToolResult.Fail<string>("MCP 名称或当前用户为空，无法写入能力表。");
        }

        try
        {
            ct.ThrowIfCancellationRequested();

            var rows = await _store.ListAsync(CapabilityKind.Mcp, userId, false, null, ct).ConfigureAwait(false);
            var existing = rows.FirstOrDefault(x =>
                string.Equals(x.Name, name, StringComparison.OrdinalIgnoreCase)
                || string.Equals(AsString(x, "assetKey"), name.ToLowerInvariant(), StringComparison.OrdinalIgnoreCase));

            if (existing is not null && IsBuiltin(existing))
            {
                return ToolResult.Fail<string>($"MCP '{name}' 是内置条目，不可覆盖。");
            }

            if (existing is not null && !overwrite)
            {
                return ToolResult.Fail<string>($"MCP '{name}' 已存在；如需覆盖请设置 overwrite=true。");
            }

            var save = new CapabilitySaveRequest
            {
                Id = existing?.Id ?? 0,
                Name = name,
                Description = config.Description,
                Visibility = existing?.Visibility ?? CapabilityVisibility.Private,
                Enabled = true,
                Extra =
                {
                    ["assetKey"] = name.ToLowerInvariant(),
                    ["source"] = CapabilityAssetSource.User,
                    ["transport"] = string.IsNullOrWhiteSpace(config.Transport) ? "stdio" : config.Transport,
                    ["command"] = config.Command,
                    ["url"] = config.Url,
                    ["args"] = JsonSerializer.Serialize(config.Args ?? []),
                    ["headers"] = JsonSerializer.Serialize(config.Headers ?? new Dictionary<string, string>()),
                    ["environment"] = JsonSerializer.Serialize(config.Environment ?? new Dictionary<string, string>())
                }
            };

            var saved = await _store.SaveAsync(CapabilityKind.Mcp, save, userId, false, ct).ConfigureAwait(false);

            await ReloadMcpAsync(ct).ConfigureAwait(false);
            _notifier.Notify(CapabilityKind.Mcp, name);

            return ToolResult.Ok($"mcp:{name}", $"MCP '{name}' 已写入能力表（id={saved.Id}），会话内下一轮生效。");
        }
        catch (OperationCanceledException)
        {
            throw;
        }
        catch (Exception ex)
        {
            return ToolResult.Fail<string>($"写入 MCP 表失败: {ex.Message}");
        }
    }

    /// <inheritdoc />
    public async Task<ToolResult<string>> DeleteMcpServerAsync(string name, string? workspaceRoot, CancellationToken ct = default)
    {
        var userId = _user.UserId ?? "";

        try
        {
            var rows = await _store.ListAsync(CapabilityKind.Mcp, userId, false, null, ct).ConfigureAwait(false);
            var target = rows.FirstOrDefault(x =>
                string.Equals(x.Name, name, StringComparison.OrdinalIgnoreCase)
                || string.Equals(AsString(x, "assetKey"), name.ToLowerInvariant(), StringComparison.OrdinalIgnoreCase));

            if (target is null)
            {
                return ToolResult.Fail<string>($"MCP '{name}' 不存在。");
            }

            if (IsBuiltin(target))
            {
                return ToolResult.Fail<string>($"MCP '{name}' 为内置条目，不可删除。");
            }

            await _store.DeleteAsync(CapabilityKind.Mcp, target.Id, userId, false, ct).ConfigureAwait(false);

            await ReloadMcpAsync(ct).ConfigureAwait(false);
            _notifier.Notify(CapabilityKind.Mcp, target.Name);

            return ToolResult.Ok($"mcp:{target.Name}", $"MCP '{target.Name}' 已从能力表删除。");
        }
        catch (OperationCanceledException)
        {
            throw;
        }
        catch (Exception ex)
        {
            return ToolResult.Fail<string>($"删除 MCP 失败: {ex.Message}");
        }
    }

    /// <summary>
    /// 重载当前会话的 MCP 注册表。
    /// </summary>
    /// <remarks>
    /// 这里只重读配置，不在后台调用 <c>ConnectAllAsync</c>：<see cref="MCPRegistry"/> 是会话 scope 的服务，
    /// 请求结束后 scope 会被释放，后台任务继续持有 scoped 客户端会与释放竞争。
    /// 真正连接由下一轮构建 Agent 时的 <c>AgentProfileBase</c> 统一执行；未连接条目在 <c>@</c> 面板仍可见。
    /// </remarks>
    private Task ReloadMcpAsync(CancellationToken ct)
    {
        if (_mcpRegistry is null) return Task.CompletedTask;

        try
        {
            _mcpRegistry.Reload();
        }
        catch (Exception ex)
        {
            Logger.Warn($"MCP 写入后重载失败: {ex.Message}");
        }

        return Task.CompletedTask;
    }

    private static string BuildSkillMarkdown(string name, string description, string body)
    {
        var sb = new StringBuilder();
        sb.AppendLine("---");
        sb.AppendLine($"name: {name}");
        sb.AppendLine($"description: {description}");
        sb.AppendLine("---");
        sb.AppendLine();
        sb.AppendLine(body);
        return sb.ToString();
    }

    private static string NormalizeKey(string? value)
        => (value ?? "").Trim().ToLowerInvariant();

    private static bool IsBuiltin(CapabilityListItem item)
        => string.Equals(AsString(item, "source"), CapabilityAssetSource.Builtin, StringComparison.OrdinalIgnoreCase);

    private static string? AsString(CapabilityListItem? item, string key)
        => item is not null && item.Extra.TryGetValue(key, out var v) ? v?.ToString() : null;
}
