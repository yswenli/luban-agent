# 实施设计：技能市场（skills.sh 一键引入）· `/profile/skill`

> 文档日期：2026-12-30　作者：MainAgent　状态：**待确认**（§14 三项需用户拍板后才落码）
> 关联 UI 原型：`docs/技能引入skills.sh-UI方案.html`（已交付，交互与视觉以它为准；本文 §13 列出原型里需要跟着改口径的 3 处）

---

## 1. 需求

在个人中心 `/profile/skill` 提供「从 skills.sh 快速引入第三方技能」的能力：用户不离开技能列表页，就能搜索或粘贴仓库 → 预览 → 一键装进本地能力库，装完立刻可用（免重启）。

用户已拍板两条：

1. **面板用右侧抽屉**：不跳路由，保留技能列表上下文。
2. **同名冲突默认保留两者**：新装那份自动改名，覆盖是次要的破坏性选项。

## 2. 目标与非目标

### 2.1 目标

- 抽屉内完成「搜索 / 粘贴仓库 → 预览 → 安装 → 完成」闭环，默认私有 + 启用 + 原名。
- 装进来的技能带**来源元数据**（仓库、路径、commit、安装时间），技能表新增「来源」列可辨识。
- 二次进入可「检查更新 / 更新」，按 commit 比对，覆盖同一技能而不产生重名副本。
- 全程走服务端出站，前端不直连 GitHub / skills.sh（CORS、代理、内网环境都不可靠）。
- 失败可降级：检索不可用时抽屉仍能用「粘贴仓库地址」导入。

### 2.2 非目标（本批不做）

- 不做技能评分/评论、不显示安装趋势图。
- 不做 skills.sh 账号绑定；不把本地技能发布回 skills.sh。
- 不引入 Node / `npx skills add` 依赖（服务端不需要 Node 运行时）。
- 不改 `SkillMdParser`、不改能力的可见性/权限模型、不动 `@` 面板取数口径。
- 不做自动后台更新（只在用户点「更新」时联网检查）。

## 3. 数据源实测结论（2026-12-30 本机 curl/PowerShell 直连验证）

这一节是本设计的地基，决定了哪些 UI 元素能做、哪些必须砍。

| 探测对象 | 结果 | 结论 |
| --- | --- | --- |
| `GET https://skills.sh/api/search?q=pdf` | `200`，JSON：`{query, searchType, skills:[{id, source, skillId, name, installs}], count, duration_ms}`，最多 100 条 | **可用**，作为唯一检索源 |
| `?q=` / `?q=a`（<2 字符） | `{"error":"Query must be at least 2 characters"}` | 搜索框必须 ≥2 字符才开始请求 |
| `/api/leaderboard`、`/api/trending`、`/api/hot`、`/api/skills/*` | 404 | **没有榜单 API**，榜单只能解析首页 HTML（脆弱） |
| `GET https://www.skills.sh/<owner>/<repo>/<skill>` 详情页 | 200，12 万字符 HTML；无 `__NEXT_DATA__`、无内联 JSON，安装量是 `260.2K` 这种人类格式 | 详情页**不做结构化解析**；Stars/审核信息不从 skills.sh 取 |
| `GET https://api.github.com/repos/vercel-labs/skills/git/trees/main?recursive=1` | 200，484 条目，`truncated=false`；技能在 `skills/find-skills/SKILL.md` | **GitHub API 可用**，用 tree 定位技能目录 |
| `GET https://api.github.com/repos/vercel-labs/skills` | `default_branch=main`、`stargazers_count=45739`、`size=4606KB` | Stars 从 GitHub 取（与 skills.sh 的 45.3K 一致） |
| `HEAD https://codeload.github.com/vercel-labs/skills/zip/refs/heads/main` | 200 | **codeload 可下整仓 zip 且不吃 API 限流**，作为下载通道 |

由此确定取舍：

- **搜索**：走 skills.sh `/api/search`，返回体只有 `id/source/skillId/name/installs` —— 没有 description、没有 stars。所以抽屉列表行只显示「技能名 + owner/repo + 安装量」，摘要留到预览阶段（从仓库读 `SKILL.md` 前 8KB）。
- **榜单**（原型里的 热门 / 趋势 24h / 最新 三段）**砍掉**：没有 API，解析首页 HTML 属于随时会断的硬依赖。取而代之：首屏放「搜索框 + 粘贴仓库/链接入口 + 常用分类词胶囊（pdf、excel、slides、review…）」。这会改动原型，见 §13。
- **审核信息 3 枚 pill**（Gen Agent Trust Hub / Socket / Snyk）**砍掉**：只在 skills.sh 详情 HTML 里，且格式是人类可读文本。P3 若要补，单独做 best-effort 解析。
- **安装通道**：`repo 元信息 → tree 定位路径 → codeload 拉 sha 固定的 zip → 本地筛目录 → 复用现有导入管线`。
- **限流**：匿名 GitHub API 60 次/小时/IP。单次安装约 2 次 API（repo + tree），更新检查 1 次/技能。仓库元信息与 tree 缓存 10 分钟，搜索缓存 2 分钟，足够手工操作。

