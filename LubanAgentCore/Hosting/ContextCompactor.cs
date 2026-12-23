/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Hosting
*文件名：ContextCompactor
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/25
*描述：按 token 预算压缩会话上下文（摘要 + 归档），供起跑前守卫与超长兜底共用
*
*****************************************************************************/

using System.Text.RegularExpressions;

namespace LubanAgentCore.Hosting;

/// <summary>
/// 把活跃会话消息摘要化并归档，腾出模型上下文预算。
/// </summary>
/// <remarks>
/// <para>
/// 与框架自动压缩（<c>SessionChatHistoryProvider</c>）口径一致：先写 <c>role=summary</c> 摘要、
/// 再把被摘要的消息标记为已压缩，反序执行会在写摘要失败时永久裁掉历史。
/// </para>
/// <para>
/// 区别在于触发条件：这里按 token 预算选保留窗口，而不是按消息条数阈值，
/// 以覆盖「条数不多但单条极长」的情况。
/// </para>
/// </remarks>
public sealed class ContextCompactor
{
    /// <summary>工具账本最多列出的条目数（文件 + 命令合计）。</summary>
    private const int LedgerMaxEntries = 40;

    /// <summary>工具账本单条最大字符数，避免超长路径挤占预算。</summary>
    private const int LedgerEntryMaxChars = 120;

    /// <summary>正文里可识别的「路径:行号」形态；限定常见源码/配置扩展名，减少误匹配。</summary>
    private static readonly Regex LedgerFilePattern = new(
        @"([\w./\\\-]+\.(?:cs|csproj|slnx|ts|tsx|js|jsx|json|md|py|java|go|rs|cshtml|razor|yml|yaml|xml|sql|sh|ps1|css|html|vue|toml|ini|cfg))[ \t]*:[ \t]*(\d+)",
        RegexOptions.NonBacktracking | RegexOptions.CultureInvariant);

    /// <summary>反引号包裹的命令片段。</summary>
    private static readonly Regex LedgerCommandPattern = new(
        @"`([^`\r\n]{3,120})`",
        RegexOptions.NonBacktracking | RegexOptions.CultureInvariant);

    /// <summary>命令首词白名单：只把能复用的真实命令记进账本。</summary>
    private static readonly HashSet<string> LedgerCommandHeads = new(StringComparer.OrdinalIgnoreCase)
    {
        "dotnet", "git", "npm", "pnpm", "yarn", "npx", "node", "python", "python3", "pip",
        "pwsh", "powershell", "bash", "sh", "curl", "docker", "kubectl", "rg", "grep",
        "find", "ls", "dir", "cat", "type", "mkdir", "rm", "del", "mv", "move", "cp", "copy",
        "msbuild", "nuget", "java", "mvn", "gradle", "go", "cargo", "make", "ssh", "scp"
    };

    /// <summary>仅用于驱动摘要器的哨兵消息：摘要器保留末条不摘要，垫一条让全部真实消息都进摘要。</summary>
    private const string SummarizeSentinel = """
        （请把以上对话压缩成六段，保留事实、路径与命令，不要寒暄：
        1) 目标；2) 已完成；3) 关键文件与行号；4) 命令与结果；5) 未决问题；6) 风险）
        """;

    /// <summary>预算未知时摘要输入的上限估算：按常见最小窗口（8k）的一半留出余量。</summary>
    private const int DefaultSummarizeCap = 4000;

    /// <summary>历史重放附件的最近 user 轮次数：1 表示最近一轮（轮次从 1 开始计数）。</summary>
    private const int ReplayAttachmentTurns = 1;

    /// <summary>最近一轮图片合计大小上限：20MB，超出后降级为占位。</summary>
    private const long ReplayImageByteLimit = 20L * 1024 * 1024;

    /// <summary>图片按多模态重放时的估算 token（模型按张计的固定开销）。</summary>
    private const int ImageReplayTokens = 1200;

    /// <summary>图片降级为占位文本时的估算 token。</summary>
    private const int ImagePlaceholderTokens = 16;

    /// <summary>文本附件按正文长度估算的下限 token。</summary>
    private const int TextAttachmentMinTokens = 8;

    /// <summary>附件 JSON 无法按真实回放口径解析时的保守占位。</summary>
    private const int AttachmentFallbackTokens = 32;

