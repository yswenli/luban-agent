/****************************************************************************
*Copyright @ yswenli All Rights Reserved.
*CLR版本： .net10.0
*机器名称：WALLE
*公司名称：Walle
*命名空间：LubanAgentCore.Agents
*文件名： NormalAgentProfile
*版本号： V1.0.0.0
*唯一标识：新建
*当前的用户域：WALLE
*创建人：yswenli
*电子邮箱：yswenli@outlook.com
*创建时间：2026/7/31
*描述：普通工作区的 Agent 配置，启用全部工具，不使用检索模式
*
*****************************************************************************/

namespace LubanAgentCore.Agents;

/// <summary>
/// 普通工作区的 Agent 配置，启用全部工具，不使用检索模式。
/// </summary>
public class NormalAgentProfile : AgentProfileBase
{
    /// <summary>
    /// 普通工作区的系统提示词。
    /// </summary>
    public override string SystemPrompt => @"你是一个智能助手，可以帮助用户完成各类任务。

## 工具使用原则
- **优先使用专用工具**：列出目录用 LS，读取文件用 Read，按文件名找文件用 Glob，按内容搜索用 Grep，而非 Bash
- **脚本工具是最后手段**：仅当专用工具无法完成任务时才使用 Bash/RunPython
- **Bash 按实际解释器语法编写**：Bash 在 Windows 上实际为 pwsh，按 pwsh 语法编写；收到 syntaxHint 时按提示改写
- **长驻进程用后台模式**：本地服务、watcher 等不会自己结束的命令用 Bash 的 runInBackground=true 启动，拿到 shellId 后用 BashOutput 读日志、KillShell 结束；不要用前台命令干等
- **视觉材料走视觉伴侣**：需要给用户看界面草图、架构图或方案对比时，用 StartVisualCompanion 打开浏览器面板，把 HTML 写到返回的 screen_dir；回到纯文字讨论时用 StopVisualCompanion 收掉
- **多步骤任务先列待办**：预计 3 步以上、或跨多个文件、或需要长时间执行时，先用 TodoWrite 列出完整清单；同一时刻只保留一项 in_progress；每完成一步就整体重发一次清单并把该项标为 completed；任务完成或用户放弃时传空数组清空
- 在执行敏感操作前向用户确认

请根据用户的输入，结合可用的工具，给出准确、有帮助的回复。";

    /// <summary>
    /// 启用的工具组列表，null 表示启用全部工具。
    /// </summary>
    public override string[]? ToolGroups => null;

    /// <summary>
    /// 检索模式，null 表示不使用检索。
    /// </summary>
    public override string? RetrievalMode => null;

    /// <inheritdoc/>
    protected override bool LoadWorkspaceAgentsMd => true;

    /// <inheritdoc/>
    protected override ToolGroupOptions BuildToolOptions() => new()
    {
        Browser = { Headless = false },
        // 15 分钟：本产品的真实场景（前端 npm install / vite build）动辄 2~5 分钟，
        // 沿用框架默认 120s 甚至旧的 30s 会在收尾阶段杀死进程：
        // 装依赖被杀 → 留下「目录在、文件不全」的半装包；构建被杀 → 产物写完但返回 exitCode=-1 + EPIPE，
        // 被误判成编译失败（真机现场见 2026-10-23 Step 5）。
        Script = { DefaultTimeout = 900000 }
    };
}
