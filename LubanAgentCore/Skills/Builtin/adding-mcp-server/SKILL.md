---
name: adding-mcp-server
description: Use when configuring, adding, or repairing an MCP server in a LuBan Agent workspace — a new stdio or http server, a database/MySQL MCP, secrets that must not land in the config file, or an MCP that fails to start / fails credential resolution.
---

# Adding MCP Server

## Overview

"配好了"的唯一标准是：宿主能真正启动这个 MCP 并列出它提供的工具，并且它能在个人中心 MCP 列表与会话页 `@` 候选中被看到、被选中。写好配置只是起点 —— 字段名、凭据落点、Windows 启动方式、宿主落点，任一处错都会让它在下一轮静默失败。

## 先弄清当前宿主的落点

- **LubanAgentWebHost（服务端）**：技能 / 规则 / MCP 都以数据表为唯一真源。`WriteMcpServer` 写入能力库，不写工作区 `.luban-agent/mcps` 文件；写完后个人中心「MCP」列表、会话页 `@` 候选下一轮即可见。
- **桌面端（文件模式）**：`WriteMcpServer` 写 `<工作区>/.luban-agent/mcps/<name>.json`，下一轮由重载触发器生效。
- 不要手写 `.luban-agent/mcps/*.json` 再指望服务端读取：服务端不会扫描该目录，手写的文件在个人中心和 `@` 里都不会出现。

## 步骤（按顺序，不跳步）

### 1. 先看已有的同类配置

服务端先看个人中心「MCP」列表和当前会话已加载的 `mcp_<name>_*` 工具；桌面端再看 `LS .luban-agent/mcps`。找到最相似的条目，**整份照抄再改**：实现包、`command`/`args`、**全部** `environment` 键名、只读开关、凭据键风格整套沿用；另挑一个实现意味着环境变量名、只读开关全是猜的，而只搬连接值会丢掉只读开关。

新实例要改的只有三处：`name`/`description`、凭据键前缀、以及 `environment` 里那组值。其余键逐字不动。

选型没把握时先 `TestMcpServer` 试连（只验证连通，不写配置、无持久副作用），连不上就换，不要先落盘再排错。

### 2. 用 WriteMcpServer 落库/落盘，不手写猜字段名

工具参数是小写（`name`、`command`、`args`、`transport`、`url`、`headers`、`environment`、`overwrite`），由宿主写成它认得的字段。桌面端文件里的键仍是 PascalCase：

```
Name  Description  Transport(stdio|http|sse)  Command  Args[]
Url   Headers{}    Environment{}              Enabled
```

记忆里的 `type`/`command`/`args`/`env`/`enabled` 小写文件写法是错的，其中 `env` 与 `Environment` 直接不兼容。数组字段名是 `Args`，不要写成 `Arguments`。服务端不要自己拼 JSON；直接调 `WriteMcpServer`。

### 3. Windows 上启动 `.cmd` 工具要套 `cmd /c`

宿主用 `ProcessStartInfo(UseShellExecute=false)` 直接创建子进程，不会自动补 `.cmd` 后缀。`npx`、`uvx` 在 Windows 上是 `.cmd` 壳脚本，裸写会启动失败：

```json
"Command": "cmd",
"Args": ["/c", "npx", "-y", "easy-mysql-mcp"]
```

### 4. 凭据：配置里只写引用，本体写进用户 config.json

- `Environment` / `Headers` 的值写 `"$credential:<key>"`
- 凭据本体写 `<UserProfile>\.luban-agent\users\<用户名>\config.json` 的 `Integrations` 节
- 键名 = `<实例前缀>_host` / `_port` / `_user` / `_password` / `_database`，扁平、全小写下划线。`<实例前缀>` 由本次 MCP 的 `Name` 把 `-` 换成 `_` 得出（`mysql-report-uat` → `mysql_report_uat_host`）。本文示例里的 `mysql_demo_` 只是示意：换成别的库就要换前缀，照抄前缀会让凭据和实例对不上
- 明文值从项目配置（如 `WebHost/appsettings.json`）读出来后**只落进 `Integrations`**，不写进 `.luban-agent/mcps/*.json`，也不贴到回复正文里
- 确认工作区 `.gitignore` 含 `.luban-agent/`

### 5. 数据库 MCP：只读要靠"没有那个工具"

挑能真正关掉写工具的实现：`easy-mysql-mcp` 配 `MYSQL_MCP_MODE=readonly` + `MYSQL_READ_ONLY=true` 后，`mysql_execute` / `mysql_batch_execute` / `mysql_import_csv` / `mysql_schema_execute` 根本不注册。

验证时逐条读工具清单：出现任何 `mysql_execute` / `mysql_batch_execute` / `mysql_import_csv` 或 dml/ddl 命名的工具 → 拆掉重配。

负向验证只做静态与元数据层（工具清单、`list_tables`、`get_current_privileges`）。为了"看看只读有没有拦住"去跑 `UPDATE ... WHERE 1=0` 也是写语句，数据库红线不允许。

### 6. 验证闭环

1. `TestMcpServer` → 期望"连通 + 发现 N 个工具"
2. 失败依次查：凭据是否已加载（步骤 7）→ `cmd /c` 外壳 → npx 缓存/网络。npx 首次拉包数秒，宿主 RPC 超时 30s，别误判为连不上
3. 工具清单里确认只读约束成立
4. 下一轮确认 `mcp_<name>_*` 工具真的出现

