# LubanAgentCli

**An AI agent in a full-screen terminal: SSH in and let it read code, edit files, run commands and search docs.**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](../LICENSE)
[![.NET](https://img.shields.io/badge/.NET-10.0-purple.svg)](https://dotnet.microsoft.com/)
[![Terminal.Gui](https://img.shields.io/badge/Terminal.Gui-2.6-blue.svg)](https://github.com/gui-cs/Terminal.Gui)
[![NuGet](https://img.shields.io/badge/dotnet%20tool-LuBan.Agent.CLI-blue.svg)](https://www.nuget.org/packages/LuBan.Agent.CLI/)

English | [中文](README.md)

---

## Why use it

- You only have a Linux server with no GUI, but you want something to read logs, change config and search code;
- You're debugging inside a container and `docker exec -it` drops you into a shell;
- You're keyboard-first and don't want to jump between browser and terminal.

It shares the **same runtime and the same data** as the web workbench: conversations started here show up in the browser, and models configured in the browser are immediately usable here.

---

## Install

### Option 1 — dotnet tool (recommended)

```bash
# from NuGet
dotnet tool install -g LuBan.Agent.CLI

# or pack from source and install
git clone https://github.com/yswenli/luban-agent.git
cd luban-agent
dotnet pack LubanAgentCli/LubanAgentCli.csproj -c Release -o ./artifacts
dotnet tool install -g LuBan.Agent.CLI --add-source ./artifacts
```

Verify:

```bash
dotnet tool list -g
# Package Id         Version   Commands
# LuBan.Agent.CLI    3.26.x    luban-agent-cli
```

Update and uninstall:

```bash
dotnet tool update -g LuBan.Agent.CLI
dotnet tool uninstall -g LuBan.Agent.CLI
```

### Option 2 — run from source

```bash
dotnet run --project LubanAgentCli/LubanAgentCli.csproj
```

You get the full-screen TUI (an interactive terminal is required; input/output redirection is not supported).

---

## First run: three steps

### Step 1 — add a provider

```text
> /provider -add
Select provider type:
  OpenAI / Azure OpenAI / DeepSeek / Kimi (Moonshot) / Zhipu GLM / Qwen
  Doubao / Claude / Google Gemini / Ollama (local) / MiniMax / ByteDance Ark
  Alibaba Bailian / Tencent Hunyuan / Xiaomi MiMo / Custom OpenAI-compatible

(for Kimi you then pick an API endpoint: CN / global / coding)
✓ Provider 'Kimi' added and saved
  Supported models: k3, k3-256k, kimi-for-coding, kimi-for-coding-highspeed
```

The API key is entered in password mode and never echoed.

### Step 2 — pick a model

```text
> /model -switch
Select provider: Kimi (Moonshot)
Available models (Enter to confirm, first one if you just press Enter):
  k3
  k3-256k
  kimi-for-coding
✓ LLM confirmed: Kimi (Moonshot) - k3
```

### Step 3 — start talking

Just type (the general agent is on by default), or enter it explicitly with `/agi`:

```text
You: list the directories under D:\

[Tool call]: LS
  path: D:\

🤖 D:\ has 6 directories: WorkBench, Projects, Tools, Temp, Backup, Media.
```

---

## Layout and keys

Three areas, top to bottom: **conversation** (scrollable) → **footer** (mode / directory / git / tokens) → **input** (docked at the bottom).

| Key | Action |
|---|---|
| `Enter` | Submit (`/` opens the command palette) |
| `Shift+Enter` | Newline |
| `Shift+Tab` | Cycle permission modes (default → plan → accept-edits → bypass) |
| `Tab` | Toggle chat view / agent task view |
| `Esc` | Cancel the current task; when idle, confirm exit |
| `Ctrl+O` | Open the file picker to add attachments (multi-select) |
| `Ctrl+L` | Redraw the screen |
| `Ctrl+Q` | Quit (warns that a running task will be interrupted) |
| Mouse | Click a block to fold/unfold, wheel to scroll, Shift-drag for native copy |

### Three ways to attach files

1. **`@path`**: write `@D:\work\a.cs` or `@./src/a.cs` in the message; references are resolved at submit time and the message is not sent if one can't be resolved;
2. **`Ctrl+O`**: multi-select from the picker;
3. **Drag and drop**: drop files onto the terminal window and they're queued as attachments.

Limits: at most **5 attachments** per message; images require a vision-capable model; text files up to **50KB** are inlined, **above 50KB** only the path is injected and the model reads it on demand.

---

## Commands

### Management commands

| Command | Short | Purpose |
|---|---|---|
| `/help` | — | Help |
| `/provider` | `/p` | List/add/edit/remove providers |
| `/model` | `/m` | List and switch models |
| `/skill` | `/sk` | Inspect, enable/disable, run skills |
| `/rule` | `/r` | Rules (path protection etc.) |
| `/mcp` | `/mp` | Manage MCP servers |
| `/session` | `/se` | New/list/switch/clear sessions |
| `/work` | `/w` | Workspace management |
| `/llmwiki` | `/lw`, `/rag`, `/rg`, `/wiki`, `/wk` | Knowledge-base management |
| `/stats` | `/st` | Session and token statistics |
| `/mode` | — | Show or switch permission mode |
| `/clear` | — | Clear the current conversation history |
| `/init <description>` | — | Initialize the workspace `AGENTS.md` |
| `/exit`, `/quit` | — | Exit |

### Sub-command short forms

| Short | Full | Meaning |
|---|---|---|
| `-l` | `-list` | List |
| `-a` | `-add` | Add (also `-authorize` alias under `/work`) |
| `-u` | `-update` | Update |
| `-d` | `-delete` | Delete |
| `-s` | `-switch` | Switch (under `/llmwiki` it means `-search`) |
| `-n` | `-new` | New |
| `-c` | `-clear` | Clear session |
| `-t` | `-tools` | List MCP tools |
| `-i` | `-index` | Index a knowledge base |

Examples:

```text
/p -l                     # list providers
/m -s                     # switch model
/work -n D:\MyProject     # create a workspace
/work -s MyProject        # switch workspace
/llmwiki -i *.md          # index Markdown files
/st -days 7               # last 7 days
/st --all                 # across all workspaces
```

> Note the collisions: `-d` always expands to `-delete` (so `/st -d 7` won't work — use `-days 7`), and `-c` always expands to `-clear` (so `/mcp -c` is not `-connect`).

---

## Permissions: see it clearly before you allow it

### Four modes

| Mode | Behavior | Good for |
|---|---|---|
| `default` | Workspace / authorized roots run without confirmation; outside paths, deletions and script execution ask first | Everyday use |
| `plan` | Read-only tools run to produce a plan; writes are only recorded, never executed | Review the plan first |
| `accept-edits` | Edits inside authorized roots (non-delete) run without confirmation; scripts and deletes still ask | Bulk file edits |
| `bypass` | All confirmations skipped (switching requires a second confirmation) | Isolated environments |

### Three authorization scopes

Reading outside the workspace prompts:

```text
⚠ ReadFileAsync
  path=D:\Shared\api-spec.md
  [Y] allow   [N] deny   [A] allow all this turn   [S] allow all this session
```

| Scope | Range | Remembered |
|---|---|---|
| `Y` | This call only | No |
| `A` | Same tool type within this turn | Reset next turn |
| `S` | The whole session | Yes, keyed by the path's root (parent dir for files, itself for directories) |

Two safety boundaries: **an authorized root at a drive root (e.g. `D:\`) is never remembered**; and **deletions are never remembered** — they ask every single time, even after "allow all this session".

---

## Scenario SOPs

### Scenario 1 — read material outside the workspace first

```text
> /work -switch MyProject
✓ Switched workspace: MyProject  root: D:\MyProject

You: read D:\Shared\api-spec.md and implement the matching client
⚠ ReadFileAsync  path=D:\Shared\api-spec.md
> s
✓ Granted session access to D:\Shared
```

### Scenario 2 — plan first, then execute

```text
> /mode plan
You: refactor src/Logging
   ReadFileAsync    ✓ read-only, allowed
   WriteFileAsync   ⏸ recorded as a plan item (not executed in plan mode)
🤖 Plan: 1) extract ILogger 2) batch async flush 3) add unit tests
Switch back to default to run it.
```

### Scenario 3 — build a knowledge base and ask it questions

```text
> /llmwiki -n D:\Docs\Handbook
> /llmwiki -switch Handbook
> /llmwiki -i **/*.md
✓ Indexed: 12 files / 48 chunks
> /llmwiki -search how many permission modes are there
(returns matching chunks with source files)
> /rag                    # chat with the knowledge base (automatic retrieval)
```

### Scenario 4 — attach an external MCP server

```text
> /mcp -add                # interactive: name / command / args
> /mcp -connect github
✓ Connected
> /mcp -tools github
  - list_repos / create_issue / ...
You: open a bug issue in the luban-agent repo
```

### Scenario 5 — check usage

```text
> /st -days 7
```

See sessions, messages, tokens and the most expensive sessions per period — a good signal for when to compact context or switch models.

---

## Config and data

| File | Contents |
|---|---|
| `appsettings.json` (install directory) | Application settings; an `appsettings.json` in the current directory overrides it |
| `~/.luban-agent/users/<userId>/config.json` | Providers, models, skills, rules, MCP, etc. |
| `~/.luban-agent/luban-ai-agent.db` | Sessions and messages (shared with the WebHost) |
| `<workspace>/.luban-agent/` | Workspace-level rules, skills, MCP, temp files |

`userId` comes from `LUBAN_USER_ID` (defaults to `yswenli`). Legacy configs and session databases are migrated on first start.

> CLI and web workbench share data: if the host is running, the CLI attaches to the same instance through the client SDK; if not, it connects using the host's configured port and token.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| Exits immediately / says an interactive terminal is required | The TUI doesn't support redirection; run it in a real terminal |
| Garbled CJK or broken borders | The terminal needs UTF-8 and 24-bit color; Windows Terminal / iTerm2 / modern xterm are fine |
| Chat still says no model after `/provider -add` | You still need to confirm once with `/model -switch` |
| Tool calls keep waiting for confirmation | Check the footer mode; out-of-workspace operations ask every time — use "allow all this session" |
| Deletions always ask | By design: deletes never get remembered authorization |
| Sessions don't appear in the web UI | Make sure both use the same `~/.luban-agent` (did `LUBAN_AGENT_HOME` change?) |

---

## Project layout

```text
LubanAgentCli/
├── App/                 # TUI application and the three-area layout
├── Commands/            # slash commands and sub-command parsing
├── Views/               # conversation, input, dialogs (agent view etc.)
├── appsettings.json     # default settings
└── LubanAgentCli.csproj # packs as a dotnet tool (command `luban-agent-cli`)
```

Stack: Terminal.Gui 2.6 (24-bit TrueColor, alt-screen full-screen), .NET 10, `LubanAgentCore` (runtime, tools, sessions, knowledge bases), `LuBan.AIAgent` (multi-model routing / MCP / orchestration).

---

## Related

- Web workbench: [LubanAgentWebHost](../LubanAgentWebHost/README.en.md)
- Desktop shell: [LubanAgentCodex](../LubanAgentCodex/)
- Repository overview: [root README](../README.en.md)

## License

MIT License · by [@yswenli](https://github.com/yswenli)
