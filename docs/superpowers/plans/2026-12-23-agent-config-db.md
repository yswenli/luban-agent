# 智能体全局配置入库与个人中心配置页 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把 `LubanAgentWebHost/appsettings.json` 中的 `LuBanAgent` 段迁到设置表（全局键 `agent.config`，值为 JSON），并在个人信息管理里新增管理员页签「智能体配置」，用分组表单 + JSON 兜底编辑。

**Architecture:** 后端新增三个纯逻辑件——`AgentConfigJson`（归一化/深合并/校验）、`AgentConfigService`（读-改-写 + seed）、`AgentConfigOverlay`（把表内 JSON 叠加到 `IConfiguration`）；`Program.cs` 在 `settingStore` 创建后重建一次配置，顺序为 base → DB → overrides 重放；前端新增 `AgentConfigTab.tsx`（分组表单 + `FieldHelp` 图标 + JSON 折叠区）并挂到 `Profile` 页签表。

**Tech Stack:** .NET 10（SAEA.MVC 宿主、System.Text.Json、MSTest）、SolidJS + Vite、后端 i18n 词表（`I18n/locales/*.json` → `web/src/i18n/keys.generated.ts`）。

**Spec:** `luban-agent/docs/superpowers/specs/2026-12-23-agent-config-db-design.md`（已批准）

## Global Constraints

- 目标框架全部 **net10.0**；不得新增第三方依赖。
- 设置存储只能走 `ISettingStore`（`GetGlobal` / `SetGlobal(key, value, updateUser)`），值是 JSON 原文；该接口**不做权限判断**，管理员校验必须由调用方完成。
- 全局键名固定为 **`agent.config`**。
- 页签必须 `adminOnly: true` 且**不设 `userScoped`**（`Profile/index.tsx` 的 `showUsersColumn()` 依赖此判定，设了就会多出用户列表第三栏）。
- 页面文案不进 UI 硬编码中文：一律走 i18n 键，加键后必须运行 `node LubanAgentWebHost/I18n/tools/gen-keys.mjs` 重生成 `web/src/i18n/keys.generated.ts`，校验用 `npm run i18n:check`。
- 代码与注释不引用设计文档编号；需要的规则直接写完整。
- 删除 `appsettings.json` 的 `LuBanAgent` 段必须是**独立提交**，且只有在 Task 6 验证 seed 已把非默认值写入表中之后才能做。

## Review Focus

- **首次启动且表内无 `agent.config`**：期望 seed 用 `appsettings.json` 现值写入，行为与现在一致；若 seed 漏项，重启后退回代码默认值（例如 `MaxToolLoopIterations` 从 5000 退回 10），用户会看到明显退化。
- **表内 JSON 是残缺/空对象 `{}`**：期望回退到文件值而不是清空整段；若深合并方向写反，会把文件里的 `TokenBudget` 抹掉。
- **库内旧值覆盖日志/审计目录**：期望 `overrides` 重放后仍以 `ResolveUnderDataRoot` 结果为准；若顺序写错，`LuBanLoggingOptions:Directory` 会被库里的相对路径覆盖，macOS 上表现为启动即 Access denied。
- **非管理员直接 POST 保存端点**：期望返回 403 而非 200；`ISettingStore` 不判权限，漏掉 `RequireAdminAsync` 就任何人可改全局配置。
- **保存非法 JSON 或 `DefaultModel` 不在 `Models` 中**：期望 400 并给出可读错误，而不是写库成功后启动时才炸。

---

### Task 1: `AgentConfigJson` 归一化、深合并与校验

**Files:**
- Create: `luban-agent/LubanAgentWebHost/Services/AgentConfigJson.cs`
- Test: `luban-agent/LubanAgent.Tests/AgentConfigJsonUnitTest.cs`

