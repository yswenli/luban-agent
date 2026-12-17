# 个人中心：按用户隔离与共享（供应商 / 模型 / 账号 / 词元用量 / Git 凭据 / 连接器 / 规则技能 MCP / 工作区）

- 日期：2026-12-17
- 状态：已深度审查（2026-12-17，审查修订见 §13，正文已同步修正）→ 下一步按 writing-plans 拆实施计划
- 前序设计：`2026-12-16-profile-center-design.md`（三栏自适应布局已在第二阶段落地）
- 上游需求：无独立 PRD；需求来源为用户本轮列出的 1–11 条调整与两轮口径确认（见 §2）

## 1. 意图

个人中心收紧为「**普通用户只能查看自己与共享内容、只能管理自己（两栏）；管理员按用户维度代管（三栏）**」，并顺带修正用量页、账号页、连接器页与工作区入口的可用性问题。

涉及 11 项：供应商、模型、账号、词元用量、Git 凭据、连接器、规则/技能/MCP、工作区、数据与用量、用户页签、邀请码与工作区根目录副标题。

## 2. 已确认口径（决策）

| 主题 | 结论 | 说明 |
|------|------|------|
| 共享范围 | **供应商、模型不共享**；其余（规则/技能/MCP/连接器/工作区）支持共享 | 规则/技能/MCP 已有共享机制；连接器、工作区本次补齐 |
| 共享路线 | **方案 A**：资产入库带归属与可见性；运行时装饰器按「自己 + 公开/内置」装配；工作区沿用知识库「公共只读共享」模式 | 运行时真实生效，不只是界面只读 |
| 共享工作区 | 非创建者**可在共享工作区新建会话** | 工作区信息/配置只读；不带入作者的插件与连接器（见 §6.8） |
| 角色管理 | **并入账号页**：管理员选中他人时提供设为管理员/普通用户 | 沿用 `SetRoleAsync` 仅内置管理员可调用、不能改自己/内置管理员的限制 |
| 连接器页 | **连接器实例列表**：名称 + 提供方 + 参数 + 凭据，支持增改删与测试连接 | 管理员/本人可管，他人只读；改图标为两段式插头/链环 |
| 管理员代管 | 供应商/模型：管理员选中用户后可读写该用户配置 | 非管理员传入的 owner 一律被服务端忽略，归一到本人 |

## 3. 现状事实（实施前必须知道）

### 3.1 布局与视角

- `web/src/pages/Profile/index.tsx`：三栏自适应，`showUsersColumn = isAdmin() && activeTab().userScoped === true`。
- 右上角 `.profile-view-target`（`Profile/index.tsx` 的 `settings-head` 内）在 `showUsersColumn() && (profileViewUserId() || activeTab().id !== 'account')` 时渲染「管理员视角 · 查看：xxx / 全部用户」——本轮**全部移除**。
- `web/src/pages/Profile/tabs.ts` 当前 `userScoped`：`account / usage / git-credentials / rule / skill / mcp`；`users` 为 `adminOnly`；`data` 无 `adminOnly`；`workspace` 带 `requiresWorkspace`。
- 第二栏 `UserListPane`：默认 10 条、搜索、加载更多；`profileViewUserId() === null` 表示未选择（用量与 Git 凭据下表示「全部用户」）。

### 3.2 能力资产（规则 / 技能 / MCP）

- `LubanAgentCore/Services/Management/CapabilityStore.cs` `ListAsync`：非管理员 `OwnerUserId == self OR Visibility IN (public, system)`；管理员 `ownerFilter` 为空时不过滤（= 全部）；`SaveAsync/DeleteAsync` 用 `CapabilityVisibility.CanWrite`；`ListOwnersAsync` 给管理员草稿选归属。
- `LubanAgentCore/Configuration/CapabilityConfigReader.cs`（装饰 `IAppConfigReader`）：`CustomRules/CustomSkills/McpServers` 从 `CapabilityStore` 按「本人 + 公开 + 系统」装配；**`Connectors => _inner.Connectors` 原样转发**。
- `LubanAgentCore/Hosting/AgentHostBuilder.cs`（`AddScoped<IAppConfigReader>` 处）以 `isAdmin: false` 构造装饰器——运行时只需可见集合。
- 前端 `RuleTab/SkillTab/McpTab` 已带 `owner` 过滤列与 `VisibilityBadge`（第二阶段），列表仍按 `profileViewUserId()` 过滤。

### 3.3 供应商 / 模型

- `WebProviderService.cs`（`SelectionAsync/ModelsAsync/SelectAsync/PresetsAsync/ListAsync/SaveAsync/DeleteAsync`）与 `WebModelService.cs`（`ListAsync/AddAsync/RenameAsync/GetProfileAsync/SaveProfileAsync/DeleteAsync`）全部以 `WebApi.Runtime.CreateRequestScope(WebApi.UserId)` 操作当前登录用户，无 owner 入口。
- 请求 DTO 在 `LubanAgentWebHost/Models/ProviderContracts.cs`：`ModelSelectRequest / ProviderSaveRequest / ProviderDeleteRequest / ModelTargetRequest / ModelAddRequest / ModelProfileSaveRequest / ModelRenameRequest`，均无归属字段。
- `WebProviderService.ListAsync` 返回的 `isSelected`、`WebModelService.ListAsync` 返回的 `ModelItemDto.IsSelected` 均由**请求作用域内**的 `service.GetSelection()` 计算——改成目标用户作用域后自然反映该用户的选中态（前端可依赖服务端 `isSelected`）。
- `WebModelService.ListAsync` 直接读 `IProviderModelManagementService`（不经 `_inner` 装饰）；`WebProviderService.ModelsAsync`（`/provider/models`）会向远端刷新并写入**请求作用域用户**的模型缓存，同样需要 `owner`。
- 前端 `ModelTab.tsx` 的「设为默认」当前调用 `stores/app.ts:447 selectModel(providerId, modelId)`：POST `/provider/select` 后写全局 `selection()` signal 并弹 toast；管理员代管他人时若沿用会污染管理员自己的选中态。`loadModels` 的兜底分支（`group.models.length === 0` 走 `refreshModels` 之后）用 `selection()` 计算 `isSelected`（`ModelTab.tsx:66-72`），也需按目标用户选择态计算。

### 3.4 账号

- `LubanAgentCore/Security/UserAuthService.cs`：有 `LoginAsync / ValidateAsync / UnlockAsync / ResetPasswordAsync(target, allowBuiltIn=false) / SetRoleAsync / DeleteUserAsync / DeleteOwnAccountAsync / ListUsersAsync`；**无手动锁定方法**。时间源字段为 `_time`（`TimeProvider`）。
- 锁定由 `DbAgentUser.LockedUntil` + `LoginLockoutPolicy` 表达（自动锁定 30 分钟）；`LoginAsync` 锁定分支（`UserAuthService.cs:182-185`）直接 `IsLocked` → `throw AuthException(429, BuildLockedMessage(user.LockedUntil, nowUtc))`；`ValidateAsync`（444-455）只判 `user is null || user.Disabled || user.TokenVersion != claims.Version`。
- `AgentUserRepository` 有 `SetLoginLockAsync(userId, failedCount, lockedUntil)`、`ClearLoginFailureAsync(userId)`。
- `WebAuthService.cs`：`ResetPasswordAsync` 返回一次性新密码；`SetRoleAsync` 走 `EnsureBuiltInAdminAsync`（内置管理员专属）；`UnlockAsync` 仅管理员；`DeleteUserAsync` 拒删自己与内置管理员。鉴权请求 DTO 在 `LubanAgentCore/Protocol/Dtos/AuthDtos.cs`（已有 `UnlockAccountRequest / SetRoleRequest / ResetPasswordRequest / DeleteUserRequest / ResetPasswordResult`，无 `LockAccountRequest`）。
- `ProfileSummaryDto`（`Models/ProfileContracts.cs:37-52`）为 **15 个位置参数**（`UserId … CredentialCount`），无锁定/失败次数字段；`WebProfileService.SummaryAsync`（85-100）按位置构造；前端 `AccountInfoTab.tsx` 查看他人时仅只读展示。

### 3.5 词元用量

- `WebSessionService.UsageDailyAsync(days, owner)`：`DailyUsageAggregator.NormalizeDays`（非正数→30，>365→365），`BuildPoints` 固定按天补零，无「全部」「今日」语义；`SessionRepository.GetUsageMessagesAsync(sessionIds, DateTime since)` 的 `since` 为**非空** `DateTime`（`SessionRepository.cs:579`），全库仅 `WebSessionService.cs:710` 一个调用方。
- `WebSessionService.UsageOverviewAsync(limit, owner)`：按 `UpdateTime` 倒序 `Take(take)` 后逐会话读**全部**消息并 `ToSessionUsage`，**无时间范围过滤**；`SessionUsageDto.Turns` 各轮带 `StartedAt`。`AuxUsageRepository.GetAsync(string? userId = null, DateTime? since = null)` 已有可选 `since`。
- `components/UsagePanel.tsx:48`（对话页「全部会话」用量面板）调用 `loadUsageOverview()` **不带任何参数**，依赖「全历史不过滤」语义；改 `UsageOverviewAsync` 时必须保持缺省不过滤，否则会改变该面板数字。
- 前端 `web/src/pages/Profile/UsageTab.tsx`：
  - 区间只有 `[7,30,90]`，按钮用 `class="segmented-item"`，而 `styles.css` 只定义了 `.segmented .btn` 与 `.segmented .btn.active` → 筛选控件无样式，观感「乱」；
  - 会话表 `.table-head/.table-row` 无列模板（`grid-template-columns` 未定义），列错位/挤在一起；
  - `overview` resource 键仅 `ownerKey`（`UsageTab.tsx:26`）、不随区间刷新；无页面级空态；文案「按累计用量排序」与实际按更新时间倒序不符；
  - 占位 `.profile-view-target` 显示视角提示。

### 3.6 连接器

- Web 无连接器管理接口：`web/src/pages/Profile/ConnectorTab.tsx` 为静态说明。
- `LubanAgentCore/Services/Management/ConnectorManagementService.cs`：写操作**必须传 workspaceRoot**（写 `.luban-agent/connectors/<name>.json`），`TestAsync` 走 `ConnectorInstanceHost`。
- 框架 `LuBan.AIAgent/Connectors/ConnectorRegistry.cs`：声明来自 `IAppConfigReader.Connectors`（`ConfigManager` 每用户 `config.json`）再叠工作区文件（工作区覆盖、settings 逐键合并）；`IsEnabled` 工作区优先、否则 `config.Enabled`；`GetDeclared()` 为**私有**方法，不要从产品侧调用或扩展，只能通过 `IAppConfigReader.Connectors` 注入声明。`ConnectorConfig` 在 `LuBan.AIAgent.Configuration` 命名空间。
- 框架 `ConnectorFactoryRegistry.cs`：注册项 `ConnectorFactoryRegistration(ProviderKey, Func<ConnectorBuildContext, IConnector> Factory, DisplayName?)` 公开；`ConnectorInstanceHost.GetOrCreate` 按实例名缓存 Lazy 单例（首次构造参数生效，后续变更不重建），`Root` 暴露根容器；`ConnectorBuildContext` 为 **required 属性**对象初始化器（`Name / ProviderKey / Services` 必填，`Settings = ConnectorSettings.Empty`、`Configuration` 可选）；`ConnectorSettings` 构造接收 `IDictionary<string,string?>?`，内部重建为 `OrdinalIgnoreCase` 字典；`IConnector` 有 `InitializeAsync` / `McpExposures` / `IAsyncDisposable`（`DisposeAsync`）。
- 凭据：`LubanAgentCore/Security/CredentialStore.cs` 为**单例**（`Program.cs:189-190` `AddSingleton<CredentialStore>()` + `ReplaceSingleton<ICredentialStore>`），构造 `(UserContextRegistry users, ICredentialKeyAliases? aliases = null)`；`Config` 固定读 `LocalUserDefaults.DefaultUserId` 的配置 `Integrations`（不按用户）；`GetAsync` 归一 key 后 `Config.GetIntegration ?? ReadLegacyIntegration`，否则环境变量。云效 PAT 键 `connector:<实例名>:token`（`CredentialKeys.ForConnectorToken`），组织 ID 键 `connector:yunxiao:organizationid`（`AliyunCredentialKeyAliases`，仅默认实例名 `yunxiao` 有旧键/环境变量别名）；`ConfigurationYunxiaoCredentialProvider.GetPatAsync(name)` 走 `ICredentialStore.GetAsync`；`YunxiaoSettingsService`（单例）`SaveAsync` **固定**写 `AliyunCredentialKeyAliases.DefaultTokenKey`（`connector:yunxiao:token`）与 `DefaultOrganizationIdKey` 到 `ICredentialStore`，`OrganizationId` 兜底在进程共享单例 `YunxiaoApiOptions`。
- 框架 `ConnectorSettingsSecurityValidator.Validate(IEnumerable<KeyValuePair<string,string?>>)` **返回 `string?` 错误文案**（合规返回 null，不抛异常）：疑似令牌参数必须写 `$credential:<键>`，不得明文。

### 3.7 工作区共享

