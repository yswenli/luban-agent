/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*机器名称：WALLE
*Author：yswenli
*命名空间：LubanAgentCore.Services
*文件名： GitCredentialScope
*版本号： V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/11
*描述：一次性 git HTTPS 凭据配置：临时 gitconfig + Basic 认证头，用完即删
*
*****************************************************************************/

namespace LubanAgentCore.Services;

/// <summary>
/// 一次性 git 配置：把 HTTPS 用户名 / 令牌写成 <c>http.&lt;url&gt;.extraHeader</c>（Basic 认证头），
/// 通过 <c>GIT_CONFIG_GLOBAL</c> 交给子进程，<see cref="Dispose"/> 时删除临时目录。
/// </summary>
/// <remarks>
/// <para>
/// 凭据不拼进 URL、不进命令行参数、不写日志。用户原有全局配置（代理 / 证书 / insteadOf）
/// 通过 <c>[include]</c> 保留回来。
/// </para>
/// <para>
/// 调用方还需清空凭据助手（<c>-c credential.helper=</c>）并设 <c>GIT_TERMINAL_PROMPT=0</c>，
/// 保证认证失败立刻返回而不是弹窗或等待输入；同一份配置可被多个执行器复用
/// （<see cref="GitProcess"/>、WebHost 的 Git 面板执行器与 Agent 的 git 工具）。
/// </para>
/// </remarks>
public sealed class GitCredentialScope : IDisposable
{
    private readonly string _directory;

    private GitCredentialScope(string directory, string configPath)
    {
        _directory = directory;
        ConfigPath = configPath;
    }

    /// <summary>临时 gitconfig 的绝对路径（赋给子进程的 <c>GIT_CONFIG_GLOBAL</c>）。</summary>
    public string ConfigPath { get; }

    /// <summary>
    /// 生成一次性凭据配置；地址不支持凭据或用户名 / 令牌缺一项时返回 null（匿名执行）。
    /// </summary>
    /// <param name="url">仓库地址解析结果。</param>
    /// <param name="userName">凭据用户名。</param>
    /// <param name="secret">凭据密码 / 令牌。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>用完必须 <see cref="Dispose"/> 的配置；无凭据时为 null。</returns>
    public static async Task<GitCredentialScope?> CreateAsync(
        GitUrlInfo? url,
        string? userName,
        string? secret,
        CancellationToken ct = default)
    {
        if (url is null
            || !url.SupportsCredential
            || string.IsNullOrEmpty(userName)
            || string.IsNullOrEmpty(secret))
        {
            return null;
        }

        var directory = Path.Combine(Path.GetTempPath(), "luban-git-" + Guid.NewGuid().ToString("N"));
        CreatePrivateDirectory(directory);

        var configPath = Path.Combine(directory, "gitconfig");
        try
        {
            await WriteAsync(configPath, Build(url, userName, secret), ct).ConfigureAwait(false);
        }
        catch
        {
            TryDeleteDirectory(directory);
            throw;
        }

        return new GitCredentialScope(directory, configPath);
    }

    /// <summary>错误输出脱敏：令牌、Basic 认证头与 URL 内嵌凭据一律替换为 ***。</summary>
    /// <param name="text">原始输出。</param>
    /// <param name="userName">凭据用户名。</param>
    /// <param name="secret">凭据密码 / 令牌。</param>
    /// <returns>脱敏后的文本。</returns>
    public static string Sanitize(string text, string? userName, string? secret)
    {
        if (string.IsNullOrEmpty(text))
        {
            return text;
        }

        var result = text;
        if (!string.IsNullOrEmpty(secret))
        {
            result = result.Replace(secret, "***", StringComparison.Ordinal);
            var encoded = Uri.EscapeDataString(secret);
            if (encoded.Length > 0 && encoded != secret)
            {
                result = result.Replace(encoded, "***", StringComparison.Ordinal);
            }

            // extraHeader 是 base64(user:secret)：万一被上游回显，同样不能原样留下
            if (!string.IsNullOrEmpty(userName))
            {
                var basic = Convert.ToBase64String(Encoding.UTF8.GetBytes($"{userName}:{secret}"));
                result = result.Replace(basic, "***", StringComparison.Ordinal);
            }
        }

        // https://user:pass@host → https://***@host
        return Regex.Replace(
            result,
            "([a-zA-Z][a-zA-Z0-9+.-]*://)[^/@\\s]+@",
            "$1***@",
            RegexOptions.CultureInvariant);
    }

    /// <summary>删除临时目录。</summary>
    public void Dispose() => TryDeleteDirectory(_directory);

