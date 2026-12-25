# `@` 候选面板新增 MCP 分组（手动 @ 指定）设计

日期：2026-12-25
状态：方案与图标范围已确认；待写计划后落码

## 意图

输入框敲 `@` 的候选面板目前只有「技能」「文件」两组。需求：再加一组 **MCP**，与技能同形态——用户可手动点选某个 MCP 服务器，插入 `@<名称>` 胶囊；未点选时，已启用 MCP 的工具仍由 LLM 自行决定是否调用（现有自动行为不变）。

口径（已与用户确认）：

- **自动**：LLM 自行决定是否调用某个 MCP（维持现状，不改工具注册与调用链路）。
- **手动**：用户输入时通过 @ 指定某个 MCP。
- **范围**：本次只做 MCP；连接器配置、单工具枚举后续再说。

## 目标

- `@` 面板根分组新增「MCP」；进入后列出当前会话可用（**已启用且已连接**）的 MCP 服务器，本地按名称 / 描述过滤。
- 选中 MCP 行插入 `@<名称> ` 胶囊，图标复用技能胶囊图标（分层菱形）。
- 候选口径与技能对齐：只列当前会话 / 工作区运行期可用项，不列 DB 资产页里的停用 / 未连接条目。
- 顺手把技能菜单图标统一为输入框里的技能胶囊图标（分层菱形）。

## 非目标

- 不做 MCP 分组的分页 / 远端防抖搜索：MCP 服务器数量少，沿用技能组的本地过滤。
- 不枚举单个 MCP 下的工具（`ListToolsAsync` 本轮不接）。
- 不改连接器（Connector）侧的启用 / 可见性 / 凭据。
- 不改 MCP 自动注册、工具 schema、系统提示词里的工具目录。
- 不调整附件白名单、附件队列与文件组既有行为。

## 现状核对（已读代码）

- `@` 面板分组：技能 `GET /skill/loaded`（会话 / 工作区作用域，运行期注册表）；文件 `GET /file/listRecursive`（30 条分页 + 2 秒防抖远端搜索）。选中技能插入 `@<id> ` 胶囊；选中文件进附件队列。
- 运行期 MCP 来源：`IMcpManagementService.ListAsync(workspaceRoot)`，返回 `McpInfo(Name, Description, IsEnabled, IsBuiltin, IsConnected, IsPlugin)`。**目前没有对应的 HTTP 端点**。
- 设置页 `/capability/list?kind=mcp` 是 DB 能力资产视图（`DbCapabilityMcp`），不是「当前会话可用」的运行期清单，口径不同，本次不复用。
- WebHost 发送前 `PrepareAttachments` 只剥离真实存在的文件引用；`@技能名`、`@MCP名` 这类非路径片段原样留在正文，不会被当附件拦截（Web 路径未接入 `FindUnresolvedReferences` 校验）。
- 行内 token 正则 `SKILL_TOKEN_INLINE_SOURCE = '(^|\\s)@([^\\s@\\\\/:~<>]+)'` 已能匹配 MCP 名称（不含路径字符）；`resolveSkill` 解析回调与历史消息 `splitInlineContent` 复用同一套解析，扩展候选集即可命中胶囊。

## 方案

### 1. 后端：新增会话作用域 MCP 清单端点

**Core 契约与实现**（仿照 `ISkillCatalogService` / `SkillCatalogService`）：

- 新模型 `AvailableMcpItem(Id, Name, Description, IsBuiltin)`，位于 `Services/Management/Models`。
- 新契约 `IMcpCatalogService.ListLoadedAsync(string? sessionId, string? workspaceId, CancellationToken ct)`。
- 实现 `McpCatalogService`：
  - 工作区根解析复用 `SkillCatalogService.ResolveWorkspaceRootAsync` 同口径：草稿态按显式 `workspaceId`（仅本人可见且非只读），其余按会话绑定工作区；解析不到返回 `null`（只保留全局来源）。
  - 调 `IMcpManagementService.ListAsync(root)`，仅保留 `IsEnabled && IsConnected`。
  - 映射为 `AvailableMcpItem(Id = Name, Name, Description, IsBuiltin)`。
- 在 `AgentHostBuilder` 与 `ISkillCatalogService` 相邻注册 `AddScoped<IMcpCatalogService, McpCatalogService>()`。

**WebHost**：

