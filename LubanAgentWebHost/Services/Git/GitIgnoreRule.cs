/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Git
*文件名：GitIgnoreRule
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/10
*描述：向 .gitignore 追加单条规则（已存在则跳过）
*
*****************************************************************************/

using System.Text;

namespace LubanAgentWebHost.Services.Git;

/// <summary>仓库根 .gitignore 的单条规则写入。</summary>
public static class GitIgnoreRule
{
    /// <summary>
    /// 追加一条规则；规则已存在（按行 Trim 后完全相等）时返回 false 且不改文件。
    /// 原文件末尾没有换行时先补换行；写入 UTF-8 无 BOM。
    /// </summary>
    public static bool Append(string gitignorePath, string rule)
    {
        var normalized = rule.Replace('\\', '/').Trim();
        if (normalized.Length == 0)
        {
            return false;
        }

        var existing = File.Exists(gitignorePath) ? File.ReadAllText(gitignorePath) : string.Empty;
        if (existing.Replace("\r\n", "\n").Split('\n')
            .Any(line => string.Equals(line.Trim(), normalized, StringComparison.Ordinal)))
        {
            return false;
        }

        var builder = new StringBuilder(existing);
        if (builder.Length > 0 && builder[^1] != '\n')
        {
            builder.Append('\n');
        }

        builder.Append(normalized).Append('\n');
        File.WriteAllText(gitignorePath, builder.ToString(), new UTF8Encoding(false));
        return true;
    }
}