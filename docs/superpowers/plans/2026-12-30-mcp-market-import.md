# MCP 市场导入 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在 `/profile/mcp` 增加"从 MCP 市场导入"右侧抽屉：搜索官方 MCP Registry 分页列表或粘贴任意配置片段，预览将写入的字段后落成条目。

**Architecture:** 后端新增 `Services/Market/` 下的注册表客户端 + 纯函数映射器，控制器只做错误码映射（完全对照现有 `SkillMarketController` / `SkillsShClient` 的写法）；前端在 `McpTab` 上挂一个抽屉组件，搜索走服务端代理，粘贴解析是纯函数，落库复用现有 `/capability/save`。

**Tech Stack:** .NET 10 / System.Text.Json.Nodes / SAEA Controller；SolidJS + Vite + `node --test`（`--experimental-strip-types`）。

**Spec:** `docs/superpowers/specs/2026-12-30-mcp-market-import-design.md`

## Global Constraints

- 上游接口：`https://registry.modelcontextprotocol.io/v0/servers?limit={n}&version=latest[&search={q}][&cursor={c}]`，6s 超时，结果缓存 10 分钟。
- 每页 30 条，`limit` 上限 50，只提供上一页 / 下一页（游标栈），不做无限加载。
- 同名冲突：主按钮为「另存为 `name-2`」（依次递增），「覆盖」是次要选项且必须二次确认；任何分支都不静默。
- 落库只走既有 `POST /capability/save?kind=mcp`，`visibility=private`、`enabled=true`；不新增第二写入口。
- 后端错误文案用中文常量放在 `Services/Market` 内，由控制器映射成 503（上游不可用）/ 400（参数非法），风格同 `SkillMarketService`。
- 前端新增中文/英文词条只改 `I18n/locales/zh-CN.json` 与 `en.json`，再跑 `node I18n/tools/gen-keys.mjs`；`npm run i18n:check` 必须通过。新增词条要重启 WebHost 才会经 `/i18n/locale` 下发。
- 前端单测必须追加到 `web/package.json` 的 `test:unit` 文件列表，否则 CI 不会跑到。
- `wwwroot` 里的前端产物被 Git 跟踪：源码改动与 `npm run build` 重建的产物分两次提交，不捆在一起。
- 每个 C# 文件保留项目统一的版权头注释块（`/****...*描述：…`），中文注释。

## Review Focus

1. `packages[0].identifier` 带 npm scope（`@scope/pkg`）或钉版本（`pkg@1.2.3`）时，`npx -y` 之后必须仍是单个 argv 元素，不能被空格拆开。
2. 同一 `server.name` 存在多个版本时，一页里必须按 name 去重并保留 `_meta.isLatest` 的那条。
3. 上游返回 HTML 错误页 / 空 body / 非 JSON 时，必须抛"市场暂不可用"（503），不得 500 或静默返回空列表。
4. 粘贴的 `mcpServers` 里 `args` 写成字符串、环境变量键写成 `environment`（而非 `env`）时，解析器要归一成数组 / 接受两种键名。
5. 粘贴内容含 Windows 路径（`D:\WorkBench\foo bar`）或引号包裹的带空格参数时，解析结果必须原样保留，不能按空格切坏。

---

### Task 1: 注册表模型与映射（纯函数）

**Files:**
- Create: `LubanAgentWebHost/Services/Market/McpRegistryModels.cs`
- Create: `LubanAgentWebHost/Services/Market/McpRegistryMapper.cs`
- Test: `LubanAgent.Tests/McpRegistryMapperTests.cs`

