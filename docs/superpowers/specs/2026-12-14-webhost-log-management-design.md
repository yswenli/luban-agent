# WebHost 日志管理设计

- 日期：2026-12-14
- 状态：已落码（2026-12-14，按本文件实现；测试与构建结果见交付说明）
- 关联原型：`luban-agent/docs/日志管理界面/`
- 入口：右上角用户菜单 →「日志管理」（仅内置管理员）

## 1. 意图与目标

### 1.1 为什么做

WebHost 的日志落在数据根下（Windows/macOS 默认 `~/.luban-agent/logs`，Docker 常为 `/data/logs`），目前只能到终端或文件系统里翻。内置管理员需要在不登录服务器、不装额外工具的情况下：

- 看到日志目录、文件清单、总占用与近期错误概况；
- 直接阅读某个日志文件，文件很大时不把整个文件读进浏览器；
- 下载单个文件用于离线分析；
- 删除不再需要的历史归档，控制磁盘占用。

### 1.2 目标

1. 用户菜单为内置管理员增加「日志管理」，位于「修改密码」与「退出登录」之间。
2. 页面 = 顶部统计（总占用、今日写入、近 24 小时 ERROR、最早日志）+ 左侧文件列表 + 右侧日志阅读器（原型 D）。
3. 日志正文区固定深色；页头、筛选与加载条跟随浅/深主题。
4. 大文件按字节窗口分段读取，单次原始响应 ≤ 1 MB；支持「加载下一段」「跳到末尾」「跳到行」。
5. 单文件下载走流式响应；删除仅允许日志历史归档，活动文件与审计文件禁止删除。
6. 仅内置管理员可用：菜单隐藏 + 接口二次校验。
7. 14 个语言包同步，中英 README 同步。

### 1.3 非目标

- 不做实时日志流式推送（SSE）；「跟随末尾」按轮询重取尾部窗口实现。
- 不做跨全文件关键字搜索；搜索只作用于已加载窗口。
- 不做日志级别配置、目录配置、滚动策略修改；页面只读展示框架配置的结果。
- 不删除审计文件（`llm-audit-*.jsonl`），页面只提供查看与下载；审计保留策略不在此功能内。
- 不读取日志目录之外的文件（包括任意路径参数、符号链接指向的外部文件）。
- 不自动创建日志目录；目录不存在时页面显示空态。

### 1.4 成功标准

- 内置管理员从菜单进入，5 秒内看到统计与文件清单（本地磁盘）。
- 100 MB 文件打开时首屏只请求 256 KB，浏览器内存占用不随文件大小线性增长。
- 刷新、切文件、加载下一段、跳到末尾、跳到行、下载、删除、清理均有可核对的结果。
- 普通管理员或普通用户直接访问 `#/logs` 或直接调接口得到 403，页面显示「仅内置管理员」。
- `dotnet test` 新增用例通过；`npm run i18n:check` 通过；`npx tsc --noEmit` 通过。

## 2. 现状与约束（已核实）

### 2.1 日志文件

框架 `LuBan.Logging`（`FileLoggerProvider` / `RollingFileWriter`）：

- 固定 5 个基础文件：`info.txt`、`debug.txt`、`warn.txt`、`error.txt`、`calllog.txt`，由 category 决定，不按时间自动切级别。
- `appsettings.json` 默认关闭 `logdebug`，`debug.txt` 通常不存在；统计不依赖它。
- 单文件达到 `MaxFileSizeMB`（默认 100）或跨天时滚动，归档名为 `{base}_{yyyyMMdd}[_{n}].{ext}`，例如 `info_20261213.txt`、`info_20261213_1.txt`。
- 最多保留 `MaxRollBackups`（默认 5）个同 base 备份；`CleanupOldBackups` 只按 baseName 清理。
- 写入用 `FileStream(FileShare.ReadWrite)`，读者可以并发打开；活动文件正在被写入。
- **每个文件由 `new StreamWriter(fs, Encoding.UTF8)` 创建，开头带 UTF-8 BOM（`EF BB BF`）**；读取首段时必须剥掉，否则首行 JSON 解析失败。

日志行是 JSON，分三种结构：

1. `info/debug/warn/error`：`LogInfo` 序列化，字段 `created`（本地时间字符串，无时区）、`serviceName`、`description`、`params`、`exception`（可能缺省）。样例：

