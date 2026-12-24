/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Hosting
*文件名：GrepGuardToolInterceptor
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/24
*描述：Grep 收敛守卫：拒绝全库宽模式检索，并对同一回合内同条件、且结果文件未变更的重复检索短路。
*
*****************************************************************************/

using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace LubanAgentCore.Hosting;

/// <summary>
/// <c>Grep</c> 收敛守卫拦截器。
/// </summary>
/// <remarks>
/// <para>
/// 全库、宽模式的 Grep 会一次返回大量命中，且这些结果会随每一次后续模型请求重发，
/// 是单回合累计输入里最大的一块浪费。这里做两件事：
/// </para>
/// <para>
/// ① <b>收敛</b>：既没有 <c>rootPath</c> 也没有 <c>filePattern</c> 的全库检索、以及 <c>.</c> 这类匹配一切的模式，
/// 直接拒绝并给出可执行的替代做法（先 LS 看目录、用 Glob 列文件、按模块分别搜）。
/// </para>
/// <para>
/// ② <b>同回合去重</b>：同一回合内、同一「目录 + 模式 + 文件过滤 + 条数」重复检索，
/// 且上次命中的文件与相关目录此后都没有变更时，不再真实执行，返回指向上一次结果的短指针。
/// 与 <see cref="ReadDedupToolInterceptor"/> 同口径：跨回合不生效、文件有变就放行、锚点结果已不在上下文时放行。
/// 正则本身不区分大小写，因此对「纯字面量 + 或」的模式先归一化大小写、分支顺序与重复分支再比较，
/// 避免 <c>openid</c> / <c>openid|openId</c> 这类等价条件反复搜。
/// </para>
/// <para>
/// 指纹只对「上次结果里出现过的文件 + 检索根目录」取修改时间与长度：代价是几百次 stat，
/// 远低于重跑一次 Grep 的读盘与回放成本。无法确认（根目录解析失败、文件已删除、命中文件过多）时一律放行，
/// 宁可漏拦、绝不误拦。
/// </para>
/// </remarks>
public sealed class GrepGuardToolInterceptor : IToolInvocationInterceptor
{
    private const string ToolName = "Grep";

    /// <summary>短路指针的固定前缀：既用于生成指针，也用于识别「本次结果是上次的指针」而不再登记为新锚点。</summary>
    private const string ShortCircuitMarker = "（检索短路）";

    /// <summary>短路指针里附带的上次结果首部字符数：上下文里已看不到原结果时仍能给模型一段可用证据。</summary>
    private const int PointerHeadChars = 1_200;

    /// <summary>指纹最多覆盖的结果文件数；超过说明命中面太大，验证成本不划算，直接放弃去重。</summary>
    private const int MaxFingerprintFiles = 300;

    /// <summary>解析结果文件路径时最多看的行数，避免超长结果拖慢拦截器。</summary>
    private const int MaxResultLinesToParse = 2_000;

    /// <summary>Grep 结果行：<c>路径:行号: 内容</c>（路径按非贪婪匹配，兼容 Windows 盘符冒号）。</summary>
    private static readonly Regex ResultPathPattern = new(
        @"^(?<path>.+?):(?<line>\d+):",
        RegexOptions.NonBacktracking | RegexOptions.CultureInvariant);

    private readonly TokenBudgetOptions? _options;
    private readonly LuBan.AIAgent.Abstractions.ISessionContext? _sessionContext;

    /// <summary>同条件检索锚点；以回合计量实例为作用域，回合结束自然失效。</summary>
    private readonly Dictionary<string, GrepAnchor> _anchors = new(StringComparer.Ordinal);

    private readonly object _gate = new();

    /// <summary>
    /// 创建 Grep 收敛守卫拦截器。
    /// </summary>
    /// <param name="options">预算配置；为 null 时按默认（开启收敛与去重）。</param>
    /// <param name="sessionContext">会话上下文（解析检索根与工作区边界）；为 null 时不启用去重与工作区根识别。</param>
    public GrepGuardToolInterceptor(
        TokenBudgetOptions? options = null,
        LuBan.AIAgent.Abstractions.ISessionContext? sessionContext = null)
    {
        _options = options;
        _sessionContext = sessionContext;
    }

