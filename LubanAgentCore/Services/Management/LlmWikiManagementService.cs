/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Management
*文件名：LlmWikiManagementService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/10/27
*描述：LLM Wiki 知识库管理实现。
*
*=================================================
*修改标记
*修改时间：2026/10/27
*修改人： yswenli
*版本号： V1.0.0.0
*描述：LLM Wiki 知识库管理实现。
*
*****************************************************************************/

namespace LubanAgentCore.Services.Management;

/// <summary>
/// LLM Wiki 知识库管理实现。
/// </summary>
/// <remarks>
/// 索引/检索/wiki 能力依赖嵌入模型，故 <see cref="IRetrievalService"/>、<see cref="IWikiService"/>、
/// <see cref="KnowledgeTaskService"/> 均为可选依赖（宿主仅在配置嵌入模型时注册）；
/// 未启用时相关方法抛带说明的 <see cref="InvalidOperationException"/>，而工作区与文件索引的增删查仍可用。
/// 授权确认、关键字匹配、进度窗与提示文案仍留在命令层。
/// </remarks>
public sealed class LlmWikiManagementService : ILlmWikiManagementService
{
    private const string DefaultConfigDir = ".luban-agent";
    private const string NoEmbedderMessage = "当前未配置嵌入模型，无法进行知识库索引或检索。";

    private readonly IWorkspaceManager _workspaces;
    private readonly ILlmWikiFileStore _files;
    private readonly ILlmWikiChunkStore _chunks;
    private readonly IRetrievalService? _retrieval;
    private readonly IWikiService? _wiki;
    private readonly KnowledgeTaskService? _tasks;

    /// <summary>创建 LLM Wiki 管理服务。</summary>
    /// <param name="workspaces">工作区管理器（解析根路径与归属用户）。</param>
    /// <param name="files">LLM Wiki 文件索引仓储缝。</param>
    /// <param name="chunks">LLM Wiki 切块索引仓储缝。</param>
    /// <param name="retrieval">检索服务；未配置嵌入模型时为 null。</param>
    /// <param name="wiki">wiki 知识库服务；未配置嵌入模型时为 null。</param>
    /// <param name="tasks">后台知识库任务服务；未配置嵌入模型时为 null。</param>
    public LlmWikiManagementService(
        IWorkspaceManager workspaces,
        ILlmWikiFileStore files,
        ILlmWikiChunkStore chunks,
        IRetrievalService? retrieval = null,
        IWikiService? wiki = null,
        KnowledgeTaskService? tasks = null)
    {
        _workspaces = workspaces ?? throw new ArgumentNullException(nameof(workspaces));
        _files = files ?? throw new ArgumentNullException(nameof(files));
        _chunks = chunks ?? throw new ArgumentNullException(nameof(chunks));
        _retrieval = retrieval;
        _wiki = wiki;
        _tasks = tasks;
    }

    /// <inheritdoc />
    public Task<WorkspaceInfo> CreateAsync(
        string rootPath,
        string? name,
        string? groupName = null,
        bool isPublic = false,
        CancellationToken ct = default)
        => _workspaces.CreateWorkspaceAsync(rootPath, name, WorkspaceTypes.LlmWiki, groupName, isPublic);

    /// <inheritdoc />
    public async Task DeleteAsync(string workspaceId, CancellationToken ct = default)
    {
        await _workspaces.DeleteWorkspaceAsync(workspaceId);
    }

    /// <inheritdoc />
    public async Task<IReadOnlyList<WikiFileInfo>> ListFilesAsync(string workspaceId, CancellationToken ct = default)
    {
        var workspace = await RequireReadableWorkspaceAsync(workspaceId);
        var files = await _files.GetByWorkspaceAsync(workspace.WorkspaceId);
        return files
            .Select(f => new WikiFileInfo(f.FilePath, f.Language, f.ChunkCount, f.IndexedTime))
            .ToList();
    }

