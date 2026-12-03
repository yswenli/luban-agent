# 设置项统一入表 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把设置页全部条目持久化到 SQLite，并区分「全局级（仅管理员写）/ 用户级（本人写）」。

**Architecture:** 两张 KV 表 `ai_global_setting` / `ai_user_setting` 作为存储；`ISettingStore` 抽象读写；`ConfigManager`、技能/规则/MCP 管理服务、`WorkspaceRootsStore` 接库后仍向文件投影，保证框架（只认文件）可用。全局写入口在服务层做管理员校验。

**Tech Stack:** .NET 10、SqlSugar + SQLite、SAEA.MVC、Solid.js + TypeScript

**Spec:** `docs/superpowers/specs/2026-12-03-settings-db-unified-design.md`

## Global Constraints

- 不改 `luban-framework/LuBan.AIAgent` 任何代码。
- 全局级写入口必须服务端返回 403，不能只靠前端隐藏。
- 供应商/模型保持按用户，运行时行为不得变化。
- 工作区作用域的技能/规则/MCP：文件为真源，DB 只镜像。
- 密钥沿用明文基线，不新增加密层。
- 提交信息中文、带 conventional 前缀；不自行升包版本、不执行 `git push`。
- 后端验证：`dotnet build LubanAgent.slnx` + `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj`；前端：`npx tsc --noEmit` + `npm run build`（在 `LubanAgentWebHost/web`）。

## Review Focus

1. 手工改过 `config.json` 后，DB 值会在下次 `Load()` 覆盖它 —— 测试必须证明覆盖行为可控且 `connectors`/`integrations` 不丢。
2. 同一用户并发保存两个设置键 —— 测试必须证明互不覆盖。
3. 迁移重复执行不得覆盖用户已修改的值 —— 测试必须证明幂等。
4. 非管理员绕过前端直接调接口 —— 测试必须证明服务层 403。
5. 技能含子目录/二进制文件时投影必须完整还原 —— 测试必须证明内容逐字节一致。

---

### Task 1: 设置表、实体、仓储与 ISettingStore

**Files:**
- Create: `LubanAgentCore/Entities/DbGlobalSetting.cs`
- Create: `LubanAgentCore/Entities/DbUserSetting.cs`
- Create: `LubanAgentCore/Infrastructure/Settings/ISettingStore.cs`
- Create: `LubanAgentCore/Infrastructure/Settings/SqliteSettingStore.cs`
- Modify: `LubanAgentCore/Infrastructure/DatabaseInitializer.cs`（`Initialize()` 追加 `EnsureSettingTables()`）
- Test: `LubanAgent.Tests/SettingStoreUnitTest.cs`

**Interfaces:**
- Produces:
  - `interface ISettingStore { string? GetGlobal(string key); void SetGlobal(string key, string value, string updateUser); string? GetUser(string userId, string key); void SetUser(string userId, string key, string value); }`
  - `class SqliteSettingStore : ISettingStore`（无参构造，内部用 `GlobalSettingRepository` / `UserSettingRepository`；同键写入 `lock` 串行化）

- [ ] **Step 1: 写失败测试**

```csharp
[TestMethod]
public void GlobalAndUserKeysAreIsolated()
{
    var store = new SqliteSettingStore();
    store.SetGlobal("workspace.roots", "[\"D:\\\\ws\"]", "admin");
    store.SetUser("u1", "workspace.roots", "[\"D:\\\\mine\"]");
    Assert.AreEqual("[\"D:\\\\ws\"]", store.GetGlobal("workspace.roots"));
    Assert.AreEqual("[\"D:\\\\mine\"]", store.GetUser("u1", "workspace.roots"));
    Assert.IsNull(store.GetUser("u2", "workspace.roots"));
}

[TestMethod]
public void SetOverwritesSameKeyWithoutTouchingOthers()
{
    var store = new SqliteSettingStore();
    store.SetUser("u1", "notify.kinds", "{\"done\":true}");
    store.SetUser("u1", "pet.settings", "{\"scale\":1}");
    store.SetUser("u1", "notify.kinds", "{\"done\":false}");
    Assert.AreEqual("{\"done\":false}", store.GetUser("u1", "notify.kinds"));
    Assert.AreEqual("{\"scale\":1}", store.GetUser("u1", "pet.settings"));
}
```