    /// <inheritdoc />
    public ValueTask<ToolInterceptResult?> TryInterceptAsync(FunctionInvocationContext context, CancellationToken ct)
    {
        try
        {
            return ValueTask.FromResult(Decide(context));
        }
        catch
        {
            // 拦截器绝不阻断真实调用：任何异常都当放行
            return ValueTask.FromResult<ToolInterceptResult?>(null);
        }
    }

    /// <inheritdoc />
    public void OnInvoked(FunctionInvocationContext context, object? result)
    {
        try
        {
            if (_options is { GrepGuardEnabled: false }) return;
            if (!IsGrep(context) || !IsSuccess(result)) return;

            // 只在回合作用域内登记：跨回合不保留去重锚点
            var state = TokenBudgetScope.TurnMetrics;
            if (state is null) return;

            var call = ReadCall(context, out var rootFull);
            if (call is null) return;

            var text = TextOf(result);
            // 本次结果本身就是短路指针：它不代表真实检索结果，不能再登记成新锚点（否则指针套指针）
            if (text.Contains(ShortCircuitMarker, StringComparison.Ordinal)) return;

            var files = CollectResultFiles(text, rootFull);
            var fingerprint = files is null ? null : BuildFingerprint(rootFull, files);
            if (files is null || fingerprint is null) return;

            lock (_gate)
            {
                // 换回合即清空：只保留当前回合的锚点，避免字典跨回合膨胀
                foreach (var stale in _anchors.Where(pair => !ReferenceEquals(pair.Value.Turn, state))
                             .Select(pair => pair.Key).ToList())
                {
                    _anchors.Remove(stale);
                }

                _anchors[call.Key] = new GrepAnchor(call.CallId, state, fingerprint, files, HeadOf(text));
            }
        }
        catch
        {
            // 登记失败只影响去重收益，不影响调用结果
        }
    }

    /// <summary>做出拦截决定：返回非 null 表示短路，返回 null 表示放行。</summary>
    private ToolInterceptResult? Decide(FunctionInvocationContext context)
    {
        if (_options is { GrepGuardEnabled: false }) return null;
        if (!IsGrep(context)) return null;

        var pattern = GetArgumentString(context.Arguments, "pattern");
        if (string.IsNullOrWhiteSpace(pattern)) return null;

        // ① 匹配一切的模式：模型多半只是想列文件，引导到 LS/Glob 而不是把全库内容读进上下文
        if (IsMatchEverything(pattern))
        {
            return Fail(
                "Grep 的 pattern 是匹配一切（. / .* / ^ / ^.*），这会命中所能命中的每一行。"
                + "如果目的是列文件，用 LS 或 Glob；如果目的是找内容，把 pattern 改成具体的标识符或关键字。");
        }

        var rootPath = NormalizeRootForRange(GetArgumentString(context.Arguments, "rootPath")
                                             ?? GetArgumentString(context.Arguments, "path"));
        var filePattern = GetArgumentString(context.Arguments, "filePattern")
                          ?? GetArgumentString(context.Arguments, "glob");

        // ② 全库检索：命中结果会长期驻留上下文，必须先把范围缩到模块/目录/文件类型
        if (string.IsNullOrWhiteSpace(rootPath) && string.IsNullOrWhiteSpace(filePattern))
        {
            return Fail(
                "Grep 必须在工作区内缩小范围：传 rootPath（如 peony-service/peony-module-content 或 peony-mobile/src）"
                + "或 filePattern（如 *.java、src/**/*.ts），两者都为空的检索会一次返回大量命中并长期占用上下文。"
                + "不确定目录结构时先用 LS 看顶层目录，再按模块分别检索。");
        }

        // ③ 同回合、同条件、文件未变更：指向上次结果，不再重复执行与重复回放
        var state = TokenBudgetScope.TurnMetrics;
        if (state is null) return null;

        var call = ReadCall(context, out var rootFull);
        if (call is null) return null;

        GrepAnchor? anchor;
        lock (_gate)
        {
            _anchors.TryGetValue(call.Key, out anchor);
        }

        if (anchor is null) return null;
        if (!ReferenceEquals(anchor.Turn, state)) return null;
        if (!state.LiveToolCallIds.Contains(anchor.CallId)) return null;
        // 文件（或检索根目录）在首次检索后发生过变更：结果可能已过时，放行让真实工具重跑
        if (!string.Equals(BuildFingerprint(rootFull, anchor.Files), anchor.Fingerprint, StringComparison.Ordinal)) return null;

        var pointer = $"{ShortCircuitMarker}同一条件已在本回合调用 {anchor.CallId} 执行过，此后命中的文件与检索目录都没有变更；"
                      + "请直接引用上文结果，不要重复检索。如需最新结果，请修改文件后重试或调整 pattern/rootPath/filePattern。";
        if (!string.IsNullOrWhiteSpace(anchor.Head))
        {
            pointer += Environment.NewLine + "上次结果首部（已截断）：" + Environment.NewLine + anchor.Head;
        }

        return new ToolInterceptResult(ToolResult.Ok<string>(pointer));
    }

