# LuBan Agent

**One core runtime, three client shapes: a terminal TUI, a desktop shell, and a local Agent service with a full web workbench.**

Conversations, tool calls, file edits, Git operations and knowledge retrieval all run on your own machine. The model only thinks and decides.

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![.NET](https://img.shields.io/badge/.NET-10.0-purple.svg)](https://dotnet.microsoft.com/)
[![Version](https://img.shields.io/badge/version-3.26.12.211-green.svg)](https://github.com/yswenli/luban-agent/releases)

English | [中文](README.md)

---

## What it is, in one sentence

You say "show me how this repo stores its sessions", and it goes off, finds the files, reads the code, draws a table and lists the changes to make — not a guess based on training data, but an answer grounded in the code on your disk.

The only real difference from "a chat box with plugins": **it is a local runtime that owns tools**. Tools execute on your machine, workspaces live on your disk, sessions and settings sit in your own database.

| Client | What it looks like | Best for | Entry |
|---|---|---|---|
| **Web workbench** (`LubanAgentWebHost`) | The full workbench in a browser: projects, chat, files, Git, knowledge bases, plugins, desktop pet | Most people, especially those who like clicking | [LubanAgentWebHost](LubanAgentWebHost/) |
| **Desktop shell** (`LubanAgentCodex`) | The same web UI inside a native window; double-click and go | Those who want an app window instead of a browser tab | [LubanAgentCodex](LubanAgentCodex/) |
| **Terminal TUI** (`LubanAgentCli`) | Full-screen terminal UI, Claude Code style | Servers, SSH sessions, keyboard people | [LubanAgentCli](LubanAgentCli/) |

All three share one runtime and one set of session/workspace data: start a conversation in the CLI and pick it up in the web UI; configure a model in the web UI and the CLI can use it immediately.

---

## Pick your entry point in 30 seconds

| Your situation | Start with | Why |
|---|---|---|
| First time here, want to see what it does | Web workbench | Install, open, log in, chat |
| A pile of repos to read and change | Web workbench or desktop shell | Chat and file manager side by side; commit from the Git tab |
| A headless Linux server | Terminal TUI | One `dotnet tool install` and you're in |
| Want to embed AI into your own product | `LubanAgentCore` + client SDK | Runtime, tools and protocol are all in the library; the host is just a shell |
| Want a team sharing roles and knowledge | Web workbench agents + knowledge bases | Shared agents, shared knowledge bases, member invites |

---

## What the UI looks like (web workbench)

The home page is all sessions: projects on the left, sessions sorted by recency in the middle, the desktop pet in the bottom-right corner. Open sessions stay as tabs in the top bar, so switching pages never drops a running turn.

![Web workbench home](images/web-home.png)

The chat page is where you live: chat on the left, the project file manager on the right with the file tree, todos, Git and token usage. Code blocks, tables and the collapsed "thinking + tool calls" trace render as-is.

![Chat and workspace side by side](images/web-workspace.png)

Turn recurring roles into agents, team material into knowledge bases, and new capabilities into plugins — all one click away in the left sidebar.

![Agents](images/web-agents.png)

![Knowledge base](images/web-wiki.png)

> The complete UI (28 screenshots, from login to every settings tab) is documented in [LubanAgentWebHost/README.md](LubanAgentWebHost/README.en.md).

---

## First run: five steps

### Step 1 — install

**A. Installer package (fastest)**

Grab the package for your platform from [Releases](https://github.com/yswenli/luban-agent/releases). All three are self-contained .NET 10 builds — no SDK needed on the target machine, and the 52 MB retrieval model ships inside, so the first launch works offline.

| Platform | Package | How |
|---|---|---|
| Windows 10/11 x64 | `LubanAgentWebHost-<version>-win-x64.msi` | Double-click |
| Ubuntu 22.04+ / Debian 12+ | `luban-agent-webhost_<version>_amd64.deb` | `sudo apt install ./luban-agent-webhost_<version>_amd64.deb` |
| macOS 12+ (Apple Silicon) | `LubanAgentWebHost-<version>-osx-arm64.tar.gz` | Unpack, then `sudo ./install.sh` |

**B. From source (to read or change the code)**

```bash
git clone https://github.com/yswenli/luban-agent.git
cd luban-agent
dotnet build LubanAgent.slnx
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj
```

Expected: the terminal prints the browser entry `https://127.0.0.1:18080/e/<short-code>`, the initial password for the built-in admin `yswenli` (printed once), and a QR code.

### Step 2 — log in

Open the entry URL and sign in as `yswenli` with the password from the terminal.

- Missed the password? Run `--stop`, then `--reset-password yswenli`; the new one is also printed once.
- Want colleagues in? An admin generates a one-time invite code under **Profile → Invites**; they register through the invite link.

### Step 3 — configure a model

If you land on **Profile → Providers** after login, no model is configured yet — without one, messages can't be sent.

1. Under **Providers**, click **+ New** and pick a built-in provider (OpenAI / Azure OpenAI / DeepSeek / Kimi and 20+ more) or **Custom**;
2. Enter the API key (stored masked after save); choose **Custom** to set your own BaseUrl;
3. Go to **Models**, refresh, pick one and click **Set as default for new sessions**.

![Provider setup](images/web-profile-provider.png)

### Step 4 — create a project

A project is a workspace directory on this machine. Click **New project** in the sidebar; two sources:

- **Existing directory**: pick one, or create a new one;
- **Git repository**: give an HTTPS URL and it clones into a subdirectory of the workspace root (credentials are stored per host under **Git credentials**).

The first access to a directory asks for authorization; only after that are reads and writes there confirmation-free.

![New project](images/web-new-project.png)

### Step 5 — first conversation

Inside the project, click **+** for a new session, type, `Enter` to send, `Shift+Enter` for a newline.

```text
Read the src directory, explain what this project does, and list the three issues most worth fixing first.
```

Expected: the model thinks, calls tools (list directory, read files), then answers with conclusions and file locations; expand "N thinking · M tool calls" to see exactly which tools ran with which arguments.

![First conversation](images/web-chat.png)

---

## The four projects and what makes each one worth using

### LubanAgentWebHost — local Agent service (web workbench)

**In one line**: exposes the runtime, tools, sessions, Git, knowledge bases, plugins and the desktop pet as a local API, and serves the entire web workbench on top of it.

Highlights:

- **No front-end build required**: the host serves the prebuilt `wwwroot` bundle; no Node.js on the target machine;
- **Self-hosted on SAEA.MVC**: IOCP completion ports, no ASP.NET Core / Kestrel dependency — a single exe starts the service on Windows;
- **Entry URL is the login**: startup prints a short-code entry plus a QR code, so a phone on the same LAN can scan in;
- **Chat and files on one screen**: the right-hand project file manager has the file tree, todos, Git (stage/commit/pull/push) and token usage;
- **Multi-user**: admins invite members, assign roles, review usage and maintain the workspace-root allowlist;
- **All data stays local**: database, certificate, plugins and attachments live in `~/.luban-agent`; uninstalling leaves them alone.

Best for: people who want a workbench that just works; and as the reference implementation when wiring agent capabilities into an existing system.

→ [Full UI manual (28 screenshots + step-by-step)](LubanAgentWebHost/README.en.md)

### LubanAgentCodex — desktop shell

**In one line**: a thin shell that puts the web workbench in a native window.

Highlights:

- **Attach first, launch second**: connects to a running host if one exists, only spawns a child process when there isn't one — never fights over the port;
- **Only one UI to maintain**: login, sessions, settings and plugins all live in the web app; the desktop side has no second UI;
- **Links don't escape**: same-origin navigation stays in the window, external links go to the system browser;
- **Failures explain themselves**: a failed load opens a small window with the reason and a Retry button, and the title bar states the cause.

Best for: people who'd rather have a dedicated window and taskbar icon than another browser tab.

→ [Desktop shell guide + UI tour](LubanAgentCodex/README.en.md)

### LubanAgentCli — terminal TUI

**In one line**: the agent in a full-screen terminal; SSH in and get to work.

Highlights:

- **One command to install**: `dotnet tool install -g LuBan.Agent.CLI`, then `luban-agent-cli` from any directory;
- **Keys built for speed**: `Shift+Tab` cycles permission modes, `Tab` switches chat/task view, `Ctrl+O` adds attachments, `Esc` cancels the current task;
- **Complete slash commands**: `/provider`, `/model`, `/skill`, `/work`, `/llmwiki`, `/mcp`, `/stats`, with short forms like `-l`, `-a`, `-d`;
- **Three ways to attach files**: `@path` references, `Ctrl+O` multi-select, or drag files into the terminal.

Best for: servers, containers, and keyboard-first workflows.

→ [CLI manual (keys, commands, scenarios)](LubanAgentCli/README.en.md)

### LubanAgentCore — core runtime

**In one line**: the heart of the agent; all three clients run on top of it.

Contains the agent runtime, the 14 tool groups, the skill system, session storage, LLM Wiki retrieval, workspace management, connectors (including YunXiao), the plugin host, the transport protocol (DTOs / routes / SSE frames), and the client SDK (HTTP implementation + subprocess launcher).

Best for: building on top of it, embedding it in your own product, writing tests.

### LubanAgent.Plugin.YunXiao — YunXiao DevOps plugin

**In one line**: brings the YunXiao DevOps workbench into the web workbench's left sidebar.

Includes connection settings, project list, project bootstrap, PRD breakdown, sprint board and a task workspace. Install it and it shows up in the sidebar, sharing the same host as chat.

---

## Typical workflows

### Scenario 1 — take over an unfamiliar repo

1. Create a project pointing at the repo directory (or clone it from a Git URL);
2. Start a session and ask "what does this project do, and where's the entry point?";
3. Have it generate or update `AGENTS.md`: **Profile → Workspace → Initialize `AGENTS.md`**, fill in the business context and capability list;
4. Every new session then starts with that project brief, so you stop re-explaining.

### Scenario 2 — self-review before a PR

1. After editing files, open **Project manager → Git** on the right to see unstaged changes;
2. New session: "review the current diff, point out anything that would block the merge, with file and line numbers";
3. Fix, then fill in a commit message, tick the files and commit in the Git tab;
4. Push when ready — pushes to protected branches are stopped by rules first.

### Scenario 3 — turn team material into a knowledge base

1. **Knowledge base** in the sidebar → New, point it at a documents directory;
2. Authorize the directory, click **Index**, and wait for the indexed-file and indexed-chunk counts;
3. Click **Chat with knowledge base**; answers retrieve chunks automatically and keep sources;
4. After updating documents, click **Rebuild** — only changed files are reprocessed.

### Scenario 4 — pin down a recurring role

1. **Agents** → New, and write the role, method, output format and boundaries;
2. Tick the skills it may use (e.g. "code review", "git commit");
3. Click **Publish as shared** so teammates see it in their list and can chat with it directly;
4. In the chat box, type `#` to pick an agent and start a session immediately.

---

## Capability map

### 14 built-in tool groups

| Tool group | What it does |
|---|---|
| Browser | Navigate, click, type, screenshot, extract content (Playwright) |
| File system | Read/write, edit (single/multi/replace-all), list, search, copy, move, delete |
| Git | 26 granular tools: status, diff, log, branch, stage, commit, merge, rebase, push… |
| Script execution | Shell / Lua / Python; long-running processes can be backgrounded with log tailing |
| Web | HTTP requests to fetch page content |
| Semantic search | Index local code and docs, find passages by meaning |
| Context compaction | Compress history on demand to free up token budget |
| Local memory | Write, query and manage long-term memories |
| MCP external tools | Attach external MCP servers and merge their tools into the toolset |
| Orchestration | Split composite tasks into a DAG and run sub-agents in parallel or in sequence |
| Wiki knowledge base | Read/write pages, vector search, health checks (explicitly enabled) |
| Large log analysis | Aggregate overviews, regex search and line slicing with constant memory |
| User interaction | Ask 1–4 multiple-choice questions and wait for answers |
| Visual companion | Show UI sketches, architecture diagrams and option comparisons (CLI needs local Node.js) |

### Permissions and safety

| Mode | Inside the workspace | Outside / sensitive |
|---|---|---|
| Default | No confirmation | Confirmed each time |
| Plan | Read-only, plan only | Nothing written |
| AcceptEdits | Edits without confirmation | Dangerous operations still confirmed |
| BypassPermissions | Everything allowed | Only in isolated environments |

Authorization comes in three scopes: **this call** / **this turn** / **this session**. Deletions never get a permanent pass.

---

## Where config and data live

```text
~/.luban-agent/
├── luban-ai-agent.db            # sessions, messages, users, providers, agents, rules, skills
├── webhost.json                 # host discovery: port, token, process id
├── webhost-cert.pfx             # self-signed HTTPS certificate (CN=LuBanAgent Local)
├── users/<userId>/config.json   # per-user preferences
├── models/                      # retrieval model (bge-small-zh-v1.5)
├── webhost/plugins/             # web-side plugins
└── playwright-driver/           # browser driver

<workspace>/.luban-agent/        # per-project configuration
├── rules/                       # rules
├── skills/                      # workspace skills
├── mcps/                        # MCP configuration
├── temp/                        # temp files and attachments
└── llmwiki-config.json          # knowledge-base configuration
```

Key settings (`LubanAgentWebHost/appsettings.json`):

| Setting | Default | Meaning |
|---|---|---|
| `LubanAgentWeb:Port` | `18080` | Listen port; only one instance per port |
| `LubanAgentWeb:AdminPassword` | empty | Initial password for the built-in admin (min 8 chars); empty means random and printed once |
| `LubanAgentWeb:TimeoutSeconds` | — | Upper bound for synchronous calls; long actions like indexing obey it |

Common flags: `--url` (print the entry again), `--stop` (stop the instance), `--reset-password <user>` (offline password reset), `--http` (plain HTTP), `--port` (another port), `--web-plugins-dir` (another plugin dir), `--version`, `--status`.

---

## Building from source

```bash
dotnet build LubanAgent.slnx                            # build everything
dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj    # run tests

# front end (only if you changed it)
cd LubanAgentWebHost/web
npm install
npm run dev      # dev server with HMR
npm run build    # outputs into wwwroot
```

Stack: .NET 10 / LuBan.AIAgent / Microsoft.Extensions.AI / Terminal.Gui 2.6 / Avalonia 12.2 / SAEA.MVC / SolidJS + TypeScript + Vite / SqlSugar + SQLite / ONNX Runtime / Playwright.

---

## FAQ

| Symptom | Cause and fix |
|---|---|
| Page won't open after start | Check whether the terminal printed the entry; if not, run `--url`; then `--status` |
| Login jumps straight to Providers | Expected: without a model, messages can't be sent. Configure one, then go back |
| Certificate not trusted | The self-signed cert is installed into the current user's trusted roots only; a phone needs manual trust, or use `--http` |
| Forgot the admin password | `--stop`, then `--reset-password yswenli`; the new password is printed once |
| Port already in use | One instance per port: `--stop` first, or use `--port` |
| Indexing stays at 0 | The directory isn't authorized, or candidate files fall outside the authorized roots; authorize, then **Rebuild** |
| Want others to use it | **Profile → Invites** for a one-time invite code; admins manage roles in the user list |
| Data survives uninstall | By design: `~/.luban-agent` is never removed by the installer. Delete it manually if you want it gone |

---

## Related projects

- [LuBan.Framework](https://github.com/yswenli/luban-framework) — framework core
- [LuBan.AIAgent](https://www.nuget.org/packages/LuBan.AIAgent/) — AI agent runtime
- [LuBan.DI](https://www.nuget.org/packages/LuBan.DI/) — dependency injection container
- [LuBan.AIFlow](https://www.nuget.org/packages/LuBan.AIFlow/) — AI workflow engine
- [LuBan.Web.Core](https://www.nuget.org/packages/LuBan.Web.Core/) — web core components

## License

MIT License

## Author

**yswenli** · [GitHub @yswenli](https://github.com/yswenli) · yswenli@outlook.com

If this project helps you, a star is the best support.
