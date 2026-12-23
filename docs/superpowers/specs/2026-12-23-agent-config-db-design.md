# 智能体配置页（LuBanAgent 段入库）设计

- 日期：2026-12-23
- 范围：`luban-agent/LubanAgentWebHost`（宿主 + Web 前端）、`luban-agent/LubanAgentCore`（设置存储与服务）
- 关联 mockup：`specs/2026-12-23-agent-config-page-mockup.html`

## 1. 目标与背景

`luban-agent/LubanAgentWebHost/appsettings.json` 中的 `LuBanAgent` 段是**进程级单例配置**：框架在 `luban-framework/LuBan.AIAgent/LuBanAgentExtensions.cs` 的 `AddLuBanAgent` 中通过 `configuration.GetSection("LuBanAgent")` 一次性绑定到 `LuBanAgentOptions`（`:53`），宿主的 `RuntimeEnvironmentService` 亦直接按 `configuration["LuBanAgent:Tools:Browser:..."]` 等键读取（`:158/187/258/352/415/452/527`）。

该段叶子键数量多（`Providers` 12 个厂商、`TokenBudget` 约 40 项，以及 `Session` / `Compaction` / `Tools` / `Confirmation` / `Auxiliary` / `Orchestration` / `Plugins` 等；`TurnBudget` 与 `VisualCompanion` 子段已随后续变更下线），全部以文件形式维护，普通用户无法在界面上调整。

本设计要把该段从 `appsettings.json` 移出，落进设置表，并在个人信息管理里提供一个配置页面。

### 决策（已与需求方确认）

1. **全局一份**：配置属于进程级，不是每用户一份。页面仅管理员可见可写。
2. **落表方式**：值即为 JSON 原文，存入 `ISettingStore` 的全局级。
3. **界面形态**：纯分组表单 + JSON 兜底两种方式。**不做**配置树、不做双栏 JSON 预览、不做视图切换。
4. **页面上不呈现技术性说明**（存储位置、权限模型、需重启等一律不进 UI）。

## 2. 非目标

- 不改 `LuBanAgent.Providers` 的既有归属。供应商列表当前由 `ProviderTab` 走用户级 `provider.list`（`LubanAgentCore/Configuration/ConfigManager.cs:27`、`Services/ProviderHelper.cs:57`），已入库且为**用户维度**；本页面不接管该段，避免同一份配置出现两个写入口。
- 不引入配置版本管理、审计回溯、多人并发编辑冲突解决（全局配置仅管理员单点使用）。
- 不改框架侧公开 API 语义。若需改动 `LuBanAgentExtensions` 的 `IOptions` 消费方式，仅限 A 阶段并单独评审。

## 3. 存储设计

### 3.1 键与值

| 项 | 值 |
|---|---|
| 分区 | 全局级（`ISettingStore` 的 global 分区，非 `SetUser`） |
| 键名 | `agent.config` |
| 值 | JSON 文本（`ISettingStore` 注释明确「值为 JSON 文本，原样存取」） |

值的合法形态有两种，读取时均应接受（对齐 `LuBan.Web.Core/AIAgent/LuBanAgentConfigResolver.cs:55` 的 `NormalizeDbJson` 容忍语义）：

1. 裸节对象：`{ "DefaultModel": "...", "Session": { ... } }`
2. 带外层包装：`{ "LuBanAgent": { "DefaultModel": "..." } }`

写入时统一归一化为裸节对象（即去掉可能的 `LuBanAgent` 外层），保证库内格式单一。

### 3.2 种子（必做）

**风险**：`appsettings.json` 中 `LuBanAgent` 段有一批值**不是** `LuBanAgentOptions` 的代码默认值。只删不迁会导致行为退化。必须先在首次启动时落表，以下为已核实的非默认值清单：

