/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：I18nCatalogUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/18
*描述：词表装载、回退链与提示渲染
*
*****************************************************************************/

using LubanAgentWebHost.I18n;

namespace LubanAgent.Tests;

/// <summary>
/// 多国语言词表：后端是唯一真源，回退链与「中文源文 → 键」反查错了会让界面串语言。
/// </summary>
[TestClass]
public class I18nCatalogUnitTest
{
    private static readonly string[] ExpectedLocales =
    [
        "en", "az", "es", "id", "it", "ja", "ko", "pt", "pl", "ru", "th", "tr", "zh-CN", "zh-TW"
    ];

    [TestInitialize]
    public void Setup() => I18nCatalog.ResetForTests();

    [TestCleanup]
    public void Cleanup() => I18nCatalog.ResetForTests();

    [TestMethod]
    public void Catalog_HasOneFilePerSupportedLanguage()
    {
        // 词表随程序发布到输出目录；漏拷会让线上整站只剩键名
        foreach (var locale in ExpectedLocales)
        {
            Assert.IsTrue(File.Exists(Path.Combine(I18nCatalog.Directory, $"{locale}.json")), $"缺少词表 {locale}.json");
        }

        CollectionAssert.AreEquivalent(ExpectedLocales, I18nCatalog.LoadedLocales.ToArray());
    }

    [TestMethod]
    public void Catalog_VersionIsContentHash()
    {
        var version = I18nCatalog.Version;

        Assert.AreEqual(12, version.Length);
        Assert.IsTrue(version.All(Uri.IsHexDigit), $"版本应为十六进制：{version}");
    }

    [TestMethod]
    public void Catalog_SimplifiedChineseCoversUiAndBackendMessages()
    {
        var zh = I18nCatalog.GetMessages("zh-CN");

        Assert.IsNotNull(zh);
        Assert.IsTrue(zh.Count > 1900, $"简体中文词表偏少：{zh.Count}");
        Assert.IsTrue(zh.Keys.Any(key => key.StartsWith("err.", StringComparison.Ordinal)), "缺少后端提示词条");
    }

    [TestMethod]
    public void Catalog_AllLocalesTranslateEveryKey()
    {
        // 上线要求 14 种语言全量翻译：任何语言缺键都等于把中文回退文本送到用户面前
        var keys = I18nCatalog.GetMessages("zh-CN")!.Keys.ToArray();

        foreach (var locale in ExpectedLocales)
        {
            var messages = I18nCatalog.GetMessages(locale);

            Assert.IsNotNull(messages, $"缺少词表 {locale}");
            var missing = keys.Where(key => !messages.ContainsKey(key)).ToArray();
            Assert.AreEqual(0, missing.Length, $"{locale} 缺 {missing.Length} 条：{string.Join(", ", missing.Take(5))}");
        }
    }