    /// <summary>记忆召回注入的保守开销：topK=3 条记忆通常远小于该值。</summary>
    private const int RecallOverheadTokens = 1024;

    private readonly ISessionManager _sessions;
    private readonly ICompactionChatClientFactory _chatClients;
    private readonly CompactionOptions _compaction;
    private readonly LuBan.AIAgent.Hosting.AgentContextFootprint? _footprint;

    /// <summary>构造。</summary>
    /// <param name="sessions">会话管理器（会话作用域）。</param>
    /// <param name="chatClients">摘要客户端工厂；配置了独立摘要模型时与主会话模型分离。</param>
    /// <param name="compaction">压缩策略，提供保留 token 数与摘要输入比例。</param>
    /// <param name="footprint">当前 Agent 的固定上下文开销（系统提示 + 工具定义）；未知时为 null。</param>
    public ContextCompactor(
        ISessionManager sessions,
        ICompactionChatClientFactory chatClients,
        CompactionOptions compaction,
        LuBan.AIAgent.Hosting.AgentContextFootprint? footprint = null)
    {
        _sessions = sessions;
        _chatClients = chatClients;
        _compaction = compaction;
        _footprint = footprint;
    }

    /// <summary>
    /// 估算当前上下文 token：活跃消息正文 + 附件重放开销 + 本轮输入 + 系统提示/工具定义 + 召回注入。
    /// </summary>
    /// <remarks>
    /// 固定前缀（系统提示约 6k、工具 schema 约 10–24k）每轮都随请求发送，只数历史正文会低估
    /// 一万到数万 token，预检因此放行后仍会超长失败，白跑一次请求再压缩重试。
    /// </remarks>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="incoming">本轮输入文本（可为 null）。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>估算 token 数。</returns>
    public async Task<int> EstimateTokensAsync(string sessionId, string? incoming, CancellationToken ct = default)
    {
        var active = await _sessions.GetActiveMessagesAsync(sessionId).ConfigureAwait(false);
        var fixedTokens = _footprint?.TotalTokens ?? 0;
        return EstimateMessagesTokens(active) + EstimateTokens(incoming)
               + fixedTokens + RecallOverheadTokens;
    }

    /// <summary>
    /// 只读诊断：本次压缩为何无内容可归档，以及各部分 token 构成。
    /// </summary>
    /// <remarks>
    /// 与 <see cref="CompactAsync"/> 共用同一套 token 估算口径，但不调用摘要器、不写库。
    /// 供手动压缩接口在无结果时返回原因，避免前端把「正文低于保留窗口」误报成压缩失败。
    /// </remarks>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="budget">上下文触发阈值；未知时为 null。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>诊断数据。</returns>
    public async Task<ContextCompactionDiagnostics> DescribeAsync(
        string sessionId,
        int? budget,
        CancellationToken ct = default)
    {
        var active = (await _sessions.GetActiveMessagesAsync(sessionId).ConfigureAwait(false)).ToList();
        var messages = active
            .Where(m => m.Role != "summary" && m.Role != "skill" && m.Role != "qa" && !IsInterrupted(m))
            .ToList();

        var activeBodyTokens = EstimateMessagesTokens(messages);
        var keepTokens = _compaction.KeepTokens;
        keepTokens = Math.Min(keepTokens, Math.Max(1, (budget is > 0 ? budget.Value : activeBodyTokens) / 2));
        keepTokens = Math.Max(1, keepTokens);
        var keepMessages = Math.Max(1, _compaction.KeepMessages);

        var messageTokens = EstimatePerMessageTokens(messages);
        var keepFrom = messages.Count;
        var keptTokens = 0;
        while (keepFrom > 0)
        {
            var keptCount = messages.Count - keepFrom;
            if (keptCount >= keepMessages) break;

            var tokens = messageTokens[keepFrom - 1];
            var newest = keepFrom == messages.Count;
            var overLimit = keptTokens + tokens > keepTokens;
            if (overLimit && !(newest && messages.Count > 1)) break;

            keepFrom--;
            keptTokens += tokens;
        }

        return new ContextCompactionDiagnostics(
            activeBodyTokens,
            keepFrom,
            messages.Count - keepFrom,
            keepTokens,
            keepMessages,
            budget);
    }

