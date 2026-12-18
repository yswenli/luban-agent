# LuBan Agent Codex

**Avalonia 桌面外壳：用内嵌浏览器打开本地 Agent 服务的网页工作台**

*界面只有一份（`LubanAgentWebHost` 托管的网页），桌面端不再维护第二套 UI*

[![NuGet](https://img.shields.io/nuget/v/LuBan.AIAgent.svg)](https://www.nuget.org/packages/LuBan.AIAgent/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](../LICENSE)
[![.NET](https://img.shields.io/badge/.NET-10.0-purple.svg)](https://dotnet.microsoft.com/)
[![Avalonia](https://img.shields.io/badge/Avalonia-12.2.0-blue.svg)](https://avaloniaui.net/)

[English](README.en.md) | 中文

---

## 🌟 这个工程是什么

`LubanAgentCodex` 现在是一个**薄壳**：启动时连接（必要时拉起）本地服务 `LubanAgentWebHost`，再把服务托管的网页工作台装进一个原生窗口里显示。

它只做三件事：

1. **启动编排**：闪屏 → 连接本地服务（已有实例直接接管，没有才拉起子进程）→ 打开窗口；
2. **承载网页**：用内嵌浏览器显示 `BaseAddress` 指向的页面，同源导航留在窗口内；
3. **隔离外链**：非本服务的地址交给系统默认浏览器，避免把外部站点塞进没有地址栏的窗口。

登录、会话、工作区、知识库、设置、插件、主题与多语言全部由网页端提供，桌面外壳不参与业务，也不再保存界面状态。

> 想了解界面里有什么、怎么用，请看根目录 [README](../README.md) 的「跟着界面走」一节；本文只讲桌面外壳本身。

---

## 📋 运行要求

| 平台 | 浏览器内核 | 说明 |
|------|-----------|------|
| Windows 10/11 | **WebView2 Runtime** | Win11 与打过补丁的 Win10 通常自带；缺失时窗口会提示「未找到 WebView2 运行时」，装一次 [Evergreen Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) 即可 |
| macOS | 系统 WKWebView | 随系统提供，无需额外安装 |
| Linux | **WebKitGTK 4.1** 或 **WPE WebKit** | 发行版包名形如 `libwebkit2gtk-4.1-0` / `libwpewebkit-2.0-*`，未安装时浏览器控件创建失败 |

内嵌浏览器内核**不随程序打包**（`Avalonia.Controls.WebView` 只做适配层），因此发布产物里没有浏览器。

另需 .NET 10 运行时（自包含发布则不需要）。

---

## 🚀 快速开始

```bash
# 从仓库根目录运行（会一并编译 LubanAgentCore 与外壳）
dotnet run --project LubanAgentCodex/LubanAgentCodex.csproj
```

启动流程：

```
闪屏「正在连接本地 Agent 服务…」
  → 读到 ~/.luban-agent/webhost.json 并 /system/health 探活成功：直接接管
  → 否则定位 LubanAgentWebHost 并拉起子进程（等待其写出发现文件）
闪屏「正在打开界面…」
  → 内嵌浏览器加载 https://127.0.0.1:18080/（未登录时显示登录页）
  → 首次导航成功即关闭闪屏
```

宿主可执行文件的定位顺序：`AgentClientOptions.ServerPath` → 环境变量 `LUBAN_AGENT_WEBHOST` → 外壳输出目录 → 自输出目录向上逐级查找 `LubanAgentWebHost/bin/**`。都找不到时弹出「启动失败」窗口，窗口里带异常原因。

### 首次登录

页面用内置管理员 `yswenli` 登录。初始密码由宿主在**首次创建账号时随机生成并在终端打印一次**——外壳会重定向子进程输出，所以看不到这段文字。三种拿法：

```bash
# 1) 先在终端手工启动一次宿主，抄下打印的初始密码（之后可关掉，外壳会接管同一实例）
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj

# 2) 预先在 LubanAgentWebHost/appsettings.json 里指定（至少 8 位），再启动外壳
#    "LubanAgentWeb": { "AdminPassword": "<你的密码>" }

# 3) 已经忘记：先停宿主，再离线重置（新密码只打印一次）
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj -- --stop
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj -- --reset-password yswenli
```

登录成功后建议在「设置 → 账号」改密；新成员由管理员在「设置 → 邀请码」生成邀请码后注册。

> 凭据不要写进代码、提交或截图；`AdminPassword` 属于本机 `appsettings.json` 的本地配置，仓库里保持为空。

---

## 🔌 与本地服务的关系

- **宿主常驻**：外壳退出**不会**结束宿主，网页里正在跑的回合也不受影响；需要停止时执行 `LubanAgentWebHost --stop`。同一端口只能有一个实例，第二个进程会因端口占用失败。
- **端口与令牌**：端口取宿主配置 `LubanAgentWeb:Port`（默认 18080），宿主令牌每次启动随机生成并写入 `~/.luban-agent/webhost.json`；外壳只读该文件，不自造令牌。
- **TLS**：Windows 上宿主默认用自签证书（CN=LuBanAgent Local，落盘 `~/.luban-agent/webhost-cert.pfx` 并装入当前用户受信任根），内嵌浏览器可直接打开 `https://127.0.0.1:18080`。
- **非 Windows 走明文**：macOS/Linux 上宿主自签证书进不了系统信任链，内嵌浏览器只会显示证书错误，因此外壳在非 Windows 平台拉起宿主时追加 `--http`（`AgentClientOptions.UseHttp`）。注意 `--http` 只关掉 TLS，**监听地址仍是 `0.0.0.0`（全部网卡）**：同网段任何人都能以明文访问登录页、令牌与对话内容，只能在可信网络使用；需要更严边界时给宿主前置反向代理，或用防火墙限定来源。若接管的是已在运行的 HTTPS 实例，页面可能因证书不受信任而打不开，此时请先 `--stop` 再用外壳启动。
- **插件目录**：网页端自装的插件走宿主自己的 Web 插件目录（`--web-plugins-dir`，缺省 `~/.luban-agent/webhost/plugins`）。

---

## 🪟 窗口行为

- 默认 1280×820，最小 720×480；开窗后按当前显示器工作区收缩（高缩放的小屏不会超出屏幕）。
- 加载失败（首次导航失败、后续导航失败、渲染进程退出）时弹出「界面未能加载」小窗，写明原因并提供「重试」；重试会重新导航到入口地址，成功后小窗自动关闭。
- 标题栏同时写明原因，如「界面未加载：未找到 WebView2 运行时（…）」。
- 外链（`NewWindowRequested` 且非同源）交给系统默认浏览器打开；同源地址在当前窗口内跳转。
- 浏览器数据（缓存、Cookie、localStorage）落在 `~/.luban-agent/webview/`，删掉它等于清空网页端本地状态（登录 Cookie 会失效，需重新登录）；数据库与配置不受影响。
- 附加调试器运行时自动开启 DevTools（`WebViewEnvironmentRequested.EnableDevTools = Debugger.IsAttached`）。

---

## 🧱 工程结构

```
LubanAgentCodex/
├── Program.cs                  # 入口（[STAThread] 是 WebView2 必需）
├── app.manifest                # supportedOS + PerMonitorV2（缺 supportedOS 时子窗口创建失败）
├── App.axaml(.cs)              # 启动编排：闪屏 → 连接服务 → 开窗 → 失败兜底
├── GlobalUsings.cs             # 全局 using
├── Assets/splash.png           # 闪屏图
├── Services/
│   └── WebUiNavigation.cs      # 同源判定 + 外链交系统浏览器（含单测）
└── Views/
    ├── MainWindow.axaml(.cs)   # 主窗口：内嵌浏览器 + 工作区尺寸收敛
    ├── NavigationFailureWindow.cs # 加载失败重试提示（纯代码）
    ├── SplashWindow.axaml(.cs) # 启动闪屏
    └── StartupErrorWindow.cs   # 启动失败窗口（带异常详情）
```

依赖：`Avalonia` / `Avalonia.Desktop` / `Avalonia.Themes.Fluent` / `Avalonia.Fonts.Inter` 12.2.0，`Avalonia.Controls.WebView` 12.1.2，以及 `LubanAgentCore`（客户端 SDK 在 `Client/`）。

---

## 🐞 常见问题

| 现象 | 原因与处理 |
|------|-----------|
| 窗口纯白、标题写「未找到 WebView2 运行时」 | 未装 WebView2 Runtime：装 Evergreen Runtime 后点提示窗里的「重试」 |
| 窗口纯白但标题正常 | 页面还在加载或宿主未就绪：等待几秒；仍不行就重启程序，并用 `LubanAgentWebHost --url` 确认服务在跑 |
| 标题写「界面未加载：无法打开 …」 | 本地服务没起来、端口被占用或证书不受信任：先用 `LubanAgentWebHost --url` 看服务状态；Linux 还要确认 WebKitGTK 4.1 / WPE 已安装 |
| 弹「启动失败」窗口 | 服务连不上或拉不起来：窗口里有异常原因；终端执行 `LubanAgentWebHost` 看它自己的报错 |
| 页面提示证书不受信任 | 接管的是 HTTPS 实例但证书未进信任链：`--stop` 后由外壳重新拉起（非 Windows 会自动 `--http`） |
| 关窗后后台还有 `LubanAgentWebHost` | 这是设计：宿主常驻，用 `LubanAgentWebHost --stop` 停止 |
| 端口被占用 | 换端口：先 `--stop`，再用 `LubanAgentWebHost --port <端口>` 启动，外壳会接管新实例 |

---

## 📦 发布

```powershell
# Windows x64
dotnet publish LubanAgentCodex/LubanAgentCodex.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true

# Linux x64
dotnet publish LubanAgentCodex/LubanAgentCodex.csproj -c Release -r linux-x64 --self-contained true -p:PublishSingleFile=true

# macOS Apple Silicon
dotnet publish LubanAgentCodex/LubanAgentCodex.csproj -c Release -r osx-arm64 --self-contained true -p:PublishSingleFile=true
```

发布注意：

- 产物**不含浏览器内核**，目标机需满足上表要求（Windows 装 WebView2 Runtime；Linux 装 WebKitGTK 4.1 / WPE）。
- 产物也**不含** `LubanAgentWebHost`：桌面外壳靠「向上逐级查找 `LubanAgentWebHost/bin/**`」在仓库布局下工作；独立分发时把 `LubanAgentWebHost` 发布产物放到外壳同目录，或用环境变量 `LUBAN_AGENT_WEBHOST` 指向它。
- 暂不支持 NativeAOT（Avalonia 依赖反射）。

---

## 🤝 相关项目

- **[LuBan.Framework](https://github.com/yswenli/luban-framework)** - LuBan 框架核心
- **[LubanAgentWebHost](../LubanAgentWebHost/)** - 本地 Agent 服务与网页工作台
- **[LubanAgentCli](../LubanAgentCli/README.md)** - 命令行版本
- **[LubanAgentCore](../LubanAgentCore/)** - 核心运行时与客户端 SDK

---

## 📄 许可证

MIT License

---

## 👤 作者

**yswenli**
- 📧 Email: yswenli@outlook.com
- 🐙 GitHub: [@yswenli](https://github.com/yswenli)

---

**⭐ 如果这个项目对你有帮助，请给它一个 Star！⭐**

Made with ❤️ by yswenli