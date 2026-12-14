/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Git
*文件名：IGitRunner
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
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

    /// <summary>
    /// 在 <paramref name="repoRoot"/> 下执行 <c>git &lt;args&gt;</c>，并注入 HTTPS 凭据
    /// （一次性 <c>http.&lt;url&gt;.extraHeader</c>，命令结束即删）。
    /// </summary>
    /// <remarks>用于需要访问远端的命令（<c>pull</c> / <c>push</c>）：容器内没有终端也没有凭据助手，
    /// 不注入就只能退化成交互式提示并失败。</remarks>
    /// <param name="repoRoot">仓库根目录，不能为空白。</param>
    /// <param name="args">git 子命令及其参数，逐项独立传参。</param>
    /// <param name="timeout">超时时间，超时后杀掉整个进程树并返回 ExitCode=-1。</param>
    /// <param name="url">远端地址解析结果（必须是支持用户名 + 令牌的协议）。</param>
    /// <param name="userName">凭据用户名。</param>
    /// <param name="secret">凭据密码 / 访问令牌。</param>
    /// <param name="ct">外部取消令牌。</param>
    /// <returns>执行结果（标准输出 / 标准错误已按凭据脱敏）。</returns>
    Task<GitRunResult> RunWithCredentialAsync(
        string repoRoot,
        IReadOnlyList<string> args,
        TimeSpan timeout,
        GitUrlInfo url,
        string userName,
        string secret,
        CancellationToken ct = default);
}