    /// <summary>
    /// 压缩会话上下文；没有可归档的消息时返回 <c>null</c>。
    /// </summary>
    /// <param name="sessionId">会话标识。</param>
    /// <param name="budget">模型上下文触发阈值；未知时为 <c>null</c>，此时仅按保留 token 与摘要收敛。</param>
    /// <param name="incoming">本轮输入文本（计入压缩前/后的 token 估算）。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>压缩结果；无消息可归档或摘要为空时返回 <c>null</c>。</returns>
    public async Task<ContextCompactionResult?> CompactAsync(
        string sessionId,
        int? budget,
        string? incoming,
        CancellationToken ct = default)
    {
        var active = (await _sessions.GetActiveMessagesAsync(sessionId).ConfigureAwait(false)).ToList();
        var summaries = active.Where(m => m.Role == "summary").OrderByDescending(m => m.Id).ToList();
        // 中断轮次的部分输出只用于回放：不参与摘要归约（半截正文与没有配对的工具调用
        // 混进摘要会污染后续上下文），但随本次归档一并标记已压缩，避免长期留在活跃集合里
        var interrupted = active.Where(IsInterrupted).ToList();
        // Skill 记录（role=skill）是会话级上下文元数据，qa 留痕卡片只用于对话历史展示，二者都不参与摘要归约与归档
        var messages = active.Where(m => m.Role != "summary" && m.Role != "skill" && m.Role != "qa" && !IsInterrupted(m)).ToList();

        var before = EstimateMessagesTokens(active) + EstimateTokens(incoming);
        // Skill 记录保留活跃并每轮注入，压缩后估算必须继续计入，避免 TokensAfter 低估
        var skillTokens = EstimateMessagesTokens(active.Where(m => m.Role == "skill"));

        // 保留窗口按 token 与条数双上限收敛：token 上限按真实长度算，条数上限避免长会话被条数撑爆，
        // 同时防止保留过多消息后立刻被框架再压缩一次。两个上限同时生效，任一先到即停。
        // token 上限再压到可用预算的一半，给系统提示、工具定义与模型回复留出空间；
        // 阈值未知（模型窗口未登记）时按「压缩前的一半」收敛，保证仍然实际减半。
        var keepTokens = _compaction.KeepTokens;
        keepTokens = Math.Min(keepTokens, Math.Max(1, (budget is > 0 ? budget.Value : before) / 2));
        keepTokens = Math.Max(1, keepTokens);
        var keepMessages = Math.Max(1, _compaction.KeepMessages);

        // 每条消息的附件开销依赖它在 user 轮次中的位置（只有最近一轮图片真正重放），
        // 先一次性算好，保证保留窗口与压缩前估算口径一致。
        var messageTokens = EstimatePerMessageTokens(messages);
        var keepFrom = messages.Count;
        var keptTokens = 0;
        while (keepFrom > 0)
        {
            var keptCount = messages.Count - keepFrom;
            if (keptCount >= keepMessages)
            {
                break;
            }

            var tokens = messageTokens[keepFrom - 1];
            var newest = keepFrom == messages.Count;
            var overLimit = keptTokens + tokens > keepTokens;

            // 多消息时至少保留最新一条：没有接续点，下一轮只能对着一堆摘要说「继续」。
            // 单条会话不存在接续问题，硬留等于不压缩，仍按上限判断。
            if (overLimit && !(newest && messages.Count > 1))
            {
                break;
            }

            keepFrom--;
            keptTokens += tokens;
        }

        var archived = messages.Take(keepFrom).ToList();
        var kept = messages.Skip(keepFrom).ToList();
        if (archived.Count == 0)
        {
            return null;
        }

        // 摘要调用本身也受模型窗口约束：喂进全部归档消息，超出上限时丢最老的，
        // 并对单条超长正文截断。否则压缩必然失败，超长兜底就永远救不回来。
        var summarizer = _chatClients.Create();
        var summarizePercent = Math.Clamp(_compaction.SummarizePercent, 10, 100);
        var summarizeCap = budget is > 0
            ? Math.Max(200, (int)((long)budget.Value * summarizePercent / 100))
            : Math.Min(Math.Max(200, before / 2), DefaultSummarizeCap);

        // 摘要配了更小窗口的模型时，按它自己的窗口再压一次；窗口未知时沿用会话阈值的上界
        if (summarizer.ContextWindow is > 0 and var summarizerWindow)
        {
            var windowCap = Math.Max(200, (int)((long)summarizerWindow * summarizePercent / 100));
            summarizeCap = Math.Min(summarizeCap, windowCap);
        }

        // 摘要只保留事实骨架，不吞全部原文：档位 1M 时 80% 可达 80 万 token，
        // 加一个硬上限，避免一次压缩把整轮预算吃光。
        if (_compaction.SummarizeMaxTokens > 0)
        {
            summarizeCap = Math.Min(summarizeCap, _compaction.SummarizeMaxTokens);
        }
        // 旧摘要会随后被归档，压缩时必须把它前置进摘要输入，否则新摘要只覆盖本轮归档正文，
        // 之前轮次的事实会随旧摘要一起丢失。旧摘要仍按归档处理，不重复保留在上下文里。
        // 历史上可能残留多条活跃摘要，全部并入，避免只继承最新一条。
        var summarySeedText = string.Join(
            "\n\n",
            summaries.Select(s => s.Content).Where(c => !string.IsNullOrWhiteSpace(c)));
        var hasSummarySeed = summarySeedText.Length > 0;
        var history = new List<ChatMessage>();
        var summarizeTokens = 0;
        if (hasSummarySeed)
        {
            // 用 User 角色而不是 System：摘要器会把 System 消息原样前置保留、不交给摘要模型，
            // 只有普通消息才会被归约进新摘要。
            // 种子最多占摘要预算的一半：否则旧摘要过长时，归档循环仍会至少补一条，合计超出模型窗口。
            var seed = $"[已有对话摘要] {TruncateForSummary(summarySeedText, Math.Max(200, summarizeCap / 2))}";
            history.Add(new ChatMessage(ChatRole.User, seed));
            summarizeTokens += EstimateTokens(seed);
        }

        // 归档消息从新到旧累加、保持时间正序插入；至少喂入一条，保证摘要输入不为空。
        var archivedHistory = new List<ChatMessage>();
        for (var i = archived.Count - 1; i >= 0; i--)
        {
            var message = archived[i];
            var text = TruncateForSummary(message.Content, Math.Max(200, summarizeCap / 2));
            var tokens = EstimateTokens(text);
            if (archivedHistory.Count > 0 && summarizeTokens + tokens > summarizeCap)
            {
                break;
            }

            archivedHistory.Insert(0, new ChatMessage(MapRole(message.Role), text));
            summarizeTokens += tokens;
        }

        history.AddRange(archivedHistory);
        history.Add(new ChatMessage(ChatRole.User, SummarizeSentinel));

#pragma warning disable MEAI001 // SummarizingChatReducer 属实验性 API，框架自动压缩同样使用
        var reducer = new SummarizingChatReducer(summarizer.Client, 1, 0);
        List<ChatMessage> reduced;
        // 摘要调用是辅助调用：显式标注用途，避免被审计算进本轮回合的 token
        using (TokenBudgetScope.Enter(sessionId, null, "compaction"))
        {
            reduced = (await reducer.ReduceAsync(history, ct).ConfigureAwait(false)).ToList();
        }
#pragma warning restore MEAI001

        // 约定：targetCount=1 时输出恰为「摘要 + 末尾哨兵」两条，且摘要固定为 assistant 角色。
        // 旧摘要以 User 消息参与归约，不改变输出形状。
        // 条数或角色不符说明摘要器没有真正归约，直接放弃压缩，不能用一条正文冒充摘要写库。
        if (reduced.Count != 2 || reduced[0].Role != ChatRole.Assistant)
        {
            return null;
        }

        var summaryText = reduced[0].Text ?? string.Empty;
        if (string.IsNullOrWhiteSpace(summaryText))
        {
            return null;
        }

        // 工具账本：历史不落工具调用，改从归档正文里抽取「路径:行号」与命令，附在摘要之后。
        // 目的是让压缩后的会话仍知道「碰过哪些文件、跑过什么命令」，减少重复读取与重复执行。
        var ledger = BuildLedger(archived);
        if (ledger.Length > 0)
        {
            summaryText = summaryText.TrimEnd() + "\n\n" + ledger;
        }

        // 先写摘要、后归档：反序执行时归档成功而写摘要失败，历史会被永久裁掉且无摘要兜底
        await _sessions.AddMessageAsync(sessionId, "summary", summaryText, EstimateTokens(summaryText)).ConfigureAwait(false);

        var compactedIds = archived.Select(m => m.Id)
            .Concat(summaries.Select(s => s.Id))
            .Concat(interrupted.Select(m => m.Id))
            .ToList();
        await _sessions.MarkMessagesCompactedAsync(sessionId, compactedIds).ConfigureAwait(false);

        var after = keptTokens + skillTokens + EstimateTokens(summaryText) + EstimateTokens(incoming);
        return new ContextCompactionResult(archived.Count, kept.Count, before, after, budget);
    }

