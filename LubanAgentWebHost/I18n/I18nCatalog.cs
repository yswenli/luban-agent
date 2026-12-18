/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.I18n
*文件名：I18nCatalog
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/18
*描述：词表装载与查找（后端为多国语言唯一真源）
*
*****************************************************************************/

namespace LubanAgentWebHost.I18n;


/// <summary>
/// 词表目录：装载 <c>I18n/locales/{locale}.json</c>，提供按语言的键查找与「源文 → 键」反查。
/// </summary>
/// <remarks>
/// <para>
/// 词表是所有界面文案（前端 UI + 后端提示）的唯一真源，随程序一起发布，内容只读：
/// 启动后第一次访问时一次性装载进内存字典，之后只读并发安全。
/// </para>
/// <para>
/// 版本号取全部词表文件的 SHA-256 前 12 位十六进制，前端据此判断本地缓存是否过期。
/// </para>
/// <para>
/// 反查表只针对简体中文：源码里的提示以中文源文书写（gettext 风格），
/// 由 <see cref="ResolveKey"/> 换成键后再按请求语言渲染，因此调用点不必手工维护键名。
/// </para>
/// </remarks>
public static class I18nCatalog
{
    private static readonly object Gate = new();

    private static Dictionary<string, Dictionary<string, string>> _messages =
        new(StringComparer.OrdinalIgnoreCase);

    /// <summary>简体中文文案 → 键（同一条文案只允许对应一个键，见词表校验脚本）。</summary>
    private static Dictionary<string, string> _sourceIndex = new(StringComparer.Ordinal);

    private static string _version = "0";
    private static bool _loaded;
    private static string? _directoryOverride;

    /// <summary>词表内容版本（SHA-256 前 12 位）；未装载时为 <c>"0"</c>。</summary>
    public static string Version
    {
        get
        {
            EnsureLoaded();
            return _version;
        }
    }

    /// <summary>实际装载成功的语言代码（按 <see cref="SupportedLanguages.All"/> 的顺序）。</summary>
    public static IReadOnlyList<string> LoadedLocales
    {
        get
        {
            EnsureLoaded();
            return SupportedLanguages.All.Where(_messages.ContainsKey).ToArray();
        }
    }

    /// <summary>词表目录：默认取程序目录下的 <c>I18n/locales</c>。</summary>
    public static string Directory
        => _directoryOverride ?? Path.Combine(AppContext.BaseDirectory, "I18n", "locales");

    /// <summary>
    /// 测试注入：指向其它词表目录并重新装载；传 null 恢复默认目录。
    /// </summary>
    /// <param name="directory">词表目录。</param>
    public static void ResetForTests(string? directory = null)
    {
        lock (Gate)
        {
            _directoryOverride = directory;
            _loaded = false;
            _messages = new Dictionary<string, Dictionary<string, string>>(StringComparer.OrdinalIgnoreCase);
            _sourceIndex = new Dictionary<string, string>(StringComparer.Ordinal);
            _version = "0";
        }
    }

    /// <summary>
    /// 取某语言的整份词表（前端一次性下载）。
    /// </summary>
    /// <param name="locale">语言代码。</param>
    /// <returns>键值字典；该语言未装载时返回 null。</returns>
    public static IReadOnlyDictionary<string, string>? GetMessages(string locale)
    {
        EnsureLoaded();
        return _messages.TryGetValue(locale, out var dict) ? dict : null;
    }

    /// <summary>
    /// 按「目标语言 → 英文 → 简体中文 → 键名」取文案。
    /// </summary>
    /// <param name="locale">目标语言。</param>
    /// <param name="key">词表键。</param>
    /// <returns>文案；三级都没有时回退为键名。</returns>
    public static string Get(string locale, string key)
    {
        EnsureLoaded();

        if (_messages.TryGetValue(locale, out var dict) && dict.TryGetValue(key, out var text))
        {
            return text;
        }

        if (_messages.TryGetValue(SupportedLanguages.Fallback, out var en) && en.TryGetValue(key, out var fallback))
        {
            return fallback;
        }

        if (_messages.TryGetValue(SupportedLanguages.Default, out var zh) && zh.TryGetValue(key, out var zhText))
        {
            return zhText;
        }

        return key;
    }

