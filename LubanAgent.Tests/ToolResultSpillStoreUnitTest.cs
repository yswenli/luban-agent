/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：ToolResultSpillStoreUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：工具结果落盘存储单元测试：折行、raw 保留原文、幂等复用、命名清洗与空值退化。
*
*****************************************************************************/

using LubanAgentCore.Infrastructure;

namespace LubanAgent.Tests;

[TestClass]
public class ToolResultSpillStoreUnitTest
{
    private const string OutputRelativePath = ".luban-agent/temp/tool-output";

    [TestMethod]
    public void 落盘_单行大内容折行且raw保留原文()
    {
        using var ws = new TempWorkspace();
        var store = new ToolResultSpillStore(ws.Root);
        var content = new string('x', 10_000);

        var result = store.TrySpill("call_1", content);

        Assert.IsNotNull(result);
        Assert.IsTrue(File.Exists(result!.TextPath));
        Assert.IsTrue(File.Exists(result.RawPath));
        Assert.AreEqual(content, File.ReadAllText(result.RawPath));
        Assert.IsTrue(File.ReadAllText(result.TextPath).Split('\n').All(line => line.Length <= 4_000));
        Assert.AreEqual(10_000, result.OriginalChars);
    }

    [TestMethod]
    public void 落盘_同callId同内容复用且不重写文件()
    {
        using var ws = new TempWorkspace();
        var store = new ToolResultSpillStore(ws.Root);
        var content = new string('a', 5_000);

        var first = store.TrySpill("call_same", content);
        Assert.IsNotNull(first);
        Assert.IsFalse(first!.Reused);

        // 用哨兵内容覆盖 .txt，若再次落盘就会把它写回去
        File.WriteAllText(first.TextPath, "sentinel");

        var second = store.TrySpill("call_same", content);

        Assert.IsNotNull(second);
        Assert.IsTrue(second!.Reused);
        Assert.AreEqual(first.TextPath, second.TextPath);
        Assert.AreEqual(first.RawPath, second.RawPath);
        Assert.AreEqual("sentinel", File.ReadAllText(second.TextPath), "复用时不重写已有文件");
    }

    [TestMethod]
    public void 落盘_同callId不同内容得到不同文件()
    {
        using var ws = new TempWorkspace();
        var store = new ToolResultSpillStore(ws.Root);

        var first = store.TrySpill("call_1", new string('a', 5_000));
        var second = store.TrySpill("call_1", new string('b', 5_000));

        Assert.IsNotNull(first);
        Assert.IsNotNull(second);
        Assert.AreNotEqual(first!.TextPath, second!.TextPath);
        Assert.AreNotEqual(first.RawPath, second.RawPath);
        Assert.IsTrue(File.Exists(first.TextPath));
        Assert.IsTrue(File.Exists(second.TextPath));
    }

    [TestMethod]
    public void 落盘_callId含路径穿越时被清洗且仍在tool_output下()
    {
        using var ws = new TempWorkspace();
        var store = new ToolResultSpillStore(ws.Root);

        var result = store.TrySpill("../../evil", new string('z', 1_000));

        Assert.IsNotNull(result);
        var outputRoot = Path.GetFullPath(Path.Combine(ws.Root, ".luban-agent", "temp", "tool-output"));
        var textPath = Path.GetFullPath(result!.TextPath);
        var rawPath = Path.GetFullPath(result.RawPath);

        Assert.AreEqual(outputRoot, Path.GetDirectoryName(textPath), "文件必须落在 tool-output 下");
        Assert.AreEqual(outputRoot, Path.GetDirectoryName(rawPath));
        Assert.IsFalse(Path.GetFileName(textPath).Contains("..", StringComparison.Ordinal));
        Assert.IsTrue(File.Exists(textPath));
    }

    [TestMethod]
    public void 落盘_无callId时用sha前缀()
    {
        using var ws = new TempWorkspace();
        var store = new ToolResultSpillStore(ws.Root);

        var result = store.TrySpill(null, new string('q', 1_000));

        Assert.IsNotNull(result);
        Assert.IsTrue(Path.GetFileName(result!.TextPath).StartsWith("sha_", StringComparison.Ordinal));
    }

    [TestMethod]
    public void 落盘_展示文件保留中文不转义()
    {
        using var ws = new TempWorkspace();
        var store = new ToolResultSpillStore(ws.Root);
        // .txt 是模型 Read 的主要补读路径：中文若转成 \uXXXX，一个汉字要占 6 个字符。
        // 非 BMP 字符（emoji）仍被内置 JavaScriptEncoder 转义，属已知限制，这里只锁中文。
        var content = "{\"isSuccess\":true,\"data\":\"中文内容😀\"}";

        var result = store.TrySpill("call_zh", content);

        Assert.IsNotNull(result);
        var text = File.ReadAllText(result!.TextPath);
        StringAssert.Contains(text, "中文内容");
        Assert.IsFalse(text.Contains("\\u4e2d", StringComparison.OrdinalIgnoreCase),
            "展示文件不应把中文转成 \\uXXXX");
        Assert.IsFalse(text.Contains("\\u6587", StringComparison.OrdinalIgnoreCase),
            "展示文件不应把中文转成 \\uXXXX");
    }

    [TestMethod]
    public void 落盘_raw逐字节保留CRLF()
    {
        using var ws = new TempWorkspace();
        var store = new ToolResultSpillStore(ws.Root);
        var content = "line1\r\nline2\r\n";

        var result = store.TrySpill("call_crlf", content);

        Assert.IsNotNull(result);
        Assert.AreEqual(content, File.ReadAllText(result!.RawPath), "raw 必须保留原始换行，供精确检索");
    }

    [TestMethod]
    public void 落盘_无根目录或空内容返回null()
    {
        Assert.IsNull(new ToolResultSpillStore(null!).TrySpill("c1", "content"));
        Assert.IsNull(new ToolResultSpillStore("  ").TrySpill("c1", "content"));

        using var ws = new TempWorkspace();
        var store = new ToolResultSpillStore(ws.Root);
        Assert.IsNull(store.TrySpill("c1", null));
        Assert.IsNull(store.TrySpill("c1", string.Empty));
        Assert.IsFalse(Directory.Exists(Path.Combine(ws.Root, OutputRelativePath)), "空内容不应创建目录");
    }

    [TestMethod]
    public void 落盘_JSON先缩进再折行且raw保持原文()
    {
        using var ws = new TempWorkspace();
        var store = new ToolResultSpillStore(ws.Root);
        var content = "{\"isSuccess\":true,\"data\":[\"a\",\"b\"]}";

        var result = store.TrySpill("call_json", content);

        Assert.IsNotNull(result);
        Assert.AreEqual(content, File.ReadAllText(result!.RawPath));
        var text = File.ReadAllText(result.TextPath);
        StringAssert.Contains(text, "\n");
        StringAssert.Contains(text, "\"isSuccess\": true");
        Assert.IsTrue(text.Split('\n').All(line => line.Length <= 4_000));
    }
}

/// <summary>测试用临时工作区：创建唯一目录，Dispose 时递归删除。</summary>
internal sealed class TempWorkspace : IDisposable
{
    public TempWorkspace()
    {
        Root = Path.Combine(Path.GetTempPath(), "luban-tool-spill-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(Root);
    }

    /// <summary>临时工作区根目录。</summary>
    public string Root { get; }

    public void Dispose()
    {
        try
        {
            if (Directory.Exists(Root)) Directory.Delete(Root, recursive: true);
        }
        catch (IOException)
        {
            // 测试清理失败不影响断言结果
        }
        catch (UnauthorizedAccessException)
        {
        }
    }
}