    /// <summary>一次性 git 配置：包含用户原有全局配置，再叠加本次请求的 Basic 认证头。</summary>
    private static string Build(GitUrlInfo url, string userName, string secret)
    {
        var builder = new StringBuilder();

        // GIT_CONFIG_GLOBAL 覆盖默认全局配置：显式 include 回来，保留代理 / 证书 / insteadOf 等设置
        foreach (var globalPath in EnumerateGlobalConfigPaths())
        {
            builder.Append("[include]\n\tpath = \"")
                .Append(globalPath.Replace("\\", "/").Replace("\"", "\\\""))
                .Append("\"\n");
        }

        var token = Convert.ToBase64String(Encoding.UTF8.GetBytes($"{userName}:{secret}"));
        var origin = url.Port > 0 && !IsDefaultPort(url)
            ? $"{url.Scheme}://{url.Host}:{url.Port}/"
            : $"{url.Scheme}://{url.Host}/";

        builder.Append("[http \"")
            .Append(origin.Replace("\"", "\\\""))
            .Append("\"]\n\textraHeader = Authorization: Basic ")
            .Append(token)
            .Append('\n');
        return builder.ToString();
    }

    /// <summary>是否为协议默认端口（默认端口不写进 URL 匹配串）。</summary>
    private static bool IsDefaultPort(GitUrlInfo url)
        => (url.Scheme == "https" && url.Port == 443) || (url.Scheme == "http" && url.Port == 80);

    /// <summary>枚举需要 include 回来的全局配置文件（存在的才返回）。</summary>
    private static IEnumerable<string> EnumerateGlobalConfigPaths()
    {
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        var configured = Environment.GetEnvironmentVariable("GIT_CONFIG_GLOBAL");
        if (!string.IsNullOrWhiteSpace(configured) && File.Exists(configured) && seen.Add(configured))
        {
            yield return configured;
        }

        var home = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
        if (home.Length > 0)
        {
            var userConfig = Path.Combine(home, ".gitconfig");
            if (File.Exists(userConfig) && seen.Add(userConfig))
            {
                yield return userConfig;
            }
        }

        var xdg = Environment.GetEnvironmentVariable("XDG_CONFIG_HOME");
        if (string.IsNullOrWhiteSpace(xdg) && home.Length > 0)
        {
            xdg = Path.Combine(home, ".config");
        }

        if (!string.IsNullOrWhiteSpace(xdg))
        {
            var xdgConfig = Path.Combine(xdg, "git", "config");
            if (File.Exists(xdgConfig) && seen.Add(xdgConfig))
            {
                yield return xdgConfig;
            }
        }
    }

    /// <summary>创建仅当前用户可访问的临时目录（Unix 0700；Windows 依赖用户目录 ACL）。</summary>
    private static void CreatePrivateDirectory(string path)
    {
        if (OperatingSystem.IsWindows())
        {
            Directory.CreateDirectory(path);
            return;
        }

        Directory.CreateDirectory(path, UnixFileMode.UserRead | UnixFileMode.UserWrite | UnixFileMode.UserExecute);
    }

    /// <summary>
    /// 写入一次性 git 配置：Unix 下创建即 0600，避免「先普通权限写入、再收紧」的窗口。
    /// </summary>
    private static async Task WriteAsync(string path, string content, CancellationToken ct)
    {
        var options = new FileStreamOptions
        {
            Mode = FileMode.CreateNew,
            Access = FileAccess.Write,
            Share = FileShare.None,
        };

        if (!OperatingSystem.IsWindows())
        {
            options.UnixCreateMode = UnixFileMode.UserRead | UnixFileMode.UserWrite;
        }

        await using var stream = new FileStream(path, options);
        await using var writer = new StreamWriter(
            stream,
            new UTF8Encoding(encoderShouldEmitUTF8Identifier: false));
        await writer.WriteAsync(content.AsMemory(), ct).ConfigureAwait(false);
        await writer.FlushAsync(ct).ConfigureAwait(false);
    }

    /// <summary>删除临时目录；失败只忽略（系统临时目录会被定期清理）。</summary>
    private static void TryDeleteDirectory(string path)
    {
        try
        {
            if (!Directory.Exists(path))
            {
                return;
            }

            foreach (var file in Directory.EnumerateFiles(path, "*", SearchOption.AllDirectories))
            {
                try { File.SetAttributes(file, FileAttributes.Normal); } catch { }
            }

            Directory.Delete(path, recursive: true);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            // 忽略
        }
    }
}