# MCP 纳入 `@` 候选面板 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在输入框 `@` 候选面板新增「MCP」分组，手动点选插入 `@<名称>` 胶囊；只列当前会话已启用且已连接的 MCP，自动调用行为不变；侧边栏「技能」页签图标统一为输入框技能胶囊的分层菱形。

**Architecture:** 后端仿 `skill/loaded` 建一个会话/工作区作用域的 MCP 清单端点（Core 目录服务 + WebHost 薄封装）；前端仿技能组做本地过滤的 MCP 分组，复用现有行内 token 解析与胶囊渲染；图标在 `Icons.tsx` 补一条共享分层菱形路径。

**Tech Stack:** .NET 10 / C#（Core、WebHost）、SolidJS / TypeScript（web）、既有 i18n（zh-CN 真源 + gen-keys 生成 `MessageKey`）。

**Spec:** `docs/superpowers/specs/2026-12-25-mcp-mention-panel-design.md`

## Global Constraints

- 只列 `IsEnabled && IsConnected` 的 MCP；停用、未连接不进面板。
- 不做 MCP 分组的分页 / 远端防抖搜索（本地过滤即可）；不枚举单工具；不改连接器侧。
- 候选口径与技能 `skill/loaded` 同源：会话/工作区解析，草稿态按显式 `workspaceId`，其余按会话绑定工作区，解析不到只留全局来源。
- 文案真源在 `I18n/locales/zh-CN.json`；前端类型由 `I18n/tools/gen-keys.mjs` 从 zh-CN 生成，改完必须跑 `--check`。
- 工作树存在与本功能无关的在途改动（`Profile/AgentConfigTab.tsx`、`styles.css`、`agentConfig.level.tip`、`wwwroot/` 重建产物）；提交时按文件/hunk 隔离，不捆绑。
- 既有非可空分析器告警（CA1416 / CS8425 / MSTEST0032 / MSTEST0044）属范围外，不在本次处理。

## Review Focus

1. **未连接 / 停用 MCP 混入面板**：`ListLoadedAsync` 必须过滤 `IsEnabled && IsConnected`；测试断言未连接、停用两条被排除。
2. **跨工作区泄漏**：会话切换后不得残留上一个工作区的 MCP；目录服务的工作区根解析与 `SkillCatalogService` 同口径（测试覆盖会话绑定 / 未绑定两种）。
3. **MCP 名称无法渲染成胶囊**：`@<mcpName>` 不含路径字符，行内正则 `SKILL_TOKEN_INLINE_SOURCE` 已覆盖；输入区与历史消息的解析回调都必须同时匹配 MCP 清单，否则退化为纯文本。
4. **MCP 组误走文件分页 / 防抖**：MCP 组不接 `fileEntries/fileRemote/防抖定时器`；空结果走 MCP 空态。
5. **i18n 键不一致**：新键进 zh-CN 后 `gen-keys --check` 必须通过；14 个语言包按既有流程补齐（非中文包英文占位）。

---

### Task 1: Core MCP 目录服务（清单 + 过滤 + 工作区解析）

**Files:**
- Create: `LubanAgentCore/Services/Management/Models/AvailableMcpItem.cs`
- Create: `LubanAgentCore/Services/Management/IMcpCatalogService.cs`
- Create: `LubanAgentCore/Services/Management/McpCatalogService.cs`
- Modify: `LubanAgentCore/Hosting/AgentHostBuilder.cs`（紧邻 `ISkillCatalogService` 注册行）
- Test: `LubanAgent.Tests/McpCatalogServiceUnitTest.cs`

**Interfaces:**
- Consumes:
  - `IMcpManagementService.ListAsync(string? workspaceRoot, CancellationToken ct)` → `IReadOnlyList<McpInfo>`；`McpInfo(Name, Description, IsEnabled, IsBuiltin, IsConnected, IsPlugin)`。
  - `IWorkspaceManager.GetVisibleWorkspaceAsync(workspaceId)` / `GetWorkspaceAsync(id)` → `WorkspaceInfo { WorkspaceId, RootPath, IsReadOnly }`。
  - `ISessionWorkspaceQuery.GetSessionWorkspaceIdAsync(sessionId, userId)` → `string?`。
  - `IUserContext.ResolveUserKey()`（沿用 `SkillCatalogService` 用法）。
