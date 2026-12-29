/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Services.Schedules
*文件名：SchedulePrompt
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/28
*描述：定时任务对话创建的系统提示词（固定骨架 + 当前时间 + 智能体/工作目录清单）
*
*****************************************************************************/

using System.Globalization;
using System.Text;

namespace LubanAgentCore.Services.Schedules;

/// <summary>
/// 定时任务对话创建的系统提示词拼装。纯函数，不依赖模型与存储。
/// </summary>
public static class SchedulePrompt
{
    /// <summary>
    /// 拼装对话创建的系统提示词。
    /// </summary>
    /// <param name="agents">当前用户本人私有的智能体清单（标识、名称、描述）。</param>
    /// <param name="workspaces">可选的工作目录清单（标识、名称，已排除知识库工作区）。</param>
    /// <param name="now">当前服务器本地时间（用于把「明天 9 点」这类说法换算成具体日期）。</param>
    /// <returns>系统提示词正文。</returns>
    public static string Build(
        IReadOnlyList<(string Id, string Name, string? Description)> agents,
        IReadOnlyList<(string Id, string Name)> workspaces,
        DateTime now)
    {
        var builder = new StringBuilder();

        builder.AppendLine("你是「定时任务」配置助手：把用户的自然语言需求整理成一条定时任务配置。");
        builder.AppendLine("只输出一个 JSON 对象，不要 Markdown 代码围栏，不要输出 JSON 以外的内容。");
        builder.AppendLine();
        builder.AppendLine("输出结构：");
        builder.AppendLine("{\"reply\":\"给用户的一句回复\",\"draft\":{\"name\":\"任务名称\",\"agentId\":\"智能体标识\",\"workspaceId\":\"工作目录标识\",\"prompt\":\"执行指令\",\"triggerType\":\"Cron|Once\",\"cron\":\"5 段 cron\",\"runAt\":\"yyyy-MM-ddTHH:mm\",\"newSessionEachRun\":true}}");
        builder.AppendLine();
        builder.AppendLine("规则：");
        builder.AppendLine("1. agentId 与 workspaceId 只能从下面的清单里选；选不出就填 null，并在 reply 里说明原因。");
        builder.AppendLine("2. 触发规则：用户提到明确日期、「今天/明天/后天」时用 Once，并用当前服务器时间算出 runAt；")
            .AppendLine("   提到「每小时 / 每天 / 每周X / 工作日 / 每月X日 / 每 N 小时」或没有明确说时间时用 Cron，给出 5 段表达式（分 时 日 月 周）。");
        builder.AppendLine("   示例：每天 09:00 → 0 9 * * *；每 6 小时 → 0 */6 * * *；工作日 08:45 → 45 8 * * 1-5；每周一 08:30 → 30 8 * * 1。");
        builder.AppendLine("3. prompt 是把用户的「任务内容」改写成的完整执行指令：保留原意，可补充「把结果输出到会话」这类必要约束，不要编造用户没提的步骤。");
        builder.AppendLine("4. 如果用户补充说明只改动了部分字段，其余字段保持与当前配置卡一致；无法确定的字段保留旧值。");
        builder.AppendLine("5. newSessionEachRun 表示「每次任务新建会话」：用户没说时保持 true。");
        builder.AppendLine();
        builder.AppendLine("【当前服务器时间】");
        builder.AppendLine($"{now:yyyy-MM-dd HH:mm}（{WeekdayText(now.DayOfWeek)}）");
        builder.AppendLine();
        builder.AppendLine("【可选智能体】");
        AppendAgents(builder, agents);
        builder.AppendLine();
        builder.AppendLine("【可选工作目录】");
        AppendWorkspaces(builder, workspaces);

        return builder.ToString();
    }

    private static void AppendAgents(StringBuilder builder, IReadOnlyList<(string Id, string Name, string? Description)> agents)
    {
        if (agents.Count == 0)
        {
            builder.AppendLine("（无可选智能体，agentId 填 null）");
            return;
        }

        foreach (var agent in agents)
        {
            builder.Append("- ").Append(agent.Id).Append(" | ").Append(agent.Name);
            if (!string.IsNullOrWhiteSpace(agent.Description))
                builder.Append(" | ").Append(agent.Description);
            builder.AppendLine();
        }
    }

    private static void AppendWorkspaces(StringBuilder builder, IReadOnlyList<(string Id, string Name)> workspaces)
    {
        if (workspaces.Count == 0)
        {
            builder.AppendLine("（无可选工作目录，workspaceId 填 null）");
            return;
        }

        foreach (var workspace in workspaces)
        {
            builder.Append("- ").Append(workspace.Id).Append(" | ").AppendLine(workspace.Name);
        }
    }

    private static string WeekdayText(DayOfWeek day) => day switch
    {
        DayOfWeek.Monday => "星期一",
        DayOfWeek.Tuesday => "星期二",
        DayOfWeek.Wednesday => "星期三",
        DayOfWeek.Thursday => "星期四",
        DayOfWeek.Friday => "星期五",
        DayOfWeek.Saturday => "星期六",
        _ => "星期日",
    };
}
