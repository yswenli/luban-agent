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
/// 采用宿主一次性非流式调用（与 <see cref="LubanAgentWebHost.Services.Prd.PrdSplitService"/> 同口径）：不装配工具、
/// 不带会话历史，只把 diff 摘要交给模型。模型选择与客户端创建经请求作用域的
/// <see cref="IServiceProvider"/> 解析，避免跨用户复用；任一环节缺失（未配置模型/供应商）
/// 返回 <c>null</c>，由调用方转成 503 文案。
/// </remarks>
public sealed class GitCommitMessageGenerator
{
    /// <summary>生成调用整体超时。</summary>
    private static readonly TimeSpan GenerateTimeout = TimeSpan.FromSeconds(30);

    /// <summary>输出提交信息长度上限（字符）。</summary>
    private const int MaxMessageLength = 200;

    /// <summary>系统指令：只输出一行提交信息本身。</summary>
    private const string SystemInstruction =
        "你是 git 提交信息生成器。根据给出的 diff 生成一条中文 conventional commit 风格的一行式提交信息"
        + "（feat:/fix:/docs:/refactor:/test:/chore: 开头），只输出提交信息本身，不要解释、不要代码块、不要引号";

    private readonly IServiceProvider _services;

    /// <summary>
    /// 创建生成器。
    /// </summary>
    /// <param name="services">作用域容器（按需解析模型选择与供应商路由：两者都可能因未配置而不注册）。</param>
    public GitCommitMessageGenerator(IServiceProvider services)
    {
        _services = services ?? throw new ArgumentNullException(nameof(services));
    }

    /// <summary>
    /// 生成提交信息。
    /// </summary>
    /// <param name="diffSummary">diff 摘要（<c>--stat</c> + 明细，超长已由调用方截断）。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>提交信息与本次调用用量；模型未配置时返回 <c>null</c>。</returns>
    /// <exception cref="OperationCanceledException">超时（30s）或外部取消。</exception>
    public async Task<GitCommitMessageResult?> GenerateAsync(string diffSummary, CancellationToken ct)
    {
        var selection = _services.GetService(typeof(IAgentModelSelection)) as IAgentModelSelection;
        if (selection is null)
        {
            return null;
        }

        var model = await selection.ResolveQualifiedModelNameAsync(null, ct).ConfigureAwait(false);
        if (string.IsNullOrWhiteSpace(model))
        {
            return null;
        }

        var router = _services.GetService(typeof(IProviderRouter)) as IProviderRouter;
        if (router is null)
        {
            return null;
        }

        IChatClient client;
        try
        {
            client = router.CreateChatClient(model);
        }
        catch (InvalidOperationException)
        {
            return null;
        }

        using var timeout = CancellationTokenSource.CreateLinkedTokenSource(ct);
        timeout.CancelAfter(GenerateTimeout);

        ChatResponse? response;
        // 辅助调用显式标注用途，审计日志不按对话轮次（turn）计入
        using (TokenBudgetScope.Enter(null, null, AuxUsagePurposes.GitCommitMessage))
        {
            response = await client
                .GetResponseAsync(
                    [
                        new ChatMessage(ChatRole.System, SystemInstruction),
                        new ChatMessage(ChatRole.User, diffSummary ?? string.Empty)
                    ],
                    new ChatOptions
                    {
                        Reasoning = new ReasoningOptions { Effort = ReasoningEffort.None },
                        MaxOutputTokens = 2048
                    },
                    timeout.Token)
                .ConfigureAwait(false);
        }

        return new GitCommitMessageResult(Normalize(response?.Text), BuildUsage(response?.Usage, model));
    }

    /// <summary>
    /// 把供应商返回的用量明细归一化为提交信息调用用量；无用量或全为空时返回 null。
    /// </summary>
    private static GitCommitUsage? BuildUsage(UsageDetails? usage, string? qualifiedModel)
    {
        if (usage is null)
        {
            return null;
        }

        var input = ToInt(usage.InputTokenCount);
        var output = ToInt(usage.OutputTokenCount);
        var cached = ToInt(usage.CachedInputTokenCount);
        var reasoning = ToInt(usage.ReasoningTokenCount);
        var total = ToInt(usage.TotalTokenCount) ?? (input, output) switch
        {
            (null, null) => null,
            _ => (input ?? 0) + (output ?? 0)
        };

        if (total is null)
        {
            return null;
        }

        var (provider, modelName) = SplitQualifiedModel(qualifiedModel);
        return new GitCommitUsage(provider, modelName, total.Value, input, cached, reasoning, output);
    }

    /// <summary>供应商计数转为 int（超界钳制，非负）。</summary>
    private static int? ToInt(long? value)
        => value is null ? null : (int)Math.Clamp(value.Value, 0, int.MaxValue);

    /// <summary>拆分限定模型名 <c>provider:model</c>；无冒号时整体作为模型名。</summary>
    private static (string? Provider, string? ModelName) SplitQualifiedModel(string? qualified)
    {
        var text = qualified?.Trim();
        if (string.IsNullOrEmpty(text))
        {
            return (null, null);
        }

        var idx = text.IndexOf(':');
        return idx > 0 && idx < text.Length - 1
            ? (text[..idx], text[(idx + 1)..])
            : (null, text);
    }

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