### 7. 动态生效与重启边界

- **配置本身**：服务端 `WriteMcpServer` 写进能力表后，注册表即时重载、后台连接；下一轮对话可见，个人中心「MCP」列表与会话页 `@` 候选同步出现，**不需要重启 LubanAgentWebHost**。桌面端写文件后由重载触发器在下一轮生效。
- **凭据**：`ConfigManager` 只在宿主启动时 `Load()` 一次，`CredentialStore` 解析 `$credential` 读内存里的 `Integrations`。新增/修改凭据后当前进程可能读不到 → `TestMcpServer` 报凭据解析失败。正确处置是**重启 LubanAgentWebHost**，不是改键名、也不是改配置；重启后无需再动任何配置。
- 交付说明要写清楚：配置已落库/落盘并可见；如果刚加了凭据，提示用户重启一次。

## 完整示例

服务端直接调用工具（落能力表，个人中心与 `@` 可见）：

```
WriteMcpServer(
  name: "mysql-demo",
  description: "示例 MySQL 库 - easy-mysql-mcp 只读模式。凭据走 $credential 引用。",
  transport: "stdio",
  command: "cmd",
  args: ["/c", "npx", "-y", "easy-mysql-mcp"],
  environment: {
    "MYSQL_HOST": "$credential:mysql_demo_host",
    "MYSQL_PORT": "$credential:mysql_demo_port",
    "MYSQL_USER": "$credential:mysql_demo_user",
    "MYSQL_PASSWORD": "$credential:mysql_demo_password",
    "MYSQL_DATABASE": "$credential:mysql_demo_database",
    "MYSQL_MCP_MODE": "readonly",
    "MYSQL_READ_ONLY": "true"
  }
)
```

桌面端等价文件 `.luban-agent/mcps/mysql-demo.json`（配合步骤 4 的 `Integrations` 键）：

```json
{
  "Name": "mysql-demo",
  "Description": "示例 MySQL 库 - easy-mysql-mcp 只读模式。凭据走 $credential 引用。",
  "Transport": "stdio",
  "Command": "cmd",
  "Args": ["/c", "npx", "-y", "easy-mysql-mcp"],
  "Url": "",
  "Headers": {},
  "Environment": {
    "MYSQL_HOST": "$credential:mysql_demo_host",
    "MYSQL_PORT": "$credential:mysql_demo_port",
    "MYSQL_USER": "$credential:mysql_demo_user",
    "MYSQL_PASSWORD": "$credential:mysql_demo_password",
    "MYSQL_DATABASE": "$credential:mysql_demo_database",
    "MYSQL_MCP_MODE": "readonly",
    "MYSQL_READ_ONLY": "true"
  },
  "Enabled": true
}
```

```
<用户 config.json> → Integrations
  mysql_demo_host     = db.example.com
  mysql_demo_port     = 3306
  mysql_demo_user     = dbuser
  mysql_demo_password = <从项目配置读取，不落进工作区>
  mysql_demo_database = demo_db
```

## 快速对照表

| 现象 | 原因 | 处置 |
|---|---|---|
| 个人中心 / `@` 里看不到刚建的 MCP | 服务端手写了工作区文件，没进能力表 | 改用 `WriteMcpServer` 写表；删掉手写文件 |
| `TestMcpServer` 报凭据解析失败 | Integrations 未进内存 | 重启 LubanAgentWebHost |
| 启动即失败 / 无工具 | `Command` 直接写 `npx` | 改 `cmd` + `args:["/c","npx",...]` |
| 工具在但字段读不到 | 手写小写 `env`/`command` | 用 `WriteMcpServer` 重写 |
| 出现 `mysql_execute` | 未加只读环境变量 | 补 `MYSQL_MCP_MODE=readonly`、`MYSQL_READ_ONLY=true` |
| 首次试连超时 | npx 正在下载包 | 预热一次，或调高超时后再试 |

## 常见错误

| 错误做法 | 后果 |
|---|---|
| 凭记忆手写小写 `env`/`command`/`enabled` | 宿主读不到键，静默不启动 |
| 编一个凭据目录（如 `.luban-agent/credentials/`） | 目录不存在，`$credential` 解析失败；真实位置是用户 `config.json` 的 `Integrations` |
| 凭据键用 `mysql-demo/password` 这种斜杠/连字符风格 | 与既有扁平下划线键不一致，无法复用 |
| 照抄示例里的 `mysql_demo_` 前缀去配别的库 | 键名与实例名对不上；前缀要按本次 `Name` 换 |
| 复刻既有配置时只搬 5 个连接值，丢掉 `MYSQL_MCP_MODE`/`MYSQL_READ_ONLY` | 新实例变成可写 MCP，破只读红线；只读开关要随实现一起整段搬 |
| 把 `Args` 写成 `Arguments` | 启动参数丢失，命令起不来 |
| 另挑一个陌生实现包 | 环境变量名与只读开关全是猜的 |
| 服务端手写 `.luban-agent/mcps/*.json` | 文件不是真源，个人中心与 `@` 都不会出现 |
| 跑 `UPDATE ... WHERE 1=0` 验只读 | 违反数据库写操作红线 |
| 交付不提凭据重启 | 新凭据当前进程读不到，用户误以为 MCP 配置错 |
| 把密码贴进回复正文或 `mcps/*.json` | 明文扩散，可能进版本库 |
