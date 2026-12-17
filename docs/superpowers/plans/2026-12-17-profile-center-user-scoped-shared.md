# 个人中心：按用户隔离与共享——实施计划

> 上游设计：`docs/superpowers/specs/2026-12-17-profile-center-user-scoped-shared-design.md`（已深度审查，修正见其 §13）。
> 约束：不改 `luban-framework`；权限判定一律服务端；前端零新依赖；不改 csproj 版本；构建 `dotnet build LubanAgent.slnx`；前端 `npm run i18n:check && npm run test:unit && npm run build`。

## Global Constraints

- 每个任务先补/改单测再改实现（可行的纯函数与存储优先 TDD），完成后跑相关测试。
- 不引入新包；不修改 `luban-framework`。
- 所有新增 UI 文案先进 `zh-CN.ts`，再批量同步其余 13 个语言包。
- 提交/日志不打印凭据值。

## Task 1 用量区间（需求 4 后端）

- [x] `DailyUsageAggregator`：新增 `UsageRange`、`ParseRange`、`BuildAllPoints`、`FilterTurns`。
- [x] `SessionRepository.GetUsageMessagesAsync`：`since` 改为 `DateTime?`。
- [x] `WebSessionService.UsageDailyAsync / UsageOverviewAsync / ToSessionUsage`：range 语义（overview 缺省/all 不过滤）。
- [x] `SessionUsageContracts`：`UsageDailyDto.Range`、`SessionUsageOverviewDto.Range`。
- [x] `SessionController`：`UsageDaily/UsageOverview` 透传 `range`。
- [x] 测试：`UsageDailyAggregationTests` 扩展（ParseRange、BuildAllPoints、FilterTurns、缺省兼容）。

## Task 2 账号手动锁定与概览（需求 3 后端）

- [x] `LoginLockoutPolicy`：`ManualLockUntil / IsManuallyLocked / BuildLockedMessage`。
- [x] `UserAuthService`：`LockAsync`；`ValidateAsync` 人工锁定失效。
- [x] `AuthDtos.cs`：`LockAccountRequest`。
- [x] `WebAuthService.LockAsync` + `AuthController.Lock`。
- [x] `ProfileContracts.ProfileSummaryDto` + `WebProfileService.SummaryAsync`：追加 `LockedUntil/FailedLoginCount`。
- [x] 测试：`LoginLockoutPolicyTests`（新增/扩展）。

## Task 3 供应商/模型 owner 代管（需求 1/2 后端）

- [x] `ProviderContracts.cs`：7 个请求 DTO 增加 `OwnerUserId`。
- [x] `ProviderController`：GET 增加 `owner` 参数（list/models/selection/model/list/model/profile）。
- [x] `WebProviderService` / `WebModelService`：统一 `ResolveTargetUserId + CreateRequestScope(target)`，写他人前校验用户存在（404）。

## Task 4 连接器资产化（需求 6 后端）

- [x] `DbCapabilityConnector` + `DatabaseInitializer.EnsureCapabilityTables` 增表。
- [x] `CapabilityConnectorRepository`。
- [x] `ConnectorAssetStore`（+ `IConnectorAssetStore`）：列表/可见配置/保存/删除/凭据掩码；`ConnectorSettingsSecurityValidator` 校验；名称唯一与字符集；Provider 注册校验。
- [x] `ConnectorAssetOwnerLookup` + `CredentialStore.ConfigFor` 归属路由 + `Program.cs` 注册。
- [x] `CapabilityConfigReader.Connectors` 合并 + `AgentHostBuilder` 注册 `IConnectorAssetStore`。
- [x] `WebConnectorService` + `ConnectorController` + `ConnectorContracts`（providers/list/save/delete/test）。
- [x] 测试：`ConnectorAssetStoreTests`、`CredentialStoreOwnerRoutingTests`、`CapabilityConfigReaderTests` 扩展。

## Task 5 工作区共享与写守卫（需求 8 后端）