```json
{"created":"2026-12-14 16:31:41.577","serviceName":"","description":"插件扫描完成：…","params":[]}
```

2. `calllog.txt`：`ApiLogInfo`（继承 `LogInfo`），除上述字段外还有 `traceId`、`url`、`requestMethod`、`input`、`output`、`statusCode`、`cost`；`description` 可能为空。
3. 审计 `llm-audit-{yyyyMMdd}.jsonl`：字段为 `ts`（带时区）、`session`、`purpose`、`seq`、`model`、`stream`、`input`、`output`、`total`、`ms`、`finish` 等，**没有** `created`/`description`。

级别由所在文件决定，行内没有可靠 level 字段。

### 2.2 目录

- `Program.cs:117-120` 启动时把 `LuBanLoggingOptions:Directory` 与 `LuBanAgent:TokenBudget:AuditDirectory` 的相对值解析到 `AgentHome.Root` 下；显式绝对路径（Docker `/data/logs`）原样保留。
- 解析后的值在 `configuration.InitConfigUtil()`（`Program.cs:131`）后可由 `ConfigUtil.Read("LuBanLoggingOptions:Directory")` 读取。
- 页面只显示服务端实际路径，不展示「Windows/macOS/Docker 应该在哪」这类与本机无关的模板。

### 2.3 WebHost 接口与鉴权

- 控制器由 SAEA.MVC 按 `/{controller}/{action}` 派发；现有前端以 `/system/...`、`/file/...` 小写调用。
- **SAEA.MVC 对 `int`/`long`/`int?` 形参的缺省处理有缺陷**：请求未带该参数时会抛 `NullReferenceException`，动作根本不执行。因此 `LogController` 的查询参数一律声明为 `string?`，在服务层解析。
- 动作统一经 `WebApi.RunGuardedAsync` 兜底；`WebApi.RequireAdminAsync` 允许任意管理员，不满足「仅内置管理员」。
- `UserAuthService.ValidateAsync(claims)` 返回 `DbAgentUser`，含 `IsBuiltIn`；`WebApi.IsBearerRequest` 表示宿主固定令牌（CLI/Codex），视为完全信任。
- 大文件下载使用 `BigDataResult`；其 5 参构造函数 `BigDataResult(Stream, string, HttpStatusCode, bool, string fileName)` 会写 `Content-Disposition`，直接使用，不手写响应头。
- 响应壳：`WebApi.OkJson` / `WebApi.FailJson`；POST 参数为 `payload` 包装 JSON；`AgentApiJson` 序列化会忽略 `null` 字段（前端按缺省处理）。

### 2.4 前端

- 路由全在 hash：`parseHash`（`lib/router.ts`）返回判别联合；`App.tsx` 用 `Switch` 选页面。新增 `#/logs` 需要改 `Route`、`openLogs`、`App.tsx`、`documentTitle.ts`、`closeOverlay`。
- 请求封装 `get/post`（`lib/api.ts`），自动带 Cookie、401 统一拦截；不提供 AbortSignal 的 GET。
- Toast：`showToast`；确认弹窗：`components/Dialog.tsx` 的 `ConfirmActionDialog`。
- 图标：`components/Icons.tsx` 已有 `file/download/trash/refresh/shield/folder/copy/terminal/play/close/search/alert`；缺 `pause`、`wrap`，需新增两个。
- i18n：`zh-CN` 是唯一真源，其他 13 个语言包必须键相同、**顺序一致**；`npm run i18n:check` 同时校验键与占位符。
- 开发模式 Vite 只代理白名单前缀（`vite.config.ts:20-42`），必须加 `'/log'`，否则 `npm run dev` 下整页接口 404。
- 页面骨架：`App` → `.app` → `.app-topbar` + `.shell`；`.shell` 已有边框/圆角，页面自身不要再套卡片外框。

## 3. 方案与取舍

