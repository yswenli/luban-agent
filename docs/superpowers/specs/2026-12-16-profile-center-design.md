# 个人中心（Profile Center）设计

日期：2026-12-16
状态：待评审
涉及仓库：`luban-agent`

---

## 1. 意图与原因

现在「我的」相关配置散落在设置浮层里：账号、Git 凭据、供应商、模型、工作区、通知、桌宠、数据共 8 个页签，管理员还有 3 个页签，规则 / 技能 / MCP 又挂在「全局」组。用户需要一个**唯一的个人信息管理入口**，同时让每个用户的技能、规则、MCP、连接器、Git 凭据真正归属到本人，管理员可跨用户查看和管理。

设计同时修掉一个现存问题：当前所有登录用户共享同一份 `~/.luban-agent/skills|rules|mcps`（见 §4.2），条目没有归属概念。

## 2. 目标 / 非目标 / 反目标

### 目标

1. 个人中心成为个人配置的**唯一入口**，删除设置按钮与设置浮层。
2. 账号信息 + 词元用量统计（图表）在同一页面呈现。
3. Git 凭据、连接器、规则、技能、MCP 五类资产均可按「本人 / 他人公开 / 系统默认 / 管理员跨用户」四种视角查看与管理。
4. 规则、技能、MCP 三者**各一张独立表**，不合并。
5. 条目归属用户，跟随用户自己的 agent 走；去掉「全局 / 工作区」作用域下拉。
6. 词元用量支持按天趋势与按模型分布，图表零新增前端依赖。

### 非目标

- 不改云效等厂商连接器实现（`Connectors/AliyunDevOps/` 不动）。
- 不引入前端图表库（ECharts / Recharts 等）。
- 不改工作区（workspace）本身的归属模型，`workspace` 页签只搬位置不改语义。
- 不做资产版本历史、不做审计日志。
- 不改 `luban-framework`（§7.3：`IAppConfigReader` 已存在，改造全部落在 `luban-agent` 侧）。

### 反目标（做到了也算失败）

- 侧栏里同一个条目出现两份（例如「全局」组和「我的」组各一份）。
- 三类资产合成一张表，靠条件分支渲染不同列。
- 作用域下拉以任何形式回归。
- 迁移过程中未归档、未校验就删除历史条目文件（§7.4 的三道保险即为此设）。
- 把 Git 凭据的 `Secret` 或 MCP 的 `Headers` / `Environment` 含令牌值明文下发到前端。

## 3. 已确认的决策

| # | 决策 | 结论 |
|---|---|---|
| D1 | 界面结构 | 方案 A：独立个人中心页 + 左侧竖排导航（见 §5） |
| D2 | 设置入口 | 14 个页签全部并入个人中心侧栏，删除设置按钮与浮层 |
| D3 | 列表结构 | 规则 / 技能 / MCP 三张独立表，列集合各不相同 |
| D4 | 作用域 | 去掉全局 / 工作区分组与作用域下拉，条目归属用户 |
| D5 | 侧栏顺序 | 「模型接入」（供应商、模型）置顶 |
| D6 | 图表实现 | 手写 SVG，随主题 CSS 变量走 |
| D7 | 可见性模型 | 公开 / 私有；系统默认为公开 |
| D8 | 词元口径 | 会话级累计已有；补按天聚合接口；每轮记录供应商与模型 |
| D9 | 存量条目 | 全部归给内置管理员，标「系统默认 · 公开」 |
| D10 | 存储形态 | 能力资产**入库**：三张规范化表 + 技能附件表（§7.1），推翻原「保持文件型」的非目标 |
| D11 | 运行时读取 | 新增 `DatabaseConfigReader : IAppConfigReader` 替换 `ConfigManager` 的持久化，**不改 framework**（§7.3） |
| D12 | 迁移后目录 | 入库后**删除** `skills` / `rules` / `mcps` 目录文件，前提是归档 + 校验通过（§7.4）；同时停掉目录扫描 |

## 4. 现状事实（实施前必须知道的）

### 4.1 设置页签

