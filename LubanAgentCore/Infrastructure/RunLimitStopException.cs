/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Infrastructure
*文件名：RunLimitStopException
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2027/1/2
*描述：单回合收口软停异常：主智能体管线在下一个模型请求出站前据此中止
*
*****************************************************************************/

namespace LubanAgentCore.Infrastructure;

/// <summary>
/// 单回合收口软停异常：熔断触发后主智能体的下一次模型请求出站前抛出，中止主管线。
/// </summary>
/// <remarks>
/// 继承 <see cref="OperationCanceledException"/>：语义上这是一次协作式停止。
/// 不携带取消令牌——收口宽限期内主回合令牌未取消（在途子智能体还在跑），
/// 轮次中心按本类型单独归类为 Cancelled，中断分类沿用熔断登记的 RunLimit。
/// </remarks>
public sealed class RunLimitStopException : OperationCanceledException
{
    /// <summary>创建软停异常。</summary>
    public RunLimitStopException()
        : base("单回合上限已触发收口：本轮不再发起新的模型请求，等待在途子智能体收尾后结束。")
    {
    }
}
