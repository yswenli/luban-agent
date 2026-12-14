/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Controllers
*文件名：PetController
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/2
*描述：桌宠全部接口：档案、在线状态、社交往来、音频资源下发
*
*****************************************************************************/

using System.Text.RegularExpressions;

namespace LubanAgentWebHost.Controllers;

/// <summary>
/// 桌宠接口：档案（查询/取名改名/指令解析）、在线状态（心跳/好友/下线）、
/// 社交往来（邀请/应答/轮询/结束）与音频资源下发。
/// </summary>
/// <remarks>
/// 只做路由透传与状态码映射，业务分别在 <see cref="WebPetService"/>、
/// <see cref="WebPetPresenceService"/>、<see cref="WebPetInviteService"/>。
/// 除 <see cref="Asset"/> 外的动作都要求登录态——数据按 <see cref="WebApi.UserId"/> 归属，
/// 公开页面在该属性上会回退成宿主身份，不做登录校验会让匿名请求挤进同一条档案
/// 或同一条在线记录。
/// </remarks>
public sealed class PetController : Controller
{
    /// <summary>
    /// 资源名规则：物种前缀（cat/dog）+ 短横线分隔的小写标识。
    /// </summary>
    /// <remarks>
    /// 只允许字母数字与短横线，因此天然排除 <c>/</c>、<c>\</c>、<c>.</c>，无法拼出上级目录。
    /// </remarks>
    private static readonly Regex PetAssetNamePattern = new(
        "^(cat|dog)-[a-z0-9]+(?:-[a-z0-9]+)*$",
        RegexOptions.CultureInvariant | RegexOptions.Compiled);

    // ── 档案 ──────────────────────────────────────────────────────────────

    /// <summary>
    /// 查询自己的桌宠档案。
    /// </summary>
    /// <returns>档案；尚未取名时 data 为 null。</returns>
    [HttpGet]
    public Task<ActionResult> Mine() => WebApi.RunGuardedAsync(async () =>
        WebApi.OkJson(await WebPetService.GetMine(WebApi.UserId).ConfigureAwait(false)));

    /// <summary>
    /// 申请名字或改名。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="PetClaimRequest"/> JSON。</param>
    /// <returns>保存后的档案；名字/种类/品种非法 400、被占用 409。</returns>
    [HttpPost]
    public Task<ActionResult> Claim(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<PetClaimRequest>(payload, out var request) || request is null)
        {
            return WebApi.FailJson(400, "请求内容格式不正确");
        }