    /// <summary>
    /// 从归档正文里抽取文件与命令索引，附在摘要之后当「工具账本」。
    /// </summary>
    /// <remarks>
    /// 历史只回放 user/assistant 正文，工具调用与结果不落库，因此无法还原真实工具账本。
    /// 这里用正文里的「路径:行号」与反引号命令做近似：只收白名单首词的真实命令，
    /// 单条限长、总量限条，避免把账本变成新的噪音。
    /// </remarks>
    /// <param name="archived">被归档的消息。</param>
    /// <returns>账本文本；没有可抽取内容时返回空串。</returns>
    private static string BuildLedger(IReadOnlyList<SessionMessage> archived)
    {
        var files = new List<string>();
        var commands = new List<string>();
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        foreach (var message in archived)
        {
            if (string.IsNullOrEmpty(message.Content)) continue;
            if (!string.Equals(message.Role, "user", StringComparison.Ordinal)
                && !string.Equals(message.Role, "assistant", StringComparison.Ordinal)) continue;

            foreach (Match match in LedgerFilePattern.Matches(message.Content))
            {
                var path = match.Groups[1].Value.Trim('/', '\\');
                var entry = path + ":" + match.Groups[2].Value;
                if (entry.Length > LedgerEntryMaxChars) continue;
                if (!seen.Add("f:" + entry)) continue;
                files.Add(entry);
                if (files.Count + commands.Count >= LedgerMaxEntries) break;
            }
            if (files.Count + commands.Count >= LedgerMaxEntries) break;

            foreach (Match match in LedgerCommandPattern.Matches(message.Content))
            {
                var command = match.Groups[1].Value.Trim();
                if (command.Length > LedgerEntryMaxChars) continue;

                var head = command.Split(' ', StringSplitOptions.RemoveEmptyEntries).FirstOrDefault();
                if (head is null || !LedgerCommandHeads.Contains(head)) continue;
                if (!seen.Add("c:" + command)) continue;

                commands.Add(command);
                if (files.Count + commands.Count >= LedgerMaxEntries) break;
            }
            if (files.Count + commands.Count >= LedgerMaxEntries) break;
        }

        if (files.Count == 0 && commands.Count == 0) return string.Empty;

        var builder = new System.Text.StringBuilder();
        builder.AppendLine("[工具账本] 压缩前碰过的文件与命令（可直接复用，不必重新读取或重复执行）：");
        foreach (var file in files) builder.Append("- 文件 ").AppendLine(file);
        foreach (var command in commands) builder.Append("- 命令 ").AppendLine(command);
        return builder.ToString().TrimEnd();
    }