    /// <summary>
    /// 解析本次 Grep 调用的去重键与检索根目录；参数不完整或根目录无法解析时返回 null（不做去重）。
    /// </summary>
    private GrepCall? ReadCall(FunctionInvocationContext context, out string rootFull)
    {
        rootFull = string.Empty;
        if (context.CallContent is null) return null;

        var pattern = GetArgumentString(context.Arguments, "pattern");
        if (string.IsNullOrWhiteSpace(pattern)) return null;

        var rootPath = NormalizeRootForRange(GetArgumentString(context.Arguments, "rootPath")
                                             ?? GetArgumentString(context.Arguments, "path"));
        var filePattern = (GetArgumentString(context.Arguments, "filePattern")
                           ?? GetArgumentString(context.Arguments, "glob")
                           ?? string.Empty).Trim();
        var maxResults = GetArgumentInt(context.Arguments, "maxResults")
                         ?? GetArgumentInt(context.Arguments, "max_results")
                         ?? GetArgumentInt(context.Arguments, "head_limit")
                         ?? 0;

        var callId = context.CallContent.CallId ?? string.Empty;
        if (callId.Length == 0) return null;

        var root = _sessionContext?.EffectiveRoot;
        if (string.IsNullOrWhiteSpace(root)) return null;

        try
        {
            rootFull = Path.GetFullPath(Path.IsPathRooted(rootPath) ? rootPath : Path.Combine(root, rootPath));
        }
        catch
        {
            return null;
        }

        if (!Directory.Exists(rootFull) && !File.Exists(rootFull)) return null;

        // 路径分隔符与大小写归一，避免 Windows 下同一目录因写法不同绕过去重
        var key = string.Join('\u001f',
            rootFull.Replace('\\', '/').TrimEnd('/').ToLowerInvariant(),
            NormalizePattern(pattern),
            filePattern.Replace('\\', '/').Trim('/').ToLowerInvariant(),
            maxResults.ToString());
        return new GrepCall(callId, key);
    }

    /// <summary>
    /// 从 Grep 结果里收集被命中的文件（绝对路径、去重、上限 <see cref="MaxFingerprintFiles"/>）。
    /// </summary>
    /// <returns>文件列表；无法可靠解析时返回 null（放弃去重）。</returns>
    private IReadOnlyList<string>? CollectResultFiles(string text, string rootFull)
    {
        if (string.IsNullOrWhiteSpace(text)) return null;

        var rootDirectory = File.Exists(rootFull) ? Path.GetDirectoryName(rootFull) ?? rootFull : rootFull;
        var workspaceRoot = _sessionContext?.EffectiveRoot;
        var files = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var lines = 0;
        foreach (var raw in text.Split('\n'))
        {
            if (++lines > MaxResultLinesToParse) break;
            var line = raw.TrimEnd('\r');
            if (line.Length == 0) continue;

            var match = ResultPathPattern.Match(line);
            if (!match.Success) continue;

            var path = match.Groups["path"].Value.Trim();
            if (path.Length == 0) continue;

            // 结果里的路径可能相对检索根、也可能相对工作区根：以「真实存在的那个」为准
            var resolved = ResolveExistingFile(path, rootDirectory, workspaceRoot);
            if (resolved is null) continue;

            files.Add(resolved);
            if (files.Count > MaxFingerprintFiles) return null;
        }

        return files.Count == 0 ? null : files.ToList();
    }

