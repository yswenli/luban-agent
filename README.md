# LuBan Agent

**一套核心运行时，三种客户端形态：命令行 TUI、桌面外壳、本地 Agent 服务（网页工作台）。**

对话、工具调用、文件读写、Git 管理、知识库检索都在你自己的机器上跑，模型只负责思考与决策。

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![.NET](https://img.shields.io/badge/.NET-10.0-purple.svg)](https://dotnet.microsoft.com/)
[![Version](https://img.shields.io/badge/version-3.26.12.251-green.svg)](https://github.com/yswenli/luban-agent/releases)

[English](README.en.md) | 中文

---

## 一句话说清它是什么

你对着它说「帮我看看这个仓库的会话是怎么存的」，它会自己去找文件、读代码、画表格、给出改造点——不是给你一段猜测，而是真的读了你磁盘上的代码。

它和「聊天框 + 插件」的区别只有一点：**它是一个装着工具的本地运行时**。工具在自己的机器上执行，工作区在自己的磁盘上，会话与配置在自己的数据库里。

| 客户形态 | 长什么样 | 适合谁 | 入口 |
|---|---|---|---|
| **网页工作台**（`LubanAgentWebHost`） | 浏览器里的完整工作台：项目、对话、文件、Git、知识库、插件、桌宠 | 大多数人，尤其习惯点界面的 | [LubanAgentWebHost](LubanAgentWebHost/) |
| **桌面外壳**（`LubanAgentCodex`） | 把同一套网页装进原生窗口，双击即用 | 不想开浏览器、想有个独立应用窗口的 | [LubanAgentCodex](LubanAgentCodex/) |
| **命令行 TUI**（`LubanAgentCli`） | 全屏终端界面，Claude Code 风格 | 服务器、SSH 环境、终端党 | [LubanAgentCli](LubanAgentCli/) |

三者共用同一个运行时、同一份会话与工作区数据：在 CLI 里聊到一半，打开网页能接着看；在网页里配的模型，CLI 直接可用。

---

## 30 秒选型：你该从哪个开始

| 你的情况 | 从这开始 | 为什么 |
|---|---|---|
| 第一次用，想先看看它能干什么 | 网页工作台 | 装完双击就有界面，登录后就能聊 |
| 手上有一堆代码仓库要读、要改 | 网页工作台或桌面外壳 | 对话与文件管理器同屏，边聊边改，Git 页签直接提交 |
| 只有一台 Linux 服务器，没有图形界面 | 命令行 TUI | 一条 `dotnet tool install` 就能用 |
| 想把 AI 接进自己的系统 | `LubanAgentCore` + 客户端 SDK | 运行时、工具、协议都在类库里，宿主只是外壳 |
| 想要「团队共用一套角色与知识」 | 网页工作台的智能体 + 知识库 | 支持共享智能体、公共知识库、邀请成员 |

---

## 界面上有什么（网页工作台）

首页即全部会话：左侧是项目，中间是按最近更新排序的会话，右下角是桌宠。顶栏常驻已打开的会话标签，切页不丢回合。

![网页工作台首页](images/web-home.png)

对话页是主战场：左边聊，右边随时拉开「项目文件管理器」看文件树、待办、Git 与词元用量。回答里的代码块、表格、折叠的「思考 + 工具调用」都按原样渲染。

![对话与工作区双栏](images/web-workspace.png)

把常用角色固化成智能体，把团队资料沉淀成知识库，把能力扩展交给插件——三者都在左侧栏，一步可达。

![智能体](images/web-agents.png)

![知识库](images/web-wiki.png)

> 完整界面（28 张截图，从登录到每一个设置页签）见 [LubanAgentWebHost/README.md](LubanAgentWebHost/README.md)。

---

## 第一次用：五步跑起来（SOP）

### 第 1 步：选一种安装方式

**A. 装安装包（最快）**

到 [Releases](https://github.com/yswenli/luban-agent/releases) 下载对应平台的包，三平台都是自包含 .NET 10，目标机不需要装 SDK，包内自带 52 MB 检索模型，首次启动不联网。

| 平台 | 包 | 怎么装 |
|---|---|---|
| Windows 10/11 x64 | `LubanAgentWebHost-<版本>-win-x64.msi` | 双击安装 |
| Ubuntu 22.04+ / Debian 12+ | `luban-agent-webhost_<版本>_amd64.deb` | `sudo apt install ./luban-agent-webhost_<版本>_amd64.deb` |
| macOS 12+（Apple Silicon） | `LubanAgentWebHost-<版本>-osx-arm64.tar.gz` | 解包后 `sudo ./install.sh` |

**B. 从源码跑（改代码、看实现）**

```bash
git clone https://github.com/yswenli/luban-agent.git
cd luban-agent
dotnet build LubanAgent.slnx
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj
```

预期结果：终端打印浏览器入口 `https://127.0.0.1:18080/e/<短码>`、内置管理员 `yswenli` 的初始密码（只打印一次），以及一个二维码。

### 第 2 步：登录

打开入口地址，用 `yswenli` + 终端打印的初始密码登录。

- 密码没抄下来？先 `--stop`，再 `--reset-password yswenli`，新密码同样只打印一次。
- 想让同事一起用？管理员在「个人中心 → 邀请码」生成一次性邀请码，对方用邀请链接注册。

### 第 3 步：配一个模型

登录后如果被带到「个人中心 → 供应商」，说明还没配模型——这一步不配，对话发不出去。

1. 在「供应商」里点「+ 新建」，选内置供应商（OpenAI / Azure OpenAI / DeepSeek / Kimi 等 20+ 种）或「自定义」；
2. 填 API Key（保存后只回显掩码），需要改端点时选「自定义」自填 BaseUrl；
3. 到「模型」页刷新列表，挑一个点「设为新会话默认」。

![供应商配置](images/web-profile-provider.png)

### 第 4 步：建一个项目

项目 = 本机上的一个工作区目录。点侧栏「新建项目」，两种来源：

- **指定目录**：选一个已存在的目录，或新建一个目录；
- **指定 git 仓库**：填 HTTPS 仓库地址，克隆到根目录下的子目录（凭据在「Git 凭据」里按域名保存）。

首次访问目录会要求授权，授权后该目录下的读写才免确认。

![新建项目](images/web-new-project.png)

### 第 5 步：开始第一次对话

在项目里点「+」新建会话，输入一句话，Enter 发送，Shift+Enter 换行。

```text
帮我读一下 src 目录，说明这个项目是做什么的，并列出三个最值得先改的问题。
```

预期结果：模型先思考、再调工具（读目录、读文件），回答里给出结论与文件位置；展开「思考 N 次 · 工具 M 次」能看到它到底动了哪些工具、带了什么参数。

![第一次对话](images/web-chat.png)

---

## 四个项目的重点与特点

### LubanAgentWebHost —— 本地 Agent 服务（网页工作台）

**一句话**：把运行时、工具、会话、Git、知识库、插件与桌宠全部暴露成本地接口，同时托管一整套网页工作台。

亮点：

- **零前端构建**：宿主直接托管 `wwwroot` 里的构建产物，装完就能用，不需要 Node.js；
- **SAEA.MVC 自宿主**：IOCP 完成端口、不依赖 ASP.NET Core / Kestrel，Windows 单个 exe 起服务；
- **入口即登录**：启动打印带短码的入口与二维码，手机同局域网扫码即用；
- **对话与文件同屏**：右侧「项目文件管理器」有文件树、待办、Git 管理（暂存/提交/拉取/推送）与词元用量；
- **多用户**：管理员可邀请成员、分配角色、查看用量、维护工作区根目录白名单；
- **数据全在本机**：数据库、证书、插件、附件都在 `~/.luban-agent`，卸载不删。

适合：想要「打开就能用」的完整工作台；要把 AI 能力接进现有系统时，它同时是参考实现。

→ [完整界面手册（28 张截图 + 逐步操作）](LubanAgentWebHost/README.md)

### LubanAgentCodex —— 桌面外壳

**一句话**：一个薄壳，把网页工作台装进原生窗口。

亮点：

- **启动即接管**：已有宿主实例直接连上，没有才拉起子进程，不重复占端口；
- **界面只有一份**：登录、会话、设置、插件全在网页里，桌面端不维护第二套 UI；
- **外链不越界**：同源导航留在窗口内，外部链接交给系统浏览器；
- **失败有话说**：加载失败弹出带原因与「重试」的小窗，标题栏直接写原因。

适合：不想开浏览器标签、想要独立窗口与任务栏图标的人。

→ [桌面外壳说明 + 界面导览](LubanAgentCodex/README.md)

### LubanAgentCli —— 命令行 TUI

**一句话**：全屏终端里的 Agent，SSH 上去就能干活。

亮点：

- **一条命令安装**：`dotnet tool install -g LuBan.Agent.CLI`，之后任意目录 `luban-agent-cli`；
- **键位为效率设计**：`Shift+Tab` 循环权限模式、`Tab` 切对话/任务视图、`Ctrl+O` 加附件、`Esc` 取消当前任务；
- **斜杠命令齐全**：`/provider`、`/model`、`/skill`、`/work`、`/llmwiki`、`/mcp`、`/stats` 一应俱全，支持 `-l`、`-a`、`-d` 等简写；
- **附件三种进法**：`@路径` 引用、`Ctrl+O` 多选、把文件拖进终端。

适合：服务器、容器内排障、喜欢键盘流的人。

→ [CLI 操作手册（键位、命令、场景）](LubanAgentCli/README.md)

### LubanAgentCore —— 核心运行时

**一句话**：Agent 的心脏，三种客户端都跑在它上面。

包含：Agent 运行时、14 组工具系统、技能系统、会话存储、LLM Wiki 检索、工作区管理、连接器（含云效）、插件宿主、传输协议（DTO / 路由 / SSE 帧）、客户端 SDK（HTTP 实现 + 子进程启动器）。

适合：二次开发、嵌入自己的产品、写测试。

### LubanAgent.Plugin.YunXiao —— 云效 DevOps 插件

**一句话**：把云效的 DevOps 工作台搬进网页工作台左侧栏。

包含连接设置、项目列表、项目初始化、PRD 拆分、迭代看板与任务工作区。装上即出现在左侧栏，与对话共享同一个宿主。

---

## 典型任务 SOP

### 场景一：接手一个陌生仓库

1. 新建项目指向仓库目录（或填 git 地址克隆）；
2. 新建会话，先问「这个项目是做什么的？入口在哪？」；
3. 让它生成或更新 `AGENTS.md`：个人中心 → 工作区 → 初始化 `AGENTS.md`，填业务场景与能力清单；
4. 之后每个新会话都会带着这份项目说明起步，省掉重复解释。

### 场景二：提 PR 前自查

1. 在项目里改完文件，右侧打开「项目管理器 → git 管理」看未暂存改动；
2. 新建会话：「看一遍当前 diff，指出会阻塞合并的问题，按文件给行号」；
3. 修完让它在「git 管理」里填提交信息、勾选文件、提交；
4. 需要推送时再点「推送」——推主干这类操作会被规则拦住，先确认。

### 场景三：把团队资料变成知识库

1. 左侧「知识库」→ 新建，指向资料目录；
2. 授权目录后点「索引」，等「已索引文件 / 已索引切块」出数字；
3. 点「与知识库对话」，提问时会自动检索切块并在回答里保留来源；
4. 资料更新后再点一次「重建」，只处理变化的文件。

### 场景四：固化一个常用角色

1. 左侧「智能体」→ 新建，写清角色、做法、输出格式与边界；
2. 勾选要用的技能（如「代码审查」「Git 提交」）；
3. 需要团队共用时点「发布为共享」，其他人会在自己的列表里看到并直接开聊；
4. 对话页输入 `#` 可直接挑一个智能体开新会话。

---

## 能力地图

### 14 组内置工具

| 工具组 | 能做什么 |
|---|---|
| 浏览器 | 导航、点击、输入、截图、取内容（Playwright） |
| 文件系统 | 读写、编辑（单处/多处/全部替换）、列目录、搜索、复制、移动、删除 |
| Git | 状态、差异、日志、分支、暂存、提交、合并、变基、推送等 26 个细粒度工具 |
| 脚本执行 | Shell / Lua / Python；长驻进程可后台启动并读日志 |
| Web | 发 HTTP 请求取网页内容 |
| 语义检索 | 索引本地代码与文档，按语义找片段 |
| 上下文压缩 | 主动压缩历史，释放词元预算 |
| 本地记忆 | 长期记忆的写入、查询与管理 |
| MCP 外部工具 | 接入外部 MCP 服务器，把它的工具并进工具集 |
| 编排 | 复合任务拆成 DAG，调度子智能体并行/串行执行 |
| Wiki 知识库 | 读写页面、向量搜索、健康检查（需显式启用） |
| 大日志分析 | 大文件聚合概览、正则检索、按行切片，恒定内存 |
| 用户交互 | 弹 1～4 道选择题并等待作答 |
| 视觉伴侣 | 展示界面草图、架构图与方案对比（CLI 需本机 Node.js） |

### 权限与安全

| 模式 | 工作区内 | 工作区外 / 敏感操作 |
|---|---|---|
| Default | 免确认 | 逐次确认 |
| Plan | 只读、只出计划 | 不落盘 |
| AcceptEdits | 编辑免确认 | 危险操作仍确认 |
| BypassPermissions | 全部放行 | 只在隔离环境用 |

授权分三档：**本次** / **本轮** / **本会话**。删除类操作不提供永久放行。

---

## 配置与数据放在哪

```text
~/.luban-agent/
├── luban-ai-agent.db            # 会话、消息、用户、供应商、Agent、规则、技能
├── webhost.json                 # 宿主发现文件：端口、令牌、进程号
├── webhost-cert.pfx             # 自签 HTTPS 证书（CN=LuBanAgent Local）
├── users/<userId>/config.json   # 用户级偏好
├── models/                      # 检索模型（bge-small-zh-v1.5）
├── webhost/plugins/             # Web 端插件
└── playwright-driver/           # 浏览器驱动

<工作区>/.luban-agent/           # 每个项目自己的配置
├── rules/                       # 规则
├── skills/                      # 工作区技能
├── mcps/                        # MCP 配置
├── temp/                        # 临时文件与附件
└── llmwiki-config.json          # 知识库配置
```

关键配置项（`LubanAgentWebHost/appsettings.json`）：

| 项 | 默认 | 说明 |
|---|---|---|
| `LubanAgentWeb:Port` | `18080` | 监听端口，同一端口只能有一个实例 |
| `LubanAgentWeb:AdminPassword` | 空 | 指定内置管理员初始密码（至少 8 位），留空则首启随机生成并打印 |
| `LubanAgentWeb:TimeoutSeconds` | — | 同步接口等待上限，索引这类长耗时动作受它约束 |

常用启动参数：`--url`（补印入口）、`--stop`（停实例）、`--reset-password <用户名>`（离线改密）、`--http`（走明文）、`--port`（换端口）、`--web-plugins-dir`（换插件目录）、`--version`、`--status`。

---

## 从源码开发

```bash
dotnet build LubanAgent.slnx                      # 构建全部
dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj   # 跑测试

# 网页前端（改了前端才需要）
cd LubanAgentWebHost/web
npm install
npm run dev      # 开发模式，热更新
npm run build    # 产出到 wwwroot
```

技术栈：.NET 10 / LuBan.AIAgent / Microsoft.Extensions.AI / Terminal.Gui 2.6 / Avalonia 12.2 / SAEA.MVC / SolidJS + TypeScript + Vite / SqlSugar + SQLite / ONNX Runtime / Playwright。

---

## 常见问题

| 现象 | 原因与处理 |
|---|---|
| 启动后打不开页面 | 先看终端是否打印了入口；没打印就用 `--url` 取；仍不行看 `--status` |
| 登录后直接跳到「供应商」 | 这是正常的引导：没配模型时对话发不出去，配完再回会话 |
| 提示证书不受信任 | 自签证书只装进当前用户受信任根；手机首次访问需手动信任，或用 `--http` |
| 忘记管理员密码 | `--stop` 后 `--reset-password yswenli`，新密码只打印一次 |
| 端口被占用 | 同一端口只能跑一个实例：先 `--stop`，或换 `--port` |
| 索引一直是 0 | 目录没授权，或候选文件不在授权范围内；先授权再点「重建」 |
| 想让别人用 | 个人中心 → 邀请码，生成一次性邀请码；管理员可在用户列表里管角色 |
| 卸载后数据还在 | 设计如此：`~/.luban-agent` 不会被安装包删除，要清就手动删 |

---

## 相关项目

- [LuBan.Framework](https://github.com/yswenli/luban-framework) — 框架核心
- [LuBan.AIAgent](https://www.nuget.org/packages/LuBan.AIAgent/) — AI Agent 运行时
- [LuBan.DI](https://www.nuget.org/packages/LuBan.DI/) — 依赖注入容器
- [LuBan.AIFlow](https://www.nuget.org/packages/LuBan.AIFlow/) — AI 工作流引擎
- [LuBan.Web.Core](https://www.nuget.org/packages/LuBan.Web.Core/) — Web 核心组件

## 许可证

MIT License

## 作者

**yswenli** · [GitHub @yswenli](https://github.com/yswenli) · yswenli@outlook.com

如果这个项目对你有帮助，点个 Star 就是最好的支持。
