# LubanAgentWebHost

**Local Agent service + web workbench: one command to start the service, then chat, read and write files, manage Git and query knowledge bases in the browser.**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](../LICENSE)
[![.NET](https://img.shields.io/badge/.NET-10.0-purple.svg)](https://dotnet.microsoft.com/)
[![Version](https://img.shields.io/badge/version-3.26.12.251-green.svg)](https://github.com/yswenli/luban-agent/releases)

English | [中文](README.md)

> The desktop shell [LubanAgentCodex](../LubanAgentCodex/) shows these exact same pages; for the terminal, see [LubanAgentCli](../LubanAgentCli/).

---

## What problem it solves

- You have a pile of local repos and want the AI to **actually read and actually change** them, instead of guessing from a chat box;
- You don't want to upload your code to someone else's server just to use AI;
- You need a stable workbench that holds "projects + sessions + team roles + team material".

It exposes the runtime, tools, sessions, Git, knowledge bases, plugins and the desktop pet as a local API, and serves the whole web app on top — **install and use, no Node.js, no separate front end**.

There is only one copy of the data, all under `~/.luban-agent`: start a conversation in the CLI and pick it up in the browser.

---

## Start in 5 minutes

### Option A — installer (recommended)

Download the package for your platform from [Releases](https://github.com/yswenli/luban-agent/releases). All three are self-contained .NET 10 builds with the 52 MB retrieval model inside, so the first launch works offline.

| Platform | Package | Install |
|---|---|---|
| Windows 10/11 x64 | `LubanAgentWebHost-<version>-win-x64.msi` | Double-click; perUser install into `%LOCALAPPDATA%\Programs\LubanAgent`; a "Luban Agent WebHost" entry appears in the Start menu |
| Ubuntu 22.04+ / Debian 12+ | `luban-agent-webhost_<version>_amd64.deb` | `sudo apt install ./luban-agent-webhost_<version>_amd64.deb`; registered as a systemd service |
| macOS 12+ (Apple Silicon) | `LubanAgentWebHost-<version>-osx-arm64.tar.gz` | Unpack, then `sudo ./install.sh` (`PREFIX=~/.local ./install.sh` avoids sudo) |

### Option B — run from source

```bash
dotnet build LubanAgent.slnx
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj
```

### Option C — Docker (Linux containers)

```bash
cd LubanAgentWebHost/Docker
cp .env.example .env          # port, admin password, host project directory
pwsh -File ./build-image.ps1  # publish artifacts + build the image
docker compose up -d
docker compose logs -f        # the first start prints the built-in admin's initial password
```

Details in [Docker/README.md](Docker/README.md).

### What you'll see after startup

```text
[LubanAgent] Browser entry: https://192.168.1.20:18080/e/YptupO7xXg
[LubanAgent] Other entry:   https://127.0.0.1:18080/e/YptupO7xXg
[LubanAgent] Built-in admin: yswenli  initial password: ******** (printed only once)
[QR] Scan from a phone on the same LAN
```

Open the entry to log in (the short code is only valid for this process). Phones can scan too; the first visit warns about the certificate — the self-signed cert is only installed for the current user on this machine.

![Login page](../images/web-login.png)

> Didn't note the password? Run `--stop`, then `--reset-password yswenli`. To pin an initial password, set `LubanAgentWeb:AdminPassword` in `appsettings.json` (at least 8 characters).

---

## The UI skeleton at a glance

![Home](../images/web-home.png)

| Area | Contents | How to use it |
|---|---|---|
| Top bar, left | Home icon, tabs of open sessions | Tabs are persistent: leaving and coming back doesn't interrupt a turn; `×` only closes the tab, it doesn't stop the turn |
| Top bar, right | Account, language, theme, help, about | **Help** opens the built-in manual (built with the host); **About** has the phone-access QR code and version info |
| Left sidebar | Project tree (with each project's sessions), agents, knowledge bases, plugins, installed plugin entries | Projects collapse; `⋯` holds project actions; three function entries are pinned at the bottom |
| Main area | Home = all sessions; chat page = message stream + composer; feature pages = list + detail | Most pages are "list on the left / detail on the right"; select and read |

Home lists **all sessions across projects**, newest first, with "N sessions / X tokens total" at the top. Expanding a project in the tree lets you jump straight into a session.

---

## SOP 01 — create a project

A project is a workspace directory on this machine. Click **New project** in the sidebar (folder-plus icon).

![Sidebar and project tree](../images/web-sidebar-projects.png)

1. **Source**: `Specify directory` (an existing directory, or create a subdirectory) or `Specify git repository` (an HTTPS URL cloned into a subdirectory of the root);
2. **Name**: optional, defaults to the directory name;
3. **Location and credentials**: the directory must be inside the "workspace root" allowlist (maintained by an admin under **Profile → Workspace roots**); Git clone credentials are saved per host under **Profile → Git credentials**;
4. **Confirm**: the first access asks for authorization; afterwards reads and writes inside that directory don't ask.

![New project](../images/web-new-project.png)

The project then appears in the left sidebar with a session count next to it; `⋯` lets you rename, authorize, open the directory and more.

---

## SOP 02 — start a conversation

Inside a project, click **+** for a new session, type, `Enter` to send, `Shift+Enter` for a newline.

![Empty session](../images/web-chat-empty.png)

The composer has four toggles from left to right, all **scoped to the current session only**:

| Control | Purpose | When to touch it |
|---|---|---|
| `+` | Add images, files / commands | When you need it to see a screenshot, a log, or a file that isn't in the repo |
| Model | Switch the session's model | Fast model for easy tasks, strong model for hard ones |
| Permission mode | Default / Plan / Accept edits / Bypass | Plan when you want a proposal first; Accept edits for bulk file changes |
| Thinking level / context | Lower levels compact context sooner | Lower it when long sessions get slow; raise it for hard reasoning |

After sending, **thinking and tool calls collapse into one line**, "N thinking · M tool calls"; expand it to see the exact tools and arguments — the fastest way to tell whether it really read your files.

![Chat and answer](../images/web-chat.png)

Try this:

```text
Read the src directory, explain what this project does, and list the three issues most worth fixing first.
```

---

## SOP 03 — edit files while chatting

Click **Project file manager** in the top-right of the chat page (or the panel icon in the top bar) and the project manager slides out on the right.

![Project file manager](../images/web-workspace.png)

Four tabs covering "look, track, commit, measure":

| Tab | What it does |
|---|---|
| **Files** | File tree, filtering, create file/directory, show ignored directories, refresh; click a file to preview or edit it on the right |
| **Todos** | Todo lists from this turn and previous turns; tick to complete |
| **Git** | Branch and upstream state, pull/push, unstaged/untracked groups, diff preview, stage, write a message and commit |
| **Token usage** | Cumulative tokens for this session, broken down per turn, to see where the cost is |

Click a file to preview it: Markdown rendering and syntax highlighting happen right there. Save after editing and the change shows up in the Git tab.

![File preview](../images/web-file-preview.png)

To commit, switch to **Git**: tick files → write a message → commit. Before pushing, confirm the branch and upstream; pushes to protected branches like `master` are stopped by rules and require confirmation.

![Git](../images/web-git.png)

---

## SOP 04 — turn a recurring role into an agent

**Agents** in the sidebar → **New agent**. An agent = a fixed role definition + chosen skills / MCP / connectors + default project and model.

![Agent list](../images/web-agents.png)

Three things to get right in the definition:

1. **Role**: what it is, what it does only, what it never does;
2. **Method**: what to check in what order, what to ask first when information is missing;
3. **Output format**: conclusion first or evidence first, how to grade findings.

Selecting an agent shows its detail on the right: definition, capabilities, default project/model, recent sessions, plus usage count, linked sessions and total/average tokens — enough to judge whether the role earns its keep.

![Agent detail](../images/web-agent-detail.png)

- To let colleagues use it: **Publish as shared**;
- To build on someone else's: **Duplicate**;
- In the composer, type `#` to pick an agent and start a session.

---

## SOP 05 — turn team material into a knowledge base

**Knowledge base** in the sidebar → **New knowledge base**, pointing at a documents directory.

![Knowledge base](../images/web-wiki.png)

1. Authorize the directory, then click **Index**: the status bar shows `N wiki pages · N files indexed · N chunks indexed`;
2. Click **Chat with knowledge base**: questions retrieve several chunks automatically and answers keep their sources;
3. After documents change, click **Rebuild** — only changed files are processed; **Lint** runs a health check; **Clear index** drops vectors only, not files.

Page cards open to show body text and frontmatter; the "indexed files" area shows how many chunks each file produced — the first place to look when retrieval feels off.

![Knowledge base page](../images/web-wiki-page.png)

To share it: click **Publish as public** on the detail page; public knowledge bases are read-only for everyone.

---

## SOP 06 — extend the workbench with plugins

**Plugins** in the sidebar opens the plugin panel. You install by uploading a zip; it's enabled automatically.

![Plugin management](../images/web-plugins.png)

The bundled example `LubanAgent.Plugin.YunXiao` (YunXiao DevOps workbench): once installed, a "YunXiao workbench" entry appears in the left sidebar; it's the plugin's own page and shares the host and credentials.

![YunXiao plugin](../images/web-plugin-yunxiao.png)

- **Skills** contributed by a plugin are written into the current workspace files, so the desktop app opening the same workspace sees them too;
- **MCP** contributed by a plugin only lives inside the current web process;
- The web plugin directory (default `~/.luban-agent/webhost/plugins`) is isolated from the desktop side; change it with `--web-plugins-dir`.

---

## Profile: 15 tabs for everything global

The avatar in the top bar opens the profile. Admins see three columns (tab navigation / user list / settings); regular users only see their own data on tabs like **Account**.

| Group | Tab | What it does |
|---|---|---|
| Model access | **Providers** | Configure built-in or custom OpenAI-compatible providers; keys are shown masked |
| | **Models** | Refresh the model list, set the "default for new sessions", add/edit/remove custom models, maintain capability profiles (thinking levels / context window) |
| Personal | **Account** | Change display name, UI language, password; delete the account (workspace files are kept) |
| | **Token usage** | Daily session and token trends |
| Credentials | **Git credentials** | Save HTTPS username and password/token per host; used automatically for clone and pull |
| | **Connectors** | Connection parameters and credentials for external systems like YunXiao; **Test connection** after saving |
| Capabilities | **Rules** | Match by action type and target wildcards, allow or block, with priority |
| | **Skills** | Create/import skills, grouped by category, edit triggers and body |
| | **MCP servers** | MCP servers over stdio / http / sse |
| Environment | **Notifications** | Three sound cues — task done / needs you / error — with preview |
| | **Desktop pet** | Adopt and rename, species and coat, size and volume, automatic behaviors and idle timeline, interaction toggles |
| | **Runtime** | 9 dependency self-checks (.NET, SQLite, ONNX, embedding model, Playwright, Chromium, Python, Git, disk), **Fix what's fixable**, copy diagnostics |
| | **Data & usage** | Session/message/token stats; clear sessions per workspace; clean workspace caches and attachments |
| Admin | **Invites** | Generate one-time invite codes (1–30 days), see usage, revoke unused codes |
| | **Workspace roots** | Allowlist of absolute local paths where projects can be created and cloned (machine-level, shared by everyone) |

### Providers: the first thing you must do

![Providers](../images/web-profile-provider.png)

Built-in providers have fixed identifiers and base URLs (a few need a manual endpoint); only **Custom** lets you edit BaseUrl. After saving, only a masked `sk-...` is echoed; leaving it empty means no change.

### Models: what new sessions use

![Model list](../images/web-profile-model.png)

The built-in list comes from provider presets; custom models are added by hand. Each model can open **Capabilities** to maintain thinking levels and context window — the context-budget levels in the composer derive from it.

### Rules: make dangerous actions stop

![Rules](../images/web-profile-rule.png)

Action types use tool action names (e.g. `Git.Push`), targets use wildcards (e.g. `refs/heads/master`), the action is allow or block, and higher priority numbers match first.

### Skills: reusable prompt templates

![Skills](../images/web-profile-skill.png)

Skills are grouped by category; edit name, category, description, triggers and body. Typing `@` in the composer lists the skills available now. Built-in skills (shipped with the host) and built-in rules are listed too: their owner shows as Built-in and they are read-only.

### Git credentials and connectors

![Git credentials](../images/web-profile-git.png)

![Connectors](../images/web-profile-connector.png)

One credential per user per host; saving again overwrites. Credentials are stored in the local database in plaintext; admins can view and delete credentials of all users.

### Desktop pet: a companion that reads the state

![Desktop pet settings](../images/web-profile-deskpet.png)

![Desktop pet](../images/web-pet.png)

The pet changes mood with the conversation state: dazed while thinking, cheering when done. Drag to move it; drag it to the screen edge and it hides. In the online pet list you can start a "play together".

### Runtime self-check

![Runtime](../images/web-profile-environment.png)

Nine checks report version and expected value, and missing dependencies get a fix entry. On a fresh machine, look here first — it saves the most time.

### Data & usage

![Data and usage](../images/web-profile-data.png)

The stats window can be today / last week / last month / all. **Clear session data** doesn't delete knowledge bases; cache cleanup leaves attachments referenced by sessions alone by default.

### Invite members

![Invites](../images/web-profile-invites.png)

![Workspace roots](../images/web-profile-roots.png)

Invite codes are single-use and expire automatically. Registered members appear in the **user list**, where you can set roles, reset passwords, unlock and delete.

### Account and user list

![Account](../images/web-profile-account.png)

An admin selects a user in the middle column and sees their account info and actions on the right: change display name and password, assign admin/regular, reset password (one-time new password), unlock, delete. **The built-in admin cannot change its own role**; changing your own password goes through your own **Account** tab.

---

## Shortcuts and efficiency tips

| Shortcut | Action |
|---|---|
| `Enter` / `Shift+Enter` | Send / newline |
| `Ctrl+Shift+C` | Screenshot annotation (capture a region and ask about it) |
| `Ctrl+Shift+F` | Pick images and files |
| `Ctrl+Shift+/` | Command palette |
| `↑` / `↓` (in the composer) | Recall send history; `Esc` exits browsing |
| `@` | List available skills; `↑`/`↓` to select, `Tab`/`Enter` to insert |
| `#` | Pick an agent and start a new session |

Other notes:

- Top-bar tabs are persistent; closing a tab doesn't stop a turn. Turns live in the host process and resume when you reopen them.
- A closed session keeps running in the background; come back and you'll see progress, and a tab shows a dot when it's waiting for confirmation.
- Reads and writes outside the workspace prompt first, with "this call / this turn / this session" scopes.

---

## Port, data and security

| Item | Details |
|---|---|
| Port | `LubanAgentWeb:Port`, default `18080`; one instance per port |
| Protocol | Self-signed HTTPS on Windows/macOS by default (cert at `~/.luban-agent/webhost-cert.pfx`, installed into the current user's trusted roots); `--http` for plaintext |
| Token | The host token is random per start, written to `~/.luban-agent/webhost.json`; clients only read it. The browser uses a JWT cookie, auto-renewed on activity; with "keep me signed in", 24 hours without login |
| Accounts | Built-in admin `yswenli`; 5 consecutive wrong passwords lock the account for 30 minutes; new members register with invite codes |
| Data | Database, certificate, models, plugins and attachments all in `~/.luban-agent`; uninstall leaves them |
| Backup | Stop the instance and back up `~/.luban-agent`; back up workspace directories separately |

**Risk boundary**: `--http` only disables TLS; the listener is still `0.0.0.0`, so the same subnet can reach it in plaintext. Use it only on trusted networks; for a tighter boundary, put a reverse proxy in front or restrict sources with a firewall.

Common commands:

```bash
LubanAgentWebHost --url                  # print the entry and QR code again
LubanAgentWebHost --status               # show runtime status
LubanAgentWebHost --stop                 # stop the resident instance
LubanAgentWebHost --reset-password yswenli
LubanAgentWebHost --http --port 18080    # plaintext + a specific port
LubanAgentWebHost --version
```

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| Browser can't open the entry | Did the terminal print it? Check the process with `--status`; if the cert isn't trusted, use `--http` |
| Phone QR code won't open | Phone and computer must be on the same LAN; trust the certificate warning manually |
| Blank page or endless spinner after login | Port taken, or the host restarted and the short code expired: `--url` for the new entry |
| Messages won't send, "no model selected" | Profile → Providers to add a key, then Models → "Set as default for new sessions" |
| Indexing stays at 0 | The directory isn't authorized, or no files match; authorize, then **Rebuild** |
| Git pull/push auth fails | Profile → Git credentials per host; private repos need a token, not a password |
| Can't read files outside the workspace | By design: choose "this call / this turn / this session" in the prompt |
| `unable to open database file` after install (macOS) | You started it with sudo before and `~/.luban-agent` changed owner: `sudo chown -R "$(id -un)" ~/.luban-agent` |

---

## Developing this project

```bash
# backend
dotnet build LubanAgentWebHost/LubanAgentWebHost.csproj
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj

# front end (only if you changed the web app)
cd LubanAgentWebHost/web
npm install
npm run dev      # dev server with HMR
npm run build    # outputs into wwwroot

# tests
dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj
```

Layout:

```text
LubanAgentWebHost/
├── Program.cs            # startup flags, port, certificate, entry printing
├── Controllers/          # business APIs (sessions/workspaces/Git/knowledge base/agents/plugins/pet…)
├── Services/             # adapters from APIs to the runtime
├── web/                  # SolidJS front-end source
├── wwwroot/              # built front end (served directly by the host)
└── Docker/               # container configuration
```

Stack: SAEA.MVC (IOCP self-hosted, no ASP.NET Core / Kestrel dependency), SolidJS + TypeScript + Vite, SqlSugar + SQLite, ONNX Runtime (bge-small-zh-v1.5), Playwright.

---

## Related

- Desktop shell: [LubanAgentCodex](../LubanAgentCodex/)
- Terminal TUI: [LubanAgentCli](../LubanAgentCli/)
- Container deployment: [Docker/README.md](Docker/README.md)
- Three-platform installer release guide: [docs/发布手册-WebHost三平台安装包.md](../docs/发布手册-WebHost三平台安装包.md)

## License

MIT License · by [@yswenli](https://github.com/yswenli)
