# LubanAgentCodex

**Desktop shell: the web workbench inside a native window. Double-click and go.**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](../LICENSE)
[![.NET](https://img.shields.io/badge/.NET-10.0-purple.svg)](https://dotnet.microsoft.com/)
[![Avalonia](https://img.shields.io/badge/Avalonia-12.2-blue.svg)](https://avaloniaui.net/)

English | [中文](README.md)

---

## What it is (and is not)

`LubanAgentCodex` is a **thin shell**: on start it connects to the local service `LubanAgentWebHost` (launching it if necessary), then shows the web workbench that service hosts in an embedded browser.

```text
Double-click Codex
   ├─ reads ~/.luban-agent/webhost.json and /system/health responds → attach to the running instance
   └─ no instance → locate LubanAgentWebHost, spawn it → wait for it to write the discovery file
        ↓
   embedded browser opens https://127.0.0.1:18080/
        ↓
   log in → chat, projects, files, Git, knowledge bases, plugins, desktop pet (all in the page)
```

It does exactly three things: **startup orchestration**, **hosting the page**, **isolating external links**. Login, sessions, workspaces, knowledge bases, settings, plugins, themes and localization all come from the web app — the desktop side keeps no second UI and stores no UI state.

> Every button in the interface works exactly as documented in [LubanAgentWebHost](../LubanAgentWebHost/README.en.md) (same pages, same data). This document covers the shell's behavior and copies the UI tour so you can check it in place.

---

## Requirements

| Platform | Browser engine | Notes |
|---|---|---|
| Windows 10/11 | **WebView2 Runtime** | Usually preinstalled on Win11 and patched Win10; if missing, the window title says "WebView2 runtime not found" |
| macOS | system WKWebView | Ships with the OS |
| Linux | **WebKitGTK 4.1** or **WPE WebKit** | Packages such as `libwebkit2gtk-4.1-0` / `libwpewebkit-2.0-*` |

The embedded browser engine is not bundled (`Avalonia.Controls.WebView` is only an adapter layer). The .NET 10 runtime is also required (unless you publish self-contained).

---

## Quick start

```bash
# from the repository root (builds Core and the shell too)
dotnet run --project LubanAgentCodex/LubanAgentCodex.csproj
```

A splash says "connecting to the local agent service…", then "opening the interface…", and closes as soon as the first navigation succeeds.

Host executable lookup order: `AgentClientOptions.ServerPath` → `LUBAN_AGENT_WEBHOST` → the shell's output directory → walk up from the output directory looking for `LubanAgentWebHost/bin/**`. If none is found, a "startup failed" window shows the exception.

### First login: where the password comes from

The page logs in as the built-in admin `yswenli`. The initial password is generated randomly the first time the host creates the account and **printed once in the terminal** — but the shell redirects child-process output, so you won't see it there. Three ways:

```bash
# 1) start the host once in a terminal, note the initial password (then close it; the shell attaches to the same instance)
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj

# 2) preset it in LubanAgentWebHost/appsettings.json (at least 8 chars)
#    "LubanAgentWeb": { "AdminPassword": "<your-password>" }

# 3) already forgot it: stop the host, then reset offline (new password printed once)
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj -- --stop
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj -- --reset-password yswenli
```

After login, change it under **Profile → Account**. New members register with a one-time invite code an admin generates on the **Invites** page.

> Keep credentials out of code, commits and screenshots. `AdminPassword` is local configuration in the machine's `appsettings.json`; leave it empty in the repository.

---

## UI tour (the same pages as the web workbench)

### Login and home

![Login](../images/web-login.png)

After login you land on **All sessions**: aggregated across projects, newest first; the project tree is on the left and the desktop pet sits in the bottom-right corner.

![Home](../images/web-home.png)

### Create a project → start a conversation

Click **New project** in the sidebar. Two sources: an existing local directory, or an HTTPS Git URL to clone.

![New project](../images/web-new-project.png)

Inside a project, click **+** for a new session. `Enter` sends, `Shift+Enter` adds a newline; the four toggles in the composer (attachments, model, permission mode, thinking/context) only affect the current session.

![Chat](../images/web-chat.png)

The "N thinking · M tool calls" line in an answer expands to show exactly which tools ran with which arguments.

### Edit while chatting: files, Git, tokens

Open **Project file manager** in the top-right of the chat page; four tabs appear on the right: **Files / Todos / Git / Token usage**.

![File manager](../images/web-workspace.png)

Click a file to preview or edit it; changes show up in the Git tab, where you tick files, write a message and commit.

![Git](../images/web-git.png)

### Agents, knowledge bases, plugins

Turn recurring roles into agents (role + method + output format + skills) and click **Publish as shared** to share them with colleagues.

![Agents](../images/web-agents.png)

A knowledge base points at a documents directory; after indexing, **Chat with knowledge base** retrieves chunks automatically and keeps sources.

![Knowledge base](../images/web-wiki.png)

Plugins install from a zip and are enabled immediately; the built-in YunXiao DevOps workbench appears in the left sidebar.

![Plugins](../images/web-plugins.png)

### Settings: configure a model first

After login you're taken to **Profile → Providers**, because without a model nothing can be sent.

![Providers](../images/web-profile-provider.png)

Then go to **Models**, refresh and **Set as default for new sessions**. The other tabs (Account, Rules, Skills, Git credentials, Connectors, Desktop pet, Environment, Data & usage, Invites, Workspace roots) map one-to-one to the web app.

![Models](../images/web-profile-model.png)

> Step-by-step detail for all 15 settings tabs (including the desktop pet, invites and data cleanup) is in [LubanAgentWebHost/README.md](../LubanAgentWebHost/README.en.md).

---

## Relationship with the local service

- **The host stays resident**: closing the window does **not** stop it, and no running turn is interrupted; stop it with `LubanAgentWebHost --stop`. Only one instance per port.
- **Port and token**: the port comes from `LubanAgentWeb:Port` (default 18080); the host token is random per start and written to `~/.luban-agent/webhost.json`, which the shell only reads.
- **TLS**: on Windows the host uses a self-signed certificate (CN=LuBanAgent Local, stored as `~/.luban-agent/webhost-cert.pfx` and installed into the current user's trusted roots). On macOS/Linux that certificate can't enter the system trust chain, so when the shell launches the host it appends `--http` automatically.
- **What `--http` means**: it only disables TLS; the listener is still `0.0.0.0`, so the same subnet can reach it in plaintext. Trusted networks only.
- **Plugin directory**: web-side plugins use the host's own web plugin directory (`--web-plugins-dir`, default `~/.luban-agent/webhost/plugins`), isolated from the desktop side.

---

## Window behavior

- Default 1280×820, minimum 720×480, shrunk to the current monitor's work area after opening (no overflow on small high-DPI screens).
- Load failures (first navigation, later navigation, renderer exit) open a small "interface failed to load" window with the reason and a **Retry** button; it closes automatically once a retry succeeds.
- The title bar states the cause directly, e.g. "Interface not loaded: WebView2 runtime not found (…)".
- External links go to the system browser; same-origin URLs navigate inside the window.
- Browser data (cache, cookies, localStorage) lives in `~/.luban-agent/webview/`; deleting it clears local web state (you'll need to log in again) without touching the database or config.
- With an attached debugger, DevTools opens automatically.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| Blank window, title says "WebView2 runtime not found" | Install the Evergreen Runtime, then click **Retry** in the prompt |
| Blank window, title looks normal | The page is still loading or the host isn't ready: wait a few seconds; otherwise check with `LubanAgentWebHost --url` |
| Title says "interface failed to load: cannot open …" | The service didn't start, the port is taken, or the certificate isn't trusted: check `--url` first; on Linux confirm WebKitGTK/WPE is installed |
| A "startup failed" window | It can't connect and can't launch: the window holds the exception; run the host in a terminal to see the error |
| The page reports an untrusted certificate | You attached to an HTTPS instance whose cert isn't in the trust chain: `--stop`, then let the shell relaunch it |
| `LubanAgentWebHost` still runs after closing the window | By design: the host is resident; stop it with `--stop` |

---

## Project layout

```text
LubanAgentCodex/
├── Program.cs                    # entry point ([STAThread] is required by WebView2)
├── app.manifest                  # supportedOS + PerMonitorV2
├── App.axaml(.cs)                # startup: splash → connect → open window → failure fallback
├── Assets/splash.png
├── Services/WebUiNavigation.cs   # same-origin check + external links to the system browser
└── Views/
    ├── MainWindow.axaml(.cs)     # embedded browser + work-area clamping
    ├── NavigationFailureWindow.cs
    ├── SplashWindow.axaml(.cs)
    └── StartupErrorWindow.cs
```

Dependencies: Avalonia / Avalonia.Desktop / Avalonia.Themes.Fluent 12.2, `Avalonia.Controls.WebView`, and `LubanAgentCore`.

---

## Related

- Web workbench (authoritative UI manual): [LubanAgentWebHost](../LubanAgentWebHost/README.en.md)
- Terminal TUI: [LubanAgentCli](../LubanAgentCli/)
- Repository overview: [root README](../README.en.md)

## License

MIT License · by [@yswenli](https://github.com/yswenli)