    [TestMethod]
    public void Catalog_MissingKeyFallsBackToEnglishThenChinese()
    {
        // 回退链用临时词表验证：真实词表已全量覆盖，缺口只能人工造出来
        var directory = Path.Combine(Path.GetTempPath(), "luban-i18n-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(directory);
        try
        {
            File.WriteAllText(Path.Combine(directory, "en.json"),
                """{"locale":"en","messages":{"err.demo.onlyEn":"English only"}}""");
            File.WriteAllText(Path.Combine(directory, "zh-CN.json"),
                """{"locale":"zh-CN","messages":{"err.demo.onlyEn":"仅英文有","err.demo.both":"两边都有"}}""");
            File.WriteAllText(Path.Combine(directory, "th.json"),
                """{"locale":"th","messages":{"err.demo.both":"มีทั้งสองภาษา"}}""");

            I18nCatalog.ResetForTests(directory);

            Assert.AreEqual("English only", I18nCatalog.Get("th", "err.demo.onlyEn"));
            Assert.AreEqual("มีทั้งสองภาษา", I18nCatalog.Get("th", "err.demo.both"));
            Assert.AreEqual("err.not.exists.at.all", I18nCatalog.Get("th", "err.not.exists.at.all"));
        }
        finally
        {
            I18nCatalog.ResetForTests();
            Directory.Delete(directory, true);
        }
    }

    [TestMethod]
    public void Catalog_ResolveKeyMapsChineseSourceToKey()
    {
        var key = I18nCatalog.ResolveKey("工作区不存在");

        Assert.IsNotNull(key);
        Assert.AreEqual("err.workspace.notFound", key);
        Assert.AreEqual("工作区不存在", I18nCatalog.Get("zh-CN", key!));
    }

    [TestMethod]
    public void Catalog_ResolveKeyIgnoresUiKeysWithSameText()
    {
        // UI 键与后端提示撞同一句中文时，反查必须落到后端键，否则界面文案决定接口译文
        Assert.AreEqual("cmd.category.manage", I18nCatalog.ResolveKey("管理"));
        Assert.AreEqual("err.auth.cannotDeleteSelf", I18nCatalog.ResolveKey("不能删除自己的账号"));
        Assert.AreEqual("err.arg.commitMessageRequired", I18nCatalog.ResolveKey("提交信息不能为空"));
        Assert.AreEqual("err.arg.serviceNameRequired", I18nCatalog.ResolveKey("服务名不能为空"));
        Assert.AreEqual("err.auth.inviteRequired", I18nCatalog.ResolveKey("请填写邀请码"));
    }

    [TestMethod]
    public void Catalog_BackendSourceTextsAreUnique()
    {
        // 反查表按中文源文建索引：后端命名空间内出现两条同文，译文会随词表键序漂移
        var zh = I18nCatalog.GetMessages("zh-CN")!;
        var duplicates = zh.Where(pair => I18nCatalog.IsBackendKey(pair.Key))
            .GroupBy(pair => pair.Value, StringComparer.Ordinal)
            .Where(group => group.Count() > 1)
            .Select(group => $"{group.Key} ← {string.Join("/", group.Select(pair => pair.Key))}")
            .ToArray();

        Assert.AreEqual(0, duplicates.Length, "后端提示源文重复：" + string.Join("; ", duplicates));
    }

    [TestMethod]
    public void Catalog_PlaceholderOrderMatchesSimplifiedChinese()
    {
        // 格式化按译文占位符出现顺序吃实参：多占位符译文换了顺序就会串参
        var zh = I18nCatalog.GetMessages("zh-CN")!;
        var problems = new List<string>();

        foreach (var (key, template) in zh)
        {
            var expected = Placeholders(template);
            if (expected.Length < 2)
            {
                continue;
            }

            foreach (var locale in ExpectedLocales.Where(item => item != "zh-CN"))
            {
                var actual = Placeholders(I18nCatalog.Get(locale, key));
                if (!expected.SequenceEqual(actual, StringComparer.Ordinal))
                {
                    problems.Add($"{locale}/{key}: {string.Join(",", expected)} ≠ {string.Join(",", actual)}");
                }
            }
        }

        Assert.AreEqual(0, problems.Count, "占位符顺序不一致：" + string.Join("; ", problems.Take(5)));
    }

    private static string[] Placeholders(string template)
    {
        var names = new List<string>();
        for (var index = 0; index < template.Length; index++)
        {
            if (template[index] != '{')
            {
                continue;
            }

            var end = template.IndexOf('}', index + 1);
            if (end < 0)
            {
                break;
            }

            names.Add(template[(index + 1)..end]);
            index = end;
        }

        return names.ToArray();
    }

    [TestMethod]
    public void Localizer_RendersKeySourceAndUnknownText()
    {
        // 键、中文源文都能换成目标语言；未登记的外部错误原样返回
        var byKey = Localizer.Render("err.workspace.notFound", "en", out var key);
        var bySource = Localizer.Render("工作区不存在", "en", out var sourceKey);

        Assert.AreEqual("Workspace not found", byKey);
        Assert.AreEqual(byKey, bySource);
        Assert.AreEqual(key, sourceKey);
        Assert.AreEqual("E1001: boom", Localizer.Render("E1001: boom", "en"));
        Assert.AreEqual("工作区不存在", Localizer.Render("工作区不存在", "zh-CN"));
    }

    [TestMethod]
    public void Localizer_FillsPlaceholdersInTemplateOrder()
    {
        // 模板占位符按出现顺序吃实参，译文语序不同也不受影响
        Assert.AreEqual("Generation failed: timeout", Localizer.Render("生成失败：{detail}", "en", "timeout"));
        Assert.AreEqual("生成失败：超时", Localizer.Render("生成失败：{detail}", "zh-CN", "超时"));
    }

    [TestMethod]
    public void Localizer_WithoutRequestContextUsesDefaultLocale()
    {
        // 测试进程没有请求上下文（CLI 的 Bearer 调用同理）：回落简体中文
        Assert.AreEqual(SupportedLanguages.Default, Localizer.Locale);
        Assert.AreEqual("工作区不存在", Localizer.T("err.workspace.notFound"));
    }

    [TestMethod]
    public void SupportedLanguages_MatchAcceptsAcceptLanguageHeader()
    {
        Assert.IsTrue(SupportedLanguages.TryMatch("zh-TW,zh;q=0.9", out var traditional));
        Assert.AreEqual("zh-TW", traditional);

        Assert.IsTrue(SupportedLanguages.TryMatch("ja-JP", out var japanese));
        Assert.AreEqual("ja", japanese);

        Assert.IsFalse(SupportedLanguages.TryMatch("de-DE,de;q=0.8", out _));
    }
}
