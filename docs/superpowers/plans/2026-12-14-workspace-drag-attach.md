# 工作区文件拖入输入框（零拷贝附加）实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 右侧「项目管理器」里的文件可以直接拖到会话输入框，成为待发送附件，全程不经过浏览器上传文件字节。

**Architecture:** 拖拽载荷走自定义 MIME（`application/x-luban-workspace-entry`），输入框投放后把条目登记成 `PendingAttachment`，`path` 用工作区内的绝对路径，`status` 直接 `ready`，复用现有发送链路；图片缩略图走 `/file/read`，不造 blob URL。零后端改动。

**Tech Stack:** Solid.js + TypeScript（Vite 构建）、SAEA.MVC 宿主（不改）、`npm run i18n:check` / `npx tsc --noEmit` 作为静态门禁。

**Spec:** `luban-agent/docs/superpowers/specs/2026-12-14-workspace-drag-attach-design.md`

## Global Constraints

- 不新增/修改任何 C# 代码、不新增 HTTP 接口；`/file/upload` 调用次数必须保持为 0。
- 附件上限 5（`bootstrap().attachments.maxCount`）；白名单 42 项；文本单文件 10MB；图片单文件 20MB；图片缩略图可用上限 10MB（`WebFileKinds.MaxImageBytes`）。
- 传给服务端的附件路径必须是**绝对路径**（历史回显靠它反算 `WebPath`，见 spec「约束」第 2 条）。
- 新增文案必须同时写进 14 个语言文件（`web/src/i18n/locales/*.ts`），键顺序与 zh-CN 一致、占位符集合一致。
- 前端构建命令在 `luban-agent/LubanAgentWebHost/web` 下执行；`npm run build` 不做类型检查，类型错误只能由 `npx tsc --noEmit` 拦住。
- 提交信息用中文 + conventional 前缀（`feat:` / `fix:`）；不执行 `git push`。

**验证策略说明：** 本工程没有 TypeScript 测试框架（`web/package.json` 只有 `dev` / `build` / `preview` / `i18n:check`），仓库约定前端验证 = 构建 + 手动冒烟（见 AGENTS.md「构建与测试」）。因此每个任务的「测试步骤」是静态门禁 + 明确的手动观察点，不写单测。

## Review Focus

- 拖入白名单外文件（`.tsx` / `.csproj` / `.pdf`）：期望明确拒绝并提示，不产生卡片、不发请求。
- 同一文件连续拖两次：期望只留一张卡片（服务端会对相同路径去重，卡片数不能多于实际附件数）。
- 拖入后在面板里改名/移动该文件再发送：期望出现 `chat.attachmentSkipped` 提示，而不是整轮无回复。
- 拖拽中途按 Esc 或拖回面板后松开：期望高亮消失、不产生卡片、面板文件不误移动。
- 未归属工作区的会话拖入：期望提示只读，不发请求。
- 10–20MB 的图片拖入：期望卡片显示图片图标、能正常发送，且不出现破图。

---

### Task 1: 拖拽载荷与投放通路（核心链路）

**Files:**
- Create: `luban-agent/LubanAgentWebHost/web/src/lib/workspaceDrag.ts`
- Modify: `luban-agent/LubanAgentWebHost/web/src/components/WorkspacePanel.tsx:1055-1068`（`beginDrag` / `effectAllowed`）
- Modify: `luban-agent/LubanAgentWebHost/web/src/pages/Chat.tsx:1645-1680`（新增上下文与投放函数）、`:2291-2300`（投放区事件）
- Modify: `luban-agent/LubanAgentWebHost/web/src/stores/chat.ts:2269-2307`（抽校验函数）、新增 `addWorkspaceEntries` 并导出

**Interfaces:**
- Produces（`lib/workspaceDrag.ts`）:
  - `export const WORKSPACE_DRAG_MIME = 'application/x-luban-workspace-entry';`
  - `export interface WorkspaceDropEntry { workspaceId: string; path: string; name: string; type: 'file' | 'dir'; size: number | null }`
  - `export function writeWorkspaceDrag(dataTransfer: DataTransfer | null, entry: WorkspaceDropEntry): void`
  - `export function hasWorkspaceDrag(dataTransfer: DataTransfer | null): boolean`
  - `export function readWorkspaceDrag(dataTransfer: DataTransfer | null): WorkspaceDropEntry | null`
  - `export function joinWorkspacePath(rootPath: string, relativePath: string): string`
