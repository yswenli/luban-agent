/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services
*文件名：WebFileMerge
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
*描述：目录覆盖时的合并（纯逻辑，便于单测）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services;

/// <summary>
/// 目录覆盖的合并规则。
/// </summary>
/// <remarks>
/// <para>
/// 「覆盖目录」不是删掉目标再放进去：目标目录下已有的其它内容必须保留。规则是逐层合并——
/// 独有子目录整棵移入，同名子目录递归合并，同名文件用源文件覆盖。
/// </para>
/// <para>
/// 合并会在执行前先收集会被覆盖的文件清单（<see cref="CollectConflicts"/>），
/// 由调用方先向用户确认，避免一次移动静默替换掉多份内容。
/// </para>
/// <para>
/// 合并沿目标已有的目录写入，因此目标一侧出现符号链接时直接拒绝：否则会写到工作区之外。
/// </para>
/// </remarks>
public static class WebFileMerge
{
    /// <summary>
    /// 列出合并时会被覆盖的文件（相对目标目录的路径，分隔符为 <c>/</c>）。
    /// </summary>
    /// <param name="sourceDirectory">要移入的源目录绝对路径。</param>
    /// <param name="targetDirectory">已存在的目标目录绝对路径。</param>
    /// <returns>会被同名文件覆盖的条目；按遍历顺序排列。</returns>
    /// <exception cref="InvalidOperationException">源目录与目标目录存在类型冲突或符号链接。</exception>
    public static IReadOnlyList<string> CollectConflicts(string sourceDirectory, string targetDirectory)
    {
        var conflicts = new List<string>();
        Walk(string.Empty);
        return conflicts;

        void Walk(string prefix)
        {
            foreach (var file in Directory.EnumerateFiles(Path.Combine(sourceDirectory, ToOsPath(prefix))))
            {
                var relative = prefix + Path.GetFileName(file);

                if (Directory.Exists(Path.Combine(targetDirectory, ToOsPath(relative))))
                {
                    throw new InvalidOperationException($"目标位置已有同名目录，无法合并文件「{relative}」");
                }

                if (File.Exists(Path.Combine(targetDirectory, ToOsPath(relative))))
                {
                    conflicts.Add(relative);
                }
            }

            foreach (var directory in Directory.EnumerateDirectories(Path.Combine(sourceDirectory, ToOsPath(prefix))))
            {
                EnsureNotReparsePoint(directory);

                var relative = prefix + Path.GetFileName(directory) + "/";
                var target = Path.Combine(targetDirectory, ToOsPath(relative));

                if (File.Exists(target))
                {
                    throw new InvalidOperationException($"目标位置已有同名文件，无法合并目录「{relative.TrimEnd('/')}」");
                }

                if (Directory.Exists(target))
                {
                    EnsureNotReparsePoint(target);
                    Walk(relative);
                }
            }
        }
    }

    /// <summary>
    /// 把源目录合并进已存在的目标目录，并删除源目录。
    /// </summary>
    /// <param name="sourceDirectory">源目录绝对路径。</param>
    /// <param name="targetDirectory">目标目录绝对路径（必须已存在）。</param>
    /// <returns>移动的文件数。</returns>
    /// <exception cref="InvalidOperationException">目录结构存在类型冲突或符号链接。</exception>
    public static int MoveInto(string sourceDirectory, string targetDirectory)
    {
        var moved = 0;

        foreach (var file in Directory.EnumerateFiles(sourceDirectory))
        {
            File.Move(file, Path.Combine(targetDirectory, Path.GetFileName(file)), overwrite: true);
            moved++;
        }

        foreach (var directory in Directory.EnumerateDirectories(sourceDirectory))
        {
            EnsureNotReparsePoint(directory);

            var name = Path.GetFileName(directory);
            var target = Path.Combine(targetDirectory, name);

            if (File.Exists(target))
            {
                throw new InvalidOperationException($"目标位置已有同名文件，无法合并目录「{name}」");
            }

            if (Directory.Exists(target))
            {
                EnsureNotReparsePoint(target);
                moved += MoveInto(directory, target);
            }
            else
            {
                Directory.Move(directory, target);
            }
        }

        Directory.Delete(sourceDirectory, recursive: false);
        return moved;
    }

    /// <summary>目录是否是符号链接 / junction。</summary>
    /// <param name="path">目录绝对路径。</param>
    /// <returns>是重解析点时返回 true。</returns>
    public static bool IsReparsePoint(string path)
        => new DirectoryInfo(path).Attributes.HasFlag(FileAttributes.ReparsePoint);

    /// <summary>合并会穿过该目录写入：是符号链接时直接拒绝。</summary>
    private static void EnsureNotReparsePoint(string path)
    {
        if (IsReparsePoint(path))
        {
            throw new InvalidOperationException("目录里包含符号链接，无法合并");
        }
    }

    /// <summary>合并路径里统一用 <c>/</c>，拼到磁盘路径前换回本机分隔符。</summary>
    private static string ToOsPath(string relative)
        => relative.Replace('/', Path.DirectorySeparatorChar);
}