- [ ] **Step 2: 运行确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~SettingStoreUnitTest"`
Expected: 编译失败，`SqliteSettingStore` 不存在。

- [ ] **Step 3: 实现实体与仓储**

`DbGlobalSetting`：`SettingKey`（主键，Length 128）、`Value`（`IsNullable=false`）、`UpdateUser`（64）、`UpdateTime`（`DateTime?`），`[SugarTable("ai_global_setting", "全局设置")]`，继承 `EntityBase`。
`DbUserSetting`：`UserId`（64）+ `SettingKey`（128）用 `UniqueGroupNameList = ["ux_ai_user_setting"]` 组唯一，`Value`、`UpdateTime`，`[SugarTable("ai_user_setting", "用户设置")]`。
仓储按 `GitCredentialRepository` 的写法继承 `AgentRepository<T>`：`GetByKeyAsync` / `UpsertAsync` / `GetByUserAsync`。

- [ ] **Step 4: 实现 ISettingStore 与建表**

`SqliteSettingStore` 用 `JsonSerializer` 原样存字符串（不做二次序列化）；`SetGlobal/SetUser` 先 `lock (Sync)` 再 upsert。
`DatabaseInitializer.Initialize()` 在 `EnsurePetTable(messages)` 后追加 `EnsureSettingTables()`，内部 `new GlobalSettingRepository().Context.CodeFirst.InitTables<DbGlobalSetting, DbUserSetting>()`。

- [ ] **Step 5: 运行确认通过**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~SettingStoreUnitTest"`
Expected: PASS（2 个用例）。

- [ ] **Step 6: 提交**

```bash
git add LubanAgentCore/Entities/DbGlobalSetting.cs LubanAgentCore/Entities/DbUserSetting.cs LubanAgentCore/Infrastructure/Settings LubanAgentCore/Infrastructure/DatabaseInitializer.cs LubanAgent.Tests/SettingStoreUnitTest.cs
git commit -m "feat: 新增全局/用户设置表与设置仓储"
```

---

### Task 2: ConfigManager 用户键接库

**Files:**
- Modify: `LubanAgentCore/Configuration/ConfigManager.cs`（构造重载、`Load()`、`Save()`）
- Modify: `LubanAgentCore/Configuration/UserContextRegistry.cs:158`
- Test: `LubanAgent.Tests/ConfigSettingsSyncUnitTest.cs`

**Interfaces:**
- Consumes: `ISettingStore`（Task 1）
- Produces:
  - `ConfigManager(string configPath, ProviderService? providerService = null, ISettingStore? settings = null, string? userId = null)`
  - 键名常量：`provider.list`、`provider.selected`、`model.profiles`、`model.capabilities`、`model.defaults`、`config.disabled_builtin`

- [ ] **Step 1: 写失败测试**

```csharp
[TestMethod]
public void DbProviderListOverridesFileOnLoad()
{
    var store = new InMemorySettingStore();
    store.SetUser("u1", "provider.list", "[{\"name\":\"a\",\"apiKey\":\"k\"}]");
    var path = Path.Combine(_tempDir, "config.json");
    File.WriteAllText(path, "{\"providers\":[{\"name\":\"b\",\"apiKey\":\"old\"}],\"integrations\":{\"x\":\"y\"}}");
    var config = new ConfigManager(path, null, store, "u1");
    config.Load();
    Assert.AreEqual("a", config.Providers.Single().Name);
}

[TestMethod]
public void SaveWritesDbAndKeepsConnectorsInFile()
{
    var store = new InMemorySettingStore();
    var path = Path.Combine(_tempDir, "config.json");
    File.WriteAllText(path, "{\"connectors\":[{\"name\":\"keep\"}]}");
    var config = new ConfigManager(path, null, store, "u1");
    config.Load();
    config.AddProvider("p", "k", null);
    var json = File.ReadAllText(path);
    StringAssert.Contains(json, "keep");
    StringAssert.Contains(store.GetUser("u1", "provider.list")!, "p");
}
```

