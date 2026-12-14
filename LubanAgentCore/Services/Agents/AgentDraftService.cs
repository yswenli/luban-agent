/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Agents
*文件名：AgentDraftService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：Agent 草稿对话编排：开场白、多轮消息与草稿持久化、目录作用域换算、
*
*      上下文裁剪、模型输出解析降级与结束创建。模型与存储都在缝后面，便于单测。
*
*****************************************************************************/

using System.Text.Json;
using LubanAgentCore.Entities;
using LubanAgentCore.Models;
using LubanAgentCore.Repositories;
using LubanAgentCore.Services.Management;
using LubanAgentCore.Services.Management.Models;

namespace LubanAgentCore.Services.Agents;

/// <summary>
/// 草稿对话中的一条消息。
/// </summary>
/// <param name="Role">角色：<c>user</c> 或 <c>assistant</c>。</param>
/// <param name="Content">消息正文；assistant 记录模型原始输出。</param>
public sealed record AgentDraftMessage(string Role, string Content);

/// <summary>
/// 草稿模型的一次补全结果。
/// </summary>
/// <param name="Text">模型原始输出。</param>
/// <param name="Tokens">本次消耗的 token 数，未知时传 0。</param>
public sealed record AgentDraftCompletion(string Text, int Tokens);

/// <summary>
/// 草稿对话的模型缝；真实实现由宿主提供，测试用固定 JSON 的假件。
/// </summary>
public interface IAgentDraftModel
{
    /// <summary>
    /// 一次性补全（草稿对话不做流式）。
    /// </summary>
    /// <param name="systemPrompt">服务端固定的系统指令（含可选目录清单）。</param>
    /// <param name="messages">已裁剪的历史消息，按时间顺序。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>模型原文与 token 用量。</returns>
    Task<AgentDraftCompletion> CompleteAsync(
        string systemPrompt,
        IReadOnlyList<AgentDraftMessage> messages,
        CancellationToken ct = default);
}

/// <summary>
/// 新建草稿对话的结果。
/// </summary>
/// <param name="DraftId">草稿标识。</param>
/// <param name="Reply">固定开场白。</param>
/// <param name="Draft">空草稿。</param>
public sealed record AgentDraftStart(string DraftId, string Reply, AgentDraftData Draft);

/// <summary>
/// 草稿对话服务。
/// </summary>
public interface IAgentDraftService
{
    /// <summary>
    /// 开始草稿对话：清理过期草稿、写入空草稿并返回固定开场白，不调用模型。
    /// </summary>
    /// <param name="userId">当前用户。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>草稿标识、开场白与空草稿。</returns>
    Task<AgentDraftStart> StartAsync(string userId, CancellationToken ct = default);

    /// <summary>
    /// 推进一步草稿对话。
    /// </summary>
    /// <param name="userId">当前用户。</param>
    /// <param name="draftId">草稿标识。</param>
    /// <param name="message">用户本轮输入。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>本轮回复、合并后的草稿与降级提示。</returns>
    /// <exception cref="AgentDraftNotFoundException">草稿不存在、不属于该用户或已过期。</exception>
    Task<AgentDraftTurn> ChatAsync(string userId, string draftId, string message, CancellationToken ct = default);

    /// <summary>
    /// 结束草稿对话：校验必填项后新建 Agent，成功即删除草稿。
    /// </summary>
    /// <param name="userId">当前用户。</param>
    /// <param name="draftId">草稿标识。</param>
    /// <param name="draftOverride">草稿卡上的最终字段；为空时使用服务端保存的草稿。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>保存结果；保存失败时抛异常且保留草稿。</returns>
    /// <exception cref="AgentDraftNotFoundException">草稿不存在、不属于该用户或已过期。</exception>
    /// <exception cref="AgentDraftIncompleteException">名称或行为定义仍为空。</exception>
    Task<SaveAgentResult?> FinishAsync(
        string userId,
        string draftId,
        AgentDraftData? draftOverride = null,
        CancellationToken ct = default);
}