## 4. 现状核对（逐条已读代码，结论会直接影响方案）

| 事实 | 出处 | 对设计的影响 |
| --- | --- | --- |
| 能力条目落在 **数据库表**（`ai_capability_skill` + 附件表 `ai_capability_skill_file`），不是 `.luban-agent/skills/<name>/` | `LubanAgentCore/Entities/DbCapabilitySkill.cs`、`DbCapabilitySkillFile.cs` | 原型里「写入 `.luban-agent/skills/pdf/`」的文案必须改（§13） |
| 运行时把技能**物化**到 `~/.luban-agent/cache/skills/<user>/<assetKey>`，以 `.contenthash` 标记比对 | `CapabilityConfigReader` → `DbCapabilitySkillMaterializer.Materialize` | 更新只需改库里的 `ContentHash` + 附件，下次构建自动刷新物化目录，**不需要清缓存逻辑** |
| 导入管线已具备解析/哈希/存附件/热生效：`ImportSkillsZipAsync`（ZIP → 最深含 `SKILL.md` 祖先目录分组 → 解析 frontmatter → 建条目 → 存附件 → `notifier.Notify`） | `CapabilityPackageService.cs:60-190` | 市场安装**复用**它，不新写一套 |
| ZIP 上游限额：条目数百字节上限 16MB（`MaxImportTotalBytes`），ZIP 条目上限 500 | 同上 | 超大技能要给可读报错，不能抛原始异常 |
| 重名处理 `Unique(originalName, usedNames)` 生成 `name` / `name1` / `name2`（数字后缀，**无连字符**） | `CapabilityPackageService.cs:148` | 原型写的 `pdf-2` 与实现不符，正文文案改「加数字后缀」（§13） |
| 名称唯一性只与**当前用户可见的**技能比较（`store.ListAsync(kind, userId, isAdmin:false)`） | 同上 `:119` | 别人的私有技能不会导致我改名，符合直觉，不用改 |
| `Extra` **不是自由 JSON**：`SaveSkillAsync` 只读白名单键（`category/triggerKeywords/promptTemplate/examples/content/assetKey/contentHash`），列表投影也只白名单回填 | `CapabilityStore.cs:337-345`、`:217-230` | **新增 `origin*` 键会被静默丢弃** → 必须新增实体列（§6） |
| 实体列新增要显式补列（大库跳过 CodeFirst）；现有先例 `EnsureCapabilityTables` + `EnsureColumn` | `LubanAgentWebHost/.../DatabaseInitializer`、`docs/实施设计-能力资产入库与动态加载.md` §10 | 补列写进 `DatabaseInitializer`，幂等 |
| 内置条目 `Source=builtin`：管理员只能启停、普通用户只读；`id<0` 不能存/删；删除是软删 | `CapabilityStore`、`CapabilityController` | 市场安装/更新必须显式拒绝 builtin 目标 |
| 弹层已有可复用外壳：`Modal`（`.overlay` + `.dialog`，Esc/遮罩关闭、`busy` 屏蔽关闭、`className` 可覆盖、`hasOpenModal()` 与设置浮层让位） | `web/src/components/Dialog.tsx`、`styles.css:5356-5405` | **不新写抽屉组件**，`<Modal className="market-drawer" busy=…>` + 一段 CSS 即可 |
| 技能页签结构：`settings-section` → `section-head`（`section-actions`：导入技能 / 导出技能 / 新建技能）+ 表格 `table capability-skill-row`（名称/分类/文件/归属/可见性/启用/操作） | `web/src/pages/settings/SkillTab.tsx:213-320` | 「从 skills.sh 引入」放 `section-actions` 首位；「来源」列插在分类之后 |
| 出站 HTTP 范式：`UpdateChecker` 用 `static readonly HttpClient` + `SemaphoreSlim` 单飞 + 成功 30min / 失败 5min 缓存 + 必带 User-Agent + 失败静默 | `LubanAgentWebHost/Hosting/UpdateChecker.cs` | 市场客户端照抄这套骨架 |
| I18n：14 个语言文件，新键只同步 `zh-CN.json` / `en.json`，再 `node I18n/tools/gen-keys.mjs`；`I18nCatalog` 启动静态装载，**新增词条必须重启宿主** | `I18n/locales/*.json`、`I18n/tools/gen-keys.mjs` | 验收步骤里要写「重启 WebHost」 |

## 5. 总体架构

```
浏览器 (SolidJS)                      WebHost (.NET 10)                        外网
┌──────────────────────┐   HTTP    ┌────────────────────────────┐        ┌─────────────────┐
│ SkillTab             │──────────▶│ SkillMarketController      │───────▶│ skills.sh       │
│  └ SkillMarketDrawer │           │  ├ SkillsShClient  (检索)   │        │  /api/search    │
│      (Modal 抽屉)     │           │  ├ GitHubSkillClient(解析)  │───────▶│ GitHub API      │
└──────────────────────┘           │  └ SkillMarketInstaller    │        │ codeload zip    │
                                   │         │                  │        └─────────────────┘
                                   │         ▼                  │
                                   │  CapabilityPackageService  │  ← 复用：分组/解析/哈希/附件/热生效
                                   │  CapabilityStore (SQLite)  │
                                   └────────────────────────────┘
```

