# 定时任务（入口 · 两类触发 · 对话创建 · 每次新建会话 · 无人值守执行）实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**工作目录：** 所有路径相对产品仓库 `luban-agent/`（构建/测试/提交都在该目录下执行；`web/` 指 `LubanAgentWebHost/web/`）。

**Goal:** 在左侧栏「知识库」上方新增「定时任务」入口，进入与「智能体」同构的三栏页（项目栏｜任务列表栏｜右栏详情与执行情况）；支持「到指定时间跑一次」与 cron 两类触发、对话创建、每次任务新建或复用会话、无人值守执行（工具全放行、超时、离线补跑）。

**Architecture:** 新增 `ai_schedule_task` / `ai_schedule_run` 两张表与会话列 `ai_session.ScheduleTaskId`（空串哨兵，非空即对普通会话列表隐藏）；一轮执行走既有轮次中心 `AgentRunHub.StartAsync`（不自建 scope 直连 `IAgentHost`），调度循环是宿主单例 `ScheduleRunner` 的后台 `PeriodicTimer`；时间计算与解析是核心纯函数（`Cronos` 0.13.0）；对话创建是无状态单轮 `/schedule/parse`，落库仍走 `/schedule/save`；前端三栏照 `pages/Agents.tsx` 同构，两条接缝复用 `SideResizer` 与独立的 `lib/schedulePanel.ts`。

**Tech Stack:** .NET 10、SqlSugarCore 5.1.4.222、SAEA.MVC、SolidJS + Vite、MSTest（`LubanAgent.Tests`）、`node --experimental-strip-types --test`（前端纯函数单测）。

**Spec:** `docs/superpowers/specs/2026-12-28-scheduled-task-design.md`（实现前先读一遍；视觉稿 `docs/superpowers/specs/2026-12-28-scheduled-task-ui-mockup.html` v3）

## Global Constraints

- 目标框架 net10.0；**只新增一个 NuGet 依赖 `Cronos 0.13.0`**（加在 `LubanAgentCore.csproj`，本机 NuGet 缓存已存在该版本，见 `D:\DevCache\nuget\packages\cronos\0.13.0`）；**不改 `luban-framework` 源码、不升既有包版本**；不新增 npm 依赖。
- 时间口径**统一服务器本地时间**（`DateTime.Now` / `TimeZoneInfo.Local`），不存 UTC、不设时区列；纯函数一律把 `DateTime now` 与 `TimeZoneInfo tz` 作入参，单测不依赖机器时区。
- `ScheduleTaskId` **空串哨兵**：写 `taskId ?? string.Empty`、清空写 `""`、读取/过滤统一 `string.IsNullOrEmpty(...)`；全链路不出现 `== null` 判定（对齐 `SessionRepository.SetAgentIdAsync` 的既有口径）。
- 会话过滤用可选参数 `includeScheduled = true`，**只改展示/搜索/最近会话调用点**；`ISessionWorkspaceQuery` 接口**不动**；`WebWorkspaceCacheService`、清空守卫、`Previews`、`GetAsync`、用量查询保持全量。
- 执行器只走 `runtime.Runs.StartAsync` 公开 API；**不得**在 body 的 `finally` 里无条件写 run 终态（body 会被自动续跑重复调用）；轮次 Token 取 `handle.RunMetrics.TotalTokens`（产品类 `LubanAgentCore/Infrastructure/TurnMetrics.cs`），`MeasuredRequests > 0` 才写。
- 执行请求必须显式给 `AskUserHandlerAsync`（返回 `Unavailable`）、`PermissionMode = BypassPermissions`、`EnableTools = true`。
- 测试框架 MSTest；**测试不得触发 `LuBanOrm` 静态初始化**（仓储用接口假件、逻辑抽纯函数），跑法：`dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~<类名>"`。
- 代码注释用中文；**注释不写设计文档编号**（不出现「见 spec §5.4」「按设计 v0.x」）；跨文件引用写「文件名 + 主题」。
- 新增 `FailJson` 中文文案**必须先登记** `LubanAgentWebHost/I18n/tools/err-messages.mjs` 的 `ERR_MESSAGES`；新增界面文案同步 `LubanAgentWebHost/I18n/locales/` 的 **14 个**语言包；提交前 `npm run i18n:check`。
- 后端 `AgentApiJson` 置 `WhenWritingNull`（null 属性整个省略）→ 前端 TS DTO 可空字段一律可选（`cron?: string`）。
- 提交信息中文 + conventional 前缀（`feat:` / `fix:` / `test:` / `refactor:`）。

## Review Focus

1. **一次性任务不会无限重试**：`Once` 只要触发过（成功/失败/超时/取消/跳过）即落 `Completed = true, Enabled = false, NextRunAt = null`；失败不自动重试，只能编辑改期重排。（Task 4 + Task 8 + Task 9）
2. **body 被自动续跑多次时终态只写一次**：熔断走取消但随后续跑，判据 `catch OCE && handle.CanAutoContinue(budgetOptions)`；会续跑时只累加 summary/errors/tokens 并 `throw;`，不写终态、不移除 `_activeTasks`。（Task 8）
3. **会话过滤不误伤内部查询**：`includeScheduled: false` 只在列表/搜索/最近会话调用点传；`WebWorkspaceCacheService` 的附件引用扫描保持全量，否则会误删仍在用的附件。（Task 10）
4. **列表响应形状不被改坏**：`WebSessionService.ListAsync` 与 `ListByWorkspaceAsync` 改走仓储后必须 `.Select(ToSessionInfo)` 投影，否则 `HttpSessionManager` 反序列化为 `List<SessionInfo>` 时静默丢字段。（Task 10）
5. **旧库升级**：新表/新列缺失不能启动失败、不能 `no such column`；旧会话 `ScheduleTaskId` 为 NULL 时 `IsNullOrEmpty` 判空 → 照常出现在普通列表。（Task 1 + Task 15 用旧库冒烟）
6. **三栏拖放互不串扰**：两条接缝各自 `target`（项目栏接缝不传 target 用默认），localStorage 键独立（`luban.web.sideWidth` / `luban.web.schedulePanelWidth`）；窄屏 ≤760px 退化为单栏且无接缝无收起钮。（Task 13 + Task 15 手工验证）

---

## File Structure

**后端（LubanAgentCore）**

| 文件 | 责任 |
|---|---|
| `Entities/DbScheduleTask.cs` | `DbScheduleTask` + `DbScheduleRun` 实体；`DbSession` 加 `ScheduleTaskId` |
| `Repositories/ScheduleTaskRepository.cs` | 任务仓储（`GetAsync` / `ListByUserAsync` / `ListDueAsync` / `UpdateAsync`） |
| `Repositories/ScheduleRunRepository.cs` | 执行记录仓储（`ListByTaskAsync` / `GetLatestWithSessionAsync` / `HasRunningAsync` / `SoftDeleteByTaskAsync`） |
| `Repositories/SessionRepository.cs` | **改**：`SetScheduleTaskIdAsync` / `ClearScheduleTaskIdByTaskAsync`；三处查询加 `includeScheduled` |
| `Infrastructure/DatabaseInitializer.cs` | **改**：`EnsureScheduleTables()` + `EnsureSessionColumns()` 补列 |
| `Services/Schedules/ScheduleClock.cs` | 纯静态时间函数（`NextCron` / `IsValidCron` / `NextFor` / `KindOf` / `IsDue` / `AfterRun`） |
| `Services/Schedules/ScheduleParser.cs` | 模型输出 JSON → 草稿（解析 / 合并 / 裁剪 / 告警，不抛异常） |
| `Services/Schedules/SchedulePrompt.cs` | 对话创建系统提示词（含可选 Agent/工作区清单与当前服务器时间） |
| `Services/Schedules/SchedulePlanner.cs` | 纯静态到期计划 `Plan(due, active, now, interval)` |
| `Services/Schedules/ScheduleService.cs` | 校验 / 保存 / 启停 / 删除 / 查询 / 到期读写（scoped） |
| `Entities/DbAuxUsage.cs`、`Auxiliary/AuxiliaryOptions.cs` | **改**：`AuxUsagePurposes.ScheduleParse` + `GetDefaultTask` 分支 + `known` 数组 |
| `Hosting/AgentHostBuilder.cs` | **改**：仓储 `AddSingleton` 2 个 + `ScheduleService` 注册 |
| `LubanAgentCore.csproj` | **改**：`Cronos 0.13.0` |

**后端（LubanAgentWebHost）**

| 文件 | 责任 |
|---|---|
| `Models/ScheduleModels.cs` | 请求/响应 DTO + `ScheduleDraft` |
| `Controllers/ScheduleController.cs` | `/schedule/*` 只透传 |
| `Services/WebScheduleService.cs` | HTTP 编排（`RunGuardedAsync` + 错误码映射 + `CreateRequestScope`） |
| `Services/WebScheduleDraftModel.cs` | `IScheduleDraftModel` 实现，走 `IAuxChatInvoker`（照 `WebAgentDraftModel`） |
| `Services/ScheduleExecutor.cs` | 一轮执行（会话准备 → `Runs.StartAsync` → 终态） |
| `Services/ScheduleRunner.cs` | 后台 `PeriodicTimer` 循环 + `_activeTasks` |
| `Services/WebSessionService.cs` | **改**：`ListAsync` / `ListDetailedAsync` / `ListPageAsync` / `ListByWorkspaceAsync` 传 `includeScheduled: false` |
| `Services/WebSessionSearchService.cs`、`WebSessionResolver.cs` | **改**：加 `includeScheduled: false` |
| `Program.cs` | **改**：`AddScoped<IScheduleDraftModel, WebScheduleDraftModel>()`、`ScheduleRunner` 启停接线 |
| `I18n/tools/err-messages.mjs`、`I18n/locales/*.json` | **改**：错误文案 + 14 个语言包 |

**前端（`LubanAgentWebHost/web/`）**

| 文件 | 责任 |
|---|---|
| `src/lib/types.ts` | **改**：`ScheduleTaskSummary` 等 DTO |
| `src/lib/schedules.ts` | API 封装 |
| `src/lib/schedulePanel.ts` | 任务列表栏宽度/收起（1:1 照 `agentPanel.ts`） |
| `src/lib/scheduleTime.ts` | 时间/触发规则纯函数（可单测） |
| `src/lib/scheduleDraft.ts` | 对话创建纯函数（可单测） |
| `src/lib/sessionFallback.ts` | 调度会话摘要兜底（`/session/get` + `/session/workspaceId`） |
| `src/lib/router.ts`、`src/App.tsx`、`src/lib/documentTitle.ts` | **改**：`#/schedules*` 路由与标题 |
| `src/components/ProjectSidebar.tsx`、`src/components/Icons.tsx` | **改**：左栏入口 + `alarm` 图标 |
| `src/pages/Chat.tsx` | **改**：`session` memo 兜底 |
| `src/pages/Schedules.tsx` | 三栏页面壳 |
| `src/pages/schedules/TaskListItem.tsx` / `TaskDetail.tsx` / `RunHistory.tsx` / `TaskEditor.tsx` / `ScheduleDraftView.tsx` | 右栏与列表 |
| `src/styles.css` | **改**：`.schedules-*` + 窄屏规则 |
| `package.json` | **改**：`test:unit` 追加两个测试文件 |
| `src/i18n/keys.generated.ts` | **改**：`gen-keys.mjs` 生成 |

**测试（`LubanAgent.Tests/`）**

`ScheduleClockUnitTest.cs`、`ScheduleParserUnitTest.cs`、`SchedulePlannerUnitTest.cs`、`ScheduleServiceUnitTest.cs`、`ScheduleControllerUnitTest.cs`、`ScheduleExecutorUnitTest.cs`、`ScheduleDraftParseUnitTest.cs`（辅助用途与错误文案），前端 `web/src/lib/scheduleTime.test.ts`、`web/src/lib/scheduleDraft.test.ts`。

---

### Task 1: 数据层（实体 · 建表补列 · 仓储 · DI）

**Files:**
- Create: `LubanAgentCore/Entities/DbScheduleTask.cs`（含 `DbScheduleTask` 与 `DbScheduleRun`；`DbSession` 加列在 `Entities/DbSession.cs` **改**）
- Create: `LubanAgentCore/Repositories/IScheduleTaskRepository.cs`、`LubanAgentCore/Repositories/IScheduleRunRepository.cs`（接口缝，便于脱离 ORM 单测）
- Create: `LubanAgentCore/Repositories/ScheduleTaskRepository.cs`
- Create: `LubanAgentCore/Repositories/ScheduleRunRepository.cs`
- Modify: `LubanAgentCore/Repositories/SessionRepository.cs`
- Modify: `LubanAgentCore/Infrastructure/DatabaseInitializer.cs`
- Modify: `LubanAgentCore/Hosting/AgentHostBuilder.cs`
- Test: 本轮无单测（实体/仓储依赖 SqlSugar 静态初始化，按既有约定不写单测），验证靠 `dotnet build` + Task 15 旧库冒烟

