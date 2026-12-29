# 任务子智能体（task sub-agent）更名与常驻设计

## 1. 目标

把内置 `Task` 子代理派发工具更名为「任务子智能体 / task sub-agent」，确保中英文提示下 LLM 均能正确识别并调用，并把它列入基础工具集，使所有工具组预设下都常驻可用。

## 2. 已确认规格

| 项 | 决定 |
|---|---|
| 工具调用名 | `TaskSubAgent`（`TaskToolGroup.ToolName`），ASCII 标识符，兼容 OpenAI function calling 命名约束 |
| 中英文识别 | `[Description]` 与 `TaskToolPlugin.Description` 首句含「任务子智能体（task sub-agent）」；中文展示名「任务子智能体」 |
| 常驻范围 | 所有预设常驻：`DeferredToolOptions.CoreTools` 追加 `"TaskSubAgent"`，且 `ToolPresets` 的 `MinimalExcluded` / `OfficeExcluded` 移除 `"task"` |
| 兼容边界 | 不改 `GroupName="task"`、配置键 `Tools:Task`、`ExcludedGroups`（防递归）；不保留 `ToolDisplayNames["Task"]` 与前端旧名归属判断；不注册双工具、不改历史数据库 |

## 3. 现状依据

- `luban-framework/LuBan.AIAgent/Tools/SubAgent/TaskToolGroup.cs:44`：`ToolName = "Task"`；`:81` 的 `[Description]` 为中文描述但无工具别名。
- `luban-framework/LuBan.AIAgent/Tools/SubAgent/TaskToolPlugin.cs:48,77`：组描述与 `AIFunctionFactoryHelper.Create(..., name: TaskToolGroup.ToolName)`。
- `luban-framework/LuBan.AIAgent/Configuration/DeferredToolOptions.cs:39-62`：`CoreTools` 18 个常驻工具，不含子代理工具。
- `luban-agent/LubanAgentCore/Agents/ToolPresets.cs:59-68`：`MinimalExcluded` / `OfficeExcluded` 含 `"task"`，在 `BuildToolGroups` 阶段先于 `CoreTools` 裁剪。
- `luban-framework/LuBan.AIAgent/Abstractions/ToolDisplayNames.cs:52,164`、`LubanAgentWebHost/web/src/pages/Chat.tsx:200`、`web/src/lib/subAgent.ts:4`：依赖工具名 `"Task"`。

## 4. 改动清单

| 文件 | 改动 |
|---|---|
| `LuBan.AIAgent/Tools/SubAgent/TaskToolGroup.cs` | `ToolName` → `"TaskSubAgent"`；`[Description]` 首句加「任务子智能体（task sub-agent）」；`GroupName` 与 `ExcludedGroups` 不变 |
| `LuBan.AIAgent/Tools/SubAgent/TaskToolPlugin.cs` | `Description` → 「任务子智能体（task sub-agent）：把独立子任务交给上下文隔离的子代理执行」 |
| `LuBan.AIAgent/Configuration/DeferredToolOptions.cs` | `CoreTools` 追加 `"TaskSubAgent"`，注释同步 |
| `LuBan.AIAgent/Abstractions/ToolDisplayNames.cs` | 增 `["TaskSubAgent"] = "任务子智能体"`、`["TaskSubAgent"] = "🤖"`；删除旧 `["Task"]` 键 |
| `LubanAgentCore/Agents/ToolPresets.cs` | `MinimalExcluded` / `OfficeExcluded` 移除 `"task"`；注释同步说明子智能体在所有预设保留 |
| `LubanAgentWebHost/web/src/pages/Chat.tsx`、`web/src/lib/subAgent.ts` | `SUBAGENT_TOOL_NAME` → `'TaskSubAgent'`；两文件共 5 处消费点（`Chat.tsx:495,515,586,3978`、`subAgent.ts:35`）统一按 `SUBAGENT_TOOL_NAME` 判断，不保留 `'Task'` 旧名兼容 |
| `LubanAgentCore/Skills/Builtin/using-superpowers/references/pi-tools.md` | `do not fabricate Task calls` → `TaskSubAgent` |
| `LuBan.AIAgent/README.md:158`、`README.en.md:160` | 工具表中 `Task` → `TaskSubAgent` 并补「任务子智能体 / task sub-agent」（中英文对同步） |
| 测试 | `ToolConcurrencyGateUnitTest.cs:42`、`ToolConcurrencyPolicyUnitTest.cs:53`（补 `TaskSubAgent` 非串行样例）；`TokenBudgetUnitTest.cs:643-664`（新增 `minimal`/`office` 保留 `task` 断言，并修正 `:663` 全排除样例：移除 `task` 后原输入只余 `task`，不再返回 `null`，须改为 `["git", "mcpmanage", "orchestration"]`）；`DeferredToolUnitTest.cs`（核心工具断言与常驻验证）；`luban-framework/LuBan.XTestProject/TaskToolUnitTest.cs`（新增 `ToolName` 与 `[Description]` 断言，该文件不在 `LuBan.FrameWork.sln` 挂接的测试工程内） |

## 5. 验证方案

1. TDD RED-GREEN：新增/修改断言描述期望行为，先在独立验证程序（直接引用 framework 源码 + 编入测试文件）看到预期失败，再实现到绿。
2. `dotnet build LuBan.AIAgent/LuBan.AIAgent.csproj`、`dotnet build LubanAgent.slnx`：0 警告 0 错误。
3. 5 种预设（`full`/`balanced`/`coding`/`office`/`minimal`）实测：`TaskSubAgent` 均在首轮常驻工具中、`[Description]` 含中英别名。
4. 全量 `dotnet test LubanAgent.Tests`：全绿。
5. 前端常量与工具名判断做静态核对，确认无残留 `'Task'` 旧名引用。

## 6. 风险与后续

- 首轮常驻多 1 个完整工具 schema（约 1.5K 字符），`minimal`/`office` 省 token 收益略降。
- 本轮改 framework 源码后，WebHost 生效仍需人工发包 `LuBan.AIAgent` 并升级 agent 侧版本；按约定不自行发包。
- 历史会话已落库的 `Task` 调用记录保持原样；展示层旧键与前端旧名兼容已移除，这些历史工具卡不再归入子任务面板，按通用工具卡渲染。
- 运行时技能目录（`~/.luban-agent/skills/`、工作区 `.luban-agent/skills/using-superpowers/references/pi-tools.md`）与内置技能已一并替换为 `TaskSubAgent`。