`LubanAgentWebHost/web/src/pages/Settings.tsx:46-61` 定义 14 个页签，已有 `group: 'global' | 'mine'`、`adminOnly`、`scoped`、`requiresWorkspace` 四个开关：

- `adminOnly`：`users`、`invites`、`roots`（`:47-49`）
- `scoped: true`：`skill`、`rule`、`mcp`（`:50-52`）
- `group: 'mine'`：`account`、`git-credentials`、`provider`、`model`、`workspace`、`notify`、`desk-pet`、`data`（`:53-60`）

**注意**：`skill` / `rule` / `mcp` 目前**各只出现一次**，不存在双份。D4 的真实动作是把它们的 `group` 从 `global` 改为 `mine`，并去掉 `scoped`。

### 4.2 资产归属现状：所有用户共享一份目录

三个管理服务的路径解析都只有两个分支（全局 / 工作区）：

- `RuleManagementService.cs:266-268` → `GlobalLubanAgentPath.RulesDir` 或 `<workspace>/.luban-agent/rules`
- `SkillManagementService.cs:396-398` → `GlobalLubanAgentPath.SkillsDir` 或 `<workspace>/.luban-agent/skills`
- `McpManagementService.cs:332-334` → `GlobalLubanAgentPath.McpsDir` 或 `<workspace>/.luban-agent/mcps`

`GlobalLubanAgentPath` 是**进程级静态属性**，绑定进程账户主目录。因此当前**所有登录用户共享同一份** `~/.luban-agent/skills|rules|mcps`，条目上没有任何归属信息。D4 修的是这个问题。

`SkillManagementService.cs:400` 的注释提到「全局文件 + 遗留用户级 + 当前工作区」，说明技能已有一条未启用的用户级路径概念，实施时需读清其现状再决定是否复用。

### 4.2.1 运行时读取入口在框架仓库（关键约束）

`GlobalLubanAgentPath` 定义在 **`luban-framework/LuBan.AIAgent/GlobalLubanAgentPath.cs`**：三个目录属性均为 `static { get; }`，在类型初始化时一次性绑定 `Environment.SpecialFolder.UserProfile`，运行期不可改。

运行时真正读取这三个目录的地方**全部在 framework 内**：

| 位置 | 代码 |
|---|---|
| `LuBan.AIAgent/Skills/SkillLoader.cs:32` | `GlobalLubanAgentPath.SkillsDir` |
| `LuBan.AIAgent/Rules/RuleEngine.cs:62,64` | `GlobalLubanAgentPath.RulesDir` + `Directory.GetFiles(..., "*.json")` |
| `LuBan.AIAgent/MCP/MCPRegistry.cs:87,93,95` | `LoadFromWorkspace(string)` 后仍读 `GlobalLubanAgentPath.McpsDir` + `"*.json"` |

而 `luban-agent/LubanAgentCore/LubanAgentCore.csproj` 对 `LuBan.AIAgent` 是 **`PackageReference`**（无 `TEMP-LOCAL-VERIFY` 注释）。

**这条路径不是唯一出路。** 上表列的是「目录加载」那条通路；三个 Registry 另有「配置加载」通路（`LoadFromConfig()` + 可选注入的 `IAppConfigReader`），走那条就不必改 framework。本次选定后者，详见 §7.3。下表列出的目录入口在迁移完成后不再被调用（§7.4 末段），保留仅为说明现状。

**已具备的有利条件**：三者都已有「按目录加载」的入口，不必重写加载逻辑，只需把「用户目录」这一层加进解析：
- `SkillRegistry.cs:71` → `SkillLoader.LoadAll(skillsDir)`（目录是参数）
- `AgentProfileBase.cs:112` → `ruleEngine.LoadFromWorkspace(workspace.RootPath)`（可按工作区加载）
- `MCPRegistry.cs:87` → `LoadFromWorkspace(string workspaceDir)`

### 4.3 agent 已有归属字段，缺规则

`LubanAgentCore/Entities/DbAgent.cs`：已有 `UserId`、`Visibility`（默认 `"private"`，`:81`）、`SkillKeys`（`:57`）、`McpKeys`（`:61`）、`ConnectorKeys`（`:65`），**没有 `RuleKeys`**。