**Interfaces:**
- 产出：
  - `DbScheduleTask`（表 `ai_schedule_task`，`UniqueGroupNameList = new[] { "schedule_task_id_unique" }`）：字段与长度**逐列照 spec §5.1 表**（`TaskId` / `UserId` / `Name`(64) / `AgentId` / `WorkspaceId` / `Prompt`(text) / `TriggerType`(16) / `Cron`(64,null) / `RunAt`(DateTime?) / `Enabled` / `Completed` / `NewSessionEachRun` / `OverlapPolicy`(16) / `TimeoutMinutes` / `ToolPolicy`(32) / `NextRunAt`(DateTime?) / `LastRunAt`(DateTime?) / `LastRunStatus`(16,null) / `LastRunId`(64,null)），照 `DbAgent` 的 `[SugarTable]` / `[SugarColumn]` 写法。
  - `DbScheduleRun`（表 `ai_schedule_run`，`schedule_run_id_unique`）：`RunId` / `TaskId` / `UserId` / `SessionId`(null) / `TriggerKind`(16) / `Status`(16) / `StartedAt` / `EndedAt`(null) / `DurationMs`(int?) / `TotalTokens`(int) / `Summary`(text,null) / `Error`(text,null)。
  - `IScheduleTaskRepository`（`LubanAgentCore/Repositories/IScheduleTaskRepository.cs`）与 `ScheduleTaskRepository : AgentRepository<DbScheduleTask>`：`Task<DbScheduleTask?> GetAsync(string taskId)`、`Task<List<DbScheduleTask>> ListByUserAsync(string userId)`、`Task<List<DbScheduleTask>> ListDueAsync(DateTime now)`（`Enabled && !Completed && NextRunAt != null && NextRunAt <= now`，按 `NextRunAt` 升序）、`Task<bool> UpdateAsync(DbScheduleTask task)` / 结构化 `UpdateFieldsAsync`（只写需要改的列）。
  - `IScheduleRunRepository` 与 `ScheduleRunRepository : AgentRepository<DbScheduleRun>`：`GetAsync(runId)`、`ListByTaskAsync(taskId, userId, limit = 50)`（`StartedAt` 倒序）、`GetLatestWithSessionAsync(taskId, userId)`（`StartedAt` 倒序、`SessionId != null`、`Status != "Skipped"`）、`HasRunningAsync(taskId)`、`SoftDeleteByTaskAsync(taskId, userId)`。
  - `SessionRepository` 新增（并实现 Task 6 的 `IScheduleSessionBinder`）：
    - `SetScheduleTaskIdAsync(string sessionId, string userId, string? taskId)`：`var value = taskId ?? string.Empty;` 再 `UpdateAsync(s => new DbSession { ScheduleTaskId = value }, s => s.SessionId == sessionId && s.UserId == userId && !s.IsDelete)`（**照 `SetAgentIdAsync` 写法**，清空传 `null` → 落库 `""`）；
    - `ClearScheduleTaskIdByTaskAsync(string userId, string taskId)`：`UpdateAsync(s => new DbSession { ScheduleTaskId = string.Empty }, s => s.UserId == userId && s.ScheduleTaskId == taskId && !s.IsDelete)`；
    - 三个查询加可选参数 `bool includeScheduled = true`：`GetUserSessionsAsync(string userId, bool includeScheduled = true)`、`GetUserSessionPageAsync(userId, page, pageSize, excludedWorkspaceIds, bool includeScheduled = true)`、`GetByWorkspaceAsync(workspaceId, userId, bool includeScheduled = true)`；`includeScheduled == false` 时加 `string.IsNullOrEmpty(s.ScheduleTaskId)`。
  - `DatabaseInitializer`：`Initialize()` 在 `EnsureAgentTables()` 之后调 `EnsureScheduleTables()`（`new ScheduleTaskRepository().Context.CodeFirst.InitTables<DbScheduleTask, DbScheduleRun>()`，try/catch + `Logger.Error`，照 `EnsureAgentTables`）；`EnsureSessionColumns()` 的 `EnsureColumn` 块追加 `EnsureColumn(context, table, existing, names, nameof(DbSession.ScheduleTaskId), "TEXT NULL");`。
  - `AgentHostBuilder` 仓储区加 `services.AddSingleton<ScheduleTaskRepository>();`、`services.AddSingleton<ScheduleRunRepository>();` 并绑定接口缝：
    ```csharp
    services.AddSingleton<IScheduleTaskRepository>(sp => sp.GetRequiredService<ScheduleTaskRepository>());
    services.AddSingleton<IScheduleRunRepository>(sp => sp.GetRequiredService<ScheduleRunRepository>());
    ```
    （照同区 `IManagedAgentRepository` 的绑定写法；`IScheduleSessionBinder` 绑定在 Task 6 加。）

- [ ] **Step 1: 加实体与列**

`DbScheduleTask.cs` 两份实体照 `DbAgent` 头注释风格（中文注释、`ColumnDataType = "text"` 用于 `Prompt`/`Summary`/`Error`）。`DbSession.cs` 在 `AgentId` 附近加：

```csharp
/// <summary>由定时任务创建或复用时的任务标识（空串哨兵：非空即对普通会话列表隐藏）。</summary>
[SugarColumn(ColumnDescription = "ScheduleTaskId", Length = 64, IsNullable = true)]
public string? ScheduleTaskId { get; set; }
```

- [ ] **Step 2: 仓储方法**

`ScheduleTaskRepository` 新增时 `TaskId = Guid.NewGuid().ToString("N")` 由服务层生成（仓储只落库）。`ListDueAsync` 用 `Where(t => t.Enabled && !t.Completed && t.NextRunAt != null && t.NextRunAt <= now)`（SqlSugar 表达式翻译，参照 `SessionRepository` 既有 `GetUserSessionsAsync` 的 `Where` 写法）。

`SessionRepository` 三处查询改签名时**保留默认值** `includeScheduled = true`，保证既有调用点编译不变：

```csharp
public async Task<List<DbSession>> GetUserSessionsAsync(string userId, bool includeScheduled = true)
{
    var query = Context.Queryable<DbSession>().Where(s => s.UserId == userId);
    if (!includeScheduled)
    {
        query = query.Where(s => s.ScheduleTaskId == null || s.ScheduleTaskId == "");
    }
    return await query.OrderByDescending(s => s.UpdateTime).ToListAsync();
}
```

（`includeScheduled: false` 条件不写 `string.IsNullOrEmpty` 表达式而是 `== null || == ""`：SqlSugar 对后者能稳定翻成 `IS NULL OR = ''`；若真实库上翻译不通过，回退为取全量后内存 `Where(s => string.IsNullOrEmpty(s.ScheduleTaskId))`，并在 `ScheduleServiceUnitTest` 之外由 Task 15 冒烟确认。）

- [ ] **Step 3: 建表与补列**

按上方接口段落在 `DatabaseInitializer` 两处落码（`EnsureScheduleTables` 紧跟 `EnsureAgentTables` 之后调用，`EnsureSessionColumns` 追加在既有 `EnsureColumn` 块内）。

- [ ] **Step 4: DI 注册**

`AgentHostBuilder.cs` 仓储区（`ManagedAgentRepository` / `ManagedAgentDraftRepository` 之后）加两行 `AddSingleton`。

- [ ] **Step 5: 构建**

Run: `dotnet build LubanAgent.slnx`
Expected: 成功（无新增依赖，无 NU1605）。

- [ ] **Step 6: 提交**

```bash
git add LubanAgentCore/Entities/DbScheduleTask.cs LubanAgentCore/Entities/DbSession.cs LubanAgentCore/Repositories/ScheduleTaskRepository.cs LubanAgentCore/Repositories/ScheduleRunRepository.cs LubanAgentCore/Repositories/SessionRepository.cs LubanAgentCore/Infrastructure/DatabaseInitializer.cs LubanAgentCore/Hosting/AgentHostBuilder.cs
git commit -m "feat: 增加定时任务实体、仓储与建表补列"
```

---

### Task 2: `ScheduleClock`（Cronos 引包 + 纯时间函数）

**Files:**
- Modify: `LubanAgentCore/LubanAgentCore.csproj`（`<PackageReference Include="Cronos" Version="0.13.0" />`）
- Create: `LubanAgentCore/Services/Schedules/ScheduleClock.cs`
- Test: `LubanAgent.Tests/ScheduleClockUnitTest.cs`

**Interfaces:**
- 产出：
  - `public static DateTime? NextCron(string cron, DateTime now, TimeZoneInfo tz)`（解析失败抛 `FormatException`）
  - `public static bool IsValidCron(string cron)`
  - `public static DateTime NextFor(string triggerType, string? cron, DateTime? runAt, DateTime now, TimeZoneInfo tz)`
  - `public static string KindOf(DateTime now, DateTime due, TimeSpan window)` → `"CatchUp"` / `"Scheduled"`
  - `public static bool IsDue(DbScheduleTask task, DateTime now)`
  - `public static DateTime? AfterRun(DbScheduleTask task, DateTime now, TimeZoneInfo tz)`
  - 常量：`TriggerTypes.Cron = "Cron"`、`TriggerTypes.Once = "Once"`；`RunStatus.Skipped/Success/Failed/Running`；`TriggerKinds.Scheduled/Manual/CatchUp`（集中放 `ScheduleClock.cs` 顶部或同目录 `ScheduleConstants.cs`，任务内自行择一）。

- [ ] **Step 1: 写失败测试**

```csharp
using LubanAgentCore.Entities;
using LubanAgentCore.Services.Schedules;

namespace LubanAgent.Tests;

[TestClass]
public class ScheduleClockUnitTest
{
    private static readonly TimeZoneInfo Utc8 =
        TimeZoneInfo.CreateCustomTimeZone("utc+8-test", TimeSpan.FromHours(8), "UTC+8", "UTC+8");

    [TestMethod]
    public void NextCron_每天9点_08_59得当天_09_00得次日()
    {
        var now = new DateTime(2026, 12, 28, 8, 59, 0);
        Assert.AreEqual(new DateTime(2026, 12, 28, 9, 0, 0), ScheduleClock.NextCron("0 9 * * *", now, Utc8));

        var atNine = new DateTime(2026, 12, 28, 9, 0, 0);
        Assert.AreEqual(new DateTime(2026, 12, 29, 9, 0, 0), ScheduleClock.NextCron("0 9 * * *", atNine, Utc8));
    }

    [TestMethod]
    public void NextCron_每6小时_跨日边界()
    {
        var now = new DateTime(2026, 12, 28, 20, 10, 0);
        Assert.AreEqual(new DateTime(2026, 12, 29, 0, 0, 0), ScheduleClock.NextCron("0 */6 * * *", now, Utc8));
    }

    [TestMethod]
    public void NextCron_工作日0845_周五0900得下周一()
    {
        var now = new DateTime(2026, 12, 25, 9, 0, 0);
        Assert.AreEqual(new DateTime(2026, 12, 28, 8, 45, 0), ScheduleClock.NextCron("45 8 * * 1-5", now, Utc8));
    }

    [TestMethod]
    public void NextCron_非法表达式抛FormatException_6段被拒()
    {
        Assert.ThrowsExactly<FormatException>(() => ScheduleClock.NextCron("not a cron", DateTime.Now, Utc8));
        Assert.IsFalse(ScheduleClock.IsValidCron("0 0 9 * * *"));
        Assert.ThrowsExactly<FormatException>(() => ScheduleClock.NextCron("0 0 9 * * *", DateTime.Now, Utc8));
    }

    [TestMethod]
    public void KindOf_窗口内外()
    {
        var now = new DateTime(2026, 12, 28, 10, 0, 0);
        Assert.AreEqual("Scheduled", ScheduleClock.KindOf(now, now.AddSeconds(-20), TimeSpan.FromSeconds(60)));
        Assert.AreEqual("CatchUp", ScheduleClock.KindOf(now, now.AddHours(-1), TimeSpan.FromSeconds(60)));
    }

    [TestMethod]
    public void IsDue_停用_已完成_未到期_均为false()
    {
        var now = new DateTime(2026, 12, 28, 10, 0, 0);
        static DbScheduleTask Make(DateTime? next) => new()
        {
            TriggerType = "Cron", Cron = "0 9 * * *", Enabled = true, Completed = false, NextRunAt = next,
        };

        Assert.IsTrue(ScheduleClock.IsDue(Make(now.AddMinutes(-1)), now));

        var disabled = Make(now.AddMinutes(-1)); disabled.Enabled = false;
        Assert.IsFalse(ScheduleClock.IsDue(disabled, now));

        var done = Make(now.AddMinutes(-1)); done.Completed = true;
        Assert.IsFalse(ScheduleClock.IsDue(done, now));

        Assert.IsFalse(ScheduleClock.IsDue(Make(null), now));
        Assert.IsFalse(ScheduleClock.IsDue(Make(now.AddMinutes(1)), now));

        var onceFuture = new DbScheduleTask
        {
            TriggerType = "Once", RunAt = now.AddMinutes(5), Enabled = true, Completed = false,
            NextRunAt = now.AddMinutes(-1),
        };
        Assert.IsFalse(ScheduleClock.IsDue(onceFuture, now));
    }

    [TestMethod]
    public void AfterRun_Cron得下次_Once得null()
    {
        var now = new DateTime(2026, 12, 28, 10, 0, 0);
        var cron = new DbScheduleTask { TriggerType = "Cron", Cron = "0 9 * * *" };
        Assert.AreEqual(new DateTime(2026, 12, 29, 9, 0, 0), ScheduleClock.AfterRun(cron, now, Utc8));

        var once = new DbScheduleTask { TriggerType = "Once", RunAt = now };
        Assert.IsNull(ScheduleClock.AfterRun(once, now, Utc8));
    }

    [TestMethod]
    public void NextFor_新建Cron不返回过去()
    {
        var now = new DateTime(2026, 12, 28, 10, 0, 0);
        var next = ScheduleClock.NextFor("Cron", "0 9 * * *", null, now, Utc8);
        Assert.IsTrue(next > now);
        Assert.AreEqual(new DateTime(2026, 12, 29, 9, 0, 0), next);
    }
}
```

- [ ] **Step 2: 跑测试确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~ScheduleClockUnitTest"`
Expected: 编译失败（`ScheduleClock` / `DbScheduleTask` 未存在，`Cronos` 未引）。

- [ ] **Step 3: 实现**

- `NextCron`：`CronExpression.Parse(cron.Trim(), CronFormat.Standard).GetNextOccurrence(new DateTimeOffset(DateTime.SpecifyKind(now, DateTimeKind.Unspecified), tz.GetUtcOffset(now)), tz)?.LocalDateTime`（`GetNextOccurrence` 返回的 `DateTimeOffset` 用 `TimeZoneInfo.ConvertTime` 归到 `tz` 再 `.LocalDateTime`；`Kind` 统一 `Unspecified` 落库。若 `Cronos` 解析抛 `CronFormatException`，包成 `FormatException` 抛出，保持契约单一）。`Cronos` 的 `CronFormatException` 实际继承自 `Exception`，故以 `catch (CronFormatException ex) { throw new FormatException(ex.Message, ex); }` 包裹；`TryParse` 用于 `IsValidCron`。
- `KindOf`：`(now - due) > window ? "CatchUp" : "Scheduled"`。
- `IsDue`：`task.Enabled && !task.Completed && task.NextRunAt is DateTime next && next <= now && (task.TriggerType == "Cron" || (task.RunAt is DateTime run && run <= now))`。
- `AfterRun`：`Cron` → `NextCron`；`Once` → `null`。
- `NextFor`：`Cron` → `NextCron`；`Once` → `runAt ?? throw new FormatException("缺少执行时间")`。

- [ ] **Step 4: 跑测试确认通过**

