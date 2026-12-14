/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Services.Prd
*文件名：PrdSyncService
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/20
*描述：PRD 来源同步（云效需求 + 验收标准 + 附件元数据）与来源信息读取
*
*****************************************************************************/

using System.Collections.Concurrent;
using LubanAgentCore.Connectors.AliyunDevOps;

namespace LubanAgentWebHost.Services.Prd;

/// <summary>
/// PRD 来源同步。
/// </summary>
/// <remarks>
/// <para>
/// 同步口径：按项目 <b>+ 可选迭代</b> 拉取需求（category=Req），按需并发补齐详情取描述与「验收标准」，
/// 并汇总附件元数据；可选择同时拉取迭代任务（category=Task，仅列表字段，不补详情）。
/// 附件二进制不在本服务解析——音视频 / Office 等格式的文本抽取代价高且无真机验证，
/// 页面只展示附件份数与文件名，拆分时由模型依据需求正文与补充文档完成。
/// </para>
/// <para>
/// 失败策略：整体请求失败返回 <c>Status=failed</c> 而不是失败信封，页面据此提示
/// 「可上传本地 PRD 继续」；单条详情 / 附件失败只记告警并把状态降为 <c>partial</c>，不中断同步。
/// </para>
/// </remarks>
public sealed class PrdSyncService
{
    private const int PageSize = 200;
    private const int MaxPages = 3;

    /// <summary>逐条补详情 / 附件的上限（避免上百次请求拖垮首次同步）。</summary>
    private const int DetailLimit = 50;

    /// <summary>详情 / 附件补齐的最大并发数。</summary>
    private const int DetailConcurrency = 4;

    /// <summary>任务同步上限（只取列表字段，不补详情）。</summary>
    private const int TaskLimit = 200;

    /// <summary>同步结果缓存有效期。</summary>
    private static readonly TimeSpan CacheTtl = TimeSpan.FromMinutes(3);

    /// <summary>进程内同步缓存，key = orgId|projectId|sprintId|includeTasks。</summary>
    private static readonly ConcurrentDictionary<string, CacheEntry> SyncCache = new(StringComparer.OrdinalIgnoreCase);

    private readonly IProjexClient _projex;
    private readonly IYunxiaoSettingsService _settings;

    /// <summary>
    /// 创建同步服务。
    /// </summary>
    /// <param name="projex">云效研发项目域客户端。</param>
    /// <param name="settings">云效设置（取组织 ID）。</param>
    public PrdSyncService(IProjexClient projex, IYunxiaoSettingsService settings)
    {
        _projex = projex;
        _settings = settings;
    }

    /// <summary>
    /// 读取 PRD 来源信息（项目名 + 可用用例库）。
    /// </summary>
    /// <param name="projectId">项目 ID。</param>
    /// <param name="cancellationToken">取消令牌。</param>
    /// <returns>来源信息；云效读取失败时带 <c>Message</c>。</returns>
    public async Task<YunxiaoWorkbenchResult<PrdSourceInfo>> GetSourceAsync(
        string? projectId,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(projectId))
            return YunxiaoWorkbenchResult<PrdSourceInfo>.Failure(400, "项目 ID 不能为空");

        var orgId = _settings.GetOrganizationId();
        if (string.IsNullOrWhiteSpace(orgId))
            return YunxiaoWorkbenchResult<PrdSourceInfo>.Failure(400, "未配置组织 ID");

        var info = new PrdSourceInfo { ProjectId = projectId.Trim() };

        try
        {
            var project = await _projex.GetProjectAsync(orgId, info.ProjectId, cancellationToken).ConfigureAwait(false);
            info.ProjectName = string.IsNullOrWhiteSpace(project?.Name) ? info.ProjectId : project!.Name!;
        }
        catch (Exception ex)
        {
            info.ProjectName = info.ProjectId;
            info.Message = $"读取项目名称失败：{ex.Message}";
        }

        try
        {
            var repos = await _projex.ListTestReposAsync(orgId, 1, 100, null, cancellationToken).ConfigureAwait(false);
            info.TestRepos = repos
                .Where(r => !string.IsNullOrWhiteSpace(r.TestRepoIdentifier))
                .Select(r => new PrdTestRepoRef
                {
                    Id = r.TestRepoIdentifier!,
                    Name = string.IsNullOrWhiteSpace(r.Name) ? r.TestRepoIdentifier! : r.Name!
                })
                .ToList();
            info.HasTestRepo = info.TestRepos.Count > 0;
        }
        catch (Exception ex)
        {
            info.HasTestRepo = false;
            info.Message = string.IsNullOrWhiteSpace(info.Message)
                ? $"读取测试用例库失败：{ex.Message}"
                : $"{info.Message}；读取测试用例库失败：{ex.Message}";
        }