| 键 | 当前文件值 | 说明 |
|---|---|---|
| `ConcurrentToolInvocation` | `true` | 代码默认 `false`（逐个串行） |
| `DebugMode` | `true` | |
| `Confirmation.TimeoutSeconds` | `-1` | 永久等待，不超时 |
| `Interaction.TimeoutSeconds` | `-1` | 永久等待，不超时 |
| `Orchestration.PlannerReasoningEffort` | `None` | 规划阶段关闭思考 |
| `Session.IdleUnloadMinutes` | `30` | 代码默认 60，WebHost 特意取 30 |
| `Session.CompactTargetMessages` | `200` | |
| `Session.CompactThreshold` | `20` | |
| `Compaction.KeepTokens` | `30000` | |
| `Compaction.BufferPercent` | `15` | |
| `Compaction.MinBufferTokens` | `16000` | |
| `Compaction.SummarizePercent` | `80` | |
| `Compaction.SummarizeMaxTokens` | `60000` | |
| `TokenBudget.ToolPreset` | `full` | |
| `TokenBudget.DefaultReasoningEffort` | `medium` | |
| `TokenBudget.ToolResultSpillThresholdTokens` | `12000` | |
| `TokenBudget.ToolResultMaxTokens` | `12000` | |
| `MaxToolLoopIterations` | `5000` | |
| `DefaultModel` | `deepseek:v4.1flash` | |
| `SystemPrompt` | `你是一个智能助手，可以帮助用户完成各种任务。` | |
| `ApiRetry.*` | `Enabled/MaxAttempts=4/BaseDelayMs=1000/BackoffFactor=2/MaxDelayMs=30000` | |

**seed 规则**：与 `SettingsMigrator` 同口径——**表内已存在 `agent.config` 即跳过**，重复启动不覆盖用户改过的值。首次启动时的取值来源为「`LuBanAgentOptions` 默认值 + 文件残余值」合并后的结果，序列化为裸节 JSON 写入。

**seed 不得包含宿主现算的路径**（实现校正）：seed 的取值来源必须是**叠加宿主 overrides 之前**的配置文件配置（`Program.cs` 里 `AgentConfigOverlay` 那一层之前）。`LuBanAgent:Plugins:StateFile` 与 `LuBanAgent:TokenBudget:AuditDirectory` 是宿主每次启动按数据根现算的绝对路径，固化进表后换机器/换用户就指向别人目录。

`Also`：`appsettings.json` 的 `LuBanAgent` 段**只能在上表全部落表并验证后**才可删除，删除与 seed 落库不能在同一提交里只改其中一半。

### 3.3 删除文件段后的键缺失处理

`LuBanAgent` 段清空后，`configuration["LuBanAgent:xxx"]` 的读取方（`RuntimeEnvironmentService` 的 `Tools:Browser/Retrieval/Script`、`TokenBudget:AuditDirectory`、`Plugins:StateFile`）必须仍能拿到值。B 阶段通过「DB 源叠加进 `IConfiguration`」保证这一点，不得依赖缺省分支。

## 4. 配置生效方案（B 先，A 后）

### 4.1 关键顺序约束（已核实）

`Program.cs:108` 的 `AgentHostBuilder.BuildConfiguration(args)` 在方法内部按「程序目录 appsettings.json → 当前工作目录 appsettings.json → 环境变量 → 命令行 → `ApplyUserDataDefaults`」构建（`AgentHostBuilder.cs:35`）。此后宿主还会再叠一层 overrides（`Program.cs:126-146`）：`LuBanAgent:Plugins:StateFile`、`LuBanLoggingOptions:Directory`、`LuBanAgent:TokenBudget:AuditDirectory`，其中路径类值经 `ResolveUnderDataRoot` 重新计算。

**因此 DB 源只能插在 `Program.cs:178`（`var settingStore = new SqliteSettingStore();`）之后**，因为配置构建期数据库尚未初始化；**且必须排在宿主 overrides 之前**，否则日志/审计目录会被库内旧值覆盖回去。

### 4.2 B 阶段（先落地，最小改动）

在 `settingStore` 创建后插入：

```csharp
// Program.cs，位于 settingStore 创建之后、AgentHostBuilder.Build 之前
configuration = AgentConfigOverlay.Apply(configuration, settingStore);
```