- Produces（`stores/chat.ts`，并在 store 的 `return { ... }` 中导出）:
  - `addWorkspaceEntries(entries: WorkspaceDropEntry[], context: { workspaceId: string; rootPath: string }): void`

- [ ] **Step 1: 新建 `lib/workspaceDrag.ts`**

`writeWorkspaceDrag` 写 JSON 到 `WORKSPACE_DRAG_MIME`；`hasWorkspaceDrag` 用 `Array.from(dataTransfer?.types ?? []).includes(WORKSPACE_DRAG_MIME)`（`dragover` 阶段只能读 `types`，读不到内容）；`readWorkspaceDrag` 在 `drop` 阶段 `getData` 后 `JSON.parse`，解析失败或字段缺失返回 `null`；`joinWorkspacePath` 把 `rootPath` 去掉尾部 `\` 与 `/` 后用 `/` 拼上相对路径（`rootPath` 未归一化尾分隔符，后端 `WebFilePath.NormalizeRoot` 也要自己 trim）。

- [ ] **Step 2: `WorkspacePanel.tsx` 的 `beginDrag` 写入自定义载荷**

在现有 `setData('text/plain', entry.path)` 之后追加：仅当 `props.workspaceId` 非空时调用 `writeWorkspaceDrag(event.dataTransfer, { workspaceId: props.workspaceId, path: entry.path, name: entry.name, type: entry.type, size: entry.size })`；`effectAllowed` 由 `'move'` 改为 `'copyMove'`。`text/plain` 与本地 `dragSource()` 信号保持原样（面板内部移动不读 `dataTransfer`）。

- [ ] **Step 3: `Chat.tsx` 增加会话工作区上下文与投放函数**

在 `addFiles` 附近新增：

```ts
/** 当前会话的工作区：输入框要拿 rootPath 拼绝对路径，拿 workspaceId 做跨工作区校验与缩略图。 */
function currentWorkspace(): { workspaceId: string; rootPath: string } | null {
  const workspaceId = session()?.workspaceId;
  if (!workspaceId) return null;
  const workspace = (bootstrap()?.workspaces ?? []).find((item) => item.workspaceId === workspaceId);
  return workspace ? { workspaceId, rootPath: workspace.rootPath } : null;
}

function attachWorkspaceEntries(entries: WorkspaceDropEntry[]): void {
  const context = currentWorkspace();
  if (!context) {
    showToast(t('chat.unassignedReadonly'), 'info');
    return;
  }
  chat.addWorkspaceEntries(entries, context);
  composerApi?.focus();
}
```

- [ ] **Step 4: `Chat.tsx` 改写投放区三个事件**

`onDragOver`：`hasWorkspaceDrag(event.dataTransfer)` 或 `event.dataTransfer.types` 含 `'Files'` 时 `preventDefault()` + `setDragging(true)` + `dropEffect = 'copy'`；否则不拦、不亮。
`onDragLeave`：`if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;` 再 `setDragging(false)`。
`onDrop`：先 `event.preventDefault()`（投放目标是 `contenteditable`，不拦会把 `text/plain` 的相对路径当纯文本插进正文），再 `readWorkspaceDrag(...)`；命中则 `attachWorkspaceEntries([entry])`，否则退回现有 `addFiles(Array.from(dataTransfer.files))`。

- [ ] **Step 5: `stores/chat.ts` 抽出附件校验并实现 `addWorkspaceEntries`**

把 `addFiles` 里第 2288-2307 行的校验循环抽成模块级函数：

```ts
/** 与上传同一套口径；返回可直接 toast 的拒绝原因，null 表示通过。 */
function rejectAttachment(name: string, size: number, policy: AttachmentPolicy | undefined): string | null
```

判据顺序保持现状：无扩展名 → `chat.unknownFileType`；`policy.extensions` 不含 → `chat.unsupportedAttachment`；`policy.undecodableExtensions` 含 → `chat.undecodable`；非图片且 `size > policy.maxTextBytes` → `chat.textTooLarge`；图片且 `size > policy.maxImageUploadBytes` → `chat.imageTooLarge`。

图片判定拆成两层，避免再传一个假 `File`：新增 `function isImageExtension(policy: AttachmentPolicy | undefined, name: string): boolean`（`policy.imageExtensions` 按扩展名命中）；现有 `isImageAttachment(policy, file)` 改为「有 `policy.imageExtensions` 时委托 `isImageExtension(policy, file.name)`，否则回退 `file.type.startsWith('image/')`」。`addFiles` 的 2302 / 2315 两处调用保持不动，行为不变。

`addWorkspaceEntries` 逐条处理：`path` 已在 `pending()` 中 → 跳过（服务端会对相同路径 `Distinct`，卡片不能多于实际附件）；`type === 'dir'` → 本轮直接 `return`（Task 3 再补提示）；额度按 `policy.maxCount` 截断并 toast `chat.maxAttachmentsIgnored`；校验失败 toast 后跳过；通过则 push 一条 `PendingAttachment`：`status: 'ready'`、`path: joinWorkspacePath(context.rootPath, entry.path)`、`webPath: entry.path`、`size: entry.size ?? 0`、`mediaType: mediaTypeOf(entry.name, policy)`。

`mediaTypeOf(name, policy)`：`policy.imageExtensions` 命中时按扩展名给出 `image/png|jpeg|webp|gif|bmp|tiff`，其余一律 `'text/plain'`（只用于卡片图标与气泡 `Kind`，真实类型由服务端按扩展名解析）。

- [ ] **Step 6: 静态检查**

Run: `npx tsc --noEmit`
Expected: 无输出、退出码 0。

- [ ] **Step 7: 手动冒烟（核心链路）**

Run: 在 `luban-agent/LubanAgentWebHost` 下 `dotnet run`（或已有宿主）后打开会话页。
Expected：从面板拖 `.ts` / `.md` / `.json` 到输入框出现卡片；网络面板无 `/file/upload`；敲一句正文回车后，消息气泡显示该附件；刷新页面后历史里附件仍在。拖 `.tsx` 时 toast 提示不支持、无卡片。同一文件连续拖两次只出现一张卡片。拖拽中途按 Esc：高亮消失、无卡片、面板文件未被移动。未归属项目的会话拖入：提示 `chat.unassignedReadonly`。

- [ ] **Step 8: 提交**

```bash
git add luban-agent/LubanAgentWebHost/web/src/lib/workspaceDrag.ts \
        luban-agent/LubanAgentWebHost/web/src/components/WorkspacePanel.tsx \
        luban-agent/LubanAgentWebHost/web/src/pages/Chat.tsx \
        luban-agent/LubanAgentWebHost/web/src/stores/chat.ts
