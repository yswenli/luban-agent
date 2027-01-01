/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgent.Tests
*文件名：SkillMarketServiceUnitTest
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：技能市场纯函数：输入归一、目录识别、ZIP 取文件、检索响应解析
*
*****************************************************************************/

namespace LubanAgent.Tests;

using System.IO.Compression;
using System.Net;
using System.Net.Http;
using System.Text;
using LubanAgentWebHost.Services.Market;

/// <summary>
/// <see cref="SkillMarketService"/> 与 <see cref="SkillsShClient"/> 的解析行为。
/// </summary>
[TestClass]
public class SkillMarketServiceUnitTest
{
    /// <summary>owner/repo、GitHub 链接、skills.sh 链接与 .git 后缀都要归一。</summary>
    [TestMethod]
    public void 输入归一的四种形态()
    {
        var plain = SkillMarketService.ParseInput("anthropics/skills");
        Assert.AreEqual("anthropics/skills", plain.Repo);
        Assert.IsNull(plain.Path);
        Assert.IsNull(plain.Skill);

        var gitUrl = SkillMarketService.ParseInput("https://github.com/vercel-labs/skills/tree/main/skills/find-skills");
        Assert.AreEqual("vercel-labs/skills", gitUrl.Repo);
        Assert.AreEqual("skills/find-skills", gitUrl.Path);

        var dotGit = SkillMarketService.ParseInput("https://github.com/vercel-labs/skills.git");
        Assert.AreEqual("vercel-labs/skills", dotGit.Repo);
        Assert.IsNull(dotGit.Path);

        var skillsSh = SkillMarketService.ParseInput("https://www.skills.sh/anthropics/skills/pdf");
        Assert.AreEqual("anthropics/skills", skillsSh.Repo);
        Assert.AreEqual("pdf", skillsSh.Skill);
    }

    /// <summary>无法识别与空输入按参数错误处理。</summary>
    [TestMethod]
    public void 输入无法识别时报参数错误()
    {
        Assert.ThrowsExactly<ArgumentException>(() => SkillMarketService.ParseInput(""));
        Assert.ThrowsExactly<ArgumentException>(() => SkillMarketService.ParseInput("https://www.skills.sh/onlyowner"));
        Assert.ThrowsExactly<ArgumentException>(() => SkillMarketService.ParseInput("not a repo"));
    }

    /// <summary>技能目录 = 含 SKILL.md 的目录；点开头的工具目录要排除，仓库根本身也算候选。</summary>
    [TestMethod]
    public void 技能目录识别排除点目录()
    {
        var tree = new List<GitHubTreeEntry>
        {
            new("SKILL.md", "blob", 10),
            new("skills/pdf/SKILL.md", "blob", 10),
            new("skills/pdf/references/guide.md", "blob", 100),
            new(".automations/pr-labeling/skills/pr-labeling/SKILL.md", "blob", 10),
            new("skills/pdf", "tree", 0)
        };

        var dirs = SkillMarketService.BuildSkillDirs(tree);

        CollectionAssert.AreEquivalent(
            new[] { "", "skills/pdf" },
            dirs.Select(x => x.Path).ToArray());
        Assert.AreEqual("pdf", dirs.Single(x => x.Path == "skills/pdf").Dir);
    }

    /// <summary>按 path 或 slug 过滤后只留一个候选，并统计文件数与体积。</summary>
    [TestMethod]
    public void 按目录与slug过滤候选()
    {
        var tree = new List<GitHubTreeEntry>
        {
            new("skills/pdf/SKILL.md", "blob", 10),
            new("skills/pdf/references/guide.md", "blob", 100),
            new("skills/pdf-extra/SKILL.md", "blob", 10)
        };
        var dirs = SkillMarketService.BuildSkillDirs(tree);

        var byPath = SkillMarketService.FilterSkillDirs(dirs, "skills/pdf", null, tree);
        Assert.AreEqual(1, byPath.Count);
        Assert.AreEqual(2, byPath[0].FileCount);
        Assert.AreEqual(110, byPath[0].Bytes);

        var bySlug = SkillMarketService.FilterSkillDirs(dirs, null, "pdf", tree);
        Assert.AreEqual(1, bySlug.Count, "slug 必须精确匹配目录名，不能被 pdf-extra 抢中");

        var all = SkillMarketService.FilterSkillDirs(dirs, null, null, tree);
        Assert.AreEqual(2, all.Count);
    }

