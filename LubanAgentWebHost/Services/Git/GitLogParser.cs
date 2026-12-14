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
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/10
*描述：git log --pretty 输出解析纯函数
*
*****************************************************************************/

namespace LubanAgentWebHost.Services.Git;

/// <summary>单条提交历史。</summary>
public sealed record GitLogEntry(string Hash, string ShortHash, string Author, string Date, string Subject);

/// <summary>
/// 解析 <c>git log --pretty=format:%H%x1f%h%x1f%an%x1f%aI%x1f%s%x1e</c> 输出。
/// </summary>
public static class GitLogParser
{
    private const char FieldSeparator = '\u001f';
    private const char RecordSeparator = '\u001e';

    /// <summary>按记录 / 字段分隔符解析；空记录或字段数不为 5 的记录跳过。</summary>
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
            if (fields.Length != 5)
            {
                continue;
            }

            entries.Add(new GitLogEntry(
                fields[0].Trim(),
                fields[1].Trim(),
                fields[2].Trim(),
                fields[3].Trim(),
                fields[4]));
        }

        return entries;
    }
}