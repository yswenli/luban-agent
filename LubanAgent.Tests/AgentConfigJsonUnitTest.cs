/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：AgentConfigJsonUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/23
*描述：智能体全局配置节 JSON 工具单测——归一化（包装/裸节两种写法）、
*
*      配置节展平还原、深合并（对象递归/数组整体替换）、保存前校验。
*      纯字符串与内存配置运算，不触碰 LuBanOrm / WebApi 静态宿主。
*
*****************************************************************************/

using System.Text.Json.Nodes;

using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public sealed class AgentConfigJsonUnitTest
{
    [TestMethod]
    public void Normalize_AcceptsWrappedForm()
    {
        var raw = """{"LuBanAgent":{"MaxToolLoopIterations":5000}}""";
        Assert.AreEqual("""{"MaxToolLoopIterations":5000}""", AgentConfigJson.Normalize(raw));
    }

    [TestMethod]
    public void Normalize_AcceptsBareSectionForm()
    {
        var raw = """{"MaxToolLoopIterations":5000}""";
        Assert.AreEqual("""{"MaxToolLoopIterations":5000}""", AgentConfigJson.Normalize(raw));
    }

    [TestMethod]
    public void Normalize_ReturnsNullForInvalidOrBlank()
    {
        Assert.IsNull(AgentConfigJson.Normalize("not json"));
        Assert.IsNull(AgentConfigJson.Normalize("   "));
        Assert.IsNull(AgentConfigJson.Normalize(null));
    }

    [TestMethod]
    public void Normalize_KeepsChineseUnescaped()
    {
        var raw = """{"LuBanAgent":{"SystemPrompt":"你是助手","MaxToolLoopIterations":5000}}""";

        var normalized = AgentConfigJson.Normalize(raw);

        Assert.IsNotNull(normalized);
        StringAssert.Contains(normalized, "\"你是助手\"");
        Assert.IsFalse(normalized!.Contains("\\u", StringComparison.Ordinal), "输出不应包含 \\uXXXX 转义序列");
    }

    [TestMethod]
    public void FromConfiguration_FlattensSectionToBareJson()
    {
        var config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["LuBanAgent:DefaultModel"] = "deepseek:v4.1flash",
            ["LuBanAgent:TokenBudget:ToolPreset"] = "full",
            ["Unrelated"] = "ignored"
        }).Build();

        var json = AgentConfigJson.FromConfiguration(config.GetSection("LuBanAgent"));
        var node = JsonNode.Parse(json)!.AsObject();

        Assert.AreEqual("deepseek:v4.1flash", (string)node["DefaultModel"]!);
        Assert.AreEqual("full", (string)node["TokenBudget"]!["ToolPreset"]!);
        Assert.IsFalse(node.ContainsKey("Unrelated"));
    }

    [TestMethod]
    public void Merge_OverrideWinsAndObjectsMergeDeeply()
    {
        var baseline = """{"Session":{"IdleUnloadMinutes":60,"CompactTargetMessages":100},"TokenBudget":{"ToolPreset":"lite"}}""";
        var overrideJson = """{"Session":{"IdleUnloadMinutes":30}}""";
        var merged = AgentConfigJson.Merge(baseline, overrideJson);
        var node = JsonNode.Parse(merged)!.AsObject();
        Assert.AreEqual(30, (int)node["Session"]!["IdleUnloadMinutes"]!);
        Assert.AreEqual(100, (int)node["Session"]!["CompactTargetMessages"]!);
        Assert.AreEqual("lite", (string)node["TokenBudget"]!["ToolPreset"]!);
    }

    [TestMethod]
    public void Merge_ArraysReplaceWholesale()
    {
        var merged = AgentConfigJson.Merge("""{"A":[1,2,3]}""", """{"A":[9]}""");
        Assert.AreEqual("""{"A":[9]}""", merged);
    }

    [TestMethod]
    public void Validate_AllowsMissingModels()
    {
        // 本产品 WebHost 的模型清单在用户级 provider.list，配置节里通常不携带 Models
        var error = AgentConfigJson.Validate("""{"DefaultModel":"deepseek:v4.1flash"}""");
        Assert.IsNull(error);
    }

    [TestMethod]
    public void Validate_RejectsNonArrayModels()
    {
        var error = AgentConfigJson.Validate("""{"Models":"oops"}""");
        Assert.IsNotNull(error);
        StringAssert.Contains(error, "Models");
    }

    [TestMethod]
    public void Validate_RejectsMalformedDefaultModel()
    {
        var error = AgentConfigJson.Validate("""{"DefaultModel":"no-colon"}""");
        Assert.IsNotNull(error);
        StringAssert.Contains(error, "DefaultModel");
    }

    [TestMethod]
    public void Validate_RejectsDefaultModelNotInModels()
    {
        var json = """
        {"DefaultModel":"x:y","Models":[{"Provider":"deepseek","Model":"v4.1flash","ApiKey":"k"}]}
        """;
        var error = AgentConfigJson.Validate(json);
        Assert.IsNotNull(error);
        StringAssert.Contains(error, "DefaultModel");
    }

    [TestMethod]
    public void Validate_RejectsNonBuiltInProviderWithoutBaseUrl()
    {
        var json = """
        {"DefaultModel":"mygw:m1","Models":[{"Provider":"mygw","Model":"m1","ApiKey":"k"}]}
        """;
        var error = AgentConfigJson.Validate(json);
        Assert.IsNotNull(error);
        StringAssert.Contains(error, "BaseUrl");
    }

    [TestMethod]
    public void Validate_AcceptsValidSection()
    {
        var json = """
        {"DefaultModel":"deepseek:v4.1flash","Models":[{"Provider":"deepseek","Model":"v4.1flash","ApiKey":"k"}]}
        """;
        Assert.IsNull(AgentConfigJson.Validate(json));
    }
}
