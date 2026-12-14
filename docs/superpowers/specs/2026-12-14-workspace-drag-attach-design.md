# 工作区文件拖入输入框（零拷贝附加）设计

日期：2026-12-14
状态：已批准（方案 B），2026-12-14 按代码审查修订

## 意图

会话页右侧「项目管理器」里的文件，目前只能靠「＋菜单 → 选文件」或从操作系统拖入重新上传。用户已经在工作区里看着这个文件，拖它到输入框却毫无反应：输入框只在 `dataTransfer.files` 上工作（`Chat.tsx:1668`），而面板内部拖拽写的是 `text/plain` 相对路径（`WorkspacePanel.tsx:1056`）。拖到输入框时 `files` 为空，静默吞掉，同时 `onDragOver` 仍把投放区高亮成「可以放」。

目标体验：从右侧文件树把文件拖到输入框，输入区出现一张附件卡片（名称 + 体积 + 图片缩略图），与从系统拖入完全同形；发送时和上传附件走同一条链路，但**不经过浏览器传输文件字节**。

## 目标

- 文件树中的文件拖入输入框 → 立即成为待发送附件卡片，状态直接 `ready`。
- 与现有附件全链路一致：5 个上限、类型校验、发送随消息、历史回显、图片视觉能力门禁。
- 零字节传输：不调 `/file/upload`，不做浏览器侧图片压缩。
- 不改后端；不动操作系统拖入 / 粘贴 / ＋菜单三条既有通路。

## 非目标

- 不支持文件夹拖入（见「实现者留白」第 1 条）。
- 不做 `@路径` 引用胶囊（方案 A 的形态）。
- 不做多选拖拽：文件树没有多选，一次只拖一个节点。
- **不做「只有附件、没有正文」的发送**：`send()` 在正文为空时直接返回（`stores/chat.ts:1871-1872`），`submit()` 同样拦截（`Chat.tsx:1508-1509`），服务端也会 400（`WebAgentService.cs:182`、`294`）。放开它要前后端一起改，属于另一个需求。拖入文件后用户仍需敲一句正文。
- 不做「拖入时自动打开右侧面板 / 自动定位文件」这类联动。

## 反目标

- 为了「统一」把上传通路改造成 path-only：上传仍是「工作区外文件」的唯一入口，不能被削弱。
- 让附件卡片看上去已就绪、实际发送时才报「文件不存在」：能在投放时校验的必须在投放时校验。

## 约束

- 面板条目只给出相对工作区根的 `/` 分隔路径（`WorkspaceEntry.path`，`lib/workspaceFiles.ts:4-11`）与 `size`（文件有值、目录为 `null`，`WebFileService.cs:230`）；`Workspace.rootPath` 是绝对路径（`types.ts:12`），但未归一化尾分隔符（后端 `WebFilePath.NormalizeRoot` 要自己 trim，见 `WebFilePath.cs:483-484`），前端拼接前必须 trim。
- **必须传绝对路径**：历史回显的 `WebPath` 是服务端用 `SourcePath` 反算的（`WebSessionService.AttachWebPaths`，`WebSessionService.cs:897-948`，走 `WebFilePath.TryGetRelative`）。若传相对路径，`TryGetRelative` 会按进程工作目录解析而失败，历史消息里的图片就失去缩略图与点击预览。
- 后端附件入参就是路径列表，不校验必须来自 temp 目录（`WebAgentService.NormalizeAttachments`，`1186`）；落盘拷贝只发生在上传时（`WebAttachmentService.cs:82-88`）。
- 框架侧另有一道 25MB 单文件上限（`AttachmentsOptions.MaxFileBytes`，`AttachmentsOptions.cs:43`，判在 `DefaultAttachmentSourceResolver.cs:132`），比前端阈值宽松，不构成新限制。
- 附件类型白名单 42 项（`MediaTypeUtil.ExtensionToMediaType`），不含 `.pdf` / `.tsx` / `.csproj` / `.axaml` / `.slnx`。本仓库前端源码绝大多数是 `.tsx`，拖它会被拒（见「已知限制」第 1 条）。
- 附件上限 5：前端 `bootstrap().attachments.maxCount`，后端 `AttachmentService.MaxAttachmentsPerMessage`（`AttachmentService.cs:42`）。
- 服务端处理附件时自己做尺寸兜底：图片超过 2000px 或 5MB 会缩放重编码，文本 ≤50KB 内联、>50KB 只注入「用 Read 工具读该路径」的指引、>10MB 报错（`DefaultAttachmentProcessor.cs:101-203`）。前端不必为「大文件」做额外处理，沿用上传前的校验口径即可。
- 图片卡片缩略图走 `/file/read`，该接口对图片有 10MB 预览上限（`WebFileKinds.MaxImageBytes`，`WebFileKinds.cs:50`），小于附件允许的 20MB；超限时缩略图会拿到 413 提示页。
- UI 文案须同步 14 个语言文件（`web/src/i18n/locales/*.ts`）：`npm run i18n:check`（`src/i18n/check.mjs`）校验键数量、**键顺序**与占位符集合，新键必须插在所有语言文件的同一位置。
- `npm run build`（vite）不做类型检查；类型错误只能靠 `npx tsc --noEmit` 发现，`satisfies Record<MessageKey, string>` 的缺键约束也一样。