分层职责：

- **Controller**：只做身份（`WebApi.UserId`）、参数校验、错误码映射（照 `CapabilityController` 风格，逻辑不外溢）。
- **`SkillsShClient`**：检索，只认 `https://skills.sh/api/search`；解析异常/超时/非 200 → 抛 `SkillMarketUnavailableException`，控制器映射成「市场不可用」。
- **`GitHubSkillClient`**：仓库元信息、tree、zip 下载。只允许 `github.com` / `api.github.com` / `codeload.github.com` 三个固定前缀，**不接受任意 URL**。
- **`SkillMarketInstaller`**：把选中的目录转成 `(相对路径, 字节)` 列表，调 Core 的共享安装方法。
- **Core**：把 `ImportSkillsZipAsync` 的主体抽成可复用 `UpsertSkillAsync`（§7.1），ZIP 导入与市场安装共用同一套分组/解析/限额/重名/通知逻辑。

## 6. 数据模型

### 6.1 `DbCapabilitySkill` 新增 5 列（均可空，无需回填）

| 列 | 类型 | 说明 |
| --- | --- | --- |
| `Origin` | `TEXT NULL`（长度 32） | `skills.sh` / `github` / 空（本地导入或自建） |
| `OriginRepo` | `TEXT NULL`（长度 160） | `owner/repo` |
| `OriginPath` | `TEXT NULL`（长度 256） | 仓库内技能目录，如 `skills/find-skills` |
| `OriginRef` | `TEXT NULL`（长度 64） | 安装时固定的 commit sha（短号展示取前 7 位） |
| `OriginInstalledAt` | `TEXT NULL` | ISO8601，安装/最近更新时刻 |

说明：**不复用 `Extra`**（§4 已证：未知键会被丢弃）。`Source` 保持 `import`（避免影响既有「导入」语义、导出判断与只读规则），来源辨识靠 `Origin`。

### 6.2 投影与请求

- `CapabilityListItem.Extra` 追加（只读投影）：`origin`、`originRepo`、`originPath`、`originRef`、`originInstalledAt`。
- `CapabilitySaveRequest.Extra` 接受同名字符串键 → `SaveSkillAsync` 写列（`GetExtra(request, "origin")` 这一族，与现有 8 个键同形态）。
- 普通「编辑技能」保存时**不清空** origin（前端不传这些键就保留旧值，实现上 `?? existing?.Origin`）。

### 6.3 迁移

`DatabaseInitializer` 新增 `EnsureCapabilityColumns()`（照 `EnsureWorkspaceColumns` 的 `pragma_table_info` + `EnsureColumn` 模板），对 `ai_capability_skill` 幂等补上述 5 列；新库仍由 `CodeFirst.InitTables<DbCapabilitySkill>()` 建全。`EntityBase` 的 `UpdateTime` 由现有机制维护，不额外加列。

## 7. 核心改动

### 7.1 Core：导入管线可复用（`CapabilityPackageService`）

现状是把「分组 → 逐组建条目」写死在 `ImportSkillsZipAsync` 里。抽出一个方法：

```csharp
internal static async Task<List<SkillUpsertResult>> UpsertSkillAsync(
    List<SkillGroup> groups,                 // (目录名, files) 已解压好的内存文件集
    string userId,
    SkillImportOptions? options,             // 新增：来源元数据 / 可见性 / 启用 / 覆盖目标
    string? actor, ICapabilityStore store, ICapabilityNotifier notifier, CancellationToken ct)
```

- `SkillImportOptions`：`Origin`、`OriginRepo`、`OriginPath`、`OriginRef`、`OriginInstalledAt`、`Visibility`（默认 private）、`Enabled`（默认 true）、`CategoryFallback`（默认 `imported`）、`OverwriteSkillId`。
- `ImportSkillsZipAsync(stream, userId, ct)` 变成 `Unzip → Group → UpsertSkillAsync(options: null)`，**对外行为与返回值逐字不变**（现有 `CapabilityPackageServiceUnitTest` 应全绿，这是本次重构的安全网）。
- `OverwriteSkillId` 非空时：校验目标存在、`OwnerUserId == userId`、`Source != builtin`，然后**原地更新**（Name / Visibility / Enabled / AssetKey 保持不动；Description / Category / TriggerKeywords / Content / PromptTemplate / ContentHash / origin* 覆盖 → `SaveSkillFilesAsync(id, files)` 整批替换 → 通知）。返回结果标记 `Overwritten = true`。
- 重名仍走 `Unique()`（数字后缀），不改规则。

### 7.2 WebHost：市场客户端

`LubanAgentWebHost/Services/Market/SkillsShClient.cs`