    /// <inheritdoc />
    public async Task<IReadOnlyList<WikiPageInfo>> ListPagesAsync(string workspaceId, CancellationToken ct = default)
    {
        var workspace = await RequireReadableWorkspaceAsync(workspaceId);
        var wikiRoot = Path.Combine(workspace.RootPath, "wiki");
        if (!Directory.Exists(wikiRoot)) return Array.Empty<WikiPageInfo>();

        // 切块数按文件路径关联索引仓储；未索引的页面保留 0，界面据此隐藏块数
        var chunksByPath = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
        foreach (var file in await _files.GetByWorkspaceAsync(workspace.WorkspaceId))
        {
            if (string.IsNullOrWhiteSpace(file.FilePath)) continue;
            var full = Path.IsPathFullyQualified(file.FilePath)
                ? Path.GetFullPath(file.FilePath)
                : Path.GetFullPath(Path.Combine(workspace.RootPath, file.FilePath));
            chunksByPath[full] = file.ChunkCount;
        }

        var pages = new List<WikiPageInfo>();
        foreach (var path in ChunkerFactory.EnumerateFiles(wikiRoot, "*.md"))
        {
            ct.ThrowIfCancellationRequested();
            if (string.Equals(Path.GetFileName(path), "log.md", StringComparison.OrdinalIgnoreCase)) continue;

            var relative = Path.GetRelativePath(wikiRoot, path).Replace('\\', '/');
            try
            {
                var page = WikiPageSerializer.Parse(relative, await File.ReadAllTextAsync(path, ct));
                chunksByPath.TryGetValue(Path.GetFullPath(path), out var chunkCount);
                pages.Add(new WikiPageInfo(
                    relative,
                    string.IsNullOrWhiteSpace(page.Title) ? Path.GetFileNameWithoutExtension(relative) : page.Title.Trim(),
                    NormalizePageType(relative, page.Type),
                    string.IsNullOrWhiteSpace(page.IndexSummary) ? ExtractPageSummary(page.Body) : page.IndexSummary.Trim(),
                    page.Updated ?? File.GetLastWriteTime(path),
                    chunkCount));
            }
            catch (Exception ex)
            {
                // 单页损坏（frontmatter 解析失败、被占用）不应让整页列表失败
                Logger.Warn($"读取 wiki 页面失败: {relative} - {ex.Message}", ex);
            }
        }

        return pages
            .OrderBy(page => page.RelativePath.Contains('/') ? 1 : 0)
            .ThenBy(page => page.RelativePath.Equals("overview.md", StringComparison.OrdinalIgnoreCase) ? 0
                : page.RelativePath.Equals("index.md", StringComparison.OrdinalIgnoreCase) ? 1 : 2)
            .ThenBy(page => page.RelativePath, StringComparer.OrdinalIgnoreCase)
            .ToList();
    }

    /// <summary>页面类型归一：保留 schema 内的类型，index/overview 按路径判定，其余按一级目录推断。</summary>
    private static string NormalizePageType(string relativePath, string? type)
    {
        if (relativePath.Equals("index.md", StringComparison.OrdinalIgnoreCase)) return "index";
        if (relativePath.Equals("overview.md", StringComparison.OrdinalIgnoreCase)) return "overview";

        var value = (type ?? "").Trim().ToLowerInvariant();
        if (value is "overview" or "entity" or "concept" or "query" or "source") return value;

        var folder = relativePath.Contains('/') ? relativePath[..relativePath.IndexOf('/')] : "";
        return folder switch
        {
            "entities" => "entity",
            "concepts" => "concept",
            "queries" => "query",
            "sources" => "source",
            _ => "source"
        };
    }

    /// <summary>正文摘要：取第一条非标题、非代码、非表格的正文行，去掉 Markdown 标记后截断。</summary>
    private static string ExtractPageSummary(string body)
    {
        foreach (var raw in body.Replace("\r\n", "\n").Split('\n'))
        {
            var line = raw.Trim();
            if (line.Length == 0 || line.StartsWith('#') || line.StartsWith("```") || line.StartsWith('|')) continue;

            line = Regex.Replace(line, @"!?\[([^\]]*)\]\([^)]*\)", "$1");
            line = line.TrimStart('-', '*', '+', '>', ' ').Replace("**", "").Replace("__", "").Replace("`", "").Trim();
            if (line.Length == 0) continue;

            return line.Length <= 160 ? line : line[..160] + "…";
        }

        return "";
    }

