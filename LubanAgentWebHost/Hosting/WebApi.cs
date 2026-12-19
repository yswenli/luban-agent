/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentWebHost.Hosting
*文件名：WebApi
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/11/5
*描述：控制器公共守卫与响应壳（静态，避免在 Controller 与动作类之间插入基类）
*
*****************************************************************************/

namespace LubanAgentWebHost.Hosting;

using LubanAgentWebHost.I18n;

/// <summary>
/// 控制器公共能力：令牌校验、用户初始化与 JSON 响应壳。
/// </summary>
/// <remarks>
/// <para>
/// SAEA 用 <c>BaseType.FullName == "SAEA.MVC.Controller"</c> 收集控制器，
/// 控制器与 <see cref="Controller"/> 之间不能插入自定义基类，故公共逻辑只能做成静态方法。
/// </para>
/// <para>
/// 令牌已在 <see cref="GatedHttpContext"/> 处全站拦截，这里是第二道：动作按需再确认一次，
/// 避免将来某条路径绕过 MVC 的请求上下文。
/// </para>
/// <para>
/// SAEA 未设置 <c>m_OnException</c>，动作抛异常会因空引用直接掐断连接，故每个动作都必须经
/// <see cref="RunAsync"/> 包一层兜底。
/// </para>
/// </remarks>
public static class WebApi
{
    /// <summary>当前请求。</summary>
    public static HttpRequest Request => HttpContextBase.Current!.Request;

    /// <summary>当前响应。</summary>
    public static HttpResponse Response => HttpContextBase.Current!.Response;

    /// <summary>
    /// 当前请求的连接通道（SSE 写出前由 <see cref="SsePump"/> 判定对端是否还在）。
    /// </summary>
    public static IChannel? Connection => (HttpContextBase.Current as GatedHttpContext)?.Connection;

    /// <summary>
    /// 把当前连接标记为长连接：不参与 SAEA 的会话空闲回收（SSE 动作在写出响应头前调用）。
    /// </summary>
    public static void MarkLongLived()
    {
        if (HttpContextBase.Current is GatedHttpContext context)
        {
            context.DisableIdleTimeout();
        }
    }

    /// <summary>当前进程运行时。</summary>
    public static AgentWebRuntime Runtime => AgentWebRuntime.Current;

    /// <summary>
    /// 当前请求的用户标识：宿主固定令牌取进程身份，浏览器登录取 JWT 声明。
    /// </summary>
    /// <remarks>
    /// 公开页面（登录页、静态资源）没有用户；此时回退到宿主身份，仅供不触达用户数据的路径使用。
    /// </remarks>
    public static string UserId => (HttpContextBase.Current as GatedHttpContext)?.UserId ?? Runtime.UserId;

    /// <summary>当前请求的 JWT 声明；宿主固定令牌或公开页面为 null。</summary>
    public static WebTokenClaims? CurrentClaims => (HttpContextBase.Current as GatedHttpContext)?.Claims;

    /// <summary>当前请求是否由宿主固定令牌（<c>Authorization: Bearer</c>）放行。</summary>
    public static bool IsBearerRequest => (HttpContextBase.Current as GatedHttpContext)?.IsBearer == true;

    /// <summary>
    /// 执行令牌校验与用户初始化。
    /// </summary>
    /// <param name="requireToken">是否校验访问令牌（健康检查免校验，便于启动器探测）。</param>
    /// <param name="ensureUser">是否等待用户工作区/插件初始化（健康检查不需要，避免探测被初始化耗时拖住）。</param>
    /// <returns>拒绝响应；校验通过返回 null。</returns>
    public static async Task<ActionResult?> GuardAsync(bool requireToken = true, bool ensureUser = true)
    {
        if (requireToken && !HasValidCredential())
        {
            return FailJson(401, "未授权：请先登录");
        }

        // 浏览器 JWT：每个动作再查一次库，改密/禁用/删除后旧令牌立即失效
        if (CurrentClaims is { } claims)
        {
            var user = await Runtime.Auth.ValidateAsync(claims).ConfigureAwait(false);
            if (user is null)
            {
                return FailJson(401, "登录已失效，请重新登录");
            }
        }

        if (!ensureUser)
        {
            return null;
        }

        try
        {
            await Runtime.EnsureUserReadyAsync(UserId).ConfigureAwait(false);
        }
        catch (Exception ex)
        {
            // 原始消息可能含本机路径与库内细节：只进日志，不回传
            AgentWebRuntime.Log($"用户初始化失败：{ex}");
            Logger.Error("用户初始化失败", ex);
            return FailJson(503, "宿主初始化失败，请查看服务端日志");
        }

        return null;
    }

    /// <summary>
    /// 执行动作并兜底异常（SAEA 自身不处理动作异常）。
    /// </summary>
    /// <param name="action">动作体。</param>
    /// <returns>动作结果；异常时返回 500 壳。</returns>
    public static async Task<ActionResult> RunAsync(Func<Task<ActionResult>> action)
    {
        try
        {
            return await action().ConfigureAwait(false);
        }
        catch (OperationCanceledException)
        {
            return FailJson(499, "请求已取消");
        }
        catch (Exception ex)
        {
            AgentWebRuntime.Log($"动作执行失败：{ex}");
            Logger.Error("动作执行失败", ex);
            return FailJson(500, SafeErrorMessage(ex));
        }
    }