- `LubanAgentCore/Entities/DbWorkspace.cs`（表 `ai_workspace`）**无可见性列**；`WorkspaceInfo` 有 `Visibility / PublishedAt / IsReadOnly`，但 `Visibility` 目前只由 `DbLlmWikiMeta` 回填（`WorkspaceManager.ApplyMeta`）。
- `LubanAgentCore/Services/WorkspaceManager.cs`：
  - `GetUserWorkspacesAsync` 只返回 `_repo.GetUserWorkspacesAsync(_userId)` 中 `IsAccessibleAsync` 通过的（本人登记）；
  - `GetVisibleWorkspaceAsync` 只额外支持「他人公共**知识库**」只读；
  - `GetWorkspaceAsync` 仅本人登记且可访问；`TouchAsync` 内部用 `_repo.GetByWorkspaceIdAsync(workspaceId, _userId)`，未命中抛「工作区不存在」；
  - `SetLlmWikiVisibilityAsync` 仅知识库；`WorkspaceRepository` 无可见性更新方法。
- `WebSessionService.CreateAsync`（211-219）：`workspace.IsReadOnly && Type != LlmWiki` → 404。
- `WebWorkspaceService.CreateAsync`（505-533）：`GetUserWorkspacesAsync().FirstOrDefault(IsSameRoot)` 命中即复用；根目录已被他人登记 → 409「当前版本不支持共享工作区」；`WithReusedFlag`（835-851）手工平铺 `WorkspaceDto` 的 9 个字段，新增字段须同步。
- `LubanAgentCore/Hosting/CoreSeams.cs` `CoreWorkspaceResolver.ToDescriptor`（33-48）设 `ReadOnly = ws.IsReadOnly`；产品侧扩展 `PluginSessionExtension`、`ConnectorSessionExtension` 在 `ReadOnly` 时跳过工作区插件 / 连接器加载。
- **`GetWorkspaceAsync` 现有调用面**（扩展语义前必须逐点确认）：
  - 读/浏览：`WebFileService.ReadAsync/DownloadAsync/ListAsync`、`WebFileEditService.ReadAsync`、`WebFileSearchService.cs:57`、`WebAgentService.cs:174`、`WebAgentsMdService.InfoAsync`、`WebSessionService.ResolveSessionRootPathAsync`（1250，会话附件根路径）、`WebAttachmentService.UploadAsync`（97）、`WebWorkspaceService.TouchAsync`（269）、`WebWorkspaceService.AuthorizeAsync/EnsureConfigAsync`（1602/1632）、`WorkspaceGitService.cs:1372`（`ResolveWorkspaceRootAsync`，Git 读写共用）、`SettingsScope.ResolveAsync`（46，被 `WebRuleService/WebSkillService/WebMcpService` 用作工作区文件作用域根）、`WebLlmWikiService`（170/226/626，均知识库专用，普通工作区回退不影响）。
  - 写：`WebFileEditService.SaveAsync`（138）、`WebFileManageService.ResolveWorkspaceAsync`（460，被 CreateFile/CreateDirectory/Rename/Move/Delete 共用）、`WebAgentsMdService.GenerateAsync/SaveAsync`（99/236）、`WorkspaceGitService` 写内核（`Commit/Push/Pull/Checkout/ResolveConflict/FinishConflict/Undo/Ignore`，经 `ResolveRootAsync`/`ResolveRepoAsync` 解析根）。
  - Core/CLI：`AgentHostBuilder.cs:355`、`PluginHostContext.cs:122`、`SkillCatalogService.cs:95`、`LlmWikiManagementService.cs:341`、`WorkspaceManagementService.cs:76`、`LubanAgentCli` 两处；`HttpWorkspaceManager.GetWorkspaceAsync`（远程 CLI 经 HTTP）。
- **`GetUserWorkspacesAsync` 现有调用方**：Web 侧 `WebWorkspaceService.ListAsync(189)` / `CreateAsync(506)`、`WebSystemService.BootstrapAsync(53)`、`WebSessionResolver.cs:112`（无会话补建时选最近活跃工作区）、`WebSessionService.ClearAllAsync(1087)`（校验可清工作区）、`WebWorkspaceCacheService.ScanAsync/CleanAsync(48/94)`、`YunxiaoInitService.cs:59`；Core 侧 `AgentHostBuilder.cs:327`（启动默认工作区）、`WorkspaceManagementService.cs:47`、`WorktreeReconciler.cs:100`、`LubanAgentCli/App/StartupWorkspaceResolver.cs:102`、`HttpWorkspaceManager.cs:74`；测试假实现 `ManagementServiceUnitTest.cs:617`、`SkillCatalogServiceUnitTest.cs:169`。
- 工作区页签 `web/src/pages/settings/WorkspaceTab.tsx`（已读全文）：授权目录、生成配置目录、AGENTS.md 生成/保存表单；由 `Profile` 的 `workspace` 页签挂载。
- `web/src/pages/SessionList.tsx`：`.project-head`（371-529）位于 `.home-scroll` 之上，`.home-scroll`（531）内先是搜索区（532-641），再是 `.session-list-body`（643）；项目信息面板应挂在 `.home-scroll` 内、搜索区之前（`searchActive()` 时隐藏）。

### 3.8 数据与用量 / 用户页签 / 图标

- `WebSessionService.GlobalStatsAsync`、`ClearAllAsync`、`WebWorkspaceCacheService.ScanAsync/CleanAsync` 均**无管理员校验**；前端仅 `DataTab.tsx` 调用（`lib/settings.ts` 的 `globalStats/workspaceCacheScan/clearAllSessions/workspaceCacheClean`）。
- `WebApi.RequireAdminAsync()`（`Hosting/WebApi.cs:232-245`）：`IsBearerRequest` 直接返回 true（宿主固定令牌 / `HttpSessionManager` 远程 CLI 调 `/session/globalStats` 走 Bearer，不受管理员校验影响）；浏览器登录令牌按 `ValidateAsync(claims) is { IsAdmin: true }` 判定。`RequireBuiltInAdminAsync(message)` 同理，Bearer 放行。
- `tabs.ts`：`users` 页签与 `pages/settings/UsersTab.tsx` 仅被 `Profile/index.tsx` 使用（角色/密码/锁定/删除操作已有 `stores/auth.ts`）；`Profile/index.tsx` 仅 `selectedUserLabel`（86-91，随 `.profile-view-target` 一并删除）、`needWorkspace/workspaceScope/workspaceLabel/projects` 属于 workspace 页签分支。
- `web/src/components/Icons.tsx`：`paths` 注册表，已有 `plug`；无 `connector` / `mcp` 图标；`tabs.ts` 中 connector 与 mcp 都用 `terminal`。

## 4. 目标页签与权限矩阵

| 页签 | 普通用户（两栏） | 管理员 | 第二栏 | 数据 / 管理规则 |
|------|------------------|--------|--------|-----------------|
| 供应商 provider | 本人配置 | 三栏，选中用户后读写该用户配置 | 有（`userScoped`） | 不共享；普通用户只管自己 |
| 模型 model | 本人配置 | 三栏，同上 | 有 | 不共享 |
| 账号 account | 本人资料与自助改密/注销 | 三栏，选中用户后查看 + 重置密码/锁定解锁/删除/设角色 | 有 | 不能操作自己；内置管理员受保护 |
| 词元用量 usage | 本人 | 三栏；未选=全部用户，选中=该用户 | 有 | 只读统计；时间范围统一作用于全页 |
| Git 凭据 git-credentials | 本人 | 三栏；未选=全部用户，选中=该用户 | 有 | 选中他人只读（现状保留） |
| 连接器 connector | 两栏：本人 + 公开/内置共享（只读） | 三栏，选中用户后管理该用户连接器 | 有 | 本人/管理员可管；他人只读 |
| 规则 rule | 两栏：内置 + 公开 + 自己；自己的可管 | 两栏：全部条目；管理员可管 | 无 | 行内归属徽标「内置 / 用户」 |
| 技能 skill | 同上 | 同上 | 无 | 同上 |
| MCP mcp | 同上 | 同上 | 无 | 同上；图标改圆弧 + MCP 字样 |
| 工作区 workspace | **页签移除** | 信息与操作移到项目会话列表顶部 | — | 创建者/管理员可改；共享非创建者只读 |
| 通知 notify / 桌宠 desk-pet | 两栏 | 两栏 | 无 | 不变 |
| 数据与用量 data | 不可见（`adminOnly` + 后端 403） | 两栏 | 无 | 仅管理员 |
| 用户 users | **页签移除** | — | — | 功能并入账号页 |
| 邀请码 invites / 根目录 roots | 不可见 | 两栏 | 无 | 各自专属副标题 |

布局仍由 `Profile/index.tsx` 的 `showUsersColumn = isAdmin() && activeTab().userScoped` 驱动，两栏/三栏均复用 `SideResizer`。**删除 `.profile-view-target` 区块**，第三栏内容自身即反映当前视角。

## 5. 通用实现约定

### 5.1 视角归一（复用既有纯函数）

所有跨用户 Web 服务统一写：

```csharp
var isAdmin = await WebApi.RequireAdminAsync().ConfigureAwait(false);
var targetUserId = WebProfileService.ResolveTargetUserId(WebApi.UserId, isAdmin, request.OwnerUserId);
await using var scope = WebApi.Runtime.CreateRequestScope(targetUserId);
```

- 归一路由/服务方法与前端调用不信任客户端 owner：非管理员传入 `OwnerUserId` 被忽略，归一到本人。
- 仅管理员且 `targetUserId != WebApi.UserId` 时，先经 `AgentUserRepository.GetByUserIdAsync(targetUserId)` 校验用户存在，否则 404「用户不存在」，避免为不存在的 id 写入配置。
- 聚合视角（未选用户 = 全部用户）沿用 `WebProfileService.IsAllOwnerScope(isAdmin, owner)`，仅用量与 Git 凭据使用。

### 5.2 共享可见性（复用 `CapabilityVisibility`）

`private`（仅归属人）/ `public`（所有登录用户可读）/ `system`（内置，仅管理员可设置，所有人只读）。`CapabilityVisibility.IsOpen / CanRead / CanWrite` 直接复用，不新造枚举。

## 6. 逐项设计

### 6.1 供应商（需求 1）与 6.2 模型（需求 2）——管理员按用户代管

不改数据存储（仍是每个用户 `config.json` 的 `provider.list / provider.selected / model.profiles / model.capabilities / model.defaults`，由 `UserContextRegistry.GetOrCreate(owner).Config` 承载）。

**接口契约**

- `Models/ProviderContracts.cs`：给以下 DTO 增加 `public string? OwnerUserId { get; init; }`，并同步 `ProviderTab/ModelTab` 提交体：
  - `ProviderSaveRequest`、`ProviderDeleteRequest`、`ModelSelectRequest`、`ModelTargetRequest`、`ModelAddRequest`、`ModelProfileSaveRequest`、`ModelRenameRequest`。
- GET 路由增加 `owner` 查询参数（经 `ProviderController` 透传）：
  - `/provider/list?owner=`、`/provider/models?providerId=&owner=`、`/provider/selection?owner=`、`/provider/model/list?providerId=&owner=`、`/provider/model/profile?providerId=&modelId=&owner=`。
  - `/provider/presets` 为内置预设，不变。
  - `ProviderController` 现有动作：`Selection / Select / Models / Presets / List / Save / Delete / ModelList / Profile / SaveProfile / Add / Rename / ModelDelete`，对应服务方法签名同步追加可选 `owner`（GET）或在 payload 中读 `OwnerUserId`（POST）。
  - 响应 `isSelected` 已由请求作用域内的 `GetSelection()` 计算（`WebProviderService.ListAsync:141`、`WebModelService.ListAsync:35`），作用域切到目标用户后自动反映该用户选中态，前端无需额外拼装。

**服务端**

- `WebProviderService`、`WebModelService` 各方法统一改为 §5.1 的归一模板：按 `isAdmin` +（GET 的 `owner` 或 POST 的 `request.OwnerUserId`）解析 `targetUserId`，用 `CreateRequestScope(targetUserId)` 取该用户的 `ConfigManager / ProviderService / ModelCapabilityService / ProviderRouter`。
- 管理员写入他人配置后，目标用户下次请求/会话构建时自然读到新配置（同一 `UserContextRegistry` 实例缓存，无需额外失效）。
- 行为边界：管理员在他人视角修改「选中模型」即改该用户的默认模型，**不能**改到管理员自己的 `selection()`；普通用户不受任何跨用户参数影响。

**前端**

