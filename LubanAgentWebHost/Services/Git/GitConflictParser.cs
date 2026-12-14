/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Git
*文件名：GitConflictParser
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：Git 管理页签的冲突标记切块与解决写回纯函数（冲突块解析/diff3 基线跳过/取舍写回）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services.Git;

/// <summary>
/// 冲突解决取舍：<c>Ours</c> 我们侧、<c>Theirs</c> 传入侧、<c>Both</c> 我们侧后接传入侧。
/// </summary>
public enum ConflictSide
{
    /// <summary>我们侧（<c>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</c> 与分隔标记之间）。</summary>
    Ours,

    /// <summary>传入侧（分隔标记与 <c>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</c> 之间）。</summary>
    Theirs,

    /// <summary>两侧都要：Ours 后接 Theirs。</summary>
    Both,
}

/// <summary>
/// 一个冲突标记段（<c>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</c> … <c>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</c>）的切块结果。
/// </summary>
/// <param name="StartLine">1 基 <c>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</c> 头行所在行号。</param>
/// <param name="Ours">我们侧内容行（OldNo/NewNo 为 null、Kind=<c>ctx</c>）。</param>
/// <param name="Theirs">传入侧内容行（OldNo/NewNo 为 null、Kind=<c>ctx</c>）。</param>
public sealed record ConflictBlock(int StartLine, IReadOnlyList<DiffLine> Ours, IReadOnlyList<DiffLine> Theirs);

/// <summary>
/// 合并冲突标记解析与解决写回（纯函数，无 IO）。
/// </summary>
/// <remarks>
/// 识别标准合并标记段：<c>&lt;&lt;&lt;&lt;&lt;&lt;&lt; </c> 开始（头行可带 HEAD/分支名）→ 我们侧内容行 →
/// <c>|||||||</c> 可选基线段（diff3 风格，基线内容跳过不产出）→ <c>=======</c> → 传入侧内容行 →
/// <c>&gt;&gt;&gt;&gt;&gt;&gt;&gt; </c> 结束；多个块依次解析，普通行不产出；null/空输入返回空列表；
/// 未闭合/残缺标记（缺 <c>=======</c> 或 <c>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</c>）抛 <see cref="FormatException"/>。
/// <see cref="Apply"/> 将每个标记段整体替换为所选侧内容（Both=Ours 后接 Theirs），
/// 按 StartLine 降序替换避免位移，替换后原文不再残留任何冲突标记（输出再 Parse 得空列表）。
/// </remarks>
public static class GitConflictParser
{
    /// <summary>冲突段定位（含 1 基结束行号，供写回整体替换用）。</summary>
    private sealed record ConflictSegment(int StartLine, int EndLine, IReadOnlyList<DiffLine> Ours, IReadOnlyList<DiffLine> Theirs);

    /// <summary>
    /// 将冲突标记原文切块为冲突块列表（保持原文顺序）。
    /// </summary>
    /// <param name="content">含冲突标记的原文（可为 null/空）。</param>
    /// <returns>冲突块列表；输入为空或无标记时为空列表。</returns>
    /// <exception cref="FormatException">冲突标记未闭合/残缺（缺 <c>=======</c> 或 <c>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</c>）。</exception>
    public static IReadOnlyList<ConflictBlock> Parse(string? content)
    {
        return ParseSegments(content)
            .Select(segment => new ConflictBlock(segment.StartLine, segment.Ours, segment.Theirs))
            .ToList();
    }

    /// <summary>
    /// 将每个冲突标记段整体替换为所选侧内容（Ours=我们侧、Theirs=传入侧、Both=Ours 后接 Theirs）。
    /// </summary>
    /// <param name="content">含冲突标记的原文。</param>
    /// <param name="blocks">同一 <paramref name="content"/> 的 <see cref="Parse"/> 结果。</param>
    /// <param name="choices">与 <paramref name="blocks"/> 一一对应的取舍。</param>
    /// <returns>替换后的全文；不再残留任何冲突标记。</returns>
    /// <exception cref="ArgumentException">blocks 与 choices 数量不一致，或块与 content 的冲突块对不上/越界。</exception>
    public static string Apply(string content, IReadOnlyList<ConflictBlock> blocks, IReadOnlyList<ConflictSide> choices)
    {
        if (content is null)
        {
            throw new ArgumentNullException(nameof(content));
        }
        if (blocks is null)
        {
            throw new ArgumentNullException(nameof(blocks));
        }
        if (choices is null)
        {
            throw new ArgumentNullException(nameof(choices));
        }
        if (blocks.Count != choices.Count)
        {
            throw new ArgumentException("blocks 与 choices 数量必须一致。", nameof(blocks));
        }

        var segments = ParseSegments(content);
        if (segments.Count != blocks.Count)
        {
            throw new ArgumentException("blocks 数量与 content 中的冲突块数量不一致。", nameof(blocks));
        }

        // StartLine → EndLine，取走即占用，顺带挡住重复 StartLine。
        var endLineByStart = segments.ToDictionary(segment => segment.StartLine, segment => segment.EndLine);
        var replacements = new List<(ConflictBlock Block, ConflictSide Choice, int EndLine)>();
        for (int i = 0; i < blocks.Count; i++)
        {
            var block = blocks[i];
            if (block is null || !endLineByStart.Remove(block.StartLine, out var endLine))
            {
                throw new ArgumentException($"blocks[{i}] 的 StartLine 越界或与 content 的冲突块对不上。", nameof(blocks));
            }
            replacements.Add((block, choices[i], endLine));
        }

        // 按 StartLine 降序整体替换，避免前面的替换位移后面的行号。
        var resultLines = new List<string>(content.Split('\n'));
        foreach (var (block, choice, endLine) in replacements.OrderByDescending(item => item.Block.StartLine))
        {
            int startIdx = block.StartLine - 1;
            var crlf = resultLines[startIdx].EndsWith('\r');
            var chosenLines = BuildReplacement(block, choice, crlf);
            resultLines.RemoveRange(startIdx, endLine - block.StartLine + 1);
            resultLines.InsertRange(startIdx, chosenLines);
        }

        return string.Join("\n", resultLines);
    }