    /// <summary>
    /// 估算文本 token：中日韩字符按 1 字 1 token，其余字符按 4 字符 1 token。
    /// </summary>
    /// <param name="text">文本。</param>
    /// <returns>估算 token 数。</returns>
    public static int EstimateTokens(string? text)
    {
        if (string.IsNullOrEmpty(text))
        {
            return 0;
        }

        var cjk = 0;
        var other = 0;
        foreach (var ch in text)
        {
            if (IsCjk(ch))
            {
                cjk++;
            }
            else
            {
                other++;
            }
        }

        return cjk + (other + 3) / 4;
    }

    /// <summary>估算单条消息的 token：正文 + 附件占位开销。</summary>
    /// <remarks>
    /// 只算真正进入模型上下文的部分：历史回放只带正文与附件，
    /// 思考、工具调用与分段存库供展示和排查，不回放、不占上下文。
    /// </remarks>
    /// <param name="message">会话消息。</param>
    /// <returns>估算 token 数。</returns>
    public static int EstimateMessageTokens(SessionMessage message)
    {
        if (message is null)
        {
            return 0;
        }

        var tokens = EstimateTokens(message.Content);
        if (!string.IsNullOrWhiteSpace(message.Attachments))
        {
            // 附件正文不在库里，只按一条占位文本估算，避免整体估成 0
            tokens += AttachmentFallbackTokens;
        }

        return tokens;
    }

