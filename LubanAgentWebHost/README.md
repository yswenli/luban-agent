# LubanAgentWebHost

**本地 Agent 服务 + 网页工作台：一条命令起服务，浏览器里完成对话、读写文件、管 Git、查知识库。**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](../LICENSE)
[![.NET](https://img.shields.io/badge/.NET-10.0-purple.svg)](https://dotnet.microsoft.com/)
[![Version](https://img.shields.io/badge/version-3.26.12.251-green.svg)](https://github.com/yswenli/luban-agent/releases)

[English](README.en.md) | 中文

> 桌面外壳 [LubanAgentCodex](../LubanAgentCodex/) 显示的就是这里的同一套页面；想用终端，见 [LubanAgentCli](../LubanAgentCli/)。

---

## 它解决什么问题

- 你有一堆本地仓库，想让 AI **真的去读、真的去改**，而不是隔着聊天框猜；
- 你不想为了用 AI 把代码传到别人的服务器；
- 你需要一个能装下「项目 + 会话 + 团队角色 + 团队资料」的固定工作台。

它把运行时、工具、会话、Git、知识库、插件与桌宠全部暴露成本地接口，同时托管整套网页——**装完就能用，不需要 Node.js，不需要另起前端**。

数据只有一份，都在 `~/.luban-agent`：CLI 里聊到一半，打开网页能接着看。

---

## 5 分钟启动

### 方式 A：安装包（推荐）

到 [Releases](https://github.com/yswenli/luban-agent/releases) 下载对应平台的包。三平台都是自包含 .NET 10，包内自带 52 MB 检索模型，首次启动不联网。

| 平台 | 包 | 安装 |
|---|---|---|
| Windows 10/11 x64 | `LubanAgentWebHost-<版本>-win-x64.msi` | 双击，perUser 装到 `%LOCALAPPDATA%\Programs\LubanAgent`，开始菜单出现「Luban Agent WebHost」 |
| Ubuntu 22.04+ / Debian 12+ | `luban-agent-webhost_<版本>_amd64.deb` | `sudo apt install ./luban-agent-webhost_<版本>_amd64.deb`，注册为 systemd 服务 |
| macOS 12+（Apple Silicon） | `LubanAgentWebHost-<版本>-osx-arm64.tar.gz` | 解包后 `sudo ./install.sh`（`PREFIX=~/.local ./install.sh` 免 sudo） |

### 方式 B：源码运行

```bash
dotnet build LubanAgent.slnx
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj
```

### 方式 C：Docker（Linux 容器）

```bash
cd LubanAgentWebHost/Docker
cp .env.example .env          # 端口、管理员密码、宿主机项目目录
pwsh -File ./build-image.ps1  # 发布产物 + 打镜像
docker compose up -d
docker compose logs -f        # 首启会打印内置管理员初始密码
```

细节见 [Docker/README.md](Docker/README.md)。

### 启动后你会看到

```text
[LubanAgent] 浏览器入口: https://192.168.1.20:18080/e/YptupO7xXg
[LubanAgent] 其他入口: https://127.0.0.1:18080/e/YptupO7xXg
[LubanAgent] 内置管理员: yswenli  初始密码: ********（只打印这一次）
[QR] 手机同局域网扫码即可打开
```

打开入口即可登录（短码只在本次进程内有效）。手机扫码也能用，首次会提示证书不受信任——自签证书只装在本机当前用户下。

![登录页](../images/web-login.png)

> 没抄下密码：先 `--stop`，再 `--reset-password yswenli`；想固定初始密码：`appsettings.json` 里 `LubanAgentWeb:AdminPassword`（至少 8 位）。

---

## 界面骨架：一次认清

![首页](../images/web-home.png)

| 区域 | 内容 | 怎么用 |
|---|---|---|
| 顶栏左 | 首页图标、已打开会话的标签 | 标签常驻：切到别的页再回来，回合不中断；`×` 只关标签，不停回合 |
| 顶栏右 | 账号、语言、主题、帮助、关于 | 「帮助」打开内置手册（随宿主构建同步），「关于」有手机访问二维码与版本信息 |
| 左侧栏 | 项目树（含每个项目的会话）、智能体、知识库、插件、已装插件入口 | 项目可折叠；`⋯` 里有项目操作；左下角固定三个功能入口 |
| 主区 | 首页=全部会话；对话页=消息流 + 输入区；功能页=列表 + 详情 | 大部分页面都是「左列表 / 右详情」，选中即看 |

首页是**跨项目的全部会话**，按最近更新排序，顶部显示「N 个会话 / 合计 X 词元」。项目树展开后可以直接点会话进入。

---

## SOP 01：建一个项目

项目就是本机上的一个工作区目录。点侧栏「新建项目」（文件夹加号图标）。

![侧栏与项目树](../images/web-sidebar-projects.png)

1. **选择来源**：`指定目录`（已存在的目录，或新建子目录）或 `指定 git 仓库`（HTTPS 地址克隆到根目录下子目录）；
2. **名称**：可留空，默认取目录名；
3. **位置与凭据**：目录必须是「工作区根目录」白名单内（管理员在「个人中心 → 工作区根目录」维护）；git 克隆的凭据在「个人中心 → Git 凭据」按域名保存；
4. **确认**：首次访问目录会要求授权，授权后该目录内的读写免确认。

![新建项目](../images/web-new-project.png)

建好后项目出现在左侧栏，后面就跟一个会话数，`⋯` 里可以改名称、授权、打开目录等。

---

## SOP 02：发起一次对话

项目里点「+」新建会话，输入一句话，`Enter` 发送、`Shift+Enter` 换行。

![新会话空态](../images/web-chat-empty.png)

输入区从左到右是四个开关，全部**只对当前会话生效**，不影响别人：

| 控件 | 作用 | 什么时候动它 |
|---|---|---|
| `+` | 加图片和文件 / 命令 | 要它看截图、看日志、看一份没进仓库的文件 |
| 模型 | 切换本会话模型 | 简单任务换快模型，硬任务换强模型 |
| 权限模式 | 默认 / Plan / 接受编辑 / 全部放行 | 先让它出方案选 Plan；批量改文件选「接受编辑」 |
| 思考强度 / 上下文 | 档位越小越早压缩上下文 | 长会话变慢时调小，硬推理调大 |

发送后，回答里的**思考与工具调用会折叠成一行**「思考 N 次 · 工具 M 次」，点开能看到具体工具与参数——这是判断它「有没有真读文件」的最快方式。

![对话与回答](../images/web-chat.png)

试试这句话：

```text
帮我读一下 src 目录，说明这个项目是做什么的，并列出三个最值得先改的问题。
```

---

## SOP 03：边聊边改文件

对话页右上角点「项目文件管理器」（或顶栏右侧面板图标），右侧拉开项目管理器。

![项目文件管理器](../images/web-workspace.png)

四个页签，覆盖「看、记、提、算」：

| 页签 | 能做什么 |
|---|---|
| **文件** | 文件树、筛选、新建文件/目录、显示被忽略目录、刷新；点文件在右侧预览或编辑 |
| **待办** | 本回合与历史回合的待办清单，勾选即完成 |
| **git 管理** | 分支与上游状态、拉取/推送、未暂存/未跟踪分组、diff 预览、暂存、填提交信息并提交 |
| **词元用量** | 本会话累计词元、按回合分布，用于判断哪里最费 |

点开一个文件即可预览，Markdown 渲染、代码高亮都在这里完成；编辑后保存，改动会出现在 git 页签里。

![文件预览](../images/web-file-preview.png)

要提交时切到「git 管理」：勾选文件 → 填提交信息 → 提交。推送前先确认分支与上游；`master` 这类主干推送会被规则拦住并要求确认。

![Git 管理](../images/web-git.png)

---

## SOP 04：把常用角色固化成智能体

左侧「智能体」→「新建智能体」。智能体 = 一段固定的角色定义 + 选好的技能 / MCP / 连接器 + 默认项目与模型。

![智能体列表](../images/web-agents.png)

写定义的三个要点：

1. **角色**：它是什么身份、只做什么、不做什么；
2. **做法**：按什么顺序检查、缺信息时先问什么；
3. **输出格式**：结论先行还是先列证据，分级怎么分。

选中的智能体右侧就是详情：定义、能力、默认项目/模型、最近会话，以及使用次数、关联会话、累计与平均词元——用来判断这个角色值不值得留着。

![智能体详情](../images/web-agent-detail.png)

- 想让同事直接用：点「发布为共享」；
- 想基于别人的改：点「复制」；
- 对话页输入 `#` 可以直接挑一个智能体开新会话。

---

## SOP 05：把团队资料变成知识库

左侧「知识库」→「新建知识库」，指向一个资料目录。

![知识库](../images/web-wiki.png)

1. 授权目录后点「索引」：状态条会显示 `N wiki 页面 · N 已索引文件 · N 已索引切块`；
2. 点「与知识库对话」：提问时自动检索若干切块，回答保留来源；
3. 资料改了再点「重建」，只处理变化的文件；「Lint」做健康检查，「清空索引」只清向量、不删文件。

页面卡片可以点开看正文与 frontmatter；「已索引文件」区能逐个看每个文件切了几块，索引不准时先看这里。

![知识库页面](../images/web-wiki-page.png)

想让其他人也能用：详情页点「发布为公共」，公共库对所有人只读。

---

## SOP 06：用插件扩展工作台

左侧「插件」打开插件浮层。安装方式是把 zip 包上传，装完自动启用。

![插件管理](../images/web-plugins.png)

内置示例 `LubanAgent.Plugin.YunXiao`（云效 DevOps 工作台）：装好后左侧栏多一个「云效工作台」，点进去是插件自己的页面，与工作台共用宿主与凭据。

![云效工作台插件](../images/web-plugin-yunxiao.png)

- 插件贡献的**技能**会写进当前工作区文件，桌面端打开同一工作区也看得到；
- 插件贡献的 **MCP** 只在当前 Web 进程内生效；
- Web 端插件目录（默认 `~/.luban-agent/webhost/plugins`）与桌面端隔离，可用 `--web-plugins-dir` 换位置。

---

## 个人中心：15 个页签管全局

顶栏头像进入个人中心。管理员看到三栏（页签导航 / 用户列表 / 配置），普通用户在「账号」等页只看自己。

| 分组 | 页签 | 能做什么 |
|---|---|---|
| 模型接入 | **供应商** | 配内置或自定义 OpenAI 兼容供应商；密钥只回显掩码 |
| | **模型** | 刷新模型列表、设「新会话默认」、增删改自定义模型、维护能力档案（思考档位 / 上下文窗口） |
| 个人 | **账号** | 改显示名、界面语言、密码；注销账号（工作区文件保留） |
| | **词元用量** | 按天看会话与词元走势 |
| 凭据与连接 | **Git 凭据** | 按域名保存 HTTPS 用户名与密码/令牌，克隆与拉取自动取用 |
| | **连接器** | 云效等外部系统的连接参数与凭据，保存后可「测试连接」 |
| 我的能力 | **规则** | 按动作类型与目标通配匹配，放行或拦截，带优先级 |
| | **技能** | 新建/导入技能，按分类分组，编辑触发词与正文 |
| | **MCP 服务** | stdio / http / sse 三种传输的 MCP 服务器 |
| 环境 | **通知** | 任务完成 / 需要你操作 / 对话出错三类提示音，可试听 |
| | **桌宠** | 领养与改名、物种与花色、大小与音量、自动行为与待机时间轴、交互开关 |
| | **运行环境** | 9 项依赖自检（.NET、SQLite、ONNX、嵌入模型、Playwright、Chromium、Python、Git、磁盘），可「修复可修复项」并复制诊断 |
| | **数据与用量** | 会话数/消息数/词元统计；按工作区清空会话；清理工作区缓存与附件 |
| 管理 | **邀请码** | 生成一次性邀请码（1–30 天），查看使用状态，作废未用的码 |
| | **工作区根目录** | 允许新建项目与克隆的本机绝对路径白名单（机器级，所有人共用） |

### 供应商：第一件必须做的事

![供应商配置](../images/web-profile-provider.png)

选内置供应商时标识与基址固定（个别需自填端点）；选「自定义」才能改 BaseUrl。保存后只回显 `sk-...` 掩码，留空表示不修改。

### 模型：决定新会话用什么

![模型列表](../images/web-profile-model.png)

内置模型列表来自供应商预设，自定义模型手动加。每个模型可开「能力」维护思考档位与上下文窗口，对话页的上下文预算档位由它派生。

### 规则：让危险动作停下来

![规则](../images/web-profile-rule.png)

动作类型用工具动作名（如 `Git.Push`），目标用通配（如 `refs/heads/master`），动作选择放行或拦截，优先级数值大的先命中。

### 技能：可复用的提示词模板

![技能](../images/web-profile-skill.png)

技能按分类分组，编辑名称、分类、描述、触发词与正文；对话页输入 `@` 会列出当前可用技能。内置技能（随宿主发布）与内置规则同样出现在列表里，归属显示「内置」、只读不可改删。

### Git 凭据与连接器

![Git 凭据](../images/web-profile-git.png)

![连接器](../images/web-profile-connector.png)

同一用户同一域名只保留一条凭据，重复保存即覆盖。凭据明文存本机数据库，管理员可查看并删除所有用户的凭据。

### 桌宠：会看状态的桌面伙伴

![桌宠设置](../images/web-profile-deskpet.png)

![桌宠](../images/web-pet.png)

宠物会跟随对话状态切换情绪：思考时发呆、完成时欢呼。拖动换位置，拖到屏幕边缘会躲起来；在线宠物列表里可以发起「一起玩」。

### 运行环境自检

![运行环境](../images/web-profile-environment.png)

9 项检查一项项给版本与期望值，缺依赖时直接给修复入口。新机器第一次装完，先来这里看一眼最省事。

### 数据与用量

![数据与用量](../images/web-profile-data.png)

统计口径可选今天 / 近一周 / 近一月 / 全部；「清空会话数据」不会删知识库内容；缓存清理默认不动已被会话引用的附件。

### 邀请成员

![邀请码](../images/web-profile-invites.png)

![工作区根目录](../images/web-profile-roots.png)

邀请码一次性使用、过期自动失效；成员注册后出现在「用户列表」，可按人设角色、重置密码、解锁、删除。

### 账号与用户列表

![账号](../images/web-profile-account.png)

管理员在中间栏点选一个用户，右侧就是他的账号信息与操作：改显示名与密码、分配管理员/普通用户、重置密码（一次性新密码）、解锁、删除。**内置管理员不能改自己的角色**，本人改密走自己的「账号」页。

---

## 快捷键与效率技巧

| 快捷键 | 作用 |
|---|---|
| `Enter` / `Shift+Enter` | 发送 / 换行 |
| `Ctrl+Shift+C` | 截图标注（截一块屏幕直接问） |
| `Ctrl+Shift+F` | 选择图片与文件 |
| `Ctrl+Shift+/` | 命令面板 |
| `↑` / `↓`（输入框内） | 召回发送历史，`Esc` 退出浏览 |
| `@` | 列出可用技能，`↑`/`↓` 选择，`Tab`/`Enter` 插入 |
| `#` | 挑智能体开新会话 |

其他要点：

- 顶栏标签常驻，关标签不等于停回合；回合挂在宿主进程里，重新打开会续接。
- 会话关掉后仍在后台跑，回来能看到进度；等待确认时标签上有提示点。
- 工作区外读写会先弹确认，可选「本次 / 本轮 / 本会话」。

---

## 端口、数据与安全

| 项 | 说明 |
|---|---|
| 端口 | `LubanAgentWeb:Port`，默认 `18080`；同一端口只能跑一个实例 |
| 协议 | Windows/macOS 默认自签 HTTPS（证书落 `~/.luban-agent/webhost-cert.pfx` 并装入当前用户受信任根）；`--http` 走明文 |
| 令牌 | 宿主令牌每次启动随机生成写入 `~/.luban-agent/webhost.json`，客户端只读不自造；浏览器用 JWT Cookie，持续请求自动续期，勾选「保持登录」后 24 小时内免登录 |
| 账号 | 内置管理员 `yswenli`；连续 5 次密码错误锁 30 分钟；新成员靠邀请码注册 |
| 数据 | 库、证书、模型、插件、附件都在 `~/.luban-agent`；卸载不删 |
| 备份 | 停实例后整体备份 `~/.luban-agent` 即可；工作区目录单独备份 |

**风险边界**：`--http` 只关 TLS，监听地址仍是 `0.0.0.0`，同网段可明文访问。只在可信网络使用；需要更严边界时前置反向代理，或用防火墙限定来源。

常用命令：

```bash
LubanAgentWebHost --url                  # 补印当前入口与二维码
LubanAgentWebHost --status               # 看运行状态
LubanAgentWebHost --stop                 # 停止常驻实例
LubanAgentWebHost --reset-password yswenli
LubanAgentWebHost --http --port 18080    # 明文 + 指定端口
LubanAgentWebHost --version
```

---

## 排错

| 现象 | 处理 |
|---|---|
| 浏览器打不开入口 | 终端是否打印了入口；`--status` 看进程；证书没进信任根就换 `--http` |
| 手机扫码打不开 | 手机与电脑需同一局域网；证书警告需手动信任 |
| 登录后空白/一直转圈 | 端口被占用或宿主重启导致短码失效：`--url` 取新入口 |
| 对话发不出去、提示未选模型 | 个人中心 → 供应商配 Key，再到模型页「设为新会话默认」 |
| 索引一直是 0 | 目录未授权，或没有匹配的文件；先授权再「重建」 |
| git 拉取/推送认证失败 | 个人中心 → Git 凭据按域名补凭据；私有仓库需令牌而不是密码 |
| 工作区外文件读不了 | 这是设计：弹窗里选「本次 / 本轮 / 本会话」授权 |
| 安装后启动报 `unable to open database file`（macOS） | 之前用 sudo 启动过，`~/.luban-agent` 属主变了：`sudo chown -R "$(id -un)" ~/.luban-agent` |

---

## 开发这个项目

```bash
# 后端
dotnet build LubanAgentWebHost/LubanAgentWebHost.csproj
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj

# 前端（改了网页才需要）
cd LubanAgentWebHost/web
npm install
npm run dev      # 热更新开发
npm run build    # 产出到 wwwroot

# 测试
dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj
```

目录：

```text
LubanAgentWebHost/
├── Program.cs            # 启动参数、端口、证书、入口打印
├── Controllers/          # 业务接口（会话/工作区/Git/知识库/Agent/插件/桌宠…）
├── Services/             # 接口到运行时的适配层
├── web/                  # SolidJS 前端源码
├── wwwroot/              # 前端构建产物（宿主直接托管）
└── Docker/               # 容器化配置
```

技术栈：SAEA.MVC（IOCP 自宿主，不依赖 ASP.NET Core / Kestrel）、SolidJS + TypeScript + Vite、SqlSugar + SQLite、ONNX Runtime（bge-small-zh-v1.5）、Playwright。

---

## 相关

- 桌面外壳：[LubanAgentCodex](../LubanAgentCodex/)
- 命令行 TUI：[LubanAgentCli](../LubanAgentCli/)
- 容器部署：[Docker/README.md](Docker/README.md)
- 三平台安装包发布手册：[docs/发布手册-WebHost三平台安装包.md](../docs/发布手册-WebHost三平台安装包.md)

## 许可证

MIT License · 作者 [@yswenli](https://github.com/yswenli)