即技能 / MCP / 连接器「跟着 agent 走」已具备字段基础，规则是唯一缺口。

### 4.4 能力资产现状是文件型（本次改为入库）

`CapabilityAssetController` 是纯路由透传：`asset/list`（`:54`）、`asset/read`（`:68`）、`asset/save`（`:81`），按 `kind`（`skill` / `rule` / `mcp`，`:42/:45/:48`）分派到 `WebSkillService` / `WebRuleService` / `WebMcpService`，另有 `scope` 查询参数。

三个管理服务的路径解析都只有两个分支（全局 / 工作区）：`RuleManagementService.cs:266-268`、`SkillManagementService.cs:396-398`、`McpManagementService.cs:332-334`。因此**当前不存在可加列的资产表**，`owner` / `visibility` 无处承载——这是本次要新建三张能力表的直接原因（方案见 §7.1）。

### 4.4.1 框架侧已内置「数据驱动」通道（决定改造量）

`ConfigManager` 已实现 `IAppConfigReader`，暴露 `CustomSkills` / `CustomRules` / `McpServers`；三个 Registry 均在构造函数接受该接口并在 `LoadFromConfig()` 中消费。`ConfigManager` 本身已按用户分区（`GetDefaultConfigPath(userId)` → `users/<userId>/config.json`，`UserContextRegistry.cs:160` 按用户各建一实例）。

同时 `ConfigManager.Save()` 已双写：先 `PersistSettings()` 落 `ai_user_setting`，再写 JSON，且注释声明「库是读取时的优先来源」。也就是说，**「按用户 + 数据驱动」的链路已经通了，缺的只是权威存储从 KV blob 换成规范化行**。这使 §7.3 的方案不需要触碰 `luban-framework`。

### 4.5 Git 凭据已按用户隔离

`LubanAgentCore/Entities/DbGitCredential.cs`：`UserId`（`:40`）、`Scheme`（`:45`）、`Host`（`:50`）、`Port`（`:55`）、`UserName`（`:59`）、`Secret`（`:63`），`SecretMaxLength = 1024`（`:36`）。归属已具备，只需在界面上暴露归属列与管理员过滤。

### 4.6 用户目录已存在但未用于资产

`~/.luban-agent/users/<userId>/` 实测有 48 个用户目录，当前只放 `config.json`，由 `PerUserWorkspaceResolver` 用于按用户解析工作区，**没有**用于 skill / rule / mcp。

### 4.7 词元用量的现状

- `LubanAgentWebHost/Models/SessionUsageContracts.cs`：`SessionTurnUsageDto`（`:29`）、`SessionUsageDto`（`:50`）、`SessionUsageOverviewDto`（`:68`）。总览只给**全量合计 + 会话列表**，没有时间维度。
- `SessionController.cs:168` → `Usage`，`:174` → `UsageOverview`。
- `ai_session`（`DbSession.cs:23`）已有 `Provider`、`ModelName` 与多组 Token 列。
- `ai_session_message`（`DbSession.cs:125`）已有完整 Token 列与 `CreateTime`（继承 `EntityBase.cs:42`），**没有** `Provider` / `ModelName`。

结论：**按天聚合不需要新表**，`ai_session_message` 与 `ai_session` 联合查询即可；但「某一轮用了哪个供应商 / 模型」需要给消息表加两列。

### 4.8 内置管理员与管理员判定

- `LubanAgentCore/Security/UserAuthService.cs:36` `BuiltInAdminUserId = "yswenli"`，`:39` `DisplayName = "管理员"`；用户实体含 `IsAdmin`。
- 后端管理接口统一经 `WebApi.RequireAdminAsync()` 判定。

## 5. 界面设计

### 5.1 结构：独立页面 + 左侧竖排导航

路由 `/profile/:tab`，可收藏、可深链。左侧六组：

```
模型接入    → 供应商、模型                       ← 置顶
个人        → 账号信息、词元用量
凭据与连接  → Git 凭据、连接器
我的能力    → 规则、技能、MCP
环境        → 工作区、通知、桌宠、数据
管理员      → 用户管理、邀请码、Root 配置          （adminOnly）
```

