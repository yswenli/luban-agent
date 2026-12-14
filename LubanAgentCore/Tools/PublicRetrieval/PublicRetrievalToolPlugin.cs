/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Tools.PublicRetrieval
*文件名：PublicRetrievalToolPlugin
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/14
*描述：公共知识库只读检索工具组（仅搜索与统计，不含索引写工具）
*
*****************************************************************************/

namespace LubanAgentCore.Tools.PublicRetrieval;

/// <summary>
/// 公共知识库只读检索工具组。
/// </summary>
public class PublicRetrievalToolPlugin : ILuBanToolPlugin
{
    /// <inheritdoc />
    public string GroupName => "retrieval-public";

    /// <inheritdoc />
    public string? Description => "公共知识库只读检索：语义搜索与索引统计，不提供索引/写入";

    /// <inheritdoc />
    public bool IsOptIn => true;

    /// <inheritdoc />
    public bool IsEnabled(LuBanAgentOptions options) => options.Tools.Retrieval.Enabled;

    /// <inheritdoc />
    public IReadOnlyList<AIFunction> GetTools(DiContainer sp, ToolGroupOptions? toolsOptions = null)
    {
        var service = sp.GetService<IRetrievalService>();
        if (service is null) return Array.Empty<AIFunction>();

        var state = sp.GetService<DefaultContextState>();
        var manager = sp.GetService<IWorkspaceManager>();
        var root = state?.WorkspaceRoot;
        if (string.IsNullOrWhiteSpace(root) && !string.IsNullOrWhiteSpace(state?.WorkspaceId))
        {
            root = manager?.GetKnownRootPath(state.WorkspaceId);
        }

        var group = new PublicRetrievalToolGroup(service, root, toolsOptions?.Retrieval);
        return
        [
            Create(group, nameof(PublicRetrievalToolGroup.SearchCodeAsync), "searchCode"),
            Create(group, nameof(PublicRetrievalToolGroup.GetIndexStatsAsync), "getIndexStats")
        ];
    }

    private static AIFunction Create(PublicRetrievalToolGroup group, string methodName, string name)
    {
        var method = typeof(PublicRetrievalToolGroup)
            .GetMethod(methodName, System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.Instance)
            ?? throw new InvalidOperationException($"公共知识库工具方法缺失：{methodName}");

        return AIFunctionFactory.Create(method, group, new AIFunctionFactoryOptions { Name = name });
    }
}

/// <summary>
/// 公共知识库只读工具集合：只读检索与统计。
/// </summary>
public class PublicRetrievalToolGroup
{
    private readonly IRetrievalService _service;
    private readonly string? _root;
    private readonly int _maxResultChars;

    /// <summary>创建只读工具集合。</summary>
    /// <param name="service">检索服务。</param>
    /// <param name="root">知识库根目录；用于把命中路径转为相对路径。</param>
    /// <param name="options">检索工具参数；null 使用默认值。</param>
    public PublicRetrievalToolGroup(IRetrievalService service, string? root, RetrievalToolOptions? options = null)
    {
        _service = service;
        _root = root;
        _maxResultChars = options?.MaxResultChars > 0 ? options.MaxResultChars : 8000;
    }

    /// <summary>在公共知识库中做语义搜索。</summary>
    /// <param name="query">搜索内容。</param>
    /// <param name="topK">返回数量，默认 5。</param>
    /// <returns>检索结果文本。</returns>
    public async Task<ToolResult<string>> SearchCodeAsync(string query, int topK = 5)
    {
        if (string.IsNullOrWhiteSpace(query)) return ToolResult.Fail<string>("错误：搜索内容为空");
        try
        {
            var results = await _service.SearchAsync(query, Math.Clamp(topK, 1, 20));
            if (results.Count == 0) return ToolResult.Ok<string>("知识库中未找到相关内容。");

            var sb = new StringBuilder();
            var budget = _maxResultChars;
            foreach (var result in results)
            {
                var path = ToRelativePath(result.FilePath);
                var header = $"--- {path}:{result.StartLine}-{result.EndLine} (相关度 {result.Score:F2}) ---";
                if (sb.Length + header.Length > budget) break;
                sb.AppendLine(header);

                var content = result.Content.Length > 1500 ? result.Content[..1500] + "\n…(截断)" : result.Content;
                if (sb.Length + content.Length > budget)
                {
                    sb.AppendLine("…(结果超出预算，已截断)");
                    break;
                }
                sb.AppendLine(content);
            }
            return ToolResult.Ok<string>(sb.ToString());
        }
        catch (Exception ex)
        {
            Logger.Error("公共知识库检索失败", ex, query);
            return ToolResult.Fail<string>($"错误：语义检索失败 - {ex.Message}");
        }
    }

    /// <summary>读取公共知识库索引统计。</summary>
    /// <returns>统计文本。</returns>
    public async Task<ToolResult<string>> GetIndexStatsAsync()
    {
        var stats = await _service.GetStatsAsync();
        return ToolResult.Ok<string>(
            $"知识库索引：文件 {stats.TotalFiles}，切块 {stats.TotalChunks}（向量维度 {stats.VectorDimension}）");
    }

    private string ToRelativePath(string path)
    {
        if (string.IsNullOrWhiteSpace(path)) return "";
        if (!Path.IsPathFullyQualified(path)) return path.Replace('\\', '/').TrimStart('/');
        if (string.IsNullOrWhiteSpace(_root)) return Path.GetFileName(path);

        var relative = Path.GetRelativePath(_root, path).Replace('\\', '/');
        return relative.StartsWith("..", StringComparison.Ordinal) || Path.IsPathRooted(relative)
            ? Path.GetFileName(path)
            : relative;
    }
}