    /// <summary>
    /// 该语言是否直接持有这个键（用于统计译文缺口，不影响取文案）。
    /// </summary>
    /// <param name="locale">语言代码。</param>
    /// <param name="key">词表键。</param>
    /// <returns>直接持有返回 true。</returns>
    public static bool Has(string locale, string key)
        => EnsureLoaded().TryGetValue(locale, out var dict) && dict.ContainsKey(key);

    /// <summary>
    /// 由简体中文源文反查键（源码里的提示即源文）。
    /// </summary>
    /// <param name="source">简体中文源文。</param>
    /// <returns>命中的键；未登记时返回 null。</returns>
    public static string? ResolveKey(string? source)
    {
        if (string.IsNullOrWhiteSpace(source))
        {
            return null;
        }

        EnsureLoaded();
        return _sourceIndex.TryGetValue(source, out var key) ? key : null;
    }

    /// <summary>键是否属于后端提示命名空间（<c>err.</c> / <c>api.</c> / <c>cmd.</c>）。</summary>
    /// <remarks>反查表只收这三个命名空间，界面文案键不参与源文匹配。</remarks>
    /// <param name="key">词表键。</param>
    /// <returns>属于后端提示时为 <c>true</c>。</returns>
    public static bool IsBackendKey(string key)
        => key.StartsWith("err.", StringComparison.Ordinal)
           || key.StartsWith("api.", StringComparison.Ordinal)
           || key.StartsWith("cmd.", StringComparison.Ordinal);

    private static Dictionary<string, Dictionary<string, string>> EnsureLoaded()
    {
        if (_loaded)
        {
            return _messages;
        }

        lock (Gate)
        {
            if (_loaded)
            {
                return _messages;
            }

            var messages = new Dictionary<string, Dictionary<string, string>>(StringComparer.OrdinalIgnoreCase);
            var source = new Dictionary<string, string>(StringComparer.Ordinal);
            var hash = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
            var directory = Directory;

            if (System.IO.Directory.Exists(directory))
            {
                foreach (var file in System.IO.Directory.GetFiles(directory, "*.json", SearchOption.TopDirectoryOnly)
                             .OrderBy(path => path, StringComparer.Ordinal))
                {
                    var bytes = File.ReadAllBytes(file);
                    hash.AppendData(bytes);

                    var payload = JsonSerializer.Deserialize<LocaleFile>(bytes, LocaleJsonOptions);
                    var code = payload?.Locale ?? Path.GetFileNameWithoutExtension(file);
                    if (!SupportedLanguages.TryNormalize(code, out var locale) || payload?.Messages is null)
                    {
                        continue;
                    }

                    messages[locale] = new Dictionary<string, string>(payload.Messages, StringComparer.Ordinal);
                }
            }

            if (messages.TryGetValue(SupportedLanguages.Default, out var zh))
            {
                foreach (var (key, text) in zh)
                {
                    // 反查只服务后端提示：UI 键不参与，否则「管理」「不能删除自己的账号」这类
                    // 与界面文案同字的提示会解析到按钮文案，译文随词表键序漂移。
                    if (!IsBackendKey(key))
                    {
                        continue;
                    }

                    source.TryAdd(text, key);
                }
            }

            _messages = messages;
            _sourceIndex = source;
            _version = Convert.ToHexStringLower(hash.GetHashAndReset())[..12];
            _loaded = true;

            return _messages;
        }
    }

    private static readonly JsonSerializerOptions LocaleJsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    /// <summary>词表文件结构：<c>{ "locale": "en", "messages": { … } }</c>。</summary>
    private sealed record LocaleFile(string? Locale, Dictionary<string, string>? Messages);
}