/// <summary>
/// 草稿不存在、不属于当前用户或已过期。
/// </summary>
public sealed class AgentDraftNotFoundException : Exception
{
    /// <summary>
    /// 创建草稿不存在的异常。
    /// </summary>
    public AgentDraftNotFoundException()
        : base("草稿不存在或已过期，请重新开始创建")
    {
    }
}

/// <summary>
/// 草稿缺少必填项，尚不能创建 Agent。
/// </summary>
public sealed class AgentDraftIncompleteException : Exception
{
    /// <summary>
    /// 创建缺项的异常。
    /// </summary>
    /// <param name="message">面向用户的提示。</param>
    public AgentDraftIncompleteException(string message)
        : base(message)
    {
    }
}

/// <summary>
/// 草稿对话编排实现。
/// </summary>
public sealed class AgentDraftService : IAgentDraftService
{
    /// <summary>固定开场白，不调用模型。</summary>
    public const string Greeting =
        "你好，告诉我你想创建什么样的 Agent：它要解决什么问题、面向哪些使用者、需要用到哪些技能、MCP 或连接器。";

    /// <summary>上下文最多保留的消息条数。</summary>
    private const int MaxContextMessages = 40;

    /// <summary>上下文总字符上限。</summary>
    private const int MaxContextCharacters = 24000;

    /// <summary>单条用户消息的字符上限。</summary>
    private const int MaxMessageLength = 4000;

    /// <summary>草稿过期天数。</summary>
    private const int DraftRetentionDays = 7;

    /// <summary>用户消息角色。</summary>
    private const string UserRole = "user";

    /// <summary>助手消息角色。</summary>
    private const string AssistantRole = "assistant";

    /// <summary>草稿持久化与接口结构同构，用 Web 命名策略统一为 camelCase。</summary>
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    /// <summary>提示词里的当前草稿保持中文可读，不做 Unicode 转义。</summary>
    private static readonly JsonSerializerOptions PromptJsonOptions = new(JsonOptions)
    {
        Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping
    };

    private readonly IManagedAgentDraftRepository _drafts;
    private readonly IAgentDraftModel _model;
    private readonly IAgentCatalogService _catalog;
    private readonly IAgentManagementService _management;
    private readonly IAgentWorkspaceLookup _workspaces;

    /// <summary>按草稿串行化「读—模型—写」，避免两个标签页互相覆盖消息与 token。</summary>
    private readonly KeyedAsyncLock _draftGate = new();

    /// <summary>
    /// 创建草稿对话服务。
    /// </summary>
    /// <param name="drafts">草稿仓储。</param>
    /// <param name="model">草稿模型缝。</param>
    /// <param name="catalog">能力目录。</param>
    /// <param name="management">Agent 管理服务，用于结束创建时保存。</param>
    /// <param name="workspaces">按用户查询工作区，用于换算默认项目根目录。</param>
    public AgentDraftService(
        IManagedAgentDraftRepository drafts,
        IAgentDraftModel model,
        IAgentCatalogService catalog,
        IAgentManagementService management,
        IAgentWorkspaceLookup workspaces)
    {
        _drafts = drafts ?? throw new ArgumentNullException(nameof(drafts));
        _model = model ?? throw new ArgumentNullException(nameof(model));
        _catalog = catalog ?? throw new ArgumentNullException(nameof(catalog));
        _management = management ?? throw new ArgumentNullException(nameof(management));
        _workspaces = workspaces ?? throw new ArgumentNullException(nameof(workspaces));
    }