分组理由：供应商与模型是「能跑起来的前置条件」，Git 凭据与连接器是「按需接入的外部系统」——前者人人要配，后者不配也能用。

页签去重由构造保证：`tabs` 数组是唯一数据源，侧栏与路由都由它渲染，同一个 `id` 只能出现一次。

### 5.2 账号信息

用户名、显示名、`IsAdmin`、创建时间、所属工作区数、条目计数（规则 / 技能 / MCP / 凭据各几条）。只读为主，改名等写操作复用现有账号接口。

### 5.3 词元用量

三块，全部手写 SVG：

1. **概览卡**：总 Token、输入、输出、缓存命中、思考 Token、会话数、轮次数。
2. **近 30 天趋势折线**：横轴日期、纵轴 Token，可切换「总量 / 输入 / 输出」。缺数据的日子补 0 点，不跳点。
3. **按模型分布横向柱**：`Provider / ModelName` 维度，按总量降序取前 8，其余归「其他」。

SVG 约定：`fill` / `stroke` 一律用主题 CSS 变量（`var(--...)`，具体名以 `styles.css` 现有变量为准），不写死颜色；不引入图表库。

### 5.4 三张独立表

**规则表**：名称 / 触发条件（`actionTypePattern` + `targetPattern`）/ 动作 / 优先级 / 启用 / 归属 / 可见性 / 操作
**技能表**：名称 / 描述 / 分类 / 来源（`Origin`）/ 启用 / 归属 / 可见性 / 操作
**MCP 表**：名称 / 传输 / 目标 / 参数 / 启用 / 归属 / 可见性 / 操作

> 更正一处：早前草图给技能表列的「文件数」在 `SkillListItem`（`LubanAgentCore/Services/Management/Models/SkillListItem.cs`）里**不存在**，该 DTO 只有 `Id`、`Name`、`Description`、`Category`、`Examples`、`IsEnabled`、`Origin`。故改用「分类」，不新增后端字段。规则 / MCP 的列集合以 `RuleInfo` / `McpInfo` 实际字段为准，实施时逐一核对。

共用的只有 4 个小组件：归属单元格、可见性徽章、空状态、操作列。**不共用表格与行组件**：三者数据源形态不同（规则是单 json，技能是含 `SKILL.md` 的目录，MCP 是单 json），硬合并会逼出大量条件分支与空列。

### 5.5 管理员视角

页面顶部一个切换器：`管理员视角 · 查看：<用户下拉>`。切换后所有列表按该用户过滤；写操作在记录上打 `UpdateUserName`。非管理员看不到该控件。

## 6. 权限模型

### 6.1 可见性取值

| 值 | 界面徽章 | 语义 |
|---|---|---|
| `system` | 系统默认 | 迁移前的历史条目，视为公开 |
| `public` | 公开 | 本人之外可只读 |
| `private` | 私有 | 仅本人与管理员可见 |

系统默认归给内置管理员（D9），在徽章上优先显示「系统默认」而非「公开」，因为它们的物理位置与新建条目不同（见 §7.3）。

### 6.2 权限矩阵

| 视角 | 本人条目 | 他人 `public` / `system` | 他人 `private` |
|---|---|---|---|
| 普通用户 | 读写删 | 只读（行尾显示「只读」，无操作按钮） | 不可见（列表与读接口都过滤） |
| 管理员 | 读写删 | 读写删 | 可见，可管理 |

**服务端强制**：过滤与写权限断言必须在服务层完成，前端隐藏按钮只是体验。凡是跨用户读写，服务端一律先 `RequireAdminAsync()` 或断言 `owner == 当前用户`。

### 6.3 Git 凭据的特殊约束

`Secret` 永不出现在列表响应里；读取单条时也不回明文，只回「已设置 / 未设置」。管理员能管理他人凭据 ≠ 能看他人明文；如需替换，走整体覆盖写入。

## 7. 数据与存储

### 7.1 存储形态：能力资产入库

