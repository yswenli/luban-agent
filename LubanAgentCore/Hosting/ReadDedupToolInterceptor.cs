/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*命名空间：LubanAgentCore.Hosting
*文件名：ReadDedupToolInterceptor
*描述：重复读取短路拦截器（P1-1）：同一回合内对同一文件的同一区间重复 Read 且文件未变更时，
*      直接返回指向上下文里已有结果的短指针，跳过真实磁盘读取与整段文件内容的重复回放。
*
*****************************************************************************/

namespace LubanAgentCore.Hosting;

/// <summary>
/// 重复 <c>Read</c> 短路拦截器。
/// </summary>
/// <remarks>
/// <para>
/// 命中条件（全部满足才拦截，宁可漏拦、绝不误拦）：
/// ① 工具名是 <c>Read</c>，且能在本会话有效根内解析到真实文件（工作区外路径不拦截，避免绕过确认流程）；
/// ② 本回合缓存里已有「同一路径 + 同一 offset/limit」的锚点读取，且锚点调用不是本次调用；
/// ③ 文件指纹（最后修改时间 + 字节长度）与锚点读取时一致——文件被改过就不拦截；
/// ④ 锚点结果在当前上下文里仍然完整可见（未被工具结果预算替换成占位/指针）——否则模型拿不到内容，不能指向空处。
/// </para>
/// <para>
/// 缓存只在真实读取<b>成功返回后</b>由 <see cref="OnInvoked"/> 登记，首次读取永远走真实工具；
/// 缓存挂在 <see cref="TurnBudgetState"/> 上，回合结束即失效，不会跨回合误用。
/// </para>
/// </remarks>
public sealed class ReadDedupToolInterceptor : IToolInvocationInterceptor
{
    private const string ToolName = "Read";

    private readonly ISessionContext? _sessionContext;
    private readonly TokenBudgetOptions? _options;

    /// <summary>
    /// 创建重复读取短路拦截器。
    /// </summary>
    /// <param name="sessionContext">会话上下文（解析相对路径与有效根）；为 null 时不拦截。</param>
    /// <param name="options">预算配置；为 null 时按默认（开启）。</param>
    public ReadDedupToolInterceptor(ISessionContext? sessionContext, TokenBudgetOptions? options = null)
    {
        _sessionContext = sessionContext;
        _options = options;
    }

    /// <inheritdoc />
    public ValueTask<ToolInterceptResult?> TryInterceptAsync(FunctionInvocationContext context, CancellationToken ct)
    {
        var hit = TryBuildKey(context, out var key, out var fingerprint, out var currentCallId);
        if (!hit) return ValueTask.FromResult<ToolInterceptResult?>(null);

        // 只在回合作用域内生效：没有回合状态（非 Agent 回合调用）一律放行
        var state = TokenBudgetScope.TurnBudget;
        if (state is null || _sessionContext is null) return ValueTask.FromResult<ToolInterceptResult?>(null);

        if (state.ReadCache.TryGetValue(key, out var anchor)
            && !string.Equals(anchor.CallId, currentCallId, StringComparison.Ordinal)
            && string.Equals(anchor.Fingerprint, fingerprint, StringComparison.Ordinal)
            && state.LiveToolCallIds.Contains(anchor.CallId))
        {
            var pointer = $"（读取短路）该文件的这一区间已在本次对话 {anchor.CallId} 的 Read 结果中返回，之后文件未发生变更；"
                          + "请直接引用上文内容，不要重复读取。确实需要重读时请换 offset/limit 读取其它区间。";
            return ValueTask.FromResult<ToolInterceptResult?>(new ToolInterceptResult(ToolResult.Ok<string>(pointer)));
        }

        return ValueTask.FromResult<ToolInterceptResult?>(null);
    }

    /// <inheritdoc />
    public void OnInvoked(FunctionInvocationContext context, object? result)
    {
        if (!IsSuccess(result)) return;

        var state = TokenBudgetScope.TurnBudget;
        if (state is null || _sessionContext is null) return;

        if (!TryBuildKey(context, out var key, out var fingerprint, out var callId)) return;
        state.ReadCache[key] = new ReadCacheEntry(callId, fingerprint);
    }