**Interfaces:**
- Produces:
  - `public sealed record McpEnvVar(string Name, bool IsRequired, bool IsSecret, string? Description);`
  - `public sealed record McpMarketItem(string Name, string DisplayName, string Description, string Version, string RegistryType, string Transport, string Command, IReadOnlyList<string> Args, string Url, IReadOnlyDictionary<string, string> Headers, IReadOnlyList<McpEnvVar> Environment, string Auth, string RepositoryUrl, string WebsiteUrl);`
  - `public sealed record McpMarketPage(IReadOnlyList<McpMarketItem> Items, string? NextCursor);`
  - `public sealed class McpMarketUnavailableException(string message) : Exception(message);`
  - `public static McpMarketPage McpRegistryMapper.MapPage(JsonNode? root);`
  - `public static McpMarketItem? McpRegistryMapper.MapServer(JsonNode? server, JsonNode? meta);`

- [ ] **Step 1: 写失败用例（MapperTests）**

`LubanAgent.Tests/McpRegistryMapperTests.cs`，`[TestClass]` + `[TestMethod]`，每条用例从内联 JSON 解析：

```csharp
const string NpmServer = """
{"server":{"name":"io.github.modelcontextprotocol/filesystem","description":"Local filesystem","version":"1.2.0",
 "packages":[{"registryType":"npm","identifier":"@modelcontextprotocol/server-filesystem","runtimeHint":"npx",
 "runtimeArguments":[{"type":"positional","value":"-y"}],
 "environmentVariables":[{"name":"ALLOWED_DIRS","isRequired":true}]}]},
 "_meta":{"io.modelcontextprotocol.registry/official":{"isLatest":true}}}
""";

[TestMethod]
public void MapServer_Npm_KeepsScopedIdentifierAsSingleArg()
{
    var item = McpRegistryMapper.MapServer(JsonNode.Parse(NpmServer)!["server"], JsonNode.Parse(NpmServer)!["_meta"])!;
    Assert.AreEqual("stdio", item.Transport);
    Assert.AreEqual("npx", item.Command);
    CollectionAssert.AreEqual(new[] { "-y", "@modelcontextprotocol/server-filesystem" }, item.Args.ToArray());
    Assert.AreEqual("env", item.Auth);
    Assert.AreEqual("Filesystem", item.DisplayName);
}

[TestMethod]
public void MapServer_Remote_StreamableHttpBecomesHttp()   // remotes[0]={type:streamable-http,url:...} → http + Url，Auth=oauth（无 packages）
[TestMethod]
public void MapServer_Pypi_UsesUvx()
[TestMethod]
public void MapServer_Oci_UsesDockerRun()
[TestMethod]
public void MapPage_DeduplicatesSameNameKeepingLatest()     // 两条同名、isLatest 一条 true 一条 false → 1 条
[TestMethod]
public void MapPage_ReturnsNextCursorFromMetadata()         // metadata.nextCursor → page.NextCursor
[TestMethod]
public void MapPage_GarbageRoot_ReturnsEmptyPage()          // "{}"/非 JSON 结构 → Items 空、NextCursor null，不抛
```

- [ ] **Step 2: 跑测试确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~McpRegistryMapper"`
Expected: 编译失败（`McpRegistryMapper` 不存在）。

- [ ] **Step 3: 实现模型与映射**

`McpRegistryModels.cs` 只放 record 与异常。`McpRegistryMapper.cs` 的规则（实现即按此写，不额外分支）：

- `DisplayName` = `name` 最后一段（`/` 之后）按 `-`/`_` 分词后首字母大写；为空时回落 `name`。
- 有 `packages[0]`：`registryType=npm` → `Command="npx"`，`Args = ["-y"] + runtimeArguments 中 type=="positional" 的 value + [identifier]`（identifier 不拆分，去重 `-y`）；`pypi` → `Command="uvx"`，`Args=[identifier]`；`oci` → `Command="docker"`，`Args=["run","-i","--rm",identifier]`。
- 无 `packages` 且有 `remotes[0]`：`remotes[0].type=="sse"` → `Transport="sse"`，否则 `Transport="http"`；`Url=remotes[0].url`。
- `Environment` 取 `packages[0].environmentVariables`，`IsSecret` 原样透传（只用于提示）。
- `Headers` 取 `remotes[0].headers`（`{name,value?}` 数组）转成 `name→value ?? ""` 字典；无则空字典。
- `Auth`：有必填 env → `env`；有 headers → `token`；只有 remotes 且无 headers → `oauth`；否则 `none`。
- `MapPage`：读 `servers` 数组，逐条 `MapServer` 跳过 null，按 `Name` 去重（保留 `isLatest` 为 true 的那条，没有就保留首条），`NextCursor = metadata.nextCursor`。

