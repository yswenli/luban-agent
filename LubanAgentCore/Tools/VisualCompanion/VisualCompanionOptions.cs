/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Tools.VisualCompanion
*文件名：VisualCompanionOptions
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/1
*描述：视觉伴侣配置——node 可执行文件、监听地址与启动等待上限
*
*****************************************************************************/

namespace LubanAgentCore.Tools.VisualCompanion;

/// <summary>
/// 视觉伴侣（浏览器可视化面板）配置。取自 <c>LuBanAgent:VisualCompanion</c>。
/// </summary>
/// <remarks>
/// 除 <see cref="OpenBrowser"/> 外都只影响 node 实现（CLI/桌面端）：Web 宿主用自身 HTTP 端口出面板，
/// 既不定位 node、也不监听独立端口。默认值以 <c>LubanAgentWebHost/appsettings.json</c> 为准。
/// </remarks>
public sealed class VisualCompanionOptions
{
    /// <summary>
    /// node 可执行文件路径。为空时按环境变量 <c>LUBAN_NODE_PATH</c> → <c>PATH</c> →
    /// 安装目录兜底顺序自动探测。
    /// </summary>
    public string? NodePath { get; set; }

    /// <summary>
    /// 服务监听地址。默认 127.0.0.1（仅本机可访问）；远程/容器环境可设为 0.0.0.0。
    /// </summary>
    public string BindHost { get; set; } = "127.0.0.1";

    /// <summary>
    /// 返回给用户的 URL 主机名。默认 localhost；监听 0.0.0.0 时仍显示 localhost 即可。
    /// </summary>
    public string UrlHost { get; set; } = "localhost";

    /// <summary>
    /// 等待服务写出 <c>state/server-info</c> 的上限（秒）。默认 20。
    /// </summary>
    public int StartTimeoutSeconds { get; set; } = 20;

    /// <summary>
    /// 启动成功后是否自动用默认浏览器打开面板。默认 true。
    /// </summary>
    public bool OpenBrowser { get; set; } = true;

    /// <summary>
    /// 每个会话最多尝试的启动次数（端口冲突时换端口重试）。默认 3。
    /// </summary>
    public int StartAttempts { get; set; } = 3;
}