    /// <summary>按真实历史重放口径估算一组消息（时间正序）的 token 合计。</summary>
    /// <remarks>
    /// 从最新往旧扫描累计 user 轮次：只有最近一轮的图片重放为多模态内容，
    /// 更早的图片按占位计；文本附件始终按快照正文长度计，不按轮次降级。
    /// </remarks>
    /// <param name="messages">时间正序的消息集合。</param>
    /// <returns>估算 token 数。</returns>
    private static int EstimateMessagesTokens(IEnumerable<SessionMessage>? messages)
    {
        if (messages is null)
        {
            return 0;
        }

        var list = messages as IReadOnlyList<SessionMessage> ?? messages.ToList();
        var total = 0;
        foreach (var tokens in EstimatePerMessageTokens(list))
        {
            total += tokens;
        }

        return total;
    }

    /// <summary>是否为「仅展示」消息（被中断轮次的部分输出）：只回放，不参与摘要归约。</summary>
    /// <param name="message">会话消息。</param>
    /// <returns>中断轮次的部分输出返回 <c>true</c>。</returns>
    private static bool IsInterrupted(SessionMessage message)
        => string.Equals(message.Status, SessionMessageStatus.Interrupted, StringComparison.Ordinal);

    /// <summary>逐条估算 token，返回与入参下标一一对应的数组。</summary>
    /// <param name="messages">时间正序的消息集合。</param>
    /// <returns>逐条 token 估算。</returns>
    private static int[] EstimatePerMessageTokens(IReadOnlyList<SessionMessage> messages)
    {
        var result = new int[messages.Count];
        var userTurnsFromEnd = 0;
        for (var i = messages.Count - 1; i >= 0; i--)
        {
            var message = messages[i];
            if (message is null)
            {
                continue;
            }

            var isUser = message.Role == "user";
            if (isUser)
            {
                userTurnsFromEnd++;
            }

            result[i] = EstimateMessageTokensForReplay(message, isUser, userTurnsFromEnd);
        }

        return result;
    }

    /// <summary>估算单条消息按历史重放后的 token：正文 + 附件实际开销。</summary>
    /// <param name="message">会话消息。</param>
    /// <param name="isUser">是否为 user 消息（只有 user 附件会被重放）。</param>
    /// <param name="userTurnsFromEnd">该消息在 user 轮次中的位置（1 为最新一轮）。</param>
    /// <returns>估算 token 数。</returns>
    private static int EstimateMessageTokensForReplay(SessionMessage message, bool isUser, int userTurnsFromEnd)
    {
        var tokens = EstimateTokens(message.Content);
        if (!isUser || string.IsNullOrWhiteSpace(message.Attachments))
        {
            return tokens;
        }

        return tokens + EstimateAttachmentTokens(message.Attachments, userTurnsFromEnd);
    }

