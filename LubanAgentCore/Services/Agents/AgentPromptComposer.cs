/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Agents
*文件名：AgentPromptComposer
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/13
*描述：按固定顺序拼装系统提示词：基础人设 → Agent 角色块 → 桌宠段 → 待办指令；
*
*      没有可追加内容时返回 null，让框架按工作区 Profile 决定人设。
*
*****************************************************************************/

using LubanAgentCore.Agents;

namespace LubanAgentCore.Services.Agents;

/// <summary>
/// 系统提示词拼装器。纯函数，不依赖模型与存储。
/// </summary>
public static class AgentPromptComposer
{
    /// <summary>
    /// 拼装系统提示词。
    /// </summary>
    /// <param name="userSystem">用户或工作区已有的系统提示词，作为基础人设。</param>
    /// <param name="petSection">桌宠段落，未启用桌宠时传 null。</param>
    /// <param name="todoDirective">待办收尾指令，不需要注入时传 null。</param>
    /// <param name="agentName">Agent 名称，用于角色块标题。</param>
    /// <param name="agentDefinition">Agent 行为定义，空白时视为没有 Agent。</param>
    /// <param name="allowAgent">当前工作区是否允许套用 Agent，false 时完全忽略 Agent 参数。</param>
    /// <param name="configuredSystem">配置人设前缀（<c>LuBanAgent:SystemPrompt</c>）；null 或空白视为未配置。</param>
    /// <param name="handoffSummary">
    /// 上一轮交接摘要（自动续跑时带入：上一轮已确认的进展与待办状态）；null 或空白视为无。
    /// 续跑是干净上下文，靠它避免模型从零重查。
    /// </param>
    /// <returns>拼装后的系统提示词；什么都追加不了时返回 null，沿用 Profile 默认人设。</returns>
    public static string? Compose(
        string? userSystem,
        string? petSection,
        string? todoDirective,
        string? agentName,
        string? agentDefinition,
        bool allowAgent,
        string? configuredSystem = null,
        string? handoffSummary = null)
    {
        var hasBase = !string.IsNullOrWhiteSpace(userSystem);
        var hasAgent = allowAgent && !string.IsNullOrWhiteSpace(agentDefinition);
        var hasPet = !string.IsNullOrWhiteSpace(petSection);
        var hasTodo = !string.IsNullOrWhiteSpace(todoDirective);
        var hasHandoff = !string.IsNullOrWhiteSpace(handoffSummary);

        if (!hasBase && !hasAgent && !hasPet && !hasTodo && !hasHandoff)
        {
            return null;
        }

        var parts = new List<string>(5);

        // 需要追加时用 Normal 默认人设打底：null 表示「不覆盖 Profile 默认人设」，
        // 有内容要追加时只能显式取默认人设再拼，否则框架会拿空串当人设。
        // 配置前缀须与框架 PrependConfiguredSystemPrompt 的口径一致，否则有追加段时会被绕过。
        if (hasBase)
        {
            parts.Add(userSystem!);
        }
        else
        {
            var basePrompt = new NormalAgentProfile().SystemPrompt;
            parts.Add(string.IsNullOrWhiteSpace(configuredSystem)
                ? basePrompt
                : $"{configuredSystem}\n\n{basePrompt}");
        }

        if (hasAgent)
        {
            parts.Add($"## 你的角色（Agent：{agentName ?? string.Empty}）\n{agentDefinition}");
        }

        if (hasPet)
        {
            parts.Add(petSection!);
        }

        if (hasTodo)
        {
            parts.Add(todoDirective!);
        }

        if (hasHandoff)
        {
            parts.Add($"## 上一轮交接摘要\n{handoffSummary!.Trim()}");
        }

        return string.Join("\n\n", parts);
    }
}