| 方案 | 内容 | 取舍 | 结论 |
| --- | --- | --- | --- |
| A 双栏工作台 | 左文件、右阅读器 | 选文件与读日志效率高，统计信息弱 | 作为 D 的主体 |
| B 终端控制台 | 全深色流 + 级别/时间工具栏 | 盯实时问题顺手，但产品其余页面不这样，且真实日志按文件分级别，工具栏级别筛选无意义 | 不采用；其深色正文样式并入 D |
| C 仪表盘抽屉 | 统计卡 + 卡片 + 抽屉阅读器 | 适合巡检，打开阅读多一步，抽屉空间小于双栏 | 统计部分并入 D |
| D 统计 + 双栏（选定） | 页头一行统计 + A 的工作台 | 兼顾「先判断是否异常」与「马上看细节」；沿用既有双栏视觉，实现成本可控 | **落地** |

### 3.1 相对原型的必要修正

原型用虚构文本日志与「每行不同级别」，与实际不符，落码时按事实修正：

1. 去掉阅读器的 INFO/WARN/ERROR/DEBUG 筛选 chips：一个文件只有一种级别，筛选无意义。级别改在文件列表用文件类型标识，阅读器标题显示文件类型。
2. 日志行渲染时间 + 解析后的摘要；点击行展开原始 JSON（含 `params`/`exception`）。
3. 文件列表分组保持「正在写入 / 历史归档 / 审计」。
4. 统计副文案按真实口径：
   - 今日写入 = 活动文件当前大小之和；副文案显示「N 个活动文件」。
   - 近 24 小时 ERROR = 对 `error*.txt` 尾部有界扫描的计数；扫描到上限时显示「≥ N」。
   - 最早日志 = 受管文件的最小修改时间（滚动归档的 mtime 是该文件最后一次写入时间，会比第一天零点晚，文案不写成「第一条日志时间」）。
5. 目录 chip 只显示服务端真实路径，不显示环境模板。
6. 审计文件只读：可查看、下载，不可删除；清理只处理日志归档。

## 4. 后端设计

### 4.1 文件与职责

| 文件 | 职责 |
| --- | --- |
| `LubanAgentWebHost/Models/LogContracts.cs` | 请求/响应 DTO（record） |
| `LubanAgentWebHost/Services/WebLogFiles.cs` | 目录解析、文件名白名单、来源映射、路径边界、活动/类型判定 |
| `LubanAgentWebHost/Services/WebLogChunkReader.cs` | 纯文件读取：分段、尾部、行定位、BOM、UTF-8 边界；不依赖 WebApi，便于单测 |
| `LubanAgentWebHost/Services/WebLogService.cs` | 列表/统计/分段/下载/删除/清理；鉴权与异常映射 |
| `LubanAgentWebHost/Controllers/LogController.cs` | 路由透传，全部查询参数为 `string?` |
| `LubanAgentWebHost/Hosting/WebApi.cs` | 新增 `RequireBuiltInAdminAsync(string message)` |
| `LubanAgentWebHost/Services/WebAuthService.cs` | 私有内置管理员判定改为调用 `WebApi` 同一实现 |

### 4.2 目录解析与白名单

```csharp
// WebLogFiles
public static IReadOnlyList<LogLocation> ResolveLocations(string? logDir, string? auditDir);
// LogLocation { Source: "log"|"audit", Directory: string }
```

- 空值时回退 `Path.Combine(AgentHome.Root, "logs")`。`source → 目录` 的映射固定保留两条（同目录也保留），否则 `source=audit` 的读取会 404；去重只发生在页面展示的目录文本上。
- 不创建目录；目录不存在或不可访问时返回空清单。

文件名规则（`RegexOptions.CultureInvariant`）：

```
log:   ^(info|debug|warn|error|calllog)(_\d{8}(_\d+)?)?\.txt$
audit: ^llm-audit-\d{8}\.jsonl$
```

- 只认上述名字；`Path.GetFileName(name) == name`；日期段必须能按 `yyyyMMdd` 精确解析（拒绝 `info_20261399.txt`）。
- 组合后 `Path.GetFullPath` 必须位于对应目录下：目录先 `TrimEndingDirectorySeparator`，再拼一个 `Path.DirectorySeparatorChar` 作前缀（Windows 忽略大小写），避免配置尾巴带 `/` 时把全部文件判成越界。
- 拒绝 `FileAttributes.ReparsePoint`（防符号链接越界）。
- `active` 只对**实际枚举到**的五个精确名成立：`info.txt` / `debug.txt` / `warn.txt` / `error.txt` / `calllog.txt`。
- `kind`：`info|debug|warn|error|call|audit`；`group`：`active|archive|audit`。

### 4.3 接口