- `Profile/tabs.ts`：`provider`、`model` 增加 `userScoped: true`。
- `lib/settings.ts`：供应商/模型相关函数增加可选 `owner?: string | null`；GET 拼 `owner` 查询参数；POST 在 body 里带 `ownerUserId: owner ?? undefined`。`selectModel(providerId, modelId, owner?)` 对应 POST `/provider/select`；`refreshModels(providerId, owner?)` 对应 GET `/provider/models`；新增 `getSelection(owner?)` 对应 GET `/provider/selection`。
- `ProviderTab.tsx` / `ModelTab.tsx`：
  - 读取 `profileViewUserId()` 作为 owner 键，资源以 `{ owner, ... }` 为 key，切用户自动重载；
  - 管理员且未选择用户（`isAdmin() && !profileViewUserId()`）时显示统一空态（新键 `profile.selectUser.title` / `profile.selectUser.sub`：「从左侧选择一位用户」「点击第二栏的用户后，这里显示并管理其配置」），不请求列表；
  - 保存/删除后按 `profileViewUserId()` 传入 owner；
  - `ProviderTab` 保存/删除后的 `refreshProviders()`（重拉管理员自己 bootstrap）保留无害，但列表以本页资源重载为准；
  - **`ModelTab` 代管他人时**：`setCurrent` 在 `owner` 非空（管理员选中他人）时改调 `settingsApi.selectModel(providerId, modelId, owner)` 并重载 `listModels(providerId, owner)`，**不调用** `stores/app.ts` 的 `selectModel`（它写全局 `selection()` signal + 弹 toast，且只对本人语义正确）；`owner` 为空时保持现状。`loadModels` 的 `refreshModels` 兜底分支按 `owner` 对应选择态计算 `isSelected`（用服务端返回的 `ModelItemDto.IsSelected`，或先 `getSelection(owner)`）；`isSelected` 展示以服务端模型项为准，不依赖 app-store `selection()`。

### 6.3 账号（需求 3）——管理员管理操作 + 角色并入

**手动锁定（后端新增）**

- `LoginLockoutPolicy` 增加（均为纯函数，可单测）：
  - `public static DateTime ManualLockUntil(DateTime nowUtc) => nowUtc.AddYears(100);`
  - `public static bool IsManuallyLocked(DateTime? lockedUntil, DateTime nowUtc) => lockedUntil is { } until && until > nowUtc.Add(LockoutDuration);`（自动锁定最长 30 分钟，到期时刻超过 now+30 分钟即判定为人工锁定）
  - `BuildLockedMessage`：先判 `IsManuallyLocked(lockedUntil, nowUtc)` → 返回「账号已被管理员锁定，请联系管理员解锁」；否则保持现有「密码错误次数过多，账号已锁定，请在 {minutes} 分钟后重试，或联系管理员解锁」。`LoginAsync` 的两处锁定分支（182-185、205-208）都调用 `BuildLockedMessage`，改这一处即可同时覆盖人工锁定与自动锁定。
  - 既有 `IsLocked` / `RemainingLockout` / `RemainingMinutes` / `NextLockedUntil` 不变。
- `UserAuthService` 增加 `Task<bool> LockAsync(string targetUserId)`：
  - 用户不存在 → `AuthException(404, "用户不存在")`；`IsBuiltIn` → `AuthException(400, "内置管理员不可锁定")`；
  - 调 `_users.SetLoginLockAsync(userId, LoginLockoutPolicy.MaxFailedAttempts, LoginLockoutPolicy.ManualLockUntil(_time.GetUtcNow().UtcDateTime))`，返回 true。
  - 说明：写 `FailedLoginCount = MaxFailedAttempts` 并给出 `LockedUntil`，因此已有 `UnlockAsync`（`FailedLoginCount == 0 && LockedUntil is null` 才返回 false）可直接清除人工锁定，无需另写解锁方法。
- `UserAuthService.ValidateAsync`：条件加上 `|| LoginLockoutPolicy.IsManuallyLocked(user.LockedUntil, _time.GetUtcNow().UtcDateTime)`——人工锁定即刻作废该用户已有令牌（含正在使用的浏览器会话；未做人工锁定时自动锁定行为保持不变，不改变现有 30 分钟锁定期间已签发令牌仍可用的语义）。
- `UserAuthService.LoginAsync`：锁定分支在密码校验之前，人工锁定用户必然命中 429 + 人工锁定文案，不会走到 188-193 的自动清零分支；账号被解锁后 `ClearLoginFailureAsync` 清零恢复。
- `WebAuthService.LockAsync(string payload)`：`EnsureAdminAsync`；拒绝操作自己（400「不能锁定自己」）；读 `LockAccountRequest { UserId }`（新增在 `LubanAgentCore/Protocol/Dtos/AuthDtos.cs`，与 `UnlockAccountRequest` 同风格）；`AuthException` 转 `WebApi.FailJson(ex.Code, ex.Message)`；成功返回 `{ locked = true }`。
- `AuthController`：`[HttpPost] Lock(string payload)` → `WebAuthService.LockAsync`（与 `Unlock` 并列）。
- 注意：`WebApi.RequireAdminAsync / RequireBuiltInAdminAsync` 走 `ValidateAsync`，被人工锁定的管理员账号其已签发令牌立即失效（符合预期）。

**概览字段**

- `ProfileSummaryDto`（`Models/ProfileContracts.cs`，当前 **15 个位置参数**）末尾追加 `DateTime? LockedUntil = null, int FailedLoginCount = 0`（变 17 参）；`WebProfileService.SummaryAsync`（85-100）按位置追加 `user.LockedUntil, user.FailedLoginCount`。
- 前端 `pages/Profile/account.ts` 的 `ProfileSummary` 同步 `lockedUntil: string | null; failedLoginCount: number;`。

**前端**

- `stores/auth.ts` 增加 `lockUser(userId: string): Promise<string | null>`（`POST /auth/lock`，失败返回错误文案，与 `unlockUser` 同风格）。
- `pages/Profile/AccountInfoTab.tsx`：
  - 仅当 `info() && !info()!.isSelf` 时渲染「管理操作」区（原「仅可查看」提示 `profile.account.otherReadOnly` 调整文案为「管理员正在查看其他用户的账号；可在此重置密码、锁定或删除该账号」）：
    - **重置密码**：`ConfirmActionDialog` 确认 → `resetPassword(userId)` → 弹窗一次性展示新密码（可复制；关闭后不再回显）；
    - **锁定 / 解锁**：`locked = lockedUntil && parseServerUtc(lockedUntil)! > new Date()`；未锁 → 确认后 `lockUser`；已锁 → 直接 `unlockUser`；成功后刷新概览与用户列表；
    - **设为管理员 / 设为普通用户**：仅 `currentUser()?.isBuiltIn && !info()!.isBuiltIn` 时显示（`setUserRole(userId, !info()!.isAdmin)`），文案随当前角色切换；
    - **删除账号**：危险确认框 → `deleteUser(userId)`；成功后 `setProfileViewUserId(null)` 并刷新用户列表；内置管理员禁用该按钮。
  - 内置管理员目标（`isBuiltIn`）的锁定/删除/角色按钮隐藏或禁用；自己（`isSelf`）不渲染管理操作区（沿用本人改密/注销入口）。
  - 组件新增 prop `onUsersChanged?: () => void`；`Profile/index.tsx` 传 `() => void refetchUsers()`。

### 6.4 词元用量（需求 4）——范围重做、空态、表格修复、去视角提示

**范围语义（后端）**

- 新类型（放在 `LubanAgentWebHost/Services/DailyUsageAggregator.cs`，纯函数可单测）：

```csharp
public readonly record struct UsageRange(int? Days, bool All)
{
    public bool IsToday => Days == 1;
    public bool IsUnbounded => All || Days is null;   // 不过滤
    public DateTime? Since(DateTime today) => Days is > 0 ? today.Date.AddDays(-(Days.Value - 1)) : null;
}

// 解析 range：today→Days=1 / 7d→7 / 30d→30 / all→All=true；
// 缺省、空白或非法 → null（未指定，走旧 days / 全历史语义）
public static UsageRange? ParseRange(string? range)
```

- **缺省语义（关键兼容点）**：`ParseRange(range) == null` 时：
  - `UsageDailyAsync` 走旧逻辑：`span = NormalizeDays(days)`（非正数→30，>365→365，缺省 30），响应 `range = null`；
  - `UsageOverviewAsync` **不过滤**（全历史），响应 `range = null`。原因：`components/UsagePanel.tsx:48` 调 `loadUsageOverview()` 不带参数且依赖全历史口径，缺省过滤会改变对话页面板数字。显式 `range=all` 同样不过滤，但响应 `range = "all"`。
- `DailyUsageAggregator` 增加 `BuildAllPoints(messages, today)`：无任何用量消息 → 返回空列表；否则从最早消息所在自然日补零到今天（`BuildPoints` 保持不变，`today` 参数沿用 `DateTime.Now`）。
- 轮次范围过滤抽成纯函数（放 `DailyUsageAggregator` 或新 `UsageOverviewFilter.cs`）：`FilterTurns(turns, DateTime? since)` → 只保留 `StartedAt >= since`（`since == null` 原样返回），`TotalTokens` 按剩余轮次重算；可单测「区间内轮次 / 合计 / 空会话剔除」。
- `UsageDailyDto` 末尾追加 `string? Range = null`（`today|7d|30d|all`；未传 range 时为 null）；`Days` 口径：非 all 时为实际窗口天数 `span`；`all` 时为 `points.Count`（无数据为 0）。
- `UsageOverview` 过滤细节：非 all 且显式指定 range 时，先按 `(s.UpdateTime ?? s.CreateTime) >= since` 过滤会话，再构建用量（避免旧会话挤占 `Take`）；`ToSessionUsage` 增加可选 `DateTime? since = null`，过滤 `Turns` 中 `StartedAt < since` 的轮次并重算 `TotalTokens`；过滤后无轮次的会话剔除；合计 `TotalSessions/TotalTurns/TotalTokens/Input/Cached/Reasoning/Output` 均按保留会话 / 轮次重算（口径变为区间内）；`LastInputTokens/TitleTokens` 仍取会话字段不改。`SessionUsageOverviewDto` 末尾追加 `string? Range = null`。
- `SessionRepository.GetUsageMessagesAsync(IReadOnlyCollection<string> sessionIds, DateTime? since)`：`since` 改为可空，`null` 时不加 `CreateTime >= since` 条件（全库唯一调用方是 `WebSessionService.cs:710`，同步改调用即可）。
- `WebSessionService.UsageDailyAsync(string? days, string? owner = null, string? range = null)`：
  - `parsed = ParseRange(range)`；`all = parsed is { All: true }`；`span = all ? 0 : parsed?.Days ?? NormalizeDays(days)`；`since = all ? null : DateTime.Today.AddDays(-(span - 1))`（`today` → `Days=1` → `since = 今日 00:00`）；
  - 取会话后 `GetUsageMessagesAsync(ids, since)`，全历史传 `null`；aux 仍 `AuxUsageRepository.GetAsync(scope, since)`（`since` 可空已支持）；
  - `points = all ? BuildAllPoints(messages, DateTime.Now) : BuildPoints(messages, span, DateTime.Now)`；`days` 字段：非 all 为 `span`，all 为 `points.Count`；
  - 响应 `Range = parsed is null ? null : range!.Trim().ToLowerInvariant()`。
- `WebSessionService.UsageOverviewAsync(string? limit, string? owner = null, string? range = null)`：
  - `parsed = ParseRange(range)`；仅当 `parsed is { All: false, Days: { } d }` 时算 `since = DateTime.Today.AddDays(-(d - 1))`，否则 `since = null`（缺省 / `all` 都不过滤，兼容 `UsagePanel`）；
  - 其余按上述 `FilterTurns` 与会话过滤口径；aux `GetAsync(scope, since)`；
  - 响应 `SessionUsageOverviewDto(..., Range = parsed is null ? null : range!.Trim().ToLowerInvariant())`。
- `SessionController`：`UsageOverview(string? limit, string? owner = null, string? range = null)`、`UsageDaily(string? days, string? owner = null, string? range = null)`。

**前端 `lib/usage.ts`**

- 导出 `type UsageRangeValue = 'today' | '7d' | '30d' | 'all'`；`rangeDays(range) => today:1 / 7d:7 / 30d:30 / all:0`。
- `loadUsageDaily(days, owner?, range?)`、`loadUsageOverview(limit = 200, owner?, range?)` 追加 `range` 查询参数；缺省不传时行为与现网一致（daily 30 天 / overview 全历史），`UsagePanel.tsx` 的旧调用不受影响。

**前端 `Profile/UsageTab.tsx` 重做**

1. 顶部工具条（替换原 section-head 右侧乱放的筛选）：

```tsx
<div class="usage-toolbar">
  <span class="usage-toolbar-label">{t('usage.range.label')}</span>
  <div class="segmented" role="group" aria-label={t('usage.range.label')}>
    <For each={USAGE_RANGES}>
      {(item) => (
        <button class="btn" classList={{ active: range() === item.key }} onClick={() => setRange(item.key)}>
          {t(item.labelKey)}
        </button>
      )}
    </For>
  </div>
</div>
```

   - 选项固定四项：`今日 / 7 天 / 30 天 / 全部`；复用现有 `.segmented .btn(.active)` 样式（`styles.css`），不再使用不存在的 `.segmented-item`；新增少量样式 `.usage-toolbar { display:flex; align-items:center; gap:10px; margin-bottom:14px; } .usage-toolbar-label { font-size:12px; color: var(--text-secondary, var(--text)); } .usage-toolbar .btn { min-width: 64px; }`。
2. 资源与区间联动：
   - 新增 `const [range, setRange] = createSignal<UsageRangeValue>('30d')`（默认 30 天，与现网一致）；
   - `daily` resource 键 `{ range, owner }` → `loadUsageDaily(rangeDays(range()), owner, range())`；
   - `overview` resource 键 `{ range, owner }` → `loadUsageOverview(200, owner, range())`（补上原先缺失的区间依赖）；
   - 区间作用于汇总卡、趋势图、模型分布、会话表**全页**。
