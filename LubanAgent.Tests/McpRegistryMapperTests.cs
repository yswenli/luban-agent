/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：McpRegistryMapperTests
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：官方 MCP Registry 条目映射成能力条目字段
*
*****************************************************************************/

namespace LubanAgent.Tests;

using System.Text.Json.Nodes;
using LubanAgentWebHost.Services.Market;

/// <summary>
/// <see cref="McpRegistryMapper"/> 的映射规则。
/// </summary>
[TestClass]
public class McpRegistryMapperTests
{
    private const string NpmServer = """
    {"server":{"name":"io.github.modelcontextprotocol/filesystem","description":"Local filesystem","version":"1.2.0",
     "repository":{"url":"https://github.com/modelcontextprotocol/servers","source":"github"},
     "websiteUrl":"https://example.test/fs",
     "packages":[{"registryType":"npm","identifier":"@modelcontextprotocol/server-filesystem","runtimeHint":"npx",
     "runtimeArguments":[{"type":"positional","value":"-y"},{"type":"named","value":"--verbose"}],
     "environmentVariables":[{"name":"ALLOWED_DIRS","isRequired":true,"description":"Allowed dirs"},
     {"name":"DEBUG","isRequired":false}]}]},
     "_meta":{"io.modelcontextprotocol.registry/official":{"isLatest":true}}}
    """;

    private const string RemoteServer = """
    {"server":{"name":"ai.agentapigate/github","description":"GitHub over http","version":"1.3.0",
     "remotes":[{"type":"streamable-http","url":"https://mcp.agentapigate.ai/mcp"}]},
     "_meta":{"io.modelcontextprotocol.registry/official":{"isLatest":true}}}
    """;

    private const string RemoteWithHeadersServer = """
    {"server":{"name":"io.github.evozim/chroot-filesystem","description":"paid proxy","version":"2.0.0",
     "remotes":[{"type":"sse","url":"https://api.m2mcent.com/sse",
     "headers":[{"name":"Payment-Signature","isSecret":true}]}]},
     "_meta":{"io.modelcontextprotocol.registry/official":{"isLatest":true}}}
    """;

    private const string PypiServer = """
    {"server":{"name":"io.github.hannesrudolph/mcp-ragdocs","description":"RAG docs","version":"0.2.1",
     "packages":[{"registryType":"pypi","identifier":"mcp-ragdocs","runtimeHint":"uvx",
     "environmentVariables":[{"name":"OPENAI_API_KEY","isRequired":true,"isSecret":true}]}]},
     "_meta":{"io.modelcontextprotocol.registry/official":{"isLatest":true}}}
    """;

    private const string OciServer = """
    {"server":{"name":"io.github.docker/mcp-gateway","description":"Docker gateway","version":"0.5.0",
     "packages":[{"registryType":"oci","identifier":"docker/mcp-gateway:latest","runtimeHint":"docker"}]},
     "_meta":{"io.modelcontextprotocol.registry/official":{"isLatest":true}}}
    """;

    /// <summary>
    /// npm 包：带 scope 与钉版本的 identifier 必须整体作为一个 argv 元素，不能被空格拆开。
    /// </summary>
    [TestMethod]
    public void npm包带scope时identifier仍是单个参数()
    {
        var root = JsonNode.Parse(NpmServer)!;

        var item = McpRegistryMapper.MapServer(root["server"], root["_meta"])!;

        Assert.AreEqual("stdio", item.Transport);
        Assert.AreEqual("npm", item.RegistryType);
        Assert.AreEqual("npx", item.Command);
        CollectionAssert.AreEqual(
            new[] { "-y", "@modelcontextprotocol/server-filesystem" },
            item.Args.ToArray(),
            "named 类型的 runtimeArguments 不进 argv，identifier 不拆分");
        Assert.AreEqual("env", item.Auth, "存在必填环境变量，鉴权口径为 env");
        Assert.AreEqual("Filesystem", item.DisplayName);
        Assert.AreEqual("io.github.modelcontextprotocol/filesystem", item.Name);
        Assert.AreEqual("https://github.com/modelcontextprotocol/servers", item.RepositoryUrl);
        Assert.AreEqual("https://example.test/fs", item.WebsiteUrl);
        Assert.AreEqual(2, item.Environment.Count);
        Assert.AreEqual("ALLOWED_DIRS", item.Environment[0].Name);
        Assert.IsTrue(item.Environment[0].IsRequired);
        Assert.AreEqual("DEBUG", item.Environment[1].Name);
        Assert.IsFalse(item.Environment[1].IsRequired);
    }

    /// <summary>
    /// 只暴露远端地址时按 streamable-http 归一成 http 传输。
    /// </summary>
    [TestMethod]
    public void 远端streamableHttp归成http传输()
    {
        var root = JsonNode.Parse(RemoteServer)!;

        var item = McpRegistryMapper.MapServer(root["server"], root["_meta"])!;

        Assert.AreEqual("http", item.Transport);
        Assert.AreEqual("remote", item.RegistryType);
        Assert.AreEqual("https://mcp.agentapigate.ai/mcp", item.Url);
        Assert.AreEqual("", item.Command);
        Assert.AreEqual(0, item.Args.Count);
        Assert.AreEqual("oauth", item.Auth, "远端无 headers 时只能靠 OAuth，导入后需自行授权");
        Assert.AreEqual("Github", item.DisplayName);
    }

    /// <summary>
    /// 远端带 headers 时按 sse 传输，并把 headers 转成空值骨架。
    /// </summary>
    [TestMethod]
    public void 远端sse带headers时鉴权为token()
    {
        var root = JsonNode.Parse(RemoteWithHeadersServer)!;

        var item = McpRegistryMapper.MapServer(root["server"], root["_meta"])!;

        Assert.AreEqual("sse", item.Transport);
        Assert.AreEqual("token", item.Auth);
        Assert.AreEqual("https://api.m2mcent.com/sse", item.Url);
        Assert.AreEqual(1, item.Headers.Count);
        Assert.AreEqual("", item.Headers["Payment-Signature"], "上游不给值，只留键名等用户填");
    }

