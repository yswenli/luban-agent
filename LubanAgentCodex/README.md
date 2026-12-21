# LubanAgentCodex

**桌面外壳：把网页工作台装进一个原生窗口，双击就能用。**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](../LICENSE)
[![.NET](https://img.shields.io/badge/.NET-10.0-purple.svg)](https://dotnet.microsoft.com/)
[![Avalonia](https://img.shields.io/badge/Avalonia-12.2-blue.svg)](https://avaloniaui.net/)

[English](README.en.md) | 中文

---

## 它是什么（以及不是什么）

`LubanAgentCodex` 是一个**薄壳**：启动时连上（必要时拉起）本地服务 `LubanAgentWebHost`，再用内嵌浏览器把服务托管的网页工作台显示出来。

```text
双击 Codex
   ├─ 读到 ~/.luban-agent/webhost.json 且 /system/health 探活成功 → 直接接管已有实例
   └─ 没有实例 → 定位 LubanAgentWebHost 并拉起 → 等它写出发现文件
        ↓
   内嵌浏览器打开 https://127.0.0.1:18080/
        ↓
   登录 → 对话、项目、文件、Git、知识库、插件、桌宠（全部在网页里）
```

它只做三件事：**启动编排**、**承载网页**、**隔离外链**。登录、会话、工作区、知识库、设置、插件、主题与多语言全部由网页端提供——桌面端不维护第二套 UI，也不保存界面状态。

> 界面里的每个按钮怎么用，和 [LubanAgentWebHost](../LubanAgentWebHost/README.md) 完全一致（同一份页面、同一份数据）。本文讲壳的行为，并抄一份界面导览方便就地查阅。

---

## 运行要求

| 平台 | 浏览器内核 | 说明 |
|---|---|---|
| Windows 10/11 | **WebView2 Runtime** | Win11 与打过补丁的 Win10 通常自带；缺失时窗口标题会写「未找到 WebView2 运行时」 |
| macOS | 系统 WKWebView | 随系统提供 |
| Linux | **WebKitGTK 4.1** 或 **WPE WebKit** | 包名形如 `libwebkit2gtk-4.1-0` / `libwpewebkit-2.0-*` |

内嵌浏览器内核不随程序打包（`Avalonia.Controls.WebView` 只是适配层）。另需 .NET 10 运行时（自包含发布则不需要）。

---

## 快速开始

```bash
# 从仓库根目录运行（会一并编译 Core 与外壳）
dotnet run --project LubanAgentCodex/LubanAgentCodex.csproj
```

启动时先出闪屏「正在连接本地 Agent 服务…」，随后「正在打开界面…」，首次导航成功即关闭闪屏。

宿主可执行文件的查找顺序：`AgentClientOptions.ServerPath` → 环境变量 `LUBAN_AGENT_WEBHOST` → 外壳输出目录 → 从输出目录向上逐级找 `LubanAgentWebHost/bin/**`。都找不到时弹「启动失败」窗，里面写异常原因。

### 首次登录：密码从哪来

页面用内置管理员 `yswenli` 登录，初始密码由宿主首次创建账号时随机生成、**只在终端打印一次**；外壳重定向了子进程输出，所以看不到。三种拿法：

```bash
# 1) 先在终端手工启动一次宿主，抄下初始密码（之后关掉，外壳会接管同一实例）
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj

# 2) 预先在 LubanAgentWebHost/appsettings.json 指定（至少 8 位）
#    "LubanAgentWeb": { "AdminPassword": "<你的密码>" }

# 3) 已经忘了：先停宿主，再离线重置（新密码只打印一次）
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj -- --stop
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj -- --reset-password yswenli
```

登录后建议在「个人中心 → 账号」改密；新成员由管理员在「邀请码」页生成邀请码后注册。

> 凭据别写进代码、提交或截图。`AdminPassword` 属于本机 `appsettings.json` 的本地配置，仓库里保持为空。

---

## 界面导览（与网页工作台同一套）

### 登录与首页

![登录页](../images/web-login.png)

登录后落在「全部会话」：跨项目汇总，按最近更新排序；左侧是项目树，右下角是桌宠。

![首页](../images/web-home.png)

### 建项目 → 开对话

点侧栏「新建项目」，来源二选一：指定本机目录，或填 HTTPS git 地址克隆。

![新建项目](../images/web-new-project.png)

项目里点「+」新建会话，`Enter` 发送、`Shift+Enter` 换行；输入区四个开关（附件、模型、权限模式、思考强度/上下文）只对当前会话生效。

![对话](../images/web-chat.png)

回答里的「思考 N 次 · 工具 M 次」可以展开，看清它究竟调了哪些工具、带了什么参数。

### 边聊边改：文件、Git、词元

对话页右上角打开「项目文件管理器」，右侧出现四个页签：**文件 / 待办 / git 管理 / 词元用量**。

![文件管理器](../images/web-workspace.png)

点文件直接预览或编辑；改动会出现在 git 页签，勾选、填提交信息、提交即可。

![Git 管理](../images/web-git.png)

### 智能体、知识库、插件

把常用角色固化成智能体（角色 + 做法 + 输出格式 + 技能），一键「发布为共享」给同事。

![智能体](../images/web-agents.png)

知识库指向资料目录，索引后「与知识库对话」自动检索切块并保留来源。

![知识库](../images/web-wiki.png)

插件用 zip 安装，装完自动启用；内置的云效 DevOps 工作台会出现在左侧栏。

![插件](../images/web-plugins.png)

### 设置：先配模型，再谈其他

登录后被带到「个人中心 → 供应商」，是因为没配模型时对话发不出去。

![供应商](../images/web-profile-provider.png)

配完供应商到「模型」页刷新并「设为新会话默认」。其余页签（账号、规则、技能、Git 凭据、连接器、桌宠、运行环境、数据与用量、邀请码、工作区根目录）与网页端一一对应。

![模型](../images/web-profile-model.png)

> 更细的逐步操作（含桌宠、邀请码、数据清理等 15 个页签）见 [LubanAgentWebHost/README.md](../LubanAgentWebHost/README.md)。

---

## 与本地服务的关系

- **宿主常驻**：关窗**不会**结束宿主，网页里正在跑的回合也不受影响；要停止执行 `LubanAgentWebHost --stop`。同一端口只能有一个实例。
- **端口与令牌**：端口取 `LubanAgentWeb:Port`（默认 18080）；宿主令牌每次启动随机生成并写入 `~/.luban-agent/webhost.json`，外壳只读，不自造。
- **TLS**：Windows 上宿主默认自签证书（CN=LuBanAgent Local，落 `~/.luban-agent/webhost-cert.pfx` 并装入当前用户受信任根）；macOS/Linux 上自签证书进不了系统信任链，外壳拉起宿主时会自动追加 `--http`。
- **`--http` 的边界**：只关 TLS，监听地址仍是 `0.0.0.0`，同网段可明文访问。只在可信网络使用。
- **插件目录**：网页端插件走宿主自己的 Web 插件目录（`--web-plugins-dir`，默认 `~/.luban-agent/webhost/plugins`），与桌面端隔离。

---

## 窗口行为

- 默认 1280×820，最小 720×480，开窗后按当前显示器工作区收缩（高缩放小屏不越界）。
- 加载失败（首次导航失败、后续导航失败、渲染进程退出）弹「界面未能加载」小窗，写明原因并给「重试」；重试成功后小窗自动关闭。
- 标题栏直接写原因，如「界面未加载：未找到 WebView2 运行时（…）」。
- 外链交给系统默认浏览器；同源地址留在窗口内跳转。
- 浏览器数据（缓存、Cookie、localStorage）在 `~/.luban-agent/webview/`，删掉等于清空网页端本地状态（要重新登录），数据库与配置不受影响。
- 附加调试器运行时自动开 DevTools。

---

## 排错

| 现象 | 处理 |
|---|---|
| 纯白窗口，标题写「未找到 WebView2 运行时」 | 装 Evergreen Runtime，然后点提示窗「重试」 |
| 纯白但标题正常 | 页面还在加载或宿主没就绪：等几秒；不行就 `LubanAgentWebHost --url` 确认服务 |
| 标题写「界面未加载：无法打开 …」 | 服务没起来、端口占用或证书不受信：先 `--url` 看状态；Linux 确认 WebKitGTK/WPE 已装 |
| 弹「启动失败」窗 | 连不上也拉不起：窗里有异常原因；终端直接跑宿主看报错 |
| 页面提示证书不受信任 | 接管的是 HTTPS 实例但证书没进信任链：`--stop` 后由外壳重新拉起 |
| 关窗后后台还有 `LubanAgentWebHost` | 设计如此：宿主常驻，用 `--stop` 停止 |

---

## 工程结构

```text
LubanAgentCodex/
├── Program.cs                    # 入口（[STAThread] 是 WebView2 必需）
├── app.manifest                  # supportedOS + PerMonitorV2
├── App.axaml(.cs)                # 启动编排：闪屏 → 连接 → 开窗 → 失败兜底
├── Assets/splash.png
├── Services/WebUiNavigation.cs   # 同源判定 + 外链交系统浏览器
└── Views/
    ├── MainWindow.axaml(.cs)     # 内嵌浏览器 + 工作区尺寸收敛
    ├── NavigationFailureWindow.cs
    ├── SplashWindow.axaml(.cs)
    └── StartupErrorWindow.cs
```

依赖：Avalonia / Avalonia.Desktop / Avalonia.Themes.Fluent 12.2，`Avalonia.Controls.WebView`，以及 `LubanAgentCore`。

---

## 相关

- 网页工作台（权威界面手册）：[LubanAgentWebHost](../LubanAgentWebHost/README.md)
- 命令行 TUI：[LubanAgentCli](../LubanAgentCli/)
- 仓库总览：[根 README](../README.md)

## 许可证

MIT License · 作者 [@yswenli](https://github.com/yswenli)
