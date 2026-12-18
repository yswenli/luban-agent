/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Models
*文件名：I18nContracts
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/18
*描述：多国语言接口的数据契约
*
*****************************************************************************/

namespace LubanAgentWebHost.Models;

/// <summary>语言清单响应。</summary>
/// <param name="DefaultLocale">默认语言代码。</param>
/// <param name="Version">词表版本（前端据此判断本地缓存是否过期）。</param>
/// <param name="Locales">受支持语言及其菜单元数据。</param>
public sealed record I18nLocalesResponse(
    string DefaultLocale,
    string Version,
    IReadOnlyList<I18nLocaleInfo> Locales);

/// <summary>语言菜单项。</summary>
/// <param name="Code">语言代码（BCP 47）。</param>
/// <param name="Label">语言自称（不翻译）。</param>
/// <param name="Flag">图案标识（前端 <c>flags.tsx</c> 的图形名）。</param>
public sealed record I18nLocaleInfo(string Code, string Label, string Flag);

/// <summary>单一语言的词表响应。</summary>
/// <param name="Locale">语言代码。</param>
/// <param name="Version">词表版本。</param>
/// <param name="Messages">键值对（键 → 该语言的文案）。</param>
public sealed record I18nLocaleResponse(
    string Locale,
    string Version,
    IReadOnlyDictionary<string, string> Messages);
