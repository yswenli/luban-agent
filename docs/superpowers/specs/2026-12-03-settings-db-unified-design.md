# Spec：设置项统一入表（全局 / 用户分区）

日期：2026-12-03
状态：待审批
设计者：AI Agent + 用户决策（Q1=设置页全部条目，Q2=统一 KV 表，Q3=供应商/模型仍按用户，Q4=工作区作用域文件优先）

***

## 1. 问题陈述

设置页 14 个页签的持久化方式各不相同：账号/用户/邀请码/Git 凭据/工作区/界面语言在 SQLite，供应商/模型在每用户一份的 `users/{userId}/config.json`，技能/规则/MCP 是文件目录，工作区根目录是 `workspace-roots.json`，通知与桌宠设置只在浏览器 localStorage，数据清理选项甚至不落盘（`DataTab.tsx:39,46,50-52` 全是内存 signal）。

这带来三个问题：

1. 换设备/换浏览器就丢偏好（通知、桌宠、数据清理选项）。
2. 全局配置散落在文件里，没有「管理员才能改」的服务端约束——现在任意登录用户都能改全局技能/规则/MCP 目录。
3. 没有统一的备份、审计与迁移入口。

## 2. 用户画像

* **管理员**：需要维护全站共享的全局技能/规则/MCP 与工作区根目录，不希望普通用户改动。
* **普通用户**：需要自己的模型供应商、通知、桌宠与数据清理偏好跨设备一致；对全局项只读。
* **CLI / 远程客户端用户**（非目标）：不直连 WebHost 数据库，只消费投影出的文件。

## 3. 目标

1. 全部设置项落入 SQLite 数据表，按 **全局级 / 用户级** 分区。
2. 全局级写入口仅管理员可用，服务端强制校验（403），不依赖前端。
3. 用户级按账号隔离，各自可写；同一账号换设备后偏好一致。
4. 框架只认文件（`config.json`、技能/规则/MCP 目录）这一约束不变，用「库 → 文件投影」衔接。

### 3.1 逐页签最终归属

| #  | 页签     | 最终存储                                               | 作用域                | 谁可写             |
| -- | ------ | -------------------------------------------------- | ------------------ | --------------- |
| 1  | 账号     | `DbAgentUser`（已有，不改）                               | 用户级                | 本人              |
| 2  | 用户     | `DbAgentUser`（已有，不改）                               | 全局级                | 管理员             |
| 3  | Git 凭据 | `DbGitCredential`（已有，不改）                           | 用户级                | 本人              |
| 4  | 邀请码    | `DbInviteCode`（已有，不改）                              | 全局级                | 管理员             |
| 5  | 工作区根目录 | `ai_global_setting / workspace.roots`              | 全局级                | 管理员             |
| 6  | 供应商    | `ai_user_setting / provider.list`                  | 用户级                | 本人              |
| 7  | 模型     | `ai_user_setting / provider.selected`、`model.*`    | 用户级                | 本人              |
| 8  | 技能     | `ai_global_setting / skill.files`（global）+ 工作区文件镜像 | global=全局级；工作区=用户级 | 管理员；任一登记该工作区的用户 |
| 9  | 规则     | `ai_global_setting / rule.files`（同上）               | 同上                 | 同上              |
| 10 | MCP 服务 | `ai_global_setting / mcp.files`（同上）                | 同上                 | 同上              |
| 11 | 工作区    | `DbWorkspace`（已有，不改）                               | 用户级                | 本人（管理员可跨用户）     |
| 12 | 通知     | `ai_user_setting / notify.kinds`                   | 用户级                | 本人              |
| 13 | 桌宠     | `ai_user_setting / pet.settings`                   | 用户级                | 本人              |
| 14 | 数据与用量  | `ai_user_setting / data.cleanupOptions` + 统计读会话表   | 用户级                | 本人              |

## 4. 非目标

* 不改 framework 层 `LuBan.AIAgent` 的任何接口。
* 不把 `connectors` / `integrations` 迁入设置表（仍由 `config.json` 承载）。
* 不改变供应商/模型的按用户语义（只换存储位置，运行时行为不变）。
* 不做跨用户共享工作区权限模型调整（只补「任一登记用户」判定）。
* 不修复技能 zip 导入丢弃伴随文件的既有缺陷（`SkillManagementService.cs:354-359`）。
* CLI 与远程客户端不直连 DB，只消费 WebHost 投影出的文件。
* 主题、侧栏宽度、标签页顺序等非设置页项不在本次范围。