- Produces:
  - `AvailableMcpItem(string Id, string Name, string Description, bool IsBuiltin)`。
  - `IMcpCatalogService.ListLoadedAsync(string? sessionId = null, string? workspaceId = null, CancellationToken ct = default)` → `Task<IReadOnlyList<AvailableMcpItem>>`。

- [ ] **Step 1: 写失败测试** `LubanAgent.Tests/McpCatalogServiceUnitTest.cs`

  仿 `SkillCatalogServiceUnitTest` 的桩：`FakeWorkspaceManager`、`FakeSessionWorkspaceQuery`、`StubUserContext`（复用其接口形状，其余方法抛 `NotSupportedException`）；`FakeMcpManagementService` 实现 `IMcpManagementService`，`ListAsync` 返回预置 `McpInfo`，其余方法抛 `NotSupportedException`。

  用例：
  - `ListLoadedAsync_OnlyIncludesEnabledAndConnected`：预置 ① 启用且已连接、② 启用但未连接、③ 已停用；断言结果只含 ①，②③ 被排除，① 的 `IsBuiltin` 透传自 `McpInfo.IsBuiltin`。
  - `ListLoadedAsync_UsesSessionWorkspace`：会话 `sess-a` 绑定工作区 A；fake 的 `ListAsync(root)` 按传入 root 区分条目（root=A 返回 mcp-a，root=null 返回全局 mcp-global）；断言 `ListLoadedAsync("sess-a")` 含 mcp-a、不含 mcp-global 之外的其他工作区条目。
  - `ListLoadedAsync_UnboundSession_OnlyGlobal`：`sessionId` 为 null / 空 / 未知会话时，`ListAsync(null)` 被调用，只返回全局条目。

- [ ] **Step 2: 跑测试确认红灯**

  Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~McpCatalogService"`
  Expected: FAIL（`IMcpCatalogService` / `McpCatalogService` 未定义，编译失败）。

- [ ] **Step 3: 实现目录服务**

  - `AvailableMcpItem`：位置记录，四参 `(Id, Name, Description, IsBuiltin)`。
  - `IMcpCatalogService`：单方法 `ListLoadedAsync(sessionId, workspaceId, ct)`，签名注释对齐 `ISkillCatalogService`。
  - `McpCatalogService`（主构造函数注入 `IMcpManagementService, IWorkspaceManager, ISessionWorkspaceQuery, IUserContext`）：
    - 私有 `ResolveWorkspaceRootAsync(sessionId, workspaceId, ct)` 逐字对齐 `SkillCatalogService.ResolveWorkspaceRootAsync`：草稿态先按 `workspaceId` 取可见且非只读工作区的 `RootPath`；否则按 `sessionId` 经 `GetSessionWorkspaceIdAsync` → `GetWorkspaceAsync` 取根；异常（非 `OperationCanceledException`）记 `Logger.Warn` 并按未绑定处理；解析不到返回 `null`。
    - `ListLoadedAsync`：解析 root → `_mcps.ListAsync(root, ct)` → 过滤 `mcp.IsEnabled && mcp.IsConnected` → 映射 `new AvailableMcpItem(mcp.Name, mcp.Name, mcp.Description, mcp.IsBuiltin)`。
  - `AgentHostBuilder`：在 `AddScoped<ISkillCatalogService, SkillCatalogService>()` 旁加 `services.AddScoped<IMcpCatalogService, McpCatalogService>();`。

- [ ] **Step 4: 跑测试确认绿灯**

  Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~McpCatalogService"`
  Expected: PASS（3 条全过）。

- [ ] **Step 5: 提交**

  ```bash
  git add LubanAgentCore/Services/Management/Models/AvailableMcpItem.cs LubanAgentCore/Services/Management/IMcpCatalogService.cs LubanAgentCore/Services/Management/McpCatalogService.cs LubanAgentCore/Hosting/AgentHostBuilder.cs LubanAgent.Tests/McpCatalogServiceUnitTest.cs
  git commit -m "feat(core): add session-scoped loaded MCP catalog for @ mention"
  ```

