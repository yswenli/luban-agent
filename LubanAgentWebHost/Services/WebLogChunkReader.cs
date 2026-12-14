/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.NET 10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebLogChunkReader
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：大日志文件的分段读取（字节窗口 / 尾部 / 行定位）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 日志文件分段读取器。
/// </summary>
/// <remarks>
/// 只做文件字节层面的读取与切行，不依赖 WebApi / 鉴权，便于用临时文件做单元测试。
/// 读取句柄带 <see cref="FileShare.Delete"/>：Windows 上否则会阻塞框架自身的滚动（File.Move）。
/// </remarks>
public static class WebLogChunkReader
{
    private const int BomLength = 3;
    private const int MaxChunkBytes = 512 * 1024;
    private const int MinChunkBytes = 32 * 1024;
    private const int MaxTotalRead = 1024 * 1024;
    private const int TailBytes = 128 * 1024;
    private const int ProbeBytes = 64 * 1024;

    private static readonly UTF8Encoding StrictUtf8 = new(encoderShouldEmitUTF8Identifier: false, throwOnInvalidBytes: true);

    /// <summary>
    /// 读取一个分段。
    /// </summary>
    /// <param name="path">文件绝对路径（调用方已完成白名单校验）。</param>
    /// <param name="offset">起始字节偏移（仅普通分段使用）。</param>
    /// <param name="limit">目标字节窗口；夹取到 32 KB–512 KB。</param>
    /// <param name="tail">是否读取末尾窗口。</param>
    /// <param name="line">可选的行号（1 起）；提供时按行定位。</param>
    /// <returns>分段结果。</returns>
    public static LogChunkDto Read(string path, long offset, int limit, bool tail, int? line)
    {
        using var stream = new FileStream(
            path,
            FileMode.Open,
            FileAccess.Read,
            FileShare.ReadWrite | FileShare.Delete,
            64 * 1024,
            FileOptions.SequentialScan);
        var total = stream.Length;
        if (total == 0)
        {
            return new LogChunkDto(0, 0, 0, true, false, line is null ? null : 1, []);
        }

        long start;
        int? startLine = null;

        if (line is > 0)
        {
            (start, startLine) = LocateLine(stream, line.Value);
        }
        else if (tail)
        {
            start = Math.Max(0, total - TailBytes);
            if (start > 0 && !IsAtLineStart(stream, start))
            {
                start = AlignForwardToNewline(stream, start, total);
            }
        }
        else
        {
            start = Math.Clamp(offset, 0, total);
            if (start == 0)
            {
                startLine = 1;
            }
        }

        if (start >= total)
        {
            return new LogChunkDto(start, total, total, true, false, startLine, []);
        }

        // 文件由 StreamWriter 创建，开头带 UTF-8 BOM；只在从 0 开始时剥掉，避免首行 JSON 解析失败。
        if (start == 0 && HasBom(stream, total))
        {
            start = BomLength;
        }

        if (start >= total)
        {
            return new LogChunkDto(start, total, total, true, false, startLine, []);
        }

        var window = Math.Clamp(limit, MinChunkBytes, MaxChunkBytes);
        var bufferSize = (int)Math.Min(
            MaxTotalRead,
            Math.Min(total - start, (long)window * 2));
        if (bufferSize <= 0)
        {
            return new LogChunkDto(start, total, total, true, false, startLine, []);
        }

        var buffer = new byte[bufferSize];
        stream.Position = start;
        var read = ReadFully(stream, buffer, 0, Math.Min(window, bufferSize));
        if (read <= 0)
        {
            return new LogChunkDto(start, total, total, true, false, startLine, []);
        }

        var newlineIndex = LastIndexOfNewline(buffer, read);

        if (newlineIndex < 0 && read < bufferSize && start + read < total)
        {
            read += ReadFully(stream, buffer, read, bufferSize - read);
            newlineIndex = LastIndexOfNewline(buffer, read);
        }

        if (newlineIndex >= 0)
        {
            var end = newlineIndex + 1;
            var text = DecodeLenient(buffer, end);
            var lines = SplitLines(text);
            var next = start + end;
            return new LogChunkDto(start, next, total, next >= total, false, startLine, lines);
        }

        // 整个可读窗口都没有换行：按 UTF-8 边界截断，保证前进且不产生半个字符。
        var (longLine, used) = DecodeLongLine(buffer, read);
        if (used <= 0)
        {
            used = Math.Min(read, 1);
            longLine = string.Empty;
        }

        var nextOffset = Math.Min(total, start + used);
        return new LogChunkDto(start, nextOffset, total, nextOffset >= total, true, startLine, [longLine]);
    }

