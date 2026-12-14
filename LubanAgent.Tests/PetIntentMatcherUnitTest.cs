/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：PetIntentMatcherUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/3
*描述：本地桌宠意图匹配器的判定逻辑单测（用假嵌入器，不加载 ONNX 模型）
*
*****************************************************************************/

using LubanAgentCore.PetSocial;

namespace LubanAgent.Tests;

/// <summary>
/// 覆盖 <see cref="PetIntentMatcher"/> 的阈值、歧义与负样本判定；
/// 真实嵌入模型的准确率靠线上样本标定，不在单测里加载 52 MB 模型包。
/// </summary>
[TestClass]
public class PetIntentMatcherUnitTest
{
    [TestMethod]
    public async Task MatchAsync_ReturnsIntent_WhenTopScoreAndMarginPass()
    {
        var matcher = CreateMatcher(DefaultMap);

        var match = await matcher.MatchAsync("给我唱首歌");

        Assert.IsTrue(match.Available);
        Assert.AreEqual("sing", match.Intent);
    }

    [TestMethod]
    public async Task MatchAsync_HandlesEnglishPhrases()
    {
        var matcher = CreateMatcher(DefaultMap);

        var match = await matcher.MatchAsync("sing a song");

        Assert.IsTrue(match.Available);
        Assert.AreEqual("sing", match.Intent);
    }

    [TestMethod]
    public async Task MatchAsync_ReturnsUnavailable_WhenEmbedderMissing()
    {
        var matcher = new PetIntentMatcher(null);

        var match = await matcher.MatchAsync("唱歌");

        Assert.IsFalse(match.Available);
        Assert.IsNull(match.Intent);
    }

    [TestMethod]
    public async Task MatchAsync_ReturnsUnavailable_WhenSeedIndexIsIncomplete()
    {
        // 嵌入器返回的向量数少于种子数：索引构建失败，应按「模型不可用」降级
        var matcher = new PetIntentMatcher(new OneVectorEmbeddingGenerator());

        var match = await matcher.MatchAsync("唱歌");

        Assert.IsFalse(match.Available);
        Assert.IsNull(match.Intent);
    }

    [TestMethod]
    public async Task MatchAsync_ReturnsNoIntent_ForEmptyText()
    {
        var matcher = CreateMatcher(DefaultMap);

        var match = await matcher.MatchAsync("   ");

        Assert.IsTrue(match.Available);
        Assert.IsNull(match.Intent);
    }

    [TestMethod]
    public async Task MatchAsync_ReturnsNoIntent_WhenTopTwoAreTooClose()
    {
        // 所有文本同向量：top1 与 top2 必然同分，应判为歧义
        var matcher = CreateMatcher(_ => [1f, 0f, 0f]);

        var match = await matcher.MatchAsync("随便说点什么");

        Assert.IsTrue(match.Available);
        Assert.IsNull(match.Intent);
    }

    [TestMethod]
    public async Task MatchAsync_ReturnsNoIntent_WhenNegativeSeedIsCloser()
    {
        var matcher = CreateMatcher(
            text => text.Contains("天气") || text.Contains("代码") ? [0f, 1f, 0f] : [0.2f, 0.98f, 0f],
            minScore: 0.1f,
            minMargin: 0f,
            negativeMargin: 0.05f);

        var match = await matcher.MatchAsync("今天天气怎么样");

        Assert.IsTrue(match.Available);
        Assert.IsNull(match.Intent);
    }

    [TestMethod]
    public async Task MatchAsync_ReturnsNewLocalIntents()
    {
        var matcher = CreateMatcher(ExtendedMap);
        var cases = new (string Text, string Intent)[]
        {
            ("退下", "exit"),
            ("滚", "exit"),
            ("躲起来", "hide"),
            ("别烦我", "hide"),
            ("回去", "exit"),
            ("回家", "exit"),
            ("出来", "show"),
            ("回来", "show"),
            ("停下", "stop"),
            ("别唱了", "stop"),
            ("安静", "mute"),
            ("别叫了", "mute"),
        };

        foreach (var (text, expected) in cases)
        {
            var match = await matcher.MatchAsync(text);
            Assert.IsTrue(match.Available, text);
            Assert.AreEqual(expected, match.Intent, $"{text} (score={match.Score:F3})");
        }
    }

    private static PetIntentMatcher CreateMatcher(
        Func<string, float[]> map,
        float minScore = 0.5f,
        float minMargin = 0.05f,
        float negativeMargin = 0.05f)
        => new(new FakeEmbeddingGenerator(map), minScore, minMargin, negativeMargin);

