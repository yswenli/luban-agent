/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.PetSocial
*文件名：PetIntentMatcher
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：本地桌宠意图匹配器——把宠物名之后的短文本映射到桌宠意图，
*
*       不调用大模型，复用检索用的本地嵌入模型做最近邻匹配。
*
*****************************************************************************/

namespace LubanAgentCore.PetSocial;

/// <summary>
/// 本地桌宠意图匹配结果。
/// </summary>
/// <param name="Available">本地模型是否可用；false 时调用方应按普通消息继续处理。</param>
/// <param name="Intent">命中的意图；未命中为 null。</param>
/// <param name="Score">最高相似度，仅用于诊断。</param>
public sealed record PetIntentMatch(bool Available, string? Intent, float Score);

/// <summary>
/// 本地桌宠意图匹配器。
/// </summary>
/// <remarks>
/// <para>
/// 只处理「宠物名之后」的文本：名字门禁由前端完成，这里不重复判断。
/// 用嵌入模型给每个意图的种子说法算向量，查询时取最大余弦相似度；
/// 同时与一组非指令负样本比较，避免任何句子都被硬套成某个动作。
/// </para>
/// <para>
/// 意图集合比后端 PetReact 的 13 个多 <c>run/walk/bark/sing/dance</c>：
/// 这五个只由输入框本地指令驱动，不参与工具参数校验。
/// </para>
/// </remarks>
public sealed class PetIntentMatcher
{
    /// <summary>默认最低相似度；低于此值视为没听懂。</summary>
    public const float DefaultMinScore = 0.68f;

    /// <summary>默认最高与次高意图的最小分差；分差太小视为歧义。</summary>
    public const float DefaultMinMargin = 0.05f;

    /// <summary>默认意图与负样本的最小分差；负样本更接近时视为普通聊天。</summary>
    public const float DefaultNegativeMargin = 0.05f;

    /// <summary>意图种子说法。中英各准备一组，覆盖常见别名与语气词。</summary>
    private static readonly IReadOnlyDictionary<string, string[]> Seeds = new Dictionary<string, string[]>(StringComparer.Ordinal)
    {
        ["wake"] =
        [
            "醒醒", "起床", "醒来", "别睡了", "起床啦",
            "wake up", "get up", "wake",
        ],
        ["come"] =
        [
            "过来", "来", "来我这里", "过来一下", "靠近我", "到我身边来",
            "come here", "come to me", "come",
        ],
        ["sit"] =
        [
            "坐下", "坐好", "坐", "坐下吧", "乖乖坐好",
            "sit down", "sit",
        ],
        ["pet"] =
        [
            "摸摸", "摸头", "抱抱", "摸一下", "摸摸头", "抚摸",
            "pet", "pat", "hug",
        ],
        ["feed"] =
        [
            "吃饭", "吃东西", "喂食", "饿了", "吃点东西", "喂我",
            "feed", "eat", "food",
        ],
        ["bath"] =
        [
            "洗澡", "洗洗", "洗一下", "去洗澡", "洗个澡",
            "bath", "wash",
        ],
        ["praise"] =
        [
            "表扬", "好棒", "乖", "真棒", "好孩子", "做得好",
            "praise", "good boy", "good girl", "well done",
        ],
        ["apologize"] =
        [
            "道歉", "对不起", "抱歉", "我错了",
            "apologize", "sorry",
        ],
        ["play"] =
        [
            "玩", "玩球", "踢球", "球", "一起玩", "陪我玩",
            "play", "play ball",
        ],
        ["comfort"] =
        [
            "安慰", "别哭", "没事", "别难过", "不哭", "我在呢",
            "comfort", "don't cry", "it's okay",
        ],
        ["sleep"] =
        [
            "睡觉", "睡吧", "晚安", "去睡", "该睡了",
            "sleep", "good night", "go to sleep",
        ],
        ["hello"] =
        [
            "打招呼", "你好", "哈喽", "早安", "早上好",
            "hello", "hi", "good morning",
        ],
        ["name_me"] =
        [
            "你叫什么", "没名字", "给你起名", "起个名字", "你有名字吗",
            "what's your name", "name",
        ],
        ["run"] =
        [
            "跑起来", "跑一圈", "跑跑", "快跑", "跑",
            "run", "run around",
        ],
        ["walk"] =
        [
            "走起来", "走走", "散步", "走", "溜达",
            "walk", "take a walk",
        ],
        ["bark"] =
        [
            "叫一声", "叫一下", "叫叫", "汪汪", "喵喵", "叫",
            "bark", "meow",
        ],
        ["sing"] =
        [
            "唱歌", "唱首歌", "唱一个", "唱", "唱吧", "来一首",
            "sing", "sing a song",
        ],
        ["dance"] =
        [
            "跳舞", "跳个舞", "跳支舞", "跳一下", "跳",
            "dance",
        ],
        ["exit"] =
        [
            "退下", "滚", "滚开", "退出", "关闭", "消失", "走开", "一边去", "回去", "回家",
            "exit", "quit", "leave", "get out", "go away",
        ],
        ["hide"] =
        [
            "躲起来", "藏起来", "别烦我", "别烦", "烦", "烦死了", "别搞来搞去",
            "别出来", "不要出来", "别现身", "躲一下", "藏一下",
            "hide", "go hide", "stay hidden", "don't come out",
        ],
        ["show"] =
        [
            "出来", "回来", "别躲了", "现身",
            "come out", "come back", "show",
        ],
        ["stop"] =
        [
            "停下", "停下来", "别跑了", "不要跑", "别走了", "不要走", "站住", "别动了", "别唱了", "别跳了", "停",
            "stop", "stop running", "stay", "don't go", "don't sing",
        ],
        ["mute"] =
        [
            "安静", "别叫了", "闭嘴", "别吵", "小声点",
            "quiet", "be quiet", "shut up", "mute", "don't bark",
        ],
    };