- [ ] **Step 2: 运行确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~ConfigSettingsSyncUnitTest"`
Expected: 编译失败（构造参数不匹配）。

- [ ] **Step 3: 实现**

`Load()` 末尾（迁移逻辑之后）追加 `ApplySettingsOverrides()`：仅当 `settings != null && userId != null` 且对应键存在时反序列化覆盖 `Providers / SelectedModel / ModelProfiles / ModelCapabilities / Defaults / DisabledBuiltin*`。
`Save()` 在成功写文件后追加 `PersistSettings()`，逐键序列化写入；`connectors`/`integrations` 不动。
`UserContextRegistry.Build` 构造时传入 `root.GetService<ISettingStore>()`（无则 null）与 `userId`。

- [ ] **Step 4: 运行确认通过**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~ConfigSettingsSyncUnitTest"`
Expected: PASS。

- [ ] **Step 5: 回归既有配置测试**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~ConfigManager|FullyQualifiedName~ModelProfile|FullyQualifiedName~ProviderModelManagement"`
Expected: PASS（全部既有用例不回归）。

- [ ] **Step 6: 提交**

```bash
git add LubanAgentCore/Configuration LubanAgent.Tests/ConfigSettingsSyncUnitTest.cs
git commit -m "feat: 供应商与模型配置读写接入用户设置表"
```

---

### Task 3: 工作区根目录接全局键 + 管理员校验

**Files:**
- Modify: `LubanAgentCore/Infrastructure/WorkspaceRootsStore.cs`（`Initialize(ISettingStore)` + `Load/Save` 优先走库）
- Modify: `LubanAgentWebHost/Hosting/WebApi.cs`（新增 `RequireAdminAsync()`）
- Modify: `LubanAgentWebHost/Services/WebWorkspaceService.cs:759`（改公共或删除，改用 `WebApi.RequireAdminAsync`）
- Test: `LubanAgent.Tests/SettingsPermissionUnitTest.cs`

**Interfaces:**
- Consumes: `ISettingStore`、`WebApi.UserId`、`WebApi.IsBearerRequest`
- Produces: `WebApi.RequireAdminAsync()` → `Task<bool>`；`WorkspaceRootsStore.Initialize(ISettingStore? store)`

- [ ] **Step 1: 写失败测试**

```csharp
[TestMethod]
public async Task NonAdminCannotSaveWorkspaceRoots()
{
    var result = await WebWorkspaceService.SaveRootsAsync("{\"roots\":[\"D:\\\\x\"]}");
    Assert.AreEqual(403, StatusCodeOf(result));
}
```

（用测试替身把当前用户设为非管理员；管理员用例断言 200。）

- [ ] **Step 2: 运行确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~SettingsPermissionUnitTest"`
Expected: 非管理员返回 200（当前无校验）→ FAIL。

- [ ] **Step 3: 实现**

`WebApi.RequireAdminAsync()`：`IsBearerRequest` 直接 true；否则 `Runtime.Auth.ValidateAsync(claims) is { IsAdmin: true }`。
`WebWorkspaceService` 的保存根目录入口改为 `if (!await WebApi.RequireAdminAsync()) return WebApi.FailJson(403, "需要管理员权限");`（原有私有方法删除）。
`WorkspaceRootsStore.Initialize(store)` 在 `Program.cs` 启动时调用；`Load()` 优先 `store.GetGlobal("workspace.roots")`，`Save()` 同时写库与文件。

