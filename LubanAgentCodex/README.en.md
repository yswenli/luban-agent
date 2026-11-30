# LuBan Agent Codex

**An Avalonia desktop shell that shows the local Agent service's web workbench in an embedded browser**

*One UI, not two: the interface lives in `LubanAgentWebHost`; the desktop app no longer maintains a second one*

[![NuGet](https://img.shields.io/nuget/v/LuBan.AIAgent.svg)](https://www.nuget.org/packages/LuBan.AIAgent/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](../LICENSE)
[![.NET](https://img.shields.io/badge/.NET-10.0-purple.svg)](https://dotnet.microsoft.com/)
[![Avalonia](https://img.shields.io/badge/Avalonia-12.2.0-blue.svg)](https://avaloniaui.net/)

English | [中文](README.md)

---

## 🌟 What this project is

`LubanAgentCodex` is now a **thin shell**: on startup it connects to (and spawns if needed) the local `LubanAgentWebHost` service, then shows the web workbench that service hosts inside a native window.

It does exactly three things:

1. **Startup orchestration** — splash → connect to the local service (adopt a running instance, spawn a child process only if none exists) → show the window;
2. **Host the page** — load `BaseAddress` in an embedded browser; same-origin navigations stay inside the window;
3. **Contain external links** — anything not served by this instance is handed to the system browser, so external sites never land in a window with no address bar.

Login, sessions, workspaces, knowledge bases, settings, plugins, themes and languages are all provided by the web UI. The shell holds no business logic and keeps no UI state.

> For what the interface offers and how to use it, see "Following the interface" in the [root README](../README.en.md). This document covers the desktop shell only.

---

## 📋 Requirements

| Platform | Browser engine | Notes |
|----------|----------------|-------|
| Windows 10/11 | **WebView2 Runtime** | Usually preinstalled on Windows 11 and patched Windows 10; when missing the window reports "WebView2 runtime not found" — install the [Evergreen Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) once |
| macOS | System WKWebView | Ships with the OS |
| Linux | **WebKitGTK 4.1** or **WPE WebKit** | Distribution packages such as `libwebkit2gtk-4.1-0` / `libwpewebkit-2.0-*`; without them the browser control cannot be created |

The engine is **not bundled** (`Avalonia.Controls.WebView` is an adapter only), so published output contains no browser.

.NET 10 runtime is also required unless you publish self-contained.

---

## 🚀 Quick start

```bash
# Run from the repository root (builds LubanAgentCore and the shell together)
dotnet run --project LubanAgentCodex/LubanAgentCodex.csproj
```

Startup sequence:

```
Splash: "Connecting to the local Agent service…"
  → ~/.luban-agent/webhost.json exists and /system/health answers: adopt that instance
  → otherwise locate LubanAgentWebHost and spawn it (wait for its discovery file)
Splash: "Opening the interface…"
  → embedded browser loads https://127.0.0.1:18080/ (login page when signed out)
  → splash closes as soon as the first navigation succeeds
```

Host executable lookup order: `AgentClientOptions.ServerPath` → `LUBAN_AGENT_WEBHOST` environment variable → the shell's output directory → walking up from the output directory looking for `LubanAgentWebHost/bin/**`. When none is found, a startup-error window shows the reason.

### First login

Sign in as the built-in administrator `yswenli`. The initial password is generated **once, when the account is first created**, and printed in the host's terminal — the shell redirects the child process output, so you will not see it. Three ways to get in:

```bash
# 1) Start the host manually once, copy the printed password, then close it (the shell adopts the same instance)
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj

# 2) Pre-set it in LubanAgentWebHost/appsettings.json (at least 8 chars), then start the shell
#    "LubanAgentWeb": { "AdminPassword": "<your password>" }

# 3) Already forgotten: stop the host, then reset offline (the new password is printed once)
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj -- --stop
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj -- --reset-password yswenli
```

Change the password afterwards under Settings → Account; new members register with a one-time invite code generated under Settings → Invite Codes.

> Keep credentials out of code, commits and screenshots. `AdminPassword` is local configuration in `appsettings.json`; the repository keeps it empty.

---

## 🔌 Relationship with the local service

- **The host outlives the shell**: closing the window does **not** stop the host, and in-flight turns keep running. Stop it with `LubanAgentWebHost --stop`. One instance per port; a second process fails with a port conflict.
- **Port and token**: the port comes from the host's `LubanAgentWeb:Port` (default 18080). The host token is regenerated on every start and written to `~/.luban-agent/webhost.json`; the shell only reads it and never invents one.
- **TLS**: on Windows the host serves a self-signed certificate (CN=LuBanAgent Local, stored at `~/.luban-agent/webhost-cert.pfx` and installed into the current user's trusted roots), so the embedded browser opens `https://127.0.0.1:18080` directly.
- **Plain HTTP elsewhere**: on macOS/Linux the self-signed certificate never reaches the system trust store, so the embedded browser only shows a certificate error. The shell therefore appends `--http` when it spawns the host off Windows (`AgentClientOptions.UseHttp`). Note that `--http` only drops TLS — **the host still listens on `0.0.0.0` (all interfaces)**: anyone on the same network can read the login page, tokens and conversation content in plaintext, so use it only on trusted networks; add a reverse proxy in front of the host or restrict sources with a firewall when you need a harder boundary. If it adopts an already-running HTTPS instance instead, the page may fail on the untrusted certificate — run `--stop` and let the shell spawn it.
- **Plugin directory**: when `plugins/` exists next to the shell's output it is passed to the host as `--plugins-dir`; plugins installed from the web UI live in the host's own plugin directory.

---

## 🪟 Window behaviour

- 1280×820 by default, minimum 720×480; clamped to the current display's working area after opening, so high-DPI small screens never lose the window edges.
- When a load fails (first navigation, later navigation, or renderer exit) a small "interface could not load" window states the reason and offers **Retry**; retry navigates back to the entry address and the window closes as soon as it succeeds.
- The title bar carries the same reason, e.g. "Interface not loaded: WebView2 runtime not found (…)".
- External links (`NewWindowRequested`, non same-origin) open in the system default browser; same-origin requests navigate in place.
- Browser data (cache, cookies, localStorage) lives in `~/.luban-agent/webview/`. Deleting it clears web-side local state (login cookies included, so you sign in again); the database and configuration are unaffected.
- DevTools are enabled automatically when a debugger is attached (`WebViewEnvironmentRequested.EnableDevTools = Debugger.IsAttached`).

---

## 🧱 Project layout

```
LubanAgentCodex/
├── Program.cs                  # Entry point ([STAThread] is required by WebView2)
├── app.manifest                # supportedOS + PerMonitorV2 (child window creation fails without supportedOS)
├── App.axaml(.cs)              # Startup: splash → connect → show window → failure fallback
├── GlobalUsings.cs             # Global usings
├── Assets/splash.png           # Splash image
├── Services/
│   └── WebUiNavigation.cs      # Same-origin check + external links to the system browser (unit-tested)
└── Views/
    ├── MainWindow.axaml(.cs)   # Embedded browser + working-area clamp
    ├── NavigationFailureWindow.cs # Load-failure retry prompt (code-only)
    ├── SplashWindow.axaml(.cs) # Startup splash
    └── StartupErrorWindow.cs   # Startup failure window (with exception details)
```

Dependencies: `Avalonia` / `Avalonia.Desktop` / `Avalonia.Themes.Fluent` / `Avalonia.Fonts.Inter` 12.2.0, `Avalonia.Controls.WebView` 12.1.2, plus `LubanAgentCore` (client SDK lives in `Client/`).

---

## 🐞 Troubleshooting

| Symptom | Cause and fix |
|---------|---------------|
| Blank window, title says "WebView2 runtime not found" | Install the Evergreen Runtime, then press **Retry** in the prompt window |
| Blank window, normal title | Page still loading or host not ready: wait a few seconds; if it persists restart the app and confirm the service with `LubanAgentWebHost --token` |
| Title says "Interface not loaded: cannot open …" | The local service is down, the port is taken, or the certificate is untrusted: check `LubanAgentWebHost --token` first; on Linux also confirm WebKitGTK 4.1 / WPE are installed |
| "Startup failed" window | Service unreachable or could not start: the window carries the exception; run `LubanAgentWebHost` in a terminal to see its own error |
| Page reports an untrusted certificate | An HTTPS instance was adopted but the certificate is not trusted: `--stop` and let the shell spawn it (plain HTTP off Windows) |
| `LubanAgentWebHost` survives window close | By design: the host outlives the shell; stop it with `LubanAgentWebHost --stop` |
| Port already in use | `--stop`, then start `LubanAgentWebHost --port <port>`; the shell adopts the new instance |

---

## 📦 Publishing

```powershell
# Windows x64
dotnet publish LubanAgentCodex/LubanAgentCodex.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true

# Linux x64
dotnet publish LubanAgentCodex/LubanAgentCodex.csproj -c Release -r linux-x64 --self-contained true -p:PublishSingleFile=true

# macOS Apple Silicon
dotnet publish LubanAgentCodex/LubanAgentCodex.csproj -c Release -r osx-arm64 --self-contained true -p:PublishSingleFile=true
```

Notes:

- The output ships **no browser engine**; the target machine must satisfy the table above (WebView2 Runtime on Windows, WebKitGTK 4.1 / WPE on Linux).
- The output also ships **no `LubanAgentWebHost`**: the shell relies on walking up to `LubanAgentWebHost/bin/**`, which only works inside this repository. For standalone distribution, place the host's published output next to the shell or point `LUBAN_AGENT_WEBHOST` at it.
- NativeAOT is not supported (Avalonia relies on reflection).

---

## 🤝 Related projects

- **[LuBan.Framework](https://github.com/yswenli/luban-framework)** - LuBan framework core
- **[LubanAgentWebHost](../LubanAgentWebHost/)** - Local Agent service and web workbench
- **[LubanAgentCli](../LubanAgentCli/README.en.md)** - Command-line edition
- **[LubanAgentCore](../LubanAgentCore/)** - Core runtime and client SDK

---

## 📄 License

MIT License

---

## 👤 Author

**yswenli**
- 📧 Email: yswenli@outlook.com
- 🐙 GitHub: [@yswenli](https://github.com/yswenli)

---

**⭐ If this project helps you, please give it a Star! ⭐**

Made with ❤️ by yswenli