**Interfaces:**
- Consumes: 无（纯静态，只依赖 `System.Text.Json.Nodes`）
- Produces:
  - `public static class AgentConfigJson`
  - `public static string? Normalize(string? raw)` —— 返回规范化的节内 JSON（不含外层 `LuBanAgent` 包装）；输入为 `null`/空白返回 `null`，非法 JSON 返回 `null`。容忍两种写法：`{"LuBanAgent":{...}}` 与裸节 `{...}`。
  - `public static string Merge(string? baselineJson, string? overrideJson)` —— 深合并，`overrideJson` 优先；数组与标量整体替换，对象递归合并；任一输入非法时抛 `JsonException`。
  - `public static string? Validate(string? sectionJson)` —— 返回错误文案或 `null`。
  - `public static string FromConfiguration(IConfigurationSection section)` —— 把配置节按 `AsEnumerable()` 展平后重组为节内 JSON（`configuration.GetSection(..)` 没有现成的 `ToJson()` 可用；`SerializeUtil.ToJson(object)` 会序列化 `IConfigurationSection` 自身属性而不是配置键，不能用于此处）。

- [ ] **Step 1: 写失败的测试**

```csharp
[TestClass]
public sealed class AgentConfigJsonUnitTest
{
    [TestMethod]
    public void Normalize_AcceptsWrappedForm()
    {
        var raw = """{"LuBanAgent":{"MaxToolLoopIterations":5000}}""";
        Assert.AreEqual("""{"MaxToolLoopIterations":5000}""", AgentConfigJson.Normalize(raw));
    }

    [TestMethod]
    public void Normalize_AcceptsBareSectionForm()
    {
        var raw = """{"MaxToolLoopIterations":5000}""";
        Assert.AreEqual("""{"MaxToolLoopIterations":5000}""", AgentConfigJson.Normalize(raw));
    }

    [TestMethod]
    public void Normalize_ReturnsNullForInvalidOrBlank()
    {
        Assert.IsNull(AgentConfigJson.Normalize("not json"));
        Assert.IsNull(AgentConfigJson.Normalize("   "));
        Assert.IsNull(AgentConfigJson.Normalize(null));
    }

    [TestMethod]
    public void FromConfiguration_FlattensSectionToBareJson()
    {
        var config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["LuBanAgent:DefaultModel"] = "deepseek:v4.1flash",
            ["LuBanAgent:TokenBudget:ToolPreset"] = "full",
            ["Unrelated"] = "ignored"
        }).Build();

        var json = AgentConfigJson.FromConfiguration(config.GetSection("LuBanAgent"));
        var node = JsonNode.Parse(json)!.AsObject();

        Assert.AreEqual("deepseek:v4.1flash", (string)node["DefaultModel"]!);
        Assert.AreEqual("full", (string)node["TokenBudget"]!["ToolPreset"]!);
        Assert.IsFalse(node.ContainsKey("Unrelated"));
    }

    [TestMethod]
    public void Merge_OverrideWinsAndObjectsMergeDeeply()
    {
        var baseline = """{"Session":{"IdleUnloadMinutes":60,"CompactTargetMessages":100},"TokenBudget":{"ToolPreset":"lite"}}""";
        var overrideJson = """{"Session":{"IdleUnloadMinutes":30}}""";
        var merged = AgentConfigJson.Merge(baseline, overrideJson);
        var node = JsonNode.Parse(merged)!.AsObject();
        Assert.AreEqual(30, (int)node["Session"]!["IdleUnloadMinutes"]!);
        Assert.AreEqual(100, (int)node["Session"]!["CompactTargetMessages"]!);
        Assert.AreEqual("lite", (string)node["TokenBudget"]!["ToolPreset"]!);
    }

    [TestMethod]
    public void Merge_ArraysReplaceWholesale()
    {
        var merged = AgentConfigJson.Merge("""{"A":[1,2,3]}""", """{"A":[9]}""");
        Assert.AreEqual("""{"A":[9]}""", merged);
    }

    [TestMethod]
    public void Validate_RejectsEmptyModels()
    {
        var error = AgentConfigJson.Validate("""{"DefaultModel":"deepseek:v4.1flash"}""");
        Assert.IsNotNull(error);
        StringAssert.Contains(error, "Models");
    }

    [TestMethod]
    public void Validate_RejectsDefaultModelNotInModels()
    {
        var json = """
        {"DefaultModel":"x:y","Models":[{"Provider":"deepseek","Model":"v4.1flash","ApiKey":"k"}]}
        """;
        var error = AgentConfigJson.Validate(json);
        Assert.IsNotNull(error);
        StringAssert.Contains(error, "DefaultModel");
    }

    [TestMethod]
    public void Validate_RejectsNonBuiltInProviderWithoutBaseUrl()
    {
        var json = """
        {"DefaultModel":"mygw:m1","Models":[{"Provider":"mygw","Model":"m1","ApiKey":"k"}]}
        """;
        var error = AgentConfigJson.Validate(json);
        Assert.IsNotNull(error);
        StringAssert.Contains(error, "BaseUrl");
    }

    [TestMethod]
    public void Validate_AcceptsValidSection()
    {
        var json = """
        {"DefaultModel":"deepseek:v4.1flash","Models":[{"Provider":"deepseek","Model":"v4.1flash","ApiKey":"k"}]}
        """;
        Assert.IsNull(AgentConfigJson.Validate(json));
    }
}
```