- [x] `DbWorkspace.Visibility` + `DatabaseInitializer.EnsureWorkspaceColumns` + `WorkspaceRepository` 两个方法。
- [x] `IWorkspaceManager`：`GetListedWorkspacesAsync`、`SetWorkspaceVisibilityAsync`；`WorkspaceManager` 实现（`ToWorkspaceInfo` 带 Visibility、`GetVisibleWorkspaceAsync/GetWorkspaceAsync` 回退共享只读、`CanReadSharedNormalWorkspace`）。
- [x] `HttpWorkspaceManager` 与两处测试假实现补成员。
- [x] `WorkspaceDto` + `WorkspaceMapping.ToDto` + `WithReusedFlag` + `HttpWorkspaceManager.ToInfo` + `HttpLlmWikiManagementService.ToInfo`。
- [x] `WebWorkspaceWriteGuard`；`WebWorkspaceService`：`SetVisibilityAsync`/`CreateAsync` 共享分支/`ListAsync`+`BootstrapAsync` 用 `GetListedWorkspacesAsync`/`TouchAsync` 跳过只读/`Authorize/EnsureConfig` 守卫；`WorkspaceController.Visibility`。
- [x] `WebSessionService.CreateAsync` 放开共享工作区；`WebAgentsMdService`、`WebFileEditService`、`WebFileManageService`、`WorkspaceGitService` 写守卫；`SettingsScope` 拒绝只读共享。
- [x] 测试：`WorkspaceVisibilityUnitTest`（新增/扩展）。

## Task 6 管理员校验（需求 9 后端）

- [x] `WebSessionService.GlobalStatsAsync`、`ClearAllAsync`、`WebWorkspaceCacheService.ScanAsync/CleanAsync` 加 `RequireAdminAsync` 403。

## Task 7 前端基础设施

- [x] `lib/types.ts`：`Workspace.visibility/isReadOnly`、`UsageDaily.range?`、连接器类型、`ProfileSummary` 在 `Profile/account.ts` 补字段。
- [x] `lib/usage.ts`：`UsageRangeValue`、`rangeDays`、`loadUsageDaily/loadUsageOverview` 加 range。
- [x] `lib/settings.ts`：provider/model 函数加 owner（含 selection/refreshModels）、连接器 API、`setWorkspaceVisibility`。
- [x] `stores/auth.ts`：`lockUser`。
- [x] `components/Icons.tsx`：`connector`、`mcp`；`styles.css`：`.usage-toolbar`、`.usage-session-row`、`.usage-empty`、`.tag-owner-*`、工作区面板样式。

## Task 8 个人中心页壳 / 账号 / 用量

- [x] `Profile/tabs.ts`：provider/model/connector `userScoped`；rule/skill/mcp 去 `userScoped`；删 workspace/users；data `adminOnly`；图标；删 `requiresWorkspace`。
- [x] `Profile/index.tsx`：删 `.profile-view-target`、`selectedUserLabel`、workspace/users 分支；`TAB_SUBTITLE_KEYS`；`AccountInfoTab onUsersChanged`。
- [x] `AccountInfoTab.tsx`：他人管理操作区（重置/锁定解锁/角色/删除）+ 一次性密码弹窗。
- [x] `UsageTab.tsx`：四档工具条、资源随 range、页面级空态、会话表列模板与时间格式化、文案；`UsageCharts.tsx` 横向滚动。

## Task 9 连接器实例页

- [x] `Profile/ConnectorTab.tsx` 重写（SettingsPane 主从、列表/表单/参数/凭据/保存/删除/测试、只读/空态/未选用户）。

## Task 10 供应商/模型代管

- [x] `ProviderTab.tsx` / `ModelTab.tsx`：owner 键、重载、未选空态、提交带 owner；`ModelTab` 代管选择走 `settingsApi.selectModel`。

## Task 11 规则/技能/MCP 两栏 + 归属徽标

- [x] `OwnerBadge.tsx`（新）；`RuleTab/SkillTab/McpTab` 去 owner 过滤、归属徽标、草稿预填 `''`。

## Task 12 工作区面板

- [x] `components/WorkspaceInfoPanel.tsx`（新，从 `WorkspaceTab.tsx` 迁入）；`SessionList.tsx` 挂载；删除 `WorkspaceTab.tsx`、`UsersTab.tsx`。

## Task 13 i18n

- [x] `zh-CN.ts` 新增/修改/删除（新增 71 键 / 修改 3 键 / 删除 10 键）；同步 13 个语言包；`npm run i18n:check`（14 包各 1720 条通过）。

## Task 14 验证

- [x] `dotnet build LubanAgent.slnx`（0 警告 0 错误）；`dotnet test LubanAgent.Tests --no-build`（1670 通过 / 0 失败 / 1 跳过）。
- [x] `cd LubanAgentWebHost/web && npm run i18n:check && npm run test:unit && npm run build`（全部通过；另 `npx tsc --noEmit` 0）。
- [ ] 逐条对照设计 §11 手动验收清单（未实机点验：需启动 WebHost 后人工走查）；已更新 `.workbuddy/memory/2026-12-17.md`。