    /// <summary>估算附件开销：图片按重放轮次与合计大小分级，文本按快照长度计。</summary>
    /// <remarks>
    /// 直接解析存库的附件 JSON，不引用框架内部附件类型；
    /// 解析失败或关键字段缺失时退回一条占位文本的保守估算。
    /// </remarks>
    /// <param name="attachmentsJson">附件元数据 JSON 数组。</param>
    /// <param name="userTurnsFromEnd">所属消息在 user 轮次中的位置（1 为最新一轮）。</param>
    /// <returns>估算 token 数。</returns>
    private static int EstimateAttachmentTokens(string attachmentsJson, int userTurnsFromEnd)
    {
        try
        {
            using var document = JsonDocument.Parse(attachmentsJson);
            if (document.RootElement.ValueKind != JsonValueKind.Array)
            {
                return AttachmentFallbackTokens;
            }

            var imageSizes = new List<long>();
            var textPayloads = new List<string>();
            foreach (var element in document.RootElement.EnumerateArray())
            {
                if (element.ValueKind != JsonValueKind.Object
                    || !TryGetString(element, "Kind", out var kind))
                {
                    return AttachmentFallbackTokens;
                }

                if (string.Equals(kind, "Image", StringComparison.OrdinalIgnoreCase))
                {
                    if (!TryGetInt64(element, "FileSize", out var fileSize))
                    {
                        return AttachmentFallbackTokens;
                    }

                    imageSizes.Add(fileSize);
                }
                else if (string.Equals(kind, "TextFile", StringComparison.OrdinalIgnoreCase))
                {
                    // 文本回放用快照正文，长度即真实上下文开销；缺失即视为不可解析
                    if (!TryGetString(element, "TextPayload", out var payload))
                    {
                        return AttachmentFallbackTokens;
                    }

                    textPayloads.Add(payload);
                }
                else
                {
                    return AttachmentFallbackTokens;
                }
            }

            // 只有最近一轮且合计不超过 20MB 的图片才按多模态内容重放，否则降级为占位文本
            var replayImages = userTurnsFromEnd <= ReplayAttachmentTurns
                && imageSizes.Sum() <= ReplayImageByteLimit;
            var tokens = imageSizes.Count * (replayImages ? ImageReplayTokens : ImagePlaceholderTokens);
            foreach (var payload in textPayloads)
            {
                // 与正文同一口径：中日韩按字、其余按 4 字符 1 token；文本一律按快照长度估算，不随轮次降级
                tokens += Math.Max(TextAttachmentMinTokens, EstimateTokens(payload));
            }

            return tokens;
        }
        catch (JsonException)
        {
            return AttachmentFallbackTokens;
        }
    }

    /// <summary>读取 JSON 字符串字段；属性名不区分大小写。</summary>
    private static bool TryGetString(JsonElement element, string name, out string value)
    {
        if (element.TryGetProperty(name, out var property) && property.ValueKind == JsonValueKind.String)
        {
            value = property.GetString() ?? string.Empty;
            return true;
        }

        foreach (var candidate in element.EnumerateObject())
        {
            if (string.Equals(candidate.Name, name, StringComparison.OrdinalIgnoreCase)
                && candidate.Value.ValueKind == JsonValueKind.String)
            {
                value = candidate.Value.GetString() ?? string.Empty;
                return true;
            }
        }

        value = string.Empty;
        return false;
    }

    /// <summary>读取 JSON 整数字段；属性名不区分大小写。</summary>
    private static bool TryGetInt64(JsonElement element, string name, out long value)
    {
        if (element.TryGetProperty(name, out var property)
            && property.ValueKind == JsonValueKind.Number
            && property.TryGetInt64(out value))
        {
            return true;
        }

        foreach (var candidate in element.EnumerateObject())
        {
            if (string.Equals(candidate.Name, name, StringComparison.OrdinalIgnoreCase)
                && candidate.Value.ValueKind == JsonValueKind.Number
                && candidate.Value.TryGetInt64(out value))
            {
                return true;
            }
        }

        value = 0;
        return false;
    }

    private static bool IsCjk(char ch)
        => ch is >= '\u3000' and <= '\u9fff'
            or >= '\uac00' and <= '\ud7af'
            or >= '\uff00' and <= '\uffef';

    /// <summary>
    /// 把单条正文截到摘要输入可承受的长度。
    /// </summary>
    /// <remarks>
    /// 按字符数而非 token 截断：CJK 约 1 字 1 token，是同等字符数下最坏情况，
    /// 因此 <paramref name="maxChars"/> 取 token 上限即为安全上界。
    /// </remarks>
    private static string TruncateForSummary(string? text, int maxChars)
    {
        if (string.IsNullOrEmpty(text) || text.Length <= maxChars)
        {
            return text ?? string.Empty;
        }

        return text[..maxChars] + "…（正文过长，摘要输入已截断）";
    }

    private static ChatRole MapRole(string role) => role switch
    {
        "user" => ChatRole.User,
        "assistant" => ChatRole.Assistant,
        "system" => ChatRole.System,
        _ => ChatRole.Assistant
    };
}