    /// <summary>
    /// 先执行守卫，再执行动作，并兜底异常。
    /// </summary>
    /// <remarks>
    /// 守卫与动作同处一个 <see cref="RunAsync"/> 兜底内：守卫阶段的初始化异常也会被转成 JSON 壳，
    /// 不会因 SAEA 未处理异常而掐断连接。
    /// </remarks>
    /// <param name="action">动作体。</param>
    /// <param name="requireToken">是否校验访问令牌（健康检查免校验）。</param>
    /// <param name="ensureUser">是否等待用户初始化（健康检查不需要）。</param>
    /// <returns>动作结果；守卫拒绝或异常时返回对应 JSON 壳。</returns>
    public static Task<ActionResult> RunGuardedAsync(
        Func<Task<ActionResult>> action,
        bool requireToken = true,
        bool ensureUser = true) => RunAsync(async () =>
    {
        if (await GuardAsync(requireToken, ensureUser).ConfigureAwait(false) is { } denied)
        {
            return denied;
        }

        return await action().ConfigureAwait(false);
    });

    /// <summary>
    /// 把异常转成可安全回传客户端的文案。
    /// </summary>
    /// <remarks>
    /// 原始 <see cref="Exception.Message"/> 可能带本机绝对路径、SQL 片段或库内细节，
    /// 只写日志；回传端按异常类型给可操作提示。
    /// LLM/API 失败已在框架侧完成分类（网络/限流/鉴权等），优先回传其面向用户的可操作文案。
    /// 配置类错误（未选模型 / 模型格式错误 / Provider 不存在）经 <see cref="AgentConfigException"/>
    /// 显式声明为可展示文案，同样原样回传；其余 <see cref="InvalidOperationException"/> 仍兜底。
    /// </remarks>
    /// <param name="ex">异常。</param>
    /// <returns>安全文案。</returns>
    public static string SafeErrorMessage(Exception ex)
    {
        if (FindApiError(ex) is { } apiError)
        {
            // 框架自带的可操作文案：登记过就按请求语言渲染，未登记（框架内部细节）原样回传
            return Localizer.T(apiError.Error.FriendlyMessage);
        }

        if (FindConfigError(ex) is { } configError && !string.IsNullOrWhiteSpace(configError.Message))
        {
            return Localizer.T(configError.Message);
        }

        return Localizer.T(ex switch
        {
            OperationCanceledException => "请求已取消",
            TimeoutException => "操作超时",
            FileNotFoundException => "所需文件不存在",
            DirectoryNotFoundException => "所需目录不存在",
            UnauthorizedAccessException => "无权访问所需资源",
            HttpRequestException => "外部服务调用失败",
            IOException => "本地文件读写失败",
            _ => "服务端处理失败，请查看服务端日志"
        });
    }

    /// <summary>沿内层链查找已分类的 LLM/API 异常（外层可能被 AggregateException 等包装过）。</summary>
    /// <param name="ex">异常。</param>
    /// <param name="depth">已向内查找的层数。</param>
    /// <returns>找到的异常；未找到返回 <c>null</c>。</returns>
    private static AgentApiException? FindApiError(Exception? ex, int depth = 0) => ex switch
    {
        null => null,
        AgentApiException api => api,
        _ when depth < 3 => FindApiError(ex.InnerException, depth + 1),
        _ => null
    };

    /// <summary>沿内层链查找配置类错误（外层可能被轮次收尾等逻辑包装过）。</summary>
    /// <param name="ex">异常。</param>
    /// <param name="depth">已向内查找的层数。</param>
    /// <returns>找到的异常；未找到返回 <c>null</c>。</returns>
    private static AgentConfigException? FindConfigError(Exception? ex, int depth = 0) => ex switch
    {
        null => null,
        AgentConfigException config => config,
        _ when depth < 3 => FindConfigError(ex.InnerException, depth + 1),
        _ => null
    };

    /// <summary>
    /// 只读诊断接口的管理员判定：不查库，仅认已验签令牌中的管理员声明。
    /// </summary>
    /// <remarks>
    /// 仅用于运行环境检测这类只读、无副作用的接口。SQLite 原生库缺失时
    /// <see cref="GuardAsync"/> 的查库校验也会失败，环境页将无法诊断自身；因此这里跳过
    /// 用户表校验，但仍要求请求已通过门禁验签（Cookie JWT）或使用宿主固定令牌。
    /// 安装等有副作用的动作仍必须使用 <see cref="RequireAdminAsync"/>。
    /// </remarks>
    /// <returns>管理员返回 true。</returns>
    public static bool RequireAdminByClaims()
        => IsBearerRequest || CurrentClaims is { IsAdmin: true };