所有动作先 `WebApi.RunGuardedAsync`，内层：

```csharp
if (await WebApi.RequireBuiltInAdminAsync("仅内置管理员可查看日志") is { } denied) return denied;
```

#### GET `/log/list`

响应：

```json
{
  "directory": "C:\\Users\\yswenli\\.luban-agent\\logs",
  "auditDirectory": "C:\\Users\\yswenli\\.luban-agent\\logs",
  "stats": {
    "totalBytes": 260718592,
    "fileCount": 9,
    "activeBytes": 92682675,
    "activeFiles": 4,
    "errors24h": 17,
    "errorsLowerBound": false,
    "earliestUtc": "2026-12-08T03:12:00Z",
    "diskFreeBytes": 44238192640
  },
  "files": [
    {
      "source": "log",
      "name": "info_20261213.txt",
      "kind": "info",
      "group": "archive",
      "active": false,
      "size": 102340608,
      "modifiedUtc": "2026-12-13T16:00:01Z"
    }
  ]
}
```

- `diskFreeBytes`、`earliestUtc` 不可得时**字段不出现**（`AgentApiJson` 忽略 null），前端按缺省处理。
- 文件按「活动 → 归档（mtime 降序）→ 审计（降序）」返回。
- 统计在列举时一并计算；不做进程内缓存，扫描量有界（每个 `error*.txt` 尾部 512 KB，最多 6 个文件）。

#### GET `/log/chunk`

参数（全部为字符串，服务层解析）：

`source`、`name`、`offset`（默认 `0`）、`limit`（默认 `262144`，夹取 `32768–524288`）、`tail`（`1`/`true`）、`line`（≥1）。非法数字返回 400。

- `tail` 与 `line` 互斥；同时出现时 `line` 优先。
- `line=N`：从文件头扫描换行定位第 N 行行首；若 N 超过总行数，夹到最后一个完整行；返回 `startLine` 为实际行号。
- `tail`：取末尾 128 KB；**起点为 0 时首行完整，只剥 BOM，不丢弃**；起点大于 0 时才向后找到窗口内第一个 `\n` 并丢弃其前的半行。`startLine` 不返回。
- `offset` 小于 0 按 0 处理；大于等于 `totalBytes` 直接返回空 `lines`、`eof=true`。
- 普通分段：`offset` 由上一次响应的 `nextOffset` 传入。偏移 0 时剥 BOM 并返回 `startLine=1`；其余普通分段不返回 `startLine`（客户端自行累加）。

响应：

```json
{
  "offset": 0,
  "nextOffset": 262144,
  "totalBytes": 102340608,
  "eof": false,
  "truncatedLine": false,
  "startLine": 1,
  "lines": ["{json line}", "{json line}"]
}
```

读取规则（`WebLogChunkReader`）：

1. 打开 `FileStream(..., FileAccess.Read, FileShare.ReadWrite | FileShare.Delete, 64 KB, FileOptions.SequentialScan)`；带 `FileShare.Delete` 避免 Windows 上长期持有句柄阻塞框架滚动（`File.Move`）。
2. **实际读取起点 `start==0`** 时检测并跳过 3 字节 UTF-8 BOM（`offset=0`、`line=1`、小文件 `tail` 都会走这里）；响应里的 `offset` 记实际数据起点，剥 BOM 后为 3。`nextOffset` 从实际数据起点计算。
3. 从 `start` 读最多 `limit` 字节；若窗口内没有 `\n`，再读最多 `limit` 字节（合计上限 1 MB）继续寻找行尾。
4. 找到 `\n`：取到最后一个 `\n`（含）为止，按 `\n` 切分并去掉 `\r`；`nextOffset = start + lastNewlineIndex + 1`；空行保留为空字符串条目。
5. 仍没有 `\n`（超长行）：用严格 UTF-8 解码，失败时从尾部回退 1–3 字节重试，直到能完整解码；返回该文本一行，`truncatedLine=true`，`nextOffset` 指向回退后的边界（一定是合法码点边界）。下一次从该边界继续，同一逻辑行会被拆成多个连续的截断块；前端逐块标注「该行过长，已截断」，不会产出半个字符。
6. 窗口末尾是写到一半的行：丢弃最后一行，`nextOffset` 指向该行行首；`eof=false`，等下次读取。
7. 文件以换行结尾且 `nextOffset >= totalBytes` 时 `eof=true`。`totalBytes` 取打开时的长度；活跃文件在读取期间仍会增长，`eof` 可能提前为 true，刷新即可继续。
8. **不变式**：非 `eof` 时 `nextOffset > offset`（空文件除外）。
9. 文件在列举与读取之间被滚动/删除：`404`，文案「文件已滚动或删除，请刷新」。
10. 内存上限：单次原始字节 ≤ 1 MB；不整文件读入。

