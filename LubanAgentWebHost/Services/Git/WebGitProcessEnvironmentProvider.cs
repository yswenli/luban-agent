/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Git
*文件名： WebGitProcessEnvironmentProvider
*版本号： V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/11
*描述：把会话用户已保存的 HTTPS 凭据提供给框架 git 工具的网络命令
*
*****************************************************************************/

namespace LubanAgentWebHost.Services.Git;

using LuBan.AIAgent.Tools.Git;

/// <summary>
/// 为 Agent 的 git 网络命令提供当前会话用户的 HTTPS 凭据（一次性 <c>GIT_CONFIG_GLOBAL</c>）。
/// </summary>
/// <remarks>
/// <para>
/// 只认「会话用户 + 仓库域名」已保存的凭据；未命中时返回 null，命令沿用宿主全局 git 配置
/// （<c>credential.helper</c>、代理、<c>insteadOf</c> 等）。
/// </para>
/// <para>
/// 命中时凭据只写进一次性临时 gitconfig（进程结束即删除），不进命令行参数、不写日志；
/// 命令输出交给 <see cref="Scope"/> 脱敏。
/// </para>
/// </remarks>
public sealed class WebGitProcessEnvironmentProvider : IGitProcessEnvironmentProvider
{
    /// <summary>
    /// 凭据查询委托：默认按「用户 + 协议 + 域名 + 端口」查库；
    /// <b>仅测试用</b>替换（避免单测依赖真实数据库）。
    /// </summary>
    internal static Func<string, string, string, int, Task<DbGitCredential?>> CredentialLookup { get; set; } =
        static (userId, scheme, host, port) => new GitCredentialRepository().GetAsync(userId, scheme, host, port);

    /// <inheritdoc />
    public async Task<IGitProcessEnvironment?> CreateAsync(
        GitProcessRequest request,
        CancellationToken cancellationToken = default)
    {
        var userId = request.UserId?.Trim();
        if (string.IsNullOrEmpty(userId))
        {
            return null;
        }

        var remote = request.Remote?.Trim();
        var remoteUrl = IsHttps(remote)
            ? remote
            : await ResolveRemoteUrlAsync(request.WorkingDirectory, remote, cancellationToken).ConfigureAwait(false);

        if (!IsHttps(remoteUrl)
            || !GitUrl.TryParse(remoteUrl, out var url)
            || !url.SupportsCredential)
        {
            return null;
        }

        var saved = await CredentialLookup(userId, url.Scheme, url.Host, url.Port).ConfigureAwait(false);
        if (saved is null)
        {
            return null;
        }

        var scope = await GitCredentialScope
            .CreateAsync(url, saved.UserName, saved.Secret, cancellationToken)
            .ConfigureAwait(false);

        return scope is null ? null : new Scope(scope, saved.UserName, saved.Secret);
    }

    /// <summary>是否 HTTPS 地址（唯一支持用户名 + 令牌的协议）。</summary>
    private static bool IsHttps(string? text) => !string.IsNullOrWhiteSpace(text)
        && text.StartsWith("https://", StringComparison.OrdinalIgnoreCase);

    /// <summary>
    /// 命令未显式给地址时，从仓库读 <c>remote get-url &lt;name&gt;</c>。
    /// </summary>
    /// <remarks>远端名也可能是 URL（非 HTTPS）：此时直接返回 null，避免把 URL 当远端名去查。</remarks>
    private static async Task<string?> ResolveRemoteUrlAsync(
        string? workingDirectory,
        string? remote,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(workingDirectory) || !Directory.Exists(workingDirectory))
        {
            return null;
        }

        if (LooksLikeUrl(remote))
        {
            return remote;
        }

        var name = string.IsNullOrWhiteSpace(remote) ? "origin" : remote;
        var git = new GitProcess(new LuBan.AIAgent.Infrastructure.ProcessRunner());
        var result = await git
            .RunRawAsync(workingDirectory, new[] { "remote", "get-url", name }, cancellationToken)
            .ConfigureAwait(false);

        return result.ExitCode == 0 ? result.StandardOutput.Trim() : null;
    }

    /// <summary>形如 <c>scheme://…</c> 或 <c>git@host:path</c> 的地址（不是远端名）。</summary>
    private static bool LooksLikeUrl(string? text) => !string.IsNullOrWhiteSpace(text)
        && (text.Contains("://", StringComparison.Ordinal)
            || text.StartsWith("git@", StringComparison.OrdinalIgnoreCase));

    /// <summary>一次性凭据环境：进程结束由框架 <c>using</c> 释放。</summary>
    private sealed class Scope : IGitProcessEnvironment
    {
        private readonly GitCredentialScope _scope;
        private readonly string _userName;
        private readonly string _secret;

        public Scope(GitCredentialScope scope, string userName, string secret)
        {
            _scope = scope;
            _userName = userName;
            _secret = secret;
            Environment = new Dictionary<string, string>(StringComparer.Ordinal)
            {
                ["GIT_CONFIG_GLOBAL"] = scope.ConfigPath,
                // 无终端可交互：认证失败立即返回，而不是挂起等输入
                ["GIT_TERMINAL_PROMPT"] = "0",
                ["GCM_INTERACTIVE"] = "Never",
            };
        }

        public IReadOnlyDictionary<string, string> Environment { get; }

        public string SanitizeOutput(string text) => GitCredentialScope.Sanitize(text, _userName, _secret);

        public void Dispose() => _scope.Dispose();
    }
}