## 方案

三个候选，均已写过对比：

- **A 引用式**：拖入插入 `@相对路径`，后端 `ParseFileReferences` 自动转附件。改动量最小，但没有附件卡片那种「已挂上」的确定感。
- **B 零拷贝附件式（已选）**：直接复用待发送附件列表，`path` 用工作区里的原文件绝对路径，跳过上传。
- **C 混合分流**：图片走附件、代码走 `@引用`。能力最全，但两条分支 + 14 个语言文件的新文案，改动面明显大于本次需求。

选 B 的理由：用户要的形态就是「和从系统拖入一样」，B 复用现有 `PendingAttachment` 全套 UI 与发送链路；后端处理器已对超大图片/大文本做了兜底，我最初担心的「大文件把上下文塞满」不成立（>50KB 的文本只注入路径指引）。剩余代价是扩展名白名单与 5 个上限，这两条本来就和现有附件规则一致。

## 设计

### 1. 拖拽载荷（`WorkspacePanel.tsx:beginDrag`）

`dragstart` 追加自定义 MIME：

```
application/x-luban-workspace-entry
{ "workspaceId": "...", "path": "src/a.ts", "name": "a.ts", "type": "file", "size": 1234 }
```

保留现有 `text/plain`（面板内部移动靠本地 `dragSource()` 信号，不看 `dataTransfer`，两者互不影响）。`effectAllowed` 从 `move` 改为 `copyMove`：拖到树上是移动，拖到输入框是复制引用。面板内节点的 `dropEffect = 'move'`（`WorkspacePanel.tsx:1241`）与 `copyMove` 兼容，不需要改。

### 2. 投放判定（`Chat.tsx` composer 的 `onDragOver` / `onDragLeave` / `onDrop`）

浏览器在 `dragover` 阶段处于「保护模式」，`getData()` 一律返回空串，**只能读 `dataTransfer.types`**；真正的载荷要到 `drop` 才能取。因此：

- `dragOver`：`types` 含自定义 MIME → `preventDefault()` + `dropEffect='copy'` + 亮高亮；含 `Files` → 沿用现在的行为 + `'copy'`；都没有 → 不 `preventDefault`、不亮高亮（顺手修掉「拖任何东西都像能放」的现状）。
- `dragLeave`：用 `event.currentTarget.contains(event.relatedTarget)` 过滤子元素间移动，避免高亮抖动。
- `drop`：先 `preventDefault()`（**必须**：投放目标是 `contenteditable` 的 `ComposerEditor`，不拦会把它当纯文本粘贴，把 `text/plain` 的相对路径插进正文），再读自定义 MIME；读得到 → 新增的 `attachWorkspaceEntries(...)`；读不到但有 `files` → 现有 `addFiles`；都没有 → 什么也不做。
- 已绑定的 `unassigned()`（未归属项目的会话，`Chat.tsx:1647-1650`）继续生效：只提示 `chat.unassignedReadonly`，不产生卡片。