    /// <inheritdoc />
    public async Task<AgentDraftStart> StartAsync(string userId, CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();

        // 草稿只是临时数据，过期的在每次开始时顺手清掉
        await _drafts.DeleteExpiredAsync(userId, DateTime.Now.AddDays(-DraftRetentionDays)).ConfigureAwait(false);

        var draft = new DbAgentDraft
        {
            DraftId = Guid.NewGuid().ToString("N"),
            UserId = userId,
            Messages = JsonSerializer.Serialize(Array.Empty<AgentDraftMessage>(), JsonOptions),
            Draft = JsonSerializer.Serialize(AgentDraftData.Empty, JsonOptions),
            TotalTokens = 0
        };

        if (!await _drafts.InsertAsync(draft).ConfigureAwait(false))
            throw new InvalidOperationException("创建草稿失败，请稍后重试");

        return new AgentDraftStart(draft.DraftId, Greeting, AgentDraftData.Empty);
    }

    /// <inheritdoc />
    public async Task<AgentDraftTurn> ChatAsync(
        string userId,
        string draftId,
        string message,
        CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();

        var text = (message ?? string.Empty).Trim();
        if (text.Length == 0)
            throw new ArgumentException("消息不能为空", nameof(message));
        if (text.Length > MaxMessageLength)
            throw new ArgumentException($"单条消息不能超过 {MaxMessageLength} 字", nameof(message));

        // 同一草稿的并发请求串行化：整段「读→调模型→解析→回写」必须是一个整体，
        // 否则两个标签页各自读到旧行，后写的一次会丢掉前一轮的消息与 token。
        using var lease = await _draftGate.LockAsync(draftId).ConfigureAwait(false);

        await _drafts.DeleteExpiredAsync(userId, DateTime.Now.AddDays(-DraftRetentionDays)).ConfigureAwait(false);

        var draft = await _drafts.GetAsync(draftId, userId).ConfigureAwait(false)
                    ?? throw new AgentDraftNotFoundException();

        var previous = ReadDraft(draft.Draft);
        var workspaces = await LoadWorkspacesAsync(userId).ConfigureAwait(false);
        var projects = workspaces
            .Where(w => w.Type != WorkspaceTypes.LlmWiki)
            .ToList();

        // 目录取不到时不能拿空目录顶上：空目录会把用户已选的能力 key 全部清掉
        AgentCatalog catalog;
        try
        {
            var workspaceRoot = projects
                .FirstOrDefault(w => w.WorkspaceId == previous.DefaultWorkspaceId)?.RootPath;
            catalog = await _catalog.GetAsync(workspaceRoot, ct).ConfigureAwait(false);
        }
        catch (OperationCanceledException)
        {
            throw;
        }
        catch (Exception ex)
        {
            throw new InvalidOperationException("加载能力目录失败，请稍后重试", ex);
        }

        var context = new AgentDraftCatalog(
            catalog.Skills.Select(x => x.Key).ToList(),
            catalog.Mcps.Select(x => x.Key).ToList(),
            catalog.Connectors.Select(x => x.Key).ToList(),
            projects.Select(w => w.WorkspaceId).ToList());

        var messages = ReadMessages(draft.Messages);
        messages.Add(new AgentDraftMessage(UserRole, text));
        messages = Trim(messages);

        var completion = await _model
            .CompleteAsync(BuildSystemPrompt(catalog, projects, previous), messages, ct)
            .ConfigureAwait(false);

        // 解析失败由解析器降级：回复原文、保留上一版草稿，不向上抛
        var turn = AgentDraftParser.Parse(completion.Text, previous, context);

        var persisted = new List<AgentDraftMessage>(messages)
        {
            new(AssistantRole, completion.Text)
        };
        draft.Messages = JsonSerializer.Serialize(Trim(persisted), JsonOptions);
        draft.Draft = JsonSerializer.Serialize(turn.Draft, JsonOptions);
        draft.TotalTokens += completion.Tokens;
        await _drafts.UpdateAsync(draft).ConfigureAwait(false);

        return turn;
    }