- [ ] **Step 2: 运行测试确认失败**

Run: `cd luban-agent; dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~AgentConfigJsonUnitTest"`
Expected: 编译失败，`AgentConfigJson` 不存在

- [ ] **Step 3: 实现 `AgentConfigJson`**

`Normalize` 用 `JsonNode.Parse` → 若根对象含唯一键 `LuBanAgent` 且其值为对象，取该值；否则取根。`Merge` 递归：两边都是 `JsonObject` 时逐键递归，否则整体替换（数组不逐项合并）。`Validate` 按 `LuBanAgentConfigResolver.Validate`（`luban-framework/LuBan.Web.Core/AIAgent/LuBanAgentConfigResolver.cs:103`）的规则重写为接收节 JSON——`Models` 非空、每项 `Provider`/`Model`/`ApiKey` 必填、非内置 Provider 必须显式 `BaseUrl` 且为合法 http(s)、同 Provider 多条凭据一致、`DefaultModel` 可省略但给定时必须是 `provider:model` 且能在 `Models` 中找到。内置 Provider 名单取 `ProviderDefaults.ProviderIds`。

- [ ] **Step 4: 运行测试确认通过**

Run: `cd luban-agent; dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~AgentConfigJsonUnitTest"`
Expected: 10 个测试全部 PASS

- [ ] **Step 5: 提交**

```bash
cd luban-agent
git add LubanAgentWebHost/Services/AgentConfigJson.cs LubanAgent.Tests/AgentConfigJsonUnitTest.cs
git commit -m "feat: 智能体配置 JSON 归一化、深合并与校验"
```

---

### Task 2: `AgentConfigService` 读取与 seed

**Files:**
- Create: `luban-agent/LubanAgentWebHost/Services/AgentConfigService.cs`
- Test: `luban-agent/LubanAgent.Tests/AgentConfigServiceUnitTest.cs`

**Interfaces:**
- Consumes: `ISettingStore`（`GetGlobal`/`SetGlobal`）、`AgentConfigJson`（Task 1 的 `Normalize`/`Merge`）
- Produces:
  - `public const string SettingKey = "agent.config";`
  - `public static string? Read(ISettingStore store)` —— 返回表内原始 JSON；无记录返回 `null`。
  - `public static bool NeedsSeed(ISettingStore store)` —— 表内无 `agent.config` 时为 `true`。
  - `public static void Seed(ISettingStore store, string seedJson, string updateUser)` —— 表内已有则**直接返回不覆盖**；否则写入。

- [ ] **Step 1: 写失败的测试**

```csharp
[TestClass]
public sealed class AgentConfigServiceUnitTest
{
    [TestMethod]
    public void NeedsSeed_TrueWhenAbsent()
    {
        var store = new InMemorySettingStore();
        Assert.IsTrue(AgentConfigService.NeedsSeed(store));
    }

    [TestMethod]
    public void Seed_WritesWhenAbsent()
    {
        var store = new InMemorySettingStore();
        AgentConfigService.Seed(store, """{"MaxToolLoopIterations":5000}""", "system");
        Assert.AreEqual("""{"MaxToolLoopIterations":5000}""", AgentConfigService.Read(store));
    }

    [TestMethod]
    public void Seed_DoesNotOverwriteExisting()
    {
        var store = new InMemorySettingStore();
        store.SetGlobal(AgentConfigService.SettingKey, """{"MaxToolLoopIterations":1}""", "admin");
        AgentConfigService.Seed(store, """{"MaxToolLoopIterations":5000}""", "system");
        Assert.AreEqual("""{"MaxToolLoopIterations":1}""", AgentConfigService.Read(store));
    }
}
```

