/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services
*文件名：InterruptMeta
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/25
*描述：中断轮次的分类与落库元数据（为什么停、做到哪、还剩什么）
*
*****************************************************************************/

namespace LubanAgentCore.Services;

/// <summary>轮次中断的来源分类。</summary>
public enum InterruptKind
{
    /// <summary>未归类兜底（令牌已取消但判不出来源）。</summary>
    Unknown,

    /// <summary>用户手动停止。</summary>
    UserCancel,

    /// <summary>单回合上限熔断收口。</summary>
    RunLimit,

    /// <summary>模型 / 工具 / 框架异常终止。</summary>
    Failed,

    /// <summary>同会话新轮次抢占旧轮。</summary>
    Preempted,

    /// <summary>宿主关闭。</summary>
    HostShutdown
}

/// <summary>
/// 中断轮次的落库元数据。
/// </summary>
/// <param name="Kind">分类枚举名（与 <see cref="InterruptKind"/> 对应）。</param>
/// <param name="KindCode">稳定分类码，供前端按码映射本地化标签。</param>
/// <param name="Reason">面向用户的一句话原因。</param>
/// <param name="Detail">可选技术细节（异常类型等），仅落库留痕。</param>
/// <param name="CompletedCount">已完成待办数。</param>
/// <param name="TotalCount">待办总数。</param>
/// <param name="RemainingTodos">未完成待办正文（已截断到上限）。</param>
public sealed record InterruptMeta(
    string Kind,
    string KindCode,
    string Reason,
    string? Detail,
    int CompletedCount,
    int TotalCount,
    IReadOnlyList<string> RemainingTodos)
{
    /// <summary>分类枚举 → 稳定码。</summary>
    public static string CodeOf(InterruptKind kind) => kind switch
    {
        InterruptKind.UserCancel => "user-cancel",
        InterruptKind.RunLimit => "run-limit",
        InterruptKind.Failed => "failed",
        InterruptKind.Preempted => "preempted",
        InterruptKind.HostShutdown => "host-shutdown",
        _ => "unknown"
    };

    /// <summary>枚举名（用于落库与回放，不依赖枚举序列化区域性）。</summary>
    public static string NameOf(InterruptKind kind) => kind.ToString();
}
