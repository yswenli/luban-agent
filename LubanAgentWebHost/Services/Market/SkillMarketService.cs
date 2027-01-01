/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Market
*文件名：SkillMarketService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：技能市场编排：检索 → 定位仓库内目录 → 预览 → 拉仓库快照装进能力库
*
*****************************************************************************/

namespace LubanAgentWebHost.Services.Market;

using System.IO.Compression;

/// <summary>
/// 技能市场服务。
/// </summary>
/// <remarks>
/// <para>
/// 安装落点与 ZIP 导入完全一致：走 <see cref="CapabilityPackageService.InstallSkillAsync"/>，
/// 因此获得同一套 frontmatter 解析、内容哈希、附件入库、重名改名与免重启热生效。
/// </para>
/// <para>
/// 名称冲突默认「保留两者」（Core 的 <c>Unique()</c> 加数字后缀）；覆盖是破坏性选项，
/// 只在显式传 <see cref="SkillMarketInstallRequest.OverwriteId"/> 时发生，且拒绝内置 / 他人条目。
/// </para>
/// </remarks>
public sealed class SkillMarketService(
    SkillsShClient skillsSh,
    GitHubSkillClient github,
    ICapabilityStore store,
    CapabilityPackageService packageService)
{
    /// <summary>来源标记：写进技能表 <c>origin</c> 列。</summary>
    public const string OriginSkillsSh = "skills.sh";

    /// <summary>预览里 SKILL.md 头部最多回传的字符数。</summary>
    internal const int PreviewHeadChars = 8192;

    /// <summary>单个技能文件数上限（与 ZIP 导入同口径）。</summary>
    internal const int MaxSkillFiles = 500;

    /// <summary>单个技能解压后总字节上限（与 ZIP 导入同口径）。</summary>
    internal const long MaxSkillBytes = 16L * 1024 * 1024;

    /// <summary>安装单飞：同时只允许一个下载 + 解压，避免粗糙并发把内存与对方站点都打满。</summary>
    private static readonly SemaphoreSlim InstallGate = new(1, 1);

    /// <summary>检索技能。</summary>
    /// <param name="query">检索词。</param>
    /// <param name="limit">最多条数。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>命中项。</returns>
    public Task<IReadOnlyList<SkillSearchHit>> SearchAsync(string? query, int limit, CancellationToken ct = default)
        => skillsSh.SearchAsync(query, limit, ct);

    /// <summary>
    /// 把用户输入归一成 <c>owner/repo</c> + 可选路径 / 技能 slug。
    /// </summary>
    /// <param name="input">支持 <c>owner/repo</c>、GitHub 链接、skills.sh 详情链接。</param>
    /// <returns>归一结果。</returns>
    /// <exception cref="ArgumentException">无法识别。</exception>
    public static SkillMarketInput ParseInput(string? input)
    {
        var text = (input ?? "").Trim().TrimEnd('/');
        if (text.Length == 0)
        {
            throw new ArgumentException("请填写仓库地址", nameof(input));
        }

        if (text.EndsWith(".git", StringComparison.OrdinalIgnoreCase))
        {
            text = text[..^4];
        }

        var segments = text.Split('/', StringSplitOptions.RemoveEmptyEntries).ToList();

        // skills.sh 详情页：https://www.skills.sh/<owner>/<repo>/<skill>
        var skillsShIndex = segments.FindIndex(x => x.Contains("skills.sh", StringComparison.OrdinalIgnoreCase));
        if (skillsShIndex >= 0)
        {
            segments = segments.Skip(skillsShIndex + 1).ToList();
            if (segments.Count < 2)
            {
                throw new ArgumentException("skills.sh 链接里没有仓库信息");
            }

            var repoSh = $"{segments[0]}/{segments[1]}";
            var skillSh = segments.Count >= 3 ? segments[2] : null;
            if (!GitHubSkillClient.IsValidRepo(repoSh))
            {
                throw new ArgumentException("无法识别的仓库地址，请填写 owner/repo 或 GitHub 链接");
            }

            return new SkillMarketInput(repoSh, null, skillSh);
        }

        // GitHub 链接：https://github.com/<owner>/<repo>[/tree/<branch>/<path>]
        var githubIndex = segments.FindIndex(x => x.Equals("github.com", StringComparison.OrdinalIgnoreCase));
        if (githubIndex >= 0)
        {
            segments = segments.Skip(githubIndex + 1).ToList();
            if (segments.Count < 2)
            {
                throw new ArgumentException("GitHub 链接里没有仓库信息");
            }

            var repoGit = $"{segments[0]}/{segments[1]}";
            if (!GitHubSkillClient.IsValidRepo(repoGit))
            {
                throw new ArgumentException("无法识别的仓库地址，请填写 owner/repo 或 GitHub 链接");
            }

            string? pathGit = null;
            if (segments.Count > 3 && segments[2].Equals("tree", StringComparison.OrdinalIgnoreCase))
            {
                // tree/<branch>/<path…>：分支名只取一段，其余视为目录
                pathGit = string.Join('/', segments.Skip(4));
            }

            return new SkillMarketInput(repoGit, string.IsNullOrWhiteSpace(pathGit) ? null : pathGit, null);
        }

        var repo = $"{segments.ElementAtOrDefault(0)}/{segments.ElementAtOrDefault(1)}";
        if (!GitHubSkillClient.IsValidRepo(repo) || segments.Count > 3)
        {
            throw new ArgumentException("无法识别的仓库地址，请填写 owner/repo 或 GitHub 链接");
        }

        var extra = segments.Count >= 3 ? segments[2] : null;
        return new SkillMarketInput(repo, null, string.IsNullOrWhiteSpace(extra) ? null : extra);
    }

    /// <summary>
    /// 读技能详情：仓库元信息 + 候选目录；仅当命中唯一目录时返回预览。
    /// </summary>
    /// <param name="repo">仓库。</param>
    /// <param name="path">仓库内目录。</param>
    /// <param name="skill">skills.sh 技能 slug。</param>
    /// <param name="gitRef">固定提交；留空取默认分支最新提交。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>详情。</returns>
    public async Task<SkillMarketDetail> GetDetailAsync(string repo, string? path, string? skill, string? gitRef, CancellationToken ct = default)
    {
        if (!GitHubSkillClient.IsValidRepo(repo))
        {
            throw new ArgumentException("仓库格式应为 owner/repo", nameof(repo));
        }

        var info = await github.GetRepoAsync(repo, ct).ConfigureAwait(false);
        var reference = !string.IsNullOrWhiteSpace(gitRef) && GitHubSkillClient.IsValidRef(gitRef)
            ? gitRef!
            : await github.GetLatestRefAsync(repo, ct: ct).ConfigureAwait(false) ?? info.Branch;
        var tree = await github.GetTreeAsync(repo, reference, ct).ConfigureAwait(false);

        var candidates = BuildCandidates(tree);
        var filtered = FilterCandidates(candidates, path, skill);

        if (filtered.Count != 1)
        {
            return new SkillMarketDetail(info, reference, filtered, null);
        }

        var preview = await BuildPreviewAsync(repo, reference, filtered[0].Path, tree, info, ct).ConfigureAwait(false);
        return new SkillMarketDetail(info, reference, filtered, preview);
    }

    /// <summary>
    /// 安装技能（新增或覆盖）。下载 + 解压 + 落库全程单飞。
    /// </summary>
    /// <param name="request">安装请求。</param>
    /// <param name="userId">归属用户。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>安装结果。</returns>
    public async Task<SkillInstallOutcome> InstallAsync(SkillMarketInstallRequest request, string userId, CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        var repo = (request.Repo ?? "").Trim();
        // 空串表示「仓库根就是技能目录」（根级技能），不能与「没传 path」混为一谈，否则会退回按目录名匹配而找不到根候选
        var path = request.Path is null ? null : request.Path.Trim().Trim('/');
        var skill = string.IsNullOrWhiteSpace(request.Skill) ? null : request.Skill!.Trim();

        // 覆盖时以上库里的来源为准：前端传错仓库不该把技能指到别处去
        if (request.OverwriteId > 0)
        {
            var existing = await store.GetAsync(CapabilityKind.Skill, request.OverwriteId, userId, false, ct).ConfigureAwait(false)
                           ?? throw new SkillMarketNotFoundException($"技能不存在：{request.OverwriteId}");
            repo = ReadExtra(existing, "originRepo") ?? repo;
            path ??= ReadExtra(existing, "originPath");
            skill ??= existing.Name;
        }

        if (!GitHubSkillClient.IsValidRepo(repo))
        {
            throw new ArgumentException("仓库格式应为 owner/repo", nameof(request));
        }

        if (!InstallGate.Wait(0))
        {
            throw new InvalidOperationException("正在安装其他技能，请稍候再试");
        }

        try
        {
            var info = await github.GetRepoAsync(repo, ct).ConfigureAwait(false);
            var skillPath = path ?? await ResolvePathAsync(repo, info.Branch, skill, ct).ConfigureAwait(false);

            var reference = !string.IsNullOrWhiteSpace(request.Ref) && GitHubSkillClient.IsValidRef(request.Ref)
                ? request.Ref!
                : await github.GetLatestRefAsync(repo, skillPath, ct).ConfigureAwait(false)
                  ?? await github.GetLatestRefAsync(repo, ct: ct).ConfigureAwait(false)
                  ?? info.Branch;

            using var zip = await github.DownloadZipAsync(repo, reference, ct).ConfigureAwait(false);
            var files = ExtractSkillFiles(zip, skillPath);

            var dir = skillPath.Length == 0
                ? repo[(repo.LastIndexOf('/') + 1)..]
                : skillPath[(skillPath.LastIndexOf('/') + 1)..];
            var options = new SkillInstallOptions
            {
                Origin = OriginSkillsSh,
                OriginRepo = repo,
                OriginPath = skillPath,
                OriginRef = reference,
                Visibility = string.IsNullOrWhiteSpace(request.Visibility) ? CapabilityVisibility.Private : request.Visibility!,
                Enabled = request.Enabled ?? true,
                Name = request.Name,
                OverwriteId = request.OverwriteId
            };

            var result = await packageService.InstallSkillAsync(dir, files, userId, options, ct).ConfigureAwait(false);
            return new SkillInstallOutcome(result, reference, skillPath);
        }
        finally
        {
            InstallGate.Release();
        }
    }

    /// <summary>检查一批技能是否有上游更新。</summary>
    /// <param name="ids">技能主键。</param>
    /// <param name="userId">当前用户。</param>
    /// <param name="ct">取消令牌。</param>
    /// <returns>逐条结果。</returns>
    public async Task<IReadOnlyList<SkillUpdateStatus>> CheckAsync(IReadOnlyList<long> ids, string userId, CancellationToken ct = default)
    {
        var results = new List<SkillUpdateStatus>();
        foreach (var id in ids.Distinct())
        {
            ct.ThrowIfCancellationRequested();

            var item = await store.GetAsync(CapabilityKind.Skill, id, userId, false, ct).ConfigureAwait(false);
            if (item is null)
            {
                results.Add(new SkillUpdateStatus(id, null, true, "技能不存在"));
                continue;
            }

            var repo = ReadExtra(item, "originRepo");
            var path = ReadExtra(item, "originPath");
            var installed = ReadExtra(item, "originRef");
            if (!GitHubSkillClient.IsValidRepo(repo) || string.IsNullOrWhiteSpace(installed))
            {
                results.Add(new SkillUpdateStatus(id, null, true, "本地技能，没有上游来源"));
                continue;
            }

            string? latest;
            try
            {
                latest = await github.GetLatestRefAsync(repo!, path, ct).ConfigureAwait(false);
            }
            catch (SkillMarketUnavailableException ex)
            {
                results.Add(new SkillUpdateStatus(id, null, true, ex.Message));
                continue;
            }

            results.Add(new SkillUpdateStatus(
                id,
                latest,
                string.Equals(latest, installed, StringComparison.OrdinalIgnoreCase),
                null));
        }

        return results;
    }

    /// <summary>把序列化过的 <c>extra</c> 值读成字符串。</summary>
    /// <param name="item">条目。</param>
    /// <param name="key">键。</param>
    /// <returns>值；缺失返回 <c>null</c>。</returns>
    internal static string? ReadExtra(CapabilityListItem item, string key)
        => item.Extra.TryGetValue(key, out var value) && value is not null
            ? value.ToString()
            : null;

    /// <summary>从目录树里找出所有技能目录（含 <c>SKILL.md</c> 的目录），排除点开头的工具目录。</summary>
    /// <param name="tree">目录树。</param>
    /// <returns>候选（未带文件统计）。</returns>
    internal static List<(string Path, string Dir)> BuildSkillDirs(IReadOnlyList<GitHubTreeEntry> tree)
    {
        const string skillFileName = "SKILL.md";
        var dirs = new List<(string, string)>();
        foreach (var entry in tree)
        {
            if (!entry.Type.Equals("blob", StringComparison.OrdinalIgnoreCase))
            {
                continue;
            }

            // 只认仓库根 "SKILL.md" 与 "<dir>/SKILL.md"
            var isRoot = entry.Path.Equals(skillFileName, StringComparison.OrdinalIgnoreCase);
            var isNested = entry.Path.EndsWith("/" + skillFileName, StringComparison.OrdinalIgnoreCase);
            if (!isRoot && !isNested)
            {
                continue;
            }

            var dir = isRoot ? "" : entry.Path[..^(skillFileName.Length + 1)];

            if (dir.Split('/').Any(segment => segment.StartsWith('.')))
            {
                continue;
            }

            dirs.Add((dir, dir.Length == 0 ? "" : dir[(dir.LastIndexOf('/') + 1)..]));
        }

        return dirs;
    }

    /// <summary>按目录 / slug 过滤候选，并补上文件数与体积。</summary>
    /// <param name="dirs">候选目录。</param>
    /// <param name="path">指定目录（优先）。</param>
    /// <param name="skill">技能 slug。</param>
    /// <param name="tree">目录树（用于统计）；为空时统计为 0。</param>
    /// <returns>候选列表。</returns>
    internal static List<SkillCandidate> FilterSkillDirs(
        IReadOnlyList<(string Path, string Dir)> dirs,
        string? path,
        string? skill,
        IReadOnlyList<GitHubTreeEntry>? tree = null)
    {
        IEnumerable<(string Path, string Dir)> matched = dirs;

        if (!string.IsNullOrWhiteSpace(path))
        {
            matched = dirs.Where(x => x.Path.Equals(path, StringComparison.OrdinalIgnoreCase));
        }
        else if (!string.IsNullOrWhiteSpace(skill))
        {
            matched = dirs.Where(x => x.Dir.Equals(skill, StringComparison.OrdinalIgnoreCase));
        }

        return matched
            .OrderBy(x => x.Path.Count(c => c == '/'))
            .ThenBy(x => x.Path, StringComparer.OrdinalIgnoreCase)
            .Select(x =>
            {
                var files = tree is null ? [] : InDir(tree, x.Path).ToList();
                return new SkillCandidate(x.Path, x.Dir, files.Count, files.Sum(f => f.Size));
            })
            .ToList();
    }

    /// <summary>取目录下的全部文件（<paramref name="dir"/> 为空表示仓库根）。</summary>
    internal static IEnumerable<GitHubTreeEntry> InDir(IReadOnlyList<GitHubTreeEntry> tree, string dir)
        => dir.Length == 0
            ? tree.Where(x => x.Type.Equals("blob", StringComparison.OrdinalIgnoreCase) && !x.Path.Contains('/'))
            : tree.Where(x => x.Type.Equals("blob", StringComparison.OrdinalIgnoreCase)
                              && x.Path.StartsWith(dir + "/", StringComparison.OrdinalIgnoreCase));

    /// <summary>解析 SKILL.md 的 frontmatter（只取 name / description）。</summary>
    /// <param name="content">SKILL.md 全文。</param>
    /// <returns>名称与说明。</returns>
    internal static (string? Name, string? Description) ParseFrontmatter(string? content)
    {
        if (string.IsNullOrWhiteSpace(content))
        {
            return (null, null);
        }

        var lines = content.Replace("\r\n", "\n").Split('\n');
        if (lines.Length == 0 || !lines[0].TrimStart('\uFEFF').Trim().Equals("---", StringComparison.Ordinal))
        {
            return (null, null);
        }

        string? name = null;
        string? description = null;
        for (var i = 1; i < lines.Length; i++)
        {
            var line = lines[i].Trim();
            if (line.Equals("---", StringComparison.Ordinal))
            {
                break;
            }

            var colon = line.IndexOf(':');
            if (colon <= 0)
            {
                continue;
            }

            var key = line[..colon].Trim();
            var value = line[(colon + 1)..].Trim().Trim('"', '\'');
            if (key.Equals("name", StringComparison.OrdinalIgnoreCase))
            {
                name = value;
            }
            else if (key.Equals("description", StringComparison.OrdinalIgnoreCase))
            {
                description = value;
            }
        }

        return (string.IsNullOrWhiteSpace(name) ? null : name, string.IsNullOrWhiteSpace(description) ? null : description);
    }

    private List<SkillCandidate> BuildCandidates(IReadOnlyList<GitHubTreeEntry> tree)
        => FilterSkillDirs(BuildSkillDirs(tree), null, null, tree);

    private List<SkillCandidate> FilterCandidates(IReadOnlyList<SkillCandidate> candidates, string? path, string? skill)
        => string.IsNullOrWhiteSpace(path) && string.IsNullOrWhiteSpace(skill)
            ? candidates.ToList()
            : candidates.Where(x => string.IsNullOrWhiteSpace(path)
                    ? x.Dir.Equals(skill, StringComparison.OrdinalIgnoreCase)
                    : x.Path.Equals(path!.Trim().Trim('/'), StringComparison.OrdinalIgnoreCase))
                .ToList();

    private async Task<SkillPreview> BuildPreviewAsync(
        string repo,
        string reference,
        string dir,
        IReadOnlyList<GitHubTreeEntry> tree,
        SkillRepoInfo info,
        CancellationToken ct)
    {
        var skillMdPath = dir.Length == 0 ? "SKILL.md" : $"{dir}/SKILL.md";
        var text = await github.ReadTextAsync(repo, reference, skillMdPath, ct).ConfigureAwait(false)
                   ?? throw new SkillMarketNotFoundException($"{repo}@{reference} 下找不到 {skillMdPath}");

        var (name, description) = ParseFrontmatter(text);
        var files = InDir(tree, dir)
            .OrderBy(x => x.Path, StringComparer.OrdinalIgnoreCase)
            .Select(x => new SkillPreviewFile(dir.Length == 0 ? x.Path : x.Path[(dir.Length + 1)..], x.Size))
            .ToList();

        return new SkillPreview(
            repo,
            info.Branch,
            reference,
            info.Stars,
            info.Archived,
            dir,
            dir.Length == 0 ? repo[(repo.LastIndexOf('/') + 1)..] : dir[(dir.LastIndexOf('/') + 1)..],
            string.IsNullOrWhiteSpace(name) ? dir : name!,
            description,
            files,
            files.Sum(f => f.Size),
            text.Length > PreviewHeadChars ? text[..PreviewHeadChars] : text,
            text.Length > PreviewHeadChars);
    }

    private async Task<string> ResolvePathAsync(string repo, string branch, string? skill, CancellationToken ct)
    {
        var tree = await github.GetTreeAsync(repo, branch, ct).ConfigureAwait(false);
        var candidates = FilterSkillDirs(BuildSkillDirs(tree), null, skill, tree);
        if (candidates.Count == 1)
        {
            return candidates[0].Path;
        }

        throw new ArgumentException(candidates.Count == 0
            ? "仓库里没有找到这个技能的 SKILL.md"
            : "仓库里有多个同名技能目录，请先在详情里选定目录");
    }

    /// <summary>从仓库快照 ZIP 里仅取出目标目录的文件。</summary>
    /// <param name="zip">仓库快照。</param>
    /// <param name="dir">仓库内技能目录；空串表示仓库根。</param>
    /// <returns>相对路径 + 字节内容。</returns>
    internal static List<(string RelativePath, byte[] Content)> ExtractSkillFiles(MemoryStream zip, string dir)
    {
        zip.Position = 0;
        using var archive = new ZipArchive(zip, ZipArchiveMode.Read, leaveOpen: true);

        var files = new List<(string, byte[])>();
        long total = 0;
        foreach (var entry in archive.Entries)
        {
            if (entry.FullName.EndsWith('/') || entry.FullName.EndsWith('\\'))
            {
                continue;
            }

            var normalized = entry.FullName.Replace('\\', '/').TrimStart('/');
            var firstSlash = normalized.IndexOf('/');
            if (firstSlash < 0)
            {
                continue;
            }

            // codeload 的 ZIP 顶层是 "<repo>-<sha>/"，先剥掉
            var inside = normalized[(firstSlash + 1)..];
            string relative;
            if (dir.Length == 0)
            {
                relative = inside;
            }
            else if (inside.StartsWith(dir + "/", StringComparison.OrdinalIgnoreCase))
            {
                relative = inside[(dir.Length + 1)..];
            }
            else
            {
                continue;
            }

            total += entry.Length;
            if (files.Count >= MaxSkillFiles)
            {
                throw new SkillMarketLimitException($"技能文件数超过上限 {MaxSkillFiles}");
            }

            if (total > MaxSkillBytes)
            {
                throw new SkillMarketLimitException($"技能解压后超过上限 {MaxSkillBytes / 1024 / 1024}MB");
            }

            using var buffer = new MemoryStream();
            using (var source = entry.Open())
            {
                source.CopyTo(buffer);
            }

            files.Add((relative, buffer.ToArray()));
        }

        if (!files.Any(f => string.Equals(f.Item1, "SKILL.md", StringComparison.OrdinalIgnoreCase)))
        {
            throw new SkillMarketNotFoundException("目标目录里没有 SKILL.md");
        }

        return files;
    }
}

/// <summary>
/// 归一后的仓库输入。
/// </summary>
/// <param name="Repo">仓库 <c>owner/repo</c>。</param>
/// <param name="Path">仓库内目录。</param>
/// <param name="Skill">技能 slug。</param>
public sealed record SkillMarketInput(string Repo, string? Path, string? Skill);