- [ ] **Step 2: 运行测试确认失败**

Run: `cd luban-agent; dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~AgentConfigServiceUnitTest"`
Expected: 编译失败，`AgentConfigService` 不存在

- [ ] **Step 3: 实现 `AgentConfigService` 的读取与 seed**

三个成员方法，`Seed` 先调 `NeedsSeed` 再 `SetGlobal(SettingKey, seedJson, updateUser)`。不在此任务实现保存（Task 3）。

- [ ] **Step 4: 运行测试确认通过**

Run: `cd luban-agent; dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~AgentConfigServiceUnitTest"`
Expected: 3 个测试全部 PASS

- [ ] **Step 5: 提交**

```bash
cd luban-agent
git add LubanAgentWebHost/Services/AgentConfigService.cs LubanAgent.Tests/AgentConfigServiceUnitTest.cs
git commit -m "feat: 智能体配置读取与首次 seed"
```

---

### Task 3: `AgentConfigService` 保存（校验 → 写库）

**Files:**
- Modify: `luban-agent/LubanAgentWebHost/Services/AgentConfigService.cs`
- Modify: `luban-agent/LubanAgent.Tests/AgentConfigServiceUnitTest.cs`

**Interfaces:**
- Consumes: Task 1 `AgentConfigJson.Normalize/Validate`
- Produces:
  - `public static (string? Error, string? SavedJson) Save(ISettingStore store, string rawPayload, string updateUser)` —— `rawPayload` 是请求体里的 JSON 原文（容忍包装与裸节两种写法）。成功返回 `(null, 规范化后的 JSON)`；失败返回 `(错误文案, null)` 且**不写库**。

- [ ] **Step 1: 写失败的测试**

```csharp
[TestMethod]
public void Save_RejectsInvalidJsonAndDoesNotWrite()
{
    var store = new InMemorySettingStore();
    var (error, saved) = AgentConfigService.Save(store, "{oops", "admin");
    Assert.IsNotNull(error);
    Assert.IsNull(saved);
    Assert.IsNull(AgentConfigService.Read(store));
}

[TestMethod]
public void Save_RejectsValidationFailureAndDoesNotWrite()
{
    var store = new InMemorySettingStore();
    var (error, saved) = AgentConfigService.Save(store, """{"DefaultModel":"a:b"}""", "admin");
    Assert.IsNotNull(error);
    Assert.IsNull(saved);
    Assert.IsNull(AgentConfigService.Read(store));
}

[TestMethod]
public void Save_WritesNormalizedJson()
{
    var store = new InMemorySettingStore();
    var payload = """
    {"LuBanAgent":{"DefaultModel":"deepseek:v4.1flash","Models":[{"Provider":"deepseek","Model":"v4.1flash","ApiKey":"k"}]}}
    """;
    var (error, saved) = AgentConfigService.Save(store, payload, "admin");
    Assert.IsNull(error);
    Assert.IsNotNull(saved);
    Assert.IsFalse(saved!.Contains("LuBanAgent"));
    Assert.AreEqual(saved, AgentConfigService.Read(store));
}
```

- [ ] **Step 2: 运行测试确认失败**

Run: `cd luban-agent; dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~AgentConfigServiceUnitTest"`
Expected: 3 个新测试编译失败或断言失败（`Save` 不存在）

- [ ] **Step 3: 实现 `Save`**

`Normalize` → 为 `null` 则返回 `"配置不是合法 JSON"` → `Validate` → 有错直接返回 → `SetGlobal(SettingKey, normalized, updateUser)` → 返回 `(null, normalized)`。**校验失败绝不落库**。

- [ ] **Step 4: 运行测试确认通过**

Run: `cd luban-agent; dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~AgentConfigServiceUnitTest"`
Expected: 6 个测试全部 PASS

- [ ] **Step 5: 提交**

```bash
cd luban-agent
git add LubanAgentWebHost/Services/AgentConfigService.cs LubanAgent.Tests/AgentConfigServiceUnitTest.cs
git commit -m "feat: 智能体配置保存前校验"
```

---

### Task 4: `AgentConfigController` 两个端点 + 管理员校验

**Files:**
- Create: `luban-agent/LubanAgentWebHost/Controllers/AgentConfigController.cs`
- Test: `luban-agent/LubanAgent.Tests/AgentConfigControllerUnitTest.cs`