- `SettingsContracts.cs` 新增 `AvailableMcpDto(string Id, string Name, string Description, bool IsBuiltin)`（位置记录，对齐 `AvailableSkillDto`）。
- 新增 `WebMcpService.LoadedAsync(sessionId, workspaceId)`，仿照 `WebSkillService.LoadedAsync`：`CreateRequestScope` → 取 `IMcpCatalogService` → 返回 `{ items }`。
- `CapabilityController` 新增 `[HttpGet("mcp/loaded")]`，与 `skill/loaded` 同段（MCP 动作小节）。

**引用解析**：`@<mcpName> ` 仅作为正文提示文本随消息发给 LLM；不新增后端挂载 / 解析逻辑。

### 2. 前端：类型与接口

- `types.ts` 新增 `AvailableMcp { id, name, description, isBuiltin }`（对齐 `AvailableSkill`）。
- `settings.ts` 新增 `listAvailableMcp(sessionId?, workspaceId?)` → `GET /mcp/loaded`。

### 3. `Chat.tsx` 面板状态与流程

- `MentionGroup` 扩展为 `'root' | 'skills' | 'files' | 'mcp'`。
- 新增 `mentionMcps` 信号与 `ensureMcps()`，仿 `ensureSkills`：带会话 / 工作区参数、代次（epoch）丢弃迟到响应、失败态留待输入时提示。
- `matchMcps` 仿 `matchSkills`：id / 名称 / 描述包含命中，id / 名称前缀命中排前，上限 10 条。
- 根分组行：技能、文件（附件可用时）、MCP。
- MCP 组行渲染与技能行同构：`@<id>` 主行 + 描述 + 内置 / 来源标签。
- 选中 MCP 行：记 token → `closeMention()` → `applyToken(token, { id: name, label: name })`，插入 `@<name> ` 胶囊。
- 解析回调（传给 `ComposerEditor` 的 `resolveSkill`）与历史消息胶囊映射 `skillChipMap` 扩展为同时匹配 `mentionMcps`，使输入区与历史消息都能把 `@<mcpName>` 渲染成胶囊。
- `closeMention` 复位分组；会话切换递增 MCP 代次、清空清单（与 `skillsEpoch` / `fileEpoch` 同口径）。
- MCP 组不接分页 / 远端搜索。

### 4. 图标

- MCP 胶囊复用技能胶囊的分层菱形图标（`SKILL_CHIP_ICON`，`SkillChip.tsx`）。
- **已确认范围：只换侧边栏「技能」页签那一处**：由 `spark`（八向星号）改为分层菱形。把分层菱形作为共享图标路径补进 `Icons.tsx` 供 `Icon` 组件引用；`SKILL_CHIP_ICON` 内联常量保留或改为引用共享路径（builder 择一，避免重复 SVG）。
- `@` 弹窗根分组「技能」行保持现有 `sparkles`（四角星 + 小星点），不动。

### 5. 文案（i18n）

新增键（zh-CN 为真源，`gen-keys.mjs` 生成 `keys.generated.ts`；其余语言按既有流程补齐 / 回落英文）：

- `chat.mentionGroupMcp`：MCP / MCP
- `chat.mentionMcpEmpty`：没有匹配的 MCP / No matching MCP
- `composer.mcpPill`：MCP：@{name} / MCP: @{name}（胶囊标题；若胶囊组件暂不区分类型，可先复用 `composer.skillPill`，记为 builder 选择）

## 图标落点（已确认）

| 位置 | 当前图标 | 处置 |
| --- | --- | --- |
| 输入框技能胶囊（图 2） | 分层菱形 `SKILL_CHIP_ICON` | 保持；MCP 胶囊复用它 |
| 侧边栏「技能」页签（图 1） | 八向星号 `spark` | **改为分层菱形**（唯一要换的一处） |
| `@` 弹窗根分组「技能」行 | 四角星 `sparkles` | 保持不动 |

## 验收

自动化：

1. `cd LubanAgentWebHost/web && npx tsc --noEmit`
2. `npm run i18n:check`（apply-err-messages --check + gen-keys --check）
3. `npm run build`
4. `dotnet build` / `dotnet test`（WebHost 与 Tests）

手动冒烟：

- 敲 `@`：根列表见「技能 / 文件 / MCP」；进 MCP 只列已启用且已连接的服务器。
- MCP 组输入：本地即时过滤；空结果显示空态。
- 选中 MCP：输入区出现分层菱形 `@<名称>` 胶囊；发送后历史消息同样渲染胶囊。
- 未启用 / 未连接的 MCP 不出现在面板；自动调用行为与之前一致。
- 切会话、失焦、Esc 后无残留代次 / 迟到请求。