3. 页面级空态：`isEmpty = !daily.loading && !overview.loading && !daily.error && totals().total === 0 && (overview()?.sessions?.length ?? 0) === 0` 时，仅保留工具条，下方显示 `<div class="usage-empty">`（图标 `grid` + `usage.empty.title`「所选时间范围内暂无用量数据」+ `usage.empty.sub`「可切换上方时间范围，或先发起一次对话」），不渲染空图表与空表。
4. 会话用量表格修复：
   - 列定义固定为 4 列：**会话 / 轮次 / 词元 / 最近活跃**；
   - 标记 `class="table usage-session-table"`，行/头加 `usage-session-row`；CSS：

```css
.usage-session-row { grid-template-columns: minmax(0, 1fr) 64px 112px 148px; }
.usage-session-table .usage-session-row > :nth-child(2),
.usage-session-table .usage-session-row > :nth-child(3) { text-align: right; font-variant-numeric: tabular-nums; }
.usage-session-table .usage-session-row > :nth-child(4) { color: var(--text-secondary, var(--text)); font-size: 12px; white-space: nowrap; }
```

   - 会话名 `cell-strong` 省略号 + `title`；时间用 `formatServerDateTime`（`lib/format.ts`）格式化；空列表 fallback 保持 `usage.sessions.empty`；
   - 文案修正：`usage.sessions.sub` 改为「按最近活跃时间排序，最多显示 20 个会话」，展示 `slice(0, 20)` 与文案一致；`usage.trend.sub / usage.model.sub` 的「所选区间」保留。
5. 趋势图：`UsageCharts.tsx` 的 `UsageTrendChart` 外层包横向滚动容器，点数很多（`全部`）时 SVG 最小宽度 `points.length * 14`（不挤压标签）。
6. 移除视角提示：见 §6.5。

### 6.5 Git 凭据（需求 5）与全局视角提示

- 删除 `Profile/index.tsx` 中 `settings-head` 内的 `.profile-view-target` 整块（同时满足需求 4c 与需求 5）。
- 同时删除随视角提示一并失效的 `selectedUserLabel`（`Profile/index.tsx:86-91`，删除后不再有引用，避免 TS 未使用变量报错）；`SettingsPane` 等其它引用不受影响。
- 从 14 个语言包移除不再使用的 `profile.viewAs.prefix`、`profile.users.allUsersView`；`profile.users.*` 其余键仍被 `UserListPane` 使用，保留。
- `GitCredentialsTab.tsx` 的数据与只读逻辑保持现状（`viewingOther` 只读提示在内容区，不属右上角提示，保留但文案改为 `profile.otherReadOnly` 现有文案）。

### 6.6 连接器（需求 6）——实例资产化、按用户/共享、凭据按归属解析、实例列表页

**数据模型**

- 新增实体 `LubanAgentCore/Entities/DbCapabilityConnector.cs`（表 `ai_capability_connector`，继承 `CapabilityEntityBase`）：
  - 复用基类：`OwnerUserId / Visibility / Name / Description / Enabled`；
  - 专有列：`Provider`（string，64：提供方键，如 `aliyunDevOps`）、`SettingsJson`（TEXT，可空：非敏感参数 JSON 键值对）。
- `DatabaseInitializer.EnsureCapabilityTables`：`InitTables<DbCapabilityRule, DbCapabilitySkill, DbCapabilitySkillFile, DbCapabilityMcp, DbCapabilityConnector>()`（显式建表，幂等）。
- 新增 `LubanAgentCore/Repositories/CapabilityConnectorRepository.cs`（沿用 `CapabilityMcpRepository` 风格）：
  - `GetByIdAsync(id)`、`GetByNameAsync(name)`（不含已删）、`ListByOwnerAsync(owner)`、`ListVisibleAsync(userId)`（`owner==user OR visibility IN (public, system)`）、`ExistsNameAsync(name, excludeId)`（**名称全局唯一，忽略大小写**——实例名是运行时 MCP 名与凭据键 `connector:<name>:*` 的地址，不允许跨用户重名）。

**连接器资产存储**

- 新增 `LubanAgentCore/Services/Management/ConnectorAssetStore.cs`（+ `IConnectorAssetStore`），职责：
  - `ListAsync(currentUserId, isAdmin, ownerFilter)`：非管理员 → 自己 + 公开 + 内置；管理员带 `ownerFilter` → 该归属全部；管理员不限 → 全部。返回 `ConnectorAssetItem { Id, Name, Provider, Description, Enabled, Visibility, OwnerUserId, OwnerUserName, CanWrite, Settings }`（`CanWrite = CapabilityVisibility.CanWrite(currentUserId, isAdmin, OwnerUserId)`；`OwnerUserName` 与 `CapabilityStore` 同口径从 `DbAgentUser` 批量取名，缺省回落 `OwnerUserId`）。
  - `ListVisibleConfigsAsync(currentUserId)`：供运行时装配，返回启用中的可见资产并映射为 `ConnectorConfig { Name, Provider, Enabled, Settings }`（`Settings` 用 `ConnectorSettings` 的 `OrdinalIgnoreCase` 字典语义重建）。
  - `SaveAsync(request, currentUserId, isAdmin)`：沿用 `CapabilityVisibility` 规则（非管理员只能管自己、不能设 `system`；管理员可代管任意归属）；校验名称非空、匹配 `^[A-Za-z][A-Za-z0-9._-]{0,63}$`（避免 `connector:<name>:<field>` 键解析歧义）且**全域唯一**；`Provider` 非空且经 `ConnectorFactoryRegistry.Has(provider)` 校验已注册（依赖注入 `ConnectorFactoryRegistry`）；`Settings` 经框架 `ConnectorSettingsSecurityValidator.Validate(settings)` 校验——**返回非空字符串即 400**（疑似令牌必须 `$credential:<键>`，不得明文）；
  - `DeleteAsync(id, currentUserId, isAdmin)`：`CanWrite` 校验后软删除；
  - `ConnectorSaveRequest`（WebHost/Models）：`Id, Name, Provider, Description?, Enabled, Visibility, OwnerUserId?, Settings?, Credentials?`；`Credentials` 为 `Dictionary<string,string?>`，键为完整凭据键（`connector:<实例名>:token` / `connector:<实例名>:organizationid`），值空或 `******` 表示不修改。
  - 凭据读写：归属用户的 `ConfigManager` 经 `UserContextRegistry.GetOrCreate(owner).Config` 取；保存时 `SetIntegration(key, value)`，删除连接器时清理该归属下 `connector:<实例名>:*` 全部键；读取只返回 `******` 掩码与键名——键集直接读归属用户 `Config.Integrations.Keys` 中 `connector:<name>:` 前缀的键，**不依赖** `CredentialStore.Keys`（后者仍只聚合默认用户，保留仅作旧提示用途）。
  - 新增 `LubanAgentCore/Security/ConnectorAssetOwnerLookup.cs`（单例，`Program.cs` 注册）：按实例名查 `ai_capability_connector`（未删）返回 `OwnerUserId`（无资产行返回 null）；实现用 `CapabilityConnectorRepository` 的 `Context.Queryable<DbCapabilityConnector>().Where(x => x.Name == name && !x.IsDelete).First()` **同步查询**（`CredentialStore.GetAsync` 为同步读取路径，避免在该路径 `.GetAwaiter().GetResult()` 异步查询）；实例名全局唯一保证至多一条。

**凭据解析按归属用户**

- `CredentialStore` 构造追加可选参数 `ConnectorAssetOwnerLookup? owners = null`（`Program.cs:189` 的 `AddSingleton<CredentialStore>()` 自动解析已注册的单例；`_owners` 为 null 时保持现状）；`Config` 由固定默认用户改为按 key 解析：

```csharp
private ConfigManager ConfigFor(string normalizedKey)
{
    // connector:<实例名>:<字段> → 归属用户的配置；查不到资产行回落默认用户（兼容旧文件式连接器）
    var owner = _owners?.FindOwnerByKey(normalizedKey);
    return _users.GetOrCreate(string.IsNullOrWhiteSpace(owner) ? LocalUserDefaults.DefaultUserId : owner).Config;
}
```

  - `GetAsync / Contains / SetAsync / ReadLegacyIntegration` 均按解析出的 `ConfigFor(normalizedKey)` 读写；`Keys` 保持聚合当前默认用户（仅设置页提示用途）。
  - `FindOwnerByKey` 解析规则：仅 `connector:` 前缀且能拆成 `connector:<name>:<field>`（首个 `:` 之后、最后一个 `:` 之前为 name）的键才查询；非连接器键（如 `git:*`）、格式不符、无资产行一律返回 null 回落默认用户。非默认实例名（如 `connector:yunxiao2:token`）没有 `AliyunCredentialKeyAliases` 旧别名/环境变量兜底，属预期。
- 效果：用户 B 使用 A 公开的连接器时，`$credential:connector:<A的实例>:token` 解析到 A 的 `Integrations`，不串到 B 或默认用户；Web 侧保存/删除凭据写 A 的 `Integrations`，与解析同一数据源。
- 与云效设置页的边界：`YunxiaoSettingsService` 固定用 `connector:yunxiao:token` / `connector:yunxiao:organizationid`；无名为 `yunxiao` 的资产行时读写回落默认用户（现状不变）；若存在名为 `yunxiao` 的资产行，`CredentialStore` 把该键路由到资产归属用户的配置（设置页写同一 key，也写入归属用户配置），但 `YunxiaoApiOptions.OrganizationId` 仍为进程共享——列入 §12 已知边界，不重构云效客户端。

**运行时装配（方案 A 的「装饰器按自己 + 公开装配」）**

- `CapabilityConfigReader`：构造函数追加可选参数 `IConnectorAssetStore? connectors = null`（放参数末尾、默认 null，既有 6 处测试构造调用不需改动）；`Connectors` 改为：

```csharp
public List<ConnectorConfig> Connectors => MergeConnectors(
    _inner.Connectors,
    _connectors?.ListVisibleConfigs(_currentUserId) ?? []);
// 以 _inner 为基（兼容既有每用户 config.json 声明），同名以 DB 资产行为准（覆盖 / 补齐）
```

- 注：框架 `ConnectorRegistry.GetDeclared()` 是**私有**方法，本方案不调用也不改框架；合并在 `CapabilityConfigReader`（实现 `IAppConfigReader.Connectors`）这一层完成，框架 `ConnectorRegistry` 仍按原逻辑消费 `IAppConfigReader.Connectors` + 工作区文件叠加。
- `AgentHostBuilder` 的 `AddScoped<IAppConfigReader>` 传入 `IConnectorAssetStore`（并在连接器相关 scoped 注册旁加 `services.AddScoped<IConnectorAssetStore, ConnectorAssetStore>()`）。运行时 `isAdmin=false`，管理员会话也只装配「本人 + 公开 + 内置」。
- 工作区 `.luban-agent/connectors/*.json` 仍由框架 `ConnectorRegistry` 在工作区文件层叠加（现有行为不变）；`ConnectorConfig.Enabled` 取资产行 `Enabled`，框架 `IsEnabled` 在工作区无覆盖时生效，因此资产行「启用」可控制会话是否加载。
- `ConnectorInstanceHost` 按实例名缓存首次构造：缓存按实例名全局共用，因此不同用户不允许同名连接器（已由名称全局唯一约束保证）；Web 修改已实例化连接器的参数/凭据，对**新建会话**是否重建取决于宿主实例生命周期（既有框架语义，本次不改框架）；测试连接不复用缓存实例（见下）。

**Web 层接口**

- 新增 `LubanAgentWebHost/Services/WebConnectorService.cs` + `LubanAgentWebHost/Controllers/ConnectorController.cs`：

| 方法 | 路由 | 说明 |
|------|------|------|
| GET | `/connector/providers` | 提供方列表 `{ key, displayName }`，来自 `ConnectorFactoryRegistry.ProviderKeys` + 注册项 `DisplayName` |
| GET | `/connector/list?owner=` | 按 §5.1 视角归一；每条带 `id/name/provider/providerDisplayName/description/enabled/visibility/ownerUserId/ownerUserName/canWrite/settings/credentialKeys[{key,masked}]` |
| POST | `/connector/save` | `ConnectorSaveRequest`；写资产 + 归属用户凭据；返回保存后的条目 |
| POST | `/connector/delete` | `{ id, ownerUserId? }`；软删资产 + 清理归属用户 `connector:<name>:*` 凭据 |
| POST | `/connector/test` | `{ id }`（或草稿 `{ name, provider, settings, ownerUserId }`）；仅 `CanWrite` 可调；返回 `{ ok, mcpCount, message }` |

- 测试连接实现：不复用 `ConnectorInstanceHost` 缓存（`ConnectorBuildContext` 为 required 属性对象初始化器，`Settings` 传 `new ConnectorSettings(settings)`）——`ConnectorFactoryRegistry.TryGet(provider, out var reg)` → `reg.Factory(new ConnectorBuildContext { Name = name, ProviderKey = reg.ProviderKey, Services = host.Root, Settings = new ConnectorSettings(settings), Configuration = configuration })` → `InitializeAsync` → 读 `McpExposures.Count` → `DisposeAsync`；异常转 `{ ok=false, mcpCount=0, message }`。凭据经单例 `CredentialStore` 按实例名归属解析，所以测试 A 的连接器用的是 A 的凭据；因归属依赖资产行，测试按 `{ id }` 走已保存资产（草稿测试 `{ name, provider, settings, ownerUserId }` 仅在资产行已存在时可用，否则提示先保存）。
- 管理员选中用户 X 时：list 返回 X 的全部连接器、`canWrite=true`；普通用户列表含他人公开/内置条目、`canWrite=false`（只读、不可测试）；`canWrite=false` 时服务端 `save / delete / test` 一律 403。