**Interfaces:**
- Consumes: `AgentConfigService`（Task 2/3）、`WebApi`（`RunGuardedAsync`/`OkJson`/`FailJson`/`RequireAdminAsync`/`TryReadPayload`/`Runtime.CreateRequestScope`/`UserId`）
- Produces:
  - `GET  setting/agent-config` → `WebApi.OkJson(new { json })`
  - `POST setting/agent-config/save` → `WebApi.OkJson(new { saved = true })` / `WebApi.FailJson(400, error)` / 非管理员 `WebApi.FailJson(403, "需要管理员权限")`

- [ ] **Step 1: 写失败的测试**

```csharp
[TestClass]
public sealed class AgentConfigControllerUnitTest
{
    [TestMethod]
    public void SettingKey_IsStable()
    {
        Assert.AreEqual("agent.config", AgentConfigService.SettingKey);
    }

    [TestMethod]
    public void Save_PayloadRoundTripThroughService()
    {
        var store = new InMemorySettingStore();
        var payload = """
        {"DefaultModel":"deepseek:v4.1flash","Models":[{"Provider":"deepseek","Model":"v4.1flash","ApiKey":"k"}]}
        """;
        var (error, _) = AgentConfigService.Save(store, payload, "admin");
        Assert.IsNull(error);
        Assert.IsNotNull(AgentConfigService.Read(store));
    }
}
```

- [ ] **Step 2: 运行测试确认失败**

Run: `cd luban-agent; dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~AgentConfigControllerUnitTest"`
Expected: 编译失败

- [ ] **Step 3: 实现控制器**

照 `SettingController.cs` 的形态写（`public sealed class AgentConfigController : Controller`，`WebApi.RunGuardedAsync` 包裹，`await using var requestScope = WebApi.Runtime.CreateRequestScope(WebApi.UserId);`）。**两个端点开头都必须是**：

```csharp
if (!await WebApi.RequireAdminAsync().ConfigureAwait(false))
{
    return WebApi.FailJson(403, "需要管理员权限");
}
```

保存端点用 `WebApi.UserId` 作为 `updateUser` 传给 `AgentConfigService.Save`。**403 分支没有自动化测试**（`RequireAdminAsync` 依赖请求上下文），这一条只能靠人工验证：以非管理员账号 POST `setting/agent-config/save`，必须返回 403 且库内值不变。

- [ ] **Step 4: 运行测试确认通过**

Run: `cd luban-agent; dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~AgentConfigControllerUnitTest"`
Expected: 2 个测试 PASS

- [ ] **Step 5: 提交**

```bash
cd luban-agent
git add LubanAgentWebHost/Controllers/AgentConfigController.cs LubanAgent.Tests/AgentConfigControllerUnitTest.cs
git commit -m "feat: 智能体配置读写端点（管理员可见）"
```

---

### Task 5: 配置叠加——`Program.cs` 重建配置并重放 overrides

**Files:**
- Create: `luban-agent/LubanAgentWebHost/Services/AgentConfigOverlay.cs`
- Modify: `luban-agent/LubanAgentWebHost/Program.cs:178-208`
- Test: `luban-agent/LubanAgent.Tests/AgentConfigOverlayUnitTest.cs`

**Interfaces:**
- Consumes: `AgentConfigService.Read`、`AgentConfigJson.Normalize`
- Produces:
  - `public static IConfiguration Apply(IConfiguration baseConfiguration, ISettingStore store, IDictionary<string, string?> hostOverrides)` —— 顺序固定为 **base → `agent.config` → hostOverrides**，返回新 `IConfigurationRoot`。表内无记录或 JSON 非法时原样返回 `baseConfiguration` 叠加 overrides 的结果（记录告警，不抛）。

- [ ] **Step 1: 写失败的测试**