    /// <inheritdoc />
    public async Task<SaveAgentResult?> FinishAsync(
        string userId,
        string draftId,
        AgentDraftData? draftOverride = null,
        CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();

        // 与 ChatAsync 共用同一把草稿锁：结束创建时不让另一页签插入一轮对话
        using var lease = await _draftGate.LockAsync(draftId).ConfigureAwait(false);

        var draft = await _drafts.GetAsync(draftId, userId).ConfigureAwait(false)
                    ?? throw new AgentDraftNotFoundException();

        // 草稿卡上的最终字段优先：模型还没回复时用户也能直接填完保存
        var data = draftOverride ?? ReadDraft(draft.Draft);
        if (string.IsNullOrWhiteSpace(data.Name))
            throw new AgentDraftIncompleteException("还没有名称：先在对话里把 Agent 名称定下来");
        if (string.IsNullOrWhiteSpace(data.Definition))
            throw new AgentDraftIncompleteException("还没有行为定义：先在对话里把 Agent 要做什么说清楚");

        // 结束创建只新建，不更新已有 Agent；保存失败（如同名冲突）时草稿保留。
        var result = await _management.SaveAsync(userId, new SaveAgentCommand(
            null,
            data.Name,
            data.GroupName,
            data.Description,
            data.Definition,
            data.Provider,
            data.ModelName,
            data.DefaultWorkspaceId,
            data.SkillKeys,
            data.McpKeys,
            data.ConnectorKeys)).ConfigureAwait(false);

        // 新建路径只会在写库失败时抛异常；返回 null 表示没有落库，此时不能删草稿
        if (result is null)
            throw new InvalidOperationException("保存 Agent 失败，草稿已保留，请重试");

        await _drafts.DeleteAsync(draftId, userId).ConfigureAwait(false);
        return result;
    }

    private async Task<IReadOnlyList<AgentWorkspaceRef>> LoadWorkspacesAsync(string userId)
    {
        try
        {
            return await _workspaces.ListAsync(userId).ConfigureAwait(false);
        }
        catch (Exception ex)
        {
            throw new InvalidOperationException("加载工作区清单失败，请稍后重试", ex);
        }
    }

    /// <summary>
    /// 裁剪上下文：保留首条与最近消息，最多 40 条且总字符不超过 24k。
    /// </summary>
    private static List<AgentDraftMessage> Trim(List<AgentDraftMessage> messages)
    {
        if (messages.Count <= 1)
            return messages;

        var first = messages[0];
        var chars = (long)first.Content.Length;
        var tail = new List<AgentDraftMessage>(messages.Count);

        for (var i = messages.Count - 1; i >= 1; i--)
        {
            if (tail.Count + 1 >= MaxContextMessages)
                break;

            var item = messages[i];
            // 最后一条（用户本轮输入）必须保留，否则模型看不到问题
            if (i != messages.Count - 1 && chars + item.Content.Length > MaxContextCharacters)
                break;

            tail.Add(item);
            chars += item.Content.Length;
        }

        tail.Reverse();
        var kept = new List<AgentDraftMessage>(tail.Count + 1) { first };
        kept.AddRange(tail);
        return kept;
    }

    /// <summary>
    /// 服务端固定的系统指令，JSON 结构示例与规则不含插值。
    /// </summary>
    private const string SystemPromptRules = """
        你是帮助用户创建 AI Agent 的助手，负责通过对话把人设、能力和默认配置定下来。

        规则：
        1. 先澄清再起草；一轮最多问两个问题，信息够了就直接给出草稿。
        2. 只输出一个 JSON 对象，不要 Markdown 代码围栏，也不要任何解释文字。
        3. 每轮都返回完整的草稿，JSON 结构固定为：
           {"reply":"给用户看的自然语言","draft":{"name":"","groupName":"","description":"","definition":"","provider":null,"modelName":null,"defaultWorkspaceId":null,"skillKeys":[],"mcpKeys":[],"connectorKeys":[]}}
        4. 本轮没有变化的字段，必须原样复制「当前草稿」里的值（包括空字符串与空数组），不要用空字符串、空数组或 null 表示「保持不变」。空数组代表明确清空；null 只用于当前没有值且你确实不知道的字段。
        5. definition 是给 Agent 的行为定义，控制在 4000 字以内，写清楚目标、边界与输出要求。
        6. 能力和项目只能从下面附上的清单里选取，不得编造 key；清单里没有合适项时保留「当前草稿」里的值。
        """;

