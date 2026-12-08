/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*命名空间：LubanAgentCore.Agents
*文件名： ToolPresets
*版本号： V1.0.0.0
*创建时间：2026/12/8
*描述：按会话类型收敛工具组。工具定义是每轮固定开销，也是模型选错工具的来源；
*      预设只裁剪低频管理组，保留日常读写、脚本、Git、Web 与待办能力。
*
*****************************************************************************/

namespace LubanAgentCore.Agents;

/// <summary>
/// 工具组预设。
/// </summary>
public static class ToolPresets
{
    /// <summary>全部工具组（框架默认）。</summary>
    public const string Full = "full";

    /// <summary>日常默认：去掉低频管理组。</summary>
    public const string Balanced = "balanced";

    /// <summary>本地代码工作区：保留 Git/脚本，去掉浏览器与语义检索。</summary>
    public const string Coding = "coding";

    /// <summary>文档/表格/网页调研：去掉 Git 与子代理。</summary>
    public const string Office = "office";

    /// <summary>极省模式：只保留读写、脚本、Web、Skill、待办与交互。</summary>
    public const string Minimal = "minimal";

    private static readonly string[] BalancedGroups =
    [
        "filesystem", "script", "git", "log", "web", "retrieval",
        "localmemory", "skill", "task", "todo", "interaction", "context", "browser"
    ];

    private static readonly string[] CodingGroups =
    [
        "filesystem", "script", "git", "log", "web",
        "localmemory", "skill", "task", "todo", "interaction", "context"
    ];

    private static readonly string[] OfficeGroups =
    [
        "filesystem", "script", "log", "web", "browser", "retrieval",
        "localmemory", "skill", "todo", "interaction", "context"
    ];

    private static readonly string[] MinimalGroups =
    [
        "filesystem", "script", "web", "skill", "todo", "interaction"
    ];

    /// <summary>
    /// 解析预设名；未知值回退 <see cref="Balanced"/>，空值等同 full。
    /// </summary>
    /// <param name="preset">配置值（大小写不敏感）。</param>
    /// <returns>工具组数组；null 表示全部非 opt-in 组。</returns>
    public static string[]? Resolve(string? preset)
    {
        if (string.IsNullOrWhiteSpace(preset)) return null;

        return preset.Trim().ToLowerInvariant() switch
        {
            Full => null,
            Coding => CodingGroups,
            Office => OfficeGroups,
            Minimal => MinimalGroups,
            _ => BalancedGroups
        };
    }
}