    /// <summary>
    /// 当前请求是否具有管理员权限：宿主固定令牌直接放行，浏览器登录令牌查库确认。
    /// </summary>
    /// <returns>管理员返回 true。</returns>
    public static async Task<bool> RequireAdminAsync()
    {
        if (IsBearerRequest)
        {
            return true;
        }

        if (CurrentClaims is not { } claims)
        {
            return false;
        }

        return await Runtime.Auth.ValidateAsync(claims).ConfigureAwait(false) is { IsAdmin: true };
    }

    /// <summary>
    /// 当前请求是否具有内置管理员权限：宿主固定令牌直接放行，浏览器登录令牌查库确认。
    /// </summary>
    /// <param name="message">无权限时回传的文案。</param>
    /// <returns>有权限返回 null；否则返回 403 响应壳。</returns>
    public static async Task<ActionResult?> RequireBuiltInAdminAsync(string message)
    {
        if (IsBearerRequest)
        {
            return null;
        }

        if (CurrentClaims is not { } claims
            || await Runtime.Auth.ValidateAsync(claims).ConfigureAwait(false) is not { IsAdmin: true, IsBuiltIn: true })
        {
            return FailJson(403, message);
        }

        return null;
    }

    /// <summary>
    /// 读入参包装里的 <c>payload</c> 并反序列化。
    /// </summary>
    /// <typeparam name="T">入参类型。</typeparam>
    /// <param name="payload">请求体中的 <c>payload</c> 字段。</param>
    /// <param name="request">反序列化结果。</param>
    /// <returns>是否解析成功。</returns>
    public static bool TryReadPayload<T>(string? payload, out T? request)
        where T : class
    {
        request = null;
        if (string.IsNullOrWhiteSpace(payload))
        {
            return false;
        }

        try
        {
            request = AgentApiJson.Deserialize<T>(payload);
        }
        catch (System.Text.Json.JsonException)
        {
            return false;
        }

        return request is not null;
    }

    /// <summary>成功响应。</summary>
    /// <param name="data">载荷。</param>
    /// <returns>JSON 结果。</returns>
    public static ActionResult OkJson(object? data = null)
        => new JsonResult(AgentApiJson.Serialize(ApiEnvelope.Ok(data)), HttpStatusCode.OK);

    /// <summary>失败响应。</summary>
    /// <remarks>
    /// <paramref name="message"/> 既可以是词表键（<c>err.*</c>），也可以是简体中文源文：
    /// 统一经 <see cref="Localizer.Render(string,string,out string?)"/> 按请求语言渲染，
    /// 未登记的命令输出、第三方错误等原样返回。因此调用点写中文即可，无需逐处改键。
    /// </remarks>
    /// <param name="code">HTTP 状态码，同时写入响应壳。</param>
    /// <param name="message">失败原因（键或中文源文）。</param>
    /// <param name="data">附加数据（如冲突类型），客户端可按需读取。</param>
    /// <returns>JSON 结果。</returns>
    public static ActionResult FailJson(int code, string message, object? data = null)
    {
        var text = Localizer.Render(message, Localizer.Locale, out var key);
        return new JsonResult(AgentApiJson.Serialize(ApiEnvelope.Fail(code, text, data, key)), (HttpStatusCode)code);
    }

    /// <summary>按当前请求语言取文案（带 <c>{name}</c> 占位符实参）。</summary>
    /// <param name="keyOrSource">词表键或简体中文源文。</param>
    /// <param name="args">占位符实参，顺序与模板中占位符出现顺序一致。</param>
    /// <returns>渲染后的文案。</returns>
    public static string L(string keyOrSource, params object?[] args) => Localizer.T(keyOrSource, args);

    /// <summary>取查询串参数；缺失时返回 null。</summary>
    /// <param name="name">参数名。</param>
    /// <returns>参数值。</returns>
    public static string? Query(string name)
        => Request.Query.TryGetValue(name, out var value) && !string.IsNullOrWhiteSpace(value) ? value : null;

    /// <summary>取查询串整数参数；缺失或非法返回 null。</summary>
    /// <param name="name">参数名。</param>
    /// <returns>参数值。</returns>
    public static int? QueryInt(string name)
        => int.TryParse(Query(name), out var value) ? value : null;

    /// <summary>取请求头；缺失返回 null。</summary>
    /// <param name="name">头名（大小写不敏感）。</param>
    /// <returns>头值。</returns>
    public static string? Header(string name)
        => Request.Headers.TryGetValue(name, out var value) ? value : null;

    /// <summary>
    /// 请求是否带来有效凭据：宿主固定令牌（<c>Authorization: Bearer</c>）或已通过门禁的登录令牌。
    /// </summary>
    /// <remarks>
    /// 门禁已在路由前完成签名与有效期校验并写入请求上下文，这里只复核结果；
    /// 用户级失效（禁用、改密）由 <see cref="GuardAsync"/> 查库确认。
    /// </remarks>
    /// <returns>任一凭据有效返回 true。</returns>
    private static bool HasValidCredential()
    {
        if (HttpContextBase.Current is GatedHttpContext { UserId: not null })
        {
            return true;
        }

        var runtime = Runtime;
        return WebHostAccess.IsBearerAuthorized(Header("Authorization"), runtime.Settings.Token);
    }
}
