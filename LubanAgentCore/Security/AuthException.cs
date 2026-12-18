/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Security
*文件名：AuthException
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/27
*描述：注册 / 登录业务失败（携带可回传给调用方的状态码）
*
*****************************************************************************/

namespace LubanAgentCore.Security;

/// <summary>
/// 认证业务失败。
/// </summary>
/// <remarks>
/// 与参数校验区分：<see cref="Code"/> 直接作为 HTTP 状态码回传，
/// 文案已面向用户，不含本机路径与库内细节。
/// </remarks>
public sealed class AuthException : Exception
{
    /// <summary>创建认证异常。</summary>
    /// <param name="code">HTTP 状态码。</param>
    /// <param name="message">面向用户的文案（可带 <c>{name}</c> 占位符）。</param>
    public AuthException(int code, string message)
        : base(message)
        => Code = code;

    /// <summary>创建带占位符实参的认证异常。</summary>
    /// <remarks>
    /// 文案按「简体中文源文」书写（与词表 <c>err.auth.*</c> 条目逐字一致），
    /// 由宿主按请求语言渲染；<see cref="Args"/> 按占位符出现顺序依次替换。
    /// </remarks>
    /// <param name="code">HTTP 状态码。</param>
    /// <param name="message">面向用户的文案模板。</param>
    /// <param name="args">占位符实参。</param>
    public AuthException(int code, string message, params object?[] args)
        : base(message)
    {
        Code = code;
        Args = args;
    }

    /// <summary>HTTP 状态码（400 / 401 / 403 / 409）。</summary>
    public int Code { get; }

    /// <summary>占位符实参（无占位符时为空数组）。</summary>
    public object?[] Args { get; } = [];
}