/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：I18nController
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/18
*描述：多国语言接口：语言清单与词表下发
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;



/// <summary>
/// 多国语言接口。
/// </summary>
/// <remarks>
/// <para>
/// 后端是词表的唯一真源，前端在启动时把整份词表取回内存后同步渲染，不再打包语言文件。
/// 两条路径都在门禁的只读公开名单里：登录页尚未取得令牌，也必须能拿到语言清单与词表。
/// </para>
/// <para>
/// 响应带 <c>ETag</c> 与 <c>Cache-Control</c>：词表版本不变时由浏览器直接复用，
/// 升级后版本号变化，前端会重新拉取并覆盖本地缓存。
/// </para>
/// </remarks>
public sealed class I18nController : Controller
{
    /// <summary>词表可缓存时长：即使版本未变，也每小时回源确认一次。</summary>
    private const string CacheControl = "public, max-age=3600";

    /// <summary>
    /// 语言清单：受支持语言、菜单元数据与词表版本。
    /// </summary>
    /// <returns>语言清单。</returns>
    [HttpGet("i18n/locales")]
    public Task<ActionResult> Locales() => Task.FromResult(WebApi.OkJson(new I18nLocalesResponse(
        SupportedLanguages.Default,
        I18nCatalog.Version,
        SupportedLanguages.Items.Select(item => new I18nLocaleInfo(item.Code, item.Label, item.Flag)).ToArray())));

    /// <summary>
    /// 取某一语言的整份词表。
    /// </summary>
    /// <param name="lang">语言代码；缺省用默认语言。</param>
    /// <returns>词表；语言不受支持时 400。</returns>
    [HttpGet("i18n/locale")]
    public Task<ActionResult> Locale(string lang = "")
    {
        var requested = lang;
        if (string.IsNullOrWhiteSpace(requested))
        {
            requested = Localizer.Locale;
        }

        if (!SupportedLanguages.TryMatch(requested, out var locale))
        {
            return Task.FromResult(WebApi.FailJson(400, "不支持的语言", new { supported = SupportedLanguages.All }));
        }

        if (I18nCatalog.GetMessages(locale) is not { } messages)
        {
            return Task.FromResult(WebApi.FailJson(404, "缺少该语言的词表"));
        }

        WebApi.Response.Headers["ETag"] = $"\"{I18nCatalog.Version}-{locale}\"";
        WebApi.Response.Headers["Cache-Control"] = CacheControl;
        return Task.FromResult(WebApi.OkJson(new I18nLocaleResponse(locale, I18nCatalog.Version, messages)));
    }
}
