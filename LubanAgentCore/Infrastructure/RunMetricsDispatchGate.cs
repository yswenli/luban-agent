/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Infrastructure
*文件名：RunMetricsDispatchGate
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2027/1/2
*描述：子智能体派发闸门：读取轮次级计量的软停标志，收口宽限窗口内拒绝新派发
*
*****************************************************************************/

using LuBan.AIAgent.Tools.SubAgent;

namespace LubanAgentCore.Infrastructure;

/// <summary>
/// 子智能体派发闸门实现：读取轮次级计量的软停标志。
/// </summary>
/// <remarks>
/// 单例注册即可：标志在调用时经 <see cref="TokenBudgetScope.RunMetrics"/>（AsyncLocal 引用）
/// 动态解析，跨主/子智能体作用域指向同一份轮次计量；无轮次上下文（不在回合内）时不拒。
/// </remarks>
public sealed class RunMetricsDispatchGate : ISubAgentDispatchGate
{
    /// <inheritdoc />
    public bool ShouldRefuseDispatch => TokenBudgetScope.RunMetrics is { StopRequested: true };
}
