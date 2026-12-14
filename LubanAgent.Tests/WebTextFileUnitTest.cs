/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：WebTextFileUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
*描述：工作区文本文件的编码识别与按原编码 / 换行写回
*
*****************************************************************************/

using System.Text;
using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class WebTextFileUnitTest
{
    /// <summary>按码页取编码；测试里直接建，避免依赖被测类型的静态初始化顺序。</summary>
    private static Encoding EncodingOf(int codePage, bool throwOnInvalid)
    {
        Encoding.RegisterProvider(CodePagesEncodingProvider.Instance);
        return Encoding.GetEncoding(
            codePage,
            throwOnInvalid ? EncoderFallback.ExceptionFallback : EncoderFallback.ReplacementFallback,
            throwOnInvalid ? DecoderFallback.ExceptionFallback : DecoderFallback.ReplacementFallback);
    }

    [TestMethod]
    public void TryDecode_Utf8WithoutBom_DetectsUtf8AndKeepsBytesRoundTrip()
    {
        var bytes = Encoding.UTF8.GetBytes("第一行\r\n第二行\r\n");

        Assert.IsTrue(WebTextFile.TryDecode(bytes, out var snapshot));
        Assert.IsNotNull(snapshot);
        Assert.AreEqual(WebTextFile.Utf8, snapshot.EncodingName);
        Assert.IsFalse(snapshot.HasBom);
        Assert.AreEqual(WebTextFile.EolCrLf, snapshot.Eol);
        Assert.AreEqual("第一行\r\n第二行\r\n", snapshot.Text);
        CollectionAssert.AreEqual(bytes, WebTextFile.Encode(snapshot.Text, snapshot.EncodingName, snapshot.HasBom, snapshot.Eol));
    }

    [TestMethod]
    public void TryDecode_Utf8WithBom_KeepsBomFlag()
    {
        var bytes = new byte[] { 0xEF, 0xBB, 0xBF }.Concat(Encoding.UTF8.GetBytes("hello")).ToArray();

        Assert.IsTrue(WebTextFile.TryDecode(bytes, out var snapshot));
        Assert.IsNotNull(snapshot);
        Assert.AreEqual(WebTextFile.Utf8, snapshot.EncodingName);
        Assert.IsTrue(snapshot.HasBom);
        Assert.AreEqual("hello", snapshot.Text);
        CollectionAssert.AreEqual(bytes, WebTextFile.Encode(snapshot.Text, snapshot.EncodingName, snapshot.HasBom, snapshot.Eol));
    }

    [TestMethod]
    public void TryDecode_Utf16LeWithBom_KeepsCrLf()
    {
        var encoding = new UnicodeEncoding(bigEndian: false, byteOrderMark: true);
        var bytes = encoding.GetPreamble().Concat(new UnicodeEncoding(false, false).GetBytes("a\r\nb")).ToArray();

        Assert.IsTrue(WebTextFile.TryDecode(bytes, out var snapshot));
        Assert.IsNotNull(snapshot);
        Assert.AreEqual(WebTextFile.Utf16Le, snapshot.EncodingName);
        Assert.IsTrue(snapshot.HasBom);
        Assert.AreEqual(WebTextFile.EolCrLf, snapshot.Eol);
        CollectionAssert.AreEqual(bytes, WebTextFile.Encode(snapshot.Text, snapshot.EncodingName, snapshot.HasBom, snapshot.Eol));
    }

    [TestMethod]
    public void TryDecode_Gb18030Chinese_RoundTripsByteForByte()
    {
        var bytes = EncodingOf(54936, throwOnInvalid: true).GetBytes("中文内容，换行\n结束");

        Assert.IsTrue(WebTextFile.TryDecode(bytes, out var snapshot));
        Assert.IsNotNull(snapshot);
        Assert.AreEqual(WebTextFile.Gb18030, snapshot.EncodingName);
        Assert.AreEqual("中文内容，换行\n结束", snapshot.Text);
        CollectionAssert.AreEqual(bytes, WebTextFile.Encode(snapshot.Text, snapshot.EncodingName, snapshot.HasBom, snapshot.Eol));
    }

    [TestMethod]
    public void TryDecode_BinaryWithNul_ReturnsFalse()
    {
        var bytes = new byte[] { 0x50, 0x4B, 0x00, 0x01, 0x02 };

        Assert.IsFalse(WebTextFile.TryDecode(bytes, out var snapshot));
        Assert.IsNull(snapshot);
    }

    [TestMethod]
    public void TryDecode_UndecodableBytes_ReturnsFalse()
    {
        // 0x80 在 UTF-8 与 GB18030 里都不是合法的单字节序列
        var bytes = new byte[] { 0x80, 0x80, 0x80 };

        Assert.IsFalse(WebTextFile.TryDecode(bytes, out var snapshot));
        Assert.IsNull(snapshot);
    }

    [TestMethod]
    public void TryDecode_EmptyFile_TreatedAsUtf8WithoutBom()
    {
        Assert.IsTrue(WebTextFile.TryDecode([], out var snapshot));
        Assert.IsNotNull(snapshot);
        Assert.AreEqual(string.Empty, snapshot.Text);
        Assert.AreEqual(WebTextFile.Utf8, snapshot.EncodingName);
        Assert.IsFalse(snapshot.HasBom);
    }

    [TestMethod]
    public void Encode_EditorLfInput_RestoredToCrLf()
    {
        var bytes = WebTextFile.Encode("a\nb\n", WebTextFile.Utf8, hasBom: false, WebTextFile.EolCrLf);

        Assert.AreEqual("a\r\nb\r\n", Encoding.UTF8.GetString(bytes));
    }

    [TestMethod]
    public void Encode_Gb18030CoversFullUnicode_RoundTripsEmoji()
    {
        // GB18030 用四字节覆盖全部 Unicode：超出当前页字符集时不会被替换成问号
        var bytes = WebTextFile.Encode("表情😀", WebTextFile.Gb18030, hasBom: false, WebTextFile.EolLf);

        Assert.IsTrue(WebTextFile.TryDecode(bytes, out var snapshot));
        Assert.IsNotNull(snapshot);
        Assert.AreEqual(WebTextFile.Gb18030, snapshot.EncodingName);
        Assert.AreEqual("表情😀", snapshot.Text);
    }

    [TestMethod]
    public void Encode_UnknownEncoding_Throws()
    {
        Assert.ThrowsExactly<ArgumentException>(
            () => WebTextFile.Encode("x", "cp1252", hasBom: false, WebTextFile.EolLf));
    }

    [TestMethod]
    [DataRow("a\r\nb", WebTextFile.EolCrLf)]
    [DataRow("a\nb", WebTextFile.EolLf)]
    [DataRow("a\rb", WebTextFile.EolCr)]
    [DataRow("single line", WebTextFile.EolLf)]
    public void DetectEol_UsesFirstLineBreak(string text, string expected)
    {
        Assert.AreEqual(expected, WebTextFile.DetectEol(text));
    }

    [TestMethod]
    public void NormalizeEol_MixedLineBreaks_Unified()
    {
        Assert.AreEqual("a\r\nb\r\nc", WebTextFile.NormalizeEol("a\r\nb\nc", WebTextFile.EolCrLf));
        Assert.AreEqual("a\nb\nc", WebTextFile.NormalizeEol("a\r\nb\rc", WebTextFile.EolLf));
    }

    [TestMethod]
    public void ComputeHash_SameBytes_SameDigest()
    {
        var a = WebTextFile.ComputeHash(Encoding.UTF8.GetBytes("same"));
        var b = WebTextFile.ComputeHash(Encoding.UTF8.GetBytes("same"));
        var c = WebTextFile.ComputeHash(Encoding.UTF8.GetBytes("different"));

        Assert.AreEqual(a, b);
        Assert.AreNotEqual(a, c);
        Assert.AreEqual(64, a.Length);
        Assert.AreEqual(a.ToLowerInvariant(), a);
    }

    [TestMethod]
    public void IsSupportedEncoding_KnownSet_Only()
    {
        Assert.IsTrue(WebTextFile.IsSupportedEncoding(WebTextFile.Utf8));
        Assert.IsTrue(WebTextFile.IsSupportedEncoding(WebTextFile.Gb18030));
        Assert.IsFalse(WebTextFile.IsSupportedEncoding("utf-7"));
        Assert.IsFalse(WebTextFile.IsSupportedEncoding(null));
    }
}