`AgentConfigOverlay.Apply` 的行为：
1. 从 `settingStore` 全局分区读 `agent.config`；无值则直接用传入 configuration 返回（并触发 seed）。
2. 归一化 JSON（裸节或带 `LuBanAgent` 外壳皆可）。
3. 顺序固定为 **base → DB → 宿主 overrides 重放**。注意 `Program.cs` 的实际时序：overrides 在 `settingStore` 创建之前就已叠加（`:122-145`），因此「排在 overrides 之前」无法直接满足，只能重建一次并把 overrides 再叠一遍，保证 overrides 仍为最高优先级。
4. 重建后必须重新执行 `configuration.InitConfigUtil()` 与 `ProviderHelper.Initialize(configuration)`：后者会把 `LuBanAgent:Providers` 快照进静态字段，不重跑就仍在用文件旧值。
5. **不做热更新**：保存成功后由前端提示「重启服务后生效」（提示出现在保存成功后的 toast，不常驻页面）。

**已核实**：`Program.cs` 另外两处 `BuildConfiguration`（`:698`、`:744`）分别位于 `ResetUserPasswordAsync` 与 `InstallCertificateTrust`，都是 CLI 工具分支，不构建 Agent 宿主，**无需插入 overlay**；主路径是唯一需要改造的入口。

### 4.3 A 阶段（目标态，热生效）

1. 新建 `DbConfigurationSource : IConfigurationSource` / `DbConfigurationProvider : ConfigurationProvider`，从 `ISettingStore` 读取并解析 JSON 填充 `Data`。
2. 将 provider 注册进最外层 `ConfigurationBuilder`；保存配置成功后调用 `IConfigurationRoot.Reload()`。
3. **消费侧改造**：框架 `LuBanAgentExtensions.cs:53` 当前是 `services.Configure<LuBanAgentOptions>(...)`，`IOptions<T>` 会缓存 `Value`，reload 后拿不到新值。需评估改为 `IOptionsMonitor<T>`；`LuBanAgentExtensions.cs:270` 的 `Get<LuBanAgentOptions>()` 与 `LuBanAgentHostExtensions.cs:50`、`LuBanAgentOpenAIExtensions.cs`（`Models` / `DefaultModel`）同属需复核点位。

A 阶段涉及框架公开行为变更，**必须单独提 spec 并评审**，不与 B 阶段合并提交。

## 5. 保存前校验

校验必须在写库前执行，失败则整体拒绝、不落库。规则来源对齐 `LuBanAgentConfigResolver.Validate`：

1. `Models` **可省略**（实现校正）——本产品 WebHost 的模型清单在用户级 `provider.list`（`ConfigManager.CreateChatClient`），`LuBanAgent` 配置节里从不携带顶层 `Models`；若给出则必须是数组，并按下述 2–4 条校验。
2. 自定义 Provider 必须显式配置 `BaseUrl`。
3. 同一 Provider 下的凭据必须一致。
4. `DefaultModel` 必须是 `provider:model` 格式；仅当 `Models` 非空时才校验其归属。

该校验当前作用于 `LuBanAgentStartupOptions`。本设计把校验抽成独立可复用方法（放在产品侧 `LubanAgentCore` 或 WebHost，避免改框架），接受「`LuBanAgent` 段的 JSON」作为输入。

JSON 兜底视图额外做一次**语法校验**（`JsonDocument.Parse`），语法错误即拒绝保存并给出错误位置。

## 6. 页面设计

### 6.1 位置与权限

- 新增页签：`id: 'agent-config'`，`group: 'admin'`，`adminOnly: true`，**不设 `userScoped`**。
- 依据 `pages/Profile/index.tsx:93` 的 `showUsersColumn = isAdmin() && activeTab().userScoped === true`，不设 `userScoped` 即自动两栏（导航 + 内容），用户列表栏不出现。先例：`tabs.ts` 的 `invites` / `roots`。
- 插入位置：`pages/Profile/tabs.ts` 的 `profileTabs` 末尾，即 `roots` 之后，仍在 `admin` 组内。
- 页头标题由 `activeTab().labelKey` 自动给出，副标题需在 `TAB_SUBTITLE_KEYS`（`index.tsx:43-47`）中补 `'agent-config': 'profile.subtitle.agentConfig'`。

### 6.2 界面结构