行定位实现（`line`）：

- 顺序扫描 `Stream` 的 64 KB 缓冲区，统计 `\n`；目标行的行首偏移即第 N-1 个换行后的位置。
- 最坏扫描整个文件（框架单文件上限 100 MB）；只在管理员点击「定位」时发生，可接受。
- 返回 `startLine`，客户端据此继续顺序加载与行号。

#### GET `/log/download`

- 参数 `source`、`name`；同上校验。动作注解与现有控制器一致：查询用 `[HttpGet]`，删除/清理用 `[HttpPost]`。
- `new BigDataResult(new FileStream(..., FileShare.ReadWrite | FileShare.Delete), "application/octet-stream", HttpStatusCode.OK, false, name)`；文件名由框架写 `Content-Disposition`。
- 失败返回 JSON 壳（浏览器会显示，不做额外提示页）。

#### POST `/log/delete`

Body（`payload` 包装）：`{ "source": "log", "name": "info_20261213.txt" }`

- 活动文件 → `409`「活动文件正在写入，不能删除」。
- 审计文件 → `409`「审计文件不允许删除」。
- 不存在 → `404`；非法名 → `400`。
- 成功 → `{ "deletedBytes": 102340608 }`。
- 硬删除，不进回收站（日志体积大，回收站会放大磁盘占用）。

#### POST `/log/cleanup`

Body：`{ "days": 30 }`（夹取 1–365，默认 30）

- 只删除 `source=log` 且 `group=archive`、`LastWriteTimeUtc < now - days` 的文件；活动文件与审计文件永远跳过。
- 返回 `{ "deleted": 4, "failed": 0, "bytes": 12345678, "names": [...] }`。
- 单个文件失败不中断，计入 `failed`；全部失败仍返回 200 + 结果（UI 显示部分成功）。

### 4.4 鉴权

`WebApi` 新增（`WebAuthService` 的同类私有方法改为调用它，避免两份口径）：

```csharp
public static async Task<ActionResult?> RequireBuiltInAdminAsync(string message)
{
    if (IsBearerRequest) return null;
    if (CurrentClaims is not { } claims) return FailJson(403, message);
    var user = await Runtime.Auth.ValidateAsync(claims).ConfigureAwait(false);
    return user is { IsAdmin: true, IsBuiltIn: true } ? null : FailJson(403, message);
}
```

- 菜单只对 `currentUser()?.isBuiltIn` 显示。
- 页面在 `403` 时显示「仅内置管理员」，不重试。

### 4.5 统计口径

- `totalBytes` / `fileCount`：全部实际存在的受管文件。
- `activeBytes` / `activeFiles`：活动文件（实际存在）大小之和与个数。
- `errors24h`：遍历 `error*.txt`（默认配置下最多 6 个：活动文件 + 5 个备份），从文件尾部读最多 512 KB；实际起点为 0 时首行完整、只剥 BOM；起点大于 0 时向后对齐到第一个完整行。按行剥 BOM 后解析 `created`（`DateTime.TryParse` + `CultureInfo.InvariantCulture` + `DateTimeStyles.None`，按本机时区比较），统计 `>= now-24h` 的条数。若文件长度 > 512 KB（窗口被截断）且**窗口内第一条成功解析的 `created` 晚于 now-24h**，说明更早的 24 小时内行可能被截掉，`errorsLowerBound=true`；若首条已早于 24 小时前，则 24 小时区间已被完整覆盖，计数精确。
- 解析失败的行不计入错误数（避免把 BOM/半行/损坏行放大成错误）。
- `earliestUtc`：受管文件最小 `LastWriteTimeUtc`，无文件时不返回。
- `diskFreeBytes`：`DriveInfo` 尽力而为，失败（容器/网络卷）不返回。

## 5. 前端设计

### 5.1 路由与入口