**前端 `Profile/ConnectorTab.tsx`（照抄 Git 凭据页形态）**

- 采用 `SettingsPane` 主从布局（同 `GitCredentialsTab.tsx`）：
  - 左侧条目：`label = name`，`sub = providerDisplayName`（停用加「· 已停用」，共享条目加「· 共享」）；新建按钮「新建连接器」；
  - 右侧表单字段：实例名（新建可填；已有只读）、提供方下拉（`connector/providers`）、显示说明、可见性（私有/公开/内置[仅管理员]）、启用开关、**参数**键值对编辑表（增删行）、**凭据**键值对（已有 `connector:<name>:*` 键以掩码显示，输入留空=不改；可新增「凭据键 + 值」）、操作按钮：保存 / 测试连接 / 删除（确认框）；
  - 只读视角（`canWrite=false`）隐藏保存/删除/测试，表单禁用；管理员未选用户时显示 `profile.selectUser.*` 空态；空列表显示 `connector.empty`；
  - 切换 `profileViewUserId()` 自动重载列表并回落选中项（仿 `GitCredentialsTab` 的 `createEffect`）。
- `lib/settings.ts` 新增 `listConnectors(owner?) / connectorProviders() / saveConnector(body) / deleteConnector(id, owner?) / testConnector(body)`；`lib/types.ts` 新增 `ConnectorItem / ConnectorProviderOption / ConnectorTestResult`。
- 图标：`Icons.tsx` 新增 `connector`（两段式插头/链环），`tabs.ts` 的 connector 图标改 `'connector'`。
- 已知边界：云效组织 ID 的运行时兜底仍由进程共享单例 `YunxiaoApiOptions.OrganizationId` 承载（本次不重构云效客户端），单组织部署不受影响；`YunxiaoSettingsService` 固定使用 `connector:yunxiao:token`，存在同名资产行时该键归属资产所有者（见 §12）；连接器资产仅存 Web 新建条目，旧 `config.json` / 工作区文件声明运行时仍生效但不出现在实例列表。
- 已知边界：`ConnectorInstanceHost` 按实例名缓存已构造实例（根容器单例，进程内共用）；通过 Web 修改连接器参数/凭据后，**已构造的缓存实例不会自动重建**，需宿主重启或等待宿主实现失效机制（本次不改框架），而「测试连接」总是新建临时实例、结果反映当前保存值。前端在表单保存后可提示「新建会话若未生效请重启宿主」或仅以测试连接结果为准（不新增框架能力）。

### 6.7 规则 / 技能 / MCP（需求 7）——两栏 + 归属徽标 + 图标

- `Profile/tabs.ts`：`rule / skill / mcp` **移除 `userScoped: true`**（管理员也不再有第二栏用户列表，恒两栏）；`mcp` 图标改 `'mcp'`。
- `RuleTab.tsx / SkillTab.tsx / McpTab.tsx`：
  - 列表请求改为 `capabilityApi.list(kind)`（不传 owner）；资源键只依赖 `reloadKey()`；删除对 `profileViewUserId()` 的列表过滤与 `emptyDraft().ownerUserId` 的视角预填（默认 `''`=自己）；管理员草稿的归属下拉（`capabilityApi.owners()`）保留。
  - 数据范围由后端保证（现状即正确）：普通用户 = 内置 + 公开 + 自己；管理员 = 全部。
  - 归属列改为归属徽标组件（新增 `pages/settings/OwnerBadge.tsx`，或与 `VisibilityBadge` 同文件导出）：
    - `visibility === 'system'` → 徽标「内置」；
    - 否则 → 徽标「用户」+ 名称（`ownerUserName || ownerUserId`）；
    - 可见性列仍用 `VisibilityBadge`（私有/公开/内置；现 `capability.visibility.system` 文案为「系统默认」，本轮不改其语义，仅在归属列新增 `capability.owner.builtin`「内置」）；
    - 不可写条目（`!canWrite`）操作列显示 `capability.readonly`（现状保留）；管理员对 `system` 条目的 `CanWrite` 为 true（管理员直通），保持现状不改。
    - 管理员归属下拉的数据来自 `capabilityApi.list(kind)` 返回的 `isAdmin`（决定是否请求 `capabilityApi.owners()`），与 `profileViewUserId()` 无关。
  - `styles.css` 增加 `.tag-owner-builtin` / `.tag-owner-user` 小徽标样式（沿用现有 `tag`/badge 配色变量）。
- 副标题：`profile.capabilityHint` 文案改为「内置与共享条目只读；你自己的条目可管理」。
- 图标：
  - `Icons.tsx` 新增 `mcp`（圆弧 + "MCP" 字样，24×24，`stroke=currentColor`，文字 `fill="currentColor" stroke="none"`，`font-size≈6`、`font-weight=700`、`text-anchor=middle`）：

```tsx
mcp: () => (
  <>
    <path d="M4.6 14.4a7.4 7.4 0 0 1 14.8 0" />
    <text x="12" y="17.6" text-anchor="middle" font-size="5.6" font-weight="700"
          fill="currentColor" stroke="none" font-family="ui-sans-serif, system-ui, sans-serif">MCP</text>
  </>
),
```

  - `Icons.tsx` 新增 `connector`（两段式插头/链环，参照截图 #2）：

```tsx
connector: () => (
  <>
    <path d="M9.6 14.4 14.4 9.6" />
    <path d="M7.4 11.6 6 13a3.2 3.2 0 0 0 4.5 4.5l1.4-1.4" />
    <path d="M16.6 12.4 18 11a3.2 3.2 0 0 0-4.5-4.5l-1.4 1.4" />
  </>
),
```

（路径按截图微调，保持 24×24 / `stroke-width=1.7` / 圆角端点，与 `paths` 现有图标一致。）

### 6.8 工作区（需求 8）——共享 + 信息迁到会话列表顶部

**数据与模型**

- `DbWorkspace` 新增列：

```csharp
[SugarColumn(ColumnDescription = "可见性", Length = 16, IsNullable = false)]
public string Visibility { get; set; } = WorkspaceVisibility.Private;
```

  - 语义：仅普通工作区（`WorkspaceTypes.Normal`）使用 `ai_workspace.Visibility`（`private|public`）；知识库仍由 `DbLlmWikiMeta.Visibility` 承载（不改）。旧库默认 `private`。
- `DatabaseInitializer`：新增 `EnsureWorkspaceColumns()`（照 `EnsureSessionMessageColumns` 写法：`existing = context.Ado.SqlQuery<string>("SELECT name FROM pragma_table_info('ai_workspace')"); if (existing.Count == 0) return;` 再 `EnsureColumn(context, "ai_workspace", existing, names, nameof(DbWorkspace.Visibility), "TEXT NOT NULL DEFAULT 'private'")`），在 `Initialize()` 入口链中调用（位置紧随 `EnsureCapabilityTables` 之后）。
- `WorkspaceRepository` 新增：
  - `UpdateVisibilityAsync(workspaceId, visibility, userId)`（只更新 `UserId == userId` 的本人登记行，返回受影响行数或 bool）；
  - `GetPublicNormalWorkspacesAsync(string? excludeUserId)`（`Type == Normal && Visibility == Public && !IsDelete`，可选排除本人）。

**`IWorkspaceManager` 语义路线（审查确定）**

**不改 `GetUserWorkspacesAsync` 语义**（保持「仅本人可访问」），避免 Core 及 Web 既有调用方（`AgentHostBuilder.cs:327`、`WorktreeReconciler.cs:100`、`WorkspaceManagementService.cs:47`、CLI `StartupWorkspaceResolver.cs:102`、`HttpWorkspaceManager.cs:74`、`WebSessionResolver.cs:112`、`WebSessionService.ClearAllAsync:1087`、`WebWorkspaceCacheService`、`YunxiaoInitService`）语义漂移。新增接口方法：

```csharp
/// 当前用户可见的工作区列表：本人可访问 + 他人公开的普通工作区（IsReadOnly = true）。
Task<IReadOnlyList<WorkspaceInfo>> GetListedWorkspacesAsync();
/// 切换普通工作区共享可见性：创建者双向；管理员仅可取消他人已公开的共享；其余返回 null。
Task<WorkspaceInfo?> SetWorkspaceVisibilityAsync(string workspaceId, bool isPublic, bool isAdmin);
```

- 需同步实现/桩：`WorkspaceManager`、`HttpWorkspaceManager`（`GetListedWorkspacesAsync => GetUserWorkspacesAsync()`，远程 CLI 不列共享；`SetWorkspaceVisibilityAsync` 回落 null，远程 CLI 不支持共享切换）、测试假实现 `ManagementServiceUnitTest.cs:617`、`SkillCatalogServiceUnitTest.cs:169`。

**`WorkspaceManager`**

- `ToWorkspaceInfo(DbWorkspace)`：增加 `Visibility = ws.Visibility`（`IsReadOnly` 保持 false；知识库随后由 `ApplyMeta` 覆盖 `Visibility`）；`WorkspaceInfo.Visibility` 注释更新为「普通工作区来自 `ai_workspace`，知识库来自元数据」。
- `GetListedWorkspacesAsync()`：`GetUserWorkspacesAsync()`（本人可访问）全部保留；再 `GetPublicNormalWorkspacesAsync(_userId)` 经 `WorkspaceRootsStore.IsDeniedPath(root, _userId)` 过滤后，`ToWorkspaceInfo` + `IsReadOnly = true` 追加（同 id 不重复；合并后按 `LastActiveAt ?? DateTime.MinValue` 倒序）。
- `GetVisibleWorkspaceAsync(workspaceId)`：本人分支不变；非本人分支在公共知识库判定前增加共享普通工作区分支：

```csharp
if (string.Equals(owner.Type, WorkspaceTypes.Normal, StringComparison.Ordinal)
    && string.Equals(owner.Visibility, WorkspaceVisibility.Public, StringComparison.Ordinal))
{
    if (WorkspaceRootsStore.IsDeniedPath(owner.RootPath, _userId)) return null;
    var shared = ToWorkspaceInfo(owner);
    shared.IsReadOnly = true;
    return shared;
}
```

- `GetWorkspaceAsync(workspaceId)`：本人分支不变；未命中时回退「他人公开普通工作区（`ToWorkspaceInfo(owner)` + `IsReadOnly = true`，过滤 `IsDeniedPath`）」。**不回退知识库**（知识库可见性继续走 `GetVisibleWorkspaceAsync`），避免影响现有知识库调用方；`_repo.GetByWorkspaceIdAsync(workspaceId, _userId)` 仍只查本人行。
- 新增 `SetWorkspaceVisibilityAsync(string workspaceId, bool isPublic, bool isAdmin)`：
  - 本人可访问的普通工作区 → `UpdateVisibilityAsync(id, isPublic ? Public : Private, _userId)` 并返回更新后的 `WorkspaceInfo`（`public` / `private` 双向）；
  - 管理员仅可**取消**他人已公开的普通工作区（`isPublic == false` 且当前 `Visibility == Public`）→ 按 owner 行更新为 `private`（`GetOwnerRecordAsync(id)` 取 owner 后传 owner 调 `UpdateVisibilityAsync`），规则与 `SetLlmWikiVisibilityAsync` 一致；
  - 其余返回 null（Web 层转 403/404）。
- 独立纯函数（与 `CanReadPublicLlmWiki` 并列，便于单测）：`CanReadSharedNormalWorkspace(DbWorkspace ws, string userId)` = `ws.Type == Normal && ws.Visibility == Public && ws.UserId != userId`（现有 `WorkspaceVisibilityPolicyUnitTest`「普通工作区即使公共也不可读」只约束 `CanReadPublicLlmWiki`，不受影响；新增本函数用例）。
- `TouchAsync` 不变（仍只按本人行更新）；共享只读工作区的「最近活跃」不写创建者记录（Web 层处理见下）。

**写权限守卫（新增 `LubanAgentWebHost/Services/WebWorkspaceWriteGuard.cs`）**

```csharp
// 已存在的工作区：null → 404「工作区不存在」；共享只读且非管理员 → 403「共享工作区仅创建者或管理员可修改」；可写返回 null
public static Task<ActionResult?> EnsureWritableAsync(string workspaceId)
```

内部 `CreateRequestScope(WebApi.UserId)` → `GetWorkspaceAsync(id)` → 空 404；`ws.IsReadOnly && !await WebApi.RequireAdminAsync()` → 403；否则 null。各处复用同一守卫与文案。

**接口与权限**

