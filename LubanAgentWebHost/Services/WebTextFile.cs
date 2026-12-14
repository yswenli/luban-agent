/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebTextFile
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
*描述：工作区文本文件的编码识别、换行还原与内容指纹（纯逻辑，便于单测）
*
*****************************************************************************/

using System.Security.Cryptography;

namespace LubanAgentWebHost.Services;

/// <summary>一次文本读取的结果：正文加上写回所需的编码、BOM 与换行信息。</summary>
/// <param name="Text">解码后的正文（换行保持原样）。</param>
/// <param name="EncodingName">编码标识，见 <see cref="WebTextFile"/> 的常量。</param>
/// <param name="HasBom">原文件是否带 BOM。</param>
/// <param name="Eol">换行风格：<c>crlf</c> / <c>lf</c> / <c>cr</c>。</param>
public sealed record WebTextSnapshot(string Text, string EncodingName, bool HasBom, string Eol);

/// <summary>
/// 工作区文本文件的编码识别与还原。
/// </summary>
/// <remarks>
/// <para>
/// 在线编辑必须能原样写回：先按 BOM 定编码；无 BOM 时依次尝试严格 UTF-8 与 GB18030，
/// 并校验「解码后再编码」与原始字节逐字节一致。带替换字符的解码结果一律判为不可编辑，
/// 避免在浏览器里看到 U+FFFD、保存后把文件写坏。
/// </para>
/// <para>
/// GB18030 覆盖 GBK / GB2312，但无法与 Big5 等其它双字节编码区分（都能解出汉字）：
/// 这类文件会按 GB18030 展示，未编辑时不改写任何字节。
/// </para>
/// <para>
/// 无 BOM 的 UTF-16 不在此支持：字节里成片的 NUL 与二进制无法可靠区分，统一按「不可编辑」处理。
/// </para>
/// </remarks>
public static class WebTextFile
{
    /// <summary>UTF-8（可带 BOM）。</summary>
    public const string Utf8 = "utf-8";

    /// <summary>UTF-16 小端（必须带 BOM 才识别）。</summary>
    public const string Utf16Le = "utf-16le";

    /// <summary>UTF-16 大端（必须带 BOM 才识别）。</summary>
    public const string Utf16Be = "utf-16be";

    /// <summary>UTF-32 小端（必须带 BOM 才识别）。</summary>
    public const string Utf32Le = "utf-32le";

    /// <summary>UTF-32 大端（必须带 BOM 才识别）。</summary>
    public const string Utf32Be = "utf-32be";

    /// <summary>GB18030（兼容 GBK / GB2312，无 BOM）。</summary>
    public const string Gb18030 = "gb18030";

    /// <summary>CRLF 换行。</summary>
    public const string EolCrLf = "crlf";

    /// <summary>LF 换行。</summary>
    public const string EolLf = "lf";

    /// <summary>CR 换行。</summary>
    public const string EolCr = "cr";

    private static readonly byte[] Utf8Bom = [0xEF, 0xBB, 0xBF];
    private static readonly byte[] Utf16LeBom = [0xFF, 0xFE];
    private static readonly byte[] Utf16BeBom = [0xFE, 0xFF];
    private static readonly byte[] Utf32LeBom = [0xFF, 0xFE, 0x00, 0x00];
    private static readonly byte[] Utf32BeBom = [0x00, 0x00, 0xFE, 0xFF];

    private static readonly UTF8Encoding StrictUtf8 = new(encoderShouldEmitUTF8Identifier: false, throwOnInvalidBytes: true);
    private static readonly UnicodeEncoding StrictUtf16Le = new(bigEndian: false, byteOrderMark: false, throwOnInvalidBytes: true);
    private static readonly UnicodeEncoding StrictUtf16Be = new(bigEndian: true, byteOrderMark: false, throwOnInvalidBytes: true);
    private static readonly UTF32Encoding StrictUtf32Le = new(bigEndian: false, byteOrderMark: false, throwOnInvalidCharacters: true);
    private static readonly UTF32Encoding StrictUtf32Be = new(bigEndian: true, byteOrderMark: false, throwOnInvalidCharacters: true);

    /// <summary>GB18030 编解码器；码页提供程序必须先注册才能取到。</summary>
    private static readonly Encoding StrictGb18030;

    static WebTextFile()
    {
        Encoding.RegisterProvider(CodePagesEncodingProvider.Instance);
        StrictGb18030 = Encoding.GetEncoding(
            54936,
            EncoderFallback.ExceptionFallback,
            DecoderFallback.ExceptionFallback);
    }

    /// <summary>
    /// 解码文件字节。
    /// </summary>
    /// <param name="bytes">文件原始字节。</param>
    /// <param name="snapshot">解码结果；失败时为 null。</param>
    /// <returns>能无损还原（解码后再编码与原字节一致）时返回 true。</returns>
    public static bool TryDecode(byte[] bytes, out WebTextSnapshot? snapshot)
    {
        snapshot = null;
        if (bytes.Length == 0)
        {
            // 空文件按 UTF-8 处理：没有任何字节需要保留，保存后也不会凭空长出一个 BOM
            snapshot = new WebTextSnapshot(string.Empty, Utf8, HasBom: false, EolLf);
            return true;
        }

        var span = bytes.AsSpan();

        // UTF-32 的 BOM 以 UTF-16 的 BOM 开头，必须先判四字节再判两字节
        if (span.StartsWith(Utf32LeBom))
        {
            return TryDecodeWith(span[4..], StrictUtf32Le, Utf32Le, hasBom: true, out snapshot);
        }

        if (span.StartsWith(Utf32BeBom))
        {
            return TryDecodeWith(span[4..], StrictUtf32Be, Utf32Be, hasBom: true, out snapshot);
        }

        if (span.StartsWith(Utf8Bom))
        {
            return TryDecodeWith(span[3..], StrictUtf8, Utf8, hasBom: true, out snapshot);
        }

        if (span.StartsWith(Utf16LeBom))
        {
            return TryDecodeWith(span[2..], StrictUtf16Le, Utf16Le, hasBom: true, out snapshot);
        }

        if (span.StartsWith(Utf16BeBom))
        {
            return TryDecodeWith(span[2..], StrictUtf16Be, Utf16Be, hasBom: true, out snapshot);
        }

        // 无 BOM：先 UTF-8（严格模式下的失败即说明不是 UTF-8），再按国内常见编码兜底
        return TryDecodeWith(span, StrictUtf8, Utf8, hasBom: false, out snapshot)
            || TryDecodeWith(span, StrictGb18030, Gb18030, hasBom: false, out snapshot);
    }