    /// <summary>
    /// 按状态机解析冲突段（含结束行号），普通行不产出。
    /// </summary>
    private static List<ConflictSegment> ParseSegments(string? content)
    {
        var segments = new List<ConflictSegment>();
        if (string.IsNullOrWhiteSpace(content))
        {
            return segments;
        }

        int startLine = 0;
        List<DiffLine>? ours = null;
        List<DiffLine>? theirs = null;
        var inBaseline = false;
        var inTheirs = false;

        var rawLines = content.Split('\n');
        for (int i = 0; i < rawLines.Length; i++)
        {
            var line = rawLines[i].TrimEnd('\r');
            int lineNo = i + 1;

            if (ours is null)
            {
                if (IsStartMarker(line))
                {
                    startLine = lineNo;
                    ours = new List<DiffLine>();
                    theirs = new List<DiffLine>();
                    inBaseline = false;
                    inTheirs = false;
                }
                continue;
            }

            if (inTheirs)
            {
                if (IsEndMarker(line))
                {
                    segments.Add(new ConflictSegment(startLine, lineNo, ours, theirs!));
                    ours = null;
                    theirs = null;
                }
                else if (IsStartMarker(line))
                {
                    throw new FormatException($"第 {lineNo} 行冲突标记残缺：前一块缺少 ======= 或 >>>>>>>。");
                }
                else
                {
                    theirs!.Add(new DiffLine(null, null, "ctx", line));
                }
                continue;
            }

            // 我们侧或 diff3 基线段
            if (IsSeparator(line))
            {
                inTheirs = true;
            }
            else if (IsStartMarker(line) || IsEndMarker(line))
            {
                throw new FormatException($"第 {lineNo} 行冲突标记残缺：缺少 ======= 或 >>>>>>>。");
            }
            else if (IsBaselineMarker(line))
            {
                inBaseline = true;
            }
            else if (!inBaseline)
            {
                ours.Add(new DiffLine(null, null, "ctx", line));
            }
        }

        if (ours is not null)
        {
            throw new FormatException(inTheirs
                ? "冲突标记残缺：缺少结束标记 >>>>>>>。"
                : "冲突标记残缺：缺少分隔标记 =======。");
        }

        return segments;
    }

    /// <summary>
    /// 组装替换行：Both 为 Ours 后接 Theirs；CRLF 原文补齐行尾 <c>\r</c>。
    /// </summary>
    private static List<string> BuildReplacement(ConflictBlock block, ConflictSide choice, bool crlf)
    {
        IEnumerable<DiffLine> chosen = choice switch
        {
            ConflictSide.Ours => block.Ours,
            ConflictSide.Theirs => block.Theirs,
            ConflictSide.Both => block.Ours.Concat(block.Theirs),
            _ => throw new ArgumentOutOfRangeException(nameof(choice)),
        };

        var suffix = crlf ? "\r" : string.Empty;
        return chosen.Select(line => line.Text + suffix).ToList();
    }

    /// <summary>冲突起始标记：<c>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</c>（其后可带空格 + HEAD/分支名）。</summary>
    private static bool IsStartMarker(string line) => IsMarker(line, '<');

    /// <summary>冲突结束标记：<c>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</c>（其后可带空格 + HEAD/分支名）。</summary>
    private static bool IsEndMarker(string line) => IsMarker(line, '>');

    /// <summary>diff3 基线段标记：<c>|||||||</c>（其后可带空格 + 基线名）。</summary>
    private static bool IsBaselineMarker(string line) => IsMarker(line, '|');

    /// <summary>冲突分隔标记：<c>=======</c>（固定 7 个等号）。</summary>
    private static bool IsSeparator(string line) => line == "=======";

    /// <summary>7 个相同标记符后跟行尾或空格（标签）。</summary>
    private static bool IsMarker(string line, char marker)
    {
        if (line.Length < 7)
        {
            return false;
        }
        for (int i = 0; i < 7; i++)
        {
            if (line[i] != marker)
            {
                return false;
            }
        }
        return line.Length == 7 || line[7] == ' ';
    }
}
