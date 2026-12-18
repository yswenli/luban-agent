/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.I18n
*文件名：ApiRetryLabels
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/18
*描述：框架重试分类到词表键的映射
*
*****************************************************************************/

namespace LubanAgentWebHost.I18n;

/// <summary>
/// 把框架的 <see cref="AgentApiErrorCategory"/> 映射成词表键，供 SSE 重试提示按请求语言渲染。
/// </summary>
/// <remarks>
/// 框架的 <c>ApiErrorClassifier.GetCategoryLabel</c> 固定返回简体中文，改不了也传不进语言；
/// 宿主按分类取自己的键，中文文案与框架原标签逐字一致，保证中文用户看到的提示不变。
/// 词表缺失时回落框架标签，避免出现裸键。
/// </remarks>
public static class ApiRetryLabels
{
    /// <summary>词表键前缀。</summary>
    private const string Prefix = "api.retry.";

    /// <summary>取分类对应的词表键。</summary>
    /// <param name="category">重试分类。</param>
    /// <returns>词表键。</returns>
    public static string Key(AgentApiErrorCategory category) => Prefix + category switch
    {
        AgentApiErrorCategory.Canceled => "canceled",
        AgentApiErrorCategory.Authentication => "authentication",
        AgentApiErrorCategory.PaymentRequired => "paymentRequired",
        AgentApiErrorCategory.PermissionDenied => "permissionDenied",
        AgentApiErrorCategory.ModelNotFound => "modelNotFound",
        AgentApiErrorCategory.BadRequest => "badRequest",
        AgentApiErrorCategory.ContextLengthExceeded => "contextLengthExceeded",
        AgentApiErrorCategory.UnsupportedCapability => "unsupportedCapability",
        AgentApiErrorCategory.RateLimited => "rateLimited",
        AgentApiErrorCategory.QuotaExhausted => "quotaExhausted",
        AgentApiErrorCategory.ServerError => "serverError",
        AgentApiErrorCategory.NetworkError => "networkError",
        AgentApiErrorCategory.Timeout => "timeout",
        AgentApiErrorCategory.StreamInterrupted => "streamInterrupted",
        AgentApiErrorCategory.ContentFiltered => "contentFiltered",
        _ => "unknown"
    };

    /// <summary>按当前请求语言取分类标签。</summary>
    /// <param name="category">重试分类。</param>
    /// <returns>标签文案；词表缺该键时回落框架中文标签。</returns>
    public static string Resolve(AgentApiErrorCategory category)
    {
        var key = Key(category);
        var text = Localizer.T(key);
        return string.Equals(text, key, StringComparison.Ordinal)
            ? ApiErrorClassifier.GetCategoryLabel(category)
            : text;
    }
}