规则 / 技能 / MCP 不再以文件为权威存储，改为**三张规范化表 + 一张技能附件表**。归属、可见性、跨用户查询、管理员管理全部靠列承载，不再需要旁挂元数据文件。

**共享基类**（C# 抽象类 `CapabilityEntityBase`，SqlSugar 侧不单独建表）：

| 列 | 类型 | 说明 |
|---|---|---|
| `Id` | string | 主键，沿用 `EntityBase` 既有约定 |
| `OwnerUserId` | string | 归属用户 ID，与 `DbGitCredential.UserId` 同型 |
| `Visibility` | string | `private` / `public` / `system` |
| `Name` | string | 条目名，同一 `OwnerUserId` 内唯一 |
| `Enabled` | bool | 启用开关，三类语义一致 |

`CreateTime` / `UpdateTime` / `CreateUserId` / `CreateUserName` / `UpdateUserId` / `UpdateUserName` / `IsDelete` 由 `EntityBase` 提供，不重复声明。

**`ai_capability_rule`**：`ActionTypePattern` / `TargetPattern` / `Action` / `Priority`(int) / `Description` / `Content`(可空)。
`Priority` 必须成列——列表要按优先级排序，压进 JSON 字段会退化成全表扫描后内存排序。

**`ai_capability_skill`**：`Category` / `Description` / `PromptTemplate` / `Examples`(JSON 数组) / `TriggerKeywords`(JSON 数组)。

**`ai_capability_mcp`**：`Description` / `Transport` / `Command` / `Args`(JSON 数组) / `Url` / `Headers`(JSON 字典) / `Environment`(JSON 字典)。
MCP 的自然标识就是 `Name`，故不另设 `Target` 列——`McpServerConfig` 中并无该字段。

**`ai_capability_skill_file`**：`SkillId` / `RelativePath` / `Content` / `IsExecutable`。
技能条目在磁盘上是目录树（`SKILL.md` + `scripts/` + `references/`），实测单个技能最多 11 个文件且含非 `.md` 脚本。正文进主表，其余文件进附件表。

三类专有字段各自成列的理由：规则的 `Priority` 要排序、MCP 的 `Transport` 要筛选、技能的正文要整段取用——查询形态不同，这正是「三个列表不合并」在存储侧的对应结论。而 `OwnerUserId` / `Visibility` / `Enabled` 三者完全一致，由基类收拢，权限过滤只需一套代码。

**凭据列处理**：`Headers` / `Environment` 的值可能含令牌（当前 `config.json` 亦为明文）。列表与详情接口一律脱敏返回；编辑提交时该字段留空表示「不修改」，避免把脱敏占位串写回。

### 7.2 条目如何「跟着用户 agent 走」

`DbAgent` 已有 `UserId`、`Visibility`（`private` / `shared`）、`SkillKeys`、`McpKeys`、`ConnectorKeys`，需**新增 `RuleKeys`**（格式与现有三列保持一致）。agent 运行时按 `UserId` 所属的这些 key 列表拉取条目。

### 7.3 运行时读取：不改框架，只换持久化实现

这一节是本节的重点，结论是**不需要改 `luban-framework`、不需要发包**。

事实链：

1. `SkillRegistry` / `RuleEngine` / `MCPRegistry` 的构造函数均接受可选 `IAppConfigReader`，并在 `LoadFromConfig()` 中把配置对象转成运行时对象。
2. `IAppConfigReader` 已暴露 `CustomSkills` / `CustomRules` / `McpServers` 三个集合。
3. `ConfigManager` 已实现该接口，且**已按用户分区**：`GetDefaultConfigPath(userId)` → `users/<userId>/config.json`，`UserContextRegistry.cs:160` 按用户各建一个实例。
4. 配置型技能走 `SkillRegistry.cs:108` 的 `new CustomSkill(cfg)`，**不是** `FileSkill`；只有 `FileSkill` 才强依赖 `SourcePath`（`FileSkill.cs:72-83`）。因此入库后的技能在运行时仍可执行。

