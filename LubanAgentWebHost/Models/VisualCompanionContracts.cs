/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Models
*文件名：VisualCompanionContracts
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/1
*描述：视觉伴侣面板的请求模型（浏览器点击回写）
*
*****************************************************************************/

namespace LubanAgentWebHost.Models;

/// <summary>
/// 面板上的用户交互事件。
/// </summary>
/// <remarks>
/// 外壳页从 <c>postMessage</c> 收到点击后带 Cookie 回写，字段形状与 node 实现写进
/// <c>state/events</c> 的 JSON 行一致，模型侧读取方式不变。
/// </remarks>
public sealed record VisualCompanionChoiceRequest
{
    /// <summary>面板令牌（对应启动时返回的 url 里的 <c>token</c>）。</summary>
    public string? Token { get; init; }

    /// <summary>事件类型，默认 <c>click</c>。</summary>
    public string? Type { get; init; }

    /// <summary>被点选元素的 <c>data-choice</c> 标识。</summary>
    public string? Choice { get; init; }

    /// <summary>被点选元素的文本。</summary>
    public string? Text { get; init; }

    /// <summary>元素 DOM id（可选）。</summary>
    public string? Id { get; init; }

    /// <summary>事件时刻（Unix 毫秒）；缺失时由宿主补当前时间。</summary>
    public long? Timestamp { get; init; }
}