    /// <summary>把一个结果路径解析成真实存在的文件；两种相对基准都试过仍不存在时返回 null。</summary>
    private static string? ResolveExistingFile(string path, string rootDirectory, string? workspaceRoot)
    {
        IEnumerable<string> candidates;
        if (Path.IsPathRooted(path))
        {
            candidates = [path];
        }
        else
        {
            candidates = string.IsNullOrWhiteSpace(workspaceRoot)
                ? [Path.Combine(rootDirectory, path)]
                : [Path.Combine(rootDirectory, path), Path.Combine(workspaceRoot, path)];
        }

        foreach (var candidate in candidates)
        {
            try
            {
                var full = Path.GetFullPath(candidate);
                if (File.Exists(full)) return full;
            }
            catch
            {
                // 非法路径直接跳过
            }
        }

        return null;
    }

    /// <summary>
    /// 计算指纹：检索根目录与命中文件所在目录的最后写入时间 + 每个命中文件的修改时间与长度。
    /// </summary>
    /// <remarks>
    /// 目录时间覆盖「同目录内新增/删除/改名文件」，文件时间覆盖「已有文件被改写」。
    /// 新增在从未命中过的深层目录里的文件不会被发现——那需要整棵树遍历，代价高于重跑一次检索，
    /// 按「宁可漏拦」处理。
    /// </remarks>
    /// <returns>可比较的指纹字符串；目录或文件不可读、文件已删除时返回 null（放弃去重/判定为已变更）。</returns>
    private static string? BuildFingerprint(string rootFull, IReadOnlyList<string> files)
    {
        var builder = new StringBuilder();
        try
        {
            var root = File.Exists(rootFull) ? new FileInfo(rootFull) : (FileSystemInfo)new DirectoryInfo(rootFull);
            if (!root.Exists) return null;
            builder.Append(root.LastWriteTimeUtc.Ticks).Append('|');
        }
        catch
        {
            return null;
        }

        // 命中文件的父目录：同目录新增/删除文件会更新目录时间
        var directories = files
            .Select(file => Path.GetDirectoryName(file))
            .Where(dir => !string.IsNullOrWhiteSpace(dir))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .OrderBy(dir => dir, StringComparer.OrdinalIgnoreCase);
        foreach (var directory in directories)
        {
            try
            {
                builder.Append(new DirectoryInfo(directory!).LastWriteTimeUtc.Ticks);
            }
            catch
            {
                return null;
            }

            builder.Append(',');
        }

        builder.Append('|').Append(files.Count).Append('|');
        foreach (var file in files.OrderBy(path => path, StringComparer.OrdinalIgnoreCase))
        {
            FileInfo info;
            try
            {
                info = new FileInfo(file);
                if (!info.Exists) return null;
            }
            catch
            {
                return null;
            }

            builder.Append(info.LastWriteTimeUtc.Ticks).Append(':').Append(info.Length).Append(';');
        }

        return builder.ToString();
    }