Run: 同 Step 2。Expected: PASS（7 个）。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentCore/LubanAgentCore.csproj LubanAgentCore/Services/Schedules/ScheduleClock.cs LubanAgent.Tests/ScheduleClockUnitTest.cs
git commit -m "feat: 增加定时任务时间计算与 Cronos 依赖"
```

---

### Task 3: `ScheduleParser` 与 `SchedulePrompt`

**Files:**
- Create: `LubanAgentCore/Models/ScheduleDraft.cs`（草稿数据 + 目录快照 + 解析结果，纯数据，放 `LubanAgentCore/Models/` 与 `AgentDraft.cs` 同层）
- Create: `LubanAgentCore/Services/Schedules/ScheduleParser.cs`
- Create: `LubanAgentCore/Services/Schedules/SchedulePrompt.cs`
- Test: `LubanAgent.Tests/ScheduleParserUnitTest.cs`

**Interfaces:**
- 产出：
  - `public sealed record ScheduleDraftData(string Name, string? AgentId, string? WorkspaceId, string Prompt, string? TriggerType, string? Cron, string? RunAt, bool NewSessionEachRun)`，`static ScheduleDraftData Empty`（`NewSessionEachRun = true`）。
  - `public sealed record ScheduleDraftCatalog(IReadOnlyList<string> AgentIds, IReadOnlyList<string> WorkspaceIds)`。
  - `public sealed record ScheduleDraftTurn(string Reply, ScheduleDraftData Draft, IReadOnlyList<string> Warnings)`。
  - `public static ScheduleDraftTurn ScheduleParser.Parse(string raw, ScheduleDraftData previous, ScheduleDraftCatalog catalog, DateTime now)`（**不抛异常**）；常量 `MaxNameLength = 64`、`MaxPromptLength = 8000`、`MaxHistoryCount = 10`、`MaxHistoryContentLength = 2000`。
  - `public static string SchedulePrompt.Build(IReadOnlyList<(string Id, string Name, string? Description)> agents, IReadOnlyList<(string Id, string Name)> workspaces, DateTime now)`。
  - 候选清单的 `AgentDescription` 来自 `DbAgent.Description`（`DbAgent.cs` 已有描述列，Task 6 组装时传入）。

- [ ] **Step 1: 写失败测试**

```csharp
using LubanAgentCore.Models;
using LubanAgentCore.Services.Schedules;

namespace LubanAgent.Tests;

[TestClass]
public class ScheduleParserUnitTest
{
    private static ScheduleDraftCatalog Catalog() => new(["a1", "a2"], ["w1", "w2"]);
    private static readonly DateTime Now = new(2026, 12, 28, 10, 0, 0);

    [TestMethod]
    public void Parse_带围栏与解释文字_仍解析()
    {
        const string raw = "好的：\n```json\n{\"reply\":\"已生成\",\"draft\":{\"name\":\"发布巡检\",\"prompt\":\"检查发布\",\"triggerType\":\"Cron\",\"cron\":\"0 9 * * *\"}}\n```";
        var turn = ScheduleParser.Parse(raw, ScheduleDraftData.Empty, Catalog(), Now);

        Assert.AreEqual("已生成", turn.Reply);
        Assert.AreEqual("发布巡检", turn.Draft.Name);
        Assert.AreEqual("0 9 * * *", turn.Draft.Cron);
        Assert.AreEqual(0, turn.Warnings.Count);
    }

    [TestMethod]
    public void Parse_非法JSON_保留旧草稿并告警()
    {
        var previous = ScheduleDraftData.Empty with { Name = "旧名" };
        var turn = ScheduleParser.Parse("这不是 JSON", previous, Catalog(), Now);

        Assert.AreEqual("旧名", turn.Draft.Name);
        Assert.AreEqual("这不是 JSON", turn.Reply);
        CollectionAssert.Contains(turn.Warnings.ToList(), "配置解析失败");
    }

    [TestMethod]
    public void Parse_缺字段沿用旧值()
    {
        var previous = ScheduleDraftData.Empty with { Name = "旧名", AgentId = "a1", Prompt = "旧指令" };
        var turn = ScheduleParser.Parse("{\"reply\":\"ok\",\"draft\":{\"name\":\"新名\"}}", previous, Catalog(), Now);

        Assert.AreEqual("新名", turn.Draft.Name);
        Assert.AreEqual("a1", turn.Draft.AgentId);
        Assert.AreEqual("旧指令", turn.Draft.Prompt);
    }

    [TestMethod]
    public void Parse_清单外的Agent与工作区_回退旧值并告警()
    {
        var previous = ScheduleDraftData.Empty with { AgentId = "a1", WorkspaceId = "w1" };
        const string raw = "{\"reply\":\"ok\",\"draft\":{\"agentId\":\"不存在\",\"workspaceId\":\"不存在\"}}";
        var turn = ScheduleParser.Parse(raw, previous, Catalog(), Now);

        Assert.AreEqual("a1", turn.Draft.AgentId);
        Assert.AreEqual("w1", turn.Draft.WorkspaceId);
        Assert.AreEqual(2, turn.Warnings.Count);
    }

    [TestMethod]
    public void Parse_清单外且旧值也不可用_置null并告警()
    {
        var previous = ScheduleDraftData.Empty with { AgentId = "也不在清单" };
        const string raw = "{\"reply\":\"ok\",\"draft\":{\"agentId\":\"不存在\"}}";
        var turn = ScheduleParser.Parse(raw, previous, Catalog(), Now);

        Assert.IsNull(turn.Draft.AgentId);
        Assert.AreEqual(1, turn.Warnings.Count);
    }

    [TestMethod]
    public void Parse_一次性_过去时间丢弃并告警()
    {
        const string raw = "{\"reply\":\"ok\",\"draft\":{\"triggerType\":\"Once\",\"runAt\":\"2020-01-01T09:00\"}}";
        var turn = ScheduleParser.Parse(raw, ScheduleDraftData.Empty, Catalog(), Now);

        Assert.IsNull(turn.Draft.RunAt);
        Assert.IsTrue(turn.Warnings.Count > 0);
    }

    [TestMethod]
    public void Parse_Once时cron强制null_Cron时runAt强制null()
    {
        const string raw = "{\"reply\":\"ok\",\"draft\":{\"triggerType\":\"Once\",\"cron\":\"0 9 * * *\",\"runAt\":\"2026-12-29T09:00\"}}";
        var turn = ScheduleParser.Parse(raw, ScheduleDraftData.Empty, Catalog(), Now);

        Assert.AreEqual("Once", turn.Draft.TriggerType);
        Assert.IsNull(turn.Draft.Cron);
        Assert.AreEqual("2026-12-29T09:00", turn.Draft.RunAt);
    }

    [TestMethod]
    public void Parse_超长截断并告警()
    {
        var raw = "{\"reply\":\"ok\",\"draft\":{\"prompt\":\"" + new string('a', 9000) + "\"}}";
        var turn = ScheduleParser.Parse(raw, ScheduleDraftData.Empty, Catalog(), Now);

        Assert.AreEqual(ScheduleParser.MaxPromptLength, turn.Draft.Prompt.Length);
        Assert.IsTrue(turn.Warnings.Count > 0);
    }

    [TestMethod]
    public void Prompt_含当前时间与清单()
    {
        var text = SchedulePrompt.Build([("a1", "发布巡检", "盯发布")], [("w1", "luban-agent")], Now);
        StringAssert.Contains(text, "2026-12-28 10:00");
        StringAssert.Contains(text, "发布巡检");
        StringAssert.Contains(text, "luban-agent");
    }
}
```

- [ ] **Step 2: 跑测试确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~ScheduleParserUnitTest"`
Expected: 编译失败。

- [ ] **Step 3: 实现**

- `SchedulePrompt.Build`：角色（把自然语言需求整理成一条定时任务配置，仅输出一个 JSON 对象，不要 Markdown 围栏）；输出结构 `{"reply":"…","draft":{"name":"…","agentId":"…","workspaceId":"…","prompt":"…","triggerType":"Cron|Once","cron":"5 段","runAt":"yyyy-MM-ddTHH:mm","newSessionEachRun":true}}`；附当前服务器时间 `yyyy-MM-dd HH:mm` + 星期几（`now.DayOfWeek` 中文）；附智能体清单（`id / name / description`）与工作目录清单（`id / name`），要求只能从清单里选、选不出留 `null` 并在 `reply` 说明；触发规则判定（含明确日期/今天明天后天 → `Once` 且算 `runAt`；含每小时/每天/每周X/工作日/每月X日/每 N 小时或未提 → `Cron`，给 5 段示例）；`prompt` 改写成可直接执行的完整指令、不编造未提步骤；带 `previous` 时只更新用户本轮提到的字段；`history` 按时间顺序置于本轮消息之前。
- `ScheduleParser.Parse`：按 `AgentDraftParser.ReadRootObject` 的顺序尝试（去围栏 / 原文 / 首 `{`…末 `}`）；`JsonDocument.Parse` 失败 → `Reply = raw`、`Draft = previous`、`Warnings = ["配置解析失败"]`；成功时逐字段合并并校验（`name` trim / 64 截断告警；`agentId`、`workspaceId` 不在清单 → 回退 `previous`（若 `previous` 在清单内否则 null）并告警；`prompt` trim / 空保留旧值 / 8000 截断告警；`triggerType` 仅 `Cron`/`Once` 否则保留旧值；`cron` 在 `Cron` 时 5 段校验，非法 → null + 告警，`Once` 时强制 null；`runAt` 在 `Once` 时解析 `yyyy-MM-ddTHH:mm` 或 `yyyy-MM-dd HH:mm`，非法或 `<= now` → null + 告警「执行时间无法识别或已过去，请手动选择」，`Cron` 时强制 null；`newSessionEachRun` 缺省 true；未知字段忽略）。

- [ ] **Step 4: 跑测试确认通过**

Run: 同 Step 2。Expected: PASS（8 个）。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentCore/Models/ScheduleDraft.cs LubanAgentCore/Services/Schedules/ScheduleParser.cs LubanAgentCore/Services/Schedules/SchedulePrompt.cs LubanAgent.Tests/ScheduleParserUnitTest.cs
git commit -m "feat: 增加定时任务草稿解析与对话创建提示词"
```

---

### Task 4: `SchedulePlanner`（到期扫描纯逻辑）

**Files:**
- Create: `LubanAgentCore/Services/Schedules/SchedulePlanner.cs`
- Test: `LubanAgent.Tests/SchedulePlannerUnitTest.cs`

**Interfaces:**
- 产出：
  - `public sealed record SchedulePlanItem(DbScheduleTask Task, string TriggerKind, bool Skip, DateTime? NextRunAt, bool CompleteOnce);`
  - `public static IReadOnlyList<SchedulePlanItem> SchedulePlanner.Plan(IReadOnlyList<DbScheduleTask> due, Func<string, bool> isActive, DateTime now, TimeSpan interval, TimeZoneInfo tz)`

- [ ] **Step 1: 写失败测试**

```csharp
using LubanAgentCore.Entities;
using LubanAgentCore.Services.Schedules;

namespace LubanAgent.Tests;

[TestClass]
public class SchedulePlannerUnitTest
{
    private static readonly TimeZoneInfo Utc8 =
        TimeZoneInfo.CreateCustomTimeZone("utc+8-test", TimeSpan.FromHours(8), "UTC+8", "UTC+8");

    private static DbScheduleTask Cron(string id, DateTime next) => new()
    {
        TaskId = id, TriggerType = "Cron", Cron = "0 9 * * *", Enabled = true, Completed = false, NextRunAt = next,
    };

    [TestMethod]
    public void Plan_正常到期_推进NextRunAt并按窗口判CatchUp()
    {
        var now = new DateTime(2026, 12, 28, 9, 0, 5);
        var fresh = Cron("t1", now.AddSeconds(-5));
        var stale = Cron("t2", now.AddHours(-3));

        var plan = SchedulePlanner.Plan([fresh, stale], _ => false, now, TimeSpan.FromSeconds(30), Utc8);

        Assert.AreEqual("Scheduled", plan.Single(p => p.Task.TaskId == "t1").TriggerKind);
        Assert.AreEqual(new DateTime(2026, 12, 29, 9, 0, 0), plan.Single(p => p.Task.TaskId == "t1").NextRunAt);
        Assert.AreEqual("CatchUp", plan.Single(p => p.Task.TaskId == "t2").TriggerKind);
        Assert.IsFalse(plan.Single(p => p.Task.TaskId == "t2").Skip);
    }

    [TestMethod]
    public void Plan_执行中_Cron跳过并推进_CatchUp窗口合并为一条()
    {
        var now = new DateTime(2026, 12, 28, 9, 0, 5);
        var task = Cron("t1", now.AddHours(-3));

        var plan = SchedulePlanner.Plan([task], id => id == "t1", now, TimeSpan.FromSeconds(30), Utc8);

        var item = plan.Single();
        Assert.IsTrue(item.Skip);
        Assert.AreEqual("CatchUp", item.TriggerKind);
        Assert.AreEqual(new DateTime(2026, 12, 29, 9, 0, 0), item.NextRunAt);
    }

    [TestMethod]
    public void Plan_一次性到期未执行_计划终态_执行中跳过也置终态()
    {
        var now = new DateTime(2026, 12, 28, 9, 0, 5);
        DbScheduleTask Once() => new()
        {
            TaskId = "o1", TriggerType = "Once", RunAt = now.AddMinutes(-1), Enabled = true, Completed = false,
            NextRunAt = now.AddMinutes(-1),
        };

        var run = SchedulePlanner.Plan([Once()], _ => false, now, TimeSpan.FromSeconds(30), Utc8).Single();
        Assert.IsFalse(run.Skip);
        Assert.IsTrue(run.CompleteOnce);
        Assert.IsNull(run.NextRunAt);

        var skipped = SchedulePlanner.Plan([Once()], _ => true, now, TimeSpan.FromSeconds(30), Utc8).Single();
        Assert.IsTrue(skipped.Skip);
        Assert.IsTrue(skipped.CompleteOnce);
    }
}
```

- [ ] **Step 2: 跑测试确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~SchedulePlannerUnitTest"`
Expected: 编译失败。

- [ ] **Step 3: 实现**

