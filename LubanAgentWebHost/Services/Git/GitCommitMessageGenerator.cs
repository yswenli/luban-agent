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
/// 依据 diff 摘要生成一条中文 conventional commit 一行式提交信息。
/// </summary>
/// <remarks>
/// 走统一辅助模型执行器 <see cref="IAuxChatInvoker"/>：不装配工具、不带会话历史，只把 diff 摘要交给模型；
/// 模型解析/超时/用量落库由执行器统一处理。任一环节缺失返回 <c>null</c>，由调用方转成 503/502。
/// </remarks>
public sealed class GitCommitMessageGenerator
{
    /// <summary>输出提交信息长度上限（字符）。</summary>
    private const int MaxMessageLength = 200;

    /// <summary>系统指令：只输出一行提交信息本身。</summary>
    private const string SystemInstruction =
        "你是 git 提交信息生成器。根据给出的 diff 生成一条中文 conventional commit 风格的一行式提交信息"
        + "（feat:/fix:/docs:/refactor:/test:/chore: 开头），只输出提交信息本身，不要解释、不要代码块、不要引号";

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
            Attribution = _attribution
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
    /// 输出归一化：剥成对引号/反引号 → 取第一行非空内容 → 截断到 <see cref="MaxMessageLength"/>。
    /// </summary>
    private static string? Normalize(string? text)
    {
        if (string.IsNullOrWhiteSpace(text))
        {
            return null;
        }

        foreach (var rawLine in text.Split('\n'))
        {
            var line = StripPairedQuotes(rawLine.Trim());
            if (line.Length == 0)
            {
                continue;
            }

            return line.Length <= MaxMessageLength ? line : line[..MaxMessageLength];
        }

        return null;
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