    /// <summary>非指令负样本：宠物名之后是很普通的聊天时，不应该被套成动作。</summary>
    private static readonly string[] NegativeSeeds =
    [
        "今天天气怎么样", "帮我写代码", "这个 bug 怎么修", "帮我分析一下日志", "现在几点了",
        "打开设置", "总结一下这段文字", "关闭窗口", "关闭页面", "关闭标签页", "关闭浏览器",
        "what is the weather today", "help me write code", "how do I fix this bug", "open settings",
        "close window", "close tab", "close browser",
    ];

    private readonly IEmbeddingGenerator<string, Embedding<float>>? _embedder;
    private readonly float _minScore;
    private readonly float _minMargin;
    private readonly float _negativeMargin;
    private readonly Lazy<Task<SeedIndex?>> _index;

    /// <summary>
    /// 创建匹配器。
    /// </summary>
    /// <param name="embedder">本地嵌入生成器；为 null 时匹配器始终返回「不可用」。</param>
    /// <param name="minScore">最低相似度。</param>
    /// <param name="minMargin">最高与次高意图的最小分差。</param>
    /// <param name="negativeMargin">意图与负样本的最小分差。</param>
    public PetIntentMatcher(
        IEmbeddingGenerator<string, Embedding<float>>? embedder,
        float minScore = DefaultMinScore,
        float minMargin = DefaultMinMargin,
        float negativeMargin = DefaultNegativeMargin)
    {
        _embedder = embedder;
        _minScore = minScore;
        _minMargin = minMargin;
        _negativeMargin = negativeMargin;
        _index = new Lazy<Task<SeedIndex?>>(BuildIndexAsync, LazyThreadSafetyMode.ExecutionAndPublication);
    }

    /// <summary>
    /// 后台预热种子向量。
    /// </summary>
    /// <remarks>
    /// 嵌入生成器的实现是同步推理，直接调用会阻塞启动线程；
    /// 这里放到线程池，第一条指令不必再等种子全部向量化。
    /// </remarks>
    public Task WarmupAsync() => _embedder is null ? Task.CompletedTask : Task.Run(() => _index.Value);

