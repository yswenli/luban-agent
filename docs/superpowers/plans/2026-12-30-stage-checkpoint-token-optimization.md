# 长任务阶段收敛与上下文归档 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在长工具循环中早期注入非中断式阶段收敛提醒，并通过系统提示词明确阶段闭环与条件压缩，降低无效累计输入。

**Architecture:** 复用 `TurnMetricsChatClient` 请求前注入点和 `TurnMetrics` 计量；新增独立配置与审计字段，不新增数据库、API 或前端协议。

**Tech Stack:** .NET 10、C#、xUnit/MSTest（仓库现有测试框架）、System.Text.Json、JSON 配置校验。

**Spec:** `docs/superpowers/specs/2026-12-30-stage-checkpoint-token-optimization-design.md`

## Global Constraints

- 不修改数据库结构、SSE 协议、前端组件和会话历史回放。
- 不改变现有 token/请求数熔断、自动续跑、Grep/Read 去重和工具结果落盘行为。
- 新配置键缺失时必须使用代码默认值，旧 `agent.config` 无需迁移。
- 阶段提醒只追加到本次请求消息副本，不持久化。
- 配置校验必须同步 `AgentConfigJson` 的数值范围表和布尔键表。
- 当前工作树存在其他在途改动，只修改本计划列出的文件，不执行 Git commit。

## Review Focus

- `RunSoftBudgetEnabled=false` 时阶段提醒仍应按独立开关生效。
- 自动续跑调用 `TurnMetrics.Reset()` 后，阶段提醒状态必须按 `Generation` 重置。
- 阶段提醒冷却和最大次数必须防止每请求重复注入。
- 提醒追加不能污染持久化历史，也不能触发熔断。
- 审计字段在 `RunMetrics` 与内层 `TurnMetrics` 并存时应读取轮次级计数。
- 新配置键必须通过 WebHost 保存校验和配置绑定。

---

### Task 1: 配置、计量与校验骨架

**Files:**
- Modify: `LubanAgentCore/Configuration/TokenBudgetOptions.cs`
- Modify: `LubanAgentCore/Infrastructure/TurnMetrics.cs`
- Modify: `LubanAgentWebHost/Services/AgentConfigJson.cs`
- Test: `LubanAgent.Tests/AgentConfigJsonUnitTest.cs`

**Interfaces:**
- Produces: `TokenBudgetOptions.StageCheckpointEnabled`、`StageCheckpointToolCalls`、`StageCheckpointRepeatToolCalls`、`StageCheckpointMaxReminders`。
- Produces: `TurnMetrics.StageCheckpointReminders` 与 `TurnMetrics.RecordStageCheckpoint()`。
- Produces: `AgentConfigJson.Validate` 接受/拒绝新键。

- [x] **Step 1: 补充配置校验测试**

在 `AgentConfigJsonUnitTest.cs` 增加合法值、非法阈值、非法布尔值测试。

- [x] **Step 2: 运行测试确认失败**

运行：`dotnet test .\LubanAgent.Tests\LubanAgent.Tests.csproj --filter "FullyQualifiedName~AgentConfigJsonUnitTest"`

预期：新键尚未进入校验表，非法值可能被忽略，测试失败。

- [x] **Step 3: 实现配置项、计量字段和校验表**

按 spec 第 4.1、4.2、4.5 节修改。

- [x] **Step 4: 运行配置测试通过**

运行同一过滤命令，预期全部通过。

### Task 2: 请求前阶段提醒与审计

**Files:**
- Modify: `LubanAgentCore/Infrastructure/TurnMetricsChatClient.cs`
- Modify: `LubanAgentCore/Infrastructure/LlmCallAuditChatClient.cs`
- Test: `LubanAgent.Tests/TokenBudgetUnitTest.cs`

**Interfaces:**
- Consumes: Task 1 的配置与 `TurnMetrics.StageCheckpointReminders`。
- Produces: 请求消息末尾可能追加 `[阶段收敛提醒]`；审计 JSON 包含 `stageReminders`。

- [x] **Step 1: 编写阶段提醒单元测试**

覆盖：阈值触发、冷却、最大次数、关闭开关、Reset 后重新计数、与软预算提醒合并、不熔断。

- [x] **Step 2: 运行测试确认失败**

运行：`dotnet test .\LubanAgent.Tests\LubanAgent.Tests.csproj --filter "FullyQualifiedName~TokenBudgetUnitTest"`

预期：新测试因缺少功能失败。

- [x] **Step 3: 实现提醒状态机和合并注入**

按 spec 第 4.3 节实现；使用 `TurnMetrics.Generation` 检测重置，阶段提醒与软预算提醒独立构造后合并为一条 user 消息。

- [x] **Step 4: 增加审计字段**

在 `LlmCallAuditChatClient` 的主审计行和回合审计行写入 `stageReminders`，优先读取 `TokenBudgetScope.RunMetrics`。

- [x] **Step 5: 运行 TokenBudget 测试通过**

运行同一过滤命令，预期全部通过。

### Task 3: 系统提示词工作流

**Files:**
- Modify: `LubanAgentCore/Agents/NormalAgentProfile.cs`

- [x] **Step 1: 在“上下文与输出约束”中增加阶段拆分与归档要求**

按 spec 第 4.4 节加入阶段结论、Todo 更新、条件式 `CompactContext`、避免重复探索。

- [x] **Step 2: 构建 Core 项目**

运行：`dotnet build .\LubanAgentCore\LubanAgentCore.csproj -c Debug`

预期：构建通过。

### Task 4: 全量验证与文档复核

**Files:**
- Verify: 本计划与 spec 列出的全部文件。

- [x] **Step 1: 运行定向测试**

运行 TokenBudget 与 AgentConfigJson 过滤测试。

- [x] **Step 2: 构建 WebHost**

运行：`dotnet build .\LubanAgentWebHost\LubanAgentWebHost.csproj -c Debug`

- [x] **Step 3: 检查 diff 范围**

运行：`git diff --check` 与 `git status --short`，确认没有格式化无关文件、没有提交、没有触碰其他在途功能。

- [x] **Step 4: 回填验证结果**

在最终回复中列出实际命令、通过数、构建结果和未覆盖的人工验证项。

## 实施记录

- 已完成生产代码、配置校验、审计字段、系统提示词和单元测试。
- `TokenBudgetUnitTest` 定向运行 73 个测试全部通过；`AgentConfigJsonUnitTest` 定向运行 24 个测试全部通过。
- `LubanAgentCore` 构建通过；`LubanAgentWebHost` 使用独立输出目录构建通过，0 错误，仅有既存 `ToolSecurityReviewer.cs` CS8604 警告。
- 原始 `LubanAgent.Tests.csproj` 与 `LubanAgentWebHost.csproj` 存在 `net10.0` / `net10.0-windows` TFM 引用不兼容；本次使用临时定向测试工程验证，验证后已删除临时工程。
- 未提交 Git commit；工作树中其他在途改动未纳入本功能交付说明。