- `Route` 增加 `{ name: 'logs' }`；`parseHash` 识别 `#/logs`；`openLogs()` → `navigate('#/logs')`。
- `App.tsx` 在 `Switch` 中增加 `<Match when={view().name === 'logs'}><LogsPage /></Match>`。
- `documentTitle.ts`：`logs` → `t('logs.title')`。
- `router.ts` 的 `closeOverlay` 增加 `logs` 分支：从日志页打开设置再关闭时回到 `#/logs`，而不是首页。
- `TopBar.tsx` 用户菜单在「修改密码」后插入：

```tsx
<Show when={user().isBuiltIn}>
  <button class="menu-item" onClick={() => { setUserMenu(null); openLogs(); }}>
    <Icon name="terminal" size={15} />
    {t('logs.menu')}
  </button>
</Show>
```

- `menuAt` 的高度参数保持 184：菜单锚在顶栏，底部不会溢出，改高度没有收益。
- 非内置管理员直接访问 `#/logs`：页面仍渲染，首次请求 403 → 显示「仅内置管理员」。

### 5.2 页面结构

`pages/Logs.tsx`（新）：

```
logs-page
├─ logs-head：标题 + 「仅内置管理员」badge + 刷新/清理按钮
│  └─ logs-path：服务端目录 chip + 复制
├─ logs-stats：4 张卡（总占用/今日写入/近24h ERROR/最早日志）
└─ logs-workbench
   ├─ logs-files：筛选框 + 分组列表 + 自动刷新状态
   └─ logs-viewer：文件标题 + 下载/删除 + 工具栏（搜索/跟随/换行）
      ├─ logs-scroll（固定深色）
      └─ logs-loadbar：进度 + 跳到行 + 加载下一段 + 跳到末尾
```

与原型 D 一致；去掉页头副标题与「日志可能包含敏感信息」提示（用户明确要求）。统计卡窄屏（<1040px）2×2。
总占用卡副文案 = 文件数（磁盘剩余可得时追加「磁盘剩余」）；今日写入卡副文案 = 活动文件数；ERROR 卡在下界时显示「≥ N」。

### 5.3 交互

- 进入页面：`GET /log/list` → 选中第一个活动文件（无活动文件则选最新归档）→ `chunk(offset=0)`。
- 选择文件：清空旧内容与行号，加载首段；旧请求用递增 `requestId` 丢弃。
- 加载下一段：`offset = nextOffset`，追加；行号从 `startLine + lines.length` 递增（首段 `startLine=1`）。
- 跳到末尾：`tail=1`，替换内容，行号列显示 `–`。
- 跳到行：`line=N`，替换内容；服务端把 N 夹到最后一行，前端按返回的实际 `startLine` 更新行号并提示「已定位到第 N 行」；只有输入非数字时才提示「请输入有效行号」。
- 跟随末尾：开启后每 5 秒重取尾部窗口；用户手动离开底部（scrollTop 距底 > 40px）时暂停自动滚动但继续刷新；关闭即停止轮询。
- 搜索：只过滤已加载行，命中高亮；用 `split` + JSX `<mark>` 渲染，避免 `innerHTML`。
- 换行：切换 `white-space`。
- 行详情：点击行展开原始 JSON（`<pre>`），再点收起；只保留一个展开项。
- 下载：`window.open('/log/download?...')`；按钮不等待响应。
- 删除：`ConfirmActionDialog`；活动文件与审计文件不显示删除按钮；成功后刷新列表，若删的是当前文件则切换到首个可用文件。
- 清理：按当前清单计算 30 天前的日志归档数量/大小（不含审计），确认后 POST；完成后刷新并 toast 结果。
- 自动刷新：页面可见时每 10 秒拉取 `/log/list`；只更新统计与文件列表，不打断当前阅读（当前文件消失时才切换）。

### 5.4 行解析

```ts
interface LogRow {
  raw: string;
  time: string;      // 见下方 fallback
  text: string;      // 摘要
  service: string;   // serviceName，非空时以弱化前缀显示
}
```