- [ ] **Step 4: 跑测试确认通过**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~McpRegistryMapper"`
Expected: 全部 PASS。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentWebHost/Services/Market/McpRegistryModels.cs LubanAgentWebHost/Services/Market/McpRegistryMapper.cs LubanAgent.Tests/McpRegistryMapperTests.cs
git commit -m "feat(mcp-market): 注册表条目映射成能力条目字段"
```

---

### Task 2: 注册表客户端（出站 + 缓存 + 分页）

**Files:**
- Create: `LubanAgentWebHost/Services/Market/McpRegistryClient.cs`
- Test: `LubanAgent.Tests/McpRegistryClientTests.cs`

**Interfaces:**
- Consumes: Task 1 的 `McpMarketPage`、`McpMarketUnavailableException`、`McpRegistryMapper.MapPage`。
- Produces: `public sealed class McpRegistryClient(HttpMessageHandler? handler = null)`，方法 `public Task<McpMarketPage> SearchAsync(string? query, int limit, string? cursor, CancellationToken ct = default)`。

- [ ] **Step 1: 写失败用例（ClientTests，注入桩 Handler）**

```csharp
private sealed class StubHandler(Func<HttpRequestMessage, HttpResponseMessage> respond, List<string> calls) : HttpMessageHandler;

[TestMethod]
public async Task Search_BuildsUrlWithVersionLatestAndCursor()   // 断言 calls[0] 查询串含 version=latest&limit=30&cursor=abc，q 已 UrlEncode
[TestMethod]
public async Task Search_ReturnsHtmlBody_ThrowsUnavailable()     // body="<html>502</html>" → McpMarketUnavailableException
[TestMethod]
public async Task Search_SecondCallSameArgs_HitsCache()          // 同一 q/cursor 调两次，calls.Count==1
[TestMethod]
public async Task Search_ServerError_ThrowsUnavailable()         // 503 → McpMarketUnavailableException
[TestMethod]
public async Task Search_EmptyQuery_StillQueriesWithoutSearchParam()  // q=null → URL 不含 search=
```

- [ ] **Step 2: 跑测试确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~McpRegistryClient"`
Expected: 编译失败。

- [ ] **Step 3: 实现客户端**

对照 `SkillsShClient` 的写法：静态共享 `HttpClient`（`Timeout=6s`，`UserAgent=LubanAgent-WebHost`）、`ConcurrentDictionary<string,(DateTime At, McpMarketPage Page)>` 缓存、`CacheCapacity=200`（超出清空）、`CacheTtl=10min`，缓存键 `$"{q.ToLowerInvariant()}|{limit}|{cursor}"`。`limit` 归一为 1..50（默认 30）。异常转换：`OperationCanceledException`（非调用方取消）/`HttpRequestException`/非 2xx/`JsonException` → `McpMarketUnavailableException("MCP 市场暂不可用")`。