    /// <inheritdoc />
    public async Task<IndexReport> IndexFilesAsync(string workspaceId, string? glob = null, CancellationToken ct = default)
    {
        var workspace = await RequireWorkspaceAsync(workspaceId);
        return await RequireRetrieval().IndexDirectoryAsync(
            workspace.RootPath, glob, force: false, progress: null, cancellationToken: ct, workspaceId: workspaceId);
    }

    /// <inheritdoc />
    public async Task<KnowledgeTaskInfo?> StartIndexAsync(string workspaceId, string? glob = null, CancellationToken ct = default)
    {
        if (_tasks is null) return null;

        var workspace = await RequireWorkspaceAsync(workspaceId);
        return _tasks.StartIndex(workspaceId, workspace.RootPath, glob, workspace.UserId);
    }

    /// <inheritdoc />
    public async Task<IReadOnlyList<RetrievalResult>> SearchAsync(
        string workspaceId, string query, WikiSearchScope scope, CancellationToken ct = default)
    {
        var workspace = await RequireReadableWorkspaceAsync(workspaceId);
        var id = workspace.WorkspaceId;

        if (scope == WikiSearchScope.RawOnly)
        {
            return await RequireRetrieval().SearchAsync(
                query, topK: 5, pathPrefix: null, language: null, cancellationToken: ct, workspaceId: id);
        }

        return await RequireWiki().SearchAsync(
            query, topK: null, includeRaw: scope != WikiSearchScope.WikiOnly, cancellationToken: ct, workspaceId: id);
    }

    /// <inheritdoc />
    public async Task<WikiStatus> GetStatusAsync(string workspaceId, CancellationToken ct = default)
    {
        if (string.IsNullOrEmpty(workspaceId))
            throw new InvalidOperationException("必须指定工作区");

        var workspace = await RequireReadableWorkspaceAsync(workspaceId);
        var stats = await RequireWiki().GetStatsAsync(ct, workspace.WorkspaceId);
        var files = await _files.GetByWorkspaceAsync(workspace.WorkspaceId);
        var chunks = await _chunks.CountByWorkspaceAsync(workspace.WorkspaceId);

        return new WikiStatus(stats.PageCount, stats.LastRebuildSummary, files.Count, chunks);
    }

    /// <inheritdoc />
    public async Task<WikiLintReport> LintAsync(string workspaceId, CancellationToken ct = default)
    {
        var workspace = await RequireReadableWorkspaceAsync(workspaceId);
        return await RequireWiki().LintAsync(ct, workspace.WorkspaceId);
    }

    /// <inheritdoc />
    public async Task<IndexReport> RebuildAsync(string workspaceId, CancellationToken ct = default)
    {
        var workspace = await RequireWorkspaceAsync(workspaceId);
        return await RequireWiki().RebuildIndexAsync(ct, workspace.WorkspaceId);
    }

    /// <inheritdoc />
    public async Task<KnowledgeTaskInfo?> StartRebuildAsync(string workspaceId, CancellationToken ct = default)
    {
        if (_tasks is null) return null;

        var workspace = await RequireWorkspaceAsync(workspaceId);
        return _tasks.StartWikiRebuild(workspaceId, workspace.RootPath, workspace.UserId);
    }