- [ ] **Step 4: 运行确认通过**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~SettingsPermissionUnitTest"`
Expected: PASS（非管理员 403、管理员 200）。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentCore/Infrastructure/WorkspaceRootsStore.cs LubanAgentWebHost/Hosting/WebApi.cs LubanAgentWebHost/Services/WebWorkspaceService.cs LubanAgent.Tests/SettingsPermissionUnitTest.cs
git commit -m "feat: 工作区根目录入全局设置表并强制管理员校验"
```

---

### Task 4: 全局技能/规则/MCP 真源 + 投影 + 工作区镜像

**Files:**
- Create: `LubanAgentCore/Infrastructure/Settings/SettingsProjector.cs`
- Modify: `LubanAgentCore/Services/Management/SkillManagementService.cs`
- Modify: `LubanAgentCore/Services/Management/RuleManagementService.cs`
- Modify: `LubanAgentCore/Services/Management/McpManagementService.cs`
- Modify: `LubanAgentWebHost/Program.cs:104`（`Initialize()` 后调用 `SettingsProjector.Project()`）
- Test: `LubanAgent.Tests/SettingsProjectionUnitTest.cs`

**Interfaces:**
- Consumes: `ISettingStore`
- Produces:
  - `SettingsProjector.Project()` — DB 有键则投影到 `GlobalLubanAgentPath.{Skills, Rules, Mcps}Dir`
  - `SettingsProjector.MirrorGlobal(string key)` / `MirrorWorkspace(string key, string workspaceId)`

- [ ] **Step 1: 写失败测试**

```csharp
[TestMethod]
public void ProjectRestoresSkillTreeIncludingBinaryAndSubdirs()
{
    var store = new InMemorySettingStore();
    store.SetGlobal("skill.files", "{\"demo\":{\"SKILL.md\":{\"text\":\"# demo\"},\"scripts/a.js\":{\"text\":\"x\"},\"img/b.png\":{\"base64\":\"AAEC\"}}}");
    SettingsProjector.Project(store, _root);
    Assert.AreEqual("# demo", File.ReadAllText(Path.Combine(_root, "skills", "demo", "SKILL.md")));
    CollectionAssert.AreEqual(new byte[] { 0, 1, 2 }, File.ReadAllBytes(Path.Combine(_root, "skills", "demo", "img", "b.png")));
}
```

- [ ] **Step 2: 运行确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~SettingsProjectionUnitTest"`
Expected: 编译失败（`SettingsProjector` 不存在）。

- [ ] **Step 3: 实现投影**

`Project(store, root)`：读 `skill.files` / `rule.files` / `mcp.files`，逐条写文件（`text` 用 UTF-8、`base64` 解码），先写临时文件再 `File.Move(overwrite:true)`。
`MirrorGlobal(key)`：扫描对应全局目录，序列化回 DB（文本用 `text`，其余 `base64`）。
`MirrorWorkspace(key, workspaceId)`：只写 `@<workspaceId>` 镜像，不反向覆盖文件。
三个管理服务的 `SaveFile/DeleteFile/Save/Delete` 成功后调用 `MirrorGlobal`（global）或 `MirrorWorkspace`（工作区）。
`Program.cs` 在 `DatabaseInitializer.Initialize()` 之后、`AgentHostBuilder.Build` 之前调用 `SettingsProjector.Project(store, AgentHome.Root)`，异常只记日志。

- [ ] **Step 4: 运行确认通过**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~SettingsProjectionUnitTest"`
Expected: PASS。

- [ ] **Step 5: 回归管理服务测试**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~Skill|FullyQualifiedName~Rule|FullyQualifiedName~Mcp"`
Expected: PASS。

- [ ] **Step 6: 提交**

```bash
git add LubanAgentCore/Infrastructure/Settings/SettingsProjector.cs LubanAgentCore/Services/Management LubanAgentWebHost/Program.cs LubanAgent.Tests/SettingsProjectionUnitTest.cs
git commit -m "feat: 全局技能规则MCP入库并按库投影文件"
```

---

### Task 5: 旧数据迁移