- [ ] **Step 4: 跑测试确认通过**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~McpRegistryClient"`
Expected: 全部 PASS。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentWebHost/Services/Market/McpRegistryClient.cs LubanAgent.Tests/McpRegistryClientTests.cs
git commit -m "feat(mcp-market): 注册表检索客户端与 10 分钟缓存"
```

---

### Task 3: 控制器与 DI 注册

**Files:**
- Create: `LubanAgentWebHost/Controllers/McpMarketController.cs`
- Modify: `LubanAgentWebHost/Program.cs:310-316`（在技能市场注册之后加一行 scoped 注册）

**Interfaces:**
- Consumes: `McpRegistryClient.SearchAsync`、`McpMarketUnavailableException`。
- Produces: `GET mcp/market/search?q=&limit=&cursor=` → `{ items: McpMarketItem[], nextCursor: string|null }`；失败 `503 {"message":"MCP 市场暂不可用"}`。

- [ ] **Step 1: 写控制器**

照 `SkillMarketController` 的形状：`[HttpGet("mcp/market/search")]`，体为 `WebApi.RunGuardedAsync(() => GuardAsync(async scoped => { var page = await scoped.SearchAsync(q, limit, cursor).ConfigureAwait(false); return WebApi.OkJson(new { items = page.Items, nextCursor = page.NextCursor }); }))`，`GuardAsync` 里 `WebApi.Runtime.CreateRequestScope(WebApi.UserId)` 取 `McpRegistryClient`，`catch (McpMarketUnavailableException ex) => WebApi.FailJson(503, ex.Message)`。留版权头注释。

- [ ] **Step 2: 注册 DI**

`Program.cs` 技能市场注册块之后：

```csharp
// MCP 市场（官方 Registry 代理）：检索在服务端出站，落库仍走 capability/save
services.AddScoped(_ => new McpRegistryClient());
```

- [ ] **Step 3: 编译**

Run: `dotnet build LubanAgent.slnx`
Expected: `Build succeeded`，无 CS 错误。

- [ ] **Step 4: 手工验证端点（宿主已在运行时）**

Run: `curl -s "http://localhost:<端口>/mcp/market/search?q=filesystem&limit=3"`（带浏览器会话 Cookie；未登录时应返回 401 壳）
Expected: `{"items":[...],"nextCursor":"..."}`；`items[0].transport` 为 `stdio`。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentWebHost/Controllers/McpMarketController.cs LubanAgentWebHost/Program.cs
git commit -m "feat(mcp-market): 增加 mcp/market/search 端点"
```

---

### Task 4: 前端 API 与保存体构造

**Files:**
- Create: `LubanAgentWebHost/web/src/lib/mcpMarket.ts`
- Modify: `LubanAgentWebHost/web/src/lib/types.ts`（追加 `McpMarketItem`、`McpMarketPage`）
- Test: `LubanAgentWebHost/web/src/lib/mcpMarket.test.ts`
- Modify: `LubanAgentWebHost/web/package.json`（`test:unit` 追加 `src/lib/mcpMarket.test.ts`）

**Interfaces:**
- Produces:
  - `export interface McpMarketItem { name: string; displayName: string; description: string; version: string; registryType: 'npm'|'pypi'|'oci'|'remote'; transport: 'stdio'|'http'|'sse'; command: string; args: string[]; url: string; headers: Record<string,string>; environment: { name: string; isRequired: boolean; isSecret: boolean; description: string|null }[]; auth: 'none'|'env'|'token'|'oauth'; repositoryUrl: string; websiteUrl: string }`
  - `export async function searchMcpMarket(params: { q?: string; limit?: number; cursor?: string | null }): Promise<McpMarketPage>`
  - `export function toMcpSaveRequest(item: McpMarketItem, name: string): CapabilitySaveRequest`
  - `export function uniqueName(base: string, taken: string[]): string`

- [ ] **Step 1: 写失败用例**

```ts
test('toMcpSaveRequest 把 stdio 条目序列化成 args/environment 字符串', () => {
  const body = toMcpSaveRequest(npmItem, 'filesystem');
  assert.equal(body.extra.transport, 'stdio');
  assert.equal(body.extra.command, 'npx');
  assert.deepEqual(JSON.parse(body.extra.args!), ['-y', '@modelcontextprotocol/server-filesystem']);
  assert.deepEqual(JSON.parse(body.extra.environment!), { ALLOWED_DIRS: '' });
  assert.equal(body.visibility, 'private');
  assert.equal(body.enabled, true);
});

test('toMcpSaveRequest 远端条目写成 url + headers 骨架', () => { /* transport http, headers {"Authorization":""} */ });
test('uniqueName 依次递增到不冲突', () => {
  assert.equal(uniqueName('filesystem', []), 'filesystem');
  assert.equal(uniqueName('filesystem', ['filesystem']), 'filesystem-2');
  assert.equal(uniqueName('filesystem', ['filesystem', 'filesystem-2']), 'filesystem-3');
});
```

