/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Protocol
*文件名：ApiEnvelope
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/9
*描述：统一响应壳（成功/失败共用），客户端据 Success + Code 判定
*
*****************************************************************************/

namespace LubanAgentCore.Protocol;

/// <summary>
/// 统一响应壳。
/// </summary>
/// <param name="Success">是否成功（HTTP 状态码仍表达同一语义，两者一致）。</param>
/// <param name="Code">业务/HTTP 状态码。</param>
/// <param name="Message">失败原因（成功为 null）。</param>
/// <param name="Data">载荷（成功时可能有，失败为 null）。</param>
/// <param name="Key">失败原因的词表键（仅诊断用，客户端不据此渲染）。</param>
public sealed record ApiEnvelope(
    [property: JsonPropertyName("success")] bool Success,
    [property: JsonPropertyName("code")] int Code,
    [property: JsonPropertyName("message")] string? Message = null,
    [property: JsonPropertyName("data")] JsonElement? Data = null,
    [property: JsonPropertyName("key")] string? Key = null)
{
    /// <summary>构造成功响应。</summary>
    /// <param name="data">载荷对象；null 表示无载荷。</param>
    /// <returns>响应壳。</returns>
    public static ApiEnvelope Ok(object? data = null)
        => new(true, 200, null, data is null
            ? null
            : JsonSerializer.SerializeToElement(data, data.GetType(), AgentApiJson.Options));

    /// <summary>构造失败响应。</summary>
    /// <param name="code">状态码。</param>
    /// <param name="message">失败原因（已按请求语言渲染）。</param>
    /// <param name="data">附加数据（如冲突类型）；缺省无载荷。</param>
    /// <param name="key">失败原因的词表键；未登记时为 null。</param>
    /// <returns>响应壳。</returns>
    public static ApiEnvelope Fail(int code, string message, object? data = null, string? key = null)
        => new(false, code, message, data is null
            ? null
            : JsonSerializer.SerializeToElement(data, data.GetType(), AgentApiJson.Options), key);

    /// <summary>把 <see cref="Data"/> 还原为强类型载荷。</summary>
    /// <typeparam name="T">目标类型。</typeparam>
    /// <returns>载荷；无载荷时返回 default。</returns>
    public T? GetData<T>() => Data is { } element ? element.Deserialize<T>(AgentApiJson.Options) : default;
}