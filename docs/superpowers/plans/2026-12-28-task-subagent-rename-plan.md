# 实施计划：任务子智能体（TaskSubAgent）更名与常驻

设计依据：`docs/superpowers/specs/2026-12-28-task-subagent-rename-design.md`。
工作区：当前工作树（不提交、不新建 worktree）；基线 `dotnet test LubanAgent.Tests` 1875 通过 / 1 跳过，`dotnet build LuBan.AIAgent` 0 警告 0 错误。

### 任务 1（RED）：写期望行为测试，确认失败
- 文件路径：`C:/Users/yswen/AppData/Local/Temp/luban-dtoverify/Program.cs`（临时独立验证程序，引用 framework 源码）；`C:/Users/yswen/AppData/Local/Temp/luban-presetcheck/Program.cs`（预设断言，引用 LubanAgentCore）
- 要做的：追加断言：① `TaskToolGroup.ToolName == "TaskSubAgent"`；② `[Description]` 含「任务子智能体」与「task sub-agent」；③ `new DeferredToolOptions().CoreTools` 含 `"TaskSubAgent"`；④ `ToolDisplayNames` 中文映射返回「任务子智能体」且图标为 `🤖`，旧键 `"Task"` 无专用映射；⑤ `ToolPresets.Resolve("minimal")` / `Resolve("office")` 保留 `"task"`。
- 验证：`dotnet run` 应输出 `FAIL`，且失败原因均为「尚未实现」而非编译/测试写错。

### 任务 2（GREEN）：framework 工具名、描述、常驻与展示名
- 文件路径：
  - `luban-framework/LuBan.AIAgent/Tools/SubAgent/TaskToolGroup.cs:44,81`
  - `luban-framework/LuBan.AIAgent/Tools/SubAgent/TaskToolPlugin.cs:48`
  - `luban-framework/LuBan.AIAgent/Configuration/DeferredToolOptions.cs:36-62`
  - `luban-framework/LuBan.AIAgent/Abstractions/ToolDisplayNames.cs:52,164`
- 要做的：`ToolName` 改 `"TaskSubAgent"`；`TaskToolGroup` 的 `[Description]` 与 `TaskToolPlugin.Description` 首句加「任务子智能体（task sub-agent）」；`CoreTools` 末尾追加 `"TaskSubAgent"` 并更新注释；`ToolDisplayNames` 增 `["TaskSubAgent"] = "任务子智能体"`、`["TaskSubAgent"] = "🤖"`，删除 `["Task"]` 两处旧键。
- 验证：`dotnet build LuBan.AIAgent/LuBan.AIAgent.csproj --no-restore` 0 警告 0 错误；任务 1 的 ①②③④ 断言 PASS，⑤（预设）尚未 PASS。

### 任务 3（GREEN）：所有预设保留 task 组并常驻
- 文件路径：`luban-agent/LubanAgentCore/Agents/ToolPresets.cs:41-68`
- 要做的：`MinimalExcluded` 与 `OfficeExcluded` 移除 `"task"`；更新注释说明子智能体工具组在所有预设保留。
- 验证：独立预设核对程序（`C:/Users/yswen/AppData/Local/Temp/luban-presetcheck`）跑 `full`/`balanced`/`coding`/`office`/`minimal` 五种预设，首轮常驻工具均含 `TaskSubAgent`；`ToolPresets.Resolve("minimal", ...)` 与 `Resolve("office", ...)` 结果含 `"task"`。

### 任务 4（联动）：前端、内置技能、文档与回归测试
- 文件路径：
  - `luban-agent/LubanAgentWebHost/web/src/pages/Chat.tsx:199-200,495,515,586,3978`
  - `luban-agent/LubanAgentWebHost/web/src/lib/subAgent.ts:4,35`
  - `luban-agent/LubanAgentCore/Skills/Builtin/using-superpowers/references/pi-tools.md:12`
  - `luban-framework/LuBan.AIAgent/README.md:158`、`README.en.md:160`
  - `luban-agent/LubanAgent.Tests/ToolConcurrencyGateUnitTest.cs:42`、`LubanAgent.Tests/TokenBudgetUnitTest.cs`（`minimal`/`office` 预设断言）、`LubanAgent.Tests/DeferredToolUnitTest.cs`（核心工具断言）
  - `luban-framework/LuBan.XTestProject/TaskToolUnitTest.cs`（新增 `ToolName` 与 `[Description]` 断言）
  - `luban-agent/LubanAgent.Tests/TokenBudgetUnitTest.cs:663`（全排除样例改 `["git", "mcpmanage", "orchestration"]`）
- 要做的：前端 `SUBAGENT_TOOL_NAME = 'TaskSubAgent'`，5 处消费点统一按 `SUBAGENT_TOOL_NAME` 判断，不保留 `'Task'` 旧名兼容；内置技能、运行时技能与 README 中英文对同步更名；更新并发测试断言、修正 `TokenBudgetUnitTest.cs:663` 并新增「所有预设常驻 TaskSubAgent」测试。
- 验证：测试文件编入独立验证程序并反射执行全部 `[TestMethod]` 通过；前端静态核对无遗漏 `'Task'` 常量引用。

### 任务 5（收尾验证）：构建、全量测试与 diff 核对
- 文件路径：无（验证步骤）
- 要做的：两仓 `git diff --check`；统一 CRLF；`dotnet build Luban.AIAgent/LuBan.AIAgent.csproj`、`dotnet build LubanAgent.slnx --no-restore`；`dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --no-build`；5 预设实测。
- 验证：构建 0 警告 0 错误，全量测试全绿，5 预设首轮均含 `TaskSubAgent`，`git diff --check` 无告警。