    /// <summary>
    /// 把检索根归一成「去重用的相对写法」：空白、<c>.</c> 与显式传入的工作区根都视为「未收敛」，返回空串。
    /// </summary>
    private string NormalizeRootForRange(string? rootPath)
    {
        var value = (rootPath ?? string.Empty).Trim();
        if (value.Length == 0) return string.Empty;

        var normalized = value.Replace('\\', '/').TrimEnd('/');
        if (normalized is "." or "./") return string.Empty;

        var root = _sessionContext?.EffectiveRoot;
        if (string.IsNullOrWhiteSpace(root)) return normalized;

        try
        {
            var full = Path.GetFullPath(Path.IsPathRooted(value) ? value : Path.Combine(root, value));
            var rootFull = Path.GetFullPath(root);
            if (string.Equals(
                    full.TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar),
                    rootFull.TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar),
                    StringComparison.OrdinalIgnoreCase))
            {
                return string.Empty;
            }
        }
        catch
        {
            // 路径解析失败时按原值参与去重，不影响收敛判断
        }

        return normalized;
    }

    /// <summary>
    /// 归一化检索模式：正则本身不区分大小写，因此对「纯字面量 + 或」的模式忽略大小写、分支顺序与重复分支。
    /// 含正则元字符（括号、转义、量词等）的模式只做大小写归一，避免改变语义。
    /// </summary>
    private static string NormalizePattern(string pattern)
    {
        var trimmed = pattern.Trim();
        var literalSafe = trimmed.Length > 0 && trimmed.All(LooksLikeLiteralUnionChar);
        if (!literalSafe) return trimmed.ToLowerInvariant();

        var parts = trimmed.Split('|', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Select(part => part.ToLowerInvariant())
            .Distinct(StringComparer.Ordinal)
            .OrderBy(part => part, StringComparer.Ordinal);
        return string.Join('|', parts);
    }

    /// <summary>是否属于「字面量联合」可用字符：字母数字、下划线、连字符、空格、点、@、/、:、|。</summary>
    private static bool LooksLikeLiteralUnionChar(char ch)
        => char.IsLetterOrDigit(ch) || ch is '_' or '-' or ' ' or '.' or '@' or '/' or ':' or '|';

    /// <summary>模式是否匹配一切（<c>.</c> / <c>.*</c> / <c>^</c> / <c>^.*$</c>，忽略空白）。</summary>
    private static bool IsMatchEverything(string pattern)
    {
        var compact = new string(pattern.Where(ch => !char.IsWhiteSpace(ch)).ToArray());
        return compact is "." or ".*" or "^" or "^$" or "^.*" or "^.*$" or "(?s).*" or "(?s).*?";
    }

    /// <summary>把失败结果包成拦截结果（引导模型改参数，而不是沉默失败）。</summary>
    private static ToolInterceptResult Fail(string message)
        => new(ToolResult.Fail<string>(message));

    /// <summary>工具名是否 <c>Grep</c>（不区分大小写）。</summary>
    private static bool IsGrep(FunctionInvocationContext context)
        => context.CallContent is not null
           && string.Equals(context.Function.Name, ToolName, StringComparison.OrdinalIgnoreCase);

    /// <summary>取结果正文：兼容 <see cref="ToolResult{T}"/> 与序列化后的 JSON 对象。</summary>
    private static string TextOf(object? result)
    {
        switch (result)
        {
            // Grep 的返回形态是 ToolResult<string>；只有泛型版本才有 Data
            case ToolResult<string> typed:
                return typed.Data ?? string.Empty;
            case ToolResult generic:
                return generic.Message ?? string.Empty;
            case JsonElement { ValueKind: JsonValueKind.Object } element
                when element.TryGetProperty("data", out var data) && data.ValueKind == JsonValueKind.String:
                return data.GetString() ?? string.Empty;
            case JsonElement { ValueKind: JsonValueKind.Object } element
                when element.TryGetProperty("Data", out var upper) && upper.ValueKind == JsonValueKind.String:
                return upper.GetString() ?? string.Empty;
            default:
                return result?.ToString() ?? string.Empty;
        }
    }

    /// <summary>取出结果首部，供短路指针兜底（原结果已被清理时仍有一段证据）。</summary>
    private static string HeadOf(string text)
    {
        text = text.Replace("\r", string.Empty);
        return text.Length <= PointerHeadChars ? text : text[..PointerHeadChars];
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
    private static string? GetArgumentString(IEnumerable<KeyValuePair<string, object?>>? arguments, string name)
    {
        if (arguments is null) return null;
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
    private static int? GetArgumentInt(IEnumerable<KeyValuePair<string, object?>>? arguments, string name)
    {
        if (arguments is null) return null;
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

    /// <summary>一次 Grep 调用的去重标识。</summary>
    private sealed record GrepCall(string CallId, string Key);

    /// <summary>同条件检索锚点：所属回合、指纹、命中文件与结果首部。</summary>
    private sealed record GrepAnchor(
        string CallId,
        object Turn,
        string Fingerprint,
        IReadOnlyList<string> Files,
        string Head);
}