`Plan`：对每个 `due` 任务算 `kind = ScheduleClock.KindOf(now, task.NextRunAt!.Value, interval * 2)`；`skip = isActive(task.TaskId)`；`next = task.TriggerType == "Cron" ? ScheduleClock.AfterRun(task, now, tz) : null`；`completeOnce = task.TriggerType == "Once"`；`Skip` 时也产出推进值（`Cron` 推进、`Once` 置终态）——这样调用方统一写 `NextRunAt/Completed/Enabled` 再决定是否启动执行。

- [ ] **Step 4: 跑测试确认通过**

Run: 同 Step 2。Expected: PASS（3 个）。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentCore/Services/Schedules/SchedulePlanner.cs LubanAgent.Tests/SchedulePlannerUnitTest.cs
git commit -m "feat: 增加定时任务到期计划纯函数"
```

---

### Task 5: 辅助模型用途 `schedule_parse`

**Files:**
- Modify: `LubanAgentCore/Entities/DbAuxUsage.cs`（`AuxUsagePurposes.ScheduleParse = "schedule_parse"`）
- Modify: `LubanAgentCore/Auxiliary/AuxiliaryOptions.cs`（`GetDefaultTask` 分支 + `known` 数组）
- Test: `LubanAgent.Tests/ScheduleDraftParseUnitTest.cs`

**Interfaces:**
- 产出：`AuxUsagePurposes.ScheduleParse` 常量；`GetDefaultTask("schedule_parse")` → `Backend = Llm`、`TimeoutSeconds = 90`。

- [ ] **Step 1: 写失败测试**

```csharp
using Microsoft.Extensions.Configuration;
using LubanAgentCore.Auxiliary;
using LubanAgentCore.Entities;

namespace LubanAgent.Tests;

[TestClass]
public class ScheduleDraftParseUnitTest
{
    [TestMethod]
    public void AuxUsagePurposes_ScheduleParse_默认任务已配置()
    {
        var task = AuxiliaryOptions.GetDefaultTask(AuxUsagePurposes.ScheduleParse);
        Assert.AreEqual(AuxBackendKind.Llm, task.Backend);
        Assert.AreEqual(90, task.TimeoutSeconds);
    }

    [TestMethod]
    public void AuxiliaryOptionsLoader_Load_补出ScheduleParse任务()
    {
        var options = AuxiliaryOptionsLoader.Load(new ConfigurationBuilder().Build());
        Assert.IsTrue(options.Tasks.ContainsKey(AuxUsagePurposes.ScheduleParse));
        Assert.AreEqual(90, options.Tasks[AuxUsagePurposes.ScheduleParse].TimeoutSeconds);
    }
}
```

> 注：`ApplyDefaults` 与 `GetOrCreate` 是 `private static`，测试走公开入口 `AuxiliaryOptionsLoader.Load(IConfiguration)` 断言「`Tasks` 里出现 `schedule_parse` 且超时 90」——这正是 `known` 数组漏加时会失败的断言；**不要为测试放宽可见性**。

- [ ] **Step 2: 跑测试确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~ScheduleDraftParseUnitTest"`
Expected: 编译失败（常量不存在）。

- [ ] **Step 3: 实现**

`DbAuxUsage.cs` 在 `IterationTestCases` 之后加常量；`AuxiliaryOptions.cs` 的 `GetDefaultTask` switch 加 `case AuxUsagePurposes.ScheduleParse: task.Backend = AuxBackendKind.Llm; task.TimeoutSeconds = 90; break;`；`ApplyDefaults` 的 `known` 数组追加 `AuxUsagePurposes.ScheduleParse`。

- [ ] **Step 4: 跑测试确认通过**

Run: 同 Step 2。Expected: PASS。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentCore/Entities/DbAuxUsage.cs LubanAgentCore/Auxiliary/AuxiliaryOptions.cs LubanAgent.Tests/ScheduleDraftParseUnitTest.cs
git commit -m "feat: 增加定时任务解析的辅助模型用途"
```

---

### Task 6: `ScheduleService`（校验 · 保存 · 启停 · 删除 · 查询）

**Files:**
- Create: `LubanAgentCore/Services/Schedules/ScheduleService.cs`（含接口 `IScheduleService` 与查询缝接口）
- Modify: `LubanAgentCore/Hosting/AgentHostBuilder.cs`（`AddScoped<ScheduleService>`）
- Test: `LubanAgent.Tests/ScheduleServiceUnitTest.cs`

**Interfaces:**
- 接线方式（已定，与 `AgentManagementService` 的最小缝风格一致——**单测不碰 ORM**）：
  - 新增 `IScheduleTaskRepository` / `IScheduleRunRepository` 两个接口，`ScheduleTaskRepository` / `ScheduleRunRepository` 实现并在 `AgentHostBuilder` 用 `AddSingleton` 绑定（`AddSingleton<IScheduleTaskRepository>(sp => sp.GetRequiredService<ScheduleTaskRepository>())`，照 `IManagedAgentRepository` 写法）。
  - 新增最小接口 `IScheduleSessionBinder`（`LubanAgentCore/Repositories/IScheduleSessionBinder.cs`）：`Task<bool> SetScheduleTaskIdAsync(string sessionId, string userId, string? taskId)`、`Task<bool> ClearScheduleTaskIdByTaskAsync(string userId, string taskId)`；`SessionRepository` 实现它（Task 1 的方法即实现体），`AgentHostBuilder` 绑定。
  - `ScheduleService` 构造：`(IScheduleTaskRepository tasks, IScheduleRunRepository runs, IManagedAgentRepository agents, IWorkspaceManagementService workspaces, IScheduleSessionBinder sessions, Func<DateTime>? now = null)`——时钟用 `Func<DateTime>` 委托（代码库无 `TimeProvider` 先例，且 `DateTime.Now` 口径已定），默认 `() => DateTime.Now`。
  - `AgentHostBuilder` 的 `AddScoped` 区注册 `ScheduleService`（`Program.cs` 侧的 `services.AddScoped<ScheduleService>()` 亦可，按 `AgentHostBuilder` 现有 scoped 注册惯例择一）。
- 对外方法（抛出领域异常由宿主映射 HTTP 状态码；异常类放同文件，命名照 `AgentNameConflictException`）：
  - `Task<List<ScheduleTaskSummaryData>> ListAsync(string userId)`
  - `Task<ScheduleTaskDetailData> GetDetailAsync(string userId, string taskId)`（不存在/非本人 → `ScheduleNotFoundException`）
  - `Task<string> SaveAsync(string userId, ScheduleSaveCommand cmd)`（校验失败 → `ScheduleValidationException(message)`；不存在 → `ScheduleNotFoundException`）
  - `Task<ScheduleTaskSummaryData> ToggleAsync(string userId, string taskId, bool enabled)`（`Once && Completed` → `ScheduleConflictException("一次性任务已完成，请先编辑改期后再启用")`）
  - `Task DeleteAsync(string userId, string taskId)`
  - `Task<ScheduleRunPageData> ListRunsAsync(string userId, string taskId)`（统计只计 `Success`/`Failed`，`AvgDurationMs` 对 `DurationMs` 非空且有终态者取整）
  - `Task<ScheduleRunRecord> BeginRunAsync(string userId, string taskId, string triggerKind)`（插入 `Running` run + 写任务 `LastRunAt/LastRunId/LastRunStatus=null`；`Once && Completed` → `ScheduleConflictException`）
  - `Task<List<SchedulePlanItem>> PlanDueAsync(DateTime now, TimeSpan interval, Func<string, bool> isActive)`（读 `ListDueAsync` → `SchedulePlanner.Plan`）
  - `Task FinishRunAsync(string runId, string status, int durationMs, int totalTokens, string? summary, string? error, bool completeOnce)`、`Task RecordSkippedAsync(DbScheduleTask task, DateTime now, string summary)`

- [ ] **Step 1: 写失败测试**

```csharp
using LubanAgentCore.Entities;
using LubanAgentCore.Models;
using LubanAgentCore.Services;
using LubanAgentCore.Services.Management.Models;
using LubanAgentCore.Services.Schedules;

namespace LubanAgent.Tests;

[TestClass]
public class ScheduleServiceUnitTest
{
    // 假件：FakeTaskRepo / FakeRunRepo / FakeAgentRepo / FakeWorkspaces / FakeSessionBinder
    // 参考 AgentManagementServiceUnitTest 的 FakeRepo 写法（内存 List + 逐方法委托）

    private static ScheduleService Create(FakeTaskRepo tasks, FakeRunRepo? runs = null,
        FakeAgentRepo? agents = null, FakeWorkspaces? ws = null, FakeSessionBinder? sessions = null,
        DateTime? now = null) =>
        new(tasks, runs ?? new FakeRunRepo(), agents ?? new FakeAgentRepo(), ws ?? new FakeWorkspaces(),
            sessions ?? new FakeSessionBinder(), () => now ?? new DateTime(2026, 12, 28, 10, 0, 0));

    [TestMethod]
    public async Task Save_名称为空_校验失败()
    {
        var ex = await Assert.ThrowsExactlyAsync<ScheduleValidationException>(() =>
            Create(new FakeTaskRepo()).SaveAsync("u1", new ScheduleSaveCommand(null, " ", "a1", "w1", "Cron", "0 9 * * *", null, "指令", true, true, null)));
        Assert.AreEqual("名称不能为空", ex.Message);
    }

    [TestMethod]
    public async Task Save_Agent非本人_校验失败()
    {
        var agents = new FakeAgentRepo();
        agents.Rows.Add(new DbAgent { AgentId = "a1", UserId = "u2", Name = "他人" });
        var ex = await Assert.ThrowsExactlyAsync<ScheduleValidationException>(() =>
            Create(new FakeTaskRepo(), agents: agents).SaveAsync("u1",
                new ScheduleSaveCommand(null, "名", "a1", "w1", "Cron", "0 9 * * *", null, "指令", true, true, null)));
        Assert.AreEqual("关联的智能体不存在或无权访问", ex.Message);
    }

    [TestMethod]
    public async Task Save_知识库工作区_校验失败()
    {
        var ws = new FakeWorkspaces();
        ws.Rows.Add(new WorkspaceInfo { WorkspaceId = "w1", Name = "知识库", Type = WorkspaceTypes.LlmWiki });
        var ex = await Assert.ThrowsExactlyAsync<ScheduleValidationException>(() =>
            Create(new FakeTaskRepo(), ws: ws).SaveAsync("u1",
                new ScheduleSaveCommand(null, "名", "a1", "w1", "Cron", "0 9 * * *", null, "指令", true, true, null)));
        Assert.AreEqual("知识库工作区不能用于定时任务", ex.Message);
    }

    [TestMethod]
    public async Task Save_Cron非法含6段_校验失败()
    {
        var ex = await Assert.ThrowsExactlyAsync<ScheduleValidationException>(() =>
            Create(new FakeTaskRepo()).SaveAsync("u1",
                new ScheduleSaveCommand(null, "名", "a1", "w1", "Cron", "0 0 9 * * *", null, "指令", true, true, null)));
        Assert.AreEqual("cron 表达式不合法（需 5 段：分 时 日 月 周）", ex.Message);
    }

    [TestMethod]
    public async Task Save_新建Cron_算出NextRunAt()
    {
        var tasks = new FakeTaskRepo();
        var id = await Create(tasks).SaveAsync("u1",
            new ScheduleSaveCommand(null, "名", "a1", "w1", "Cron", "0 9 * * *", null, "指令", true, true, null));

        var saved = tasks.Rows.Single(t => t.TaskId == id);
        Assert.AreEqual(new DateTime(2026, 12, 29, 9, 0, 0), saved.NextRunAt);
        Assert.AreEqual("skip", saved.OverlapPolicy);
        Assert.AreEqual("BypassPermissions", saved.ToolPolicy);
        Assert.IsTrue(saved.Completed == false);
    }

    [TestMethod]
    public async Task Save_编辑一次性改期_清Completed并重排()
    {
        var tasks = new FakeTaskRepo();
        tasks.Rows.Add(new DbScheduleTask
        {
            TaskId = "t1", UserId = "u1", Name = "旧", AgentId = "a1", WorkspaceId = "w1", Prompt = "旧",
            TriggerType = "Once", RunAt = new DateTime(2026, 12, 28, 9, 0, 0), Enabled = false, Completed = true,
            NextRunAt = null, TimeoutMinutes = 30, NewSessionEachRun = true,
        });

        await Create(tasks).SaveAsync("u1", new ScheduleSaveCommand(
            "t1", "旧", "a1", "w1", "Once", null, new DateTime(2026, 12, 29, 9, 0, 0), "旧", true, true, null));

        var saved = tasks.Rows.Single(t => t.TaskId == "t1");
        Assert.IsFalse(saved.Completed);
        Assert.IsTrue(saved.Enabled);
        Assert.AreEqual(new DateTime(2026, 12, 29, 9, 0, 0), saved.NextRunAt);
    }

    [TestMethod]
    public async Task Save_已完成一次性_强制停用()
    {
        var tasks = new FakeTaskRepo();
        var runAt = new DateTime(2026, 12, 28, 9, 0, 0);
        tasks.Rows.Add(new DbScheduleTask
        {
            TaskId = "t1", UserId = "u1", Name = "旧", AgentId = "a1", WorkspaceId = "w1", Prompt = "旧",
            TriggerType = "Once", RunAt = runAt, Enabled = false, Completed = true, TimeoutMinutes = 30, NewSessionEachRun = true,
        });

        await Create(tasks).SaveAsync("u1", new ScheduleSaveCommand(
            "t1", "旧", "a1", "w1", "Once", null, runAt, "旧", true /*enabled*/, true, null));

        var saved = tasks.Rows.Single(t => t.TaskId == "t1");
        Assert.IsTrue(saved.Completed);
        Assert.IsFalse(saved.Enabled);
        Assert.IsNull(saved.NextRunAt);
    }

    [TestMethod]
    public async Task Save_任务非本人_NotFound()
    {
        var tasks = new FakeTaskRepo();
        tasks.Rows.Add(new DbScheduleTask { TaskId = "t1", UserId = "u2", Name = "x", AgentId = "a1", WorkspaceId = "w1", Prompt = "p", TriggerType = "Cron", Cron = "0 9 * * *" });

        await Assert.ThrowsExactlyAsync<ScheduleNotFoundException>(() => Create(tasks).SaveAsync("u1",
            new ScheduleSaveCommand("t1", "名", "a1", "w1", "Cron", "0 9 * * *", null, "指令", true, true, null)));
    }