---

### Task 2: WebHost 清单端点（DTO + 薄服务 + 路由）

**Files:**
- Modify: `LubanAgentWebHost/Models/SettingsContracts.cs`（紧邻 `AvailableSkillDto`）
- Create: `LubanAgentWebHost/Services/WebMcpService.cs`
- Modify: `LubanAgentWebHost/Controllers/CapabilityController.cs`（紧邻 `skill/loaded`）

**Interfaces:**
- Consumes: Task 1 的 `IMcpCatalogService.ListLoadedAsync(sessionId, workspaceId, ct)`；`WebApi.Runtime.CreateRequestScope(WebApi.UserId)`、`WebApi.RunGuardedAsync`、`WebApi.OkJson`（同 `WebSkillService`）。
- Produces:
  - `AvailableMcpDto(string Id, string Name, string Description, bool IsBuiltin)`。
  - `GET /mcp/loaded?sessionId=&workspaceId=` → `{ items: AvailableMcpDto[] }`。

- [ ] **Step 1: 加 DTO**

  `SettingsContracts.cs` 在 `AvailableSkillDto` 后新增：
  ```csharp
  public sealed record AvailableMcpDto(string Id, string Name, string Description, bool IsBuiltin);
  ```
  附 `<param>` 注释，口径对齐 `AvailableSkillDto`。

- [ ] **Step 2: 写 `WebMcpService.LoadedAsync`**

  仿 `WebSkillService.LoadedAsync`：`RunGuardedAsync` 内 `CreateRequestScope(WebApi.UserId)` → `GetRequiredService<IMcpCatalogService>().ListLoadedAsync(sessionId, workspaceId, default)` → 映射 `AvailableMcpDto(s.Id, s.Name, s.Description, s.IsBuiltin)` → `OkJson(new { items })`。不做二次过滤（Core 已过滤）。

- [ ] **Step 3: 加路由动作**

  `CapabilityController` 在 `skill/loaded` 下方新增 MCP 动作小节：
  ```csharp
  [HttpGet("mcp/loaded")]
  public Task<ActionResult> McpLoaded(string? sessionId, string? workspaceId) =>
      WebMcpService.LoadedAsync(sessionId, workspaceId);
  ```

- [ ] **Step 4: 构建验证**

  Run: `dotnet build LubanAgentWebHost/LubanAgentWebHost.csproj`
  Expected: 编译通过，无新增可空告警。

- [ ] **Step 5: 提交**

  ```bash
  git add LubanAgentWebHost/Models/SettingsContracts.cs LubanAgentWebHost/Services/WebMcpService.cs LubanAgentWebHost/Controllers/CapabilityController.cs
  git commit -m "feat(webhost): expose loaded MCP list for @ mention"
  ```

---

### Task 3: 前端类型 / 接口与 `@` 面板 MCP 分组

**Files:**
- Modify: `LubanAgentWebHost/web/src/lib/types.ts`（紧邻 `AvailableSkill`）
- Modify: `LubanAgentWebHost/web/src/lib/settings.ts`（紧邻 `listAvailableSkills`）
- Modify: `LubanAgentWebHost/web/src/pages/Chat.tsx`
- Modify: `LubanAgentWebHost/web/src/components/Icons.tsx`（补共享分层菱形路径）
- Modify: `LubanAgentWebHost/web/src/pages/Profile/tabs.ts:49`（技能页签图标）

**Interfaces:**
- Consumes: `GET /mcp/loaded` → `{ items: AvailableMcp[] }`；既有 `composerApi.applyToken(token, { id, label })`、`closeMention`、`matchSkills`、`skillChipMap`、`resolveSkill` 回调形状。
- Produces:
  - `AvailableMcp { id: string; name: string; description: string; isBuiltin: boolean }`。
  - `settingsApi.listAvailableMcp(sessionId?: string, workspaceId?: string): Promise<AvailableMcp[]>`。

