/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Hosting
*文件名：WebHostSettings
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/5
*描述：WebHost 的启动参数（命令行优先于配置文件）
*
*****************************************************************************/

namespace LubanAgentWebHost.Hosting;

/// <summary>
/// WebHost 启动参数。
/// </summary>
public sealed record WebHostSettings
{
    /// <summary>监听端口；客户端只探活/拉起，不再用随机端口覆盖（可被命令行 <c>--port</c> 覆盖）。</summary>
    public int Port { get; init; } = 18080;

    /// <summary>访问令牌；为空表示启动时随机生成，仅本次运行有效（重启即换）。只用于 <c>Authorization: Bearer</c>。</summary>
    public string? Token { get; init; }

    /// <summary>浏览器登录令牌的有效期（分钟）：未勾选「保持登录」时生效，剩余不足一半时自动换新。</summary>
    public double SessionTokenMinutes { get; init; } = 15;

    /// <summary>勾选「保持登录」后的空闲有效期（小时），默认 24；每次活动顺延，关闭页面/浏览器后从最后一次活动起算。</summary>
    public double SessionMaxHours { get; init; } = 24;

    /// <summary>
    /// 内置管理员初始密码；为空时首次启动生成随机密码并打印一次。
    /// </summary>
    public string? AdminPassword { get; init; }

    /// <summary>JWT 签名密钥文件；为空时取 <c>~/.luban-agent/webhost/jwt.key</c>。</summary>
    public string? JwtKeyPath { get; init; }

    /// <summary>SAEA 的 socket 同步等待与会话空闲回收上限（秒）；SSE 连接在写出响应头前已摘出空闲回收。</summary>
    public double TimeoutSeconds { get; init; } = 86400;

    /// <summary>是否以 HTTPS 提供服务（自签证书）；默认开启。</summary>
    public bool UseHttps { get; init; } = true;

    /// <summary>自签证书的 pfx 路径；为空时取 <c>~/.luban-agent/webhost-cert.pfx</c>。</summary>
    public string? CertificatePath { get; init; }

    /// <summary>
    /// 是否把宿主证书装入当前用户「受信任的根证书颁发机构」；默认开启。
    /// </summary>
    /// <remarks>
    /// 只影响浏览器是否显示证书警告，不参与鉴权：客户端的指纹绑定独立于此开关。
    /// 未启用 HTTPS 时本项无效。
    /// </remarks>
    public bool TrustCertificate { get; init; } = true;

    /// <summary>SSE 心跳间隔（秒）。</summary>
    public int HeartbeatSeconds { get; init; } = 15;

    /// <summary>宿主身份；为空时取 <c>LocalUserDefaults.DefaultUserId</c>。</summary>
    public string? UserId { get; init; }

    /// <summary>
    /// 插件根目录；为空时取宿主程序目录下的 <c>plugins</c>。
    /// </summary>
    /// <remarks>
    /// 插件只随客户端分发，自动拉起时由客户端启动器用 <c>--plugins-dir</c> 指过来。
    /// </remarks>
    public string? PluginsDir { get; init; }

    /// <summary>
    /// Web 插件根目录；为空时取 <c>~/.luban-agent/webhost/plugins</c>。
    /// </summary>
    /// <remarks>
    /// 与 <see cref="PluginsDir"/> 分开：Web 端自己安装、自己启停的插件落在这里，
    /// 桌面端（Codex）的插件目录不受影响。两个根都会被扫描，但管理页只呈现本根下的插件。
    /// </remarks>
    public string? WebPluginsDir { get; init; }

    /// <summary>是否输出框架调试日志。</summary>
    public bool Debug { get; init; }

    /// <summary>
    /// 从配置文件与命令行构造；命令行
    /// <c>--port/--host-token/--user/--plugins-dir/--web-plugins-dir/--timeout/--cert-path/--http/--no-trust-cert/--debug</c> 优先。
    /// </summary>
    /// <param name="configuration">应用配置。</param>
    /// <param name="args">命令行参数。</param>
    /// <returns>启动参数。</returns>
    public static WebHostSettings Create(IConfiguration configuration, string[] args)
    {
        var section = configuration.GetSection("LubanAgentWeb");
        var settings = new WebHostSettings
        {
            Port = section.GetValue("Port", 18080),
            Token = NullIfBlank(section["Token"]),
            SessionTokenMinutes = section.GetValue("SessionTokenMinutes", 15d),
            SessionMaxHours = section.GetValue("SessionMaxHours", 24d),
            AdminPassword = NullIfBlank(section["AdminPassword"]),
            JwtKeyPath = NullIfBlank(section["JwtKeyPath"]),
            TimeoutSeconds = section.GetValue("TimeoutSeconds", 86400d),
            HeartbeatSeconds = section.GetValue("HeartbeatSeconds", 15),
            UseHttps = section.GetValue("UseHttps", true),
            CertificatePath = NullIfBlank(section["CertificatePath"]),
            TrustCertificate = section.GetValue("TrustCertificate", true),
            UserId = NullIfBlank(section["UserId"]),
            PluginsDir = NullIfBlank(section["PluginsDir"]),
            WebPluginsDir = NullIfBlank(section["WebPluginsDir"]),
            Debug = section.GetValue("Debug", false)
        };

        for (var i = 0; i < args.Length; i++)
        {
            var (key, inlineValue) = SplitArgument(args[i]);
            switch (key)
            {
                case "--port":
                    settings = settings with { Port = ParseInt(TakeValue(args, ref i, inlineValue), settings.Port) };
                    break;
                case "--host-token":
                    settings = settings with { Token = NullIfBlank(TakeValue(args, ref i, inlineValue)) };
                    break;
                case "--user":
                    settings = settings with { UserId = NullIfBlank(TakeValue(args, ref i, inlineValue)) };
                    break;
                case "--plugins-dir":
                    settings = settings with { PluginsDir = NullIfBlank(TakeValue(args, ref i, inlineValue)) };
                    break;
                case "--web-plugins-dir":
                    settings = settings with { WebPluginsDir = NullIfBlank(TakeValue(args, ref i, inlineValue)) };
                    break;
                case "--timeout":
                    settings = settings with { TimeoutSeconds = ParseDouble(TakeValue(args, ref i, inlineValue), settings.TimeoutSeconds) };
                    break;
                case "--http":
                    settings = settings with { UseHttps = false };
                    break;
                case "--cert-path":
                    settings = settings with { CertificatePath = NullIfBlank(TakeValue(args, ref i, inlineValue)) };
                    break;
                case "--no-trust-cert":
                    settings = settings with { TrustCertificate = false };
                    break;
                case "--debug":
                    settings = settings with { Debug = true };
                    break;
            }
        }

        return settings;
    }

    private static (string Key, string? InlineValue) SplitArgument(string arg)
    {
        var index = arg.IndexOf('=');
        return index < 0 ? (arg, null) : (arg[..index], arg[(index + 1)..]);
    }

    private static string? TakeValue(string[] args, ref int index, string? inlineValue)
    {
        if (inlineValue is not null) return inlineValue;
        if (index + 1 >= args.Length) return null;
        index++;
        return args[index];
    }

    private static int ParseInt(string? text, int fallback)
        => int.TryParse(text, out var value) && value > 0 ? value : fallback;

    private static double ParseDouble(string? text, double fallback)
        => double.TryParse(text, out var value) && value > 0 ? value : fallback;

    private static string? NullIfBlank(string? value)
        => string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}