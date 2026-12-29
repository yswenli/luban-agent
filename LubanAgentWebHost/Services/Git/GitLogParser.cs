/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Git
*文件名：GitLogParser
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*创建时间：2026/12/10
*描述：git log --pretty 输出解析纯函数
*
*****************************************************************************/

namespace LubanAgentWebHost.Services.Git;

/// <summary>单条提交历史。</summary>
/// <param name="Hash">完整提交号。</param>
/// <param name="ShortHash">短提交号。</param>
/// <param name="Author">作者名。</param>
/// <param name="Date">作者时间（ISO 8601）。</param>
/// <param name="Subject">提交标题（<c>%s</c>）。</param>
/// <param name="Refs">指向该提交的引用列表（无则空）。</param>
/// <param name="Parents">父提交完整提交号列表（无则空）。</param>
/// <param name="Body">提交正文（<c>%b</c>，标题之外的多行说明；旧格式无该字段时为空串）。</param>
public sealed record GitLogEntry(
    string Hash,
    string ShortHash,
    string Author,
    string Date,
    string Subject,
    IReadOnlyList<string> Refs,
    IReadOnlyList<string> Parents,
    string Body);

/// <summary>
/// 解析 <c>git log --pretty=format:%H%x1f%h%x1f%an%x1f%aI%x1f%s[%x1f%D%x1f%P[%x1f%b]]%x1e</c> 输出。
/// 字段数 5（旧单文件历史）、7（仓库级，含 refs/parents）或 8（仓库级，末尾追加 body）均可解析。
/// </summary>
public static class GitLogParser
{
    private const char FieldSeparator = '\u001f';
    private const char RecordSeparator = '\u001e';

    /// <summary>按记录 / 字段分隔符解析；字段数不足 5 的记录跳过。</summary>
    public static IReadOnlyList<GitLogEntry> Parse(string? output)
    {
        if (string.IsNullOrWhiteSpace(output))
        {
            return Array.Empty<GitLogEntry>();
        }

        var entries = new List<GitLogEntry>();
        foreach (var raw in output.Split(RecordSeparator))
        {
            var record = raw.Trim('\r', '\n');
            if (record.Length == 0)
            {
                continue;
            }

            var fields = record.Split(FieldSeparator);
            if (fields.Length < 5)
            {
                continue;
            }

            var refs = ParseRefs(fields.Length > 5 ? fields[5] : string.Empty);
            var parents = ParseParents(fields.Length > 6 ? fields[6] : string.Empty);
            // body 固定在最后一个字段（%b 自身可含换行，但不会含 US 分隔符）；旧格式无此字段
            var body = fields.Length > 7 ? fields[7].Trim('\r', '\n') : string.Empty;
            entries.Add(new GitLogEntry(
                fields[0].Trim(),
                fields[1].Trim(),
                fields[2].Trim(),
                fields[3].Trim(),
                fields[4],
                refs,
                parents,
                body));
        }

        return entries;
    }

    /// <summary>解析 <code>%D</code>：去掉 <code>HEAD -&gt;</code> 前缀，按逗号拆分去空白。</summary>
    private static IReadOnlyList<string> ParseRefs(string raw)
    {
        if (string.IsNullOrWhiteSpace(raw))
        {
            return Array.Empty<string>();
        }

        var refs = raw
            .Split(',', StringSplitOptions.TrimEntries)
            .Select(item => item.Replace("HEAD -> ", string.Empty, StringComparison.Ordinal).Trim())
            .Where(item => item.Length > 0)
            .ToArray();
        return refs;
    }

    /// <summary>解析父提交字段：空白分隔，去空项。</summary>
    private static IReadOnlyList<string> ParseParents(string raw)
    {
        if (string.IsNullOrWhiteSpace(raw))
        {
            return Array.Empty<string>();
        }

        return raw
            .Split(' ', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries)
            .ToArray();
    }
}
