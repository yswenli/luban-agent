/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Git
*文件名：GitCommitMessageGenerator
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：Git 管理页签的提交信息生成（一次性非流式模型调用 + 输出归一化）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services.Git;

/// <summary>
/// 依据 diff 摘要生成中文 conventional commit 提交信息：单主题输出一行标题，多主题输出“概括标题 + 分主题正文”。
/// </summary>
/// <remarks>
/// 走统一辅助模型执行器 <see cref="IAuxChatInvoker"/>：不装配工具、不带会话历史，只把 diff 摘要交给模型；
/// 模型解析/超时/用量落库由执行器统一处理。任一环节缺失返回 <c>null</c>，由调用方转成 503/502。
/// </remarks>
public sealed class GitCommitMessageGenerator
{
    /// <summary>输出提交信息总长度上限（字符），含多行正文。</summary>
    private const int MaxMessageLength = 4000;

    /// <summary>首行标题长度上限（字符），仅约束标题行，不截断正文。</summary>
    private const int MaxSubjectLength = 100;

    /// <summary>本次调用输出 Token 上限：多行正文需要比单行更大的预算（覆盖辅助任务默认配置）。</summary>
    private const int MaxOutputTokens = 4096;

    /// <summary>系统指令：先判定主题数量，再选择单行或“标题 + 分主题 bullet”模板。</summary>
    private const string SystemInstruction =
        "你是 git 提交信息生成器。根据给出的 diff（含变更统计与明细）判断本次提交包含几个相互独立的主题，"
        + "生成中文 Conventional Commits 提交信息。\n"
        + "判定与格式规则：\n"
        + "1. 若所有改动服务于同一个目的（即使涉及多个文件），只输出一行提交标题，格式为“type: 概述”，不要输出正文。\n"
        + "2. 若包含多个相互独立的主题（例如不同功能模块、缺陷修复、测试、构建产物），按以下格式输出：\n"
        + "第一行是能概括整体的提交标题（type: 概述，不要把所有主题堆砌进标题）；\n"
        + "空一行；\n"
        + "随后每个主题一条以“- ”开头的要点，格式为“- type(scope): 该主题的具体改动”，按重要性排序。\n"
        + "示例：\n"
        + "feat: 推理配置增强与工具安全审查\n"
        + "\n"
        + "- feat(config): 支持推理强度与上下文文档配置\n"
        + "- feat(security): 加强工具安全审查与校验\n"
        + "- test: 补充 modelSearch、qaBlocks 用例\n"
        + "- chore(webhost): 重建 wwwroot 前端产物\n"
        + "3. type 取值：feat、fix、docs、refactor、test、chore、perf、build、ci；scope 为模块或目录名，可省略。\n"
        + "4. 构建产物（如 wwwroot/assets、dist）、锁文件、格式化等非功能性改动合并为一条 chore，不要逐条罗列。\n"
        + "5. 标题不超过 100 个字符；正文每条简明扼要，只描述 diff 中确实存在的改动，不要编造。\n"
        + "6. 只输出提交信息本身，不要解释、不要代码块、不要引号，也不要“提交信息：”之类前缀。";

    private readonly IAuxChatInvoker _invoker;
    private readonly AuxAttribution _attribution;

    /// <summary>
    /// 创建生成器。
    /// </summary>
    /// <param name="invoker">统一辅助模型调用执行器。</param>
    /// <param name="attribution">归属身份（用户/工作区/仓库），用于辅助用量落库。</param>
    public GitCommitMessageGenerator(IAuxChatInvoker invoker, AuxAttribution? attribution = null)
    {
        _invoker = invoker ?? throw new ArgumentNullException(nameof(invoker));
        _attribution = attribution ?? new AuxAttribution();
    }

    /// <summary>
    /// 生成提交信息。
    /// </summary>
    /// <param name="diffSummary">diff 摘要（<c>--stat</c> + 明细，超长已由调用方截断）。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>提交信息与本次调用用量；模型未配置/调用失败时返回 <c>null</c>。</returns>
    public async Task<GitCommitMessageResult?> GenerateAsync(string diffSummary, CancellationToken ct)
    {
        var summary = diffSummary ?? string.Empty;
        var result = await _invoker.InvokeAsync(new AuxRequest
        {
            Purpose = AuxUsagePurposes.GitCommitMessage,
            Messages =
            [
                new ChatMessage(ChatRole.System, SystemInstruction),
                new ChatMessage(ChatRole.User, summary)
            ],
            LocalInput = new AuxLocalInput(AuxUsagePurposes.GitCommitMessage, summary),
            Attribution = _attribution,
            // 多主题正文比单行标题更长，单次覆盖输出预算，避免被任务默认 2048 截断
            MaxOutputTokens = MaxOutputTokens
        }, ct).ConfigureAwait(false);

        if (!result.Ok)
        {
            Logger.Warn(
                $"提交信息生成：辅助模型调用失败。failure={result.Failure}, error={result.ErrorMessage}");
            return null;
        }

        return new GitCommitMessageResult(Normalize(result.Text), ToGitUsage(result.Usage));
    }

