/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services
*文件名：SessionScopedHostSinks
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/22
*描述：按会话转发到宿主出口的作用域适配器：给单例总线补上确定的会话归属
*
*****************************************************************************/

using LuBan.AIAgent.Hosting;
using LuBan.AIAgent.Orchestration;
using LuBan.AIAgent.Orchestration.Models;
using LuBan.AIAgent.Tools.SubAgent;

namespace LubanAgentCore.Services;

/// <summary>
/// Task 子智能体活动的作用域适配器：框架解析本类，本类把活动连同会话归属交给单例总线。
/// </summary>
/// <remarks>
/// <para>
/// 框架在<b>会话运行时作用域</b>里构建 Agent 并解析 <see cref="ISubAgentActivitySink"/>，
/// 该作用域在建立时就写入了会话标识，因此本适配器按作用域创建即可得到<b>确定</b>的会话归属，
/// 不依赖 AsyncLocal 是否随异步链传递到子智能体内部。
/// </para>
/// <para>
/// 会话标识取 <see cref="Func{TResult}"/> 而非构造时快照：作用域内的上下文可能在构建后补齐字段，
/// 每次投递时读取才是当前真值。
/// </para>
/// </remarks>
public sealed class SessionScopedSubAgentActivitySink(
    Func<string?> sessionId,
    HostSubAgentActivitySink bus) : ISubAgentActivitySink
{
    /// <inheritdoc/>
    public void Publish(string callId, NodeActivityItem activity)
        => bus.Publish(sessionId(), callId, activity);
}

/// <summary>
/// 编排进度的作用域适配器：框架解析本类，本类把进度连同会话归属交给单例总线。
/// </summary>
/// <remarks>会话归属的取法与 <see cref="SessionScopedSubAgentActivitySink"/> 一致，见其说明。</remarks>
public sealed class SessionScopedOrchestrationProgressSink(
    Func<string?> sessionId,
    HostOrchestrationProgressSink bus) : IOrchestrationProgressSink
{
    /// <inheritdoc/>
    public void Publish(OrchestrationProgress progress)
        => bus.PublishForSession(sessionId(), OrchestrationProgressEvent.From(progress));
}