    [TestMethod]
    public async Task Toggle_停用清NextRunAt_启用重算()
    {
        var tasks = new FakeTaskRepo();
        tasks.Rows.Add(new DbScheduleTask
        {
            TaskId = "t1", UserId = "u1", Name = "x", AgentId = "a1", WorkspaceId = "w1", Prompt = "p",
            TriggerType = "Cron", Cron = "0 9 * * *", Enabled = false, NextRunAt = null, TimeoutMinutes = 30,
        });
        var svc = Create(tasks);

        var enabled = await svc.ToggleAsync("u1", "t1", true);
        Assert.AreEqual(new DateTime(2026, 12, 29, 9, 0, 0), enabled.NextRunAt);
        Assert.IsTrue(enabled.Enabled);

        var disabled = await svc.ToggleAsync("u1", "t1", false);
        Assert.IsNull(disabled.NextRunAt);
        Assert.IsFalse(disabled.Enabled);
    }

    [TestMethod]
    public async Task Toggle_启用已完成一次性_冲突()
    {
        var tasks = new FakeTaskRepo();
        tasks.Rows.Add(new DbScheduleTask { TaskId = "t1", UserId = "u1", Name = "x", TriggerType = "Once", RunAt = DateTime.Now.AddHours(-1), Enabled = false, Completed = true, AgentId = "a1", WorkspaceId = "w1", Prompt = "p" });

        await Assert.ThrowsExactlyAsync<ScheduleConflictException>(() => Create(tasks).ToggleAsync("u1", "t1", true));
    }

    [TestMethod]
    public async Task Toggle_启用已过未完成一次性_NextRunAt等于RunAt()
    {
        var tasks = new FakeTaskRepo();
        var runAt = new DateTime(2026, 12, 28, 9, 0, 0);
        tasks.Rows.Add(new DbScheduleTask { TaskId = "t1", UserId = "u1", Name = "x", TriggerType = "Once", RunAt = runAt, Enabled = false, Completed = false, AgentId = "a1", WorkspaceId = "w1", Prompt = "p" });

        var res = await Create(tasks).ToggleAsync("u1", "t1", true);
        Assert.AreEqual(runAt, res.NextRunAt);
    }

    [TestMethod]
    public async Task Delete_软删任务与run_并清会话标记()
    {
        var tasks = new FakeTaskRepo();
        var runs = new FakeRunRepo();
        var sessions = new FakeSessionBinder();
        tasks.Rows.Add(new DbScheduleTask { TaskId = "t1", UserId = "u1", Name = "x", AgentId = "a1", WorkspaceId = "w1", Prompt = "p", TriggerType = "Cron", Cron = "0 9 * * *" });
        runs.Rows.Add(new DbScheduleRun { RunId = "r1", TaskId = "t1", UserId = "u1", Status = "Success" });

        await Create(tasks, runs, sessions: sessions).DeleteAsync("u1", "t1");

        Assert.IsTrue(tasks.Rows.Single(t => t.TaskId == "t1").IsDelete);
        Assert.IsTrue(runs.Rows.Single(r => r.RunId == "r1").IsDelete);
        Assert.AreEqual("t1", sessions.ClearedTaskId);
    }
}
```

- [ ] **Step 2: 跑测试确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~ScheduleServiceUnitTest"`
Expected: 编译失败。

- [ ] **Step 3: 实现**

按 spec §5.2 校验与保存规则逐条落码（名称 1–64、指令 1–8000、`agentId` 命中且 `UserId == userId` 且 `!IsDelete`、工作区命中且 `Type != LlmWiki`、`triggerType` 仅 `Cron`/`Once`、`Cron` 5 段、`Once` `runAt > now`、`timeoutMinutes` 1–1440 缺省保留原值/新建 30、`taskId` 非空校验归属；新建置 `NextRunAt`/`Completed=false`/`OverlapPolicy="skip"`/`ToolPolicy="BypassPermissions"`；编辑按 spec 的改期/改类型/已完成分支；启停按 spec；删除软删任务与 run 并 `ClearScheduleTaskIdByTaskAsync`）。列表排序「未完成优先、启用优先、下次执行升序（null 最后）、创建时间倒序」；`ScheduleTaskSummaryData` 带 `AgentName`/`WorkspaceName`（从 `agents.ListVisibleAsync(userId)` 与工作区清单映射，取不到给空串）。

领域异常放同文件或 `Services/Schedules/ScheduleExceptions.cs`：`ScheduleValidationException`（400）、`ScheduleNotFoundException`（404）、`ScheduleConflictException`（409）。

- [ ] **Step 4: 跑测试确认通过**

Run: 同 Step 2。Expected: PASS（11 个）。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentCore/Services/Schedules/ScheduleService.cs LubanAgentCore/Repositories/IScheduleSessionBinder.cs LubanAgentCore/Repositories/SessionRepository.cs LubanAgentCore/Hosting/AgentHostBuilder.cs LubanAgent.Tests/ScheduleServiceUnitTest.cs
git commit -m "feat: 增加定时任务服务（校验保存启停删除查询）"
```

---

### Task 7: 错误文案 · DTO · WebScheduleService · ScheduleController · WebScheduleDraftModel

**Files:**
- Modify: `LubanAgentWebHost/I18n/tools/err-messages.mjs`（**先做**：所有新增 `FailJson` 中文文案的 `err.schedule.*` 条目，zh-CN 与源码字面量逐字一致 + English；同文案复用既有键如「请求体不是合法的 JSON」）
- Create: `LubanAgentWebHost/Models/ScheduleModels.cs`
- Create: `LubanAgentWebHost/Controllers/ScheduleController.cs`
- Create: `LubanAgentWebHost/Services/WebScheduleService.cs`
- Create: `LubanAgentWebHost/Services/WebScheduleDraftModel.cs`
- Modify: `LubanAgentWebHost/Program.cs`（`AddScoped<IScheduleDraftModel, WebScheduleDraftModel>()`）
- Test: `LubanAgent.Tests/ScheduleControllerUnitTest.cs`

**Interfaces:**
- 产出：
  - `ScheduleController`（`[Route]` 照 `AgentController` 写法）：`GET /schedule/list`、`GET /schedule/detail`、`POST /schedule/save`、`POST /schedule/delete`、`POST /schedule/toggle`、`POST /schedule/runNow`、`GET /schedule/runs`、`POST /schedule/parse`——**全部只转发** `WebScheduleService.*Async(...)`。
  - `WebScheduleService`：仿 `WebAgentManagementService` 的静态类 `WebApi.RunGuardedAsync` 风格；`TryReadPayload<T>` → 缺参/非法 JSON 400；领域异常 → 400/404/409；`IScheduleDraftModel` 抛 `InvalidOperationException` → 503、`TimeoutException` → 504；`detail`/`runs` 非本人 404。
  - `WebScheduleDraftModel : IScheduleDraftModel`：`IAuxChatInvoker.InvokeAsync(new AuxRequest { Purpose = AuxUsagePurposes.ScheduleParse, Messages = messages, Attribution = new AuxAttribution(UserId) })`；失败映射照 `WebAgentDraftModel`（`MissingSelection/NoModelSelected/Disabled → InvalidOperationException("尚未选择模型：请先在设置里选定模型再创建定时任务")`；`MissingRouter/ModelUnavailable → InvalidOperationException("当前模型不可用：请检查供应商配置后重试")`；`Timeout → TimeoutException("定时任务解析超时，请稍后重试")`；其余 `"定时任务解析失败，请稍后重试"`）。
  - `IScheduleDraftModel` / `ScheduleDraftCompletion` 接口放 `LubanAgentCore/Services/Schedules/IScheduleDraftModel.cs`（spec §5.6 已定）。
  - `ScheduleDraft`（响应同构，camelCase）：`{ name?, agentId?, workspaceId?, prompt?, triggerType?, cron?, runAt?, newSessionEachRun }`——null 字段因 `AgentApiJson` 被省略。

- [ ] **Step 1: 先登记错误文案**

`LubanAgentWebHost/I18n/tools/err-messages.mjs` 增 `err.schedule.*`：定时任务不存在或无权访问 / 名称不能为空 / 名称不能超过 64 个字符 / 执行指令不能为空 / 执行指令不能超过 8000 个字符 / 关联的智能体不存在或无权访问 / 工作目录不存在或无权访问 / 知识库工作区不能用于定时任务 / 触发类型不合法 / cron 表达式不合法（需 5 段：分 时 日 月 周）/ 执行时间必须在将来 / 一次性任务已完成，请先编辑改期后再启用 / 一次性任务已完成，如需重跑请编辑改期 / 该任务正在执行中 / 超时时间必须在 1 到 1440 分钟之间 / 消息过长，请精简后再试（「请求体不是合法的 JSON」复用既有键）。

- [ ] **Step 2: 写失败测试（错误码与参数校验）**

```csharp
using LubanAgentWebHost.Models;
using LubanAgentWebHost.Services;

namespace LubanAgent.Tests;

[TestClass]
public class ScheduleControllerUnitTest
{
    // WebScheduleService 的静态方法依赖 WebApi 静态上下文（HttpContextBase.Current），直接单测困难；
    // 按既有先例（AgentConfigControllerUnitTest）在不需要 HTTP 上下文处测「请求解析与校验」逻辑：
    // 把可独立验证的部分抽成纯函数（如 SchedulePayload.TryParseListQuery 等）或直接测领域到状态码的映射函数。

    [TestMethod]
    public void Parse_消息过长_报错文案()
    {
        // 逐消息透传链路的校验函数：ValidateParseInput(message) 返回错误文案或 null
        var err = WebScheduleService.ValidateParseMessage(new string('a', 4001));
        Assert.AreEqual("消息过长，请精简后再试", err);
        Assert.IsNull(WebScheduleService.ValidateParseMessage("帮我建个任务"));
    }

    [TestMethod]
    public void Parse_历史截断到10条_每条截2000()
    {
        var history = Enumerable.Range(0, 15)
            .Select(i => new ScheduleChatTurn("user", "第" + i + "条")).ToList();
        var kept = WebScheduleService.TrimHistory(history);
        Assert.AreEqual(10, kept.Count);
        Assert.AreEqual("第14条", kept[^1].Content);
    }

    [TestMethod]
    public void Draft_模型未配置_抛InvalidOperation()
    {
        // WebScheduleDraftModel 的错误映射抽成 MapAuxError(AuxFailureKind) → Exception（公开静态，
        // 同 WebAgentDraftModel 的失败映射；测试只验分类 → 异常文案）
        var ex = WebScheduleDraftModel.MapAuxError(LubanAgentCore.Auxiliary.AuxFailureKind.NoModelSelected);
        Assert.IsInstanceOfType<InvalidOperationException>(ex);
        StringAssert.Contains(ex.Message, "尚未选择模型");

        var timeout = WebScheduleDraftModel.MapAuxError(LubanAgentCore.Auxiliary.AuxFailureKind.Timeout);
        Assert.IsInstanceOfType<TimeoutException>(timeout);
        StringAssert.Contains(timeout.Message, "定时任务解析超时");

        var other = WebScheduleDraftModel.MapAuxError(LubanAgentCore.Auxiliary.AuxFailureKind.MissingRouter);
        Assert.IsInstanceOfType<InvalidOperationException>(other);
        StringAssert.Contains(other.Message, "当前模型不可用");
    }
}
```

> 注：`AuxFailureKind` 枚举值以 `LubanAgentCore/Auxiliary/AuxModels.cs` 现状为准（`Disabled / MissingSelection / MissingRouter / NoModelSelected / ModelUnavailable / Timeout / …`）。`MapAuxError(AuxFailureKind)` 写成 `public static`（映射规则无内部状态，公开即可，测试直接调）；其余私有辅助不改可见性。

- [ ] **Step 3: 跑测试确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~ScheduleControllerUnitTest"`
Expected: 编译失败。

- [ ] **Step 4: 实现**

- `ScheduleController`：`GET` 走 `[HttpGet]`，`POST` 的 `payload` 参数自动解包 `{ payload }`（`WebApi.TryReadPayload<T>` 已处理）。
- `WebScheduleService`：`List` → `OkJson(new { items, serverUtcOffsetMinutes })`（`serverUtcOffsetMinutes = (int)TimeZoneInfo.Local.GetUtcOffset(DateTime.Now).TotalMinutes`）；`Detail` → `OkJson(detail)`；`Save` → `OkJson(new { taskId })`；`Delete` → `OkJson(new { deleted = true })`；`Toggle` → `OkJson(summary)`；`RunNow` → `OkJson(new { runId })`；`Runs` → `OkJson(page)`；`Parse` → 组装 `SchedulePrompt.Build(...)`（清单来自 `IManagedAgentRepository.ListVisibleAsync(userId).Where(a => a.UserId == userId)` 与 `IWorkspaceManagementService.ListAsync()` 排除 `LlmWiki`）→ `IScheduleDraftModel.CompleteAsync` → `ScheduleParser.Parse(text, previous, catalog, DateTime.Now)` → `OkJson(new { reply, draft, warnings })`。投递执行（`runNow`/调度器）的入口放 Task 8/9：本任务先留 `launch: (userId, taskId) => Task<ActionResult>` 的委托参数（默认返回 503「定时任务调度器尚未启动」，测试用假委托），`runNow` 调 `launch(WebApi.UserId, taskId)`；Task 9 接线时在 `Program.cs` 把委托指向 `ScheduleRunner.RunNowAsync`。
- `WebScheduleDraftModel`：`BuildMessages` 把 `history` 转 `ChatMessage`（`ChatMessage` 的角色/内容字段按 `AuxModels` 现状），`CompleteAsync` 返回 `new ScheduleDraftCompletion(result.Text, result.Tokens)`。
- `Program.cs`：`services.AddScoped<IScheduleDraftModel, WebScheduleDraftModel>();`（照 `:293`）。

- [ ] **Step 5: 跑测试确认通过**

Run: 同 Step 3。Expected: PASS（3 个）。

- [ ] **Step 6: 提交**

```bash
git add LubanAgentWebHost/I18n/tools/err-messages.mjs LubanAgentWebHost/Models/ScheduleModels.cs LubanAgentWebHost/Controllers/ScheduleController.cs LubanAgentWebHost/Services/WebScheduleService.cs LubanAgentWebHost/Services/WebScheduleDraftModel.cs LubanAgentCore/Services/Schedules/IScheduleDraftModel.cs LubanAgentWebHost/Program.cs LubanAgent.Tests/ScheduleControllerUnitTest.cs
git commit -m "feat: 增加定时任务接口与对话创建模型入口"
```

