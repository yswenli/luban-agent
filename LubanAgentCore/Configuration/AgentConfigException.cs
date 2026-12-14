/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Configuration
*文件名：AgentConfigException
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/30
*描述：配置类错误（未选模型 / 模型格式错误 / Provider 不存在），文案可直接面向用户
*
*****************************************************************************/

namespace LubanAgentCore.Configuration;

/// <summary>
/// 用户配置不完整或格式不对导致无法继续的错误。
/// </summary>
/// <remarks>
/// <para>
/// 与普通 <see cref="InvalidOperationException"/> 的区别在于：本异常的 <see cref="Exception.Message"/>
/// 是可以直接展示给用户的操作提示（不含本机路径、SQL 片段等内部细节），
/// 宿主侧的统一异常文案转换据此原样回传，而不是压成“服务端处理失败”。
/// </para>
/// <para>
/// 沿用 <see cref="InvalidOperationException"/> 作基类，使既有按该类型捕获的调用方不受影响。
/// </para>
/// </remarks>
public sealed class AgentConfigException : InvalidOperationException
{
    /// <summary>创建异常。</summary>
    /// <param name="message">面向用户的操作提示。</param>
    public AgentConfigException(string message)
        : base(message)
    {
    }

    /// <summary>创建异常。</summary>
    /// <param name="message">面向用户的操作提示。</param>
    /// <param name="inner">内部异常。</param>
    public AgentConfigException(string message, Exception? inner)
        : base(message, inner)
    {
    }
}