- `WorkspaceDto` 末尾追加 `string? Visibility = null, bool IsReadOnly = false`；
  - `WorkspaceMapping.ToDto(WorkspaceInfo)`（`Services/WorkspaceMapping.cs:32-41`）传 `workspace.Visibility, workspace.IsReadOnly`；
  - `WebWorkspaceService.WithReusedFlag`（835-851）手工平铺处补 `dto.Visibility, dto.IsReadOnly`；
  - `HttpWorkspaceManager.ToInfo`（289-299）同步映射 `Visibility`、`IsReadOnly`；`HttpLlmWikiManagementService.ToInfo`（157-167，`WorkspaceDto → WorkspaceInfo`）一并补；
  - 前端 `lib/types.ts` 的 `Workspace` 同步 `visibility?: 'private' | 'public'; isReadOnly?: boolean;`。
- `WorkspaceController` 新增 `[HttpPost] Visibility(string payload)` → `WebWorkspaceService.SetVisibilityAsync`：`WorkspaceVisibilityRequest { WorkspaceId, IsPublic }`；`WebWorkspaceService.SetVisibilityAsync`：空 id 400；`isAdmin = await WebApi.RequireAdminAsync()`；调 manager `SetWorkspaceVisibilityAsync`：返回 null 时先 `GetWorkspaceAsync` 判不存在 → 404「工作区不存在」、否则 403「无权修改该工作区的共享状态」；成功返回 `WorkspaceMapping.ToDto(updated)`；`lib/settings.ts` 增加 `setWorkspaceVisibility(workspaceId, isPublic)`。
- `WebWorkspaceService.CreateAsync`（505-533）：
  - 「既有工作区复用」改用 `GetListedWorkspacesAsync()` 判定：
    - 命中 `!w.IsReadOnly && IsSameRoot` → 现有复用逻辑（类型不同仍 409）；
    - 命中 `w.IsReadOnly && IsSameRoot` → 409「该工作区已由其他用户共享给你，请直接在项目列表中使用」，`reason = "shared"`；
  - 他人已登记根目录的 409 文案改为「该工作区已被其他用户登记；如需共用，请让创建者共享该工作区」（`reason = "in-use"` 保留）。
- `WebSystemService.BootstrapAsync(53)` 与 `WebWorkspaceService.ListAsync(189)` 改调 `GetListedWorkspacesAsync()`（`bootstrap().workspaces` 与 `/workspace/list` 均含共享只读项）；`WebWorkspaceService.SearchAsync(250)` 保持 `SearchByNameAsync`（仅本人）。
- `WebWorkspaceService.TouchAsync(269)`：`GetWorkspaceAsync` 命中 `IsReadOnly` 时直接返回 `{ touched = true }`，不调用 `manager.TouchAsync`（其内部按本人行查会抛「工作区不存在」）。
- `WebWorkspaceService.AuthorizeAsync(1602)` / `EnsureConfigAsync(1632)`：取到 workspace 后加 `ws.IsReadOnly && !await WebApi.RequireAdminAsync()` → 403（或先调 `WebWorkspaceWriteGuard`）。
- `RenameAsync(1561)` / `DeleteAsync(1531)`：保持仅创建者（仓储按 `userId` 限定，共享只读 id 会失败/404，不放开）。
- `WebSessionService.CreateAsync(211-219)`：判定改为 `if (workspace is null) return WebApi.FailJson(404, "工作区不存在");`——共享普通工作区允许新建会话（注释同步更新）。
- `WebAgentsMdService`：
  - `InfoAsync`：读取走 `GetWorkspaceAsync`（含共享只读），可查看；
  - `GenerateAsync(99)` / `SaveAsync(236)`：取到 workspace 后加 `ws.IsReadOnly && !await WebApi.RequireAdminAsync()` → 403「共享工作区仅创建者或管理员可修改」。
- `WebFileEditService`：`ReadAsync` 可读；`SaveAsync(138)` 增加只读守卫 403「共享工作区仅可查看」。
- `WebFileManageService`：`ResolveWorkspaceAsync(456)` 带回 `IsReadOnly`；CreateFile / CreateDirectory / Rename / Move / Delete 入口统一 `!await WebApi.RequireAdminAsync()` 时 403。
- `WorkspaceGitService`：读内核（`Repos / Status / Diff / Conflict / Branches / Log / GenerateMessage`）允许只读共享；写内核（`Commit / Push / Pull / Checkout / ResolveConflict / FinishConflict / Undo / Ignore`）入口加同一守卫（`GetWorkspaceAsync` 后 `IsReadOnly && !isAdmin` → 403；`WorkspaceRootResolver` 测试桩签名不变）。
- `SettingsScope.ResolveAsync(38-53)`：取到 workspace 后增加 `if (workspace.IsReadOnly) return (null, WebApi.FailJson(403, "共享工作区仅可查看"));`（服务旧文件型 `WebRuleService / WebSkillService / WebMcpService` 的工作区作用域，会写 `<ws>/.luban-agent/*`；不得写入他人共享工作区）。
- `WebAttachmentService.UploadAsync`：`workspaceId` 分支已有 `visible.IsReadOnly` → 404；`sessionId` 分支经 `ResolveSessionRootPathAsync → GetWorkspaceAsync` 对共享只读工作区可用，允许把对话附件写入共享工作区的 `<config>/temp/uploads`（应用管理的临时目录，见 §12 边界）。
- 读类（`WebFileService / WebFileSearchService / WebAgentService / WebAgentsMdService.InfoAsync / WebAttachmentService` 及会话附件路径解析 `ResolveSessionRootPathAsync`）因 `GetWorkspaceAsync` 语义扩展自动支持共享工作区浏览。
- `WebWorkspaceCacheService.ScanAsync / CleanAsync`、`WebSessionService.ClearAllAsync(1087)` 继续用 `GetUserWorkspacesAsync`（仅本人，不会触碰他人共享工作区；`allWorkspaces` 清空的是当前用户自己的全部会话，含其在共享工作区里创建的会话，不删他人会话）。
- `CoreWorkspaceResolver.ToDescriptor` 保持 `ReadOnly = ws.IsReadOnly`：共享工作区的会话不会加载原作者的插件贡献与工作区连接器（`PluginSessionExtension`、`ConnectorSessionExtension` 已按 `ReadOnly` 跳过），但会话本身可创建、可运行。

**前端：移除页签、信息上移到会话列表顶部**

- `Profile/tabs.ts`：删除 `workspace` 页签；`Profile/index.tsx` 删除 `WorkspaceTab` 引入/挂载、`needWorkspace`、`workspaceScope`、`workspaceLabel`、`projects`（`projectWorkspaces` 仅 workspace 分支使用，一并删除 import）、`requiresWorkspace` 相关分支（`ProfileTab.requiresWorkspace` 字段一并删除，当前仅 workspace 使用）。
- 删除 `web/src/pages/settings/WorkspaceTab.tsx`，把授权/配置目录/AGENTS.md 表单逻辑迁到新组件 `web/src/components/WorkspaceInfoPanel.tsx`（props：`{ workspaceId: string }`，内部按 `bootstrap()?.workspaces` 取最新工作区）。
- `SessionList.tsx`：在 `.home-scroll`（531）内、`<Show when={searchActive()}>`（532）之前挂载 `<Show when={project() && !searchActive()}>{(ws) => <WorkspaceInfoPanel workspaceId={ws().workspaceId} />}</Show>`（会话列表上方、项目头下方；搜索态不渲染，避免挤占结果区）。组件内容：
  - 信息行（chips）：根目录已显示在 `.project-head-sub`，这里显示：授权状态（已授权 / 未授权）、共享状态（私有 / 已共享）、共享只读提示（`isReadOnly` 时「共享工作区 · 仅可查看」）、Git 徽标沿用现有；
  - 展开按钮「工作区设置」（默认收起，减少对会话列表的占用）；展开后：
    - 「授权目录」（`authorizeWorkspace`）、「生成配置目录」（`ensureWorkspaceConfig`）：`canManage = !isReadOnly || isAdmin()`；
    - 「共享开关」：`canToggleShare = !isReadOnly`（创建者）；管理员对他人共享仅提供「取消共享」（`setWorkspaceVisibility(wsId, false)`）；
    - 「AGENTS.md」：所有者/管理员可生成/保存；`isReadOnly && !isAdmin()` 时只展示当前 AGENTS.md 信息（只读，不渲染表单/保存按钮）；
  - 操作成功后 `refreshWorkspaces()`；非创建者视角下管理按钮全部隐藏，仅展示信息 chips 与「查看 AGENTS.md」。

### 6.9 数据与用量（需求 9）——仅管理员

- `Profile/tabs.ts`：`data` 增加 `adminOnly: true`（普通用户侧栏不显示，直达 `#/profile/data` 也回退到第一个可见页签）。
- 后端加管理员校验（与前端隐藏形成双保险）：
  - `WebSessionService.GlobalStatsAsync`、`WebSessionService.ClearAllAsync`：开头 `if (!await WebApi.RequireAdminAsync()) return WebApi.FailJson(403, "仅管理员可访问");`；
  - `WebWorkspaceCacheService.ScanAsync / CleanAsync`：同上（两者本来就只用 `GetUserWorkspacesAsync` 的本人列表，不触碰他人工作区）。
  - 旁路说明：`WebApi.RequireAdminAsync()` 对 `IsBearerRequest`（宿主固定令牌、远程 CLI `HttpSessionManager.GetGlobalStatsAsync` 调 `/session/globalStats`）直接放行，**不受影响**；仅浏览器登录的普通用户令牌会收到 403。
  - 已核对前端调用方仅 `pages/settings/DataTab.tsx`（管理员页），不影响普通用户功能。

### 6.10 用户页签移除（需求 10）

- `Profile/tabs.ts`：删除 `users` 页签项。
- `Profile/index.tsx`：删除 `UsersTab` 引入与 `<Match when={activeTab().id === 'users'}>`。
- 删除 `web/src/pages/settings/UsersTab.tsx`（已 grep 确认仅 `Profile/index.tsx` 引用）；`stores/auth.ts` 的 `listUsers / resetPassword / setUserRole / unlockUser / deleteUser` 保留（第二栏用户列表与账号页管理操作使用）；`profile.users.*` 词条保留。

### 6.11 副标题（需求 11）与其余副标题

- `Profile/index.tsx` 的 `subtitle()` 增加按页签的映射：

```ts
const TAB_SUBTITLE_KEYS: Partial<Record<string, MessageKey>> = {
  invites: 'profile.subtitle.invites',
  roots: 'profile.subtitle.roots',
};
```

  解析顺序：能力类页签 → `profile.capabilityHint`；命中 `TAB_SUBTITLE_KEYS` → 对应副标题；否则 `profile.subtitle`。
- 新增中文词条（`i18n/locales/zh-CN.ts`）：
  - `profile.subtitle.invites`: 「管理注册邀请码：创建、作废与查看」
  - `profile.subtitle.roots`: 「管理可用于登记工作区的根目录」
- 同步其余 13 个语言包（沿用上一阶段的批量脚本方式，放 `.luban-agent/temp/` 不进仓库源码）。

## 7. 数据模型与迁移汇总

| 变更 | 位置 | 迁移 / 兼容 |
|------|------|-------------|
| 新表 `ai_capability_connector` | `LubanAgentCore/Entities/DbCapabilityConnector.cs` + `CapabilityConnectorRepository.cs` | `DatabaseInitializer.EnsureCapabilityTables` 显式 `InitTables<..., DbCapabilityConnector>`（幂等） |
| 新列 `ai_workspace.Visibility`（默认 `'private'`） | `DbWorkspace.cs` | `DatabaseInitializer.EnsureWorkspaceColumns()`（在 `Initialize()` 入口链调用）显式 `EnsureColumn`；旧数据默认私有，不影响现有工作区 |
| 连接器凭据键 `connector:<name>:*` | 各归属用户 `config.json:Integrations` | 未登记资产行的键回落默认用户（保持旧文件式连接器可用）；`ConnectorAssetOwnerLookup` 同步查库 |
| 连接器资产存储 DI | `AgentHostBuilder`（`AddScoped<IConnectorAssetStore, ConnectorAssetStore>()`）、`Program.cs`（`AddSingleton<ConnectorAssetOwnerLookup>()`，`CredentialStore` 构造可选注入） | `CredentialStore` 新参数默认 null，未注册时行为与现状一致 |
| `IWorkspaceManager` 新增 2 个方法 | `WorkspaceManager`、`HttpWorkspaceManager`（回落本人列表 / null）、两处测试假实现 | 不改现有 `GetUserWorkspacesAsync` 语义；全部调用方零迁移 |
| 旧连接器声明（每用户 `config.json` / 工作区 `.luban-agent/connectors`） | 不变 | 运行时仍与 DB 资产合并（DB 同名优先）；不出现在实例列表（边界见 §12） |
| 无数据迁移脚本 | — | `WorkspaceShareMigrator` 等现有迁移保持不动 |

## 8. 接口清单