    /// <summary>
    /// 按指定编码与换行风格编码正文。
    /// </summary>
    /// <param name="text">编辑器里的正文（换行可能已被统一成 LF）。</param>
    /// <param name="encodingName">编码标识，必须来自 <see cref="TryDecode"/> 的识别结果。</param>
    /// <param name="hasBom">是否写回 BOM。</param>
    /// <param name="eol">目标换行风格。</param>
    /// <returns>待写入的字节。</returns>
    /// <exception cref="ArgumentException">编码标识不受支持。</exception>
    /// <exception cref="EncoderFallbackException">正文超出该编码的字符范围。</exception>
    public static byte[] Encode(string text, string encodingName, bool hasBom, string eol)
    {
        var (encoding, bom) = Resolve(encodingName);
        var body = encoding.GetBytes(NormalizeEol(text, eol));
        if (!hasBom || bom.Length == 0)
        {
            return body;
        }

        var result = new byte[bom.Length + body.Length];
        bom.CopyTo(result, 0);
        body.CopyTo(result, bom.Length);
        return result;
    }

    /// <summary>编码标识是否受支持（保存请求里的编码必须先过这一关）。</summary>
    /// <param name="encodingName">编码标识。</param>
    /// <returns>受支持返回 true。</returns>
    public static bool IsSupportedEncoding(string? encodingName)
        => encodingName is Utf8 or Utf16Le or Utf16Be or Utf32Le or Utf32Be or Gb18030;

    /// <summary>按首个出现的换行判定换行风格；没有换行时按 LF 处理。</summary>
    /// <param name="text">正文。</param>
    /// <returns><c>crlf</c> / <c>lf</c> / <c>cr</c>。</returns>
    public static string DetectEol(string text)
    {
        var crlf = text.IndexOf("\r\n", StringComparison.Ordinal);
        var lf = text.IndexOf('\n');
        var cr = text.IndexOf('\r');

        // 以最先出现的那一处为准：混合换行的文件按主流风格统一，不逐行保留
        if (crlf >= 0 && (lf < 0 || crlf <= lf) && (cr < 0 || crlf <= cr))
        {
            return EolCrLf;
        }

        if (lf >= 0 && (cr < 0 || lf < cr))
        {
            return EolLf;
        }

        return cr >= 0 ? EolCr : EolLf;
    }

    /// <summary>把正文里的换行统一成指定风格。</summary>
    /// <param name="text">正文。</param>
    /// <param name="eol">目标风格。</param>
    /// <returns>统一换行后的正文。</returns>
    public static string NormalizeEol(string text, string eol)
    {
        var unified = text.Replace("\r\n", "\n", StringComparison.Ordinal).Replace('\r', '\n');
        return eol switch
        {
            EolCrLf => unified.Replace("\n", "\r\n", StringComparison.Ordinal),
            EolCr => unified.Replace('\n', '\r'),
            _ => unified
        };
    }

    /// <summary>内容指纹：SHA-256 小写十六进制，用于保存前判断文件是否已被别的程序改写。</summary>
    /// <param name="bytes">文件字节。</param>
    /// <returns>十六进制摘要。</returns>
    public static string ComputeHash(byte[] bytes) => Convert.ToHexStringLower(SHA256.HashData(bytes));

    private static bool TryDecodeWith(
        ReadOnlySpan<byte> payload,
        Encoding encoding,
        string encodingName,
        bool hasBom,
        out WebTextSnapshot? snapshot)
    {
        snapshot = null;
        string text;
        try
        {
            text = encoding.GetString(payload);
        }
        catch (DecoderFallbackException)
        {
            return false;
        }

        // NUL 说明这不是文本（与预览接口的判定保持一致）
        if (text.Contains('\0'))
        {
            return false;
        }

        // 往返校验：能解出来不代表能原样写回，编码器有损（替换字符）时宁可不可编辑
        try
        {
            if (!encoding.GetBytes(text).AsSpan().SequenceEqual(payload))
            {
                return false;
            }
        }
        catch (EncoderFallbackException)
        {
            return false;
        }

        snapshot = new WebTextSnapshot(text, encodingName, hasBom, DetectEol(text));
        return true;
    }

    private static (Encoding Encoding, byte[] Bom) Resolve(string encodingName) => encodingName switch
    {
        Utf8 => (StrictUtf8, Utf8Bom),
        Utf16Le => (StrictUtf16Le, Utf16LeBom),
        Utf16Be => (StrictUtf16Be, Utf16BeBom),
        Utf32Le => (StrictUtf32Le, Utf32LeBom),
        Utf32Be => (StrictUtf32Be, Utf32BeBom),
        Gb18030 => (StrictGb18030, []),
        _ => throw new ArgumentException($"不支持的文本编码：{encodingName}", nameof(encodingName))
    };
}