## 5. 功能需求

### FR-1：数据模型

| #      | 需求                                                                                                                                         | 类型   |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------ | ---- |
| FR-1.1 | 新增 `Entities/DbGlobalSetting.cs`：`setting_key` 主键、`value`（JSON 文本）、`update_user`、`update_time`；`[SugarTable("ai_global_setting", "全局设置")]` | rule |
| FR-1.2 | 新增 `Entities/DbUserSetting.cs`：`(user_id, setting_key)` 复合主键、`value`、`update_time`；`[SugarTable("ai_user_setting", "用户设置")]`               | rule |
| FR-1.3 | 新增 `Repositories/GlobalSettingRepository.cs`、`UserSettingRepository.cs`，沿用 `EntityBase` 与既有 Sugar 约定                                       | rule |
| FR-1.4 | `DatabaseInitializer.Initialize()` 追加 `EnsureSettingTables()`，写法对齐 `EnsureGitCredentialTable`（`:258`，`CodeFirst.InitTables<T>()` 幂等）       | rule |
| FR-1.5 | 新增 `ISettingStore`（Core）：`GetGlobal/SetGlobal/GetUser/SetUser`，同键写入用进程锁串行化                                                                 | rule |

### FR-2：设置键清单

全局（`ai_global_setting`，仅管理员写）：

| 键                                                                                    | 形状                                                                                |
| ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| `skill.files`                                                                        | `{ "<skillId>": { "<相对路径>": { "text": "…" } \| { "base64": "…" } } }`，支持任意子目录与二进制 |
| `rule.files`                                                                         | `{ "<ruleId>": "<文本>" }`                                                          |
| `mcp.files`                                                                          | `{ "<name>": "<json 文本>" }`                                                       |
| `skill.files@<workspaceId>` / `rule.files@<workspaceId>` / `mcp.files@<workspaceId>` | 同上，工作区作用域的**镜像**                                                                  |
| `workspace.roots`                                                                    | `string[]`                                                                        |

用户（`ai_user_setting`，本人写）：

| 键                         | 形状                                                                                                                                      |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `provider.list`           | `ProviderConfig[]`（含 `ApiKey`，沿用 `config.json` 明文基线）                                                                                    |
| `provider.selected`       | `"provider:model"`                                                                                                                      |
| `model.profiles`          | `Dictionary<string, ModelProfile>`                                                                                                      |
| `model.capabilities`      | `Dictionary<string, bool>`                                                                                                              |
| `model.defaults`          | `GenerationDefaults`                                                                                                                    |
| `config.disabled_builtin` | `{ "skills": [], "rules": [], "mcps": [] }`                                                                                             |
| `notify.kinds`            | `{ "done": bool, "question": bool, "error": bool }`                                                                                     |
| `pet.settings`            | `DeskPetSettings`（`web/src/pet/storage.ts` 类型）                                                                                          |
| `data.cleanupOptions`     | `{ "statsDays": number, "keepDays": number, "includeTempFiles": bool, "includeOrphanUploads": bool, "includeReferencedUploads": bool }` |

### FR-3：运行时投影

| #      | 需求                                                                                                                          | 类型   |
| ------ | --------------------------------------------------------------------------------------------------------------------------- | ---- |
| FR-3.1 | `ConfigManager` 注入可空 `ISettingStore` + `userId`；`Load()` 读到该用户键后覆盖内存配置；`Save()` 先写 `config.json` 再回写该用户键                    | rule |
| FR-3.2 | `config.json` 中 `connectors` / `integrations` 不在迁移范围，写入时保留既有值                                                               | rule |
| FR-3.3 | 全局作用域技能/规则/MCP：DB 为真源；写库后与启动时投影到 `~/.luban-agent/{skills,rules,mcps}`                                                       | rule |
| FR-3.4 | 工作区作用域：文件为真源，DB 仅镜像；镜像在设置页读取与服务写入后刷新，不反向覆盖文件                                                                                | rule |
| FR-3.5 | 启动时在 `Program.cs:104` 的 `DatabaseInitializer.Initialize()` 之后、`AgentHostBuilder.Build` 之前执行一次 `SettingsProjector.Project()` | rule |
| FR-3.6 | `WorkspaceRootsStore.Load/Save` 改为读写 `workspace.roots`，文件保留为投影                                                              | rule |
| FR-3.7 | 无 DB 场景（远程客户端 `AgentClientConnection.cs:97-101`、CLI）`ISettingStore` 为 null，按文件读取                                            | rule |