    /// <summary>
    /// 定位第 <paramref name="targetLine"/> 行的行首。
    /// </summary>
    /// <param name="stream">可定位的文件流。</param>
    /// <param name="targetLine">目标行号（1 起）。</param>
    /// <returns>实际行首偏移与夹取后的行号。</returns>
    private static (long Offset, int Line) LocateLine(Stream stream, int targetLine)
    {
        if (targetLine <= 1)
        {
            return (0, 1);
        }

        stream.Position = 0;
        var buffer = new byte[ProbeBytes];
        long position = 0;
        long lineStart = 0;
        var lineNumber = 1;
        long lastContentStart = 0;
        var lastContentLine = 1;
        int read;

        while ((read = stream.Read(buffer, 0, buffer.Length)) > 0)
        {
            for (var index = 0; index < read; index++)
            {
                if (buffer[index] != (byte)'\n')
                {
                    continue;
                }

                if (lineNumber == targetLine)
                {
                    return (lineStart, lineNumber);
                }

                // 空行不算「最后一行」；越界时夹到最后一个有内容的行。
                if (position + index > lineStart)
                {
                    lastContentStart = lineStart;
                    lastContentLine = lineNumber;
                }

                lineNumber++;
                lineStart = position + index + 1;
            }

            position += read;
        }

        if (lineStart < stream.Length)
        {
            lastContentStart = lineStart;
            lastContentLine = lineNumber;
        }

        return (lastContentStart, lastContentLine);
    }

    /// <summary>
    /// 尾部窗口在必要时跳过被截断的首行；窗口内没有换行时退到下一个 UTF-8 码点边界。
    /// </summary>
    private static long AlignForwardToNewline(Stream stream, long start, long total)
    {
        if (IsAtLineStart(stream, start))
        {
            return start;
        }

        stream.Position = start;
        var probeLength = (int)Math.Min(ProbeBytes, total - start);
        var probe = new byte[probeLength];
        var read = ReadFully(stream, probe, 0, probeLength);

        for (var index = 0; index < read; index++)
        {
            if (probe[index] == (byte)'\n')
            {
                return start + index + 1;
            }
        }

        // 没有换行：至少不要从多字节字符的中间开始。
        var skip = 0;
        while (skip < read && (probe[skip] & 0xC0) == 0x80)
        {
            skip++;
        }

        return start + skip;
    }

    private static bool IsAtLineStart(Stream stream, long start)
    {
        if (start <= 0)
        {
            return true;
        }

        stream.Position = start - 1;
        return stream.ReadByte() == '\n';
    }

    private static bool HasBom(Stream stream, long total)
    {
        if (total < BomLength)
        {
            return false;
        }

        var probe = new byte[BomLength];
        stream.Position = 0;
        var read = ReadFully(stream, probe, 0, BomLength);
        return read == BomLength
            && probe[0] == 0xEF
            && probe[1] == 0xBB
            && probe[2] == 0xBF;
    }

    private static int ReadFully(Stream stream, byte[] buffer, int offset, int count)
    {
        var total = 0;
        while (total < count)
        {
            var read = stream.Read(buffer, offset + total, count - total);
            if (read <= 0)
            {
                break;
            }

            total += read;
        }

        return total;
    }

    private static int LastIndexOfNewline(byte[] buffer, int count)
    {
        for (var index = count - 1; index >= 0; index--)
        {
            if (buffer[index] == (byte)'\n')
            {
                return index;
            }
        }

        return -1;
    }

    private static string DecodeLenient(byte[] buffer, int count)
    {
        try
        {
            return StrictUtf8.GetString(buffer, 0, count);
        }
        catch (DecoderFallbackException)
        {
            // 日志里可能有损坏字节；此时用替换字符比整段失败更有用。
            return Encoding.UTF8.GetString(buffer, 0, count);
        }
    }

    private static (string Text, int Used) DecodeLongLine(byte[] buffer, int count)
    {
        for (var trim = 0; trim < 4 && count - trim > 0; trim++)
        {
            try
            {
                return (StrictUtf8.GetString(buffer, 0, count - trim), count - trim);
            }
            catch (DecoderFallbackException)
            {
                // 继续向前回退 1–3 字节，直到落在完整码点边界。
            }
        }

        return (Encoding.UTF8.GetString(buffer, 0, count), count);
    }

    private static IReadOnlyList<string> SplitLines(string text)
    {
        var parts = text.Split('\n');
        var lines = new List<string>(parts.Length);
        for (var index = 0; index < parts.Length; index++)
        {
            // 末尾换行会产生一个空段，不作为额外日志行返回。
            if (index == parts.Length - 1 && parts[index].Length == 0)
            {
                break;
            }

            var line = parts[index];
            if (line.EndsWith('\r'))
            {
                line = line[..^1];
            }

            lines.Add(line);
        }

        return lines;
    }
}