| 方法 | 路由 | 变更 | 权限 |
|------|------|------|------|
| GET | `/provider/list`、`/provider/models`、`/provider/selection`、`/provider/model/list`、`/provider/model/profile` | 增加 `owner` 查询参数 | 管理员可指定 owner；非管理员忽略 |
| POST | `/provider/save`、`/provider/delete`、`/provider/select`、`/provider/model/add`、`/provider/model/rename`、`/provider/model/delete`、`/provider/model/saveProfile` | 请求体增加 `ownerUserId` | 同上 |
| GET | `/profile/summary` | 响应增加 `lockedUntil`、`failedLoginCount` | 现状（owner 归一见 `WebProfileService`） |
| POST | `/auth/lock`（新） | `LockAccountRequest { userId }` → `{ locked }` | 仅管理员；不能锁自己/内置管理员 |
| GET | `/session/usageDaily`、`/session/usageOverview` | 增加 `range`（`today\|7d\|30d\|all`），响应增加 `range`；`overview` 缺省仍不过滤 | 现状（owner 归一见 `WebProfileService`） |
| GET/POST | `/connector/providers`、`/connector/list`、`/connector/save`、`/connector/delete`、`/connector/test`（新） | 连接器实例 CRUD + 测试 | 列表按可见性；写/测试要求 `CanWrite`，否则 403 |
| POST | `/workspace/visibility`（新） | `{ workspaceId, isPublic }` → `WorkspaceDto` | 创建者；管理员仅可取消他人共享；其余 403 |
| POST | `/workspace/authorize`、`/workspace/ensureConfig`、`/workspace/agents-md/generate`、`/workspace/agents-md/save`、文件编辑/管理、`/git/*` 写接口、旧设置页工作区作用域 | 增加共享只读守卫 | 创建者或管理员；共享非创建者 403 |
| GET/POST | `/workspace/list`、`/system/bootstrap`、`/workspace/…` 读接口 | 列表（`GetListedWorkspacesAsync`）包含他人共享工作区（`isReadOnly`）；`WorkspaceDto` 增加 `visibility/isReadOnly` | 现状 + 可见性 |
| GET/POST | `/session/globalStats`、`/session/clearAll`、`/workspace/cache`、`/workspace/cacheClean` | 增加管理员校验（Bearer / 宿主令牌放行，浏览器普通用户 403；前端仅 `DataTab.tsx` 调用，CLI 走 Bearer 不受影响） | 仅管理员，否则 403 |
| GET | `/capability/list`、`get`、`owners` 等 | 行为不变（两栏后前端不传 owner） | 现状 |

## 9. 前端改动清单

| 文件 | 改动 |
|------|------|
| `pages/Profile/tabs.ts` | provider/model/connector 加 `userScoped`；rule/skill/mcp 去掉 `userScoped`；删 workspace、users；data 加 `adminOnly`；connector→`connector` 图标、mcp→`mcp` 图标；删 `requiresWorkspace` 字段 |
| `pages/Profile/index.tsx` | 删 `.profile-view-target`、`selectedUserLabel`、`projects/projectWorkspaces`、`needWorkspace/workspaceScope/workspaceLabel`、`WorkspaceTab`/`UsersTab` 引入与渲染；`subtitle()` 支持 invites/roots 专属副标题；给 `AccountInfoTab` 传 `onUsersChanged` |
| `pages/Profile/AccountInfoTab.tsx` | 他人视角管理操作区（重置密码/锁定解锁/角色/删除）+ 一次性密码弹窗 + 刷新回调 |
| `pages/Profile/ConnectorTab.tsx` | 重写为 `SettingsPane` 主从实例列表（列表 + 表单 + 参数/凭据 + 保存/删除/测试 + 只读态/空态） |
| `pages/Profile/UsageTab.tsx` | 工具条四档范围（今日/7 天/30 天/全部）、资源随范围重载、页面级空态、会话表列模板与时间格式化、文案修正 |
| `pages/settings/ProviderTab.tsx`、`ModelTab.tsx` | 接 `profileViewUserId()` 作为 owner、按视角重载、未选用户空态、请求带 owner；`ModelTab` 代管他人时「设为默认」改走 `settingsApi.selectModel(providerId, modelId, owner)`、不污染 app-store `selection()`，`isSelected` 以服务端返回为准 |
| `pages/settings/{RuleTab,SkillTab,McpTab}.tsx` | 去掉按视角的列表过滤；归属列换 `OwnerBadge`（内置/用户） |
| `pages/settings/OwnerBadge.tsx`（新） | 归属徽标组件 |
| `pages/settings/GitCredentialsTab.tsx` | 不改逻辑（仅右上角提示被 `Profile` 移除） |
| `pages/settings/WorkspaceTab.tsx` | 删除，逻辑迁入 `components/WorkspaceInfoPanel.tsx` |
| `pages/settings/UsersTab.tsx` | 删除 |
| `components/WorkspaceInfoPanel.tsx`（新） | 会话列表顶部的工作区信息与操作面板（只读/可管/共享开关/AGENTS.md；从 `WorkspaceTab.tsx` 迁入授权/配置/AGENTS.md 逻辑） |
| `pages/SessionList.tsx` | 在 `.home-scroll` 内、搜索区之前挂载 `<Show when={project() && !searchActive()}>` 的 `WorkspaceInfoPanel` |
| `components/Icons.tsx` | 新增 `connector`（两段式插头/链环）、`mcp`（圆弧 + MCP 字样） |
| `components/UsageCharts.tsx` | `UsageTrendChart` 支持点数很多时横向滚动（最小宽度） |
| `lib/settings.ts` | provider/model 函数加 owner（含 `/provider/selection`、`/provider/models`）；新增 connector API、`setWorkspaceVisibility` |
| `lib/usage.ts` | `UsageRangeValue`、`range` 参数 |
| `lib/types.ts` | `Workspace` 加 `visibility/isReadOnly`；新增连接器相关类型 |
| `lib/account.ts` / `pages/Profile/account.ts` | `ProfileSummary` 加 `lockedUntil/failedLoginCount` |
| `stores/auth.ts` | 新增 `lockUser` |
| `styles.css` | `.usage-toolbar`、`.usage-session-row` 列模板、`.usage-empty`、`.tag-owner-*` |

## 10. i18n 键清单（zh-CN 真源 + 13 语言包同步）

新增：

- 布局/空态：`profile.selectUser.title`、`profile.selectUser.sub`
- 副标题：`profile.subtitle.invites`、`profile.subtitle.roots`
- 账号管理：`profile.account.manageTitle`、`profile.account.resetPassword`、`profile.account.lock`、`profile.account.unlock`、`profile.account.setAdmin`、`profile.account.setNormal`、`profile.account.delete`、`profile.account.resetResultTitle`、`profile.account.resetResultHint`、`profile.account.lockConfirm`、`profile.account.deleteConfirm`、`profile.account.actionDone`
- 用量：`usage.range.label`、`usage.range.today`、`usage.range.7d`、`usage.range.30d`、`usage.range.all`、`usage.empty.title`、`usage.empty.sub`、`usage.table.active`（最近活跃）
- 连接器：`connector.new`、`connector.empty`、`connector.name`、`connector.provider`、`connector.providerPlaceholder`、`connector.visibility`、`connector.enabled`、`connector.description`、`connector.settings`、`connector.settingsAdd`、`connector.credential`、`connector.credentialAdd`、`connector.credentialKeep`、`connector.save`、`connector.saved`、`connector.deleted`、`connector.test`、`connector.testing`、`connector.testOk`、`connector.testFail`、`connector.deleteTitle`、`connector.deleteMessage`、`connector.requiredName`、`connector.requiredProvider`、`connector.readonly`
- 工作区面板：`workspace.panel.title`、`workspace.panel.expand`、`workspace.panel.collapse`、`workspace.panel.authorized`、`workspace.panel.unauthorized`、`workspace.panel.private`、`workspace.panel.shared`、`workspace.panel.readonly`、`workspace.panel.share`、`workspace.panel.unshare`、`workspace.panel.shareConfirm`、`workspace.panel.unshareConfirm`、`workspace.panel.sharedToast`、`workspace.panel.unsharedToast`、`workspace.panel.readonlyHint`、`workspace.panel.agentsMdReadonly`、`workspace.panel.selectHint`
- 能力归属：`capability.owner.builtin`、`capability.owner.user`

修改：

- `profile.capabilityHint` → 「内置与共享条目只读；你自己的条目可管理」
- `profile.account.otherReadOnly` → 「管理员正在查看其他用户的账号，可执行重置密码、锁定与删除」
- `usage.sessions.sub` → 「按最近活跃时间排序，最多显示 20 个会话」
- `usage.sessions.empty` / `usage.trend.sub` / `usage.model.sub` 保持

移除（14 包同步删）：

- `profile.viewAs.prefix`、`profile.users.allUsersView`
- `connector.readonlyHint`、`connector.where.*`（连接器页重写后不再使用）

## 11. 测试与验收

### 自动化测试（`LubanAgent.Tests`，MSTest 中文方法名）

| 测试文件 | 覆盖 |
|----------|------|
| `UsageDailyAggregationTests.cs`（扩展） | `ParseRange` 四档 + 缺省/非法返回 null；`BuildAllPoints` 空数据返回空、有数据从最早日补零到今天；`FilterTurns(since)` 过滤与 `TotalTokens` 重算；现有断言兼容 `UsageDailyDto` 末尾新增可选 `Range = null` |
| `LoginLockoutPolicyTests.cs`（新/扩展） | `ManualLockUntil` / `IsManuallyLocked`（30 分钟内自动锁定不算人工锁定、+100 年算）/ `BuildLockedMessage` 人工与自动文案区分 |
| `ConnectorAssetStoreTests.cs`（新） | 可见性过滤（普通用户 = 自己+公开+内置，管理员 = 全部/按 owner 过滤）；名称全局唯一与字符集校验；疑似令牌参数 `ConnectorSettingsSecurityValidator.Validate` 返回错误文案 → 拒绝；`system` 仅管理员可设；`CanWrite` 判定；凭据写入归属用户 `Config.Integrations` 并掩码回显、删除清理前缀键；未注册 Provider 被拒 |
| `CapabilityConfigReaderTests.cs`（扩展） | `Connectors` 合并：自己的 + 公开 + 内置生效；停用不装配；他人私有不可见；DB 同名覆盖内层文件声明（新增 `IConnectorAssetStore? connectors = null` 可选参数，现有 6 处构造调用不改） |
| `CredentialStoreOwnerRoutingTests.cs`（新） | 键 `connector:<name>:token` 命中资产归属用户配置；无资产行 / 非 connector 键 / 格式不符回落默认用户；`Set / Contains / Get` 同源 |
| `WorkspaceVisibilityUnitTest.cs`（新） | `DbWorkspace.Visibility` 默认 private；`CanReadSharedNormalWorkspace`；`SetWorkspaceVisibilityAsync` 权限（创建者双向、管理员仅取消他人共享、非创建者不可）；`GetListedWorkspacesAsync` 含共享只读且排除拒绝路径；`GetWorkspaceAsync` 回退共享普通工作区且 `IsReadOnly = true`、不回退知识库；`WorkspaceMapping.ToDto` 输出 `visibility/isReadOnly` |
| `ProfileSummaryUnitTest.cs`（扩展） | 概览含 `LockedUntil/FailedLoginCount`（`ProfileSummaryDto` 现 15 参 → 17 参，构造点同步） |

补充：`ManagementServiceUnitTest.cs:617`、`SkillCatalogServiceUnitTest.cs:169` 两个 `IWorkspaceManager` 假实现需补 `GetListedWorkspacesAsync` 与 `SetWorkspaceVisibilityAsync` 成员；`SessionRepository.GetUsageMessagesAsync` 仅 `WebSessionService.cs:710` 一处调用，签名改 `DateTime?` 同步修改。

前端：`cd LubanAgentWebHost/web && npm run i18n:check && npm run test:unit && npm run build`。

构建：`cd luban-agent && dotnet build LubanAgent.slnx`（若 WebHost 运行中锁 DLL，用 `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --no-build` 或先停宿主再构建）。

### 手动验收清单（对应需求 1–11）

1. 普通用户进个人中心：所有页签两栏；供应商/模型/账号/用量/Git 凭据/连接器均只能看到自己的数据；规则/技能/MCP 只见内置 + 公开 + 自己，无用户列表。
2. 管理员：供应商、模型、账号、用量、Git 凭据、连接器显示第二栏用户列表；选中用户后第三栏显示并代管该用户数据；未选时供应商/模型/连接器/账号显示选人空态，用量/Git 凭据显示全部用户。
3. 账号页选中他人：重置密码弹出一次性新密码；锁定后该用户登录提示「账号已被管理员锁定，请联系管理员解锁」，已有会话失效；解锁恢复；设为管理员/普通用户仅内置管理员可见；删除需确认且不可删内置管理员。
4. 用量页：右上角无「管理员视角」提示；工具条四档（今日/7 天/30 天/全部）样式统一，切换后卡片/趋势/分布/会话表同步刷新；无数据时显示页面级空态；会话表列对齐、数字右对齐、时间格式化、标题省略。
5. Git 凭据页：无右上角「管理员视角 · 查看：管理员」。
6. 连接器页：三栏（管理员）/两栏（普通用户），图标为两段式插头；新建/编辑/删除/测试连接；参数含明文令牌被拒绝；普通用户能看到公开连接器但只读；管理员选中他人可管理其连接器；测试连接走归属用户凭据。
7. 规则/技能/MCP：两栏；每行归属徽标显示「内置」或「用户 + 名称」；MCP 图标为圆弧 + MCP 字样。
8. 工作区：个人中心无「工作区」页签；项目会话列表顶部显示根目录/授权/共享状态与工作区设置入口；创建者/管理员可授权、生成配置、编辑 AGENTS.md、切换共享；非创建者看到共享工作区为只读且可新建会话；共享后另一用户项目列表出现该项目。
9. 普通用户看不到「数据与用量」；管理员可见；直接请求 `globalStats / clearAll / cache / cacheClean` 非管理员返回 403。
10. 个人中心无「用户」页签；用户列表仍在三栏第二栏可用。
11. 「邀请码」「工作区根目录」页签副标题为各自专属文案。
12. 共享工作区的非创建者（非管理员）：能浏览文件、查看 AGENTS.md、看到工作区信息只读、能新建会话；调用文件保存、文件新建/重命名/移动/删除、AGENTS.md 生成/保存、授权目录、生成配置目录、git 提交/推送/拉取/切换分支/解决冲突/撤销/忽略、旧设置页工作区作用域接口，均返回 403；创建者与管理员（除共享开关外）可正常操作；管理员对他人共享只能取消、不能代为公开。
13. 用量页「全部」区间：趋势图点数从最早有数据日补零到今天，无数据时显示页面级空态；`UsagePanel`（对话页「全部会话」）数字与改造前一致（缺省 `overview` 不过滤）。