        try
        {
            info.Statuses = await ListStatusOptionsAsync(orgId, info.ProjectId, cancellationToken).ConfigureAwait(false);
        }
        catch (Exception ex)
        {
            info.Message = string.IsNullOrWhiteSpace(info.Message)
                ? $"读取状态候选失败：{ex.Message}"
                : $"{info.Message}；读取状态候选失败：{ex.Message}";
        }

        return YunxiaoWorkbenchResult<PrdSourceInfo>.Success(info);
    }

    /// <summary>
    /// 从项目现有工作项反查可用状态并去重。
    /// 云效未暴露独立状态枚举接口：<c>projects/{id}/workitemTypes/{typeId}/workflows</c> 实测返回
    /// <c>400 get statusFlowList failed</c>，故以实例数据反查替代；未被任何工作项使用的状态取不到。
    /// </summary>
    /// <param name="orgId">组织 ID。</param>
    /// <param name="projectId">项目 ID。</param>
    /// <param name="cancellationToken">取消令牌。</param>
    /// <returns>状态候选（按分类区分，同分类同 ID 去重）。</returns>
    internal async Task<List<PrdStatusOption>> ListStatusOptionsAsync(
        string orgId,
        string projectId,
        CancellationToken cancellationToken)
    {
        var options = new List<PrdStatusOption>();

        foreach (var category in new[] { "Req", "Task" })
        {
            try
            {
                var page = await _projex.SearchWorkitemsAsync(
                    orgId,
                    new YunxiaoWorkitemSearchCriteria
                    {
                        ProjectId = projectId,
                        Category = category,
                        Page = 1,
                        PerPage = 100
                    },
                    cancellationToken).ConfigureAwait(false);

                foreach (var item in page?.Items ?? [])
                {
                    var status = item.Status;
                    if (string.IsNullOrWhiteSpace(status?.Id) || string.IsNullOrWhiteSpace(status.Name))
                        continue;
                    if (options.Any(o => o.Category == category && o.Id == status.Id))
                        continue;

                    options.Add(new PrdStatusOption
                    {
                        Id = status.Id,
                        Name = status.Name,
                        Category = category,
                        NameEn = status.NameEn
                    });
                }
            }
            catch
            {
                // 状态候选只是辅助展示，单个分类失败不影响来源信息
            }
        }

        return options;
    }

    /// <summary>
    /// 同步需求清单（需求标题 / 描述 / 验收标准 / 附件元数据）；按需附带迭代任务标题。
    /// </summary>
    /// <param name="request">同步请求。</param>
    /// <param name="cancellationToken">取消令牌。</param>
    /// <param name="includeTasks">是否同时查询迭代任务（只取列表字段，不补详情）。</param>
    /// <param name="forceRefresh">是否跳过进程内缓存强制重新同步。</param>
    /// <returns>同步结果；整体失败也走成功信封（<c>Data.Status=failed</c>）。</returns>
    public async Task<YunxiaoWorkbenchResult<PrdSyncResult>> SyncAsync(
        PrdSyncRequest request,
        CancellationToken cancellationToken = default,
        bool includeTasks = false,
        bool forceRefresh = false)
    {
        if (string.IsNullOrWhiteSpace(request.ProjectId))
            return YunxiaoWorkbenchResult<PrdSyncResult>.Failure(400, "项目 ID 不能为空");

        var orgId = _settings.GetOrganizationId();
        if (string.IsNullOrWhiteSpace(orgId))
            return YunxiaoWorkbenchResult<PrdSyncResult>.Failure(400, "未配置组织 ID");

        var projectId = request.ProjectId.Trim();
        var sprintId = string.IsNullOrWhiteSpace(request.SprintId) ? null : request.SprintId.Trim();
        var cacheKey = $"{orgId}|{projectId}|{sprintId ?? string.Empty}|{includeTasks}";

        if (!forceRefresh && SyncCache.TryGetValue(cacheKey, out var cached))
        {
            if (cached.ExpiresAt > DateTimeOffset.Now)
                return YunxiaoWorkbenchResult<PrdSyncResult>.Success(cached.Result.Clone());

            SyncCache.TryRemove(cacheKey, out _);
        }

        var result = new PrdSyncResult
        {
            ProjectId = projectId,
            ProjectName = projectId,
            SyncedAt = DateTimeOffset.Now
        };

        try
        {
            var project = await _projex.GetProjectAsync(orgId, result.ProjectId, cancellationToken).ConfigureAwait(false);
            if (!string.IsNullOrWhiteSpace(project?.Name))
                result.ProjectName = project!.Name!;
        }
        catch (Exception ex)
        {
            // 项目名只用于展示，失败不降级同步状态（避免响亮但无害的告警把结果判成 partial）
            result.Message = $"读取项目名称失败：{ex.Message}";
        }

        var items = new List<YunxiaoWorkitem>();
        try
        {
            for (var page = 1; page <= MaxPages; page++)
            {
                var search = await _projex.SearchWorkitemsAsync(
                    orgId,
                    new YunxiaoWorkitemSearchCriteria
                    {
                        ProjectId = result.ProjectId,
                        Category = "Req",
                        SprintId = sprintId,
                        Page = page,
                        PerPage = PageSize
                    },
                    cancellationToken).ConfigureAwait(false);

                var pageItems = search?.Items ?? [];
                items.AddRange(pageItems);

                if (pageItems.Count == 0)
                    break;

                var total = search?.Total ?? 0;
                if (total > 0 && items.Count >= total)
                    break;

                if (pageItems.Count < PageSize)
                    break;
            }
        }
        catch (Exception ex)
        {
            result.Status = "failed";
            result.Message = $"云效需求同步失败：{ex.Message}";
            return YunxiaoWorkbenchResult<PrdSyncResult>.Success(result);
        }

        // 任务与需求相互独立：任务查询失败只记告警，不影响需求同步
        if (includeTasks)
            await SyncTasksAsync(orgId, result, sprintId, cancellationToken).ConfigureAwait(false);

        if (items.Count > 0)
            await FillRequirementsAsync(orgId, items, result, cancellationToken).ConfigureAwait(false);

        result.Status = items.Count == 0 && result.Tasks.Count == 0
            ? "empty"
            : result.Warnings.Count > 0 ? "partial" : "ready";

        SyncCache[cacheKey] = new CacheEntry(result.Clone(), DateTimeOffset.Now.Add(CacheTtl));

        // 缓存按「组织 + 项目 + 迭代」分键；条目过多时顺带清掉过期项，避免长期运行无界增长
        if (SyncCache.Count > 256)
            SweepExpiredCache();

        return YunxiaoWorkbenchResult<PrdSyncResult>.Success(result);
    }

    /// <summary>清理已过期的同步缓存条目。</summary>
    private static void SweepExpiredCache()
    {
        var now = DateTimeOffset.Now;
        foreach (var pair in SyncCache)
        {
            if (pair.Value.ExpiresAt <= now)
                SyncCache.TryRemove(pair);
        }
    }

    /// <summary>
    /// 查询迭代任务（分页取列表字段，最多 <see cref="TaskLimit"/> 条，不逐条补详情 / 附件）。
    /// </summary>
    private async Task SyncTasksAsync(
        string organizationId,
        PrdSyncResult result,
        string? sprintId,
        CancellationToken cancellationToken)
    {
        try
        {
            for (var page = 1; page <= MaxPages && result.Tasks.Count < TaskLimit; page++)
            {
                var search = await _projex.SearchWorkitemsAsync(
                    organizationId,
                    new YunxiaoWorkitemSearchCriteria
                    {
                        ProjectId = result.ProjectId,
                        Category = "Task",
                        SprintId = sprintId,
                        Page = page,
                        PerPage = PageSize
                    },
                    cancellationToken).ConfigureAwait(false);

                var pageItems = search?.Items ?? [];
                if (pageItems.Count == 0)
                    break;

                foreach (var item in pageItems)
                {
                    result.Tasks.Add(new PrdTaskItem
                    {
                        WorkitemId = item.Id ?? string.Empty,
                        SerialNumber = item.SerialNumber,
                        Title = string.IsNullOrWhiteSpace(item.Subject) ? "(无标题)" : item.Subject!,
                        Status = item.Status?.Name
                    });

                    if (result.Tasks.Count >= TaskLimit)
                        break;
                }

                var total = search?.Total ?? 0;
                if (total > 0 && result.Tasks.Count >= total)
                    break;

                if (pageItems.Count < PageSize)
                    break;
            }
        }
        catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
        {
            result.Warnings.Add($"云效任务同步失败：{ex.Message}");
        }
    }

    /// <summary>
    /// 并行补齐需求详情与附件（最多 <see cref="DetailLimit"/> 条，并发 <see cref="DetailConcurrency"/>）。
    /// 每条结果先落到独立槽位，再按需求顺序汇总，保证告警与附件顺序稳定。
    /// </summary>
    private async Task FillRequirementsAsync(
        string organizationId,
        List<YunxiaoWorkitem> items,
        PrdSyncResult result,
        CancellationToken cancellationToken)
    {
        var entries = items.Select(item => new PrdRequirementItem
        {
            WorkitemId = item.Id ?? string.Empty,
            SerialNumber = item.SerialNumber,
            Title = string.IsNullOrWhiteSpace(item.Subject) ? "(无标题)" : item.Subject!,
            Description = item.Description
        }).ToList();

        var targets = entries
            .Where(e => !string.IsNullOrWhiteSpace(e.WorkitemId))
            .Take(DetailLimit)
            .ToList();

        var outcomes = new DetailOutcome[targets.Count];
        var options = new ParallelOptions
        {
            MaxDegreeOfParallelism = DetailConcurrency,
            CancellationToken = cancellationToken
        };

        await Parallel.ForEachAsync(
            Enumerable.Range(0, targets.Count),
            options,
            async (index, token) =>
            {
                outcomes[index] = await FillDetailAsync(organizationId, targets[index], token).ConfigureAwait(false);
            }).ConfigureAwait(false);

        result.Requirements.AddRange(entries);
        foreach (var outcome in outcomes)
        {
            result.Warnings.AddRange(outcome.Warnings);
            result.Attachments.AddRange(outcome.Attachments);
        }
    }

    /// <summary>
    /// 补齐单条需求的详情与附件元数据；失败只记告警，结果按需求返回以免并发写共享集合。
    /// </summary>
    private async Task<DetailOutcome> FillDetailAsync(
        string organizationId,
        PrdRequirementItem entry,
        CancellationToken cancellationToken)
    {
        var warnings = new List<string>();
        var attachments = new List<PrdAttachmentItem>();

        try
        {
            var detail = await _projex.GetWorkitemAsync(organizationId, entry.WorkitemId, cancellationToken).ConfigureAwait(false);
            if (detail is not null)
            {
                if (!string.IsNullOrWhiteSpace(detail.Description))
                    entry.Description = detail.Description;
                entry.Acceptance = ExtractAcceptance(detail.CustomFieldValues);
            }
        }
        catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
        {
            warnings.Add($"{entry.Title}：读取详情失败（{ex.Message}）");
        }

        try
        {
            var files = await _projex.ListWorkitemAttachmentsAsync(organizationId, entry.WorkitemId, cancellationToken).ConfigureAwait(false);
            foreach (var file in files)
            {
                attachments.Add(new PrdAttachmentItem
                {
                    WorkitemId = entry.WorkitemId,
                    WorkitemTitle = entry.Title,
                    FileId = file.FileId,
                    FileName = file.FileName,
                    Suffix = file.Suffix,
                    Size = file.Size,
                    Url = file.Url
                });
            }
        }
        catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
        {
            warnings.Add($"{entry.Title}：读取附件失败（{ex.Message}）");
        }

        return new DetailOutcome(warnings, attachments);
    }

    /// <summary>缓存条目（结果 + 过期时间）。</summary>
    private sealed record CacheEntry(PrdSyncResult Result, DateTimeOffset ExpiresAt);

    /// <summary>单条需求的补齐结果（告警 + 附件），用于并行汇总。</summary>
    private sealed record DetailOutcome(List<string> Warnings, List<PrdAttachmentItem> Attachments);

    /// <summary>
    /// 从自定义字段中提取「验收标准」（纯函数，供单测锁口径）。
    /// </summary>
    /// <param name="fields">工作项自定义字段值。</param>
    /// <returns>验收标准文本；无该字段或为空时返回 <c>null</c>。</returns>
    internal static string? ExtractAcceptance(IReadOnlyList<YunxiaoCustomFieldValue>? fields)
    {
        if (fields is null || fields.Count == 0)
            return null;

        var field = fields.FirstOrDefault(f =>
            !string.IsNullOrWhiteSpace(f.FieldName) &&
            f.FieldName!.Contains("验收", StringComparison.Ordinal));

        if (field?.Values is null || field.Values.Count == 0)
            return null;

        var texts = field.Values
            .Select(v => string.IsNullOrWhiteSpace(v.DisplayValue) ? v.Identifier : v.DisplayValue)
            .Where(t => !string.IsNullOrWhiteSpace(t))
            .Select(t => t!.Trim())
            .ToList();

        return texts.Count == 0 ? null : string.Join("\n", texts);
    }
}