于是改造范围收敛为一处：新增 `DatabaseConfigReader : IAppConfigReader`，从三张表装配 `CustomSkills` / `CustomRules` / `McpServers`，并在按用户的 DI 容器中替换 `ConfigManager` 的注册。三个 Registry 的构造与 `LoadFromConfig()` 调用保持不变。

`ConfigManager` 现有的 KV 持久化（`ai_user_setting` 中一个 key 存整个数组）**不再是权威来源**，仅保留给未迁移的历史读取路径；迁移完成后写入走表。

### 7.4 存量条目迁移（已拍板：入库后删除目录文件）

`~/.luban-agent/skills|rules|mcps` 下的历史条目全部按 D9 归内置管理员：`OwnerUserId = "yswenli"`、`Visibility = "system"`。

**该选择推翻了此前「零删除」约束**，因此迁移必须带三道保险：

1. **先归档再删**：入库完成后，目录整体打包到 `~/.luban-agent/archive/capabilities-{yyyyMMdd}.zip`，并附条目清单 JSON（原路径 → 新 `Id` 映射），保证可回滚。
2. **先校验后删**：删除前逐条比对「表内条数 == 目录条目数」且「每条 `Content` 非空」，任一不符即中止并保留原文件。
3. **删除只发生在迁移命令内**：正常运行路径永不删文件。迁移是一次性显式命令（`--migrate-capabilities`），可重复执行且幂等。

**目录扫描必须同步停掉**：三个 Registry 当前同时读目录与配置两路。只入库而不停扫描，同一批条目会在列表里出现两份，直接违反 §2 反目标第一条。停扫描由 7.3 的 DI 替换完成，不再调用 `LoadAll` / `LoadFromWorkspace` 的目录分支。

### 7.5 消息表加两列

`DbSessionMessage` 增加：

- `Provider`（string，可空）
- `ModelName`（string，可空）

理由：同一会话内可切换模型，只有 `ai_session.Provider/ModelName` 无法回答「这一轮用的是哪个」。历史行为 `null`，聚合时回落到所属会话的 `Provider` / `ModelName`。

迁移方式沿用项目现有的建表入口（SqlSugar CodeFirst），具体入口在实施计划中确认后写入；两列均可空，无需数据回填。

## 8. 接口

### 8.1 复用现有

- `asset/list|read|save`（`CapabilityAssetController`）扩充：`list` 增加 `owner`、`includePublic` 参数，响应条目增加 `Owner`、`Visibility`、`IsReadOnly` 三个字段；`save` 增加写权限断言。
- `SessionController` 的 `Usage` / `UsageOverview` 保持不动。
- Git 凭据、供应商、模型、通知等页签复用现有接口，只搬界面位置。

### 8.2 新增

| 接口 | 说明 |
|---|---|
| `GET /api/session/usage/daily?days=30[&userId=]` | 按天聚合：`date`、`inputTokens`、`cachedInputTokens`、`reasoningTokens`、`outputTokens`、`totalTokens`；缺数据日不返回，由前端补 0 |
| `GET /api/session/usage/by-model?days=30[&userId=]` | 按 `Provider + ModelName` 聚合，降序 |
| `POST /api/capability/visibility` | 改单条可见性：`kind`、`id`、`visibility`；仅 owner 或管理员 |
| `GET /api/capability/{kind}/list` | 按视角返回：`scope=mine\|public\|system\|all`，管理员可加 `ownerUserId=`；`kind` ∈ `rule` / `skill` / `mcp` |

`userId` 参数仅在管理员调用时生效，非管理员传了也忽略自己。

**能力资产的 `asset/*` 与 `capability/*` 的关系**：`asset/*` 是现存的文件型透传入口，迁移期间保留读兼容；新页面统一走 `capability/*`，读写表。两者不得同时写入同一条目（§7.4 停掉目录扫描后自然满足）。

聚合 SQL 形状（以 `ai_session_message` 为主表 join `ai_session`）：

```sql
SELECT date(m.CreateTime) AS date,
       SUM(m.InputTokens), SUM(m.CachedInputTokens),
       SUM(m.ReasoningTokens), SUM(m.OutputTokens), SUM(m.TotalTokens)
FROM ai_session_message m JOIN ai_session s ON m.SessionId = s.Id
WHERE s.UserId = @userId AND m.CreateTime >= @from
GROUP BY date(m.CreateTime)
```