### FR-4：权限

| #      | 需求                                                                                                       | 类型   |
| ------ | -------------------------------------------------------------------------------------------------------- | ---- |
| FR-4.1 | 将 `WebWorkspaceService.IsAdminAsync`（`:759`，现为 `private static`）上移为公共方法，或新增 `WebApi.RequireAdminAsync()` | rule |
| FR-4.2 | 全局写入口（全局技能/规则/MCP、工作区根目录）在服务层返回 403，写法 `WebApi.FailJson(403, "需要管理员权限")`（`:304`）                         | rule |
| FR-4.3 | 工作区级写入口判定「管理员或任一登记了该工作区的用户」；`WorkspaceId` 由根路径派生且可多用户登记，需新增跨用户查询                                         | rule |
| FR-4.4 | 供应商/模型/通知/桌宠为用户级，不加管理员校验                                                                                 | rule |
| FR-4.5 | 前端非管理员进入全局写入口时隐藏保存/新建/删除并显示只读提示                                                                          | rule |

### FR-5：接口

| #      | 需求                                                                                                                                                      | 类型   |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| FR-5.1 | 新增 `SettingController`：`GET /setting/user/all`、`POST /setting/user/save`（`{ key, value }`）                                                              | rule |
| FR-5.2 | 现有 `ProviderController` / `ModelController` / `SkillController` / `RuleController` / `McpController` / `WorkspaceController.roots` 的 URL 与请求体不变，只替换存储后端 | rule |
| FR-5.3 | 前端 `lib/settings.ts` 增加用户级键值读写封装                                                                                                                        | rule |

### FR-6：设置页 UI 分区

| #      | 需求                                                                                   | 类型   |
| ------ | ------------------------------------------------------------------------------------ | ---- |
| FR-6.1 | 设置浮层左侧导航分两组：「全局设置」= 用户、邀请码、工作区根目录、技能、规则、MCP；「我的设置」= 账号、Git 凭据、供应商、模型、工作区、通知、桌宠、数据与用量 | rule |
| FR-6.2 | 技能/规则/MCP 页签保留作用域下拉；非管理员的 global 选项只读并可切到自己的工作区作用域编辑                                 | rule |
| FR-6.3 | 非管理员不显示「用户」「邀请码」「工作区根目录」入口（沿用现有 `adminOnly`）                                         | rule |

### FR-7：用户偏好接入

| #      | 需求                                                                                              | 类型   |
| ------ | ----------------------------------------------------------------------------------------------- | ---- |
| FR-7.1 | 通知三开关改为读写 `notify.kinds`；localStorage 仅作首屏缓存，登录后以服务端值覆盖                                         | rule |
| FR-7.2 | 桌宠设置改为读写 `pet.settings`；覆盖 `PetMount.tsx:27`、`:98`、`DeskPet.tsx:2205`、`DeskPetTab.tsx:89` 的取用时机 | rule |
| FR-7.3 | 数据与用量页的 `days` / `keepDays` / 三个清理勾选读写 `data.cleanupOptions`                                    | rule |
| FR-7.4 | 服务端为空且本地有值时上传一次，不重复覆盖用户之后的修改                                                                    | rule |

### FR-8：迁移

| #      | 需求                                                        | 类型   |
| ------ | --------------------------------------------------------- | ---- |
| FR-8.1 | `SettingsMigrator` 幂等执行，由 `DatabaseInitializer` 触发一次      | rule |
| FR-8.2 | 用户级键按用户逐个从 `~/.luban-agent/users/{userId}/config.json` 导入 | rule |
| FR-8.3 | `workspace.roots` 从 `workspace-roots.json` 导入全局表          | rule |
| FR-8.4 | 技能/规则/MCP：全局目录导入真源键，工作区目录导入 `@<workspaceId>` 镜像           | rule |
| FR-8.5 | 导入前生成 `*.bak-20261203` 备份；已存在的键不覆盖                        | rule |
| FR-8.6 | 每次导入记录键名与条数日志                                             | rule |

## 6. 非功能需求

