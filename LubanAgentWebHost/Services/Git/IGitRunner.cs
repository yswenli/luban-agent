/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentWebHost.Services.Git
*文件名： IGitRunner
*描述：Git 管理页签的 git 进程调用封装接口（执行/超时/输出截断/取消）
*
*****************************************************************************/

namespace LubanAgentWebHost.Services.Git;

/// <summary>
/// 一次 git 子进程执行的结果。
/// </summary>
/// <param name="ExitCode">进程退出码；超时被杀时为 <c>-1</c>。</param>
/// <param name="StdOut">标准输出文本（最多 256KB，超出丢弃）。</param>
/// <param name="StdErr">标准错误文本（最多 256KB，超出丢弃；超时会追加超时提示）。</param>
/// <param name="Truncated">stdout 或 stderr 任一超过 256KB 被截断时为 true。</param>
public sealed record GitRunResult(int ExitCode, string StdOut, string StdErr, bool Truncated);

/// <summary>
/// git 进程调用封装：在指定仓库根下执行 git 命令，带超时、输出上限与取消支持。
/// </summary>
/// <remarks>
/// 参数经 <c>ArgumentList</c> 逐项传入子进程、不经 shell 拼接，杜绝命令注入；
/// 超时返回 <see cref="GitRunResult.ExitCode"/> 为 <c>-1</c>，外部取消抛
/// <see cref="OperationCanceledException"/>；找不到 git 可执行文件抛
/// <see cref="GitNotFoundException"/>。
/// </remarks>
public interface IGitRunner
{
    /// <summary>
    /// 在 <paramref name="repoRoot"/> 下执行 <c>git &lt;args&gt;</c>（等价 <c>git -C repoRoot args…</c>）。
    /// </summary>
    /// <param name="repoRoot">仓库根目录，不能为空白。</param>
    /// <param name="args">git 子命令及其参数，逐项独立传参；不能为空 null 或含空白项。</param>
    /// <param name="timeout">超时时间，超时后杀掉整个进程树并返回 ExitCode=-1。</param>
    /// <param name="ct">外部取消令牌，取消时杀掉进程树并抛 <see cref="OperationCanceledException"/>。</param>
    /// <returns>执行结果（退出码/标准输出/标准错误/是否截断）。</returns>
    Task<GitRunResult> RunAsync(string repoRoot, IReadOnlyList<string> args, TimeSpan timeout, CancellationToken ct = default);
}