```csharp
// 骨架照 UpdateChecker：static HttpClient(Timeout 8s) + SemaphoreSlim 单飞 + 缓存 + 必带 UA
public Task<IReadOnlyList<SkillSearchHit>> SearchAsync(string q, int limit, CancellationToken ct);
// q 长度 <2 → 直接返回空（不打网络）；URL: https://skills.sh/api/search?q={Uri.EscapeDataString(q)}
// 返回 { id, source=owner/repo, skillId, name, installs }；缓存 2min（key=q.ToLower()+limit）
```

`LubanAgentWebHost/Services/Market/GitHubSkillClient.cs`

```csharp
public Task<RepoInfo> GetRepoAsync(string repo, CancellationToken ct);                    // api.github.com/repos/{repo}
public Task<IReadOnlyList<TreeEntry>> GetTreeAsync(string repo, string branch, CancellationToken ct); // ?recursive=1
public Task<Stream> DownloadZipAsync(string repo, string @ref, CancellationToken ct);     // codeload zip/{ref}
public Task<string?> GetLatestRefAsync(string repo, string path, CancellationToken ct);   // commits?path=&per_page=1
```

- `GetRepoAsync` / `GetTreeAsync` 缓存 10 分钟（key 含 repo+sanitized ref）。
- `DownloadZipAsync` 走流式 + 上限：**压缩包 ≤ 40MB**，超限中止并抛可读错误；解压沿用导入层 16MB/500 条上限。
- 无 token 默认匿名；P3 再接「Git 凭据里的 GitHub token」（升到 5000 次/小时）。
- 三个固定 host 白名单 + `repo` 正则 `^[A-Za-z0-9._-]+/[A-Za-z0-9._-]+$`、`ref` 正则 `^[A-Za-z0-9._-]+$`、`path` 正则 `^[A-Za-z0-9._/-]+$` 且不含 `..`。任何不匹配直接 400，不请求。

`LubanAgentWebHost/Services/Market/SkillMarketService.cs`（编排 + 对前端 DTO）：

- `ParseInput`：接受 `owner/repo`、`https://github.com/owner/repo[/tree/branch/path]`、`https://www.skills.sh/owner/repo/skill` 三种输入，归一成 `{repo, skill?, path?}`。
- `MatchPath(tree, skillId)`：优先「父目录名 == skillId 的 `**/SKILL.md`」，排除 `.` 开头目录（`.github`、`.automations`、`.vc` 实测存在）；命中多选时按路径深度升序；仍多选 → 返回候选让用户挑。

### 7.3 端点契约（新增，`SkillMarketController`）

沿用现有风格：`[HttpGet("skill/market/…")]` + `WebApi.RunGuardedAsync` + `WebApi.OkJson / FailJson`。

**1) `GET /skill/market/search?q=&limit=30`**

```json
{ "items": [ { "id": "anthropics/skills/pdf", "repo": "anthropics/skills",
               "skill": "pdf", "name": "pdf", "installs": 259919,
               "url": "https://www.skills.sh/anthropics/skills/pdf" } ] }
```

失败（超时/非 200/结构变了）→ `FailJson(503, "市场检索暂不可用，可粘贴仓库地址导入")`，前端渲染降级条而**不关抽屉**。

**2) `GET /skill/market/detail?repo=&path=&skill=&ref=`**

```json
{ "repo": "vercel-labs/skills", "branch": "main", "ref": "9f1c2ab…", "stars": 45739,
  "archived": false,
  "candidates": [ { "path": "skills/find-skills", "dir": "find-skills", "bytes": 41234 } ],
  "matched": { "path": "skills/find-skills", "dir": "find-skills",
    "name": "find-skills", "description": "…frontmatter…",
    "files": [ { "path": "SKILL.md", "size": 5120 } ], "totalBytes": 41234,
    "skillMdHead": "…前 8KB 原文…", "truncated": false } }
```

`matched` 仅在 `candidates.Count == 1` 或显式传入 `path` 时返回；否则前端渲染候选选择列表。

**3) `POST /skill/market/install`**

```json
// 入
{ "repo": "vercel-labs/skills", "path": "skills/find-skills", "ref": "9f1c2ab…",
  "skill": "find-skills", "name": null, "visibility": "private", "enabled": true,
  "overwriteId": null }
// 出
{ "id": 128, "name": "find-skills", "renamed": false, "overwritten": false,
  "fileCount": 6, "contentHash": "…", "ref": "9f1c2ab…" }
```

- `ref` 缺省则用 `HEAD` 最新；**安装时把实际 ref 写进 `OriginRef`**，保证「已装版本」可判定。
- 名称缺省 = skills.sh 的 `skillId`（前端默认填 SKILL.md 的 name，用户可改）。
- 走 `UpsertSkillAsync(options)`，装完 `notifier.Notify(CapabilityKind.Skill)` → 免重启。
- 错误码：`400` 参数不合法 / `404` 路径不存在或没有 SKILL.md / `409` 目标不可覆盖（内置或他人）/ `413` 体积超限 / `503` 外网不可达。

**4) `POST /skill/market/check`** `{ "ids": [128, 129] }` → `[{ "id":128, "latestRef":"…", "upToDate":false }]`（顺序请求，每技能 1 次 API，间隔 150ms）

