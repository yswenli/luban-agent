/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Agents
*文件名：ToolPresets
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/8
*描述：按会话类型收敛工具组。工具定义是每轮固定开销，也是模型选错工具的来源。
*
*      预设采用「排除制」：以当前注册表里实际存在的全部组为基准，只剔除低频组，
*      框架新增组或产品新增插件组不会被静默丢掉。
*
*****************************************************************************/

namespace LubanAgentCore.Agents;

/// <summary>
/// 工具组预设。
/// </summary>
/// <remarks>
/// 排除制而不是白名单：白名单一旦与框架实际组名不一致（例如改名为 <c>connector</c>），
/// 对应能力会无声消失；排除制拼错只意味着少省一点，不会丢能力。
/// MCP / 连接器 / Skill 管理与任务子智能体组在所有预设里都保留，用户需要随时自助开关能力或派发隔离子任务。
/// </remarks>
public static class ToolPresets
{
    /// <summary>全部工具组（框架默认，不做任何裁剪）。</summary>
    public const string Full = "full";

    /// <summary>日常默认：只去掉编排组（与子智能体能力重叠、单次调用成本最高）。</summary>
    public const string Balanced = "balanced";

    /// <summary>本地代码工作区：再去掉浏览器与语义检索。</summary>
    public const string Coding = "coding";

    /// <summary>文档/表格/网页调研：去掉 Git。</summary>
    public const string Office = "office";

    /// <summary>极省模式：只留读写、脚本、Web、Skill、待办、交互、会话管理与任务子智能体。</summary>
    public const string Minimal = "minimal";

    private static readonly string[] NoExclusions = [];

    private static readonly string[] BalancedExcluded =
    [
        "orchestration"
    ];

    private static readonly string[] CodingExcluded =
    [
        "orchestration", "browser", "retrieval"
    ];

    private static readonly string[] OfficeExcluded =
    [
        "orchestration", "git"
    ];

    private static readonly string[] MinimalExcluded =
    [
        "orchestration", "git", "browser", "retrieval",
        "context", "log", "localmemory", "mcpmanage", "connectormanage", "skillmanage"
    ];

    /// <summary>
    /// 注册表不可用时的兜底组名（与框架 2026.12.8.x 的启用组对齐）。
    /// 不含 opt-in 组（wiki）；opt-in 只会被显式开启，不在任何预设里默认带上。
    /// </summary>
    private static readonly string[] FallbackGroups =
    [
        "filesystem", "script", "git", "log", "web", "retrieval", "browser",
        "localmemory", "skill", "skillmanage", "task", "todo", "interaction",
        "context", "mcpmanage", "connectormanage", "orchestration",
        "visual", "pet", "webfile", "mcp"
    ];

    /// <summary>
    /// 解析预设名。
    /// </summary>
    /// <param name="preset">配置值（大小写不敏感）。</param>
    /// <param name="availableGroups">
    /// 当前注册表里的全部启用组名；为 null 时使用内置兜底清单。
    /// </param>
    /// <returns>工具组数组；null 表示全部非 opt-in 组（不做裁剪）。</returns>
    public static string[]? Resolve(string? preset, IReadOnlyList<string>? availableGroups = null)
    {
        if (string.IsNullOrWhiteSpace(preset)) return null;

        var excluded = preset.Trim().ToLowerInvariant() switch
        {
            Full => NoExclusions,
            Coding => CodingExcluded,
            Office => OfficeExcluded,
            Minimal => MinimalExcluded,
            Balanced => BalancedExcluded,
            // 未知值不裁剪：拼错预设名时宁可多带工具，也不要静默降级成另一个档
            // （降级后模型能力变化难以被发现，审计里的 tools 数量也对不上预期）
            _ => null
        };

        if (excluded is null || excluded.Length == 0) return null;

        var groups = availableGroups is { Count: > 0 } ? availableGroups : FallbackGroups;
        var result = groups
            .Where(g => !string.IsNullOrWhiteSpace(g))
            .Where(g => !excluded.Contains(g, StringComparer.OrdinalIgnoreCase))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToArray();

        // 空数组在框架语义里等于「一个组都不选」，会把工具全关掉；退化为不裁剪
        return result.Length > 0 ? result : null;
    }
}