只统计 `Role = 'assistant'` 的消息可避免重复计入（用户消息的 token 列为空或重复，具体以现有 `UsageOverviewAsync` 的口径为准，实施时对齐，不要另造口径）。

## 9. 方案比选（记录）

| | 结构 | 管理员跨用户 | 改动面 |
|---|---|---|---|
| **A（选定）** | 独立个人中心页，左侧竖排导航 | 页面内一等公民：顶部「管理员视角 · 查看：xxx」切换器 | 1 个页面目录 + 1 个 SVG 图表组件 + `tabs` 定义迁移 |
| B | 扩现有设置浮层，横向页签再加 3–4 个 | 只能塞成下拉 | 小，但已有 14 个页签，横向溢出明显 |
| C | 账号页 + 独立资产中心页 | 有位置 | 最大：要先合并再拆现有三个资产页签 |

选 A：需求里「管理员可看和管理其它用户的」出现 5 次，管理员视角是核心而非补丁；B 只能把它做成下拉，C 要先拆再建。

## 10. 留给实施者的部分

- 侧栏组件抽成可复用（`tabs` 数组单一数据源 + 路由 `/profile/:tab`）；删除设置按钮与浮层时确认没有其它入口引用。
- 新增 `CapabilityEntityBase` 与三张专有表 + 技能附件表（§7.1），建表走 `DatabaseInitializer` 的 `EnsureXxxTable()` + `CodeFirst.InitTables<T>()` 模式。
- 新增 `DatabaseConfigReader : IAppConfigReader`（§7.3），并在按用户的 DI 容器中替换 `ConfigManager` 的读取注册；三个 Registry 的构造与 `LoadFromConfig()` 调用保持不变。
- 迁移命令 `--migrate-capabilities`：归档 → 逐条写入 → 校验 → 删除目录文件，顺序不可调换，且必须幂等（§7.4）。
- 停掉目录扫描：确认没有任何路径再调用 `LoadAll` / `LoadFromWorkspace` 的目录分支，否则条目会重复（§7.4 末段）。
- `DbAgent` 新增 `RuleKeys`，格式与既有 `SkillKeys` / `McpKeys` / `ConnectorKeys` 一致。
- 五个迁移页签（`account`、`git-credentials`、`provider`、`model`、`workspace`、`notify`、`desk-pet`、`data`）的归属核对：搬位置不改语义，逐个确认没有依赖「在浮层里」的上下文（例如浮层的 scope 切换）。
- 规则 / MCP / 技能表的列以 `CustomRuleConfig` / `McpServerConfig` / `CustomSkillConfig` 及 `RuleInfo` / `McpInfo` / `SkillListItem` 实际字段为准，逐个核对，不要照抄本文表格。
- `LubanAgent.Tests` 中与 Skill / Rule / 文件后端、Settings VM 相关的测试需同步更新（该工程已覆盖这些区域，改到必须先跑）。

## 11. 验收要点

1. 全局搜索「设置」入口，只剩个人中心一个。
2. 侧栏任意条目全页只出现一次。
3. 普通用户看不到他人 `private` 条目——含直接请求 `capability/{kind}/read` 与旧的 `asset/read` 都返回 404/403，不只是列表不显示。
4. 他人 `public` 条目行尾显示「只读」，且写入接口被服务端拒绝。
5. 管理员切换用户后，列表内容随之变化；写操作记录 `UpdateUserName`。
6. 历史条目显示「系统默认」徽章，归在内置管理员名下；**迁移后**表内条数与归档包里清单条数一致，且归档 zip 可解出全部原文件。
7. 用量页近 30 天趋势图在无数据的新用户下不报错、不空屏。
8. `ai_session_message` 新增两列为空时，历史聚合结果与改造前一致（同一时间窗对比）。
9. 迁移后重启服务，三个能力列表内容与迁移前一一对应，无重复条目、无空条目。
10. MCP 列表接口返回值中不含 `Headers` / `Environment` 的原始令牌值。