---

### Task 8: `ScheduleExecutor`（一轮执行）

**Files:**
- Create: `LubanAgentWebHost/Services/ScheduleExecutor.cs`
- Test: `LubanAgent.Tests/ScheduleExecutorUnitTest.cs`

**Interfaces:**
- 产出（**拆出可单测的纯策略函数**，body 内只做编排）：
  - `public sealed class ScheduleExecutor(ScheduleService schedule, ILogger? log = null)`，`Task RunAsync(AgentWebRuntime runtime, DbScheduleTask task, string runId, string triggerKind)`。
  - `public enum ScheduleAttemptAction { Continue, FinishShutdown, FinishCancelled, FinishTimeout }`
  - `public sealed record ScheduleAttemptContext(InterruptKind? InterruptionKind, bool CanAutoContinue, bool Shutdown, bool TokenCancelled, bool DeadlinePassed)`
  - `public static class ScheduleRunPolicy { public static ScheduleAttemptAction Decide(ScheduleAttemptContext ctx); }`——**入参全是值，无 IO、无句柄，直接单测**。判定顺序（对应 spec §5.4 的 ①②③④）：
    1. `Shutdown` → `FinishShutdown`（停机优先于一切）；
    2. `InterruptionKind == InterruptKind.RunLimit && CanAutoContinue` → `Continue`（熔断续跑，不写终态、`throw;` 重抛）；
    3. `TokenCancelled` → `FinishCancelled`（用户取消 / 抢占）；
    4. `DeadlinePassed` → `FinishTimeout`；
    5. 其余（`InterruptionKind == RunLimit && !CanAutoContinue` 等）→ `FinishCancelled`。
  - `public sealed record ScheduleRunOutcome(string Status, int TotalTokens, string? Summary, string? Error)`（`RunAsync` 返回值，供 `ScheduleRunner` 写日志 / 兜底）。
- body 内除此之外不直接 `new` 依赖：`IAgentHost`、`IManagedAgentRepository`、`IWorkspaceManagementService`、`ISessionManager`、`IPendingUserMessageStore`、`TokenBudgetOptions` 全从 `handle.Host.Services` / `scope` 取。

- [ ] **Step 1: 写失败测试**

先测纯策略函数（本轮必写、必绿）；再补编排层断言（用假 `IAgentHost` / 假 `ISessionManager` / 假仓储，**实现期如假件成本过高，可只保留纯策略 + Task 15 冒烟，但须在提交信息里注明**）。

```csharp
using LubanAgentCore.Services;
using LubanAgentCore.Services.Schedules;

namespace LubanAgent.Tests;

[TestClass]
public class ScheduleExecutorUnitTest
{
    [TestMethod]
    public void Decide_停机优先于续跑与超时()
    {
        Assert.AreEqual(ScheduleAttemptAction.FinishShutdown,
            ScheduleRunPolicy.Decide(new ScheduleAttemptContext(InterruptKind.RunLimit, true, true, true, true)));
    }

    [TestMethod]
    public void Decide_熔断触发且可续跑_继续()
    {
        Assert.AreEqual(ScheduleAttemptAction.Continue,
            ScheduleRunPolicy.Decide(new ScheduleAttemptContext(InterruptKind.RunLimit, true, false, true, false)));
        // 熔断但不可续跑 → 不能 Continue
        Assert.AreEqual(ScheduleAttemptAction.FinishCancelled,
            ScheduleRunPolicy.Decide(new ScheduleAttemptContext(InterruptKind.RunLimit, false, false, true, false)));
    }

    [TestMethod]
    public void Decide_用户取消优先于超时()
    {
        Assert.AreEqual(ScheduleAttemptAction.FinishCancelled,
            ScheduleRunPolicy.Decide(new ScheduleAttemptContext(null, false, false, true, true)));
    }

    [TestMethod]
    public void Decide_仅超时_判超时()
    {
        Assert.AreEqual(ScheduleAttemptAction.FinishTimeout,
            ScheduleRunPolicy.Decide(new ScheduleAttemptContext(null, false, false, false, true)));
    }

    [TestMethod]
    public void Decide_超时的错误文案按分钟数()
    {
        var task = new DbScheduleTask { TimeoutMinutes = 30 };
        Assert.AreEqual("执行超时（30 分钟）", ScheduleRunPolicy.TimeoutError(task));
    }
}
```

> 注：`InterruptKind` 定义在 `LubanAgentCore/Services/InterruptMeta.cs`（`Unknown/UserCancel/RunLimit/Failed/Preempted/HostShutdown`）。`Decide` 的入参顺序与用例一致即可，实现时如调整签名须同步用例。编排层（假 host）用例在实现期补齐：`PermissionMode == BypassPermissions`、`EnableTools == true`、`AskUserHandlerAsync != null`、`SystemPrompt` 含 Agent 角色块、`MeasuredRequests == 0` 时 `TotalTokens` 记 0、`SaveUserMessageOnSendAsync(sessionId, task.Prompt)` 被调用、续跑第二次 `Input == handle.AutoContinuePrompt ?? "继续"` 且 `TotalTokens` 为两次之和（见 spec §5.4 与 §7 第 7 条）。

- [ ] **Step 2: 跑测试确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~ScheduleExecutorUnitTest"`
Expected: 编译失败。

- [ ] **Step 3: 实现（照 spec §5.4 步骤 1–7 逐条）**

要点（**每条都来自 spec §5.4，必须照做**）：
1. `using var scope = runtime.CreateRequestScope(task.UserId); await runtime.EnsureUserReadyAsync(task.UserId);` → `scope.GetService(typeof(IAgentHost)) is not IAgentHost` → 写 `Failed` run（「LuBan Agent 未启用」）返回。
2. 校验 Agent（`IManagedAgentRepository.GetAsync` → `null`/`IsDelete`/`UserId != task.UserId` → `Failed`「关联的智能体不存在或无权访问」，**不动 `Completed`**）。
3. 校验工作区（`IWorkspaceManagementService.ListAsync()` 找到 `WorkspaceId`，`Type == LlmWiki` → `Failed`「工作目录不存在或不可用」）。
4. 确定会话：
   - `NewSessionEachRun = true`：`ISessionManager.CreateSessionAsync(task.Name, task.WorkspaceId)` → `SetAgentIdAsync`（失败 → `SoftDeleteAsync` + `Failed`）→ `SetScheduleTaskIdAsync`（失败同样回滚）→ `agent.Provider/ModelName` 均非空时 `UpdateModelAsync`。
   - `false`：`GetLatestWithSessionAsync` → `GetBySessionIdAsync` 非空 && `WorkspaceId == task.WorkspaceId` && `ScheduleTaskId == task.TaskId` → 复用（并幂等补写 `SetAgentIdAsync`）；否则新建并打标；复用会话 `runtime.Runs.IsRunning(userId, sid)` → 写 `Skipped`（「会话正在使用中，本次跳过」）返回。
5. 插入 `Running` run + 更新任务 `LastRunAt/LastRunId/LastRunStatus=null`。
6. `runtime.Runs.StartAsync(userId, sessionId, async (handle, ct) => { … })`：
   - **每次尝试重读 `handle.Token`**；`var deadline = DateTime.UtcNow + TimeSpan.FromMinutes(task.TimeoutMinutes)` 在外层闭包（跨续跑不重置）；body 内 `linked = CancellationTokenSource.CreateLinkedTokenSource(ct, runtime.ShutdownToken)`；`remaining = deadline - UtcNow`，`remaining <= TimeSpan.Zero` 直接判超时，否则 `linked.CancelAfter(remaining)`。
   - 发送即落库：`var isContinuation = handle.IsContinuation; var turnInput = isContinuation ? handle.AutoContinuePrompt ?? "继续" : task.Prompt;`；`IPendingUserMessageStore`（`handle.Host.Services.GetService(typeof(IPendingUserMessageStore))`）→ `SaveUserMessageOnSendAsync(sessionId, turnInput)`（try/catch 仅日志）；`handle.SetUserPrompt(turnInput)`；`var initialTodo = await WebAgentService.LoadTodoSnapshotAsync(handle.Host.Services, sessionId, ct); handle.SetInitialTodoSnapshot(initialTodo);`。
   - 请求：`AgentPromptComposer.Compose(null, null, null, agent.Name, agent.Definition, allowAgent: true)`；`Input = turnInput`、`SessionId = sessionId`、`EnableTools = true`、`PermissionMode = ToolPermissionMode.BypassPermissions`、`SystemPrompt = systemPrompt`、`AskUserHandlerAsync = (_, _) => Task.FromResult(UserQuestionResult.Unavailable("当前为定时任务无人值守执行，无法向用户提问；请根据已有信息自行判断并继续。"))`。
   - 事件：`await foreach (var evt in host.RunStreamingAsync(request, linked.Token).WithCancellation(linked.Token))`：`AgentEventProtocol.ToFrame(evt)` 非空 → `handle.Publish(AgentSseFrame.Create(frame.Name, frame.Payload))`；`TextDeltaEvent` 拼 `summary`（上限 1000 字后停写）；`ErrorEvent` 记 `error ??= evt.Message`；`ToolCallFailedEvent` 追加 `toolErrors`。
   - catch `OperationCanceledException`：① `runtime.ShutdownToken.IsCancellationRequested` → 停机；② `handle.Interruption?.Kind == InterruptKind.RunLimit && handle.CanAutoContinue(budgetOptions)` → **累加本次数据、不写终态、不移除 `_activeTasks`、`throw;` 原样重抛**（`budgetOptions` 从 `scope.GetService(typeof(Configuration.TokenBudgetOptions))` 取）；③ `ct.IsCancellationRequested` → 用户取消 / 抢占；④ 否则超时（`Error = $"执行超时（{task.TimeoutMinutes} 分钟）"`）。③④ 收尾：**先写 run 终态 → `handle.MarkInterrupted(kind, reason)`（超时 `InterruptKind.Failed`、停机 `HostShutdown`、用户取消 `UserCancel`）→ `runtime.Runs.Cancel(userId, sessionId, handle.RunId)` → `throw new OperationCanceledException(token)`**；**不得缓存 `handle.Token`**。
   - 普通异常 → `Error = WebApi.SafeErrorMessage(ex)`，写 `Failed` 终态，**正常 `return`**。
   - 终态：`ok = error is null && toolErrors.Count == 0`；`TotalTokens = handle.RunMetrics.MeasuredRequests > 0 ? handle.RunMetrics.TotalTokens : 0`（跨续跑累加）；写 run `Status/EndedAt/DurationMs/TotalTokens/Summary/Error` + 任务 `LastRunStatus`；`Once` → `Completed = true, Enabled = false, NextRunAt = null`（无论成功失败）。
   - **`_activeTasks` 移除只在最后一次尝试的 `finally`**（判据 = 写了终态 / `CanAutoContinue` 为 false / 异常 / 非 RunLimit 取消），且终态写入失败也要移除（try/finally 兜底）。
- 外层 `RunOneAsync` 异常包裹：任何逃逸异常 → 写 `Failed` run（`Error = SafeErrorMessage`）不终止循环。

- [ ] **Step 4: 跑测试确认通过**