    /// <inheritdoc />
    public async Task<WikiIngestDraft> PrepareIngestAsync(
        string workspaceId, string target, IProgress<string>? progress = null, CancellationToken ct = default)
    {
        var workspace = await RequireWorkspaceAsync(workspaceId);
        var files = KnowledgeTaskService.ResolveFiles(workspace.RootPath, target);
        if (files.Count == 0)
            throw new InvalidOperationException($"未找到匹配文件: {target}");

        var rootFull = Path.GetFullPath(workspace.RootPath);
        var registry = SourceExtractorRegistry.CreateDefault();
        var sb = new StringBuilder();
        sb.Append("# Wiki Ingest 源文件\n\n");
        sb.Append($"- 生成时间：{DateTime.Now:yyyy-MM-dd HH:mm:ss}\n");
        sb.Append($"- 源文件数：{files.Count}\n\n");

        var merged = 0;
        var skipped = new List<string>();

        for (var i = 0; i < files.Count; i++)
        {
            ct.ThrowIfCancellationRequested();

            var file = files[i];
            var rel = KnowledgeTaskService.ToRelativePath(rootFull, file);
            progress?.Report($"正在提取源文件 {i + 1}/{files.Count}：{rel}");

            try
            {
                var extracted = await registry.ExtractAsync(file, ct);
                var body = string.IsNullOrWhiteSpace(extracted.Markdown) ? extracted.Text : extracted.Markdown;
                sb.Append("## ").Append(rel).Append("\n\n");
                if (extracted.Truncated) sb.Append("> （内容已截断）\n\n");
                sb.Append(body).Append("\n\n");
                merged++;
            }
            catch (Exception ex)
            {
                skipped.Add($"跳过 {rel}: {ex.Message}");
            }
        }

        if (merged == 0)
            return new WikiIngestDraft(string.Empty, string.Empty, 0, files.Count, false, skipped);

        var mergedText = sb.ToString();
        var truncated = false;
        if (mergedText.Length > TextExtractor.MaxChars)
        {
            mergedText = mergedText[..TextExtractor.MaxChars];
            truncated = true;
        }

        var tempDir = Path.Combine(workspace.RootPath, workspace.ConfigPath ?? DefaultConfigDir, "temp");
        Directory.CreateDirectory(tempDir);
        var tempPath = Path.Combine(tempDir, $"wiki-ingest-{DateTime.Now:yyyyMMddHHmmss}.md");
        await File.WriteAllTextAsync(tempPath, mergedText, ct);

        return new WikiIngestDraft(
            tempPath,
            KnowledgeTaskService.ToRelativePath(rootFull, tempPath),
            merged,
            files.Count,
            truncated,
            skipped);
    }

    /// <inheritdoc />
    public async Task<KnowledgeTaskInfo?> StartIngestAsync(string workspaceId, string target, CancellationToken ct = default)
    {
        if (_tasks is null) return null;

        var workspace = await RequireWorkspaceAsync(workspaceId);
        return _tasks.StartWikiIngest(workspaceId, workspace.RootPath, target);
    }

    /// <inheritdoc />
    public async Task ClearAsync(string workspaceId, CancellationToken ct = default)
    {
        var workspace = await RequireWorkspaceAsync(workspaceId);
        await _files.DeleteByWorkspaceAsync(workspace.WorkspaceId);
        await _chunks.DeleteByWorkspaceAsync(workspace.WorkspaceId);
    }

    /// <summary>写操作要求工作区为当前用户自有的知识库（共享只读工作区与普通工作区均拒绝）。</summary>
    private async Task<WorkspaceInfo> RequireWorkspaceAsync(string workspaceId)
    {
        var workspace = await _workspaces.GetWorkspaceAsync(workspaceId).ConfigureAwait(false);
        if (workspace is null
            || workspace.IsReadOnly
            || !string.Equals(workspace.Type, WorkspaceTypes.LlmWiki, StringComparison.Ordinal))
        {
            throw new InvalidOperationException($"找不到工作区: {workspaceId}");
        }

        return workspace;
    }

    /// <summary>读操作允许本人工作区或他人公共知识库。</summary>
    private async Task<WorkspaceInfo> RequireReadableWorkspaceAsync(string workspaceId)
        => await _workspaces.GetVisibleWorkspaceAsync(workspaceId)
           ?? throw new InvalidOperationException($"找不到工作区: {workspaceId}");

    private IRetrievalService RequireRetrieval()
        => _retrieval ?? throw new InvalidOperationException(NoEmbedderMessage);

    private IWikiService RequireWiki()
        => _wiki ?? throw new InvalidOperationException(NoEmbedderMessage);
}