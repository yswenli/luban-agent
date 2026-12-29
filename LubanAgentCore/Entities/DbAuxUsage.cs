/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本：.net10.0
*机器名称：WALLE
*命名空间：LubanAgentCore.Entities
*文件名：DbAuxUsage
*版本号：V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/12/17
*描述：项目级辅助调用用量（不绑定会话的模型调用，如 Git 提交信息生成）
*
*****************************************************************************/

namespace LubanAgentCore.Entities;

/// <summary>
/// 辅助调用用途取值（与 <see cref="DbAuxUsage.Purpose"/> 对应）。
/// </summary>
public static class AuxUsagePurposes
{
    /// <summary>会话自动命名（沿用既有审计用途名 "title"）。</summary>
    public const string SessionTitle = "title";

    /// <summary>Git 提交信息生成。</summary>
    public const string GitCommitMessage = "git_commit_message";

    /// <summary>脚本工具调用前的 LLM 安全审查。</summary>
    public const string ToolSecurityReview = "tool_security_review";

    /// <summary>输入框提示词改写。</summary>
    public const string PromptOptimize = "prompt_optimize";

    /// <summary>创建 Agent 的草稿对话补全。</summary>
    public const string AgentDraft = "agent_draft";

    /// <summary>PRD 拆分预览。</summary>
    public const string PrdSplit = "prd_split";

    /// <summary>迭代用例生成。</summary>
    public const string IterationTestCases = "iteration_test_cases";

    /// <summary>定时任务对话创建时的配置解析。</summary>
    public const string ScheduleParse = "schedule_parse";
}

/// <summary>
/// 项目级辅助调用用量：不绑定会话的模型调用按项目（工作区）记账，供词元用量按项目汇总。
/// </summary>
/// <remarks>
/// 与会话消息表解耦：清空/删除会话不影响这里的记录；工作区删除时一并清理。
/// </remarks>
[SugarTable("ai_aux_usage", "项目辅助调用用量")]
public class DbAuxUsage : EntityBase
{
    /// <summary>归属用户。</summary>
    [SugarColumn(ColumnDescription = "归属用户", Length = 64, IsNullable = false)]
    public string UserId { get; set; } = "";

    /// <summary>工作区标识（项目）。</summary>
    [SugarColumn(ColumnDescription = "工作区标识", Length = 64, IsNullable = false)]
    public string WorkspaceId { get; set; } = "";

    /// <summary>调用用途，取值见 <see cref="AuxUsagePurposes"/>。</summary>
    [SugarColumn(ColumnDescription = "调用用途", Length = 64, IsNullable = false)]
    public string Purpose { get; set; } = "";

    /// <summary>子仓库相对工作区根的路径；非仓库场景可为空。</summary>
    [SugarColumn(ColumnDescription = "子仓库相对路径", Length = 256, IsNullable = true)]
    public string? Repo { get; set; }

    /// <summary>Provider 名称。</summary>
    [SugarColumn(ColumnDescription = "Provider", Length = 64, IsNullable = true)]
    public string? Provider { get; set; }

    /// <summary>模型名称。</summary>
    [SugarColumn(ColumnDescription = "模型名称", Length = 128, IsNullable = true)]
    public string? ModelName { get; set; }

    /// <summary>本次调用合计 Token。</summary>
    [SugarColumn(ColumnDescription = "合计Token数", IsNullable = false)]
    public int Tokens { get; set; }

    /// <summary>输入 Token；供应商未返回时为 null。</summary>
    [SugarColumn(ColumnDescription = "输入Token数", IsNullable = true)]
    public int? InputTokens { get; set; }

    /// <summary>输入命中缓存 Token；供应商未返回时为 null。</summary>
    [SugarColumn(ColumnDescription = "缓存输入Token数", IsNullable = true)]
    public int? CachedInputTokens { get; set; }

    /// <summary>思考 Token；供应商未返回时为 null。</summary>
    [SugarColumn(ColumnDescription = "思考Token数", IsNullable = true)]
    public int? ReasoningTokens { get; set; }

    /// <summary>输出 Token；供应商未返回时为 null。</summary>
    [SugarColumn(ColumnDescription = "输出Token数", IsNullable = true)]
    public int? OutputTokens { get; set; }

    /// <summary>模型请求次数（当前每次生成记 1）。</summary>
    [SugarColumn(ColumnDescription = "请求次数", IsNullable = false)]
    public int RequestCount { get; set; } = 1;
}
