# MCP 市场导入（/profile/mcp）设计

日期：2026-12-30
状态：v2（已按评审调整分页与同名策略，待开工确认）

## 1. 意图与背景

个人中心 `/profile/mcp` 目前只能手工新增 MCP 条目：名称、传输、命令、args、headers、environment 逐项填。迁移一份现成配置要对照来源抄六七个字段，容易抄错 JSON，也容易漏掉必须的密钥键。

目标是把"从第三方目录拿一个 MCP 装进来"压缩成：搜一下 → 看一眼将要写入的字段 → 确认。

需求的原始表述是"快速把三方 MCP（https://mcpservers.org/all）引入"。核对后发现该站点整站挂在 Cloudflare managed challenge 后面，`HttpClient` 直连返回的是挑战页，且没有对外 JSON API（列表是 1296 页 HTML 分页）。因此不能把它当作抓取目标，只能当"人肉检索入口"。真正可编程的数据源是官方 MCP Registry（`registry.modelcontextprotocol.io/v0/servers`），mcpservers.org 的 official 板块与之同源。

## 2. 目标 / 非目标

目标：

- 在 `/profile/mcp` 提供一个"从市场导入"入口，可搜索官方注册表并一键落成条目。
- 落库前的字段映射对用户完全可见，可取消。
- 提供"粘贴导入"兜住注册表没收录的长尾（mcpservers.org 其余条目、smithery、GitHub README 里的片段）。
- 保存后直接进入现有编辑表单，让用户补密钥、调可见性。

非目标（本批不做）：

- 不抓取、不镜像 mcpservers.org 的 3.8 万条目录。
- 不做 OAuth 授权流程（运行时只有 headers，没有 OAuth 客户端）。
- 不做"连接测试/列出工具"。
- 不新增第二条配置写入路径——写库仍走 `/capability/save`。

反目标（做了就算失败）：

- 导入的条目静默覆盖同名条目。
- 导入后把占位密钥（`Bearer <你的 PAT>`）当真值落库，用户以为已经能用。
- 为了"全量"在服务端塞一份几十 MB 的目录快照。

## 3. 约束（已核实）

- `registry.modelcontextprotocol.io/v0/servers`：`search` 可为空、`limit` 可用、`version=latest` 可过滤，返回 `servers[].server.{name,description,version,packages[],remotes[]}` 与 `_meta`。本机 `Invoke-WebRequest` 直连 200。
- `packages[]`：`{registryType: npm|pypi|oci, identifier, version, runtimeHint, runtimeArguments[], environmentVariables[{name,isRequired,isSecret,default,description}]}`，`transport.type` 恒为 `stdio`。
- `remotes[]`：`{type: streamable-http|sse, url, headers[]}`，无 OAuth 字段——注册表里的远端服务大量依赖 OAuth，只能如实标注"可能连不上"。
- 本地条目字段：`transport`（stdio/http/sse）、`command`、`url`、`args`（JSON 数组字符串）、`headers`（JSON 对象字符串）、`environment`（同上）。见 `CapabilityStore.BuildMcpExtra / SaveMcpAsync`。
- 前端 i18n 词表是后端唯一真源：新增键要同步 `I18n/locales/zh-CN.json` 与 `en.json`，再跑 `node I18n/tools/gen-keys.mjs`；WebHost 重启后 `/i18n/locale` 才会下发新词条。

## 4. 方案

考虑过三条：

- **A. 市场搜索（后端代理官方 Registry）**：结构化、可自动补全，无 Cloudflare 问题；只覆盖注册表在册服务器。
- **B. 粘贴导入**：前端解析 `mcpServers` JSON / `npx|uvx` 命令 / `claude mcp add` 命令 / 单个 URL，覆盖面最大，零网络依赖。
- **C. 内置精选清单**：离线稳定，但清单需长期手维，且"引入三方"退化成外链。

选定 **A + B**，共用一个抽屉、一套预览-确认收口。C 不做。