- [ ] **Step 2: 跑测试确认失败**

Run: `cd LubanAgentWebHost/web; node --experimental-strip-types --test src/lib/mcpMarket.test.ts`
Expected: 模块不存在 / 导入失败。

- [ ] **Step 3: 实现**

`searchMcpMarket` 用现有 `get('/mcp/market/search', { q, limit, cursor })`，缺省 `{ items: [], nextCursor: null }`。`toMcpSaveRequest` 产 `{ id: 0, name, description: item.description || null, visibility: 'private', enabled: true, ownerUserId: null, extra: { transport, command: item.command || null, url: item.url || null, args: JSON.stringify(item.args), headers: JSON.stringify(headersWithEmptyValues), environment: JSON.stringify(Object.fromEntries(item.environment.map(e => [e.name, '']))) } }`。

- [ ] **Step 4: 跑测试确认通过**

Run: `cd LubanAgentWebHost/web; node --experimental-strip-types --test src/lib/mcpMarket.test.ts`
Expected: PASS。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentWebHost/web/src/lib/mcpMarket.ts LubanAgentWebHost/web/src/lib/mcpMarket.test.ts LubanAgentWebHost/web/src/lib/types.ts LubanAgentWebHost/web/package.json
git commit -m "feat(mcp-market): 前端市场接口与保存体构造"
```

---

### Task 5: 粘贴解析器

**Files:**
- Create: `LubanAgentWebHost/web/src/lib/mcpPaste.ts`
- Test: `LubanAgentWebHost/web/src/lib/mcpPaste.test.ts`
- Modify: `LubanAgentWebHost/web/package.json`（`test:unit` 追加 `src/lib/mcpPaste.test.ts`）

**Interfaces:**
- Produces:
  - `export interface McpPasteServer { name: string; transport: 'stdio'|'http'|'sse'; command: string; args: string[]; url: string; env: Record<string,string> }`
  - `export type McpPasteResult = { ok: true; source: string; servers: McpPasteServer[] } | { ok: false }`
  - `export function parseMcpPaste(raw: string): McpPasteResult`

- [ ] **Step 1: 写失败用例**

```ts
test('识别 mcpServers JSON 并把字符串 args 归一成数组', () => {
  const r = parseMcpPaste('{"mcpServers":{"gh":{"command":"npx","args":"-y @modelcontextprotocol/server-github","environment":{"TOKEN":""}}}}');
  assert.ok(r.ok);
  assert.equal(r.servers[0].name, 'gh');
  assert.deepEqual(r.servers[0].args, ['-y', '@modelcontextprotocol/server-github']);
  assert.deepEqual(r.servers[0].env, { TOKEN: '' });
});

test('接受 env 与 environment 两种键名', () => { /* env 优先，缺失时读 environment */ });
test('识别 claude mcp add --transport http 命令', () => { /* name/url/http */ });
test('识别 npx 命令行且保留 Windows 路径与引号内空格', () => {
  const r = parseMcpPaste('npx -y @playwright/mcp@latest --user-data-dir "D:\\Work Bench\\pw"');
  assert.deepEqual(r.servers[0].args, ['-y', '@playwright/mcp@latest', '--user-data-dir', 'D:\\Work Bench\\pw']);
});
test('识别单行 URL 为 http 传输', () => { /* https://mcp.recall.cards/mcp → transport http */ });
test('无法识别时返回 ok:false 而不是抛异常', () => { /* "hello" */ });
```

- [ ] **Step 2: 跑测试确认失败**

Run: `cd LubanAgentWebHost/web; node --experimental-strip-types --test src/lib/mcpPaste.test.ts`
Expected: 模块不存在。

- [ ] **Step 3: 实现解析器**

顺序：`JSON.parse` → 取 `mcpServers|servers|根对象`；否则 `claude mcp add [--transport x] <name> <target>`；否则 `^(npx|uvx|docker)\s+...`（argv 用支持 `"` 包裹的切分器，引号内空格不切、反斜杠不转义）；否则整段只有一行 `https?://`。`transport` 归一：`url` 存在时 `type` 含 `sse` → `sse` 否则 `http`。名称缺失时用命令最后一个 token 去掉 `@版本` 与非法字符。