    /// <summary>把统一归一化用量转换为提交信息接口的用量 DTO。</summary>
    private static GitCommitUsage? ToGitUsage(AuxUsage? usage)
        => usage is null
            ? null
            : new GitCommitUsage(
                usage.Provider,
                usage.ModelName,
                usage.TotalTokens,
                usage.InputTokens,
                usage.CachedInputTokens,
                usage.ReasoningTokens,
                usage.OutputTokens);

    /// <summary>
    /// 输出归一化：剥代码块围栏与整段成对引号 → 去模型误加的“提交信息：”前缀 →
    /// 保留多行正文（仅首行标题限长）→ 总长度按行边界保护。
    /// </summary>
    private static string? Normalize(string? text)
    {
        if (string.IsNullOrWhiteSpace(text))
        {
            return null;
        }

        var cleaned = StripPairedQuotes(StripCodeFence(text.Trim()));

        var lines = cleaned.Replace("\r\n", "\n").Replace('\r', '\n')
            .Split('\n')
            .Select(line => line.TrimEnd())
            .ToList();

        // 去掉首尾空行
        while (lines.Count > 0 && lines[0].Trim().Length == 0)
        {
            lines.RemoveAt(0);
        }

        while (lines.Count > 0 && lines[^1].Trim().Length == 0)
        {
            lines.RemoveAt(lines.Count - 1);
        }

        if (lines.Count == 0)
        {
            return null;
        }

        // 首行可能带“提交信息：/Commit message:”前缀：剥掉前缀；剥完为空则删除该行
        var first = lines[0].Trim();
        var labelLength = MatchLeadingLabel(first);
        if (labelLength > 0)
        {
            first = first[labelLength..].Trim();
            if (first.Length == 0)
            {
                lines.RemoveAt(0);
            }
            else
            {
                lines[0] = first;
            }
        }

        if (lines.Count == 0)
        {
            return null;
        }

        // 首行标题：剥行内成对引号（模型常把标题单独包一层）并限长；正文行不截断
        lines[0] = StripPairedQuotes(lines[0].Trim());
        if (lines[0].Length > MaxSubjectLength)
        {
            lines[0] = lines[0][..MaxSubjectLength].TrimEnd() + "…";
        }

        var message = string.Join('\n', lines);

        // 总长度保护：优先在最后一个换行处截断，避免切坏半行
        if (message.Length > MaxMessageLength)
        {
            var budget = message[..MaxMessageLength];
            var lastBreak = budget.LastIndexOf('\n');
            if (lastBreak > MaxMessageLength / 2)
            {
                budget = budget[..lastBreak];
            }

            message = budget.TrimEnd() + "\n…(提交信息过长，已截断)";
        }

        return message;
    }

    /// <summary>剥掉模型常包裹输出的 Markdown 代码块围栏（<c>```text … ```</c>）。</summary>
    private static string StripCodeFence(string text)
    {
        var t = text.Trim();
        if (!t.StartsWith("```", StringComparison.Ordinal))
        {
            return t;
        }

        var firstNewline = t.IndexOf('\n');
        t = firstNewline >= 0 ? t[(firstNewline + 1)..] : string.Empty;

        if (t.EndsWith("```", StringComparison.Ordinal))
        {
            t = t[..^3];
        }

        return t.Trim();
    }

    /// <summary>
    /// 匹配模型误加的提交信息标签前缀（如“提交信息：”“Commit message:”），返回应跳过的字符数；不匹配返回 0。
    /// 标签后必须紧跟中英文冒号，避免误伤以这些词开头的正常标题。
    /// </summary>
    private static int MatchLeadingLabel(string line)
    {
        string[] labels = ["提交信息", "提交说明", "Commit message", "Commit Message", "commit message"];
        foreach (var label in labels)
        {
            if (!line.StartsWith(label, StringComparison.OrdinalIgnoreCase))
            {
                continue;
            }

            var rest = line[label.Length..].TrimStart();
            if (rest.Length > 0 && rest[0] is ':' or '：')
            {
                return label.Length + 1;
            }
        }

        return 0;
    }

    /// <summary>剥掉首尾成对的引号或反引号（模型常把整行包一层）。</summary>
    private static string StripPairedQuotes(string text)
    {
        while (text.Length >= 2 && text[0] == text[^1] && text[0] is '"' or '\'' or '`' or '“' or '「')
        {
            text = text[1..^1].Trim();
        }

        return text;
    }
}