    /// <summary>
    /// 拼装服务端固定的系统指令，并附上当前草稿与本轮可引用的能力、项目清单。
    /// </summary>
    private static string BuildSystemPrompt(
        AgentCatalog catalog,
        IReadOnlyList<AgentWorkspaceRef> projects,
        AgentDraftData current)
    {
        var skills = catalog.Skills.Count == 0
            ? "（无可用技能）"
            : string.Join("\n", catalog.Skills.Select(x => $"- {x.Key}（{x.Name}）"));
        var mcps = catalog.Mcps.Count == 0
            ? "（无可用 MCP）"
            : string.Join("\n", catalog.Mcps.Select(x => $"- {x.Key}（{x.Name}）"));
        var connectors = catalog.Connectors.Count == 0
            ? "（无可用连接器）"
            : string.Join("\n", catalog.Connectors.Select(x => $"- {x.Key}（{x.Name}）"));
        var workspaceList = projects.Count == 0
            ? "（无可用项目）"
            : string.Join("\n", projects.Select(x => $"- {x.WorkspaceId}（{x.Name}）"));

        // 草稿必须整体回显给模型，否则模型无从「原样复制未变化字段」
        var currentDraft = JsonSerializer.Serialize(current, PromptJsonOptions);

        return $"""
            {SystemPromptRules}

            ## 当前草稿
            {currentDraft}

            ## 可用技能
            {skills}

            ## 可用 MCP
            {mcps}

            ## 可用连接器
            {connectors}

            ## 可选项目
            {workspaceList}
            """;
    }

    private static AgentDraftData ReadDraft(string json)
    {
        try
        {
            return JsonSerializer.Deserialize<AgentDraftData>(json, JsonOptions) ?? AgentDraftData.Empty;
        }
        catch (JsonException)
        {
            return AgentDraftData.Empty;
        }
    }

    private static List<AgentDraftMessage> ReadMessages(string json)
    {
        try
        {
            return JsonSerializer.Deserialize<List<AgentDraftMessage>>(json, JsonOptions) ?? [];
        }
        catch (JsonException)
        {
            return [];
        }
    }

    /// <summary>
    /// 进程内按 key 串行化：同一草稿的请求排队，不同草稿互不阻塞。
    /// </summary>
    /// <remarks>
    /// 条目按等待者计数，最后一个释放时移除，避免长期运行时按草稿数积累。
    /// 只在本进程内生效：多实例部署下仍需靠数据库层的并发控制。
    /// </remarks>
    private sealed class KeyedAsyncLock
    {
        private readonly Dictionary<string, Entry> _entries = new(StringComparer.Ordinal);

        /// <summary>
        /// 取得 key 对应的独占权；释放返回的对象即解锁。
        /// </summary>
        public async Task<IDisposable> LockAsync(string key)
        {
            Entry entry;
            lock (_entries)
            {
                if (!_entries.TryGetValue(key, out entry!))
                {
                    entry = new Entry();
                    _entries[key] = entry;
                }

                entry.Waiters++;
            }

            await entry.Semaphore.WaitAsync().ConfigureAwait(false);
            return new Releaser(this, key, entry);
        }

        private void Release(string key, Entry entry)
        {
            entry.Semaphore.Release();

            lock (_entries)
            {
                entry.Waiters--;
                if (entry.Waiters == 0)
                    _entries.Remove(key);
            }
        }

        private sealed class Entry
        {
            public SemaphoreSlim Semaphore { get; } = new(1, 1);

            /// <summary>持有者与排队者之和；为 0 时条目可以移除。</summary>
            public int Waiters { get; set; }
        }

        private sealed class Releaser(KeyedAsyncLock owner, string key, Entry entry) : IDisposable
        {
            private int _released;

            public void Dispose()
            {
                if (Interlocked.Exchange(ref _released, 1) == 0)
                    owner.Release(key, entry);
            }
        }
    }
}