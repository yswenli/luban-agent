/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Git
*文件名：GitDiffAnnotator
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：Git 管理页签的统一 diff 双行号标注纯函数（hunk 头解析/新旧行号递增/文件头忽略）
*
*****************************************************************************/

using System.Text.RegularExpressions;

namespace LubanAgentWebHost.Services.Git;

/// <summary>
/// 统一 diff 单行标注（新旧行号 + 行类型 + 去标记内容）。
/// </summary>
/// <param name="OldNo">旧行号（<c>add</c>/hunk 行为 null）。</param>
/// <param name="NewNo">新行号（<c>del</c>/hunk 行为 null）。</param>
/// <param name="Kind">行类型：<c>hunk</c>/<c>add</c>/<c>del</c>/<c>ctx</c>。</param>
/// <param name="Text">内容：add/del/ctx 去掉首字符标记后的文本，hunk 行为整行原文。</param>
public sealed record DiffLine(int? OldNo, int? NewNo, string Kind, string Text);

/// <summary>
/// <c>git diff</c> 统一 diff（unified diff）双行号标注（纯函数，无 IO）。
/// </summary>
/// <remarks>
/// 识别 hunk 头 <c>@@ -a[,b] +c[,d] @@</c>（含尾部可选上下文文字，整行为 Text、行号为 null）；
/// hunk 体逐行：<c>+</c> → <c>add</c>（仅 NewNo 递增）、<c>-</c> → <c>del</c>（仅 OldNo 递增）、
/// 空格开头 → <c>ctx</c>（两者递增）；<c>\ No newline at end of file</c> 跳过不产出；
/// 文件头（<c>diff --git</c>/<c>index</c>/<c>---</c>/<c>+++</c> 等首个 hunk 头之前的行）全部忽略；
/// 多 hunk 时计数器按各 hunk 头的 a/c 值重新起算；hunk 体中的畸形行按 <c>ctx</c> 处理，
/// hunk 头正则未命中且当前无活动 hunk 的行忽略；null/空输入返回空列表，任何输入不抛异常。
/// </remarks>
public static class GitDiffAnnotator
{
    /// <summary>hunk 头：<c>@@ -a[,b] +c[,d] @@</c>（尾部可带上下文文字）。</summary>
    private static readonly Regex HunkHeaderRegex = new(
        @"^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@",
        RegexOptions.Compiled);

    /// <summary>
    /// 将统一 diff 标注为双行号行列表（保持原文顺序）。
    /// </summary>
    /// <param name="unifiedDiff">统一 diff 原文（可为 null/空）。</param>
    /// <returns>标注行列表；输入为空时为空列表。</returns>
    public static IReadOnlyList<DiffLine> Annotate(string? unifiedDiff)
    {
        if (string.IsNullOrWhiteSpace(unifiedDiff))
        {
            return Array.Empty<DiffLine>();
        }

        var result = new List<DiffLine>();
        int? oldNo = null;
        int? newNo = null;

        foreach (var rawLine in unifiedDiff.Split('\n'))
        {
            var line = rawLine.TrimEnd('\r');

            if (line.StartsWith('\\'))
            {
                continue;
            }

            var match = HunkHeaderRegex.Match(line);
            if (match.Success)
            {
                oldNo = int.Parse(match.Groups[1].Value);
                newNo = int.Parse(match.Groups[3].Value);
                result.Add(new DiffLine(null, null, "hunk", line));
                continue;
            }

            if (oldNo is null)
            {
                continue;
            }

            if (line.StartsWith('+'))
            {
                result.Add(new DiffLine(null, newNo, "add", line[1..]));
                newNo++;
            }
            else if (line.StartsWith('-'))
            {
                result.Add(new DiffLine(oldNo, null, "del", line[1..]));
                oldNo++;
            }
            else if (line.StartsWith(' '))
            {
                result.Add(new DiffLine(oldNo, newNo, "ctx", line[1..]));
                oldNo++;
                newNo++;
            }
            else
            {
                result.Add(new DiffLine(oldNo, newNo, "ctx", line));
                oldNo++;
                newNo++;
            }
        }

        return result;
    }
}