已确认的交互决策：

1. 形态为**右侧抽屉**（720px，整屏高，遮罩覆盖内容区），列表可与左侧已有条目对照。
2. 添加动作为**预览再确认**：行内展开将写入的字段，确认后才落库。
3. 保留"去 mcpservers.org 逛 ↗"外链作为长尾入口。原型见 `docs/mockups/2026-12-30-mcp-market-import.html`。
4. 列表**分页**：每页 30 条，底部「上一页 / 第 N 页 / 下一页」，不做无限加载。注册表只给 `metadata.nextCursor`（无总数、无随机页码），因此前端保留游标栈支持回退，页码按"本次会话已翻过的页"记数。
5. 粘贴解析只覆盖四种形态（`mcpServers` JSON / `npx|uvx|docker` 命令 / `claude mcp add` / 单行 URL），不解析 YAML 与 smithery 的 `--config`。

## 5. 怎么做

### 5.1 后端：注册表代理

新增 `LubanAgentWebHost/Services/McpRegistryService.cs` + `Controllers/McpRegistryController.cs`。

- `GET /mcp/registry/search?q=&limit=&cursor=`，走 `WebApi.RunGuardedAsync`（沿用现有登录态与错误包装）。
- 上游：`https://registry.modelcontextprotocol.io/v0/servers?limit={n}&version=latest[&search={q}][&cursor={c}]`；`limit` 默认 30、上限 50；`cursor` 原样透传注册表的 `metadata.nextCursor`。
- 6s 超时；进程内缓存 `(q, cursor) → 结果` 10 分钟（`MemoryCache` 或静态字典 + 过期时间），命中即返回，避免每次翻页/键入都打到上游。
- 按 `server.name` 去重，保留 `_meta.isLatest` 为真的版本；每页内去重不做跨页合并（注册表游标本身按 name 有序，重复概率极低）。
- 上游失败返回 **503** + i18n 错误串（与技能市场的 `SkillMarketUnavailableException → 503` 同口径），前端展示可重试的提示，不静默降级成空列表。

DTO（一次返回，前端直接渲染）：

```
{ items: [...see below], nextCursor: string|null }
```

条目：

```
{ name, displayName, description, version, repositoryUrl, websiteUrl,
  transport: "stdio|http|sse", command, args: string[], url,
  headersSkeleton: {k:v}, environmentSkeleton: [{name, isRequired, isSecret, description}],
  registryType: "npm|pypi|oci|remote", auth: "none|env|token|oauth" }
```

映射规则（`McpRegistryMapper`，纯函数，便于单测）：

- `registryType=npm` → `command=npx`，`args=["-y", identifier]`，再把 `runtimeArguments` 里的 positional 值追加进去。
- `registryType=pypi` → `command=uvx`，`args=[identifier]`，再追加 positional 值（不采用 `runtimeHint`：注册表里它只是提示词，不同宿主的可执行名不一致）。
- `registryType=oci` → `command=docker`，`args=["run","-i","--rm", identifier]`。
- `remotes[0].type=streamable-http` → `transport=http`；`sse` → `transport=sse`；`url=remotes[0].url`。
- `environmentVariables` → `environment` 骨架：键全部保留、值一律留空（不采用上游 `default`，避免把「示例值」默认成可用值）；`isSecret` 只用于提示，不改变存储（库里是明文，界面回显走脱敏）。
- `auth` 判定（只做提示，不参与落库）：有任一必填 env → `env`；远端带 headers → `token`；远端不带 headers → `oauth`（宿主没有 OAuth 支持，导入后未必连得上）；其余 → `none`。

### 5.2 前端：抽屉与两个 Tab

新增 `web/src/components/McpImportDrawer.tsx`（与 `SkillMarketDrawer.tsx` 同目录），复用 `Modal` 与既有 `.market-*` 骨架，只补 `.mcp-*` 样式，宽度 `.dialog.mcp-market-drawer` 640px；在 `McpTab.tsx` 的 section-actions 加「从市场导入」主按钮打开。