- [ ] **Step 4: 跑测试确认通过**

Run: `cd LubanAgentWebHost/web; node --experimental-strip-types --test src/lib/mcpPaste.test.ts`
Expected: PASS。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentWebHost/web/src/lib/mcpPaste.ts LubanAgentWebHost/web/src/lib/mcpPaste.test.ts LubanAgentWebHost/web/package.json
git commit -m "feat(mcp-market): 粘贴配置/命令/链接的解析器"
```

---

### Task 6: 抽屉组件与样式

**Files:**
- Create: `LubanAgentWebHost/web/src/pages/settings/McpImportDrawer.tsx`
- Modify: `LubanAgentWebHost/web/src/pages/settings/McpTab.tsx`（section-head 加按钮；渲染抽屉；导入成功后 `openEdit`）
- Modify: `LubanAgentWebHost/web/src/styles.css`（`.dialog` 块之后追加 `.mcp-drawer*` 一组）

**Interfaces:**
- Consumes: Task 4 `searchMcpMarket`/`toMcpSaveRequest`/`uniqueName`；Task 5 `parseMcpPaste`；既有 `capabilityApi.list/save`。
- Produces: `export function McpImportDrawer(props: { open: boolean; existingNames: string[]; onClose: () => void; onImported: (item: CapabilityItem) => void }): JSX.Element`

- [ ] **Step 1: 加样式**

追加 `.mcp-drawer-mask`（`position:fixed;inset:0;background:var(--overlay);display:flex;justify-content:flex-end;z-index:40`）、`.mcp-drawer`（`width:min(720px,100vw);height:100vh;display:flex;flex-direction:column;background:var(--surface);border-left:1px solid var(--border);box-shadow:-18px 0 48px rgba(16,24,40,.18)`）、`.mcp-drawer-head/-tabs/-body/-foot`、`.mcp-market-item*`、`.mcp-market-preview`、`.mcp-market-pager`，全部只用现有令牌（`--border`、`--surface-2`、`--green-soft`、`--radius`、`--text-dim`）。

- [ ] **Step 2: 实现抽屉**

结构：头（标题/副标题/关闭）→ 两个 Tab → 市场搜索（搜索框 + 三个筛选胶囊 + 列表 + 分页）→ 粘贴导入（textarea + 解析预览）→ 页脚（保存口径说明 + `https://mcpservers.org/all` 外链）。状态用 `createSignal`：`tab`、`q`（300ms 防抖）、`filters`、`cursors: (string|null)[]`、`page`、`items/loading/error`、`openId`、`paste`/`parsed`。

搜索：`cursors` 栈尾为当前 cursor，`下一页` 把 `nextCursor` 入栈，`上一页` 出栈，搜索词或筛选变化时清栈。筛选只对当页生效（注册表不支持服务端过滤）。同名判定用 `props.existingNames`；冲突时预览区主按钮文案为「另存为 `uniqueName(...)`」，另给红色「覆盖现有 x」。确认调用 `capabilityApi.save('mcp', toMcpSaveRequest(item, name))` 后 `onImported(saved)`。Esc / 点遮罩关闭，打开时聚焦搜索框。

- [ ] **Step 3: 接进 McpTab**