Run: 同 Step 2。Expected: PASS（纯策略 5 个 + 编排层用例）。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentWebHost/Services/ScheduleExecutor.cs LubanAgent.Tests/ScheduleExecutorUnitTest.cs
git commit -m "feat: 增加定时任务执行器（无人值守轮次）"
```

---

### Task 9: `ScheduleRunner`（后台循环）与 `Program.cs` 接线

**Files:**
- Create: `LubanAgentWebHost/Services/ScheduleRunner.cs`
- Modify: `LubanAgentWebHost/Program.cs`（`runtime = AgentWebRuntime.Create(...)` 之后建 `ScheduleRunner` 并启动；`finally` 里 `application?.Stop()` 之前 `await scheduleRunner.StopAsync()`）
- Test: 无新单测（循环逻辑由 Task 4 的 `SchedulePlanner` 覆盖；接线靠构建 + 冒烟）

**Interfaces:**
- 产出：`public sealed class ScheduleRunner(AgentWebRuntime runtime, ILogger? log = null, TimeSpan? pollInterval = null)`，`void Start()`、`Task StopAsync()`、`Task<string?> RunNowAsync(string userId, string taskId)`、`bool IsActive(string taskId)`。
- 配置：`LuBanAgent:Schedule:PollSeconds`（默认 30，范围 5–600）、`LuBanAgent:Schedule:Enabled`（默认 true；关闭时 `Start()` 不启循环，`RunNowAsync` 仍可用）。

- [ ] **Step 1: 实现 `ScheduleRunner`**

- 构造：`pollInterval ?? TimeSpan.FromSeconds(Math.Clamp(PollSeconds, 5, 600))`；`ConcurrentDictionary<string, byte> _activeTasks = new()`；取消令牌用 `runtime.ShutdownToken` 链接自有 CTS。
- `Start()`：若配置关闭直接返回；启动后台循环任务：`using var timer = new PeriodicTimer(interval);` 立即扫一次（覆盖启动补跑），之后每 tick 扫一次：
  1. `now = DateTime.Now`；`var plan = await schedule.PlanDueAsync(now, interval, IsActive)`（读 `ListDueAsync` → `SchedulePlanner.Plan`）；
  2. 对每个 plan item：先原子推进 `NextRunAt`（`Cron` → 计划值；`Once` → 保持旧值并置 `Completed/Enabled` 由终态写入）与 `LastRunAt/LastRunId`（插入 run 时写）；`Skip` → 写一条 `Skipped` run（`Summary`＝「会话正在使用中，本次跳过」；`Once` 同时置 `Completed = true, Enabled = false, NextRunAt = null`、`Summary = "上一次执行尚未结束，本次已跳过"`）；否则 `TryAdd(taskId)` 成功后启动执行（`Task.Run`，不等待）；
  3. 单任务异常包裹：写 `Failed` run（`Error = SafeErrorMessage`），不让异常终止循环。
- `RunNowAsync`：`pending` 任务校验（`Once && Completed` → 409 语义由 `BeginRunAsync` 抛 `ScheduleConflictException`）；`TryAdd` 失败 → 409「该任务正在执行中」；插入 `TriggerKind = Manual` 的 run，后台启动执行，立即返回 `runId`。
- `StopAsync()`：取消循环并等正在执行的轮次收尾（最多等 `MaxTimeoutMinutes`），不抛异常。
- 执行体统一：`try { await executor.RunAsync(runtime, task, runId, kind); } catch (Exception ex) { await schedule.FinishRunAsync(runId, "Failed", ..., ex.Message); } finally { _activeTasks.TryRemove(taskId, out _); }`。

- [ ] **Step 2: 接线 `Program.cs`**

`runtime = AgentWebRuntime.Create(host, settings);` 之后：

```csharp
scheduleRunner = new ScheduleRunner(runtime);
scheduleRunner.Start();
```

`finally` 里、`application?.Stop()` 之前：

```csharp
if (scheduleRunner is not null)
{
    try { await scheduleRunner.StopAsync().ConfigureAwait(false); }
    catch (Exception ex) { Console.Error.WriteLine($"[LubanAgent] 停止定时任务失败：{ex.Message}"); }
}
```

（`scheduleRunner` 声明在 `try` 之外、`AgentWebRuntime? runtime` 同级；`WebScheduleService.RunNowAsync` 经 `AgentWebRuntime.Current` 上的 runner 引用或 `WebApi.Runtime` 上挂 `ScheduleRunner` 单例获取——按最小耦合：`AgentWebRuntime` 加 `public ScheduleRunner? Schedules { get; set; }`，`Program.cs` 赋值。）

- [ ] **Step 3: 构建**

Run: `dotnet build LubanAgent.slnx`
Expected: 成功。

- [ ] **Step 4: 提交**

```bash
git add LubanAgentWebHost/Services/ScheduleRunner.cs LubanAgentWebHost/Program.cs LubanAgentWebHost/Hosting/AgentWebRuntime.cs
git commit -m "feat: 增加定时任务调度循环并接入宿主启停"
```

---

### Task 10: 会话列表过滤（`includeScheduled: false` 调用点）

**Files:**
- Modify: `LubanAgentWebHost/Services/WebSessionService.cs`、`WebSessionSearchService.cs`、`WebSessionResolver.cs`
- 不改：`ISessionWorkspaceQuery` 接口、`WebWorkspaceCacheService.cs`、`WebSessionService.PreviewsAsync/GetAsync/GetUsageSessionsAsync`、清空守卫、`ChatSessionService`

- [ ] **Step 1: 逐点改调用点**

| 调用点 | 改法 |
|---|---|
| `WebSessionService.ListAsync` | 改走 `SessionRepository.GetUserSessionsAsync(WebApi.UserId, includeScheduled: false)` 后 **`.Select(ToSessionInfo).ToList()` 投影**（保持 `SessionInfo` 形状） |
| `WebSessionService.ListDetailedAsync` | 已有 `SessionRepository` 调用加 `includeScheduled: false` |
| `WebSessionService.ListPageAsync` | `GetUserSessionPageAsync(..., wikipediaIds, includeScheduled: false)` |
| `WebSessionService.ListByWorkspaceAsync` | 改直调 `SessionRepository.GetByWorkspaceAsync(workspaceId.Trim(), WebApi.UserId, includeScheduled: false)` 再 `.Select(ToSessionInfo).ToList()` |
| `WebSessionSearchService.SearchAsync` | `GetUserSessionsAsync(..., includeScheduled: false)` |
| `WebSessionResolver`（`:124`、`:137` 兜底） | 改 `SessionRepository.GetUserSessionsAsync(userId, includeScheduled: false).OrderByDescending(s => s.UpdateTime ?? s.CreateTime)` |

- [ ] **Step 2: 核对响应形状**

检查 `WebSessionService.ToSessionInfo` 为 `private static` 的调用可用性（同类内可调）；确认 `HttpSessionManager.cs:82` 反序列化 `List<SessionInfo>` 字段齐全（`Title/MessageCount/TotalTokens/CreatedAt/UpdatedAt/WorkspaceId/AgentId/ScheduleTaskId` 等既有字段逐项对齐）。

- [ ] **Step 3: 构建**

Run: `dotnet build LubanAgent.slnx`
Expected: 成功（既有假件编译不受影响——接口未动）。

- [ ] **Step 4: 提交**

```bash
git add LubanAgentWebHost/Services/WebSessionService.cs LubanAgentWebHost/Services/WebSessionSearchService.cs LubanAgentWebHost/Services/WebSessionResolver.cs
git commit -m "feat: 普通会话列表隐藏定时任务会话"
```

---

### Task 11: 前端纯函数与 API 封装（含单测）

**Files:**
- Create: `web/src/lib/scheduleTime.ts`、`web/src/lib/scheduleDraft.ts`、`web/src/lib/schedulePanel.ts`（照 `agentPanel.ts`）、`web/src/lib/schedules.ts`、`web/src/lib/sessionFallback.ts`
- Modify: `web/src/lib/types.ts`（DTO）、`web/package.json`（`test:unit` 追加 `src/lib/scheduleTime.test.ts src/lib/scheduleDraft.test.ts`）
- Test: `web/src/lib/scheduleTime.test.ts`、`web/src/lib/scheduleDraft.test.ts`

**Interfaces:**
- 产出：
  - `scheduleTime.ts`：`CRON_PRESETS`、`describeCron(cron)`、`utcOffsetLabel(minutes)`、`toLocalInput(date)`、`fromLocalInput(text)`、`isFuture(iso, serverNow)`、`formatServerTime(iso)`、`runStats(items)`、`triggerSummary(task)`、`sessionModeLabel(newSessionEachRun)`、`statusLabel/statusTone`、`triggerKindLabel`、`buildTriggerPayload(...)`（校验失败返回错误键）。
  - `scheduleDraft.ts`：`DRAFT_TEMPLATE = '我想要创建一个自动化任务。\n任务内容是：\n执行时间是：'`、`applyPlusTemplate(text, caret)`、`mergeDraft(previous, serverDraft)`、`validateDraft(draft, agents, workspaces)`。
  - `schedulePanel.ts`：`SCHEDULE_PANEL_MIN_WIDTH = 240`、`SCHEDULE_PANEL_DEFAULT_WIDTH = 300`、`SCHEDULE_PANEL_MAX_RATIO = 0.45`、`SCHEDULE_PANEL_COLLAPSED_SIDE_WIDTH = 56`、`SCHEDULE_PANEL_DETAIL_MIN_WIDTH = 560`；localStorage 键 `luban.web.schedulePanelWidth` / `luban.web.schedulePanelCollapsed`；`schedulePanelWidth` / `schedulePanelDragging` / `schedulePanelCollapsed` 信号；`schedulePanelTarget: ResizeTarget`（8 字段：`width/setWidth/minWidth/maxWidth/dragging/setDragging/persist/reset`）；`syncSchedulePanelWidth`、`toggleSchedulePanelCollapsed`。
  - `schedules.ts`：`listSchedules()`、`getSchedule(taskId)`、`saveSchedule(body)`、`deleteSchedule(taskId)`、`toggleSchedule(taskId, enabled)`、`runScheduleNow(taskId)`、`listScheduleRuns(taskId)`、`parseSchedule(body)`；`get`/`post` 来自 `lib/api.ts`（`post` 自动包 `{ payload }`）。
  - `sessionFallback.ts`：`ensureSessionSummary(sessionId): Promise<SessionSummary | null>`（`/session/get` + `/session/workspaceId` 并发，模块级 `Map` 缓存，成功才写，失败 null）、`fallbackRevision` 模块级 signal、`getCachedSessionSummary(sessionId)`。

- [ ] **Step 1: 写失败测试**

```ts
// web/src/lib/scheduleTime.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  describeCron, utcOffsetLabel, runStats, toLocalInput, fromLocalInput, formatServerTime,
  buildTriggerPayload,
} from './scheduleTime.ts';

test('describeCron 命中预设，否则原样', () => {
  assert.equal(describeCron('0 9 * * *'), '每天 09:00');
  assert.equal(describeCron('5 4 * * *'), '5 4 * * *');
});

test('utcOffsetLabel', () => {
  assert.equal(utcOffsetLabel(480), 'UTC+8');
  assert.equal(utcOffsetLabel(-300), 'UTC-5');
  assert.equal(utcOffsetLabel(330), 'UTC+5:30');
});

test('runStats 不计 Skipped/Running', () => {
  const s = runStats([
    { status: 'Success', durationMs: 100 }, { status: 'Failed', durationMs: 300 },
    { status: 'Skipped' }, { status: 'Running' },
  ] as any);
  assert.deepEqual(s, { total: 2, success: 1, failed: 1, avgDurationMs: 200 });
});

test('toLocalInput/fromLocalInput 往返', () => {
  assert.equal(toLocalInput('2026-12-29T09:00'), '2026-12-29T09:00');
  assert.equal(fromLocalInput('2026-12-29T09:00'), '2026-12-29T09:00');
});

test('formatServerTime 字面截取', () => {
  assert.equal(formatServerTime('2026-12-29T09:00:00'), '2026-12-29 09:00');
});

test('buildTriggerPayload 校验分支', () => {
  assert.equal(buildTriggerPayload('Cron', { cron: '' }, null).error, 'schedule.err.cronInvalid');
  assert.equal(buildTriggerPayload('Cron', { cron: '0 0 9 * * *' }, null).error, 'schedule.err.cronInvalid');
  assert.equal(buildTriggerPayload('Once', { runAt: '2020-01-01T09:00' }, '2026-12-28T10:00').error, 'schedule.err.runAtPast');
  assert.deepEqual(buildTriggerPayload('Cron', { cron: '0 9 * * *' }, null).payload, { triggerType: 'Cron', cron: '0 9 * * *' });
});
```

```ts
// web/src/lib/scheduleDraft.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { DRAFT_TEMPLATE, applyPlusTemplate, mergeDraft, validateDraft } from './scheduleDraft.ts';

test('模板常量', () => {
  assert.equal(DRAFT_TEMPLATE, '我想要创建一个自动化任务。\n任务内容是：\n执行时间是：');
});

test('applyPlusTemplate 在光标处追加', () => {
  const r = applyPlusTemplate('看看', 1);
  assert.equal(r.text, '看补充说明：看');
  assert.equal(typeof r.caret, 'number');
});

test('mergeDraft 保留旧值', () => {
  const merged = mergeDraft({ name: '旧名', prompt: '旧指令' }, { name: '新名' });
  assert.equal(merged.name, '新名');
  assert.equal(merged.prompt, '旧指令');
});

test('validateDraft 缺字段', () => {
  const errs = validateDraft({ name: '' }, [], []);
  assert.ok(errs.length > 0);
  assert.ok(errs.includes('schedule.err.nameRequired'));
});
```

- [ ] **Step 2: 跑测试确认失败**

Run: `cd LubanAgentWebHost/web && npm run test:unit`
Expected: 失败（`./scheduleTime.ts` 进口不存在 / 断言失败）。

- [ ] **Step 3: 实现五个模块**

- `scheduleTime.ts`：预设 `每天 09:00 → 0 9 * * *`、`每天 18:00 → 0 18 * * *`、`每周一 08:30 → 30 8 * * 1`、`每 6 小时 → 0 */6 * * *`、`工作日 08:45 → 45 8 * * 1-5`（`describeCron` 匹配预设优先）；`utcOffsetLabel(m)`：`sign = m >= 0 ? '+' : '-'`，小时 `Math.floor(Math.abs(m)/60)`，分 `Math.abs(m)%60`，分非 0 时拼 `:${分*2位}`；`formatServerTime(iso)` 取 `iso.slice(0,16).replace('T',' ')`（`iso` 空返回空串）；`runStats` 只计 `Success`/`Failed`，`avgDurationMs` 对 `durationMs != null` 者取整；`buildTriggerPayload` 返回 `{ payload?, error? }`。
- `scheduleDraft.ts`：`applyPlusTemplate` 在 `caret` 处插入 `'补充说明：'` 并返回新光标；`mergeDraft` 服务端草稿为 undefined 的字段保留旧值（注意后端 null 字段被省略，故判 `== null` 亦覆盖 `undefined`）；`validateDraft` 校验必填项与枚举值，返回错误键数组（键名与 i18n `schedule.err.*` 对齐）。
- `schedulePanel.ts`：**1:1 照 `web/src/lib/agentPanel.ts`**，只改常量名/存储键/信号名/`ResizeTarget` 名，`maxSchedulePanelWidth()` 用 `viewport = viewportWidth()`、`project = sidebarCollapsed() ? COLLAPSED : sideWidth()`、`fitDetail = viewport - project - DETAIL_MIN_WIDTH - 10`、`Math.max(MIN, Math.min(Math.round(viewport * MAX_RATIO), fitDetail))`；`window.addEventListener('resize', syncWidthToViewport)` + `import.meta.hot?.dispose(...)`；**拖拽中不改写信号** `if (schedulePanelDragging()) return;`。
- `schedules.ts`：`get`/`post` 封装响应类型，`parseSchedule` 传 `{ timeoutMs: 0 }`；错误按 `ApiError.status` 400/404/409/503/504。
- `sessionFallback.ts`：并发 `Promise.all([get('/session/get', { sessionId }), get('/session/workspaceId', { sessionId })])` → 拼 `SessionSummary`（字段对齐 `lib/types.ts` 的 `SessionSummary`）；成功写 `Map` 并 `setFallbackRevision(r => r + 1)`。

- [ ] **Step 4: 跑测试确认通过**

Run: 同 Step 2。Expected: PASS（10 个）。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentWebHost/web/src/lib/scheduleTime.ts LubanAgentWebHost/web/src/lib/scheduleTime.test.ts LubanAgentWebHost/web/src/lib/scheduleDraft.ts LubanAgentWebHost/web/src/lib/scheduleDraft.test.ts LubanAgentWebHost/web/src/lib/schedulePanel.ts LubanAgentWebHost/web/src/lib/schedules.ts LubanAgentWebHost/web/src/lib/sessionFallback.ts LubanAgentWebHost/web/src/lib/types.ts LubanAgentWebHost/web/package.json
git commit -m "feat: 增加定时任务前端纯函数与接口封装"
```

---

### Task 12: 前端接入（路由 · 入口 · 侧栏 · 标题 · Chat 兜底）

