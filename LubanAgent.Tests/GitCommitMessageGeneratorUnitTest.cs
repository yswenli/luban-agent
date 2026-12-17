/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：GitCommitMessageGeneratorUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/17
*描述：提交信息生成器测试（输出归一化 + 用量提取）
*
*****************************************************************************/

using LubanAgentWebHost.Services.Git;

namespace LubanAgent.Tests;

/// <summary>
/// GitCommitMessageGenerator 用量提取与配置缺失分支测试；用桩服务与假模型客户端，不连模型。
/// </summary>
[TestClass]
public class GitCommitMessageGeneratorUnitTest
{
    /// <summary>
    /// 模型返回用量时，结果应带出归一化文本与拆分后的供应商/模型及各项 Token。
    /// </summary>
    [TestMethod]
    public async Task GenerateAsync_ReturnsMessageAndUsage()
    {
        var response = new ChatResponse(new ChatMessage(ChatRole.Assistant, "\"feat: 测试\"\n解释"))
        {
            Usage = new UsageDetails
            {
                InputTokenCount = 100,
                OutputTokenCount = 20,
                CachedInputTokenCount = 60,
                ReasoningTokenCount = 5
            }
        };
        var services = new StubServices("deepseek:deepseek-chat", new StubChatClient(response));

        var result = await new GitCommitMessageGenerator(services).GenerateAsync("diff", CancellationToken.None);

        Assert.IsNotNull(result);
        Assert.AreEqual("feat: 测试", result.Message);
        Assert.IsNotNull(result.Usage);
        Assert.AreEqual("deepseek", result.Usage.Provider);
        Assert.AreEqual("deepseek-chat", result.Usage.ModelName);
        Assert.AreEqual(120, result.Usage.TotalTokens);
        Assert.AreEqual(100, result.Usage.InputTokens);
        Assert.AreEqual(60, result.Usage.CachedInputTokens);
        Assert.AreEqual(5, result.Usage.ReasoningTokens);
        Assert.AreEqual(20, result.Usage.OutputTokens);
    }

    /// <summary>
    /// 供应商未返回用量时仍应返回文本，用量为 null；无冒号限定名按整串作模型名。
    /// </summary>
    [TestMethod]
    public async Task GenerateAsync_NoUsage_ReturnsMessageWithoutUsage()
    {
        var response = new ChatResponse(new ChatMessage(ChatRole.Assistant, "fix: 修复"));
        var services = new StubServices("gpt-5", new StubChatClient(response));

        var result = await new GitCommitMessageGenerator(services).GenerateAsync("diff", CancellationToken.None);

        Assert.IsNotNull(result);
        Assert.AreEqual("fix: 修复", result.Message);
        Assert.IsNull(result.Usage);
    }

    /// <summary>
    /// 总量缺失时用输入 + 输出兜底，并保留未拆分的限定名。
    /// </summary>
    [TestMethod]
    public async Task GenerateAsync_MissingTotal_FallsBackToInputPlusOutput()
    {
        var response = new ChatResponse(new ChatMessage(ChatRole.Assistant, "docs: 文档"))
        {
            Usage = new UsageDetails { InputTokenCount = 30, OutputTokenCount = 10 }
        };
        var services = new StubServices("gpt-5", new StubChatClient(response));

        var result = await new GitCommitMessageGenerator(services).GenerateAsync("diff", CancellationToken.None);

        Assert.IsNotNull(result?.Usage);
        Assert.AreEqual(40, result.Usage.TotalTokens);
        Assert.IsNull(result.Usage.Provider);
        Assert.AreEqual("gpt-5", result.Usage.ModelName);
    }

    /// <summary>
    /// 模型选择未注册时应返回 null（调用方转 503），不得抛异常。
    /// </summary>
    [TestMethod]
    public async Task GenerateAsync_NoModelSelection_ReturnsNull()
    {
        var services = new StubServices(null, new StubChatClient(new ChatResponse(new ChatMessage(ChatRole.Assistant, "x"))));

        var result = await new GitCommitMessageGenerator(services).GenerateAsync("diff", CancellationToken.None);

        Assert.IsNull(result);
    }

    /// <summary>按服务类型返回模型选择与路由桩。</summary>
    private sealed class StubServices : IServiceProvider
    {
        private readonly object? _selection;
        private readonly object? _router;

        public StubServices(string? qualifiedModel, IChatClient client)
        {
            if (qualifiedModel is null)
            {
                return;
            }

            _selection = new StubSelection(qualifiedModel);
            _router = new StubRouter(client);
        }

        public object? GetService(Type serviceType)
        {
            if (serviceType == typeof(IAgentModelSelection)) return _selection;
            if (serviceType == typeof(IProviderRouter)) return _router;
            return null;
        }
    }

    /// <summary>固定返回限定模型名的模型选择桩。</summary>
    private sealed class StubSelection(string qualifiedModel) : IAgentModelSelection
    {
        public string? ProviderId => null;

        public string? ModelId => null;

        public string QualifiedModelName => qualifiedModel;
    }

    /// <summary>始终返回同一个假客户端的路由桩。</summary>
    private sealed class StubRouter(IChatClient client) : IProviderRouter
    {
        public IChatClient CreateChatClient(string? providerModel = null) => client;

        public IReadOnlyList<ProviderInfo> GetAvailableProviders() => [];
    }

    /// <summary>固定返回给定响应的假聊天客户端。</summary>
    private sealed class StubChatClient(ChatResponse response) : IChatClient
    {
        public Task<ChatResponse> GetResponseAsync(
            IEnumerable<ChatMessage> messages,
            ChatOptions? options = null,
            CancellationToken cancellationToken = default)
            => Task.FromResult(response);

        public IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(
            IEnumerable<ChatMessage> messages,
            ChatOptions? options = null,
            CancellationToken cancellationToken = default)
            => throw new NotSupportedException();

        public object? GetService(Type serviceType, object? serviceKey = null) => null;

        public void Dispose() { }
    }
}