- 先剥掉行首 `\uFEFF`，再 `JSON.parse`；失败 → 整行作为 `text`，不显示时间。
- 时间 fallback：`created` → `ts`（审计）→ 空。两者都按字符串原文取 `HH:mm:ss.SSS`，不经过 `Date` 转换（`created` 是宿主本地时间、`ts` 带宿主时区，转换到浏览器时区会让两类文件失去可比性）。
- 摘要 fallback：
  - `description`；
  - `calllog`：按 `requestMethod`、`url`、`statusCode`、`cost` 逐段判空拼接；
  - `audit`：按 `model`、`purpose`、`input`、`output`、`ms` 逐段判空拼接，缺字段直接跳过；
  - 仍为空 → 原始行。
- 级别色按文件 `kind`：info/call 蓝、warn 黄、error 红、debug 灰、audit 紫；行详情保留原始 JSON。
- `created` 无时区，按原文显示时间部分，不做时区换算。

### 5.5 样式

- `logs-scroll` 固定 `#0f1216`，字色 `#c9d1d9`，行号 `#4d5763`，时间 `#5b6673`，描述 `#c9d1d9`，搜索命中 `#d29922` 底 + 深色字；滚动条深色。
- 页头、统计卡、文件列表、加载条全部用现有令牌（`--surface`、`--border`、`--text-dim` 等），深浅主题自动切换。
- 文件列表：300px 左栏，行高 46px；活动文件右侧绿点；归档悬停显示下载/删除小按钮；审计只显示下载。
- 新增图标：`pause`、`wrap`。

## 6. i18n 与文档

新增 `logs.*` 键（zh-CN 真源），14 个语言包**按同一顺序**补齐：

```
logs.menu, logs.title, logs.adminOnly, logs.cleanup, logs.cleanupBody,
logs.cleanupEmpty, logs.cleanupDone, logs.cleanupFailed, logs.pathLabel,
logs.copyPath, logs.total, logs.today, logs.activeFiles, logs.errors,
logs.earliest, logs.filesCount, logs.diskFree, logs.errorsApprox,
logs.groupActive, logs.groupArchive, logs.groupAudit, logs.live,
logs.searchFiles, logs.autoRefresh, logs.deleteTitle, logs.deleteBody,
logs.deleted, logs.searchInChunk, logs.wrap, logs.follow, logs.pause,
logs.loaded, logs.nextChunk, logs.jumpEnd, logs.jumpToLine, logs.locate,
logs.linePlaceholder, logs.emptyChunk, logs.noFiles, logs.invalidLine,
logs.truncatedLine, logs.located
```

- 复用 `common.cancel`、`common.download`、`common.delete`、`common.refresh`、`common.copied`。
- 尺寸用 `formatBytes`，不新增单位键。
- README 用户菜单段补一句：日志管理仅内置管理员可见。
- `web/vite.config.ts` 的 `apiPrefixes` 增加 `'/log'`。
- 设计文档与原型保留在 `docs/`，不参与构建。

## 7. 错误与边界

| 场景 | 行为 |
| --- | --- |
| 非内置管理员 | 403；页面显示「仅内置管理员」，菜单不出现 |
| 目录不存在/不可访问 | 200 + 空清单 + 统计 0；页面空态 |
| 文件被滚动/删除 | chunk/download/delete 返回 404，前端 toast 并刷新清单 |
| 活动文件删除 | 409，前端也不显示删除按钮 |
| 审计文件删除 | 409，前端不显示删除按钮；清理也不包含 |
| 非法文件名/路径穿越/符号链接 | 400 或 404，不读取 |
| 文件被占用（Windows） | 读取带 `FileShare.ReadWrite | FileShare.Delete`；删除失败计入 `failed` |
| 磁盘信息不可用 | `diskFreeBytes` 缺省，统计卡不显示剩余 |
| 单行超过 1 MB | `truncatedLine=true`，前端在行尾标注「该行过长，已截断」 |
| 跳行超过总行数 | 夹到最后一行；前端按实际 `startLine` 更新行号 |
| 日志行不是合法 JSON | 原文显示，不影响其它行 |
| 首行 BOM | 服务端剥掉；前端解析前再兜底剥一次 |
| 请求期间切换文件 | 前端按 `requestId` 丢弃旧响应 |

## 8. 测试计划

### 8.1 单元测试（`LubanAgent.Tests`）

`WebLogFilesUnitTest`：

- 合法/非法文件名（`info.txt`、`info_20261213_1.txt`、`llm-audit-20261214.jsonl`、`other.txt`、`../info.txt`、`info_20261399.txt`）。
- 活动文件判定；`kind`/`group` 映射。
- 路径边界与重解析点拒绝（能创建符号链接的平台）。
- 目录解析去重与回退。

