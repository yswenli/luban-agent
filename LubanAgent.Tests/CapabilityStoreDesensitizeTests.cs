/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：CapabilityStoreDesensitizeTests
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/16
*描述：MCP 敏感字段脱敏测试
*
*****************************************************************************/

namespace LubanAgent.Tests;

/// <summary>
/// MCP 输出脱敏：headers/environment 的值必须被遮蔽，键名保留。
/// </summary>
[TestClass]
public class CapabilityStoreDesensitizeTests
{
    /// <summary>
    /// 脱敏后不得出现原始的敏感值。
    /// </summary>
    [TestMethod]
    public void 脱敏遮住敏感值保留键名()
    {
        var json = """{"Authorization":"Bearer sk-secret-123","X-Trace":"on"}""";

        var masked = CapabilityStore.DesensitizeForTest(json);

        Assert.IsFalse(masked!.Contains("sk-secret-123", StringComparison.Ordinal));
        Assert.IsTrue(masked.Contains("Authorization", StringComparison.Ordinal));
        Assert.IsTrue(masked.Contains("X-Trace", StringComparison.Ordinal));
    }

    /// <summary>
    /// 嵌套对象与数组中的值同样要被遮蔽。
    /// </summary>
    [TestMethod]
    public void 脱敏覆盖嵌套结构()
    {
        var json = """{"outer":{"token":"t-1"},"list":["a-secret","b"]}""";

        var masked = CapabilityStore.DesensitizeForTest(json)!;

        Assert.IsFalse(masked.Contains("t-1", StringComparison.Ordinal));
        Assert.IsFalse(masked.Contains("a-secret", StringComparison.Ordinal));
        Assert.IsTrue(masked.Contains("outer", StringComparison.Ordinal));
    }

    /// <summary>
    /// 逐键脱敏后回传时，占位符的键必须沿用原值，未改动的键不得被覆盖成 ******。
    /// 这是「每保存一次就丢一次凭据」的回归测试。
    /// </summary>
    [TestMethod]
    public void 逐键占位符沿用原值其余键保留()
    {
        var request = new CapabilitySaveRequest();
        request.Extra["headers"] = """{"Authorization":"******","X-New":"v2"}""";

        var restored = CapabilityStore.RestoreSecretForTest(
            request,
            "headers",
            """{"Authorization":"Bearer real","X-New":"v1"}""");

        Assert.IsTrue(restored!.Contains("Bearer real", StringComparison.Ordinal), "真实凭据必须保留");
        Assert.IsFalse(restored.Contains("\"Authorization\":\"******\"", StringComparison.Ordinal), "占位符不得写回");
        Assert.IsTrue(restored.Contains("v2", StringComparison.Ordinal), "用户改动的新值要生效");
    }

    /// <summary>
    /// 整体回传占位符时原样保留。
    /// </summary>
    [TestMethod]
    public void 整体占位符沿用原值()
    {
        var request = new CapabilitySaveRequest();
        request.Extra["environment"] = CapabilityStore.SecretMask;

        var restored = CapabilityStore.RestoreSecretForTest(request, "environment", """{"E":"1"}""");

        Assert.AreEqual("""{"E":"1"}""", restored);
    }

    /// <summary>
    /// args 是数组语义，脱敏后无法逐键回填，因此无论如何都不脱敏；
    /// headers/environment 是键值对，按开关脱敏。
    /// 这是「MCP 参数被写成 ****** 后不可逆损坏」的回归测试。
    /// </summary>
    [TestMethod]
    public void mcp参数永不脱敏而凭据可脱敏()
    {
        var row = new DbCapabilityMcp
        {
            ArgsJson = """["-y","@modelcontextprotocol/server-filesystem","C:\\tmp"]""",
            HeadersJson = """{"Authorization":"Bearer sk-real"}""",
            EnvironmentJson = """{"TOKEN":"t-real"}"""
        };

        var masked = CapabilityStore.BuildMcpExtraForTest(row, desensitize: true);
        Assert.IsTrue(masked["args"]!.ToString()!.Contains("server-filesystem", StringComparison.Ordinal), "args 不得被脱敏");
        Assert.IsFalse(masked["headers"]!.ToString()!.Contains("sk-real", StringComparison.Ordinal), "headers 必须脱敏");

        var plain = CapabilityStore.BuildMcpExtraForTest(row, desensitize: false);
        Assert.IsTrue(plain["headers"]!.ToString()!.Contains("sk-real", StringComparison.Ordinal), "运行时必须拿到明文凭据");
        Assert.IsTrue(plain["environment"]!.ToString()!.Contains("t-real", StringComparison.Ordinal), "运行时必须拿到明文环境变量");
    }

    /// <summary>
    /// 空值与非法 JSON 不抛异常。
    /// </summary>
    [TestMethod]
    public void 空值与非法json不抛异常()
    {
        Assert.IsNull(CapabilityStore.DesensitizeForTest(null));
        Assert.AreEqual(CapabilityStore.SecretMask, CapabilityStore.DesensitizeForTest("not-json"));
    }

    /// <summary>
    /// 提交脱敏占位符时沿用库中原值，避免把 ****** 写回。
    /// </summary>
    [TestMethod]
    public void 提交占位符沿用原值()
    {
        var request = new CapabilitySaveRequest();
        request.Extra["headers"] = CapabilityStore.SecretMask;

        var restored = CapabilityStore.RestoreSecretForTest(request, "headers", """{"A":"1"}""");

        Assert.AreEqual("""{"A":"1"}""", restored);
    }

    /// <summary>
    /// 提交新值时覆盖原值。
    /// </summary>
    [TestMethod]
    public void 提交新值覆盖原值()
    {
        var request = new CapabilitySaveRequest();
        request.Extra["headers"] = """{"A":"2"}""";

        var restored = CapabilityStore.RestoreSecretForTest(request, "headers", """{"A":"1"}""");

        Assert.AreEqual("""{"A":"2"}""", restored);
    }
}