    /// <summary>
    /// 匹配文本对应的桌宠意图。
    /// </summary>
    /// <param name="text">宠物名之后的文本。</param>
    /// <param name="cancellationToken">取消令牌。</param>
    /// <returns>匹配结果；模型不可用时 <see cref="PetIntentMatch.Available"/> 为 false。</returns>
    public async Task<PetIntentMatch> MatchAsync(string text, CancellationToken cancellationToken = default)
    {
        if (_embedder is null)
        {
            return new PetIntentMatch(false, null, 0);
        }

        if (string.IsNullOrWhiteSpace(text))
        {
            return new PetIntentMatch(true, null, 0);
        }

        var index = await _index.Value.ConfigureAwait(false);
        if (index is null)
        {
            return new PetIntentMatch(false, null, 0);
        }

        var embeddings = await _embedder
            .GenerateAsync([text.Trim()], cancellationToken: cancellationToken)
            .ConfigureAwait(false);
        if (embeddings.Count == 0)
        {
            return new PetIntentMatch(true, null, 0);
        }

        var query = embeddings[0].Vector.ToArray();
        var bestByIntent = new Dictionary<string, float>(StringComparer.Ordinal);
        foreach (var seed in index.Seeds)
        {
            var score = Dot(query, seed.Vector);
            if (!bestByIntent.TryGetValue(seed.Intent, out var best) || score > best)
            {
                bestByIntent[seed.Intent] = score;
            }
        }

        var ranked = bestByIntent
            .OrderByDescending(static pair => pair.Value)
            .ToArray();
        var top = ranked[0];
        var second = ranked.Length > 1 ? ranked[1].Value : float.MinValue;
        var negative = index.Negatives.Count == 0
            ? float.MinValue
            : index.Negatives.Max(vector => Dot(query, vector));

        if (top.Value < _minScore
            || top.Value - second < _minMargin
            || top.Value - negative < _negativeMargin)
        {
            return new PetIntentMatch(true, null, top.Value);
        }

        return new PetIntentMatch(true, top.Key, top.Value);
    }

    private async Task<SeedIndex?> BuildIndexAsync()
    {
        if (_embedder is null)
        {
            return null;
        }

        try
        {
            var seeds = new List<(string Intent, string Text)>();
            foreach (var pair in Seeds)
            {
                foreach (var text in pair.Value)
                {
                    seeds.Add((pair.Key, text));
                }
            }

            var texts = new List<string>(seeds.Count + NegativeSeeds.Length);
            texts.AddRange(seeds.Select(static seed => seed.Text));
            texts.AddRange(NegativeSeeds);

            var embeddings = await _embedder.GenerateAsync(texts).ConfigureAwait(false);
            if (embeddings.Count != texts.Count)
            {
                return null;
            }

            var vectors = new List<SeedVector>(seeds.Count);
            for (var i = 0; i < seeds.Count; i++)
            {
                vectors.Add(new SeedVector(seeds[i].Intent, embeddings[i].Vector.ToArray()));
            }

            var negatives = new List<float[]>(NegativeSeeds.Length);
            for (var i = seeds.Count; i < texts.Count; i++)
            {
                negatives.Add(embeddings[i].Vector.ToArray());
            }

            return new SeedIndex(vectors, negatives);
        }
        catch (Exception ex)
        {
            Logger.Error("桌宠意图匹配器初始化失败", ex);
            return null;
        }
    }

    private static float Dot(ReadOnlySpan<float> left, ReadOnlySpan<float> right)
    {
        var length = Math.Min(left.Length, right.Length);
        var sum = 0f;
        for (var i = 0; i < length; i++)
        {
            sum += left[i] * right[i];
        }

        return sum;
    }

    private sealed record SeedVector(string Intent, float[] Vector);

    private sealed record SeedIndex(IReadOnlyList<SeedVector> Seeds, IReadOnlyList<float[]> Negatives);
}