只有**两种编辑方式，同屏共存**：

1. **分组表单**（主）—— 5 个分组，每组一个 `.section-head` + 2 列 `.field-grid`：
   - 模型与提示词
   - 会话与压缩
   - 上下文与预算
   - 工具与安全
   - 编排与辅助
2. **JSON 兜底** —— 表单末尾一个 `<details>` 折叠块「高级配置」，展开为等宽 `textarea`，带格式化 / 校验 / 还原。

不含：配置树、双栏实时预览、视图切换按钮、密度切换、「插件」分组（已按需求移除）。

### 6.3 样式与尺寸（全部复用现有类，不新增设计语言）

| 元素 | 规则 | 出处 |
|---|---|---|
| 页面容器 | `.profile-page` / `.settings-layout` | `styles.css:5923` |
| 导航栏 | `flex: 0 0 var(--profile-nav-width, 208px)`，`padding: 14px 10px` | `styles.css:6317-6321` |
| 导航条目 | `padding: 8px 10px`、13.5px、gap 9px、`radius-sm`；active 用 `--accent-soft` | `styles.css:6332/6349` |
| 分组小标题 | 11px、`--text-faint`、`padding: 10px 10px 4px` | `styles.css:6978` |
| 底部返回 | `margin-top:18px; padding-top:10px; border-top` | `styles.css:6243` |
| 内容区 | `padding: 22px 26px`，自身滚动 | `styles.css:6355` |
| 页头 | `.settings-head` gap 12px / mb 18px；`.dialog-title` 15.5px/650；`.dialog-sub` 12.5px dim | `styles.css:6362/4889/4895` |
| 分组标题行 | `.section-head` mb 10px；`.section-title` 13px/600 | `styles.css:11971/11986` |
| 表单栅格 | 2 列，`gap: 12px 14px`；`.wide` 跨列 | `styles.css:7083/7104` |
| 标签/说明 | `.field-label` 12.5px dim；`.field-hint` 11.5px faint | `styles.css:7108/7113` |
| 单行输入 | `.text-input` 高 40px、`radius-sm`、focus 三环 3px | `styles.css:6841/6852` |
| 多行输入 | `.text-area` `padding: 9px 12px`；`.mono` 12.5px | `styles.css:7119/7132` |
| 勾选项 | `.check-field` `padding-top: 18px` | `styles.css:7142` |
| 底部操作条 | `.settings-actions` gap 10px / mt 18px / pt 14px / 上边框 | `styles.css:7177` |
| 按钮 | `.btn` 高 34px / `padding: 0 14px`；`.btn.primary` 用 `--accent-fill` | `styles.css:273/290` |

**主题**：只写一套引用语义令牌（`--bg` / `--surface` / `--border` / `--accent` 等）的样式，深浅主题由 `html[data-theme='dark']`（`styles.css:106`）自动切换，**不写两套颜色**。

### 6.3.1 字段说明图标（本页字段专业度高，必须逐项给解释）

每个字段**名称后面**紧跟一个圆形问号图标，点击或悬停弹出说明气泡。43 个字段全部覆盖（35 个标签字段 + 8 个勾选项），无遗漏。

**形态**：14px 圆钮，`background: var(--accent-fill)`（浅色 `#22512a`、深色 `#2f6b3c`，均取自 `--green-fill`）、`color: var(--on-accent)`（`#ffffff`），白色 `?` 10px/700，`border-radius: 50%`，`cursor: help`；`:focus-visible` 用 `0 0 0 3px var(--accent-soft)`（与 `.text-input:focus` 同款三环）。深色主题由同一令牌自动跟随，不写第二套颜色。

**位置**：标签行外包一层 `.field-label-row { display:flex; align-items:center; gap:4px }`，图标紧跟字段名（不是贴在行末，也不是浮在输入框右上角）。勾选项的图标跟在 `<label for>` 之后，与文字同基线。

**交互**：`mouseenter` + `focus` 显示，`mouseleave` + `blur` + `Esc` + 滚动隐藏；`click` 为点击切换（触屏/键盘可达）。`tabindex="0"` + `aria-label="<字段名> 说明"`。

