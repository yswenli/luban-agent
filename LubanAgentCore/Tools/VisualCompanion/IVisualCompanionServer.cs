/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Tools.VisualCompanion
*文件名：IVisualCompanionServer
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/1
*描述：视觉伴侣面板服务抽象——桌面/终端用本地 node 进程，Web 宿主用自身 HTTP 端口
*
*****************************************************************************/

namespace LubanAgentCore.Tools.VisualCompanion;

/// <summary>
/// 视觉伴侣面板服务的提供方。
/// </summary>
/// <remarks>
/// <para>
/// 工具只关心「有一个用户能打开的 url、一组可写屏幕的目录」，面板怎么对外由宿主决定：
/// CLI/桌面用本地 node 进程（<see cref="VisualCompanionRegistry"/>），Web 宿主改用自身
/// HTTP 端口直接出页面，避免服务器部署时把 <c>localhost</c> 交给远端用户。
/// </para>
/// <para>
/// 会话键由 <see cref="VisualCompanionSessionKey.Resolve"/> 统一推导，工具、清理钩子与
/// 实现方必须用同一套规则，否则会话卸载时停不掉自己启动的那个实例。
/// </para>
/// </remarks>
public interface IVisualCompanionServer
{
    /// <summary>
    /// 当前宿主能否提供面板。
    /// </summary>
    /// <remarks>
    /// node 实现要求本机可定位到 node 可执行文件；Web 宿主实现始终可用。
    /// 为 false 时工具组整体不注入。
    /// </remarks>
    bool IsAvailable { get; }

    /// <summary>
    /// 启动（或复用）指定会话的面板服务。
    /// </summary>
    /// <param name="sessionKey">会话键（用于隔离实例）。</param>
    /// <param name="assetDirectory">实现方存放脚本等资产的目录（Web 宿主实现不使用）。</param>
    /// <param name="brainstormDirectory">内容与状态目录的父目录（<c>content/</c>、<c>state/</c> 在其下创建）。</param>
    /// <param name="cancellationToken">取消令牌；取消会终止本次启动。</param>
    /// <param name="ownerUserId">面板创建者用户；Web 宿主用于归属校验，CLI/Codex 可忽略。</param>
    /// <returns>面板连接信息与是否为复用既有实例。</returns>
    /// <exception cref="InvalidOperationException">无法启动（宿主退出中、缺少依赖或地址不可用），消息可直接回传模型。</exception>
    Task<(VisualCompanionInfo Info, bool Reused)> StartAsync(
        string sessionKey, string assetDirectory, string brainstormDirectory,
        CancellationToken cancellationToken = default, string? ownerUserId = null);

    /// <summary>
    /// 终止指定会话的面板服务。
    /// </summary>
    /// <param name="sessionKey">会话键。</param>
    /// <returns>被终止的实例信息；没有运行中的实例时返回 null。</returns>
    VisualCompanionInfo? Stop(string sessionKey);

    /// <summary>
    /// 查询指定会话的面板服务。
    /// </summary>
    /// <param name="sessionKey">会话键。</param>
    /// <returns>运行中的实例信息；未运行返回 null。</returns>
    VisualCompanionInfo? Get(string sessionKey);
}

/// <summary>
/// 视觉伴侣实例隔离键的推导规则。
/// </summary>
/// <remarks>
/// 工具组与会话清理钩子必须用同一套推导，否则会话卸载时停不掉自己启动的服务。
/// </remarks>
public static class VisualCompanionSessionKey
{
    /// <summary>
    /// 由会话上下文推导实例隔离键。
    /// </summary>
    /// <param name="context">会话上下文；可为 null。</param>
    /// <returns>会话标识，其次工作区根，最后固定键。</returns>
    public static string Resolve(ISessionContext? context)
        => context?.SessionId
           ?? context?.EffectiveRoot
           ?? "(default)";
}