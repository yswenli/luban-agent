# 个人中心分支深度审查报告

审查范围：`luban-agent` 提交 `1a6be9ac`（首个任务）→ `88c9e470`（计划文档收尾），74 个文件、+6690/−1023。
审查方式：静态逐层核对 + 定向测试复跑 + 反向验证（回退修复确认测试失败）。

## 一、修复的缺陷（5 项，全部已提交）

### 1. 运行时 MCP 读到脱敏值（阻断级）

- 现象：`CapabilityStore.ListMcpsAsync` 无条件对 `args`/`headers`/`environment` 调 `Desensitize`，而 `CapabilityConfigReader.McpServers` 走同一个 `ListAsync` 取运行时配置。
- 后果：任何带命令行参数或鉴权的 MCP server，运行时拿到的都是 `******`，`MCPRegistry` 启动失败。
- 根因：脱敏放在 Store 读取层，而 Store 同时服务 Web 展示与运行时两个消费方。
- 修复：`ListAsync` 增加 `bool desensitize = true` 参数（默认保持 Web 行为），装饰器传 `false` 取明文。

### 2. MCP `args` 编辑一次即不可逆损坏（数据损坏级）

- 现象：`args` 是 JSON 数组，`MaskNode` 逐元素替换为 `******`；而 `RestoreSecret` 仅处理 `JsonObject`，数组直接原样返回。
- 后果：用户打开已有 MCP 点保存，`args` 被写成 `["******", ...]`，原始参数永久丢失。
- 修复：`args` 语义上不是「键值对凭据」，始终返回原文；仅 `headers`/`environment` 参与脱敏。抽出 `BuildMcpExtra` 使该行为可直接测试。

### 3. 用量趋势聚合 N+1 且无时间窗口（性能级）

- 现象：`GetUserSessionsAsync` 无分页上限，随后逐会话 `GetSessionMessagesAsync` 全量取消息，`days` 参数只影响输出不影响查询量。
- 后果：会话数百的用户打开用量页会发起数百次 SQL，且每次都扫描全部历史消息。
- 修复：新增 `SessionMessageRepository.GetUsageMessagesAsync(sessionIds, since)`，按 500 分批 + `CreateTime >= since` 一次批量查询。

### 4. 模型分布丢弃供应商维度（契约级）

- 现象：`UsageMessage.Provider` 被传入聚合器但从未使用，仅按 `ModelName` 分组。
- 后果：不同供应商的同名模型（如 `openai/gpt-5` 与 `azure/gpt-5`）被合并统计，计价口径混算。
- 修复：按「供应商 / 模型」为键；模型名为空回落「未知」。

### 5. 图表组件违背 i18n 与比例约定（一致性级）

- `UsageCharts.tsx` 三处硬编码中文，未走 `t()`，而 14 个语言包机制存在（`src/i18n/locales/`）。
- `preserveAspectRatio="none"` 搭配 `width:100%;height:auto` 会横向拉伸 SVG 内的文字。
- 修复：补 `usage.chart.*` 三个键到 14 个语言包（中日韩繁体本地化，其余英文回落），改用 `xMidYMid meet`；`npm run i18n:check` 通过（各 1624 键一致）。

## 二、核实无问题的项

| 项 | 结论 |
|---|---|
| 逻辑删除 | `EntityBase` 来自框架 `LuBan.Orm`，`IsDelete` 由全局过滤器处理，无需手写条件 |
| 鉴权 | `WebApi.RequireAdminAsync` 返回 bool 不抛异常；控制器按 `owner` + `isAdmin` 双参传递，非管理员传 owner 无效 |
| 权限矩阵 | `CanWrite` = 本人 ∨ 管理员 ∨ system/public；`OwnerUserId` 仅在新建时写入，管理员编辑他人条目不会改写归属 |
| 装饰器完整性 | 8 个必须成员 + 默认 `Connectors` 全部转发，`Providers`/`SelectedModel` 仍走 `ConfigManager` |
| 双写 | `AddCustomRule`/`AddCustomSkill`/`AddMcpServer` 已无调用方 |
| 附件 | 附件是数据库行，无文件系统路径，不存在路径穿越；接口先经 `GetAsync` 可见性校验 |
| 迁移保护 | 归档 zip + manifest（原路径→新 Id）+ 逐条校验 + 内置技能跳过，默认演练模式 |
| 建表/补列 | `DatabaseInitializer` 中 `ai_capability_*` 建表与 `Provider`/`ModelName` 补列均已注册 |
| 前端依赖 | 未引入任何图表库，SVG 手写，颜色走 CSS 变量 |
| 遗留 | `CapabilityAssetController` 仍承载在用的 `/skill/loaded`，不可整体删除，只可清理 `asset/*` 四端点及三个仅被其引用的 Service |

## 三、记录但未修（避免审查期引入新风险）

- `CapabilityStore.GetAsync` / `DeleteAsync` 通过 `ListAsync` 全量枚举后 `FirstOrDefault`，每次含附件与用户表往返。管理员视角下等于加载全部用户条目。功能正确，数据量大时有放大效应，建议后续单独改为按 id 直查 + 可见性判定。

## 四、验证

```
dotnet build LubanAgent.slnx -c Release          0 错误（插件铺包重定向到临时目录）
dotnet test  LubanAgent.Tests                    1615 通过 / 0 失败 / 1 跳过 / 1616
npm run i18n:check                               14 语言包键一致
npx tsc --noEmit                                 0 错误
npm run build                                    通过
```

反向验证：临时把 `args` 改回脱敏，`mcp参数永不脱敏而凭据可脱敏` 测试失败；恢复后通过。装饰器新增 `运行时读取不脱敏` 断言 `LastDesensitize == false`。

未运行的部分：DEBUG 配置构建因运行中的 `LubanAgentWebHost`（PID 39256）锁定 `bin/Debug` 输出，属环境原因，改用 Release 隔离验证。