### 3. 附件登记（`stores/chat.ts` 新增 `addWorkspaceEntries`）

签名：`addWorkspaceEntries(entries: WorkspaceDropEntry[], context: { workspaceId: string; rootPath: string })`。`Chat.tsx` 从 `session()` 取 `workspaceId`、从 `bootstrap().workspaces` 取 `rootPath` 后传入（store 自身没有 workspace 信息）。

对每个条目：

1. **去重**：按 `path` 与现有 `pending()` 比对，已在列表里的跳过。原因见「已知限制」第 4 条——同一路径提交两次会被服务端 `Distinct` 合并，卡片数会与真实附件数不一致。
2. **额度**：`pending().length` 与 `policy.maxCount` 对齐，超限用 `chat.maxAttachmentsIgnored` 提示并截断。
3. **类型校验**（与 `addFiles` 同口径，把现有循环里的校验抽成共用函数，不复制逻辑）：
   - 无扩展名 → `chat.unknownFileType`；
   - 不在 `policy.extensions` → `chat.unsupportedAttachment`；
   - 在 `policy.undecodableExtensions`（HEIC/TIFF）→ `chat.undecodable`；
   - 非图片且 `size > policy.maxTextBytes` → `chat.textTooLarge`；图片且 `size > policy.maxImageUploadBytes` → `chat.imageTooLarge`；
   - `type === 'dir'` → `chat.folderNotAttachable`（新键）。
4. **登记** `PendingAttachment`：`status:'ready'`、`path = ${rootPath 去尾分隔符}/${entry.path}`、`webPath = entry.path`、`size = entry.size ?? 0`、`mediaType = mediaTypeOf(entry.path, policy)`。
5. **缩略图**：图片且 `size <= 10MB` 时给 `previewSrc = fileReadUrl({ path: webPath, workspaceId })`（`lib/filePreview.ts:21`）；超过 10MB 不给（`/file/read` 会 413），退回文件图标。
6. **跨工作区保护**：`entry.workspaceId !== context.workspaceId` 时拒绝并提示 `chat.workspaceDropMismatch`（新键）。正常交互不会发生（面板与输入框同属一个会话），防的是组件生命周期错位。

`PendingAttachment` 增一个可选字段 `previewSrc?: string`，`previewUrl` 保持「blob URL」的语义不变。现在有 5 处 `URL.revokeObjectURL(previewUrl)`（`chat.ts:1920`、`2332`、`2368`、`2432`、`2492`），把 `/file/read` 的 URL 塞进 `previewUrl` 虽然按规范是空操作，但语义错位、后患大。

`mediaTypeOf` 只需覆盖图片：`policy.imageExtensions` 命中时映射到 `image/png|jpeg|webp|gif|bmp|tiff`，其余一律 `text/plain`。它只影响卡片图标、气泡 `Kind` 与缩略图判定（`isImageMediaType`，`lib/format.ts:252`），真实媒体类型由服务端按扩展名重新解析（`DefaultAttachmentProcessor.ProcessAsync`），不会漂移。

### 4. 发送与回显

发送链路不改：`PendingAttachment` → `QueuedMessage.attachments`（`chat.ts:1883-1891`）→ 请求体 `attachments: message.attachments.map(item => item.path)`（`chat.ts:2048`）→ 框架 `AgentHost.PrepareAttachmentsAsync`（`AgentHost.cs:237-301`）解析 + 处理。

绝对路径在这里正好对上两件事：`AttachmentPathClassifier` 把盘符/UNC/`/` 开头判为本地绝对路径直接命中（`AttachmentPathClassifier.cs:73-88`）；历史回显的 `WebPath` 反算也才有据可依（见「约束」第 2 条）。

