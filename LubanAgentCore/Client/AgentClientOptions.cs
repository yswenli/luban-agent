/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Client
*文件名：AgentClientOptions
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/9
*描述：客户端接入 WebHost 的参数
*
*****************************************************************************/

namespace LubanAgentCore.Client;

/// <summary>
/// 客户端接入参数。
/// </summary>
/// <remarks>
/// <see cref="BaseAddress"/> 有值时直连该地址、不拉子进程；为空时按
/// <see cref="AutoLaunch"/> 决定是否自动接管或拉起本地 WebHost。
/// 宿主自身的监听端口、令牌、超时与用户身份一律以宿主配置为准，客户端不再下发。
/// </remarks>
public sealed record AgentClientOptions
{
    /// <summary>服务地址（如 <c>https://127.0.0.1:18080</c>）；null 表示自动接管或拉起本地宿主。</summary>
    public Uri? BaseAddress { get; init; }

    /// <summary>访问令牌；仅在指定 <see cref="BaseAddress"/> 直连时使用。自动接管时取宿主发现文件里的令牌。</summary>
    public string? Token { get; init; }

    /// <summary>
    /// 宿主自签证书的 SHA-256 指纹；仅在直连 HTTPS 地址时需要。
    /// </summary>
    /// <remarks>自动接管时取宿主发现文件里的指纹；留空则 HTTPS 握手会因证书不受信任而失败。</remarks>
    public string? CertificateSha256 { get; init; }

    /// <summary>未指定 <see cref="BaseAddress"/> 时，是否自动接管已运行的宿主、未运行时再拉起。</summary>
    public bool AutoLaunch { get; init; } = true;

    /// <summary>WebHost 可执行文件路径；null 时按下列顺序解析：本参数 → 环境变量 → 客户端输出目录 → 向上逐级查找。</summary>
    public string? ServerPath { get; init; }

    /// <summary>子进程工作目录；默认当前目录，用于对齐相对路径类输入（数据库由宿主按程序目录固定，不受此值影响）。</summary>
    public string? WorkingDirectory { get; init; }

    /// <summary>
    /// 插件根目录；null 时取客户端程序目录下的 <c>plugins</c>。
    /// </summary>
    /// <remarks>
    /// 插件只随客户端分发：拉起宿主时把客户端的插件根目录交给宿主进程扫描，避免两处各带一份插件。
    /// 目录不存在时不下发，让宿主回落自身默认目录。
    /// </remarks>
    public string? PluginsDirectory { get; init; }

    /// <summary>
    /// Web 端专用插件根目录；null 时不下发，由宿主回落
    /// <c>~/.luban-agent/webhost/plugins</c>。
    /// </summary>
    /// <remarks>
    /// 与 <see cref="PluginsDirectory"/> 并存：前者是客户端（桌面端）插件目录，
    /// 本参数给 Web 端自己安装的插件用，两边互不覆盖。目录不存在时不下发。
    /// </remarks>
    public string? WebPluginsDirectory { get; init; }

    /// <summary>
    /// 拉起子进程时是否改用明文 HTTP（追加 <c>--http</c>）。
    /// </summary>
    /// <remarks>
    /// 仅用于「客户端自带浏览器、但其所在平台不信任宿主自签证书」的场景：宿主默认 HTTPS，
    /// 自签证书没进系统信任链时内嵌浏览器会直接把页面拦在证书错误页。
    /// 只在拉起新实例时生效；接管已有宿主时以宿主的实际配置为准。
    /// </remarks>
    public bool UseHttp { get; init; }

    /// <summary>等待服务就绪的超时时间。</summary>
    public TimeSpan StartupTimeout { get; init; } = TimeSpan.FromSeconds(60);

    /// <summary>是否让宿主输出框架调试日志（透传 <c>--debug</c>）。</summary>
    public bool Debug { get; init; }
}