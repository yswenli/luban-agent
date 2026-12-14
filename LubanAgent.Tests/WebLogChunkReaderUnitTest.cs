/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.NET 10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WebLogChunkReaderUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：日志分段读取：BOM、UTF-8 边界、EOF、尾部与行定位
*
*****************************************************************************/

using System.Text;
using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class WebLogChunkReaderUnitTest
{
    private string _directory = string.Empty;

    [TestInitialize]
    public void Setup()
    {
        _directory = Path.Combine(Path.GetTempPath(), "luban-log-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(_directory);
    }

    [TestCleanup]
    public void Cleanup()
    {
        try
        {
            Directory.Delete(_directory, recursive: true);
        }
        catch (IOException)
        {
        }
    }

    [TestMethod]
    public void Read_StripsUtf8Bom()
    {
        var path = Write("info.txt", "{\"created\":\"2026-12-14 10:00:00.000\",\"description\":\"第一条\"}\r\n", bom: true);

        var chunk = WebLogChunkReader.Read(path, 0, 256 * 1024, tail: false, line: null);

        Assert.AreEqual(3L, chunk.Offset);
        Assert.AreEqual(1, chunk.StartLine);
        Assert.AreEqual(1, chunk.Lines.Count);
        Assert.IsFalse(chunk.Lines[0].StartsWith('\uFEFF'));
        StringAssert.Contains(chunk.Lines[0], "第一条");
        Assert.IsTrue(chunk.Eof);
    }

    [TestMethod]
    public void Read_LineJumpReturnsRequestedLine()
    {
        var path = Write("info.txt", "one\ntwo\nthree\nfour\nfive\n");

        var chunk = WebLogChunkReader.Read(path, 0, 256 * 1024, tail: false, line: 3);

        Assert.AreEqual(3, chunk.StartLine);
        Assert.AreEqual("three", chunk.Lines[0]);
    }

    [TestMethod]
    public void Read_LineJumpClampsToLastContentLine()
    {
        var path = Write("info.txt", "one\ntwo\nthree\nfour\nfive\n");

        var chunk = WebLogChunkReader.Read(path, 0, 256 * 1024, tail: false, line: 99);

        Assert.AreEqual(5, chunk.StartLine);
        Assert.AreEqual("five", chunk.Lines[0]);
    }

    [TestMethod]
    public void Read_TailStartsAtCompleteLine()
    {
        var builder = new StringBuilder();
        for (var index = 0; index < 200; index++)
        {
            builder.Append("line-").Append(index.ToString("D3")).Append('-');
            builder.Append('x', 990).Append('\n');
        }

        var path = Write("info.txt", builder.ToString());
        var chunk = WebLogChunkReader.Read(path, 0, 256 * 1024, tail: true, line: null);

        Assert.IsNull(chunk.StartLine);
        Assert.IsTrue(chunk.Lines.Count > 0);
        Assert.AreEqual(999, chunk.Lines[0].Length);
        Assert.IsTrue(chunk.Lines[0].StartsWith("line-"));
    }

    [TestMethod]
    public void Read_TailWithBomKeepsFirstLine()
    {
        var path = Write("info.txt", "alpha\nbeta\n", bom: true);

        var chunk = WebLogChunkReader.Read(path, 0, 256 * 1024, tail: true, line: null);

        CollectionAssert.AreEqual(new[] { "alpha", "beta" }, chunk.Lines.ToArray());
    }

    [TestMethod]
    public void Read_DropsIncompleteTrailingLineUntilItIsWritten()
    {
        var path = Write("info.txt", "alpha\nbeta");

        var first = WebLogChunkReader.Read(path, 0, 256 * 1024, tail: false, line: null);
        Assert.AreEqual(1, first.Lines.Count);
        Assert.AreEqual("alpha", first.Lines[0]);
        Assert.IsFalse(first.Eof);
        Assert.IsTrue(first.NextOffset > first.Offset);

        File.AppendAllText(path, "\ngamma\n", new UTF8Encoding(false));
        var second = WebLogChunkReader.Read(path, first.NextOffset, 256 * 1024, tail: false, line: null);

        CollectionAssert.AreEqual(new[] { "beta", "gamma" }, second.Lines.ToArray());
        Assert.IsTrue(second.Eof);
    }

    [TestMethod]
    public void Read_KeepsEmptyLinesAndAlwaysAdvances()
    {
        var path = Write("info.txt", "\n\nabc\n");

        var chunk = WebLogChunkReader.Read(path, 0, 256 * 1024, tail: false, line: null);

        Assert.AreEqual(3, chunk.Lines.Count);
        Assert.AreEqual(string.Empty, chunk.Lines[0]);
        Assert.AreEqual(string.Empty, chunk.Lines[1]);
        Assert.AreEqual("abc", chunk.Lines[2]);
        Assert.IsTrue(chunk.NextOffset > chunk.Offset);
        Assert.IsTrue(chunk.Eof);
    }

    [TestMethod]
    public void Read_LongLineIsTruncatedWithoutBrokenUtf8()
    {
        var line = new string('甲', 400_000);
        var path = Write("info.txt", line + "\n");

        var first = WebLogChunkReader.Read(path, 0, 512 * 1024, tail: false, line: null);
        Assert.IsTrue(first.TruncatedLine);
        Assert.IsFalse(first.Eof);
        Assert.IsFalse(first.Lines[0].Contains('\uFFFD'));
        Assert.IsTrue(first.NextOffset > first.Offset);

        var rest = WebLogChunkReader.Read(path, first.NextOffset, 512 * 1024, tail: false, line: null);
        Assert.IsFalse(rest.Lines[0].Contains('\uFFFD'));
        Assert.AreEqual(line, first.Lines[0] + rest.Lines[0]);
    }

    [TestMethod]
    public void Read_EmptyFileReturnsEnd()
    {
        var path = Write("info.txt", string.Empty);

        var chunk = WebLogChunkReader.Read(path, 0, 256 * 1024, tail: false, line: 5);

        Assert.IsTrue(chunk.Eof);
        Assert.AreEqual(0, chunk.Lines.Count);
        Assert.AreEqual(0L, chunk.TotalBytes);
    }

    [TestMethod]
    public void Read_OffsetBeyondEndReturnsEmpty()
    {
        var path = Write("info.txt", "alpha\n");

        var chunk = WebLogChunkReader.Read(path, 4096, 256 * 1024, tail: false, line: null);

        Assert.IsTrue(chunk.Eof);
        Assert.AreEqual(0, chunk.Lines.Count);
    }

    private string Write(string name, string content, bool bom = false)
    {
        var path = Path.Combine(_directory, name);
        File.WriteAllText(path, content, new UTF8Encoding(bom));
        return path;
    }
}