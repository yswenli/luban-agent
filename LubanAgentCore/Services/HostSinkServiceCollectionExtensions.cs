/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services
*文件名：HostSinkServiceCollectionExtensions
*版本号：V2.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/22
*描述：多会话宿主的出口注册：单例总线 + 作用域适配器
*
*****************************************************************************/

using LuBan.AIAgent.Abstractions;
using LuBan.AIAgent.Orchestration;
using LuBan.AIAgent.Tools.SubAgent;

namespace LubanAgentCore.Services;

/// <summary>
/// 多会话宿主（WebHost）的出口注册入口。
/// </summary>
/// <remarks>
/// <para>
/// 框架在<b>会话运行时作用域</b>里解析两个接口，宿主订阅方在<b>每轮对话作用域</b>里；
/// 直接把接口注册成按作用域创建的可订阅对象，会让两侧各拿一份互不相通的实例，事件被静默丢弃
/// （子智能体弹窗里只剩「已派发，等待首个动作…」）。
/// </para>
/// <para>
/// 故注册成形如「单例总线 + 作用域适配器」：适配器按作用域创建，只负责读出该作用域的会话标识；
/// 总线是进程内单例，两侧必然相遇，再由会话标识分发，多会话并发不串流。
/// </para>
/// </remarks>
public static class HostSinkServiceCollectionExtensions
{
    /// <summary>
    /// 注册编排进度与子智能体活动出口（替换框架默认的 no-op）。
    /// </summary>
    /// <param name="services">宿主根容器。</param>
    /// <returns>同一容器，便于链式调用。</returns>
    public static DiContainer AddSessionScopedHostSinks(this DiContainer services)
    {
        ArgumentNullException.ThrowIfNull(services);

        services.AddSingleton<HostOrchestrationProgressSink>();
        services.AddSingleton<HostSubAgentActivitySink>();

        // 作用域适配器：会话标识在投递时从本作用域的上下文读取。
        // 上下文缺失时不回退、不猜投：总线侧会告警丢弃，避免把明细串到别的会话
        services.ReplaceScoped<IOrchestrationProgressSink>(sp => new SessionScopedOrchestrationProgressSink(
            () => sp.GetService<ISessionContext>()?.SessionId,
            sp.GetRequiredService<HostOrchestrationProgressSink>()));

        services.ReplaceScoped<ISubAgentActivitySink>(sp => new SessionScopedSubAgentActivitySink(
            () => sp.GetService<ISessionContext>()?.SessionId,
            sp.GetRequiredService<HostSubAgentActivitySink>()));

        return services;
    }
}