```csharp
[TestMethod]
public void Apply_OverridesTakePrecedenceOverDbValue()
{
    var store = new InMemorySettingStore();
    store.SetGlobal("agent.config", """{"LuBanAgent":{"TokenBudget":{"AuditDirectory":"/stale/path"}}}""", "admin");
    var baseConfig = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
    {
        ["LuBanAgent:TokenBudget:AuditDirectory"] = "/from/file",
        ["LuBanAgent:DefaultModel"] = "deepseek:v4.1flash"
    }).Build();
    var overrides = new Dictionary<string, string?> { ["LuBanAgent:TokenBudget:AuditDirectory"] = "/data/logs" };

    var result = AgentConfigOverlay.Apply(baseConfig, store, overrides);

    Assert.AreEqual("/data/logs", result["LuBanAgent:TokenBudget:AuditDirectory"]);
}

[TestMethod]
public void Apply_DbValueOverridesFileValue()
{
    var store = new InMemorySettingStore();
    store.SetGlobal("agent.config", """{"LuBanAgent":{"DefaultModel":"other:m1"}}""", "admin");
    var baseConfig = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
    {
        ["LuBanAgent:DefaultModel"] = "deepseek:v4.1flash"
    }).Build();

    var result = AgentConfigOverlay.Apply(baseConfig, store, new Dictionary<string, string?>());

    Assert.AreEqual("other:m1", result["LuBanAgent:DefaultModel"]);
}

[TestMethod]
public void Apply_KeepsBaseWhenStoreEmpty()
{
    var store = new InMemorySettingStore();
    var baseConfig = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
    {
        ["LuBanAgent:DefaultModel"] = "deepseek:v4.1flash"
    }).Build();

    var result = AgentConfigOverlay.Apply(baseConfig, store, new Dictionary<string, string?>());

    Assert.AreEqual("deepseek:v4.1flash", result["LuBanAgent:DefaultModel"]);
}
```

- [ ] **Step 2: 运行测试确认失败**

Run: `cd luban-agent; dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~AgentConfigOverlayUnitTest"`
Expected: 编译失败，`AgentConfigOverlay` 不存在

- [ ] **Step 3: 实现 `AgentConfigOverlay.Apply`**

用 `new ConfigurationBuilder().AddConfiguration(baseConfiguration).AddJsonStream(new MemoryStream(Encoding.UTF8.GetBytes(wrappedJson))).AddInMemoryCollection(hostOverrides).Build()`，其中 `wrappedJson` 是把节 JSON 包回 `{"LuBanAgent": ...}`。store 为空或 JSON 非法时跳过 `AddJsonStream`。

- [ ] **Step 4: 运行测试确认通过**

Run: `cd luban-agent; dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~AgentConfigOverlayUnitTest"`
Expected: 3 个测试 PASS

- [ ] **Step 5: 改 `Program.cs`**

在 `var settingStore = new SqliteSettingStore();`（`Program.cs:179`）之后、`WorkspaceRootsStore.Initialize` 之前插入，且**必须早于 `③ 准备嵌入模型`（`RetrievalBootstrap.PrepareAsync`）**，那一步直接读 `configuration`：

```csharp
// 智能体全局配置：表为真源、文件为兜底。首次启动把文件现值 seed 进表，之后一切以表为准。
// overrides（日志/审计/插件状态路径）必须最后重放，否则会被表里的旧相对路径覆盖回去。
// 文件里已无该段（删段后的新装环境）则不 seed，避免写入空对象。
{
    var fileSection = configuration.GetSection("LuBanAgent");
    if (fileSection.Exists())
    {
        AgentConfigService.Seed(settingStore, AgentConfigJson.FromConfiguration(fileSection), "system");
    }

    configuration = AgentConfigOverlay.Apply(configuration, settingStore, overrides);
    configuration.InitConfigUtil();
    ProviderHelper.Initialize(configuration);
}
```

同时把原先 `:148-150` 的 `configuration.InitConfigUtil(); ProviderHelper.Initialize(configuration);` 改为依赖上面的重新初始化（保留原调用不报错，但必须在 `Apply` 之后再调一次；实现时以「Apply 之后必定重新初始化」为准）。

- [ ] **Step 6: 构建并跑全量测试**

Run: `cd luban-agent; dotnet build LubanAgent.slnx; dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj`
Expected: 构建成功；测试全绿（除既有环境依赖失败项，若有须逐条说明为环境原因）

- [ ] **Step 7: 提交**

```bash
cd luban-agent
git add LubanAgentWebHost/Services/AgentConfigOverlay.cs LubanAgentWebHost/Program.cs LubanAgent.Tests/AgentConfigOverlayUnitTest.cs
git commit -m "feat: 智能体配置以表为真源叠加到 IConfiguration"
```

---