**气泡**：`position: fixed` 的独立浮层（`z-index: 90`），**不复用 `absolute`**——`.settings-body` 是 `overflow-y: auto` 滚动容器（`styles.css:6355`），用 `absolute` 会被裁切。`max-width: 280px`，`--surface` 底 + `--border-strong` 边 + `--shadow`，字号 11.5px / 行高 1.55（与 `.field-hint` 同档）。定位在图标下方 8px 居中，左右夹紧到视口内，底部越界自动翻到上方。

**内容结构**（三段，全部有出处）：`<b>字段名</b>一句话说明<code>配置键路径</code>`。说明文字取自 `appsettings.json` 的注释与选项类的 `///` 注释，**不凭空撰写**；例如 `ConcurrentToolInvocation` 的说明直接对应 `LuBanAgentOptions.cs:56-64` 的 XML 注释（"默认 false（逐个串行）；开启后多个 Task 子代理真正同时推进，文件系统 / 脚本 / Git 工具仍按工作区串行"）。

**示例**：
- 默认模型 → 未显式指定模型时使用，格式 `provider:model` ／ `DefaultModel`
- 最大工具循环轮次 → 总轮次硬上限，代码默认 10；WebHost 配为 5000 ／ `MaxToolLoopIterations`
- 并发工具调用 → 默认 false（逐个串行）；开启后多个 Task 子代理真正同时推进 ／ `ConcurrentToolInvocation`

**实现落点**：`AgentConfigTab.tsx` 里做一个 `<FieldHelp label desc configKey />` 组件，tip 文案进 i18n（与字段标签同键前缀），浮层用 `position: fixed` + `getBoundingClientRect()` 定位。**不要**用原生 `title` 属性（样式不可控、延迟长、移动端不可见）。

### 6.4 页面不呈现的内容（明确记录）

以下信息只存在于本文档与代码注释，**不得出现在页面上**：

- 「仅管理员可修改」「影响本机所有用户」
- 「保存在设置表中，值即 JSON」「键名 `agent.config`」
- 常驻的「需重启服务生效」提示（改为保存成功 toast）

### 6.5 字段与真实取值

表单字段必须映射到 `LuBanAgent` 段的真实键，初始值取自库（seed 后）。已核实的当前值样例：

`DefaultModel=deepseek:v4.1flash`、`SystemPrompt=你是一个智能助手，可以帮助用户完成各种任务。`、`MaxToolLoopIterations=5000`、`Session.CompactTargetMessages=200`、`Session.IdleUnloadMinutes=30`、`Compaction.KeepTokens=30000`、`TokenBudget.DefaultReasoningEffort=medium`、`TokenBudget.ToolPreset=full`、`TokenBudget.ToolResultSpillThresholdTokens=12000`、`ConcurrentToolInvocation=true`、`DebugMode=true`、`Orchestration.PlannerReasoningEffort=None`、`Confirmation.TimeoutSeconds=-1`。

**约束**：表单不要求覆盖全部 300 个叶子键。表单覆盖高频可调项；未覆盖的键保留在 JSON 中，通过 JSON 兜底视图编辑，保存时**不得丢弃**表单未渲染的键（读-改-写，不做整体替换）。