git commit -m "feat: 工作区文件可直接拖入会话输入框作为附件"
```

### Task 2: 图片缩略图（`previewSrc`）

**Files:**
- Modify: `luban-agent/LubanAgentWebHost/web/src/lib/types.ts:303-316`（`PendingAttachment` 增加 `previewSrc?: string`）
- Modify: `luban-agent/LubanAgentWebHost/web/src/stores/chat.ts`（`addWorkspaceEntries` 里为图片补 `previewSrc`）
- Modify: `luban-agent/LubanAgentWebHost/web/src/pages/Chat.tsx:2310-2345`（卡片渲染取 `previewUrl ?? previewSrc`，点击大图同源）

**Interfaces:**
- Consumes: Task 1 的 `addWorkspaceEntries`、`joinWorkspacePath`、`mediaTypeOf`
- Produces: `PendingAttachment.previewSrc?: string`（语义：可直接放进 `<img src>` 的工作区预览地址；`previewUrl` 继续只放 blob URL）

- [ ] **Step 1: `types.ts` 加字段**

```ts
/** 工作区图片的预览地址（`/file/read` 相对路径 URL）；上传得到的批次仍用 `previewUrl`。 */
previewSrc?: string;
```

- [ ] **Step 2: 登记时为图片补地址**

在 `stores/chat.ts` 顶部补 `import { fileReadUrl } from '../lib/filePreview';`。在 `addWorkspaceEntries` 生成条目的地方：`isImageExtension(policy, entry.name)` 为真且 `(entry.size ?? 0) <= 10 * 1024 * 1024` 时 `previewSrc = fileReadUrl({ path: entry.path, workspaceId: context.workspaceId })`（`lib/filePreview.ts:21`，返回 `/file/read?...`）；超过 10MB 不设（该接口对图片有 10MB 上限，超限只会得到 413 提示页）。

- [ ] **Step 3: 卡片渲染与点击大图改用同一来源**

在 `Chat.tsx` 的 `pending-item` 里取 `const preview = item.previewUrl ?? item.previewSrc;`，`<Show when={isImageMediaType(item.mediaType) && preview}>`、`<img src={preview}>`、`onClick={() => setThumbZoom({ url: preview!, name: item.fileName })}`。

- [ ] **Step 4: 静态检查**

Run: `npx tsc --noEmit`
Expected: 退出码 0。

- [ ] **Step 5: 手动冒烟（图片）**

Expected：拖一张 <10MB 的 `.png` 到输入框，卡片显示缩略图、点击可看大图；发送后气泡缩略图可点开；刷新页面后历史里的该图片仍可点开。拖一张 >10MB 且 ≤20MB 的图片：卡片显示图片图标（无缩略图），发送后服务端正常缩放处理，不出现破图。删除卡片（×）时控制台无 `revokeObjectURL` 相关报错。

- [ ] **Step 6: 提交**

```bash
git add luban-agent/LubanAgentWebHost/web/src/lib/types.ts \
        luban-agent/LubanAgentWebHost/web/src/stores/chat.ts \
        luban-agent/LubanAgentWebHost/web/src/pages/Chat.tsx
