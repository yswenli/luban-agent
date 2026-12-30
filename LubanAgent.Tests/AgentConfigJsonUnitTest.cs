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

    [TestMethod]
    public void Validate_AcceptsNumericValuesAsNumberOrString()
    {
        // 配置系统投影 / 前端档位写入的值可能是数字也可能是字符串，两种都要认
        var json = """
        {"TokenBudget":{"ToolResultKeepCurrentTurn":8,"ToolResultKeepRecent":"3","ToolResultSpillThresholdTokens":"4000","RunLimitEnabled":"False","DefaultContextTier":"300000","DefaultReasoningEffort":"medium","ToolPreset":"coding"}}
        """;
        Assert.IsNull(AgentConfigJson.Validate(json));
    }

    [TestMethod]
    public void Validate_RejectsOutOfRangeNumericValue()
    {
        var error = AgentConfigJson.Validate("""{"TokenBudget":{"ToolResultKeepRecent":"0"}}""");
        Assert.IsNotNull(error);
        StringAssert.Contains(error, "ToolResultKeepRecent");
        StringAssert.Contains(error, "1..");

        var percentError = AgentConfigJson.Validate("""{"TokenBudget":{"RunSoftThresholdPercent":120}}""");
        Assert.IsNotNull(percentError);
        StringAssert.Contains(percentError, "RunSoftThresholdPercent");

        var tooSmall = AgentConfigJson.Validate("""{"TokenBudget":{"ToolResultMaxTokens":100}}""");
        Assert.IsNotNull(tooSmall);
        StringAssert.Contains(tooSmall, "ToolResultMaxTokens");
    }

    [TestMethod]
    public void Validate_RejectsNonNumericValueAndNonBooleanFlag()
    {
        var error = AgentConfigJson.Validate("""{"TokenBudget":{"ToolResultMaxTokens":"很多"}}""");
        Assert.IsNotNull(error);
        StringAssert.Contains(error, "ToolResultMaxTokens");
        StringAssert.Contains(error, "整数");

        var boolError = AgentConfigJson.Validate("""{"TokenBudget":{"ToolResultSpillEnabled":"maybe"}}""");
        Assert.IsNotNull(boolError);
        StringAssert.Contains(boolError, "ToolResultSpillEnabled");
        StringAssert.Contains(boolError, "布尔");

        var typeError = AgentConfigJson.Validate("""{"TokenBudget":{"RunMaxRequests":[]}}""");
        Assert.IsNotNull(typeError);
        StringAssert.Contains(typeError, "RunMaxRequests");
    }

    [TestMethod]
    public void Validate_RejectsUnknownEnumOptions()
    {
        var preset = AgentConfigJson.Validate("""{"TokenBudget":{"ToolPreset":"lite"}}""");
        Assert.IsNotNull(preset);
        StringAssert.Contains(preset, "ToolPreset");

        var effort = AgentConfigJson.Validate("""{"TokenBudget":{"DefaultReasoningEffort":"turbo"}}""");
        Assert.IsNotNull(effort);
        StringAssert.Contains(effort, "DefaultReasoningEffort");

        var planner = AgentConfigJson.Validate("""{"Orchestration":{"PlannerReasoningEffort":"turbo"}}""");
        Assert.IsNotNull(planner);
        StringAssert.Contains(planner, "PlannerReasoningEffort");

        // 留空表示跟随模型/缺省，必须放行
        Assert.IsNull(AgentConfigJson.Validate("""{"TokenBudget":{"DefaultReasoningEffort":""},"Orchestration":{"PlannerReasoningEffort":null}}"""));
    }

    [TestMethod]
    public void Validate_RejectsOutOfRangeCompactionPercent()
    {
        var error = AgentConfigJson.Validate("""{"Compaction":{"BufferPercent":95}}""");
        Assert.IsNotNull(error);
        StringAssert.Contains(error, "Compaction.BufferPercent");

        var summarize = AgentConfigJson.Validate("""{"Compaction":{"SummarizePercent":5}}""");
        Assert.IsNotNull(summarize);
        StringAssert.Contains(summarize, "Compaction.SummarizePercent");

        var ok = AgentConfigJson.Validate("""{"MaxToolLoopIterations":"5000","Compaction":{"BufferPercent":"15","SummarizePercent":80,"KeepMessages":20}}""");
        Assert.IsNull(ok);
    }

    [TestMethod]
    public void Validate_RejectsNonBooleanTrimOldestFirst()
    {
        // ToolResultTrimOldestFirst 是 TokenBudget 节唯一的裁剪方向布尔键，漏校验会让绑定器在启动时抛异常
        var error = AgentConfigJson.Validate("""{"TokenBudget":{"ToolResultTrimOldestFirst":"maybe"}}""");
        Assert.IsNotNull(error);
        StringAssert.Contains(error, "ToolResultTrimOldestFirst");
        StringAssert.Contains(error, "布尔");

        Assert.IsNull(AgentConfigJson.Validate("""{"TokenBudget":{"ToolResultTrimOldestFirst":"False"}}"""));
    }

    [TestMethod]
    public void Validate_AcceptsStageCheckpointOptions()
    {
        var json = """
        {"TokenBudget":{
          "StageCheckpointEnabled":false,
          "StageCheckpointToolCalls":40,
          "StageCheckpointRepeatToolCalls":"40",
          "StageCheckpointMaxReminders":2
        }}
        """;

        Assert.IsNull(AgentConfigJson.Validate(json));
    }

    [TestMethod]
    public void Validate_RejectsInvalidStageCheckpointOptions()
    {
        var toolCallsError = AgentConfigJson.Validate("""{"TokenBudget":{"StageCheckpointToolCalls":0}}""");
        Assert.IsNotNull(toolCallsError);
        StringAssert.Contains(toolCallsError, "StageCheckpointToolCalls");

        var repeatError = AgentConfigJson.Validate("""{"TokenBudget":{"StageCheckpointRepeatToolCalls":-1}}""");
        Assert.IsNotNull(repeatError);
        StringAssert.Contains(repeatError, "StageCheckpointRepeatToolCalls");

        var maxError = AgentConfigJson.Validate("""{"TokenBudget":{"StageCheckpointMaxReminders":21}}""");
        Assert.IsNotNull(maxError);
        StringAssert.Contains(maxError, "StageCheckpointMaxReminders");

        var boolError = AgentConfigJson.Validate("""{"TokenBudget":{"StageCheckpointEnabled":"maybe"}}""");
        Assert.IsNotNull(boolError);
        StringAssert.Contains(boolError, "StageCheckpointEnabled");
        StringAssert.Contains(boolError, "布尔");
    }

    [TestMethod]
    public void Validate_OrchestrationNumericFields_RejectsNonNumericAndNegative()
    {
        foreach (var key in new[] { "MaxReplanAttempts", "DefaultNodeTimeoutSeconds", "ReflectionTimeoutSeconds" })
        {
            var nonNumeric = AgentConfigJson.Validate($"{{\"Orchestration\":{{\"{key}\":\"abc\"}}}}");
            Assert.IsNotNull(nonNumeric, $"{key} 非数字必须被拦住");
            StringAssert.Contains(nonNumeric, $"Orchestration.{key}");

            var negative = AgentConfigJson.Validate($"{{\"Orchestration\":{{\"{key}\":-1}}}}");
            Assert.IsNotNull(negative, $"{key} 负值必须被拦住（0 才是禁用/不限语义）");
            StringAssert.Contains(negative, $"Orchestration.{key}");
        }

        // 0 与正整数均合法（当前库内 DefaultNodeTimeoutSeconds=300、MaxReplanAttempts 缺省回退 3）
        Assert.IsNull(AgentConfigJson.Validate("""{"Orchestration":{"MaxReplanAttempts":0,"DefaultNodeTimeoutSeconds":"300","ReflectionTimeoutSeconds":60}}"""));
    }

    [TestMethod]
    public void Validate_AuxiliaryBackend_RejectsUnknownEnumAndNonString()
    {
        var invalidDefault = AgentConfigJson.Validate("""{"Auxiliary":{"DefaultBackend":"bogus"}}""");
        Assert.IsNotNull(invalidDefault);
        StringAssert.Contains(invalidDefault, "Auxiliary.DefaultBackend");
        StringAssert.Contains(invalidDefault, "辅助后端");

        var invalidTask = AgentConfigJson.Validate("""{"Auxiliary":{"Tasks":{"title":{"Backend":"bogus"}}}}""");
        Assert.IsNotNull(invalidTask);
        StringAssert.Contains(invalidTask, "Auxiliary.Tasks.title.Backend");

        var nonString = AgentConfigJson.Validate("""{"Auxiliary":{"DefaultBackend":123}}""");
        Assert.IsNotNull(nonString);
        StringAssert.Contains(nonString, "Auxiliary.DefaultBackend");
    }

    [TestMethod]
    public void Validate_AuxiliaryBackend_AcceptsKnownEnumNamesAndEmpty()
    {
        Assert.IsNull(AgentConfigJson.Validate(
            """{"Auxiliary":{"DefaultBackend":"auto","Tasks":{"title":{"Backend":"llm"},"tool_security_review":{"Backend":"LOCAL"},"other":{"Backend":""}}}}"""));
        Assert.IsNull(AgentConfigJson.Validate("""{"Auxiliary":{"Tasks":{"title":{"Backend":null}}}}"""));
    }
}