### Task 6: 前端页签、分组表单与字段说明图标

**Files:**
- Create: `luban-agent/LubanAgentWebHost/web/src/pages/Profile/AgentConfigTab.tsx`
- Create: `luban-agent/LubanAgentWebHost/web/src/pages/Profile/FieldHelp.tsx`
- Modify: `luban-agent/LubanAgentWebHost/web/src/pages/Profile/tabs.ts:56`
- Modify: `luban-agent/LubanAgentWebHost/web/src/pages/Profile/index.tsx`
- Modify: `luban-agent/LubanAgentWebHost/I18n/locales/zh-CN.json`（及其余语种）
- Regenerate: `luban-agent/LubanAgentWebHost/web/src/i18n/keys.generated.ts`

**Interfaces:**
- Consumes: `GET agent/config`、`POST agent/config/save`
- Produces:
  - `export function AgentConfigTab(): JSX.Element`
  - `export function FieldHelp(props: { label: string; text: string; code?: string }): JSX.Element`
  - `tabs.ts` 新增页签 id `agent-config`

- [ ] **Step 1: 加页签定义**

`tabs.ts` 的 `profileTabs` 末尾（`roots` 之后）追加：

```ts
{ id: 'agent-config', labelKey: 'settings.tab.agentConfig', icon: 'settings', group: 'admin', adminOnly: true },
```

- [ ] **Step 2: 接进 `index.tsx`**

`TAB_SUBTITLE_KEYS` 加 `'agent-config': 'profile.subtitle.agentConfig'`；`<Switch>` 里在 `roots` 的 `Match` 之后加 `agent-config` 的 `Match` 渲染 `<AgentConfigTab />`。

- [ ] **Step 3: 加 i18n 键**

在 `I18n/locales/zh-CN.json` 及其他语种加 `settings.tab.agentConfig`、`profile.subtitle.agentConfig`、五个分组标题键、43 个字段标签与说明键。然后运行：

Run: `cd luban-agent; node LubanAgentWebHost/I18n/tools/gen-keys.mjs`
Expected: `web/src/i18n/keys.generated.ts` 更新，包含新键

- [ ] **Step 4: 写 `FieldHelp` 组件**

14px 圆钮（`var(--accent-fill)` 底、白 `?`）、`tabindex="0"`、`aria-label`；气泡用 `position: fixed`（`.settings-body` 是 `overflow-y:auto`，`absolute` 会被裁），`mouseenter`/`focus` 显示，`mouseleave`/`blur`/`Escape`/外层滚动隐藏，`click` 可切换；左右溢出夹到视口，下方放不下翻到上方。

- [ ] **Step 5: 写 `AgentConfigTab`**

左导航五组（模型与提示词 / 会话与压缩 / 上下文与预算 / 工具与安全 / 编排与辅助），内容区 `.section-head` + `.field-grid`（2 列，`.wide` 跨列），底部 `.settings-actions`（还原 / 保存），末尾「高级配置」`<details>` 放 JSON `textarea`。全部字段标签后挂 `<FieldHelp>`。保存成功后 toast 提示「已保存，重启服务后生效」。

- [ ] **Step 6: 构建与 i18n 校验**

Run: `cd luban-agent/LubanAgentWebHost/web; npm run i18n:check; npm run build`
Expected: `i18n:check` 通过；`vite build` 成功输出到 `../wwwroot`

- [ ] **Step 7: 提交**

```bash
cd luban-agent
git add LubanAgentWebHost/web/src/pages/Profile LubanAgentWebHost/I18n LubanAgentWebHost/web/src/i18n/keys.generated.ts
git commit -m "feat: 个人中心新增智能体配置页"
```

---

### Task 7: seed 验证通过后删除 `appsettings.json` 的 `LuBanAgent` 段

**Files:**
- Modify: `luban-agent/LubanAgentWebHost/appsettings.json`

**Interfaces:**
- Consumes: Task 2 的 seed、Task 5 的叠加
- Produces: 无新接口

- [ ] **Step 1: 先验证 seed 已落表**

配置段已变更：`TurnBudget`（约 60 行）与 `VisualCompanion`（约 16 行）两个子段已从 `appsettings.json` 下线，框架侧也不再有 `TurnBudget` 代码；同时段内多了 `ConcurrentToolInvocation` / `ApiRetry` / `DebugMode` / `BaseBehavior` / `DeferredTools` / `Confirmation` / `Interaction` / `ToolSecurityReview` / `Auxiliary` / `Orchestration` / `Plugins`。抽查清单按当前文件重写：

