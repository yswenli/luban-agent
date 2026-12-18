# LuBan Agent

**A Complete AI Agent Solution Based on Microsoft Agent Framework**

*One shared core runtime, three ways to use it: command-line TUI + desktop shell (embedded web workbench) + local Agent service*

[![NuGet](https://img.shields.io/nuget/v/LuBan.AIAgent.svg)](https://www.nuget.org/packages/LuBan.AIAgent/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![.NET](https://img.shields.io/badge/.NET-10.0-purple.svg)](https://dotnet.microsoft.com/)
[![Terminal.Gui](https://img.shields.io/badge/Terminal.Gui-2.6.0-blue.svg)](https://gui-cs.github.io/Terminal.Gui/)
[![Avalonia](https://img.shields.io/badge/Avalonia-12.2.1-blue.svg)](https://avaloniaui.net/)

English | [中文](README.md)

---

## 🌟 What is LuBan Agent?

Imagine this: you simply say "Show me what directories are on drive D", and the AI automatically invokes the filesystem tool to list all directories. Then you say "Open Baidu and search for LuBan Framework", and the AI launches a browser and completes the search.

This isn't science fiction—this is **LuBan Agent**.

This repository is the complete LuBan Agent solution, containing a shared core library (with its transport protocol and client SDK), two client forms, a unified local Agent service (WebHost), a Yunxiao web plugin project, and an automated test project:

| Project | Form | Description |
|---------|------|-------------|
| **[LubanAgentCore](LubanAgentCore/)** | Core Library | Agent runtime, tool system, skill system, session storage, LLM Wiki retrieval, workspace management, connectors (including Aliyun DevOps), plugin hosting, transport protocol (DTOs/routes/SSE frames), client SDK (HTTP implementations + child-process launcher) |
| **[LubanAgentCli](LubanAgentCli/)** | Command-line TUI | Full-screen terminal UI based on Terminal.Gui v2 (Claude Code style), installable as a dotnet tool |
| **[LubanAgentCodex](LubanAgentCodex/)** | Desktop Shell | Avalonia + WebView thin shell: shows the WebHost-served web workbench in a native window, so the UI exists once |
| **[LubanAgentWebHost](LubanAgentWebHost/)** | Local Agent Service | Lightweight, high-performance HTTP/SSE host on SAEA.MVC: IOCP completion ports, self-hosted, no ASP.NET Core / Kestrel dependency; exposes chat, session, workspace, Git, knowledge-base, Agent management, plugin and desk-pet capabilities as local endpoints and also serves the web workbench |
| **[LubanAgent.Plugin.YunXiao](LubanAgent.Plugin.YunXiao/)** | Web Plugin | Yunxiao DevOps workbench plugin: connection settings, project list, project bootstrap, PRD splitting, sprint board and task workspace; staged into the web plugin root at build time and appears in the left sidebar once enabled |
| **[LubanAgent.Tests](LubanAgent.Tests/)** | Test Project | MSTest automated tests (connectors, Skill/Rule backends, transport protocol, Git management, token budget, session projection, Agent management, desk pet and the Yunxiao plugin, desktop shell navigation checks, etc.) |

> 📖 For detailed usage of each project, see: [LubanAgentCli README](LubanAgentCli/README.en.md) | [LubanAgentCodex README](LubanAgentCodex/README.en.md)

### Are You Facing These Challenges?

- 😫 Want LLMs to call tools and complete tasks, but struggling with MCP / Function Calling implementation details?
- 😤 Managing Skills, tool registration, and session persistence separately, leading to high maintenance costs?
- 😖 Difficulty switching model providers—rewriting tons of code just to go from Provider A to Provider B?
- 😩 Command line not intuitive enough—want a GUI without rebuilding an entire Agent infrastructure?

**LuBan Agent provides complete AI Agent infrastructure**—all core capabilities live in LubanAgentCore, shared by the CLI and the desktop shell (which simply shows the web workbench). Implement once, run everywhere.

---

## 📸 UI Preview

> Screenshots come from a local throwaway instance; project names, the local user name and internal provider identifiers are pixelated.

![LuBan Agent web workspace overview: project-grouped working directories with expandable session sub-lists and feature entries on the left, and the selected project's session timeline on the right](lubanagent.png)

*First thing you see: the left rail lists working directories by project — searchable, drag-sortable, expanding in place to recent sessions; below them are Agent management, knowledge base, settings, help, about, plugins and any pages contributed by plugins. The right side is the selected project's session timeline, grouped into Today / Yesterday / Earlier with a count on each group header and "time · N msgs" on every row, plus refresh, project file manager and new session up top.*

### Chat: empty state

![Chat empty state: centered start prompt, composer at the bottom with attachment entry and model, permission, reasoning and context budget controls](lubanagent-chat1.png)

*New session empty state: the top bar keeps a tab for every open session (activity dot while a turn runs, attention dot while waiting for confirmation); the composer offers attachments and commands plus per-session model, permission mode, reasoning strength and context budget. Enter sends, Shift+Enter wraps.*

### Chat: history and Markdown rendering

![Chat page: agent reply rendered as Markdown with lists and formatting, back button on the left of the title, token count on the top right](lubanagent-chat2.png)

*Chat page: replies render as Markdown (lists, code and tables format cleanly); the back button returns to the session list, and the top right shows the token window ring (hover for window and cumulative usage), the project file manager and more actions.*

### Chat and workspace side by side

![Chat and workspace side by side: the conversation and composer on the left, the "Project manager" on the right with the workspace tree above and an AGENTS.md preview below, tabs for files, todos and git at the top of the panel](lubanagent-chat-workspace.png)

*Split view: keep the conversation on the left while browsing the workspace on the right — the tree expands, filters and creates files, text can be previewed or opened in the editor, and the panel grows "Files / Todos / Git" tabs depending on the session and whether the workspace has a repository.*

### Knowledge base

![Knowledge base page: three columns, with the current library's pages, files and maintenance entries on the right](lubanagent-llmwiki.png)

*Knowledge base page in three columns: project tree on the left, knowledge-base menu (Mine / Public plus groups) in the middle, pages, files and maintenance entries on the right. Owners can index, rebuild, lint and clear, and open the session bound to this library from a page card or "Chat". Public libraries are read-only and chat-enabled for other users.*

---

## 🖥️ Walkthrough: From Opening the Page to Your First Conversation

No separate web client to install — a browser pointed at `LubanAgentWebHost` is your Agent workspace, and the desktop shell shows exactly the same pages. Below is a tour of each area you'll meet after opening the page, what it does and how to get started.

### ① Entering the workspace

- **From the terminal entry**: once the host is up, the terminal prints an entry address `https://<LAN IP>:18080/e/<code>` and the built-in administrator's initial password (printed only when the account is first created). Opening the short link makes the host resolve the code into the tokenized address, exchange that for a cookie and redirect to a clean URL, which lands you on the login page; sign in with the administrator account to enter the workspace. While the page stays open, the token is renewed automatically by the frontend heartbeat, so no repeated login is needed.
- **Login and registration**: sign in as the built-in administrator `yswenli` first (take the initial password from the terminal, or pin it with `LubanAgentWeb:AdminPassword`) and change it under "Settings → Account". New members can get an invite link from any signed-in user via "Copy invite link" in the user menu (administrators can also generate codes under "Settings → Invites") and use it on the "Register" tab of the login page; registration also accepts an optional desk pet name (2–10 characters, globally unique — filling it in adopts a pet right away), and when you arrive through an invite link the invite code is pre-filled and read-only. Registration without an invite code is not available.
- **Scan the QR code on a phone**: the terminal prints a LAN QR code below the entry address; on a phone joined to the same LAN you can scan it to reach the same instance. The QR code in the About dialog follows the address you are browsing right now (the proxy domain when you come in through a reverse proxy, falling back to the LAN address on localhost). The code encodes only the short link (~40 characters), so the matrix is far smaller than encoding the token: 33 columns × 17 rows in the terminal.
- **Certificate notice**: the local self-signed cert is installed only into the current user's trusted root, so a phone or a first-visit browser may warn that the certificate is untrusted — trust it or bypass the warning. See "[WebHost Access Token and Security](#-webhost-access-token-and-security)" below for details.
- **Interface language**: the globe button left of the palette switches the UI among 14 languages (Simplified/Traditional Chinese, English, Japanese, Korean, Spanish, Portuguese, Italian, Russian, Polish, Turkish, Thai, Azerbaijani and Indonesian). The choice is stored on your account and follows you across devices; while signed out it only affects the current browser.
- **Theme**: the palette button cycles Follow system / Dark / Light; the choice lives in the current browser only.

### ② Top bar: session tabs and global entries

From left to right the top bar holds home, search, session tabs and new session; the user menu, language and theme sit on the right.

- **Home and search**: the house returns to the session list; the magnifier also goes home and drops the caret straight into the left-rail project / session search box.
- **Session tabs**: open sessions stay as tabs and are decoupled from the route — switch to home, knowledge base or settings and the turn keeps running, and clicking a tab brings it back. Tabs show an activity dot for "turn running" and an attention dot for "waiting for tool confirmation". Tabs can be dragged to reorder and the row scrolls horizontally with the wheel; the active tab's title scrolls like a marquee when it does not fit. Closing a tab is only a local leave — the server-side turn continues and reopening the session reattaches; only deleting the session (or the tab pool exceeding 8 and evicting the least recently used instance that has no turn in flight) really ends the flow.
- **New session**: `+` opens a session in the currently selected project; it is disabled when no project is selected.
- **User menu**: your display name and login name, then "Copy invite link" (copies your personal invite link, refreshed automatically the next time after it is used), "Change password" (jumps to Settings → Account) and "Sign out". The built-in administrator also gets "Logs" to browse, download and clean server logs (chunked reading for large files; audit files are read-only).
- **Language and theme**: the globe picks the interface language, the palette picks the theme (see the previous section).

### ③ Home: projects and sessions

You start on the session list: the first project is selected by default and the right side lists its sessions by time.

- **Left rail · Projects**: working directories are grouped by project, and the search box at the top filters by project name or session title; pick a project to see its sessions on the right. Each project row shows its session count — click the chevron (or click the selected project again) to expand its recent sessions in place, with a "View all" link once there are more than 8. The "More" button beside a project offers new session, rename and delete. Projects can be dragged into your preferred order, stored on this machine. Opening a session auto-selects and expands its project in the rail, and tints that session's row with a filled timeline dot until you go back to the session list. The rail can be dragged wider (double-click the splitter to reset), collapses to icons only, and turns into a horizontal strip on narrow phone screens.
- **Unassigned sessions**: history that belongs to no project sits in a separate "Unassigned" group; it is read-only and cannot be continued.
- **New project**: a three-step wizard — pick a source (existing local directory or git repository), choose the location and credentials (pick a subdirectory under the administrator-configured root, browsing level by level, and for git sources enter an HTTPS URL and Verify it; a manually entered username and token are saved into Git credentials automatically once verification passes, and are filled in next time for the same host), then confirm source, root, target path and credentials. If the target directory already exists you are first asked whether to reuse it (with the risk spelled out) rather than silently overwriting; if the directory is already registered by another user you are asked "this workspace is in use — share it?" and, once confirmed, both users work in the same physical directory (separate sessions and config, but file changes are visible to each other). Where new projects may live is limited by the machine-wide workspace-roots allowlist (default `~/.luban-agent`, maintained by an administrator under Settings → Workspace roots); regular users can only choose, not edit the roots. SSH URLs are not supported yet.
- **Right side · Session list**: the header carries the project badge, name, path (with a git marker), total session count, then refresh, the project file manager and "New session". Sessions are grouped into Today / Yesterday / Earlier, each group header showing its count and each row showing the title plus "time · N msgs"; the "More" menu offers rename and delete (unassigned sessions only offer delete).
- **Project file manager**: the home page can also slide out the current project's file panel, sharing the same panel and width as the chat page (see "Chat and workspace side by side" below).

![New project wizard, step one: choose between "Existing directory" and "Git repository", optionally name the project](lubanagent-newproject.png)

*New project: the first of three steps only asks for the source and a name — a directory already on disk, or a git repository cloned from an HTTPS URL into a subdirectory of the root.*

### ④ Chat: hand your idea to the Agent

Open a session to reach the chat page; the composer sits at the bottom.

- **Send and wrap**: press `Enter` to send and `Shift+Enter` for a line break; drag-and-drop and paste are supported. `↑` / `↓` recall your local send history and `Esc` leaves history browsing.
- **Left of the composer**: the "+" menu offers three items with shortcuts — "Screenshot" `Ctrl+Shift+C`, "Images and files" `Ctrl+Shift+F`, "Commands" `Ctrl+Shift+/`.
- **Screenshot annotation**: picking "Screenshot" captures the screen, and once you drag a region you can annotate it — rectangle, ellipse, three arrow styles (thin tail, wedge tail, double-headed), pen, mosaic and text, with colour, stroke, fill, font size and mosaic block size, plus undo (`Ctrl+Z`), cancel (`Esc`) and done (`Enter`); the composite PNG joins the current turn as an attachment. Screen capture requires a secure context (https or localhost); otherwise the item is marked "needs https" and disabled.
- **Draft optimisation**: the sparkle button at the top-right of the composer rewrites the current draft into a clearer request (via `/agent/optimize`, no tools and no session history) and puts the result back in the box.
- **Per-session toggles**: below the composer you can switch the session's model, permission mode, reasoning strength and context budget tier; the context control only appears when the model window is known. On single-tier models it opens the model's context window editor (a model capability shared by all sessions); multi-tier models pick a budget tier. These affect only the current session.
- **Three states of the send button**: idle it sends; while a turn is running with text in the box it becomes "Add to send queue" (sent automatically when the turn ends, marked "Queued" in the thread, with retry / cancel on failure); while a turn is running with an empty box it becomes "Stop this turn".
- **Skills and commands**: type `@` to bring up the available skill picker (enabled items only, filtered by id / name / description / category, `↑`/`↓` to choose, `Tab`/`Enter` to insert); type `/` for the slash-command menu with descriptions and usage. The inserted `@skill` text is only text — the model decides whether to invoke it.
- **Attachments**: up to 5 per turn; upload progress and failures are listed above the composer and images can be opened full size; over-limit or unsupported types are reported, and large images are downscaled in the browser first.
- **Process visibility**: reasoning and tool calls appear as collapsible blocks with a shimmer while running, and each turn ends with a summary of reasoning count, tool count and elapsed time. Tool cards show arguments, result summary, status and duration, and are marked "waiting for confirmation" when applicable. Code blocks can be copied in one click or previewed in a dialog (`Ctrl+click` opens a new tab), and automatic retries are reported in place (attempt number and the maximum).
- **Long-running tool panel**: when a tool in the current turn runs longer than a minute, a "N tools running" panel appears; expand it to see start times and arguments and stop individual tools — only that call stops, the turn continues and the model receives a "stopped by the user" result.
- **Sub-agent progress**: orchestration shows a sub-agent panel with per-subtask status and activity, and each sub-agent can be ended on its own while the rest continue.
- **Plan and compaction**: plan mode adds a plan strip at the top; automatic context compaction inserts a divider marked "compacting / compacted / compaction had no effect".
- **Interaction confirmations**: tool calls that need approval show a dialog with "Allow / Allow for this turn / Allow for this session / Deny" and a countdown (timeout counts as deny); confirmations raised by an orchestration sub-agent are labelled "From orchestration node".
- **Interactive questions**: questions appear step by step (x of y) with single choice, multi-select and a custom "Other answer", plus previous / next / submit on the last step, skip, and an auto-skip countdown; the turn continues after you answer.
- **History and page actions**: long sessions offer "Load earlier" at the top; the back button returns to the session list, and the top right holds token usage, the project file manager and "More" (rename session, clear messages, delete session). Clearing messages cancels the running turn first and asks for confirmation.

### ⑤ Chat and workspace side by side

The chat page can sit beside the workspace: keep reading the Agent's replies, reasoning and tool calls on the left while browsing or editing workspace files, todos and Git changes on the right.

- **Open and collapse**: click "Project file manager" in the title bar to slide the "Project manager" panel out on the right; close it with the × in the panel or "Close workspace", and drag the splitter to resize (double-click to reset). Once opened, the panel stays mounted, so collapsing and reopening keeps the tree and open tabs.
- **Tabs**: "Files / Todos / Git" appear on demand — Todos is always present in normal sessions (knowledge-base sessions do not have the tool, so it is hidden) and is selected automatically while a turn runs or the list is incomplete; Git appears only when repositories are found in the workspace. Tabs use an icon plus a hover tooltip and support left/right arrow switching; the Git tab carries a badge when conflicts remain.
- **File tree**: folders expand and collapse by level; the filter box does a fuzzy search across the whole workspace (triggered by Enter or the search button, up to one million files, with a total count and an "too many entries" hint); you can toggle "Show ignored directories" and refresh the current tree; the tree width is draggable. Toolbar actions create files and folders, rename, move up one level and delete (deleting moves entries into the workspace temp directory, so they can be recovered), and files can be dragged into a folder to move them.
- **Preview and editing**: text, images, audio and video preview in place (text up to 2 MB, images up to 10 MB; anything larger or unsupported is reported with a hint to open it locally); text files open in the editor (lazily loaded) with multiple tabs, unsaved markers, find / replace (match case, previous / next / replace all, match count) and save confirmation; if the file changed on disk you are warned and can reload or overwrite; tabs can be closed individually or to the left / right / all, with a confirmation when anything is unsaved. Images toggle between fit-to-window and actual size, and the preview area can copy content (or the path for non-text files) and download the file.
- **Todos**: list the session's task items by Pending / In progress / Completed with completion counts, read-only and converging on the server-side truth in real time.
- **Git management**: group staged, unstaged, untracked and conflicted files by repository, showing branch, detached HEAD and ahead / behind counts; open a file for a dual-line-number diff with added / removed counts, tick files and write a commit message (or let the model draft one from the diff), then commit, pull, push or switch branches; the conflict view resolves block by block (take left / take right / keep both) or takes one side for all, marks resolved or aborts the merge, each with a confirmation. The repository list width is draggable.
- **Two-pane sync**: while the conversation runs on the left, related files can be looked up on the right; relative links and images in a session also open in this panel.

![Git tab: a repository card with branch and ahead / behind counts next to pull and push, changed files grouped as unstaged and untracked with checkboxes and change states, and a commit box at the bottom](lubanagent-git.png)

*Git management: each repository in the workspace gets its own card with branch, ahead / behind and per-group counts; ticking files stages them for this commit, and the message can be typed or drafted by the model from the diff.*

### ⑥ Agent management: turn recurring roles into assets

The "Agents" entry in the left rail opens a two-pane page (the splitter can be dragged). The left pane groups your own Agents and Agents shared by others, with "New Agent" at the top; the right pane shows the Agent detail or the conversational creator.

- **Create by chatting**: describe what the Agent is responsible for and how it should answer; the draft card fills in the name, group, definition and capability links as the conversation goes. You can also skip the chat and fill the card in directly. The Agent appears in the rail as soon as you save.
- **Detail and usage**: definition, linked skills / MCP servers / connectors (marked as enabled, disconnected or author-environment), default project / model, plus turns, sessions, cumulative tokens and recent sessions.
- **Start a chat**: creates a session under the default project and records the Agent as its source; every turn appends the definition to the system prompt without replacing the base persona. When the Agent is shared or the default project is unavailable, pick a project first.
- **Switch inside a session**: type `#` in any normal session's composer to open the Agent picker (your own + those shared with you). Selecting one switches the current session to that Agent from the next turn on; "Use the default Agent" clears it. Switching does not change the session's model or generation settings; switching to a shared Agent asks for confirmation, and knowledge-base sessions are not supported.
- **Groups and renaming**: groups can be renamed or deleted (members fall back to Ungrouped), and Agents can move between groups; rename/move only touches metadata and never rewrites the definition or capabilities.
- **Sharing boundary**: the author can publish an Agent to everyone; others get read-only access and can copy it into their own Agents. A shared definition runs with the viewer's own tools and credentials, and starting a chat asks for confirmation. Unpublishing stops its definition from being injected into other users' existing sessions.
- **v1 boundaries**: capability links are declarative and displayed, not enforced as a permission boundary; knowledge-base workspaces do not support Agent sessions; the CLI / desktop client do not inject Agent definitions.

### ⑦ Knowledge base: let the Agent read your docs

Feed your scattered documents into a library, and the Agent retrieves relevant passages before answering.

- **Manage libraries**: create, rename (display name only), move between groups or delete libraries in the middle column; deleting also clears that library's sessions, index and `.luban-agent` config, while the files on disk are untouched.
- **Public and grouped**: libraries are private by default; the owner can make their own library public, and an administrator can unpublish someone else's public library. The middle column splits into **Mine** (all your libraries, with a Public tag where applicable) and **Public** (libraries shared by other users), each grouped and collapsible. Another user's public library is read-only: you can view stats/files and open a read-only chat, but cannot index, rebuild, clear, rename or browse the owner's directory.
- **Pages and stats**: a single metric bar shows wiki pages, indexed files, indexed chunks and the "All indexed" state; authorize the directory first if the owner has not done so, otherwise the Agent cannot read or write it.
- **Browsing pages**: wiki page cards (type, summary, chunk count and updated time) fill the main column; click a card to read the page. Owners can also open indexed files directly.
- **Index and maintenance**: the "Index maintenance" panel on the right holds the file match pattern (e.g. `**/*.md`), "Index", "Rebuild", "Lint" and "Clear index" (files on disk remain and can be re-indexed).
- **Chat**: "Ask this knowledge base" on the right opens a session bound to this library (disabled before indexing completes) with retrieval augmentation applied automatically.

### ⑧ Plugins: extend the workspace

The plugins page manages extensions under the web plugin root (separate from the desktop client's plugin directory) and is an overlay closed with `Esc` or the × in the corner.

![Plugins page: the installed list on the left, and on the right the enable / upgrade / uninstall actions, ID and version details, plus the skills, MCP services and page entries the plugin provides](lubanagent-plugins.png)

*Plugin details: ID, version, author and status at a glance, with the skills, MCP services and page entries it provides listed below — page entries are mounted at the bottom of the left rail.*

- **Install**: click "Install plugin" and upload the selected ZIP; the page shows the package layout, a minimal `plugin.json` example and the limits (manifest at the archive root or a single top-level folder, ≤ 32 MB per package, ≤ 128 MB unpacked, `webPage` must live under the package's `web/`). It enables automatically once installed; use "Upgrade" when the same ID already exists.
- **Manage**: installed plugins can be disabled or re-enabled; "Upgrade" installs a new ZIP over the old one; "Uninstall" removes the plugin directory and state record (files still locked by a loaded assembly are cleaned up on the next host start). Built-in plugins cannot be upgraded or uninstalled.
- **Details**: the detail area shows the plugin's ID, version, author, status and last enable error, along with the skills, MCP services and page entries it provides; a plugin with a page entry appears at the bottom of the left rail once enabled (served in a same-origin iframe, only entries whose page is available are listed).
- **Isolation**: skills contributed by a plugin are written into the current workspace (the desktop client sees them too when it opens the same workspace), MCP only lives in the current Web process, and plugin pages are same-origin with the host — install only trusted packages.

### ⑨ Settings: fourteen tabs for global and workspace config

Settings is an overlay above the current view; close it with ×, `Esc`, or a backdrop click to return to where you were. The left navigation has two groups, **Global** and **Mine**, with a "Search settings" box filtering tabs by name; tabs that need a scope show a selector in the header where you can switch between **★ Global** and each workspace, and non-administrators get a read-only view when the scope is Global.

![Settings overlay: fourteen tabs in the Global / Mine groups with a search box on the left, and the selected tab on the right (shown here: session stats and workspace cache cleanup under Data & usage)](lubanagent-settings.png)

*Settings: fourteen tabs in two groups on the left, the tab's content on the right, and the scope noted under each title — read-only for non-administrators on ★ Global.*

| Tab | What you can do |
|-----|-----------------|
| **Users** (admins only) | List every account with last login and lock state (5 consecutive wrong passwords lock it for 30 minutes); reset a member's password (one-time new password), unlock manually, delete users; the built-in administrator can assign the administrator / standard role directly from a dropdown (not your own role); the built-in administrator and yourself are excluded — use the Account tab to change your own password |
| **Invites** (admins only) | Generate one-time registration invite codes (1–30 days, default 7), inspect usage and who redeemed them, revoke unused codes, delete records, and copy the code or invite link |
| **Workspace roots** (admins only) | Maintain the machine-wide allowlist of absolute paths where new projects may be created (shared by every user); add, edit or remove entries, each must be an existing absolute path, and at least one must remain; removing one does not affect already-registered workspaces |
| **Skills** | Create skills or import a ZIP, managed per global / workspace scope; the left side groups by category and the right edits name, category, description, trigger words and body — saving only rewrites frontmatter and never moves the directory |
| **Rules** | Add file-based rules: action type / target glob, allow or deny, priority and enabled state, with an optional guidance body |
| **MCP servers** | Add an MCP server with transport stdio (local process), http (Streamable HTTP) or sse (legacy HTTP+SSE); stdio takes a launch command and arguments, http/sse take a server URL, and both accept headers and environment variables (one KEY=VALUE per line) |
| **Account** | Change your display name, interface language and password (changing it invalidates old logins on other devices); the danger zone deletes your account (current password required, Git credentials removed, workspaces and files on disk kept) |
| **Git credentials** | Store the HTTPS username and password / access token per repository host for clones and pulls; one record per user per host, saving again overwrites it; the password is stored in plaintext in the local database, and administrators can view and delete every user's credentials |
| **Providers** | Configure built-in or custom OpenAI-compatible providers: a built-in preset fixes the ID and base URL (a few need an endpoint entered manually), while "Custom" lets you fill in ID, display name, API key, base URL, network timeout and custom models; keys are only ever returned masked |
| **Models** | Browse models per provider, refresh the list, set the default for new sessions, and add / rename / delete custom models; each model keeps a capability profile — reasoning tiers (unknown / not supported / explicit tiers) and context window (which derives the budget tiers in the composer) |
| **Workspace** | Authorize the workspace directory, generate its config directory, and initialise `AGENTS.md`: agent name, output mode (full / lite), business scenario (required), capability list, tools / APIs and extra notes, with an overwrite switch; the result can be edited and saved again or its verification prompt copied |
| **Notifications** | Toggle the three sound cues — task complete, action needed, chat error — with a preview; preferences sync per account (local cache for first paint) |
| **Desk pet** | Adoption and rename (globally unique), species and breed, size, sound and volume, power saving, autonomous behaviour and rotation rate, idle timeline, click / eye-tracking / petting / tail / drag / edge-snap switches, reaction strength, landing shadow and frame rate; the online pet list can send a "play together" invite |
| **Data & usage** | Session count, message count, cumulative and daily-token stats, defaulting to today with a switch for today / last week / last month / all; clear session data for all workspaces or one workspace (knowledge base content is not deleted); a workspace cache cleaner reports temp files, unreferenced and referenced attachments per workspace by retention period (1 / 7 / 30 days or none), leaves referenced attachments untouched by default (explicitly ticking them is irreversible), and previews reclaimable space before cleaning |

### ⑩ Help and About

- **Help**: open "Help" in the side bar to render the repository README inside a dialog; commands, configuration and endpoints stay in sync with the host build.

![Help dialog: subtitled "LuBan Agent README (synced with the host build)", rendering the whole document from badges and intro through the project table](lubanagent-help.png)

*Help: what you read here is the repository README — badges, project table, commands and endpoints all follow the host build, with no separate docs to open.*

- **About**: shows the entry QR code along with the host version, LuBan.AIAgent framework version, .NET runtime, operating system, listening address, data directory, repository URL, author and license.

![About dialog: the entry QR code on top, then rows for host version, framework version, .NET runtime, OS, listening address, data directory, repository, author and license](lubanagent-about.png)

*About: scan the code to open this instance on your phone; the rows below list host version, framework version, runtime, OS, listening address and data directory — the first place to look when troubleshooting.*
- **When the host is unreachable**: the boot-failure screen also offers Help and About; the README cannot be fetched then, so built-in steps (reprint the entry, restart the host, reset the password, stop the instance, change the port) and a security note take its place.

---

## ✨ Core Features

### 🤖 Multi-Model Routing
- **20+ AI Provider Support**: OpenAI, Azure, DeepSeek, Kimi, GLM, Qwen, Doubao, Claude, Gemini, Ollama, MiniMax, Volcengine Ark, Alibaba Bailian, Tencent Hunyuan, Xiaomi MiMo, Baidu ERNIE, xAI Grok, Baidu Qianfan, Tencent TI Platform, Huawei Pangu, AWS Bedrock, OpenRouter, plus custom OpenAI-compatible APIs
- **Unified `provider:model` Format**: Switch models with one command, no code changes needed
- **Dynamic Routing**: LuBanChatClient automatically dispatches to the corresponding provider based on prefix

### 🛠️ 14 Built-in Tool Groups
| Tool Group | Capabilities |
|------------|--------------|
| 🌐 **Browser Tools** | Navigate, click, type, screenshot, get content (powered by Playwright) |
| 📁 **FileSystem Tools** | Read, write, edit (single/multi/replace-all), list, search, copy, move, delete; allowed directly inside the workspace, paths outside require confirmation |
| 🌿 **Git Tools** | Status, diff, log, branch, stage, commit, merge, rebase, push — 26 fine-grained tools in total |
| 🔧 **Script Execution Tools** | Execute Shell, Lua, Python scripts; start long-running processes with `runInBackground` (`BashOutput` to read logs, `KillShell` to stop) |
| 🌍 **Web Tools** | Send HTTP requests to fetch web content |
| 🔍 **Semantic Retrieval Tools** | Index local code/documents and search by semantic similarity |
| 🗜️ **Context Compaction Tools** | Compact the current session's conversation history to free token budget (LLM-invocable) |
| 🧠 **Local Memory Tools** | Store, query, and manage long-term memory |
| 🔌 **MCP External Tools** | Connect external MCP servers and merge their tools into the Agent toolset |
| 🧩 **Orchestration Tools** | Decompose composite tasks into a DAG and dispatch SubAgents in parallel/serial |
| 📚 **Wiki Knowledge Base Tools** | Read/write/delete wiki pages, vector search, health check (opt-in) |
| 📜 **Log Analysis Tools** | Aggregate overview, regex search, and line slicing for large log files with constant memory (enabled by default) |
| 📨 **User Interaction Tools** | Ask 1–4 multiple-choice questions (2–4 options each, optional multi-select plus an "Other" free-text field) and wait for answers; enabled by default, usable by sub-agents/orchestration nodes too, and a skip returns "cancelled" |
| 🖼️ **Visual Companion** | Product built-in: a browser panel for UI sketches, architecture diagrams and option comparisons; writing HTML into the returned `screen_dir` displays it instantly, and user clicks land in `state_dir/events`. The web host serves the panel on its own HTTP port; the CLI/desktop host runs a local Node process (Node.js required, and the whole group is not injected when it is missing) |

> Counting note: the 14 rows above list user-facing capabilities; "MCP External Tools" means merging the tools of external MCP servers into the tool set rather than a standalone tool group. The framework actually registers 16 tool groups, the product adds the `visual` companion group, and 4 management-only groups are not listed separately: `SkillToolGroup` (list/load skills), `SkillManageToolGroup` (write/delete skills), `McpManageToolGroup` (write/delete MCP configs) and `ConnectorManageToolGroup` (connector management); see "Conversational Skill/MCP Management" and "Configuration" below.

### 🎯 Skill System
- Ten core built-in skills (Brainstorming, Code Review, Documentation, Refactoring, Test Generation, Code Explanation, Debug Assistant, Git Commit, Skill Discovery, AGENTS.md Generation), plug and play
- **Built-in superpowers pack**: 15 process skills (brainstorming, TDD, systematic debugging, subagent-driven development, parallel agents, writing/executing plans, git worktrees, code review, writing skills, etc., MIT upstream) shipped inside the assembly and seeded into `<workspace>/.luban-agent/skills` on workspace init; only copies seeded by the host and left unmodified are overwritten — user edits are kept and deletions are not restored
- **File-based Skills**: Define custom Skills via SKILL.md files, compatible with OpenCode format, auto-loaded from project-level or user-level directories
- **Conversational Management**: Create, use, and manage Skills and MCP servers through natural language conversation without manual config editing

### 🗣️ Conversational Skill/MCP Management
Operate through natural language—zero learning curve:

| Feature | How to Use |
|---------|------------|
| List Skills | "List all available Skills" |
| Use Skill | "Use the code-review-v2 Skill" |
| Create Skill | "Create a Skill named my-helper, described as general-purpose assistant" |
| Create MCP | "Add an MCP server named my-api, command is node server.js" |

**Features**:
- ✅ Workspace skill files can override same-id built-in Skills (files take precedence over built-ins and config custom Skills); pure built-ins (no same-id directory) cannot be deleted, keeping the system stable
- ✅ The settings list groups by `category`, shows `name` as the primary text and the directory name underneath; saving only rewrites frontmatter and never moves the directory
- ✅ Skills can be imported from a ZIP (entries matching `<directory>/SKILL.md`; a same-name directory is replaced by the imported content)
- ✅ Write/delete operations require user confirmation, preventing accidental operations
- ✅ Changes take effect automatically in the next conversation turn, no restart needed
- ✅ Skill ID validation to prevent injection attacks

**Storage Locations**:
- Skill: `<workspace>/.luban-agent/skills/<skill-id>/SKILL.md`
- Built-in pack seed manifest: `<workspace>/.luban-agent/skills/.seeded-superpowers.json` (per-file hashes; used to tell host-seeded copies from user edits)
- MCP: `<workspace>/.luban-agent/mcps/<mcp-name>.json` (external MCP; in-process connector MCPs are resolved from the config.json declaration and never land here)
- Connector enablement: `<workspace>/.luban-agent/connectors/<name>.json`

### 📎 Attachment Support (Images + Text Files)
- **Two attachment kinds**: images (PNG/JPEG/GIF/WebP/BMP/TIFF/HEIC, requires a vision model) and text files (code, config, logs, etc.)
- **Multiple input paths**: CLI supports `@path` references, the `Ctrl+O` file picker, and terminal drag-and-drop; the web workbench (also what the desktop shell shows) uses the composer's "+" menu for images and files, and also accepts drag-and-drop and paste
- **Screenshot annotation**: in the web workbench, "+ → Screenshot" (`Ctrl+Shift+C`) captures the screen, lets you mark it up with rectangles, ellipses, three arrow styles, a pen, mosaic and text, and adds the result as an image attachment (requires https or localhost)
- **Size tiers**: up to 5 attachments per message; text ≤50KB is inlined into the message, >50KB injects only a path hint so the model can read it on demand with file tools; **`.log` attachments (50KB–1GB) are streamed into an aggregated overview** (level distribution/time range/top error signatures), and the model then drills down on demand with the `log` tool
- **Image preprocessing**: locally resized (max edge 2000px) then sent as base64 `DataContent`; automatically blocked with a prompt when the current model lacks vision
- **Lightweight persistence**: sessions store only paths and metadata (no base64); history replays rebuild from disk or show placeholders

### 🛡️ Security & Rule Engine
- **Path Access Rules**: Paths inside the workspace are allowed directly; paths outside the workspace are allowed after user confirmation
- **Dangerous Operation Confirmation**: Require user confirmation before out-of-workspace access, write, delete, or execute operations, with this-time/turn/session grant tiers
- **Custom Rules**: Support wildcard matching for flexible tool behavior control

### 💾 Session Persistence
- Conversation history automatically saved to SQLite database
- Long conversation compression (SummarizingChatReducer) ensures context is never lost
- Session statistics and Token counting at a glance

### 🔌 MCP Protocol Support
- Built-in filesystem MCP client
- Hot-loading support for external MCP servers
- Standard JSON-RPC protocol, seamlessly integrated with the ecosystem

### 🎭 Reusable Agents
- **Create by chatting**: describe the role and the draft card fills in name, group, definition and linked capabilities; every field stays editable before saving
- **Groups and naming**: grouped in the left pane, with rename, move and batch group rename; name uniqueness is scoped to one user and one group
- **Detail and usage**: definition, linked skills / MCP servers / connectors, default project and model, plus turns, sessions, cumulative tokens and recent sessions
- **Sharing**: publish as read-only to everyone; others can copy it. A shared definition runs with the viewer's own tools and credentials, with an explicit warning before use
- **Invocation**: starting a chat binds the session to the Agent and appends its definition to the system prompt every turn; knowledge-base workspaces are not supported

### 🧩 Multi-Agent Task Orchestration
- **Composite Task Decomposition**: Main Agent automatically identifies complex tasks and decomposes them into DAG task graphs
- **Serial/Parallel Hybrid Orchestration**: Layer-based topological sort, parallel within same layer, serial across layers
- **SubAgent Scheduling**: Each DAG node executed by independent SubAgent with tool group isolation
- **Context Passing**: Nodes reference predecessor outputs via `{dep:xxx}` placeholders
- **Memory Context Injection**: The orchestration entry builds workspace long-term memory and rule context once, then injects it into every SubAgent's system prompt
- **Orchestration Extensions**: workspace `.luban-agent/plans/*.json` for task templates and `.luban-agent/roles/*.json` for custom SubAgent roles

### 📂 Workspace & Knowledge Base
- **Workspace Isolation**: Each workspace has its own root directory, session history, and configuration directory (`.luban-agent/`)
- **Stable Workspace ID**: The workspace ID is derived from the normalized root path, so the CLI and the web workbench (desktop shell included) yield the same ID for the same directory and thus share long-term memory across hosts
- **LLM Wiki Knowledge Base**: Special workspace type supporting file indexing and semantic retrieval with auto-retrieval-augmented Q&A; grouping/visibility live in the separate `ai_llmwiki_meta` table, leaving the workspace table untouched
- **Unique knowledge-base address**: projects and libraries share root-path deduplication, so the same physical directory cannot be registered as both a project and a library
- **Vector Store Isolation**: Index data from different workspaces is completely isolated
- **Path Authorization Management**: Paths inside the workspace are allowed directly; paths outside the workspace are allowed after user confirmation, with grants remembered per path root (this-time/this-turn/this-session tiers)

### 🐾 Desk Pet (Web Workbench)
- **Full 3D pet**: 5 cat and 5 dog breeds with independent fur colors and rim lighting; walking, running, hunting, feeding, bathing, sleeping and other motions; recorded sounds take priority and fall back to synthesized audio when a clip is missing
- **Autonomous behavior**: an idle timeline advances from dazing to boredom, wandering and sleep; sleep is terminal and needs user interaction to wake; pet actions can be driven by PetReact intents when the pet's name is mentioned in chat
- **Interaction**: zone-specific single/double-click reactions, long-press and wheel petting, tail pranks, drag shake and landing sounds; eyes follow the cursor
- **Singing, dancing and name commands**: right-click the pet to sing or dance; type "<pet name>, sing/dance/run/walk/bark/exit/hide/show/stop/mute" in the composer and the pet performs immediately (handled locally, not sent to the model)
- **Interaction reminders**: while normally displayed, a random tip bubble appears above the pet every 30–60 seconds (feeding, chatting by name, petting, zone-specific taps, bathing, inviting a friend, edge docking, settings, singing, dancing, name commands); suppressed while docked, paired, asleep, in dialogs or moving, and filtered by the interaction, friends, edge-docking and position-lock toggles
- **Edge docking**: dragging to a screen edge docks and silences the pet; it re-anchors when the viewport resizes instead of staying at the old edge
- **Nameplate**: nicknames above both your pet and visitors, with dark outline and backing for legibility on light or dark fur; hidden with the pet when docked
- **Online friends**: visible across users on the same host, with position and appearance reported every 8 seconds; invite other pets from the online list
- **Play together**: invites last 60 seconds with a countdown, and unanswered unexpired invites survive a page refresh. On acceptance the inviter's screen shows the other pet as a **full 3D model** with its nameplate; the two take turns leading playful actions (a synchronized beat and a heart/note bubble every third turn), then the scene tears down after about a minute. The visitor is always silent and the owner cannot interrupt the scene; the invitee's pet leaves and returns with the same exit/entrance animation as showing or hiding the pet
- **Offline & power saving**: silent degradation when signed out or the host is unavailable; power saving is on by default, stopping rendering on window blur and pausing rendering plus heartbeat while the page is hidden (users who explicitly turned it off keep their setting)
- **Settings**: the Desk Pet tab in Settings manages species, breed, scale, volume, FPS cap, idle thresholds, interaction switches and edge docking; changes apply immediately

> Friends and "Play together" are visible only **within one host process** — multiple instances do not see each other. Invites and presence are short-TTL, in-memory state and are not persisted. Pet nicknames live in the server-side profile, scoped to the signed-in user.

---

## 🚀 Quick Start

Two paths: **install a package** (for end users — the .NET runtime is bundled, ready to run) or **run from source** (to hack on the code). Packages currently cover the local service host, WebHost; the CLI and desktop shell run from source, see Path 2.

### Path 1: Installer Packages (Recommended)

Grab the package for your platform from [Releases](https://github.com/yswenli/luban-agent/releases). All three are self-contained .NET 10 builds — no SDK required — and bundle the 52 MB retrieval model (`bge-small-zh-v1.5`), so the first launch needs no download.

Current version **3.26.12.181** — direct links (120–150 MB):

- Windows 10/11 x64: [LubanAgentWebHost-3.26.12.181-win-x64.msi](https://github.com/yswenli/luban-agent/releases/download/v3.26.12.181/LubanAgentWebHost-3.26.12.181-win-x64.msi)
- Ubuntu 22.04+ / Debian 12+ x64: [luban-agent-webhost_3.26.12.181_amd64.deb](https://github.com/yswenli/luban-agent/releases/download/v3.26.12.181/luban-agent-webhost_3.26.12.181_amd64.deb)
- macOS 12+ (Apple Silicon): [LubanAgentWebHost-3.26.12.181-osx-arm64.tar.gz](https://github.com/yswenli/luban-agent/releases/download/v3.26.12.181/LubanAgentWebHost-3.26.12.181-osx-arm64.tar.gz)

Older versions, `SHA256SUMS` and release notes live on the [Releases](https://github.com/yswenli/luban-agent/releases) page; verify the checksum after downloading.

| Platform | Package | Install |
|---|---|---|
| Windows 10/11 x64 | `LubanAgentWebHost-<version>-win-x64.msi` | Double-click, or `msiexec /i LubanAgentWebHost-<version>-win-x64.msi` |
| Ubuntu 22.04+ / Debian 12+ x64 | `luban-agent-webhost_<version>_amd64.deb` | `sudo apt install ./luban-agent-webhost_<version>_amd64.deb` |
| macOS 12+ (Apple Silicon) | `LubanAgentWebHost-<version>-osx-arm64.tar.gz` | Unpack, then `sudo ./install.sh` (`PREFIX=~/.local ./install.sh` avoids sudo) |

Where things land:

- **Windows**: per-user install into `%LOCALAPPDATA%\Programs\LubanAgent`, no UAC prompt, with a Start-menu entry "Luban Agent WebHost".
- **Linux**: program in `/opt/luban-agent`, data in `/var/lib/luban-agent`, registered as `luban-agent-webhost.service` under a dedicated `luban-agent` system user; runtime flags live in `/etc/default/luban-agent` (`--http --port 18080` by default). `apt remove` keeps data, `apt purge` deletes it.
- **macOS**: program in `/usr/local/lib/luban-agent`, launcher at `/usr/local/bin/luban-agent-webhost`; add `--agent` to also register a LaunchAgent so it starts at login. If you previously installed or ran it with `sudo`, `~/.luban-agent` may be owned by root and a normal user launch fails with `unable to open database file` / `Access denied` — rerun `sudo ./install.sh` (it fixes ownership) or run `sudo chown -R "$(id -un)" ~/.luban-agent`.
- **Data root**: the Windows/macOS packages do not override `LUBAN_AGENT_HOME` — database, certificates and plugins stay in `~/.luban-agent`, shared with the CLI and desktop shell, and survive uninstall.

#### First start and sign-in

Windows: open the Start-menu entry. Linux: `systemctl start luban-agent-webhost`. macOS: run `luban-agent-webhost --http --port 18080`.

The host prints the browser entry and the built-in administrator `yswenli`'s initial password (printed once only; on Linux find it in `sudo journalctl -u luban-agent-webhost | tail -50`). Open the entry and sign in. Forgotten the password? Stop the instance and run `LubanAgentWebHost --reset-password yswenli`.

Transport depends on the launch arguments: the Linux service always runs `--http` and leaves TLS to a reverse proxy; on Windows/macOS the default is self-signed HTTPS (certificate at `~/.luban-agent/webhost-cert.pfx`, installed into the current user's trusted root on startup — `--no-trust-cert` disables that, `--cert-path` relocates it), and `--http` switches to plain HTTP. Browser tokens renew while the page keeps sending requests (the UI pings every 60 seconds and immediately on wake), and a terminal/QR entry — or a sign-in with "Keep me signed in" — stays valid for 24 hours after the last activity; registration requires an invite code (any user can fetch one from "Copy invite link" in the user menu).

> Package layout, uninstall steps and known limitations (unsigned builds, x64/arm64 only) are documented in [`docs/发布手册-WebHost三平台安装包.md`](docs/发布手册-WebHost三平台安装包.md) (Chinese).

### Path 2: Run from Source

#### Prerequisites

- [.NET 10.0 SDK](https://dotnet.microsoft.com/download) or later
- The desktop shell (LubanAgentCodex) additionally needs a browser engine: WebView2 Runtime on Windows, WebKitGTK 4.1 or WPE on Linux, system WKWebView on macOS (see the [LubanAgentCodex README](LubanAgentCodex/README.en.md))

#### 1. Clone the Repository

```bash
git clone https://github.com/yswenli/luban-agent.git
cd luban-agent
```

#### 2. Prepare the Playwright Browser (Installed Automatically on First Use)

Browser drivers are installed on demand into `~/.luban-agent/playwright-driver/{version}`; the version is taken from the `Microsoft.Playwright` package declaration, so no manual version pinning is needed. If automatic installation fails, run the command returned by `PlaywrightDriverResolver.GetInstallBrowsersHint()`.

#### 3. Build the Solution

```bash
dotnet build LubanAgent.slnx
```

#### 4. Choose Your Client

##### Client 1: Command-line TUI (LubanAgentCli)

```bash
# Run directly
dotnet run --project LubanAgentCli/LubanAgentCli.csproj

# Or install as a dotnet global tool (recommended)
dotnet pack LubanAgentCli/LubanAgentCli.csproj -c Release -o ./artifacts
dotnet tool install -g LuBan.Agent.CLI --add-source ./artifacts

# Launch from any directory after installation
luban-agent-cli
```

On launch, it enters the Terminal.Gui full-screen interface. Type plain text to chat with the Agent; prefix with `/` to open the command panel.

##### Client 2: Desktop Shell (LubanAgentCodex)

```bash
dotnet run --project LubanAgentCodex/LubanAgentCodex.csproj
```

It shows a splash, adopts or spawns the local `LubanAgentWebHost`, then loads the same web workbench in an embedded browser — login, sessions, settings and plugins all happen in the page; the shell carries no business UI. How to obtain the initial admin password, host residency and stopping, and per-platform browser engine requirements are covered in the [LubanAgentCodex README](LubanAgentCodex/README.en.md).

##### Client 3: Local Agent Service (LubanAgentWebHost)

```bash
# Start manually: port comes from LubanAgentWeb:Port in appsettings.json (default 18080), self-signed HTTPS by default
# Pass --http for plain HTTP; certificates, entries and tokens are covered by the notes below
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj

# Health check (token-free so the launcher can probe the port; add -k to curl when the cert is not trusted)
curl https://127.0.0.1:18080/system/health

# Reprint the browser entry (uses the host token to fetch the running instance's current entry; fails when no host is running)
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj -- --token

# Stop the resident instance
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj -- --stop

# Offline recovery when the built-in administrator password is lost (run --stop first; the new password is printed once)
dotnet run --project LubanAgentWebHost/LubanAgentWebHost.csproj -- --reset-password yswenli
```

Key points:

- Self-signed HTTPS by default: the certificate (CN=LuBanAgent Local) lands at `~/.luban-agent/webhost-cert.pfx` and is installed into the current user's trusted root on startup. `--trust-cert` installs it separately, `--no-trust-cert` skips the install, `--cert-path` relocates the pfx. With `--http`, both the entry and the health check become `http://`.
- On startup the host prints the browser entry `https://<lan-ip>:18080/e/<short code>` (the code is valid only inside this process); with several NICs the remaining addresses are printed one per line as "other entries", and `LubanAgentWebHost --token` lists them all too. A QR code for the first address follows — scan it on a phone in the same LAN. Nothing is printed when a client launches the host with redirected output.
- A phone warns about the untrusted certificate on first visit (the trusted root only covers this machine); trust it or bypass the warning. Pin the initial password with `LubanAgentWeb:AdminPassword` if you prefer.
- Business endpoints return 401 until you sign in; an entry carrying `?t=` exchanges the token for a cookie and then 302s back to a clean URL.
- Login tokens renew while the page keeps sending requests, and a terminal/QR entry (or a sign-in with "Keep me signed in") stays valid for 24 hours after the last activity; registration requires an invite code (any user can get one via "Copy invite link" in the user menu).

Opening `https://<lan-ip>:18080/` directly lands on the login page; once the login expires or the session ceiling is reached you must sign in again, or use `LubanAgentWebHost --token` to fetch an administrator entry.

The WebHost is a standalone service, so clients don't have to start it manually: when no service address is configured, the client SDK inside `LubanAgentCore` (`Client/`) first adopts an instance that is already running (via the discovery file) and only launches a child process when none exists. Port, timeout and user identity come from the host's `LubanAgentWeb` configuration; the host token is generated by the host on every start and written to the discovery file, so clients only read it. A launched host stays resident after the client exits; stop it with `--stop` (or by ending the host process).

> 🔐 How browser login (JWT cookie) and the client host token are split, the built-in administrator and invite-only registration, how to recover from a 401, renewal and the optional session ceiling, multi-device and post-restart behaviour, and the risk boundaries you must know are covered in "[WebHost Access Token and Security](#-webhost-access-token-and-security)" below.

##### Container Deployment (Docker)

`LubanAgentWebHost/Docker/` holds the Linux container setup. Images are built locally: the .NET output is published first and then used as the build context, so the Dockerfile never restores or compiles.

```bash
cd LubanAgentWebHost/Docker
cp .env.example .env          # runtime config: port, admin password, model download URL, host project directory
pwsh -File ./build-image.ps1  # dotnet publish + docker build (tag from the csproj version, plus latest)
docker compose up -d
docker compose logs -f        # the first start prints the built-in administrator password
```

- All runtime configuration comes from the sibling `.env` (injected via compose `env_file`; use `--env-file` with `docker run`). `.env` is git-ignored — only the template is committed.
- Data lives on the `/data` volume: database, models, repositories, workspaces, JWT key, plugins and logs. `HOME` points at `/data` too, so the framework-level `~/.luban-agent` (skills/rules/mcps) and git credentials persist as well.
- The host project directory is mapped to `/data/projects` by `LUBAN_WORKSPACE_HOST_DIR`, which already sits inside the workspace-roots allowlist (the data root by default) — no allowlist edit is needed for new workspaces.
- The image ships no embedding-model bundle (52 MB): on first start it downloads from `LuBanAgent__Tools__Retrieval__DownloadUrl` into `/data/models` and unzips it. Leave the URL empty for offline deployments — retrieval is disabled automatically and everything else keeps working.
- The container has `git` and `python3` (`RunPython` needs `LuBanAgent__Tools__Script__PythonPath=python3`); it has no `openssh-client` (ssh remotes fail, HTTPS remotes work) and no Chromium dependencies (the browser tool is unavailable).
- It starts with `--http --port 18080` and leaves TLS to an outer reverse proxy; the health check hits `/system/health`, and logs go to both `/data/logs` and container stdout.

See [`LubanAgentWebHost/Docker/README.md`](LubanAgentWebHost/Docker/README.md) for build flags, ARM hosts, HTTPS and volume backups.

### Configure an AI Provider and Start Chatting

Configure your first Provider in either client:

```
> /provider -add
Select Provider type:
  1. OpenAI
  2. Azure OpenAI
  3. DeepSeek
  4. Kimi (Moonshot)
  ...
Select: 4
Enter Kimi API Key: ********
✓ Provider 'Kimi' added and saved
```

Then select a model and start your first Agent conversation:

```
> /model -switch kimi:k3
✓ Switched model: kimi:k3

You: Show me what directories are on drive D

[Calling tool]: LS
  Parameter path: D:\
[Tool result]: Program Files, Users, Windows, ...

🤖 Drive D contains the following directories:
1. Program Files
2. Users
3. Windows
...
```

> **Security Note**: API Key input is hidden (password input mode); user configuration is saved automatically. Under the web host, providers/models and other preferences go to the SQLite settings table and the database wins; `~/.luban-agent/users/<userId>/config.json` remains a file projection for the CLI/Codex (`userId` comes from the `LUBAN_USER_ID` environment variable, defaulting to `yswenli`)

---

## 📦 Cross-Platform Build & Publish

The project supports building into **single-file executables** that run directly on target machines without requiring .NET runtime installation.

To ship end-user installers for all three platforms (Windows MSI / Ubuntu deb / macOS tar.gz), run `LubanAgentWebHost/Packaging/pack.ps1` — one command produces the full set. Pipeline details and pitfalls live in [`docs/发布手册-WebHost三平台安装包.md`](docs/发布手册-WebHost三平台安装包.md) (Chinese); the section below covers the manual single-file approach.

### Prerequisites

- [.NET 10.0 SDK](https://dotnet.microsoft.com/download) or later
- Verify SDK version: `dotnet --version`

### Publish as Single-File Executable

#### Command-line TUI (LubanAgentCli)

```powershell
# Windows 10/11 x64
dotnet publish LubanAgentCli/LubanAgentCli.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true

# Windows ARM64
dotnet publish LubanAgentCli/LubanAgentCli.csproj -c Release -r win-arm64 --self-contained true -p:PublishSingleFile=true

# macOS Intel (x64)
dotnet publish LubanAgentCli/LubanAgentCli.csproj -c Release -r osx-x64 --self-contained true -p:PublishSingleFile=true

# macOS Apple Silicon (ARM64)
dotnet publish LubanAgentCli/LubanAgentCli.csproj -c Release -r osx-arm64 --self-contained true -p:PublishSingleFile=true

# Linux x64
dotnet publish LubanAgentCli/LubanAgentCli.csproj -c Release -r linux-x64 --self-contained true -p:PublishSingleFile=true

# Linux ARM64
dotnet publish LubanAgentCli/LubanAgentCli.csproj -c Release -r linux-arm64 --self-contained true -p:PublishSingleFile=true
```

#### Desktop Shell (LubanAgentCodex)

```powershell
# Windows 10/11 x64
dotnet publish LubanAgentCodex/LubanAgentCodex.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true

# Windows ARM64
dotnet publish LubanAgentCodex/LubanAgentCodex.csproj -c Release -r win-arm64 --self-contained true -p:PublishSingleFile=true

# macOS Intel (x64)
dotnet publish LubanAgentCodex/LubanAgentCodex.csproj -c Release -r osx-x64 --self-contained true -p:PublishSingleFile=true

# macOS Apple Silicon (ARM64)
dotnet publish LubanAgentCodex/LubanAgentCodex.csproj -c Release -r osx-arm64 --self-contained true -p:PublishSingleFile=true

# Linux x64
dotnet publish LubanAgentCodex/LubanAgentCodex.csproj -c Release -r linux-x64 --self-contained true -p:PublishSingleFile=true

# Linux ARM64
dotnet publish LubanAgentCodex/LubanAgentCodex.csproj -c Release -r linux-arm64 --self-contained true -p:PublishSingleFile=true
```

> The shell output ships **no browser engine** (WebView2 Runtime on Windows, WebKitGTK 4.1 / WPE on Linux) and **no `LubanAgentWebHost`**: for standalone distribution put the host's published output next to the shell or set `LUBAN_AGENT_WEBHOST`.

### Output Location

| Project | Output Path |
|---------|-------------|
| LubanAgentCli | `LubanAgentCli/bin/Release/net10.0/<rid>/publish/LubanAgentCli[.exe]` |
| LubanAgentCodex | `LubanAgentCodex/bin/Release/net10.0/<rid>/publish/LubanAgentCodex[.exe]` |

> Windows output is `.exe`; macOS/Linux output is an extensionless ELF/Mach-O executable.

### Notes

- **NativeAOT not supported**: The project relies heavily on reflection from Terminal.Gui / Avalonia; `PublishAot=true` will cause runtime exceptions
- **Cross-compilation limitations**: Native dependencies for macOS and Linux (e.g., `libSkiaSharp`) must be compiled on the target platform; it is recommended to run `dotnet publish` directly on the target platform
- **Playwright browser**: Drivers are installed automatically into `~/.luban-agent/playwright-driver/{version}` on first use of the browser tools; no manual version pinning is required. If automatic installation fails, run the command returned by `PlaywrightDriverResolver.GetInstallBrowsersHint()`
- **Configuration files**: the `LubanAgentWebHost` output includes `appsettings.json`, which can be modified before running (the desktop shell itself reads no configuration file); user configuration is saved under `.luban-agent/` in the user's home directory (on Windows: `%USERPROFILE%\.luban-agent\`; on Linux/macOS: `~/.luban-agent/`)

---

## 🏗️ Solution Architecture

```
luban-agent/
├── LubanAgent.slnx           # Solution file (XML format, 6 projects)
│
├── LubanAgentCore/           # Core library (net10.0)
│   ├── Agents/               # Agent profiles (Normal / LLM Wiki)
│   ├── Client/               # Client SDK (HTTP/SSE implementations + child-process launcher)
│   ├── Configuration/        # Configuration management
│   ├── Connectors/           # Connectors (including the Aliyun DevOps implementation)
│   ├── Context/              # User context
│   ├── EmbeddingModels/      # AI embedding model files (bge-small-zh-v1.5)
│   ├── Entities/             # Data entities
│   ├── Hosting/              # Hosting integration
│   ├── Infrastructure/       # Infrastructure
│   ├── Models/               # Data models
│   ├── PetSocial/            # Desk pet social protocol (presence heartbeat / visit invites)
│   ├── Plugins/              # Plugin host
│   ├── Protocol/             # Transport protocol (routes / DTOs / SSE frames / event translation)
│   ├── Repositories/         # Data access layer
│   ├── Retrieval/            # Semantic retrieval
│   ├── Security/             # Credential storage and protection
│   ├── Services/             # Core services (Agent host / session / workspace)
│   ├── Skills/               # Built-in skills and the superpowers skill pack
│   ├── Tools/                # Product-side tool groups (visual companion / pet reactions)
│   └── Utils/                # Utilities
│
├── LubanAgentCli/            # Command-line TUI (Terminal.Gui v2 · net10.0)
│   ├── App/                  # TUI application layer (bootstrap + DI + theming)
│   │   ├── Dialogs/          # Popup components (BaseDialog base + 5 subclasses)
│   │   ├── Models/           # Block document model
│   │   ├── Services/         # TUI services (session titles, etc.)
│   │   ├── ViewModels/       # MVVM ViewModel layer
│   │   └── Views/            # View layer (pure rendering)
│   ├── Commands/             # Command implementations
│   ├── Infrastructure/       # Input bootstrap and diagnostics
│   ├── Services/             # Spinner service
│   └── Program.cs            # Entry point
│
├── LubanAgentCodex/          # Desktop shell (Avalonia + WebView · net10.0)
│   ├── Views/                # Main window (embedded browser) / splash / startup error
│   ├── Services/             # Same-origin navigation and external links
│   ├── app.manifest          # Windows manifest (supportedOS + PerMonitorV2, required for the browser child window)
│   └── Program.cs            # Entry point
│
├── LubanAgentWebHost/        # Local Agent service (SAEA.MVC · net10.0) + browser site
│   ├── Controllers/          # Endpoint controllers (one per route group, routing only)
│   ├── Services/             # Endpoint business logic (sessions, chat, workspaces, Git, wiki, Agent management, plugins, desk pet, settings…)
│   ├── Models/               # Request / response models for the browser endpoints
│   ├── Hosting/              # Process runtime, SSE writer, startup settings, shared guards
│   ├── Docker/               # Container deployment (Dockerfile / compose / .env template / build script)
│   ├── web/                  # Web UI sources (SolidJS + TypeScript + Vite)
│   │   └── src/pet/          # Desk pet: shell interaction, behavior timeline, 3D engine, social protocol
│   │       ├── DeskPet.tsx   # Pet shell (drag / edge docking / menu / invites / play orchestration)
│   │       ├── behavior.ts   # Idle behavior timeline and mood decisions
│   │       ├── engineAdapter.ts / friendship.ts / socialClient.ts  # Engine adapter, presence heartbeat, social API
│   │       └── engine/core/  # 3D rendering core (KuroCatEngine3D, fur, audio, camera props)
│   └── wwwroot/              # Web UI build output (copied into the build output by dotnet build)
│
├── LubanAgent.Plugin.YunXiao/ # Yunxiao DevOps workbench web plugin (staged into the web plugin root at build time)
│   ├── web/                  # Plugin pages (served through a same-origin iframe by the host)
│   ├── plugin.json           # Plugin manifest (ID / entry / page contribution)
│   └── YunXiaoPlugin.cs      # Plugin entry (page data always goes through the host REST API)
│
├── LubanAgent.Tests/         # MSTest automated tests
├── tools/                    # Helper scripts (e.g. token audit summary)
└── docs/                     # Design & planning documents
```

**Architecture Overview**:

```
┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐
│   LubanAgentCli     │  │   LubanAgentCodex   │  │  LubanAgentWebHost  │
│   (Terminal.Gui)    │  │ (Avalonia + WebView)│  │     (SAEA.MVC)      │
└──────────┬──────────┘  └──────────┬──────────┘  └──────────┬──────────┘
           │                        │                        │
           └────────────────────────┼────────────────────────┘
                                    ▼
       ┌────────────────────────────────────────────────────────┐
       │ LubanAgentCore                                         │
       │  runtime / tools / skills / sessions / LLM Wiki / ws   │
       │  Client/    client SDK (HTTP/SSE + child-process)      │
       │  Protocol/  transport protocol (routes / DTOs / SSE)   │
       └────────────────────────────┬───────────────────────────┘
                                    ▼
                         ┌─────────────────────┐
                         │    LuBan.AIAgent    │
                         │  multi-model / MCP  │
                         └─────────────────────┘
                                    ▼
         OpenAI / Kimi / DeepSeek / Claude / ... (20+ Providers)
```

- **UI/Business Separation**: the CLI handles terminal rendering and the desktop shell only hosts the embedded browser; all Agent capabilities come from Core
- **Unified Service Entry**: chat, sessions and workspaces are exposed by `LubanAgentWebHost`; the transport protocol (`Core/Protocol/`) and the client implementation (`Core/Client/`) both live in `LubanAgentCore` — see "Unified Agent Service" above
- **Single Source for Embedding Models**: `bge-small-zh-v1.5.zip` is maintained only in Core and propagated to each client's output directory via ProjectReference content flow; when the bundle is missing and `LuBanAgent:Tools:Retrieval:DownloadUrl` is set, startup downloads it to `<data root>/models/{modelId}.zip` before unzipping (this is how the container image works, so it carries no 52 MB model bundle)
- **Unified Configuration**: Both clients share the user configuration in `.luban-agent/` under the user's home directory (Windows: `%USERPROFILE%\.luban-agent\`; Linux/macOS: `~/.luban-agent/`); the session database `luban-ai-agent.db` is owned exclusively by the WebHost and lives in the same root (`Data Source=./luban-ai-agent.db` in `appsettings.json` is a relative path that the host rewrites to `~/.luban-agent/luban-ai-agent.db`), and clients never open it

---

## 🔗 Unified Agent Service (WebHost)

`LubanAgentWebHost` exposes Agent capabilities as HTTP/SSE endpoints via SAEA.MVC, so clients (the CLI / the page inside the desktop shell) only handle UI interaction:

| Route | Description |
|-------|-------------|
| `POST /agent/chat` | Streaming chat (SSE) |
| `POST /agent/send` | Non-streaming chat (tools disabled) |
| `POST /agent/confirm` | Return a tool confirmation result |
| `POST /agent/answer` | Return answers for an interactive question (`cancelled:true` = the user cancelled the question) |
| `POST /agent/cancel` | Cancel the round currently running for that session |
| `POST /agent/stopTool` | Stop one tool call in the current round (the round continues; the model receives a "stopped by the user" result) |
| `POST /agent/active` | Probe whether the session has a round in progress |
| `POST /agent/attach` | Attach to the round in progress (SSE, snapshot first); `204` when there is none |
| `POST /agent/optimize` | Rewrite the composer text into a clearer request (no tools, no session history) |
| `POST /agent/autoSessionName` | Summarise a conversation into a session title of at most 15 characters |
| `GET` / `POST` `/agent/sessionSettings`, `/agent/saveSessionSettings` | Read / write the reasoning tier and context budget tier effective for a session (global defaults when no session is given) |
| `POST /agent/reset` | Drop the server-cached Agent for a session |
| `/agent/*` | Agent management: list / detail / save / delete / publish / copy / metadata-only rename and move / start a session from an Agent / read or switch the session's current Agent / capability catalog |
| `/agent/startDraft`, `/agent/chatDraft`, `/agent/finishDraft` | Create an Agent by chatting: start a draft, one chat turn, finish with the card's final fields and persist (served by `AgentController`) |
| `/session/*` | Session CRUD, messages, statistics, switching, todo truth |
| `/workspace/*` | Workspace list/create/switch/delete/rename, authorization and config directory, cache scanning |
| `GET /system/cache`, `POST /system/cacheClean` | Scan temp files and uploaded attachments per workspace, and clean them by retention period |
| `/git/*` | Workspace repository management: repository discovery, status, diff, branches, commit, push, pull, checkout, conflict read/resolve, commit message generated from the diff |
| `/llmwiki/*` | Knowledge base list/create/publish/group, delete, list files/pages, index, search, stats, lint, rebuild, ingest, clear |
| `/log/*` | Built-in administrator log management: list and stats, byte-window reads (tail/line), download, delete archives, clean archives older than 30 days; audit files are read-only |
| `GET /e/{code}` | Entry short link (no login required; the code itself is the credential): 302 to `/?t=<login token>`, after which the gate exchanges it for a cookie and lands on the login page; an unknown or expired code returns a 410 notice page |
| `/auth/*` | Public login-page endpoints: `status` / `login` / `register` / `logout`; once signed in: `me` / `changePassword` / `updateProfile` / `shareInvite` (any role), plus `users` / `resetPassword` / `setRole` (built-in administrator only) / `invites` / `createInvite` / `revokeInvite` for administrators |
| `GET /i18n/locales`, `GET /i18n/locale?lang=xx` | UI language catalog and dictionary (token-free read, `ETag`; the source of truth lives in `LubanAgentWebHost/I18n/locales/`, see "Interface language" below) |
| `GET /system/health` | Health check (token-free, used by the launcher) |
| `GET /system/bootstrap` | Browser first-screen data (workspaces, providers and models, permission modes, attachment policy, version and runtime info) |
| `GET /system/commands` | Slash-command catalogue for the browser client |
| `GET /system/readme` | Raw repository README (rendered directly in the Help dialog) |
| `GET /system/entryQr` | Entry QR code as PNG (shown in the About dialog and sharing the address you are browsing; scan it on a phone to open this instance — each request registers a short code that expires together with the login token) |
| `GET /system/session` | Renewal and expiry times of the current login (used by the frontend heartbeat; once less than half the lifetime remains the gate issues a new token and rewrites the cookie) |
| `GET /system/entryUrl` | Current entry address and expiry (host token only; lets `LubanAgentWebHost --token` reprint it and reopens the login once expired) |
| `POST /attachment/upload` | Browser attachment upload (JSON + Base64, written to the workspace staging directory) |
| `GET` / `POST` `/provider/*` | Read/switch the global model selection, pull a provider's models, read/write providers (keys are returned masked only) |
| `GET` / `POST` `/skill/*`, `/rule/*`, `/mcp/*` | List/read/save/delete file-based skills, rules and MCP servers (scoped to `global` or a workspace); `GET /skill/loaded` returns the skills offered by the `@` picker (session workspace, enabled only) |
| `GET` / `POST` `/model/*` | List a provider's models and add/rename/delete custom models |
| `/file/*` | Workspace files: read raw content / download / list / search / read-write text, plus create file or directory, rename, move and delete (paths outside the workspace and binary files get a notice page) |
| `/agentsMd/*` | Read, generate and save the workspace `AGENTS.md` |
| `/setting/*` | Read/write the current user's preferences (language, theme, notifications, desk pet, data cleanup, etc.) |
| `/pet/*`, `/petPresence/*`, `/petSocial/*`, `/petAsset/*` | Desk pet profile and renaming, presence heartbeat and visit invites/pairing, pet assets |
| `/visualCompanion/*` | Visual companion panel assets and user event reporting |
| `/plugin/*`, `/plugin-web/*` | Web plugin install / upgrade / enable / disable / uninstall and plugin page entries |
| `/yunxiao/*` | Yunxiao DevOps workbench host data: connection settings, project list, bootstrap preflight and execution, task state, pipeline preview and submission |

Constraints and known limitations:

- **All interfaces, reachable from localhost and external networks**: SAEA.MVC exposes no bind-address option (`HttpSocket` passes no IP and always binds `0.0.0.0`). Endpoints, SSE, attachments and static assets therefore all pass through the same gate: anything without a valid credential (a browser login token via `?t=` or the cookie it is exchanged for, or a client `Authorization: Bearer` host token) gets 401. Only `/system/health` (port probing by launchers), `/e/{code}` (entry short link, where the code itself is the credential), `/i18n/*` (language catalog and dictionaries — the login page needs copy before it holds a token), and the login page/authentication endpoints/static assets are accessible without signing in.
- **Standalone service, port and tokens decided by the host**: the port comes from `LubanAgentWeb:Port` (default 18080). The host token is random per start and fixed for the process lifetime (`LubanAgentWeb:Token` or `--host-token` pins it); the browser login token is issued after a successful sign-in and renews while the page is active. The host token dies with the process; a browser cookie stays valid until its own expiry (the signing key is persisted and reused), while short links die with the process. After starting successfully the host writes its actual address and host token to `~/.luban-agent/webhost.json` and deletes it on a clean exit; a client that reads it probes `/system/health` first, then adopts the running instance instead of launching a duplicate. A launched host stays resident after the client exits — stop it with `LubanAgentWebHost --stop`. Only one instance can own the port, so a second process exits immediately on the port conflict.
- **Entry address and token**: the terminal prints an entry short link (`/e/<code>`); opening it makes the host resolve the code back into `/?t=<login token>`, exchange that for an HttpOnly cookie and 302 to a clean URL; the open page keeps renewing through the frontend heartbeat and refreshes it immediately when it wakes. Once the login expires or the idle window is reached, sign in again or fetch an entry with `LubanAgentWebHost --token`. Codes live only inside the host process, are never written to disk or logs, expire together with the login token (entries are issued in keep-me-signed-in form, so this is the `SessionMaxHours` window), and at most 128 are kept at once. Full usage and risk boundaries are in "[WebHost Access Token and Security](#-webhost-access-token-and-security)" below.
- **A disconnect is not a cancellation**: a round lives in the host process's run hub, so an SSE disconnect only removes a subscriber and the round keeps running to completion. When the browser reopens the same session it first probes `POST /agent/active`, then calls `POST /agent/attach` if a round is active (a `run.snapshot` frame first, then live frames); with no active round the response is `204` and the client loads history. `attach` optionally takes `runId` (a mismatch with the current round is treated as no active round, `204`) and `fromSeq` (the highest frame sequence already received; when omitted a snapshot is sent). Stopping explicitly still uses `POST /agent/cancel`; deleting a session that is running, or a workspace containing one, is rejected with `409`, and clearing messages cancels the round and waits for it to wind down first.
- **Database owned by the WebHost**: session data is `luban-ai-agent.db` in the user-level directory (`~/.luban-agent/luban-ai-agent.db`; relative connection strings are rebased onto that directory). Clients no longer open the database; the working directory only affects relative-path inputs. An `ai_sessions.db` / `luban-ai-agent.db` left in the host program directory by an older build is moved into that directory the first time the host starts (a database in a client output directory is not read — move it into the host program directory or the user-level directory yourself); an existing database at the destination wins.
- **Orchestration progress lives on the host side**: the startup worktree reconciliation runs inside the WebHost per user workspace; sub-agent orchestration progress is streamed as `orchestration.progress` frames and replayed by the client into its local progress outlet, so UI subscriptions behave the same as when running locally.
- **Knowledge-base background tasks degrade to synchronous calls**: the `Start*` entry points rely on host-side progress events, which the client has no channel for, so remote mode always falls back to the synchronous path (the `--wait` semantics); callers must show their own busy overlay while it runs.
- **Plugin directories**: plugins from the desktop shell's output directory are handed to the WebHost via `--plugins-dir`; plugins installed from the web "Plugins" page live in a separate root (`LubanAgentWeb:WebPluginsDir` / `--web-plugins-dir`, default `~/.luban-agent/webhost/plugins`, state file `plugin-states.json`). Both roots are scanned, but the management page only lists and manages the web root, leaving desktop installs and their enabled state untouched.
- **Timeout semantics for long-lived streams**: SSE actions do not participate in SAEA's action timeout (`ActionTimeout` is left disabled), so a round is never cut off by a `408`, no matter how long it runs. `LubanAgentWeb:TimeoutSeconds` (default 86400, i.e. 24 hours) sets SAEA's socket sync-wait and session idle-reclaim limits; before writing the SSE response headers the connection is excluded from idle reclaim via `SetNoTimeout`. On the client side, 45 seconds without any bytes (including the 15-second heartbeat) is treated as a dropped connection, followed by an automatic liveness probe and `attach` resume; returning to the foreground or regaining network also reconnect on purpose and continue incrementally from the highest frame id received (every SSE frame carries `id:`), so already-rendered content is not replayed. The server also closes each SSE connection after 30 minutes on purpose (to reclaim half-open links whose peer is gone but cannot be declared dead; the value is deliberately far below `TimeoutSeconds`), and the client resumes the same way.
- **Tool confirmation**: the wait limit comes from `LuBanAgent:Confirmation:TimeoutSeconds` (default 60); a timeout is treated as a denial. When an orchestration sub-agent asks, the dialog shows a "来源：编排节点 …" line under the tool name; main-agent requests show no such line.
- **Interactive questions**: when the model calls `AskUserQuestion`, the host pushes a `tool.question` frame (`questionId` / `questions` / `timeoutSeconds` / `origin?`); clients submit per-question answers via `POST /agent/answer` (matched by question text) or cancel with `cancelled:true`. Questions share the same serial gate with tool confirmations, so one interaction is in flight per session at a time. The wait limit comes from `LuBanAgent:Interaction:TimeoutSeconds` (WebHost sets 300; falls back to `LuBanAgent:Confirmation:TimeoutSeconds` when unset); a timeout ends as "cancelled" (`cancelled:true`, not a denial and not a node failure). If the page is refreshed while an unanswered question is still pending in a remote round, `run.snapshot` carries it back and the browser restores the question dialog; once the question tool finishes (answered or cancelled) the snapshot no longer carries it.

### 🌐 Browser client (`LubanAgentWebHost/wwwroot`)

The WebHost also serves a web UI (SolidJS + TypeScript + Vite). The source lives in `LubanAgentWebHost/web/`, the build output is committed under `LubanAgentWebHost/wwwroot/`, and the project file copies it to the `wwwroot` folder of the build output on `dotnet build`.

```bash
cd LubanAgentWebHost/web
npm install
npm run build          # output goes to LubanAgentWebHost/wwwroot
```

- **`dotnet build` does not need Node**: the output is committed; rebuild only after changing sources under `LubanAgentWebHost/web/`.
- **Restart the process to pick up a new build**: `IsStaticsCached=True` keeps static file contents in memory after the first request, so a same-named file on disk is not reloaded.
- **Hash routing**: `#/` (sessions), `#/s/<sessionId>` (chat), `#/settings/<tab>` (settings), `#/wiki` (knowledge base), `#/plugins` (plugin management) and `#/plugin/<pluginId>/<entryId>` (a plugin's own page). SAEA has no SPA fallback, so history routing is not an option.
- **Runtime config**: the process writes `wwwroot/runtime-config.js` (user and port only) at startup. Neither token is written there — the browser one only becomes an HttpOnly cookie via the address-bar entry, the host one only lives in the discovery file. The file is not committed (see `.gitignore`).
- **Development loop**: start the WebHost first (`--port` to choose the port) and put the **host token** into `VITE_HOST_TOKEN` — take `token` from `~/.luban-agent/webhost.json`, or the value you passed with `--host-token` (the `?t=` in the browser entry is a login token: it can only be exchanged for a cookie and cannot be used as a Bearer token; the terminal entry itself carries only a short code that resolves to that login token); then run `npm run dev` in `LubanAgentWebHost/web/`; `VITE_HOST_PORT` sets the upstream port (default 18080, matching the host default) and `VITE_HOST_PROTOCOL` sets the upstream protocol (default `https`, matching the host default; set it to `http` when the host runs with `--http`; the proxy accepts the self-signed cert for https); `server.proxy` forwards `/agent`, `/session`, `/workspace`, `/system`, `/attachment`, `/provider`, `/skill`, `/rule`, `/mcp`, `/model`, `/llmwiki`, `/log`, `/plugin` and `/plugin-web` with an added `Authorization` header, while Vite keeps serving the static assets.
- **Global top bar and SSE**: session state lives in a frontend-wide chat pool, so tabs are decoupled from routing — a running turn keeps streaming when you switch to the home page or settings, signalled by an activity dot on its tab. An instance is disposed of and its stream aborted only when its tab is closed, its session is deleted, or the pool exceeds 8 instances and evicts the least recently used one; instances with a running turn or pending interaction are never evicted.
- **Settings is an overlay**: `#/settings/<tab>` covers the current view; closing it with ×, Esc or a backdrop click returns to where you were. There is no separate settings page and no "back to app" link.
- **Scope**: the web UI covers the global top bar (home / search / session tabs / new session / user menu / language / theme), the two-column home (project search, drag-sort, expand and create/rename/delete on the left; project header and session list with create/rename/delete session on the right), chat (attachments and screenshot annotation, draft optimisation, `@` skill picker, slash commands, send queue, stop this turn and stop individual tools, long-running tool and sub-agent panels, tool confirmations, step-by-step questions, compaction divider, token usage, load earlier), the project manager (file tree with whole-workspace search, code editor / session todos / workspace Git management), the knowledge-base page (three columns: project tree / library menu / details; create, group, publish as public, authorize, index, rebuild, lint and search, with a "Chat" button at the bottom that opens a session for that library; other users' public libraries are read-only), the plugin management overlay (install / upgrade / enable / disable / uninstall for web plugins only), plugin pages (a same-origin iframe; a plugin with a page shows an entry at the bottom of the left sidebar once enabled), the built-in administrator's logs page (file list and stats, chunked reading, download, archive cleanup) and the fourteen-tab settings overlay (grouped into Global / Mine, searchable, where users, invites and workspace roots are administrator-only); up to 5 attachments per message, a 10MB per-file limit for text attachments, and a 20MB / 50-megapixel cap for images (images over 2000px or 5MB are downscaled and re-encoded in the browser before upload). Connectors, `@` file-path context and the Shell command entry point are out of scope for the web UI.

#### Interface language (14 languages)

The single source of truth for copy is on the backend: `LubanAgentWebHost/I18n/locales/{locale}.json` (published to the output directory, **not** into `wwwroot` — Vite's `emptyOutDir` would wipe it). The browser bundles no language files: at startup it downloads the current language plus `en` and the default language, then `t()` reads the in-memory dictionary synchronously.

- **Two endpoints**: `GET /i18n/locales` returns the catalog (code / self-name / icon) and dictionary version, `GET /i18n/locale?lang=xx` returns one language. Both are token-free reads (the login page needs copy before it has a token) and carry `ETag` + `max-age=3600`.
- **Caching**: `localStorage['luban.i18n.<version>.<locale>']`, where the version is the first 12 hex chars of the SHA-256 over all dictionary files — changing one string invalidates everything. Stale keys are dropped at startup. The chosen UI language itself lives in `luban.web.locale` (first-paint no-flicker) and in the account field `ai_user.Language` for cross-device sync.
- **Resolution**: the backend picks the language from the `X-Luban-Locale` header (injected once in `authHeaders()`, covering JSON and SSE) → `Accept-Language` → `zh-CN`, with **no per-request database read**. The fallback chain is identical on both sides: current → `en` → `zh-CN` → key name.
- **Backend messages follow the language too**: `FailJson` copy is rendered server-side; the source keeps the Chinese text (gettext-style source string, resolved to a key through the dictionary, so ~545 call sites barely changed). `AuthException` carries `Args` templates, SSE fixes the language when the stream starts, and permission-mode names and the slash-command catalog are localized as well.
- **The catalog lives in exactly one place**: `LubanAgentCore/Protocol/SupportedLanguages.cs`. Dictionary file names, endpoint responses, `runtime-config.js`, the frontend menu and the account whitelist all derive from it; adding a language means editing it and dropping in one JSON file.
- **Known limits**: framework messages (`AgentApiError.FriendlyMessage`, `ContextGuardAgentHost`) live inside the package and only their error category can be mapped — the body stays Chinese; CLI/terminal output stays Chinese by design; logs, system prompts and plugin-served pages are outside UI localization.
- **Maintenance**: edit the JSON for wording changes; register a new backend message in `I18n/tools/err-messages.mjs` and run `apply-err-messages.mjs` (`--check` rejects unregistered Chinese strings); after any change rerun `gen-keys.mjs` and `npx tsc --noEmit`. Spec and per-batch records: [`docs/多语言后端化/`](docs/多语言后端化/README.md).

---

## 🔐 WebHost Access Token and Security

The host binds its listening socket to `0.0.0.0` (SAEA.MVC exposes no bind-address option), so any device on the same network can connect once it knows the address — and behind that channel is an Agent that can read/write workspaces and run commands. The host therefore denies everything by default and accepts exactly two credential kinds: a **login token** for browsers (an HS256 JWT issued on sign-in, stored in an HttpOnly cookie) and a **host token** for clients (fixed for the process lifetime, `Authorization: Bearer` only).

### Two credential kinds

| Credential | Who uses it | Out-of-the-box behaviour |
|------------|-------------|--------------------------|
| Login token (`luban_auth` cookie, `?t=` in the entry address) | Browsers | Issued after a successful sign-in or registration. Without "Keep me signed in" it is valid for 15 minutes (`SessionTokenMinutes`) and renewed while less than half remains, so closing the page needs a fresh sign-in after about 15 minutes; with "Keep me signed in" (ticked by default on the login page) the host issues a long-lived token plus a persistent cookie, renewed on every request, and the browser stays signed in for 24 hours after the last activity (`SessionMaxHours`) even if the page or browser was closed. Terminal entries, `--token` and the QR code are issued in the keep-me-signed-in form. Renewal only happens when a request is sent: during system sleep or tab suspension nothing renews, so a gap longer than the window still needs a sign-in. Invalidated immediately by a password change, an administrator reset, or disabling the account |
| Host token (`Authorization: Bearer`) | CLI / plugins / your own client | Random on start (pin it with `LubanAgentWeb:Token`); unchanged for the process lifetime |

### Accounts and login

- **Built-in administrator**: the user ID is always `yswenli`; it cannot be renamed or deleted, and neither other administrators nor the owner can reset its password from the web UI. Only the owner can change it under "Settings → Account".
- **Role assignment**: only the built-in administrator can set another account to administrator or standard user under "Settings → Users"; picking an option saves immediately. You cannot change your own role, and the built-in administrator's role is fixed. Roles are checked against the database on every request, so a change takes effect immediately without forcing the other user to sign in again — their open page shows the new menus after a refresh.
- **Initial password**: on first start, when the user table has no built-in administrator yet, the host generates a random password and prints it once in the terminal ("built-in administrator yswenli initial password: …"); it is never shown again. Pin your own with `LubanAgentWeb:AdminPassword` (at least 8 characters).
- **Registration requires an invite code**: there is no open registration. An administrator generates a one-time code under "Settings → Invites" (valid for 1–30 days, 7 by default) and the new member enters it while registering. A code is consumed on first use and unused codes can be revoked at any time. Any signed-in user can also copy their own invite link via "Copy invite link" in the user menu: it is valid for 7 days, each user keeps one unused code at a time, the next click rotates to a fresh code once the current one is redeemed, and the embedded code is still single-use. Usernames start with a letter, are 3–32 characters, and contain only letters, digits, dots, underscores and hyphens; passwords are at least 8 characters. Registration also accepts an optional desk pet name (2–10 characters, globally unique; setting it creates the pet profile immediately), and when you arrive through an invite link the code is read-only.
- **Password change and reset**: changing your own password under "Settings → Account" bumps the token version, so old logins on other devices stop working immediately while the current browser receives a fresh cookie. An administrator reset under "Settings → Users" produces a one-time new password (shown once) and likewise invalidates all of that user's old logins. **You cannot reset your own password** from that tab (the new password is returned only once, so a lost response would lock you out) — use "Change password" instead.<br>If the built-in administrator forgets its password there is no web path; recover it offline on the host machine: run `--stop`, then `LubanAgentWebHost --reset-password yswenli` (it needs read/write access to `~/.luban-agent`). The random password printed in the terminal is the new one, shown once; all old logins for that account stop working.
- **Login failure lockout**: after 5 consecutive wrong passwords an account is locked for 30 minutes; while locked, every sign-in attempt is rejected with the remaining time. Once the lock expires the counter restarts from zero, and a successful sign-in also clears it. Administrators can see the lock state and unlock the account under "Settings → Users"; resetting the password clears it as well. Unknown usernames are never counted and always get the same message as a wrong password, so the lock state cannot be used to probe for accounts.
- **Sign-out**: clears the `luban_auth` cookie; the token itself has no server-side session table, so clearing it signs the current browser out.
- **No project is created for you on first sign-in**: the host does not auto-create a workspace; the sidebar shows "no projects yet — use New project", and new project directories must live under the administrator's workspace-roots allowlist.

### Using the token

| Scenario | What to do |
|----------|------------|
| First entry (browser) | Open `https://<lan-ip>:<port>/e/<code>` as printed in the terminal (`http://` when the host runs with `--http`): the host resolves the short code into `/?t=<login token>`, exchanges that for a cookie and 302s to the path without `t`, landing on the login page |
| Page left open | The web UI pings `/system/session` every 60 seconds, plus immediately when the page becomes visible again, regains focus, is restored from the back/forward cache or comes back online; the gate renews the token once less than half remains (on every request in keep-me-signed-in mode) and rewrites the cookie, so no manual refresh is needed. Renewal is request-driven: timers stop during system sleep and tab suspension, and a gap longer than the token window still needs a sign-in |
| Terminal output is gone | Run `LubanAgentWebHost --token` on the host machine; it uses the host token to fetch the running instance's current entry address and QR code |
| Multiple devices | Sign in on each device (the same account may be signed in on several at once); a short code works exactly once, each device keeps its own cookie, and a password change or reset invalidates them all |
| Idle window reached | With "Keep me signed in" (including terminal/QR entries) the window is 24 hours from the last activity (`LubanAgentWeb:SessionMaxHours`, default 24) and slides forward on every request; system sleep or tab suspension still counts from the last activity. Afterwards, sign in again or fetch an entry with `LubanAgentWebHost --token`. Without it, closing all pages means signing in again after about 15 minutes |
| After a restart | Short links and the host token live in the process and die with it, so use the newly printed address; a browser cookie stays valid until its own expiry (the JWT signing key is persisted and reused) and then requires signing in again |
| CLI / plugins / your own client | Send `Authorization: Bearer <host token>` automatically, reading the token from the discovery file — no manual input |

- **Token shape**: the login token is an HS256-signed JWT carrying only the user ID, display name, administrator flag, token version and validity window; the host token is Base64Url text of 32 cryptographically random bytes (`RandomNumberGenerator`), 43 characters. They are different things and cannot be used interchangeably.
- **JWT signing key**: stored at `~/.luban-agent/webhost/jwt.key` by default (change it with `LubanAgentWeb:JwtKeyPath`) and protected only by file ACLs. Deleting it invalidates every signed-in browser immediately; the next start generates a new one.
- **Entry short codes**: the terminal entry and the QR code carry only `/e/<code>` (Base64Url of 7 random bytes, 10 characters). The host maps a code back to `/?t=<login token>` in memory — never on disk, never in logs — and a code is consumed on first resolution (so the token-bearing address cannot be reopened from browser history); at most 128 are kept at once (expired ones are dropped first, then the earliest expiry is evicted). After a host restart or once a code expires (together with the login token; entries are issued in keep-me-signed-in form, so this is the `SessionMaxHours` window) the link returns a 410 notice page; fetch a new address with `LubanAgentWebHost --token`.
- **Session timings are configurable**: `LubanAgentWeb:SessionTokenMinutes` (default 15, must be greater than 0) is the lifetime for sign-ins without "Keep me signed in"; `SessionMaxHours` (default 24; 0 also means 24, a negative value makes startup fail) is the idle window for "Keep me signed in" and for terminal/QR entries, sliding forward on every request.
- **Pinning the host token**: use `LubanAgentWeb:Token` or `--host-token`. Only letters, digits, `-` and `_` are allowed; a value containing spaces, semicolons or newlines would truncate the cookie or corrupt headers, so the host refuses to start instead of degrading. Pinning affects the client token only — browser login and renewal are unaffected.
- **The browser never stores the token in readable form**: the login token exists only in the `luban_auth` cookie (`Path=/; HttpOnly; SameSite=Lax`; a session cookie without "Keep me signed in", persistent with `Max-Age` when it is ticked); the `t` parameter is removed by a 302 so it does not stay in history, and page scripts cannot read it either — `runtime-config.js` only contains `userId`/`port`. Renewed values are written back by the gate via `Set-Cookie`; the frontend never touches them.
- **What a 401 looks like**: a browser hitting a protected endpoint gets a Chinese help page (asking you to sign in, with hints for a forgotten password and for `LubanAgentWebHost --token`); once a configured session ceiling is passed the page says the session expired. When the web UI loses its login it switches the whole page to the login view instead of leaving a UI that cannot do anything. API clients get HTTP 401 with the standard envelope (`success: false`, `code: 401`, `message` explaining why); while an account is locked the login endpoint returns HTTP 429 with the remaining minutes.

### Gate coverage and implementation notes

- **One interception point covering every entry**: the decision hangs on `SAEA.MVC.HttpContext.GetActionResult()`, so routed endpoints, SSE streams, attachment uploads and static assets all pass the same gate; a second check (`WebApi.GuardAsync`) runs inside controller actions.
- **Exempt list**: `/system/health` needs no credential so launchers can probe the port; it returns only `status`/`version`/`serverTime` and carries no user identity. `/e/{code}` is the entry short link — the code itself is the credential, and a hit 302s to `/?t=`. `/auth/status`, `/auth/login`, `/auth/register`, `/auth/logout`, plus `/`, `/index.html`, `/runtime-config.js`, `/favicon.ico` and `/assets/` need no login, otherwise neither the login page nor the static assets could load.
- **Browser credentials are judged by the login token**: when the URL carries `?t=`, only that value is accepted — a wrong token is treated as signed out even when a valid cookie is present, so a bad entry is not masked by an old credential. `Bearer` is a separate credential, checked first and unaffected by browser renewal or the session ceiling.
- **Renewal happens inside the gate**: once less than half the cookie token's lifetime remains it is replaced and `Set-Cookie` is written; the old token stays valid until its own expiry (the equivalent of the old grace period). The hard ceiling counts from the session start, and once reached even renewed tokens are rejected.
- **Version numbers revoke immediately**: the JWT carries a token version, and every action re-checks that the user still exists, is not disabled, and matches that version; a password change or administrator reset bumps the version, so old logins die without waiting for expiry.
- **The QR code follows the address you browse**: `/system/entryQr` derives its base address from the request headers (`Host` / `X-Forwarded-Host` plus `X-Forwarded-Proto`), so behind a reverse proxy the code carries that domain; a loopback request falls back to the LAN address so phones can reach it. Every request registers a short code (expiring with the login token) and is served with `Cache-Control: no-cache`, so a stale code is never cached.
- **Constant-time comparison**: JWT signatures and password digests are both compared with `CryptographicOperations.FixedTimeEquals`, never short-circuited character by character.
- **Passwords are stored as digests only**: PBKDF2-SHA256 with 210,000 iterations and a 16-byte salt; no plaintext, and nothing is written to logs.
- **Fail closed**: the gate replaces SAEA's internal request-context type via reflection; if that fails, startup throws instead of silently running without authentication.
- **Non-read requests are not redirected**: only GET/HEAD get a 302; a POST carrying `?t=` is executed as-is once validated, so its body is not lost.

### Risk boundaries (read this)

- **Transport encryption is self-signed TLS, not a verified identity**: HTTPS is on by default with a self-signed cert (`CN=LuBanAgent Local`, installed into the current user's trusted root at startup), which stops passive sniffing on the LAN; but the private key sits under `~/.luban-agent/` behind nothing but file ACLs, so any process of the same user can read it and decrypt, and the cert does not prove who the peer is. Use a reverse proxy when you need a stronger boundary. `--http` disables TLS explicitly (tokens, passwords and conversation content then travel in plaintext, and the host still listens on `0.0.0.0` — all interfaces — so the same network can reach it; only for local debugging on a trusted network).
- **A leaked JWT key means the administrator is compromised**: `~/.luban-agent/webhost/jwt.key` is a plaintext key, so any process that can read it can forge login tokens for any user, including administrators. Treat it like the database and the certificate: a machine-local secret.
- **Renewal is not revocation**: a login that keeps being used keeps getting renewed, but by default it expires 24 hours after sign-in (`SessionMaxHours` is configurable; 0 disables that ceiling); a password change, reset or disable bumps the token version and invalidates it immediately. To force a sign-out, change/reset the password or lower `LubanAgentWeb:SessionMaxHours`.
- **The discovery file is plaintext**: `~/.luban-agent/webhost.json` records the port and host token with no extra ACL hardening, so any process or user on the same machine that can read that profile can read it. It is only appropriate for a single-user machine.
- **Lockout can be abused for denial of service**: anyone who can open the login page can deliberately lock a known account for 30 minutes by failing 5 times. Administrators can unlock it under "Settings → Users"; the host itself applies no per-source-IP rate limiting.
- **Possession of the address and an account means full access**: while the login is valid, whoever holds an account can read/write workspaces and run commands. Do not paste the entry address or account credentials into chat groups, tickets or screenshots.
- **Internet exposure needs your own hardening**: front it with a reverse proxy that adds TLS and additional authentication, and restrict source networks; the proxy must forward `X-Forwarded-Proto` and `X-Forwarded-Host`, otherwise file links and the cookie's `Secure` fall back to the host's own scheme. This project ships no public-deployment story.

---

## ⚙️ Configuration

### Application Configuration (appsettings.json)

> The snippet below is a structural example, not the repository defaults; actual values live in `LubanAgentWebHost/appsettings.json` (for example `MaxToolLoopIterations` is 500, `Orchestration.MaxParallelism` falls back to the framework default 5 when unset, and `Tools` also contains `Git` and `Log` groups).

```json
{
  "LuBanAgent": {
    "DefaultModel": "openai:gpt-4o",
    "SystemPrompt": "You are an intelligent assistant.",
    "MaxToolLoopIterations": 10,
    "Tools": {
      "Browser":    { "Enabled": true, "Headless": false },
      "FileSystem": { "Enabled": true, "AllowedRoots": ["C:\\Work"] },
      "Script":     { "Enabled": true, "Shell": "cmd" },
      "Web":        { "Enabled": true },
      "Retrieval":  { "Enabled": true, "ModelId": "bge-small-zh-v1.5", "AutoDownload": true, "DownloadUrl": "https://tejingcai.oss-cn-shanghai.aliyuncs.com/onnx/bge-small-zh-v1.5.zip" }
    },
    "Orchestration": {
      "Enabled": true,
      "MaxParallelism": 3,
      "MaxNodes": 20
    }
  }
}
```

> Retrieval uses the `EmbeddingModels/bge-small-zh-v1.5.zip` shipped with the published output by default; when the bundle is missing (as in the container image) it is downloaded from `DownloadUrl` into `models/` under the data root — set `AutoDownload=false` or leave the URL empty to skip. A failed download only disables retrieval (LLM Wiki Q&A); startup is unaffected.

> Context and token budgets are centralised in `LuBanAgent:Compaction` and `LuBanAgent:TokenBudget`: the former derives the compaction trigger from the model window headroom and keeps the most recent raw text; the latter controls auditing (token / character counts / hashes only, never message bodies), tool-result pruning, recall placement, the default context tier and reasoning effort, and the tool-group preset `full` / `balanced` / `coding` / `office` / `minimal`. Defaults and available options are defined by `LubanAgentWebHost/appsettings.json`.

### User Configuration (~/.luban-agent/users/<userId>/config.json)

User configurations (Providers, custom Skills, rules, connector declarations, etc.) are automatically saved locally, shared by both clients, and loaded on restart. `userId` comes from the `LUBAN_USER_ID` environment variable and defaults to `yswenli`; the legacy single-user config at `~/.luban-agent/config.json` is copied to seed the first per-user configuration. Data that older versions wrote under `%LOCALAPPDATA%\LuBan\AIAgent` and `%LOCALAPPDATA%\luban-agent` (config, models, plugin state) is **not** moved automatically — merge it into `~/.luban-agent` manually when upgrading.

> Under the web host, providers/models plus notification, desk-pet and data-cleanup preferences are stored in the SQLite settings tables and the database wins; `users/<userId>/config.json` remains a file projection for the CLI/Codex (file-only mode). If the corresponding key exists in the database, editing this file manually is overridden by the stored value — change it from the settings page instead.

> Connectors (e.g. the Aliyun DevOps `yunxiao` connector) declare their **availability** in the `connectors` section of `config.json` (an undeclared connector counts as not installed); whether one is enabled in a given workspace is decided by `.luban-agent/connectors/<name>.json`. When an older install has no `connectors` section, a default declaration is seeded on first load.

> The workspace-roots allowlist is **machine-wide** and stored under the SQLite global key `workspace.roots`, with `~/.luban-agent/workspace-roots.json` as a file projection (shared by every user of the web host, defaulting to just `~/.luban-agent`); administrators maintain it under "Settings → Workspace roots". Once the key exists in the database, manual file edits are overridden by it; the value is read on every project creation, so no host restart is needed. It only constrains where new projects may be created and never affects already-registered workspaces.

> 📖 For complete configuration options, see each sub-project's README.

---

## 🔧 Technology Stack

| Component | Description |
|-----------|-------------|
| **.NET 10.0** | Target framework |
| **LuBan.AIAgent** | Agent runtime framework (multi-model routing / MCP / orchestration) |
| **Microsoft.Extensions.AI** | Unified chat client abstraction |
| **Terminal.Gui 2.6.0** | CLI full-screen TUI framework (24-bit TrueColor, alt-screen) |
| **Avalonia 12.2.1** | Desktop shell UI framework (embedded `Avalonia.Controls.WebView`) |
| **SAEA.MVC** | HTTP/SSE host for WebHost (IOCP, self-hosted, no ASP.NET Core) |
| **SolidJS + TypeScript + Vite** | Web workbench frontend |
| **CommunityToolkit.Mvvm** | MVVM framework |
| **Microsoft.Playwright** | Browser automation engine |
| **Microsoft.ML.OnnxRuntime** | ONNX model inference (semantic retrieval) |
| **SqlSugar / SQLite** | Session & vector data storage |

---

## 💡 Tips

- 🖥️ **Multiple Clients, One Core**: the CLI suits terminal lovers and server environments; the desktop shell shows the same web workbench in a native window for people who prefer clicking; the browser can also hit the WebHost directly; configuration and sessions are fully shared
- ⌨️ **CLI Shortcuts**: `Esc` cancel task, `Shift+Tab` cycle permission modes, `Tab` toggle task view, `Ctrl+Q` quit, `Ctrl+O` add attachments
- ⌨️ **Web shortcuts**: `Ctrl+Shift+C` screenshot annotation, `Ctrl+Shift+F` pick images and files, `Ctrl+Shift+/` command palette; inside the composer `↑`/`↓` recall send history and `Esc` leaves history browsing
- 🔎 **Session search**: the magnifier in the top bar returns home and drops the caret into the left-rail search box, filtering by project name or session title; open sessions stay as tabs in the top bar with dots for running and waiting-for-confirmation states
- 🧠 **`@` skill picker**: in the CLI and the web UI (desktop shell included), typing `@` (or `@prefix`) in the composer lists the currently available skills — enabled ones only, including built-in, custom and workspace skills; `↑`/`↓` to move, `Tab`/`Enter` to insert `@skill`, `Esc` to close. It only inserts text; the model decides whether to call `Skill` based on the skill catalog in its system prompt
- 🛡️ **Four Permission Modes**: Default / Plan / AcceptEdits / BypassPermissions — in-workspace operations need no confirmation, while out-of-workspace and sensitive operations require user confirmation (this-time/turn/session grant tiers)
- 💬 Model routing uses `provider:model` format, supporting 20+ AI providers
- 🧩 **Multi-Agent Orchestration**: AI auto-decomposes complex tasks into DAG with serial/parallel SubAgent execution, and SubAgents inherit workspace long-term memory
- 📂 **Workspace Isolation**: Each workspace has its own session history and config directory (`.luban-agent/`), with a host-stable workspace ID that shares long-term memory
- 🔍 **LLM Wiki Knowledge Base**: After indexing local documents, conversations are automatically augmented with retrieval

---

## 🤝 Related Projects

- **[LuBan.Framework](https://github.com/yswenli/luban-framework)** - LuBan Framework Core
- **[LuBan.AIAgent](https://www.nuget.org/packages/LuBan.AIAgent/)** - AI Agent Runtime
- **[LuBan.DI](https://www.nuget.org/packages/LuBan.DI/)** - Dependency Injection Container
- **[LuBan.AIFlow](https://www.nuget.org/packages/LuBan.AIFlow/)** - AI Workflow Engine
- **[LuBan.Web.Core](https://www.nuget.org/packages/LuBan.Web.Core/)** - Web Core Components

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