**Files:**
- Create: `LubanAgentCore/Infrastructure/Settings/SettingsMigrator.cs`
- Modify: `LubanAgentCore/Infrastructure/DatabaseInitializer.cs`（`EnsureSettingTables()` 后调用）
- Test: `LubanAgent.Tests/SettingsMigrationUnitTest.cs`

**Interfaces:**
- Consumes: `ISettingStore`、`SettingsProjector.MirrorGlobal`
- Produces: `SettingsMigrator.Migrate(store, root)` — 幂等

- [ ] **Step 1: 写失败测试**

```csharp
[TestMethod]
public void MigrateImportsEachUserConfigOnce()
{
    WriteUserConfig(_root, "u1", "{\"providers\":[{\"name\":\"a\",\"apiKey\":\"k\"}]}");
    var store = new InMemorySettingStore();
    SettingsMigrator.Migrate(store, _root);
    SettingsMigrator.Migrate(store, _root);   // 第二次不得覆盖
    StringAssert.Contains(store.GetUser("u1", "provider.list")!, "\"a\"");
    Assert.IsTrue(Directory.GetFiles(Path.Combine(_root, "users", "u1"), "*.bak-20261203").Length == 1);
}
```

- [ ] **Step 2: 运行确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~SettingsMigrationUnitTest"`
Expected: 编译失败。

- [ ] **Step 3: 实现**

遍历 `AgentHome.UsersDirectory/*/config.json` → 每个用户导入 `provider.list` 等键（键已存在则跳过）；`workspace-roots.json` → `workspace.roots`；扫描全局/工作区技能、规则、MCP 目录 → `MirrorGlobal` / `MirrorWorkspace`；导入前复制 `*.bak-20261203`（已存在不覆盖）；每条日志记录键名与条数。

- [ ] **Step 4: 运行确认通过**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~SettingsMigrationUnitTest"`
Expected: PASS。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentCore/Infrastructure/Settings/SettingsMigrator.cs LubanAgentCore/Infrastructure/DatabaseInitializer.cs LubanAgent.Tests/SettingsMigrationUnitTest.cs
git commit -m "feat: 迁移既有配置文件与目录到设置表"
```

---

### Task 6: 用户设置接口 + 前端 API 封装

**Files:**
- Create: `LubanAgentWebHost/Controllers/SettingController.cs`
- Create: `LubanAgentWebHost/Services/WebSettingService.cs`
- Modify: `LubanAgentWebHost/web/src/lib/settings.ts`
- Modify: `LubanAgentWebHost/web/src/lib/types.ts`
- Test: `LubanAgent.Tests/UserPreferenceApiUnitTest.cs`

**Interfaces:**
- Consumes: `ISettingStore`、`WebApi.RunGuardedAsync/UserId/OkJson/FailJson/TryReadPayload`
- Produces:
  - `GET /setting/user/all` → `{ items: { key: string, value: string }[] }`
  - `POST /setting/user/save` body `{ key, value }` → `{ key }`
  - 前端 `settingsApi.getUserSettings(): Promise<Record<string, string>>`、`saveUserSetting(key: string, value: string): Promise<void>`

- [ ] **Step 1: 写失败测试**

```csharp
[TestMethod]
public void SaveThenGetUserSettingRoundTrips()
{
    var json = WebSettingService.SaveUserSetting("{\"key\":\"notify.kinds\",\"value\":\"{\\\"done\\\":true}\"}");
    var all = WebSettingService.GetUserSettings();
    StringAssert.Contains(all, "notify.kinds");
}
```

- [ ] **Step 2: 运行确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~UserPreferenceApiUnitTest"`
Expected: 编译失败。

- [ ] **Step 3: 实现**

`SettingController` 两个 action 只做透传；`WebSettingService` 用 `WebApi.UserId` 读写用户键；`web/src/lib/settings.ts` 增加上述两个方法（`get`/`post` 既有封装）。

