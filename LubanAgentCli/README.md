# LubanAgentCli

**全屏终端里的 AI Agent：SSH 上去就能读代码、改文件、跑命令、查文档。**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](../LICENSE)
[![.NET](https://img.shields.io/badge/.NET-10.0-purple.svg)](https://dotnet.microsoft.com/)
[![Terminal.Gui](https://img.shields.io/badge/Terminal.Gui-2.6-blue.svg)](https://github.com/gui-cs/Terminal.Gui)
[![NuGet](https://img.shields.io/badge/dotnet%20tool-LuBan.Agent.CLI-blue.svg)](https://www.nuget.org/packages/LuBan.Agent.CLI/)

[English](README.en.md) | 中文

---

## 为什么用它

- 只有一台 Linux 服务器，没有图形界面，但想让它读日志、改配置、查代码；
- 在容器里排障，`docker exec -it` 进去就是 shell；
- 键盘流：不想在浏览器和终端之间来回切。

它与网页工作台**共用同一个运行时和同一份数据**：CLI 里聊的会话，网页端能看到；网页里配的模型，CLI 直接可用。

---

## 安装

### 方式一：dotnet tool（推荐）

```bash
# 从 NuGet
dotnet tool install -g LuBan.Agent.CLI

# 或从源码打包后安装
git clone https://github.com/yswenli/luban-agent.git
cd luban-agent
dotnet pack LubanAgentCli/LubanAgentCli.csproj -c Release -o ./artifacts
dotnet tool install -g LuBan.Agent.CLI --add-source ./artifacts
```

验证：

```bash
dotnet tool list -g
# Package Id         Version   Commands
# LuBan.Agent.CLI    3.26.x    luban-agent-cli
```

更新与卸载：

```bash
dotnet tool update -g LuBan.Agent.CLI
dotnet tool uninstall -g LuBan.Agent.CLI
```

### 方式二：直接跑源码

```bash
dotnet run --project LubanAgentCli/LubanAgentCli.csproj
```

启动后进入全屏 TUI（需要可交互终端，不支持输入/输出重定向）。

---

## 第一次用：三步（SOP）

### 第 1 步：配供应商

```text
> /provider -add
选择 Provider 类型:
  OpenAI / Azure OpenAI / DeepSeek / Kimi (Moonshot) / 智谱 GLM / 通义千问
  豆包 / Claude / Google Gemini / Ollama (本地) / MiniMax / 字节方舟
  阿里百炼 / 腾讯混元 / 小米 MiMo / 自定义 OpenAI 兼容 API

（选 Kimi 后会让你选 API 地址：国内通用 / 海外直连 / 编程专属）
✓ Provider 'Kimi' 已添加并保存
  支持的模型: k3, k3-256k, kimi-for-coding, kimi-for-coding-highspeed
```

API Key 输入时是密码模式，不回显。

### 第 2 步：选模型

```text
> /model -switch
选择 Provider: Kimi (Moonshot)
可用模型（回车确认，未选则默认第一个）:
  k3
  k3-256k
  kimi-for-coding
✓ 已确认 LLM: Kimi (Moonshot) - k3
```

### 第 3 步：开始对话

直接输入文字即可（通用 Agent 已默认启用），也可以 `/agi` 显式进入：

```text
你: 帮我查一下 D 盘下面有哪些目录

[调用工具]: LS
  参数 path: D:\

🤖 D:\ 下有 6 个目录：WorkBench、Projects、Tools、Temp、Backup、Media。
```

---

## 界面与键位

自上而下三块：**会话区**（可滚动）→ **页脚**（模式 / 目录 / git / 词元）→ **输入区**（贴底）。

| 键 | 作用 |
|---|---|
| `Enter` | 提交输入（`/` 开头进命令面板） |
| `Shift+Enter` | 换行 |
| `Shift+Tab` | 循环切换权限模式（default → plan → accept-edits → bypass） |
| `Tab` | 切换对话视图 / Agent 任务视图 |
| `Esc` | 取消当前任务；空闲时弹退出确认 |
| `Ctrl+O` | 打开文件选择器加附件（可多选） |
| `Ctrl+L` | 重绘屏幕 |
| `Ctrl+Q` | 退出（运行中会提示将中断任务） |
| 鼠标 | 点 Block 折叠/展开、滚轮滚动、Shift 拖选原生复制 |

### 附件三种进法

1. **`@路径`**：在正文里写 `@D:\work\a.cs` 或 `@./src/a.cs`，提交时解析；有解析不了的引用就不发送并提示；
2. **`Ctrl+O`**：多选添加；
3. **拖拽**：把文件拖进终端窗口，自动加入待发附件。

限制：每条消息最多 **5 个**附件；图片要求当前模型支持视觉；文本 **≤50KB** 内联进消息，**>50KB** 只注入路径，由模型按需读。

---

## 命令一览

### 管理命令

| 命令 | 简写 | 说明 |
|---|---|---|
| `/help` | — | 帮助 |
| `/provider` | `/p` | 供应商增删改查 |
| `/model` | `/m` | 模型列表与切换 |
| `/skill` | `/sk` | 查看、启用/禁用、直接执行技能 |
| `/rule` | `/r` | 规则（路径保护等） |
| `/mcp` | `/mp` | MCP 服务器管理 |
| `/session` | `/se` | 会话新建/列出/切换/清空 |
| `/work` | `/w` | 工作区管理 |
| `/llmwiki` | `/lw`、`/rag`、`/rg`、`/wiki`、`/wk` | 知识库管理 |
| `/stats` | `/st` | 会话与词元统计 |
| `/mode` | — | 查看/切换权限模式 |
| `/clear` | — | 清空当前会话历史 |
| `/init <描述>` | — | 初始化工作区 `AGENTS.md` |
| `/exit`、`/quit` | — | 退出 |

### 子命令简写

| 简写 | 全称 | 说明 |
|---|---|---|
| `-l` | `-list` | 列表 |
| `-a` | `-add` | 新增（`/work` 里是 `-authorize` 别名） |
| `-u` | `-update` | 修改 |
| `-d` | `-delete` | 删除 |
| `-s` | `-switch` | 切换（`/llmwiki` 里是 `-search`） |
| `-n` | `-new` | 新建 |
| `-c` | `-clear` | 清空会话 |
| `-t` | `-tools` | MCP 工具列表 |
| `-i` | `-index` | 知识库索引 |

示例：

```text
/p -l                     # 列出供应商
/m -s                     # 切模型
/work -n D:\MyProject     # 建工作区
/work -s MyProject        # 切工作区
/llmwiki -i *.md          # 索引 Markdown
/st -days 7               # 近 7 天统计
/st --all                 # 跨所有工作区
```

> 注意几个「简写冲突」：`-d` 一律展开成 `-delete`（所以 `/st -d 7` 不行，要用 `-days 7`）；`-c` 一律展开成 `-clear`（所以 `/mcp -c` 不是 `-connect`）。

---

## 权限与授权：先看清楚，再放行

### 四种模式

| 模式 | 行为 | 适合 |
|---|---|---|
| `default` | 工作区/已授权范围免确认；工作区外、删除、脚本执行需确认 | 日常 |
| `plan` | 只读工具放行以产出计划；写操作只记录、不执行 | 先审方案 |
| `accept-edits` | 授权范围内的编辑（非删除）免确认；脚本与删除仍确认 | 批量改文件 |
| `bypass` | 跳过所有工具确认（切换需二次确认） | 隔离环境 |

### 三档授权

工作区外读文件时会弹：

```text
⚠ ReadFileAsync
  path=D:\Shared\api-spec.md
  [Y] 允许   [N] 拒绝   [A] 本轮全部允许   [S] 本会话全部允许
```

| 档位 | 范围 | 记忆 |
|---|---|---|
| `Y` | 仅本次 | 不记忆 |
| `A` | 本回合同类工具 | 换轮失效 |
| `S` | 整个会话 | 按路径所在根记忆（文件取父目录，目录取自身） |

两个安全边界：**授权根落在盘符根（如 `D:\`）不记忆**；**删除类操作永远不记忆**，每次都重新确认，哪怕选了「本会话全部允许」。

---

## 场景 SOP

### 场景一：读工作区外的资料再动手

```text
> /work -switch MyProject
✓ 已切换到工作区: MyProject  根目录: D:\MyProject

你: 参考 D:\Shared\api-spec.md，帮我实现对应的客户端
⚠ ReadFileAsync  path=D:\Shared\api-spec.md
> s
✓ 已授权本会话访问 D:\Shared
```

### 场景二：先出计划再执行

```text
> /mode plan
你: 把 src/Logging 重构一下
   ReadFileAsync   ✓ 只读放行
   WriteFileAsync  ⏸ 已记录为计划项（Plan 模式不执行）
🤖 计划：1) 抽 ILogger 接口 2) 写盘改批量 flush 3) 补单测
确认后切回 default 再跑。
```

### 场景三：建知识库并问答

```text
> /llmwiki -n D:\Docs\Handbook
> /llmwiki -switch Handbook
> /llmwiki -i **/*.md
✓ 索引完成：12 个文件 / 48 个切块
> /llmwiki -search 权限模式有哪几种
（返回命中的切块与来源文件）
> /rag                    # 直接与知识库对话（自动检索增强）
```

### 场景四：接外部 MCP

```text
> /mcp -add                # 交互式填名称 / 命令 / 参数
> /mcp -connect github
✓ 连接成功
> /mcp -tools github
  - list_repos / create_issue / ...
你: 在 luban-agent 仓库建一个 bug issue
```

### 场景五：看用量

```text
> /st -days 7
```

按时段看会话数、消息数、词元与最费的会话，判断是不是该压缩上下文或换模型。

---

## 配置与数据

| 文件 | 内容 |
|---|---|
| `appsettings.json`（安装目录） | 应用配置；当前工作目录下的同名文件可覆盖它 |
| `~/.luban-agent/users/<userId>/config.json` | 供应商、模型、技能、规则、MCP 等用户配置 |
| `~/.luban-agent/luban-ai-agent.db` | 会话与消息（与 WebHost 共用） |
| `<工作区>/.luban-agent/` | 工作区级规则、技能、MCP、临时文件 |

`userId` 取环境变量 `LUBAN_USER_ID`（缺省 `yswenli`）。旧版配置与会话库会在首次启动时自动迁移。

> CLI 与网页工作台共用数据：宿主在跑时，CLI 会通过客户端 SDK 接管同一实例；没跑则由 CLI 侧按宿主的端口与令牌配置连上去。

---

## 排错

| 现象 | 处理 |
|---|---|
| 启动就退出 / 提示需要交互终端 | TUI 不支持输入输出重定向；在真实终端里运行 |
| 中文乱码或边框错位 | 终端需 UTF-8 与 24-bit 真彩；Windows Terminal / iTerm2 / 现代 xterm 均可 |
| `/provider -add` 后对话仍报未选模型 | 还要 `/model -switch` 确认一次 |
| 工具调用一直等确认 | 看页脚权限模式；工作区外操作会逐次询问，可用「本会话全部允许」 |
| 删除操作每次都问 | 设计如此：删除类不记忆授权 |
| 会话在网页里看不到 | 确认两边用同一个 `~/.luban-agent`（`LUBAN_AGENT_HOME` 是否被改过） |

---

## 工程结构

```text
LubanAgentCli/
├── App/                 # TUI 应用与三区域布局
├── Commands/            # 斜杠命令与子命令解析
├── Views/               # 会话区、输入区、弹窗（Agent 视图等）
├── appsettings.json     # 默认配置
└── LubanAgentCli.csproj # 打包为 dotnet tool（命令名 luban-agent-cli）
```

技术栈：Terminal.Gui 2.6（24-bit TrueColor、alt-screen 全屏）、.NET 10、`LubanAgentCore`（运行时、工具、会话、知识库）、`LuBan.AIAgent`（多模型路由 / MCP / 编排）。

---

## 相关

- 网页工作台：[LubanAgentWebHost](../LubanAgentWebHost/README.md)
- 桌面外壳：[LubanAgentCodex](../LubanAgentCodex/)
- 仓库总览：[根 README](../README.md)

## 许可证

MIT License · 作者 [@yswenli](https://github.com/yswenli)