**5) `POST /skill/market/update`** `{ "id": 128 }` → 内部等价 `install(overwriteId=id, ref=latest)`，出参与 install 一致。

## 8. 关键流程

### 8.1 安装（默认路径）

```
点「从 skills.sh 引入」→ 抽屉打开（不发请求）
  → 输入 ≥2 字符搜索 → GET search → 列表行（名称 / owner/repo / 安装量）
  → 点行 → GET detail → 预览（frontmatter、文件清单、SKILL.md 前 8KB、Stars、路径、ref）
  → 点「安装」（可改名称/可见性/启用）→ POST install
      ├─ 成功 → 抽屉切「完成卡」+ toast + 列表插新行并高亮 3s
      └─ 失败 → 停在预览，展示错误与可行动建议（换路径 / 稍后重试 / 改用 ZIP 导入）
```

### 8.2 同名冲突（用户已定：默认保留）

- 抽屉在预览阶段就**提前判定冲突**：拿 `capability/list?kind=skill` 的 Name 集合比对，命中时在安装按钮上方显示冲突条：
  - 默认选中「保留两者」：`已装的那份不受影响，新装会自动加数字后缀（pdf → pdf1）`。
  - 次要选项「覆盖同名技能」：红色危险样式，选中后按钮文案变「覆盖同名技能」，附提示 `会整体替换该技能目录，手改过的内容将丢失`；仅当同名条目 `canWrite && source != builtin` 才可选，否则置灰并给原因。
- 改名**由服务端 `Unique()` 决定**，前端只用返回值 `renamed=true` 提示实际落名（不本地推测后缀）。

### 8.3 更新

```
技能表「来源」列显示 `◆ skills.sh · 9f1c2ab`
  → 点行内「更新」→ POST check（单条）→ 已是最新：toast「已是最新（9f1c2ab）」
  → 有更新：确认弹层（说明将覆盖本技能、手改会丢）→ POST update → 成功 toast + 更新 ref 短号
```

### 8.4 降级

| 故障 | 前端表现 |
| --- | --- |
| skills.sh 不可用 | 搜索区显示「检索暂不可用」+ 保留「粘贴仓库/链接」输入框 |
| GitHub 不可达 / 超时 | 预览失败 + 「检查网络或代理后重试」，附当前输入原样保留 |
| 技能目录匹配到多个 | 候选列表（路径 + 文件数 + 大小），让用户选一个再预览 |
| 体积/条目超限 | `413` 文案明确给上限（40MB 包 / 16MB 解压 / 500 文件） |

## 9. 前端改动

### 9.1 抽屉：复用 `Modal`，不新写外壳

```tsx
// components/SkillMarketDrawer.tsx
<Modal
  title={t('skillMarket.title')}
  subtitle={t('skillMarket.sub')}
  className="market-drawer"
  busy={installing()}            // 安装中：Esc / 遮罩 / 关闭按钮全部失效
  onClose={onClose}
>
  {/* 四态：search → preview → installing → done */}
</Modal>
```

追加 CSS（`styles.css`，紧跟 `.dialog` 块之后）：

```css
.overlay:has(> .dialog.market-drawer) { place-items: stretch end; padding: 0; }
.dialog.market-drawer {
  width: min(556px, 100vw); max-width: 556px;
  height: 100%; max-height: 100vh; border-radius: 0;
  animation: drawer-in .18s ease;
}
@keyframes drawer-in { from { transform: translateX(24px); opacity: .6 } to { transform: none; opacity: 1 } }
@media (max-width: 640px) { .dialog.market-drawer { width: 100vw } }
```

沿用现有语义：`busy` 时不可关闭；`hasOpenModal()` 已保证与设置浮层不抢 Esc。**浅/深主题自动继承**（只用 `--surface/--border/--accent/--text-dim` 等既有令牌，不写死颜色）。

### 9.2 `SkillTab.tsx`

- `section-actions` 首位插 `<button class="btn">◆ {t('skillMarket.open')}</button>`（主按钮，现有「新建技能」降为 `btn ghost` 保持视觉层级——与原型一致）。
- 表头加「来源」列（在「分类」后），`capability-skill-row` 的 grid 列定义加一列；行内渲染：
  - `origin=skills.sh` → `<span class="tag">◆ skills.sh</span>` + `<code>9f1c2ab</code>`
  - `source=builtin` → `内置`
  - `source=import`（无 origin） → `导入`
  - 否则 → `自建`
- 行操作：`origin=skills.sh && canWrite` 时把「编辑」换成「更新」（编辑仍可从详情弹层进入，避免丢功能）。
- 安装成功后：`list.refresh()` + 高亮新行（不整页刷新、不跳路由）。

### 9.3 `lib/skillMarket.ts`

```ts
export const skillMarketApi = {
  search: (q: string, limit = 30) => get(`/skill/market/search?q=${encodeURIComponent(q)}&limit=${limit}`),
  detail: (p: { repo: string; path?: string; skill?: string; ref?: string }) => get('/skill/market/detail', p),
  install: (p: InstallBody) => post('/skill/market/install', p, { timeoutMs: 120000 }), // 下载+解压慢，放宽超时
  check: (ids: number[]) => post('/skill/market/check', { ids }),
  update: (id: number) => post('/skill/market/update', { id }, { timeoutMs: 120000 }),
};
```