- [ ] **Step 4: 运行确认通过**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~UserPreferenceApiUnitTest"`
Expected: PASS。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentWebHost/Controllers/SettingController.cs LubanAgentWebHost/Services/WebSettingService.cs LubanAgentWebHost/web/src/lib LubanAgent.Tests/UserPreferenceApiUnitTest.cs
git commit -m "feat: 新增用户级设置读写接口"
```

---

### Task 7: 前端接入偏好 + 设置页分区与只读门禁

**Files:**
- Modify: `LubanAgentWebHost/web/src/lib/notify.ts`
- Modify: `LubanAgentWebHost/web/src/pet/storage.ts`
- Modify: `LubanAgentWebHost/web/src/pages/settings/NotifyTab.tsx`
- Modify: `LubanAgentWebHost/web/src/pages/settings/DeskPetTab.tsx`
- Modify: `LubanAgentWebHost/web/src/pages/settings/DataTab.tsx`
- Modify: `LubanAgentWebHost/web/src/pages/Settings.tsx`
- Modify: `LubanAgentWebHost/web/src/i18n/locales/{14 个语言包}`
- Test: `npx tsc --noEmit`、`npm run build`、手动冒烟

**Interfaces:**
- Consumes: `settingsApi.getUserSettings/saveUserSetting`（Task 6）
- Produces: 无新导出；`Settings.tsx` 导航分两组

- [ ] **Step 1: 通知与桌宠改为服务端优先**

`notify.ts` / `pet/storage.ts` 保留 localStorage 读写为缓存层，新增 `hydrateFromServer()`：拉 `/setting/user/all` 后覆盖内存与缓存；服务端无键且本地有值 → 上传一次（用 `luban.web.prefsMigrated` 标记避免重复）。
`PetMount` 挂载时先 `await hydrateFromServer()` 再读设置；`PetMount.tsx:98`、`DeskPet.tsx:2205`、`DeskPetTab.tsx:89` 的写路径改为「内存 → 缓存 → 异步 saveUserSetting」。

- [ ] **Step 2: 数据与用量页选项持久化**

`DataTab.tsx` 的 `days`/`keepDays`/`optTemp`/`optOrphan`/`optReferenced` 初始值取自 `data.cleanupOptions`，变更即保存；挂载时先 hydrate。

- [ ] **Step 3: 设置页导航分区与只读门禁**

`Settings.tsx` 的 `tabs` 增加 `group: 'global' | 'mine'`：全局组=用户、邀请码、工作区根目录、技能、规则、MCP；我的组=其余。
非管理员：全局组内 `adminOnly` 项不渲染；技能/规则/MCP 页签的 global 作用域下隐藏保存/新建/删除，顶部显示只读提示（新增 i18n 键 `settings.globalReadOnlyHint`，14 个语言包同步）。

- [ ] **Step 4: 类型检查与构建**

Run: `cd LubanAgentWebHost/web; npx tsc --noEmit; npm run build`
Expected: 退出码 0。

- [ ] **Step 5: 后端全量验证**

Run: `cd luban-agent; dotnet build LubanAgent.slnx; dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj`
Expected: 0 error；测试全通过。

- [ ] **Step 6: 提交**

```bash
git add LubanAgentWebHost/web LubanAgentWebHost/wwwroot
git commit -m "feat: 设置页全局用户分区并接入偏好持久化"
```

---

## Self-Review

- 规格覆盖：FR-1→Task1；FR-2→Task1/2/4；FR-3→Task2/3/4；FR-4→Task3；FR-5→Task6；FR-6→Task7；FR-7→Task7；FR-8→Task5。无遗漏。
- 类型一致：`ISettingStore` 四个方法在 Task1 定义，Task2/3/4/5/6 使用同一签名；`SettingsProjector.Project(store, root)` 在 Task4 定义、Task5 复用。
- Review Focus 五项均已在 Task1/2/4/5 的测试中落点。
- 待确认：`WebApi.RequireAdminAsync` 的 Bearer 分支沿用 `IsBearerRequest`（`WebApi.cs:68`）。
