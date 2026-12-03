/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgent.Tests
*文件名： PetIntentMatcherUnitTest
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

    private static PetIntentMatcher CreateMatcher(
        Func<string, float[]> map,
        float minScore = 0.5f,
        float minMargin = 0.05f,
        float negativeMargin = 0.05f)
        => new(new FakeEmbeddingGenerator(map), minScore, minMargin, negativeMargin);

    /// <summary>种子与查询都按关键词映射到固定向量，用于验证判定顺序。</summary>
    private static float[] DefaultMap(string text)
    {
        // 停止类说法先归到负样本方向，避免与正向动作共用同一个向量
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