- [ ] **Step 1: 类型与接口**

  - `types.ts`：`AvailableSkill` 后新增 `AvailableMcp`（字段如上）。
  - `settings.ts`：仿 `listAvailableSkills` 新增 `listAvailableMcp`，`get<ListResponse<AvailableMcp>>('/mcp/loaded', { sessionId, workspaceId })`，返回 `.items ?? []`；类型 `AvailableMcp` 补进 `settings.ts` 顶部 `import type`。

- [ ] **Step 2: `Chat.tsx` 状态与取数**

  - `MentionGroup` 类型加 `'mcp'`：`'root' | 'skills' | 'files' | 'mcp'`。
  - 仿 `mentionSkills` / `ensureSkills` 新增：`mentionMcps` 信号；`ensureMcps(silent)`（`mcpsPromise/mcpsLoaded/mcpsFailed/mcpsFailureNotified/mcpsEpoch` 一组闭包变量，参数同 `ensureSkills`：会话 id、草稿工作区）；`notifyMcpsFailure` 仿 `notifySkillsFailure`，提示键用 `chat.mcpsLoadFailed`（若无则复用 `chat.skillsLoadFailed`，builder 择一并在提交说明注明）。
  - 会话切换 `createEffect`（现 `skillsEpoch++` 处）：同步递增 `mcpsEpoch`、复位 `mcpsLoaded/mcpsFailed/承诺`、`setMentionMcps([])`，并 `void ensureMcps(true)`。`onMount` 草稿回填路径同样等待 `ensureMcps(true)`（与 `ensureSkills` 并列）。

- [ ] **Step 3: 本地过滤与行模型**

  - 仿 `matchSkills` 写 `matchMcps(mcps, token)`：id/名称/描述包含命中，id/名称前缀命中排前，上限 10；`matchedMcps` memo 仅在 `mentionGroup() === 'mcp'` 时计算。
  - `MentionRow` 联合加 `{ kind: 'mcp'; mcp: AvailableMcp }`。
  - `mentionGroupRows`：技能行之后、文件行之后追加 `{ kind: 'group', group: 'mcp' }`（MCP 组不随附件可用性隐藏）。
  - `mentionRows`：`mcp` 分支返回 `matchedMcps().map(...)`。

- [ ] **Step 4: 选中与胶囊解析**

  - `applyMentionRow`：`row.kind === 'mcp'` 时记 token → `closeMention()` → `applyToken(token, { id: mcp.id, label: mcp.name || mcp.id })`。
  - `resolveSkill` 回调（`ComposerEditor` 属性）与 `skillChipMap` memo：在技能清单之外同时匹配 `mentionMcps`，命中返回 `{ id, label }`；使输入区与历史消息把 `@<mcpName>` 渲染成同一胶囊。
  - 行内 token 正则不改（`SKILL_TOKEN_INLINE_SOURCE` 已覆盖 MCP 名称）。

- [ ] **Step 5: 面板 JSX**

  - root `For each={mentionGroupRows()}`：图标分支现 `skills → 'sparkles' : 'folder'`；补 `mcp → 'layers'`；文案 `mentionGroupMcp`。
  - 新增 `<Match when={mentionGroup() === 'mcp'}>`：行结构仿技能组行——主行 `@<id>`、描述 `mcp.description || mcp.name`、右侧 tag `mcp.isBuiltin ? t('chat.builtinSkill') : ''`（沿用既有内置标签口径）；空态 `Show when={matchedMcps().length === 0}` → `chat.mentionMcpEmpty`。
  - `enterMentionGroup`：`mcp` 分支不做分页 / 防抖（与 `files` 分支区分）。

- [ ] **Step 6: 图标共享路径与侧边栏技能页签**

  - `Icons.tsx`：在 `paths` 补 `layers` 键，路径取自 `SKILL_CHIP_ICON` 的三条 `<path>`（分层菱形：`m12 3 8 4.5-8 4.5-8-4.5Z`、`m4 12 8 4.5 8-4.5`、`m4 16.5 8 4.5 8-4.5`）。
  - `tabs.ts:49`：技能页签 `icon: 'spark'` → `icon: 'layers'`。`@` 弹窗技能分组行保持 `sparkles`，不动。
  - MCP 胶囊继续用 `SkillChip.tsx` 的 `SKILL_CHIP_ICON`（输入区 `makeChip` 与 `SkillChip` 复用该常量），不新增 MCP 专用图标。