`SkillMarketDrawer` 内的「阶段文案」（校验来源 → 拉取仓库快照 → 解析目录 → 写入技能库）**只是提示，不显示百分比**——服务端没有进度流，不做假进度。

### 9.4 I18n

新增 `skillMarket.*`（约 34 键），同步 `zh-CN.json` / `en.json`，其余 12 语言按 en 兜底；随后 `node I18n/tools/gen-keys.mjs` 生成 `keys.generated.ts`。

| key | zh-CN | en |
| --- | --- | --- |
| `skillMarket.open` | 从 skills.sh 引入 | Import from skills.sh |
| `skillMarket.title` | 引入技能 | Import a skill |
| `skillMarket.sub` | 搜索 skills.sh 或粘贴仓库地址，装进本地技能库 | Search skills.sh or paste a repo URL |
| `skillMarket.search.ph` | 搜索技能，如 pdf / excel / review（≥2 字符） | Search skills, e.g. pdf / excel / review |
| `skillMarket.paste.ph` | 粘贴 owner/repo 或 GitHub / skills.sh 链接 | Paste owner/repo or a GitHub / skills.sh link |
| `skillMarket.installs` | 安装 {n} | {n} installs |
| `skillMarket.preview.stars` | Stars {n} | Stars {n} |
| `skillMarket.preview.files` | {n} 个文件 · {size} | {n} files · {size} |
| `skillMarket.preview.path` | 仓库路径 | Repo path |
| `skillMarket.preview.ref` | 版本 | Version |
| `skillMarket.field.name` | 技能名称 | Skill name |
| `skillMarket.field.visibility` | 可见性 | Visibility |
| `skillMarket.field.enabled` | 启用 | Enabled |
| `skillMarket.install` | 安装 | Install |
| `skillMarket.installing` | 安装中… | Installing… |
| `skillMarket.done.title` | 已装进技能库 | Added to your skills |
| `skillMarket.done.desc` | {name} · {n} 个文件，已启用，免重启生效 | {name} · {n} files, enabled, live immediately |
| `skillMarket.conflict.title` | 已有同名技能 | Name already taken |
| `skillMarket.conflict.keep` | 保留两者（推荐） | Keep both (recommended) |
| `skillMarket.conflict.keep.desc` | 已装的那份不受影响，新装一份自动加数字后缀（{name} → {name}1） | The existing one is untouched; the new copy gets a numeric suffix |
| `skillMarket.conflict.overwrite` | 覆盖同名技能 | Overwrite the existing skill |
| `skillMarket.conflict.overwrite.desc` | 整体替换该技能目录，手改过的内容将丢失 | Replaces the whole directory; local edits are lost |
| `skillMarket.conflict.locked` | 该技能内置或无权修改，只能保留两者 | Built-in or not writable — keep both only |
| `skillMarket.unavailable` | 市场检索暂不可用，可粘贴仓库地址导入 | Market search unavailable — paste a repo URL instead |
| `skillMarket.col.source` | 来源 | Source |
| `skillMarket.source.builtin` | 内置 | Built-in |
| `skillMarket.source.import` | 导入 | Imported |
| `skillMarket.source.local` | 自建 | Local |
| `skillMarket.update` | 更新 | Update |
| `skillMarket.update.latest` | 已是最新（{ref}） | Up to date ({ref}) |
| `skillMarket.update.confirm` | 用上游 {ref} 覆盖当前技能？手改过的内容会丢失。 | Overwrite with upstream {ref}? Local edits will be lost. |
| `skillMarket.err.network` | 连不上 GitHub，检查网络或代理后重试 | Cannot reach GitHub — check network or proxy |
| `skillMarket.err.tooLarge` | 仓库或技能超过上限（包 40MB / 解压 16MB / 500 文件） | Over the limit (40MB zip / 16MB unpacked / 500 files) |
| `skillMarket.err.noSkill` | 这个仓库里没找到 SKILL.md | No SKILL.md found in this repo |

后端错误文案同样走 `I18n`（按 `Localizer` 现有用法取，失败时回落中文）。

## 10. 安全与限额

- **白名单出站**：只允许 `api.github.com`、`codeload.github.com`、`skills.sh`；不接受用户直接给 URL 的 host。
- **SSRF/路径穿越**：`repo/ref/path` 三处正则 + `..` 拒绝；解压后仍按现有导入逻辑归一化路径（已存在）。
- **限额**：ZIP ≤ 40MB；解压总量 ≤ 16MB、条目 ≤ 500（沿用 `CapabilityPackageService`）；单次请求 120s 超时；每用户同时只允许 1 个 install（`SemaphoreSlim(1)`，另一个 409「正在安装，请稍候」）。
- **不执行代码**：只落文件、只读 `SKILL.md` 文本。UI 在预览页给一条固定提示：技能正文会进入模型上下文，仓库里的 `scripts/` 不会被自动执行，但正文指令会影响模型行为——请只装可信来源（P3 可接审核信息展示）。
- **不写磁盘临时目录以外的地方**：下载走内存流 → 直接进 Core 导入，不留落盘 ZIP 残留。
- **日志**：只记 repo/ref/结果码，不记 `SKILL.md` 正文与用户输入全文。