    /// <summary>
    /// 判断本次调用是否是可缓存的 Read，并算出缓存键、文件指纹与调用标识。
    /// </summary>
    private bool TryBuildKey(
        FunctionInvocationContext context,
        out string key,
        out string fingerprint,
        out string callId)
    {
        key = string.Empty;
        fingerprint = string.Empty;
        callId = string.Empty;

        if (_options is { ReadDedupEnabled: false }) return false;
        if (context.CallContent is null) return false;
        if (!string.Equals(context.Function.Name, ToolName, StringComparison.OrdinalIgnoreCase)) return false;

        var arguments = context.Arguments;
        if (arguments is null || arguments.Count == 0) return false;

        var path = GetArgumentString(arguments, "path");
        if (string.IsNullOrWhiteSpace(path)) return false;

        var root = _sessionContext?.EffectiveRoot;
        if (string.IsNullOrWhiteSpace(root)) return false;

        string fullPath;
        try
        {
            fullPath = Path.GetFullPath(Path.IsPathRooted(path) ? path : Path.Combine(root, path));
        }
        catch
        {
            return false;
        }

        // 工作区外读取会走人工确认，绝不能拦截
        if (_sessionContext is not null && !_sessionContext.IsWithinEffectiveRoot(fullPath)) return false;

        FileInfo info;
        try
        {
            info = new FileInfo(fullPath);
            if (!info.Exists) return false;
        }
        catch
        {
            return false;
        }

        var offset = Math.Max(1, GetArgumentInt(arguments, "offset") ?? 1);
        var limit = Math.Max(0, GetArgumentInt(arguments, "limit") ?? 0);
        key = fullPath + "|" + offset + "|" + limit;
        fingerprint = info.LastWriteTimeUtc.Ticks.ToString() + ":" + info.Length.ToString();
        callId = context.CallContent.CallId ?? string.Empty;
        return callId.Length > 0;
    }

    /// <summary>真实工具结果是否成功：兼容原始 <see cref="ToolResult"/> 与序列化后的 JSON 对象两种形态。</summary>
    private static bool IsSuccess(object? result)
    {
        switch (result)
        {
            case ToolResult tool:
                return tool.IsSuccess;
            case JsonElement { ValueKind: JsonValueKind.Object } element:
                return element.TryGetProperty("isSuccess", out var lower) && lower.ValueKind == JsonValueKind.True
                       || element.TryGetProperty("IsSuccess", out var upper) && upper.ValueKind == JsonValueKind.True;
            default:
                return false;
        }
    }

    /// <summary>读取工具调用参数字符串（属性名不区分大小写）。</summary>
    private static string? GetArgumentString(IEnumerable<KeyValuePair<string, object?>> arguments, string name)
    {
        foreach (var pair in arguments)
        {
            if (!string.Equals(pair.Key, name, StringComparison.OrdinalIgnoreCase)) continue;
            return pair.Value switch
            {
                string text => text,
                JsonElement { ValueKind: JsonValueKind.String } element => element.GetString(),
                null => null,
                _ => pair.Value.ToString()
            };
        }

        return null;
    }

    /// <summary>读取工具调用参数整数（属性名不区分大小写）。</summary>
    private static int? GetArgumentInt(IEnumerable<KeyValuePair<string, object?>> arguments, string name)
    {
        foreach (var pair in arguments)
        {
            if (!string.Equals(pair.Key, name, StringComparison.OrdinalIgnoreCase)) continue;
            switch (pair.Value)
            {
                case int value:
                    return value;
                case long value:
                    return (int)Math.Clamp(value, int.MinValue, int.MaxValue);
                case JsonElement { ValueKind: JsonValueKind.Number } element when element.TryGetInt32(out var parsed):
                    return parsed;
                case string text when int.TryParse(text, out var parsed):
                    return parsed;
                default:
                    return null;
            }
        }

        return null;
    }
}