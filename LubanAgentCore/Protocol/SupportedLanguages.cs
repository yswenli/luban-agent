/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Protocol
*文件名：SupportedLanguages
*版本号：V1.0.1.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/27
*描述：界面语言清单（全站唯一真源：词表、前端清单、账号白名单都源于此）
*
*****************************************************************************/

namespace LubanAgentCore.Protocol;

/// <summary>
/// 一种受支持的界面语言。
/// </summary>
/// <param name="Code">BCP 47 语言代码（词表文件名与 <c>lang</c> 属性都用它）。</param>
/// <param name="Label">语言自称（用在语言菜单上，不翻译）。</param>
/// <param name="Flag">语言菜单的图案标识（前端 <c>flags.tsx</c> 里的图形名）。</param>
public sealed record SupportedLocale(string Code, string Label, string Flag);

/// <summary>
/// Web 界面语言白名单与元数据。
/// </summary>
/// <remarks>
/// <para>
/// 这是语言清单的**唯一真源**：<c>I18n/locales/{Code}.json</c> 的词表文件、
/// <c>/i18n/locales</c> 的接口响应、账号语言的白名单校验、前端语言菜单都从这里派生，
/// 新增语言只改本文件并把词表放进 <c>I18n/locales</c>。
/// </para>
/// <para>
/// 前端不再内置语言列表，也不再维护 <c>LOCALES</c> / <c>index.html</c> 的第二份副本。
/// </para>
/// </remarks>
public static class SupportedLanguages
{
    /// <summary>默认语言：任何解析失败都回落到它，词表的兜底语言也是它。</summary>
    public const string Default = "zh-CN";

    /// <summary>兜底语言：目标语言缺键时依次回退到英文与简体中文。</summary>
    public const string Fallback = "en";

    /// <summary>全部受支持的语言（顺序即语言菜单顺序）。</summary>
    public static readonly IReadOnlyList<SupportedLocale> Items =
    [
        new("en", "English", "gb"),
        new("az", "Azərbaycan", "az"),
        new("es", "Español", "es"),
        new("id", "Bahasa Indonesia", "id"),
        new("it", "Italiano", "it"),
        new("ja", "日本語", "ja"),
        new("ko", "한국어", "ko"),
        new("pt", "Português", "pt"),
        new("pl", "Polski", "pl"),
        new("ru", "Русский", "ru"),
        new("th", "ภาษาไทย", "th"),
        new("tr", "Türkçe", "tr"),
        new("zh-CN", "简体中文", "cn"),
        new("zh-TW", "繁體中文", "tw")
    ];

    /// <summary>全部受支持的界面语言代码（BCP 47）。</summary>
    public static readonly IReadOnlyList<string> All = Items.Select(item => item.Code).ToArray();

    /// <summary>
    /// 校验并归一化语言代码；大小写不敏感（<c>zh-cn</c> → <c>zh-CN</c>）。
    /// </summary>
    /// <param name="value">待校验的语言代码。</param>
    /// <param name="normalized">归一化后的代码；校验失败时为空串。</param>
    /// <returns>是否受支持。</returns>
    public static bool TryNormalize(string? value, out string normalized)
    {
        normalized = "";
        if (string.IsNullOrWhiteSpace(value))
        {
            return false;
        }

        var trimmed = value.Trim();
        foreach (var item in All)
        {
            if (string.Equals(item, trimmed, StringComparison.OrdinalIgnoreCase))
            {
                normalized = item;
                return true;
            }
        }

        return false;
    }

    /// <summary>
    /// 宽松匹配：接受 <c>zh-TW,zh;q=0.9</c> 这类 Accept-Language 片段，按「完整代码 → 主语言 → 中文变体」逐级归一。
    /// </summary>
    /// <param name="value">语言代码或 Accept-Language 片段。</param>
    /// <param name="normalized">归一化后的代码；无法匹配时为空串。</param>
    /// <returns>是否匹配到受支持语言。</returns>
    public static bool TryMatch(string? value, out string normalized)
    {
        normalized = "";
        if (string.IsNullOrWhiteSpace(value))
        {
            return false;
        }

        foreach (var chunk in value.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
        {
            // 去掉 q 权重与多余空白
            var tag = chunk.Split(';', 2)[0].Trim().Replace('_', '-');
            if (tag.Length == 0 || tag == "*")
            {
                continue;
            }

            if (tag.StartsWith("zh", StringComparison.OrdinalIgnoreCase))
            {
                normalized = System.Text.RegularExpressions.Regex.IsMatch(tag, "hant|tw|hk|mo", System.Text.RegularExpressions.RegexOptions.IgnoreCase)
                    ? "zh-TW"
                    : "zh-CN";
                return true;
            }

            if (TryNormalize(tag, out normalized))
            {
                return true;
            }

            var primary = tag.Split('-')[0];
            if (TryNormalize(primary, out normalized))
            {
                return true;
            }
        }

        return false;
    }
}