## 11. 兼容与迁移

| 面 | 处理 |
| --- | --- |
| 数据库 | 5 列可空，`EnsureCapabilityColumns()` 幂等补列；老数据 `Origin` 为空 → 前端按 `source` 回落显示「导入/内置/自建」 |
| ZIP 导入 | `ImportSkillsZipAsync` 签名与返回**不变**，行为不变（单测回归） |
| 导出 | 导出 ZIP 不含 origin 元数据（只有目录内容），符合「换机器再导入即普通导入」的直觉 |
| 删除/编辑 | 编辑不清 origin；软删沿用现有；重建同名技能不会自动继承 origin |
| 离线/无外网 | 入口按钮仍显示；搜索失败给降级文案；管理端可在 P3 加开关隐藏入口 |
| I18n | 新键必须重启 WebHost 才生效（本地验收步骤已列） |

## 12. 测试与验收

### 12.1 单测

`LubanAgent.Tests/`：

1. `CapabilityPackageServiceUnitTest`（现有）—— 重构后**全绿**，证明导入行为未变。
2. `SkillUpsertOptionsUnitTest`（新）
   - 带 origin 选项安装 → 5 列写值正确、`Source=import`；
   - `OverwriteSkillId` → Name/Visibility/Enabled/AssetKey 不变、ContentHash 变化、附件被整批替换；
   - 目标为 builtin 或他人 → 抛/返回 409 语义；
   - 同名 → `pdf1`（断言数字后缀，锁死 §13 的文案口径）。
3. `SkillMarketServiceUnitTest`（新，注入 fake `HttpMessageHandler`）
   - `ParseInput` 四种输入归一；
   - `MatchPath`：`skills/find-skills` 命中、`.automations/.../skills/find-skills` 被排除、多命中返回候选；
   - 搜索结构异常 → `SkillMarketUnavailable`；`q` 长度 <2 → 空列表且零请求；
   - zip 超过 40MB / 解压超 16MB → 413 语义。
4. `CapabilityEntitySchemaTests` / `CapabilityMigratorTests` —— 新列建表与补列幂等。

### 12.2 手工验收（逐条过）

1. `/profile/skill` 点「从 skills.sh 引入」→ 抽屉从右侧滑出，地址栏不变、列表仍在背后；Esc 关闭；安装中 Esc 无效。
2. 搜 `pdf` → 出结果（含 `anthropics/skills/pdf` 类条目），安装量显示正确；切深色主题样式正常。
3. 预览 `vercel-labs/skills / find-skills` → 路径显示 `skills/find-skills`、文件清单与 Stars 有值。
4. 安装 → 完成卡 + toast + 列表出现新行（来源列 `◆ skills.sh · 短号`）→ **不重启**直接在会话 `@` 面板可用。
5. 再装同一技能 → 冲突条默认「保留两者」→ 实际落名带数字后缀（如 `find-skills1`），旧行内容不变。
6. 选「覆盖」→ 按钮变红、文案变「覆盖同名技能」→ 确认后同一行 ref 更新、文件时间更新、无新增行。
7. 断电式验证：拔网线点搜索 → 降级文案；粘贴 `owner/repo` 仍能安装（本地缓存/直连成功时）。
8. 装一个含 `references/` 的技能 → 物化目录 `~/.luban-agent/cache/skills/<user>/<assetKey>` 下文件齐全。
9. 1024px 宽窗口：抽屉 556px 不压垮列表；640px 以下抽屉占满。
10. 后端改 5 列后**重启 WebHost**，再确认新词条生效（I18n 静态装载）。

### 12.3 命令（PowerShell，本地）

```powershell
cd D:\WorkBench\Walle\luban\luban-agent
dotnet build LubanAgent.sln
dotnet test LubanAgent.Tests\LubanAgent.Tests.csproj --filter "FullyQualifiedName~Capability|FullyQualifiedName~SkillMarket"
cd LubanAgentWebHost\web; npm run build      # 产物进 wwwroot
node ..\I18n\tools\gen-keys.mjs
# 重启 WebHost 后再手工验收
```

## 13. 与 UI 原型的三处口径修正（落码时同步改 HTML）

| 原型现在的写法 | 实际实现 | 处理 |
| --- | --- | --- |
| 完成态「已写入 `.luban-agent/skills/pdf/`」 | 落能力库（DB 表）+ 运行时物化到 `~/.luban-agent/cache/skills/<user>/<assetKey>` | 文案改「已写入技能库，运行时按需物化到缓存目录」 |
| 冲突说明「新装一份自动改名 `pdf-2`」 | `Unique()` → `pdf1`（数字后缀、无连字符） | 改 `pdf → pdf1`，并在 §12 单测锁死 |
| 抽屉首屏「热门 / 趋势 24h / 最新」榜单 + 详情页 3 枚审核 pill | 无对应 API（§3 实测） | 首屏换「搜索 + 粘贴仓库入口 + 常用分类词」；详情去掉 pill，改 Stars/路径/版本/文件数 |

