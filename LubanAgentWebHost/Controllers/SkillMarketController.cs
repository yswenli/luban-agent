/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：SkillMarketController
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/30
*描述：技能市场接口（skills.sh 检索 → 预览 → 装进能力库 / 检查更新）
*
*****************************************************************************/

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// 技能市场接口。
/// </summary>
/// <remarks>
/// <para>
/// 五个端点全部服务端出站（浏览器不直连 skills.sh / GitHub），逻辑在
/// <see cref="SkillMarketService"/>，错误码在这里统一映射：外部依赖不可用 503、
/// 仓库或目录不存在 404、超限 413、目标不可覆盖 403、正在安装 409、参数不合法 400。
/// </para>
/// <para>
/// 安装落点与 <c>skill/import</c> 一致：写能力表 + 附件 + 内容哈希，装完由
/// <see cref="ICapabilityChangeNotifier"/> 触发热生效，不需要重启宿主。
/// </para>
/// </remarks>
public sealed class SkillMarketController : Controller
{
    /// <summary>检索 skills.sh。</summary>
    /// <param name="q">检索词，不足 2 字符返回空数组。</param>
    /// <param name="limit">最多条数。</param>
    /// <returns>命中项。</returns>
    [HttpGet("skill/market/search")]
    public Task<ActionResult> Search(string? q = null, int limit = 30) => WebApi.RunGuardedAsync(() => GuardAsync(async scoped =>
    {
        var items = await scoped.SearchAsync(q, limit).ConfigureAwait(false);
        return WebApi.OkJson(new { items });
    }));

    /// <summary>读技能详情（仓库元信息 + 候选目录 + 唯一命中时的预览）。</summary>
    /// <param name="repo">仓库 <c>owner/repo</c>；留空时用 <paramref name="input"/> 解析。</param>
    /// <param name="path">仓库内目录。</param>
    /// <param name="skill">skills.sh 技能 slug。</param>
    /// <param name="gitRef">固定提交；留空取最新。</param>
    /// <param name="input">粘贴的仓库/链接，支持 owner/repo、GitHub 链接、skills.sh 详情链接。</param>
    /// <returns>详情。</returns>
    [HttpGet("skill/market/detail")]
    public Task<ActionResult> Detail(string? repo = null, string? path = null, string? skill = null, string? @ref = null, string? input = null)
        => WebApi.RunGuardedAsync(() => GuardAsync(async scoped =>
        {
            if (string.IsNullOrWhiteSpace(repo))
            {
                var parsed = SkillMarketService.ParseInput(input);
                repo = parsed.Repo;
                path ??= parsed.Path;
                skill ??= parsed.Skill;
            }

            return WebApi.OkJson(await scoped.GetDetailAsync(repo!, path, skill, @ref).ConfigureAwait(false));
        }));

    /// <summary>安装技能（新增或覆盖）。</summary>
    /// <param name="payload">包装后的 <see cref="SkillMarketInstallRequest"/> JSON。</param>
    /// <returns>落库结果与固定提交。</returns>
    [HttpPost("skill/market/install")]
    public Task<ActionResult> Install(string payload) => WebApi.RunGuardedAsync(() => GuardAsync(async scoped =>
    {
        if (!WebApi.TryReadPayload<SkillMarketInstallRequest>(payload, out var request) || request is null)
        {
            return WebApi.FailJson(400, "请求体不是合法的 JSON");
        }

        var outcome = await scoped.InstallAsync(request, WebApi.UserId).ConfigureAwait(false);
        return WebApi.OkJson(new
        {
            id = outcome.Result.Id,
            name = outcome.Result.Name,
            renamed = outcome.Result.Renamed,
            overwritten = outcome.Result.Overwritten,
            fileCount = outcome.Result.FileCount,
            contentHash = outcome.Result.ContentHash,
            @ref = outcome.Ref,
            path = outcome.Path
        });
    }));

    /// <summary>检查技能是否有上游更新。</summary>
    /// <param name="payload">包装后的 <see cref="SkillMarketCheckRequest"/> JSON。</param>
    /// <returns>逐条结果。</returns>
    [HttpPost("skill/market/check")]
    public Task<ActionResult> Check(string payload) => WebApi.RunGuardedAsync(() => GuardAsync(async scoped =>
    {
        if (!WebApi.TryReadPayload<SkillMarketCheckRequest>(payload, out var request) || request is null)
        {
            return WebApi.FailJson(400, "请求体不是合法的 JSON");
        }

        var items = await scoped.CheckAsync(request.Ids ?? [], WebApi.UserId).ConfigureAwait(false);
        return WebApi.OkJson(new { items });
    }));

    /// <summary>用上游最新提交覆盖当前技能。</summary>
    /// <param name="payload">包装后的 <see cref="SkillMarketIdRequest"/> JSON。</param>
    /// <returns>落库结果。</returns>
    [HttpPost("skill/market/update")]
    public Task<ActionResult> Update(string payload) => WebApi.RunGuardedAsync(() => GuardAsync(async scoped =>
    {
        if (!WebApi.TryReadPayload<SkillMarketIdRequest>(payload, out var request) || request is null || request.Id <= 0)
        {
            return WebApi.FailJson(400, "请求体不是合法的 JSON");
        }

        var outcome = await scoped.InstallAsync(
            new SkillMarketInstallRequest { OverwriteId = request.Id },
            WebApi.UserId).ConfigureAwait(false);

        return WebApi.OkJson(new
        {
            id = outcome.Result.Id,
            name = outcome.Result.Name,
            overwritten = outcome.Result.Overwritten,
            fileCount = outcome.Result.FileCount,
            contentHash = outcome.Result.ContentHash,
            @ref = outcome.Ref,
            path = outcome.Path
        });
    }));

    /// <summary>在请求作用域里取市场服务并执行，同时把已知异常翻译成错误码。</summary>
    /// <param name="action">动作。</param>
    /// <returns>动作结果。</returns>
    private static async Task<ActionResult> GuardAsync(Func<SkillMarketService, Task<ActionResult>> action)
    {
        try
        {
            await using var scope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);
            return await action(scope.GetRequiredService<SkillMarketService>()).ConfigureAwait(false);
        }
        catch (SkillMarketUnavailableException ex)
        {
            return WebApi.FailJson(503, ex.Message);
        }
        catch (SkillMarketNotFoundException ex)
        {
            return WebApi.FailJson(404, ex.Message);
        }
        catch (SkillMarketLimitException ex)
        {
            return WebApi.FailJson(413, ex.Message);
        }
        catch (UnauthorizedAccessException ex)
        {
            return WebApi.FailJson(403, ex.Message);
        }
        catch (InvalidOperationException ex)
        {
            return WebApi.FailJson(409, ex.Message);
        }
        catch (ArgumentException ex)
        {
            return WebApi.FailJson(400, ex.Message);
        }
    }
}
