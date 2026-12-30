/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：McpRegistryClientTests
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：官方 MCP Registry 检索客户端的出站、缓存与异常口径
*
*****************************************************************************/

namespace LubanAgent.Tests;

using System.Net;
using System.Text;
using LubanAgentWebHost.Services.Market;

/// <summary>
/// <see cref="McpRegistryClient"/> 的请求构造、缓存与失败归一。
/// </summary>
[TestClass]
public class McpRegistryClientTests
{
    /// <summary>
    /// 请求地址必须带 version=latest 与归一后的 limit，检索词与游标都要编码。
    /// </summary>
    [TestMethod]
    public async Task 请求带最新版本与分页游标()
    {
        var handler = new StubHandler(_ => Json("""{"servers":[],"metadata":{}}"""));

        var page = await new McpRegistryClient(handler).SearchAsync("file system", 30, "abc");

        var url = handler.Calls[0];
        StringAssert.Contains(url, "version=latest");
        StringAssert.Contains(url, "limit=30");
        StringAssert.Contains(url, "cursor=abc");
        StringAssert.Contains(url, "search=file%20system");
        Assert.AreEqual(0, page.Items.Count);
        Assert.IsNull(page.NextCursor);
    }

    /// <summary>
    /// 上游回了 HTML（Cloudflare 或网关错误页）时必须按不可用处理，不能当空列表。
    /// </summary>
    [TestMethod]
    public async Task 上游返回HTML时按不可用处理()
    {
        var handler = new StubHandler(_ => new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new StringContent("<html>502</html>", Encoding.UTF8, "text/html")
        });

        var client = new McpRegistryClient(handler);

        await Assert.ThrowsExactlyAsync<McpMarketUnavailableException>(
            () => client.SearchAsync("html-probe", 10, null));
    }

    /// <summary>
    /// 同一检索词 / 页 / 游标重复请求走缓存，不打第二次上游。
    /// </summary>
    [TestMethod]
    public async Task 相同参数第二次命中缓存()
    {
        var handler = new StubHandler(_ => Json("""{"servers":[],"metadata":{}}"""));
        var client = new McpRegistryClient(handler);

        await client.SearchAsync("cache-probe", 30, null);
        await client.SearchAsync("cache-probe", 30, null);

        Assert.AreEqual(1, handler.Calls.Count, "10 分钟内的同一请求不应重复出站");
    }

    /// <summary>
    /// 上游非 2xx 时按不可用处理。
    /// </summary>
    [TestMethod]
    public async Task 上游非成功状态码时按不可用处理()
    {
        var handler = new StubHandler(_ => new HttpResponseMessage(HttpStatusCode.ServiceUnavailable));

        var client = new McpRegistryClient(handler);

        await Assert.ThrowsExactlyAsync<McpMarketUnavailableException>(
            () => client.SearchAsync("status-probe", 10, null));
    }

    /// <summary>
    /// 没填检索词时不带 search 参数（浏览全量列表）。
    /// </summary>
    [TestMethod]
    public async Task 空检索词不带search参数()
    {
        var handler = new StubHandler(_ => Json("""{"servers":[],"metadata":{}}"""));

        await new McpRegistryClient(handler).SearchAsync(null, 7, null);

        Assert.IsFalse(handler.Calls[0].Contains("search=", StringComparison.Ordinal), handler.Calls[0]);
    }

    /// <summary>
    /// limit 归一：超过 50 截到 50，小于 1 回落 30。
    /// </summary>
    [TestMethod]
    public async Task limit超出范围时归一()
    {
        var handler = new StubHandler(_ => Json("""{"servers":[],"metadata":{}}"""));
        var client = new McpRegistryClient(handler);

        await client.SearchAsync("limit-high", 500, null);
        await client.SearchAsync("limit-low", 0, null);

        StringAssert.Contains(handler.Calls[0], "limit=50");
        StringAssert.Contains(handler.Calls[1], "limit=30");
    }

    /// <summary>
    /// 正常响应按页映射，nextCursor 透传。
    /// </summary>
    [TestMethod]
    public async Task 正常响应映射成一页()
    {
        const string body = """
        {"servers":[{"server":{"name":"io.github.foo/bar","version":"1.0.0",
        "packages":[{"registryType":"npm","identifier":"bar-mcp"}]},
        "_meta":{"io.modelcontextprotocol.registry/official":{"isLatest":true}}}],
        "metadata":{"nextCursor":"next-1"}}
        """;
        var handler = new StubHandler(_ => Json(body));

        var page = await new McpRegistryClient(handler).SearchAsync("page-probe", 30, null);

        Assert.AreEqual(1, page.Items.Count);
        Assert.AreEqual("npx", page.Items[0].Command);
        Assert.AreEqual("next-1", page.NextCursor);
    }

    private static HttpResponseMessage Json(string body)
        => new(HttpStatusCode.OK) { Content = new StringContent(body, Encoding.UTF8, "application/json") };

    /// <summary>
    /// 桩处理器：记录请求地址，按调用方给的规则返回。
    /// </summary>
    private sealed class StubHandler(Func<HttpRequestMessage, HttpResponseMessage> respond) : HttpMessageHandler
    {
        /// <summary>已发生的请求地址（用 AbsoluteUri，避免 Uri.ToString() 把 %20 还原成空格）。</summary>
        public List<string> Calls { get; } = [];

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            Calls.Add(request.RequestUri!.AbsoluteUri);
            return Task.FromResult(respond(request));
        }
    }
}