## 14. 待确认（落码前需用户点头）

| # | 议题 | 选项 | 建议 |
| --- | --- | --- | --- |
| D1 | 首屏检索形态 | (A) 只保留搜索 + 粘贴仓库（按实测能力，诚实）　(B) 另做首页 HTML 解析硬上榜单（脆弱、会随站点改版断） | **A** |
| D2 | 覆盖实现位 | (A) 抽出 `UpsertSkillAsync` 共享管线（ZIP 导入一并重构，靠现有单测兜底）　(B) 市场另写一套安装逻辑（重复解析/哈希/限额代码） | **A** |
| D3 | origin 元数据落点 | (A) `DbCapabilitySkill` 新增 5 列 + 幂等补列　(B) 塞进 `Examples` 等现有文本列（脏、会被编辑覆盖） | **A** |

另有两个次要确认点（可按建议直接做，不阻塞）：

- 更新检查是否只做「单条手动」（建议是，不做批量/定时）。
- 抽屉宽度 556px（与原型一致，建议固定值 + 640px 以下占满）。

## 15. 改动文件清单

后端（`LubanAgentCore`）

- `Entities/DbCapabilitySkill.cs`：新增 5 个可空列。
- `Services/Management/CapabilityPackageService.cs`：抽 `SkillGroup` / `SkillImportOptions` / `UpsertSkillAsync`；`ImportSkillsZipAsync` 改为薄封装。
- `Services/Management/CapabilityStore.cs`：`SaveSkillAsync` 写 origin 列；技能列表/详情投影补 5 键。
- `Models/CapabilityModels.cs`：`CapabilitySaveRequest`/`CapabilityListItem` 文档补键（类型不变）。

后端（`LubanAgentWebHost`）

- `Controllers/SkillMarketController.cs`（新，5 个端点）。
- `Services/Market/SkillsShClient.cs`、`GitHubSkillClient.cs`、`SkillMarketService.cs`、`SkillMarketModels.cs`（新）。
- `Infrastructure`/`DatabaseInitializer`：`EnsureCapabilityColumns()`。
- `I18n/locales/zh-CN.json`、`en.json` + `node I18n/tools/gen-keys.mjs` 生成 `keys.generated.ts`。
- 依赖注入：按现有 `Program`/`WebHost` 注册方式挂 3 个单例服务（`HttpClient` 共享）。

前端（`LubanAgentWebHost/web`）

- `src/components/SkillMarketDrawer.tsx`（新）。
- `src/lib/skillMarket.ts`（新）；`src/lib/types.ts` 补 DTO 类型。
- `src/pages/settings/SkillTab.tsx`：入口按钮、来源列、更新动作、安装后刷新与高亮。
- `src/styles.css`：`.market-drawer` 抽屉样式 + 来源列 grid 调整。

测试

- `LubanAgent.Tests/SkillUpsertOptionsUnitTest.cs`、`SkillMarketServiceUnitTest.cs`（新）；`CapabilityEntitySchemaTests` / `CapabilityMigratorTests` 补列断言。

文档

- `docs/技能引入skills.sh-UI方案.html`：按 §13 改 3 处口径。

## 16. 分期与工作量

| 期 | 内容 | 估时 |
| --- | --- | --- |
| S1 | 5 列 + 补列；`UpsertSkillAsync` 重构（原导入回归）；`SkillsShClient`/`GitHubSkillClient`/`SkillMarketService` + search/detail/install；抽屉（搜索/预览/安装/完成）；来源列；i18n | 2.5 天 |
| S2 | 冲突预判 UI（保留/覆盖）、`check`/`update` 端点与行内「更新」、错误码与降级文案打磨 | 1 天 |
| S3（可选） | 粘贴仓库常驻入口强化、候选路径选择器、审核信息 best-effort 解析、GitHub token（复用 Git 凭据） | 1 天 |

## 17. 风险

| 风险 | 影响 | 处置 |
| --- | --- | --- |
| skills.sh `/api/search` 变更或下线 | 搜索不可用 | 客户端隔离在 `SkillsShClient`，失败只降级搜索区；粘贴仓库路径永久可用 |
| GitHub 匿名限流 60/h | 集中安装会 403 | 元信息/tree 缓存 10min、串行单飞、错误文案指向「稍后重试或配 token」 |
| 国内网络不稳 | 下载超时 | 120s 前端超时 + 分阶段文案 + 明确网络提示；不改宿主代理设置（默认继承系统代理） |
| 整仓 zip 过大（monorepo） | 内存/耗时 | 40MB 上限 + 流式读取 + 错误码 413；P3 可改走 Git Trees 逐文件拉取 |
| 技能正文含提示注入 | 影响模型行为 | 预览显示原文片段 + 固定安全提示；只装可信来源；不在安装时执行任何脚本 |
| 覆盖操作误伤手改内容 | 用户数据丢失 | 覆盖为次要红色选项 + 二次确认弹层，默认保留两者 |