## 12. 风险、已知边界与不做项

- **管理员代管的越权面**：管理员可读写任意用户配置/凭据/连接器（按需求），服务端强制 `isAdmin`，非管理员传 owner 无效；日志不打印凭据值；`connector/save|delete|test` 以 `CanWrite` 判定（管理员可代管任意归属，普通用户不能操作他人条目）。
- **云效多组织与 PAT 键归属**：`YunxiaoApiOptions.OrganizationId` 为进程共享单例，跨用户不同组织 ID 的并发连接不在本次范围；`YunxiaoSettingsService` 固定使用 `connector:yunxiao:token`，存在名为 `yunxiao` 的资产行时该键路由到资产所有者的配置，否则回落默认用户；单组织部署无影响。
- **连接器实例缓存**：`ConnectorInstanceHost` 按实例名只构造一次（根容器单例，缓存跨用户共用），Web 修改参数/凭据后，已实例化的连接器需宿主重启（或框架未来提供失效机制）才重建；测试连接使用新临时实例、反映当前保存值；实例名全局唯一约束避免跨用户同名实例互相覆盖。未改框架。
- **旧文件式连接器**：运行时仍通过 `_inner.Connectors` 与工作区文件生效（兼容），但不出现在连接器实例列表；`CredentialStore.Keys` 仍只聚合默认用户（仅旧设置页提示用途，连接器页不依赖）。
- **共享工作区会话只读边界**：Web 管理面（工作区信息/AGENTS.md/文件写/文件管理/git 写/旧设置页作用域）按「创建者或管理员可改」强制 403；会话内 agent 工具对文件的读写由框架按 `WorkspaceDescriptor.ReadOnly` 语义决定（不改框架），产品侧确保共享只读会话不加载作者插件与连接器；共享工作区会话的聊天附件仍可写入 `<config>/temp/uploads`（应用管理的临时目录），属于受控例外。
- **`GetWorkspaceAsync` 语义扩展**：从「仅本人」扩展为「本人或他人共享只读（普通工作区）」，调用面已在 §3.7 列全并在 §6.8 逐点处置（读放行、写守卫含 git 与 `SettingsScope`）；实施时按 §3.7 调用面清单再核对一遍新增调用。
- **`GetListedWorkspacesAsync` 新增接口**：`HttpWorkspaceManager` 回落到本人列表（远程 CLI 不列共享），`SetWorkspaceVisibilityAsync` 回落 null；两处测试假实现需补成员。
- **用量缺省语义**：`UsageOverviewAsync` 缺省/`all` 均不过滤（兼容 `UsagePanel`），`UsageDailyAsync` 缺省走旧 `days`（默认 30 天）；`UsageTab` 显式传 `range`。
- **删除 `UsersTab.tsx` 与 `WorkspaceTab.tsx`**：已确认仅 `Profile/index.tsx` 引用，删除后跑前端构建校验。
- **i18n 14 包同步**：新增键走上一阶段批量脚本；`npm run i18n:check` 必须通过；删除键需 14 包同步移除。
- **`Profile/index.tsx` 清理**：删除 `.profile-view-target` 后同步删 `selectedUserLabel`、`projects/projectWorkspaces`、`workspaceScope/workspaceLabel/needWorkspace` 等仅被 workspace 分支使用的符号，避免 TS 未使用告警。
- **测试桩接口同步**：`IWorkspaceManager` 新增两个方法后，`ManagementServiceUnitTest.cs`、`SkillCatalogServiceUnitTest.cs` 的假实现需补成员。
- **不做项**：不改框架源码（`LuBan.AIAgent` 只读使用其公开 API）；不共享供应商/模型；不做连接器分组或审批流；不重构云效客户端；不迁移旧文件式连接器；`data` 页签原有功能保持不变。

## 13. 深度审查修订记录（2026-12-17）

审查方式：逐条对照仓库原文核对设计中的接口签名、路由、DTO、组件、DI 注册、迁移入口与调用面；**无根本不可行项**，以下修正已并入正文。

### 13.1 已核实并与设计一致

- 数据库初始化：`DatabaseInitializer.Initialize()` 入口链；`EnsureCapabilityTables`（478-488）用 `CodeFirst.InitTables<...>()`；`EnsureSessionMessageColumns`（189-218）用 `pragma_table_info` + `EnsureColumn` 模式 → 增表与 `EnsureWorkspaceColumns()` 补列可行。
- 视角归一：`WebProfileService.ResolveTargetUserId / IsAllOwnerScope`、`WebApi.RequireAdminAsync / RequireBuiltInAdminAsync / TryReadPayload / Runtime.CreateRequestScope`、`WebProfileService.SummaryAsync` 均与设计一致。
- 账号：`LoginLockoutPolicy` 全部纯函数；`UserAuthService`（`LoginAsync` 182-185 锁分支、`ValidateAsync` 444-455、`ResetPasswordAsync: 627`、`UnlockAsync: 648`、`SetRoleAsync: 676`、`DeleteUserAsync: 706`，时间源 `_time`）；`WebAuthService` 与 `AuthController` 动作列表；鉴权 DTO 位于 `LubanAgentCore/Protocol/Dtos/AuthDtos.cs`。
- 用量：`DailyUsageAggregator`（`NormalizeDays / BuildPoints / BuildModelSlices / BuildWorkspaceAuxSlices`）、`WebSessionService.UsageDailyAsync / UsageOverviewAsync / ToSessionUsage / BuildTurns`、`SessionRepository.GetUsageMessagesAsync`（唯一调用方 `WebSessionService.cs:710`）、`AuxUsageRepository.GetAsync(user, since)` 已有可选 `since`；`UsagePanel.tsx:48` 无参调用 `loadUsageOverview()`。
- 连接器：框架 `ConnectorSettingsSecurityValidator.Validate` 返回 `string?`；`ConnectorBuildContext` required 属性对象初始化器；`ConnectorSettings` 大小写不敏感重建；`ConnectorFactoryRegistry.Has/TryGet`、`ConnectorInstanceHost.Root/GetOrCreate`；`ConnectorRegistry.GetDeclared()` 私有；`CapabilityConfigReader` 当前 `Connectors => _inner.Connectors` 与 `AgentHostBuilder` scoped 注册；`CredentialStore` 单例与 `Program.cs:189-190` 注册；`YunxiaoSettingsService` 固定键。
- 工作区：`DbWorkspace` 无 Visibility；`WorkspaceVisibility / WorkspaceInfo`；`WorkspaceManager` 各方法；`WorkspaceRepository` 方法集；`WorkspaceDto` 9 参 record；`WorkspaceMapping.ToDto`、`WebWorkspaceService.WithReusedFlag`、`HttpWorkspaceManager.ToInfo`、`HttpLlmWikiManagementService.ToInfo` 四处映射点；`WebSystemService.BootstrapAsync`、`WebSessionService.CreateAsync`、`WebAgentsMdService`、`WebAttachmentService`、`WebWorkspaceCacheService`、`SettingsScope`、`WorkspaceGitService`、`CoreSeams`、`WebSessionResolver` 调用面。
- 前端：`Profile/index.tsx`、`tabs.ts`、`AccountInfoTab.tsx`、`UsageTab.tsx`、`UsagePanel.tsx`、`UsageCharts.tsx`、`lib/usage.ts`、`lib/capability.ts`、`RuleTab.tsx`、`GitCredentialsTab.tsx`、`ModelTab.tsx`、`ProviderTab.tsx`、`ConnectorTab.tsx`、`WorkspaceTab.tsx`（全文）、`SessionList.tsx`（`.project-head` / `.home-scroll` 结构）、`Icons.tsx`、`Dialog.tsx`、`format.ts`、`types.ts`、`stores/app.ts` 的 `selectModel`、`stores/auth.ts`、`zh-CN.ts` 键。

### 13.2 已写入正文的修正（按严重度）

1. **工作区语义路线改安全方案**：不改 `GetUserWorkspacesAsync` 语义（避免 Core/CLI/Web 十余处调用方回归），新增 `IWorkspaceManager.GetListedWorkspacesAsync()` + `SetWorkspaceVisibilityAsync()`，仅 `BootstrapAsync / WebWorkspaceService.ListAsync(列表) / CreateAsync(复用判定)` 改用新方法（§6.8）。
2. **共享工作区写入口补全**：新增统一 `WebWorkspaceWriteGuard.EnsureWritableAsync`，覆盖 `WebFileEditService.SaveAsync`、`WebFileManageService`、`WebAgentsMdService.Generate/Save`、`WebWorkspaceService.Authorize/EnsureConfig`、`WorkspaceGitService` 写内核、`SettingsScope.ResolveAsync`；`TouchAsync` 对只读跳过写库；会话附件写入共享工作区 temp 目录列为边界（§6.8、§12）。
3. **用量范围缺省语义**：`ParseRange` 返回可空；`UsageOverviewAsync` 在 `range` 缺省与 `all` 时均不过滤（`UsagePanel` 无参调用行为不变），`UsageDailyAsync` 缺省仍走旧 `days`；`all` 时 `Days = points.Count`；轮次过滤抽纯函数（§6.4）。
4. **供应商/模型接口补全**：`/provider/selection`、`/provider/models` 也带 `owner`；`ModelTab` 代管他人时「设为默认」走 `settingsApi.selectModel(providerId, modelId, owner)` 而非 app-store `selectModel`；`isSelected` 以服务端返回为准（§6.1/6.2）。
5. **账号**：`IsManuallyLocked` 判定改为 `until > nowUtc.Add(LockoutDuration)`；`LockAccountRequest` 放 `AuthDtos.cs`；`ValidateAsync` 用 `_time`；`ProfileSummaryDto` 实为 15 参 → 17 参；人工锁定不改自动锁定既有令牌语义（§6.3）。
6. **连接器**：`ConnectorSettingsSecurityValidator` 返回 `string?`（非异常）；`ConnectorAssetStore` 注入 `ConnectorFactoryRegistry` 校验 Provider、名称字符集约束；`ConnectorAssetOwnerLookup` 同步查库；`CredentialStore` 第三可选构造参数与键解析规则；凭据键集直读归属用户 `Config.Integrations`；云效固定键交互与实例缓存边界写入 §12（§6.6）。
7. **工作区字段映射同步**：`WorkspaceMapping.ToDto`、`WithReusedFlag`、`HttpWorkspaceManager.ToInfo`、`HttpLlmWikiManagementService.ToInfo` 及前端 `Workspace` 类型；`WorkspaceInfoPanel` 挂载点精确到 `.home-scroll` 内搜索区之前且搜索态隐藏；`Profile/index.tsx` 清理 `selectedUserLabel/projects/requiresWorkspace`（§6.8、§9）。
8. **规则/技能/MCP**：归属徽标与现有 `capability.visibility.system`（「系统默认」）文案区分；管理员归属下拉以 `capabilityApi.list()` 返回的 `isAdmin` 驱动（§6.7）。
9. **管理员校验旁路说明**：`RequireAdminAsync` 对 Bearer 放行，远程 CLI 的 `globalStats` 不受影响；`ClearAllAsync` 前端仅 `DataTab` 使用（已 grep 确认）（§6.9、§8）。
10. **清理与测试**：删除 `selectedUserLabel`；`SessionRepository.GetUsageMessagesAsync` 唯一调用方；`ProfileSummaryDto` 构造点；`IWorkspaceManager` 新增方法的两个测试假实现；`UsageDailyDto / SessionUsageOverviewDto` 末尾追加可选字段兼容旧断言（§6.5、§11）。

### 13.3 实施前仍需实机核对的小项

- `i18n` 检查脚本（`npm run i18n:check`）对新增/删除键的精确规则（是否要求全部 14 包键集一致、注释行如何处理）；同步语言包前先跑一次基线。
- `WorkspaceManager.ApplyMeta` 对知识库 `Visibility` 的赋值位置（确保普通工作区 `ToWorkspaceInfo` 设置 `Visibility` 后不会被误覆盖；仅 LlmWiki 走 meta）。
- `ConnectorSettings` / `ConnectorAssetStore` 的 `SettingsJson` 反序列化（回读时按 `OrdinalIgnoreCase` 重建字典）。
- `WebWorkspaceService.CreateAsync` 在克隆 / 复用路径上是否还有其它隐式依赖 `GetUserWorkspacesAsync` 的分支（实施时再 grep 一次）。