以现有 `appsettings.json` 启动 WebHost 一次，检查设置表中 `agent.config` 的值包含（缺一不可）：`DefaultModel=deepseek:v4.1flash`、`MaxToolLoopIterations=5000`、`ConcurrentToolInvocation=true`、`DebugMode=true`、`Session.IdleUnloadMinutes=30`、`Session.CompactTargetMessages=200`、`Compaction.KeepTokens=30000`、`TokenBudget.ToolPreset=full`、`TokenBudget.DefaultReasoningEffort=medium`、`TokenBudget.ToolResultSpillThresholdTokens=12000`、`TokenBudget.ToolArgumentBudgetEnabled=true`、`DeferredTools.Enabled=true`、`Confirmation.TimeoutSeconds=-1`、`Interaction.TimeoutSeconds=-1`、`ToolSecurityReview.Enabled=true`、`Auxiliary.Tasks.git_commit_message.Backend=llm`、`Orchestration.PlannerReasoningEffort=None`、`Plugins.Security.Connectors=["aliyunDevOps"]`。
其中已核实与代码默认不同的三项：`MaxToolLoopIterations=5000`（默认 10）、`ConcurrentToolInvocation=true`（默认 `false`）、`Session.IdleUnloadMinutes=30`（默认 60）。
Expected: 全部存在。任一缺失则**停止，不删段**，先修 seed。

- [ ] **Step 2: 框架侧补 `ark` / `bailian` 默认模型表（必须先于删段）**

`Providers` 段确认**一并删除**。删后 `ProviderDefaults.DefaultModels`（`luban-framework/LuBan.AIAgent/Configuration/Providers/ProviderDefaults.cs:51`）里没有 `ark` / `bailian`，这两个厂商会变成零预设模型（`GetDefaultModels` 对未登记 id 返回空数组）。在该字典补两项，模型清单照抄当前 `appsettings.json` 的 `Models` 数组：

- `["ark"]` = `doubao-pro-32k`、`doubao-pro-128k`、`doubao-lite-32k`、`doubao-lite-128k`
- `["bailian"]` = `qwen-turbo`、`qwen-plus`、`qwen-max`、`qwen-max-longcontext`、`qwen2.5-72b-instruct`、`qwen2.5-32b-instruct`

两处代价已核实并接受：① `DefaultBaseUrls` 无需再补——`doubao` / `qwen` 两项已是同址（`ProviderCatalog.cs:63-64` 已列这两个 id）；② `ProviderHelper.GetEndpoints` 删段后恒返回空列表，CLI `SelectEndpoint` 的多端点菜单（`kimi` 3 个、`minimax` 2 个）随之消失，Web 侧 `ResolvePresetBaseUrl` 会回退 `ProviderDefaults.GetDefaultBaseUrl`，不会崩。

Run: `cd luban-framework; dotnet build LuBan.FrameWork.sln; dotnet test LuBan.XTestProject/LuBan.UnitTestProject.csproj`
Expected: 构建成功、测试通过。**改动在框架仓库，需人工发包**；发包完成后在 `luban-agent/LubanAgentCore/LubanAgentCore.csproj` 提升 `LuBan.AIAgent` 包版本，再继续下一步。

- [ ] **Step 3: 删除段**

`appsettings.json` 中移除整个 `"LuBanAgent": { … }` 键（含 `Providers`，无保留子段）。删除前确认上一步的框架包版本已在 agent 侧生效并重新构建通过。

- [ ] **Step 4: 验证行为未退化**

Run: `cd luban-agent; dotnet build LubanAgent.slnx; dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj`
再启动 WebHost，确认 `③ 准备嵌入模型` 成功、日志目录仍是数据根下 `logs`、`agent/config` 端点返回的 JSON 与删除前等价。
Expected: 构建成功、测试通过、启动无配置相关报错

- [ ] **Step 5: 提交**

```bash
cd luban-agent
git add LubanAgentWebHost/appsettings.json
git commit -m "refactor: 智能体配置迁至设置表，删除 appsettings 中的 LuBanAgent 段"
```