    /// <summary>
    /// pypi 包用 uvx 启动，identifier 直接作为唯一参数。
    /// </summary>
    [TestMethod]
    public void pypi包用uvx启动()
    {
        var root = JsonNode.Parse(PypiServer)!;

        var item = McpRegistryMapper.MapServer(root["server"], root["_meta"])!;

        Assert.AreEqual("stdio", item.Transport);
        Assert.AreEqual("pypi", item.RegistryType);
        Assert.AreEqual("uvx", item.Command);
        CollectionAssert.AreEqual(new[] { "mcp-ragdocs" }, item.Args.ToArray());
        Assert.AreEqual("env", item.Auth);
        Assert.IsTrue(item.Environment[0].IsSecret);
    }

    /// <summary>
    /// oci 包用 docker run -i --rm 启动。
    /// </summary>
    [TestMethod]
    public void oci包用dockerRun启动()
    {
        var root = JsonNode.Parse(OciServer)!;

        var item = McpRegistryMapper.MapServer(root["server"], root["_meta"])!;

        Assert.AreEqual("stdio", item.Transport);
        Assert.AreEqual("oci", item.RegistryType);
        Assert.AreEqual("docker", item.Command);
        CollectionAssert.AreEqual(
            new[] { "run", "-i", "--rm", "docker/mcp-gateway:latest" },
            item.Args.ToArray());
        Assert.AreEqual("none", item.Auth, "既无必填环境变量也无 headers");
    }

    /// <summary>
    /// 既没有 packages 也没有 remotes 的条目无从导入，映射结果为空（由页级过滤掉）。
    /// </summary>
    [TestMethod]
    public void 无安装方式时映射为空()
    {
        var root = JsonNode.Parse("""{"server":{"name":"io.github.foo/empty","description":"nothing"}}""")!;

        Assert.IsNull(McpRegistryMapper.MapServer(root["server"], root["_meta"]));
    }

    /// <summary>
    /// 注册表出现本宿主不认识的包类型（cargo / nuget 等）时不映射：没有启动命令就无从导入。
    /// </summary>
    [TestMethod]
    public void 不认识的包类型不映射()
    {
        var root = JsonNode.Parse(
            """{"server":{"name":"io.github.foo/cargo","packages":[{"registryType":"cargo","identifier":"foo-mcp"}]}}""")!;

        Assert.IsNull(McpRegistryMapper.MapServer(root["server"], root["_meta"]));
    }

    /// <summary>
    /// argv 顺序必须是「运行器旗标 → identifier → 包参数」，否则 npx 会把参数当成包名。
    /// </summary>
    [TestMethod]
    public void 包参数排在identifier之后()
    {
        var root = JsonNode.Parse("""
            {"server":{"name":"io.github.foo/fs","packages":[{"registryType":"npm",
             "identifier":"@foo/fs","runtimeArguments":[{"type":"positional","value":"/tmp/data"}]}]}}
            """)!;

        var item = McpRegistryMapper.MapServer(root["server"], root["_meta"])!;

        CollectionAssert.AreEqual(new[] { "-y", "@foo/fs", "/tmp/data" }, item.Args.ToArray());
    }

    /// <summary>
    /// 同一 name 的多版本在同一页里按 name 去重，保留 isLatest 的那条。
    /// </summary>
    [TestMethod]
    public void 同页同名去重保留最新版本()
    {
        const string page = """
        {"servers":[
          {"server":{"name":"io.github.foo/dup","version":"0.9.0","packages":[{"registryType":"npm","identifier":"dup-old"}]},
           "_meta":{"io.modelcontextprotocol.registry/official":{"isLatest":false}}},
          {"server":{"name":"io.github.foo/dup","version":"1.0.0","packages":[{"registryType":"npm","identifier":"dup-new"}]},
           "_meta":{"io.modelcontextprotocol.registry/official":{"isLatest":true}}},
          {"server":{"name":"io.github.foo/other","version":"1.0.0","packages":[{"registryType":"npm","identifier":"other"}]},
           "_meta":{"io.modelcontextprotocol.registry/official":{"isLatest":true}}}
        ],"metadata":{"nextCursor":"abc"}}
        """;

        var mapped = McpRegistryMapper.MapPage(JsonNode.Parse(page));

        Assert.AreEqual(2, mapped.Items.Count);
        Assert.AreEqual("dup-new", mapped.Items[0].Args[^1], "应保留 isLatest 的版本");
        Assert.AreEqual("abc", mapped.NextCursor);
    }

    /// <summary>
    /// 结构不符（空对象 / 数组 / null）时返回空页，不抛异常。
    /// </summary>
    [TestMethod]
    public void 结构不符时返回空页()
    {
        foreach (var raw in new[] { "{}", "[]", "null", """{"servers":"oops"}""" })
        {
            var mapped = McpRegistryMapper.MapPage(JsonNode.Parse(raw));

            Assert.AreEqual(0, mapped.Items.Count, raw);
            Assert.IsNull(mapped.NextCursor, raw);
        }
    }

    /// <summary>
    /// 末页没有 nextCursor 时返回 null，而不是空串。
    /// </summary>
    [TestMethod]
    public void 末页nextCursor为空串时归一为null()
    {
        var mapped = McpRegistryMapper.MapPage(JsonNode.Parse("""{"servers":[],"metadata":{"nextCursor":""}}"""));

        Assert.IsNull(mapped.NextCursor);
    }
}