### 5. 交互细节

- 拖入成功不加额外反馈，卡片本身就是反馈。
- 拖入失败（类型不支持、超限、文件夹、跨工作区）：toast 说明原因，不产生卡片。
- 卡片与源文件是**引用关系**：拖入后在工作区里改名/移动/删除原文件，再发送会在服务端报 `attachment.skipped`（`AgentHost.cs:289`），前端已有 `chat.attachmentSkipped` 提示（`chat.ts:1292-1300`）。不做路径跟随。

### 6. 文案

新增 2 个键，插在 `chat.` 段落末尾（所有语言文件同一位置）：

- `chat.folderNotAttachable`：文件夹不能直接附加，请拖入其中的文件。
- `chat.workspaceDropMismatch`：该文件不属于当前会话的工作区，无法附加。

## 已知限制

1. **`.tsx` / `.csproj` / `.axaml` / `.slnx` / `.pdf` 不支持**（不在 42 项白名单里）。本仓库前端源码几乎全是 `.tsx`，拖入会被明确拒绝。要放开只能改框架 `MediaTypeUtil.ExtensionToMediaType`，还要同步 `MediaTypeUtilUnitTest` 里「42 项」的断言，并重新发包——**本次不做**，先按「明确拒绝 + 提示」上线，收集真实使用意愿后再议。
2. **没有正文不能发送**（见「非目标」）。拖入文件后必须再敲一句话。
3. **10–20MB 的图片没有缩略图**（`/file/read` 上限 10MB），卡片显示图片图标，附件本身仍可发送。
4. **同一文件拖两次**：前端按 `path` 去重，只留一张卡片；若绕过前端（API 直调），框架层 `Distinct(StringComparer.Ordinal)` 会合并成一份（`AgentHost.cs:241-245`）。
5. 附件卡片不复制文件，源文件被改名/移动后发送失败，只能重新拖入。

## 实现者留白

1. **文件夹**：拒绝并提示。要支持需前端递归列举（`/file/list` 一层层拉，或新增接口），还要定「撞 5 个上限后怎么截断」，另行设计。
2. **操作系统拖入文件夹**：Chrome 下 `dataTransfer.files` 对目录为空，现状同样静默无反应。本次不改；要修需 `webkitGetAsEntry` 递归。
3. **`size` 为空**（理论上只有目录，已在类型校验前拦掉）：跳过体积类校验，交给服务端兜底。

## 验收

自动化（顺序执行，全部为人工可复核的命令）：

1. `cd luban-agent/LubanAgentWebHost/web && npx tsc --noEmit` — 类型与语言包缺键检查。
2. `npm run i18n:check` — 14 个语言包键序 / 占位符一致。
3. `npm run build` — 产物落到 `../wwwroot`。

手动冒烟（`dotnet run` 起 WebHost）：

- 从面板拖 `.ts` / `.md` / `.cs` / `.png` / `.json` 到输入框：出现卡片，浏览器网络面板里**没有** `/file/upload` 请求。
- 拖动过程中高亮跟随，鼠标在卡片区子元素间移动时不高亮抖动；拖到消息列表 / 输入框外不亮。
- 拖 `.tsx` / `.csproj` / `.pdf`：toast 提示不支持，无卡片、无请求。
- 拖入第 6 个附件：toast 提示上限，前 5 个保留。
- 同一文件连续拖两次：只有一张卡片。
- 拖图片：卡片显示缩略图，发送后气泡可点开预览；刷新页面后历史消息里的图片附件仍可点开。
- 拖文件夹：toast 提示 `chat.folderNotAttachable`，无卡片、无请求。
- 从系统拖入文件、粘贴截图、＋菜单：行为与改动前一致。
- 未绑定工作区的会话：拖入被拦并提示 `chat.unassignedReadonly`。
- 拖入后清空正文点发送：不发送（与改动前一致，符合「非目标」）。