    /// <summary>ZIP 快照要先剥掉 codeload 的顶层目录，再按技能目录过滤。</summary>
    [TestMethod]
    public void 取ZIP内技能文件时剥顶层目录()
    {
        using var zip = BuildZip(new Dictionary<string, string>
        {
            ["skills-main-abc123/skills/pdf/SKILL.md"] = "---\nname: pdf\n---\nbody",
            ["skills-main-abc123/skills/pdf/references/guide.md"] = "guide",
            ["skills-main-abc123/skills/other/SKILL.md"] = "---\nname: other\n---\nbody"
        });

        var files = SkillMarketService.ExtractSkillFiles(zip, "skills/pdf");

        CollectionAssert.AreEquivalent(
            new[] { "SKILL.md", "references/guide.md" },
            files.Select(f => f.RelativePath).ToArray());
        StringAssert.Contains(Encoding.UTF8.GetString(files.Single(f => f.RelativePath == "SKILL.md").Content), "name: pdf");
    }

    /// <summary>目标目录没有 SKILL.md 时按「找不到」处理。</summary>
    [TestMethod]
    public void 取ZIP内技能文件缺少SKILL时报找不到()
    {
        using var zip = BuildZip(new Dictionary<string, string>
        {
            ["repo-main-abc/skills/pdf/readme.md"] = "no skill"
        });

        Assert.ThrowsExactly<SkillMarketNotFoundException>(() => SkillMarketService.ExtractSkillFiles(zip, "skills/pdf"));
    }

    /// <summary>检索响应解析：字段齐、limit 生效、url 按 id 拼。</summary>
    [TestMethod]
    public void 解析检索响应()
    {
        const string body = """
            {"query":"pdf","skills":[
              {"id":"anthropics/skills/pdf","source":"anthropics/skills","skillId":"pdf","name":"pdf","installs":259919},
              {"id":"foo/bar/baz","source":"foo/bar","skillId":"baz","name":"baz","installs":12}
            ]}
            """;

        var items = SkillsShClient.Parse(body, 30);

        Assert.AreEqual(2, items.Count);
        Assert.AreEqual("anthropics/skills", items[0].Repo);
        Assert.AreEqual("pdf", items[0].Skill);
        Assert.AreEqual(259919, items[0].Installs);
        Assert.AreEqual("https://www.skills.sh/anthropics/skills/pdf", items[0].Url);

        Assert.AreEqual(1, SkillsShClient.Parse(body, 1).Count, "limit 应生效");
    }

    /// <summary>结构变化或非 JSON 都按「市场不可用」处理，不把原始异常抛给前端。</summary>
    [TestMethod]
    public void 解析检索响应结构异常时按不可用处理()
    {
        Assert.ThrowsExactly<SkillMarketUnavailableException>(() => SkillsShClient.Parse("""{"foo":1}""", 30));
        Assert.ThrowsExactly<SkillMarketUnavailableException>(() => SkillsShClient.Parse("not json", 30));
    }

    /// <summary>不足 2 字符不发请求（站点本身会 400）。</summary>
    [TestMethod]
    public async Task 检索词过短不发请求()
    {
        var handler = new StubHandler(_ => new HttpResponseMessage(HttpStatusCode.OK));
        var client = new SkillsShClient(handler);

        var items = await client.SearchAsync("p", 30);

        Assert.AreEqual(0, items.Count);
        Assert.AreEqual(0, handler.Calls, "不足 2 字符不应出站");
    }

    /// <summary>检索失败转「市场不可用」，带状态码。</summary>
    [TestMethod]
    public async Task 检索失败转市场不可用()
    {
        var handler = new StubHandler(_ => new HttpResponseMessage(HttpStatusCode.ServiceUnavailable));
        var client = new SkillsShClient(handler);

        var error = await Assert.ThrowsExactlyAsync<SkillMarketUnavailableException>(() => client.SearchAsync("pdf", 30));
        StringAssert.Contains(error.Message, "503");
        Assert.AreEqual(1, handler.Calls);
    }

    private static MemoryStream BuildZip(Dictionary<string, string> files)
    {
        var ms = new MemoryStream();
        using (var archive = new ZipArchive(ms, ZipArchiveMode.Create, leaveOpen: true))
        {
            foreach (var (path, content) in files)
            {
                var entry = archive.CreateEntry(path);
                using var writer = new StreamWriter(entry.Open(), Encoding.UTF8);
                writer.Write(content);
            }
        }

        ms.Position = 0;
        return ms;
    }

    private sealed class StubHandler : HttpMessageHandler
    {
        private readonly Func<HttpRequestMessage, HttpResponseMessage> _responder;

        public StubHandler(Func<HttpRequestMessage, HttpResponseMessage> responder) => _responder = responder;

        public int Calls { get; private set; }

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            Calls += 1;
            return Task.FromResult(_responder(request));
        }
    }
}