**Files:**
- Modify: `web/src/lib/router.ts`、`web/src/App.tsx`、`web/src/lib/documentTitle.ts`、`web/src/components/ProjectSidebar.tsx`、`web/src/components/Icons.tsx`、`web/src/pages/Chat.tsx`
- Create: `web/src/pages/Schedules.tsx`（**本任务只落最小占位导出 `SchedulesPage`**，三栏骨架与子组件在 Task 13 填充）

**Interfaces:**
- 产出：路由 `{ name: 'schedules'; taskId?: string; creating?: 'form' | 'chat' }`，hash `#/schedules`、`#/schedules/new`、`#/schedules/new/chat`、`#/schedules/t/<id>`；`openSchedules(taskId?)`、`openNewSchedule()`、`openScheduleChat()`、`scheduleHash(route)`。

- [ ] **Step 1: 路由**

`Route` 联合加分支；`parseHash` 匹配顺序（`/schedules` 段放在 `/agents` 之后、`/settings` 之前）：`^\/schedules\/new\/chat` → `{ creating: 'chat' }`；`^\/schedules\/new` → `{ creating: 'form' }`；`^\/schedules\/t\/([^/?#]+)` → `{ taskId }`；`^\/schedules(?:[/?#]|$)` → 列表；`closeOverlay()` 加 `else if (view.name === 'schedules') navigate(scheduleHash(view))`。`schedules` 是普通视图，**不进 `isOverlay` 与 `lastView` 例外**。

- [ ] **Step 2: 页面挂载与标题**

`App.tsx` 的 `Switch`（`:173-194`）加 `<Match when={view().name === 'schedules'}><SchedulesPage /></Match>`；`documentTitle.ts`（`:26-35`）加 `else if (current.name === 'schedules') document.title = t('schedule.title');` 并在 `sessionTitleOf` 找不到 store 时读 `sessionFallback.getCachedSessionSummary` 取标题（仍没有回落既有文案）。

- [ ] **Step 3: 左栏入口与图标**

`Icons.tsx` 的 `paths` 加 `alarm`（双铃 + 表盘 + 指针，1.7 描边）；`ProjectSidebar.tsx`（`:618-635`）在「知识库」按钮（`:628`）之前插入：

```tsx
<button
  class="side-link"
  classList={{ current: route().name === 'schedules' }}
  title={t('sidebar.schedules')}
  onClick={() => guarded(() => openSchedules())}
>
  <Icon name="alarm" size={16} />
  <Show when={!collapsed()}>{t('sidebar.schedules')}</Show>
</button>
```

- [ ] **Step 4: Chat 兜底**

`pages/Chat.tsx` 的 `session` memo（`:890`）在 `found` 为 null 且非草稿时读 `getCachedSessionSummary(props.sessionId)`；`onMount`（`:1424` 附近）找不到时 `void ensureSessionSummary(props.sessionId)` 并依赖 `fallbackRevision()` 触发响应式更新。**兜底不写入 `stores/app.ts` 的 `sessions()`**。

- [ ] **Step 5: 构建**

Run: `cd LubanAgentWebHost/web && npm run build`
Expected: 成功（`Schedules.tsx` 本步先以最小 `export function SchedulesPage() { return null; }` 占位，Task 13 替换为三栏页面）。

- [ ] **Step 6: 提交**

```bash
git add LubanAgentWebHost/web/src/lib/router.ts LubanAgentWebHost/web/src/App.tsx LubanAgentWebHost/web/src/lib/documentTitle.ts LubanAgentWebHost/web/src/components/ProjectSidebar.tsx LubanAgentWebHost/web/src/components/Icons.tsx LubanAgentWebHost/web/src/pages/Chat.tsx LubanAgentWebHost/web/src/pages/Schedules.tsx
git commit -m "feat: 接入定时任务路由、侧栏入口与会话兜底"
```

---

### Task 13: 定时任务三栏页面（列表 · 详情 · 时间线 · 编辑 · 对话创建 · 样式）

**Files:**
- Create: `web/src/pages/Schedules.tsx`、`web/src/pages/schedules/TaskListItem.tsx`、`TaskDetail.tsx`、`RunHistory.tsx`、`TaskEditor.tsx`、`ScheduleDraftView.tsx`
- Modify: `web/src/styles.css`
- 只读复用不改：`components/SideResizer.tsx`、`lib/sidebar.ts`

**Interfaces:**
- 产出：三栏骨架（JSX 顺序与 `pages/Agents.tsx:540-720` 完全一致，**两条 `SideResizer`**）：

```tsx
<div class="home-body schedules-page">
  <ProjectSidebar searchFocus beforeNavigate={guardLeave} />
  <Show when={!narrow() && !sidebarCollapsed()}>
    <SideResizer label={t('sessionList.resizeLabel')} />
  </Show>
  <Show when={!narrow() || !hasPane()}>
    <aside class="home-side schedules-side" classList={{ collapsed: collapsed() }}
      style={narrow() || collapsed() ? undefined : { 'flex-basis': `${schedulePanelWidth()}px` }}>
      …section-label「定时任务」、新建/对话创建按钮、搜索框、.schedules-tree
    </aside>
  </Show>
  <Show when={!narrow() && !collapsed()}>
    <SideResizer label={t('schedule.resizeLabel')} target={schedulePanelTarget} />
  </Show>
  <Show when={!narrow() || hasPane()}>
    <div class="home-main schedules-main">…</div>
  </Show>
</div>
```

顶部逻辑照 `Agents.tsx:194/214/217/225`：`const narrow = useNarrowViewport(); const collapsed = () => schedulePanelCollapsed() && !narrow(); createEffect(() => syncSchedulePanelWidth());`；默认选中逻辑窄屏 `if (narrow()) return;`（`Agents.tsx:328` 同款）。

- [ ] **Step 1: 样式**

`.schedules-*` 段复用既有词表（`.home-body / .home-side / .side-head / .side-search / .agents-new / .agents-composer / .agents-bubble`）；三栏与窄屏规则照 `.agents-page` 段（`styles.css:11494`、`:12257-12305`）逐条对齐：`.schedules-page .schedules-side { background: var(--surface) }`、`.schedules-page .schedules-tree { flex: 1 1 auto; min-height: 120px; overflow-y: auto; overscroll-behavior: contain }`；`@media (max-width: 760px)` 内 `.schedules-page .schedules-side { flex: 1 1 auto; min-height: 0; padding: 12px 14px 10px; overflow-y: auto }`、`.schedules-page .home-main { padding: 0 14px }`、`.schedules-page .schedules-tree { min-height: 0 }`、`.schedules-new { width: 100%; margin: 0 0 8px }`、`.schedules-draft-scroll, .schedules-composer { padding-right: 0 }`、`.schedules-bubble { max-width: 92% }`。

- [ ] **Step 2: 列表栏与任务项**

`TaskListItem.tsx`：`alarm` 徽标 + 名称 + 副标题（`智能体 · 触发摘要`）；`已完成` 一次性任务显示 `.done-chip` 而非开关，未完成显示 `.switch`（调 `/schedule/toggle` 并禁点至响应）；常显删除图标（`ConfirmActionDialog`，文案「确定删除「xxx」？该任务的执行记录会一并隐藏，已创建的会话不受影响。」）；搜索无结果（「没有匹配的任务」）与没有任何任务两种空态文案不同。搜索按名称/指令/智能体名本地过滤。

- [ ] **Step 3: 详情与时间线**

`TaskDetail.tsx`：头部（大徽标 + 名称 + 状态 pill + meta 行「关联智能体 / 工作目录 / 下次执行」 + 操作区：未完成 = 立即执行 / 编辑 / 开关；已完成 = 仅编辑）；三张卡：触发规则（Cron：`describeCron(cron)` + `<code>cron</code>` + 「按服务器时区（TZ）· 错过窗口合并补跑一次」；Once：日期时间 + 「仅一次」+ 「按服务器时区（TZ）· 执行一次后自动停用」）、执行策略（`跳过重叠 · 超时 N 分钟 · 工具确认全放行 · 每次新建会话|复用最近会话`）、执行指令（通栏等宽）。「上次失败」pill 判定 `lastRunStatus == "Failed" && Enabled`。

`RunHistory.tsx`：`.runs-head`（标题 + 统计）+ 时间线（每项：状态 pill、`TriggerKind` 手动标记、耗时、`tok`、起始时刻、展开摘要 + 「打开会话 →」调 `openSession(sessionId)`）；运行中旋转态并轮询 `/schedule/runs`（3 秒间隔，任务终态即停，**仅轮询进行中的项**）；空态区分「一次性任务已完成，之后不再触发」与「还没有执行记录，点上方『立即执行』试跑一次」。

- [ ] **Step 4: 编辑弹窗与对话创建**

`TaskEditor.tsx`：名称、关联智能体（`listAgents().filter(a => a.isOwner)`）、工作目录（`bootstrap()?.workspaces` 过滤 `LLM_WIKI_TYPE`）、触发规则（`type` 下拉 + `date`+`time` 或 `preset`+`cron`）、执行指令 textarea、「每次任务新建会话」、「保存后立即启用」；编辑时 `triggerType=Once && completed` 默认取消勾选启用；提交前本地校验（名称必填、Cron 5 段、Once 必须在「服务器时间」之后）；成功后刷新列表并选中该任务。

`ScheduleDraftView.tsx`：头部 + 消息流（用户/助手气泡 + 思考占位）+ 配置卡（名称、智能体 select、工作目录 select、触发规则摘要 + 「在表单中编辑」、执行指令 textarea、每次新建会话勾选、「创建任务」）+ 输入坞（`textarea` 预填 `DRAFT_TEMPLATE`；「+」调 `applyPlusTemplate`；发送按钮）；下拉与 `TaskEditor` 同一份清单；创建前用与表单相同的校验。

- [ ] **Step 5: 构建**

Run: `cd LubanAgentWebHost/web && npm run build`
Expected: 成功（无未使用变量报错，无 i18n 缺键——缺键待 Task 14 补齐时一并验证）。

- [ ] **Step 6: 提交**

```bash
git add LubanAgentWebHost/web/src/pages/Schedules.tsx LubanAgentWebHost/web/src/pages/schedules LubanAgentWebHost/web/src/styles.css
git commit -m "feat: 增加定时任务三栏页面"
```

---

### Task 14: 多语言（14 个语言包 + 生成键）

**Files:**
- Modify: `LubanAgentWebHost/I18n/locales/*.json`（14 个：zh-CN + 13 个）
- Modify: `LubanAgentWebHost/web/src/i18n/keys.generated.ts`（由 `gen-keys.mjs` 重新生成）

- [ ] **Step 1: 补 `zh-CN.json` 键**

`sidebar.schedules` = 「定时任务」；`schedule.title` = 「定时任务」；`schedule.resizeLabel` = 「调整定时任务列表宽度」（照 `agents.resizeLabel:1542`）；`schedule.backToList` = 「返回列表」；`schedule.*` 按页面用到的全部键（列表/搜索占位、新建/对话创建/编辑/删除/立即执行/打开会话、状态（启用中/已停用/已完成/上次失败/运行中/成功/失败/跳过）、触发类型与预设（每天 09:00 等）、字段标签（名称/关联智能体/工作目录/触发规则/执行指令/每次任务新建会话/保存后立即启用）、提示（`按服务器时区（{tz}）· 错过窗口合并补跑一次` / `按服务器时区（{tz}）· 执行一次后自动停用` / `仅一次` / `工具确认：全放行` / `跳过重叠` / `超时 {n} 分钟`）、空态、确认弹窗、草稿模板与配置卡、错误提示 `schedule.err.*`）。

- [ ] **Step 2: 同步其余 13 个语言包并生成键类型**

```bash
cd LubanAgentWebHost
node I18n/tools/apply-err-messages.mjs
node I18n/tools/gen-keys.mjs
```

- [ ] **Step 3: 校验**

Run: `cd LubanAgentWebHost/web && npm run i18n:check`
Expected: PASS（`err-messages` 与 `gen-keys` 校验均通过，无 zh-CN 重复值冲突、无缺失键）。

- [ ] **Step 4: 提交**

```bash
git add LubanAgentWebHost/I18n/locales LubanAgentWebHost/web/src/i18n/keys.generated.ts
git commit -m "feat: 补充定时任务多语言文案"
```

---

### Task 15: 全量验证与冒烟

**Files:** 无新增；只跑验证与修复发现的问题。

- [x] **Step 1: 后端构建与测试**

Run（`luban-agent/` 根）: `dotnet build LubanAgent.slnx`、`dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~Schedule"`
Expected: 全部 PASS（`ScheduleClockUnitTest` / `ScheduleParserUnitTest` / `SchedulePlannerUnitTest` / `ScheduleServiceUnitTest` / `ScheduleControllerUnitTest` / `ScheduleExecutorUnitTest` / `ScheduleDraftParseUnitTest`）。再做一次全量 `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj`，环境缺失导致的既有失败记录为环境原因。

- [x] **Step 2: 前端构建、单测与文案校验**

Run: `cd LubanAgentWebHost/web && npm run build && npm run test:unit && npm run i18n:check`
Expected: 全部 PASS。

- [x] **Step 3: 手工冒烟（按 spec §7 九项）**

① 新建 Cron 任务（每天 09:00）→ 列表/详情/触发卡与预计下次执行正确；② 点「立即执行」→ 时间线运行中 → 终态，摘要与 tok 可见，点「打开会话 →」能进会话且看到对话与工具执行；③ 该会话不出现在左侧会话列表与「全部会话」页，但任务时间线可进入且标题/项目/附件可用；④ 新建一次性任务改到 2 分钟后（或短 Cron `*/1 * * * *`）观察自动触发与「已完成/自动停用」；⑤ 停用/启用/编辑/删除各状态正确；⑥ 对话创建走一遍（模板→AI 解析→配置卡改字段→创建）并验证解析失败时旧配置保留；⑦ 重启进程后把某任务 `NextRunAt` 改到过去（或停进程跨过一个窗口）→ 启动后只补跑一次且标「补跑」；⑧ 旧数据库文件启动一次确认补列建表成功；⑨ **三栏拖放**：拖项目栏接缝与任务列表栏接缝互不串扰、刷新保留、双击复位、聚焦后 `ArrowLeft/ArrowRight` ±16px、`Home` 复位、收起钮收起/展开并刷新保留、≤760px 变单栏且无接缝无收起钮、窄屏详情可返回列表。

- [x] **Step 4: 提交修复（如有）**

```bash
git commit -m "fix: 定时任务冒烟问题修复"
```