        try
        {
            var mine = await WebPetService.Claim(WebApi.UserId, request.Name ?? "", request.Species, request.Breed).ConfigureAwait(false);
            return WebApi.OkJson(mine);
        }
        catch (InvalidOperationException)
        {
            return WebApi.FailJson(409, "名字已被占用");
        }
        catch (ArgumentException)
        {
            return WebApi.FailJson(400, "名字或品种不合法");
        }
    });

    /// <summary>
    /// 本地解析宠物名之后的文本，返回桌宠意图。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="PetParseRequest"/> JSON。</param>
    /// <returns>命中意图；模型不可用时 <c>available=false</c>，由前端回退普通聊天。</returns>
    /// <remarks>
    /// 不触达用户数据，跳过用户初始化（ensureUser: false），避免每条宠物指令都等一次工作区准备。
    /// </remarks>
    [HttpPost]
    public Task<ActionResult> Parse(string payload) => WebApi.RunGuardedAsync(async () =>
    {
        if (!WebApi.TryReadPayload<PetParseRequest>(payload, out var request) || request is null)
        {
            return WebApi.FailJson(400, "请求内容格式不正确");
        }

        var match = await WebApi.Runtime
            .GetRequiredSingleton<PetIntentMatcher>()
            .MatchAsync((request.Text ?? string.Empty).Trim())
            .ConfigureAwait(false);

        return WebApi.OkJson(new PetParseResultDto(match.Available, match.Intent, match.Score));
    }, ensureUser: false);

    // ── 在线状态 ──────────────────────────────────────────────────────────

    /// <summary>
    /// 上报当前宠物状态（心跳）。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="PetPresenceReportRequest"/> JSON。</param>
    /// <returns>本次上报落库后的宠物状态。</returns>
    [HttpPost("pet/presence/report")]
    public Task<ActionResult> Report(string payload) => WebApi.RunGuardedAsync(() =>
    {
        if (!WebApi.TryReadPayload<PetPresenceReportRequest>(payload, out var request) || request is null)
        {
            return Task.FromResult(WebApi.FailJson(400, "请求内容格式不正确"));
        }

        var current = WebPetPresenceService.Report(WebApi.UserId, request);
        return Task.FromResult(WebApi.OkJson(current));
    });

    /// <summary>
    /// 查询同宿主内的其它在线宠物。
    /// </summary>
    /// <returns>好友列表（身份只以 <see cref="PetHandles"/> 句柄给出）与在线总数。</returns>
    [HttpGet("pet/presence/friends")]
    public Task<ActionResult> Friends() => WebApi.RunGuardedAsync(() =>
        Task.FromResult(WebApi.OkJson(WebPetPresenceService.Query(WebApi.UserId))));

    /// <summary>
    /// 主动下线。
    /// </summary>
    /// <returns>空结果。</returns>
    [HttpPost("pet/presence/leave")]
    public Task<ActionResult> Leave() => WebApi.RunGuardedAsync(() =>
    {
        WebPetPresenceService.Leave(WebApi.UserId);
        return Task.FromResult(WebApi.OkJson());
    });

    // ── 社交往来 ──────────────────────────────────────────────────────────

    /// <summary>
    /// 发起邀请。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="InviteRequest"/> JSON。</param>
    /// <returns>空结果；句柄无法解析、目标为空、是自己、离线或未取名时 400。</returns>
    [HttpPost("pet/social/invite")]
    public Task<ActionResult> Invite(string payload) => WebApi.RunGuardedAsync(() =>
    {
        if (!WebApi.TryReadPayload<InviteRequest>(payload, out var request) || request is null)
        {
            return Task.FromResult(WebApi.FailJson(400, "请求内容格式不正确"));
        }

        // 句柄只在本进程内有效：解析不到说明对方已下线或宿主重启过，按「不在线」回 400
        var to = PetHandles.Resolve(request.ToHandle);
        if (to is null)
        {
            return Task.FromResult(WebApi.FailJson(400, "宠物不在线"));
        }

        try
        {
            WebPetInviteService.Invite(WebApi.UserId, to);
            return Task.FromResult(WebApi.OkJson());
        }
        catch (ArgumentException ex)
        {
            // 校验文案由服务给出（离线/未取名/邀自己），可直接展示给用户
            return Task.FromResult(WebApi.FailJson(400, ex.Message));
        }
    });

    /// <summary>
    /// 接受或拒绝收到的邀请。
    /// </summary>
    /// <param name="payload">包装后的 <see cref="RespondRequest"/> JSON。</param>
    /// <returns>空结果；句柄无法解析、邀请不存在或已过期时 409。</returns>
    [HttpPost("pet/social/respond")]
    public Task<ActionResult> Respond(string payload) => WebApi.RunGuardedAsync(() =>
    {
        if (!WebApi.TryReadPayload<RespondRequest>(payload, out var request) || request is null)
        {
            return Task.FromResult(WebApi.FailJson(400, "请求内容格式不正确"));
        }

        // 句柄解析不到与「邀请已过期」对调用方是同一件事：都说明这条邀请已经不能再处理
        var from = PetHandles.Resolve(request.FromHandle);
        if (from is null)
        {
            return Task.FromResult(WebApi.FailJson(409, "邀请不存在或已过期"));
        }

        try
        {
            WebPetInviteService.Respond(WebApi.UserId, from, request.Accept);
            return Task.FromResult(WebApi.OkJson());
        }
        catch (InvalidOperationException)
        {
            return Task.FromResult(WebApi.FailJson(409, "邀请不存在或已过期"));
        }
        catch (ArgumentException)
        {
            return Task.FromResult(WebApi.FailJson(400, "请求内容格式不正确"));
        }
    });

    /// <summary>
    /// 轮询当前用户的社交状态。
    /// </summary>
    /// <returns>收到的邀请、我发出的邀请与进行中的配对；自己离线时三项皆空。</returns>
    [HttpGet("pet/social/poll")]
    public Task<ActionResult> Poll() => WebApi.RunGuardedAsync(() =>
        Task.FromResult(WebApi.OkJson(WebPetInviteService.Poll(WebApi.UserId))));

    /// <summary>
    /// 结束当前用户的社交往来：退掉所有配对，并清掉两个方向的待接受邀请。
    /// </summary>
    /// <returns>空结果。</returns>
    [HttpPost("pet/social/stop")]
    public Task<ActionResult> Stop() => WebApi.RunGuardedAsync(() =>
    {
        WebPetInviteService.Stop(WebApi.UserId);
        return Task.FromResult(WebApi.OkJson());
    });

    // ── 音频资源 ──────────────────────────────────────────────────────────

    /// <summary>读取桌宠音频。</summary>
    /// <param name="name">
    /// 资源名（不含扩展名），形如 <c>cat-happy-mew</c>；
    /// 磁盘位置优先查 <c>wwwroot/pet-audio/sfx/{资源名}.mp3</c>，回退 <c>{物种}/{去掉物种前缀的名字}.mp3</c>。
    /// </param>
    /// <returns>音频流；名称不合法或文件缺失时 404。</returns>
    /// <remarks>
    /// 为什么需要这个端点：SAEA 的静态通道只给白名单扩展名配 MIME
    /// （.html/.htm/.css/.js/.png/.jpg/.jpeg/.gif/.svg/.ico/.txt），
    /// 打包产物里的 .mp3 走静态托管取不到可用的 Content-Type，浏览器会拒绝解码。
    /// 这里用 <see cref="FileResult"/> 显式指定 <c>audio/mpeg</c> 下发，绕开静态 MIME 限制。
    /// 只接受「物种-情绪-变体」形状的名字，不接受任意路径，避免目录穿越。
    /// 该动作与其余动作不同：直接返回文件结果，不经 <see cref="WebApi.OkJson"/> 包装。
    /// </remarks>
    [HttpGet("pet/asset")]
    public ActionResult Asset(string? name)
    {
        var key = (name ?? string.Empty).Trim().ToLowerInvariant();
        var match = PetAssetNamePattern.Match(key);
        if (!match.Success)
        {
            return NotFoundContent();
        }

        var path = FindPetAsset(match.Groups[1].Value, key[(match.Groups[1].Value.Length + 1)..]);
        if (path is null)
        {
            return NotFoundContent();
        }

        // 音频只有几十 KB，直接整段读入即可；用 FileResult 显式给 contentType
        var bytes = System.IO.File.ReadAllBytes(path);
        return new FileResult(new MemoryStream(bytes), "audio/mpeg", HttpStatusCode.OK);
    }

    private static ContentResult NotFoundContent() =>
        new("not found", Encoding.UTF8, WebFileKinds.TextContentType)
        {
            Status = HttpStatusCode.NotFound,
        };

    /// <summary>
    /// 在 wwwroot/pet-audio/sfx/ 与 {物种}/ 下找音频文件。
    /// </summary>
    /// <remarks>
    /// 文件名固定（无构建哈希），放在 wwwroot 的独立子目录而不是 assets：
    /// assets 是 Vite 的产物目录，每次构建会被清空。
    /// </remarks>
    private static string? FindPetAsset(string species, string slug)
    {
        var audioDir = Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "wwwroot", "pet-audio"));
        // 非叫声的拟声音效集中放在 sfx/，文件名用完整资源名；纯叫声保留 {物种}/ 布局。
        // sfx/ 优先：构建输出按 PreserveNewest 拷贝，旧布局的残留副本不会被自动删除。
        var candidates = new[]
        {
            Path.GetFullPath(Path.Combine(audioDir, "sfx", species + "-" + slug + ".mp3")),
            Path.GetFullPath(Path.Combine(audioDir, species, slug + ".mp3")),
        };
        // 正则已排除路径分隔符，这里再逐个校验解析后的绝对路径仍在音频目录内（纵深防御）
        foreach (var path in candidates)
        {
            if (!path.StartsWith(audioDir + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase))
            {
                continue;
            }
            if (System.IO.File.Exists(path)) return path;
        }
        return null;
    }
}