git commit -m "feat: 拖入的工作区图片显示缩略图"
```

### Task 3: 文件夹与跨工作区提示（新增两条文案）

**Files:**
- Modify: `luban-agent/LubanAgentWebHost/web/src/i18n/locales/zh-CN.ts` 及另外 13 个语言文件（`en` `az` `es` `id` `it` `ja` `ko` `pt` `pl` `ru` `th` `tr` `zh-TW`），插在 `chat.` 段末尾同一位置
- Modify: `luban-agent/LubanAgentWebHost/web/src/stores/chat.ts`（`addWorkspaceEntries` 的目录与工作区不匹配分支）

**Interfaces:**
- Consumes: Task 1 的 `addWorkspaceEntries(entries, context)`
- Produces: 语言键 `chat.folderNotAttachable`、`chat.workspaceDropMismatch`

- [ ] **Step 1: 加 zh-CN 文案**

```ts
'chat.folderNotAttachable': '文件夹不能直接附加，请拖入其中的文件',
'chat.workspaceDropMismatch': '该文件不属于当前会话的工作区，无法附加',
```

- [ ] **Step 2: 同步其余 13 个语言文件**

逐文件在**同一位置**插入同两个键，占位符与 zh-CN 保持一致（两条都不带占位符）。

- [ ] **Step 3: `addWorkspaceEntries` 补两个分支**

`entry.workspaceId !== context.workspaceId` → toast `chat.workspaceDropMismatch` 后跳过；`entry.type === 'dir'` → toast `chat.folderNotAttachable` 后跳过（替换 Task 1 里的静默 `return`）。

- [ ] **Step 4: 静态检查**

Run: `npm run i18n:check && npx tsc --noEmit`
Expected: `i18n 校验通过：14 个语言包，各 <N> 条文案`，且 tsc 退出码 0。

- [ ] **Step 5: 手动冒烟**

Expected：拖文件夹 → toast 提示、无卡片、无请求。切换语言后（如 English）拖文件夹，提示为对应语言文案。

- [ ] **Step 6: 提交**

```bash
git add luban-agent/LubanAgentWebHost/web/src/i18n/locales luban-agent/LubanAgentWebHost/web/src/stores/chat.ts
git commit -m "feat: 拖入文件夹与跨工作区文件的提示文案"
```

### Task 4: 全量验证与收尾

**Files:**
- Modify: `luban-agent/LubanAgentWebHost/wwwroot/**`（`npm run build` 的产物，构建时自动生成，不要手工编辑）

- [ ] **Step 1: 类型与文案门禁**

Run: `cd luban-agent/LubanAgentWebHost/web && npx tsc --noEmit && npm run i18n:check`
Expected: 两条命令均退出码 0。

- [ ] **Step 2: 构建**

Run: `npm run build`
Expected: 构建成功，产物写入 `../wwwroot`（`index.html` + `assets/`）。

- [ ] **Step 3: 按 spec「验收」逐条冒烟**

覆盖：`.ts/.md/.cs/.png/.json` 拖入出卡片、无 `/file/upload`；`.tsx/.csproj/.pdf` 被拒；第 6 个附件被截断并提示；同一文件拖两次只有一张卡片；拖入后改名再发送出现 `attachmentSkipped`；系统拖入 / 粘贴截图 / ＋菜单行为不变；未归属项目会话被拦；无正文不发送。

- [ ] **Step 4: 提交构建产物（如仓库跟踪 wwwroot）**

```bash
git add luban-agent/LubanAgentWebHost/wwwroot
git commit -m "build: 更新 Web 前端产物"
```

若 `git status` 显示 `wwwroot` 未被跟踪或产物由打包流程统一生成，则跳过本步并在收尾说明中注明。