| #     | 需求                                       | 类型   |
| ----- | ---------------------------------------- | ---- |
| NFR-1 | 设置读写单次操作 < 100ms（本地 SQLite，单键 JSON）      | rule |
| NFR-2 | 技能 JSON 支持多文件与二进制（base64），单键体积上限按 8MB 处理 | rule |
| NFR-3 | 投影过程不影响启动可用性：投影失败只记录错误，不阻断 Agent 构建      | rule |
| NFR-4 | 全局写入口 403 覆盖率 100%（服务端校验，不依赖前端）          | rule |
| NFR-5 | 迁移幂等：重复执行不产生重复数据、不覆盖已存在的用户修改             | rule |
| NFR-6 | 既有 `LubanAgent.Tests` 全部通过；新增测试覆盖见 AC    | rule |

## 7. 约束与假设

### 约束

* 不能改 framework 层（`LuBan.AIAgent`），文件仍是框架唯一读取入口（AGENTS.md 约定）。
* 技能/规则/MCP 的写入点不止管理服务：框架 `SkillManageToolGroup` / `McpManageToolGroup` 直写工作区目录，`WorkspaceManager.EnsureConfigDirectory` 播种内置项，`AgentPluginHost` 写插件技能——这是工作区作用域「文件为真源」的直接原因。
* 密钥明文沿用既有基线（`config.json`、`DbGitCredential` 均不加密），不新增加密层。

### 假设

* 单机部署，SQLite 与本进程同机；跨进程并发写不构成实际风险。
* 管理员与普通用户共用同一 WebHost 进程，`UserContextRegistry` 按用户缓存 `ConfigManager`。
* CLI/远程客户端能读到 WebHost 已投影的文件（共享 `~/.luban-agent`）。

### 开放问题（已决策）

* Q1：迁移范围 = 设置页全部条目 ✓
* Q2：存储方案 = 统一 KV 表（`ai_global_setting` / `ai_user_setting`）✓
* Q3：供应商/模型 = 仍按用户，只换存储 ✓
* Q4：工作区作用域 = 文件为真源 + DB 镜像 ✓

***

## 8. Acceptance Criteria

### AC-1：全局设置仅管理员可写（rule）

* 可观察条件：普通用户调用任一全局写接口（技能 global 保存、工作区根目录保存）返回 403；管理员同接口返回 200。
* 证据：接口调用记录 + 测试输出。

### AC-2：用户级偏好跨设备一致（rule）

* 可观察条件：用户 A 在浏览器 1 关闭通知、修改桌宠设置、改数据清理天数 → 清空 localStorage 后在浏览器 2 登录 → 三项均为浏览器 1 的值。
* 证据：两次登录的页面截图 + 服务端 `ai_user_setting` 行。

### AC-3：供应商/模型行为不变（rubric）

* 维度：功能完整性
* 评分：0=模型选择失效；1=能选但重启后丢失；2=选择与重启都正常；3=再加刷新模型/新增自定义模型正常
* 通过阈值：≥ 2
* 证据：设置页选模型 → 发起一次对话 → 重启 WebHost → 选择仍在。

### AC-4：迁移幂等（rule）

* 可观察条件：在已有 `users/*/config.json`、`workspace-roots.json`、技能/规则/MCP 目录的环境上启动两次 → 数据只导入一次，`*.bak-20261203` 存在。
* 证据：数据库查询 + 迁移日志。

### AC-5：全局技能写入后框架可加载（rule）

* 可观察条件：管理员在设置页新增全局技能 → 投影目录出现 `SKILL.md` → 新会话的 `@` 列表能选到该技能。
* 证据：目录列表 + 会话内技能列表截图。

### AC-6：既有自动化测试与前端构建通过（rule）

* 可观察条件：`dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj` 退出码 0；`npx tsc --noEmit` 与 `npm run build` 退出码 0。
* 证据：命令输出。

***

## 9. 分阶段落地

| 阶段 | 内容                                                         | 可独立验证       |
| -- | ---------------------------------------------------------- | ----------- |
| P1 | 两张表 + 实体 + 仓储 + `EnsureSettingTables` + `ISettingStore`    | 建表与 CRUD 单测 |
| P2 | `ConfigManager` 用户键接库 + `workspace.roots` 接全局键 + 全局写入口 403 | AC-1 / AC-3 |
| P3 | 全局技能/规则/MCP 真源接库 + 启动投影 + 工作区镜像 + 迁移                       | AC-4 / AC-5 |
| P4 | 通知/桌宠/数据清理接口 + 前端切换 + 导航分区与只读门禁                            | AC-2        |
| P5 | 全量测试与手动冒烟                                                  | AC-6        |