- [ ] **Step 7: 类型检查与构建**

  Run: `cd LubanAgentWebHost/web && npx tsc --noEmit`，然后 `npm run build`
  Expected: 无 TS 错误；构建通过。

- [ ] **Step 8: 提交（前端源码，不含 `wwwroot/` 产物）**

  ```bash
  git add LubanAgentWebHost/web/src/lib/types.ts LubanAgentWebHost/web/src/lib/settings.ts LubanAgentWebHost/web/src/pages/Chat.tsx LubanAgentWebHost/web/src/components/Icons.tsx LubanAgentWebHost/web/src/pages/Profile/tabs.ts
  git commit -m "feat(web): add MCP group to @ mention panel and unify skill tab icon"
  ```

---

### Task 4: i18n 文案与全量回归

**Files:**
- Modify: `LubanAgentWebHost/I18n/locales/zh-CN.json`
- Modify: `LubanAgentWebHost/I18n/locales/en.json` 及其余 12 个语言包
- Regenerate: `LubanAgentWebHost/web/src/i18n/keys.generated.ts`（由脚本生成，不手改）

**Interfaces:**
- Consumes: Task 3 引用的键：`chat.mentionGroupMcp`、`chat.mentionMcpEmpty`、`composer.mcpPill`（`chat.mcpsLoadFailed` 仅在 Task 3 未复用 `skillsLoadFailed` 时新增）。

- [ ] **Step 1: 补 zh-CN 真源键**

  `zh-CN.json` 现有 `chat.mentionGroupSkills/Files`、`chat.mentionSkillsEmpty` 段旁新增：
  - `chat.mentionGroupMcp`: `MCP`
  - `chat.mentionMcpEmpty`: `没有匹配的 MCP`
  - `composer.mcpPill`: `MCP：@{name}`

- [ ] **Step 2: 其余语言包补齐**

  `en.json`：`MCP` / `No matching MCP` / `MCP: @{name}`；其余 12 个语言包按既有规则补齐，非中文值统一英文占位（与上一轮 `composerShortcuts` 同流程）。

- [ ] **Step 3: 生成键类型并校验**

  Run:
  ```bash
  node LubanAgentWebHost/I18n/tools/gen-keys.mjs
  npm run i18n:check
  ```
  Expected: `gen-keys` 重新生成 `keys.generated.ts`；`i18n:check`（apply-err-messages --check + gen-keys --check）通过。既有 5 项 err 引用失败（`err.arg.*` / `err.skill.notFound` / `err.rule.notFound` / `err.mcp.notFound`）属范围外，记录但不处理。

- [ ] **Step 4: 全量构建 / 测试回归**

  Run:
  ```bash
  dotnet build LubanAgent.slnx
  dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj
  ```
  Expected: 构建通过；测试基线 1855 通过 / 0 失败 / 1 平台跳过（`ApplyPrivatePermissions_OnUnix_SetsOwnerOnly`），无新增失败。

- [ ] **Step 5: 提交文案与产物隔离**

  ```bash
  git add LubanAgentWebHost/I18n/locales LubanAgentWebHost/web/src/i18n/keys.generated.ts
  git commit -m "i18n: add MCP mention panel labels"
  ```
  `wwwroot/assets/` 重建产物与本功能源码分开提交（沿用既有产物/源码隔离约定），不捆绑在途 WIP。

## 自检记录

- **Spec 覆盖**：后端清单端点（Task 1-2）、前端 MCP 分组与胶囊（Task 3）、图标统一（Task 3 Step 6）、文案（Task 4）均落到任务；非目标（分页/防抖、单工具、连接器）未进入任务。
- **类型一致性**：`AvailableMcpItem`（Core）→ `AvailableMcpDto`（WebHost）→ `AvailableMcp`（前端）字段一一对应 `Id/Name/Description/IsBuiltin`；前端 `listAvailableMcp` 与 `listAvailableSkills` 同形。
- **未决 builder 选择**：MCP 加载失败提示复用 `chat.skillsLoadFailed` 还是新增 `chat.mcpsLoadFailed`；优先复用，避免增键。
