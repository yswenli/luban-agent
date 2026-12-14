/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Git
*文件名：GitCommitPlanner
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：Git 管理页签的勾选式统一提交命令计划纯函数（add/restore/commit 参数序列、MM 去重、冲突门禁）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services.Git;

/// <summary>
/// 勾选式统一提交的命令计划（纯函数，无 IO）。
/// </summary>
/// <remarks>
/// 依据 <see cref="GitStatusEntry"/> 三态与勾选集合生成<b>命令参数数组序列</b>：
/// 每项是一条 git 命令的参数列表（不含 <c>git</c> 与 <c>-C &lt;root&gt;</c>，由执行层补）。
/// 顺序为：勾选且未跟踪/未暂存的路径逐条 <c>add -- &lt;path&gt;</c>（按 entries 出现序）→
/// 未勾选且已暂存的路径逐条 <c>restore --staged -- &lt;path&gt;</c> → 末尾
/// <c>commit -m &lt;message&gt;</c>；同一路径多行（MM 复合态双行）按路径去重，add/restore 各只出一条。
/// 生成前校验：message 空白抛 <see cref="ArgumentException"/>、存在未解决冲突条目抛
/// <see cref="InvalidOperationException"/>、勾选了 entries 之外的路径抛 <see cref="ArgumentException"/>。
/// </remarks>
public static class GitCommitPlanner
{
    /// <summary>
    /// 按勾选集合生成统一提交的命令参数数组序列。
    /// </summary>
    /// <param name="entries">状态条目列表（含未跟踪/已暂存/未暂存/复合态）。</param>
    /// <param name="checkedPaths">勾选的路径集合（必须是 <paramref name="entries"/> 中路径的子集）。</param>
    /// <param name="message">提交说明（不可空白）。</param>
    /// <returns>命令参数数组序列：add* → restore* → commit。</returns>
    /// <exception cref="ArgumentNullException"><paramref name="entries"/> 或 <paramref name="checkedPaths"/> 为 null。</exception>
    /// <exception cref="ArgumentException"><paramref name="message"/> 为空白，或 <paramref name="checkedPaths"/> 含未知路径。</exception>
    /// <exception cref="InvalidOperationException"><paramref name="entries"/> 含未解决的合并冲突条目。</exception>
    public static IReadOnlyList<string[]> Plan(IReadOnlyList<GitStatusEntry> entries, IReadOnlyList<string> checkedPaths, string? message)
    {
        ArgumentNullException.ThrowIfNull(entries);
        ArgumentNullException.ThrowIfNull(checkedPaths);

        if (string.IsNullOrWhiteSpace(message))
        {
            throw new ArgumentException("提交说明不能为空。", nameof(message));
        }

        // 冲突门禁兜底：存在 Unmerged 条目时不允许生成提交序列
        if (entries.Any(e => e.Unmerged))
        {
            throw new InvalidOperationException("存在未解决的合并冲突，请先处理冲突后再提交。");
        }

        var entryPaths = new HashSet<string>(entries.Select(e => e.Path), StringComparer.Ordinal);
        foreach (var path in checkedPaths)
        {
            if (!entryPaths.Contains(path))
            {
                throw new ArgumentException($"勾选路径不在状态条目中：{path}", nameof(checkedPaths));
            }
        }

        var checkedSet = new HashSet<string>(checkedPaths, StringComparer.Ordinal);
        var plan = new List<string[]>();

        // 1. 勾选且未跟踪/未暂存 → add（按 entries 出现序，同路径去重）
        var added = new HashSet<string>(StringComparer.Ordinal);
        foreach (var entry in entries)
        {
            if (checkedSet.Contains(entry.Path) && (entry.Untracked || entry.Unstaged) && added.Add(entry.Path))
            {
                plan.Add(new[] { "add", "--", entry.Path });
            }
        }

        // 2. 未勾选且已暂存 → restore --staged（按 entries 出现序，同路径去重）
        var restored = new HashSet<string>(StringComparer.Ordinal);
        foreach (var entry in entries)
        {
            if (!checkedSet.Contains(entry.Path) && entry.Staged && restored.Add(entry.Path))
            {
                plan.Add(new[] { "restore", "--staged", "--", entry.Path });
            }
        }

        // 3. 末尾统一提交
        plan.Add(new[] { "commit", "-m", message! });
        return plan;
    }
}