`WebLogChunkReaderUnitTest`：

- 多字节 UTF-8 中文跨 chunk 边界不产生 ``；首段剥 BOM。
- `nextOffset` 落在行首，连续读取拼接后与原文一致。
- 非 eof 时 `nextOffset > offset`（含首字节为换行的空行场景）。
- 末尾无换行时丢弃半行，`eof=false`；补齐后读到。
- `tail=1` 从完整行开始，不返回半行。
- `line=N` 返回正确的 `startLine` 与首行文本；N 超界夹到最后一行。
- 超长无换行行返回 `truncatedLine=true` 且前进有界。
- 文件不存在/空文件/带 BOM 的空文件。

`WebLogRoutesUnitTest`：

- 断言控制器类名为 `LogController`（保证 `/log` 映射不漂移）。
- 反射钉住 `List/Chunk/Download/Delete/Cleanup` 的动作名与参数名（`source/name/offset/limit/tail/line/payload`）。
- 断言所有查询形参类型为 `string`（规避 SAEA 数值形参缺省崩溃）。
- 断言 `List/Chunk/Download` 带 `[HttpGet]`、`Delete/Cleanup` 带 `[HttpPost]`。

### 8.2 校验

- `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~WebLog"`。
- `dotnet build LubanAgent.slnx`。
- `cd LubanAgentWebHost/web; npm run i18n:check; npx tsc --noEmit; npm run build`。
- `npm run build` 会把 `../wwwroot` 整目录重建（`emptyOutDir: true`），生成文件哈希会整体变化；这是冒烟前的必做步骤，交付时在说明里列出该产物变更。
- 手动冒烟：启动 WebHost → 内置管理员登录 → 菜单进入 → 切文件/加载下一段/跳到末尾/下载/删除归档；非内置管理员确认无菜单与 403。未实际执行时在交付说明中写「未运行」。

## 9. 实施顺序

1. `WebLogFiles`、`WebLogChunkReader`、契约与单测（先跑通纯逻辑）。
2. `WebLogService` + `LogController` + `WebApi.RequireBuiltInAdminAsync` + `WebAuthService` 口径复用。
3. 前端 `lib/logs.ts`、`pages/Logs.tsx`、样式、路由/菜单/图标、`vite.config.ts`。
4. 14 语言包 + README 中英。
5. 构建、测试、i18n/类型检查；修复回归。
6. 按审查意见回写文档与实现。

## 10. 风险与回滚

- **误删**：只允许日志归档，活动文件与审计文件双重拒绝（UI + 服务端）；确认弹窗列出文件名；无批量「全部删除」。
- **跳行扫描慢**：单文件上限 100 MB，最坏扫描一遍；只在点击时发生。若实测不可接受，退化为「跳到位置百分比」，同时更新本文档与原型。
- **统计口径误导**：今日写入按活动文件大小、ERROR 计数标注「≥」；不显示无法精确计算的值；`logdebug` 默认关闭，不展示 debug 占比。
- **滚动不被阻塞**：读取/下载句柄带 `FileShare.Delete`，Windows 上 `File.Move` 可以立即改名成功；已打开的句柄继续把旧文件读完，不会推迟滚动。
- **审计无限增长**：审计文件不属于本功能的清理范围；本页只读，避免误删计费/调用审计。
- **多实例/共享目录**：删除失败计入 `failed`，不会影响宿主运行。
- **回滚**：删除本功能只涉及新增文件与少量路由/菜单/i18n 改动；移除菜单项与路由即可隐藏入口，后端控制器保留不会影响现有功能。

## 11. 已做决策（记录）

- 选择 D（统计 + 双栏），深色正文，去掉页头提示文字。
- 入口为独立页面 `#/logs`，不塞进设置浮层。
- 仅内置管理员，不是任意 admin。
- 只读配置：不在页面修改目录、滚动大小、备份数。
- 硬删除日志归档；审计文件只读；活动文件禁删。
- 精确行号跳转保留，采用服务端顺序扫描；不做全文搜索。
- 所有查询参数用 `string?`（规避 SAEA 数值形参缺省缺陷），服务层解析。
- 不新增第三方依赖。