/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Git
*文件名：GitStatusParser
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：Git 管理页签的 git status --porcelain 输出解析纯函数（XY 三态/rename 新路径/引号路径）
*
*****************************************************************************/

using System.Text;

namespace LubanAgentWebHost.Services.Git;

/// <summary>
/// <c>git status --porcelain</c> 单条状态（路径 + XY 状态码）。
/// </summary>
public sealed record GitStatusEntry(string Path, char X, char Y)
{
    /// <summary>未跟踪（<c>??</c>）。</summary>
    public bool Untracked => X == '?' && Y == '?';

    /// <summary>合并冲突（<c>DD</c>/<c>AU</c>/<c>UD</c>/<c>UA</c>/<c>DU</c>/<c>AA</c>/<c>UU</c>）。</summary>
    public bool Unmerged => (X, Y) is ('D', 'D') or ('A', 'U') or ('U', 'D') or ('U', 'A') or ('D', 'U') or ('A', 'A') or ('U', 'U');

    /// <summary>索引侧有变更（未跟踪除外）。</summary>
    public bool Staged => !Untracked && X != ' ';

    /// <summary>工作区侧有变更（未跟踪除外）。</summary>
    public bool Unstaged => !Untracked && Y != ' ';

    /// <summary>复合态（如 <c>MM</c>/<c>RM</c>）：索引与工作区均有变更。</summary>
    public bool Partial => Staged && Unstaged;
}

/// <summary>
/// <c>git status --porcelain</c> 输出解析（纯函数，无 IO）。
/// </summary>
/// <remarks>
/// 每行前两字符为 XY 状态码、第三字符为空格，其余为路径；rename/copy（X 或 Y 为
/// <c>R</c>/<c>C</c>）的 <c>old -&gt; new</c> 形态取最后一个 <c> -&gt; </c> 之后的新路径；
/// 路径可能被 C 风格引号包裹，做引号剥离与转义还原（含 <c>\n</c> 等常见转义与八进制字节）；
/// 空行/仅空白行跳过，null/空白输入返回空列表，XY 任意字符组合不抛异常。
/// </remarks>
public static class GitStatusParser
{
    /// <summary>rename/copy 行内旧路径与新路径的分隔符。</summary>
    private const string RenameSeparator = " -> ";

    /// <summary>
    /// 解析 <c>git status --porcelain</c> 输出为状态条目列表（保持输出顺序）。
    /// </summary>
    /// <param name="porcelainOutput">porcelain 原始输出（可为 null/空白）。</param>
    /// <returns>状态条目列表；输入为空白时为空列表。</returns>
    public static IReadOnlyList<GitStatusEntry> Parse(string? porcelainOutput)
    {
        if (string.IsNullOrWhiteSpace(porcelainOutput))
        {
            return Array.Empty<GitStatusEntry>();
        }

        var entries = new List<GitStatusEntry>();
        foreach (var rawLine in porcelainOutput.Split('\n'))
        {
            // 兼容 CRLF：行尾 \r 属于换行符而非路径内容
            var line = rawLine.TrimEnd('\r');
            if (string.IsNullOrWhiteSpace(line))
            {
                continue;
            }

            var x = line[0];
            var y = line.Length > 1 ? line[1] : ' ';
            var pathPart = line.Length > 3 ? line[3..] : string.Empty;

            if (IsRenameLike(x, y))
            {
                // 路径本身可能含 " -> "，按约定取最后一个分隔符之后的新路径
                var splitAt = pathPart.LastIndexOf(RenameSeparator, StringComparison.Ordinal);
                if (splitAt >= 0)
                {
                    pathPart = pathPart[(splitAt + RenameSeparator.Length)..];
                }
            }

            entries.Add(new GitStatusEntry(UnquotePath(pathPart), x, y));
        }

        return entries;
    }

    /// <summary>rename/copy 形态：X 或 Y 为 <c>R</c>（rename）或 <c>C</c>（copy）。</summary>
    private static bool IsRenameLike(char x, char y) => x is 'R' or 'C' || y is 'R' or 'C';

    /// <summary>
    /// 剥离路径两侧引号并还原 C 风格转义（<c>\"</c>/<c>\\</c>/<c>\t</c>/<c>\n</c> 等及八进制字节）。
    /// </summary>
    /// <remarks>
    /// 非引号路径原样返回；引号内八进制转义代表 UTF-8 原始字节（git <c>core.quotePath</c>
    /// 对非 ASCII 路径的输出形态），按字节流还原后再整体 UTF-8 解码。
    /// </remarks>
    private static string UnquotePath(string path)
    {
        if (path.Length < 2 || path[0] != '"' || path[^1] != '"')
        {
            return path;
        }

        var inner = path[1..^1];
        var bytes = new List<byte>(inner.Length);
        for (var i = 0; i < inner.Length; i++)
        {
            var c = inner[i];
            if (c != '\\' || i + 1 >= inner.Length)
            {
                AppendByte(bytes, c);
                continue;
            }

            i++;
            var escaped = inner[i];
            switch (escaped)
            {
                case '"': bytes.Add((byte)'"'); break;
                case '\\': bytes.Add((byte)'\\'); break;
                case 'a': bytes.Add(0x07); break;
                case 'b': bytes.Add(0x08); break;
                case 'f': bytes.Add(0x0C); break;
                case 'n': bytes.Add(0x0A); break;
                case 'r': bytes.Add(0x0D); break;
                case 't': bytes.Add(0x09); break;
                case 'v': bytes.Add(0x0B); break;
                default:
                    if (escaped is >= '0' and <= '7')
                    {
                        // 八进制转义（1~3 位），值为单个原始字节
                        var value = escaped - '0';
                        var digits = 1;
                        while (digits < 3 && i + 1 < inner.Length && inner[i + 1] is >= '0' and <= '7')
                        {
                            i++;
                            value = value * 8 + (inner[i] - '0');
                            digits++;
                        }

                        bytes.Add((byte)value);
                    }
                    else
                    {
                        // 未知转义：保留转义后的字面字符
                        AppendByte(bytes, escaped);
                    }
                    break;
            }
        }

        return Encoding.UTF8.GetString(bytes.ToArray());
    }

    /// <summary>按字符追加为原始字节（ASCII 直存，其余走 UTF-8 编码）。</summary>
    private static void AppendByte(List<byte> bytes, char c)
    {
        if (c < 0x80)
        {
            bytes.Add((byte)c);
        }
        else
        {
            bytes.AddRange(Encoding.UTF8.GetBytes(new[] { c }));
        }
    }
}
