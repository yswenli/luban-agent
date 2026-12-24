/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.I18n
*文件名：Localizer
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/18
*描述：请求级语言解析与文案渲染
*
*****************************************************************************/

namespace LubanAgentWebHost.I18n;

/// <summary>
/// 请求级本地化：解析当前请求的语言，把键或中文源文渲染成该语言的文案。
/// </summary>
/// <remarks>
/// <para>
/// 语言来源优先级：<c>X-Luban-Locale</c> 头（前端显式传，避免代理按语言串缓存）→
/// <c>Accept-Language</c> → 默认简体中文。不查库：账号语言由前端在登录后写进请求头，
/// 这样每个请求都不必为一句提示多读一次用户表。
/// </para>
/// <para>
/// 无静态可变状态：语言每次从当前请求现取，词表本身只读，多用户并发安全。
/// </para>
/// </remarks>
public static class Localizer
{
    /// <summary>前端约定的语言头。</summary>
    public const string LocaleHeader = "X-Luban-Locale";

    private static readonly Regex Placeholder = new(@"\{([A-Za-z0-9_]+)\}", RegexOptions.Compiled);

    /// <summary>当前请求的界面语言（解析失败回落 <see cref="SupportedLanguages.Default"/>）。</summary>
    public static string Locale
    {
        get
        {
            var request = HttpContextBase.Current?.Request;
            if (request is null)
            {
                return SupportedLanguages.Default;
            }

            if (request.Headers.TryGetValue(LocaleHeader, out var explicitLocale)
                && SupportedLanguages.TryMatch(explicitLocale, out var matched))
            {
                return matched;
            }

            if (request.Headers.TryGetValue("Accept-Language", out var accept)
                && SupportedLanguages.TryMatch(accept, out var fromHeader))
            {
                return fromHeader;
            }

            return SupportedLanguages.Default;
        }
    }

    /// <summary>
    /// 取文案：键优先，其次按中文源文反查，最后原样返回。
    /// </summary>
    /// <param name="keyOrSource">词表键（<c>err.*</c> 等）或简体中文源文。</param>
    /// <returns>当前语言的文案。</returns>
    public static string T(string keyOrSource)
        => Render(keyOrSource, Locale, out _);

    /// <summary>
    /// 取文案并带入参数（模板里的 <c>{name}</c> 按出现顺序依次替换）。
    /// </summary>
    /// <param name="keyOrSource">词表键或中文源文。</param>
    /// <param name="args">占位符实参，按模板中占位符的出现顺序对应。</param>
    /// <returns>渲染后的文案。</returns>
    public static string T(string keyOrSource, params object?[] args)
        => Format(Render(keyOrSource, Locale, out _), args);

    /// <summary>
    /// 按指定语言渲染（导出、日志、测试等无请求上下文的场景）。
    /// </summary>
    /// <param name="keyOrSource">词表键或中文源文。</param>
    /// <param name="locale">目标语言。</param>
    /// <param name="args">占位符实参。</param>
    /// <returns>渲染后的文案。</returns>
    public static string Render(string keyOrSource, string locale, params object?[] args)
        => Format(Render(keyOrSource, locale, out _), args);

    /// <summary>
    /// 渲染并回传命中的键（写进响应壳，便于日志定位，不参与前端渲染）。
    /// </summary>
    /// <param name="keyOrSource">词表键或中文源文。</param>
    /// <param name="locale">目标语言。</param>
    /// <param name="key">命中的词表键；未命中为 null。</param>
    /// <returns>渲染后的文案。</returns>
    public static string Render(string keyOrSource, string locale, out string? key)
    {
        key = null;
        if (string.IsNullOrEmpty(keyOrSource))
        {
            return keyOrSource ?? string.Empty;
        }

        var effective = SupportedLanguages.TryMatch(locale, out var matched) ? matched : SupportedLanguages.Default;

        // 1) 直接给键
        if (IsKey(keyOrSource) && I18nCatalog.Get(effective, keyOrSource) != keyOrSource)
        {
            key = keyOrSource;
            return I18nCatalog.Get(effective, keyOrSource);
        }

        // 2) 给中文源文：反查键后再按目标语言取
        if (I18nCatalog.ResolveKey(keyOrSource) is { } resolved)
        {
            key = resolved;
            return I18nCatalog.Get(effective, resolved);
        }

        // 3) 未登记（命令输出、外部错误等）：原样返回
        return keyOrSource;
    }

    /// <summary>是否为词表键形态（带命名空间前缀的点分标识）。</summary>
    private static bool IsKey(string value)
        => value.StartsWith("err.", StringComparison.Ordinal)
           || value.StartsWith("api.", StringComparison.Ordinal)
           || value.StartsWith("cmd.", StringComparison.Ordinal)
           || value.StartsWith("permission.", StringComparison.Ordinal)
           || value.StartsWith("environment.", StringComparison.Ordinal)
           || value.StartsWith("usage.", StringComparison.Ordinal)
           || value.StartsWith("common.", StringComparison.Ordinal);

    /// <summary>按占位符出现顺序替换实参；实参不足时保留原占位符。</summary>
    private static string Format(string template, object?[] args)
    {
        if (args.Length == 0 || string.IsNullOrEmpty(template))
        {
            return template;
        }

        var index = 0;
        return Placeholder.Replace(template, match =>
        {
            if (index >= args.Length)
            {
                return match.Value;
            }

            var value = args[index++];
            return value switch
            {
                null => string.Empty,
                IFormattable formattable => formattable.ToString(null, CultureInfo.InvariantCulture),
                _ => value.ToString() ?? string.Empty
            };
        });
    }
}