`McpTab.tsx` 的 `section-actions` 里在「新建 MCP」之前加主按钮（`class="btn primary"`），`openImport` 信号控制抽屉；`existingNames` 取 `items().map(i => i.name)`；`onImported` 里 `await reload()` 后 `openEdit(saved)`。

- [ ] **Step 4: 构建校验**

Run: `cd LubanAgentWebHost/web; npm run build`
Expected: 构建成功，无 TS 错误。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentWebHost/web/src/pages/settings/McpImportDrawer.tsx LubanAgentWebHost/web/src/pages/settings/McpTab.tsx LubanAgentWebHost/web/src/styles.css
git commit -m "feat(mcp-market): MCP 页增加市场导入抽屉"
```

---

### Task 7: 词表与收尾校验

**Files:**
- Modify: `LubanAgentWebHost/I18n/locales/zh-CN.json`
- Modify: `LubanAgentWebHost/I18n/locales/en.json`
- Generated: `LubanAgentWebHost/web/src/i18n/keys.generated.ts`（由脚本生成，勿手改）

**Interfaces:**
- Consumes: Task 6 组件里 `t()` 用到的键。

- [ ] **Step 1: 补词条**

在 `capability.mcp.*` 段落后追加（zh-CN 值全局唯一；「添加 / 取消 / 重试」直接复用已有的 `common.add` / `common.cancel` / `common.retry`，不要新增重复值）：

`capability.mcp.market.open`（从 MCP 市场导入）、`.title`、`.sub`、`.tab.search`（市场搜索）、`.tab.paste`（粘贴导入）、`.placeholder`、`.filter.stdio`（stdio）、`.filter.remote`（远端）、`.filter.noAuth`（免鉴权）、`.summary`（共 ${count} 条 · 第 ${page} 页）、`.empty`、`.loadFailed`（市场暂不可用，请稍后重试）、`.prev`（上一页）、`.next`（下一页）、`.previewTitle`、`.confirm`（确认添加）、`.dupNotice`（已存在同名条目）、`.saveAs`（另存为 ${name}）、`.overwrite`（覆盖现有 ${name}）、`.oauthWarn`、`.secretWarn`、`.added`（已添加 ${name}）、`.overwritten`（已覆盖 ${name}）、`.pasteLabel`、`.pasteHint`、`.parseFailed`、`.parsedAs`（已识别为 ${source}，${count} 个服务器）、`.savePasted`（填入条目并保存）、`.external`（去 mcpservers.org 逛）、`.footHint`（保存后为「私有 + 启用」，并直接展开编辑表单补密钥）。

`en.json` 同步同名键的英文值。

- [ ] **Step 2: 生成类型与校验**

Run: `cd LubanAgentWebHost; node I18n/tools/gen-keys.mjs; cd web; npm run i18n:check`
Expected: `keys.generated.ts` 出现新键；`i18n:check` 退出码 0。

- [ ] **Step 3: 全量构建与单测**

Run: `dotnet build LubanAgent.slnx; dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~McpRegistry"; cd LubanAgentWebHost/web; npm run test:unit; npm run build`
Expected: 全绿。

- [ ] **Step 4: 冒烟（重启 WebHost 后）**

重启 WebHost（词表启动时静态装载）→ 打开 `/profile/mcp` → 从市场导入 → 搜 `filesystem` → 预览字段 → 确认 → 列表出现条目且编辑表单展开 → 翻第 2 页再回第 1 页 → 贴 `mcpServers` JSON 走通 → 断网时列表显示「市场暂不可用」并可重试。

- [ ] **Step 5: 提交（产物单独一次）**

```bash
git add LubanAgentWebHost/I18n/locales/zh-CN.json LubanAgentWebHost/I18n/locales/en.json LubanAgentWebHost/web/src/i18n/keys.generated.ts
git commit -m "feat(mcp-market): 市场导入词条"
# 前端产物重建后单独提交
git add LubanAgentWebHost/wwwroot
git commit -m "build(webhost): 重建前端产物"
```