    /// <summary>种子与查询都按关键词映射到固定向量，用于验证判定顺序。</summary>
    private static float[] DefaultMap(string text)
    {
        // 停止/否定类说法归到第三维，避免与唱/跑共用向量；新增环境意图由 ExtendedMap 单独验证
        if (text.Contains('别') || text.Contains('停') || text.Contains("不要")
            || text.Contains("stop", StringComparison.OrdinalIgnoreCase)
            || text.Contains("don't", StringComparison.OrdinalIgnoreCase))
            return [0f, 0f, 1f];
        if (text.Contains('唱') || text.Contains("sing", StringComparison.OrdinalIgnoreCase))
            return [1f, 0f, 0f];
        if (text.Contains('跑') || text.Contains("run", StringComparison.OrdinalIgnoreCase))
            return [0f, 1f, 0f];
        if (text.Contains("天气") || text.Contains("代码"))
            return [0f, 0f, 1f];
        return [0.9f, 0.1f, 0f];
    }

    /// <summary>新增环境类意图各占一维，避免与已有动作共用向量。</summary>
    private static float[] ExtendedMap(string text)
    {
        // 负样本优先：含「关闭」但不是宠物指令的普通说法不能被当成 exit 种子
        if (text.Contains("关闭窗口") || text.Contains("关闭页面")
            || text.Contains("关闭标签页") || text.Contains("关闭浏览器"))
            return [0.9f, 0.1f, 0f, 0f, 0f];
        if (text.Contains("退") || text.Contains("滚") || text.Contains("关闭")
            || text.Contains("走开") || text.Contains("一边去") || text.Contains("消失")
            || text.Contains("回去") || text.Contains("回家")
            || text.Contains("exit", StringComparison.OrdinalIgnoreCase)
            || text.Contains("quit", StringComparison.OrdinalIgnoreCase)
            || text.Contains("leave", StringComparison.OrdinalIgnoreCase)
            || text.Contains("get out", StringComparison.OrdinalIgnoreCase)
            || text.Contains("go away", StringComparison.OrdinalIgnoreCase))
            return [1f, 0f, 0f, 0f, 0f];
        if (text.Contains("别出来") || text.Contains("不要出来") || text.Contains("别现身")
            || text.Contains("don't come out", StringComparison.OrdinalIgnoreCase))
            return [0f, 1f, 0f, 0f, 0f];
        if (text.Contains("躲起来") || text.Contains("藏") || text.Contains("烦")
            || text.Contains("hidden", StringComparison.OrdinalIgnoreCase)
            || text.Contains("hide", StringComparison.OrdinalIgnoreCase))
            return [0f, 1f, 0f, 0f, 0f];
        if (text.Contains("出来") || text.Contains("回来") || text.Contains("别躲") || text.Contains("现身")
            || text.Contains("come out", StringComparison.OrdinalIgnoreCase)
            || text.Contains("come back", StringComparison.OrdinalIgnoreCase)
            || text.Contains("show", StringComparison.OrdinalIgnoreCase))
            return [0f, 0f, 1f, 0f, 0f];
        if (text.Contains("停") || text.Contains("站住") || text.Contains("别跑")
            || text.Contains("别唱") || text.Contains("别跳") || text.Contains("别动")
            || text.Contains("stop", StringComparison.OrdinalIgnoreCase)
            || text.Contains("stay", StringComparison.OrdinalIgnoreCase)
            || text.Contains("don't sing", StringComparison.OrdinalIgnoreCase))
            return [0f, 0f, 0f, 1f, 0f];
        if (text.Contains("安静") || text.Contains("别叫") || text.Contains("闭嘴")
            || text.Contains("别吵") || text.Contains("小声")
            || text.Contains("quiet", StringComparison.OrdinalIgnoreCase)
            || text.Contains("mute", StringComparison.OrdinalIgnoreCase)
            || text.Contains("shut up", StringComparison.OrdinalIgnoreCase)
            || text.Contains("don't bark", StringComparison.OrdinalIgnoreCase))
            return [0f, 0f, 0f, 0f, 1f];
        return [0.9f, 0.1f, 0f, 0f, 0f];
    }

    private sealed class FakeEmbeddingGenerator(Func<string, float[]> map)
        : IEmbeddingGenerator<string, Embedding<float>>
    {
        public Task<GeneratedEmbeddings<Embedding<float>>> GenerateAsync(
            IEnumerable<string> values,
            EmbeddingGenerationOptions? options = null,
            CancellationToken cancellationToken = default)
        {
            var list = values.Select(value => new Embedding<float>(map(value))).ToList();
            return Task.FromResult(new GeneratedEmbeddings<Embedding<float>>(list));
        }

        public object? GetService(Type serviceType, object? serviceKey = null) => null;

        public void Dispose()
        {
        }
    }

    /// <summary>无论输入多少条都只返回一条向量，用于模拟索引构建不完整。</summary>
    private sealed class OneVectorEmbeddingGenerator : IEmbeddingGenerator<string, Embedding<float>>
    {
        public Task<GeneratedEmbeddings<Embedding<float>>> GenerateAsync(
            IEnumerable<string> values,
            EmbeddingGenerationOptions? options = null,
            CancellationToken cancellationToken = default)
            => Task.FromResult(new GeneratedEmbeddings<Embedding<float>>(
                [new Embedding<float>(new float[] { 1f, 0f, 0f })]));

        public object? GetService(Type serviceType, object? serviceKey = null) => null;

        public void Dispose()
        {
        }
    }
}