- **市场搜索 Tab**：输入框（防抖 300ms，打开抽屉即聚焦）+ 三个筛选胶囊（stdio / 远端 / 免鉴权）；列表行显示名称、包类型/传输/鉴权/版本徽标、描述、包名。点行内展开预览（transport / command / args / url / headers / environment），`auth=oauth` 时显示 warn 提示，`auth=env|token` 时显示「导入后要补几个值」提示。筛选是**对当前页的客户端过滤**（注册表没有服务端过滤参数），不触发重新请求。
- **分页**：抽屉底部「‹ 上一页 · 本页 N 条 · 第 M 页 · 下一页 ›」。前端维护 `cursors: (string|null)[]` 栈，首页 `cursor=null`；下一页把 `nextCursor` 入栈，上一页出栈；搜索词变化时清空栈回到第 1 页。`nextCursor=null` 时「下一页」禁用。检索请求带序号，旧响应晚回来不会盖掉新结果。
- **粘贴导入 Tab**：textarea + 解析预览。解析器 `web/src/lib/mcpPaste.ts`（纯函数）：依次尝试 `JSON.parse` 取 `mcpServers|servers`、`claude mcp add [--transport x] name target`、`npx|uvx|docker ...`、单行 `https?://...`；识别失败给出可读错误。
- **同名处理**：与 `/profile/skill` 引入 skills.sh 的口径保持一致——默认「保留两者」，主按钮变成「另存为 `name-2`」（依次递增）；「覆盖同名」是次要的破坏性选项，红色文字 + 二次确认。理由：两个同名 MCP 同时连接会让工具名重复进模型上下文，而覆盖会顺手毁掉用户已填的密钥，所以不设静默分支。
- 确认添加：先按归属用户查一遍同名条目（`capabilityApi.list('mcp')`）。无冲突直接保存；有冲突时预览区多出「另存为 `name-2`」与「覆盖 name」两个按钮。保存调用现有 `capabilityApi.save('mcp', …)`，`visibility=private`、`enabled=true`，成功后关闭抽屉、刷新列表，并直接用返回条目 `openEdit(saved)` 展开编辑表单。
- 抽屉支持 Esc / 点击遮罩关闭；打开时焦点进搜索框。

### 5.3 词表

新增 `capability.mcp.market.*`（标题、副标题、两个 Tab 名、搜索占位、三个筛选、分页、各状态文案、OAuth/密钥提示、粘贴格式与来源标签、已存在/另存为/覆盖、失败重试、外链文案），只同步 `zh-CN.json` 与 `en.json`，其余 12 语言按 en 兜底；改完跑 `node I18n/tools/gen-keys.mjs` 生成 `keys.generated.ts`。

## 6. 验收

- `dotnet build LubanAgent.slnx` 通过；新增 `McpRegistryMapper` 单测（npm/pypi/oci/remote 四种输入）与 `mcpPaste` vitest 用例通过。
- `npm run i18n:check`、`npm run build` 通过。
- 冒烟：`/profile/mcp` → 从市场导入 → 搜 `filesystem` → 添加 → 预览字段与期望一致 → 确认后列表出现条目且编辑表单已展开；贴 `mcpServers` JSON 能正确识别；翻到第 2 页再回第 1 页列表一致；导入一个已存在的同名条目时主按钮显示「另存为 xxx-2」，覆盖走二次确认；上游不可达时显示「市场暂不可用」提示且可重试。

## 7. 留给实现者的决定

- 缓存载体（`IMemoryCache` 还是静态字典）按项目现有依赖选。
- 抽屉在 <900px 视口下的宽度（建议 `min(720px, 100vw)`）。
- 注册表 `name` 形如 `io.github.owner/server`，`displayName` 取 `servers` 段的末段并首字母大写，必要时去连字符。