## 7. 接口设计

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/setting/agent-config` | 返回归一化后的裸节 JSON（字段元数据前端硬编码，不由服务端下发） |
| POST | `/api/setting/agent-config/save` | 保存；请求体为完整 JSON；先校验后写库（与既有 `setting/user/save` 命名一致） |

- 均要求管理员身份，沿用现有管理端权限判断。
- 保存为**读-改-写**：服务端读取库内现值、与请求 JSON 深合并（请求中的键覆盖，未出现的键保留），再整体写回。这样表单只提交改动字段也不会丢键。
- 复用 `ISettingStore` 全局分区，不新建表。

## 8. 落地改动清单

| 文件 | 改动 |
|---|---|
| `LubanAgentWebHost/Program.cs` | 在 `settingStore` 创建后插入 seed + `AgentConfigOverlay.Apply` 并重跑 `InitConfigUtil()`/`ProviderHelper.Initialize()`；`:698`/`:744` 两处 CLI 分支已核实无需改造 |
| `LubanAgentWebHost/Services/AgentConfigJson.cs`（新） | 归一化（包装/裸节两种写法）、`FromConfiguration` 展平、深合并、校验 |
| `LubanAgentWebHost/Services/AgentConfigService.cs`（新） | 读取 / seed（表内已存在即跳过）/ 保存（校验通过才落库） |
| `LubanAgentWebHost/Services/AgentConfigOverlay.cs`（新） | `Apply(base, store, overrides)`：base → DB → overrides 重放 |
| `LubanAgentWebHost/Controllers/AgentConfigController.cs`（新） | `setting/agent-config` 与 `setting/agent-config/save`，端点开销 `RequireAdminAsync` |
| `LubanAgentWebHost/Controllers/SettingController.cs` 或新增 Controller | 两个端点 + 管理员鉴权 |
| `LubanAgentWebHost/appsettings.json` | seed 验证通过后删除整个 `LuBanAgent` 段（`Providers` 已确认一并删除） |
| `luban-framework/.../ProviderDefaults.cs` | `DefaultModels` 补 `ark` / `bailian` 两项（否则删 `Providers` 后这两厂商零预设模型）——需人工发包，agent 侧再提 `LuBan.AIAgent` 版本 |
| `web/src/pages/Profile/tabs.ts` | 追加 `agent-config` 页签定义 |
| `web/src/pages/Profile/index.tsx` | `<Switch>` 加 `Match`；`TAB_SUBTITLE_KEYS` 加副标题键 |
| `web/src/pages/Profile/AgentConfigTab.tsx`（新） | 分组表单 + JSON 折叠块 |
| `web/src/pages/Profile/FieldHelp.tsx`（新） | 字段说明图标与气泡 |
| `web/src/i18n/*` | 新增页签名、副标题、分组名、字段标签与 hint |

## 9. 风险

1. **删段即降级**：若 seed 未覆盖第 3.2 节清单，`ConcurrentToolInvocation` 退回 `false`、`IdleUnloadMinutes` 退回 60、`MaxToolLoopIterations` 退回 10、`ToolPreset` 退回默认档，行为静默变化。→ 必须「先 seed 验证、后删段」。
2. **多入口遗漏**：`Program.cs` 的 `:698`/`:744` 两处 `BuildConfiguration` 是 CLI 工具分支（已核实不构建 Agent 宿主，无需 overlay），主路径是唯一需要改造的入口。
3. **覆盖顺序错误**：DB 源若放在宿主 overrides 之后，日志/审计目录被库内旧值覆盖，可能出现「日志写不进去」或「审计落错盘」。
4. **A 阶段 `IOptions` 缓存**：不做 `IOptionsMonitor` 改造时 reload 无效，会表现为「保存成功但行为不变」。
5. **表单读-改-写**：若误用整体替换，表单未渲染的约 300 个键会被清空。

## 10. 待办与验收

- [ ] B 阶段：overlay 注入 + seed + 两个端点 + 页面，保存后重启生效
- [ ] 删 `appsettings.json` 的 `LuBanAgent` 段，重启验证第 3.2 节所有值仍然生效
- [ ] 覆盖测试：`LubanAgent.Tests` 增加 seed 跳过、JSON 两种形态归一化、深合并保键、校验失败不落库
- [ ] A 阶段（独立 spec）：`DbConfigurationProvider` + `Reload()` + `IOptionsMonitor` 改造

## 11. 未决项

1. ~~`LuBanAgent.Providers` 是否也迁入本页面~~ —— 已决策：随 `appsettings.json` 段一并删除，`ark`/`bailian` 的端点与模型表补进 `ProviderDefaults`（`luban-framework`，需人工发包）。
2. A 阶段是否值得做：若保存频率极低，B 阶段的「重启生效」可能已足够，A 阶段可无限期推迟。
3. 字段元数据（标签、hint、默认值）的来源：硬编码在 `AgentConfigTab.tsx`，还是由服务端随 JSON 下发？倾向前者（前端改动即可增删字段），但需确认 i18n 是否要求中英双语同步。