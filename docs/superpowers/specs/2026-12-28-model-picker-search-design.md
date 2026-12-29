# 模型选择搜索、能力设置快捷入口与图片输入开关设计

- 状态：已确认并落码（Q1/Q2、R1–R8 全部确认；改动 8 为追加，见 R8）
- 范围：`LubanAgentWebHost/web`（前端交互与类型）、`LubanAgentWebHost/I18n/locales`（14 份词表）；**不改后端 C# 契约与判定逻辑**
- 上游设计依据：无上游 PRD；模型能力登记的后端语义沿用 `docs/实施设计-模型能力登记与上下文档位下拉.md` §5（图片能力三态、`Reset` 清登记、`null` 不修改）。

---

## 1. 目标

1. 对话页模型 pill 显示「未选择模型」时，点击直接去 `/profile/provider` 配置供应商，不再弹空模型菜单。
2. 对话页模型菜单顶端增加固定搜索框（放大镜图标），即时筛选下方模型列表。
3. 每个模型行右侧增加仅图标的设置按钮：点击进入 `/profile/model` 并自动弹出该模型的「模型能力」对话框。
4. `/profile/model` 页面增加固定搜索框，筛选模型列表；列表区限高内部滚动，搜索框不随列表滚动。
5. 「模型能力」对话框新增「图片输入」复选框，允许用户在聊天时向该模型发送图片附件；取消勾选时对话页拦截图片输入。
6. 模型行尾的设置（齿轮）图标**仅在该行被悬浮/聚焦或为当前选中行时显示**，平时隐藏以保持列表干净。
7. `/profile/model` 列表行内的操作按钮（能力、设为新会话默认、重命名、删除）与顶部「刷新」增加图标，让用户一眼看出可点击。
8. `/profile/model` 页面撑满可视高度：「新增自定义模型」区块贴底，模型列表吃满剩余高度（尽量多显示模型行，列表内部滚动）。

## 2. 已确认规格

| 项 | 决定 | 说明 |
|---|---|---|
| Q1 | 选 A | 只要 pill 显示「未选择模型」（`sessionModel()` 缺 `providerId` 或 `modelId`）就跳 `/profile/provider` |
| Q2 | 选 A | `/profile/model` 模型列表区限高内部滚动，搜索框置于列表上方 |
| R1（已确认） | 选 A | 「图片输入」复选框两态显示（勾选=允许，未勾选=不允许）；**仅值变化时提交 `true` / `false`**，未改动则省略 `supportsImage`，保留后端「未知（乐观放行）+ 自动探测」；`null` 加载显示为勾选。**恢复内置默认**（`reset=true`）由后端同时清除档案与图片登记 |
| R2（已确认） | 选 A | `supportsImage === false` 时：所有附件入口统一在 `addFiles` / 工作区拖入处过滤掉图片并 toast；「截图」入口与 `Ctrl+Shift+C` 置灰/提示；「图片和文件」仍可传文本文件（图片被忽略）；后端 `CanAttach` 继续兜底 |
| R3（已确认） | 选 A | 前端把「恢复内置默认」可用条件放宽为 `hasOverride \|\| supportsImage != null`，不改后端（只登记了图片能力也能恢复） |
| R4 | 管理员从对话页点齿轮时，自动把视角切回本人（`setProfileViewUserId(currentUser().userId)`），避免落入「请选择用户」空态 |
| R5 | 「图片输入」能力变化后需刷新对话页判定：非草稿会话由 `reloadSessionGenerations()` 刷新；草稿会话依赖 `bootstrap`，补一次静默刷新 |
| R6（已确认） | 选 A | `.menu-row-gear` 默认 `opacity: 0; pointer-events: none`；`.menu-row:hover .menu-row-gear, .menu-row.active .menu-row-gear, .menu-row:focus-within .menu-row-gear, .menu-row-gear:focus-visible` 时恢复可见（`active` = 当前已选模型行；保留键盘可达） |
| R8（追加改动 8，已确认） | 选 A | `/profile/model` 撑满可视高度：搜索框固定在列表上方，模型列表吃满剩余高度并内部滚动（保底 `140px`，列表短时也占位），「新增自定义模型」区块（输入框 + 添加按钮）贴底（`margin-top: auto`）；窗口过矮时整页仍由 `.settings-body` 滚动兜底；窄屏 `<=760px` 不套用（保持堆叠 + 列表 `260px` 限高） |
| R7（已确认） | 选 A | `/profile/model` 按钮图标全部复用现有 `Icons.tsx`：能力=`settings`、设为新会话默认=`check`、重命名=`pencil`、删除=`trash`、刷新=`refresh`（`size={14}`，`<Icon/>` 在 `.btn` 内靠 `gap:6px` 自动留距，不新增图标） |

## 3. 现状依据

### 3.1 后端能力链路已就绪（本次不改）

| 事项 | 现状 | 锚点 |
|---|---|---|
| 档案读取 | `GetProfileAsync` 已回填 `SupportsImage = TryGetVision($"{provider}:{model}")` | `Services/WebModelService.cs:164-176` |
| 档案写入 | `Reset` → `ClearVision`；`SupportsImage` 有值 → `SetVision`；`null` 且非 `Reset` → 不动现有登记 | `Services/WebModelService.cs:223-233` |
| 契约 | `ModelProfileDto.SupportsImage`、`ModelProfileSaveRequest.SupportsImage`、`BootstrapDto.SupportsImage`、`SessionGenerationSettingsDto.SupportsImage` 均已存在 | `Models/ProviderContracts.cs:152-178`、`Models/BootstrapContracts.cs:33-48` |
| bootstrap 下发 | 已填当前选中模型的 `TryGetVision` | `Services/WebSystemService.cs:99-101` |
| 会话下发 | `SessionSettingsAsync` 已填会话模型的 `TryGetVision` | `Services/WebAgentService.cs:1412` |
| 附件判定 | `CanAttach = !hasImage \|\| SupportsVision(modelId)`；`SupportsVision = TryGet ?? true`；不支持时 `GetUnsupportedMessage` 返回提示 | `Core/Services/AttachmentService.cs:488-496`、`Core/Configuration/ModelCapability.cs:46-50` |
| Web 校验 | `WebAttachmentOrchestrator.Validate` 委托 `CanAttach`；框架 `AgentHost` 在附件处理后校验并 `ErrorEvent` | `Services/WebAttachmentOrchestrator.cs:29-51`、`luban-framework/LuBan.AIAgent/Hosting/AgentHost.cs:174` |
| 探针不覆盖手工登记 | `IsProbing = hasImage && TryGetVision(...) is null`，仅「未知」时探测 | `Core/Configuration/VisionCapabilityProbe.cs:54` |
| `hasOverride` | 仅查 `ModelProfiles`，不含 `ModelCapabilities` | `Core/Configuration/ConfigManager.cs:345-350` |

### 3.2 前端现状

| 事项 | 现状 | 锚点 |
|---|---|---|
| 模型 pill | 点击恒走 `openModelMenu`；未选模型时菜单里只有 `chat.noProviders` / `chat.loadingModels` | `web/src/pages/Chat.tsx:2300-2311`、`3094-3103`、`3627-3685` |
| 模型菜单结构 | `PopMenu` 内只有一个 `.menu-scroll`；行是单个 `<button class="menu-item">`（加图标按钮必须改行结构，不能 button 嵌套） | `web/src/pages/Chat.tsx:3629-3682`、`web/src/components/PopMenu.tsx:10-38` |
| 未选模型判定 | `sessionModelLabel` 在 `!providerId \|\| !modelId` 时返回 `app.modelUnselected`；提交守卫同源 | `web/src/stores/app.ts:737-751`、`web/src/pages/Chat.tsx:2143-2147` |
| 跨页导航 | `openProfile(tab)` → `#/profile/{tab}`；`Chat.tsx` 目前只导入 `openSettings` 等，未导入 `openProfile` | `web/src/lib/router.ts:105-107`、`Chat.tsx:44` |
| 管理员视角 | 模型页 `admin() && owner() === null` 显示「请选择用户」空态；视角是模块级 signal | `ModelTab.tsx:42-47`、`web/src/lib/profileView.ts:9-19`、`Profile/index.tsx:84-88` |
| `/profile/model` 列表 | `.model-list` 无搜索、无限高；`applyProfile` 未回读 `supportsImage`；`saveProfile` 请求体无 `supportsImage`；「恢复内置默认」只判 `hasOverride` | `ModelTab.tsx:241-367`、`409-442`、`460-571`、`styles.css:7547-7551` |
| 前端图片能力消费 | 仅 `ModelProfile` / `SessionGenerationSettings` 类型声明了 `supportsImage`，**零消费**；`Bootstrap` 类型未声明该字段 | `web/src/lib/types.ts:62-115` |
| `saveModelProfile` 注释 | 注释写「`null` / 省略 = 清除图片登记」，与后端「`null` = 不修改」不符，需修正 | `web/src/lib/settings.ts:91-102` |
| 附件入口 | `openFilePicker` / `onDrop` / `onPaste` / `ScreenshotOverlay` 全部汇入 `addFiles`；另有 `attachWorkspaceEntries`；截图项与快捷键 `Ctrl+Shift+C`、文件项与 `Ctrl+Shift+F` | `Chat.tsx:2230-2271`、`2313-2330`、`1478-1505`、`3388-3453`、`3782-3787` |
| 图片判定口径 | 前端已有按 `policy.imageExtensions` 扩展名判定、否则回退 MIME `image/` | `web/src/stores/chat.ts:837-853`、`web/src/lib/format.ts:278-286` |
| i18n | 14 份词表；`gen-keys.mjs` 按 `zh-CN.json` 键集生成 `MessageKey`；`apply-err-messages.mjs --check` 校验后端文案与 zh-CN 唯一性 | `I18n/tools/gen-keys.mjs`、`apply-err-messages.mjs`、`I18nCatalogUnitTest.cs` |
| 测试基线 | `npm run test:unit` = `inlineContent` + `requestTimeout` + `qaBlocks`（23 tests 全过）；`package.json` 已有他人未提交改动（追加 `qaBlocks.test.ts`） | `web/package.json:12` |

## 4. 设计细节

### 4.1 改动 1：未选模型直接去供应商页

- `Chat.tsx` 模型 pill `onClick` 分流：
  - `sessionModel(props.sessionId)?.providerId && .modelId` → 原 `openModelMenu(event)`；
  - 否则 → `openProfile('provider')`。
- 复用 `sessionModel` 与 `sessionModelLabel` 同一判定，不新增状态。

### 4.2 改动 2：模型菜单固定搜索框 + 图标设置按钮

- 菜单外层保持 `display:flex; flex-direction:column; overflow:hidden`；搜索框 `.menu-search` 放在 `.menu-scroll` 之外（`flex:0 0 auto`），列表仍在 `.menu-scroll` 内独立滚动。
- 搜索框：放大镜图标 + `<input type="search">` + 有内容时显示清除按钮（仅图标，复用 `close` 图标；title 用现有 `sessionList.searchClear`）。
- 过滤：新增纯函数 `web/src/lib/modelSearch.ts`
  - `matchesModelQuery(model, query)`：trim + 小写后的子串匹配；空查询恒真。
  - `filterModelGroups(groups, query)`：按供应商分组过滤模型，无命中的分组整体隐藏。
- 打开菜单时清空搜索并聚焦输入框（`createEffect` 监听 `modelMenu()`）。
- 行结构改为 `<div class="menu-row">` 包裹「主选择 `<button class="menu-row-pick">`」+「仅图标设置 `<button class="menu-row-gear">`」，避免嵌套 button；齿轮 `stopPropagation`，不触发选模型。
- 齿轮可见性（改动 6，R6 选 A）：默认 `opacity: 0; pointer-events: none`（保留占位避免行高跳动）；仅 `.menu-row:hover .menu-row-gear`、`.menu-row.active .menu-row-gear`（当前选中行）、`.menu-row:focus-within .menu-row-gear` 与 `.menu-row-gear:focus-visible` 时 `opacity: 1; pointer-events: auto`；`transition` 保留 `opacity` 过渡。
- 空态优先级：`providers.length === 0` → `chat.noProviders`；`modelsLoading()` → `chat.loadingModels`；否则过滤后无分组 → 新增 `model.searchEmpty`。

### 4.3 改动 3：齿轮 → `/profile/model` 并自动弹能力对话框

- 新增模块级请求槽 `web/src/lib/modelProfileRequest.ts`（仿 `workspacePanel.requestUsageTab` 的跨页请求思路）：
  - `requestModelProfile(providerId, modelId)` 写入待消费目标；
  - `consumeModelProfileRequest()` 读取并清空。
- 齿轮点击：`setModelMenu(null)` → 管理员先 `setProfileViewUserId(currentUser()?.userId)` → `requestModelProfile(provider.id, model)` → `openProfile('model')`。
- `ModelTab` 挂载/视角切换（`createEffect(on(owner, ...))`）时消费请求：
  - 有请求：以请求的 `providerId` 作为首选供应商调 `reload`（`reload` 既有 `keep` 参数），列表加载完成后按 `modelId` 找到 `ModelItem`（找不到则按 `modelId` 构造只读项）并 `openProfile(target)`；
  - 无请求：保持现有 `reload(null)` 行为；
  - 供应商不在清单中时忽略该请求，不报错。
- `reload` 需确保 `active()` 与请求 provider 一致后再打开弹窗（现有 `active() ?? keep` 在首次挂载 `active()===null` 下可满足）。

### 4.4 改动 4：`/profile/model` 固定搜索框

- 供应商头 `settings-form-head` 下、`.model-list` 上方新增 `.model-toolbar > .model-search`（放大镜 + `input type="search"` + 清除按钮），样式参照 `.profile-users-search`（`styles.css:6290-6328`）。
- `.model-toolbar` 使用 `position: sticky; top: 0;` 与表单底色，保证页面滚动时搜索框仍固定；`.model-list` 增加 `max-height` 与 `overflow-y: auto`（Q2=A，列表限高内部滚动）。
- 过滤复用 `filterModels(models, query)`（与菜单同一模块，纯函数）；无匹配时展示 `model.searchEmpty`；切换供应商时清空关键词。
- 搜索框仅在 `models().length > 0` 时展示。
- 列表按钮加图标（改动 7，R7 选 A）：行内「能力 / 设为新会话默认 / 重命名 / 删除」与顶部「刷新」按钮内嵌 `<Icon name="settings|check|pencil|trash|refresh" size={14} />`，文字不变（`.btn` 已为 `inline-flex; gap:6px`，无需改按钮尺寸）；「新会话默认」仍是纯文本 `.tag`，不加图标。
- 页面高度自适应（改动 8，R8 选 A）：`ModelTab` 外层包 `<div class="model-page">`，新增自定义模型块用 `.model-add-block` 承载；`@media (min-width: 761px)` 下：
  - `.settings-body:has(> .model-page)` 改为纵向 flex，`.model-page` → `.settings-pane` → `.settings-form` 逐层 `flex: 1 1 auto; min-height: 0`，`.settings-pane` 用 `grid-template-rows: minmax(0, 1fr); align-items: stretch` 让左栏与右栏同高；左栏 `.settings-list` 夹在 `min(560px, 58vh, 100%)` 不超出可视高度；
  - `.settings-form` 内的 `settings-form-head` / `field-hint` / `model-toolbar` / `settings-actions` 固定 `flex: 0 0 auto`；`.model-list` 改 `flex: 1 1 auto; min-height: 140px; max-height: none`；无模型时的 `.settings-list-empty` 也 `flex: 1 1 auto` 兜住剩余高度；
  - `.model-add-block` 用 `margin-top: auto` 贴底（列表短时也在页底），原内联 `margin-top: 16px` 移入该类规则；`.settings-actions` 的上边框保留在页底；
  - 窄屏 `<=760px` 不套用上述规则（整页纵向滚动、列表 `max-height: 260px` 不变）。
  - 依赖 `:has()`（`styles.css` 已有 `.settings-nav:has(+ .side-resizer)` 等先例）。

### 4.5 改动 5：「图片输入」复选框与对话页拦截

#### 4.5.1 弹窗与保存语义（R1 选 A）

- `ModelTab` 新增信号 `profileImage: boolean`（默认 `true`）。
- `applyProfile(info)`：`setProfileImage(info.supportsImage !== false)`（`true` / `null` 均显示勾选，`null` 为未知乐观放行）。
- `openProfile` 重置时 `setProfileImage(true)`。
- `saveProfile(false)`：
  - `const initial = profile()?.supportsImage !== false;`
  - `const changed = profileImage() !== initial;`
  - 请求体 `supportsImage: changed ? profileImage() : undefined`（`undefined` 不序列化，后端视为 `null` 不修改登记）。
- `saveProfile(true)`（恢复内置默认）：不传 `supportsImage`，依赖后端 `Reset` 同时 `ClearVision`。
- 弹窗内「思考档位」之后、「上下文窗口」之前新增「图片输入」`.field`：标题 `section-label` 为 `model.imageSection`（「图片输入」），其下 `<label class="check-field model-image-check"><input type="checkbox" ... /><span>{t('model.imageHint')}</span></label>`（复选标签即完整说明句「允许在聊天时向该模型发送图片附件；取消勾选后对话页会拦截图片选择、粘贴、拖拽与截图」，不再另加 `.field-hint`，避免标题与标签重复）。
- 「恢复内置默认」按钮 `disabled` 条件改为 `profileBusy() || (!profile()?.hasOverride && profile()?.supportsImage == null)`（R3）。
- 保存成功后：已有 `resetAgent()` + `reloadSessionGenerations()`；补一次 `refreshProviders()`（仅非代管他人时）刷新 `bootstrap` 的图片能力，供草稿会话使用。

#### 4.5.2 类型与 store 刷新（R5）

- `web/src/lib/types.ts` `Bootstrap` 增 `supportsImage?: boolean | null`。
- `web/src/stores/app.ts` `refreshProviders()` 除 `providers` / `selection` 外，一并回写 `reasoningEfforts` / `contextTiers` / `contextWindow` / `supportsImage`（这些字段在 bootstrap 中就是当前选中模型的能力）；`switchSessionModel` 草稿分支 `selectModel` 后调用一次；`ModelTab` 保存后调用。
- 修正 `web/src/lib/settings.ts` `saveModelProfile` 中 `supportsImage` 的注释为「`null` / 省略 = 不修改现有登记；`reset=true` 时清除登记」。

#### 4.5.3 对话页拦截（R2 选 A）

- `Chat.tsx` 增加能力计算：`const supportsImage = () => (generation()?.supportsImage ?? bootstrap()?.supportsImage) !== false;`，仅明确 `false` 拦截。
- 新增纯函数 `web/src/lib/attachmentSupport.ts`：
  - `isImageFile(policy, file)`：与 `stores/chat.ts` 同口径（优先 `policy.imageExtensions` 扩展名，否则 MIME `image/`）；
  - `partitionImageFiles(files, policy)` / `hasImageEntry(entries, policy)`：把图片与非图片拆分/识别工作区条目。
- `addFiles`：模型不支持图片时过滤出图片并 `showToast(t('chat.imageUnsupported'), 'info')`；剩余非图片文件继续上传；全是图片则直接返回。
- `attachWorkspaceEntries`：过滤工作区图片条目并同一提示。
- 「+」菜单「截图」项：`disabled={!captureSupported || !supportsImage()}`，`title` 在模型不支持时用 `chat.imageUnsupported`；`Ctrl+Shift+C` 同样拦截并 toast。「图片和文件」与 `Ctrl+Shift+F` 保持可用（仍可传文本文件），图片由 `addFiles` 过滤。
- 隐藏文件 input、拖放、粘贴、截图回传均汇入 `addFiles`，无需逐处分叉；后端 `CanAttach` 继续兜底（防绕过与竞态）。

## 5. 改动清单

| 文件 | 改动 |
|---|---|
| `web/src/lib/modelSearch.ts`（新） | `matchesModelQuery` / `filterModels` / `filterModelGroups` 纯函数 |
| `web/src/lib/modelSearch.test.ts`（新） | 搜索匹配、分组过滤、空查询、大小写、无命中用例（先红后绿） |
| `web/src/lib/modelProfileRequest.ts`（新） | `requestModelProfile` / `consumeModelProfileRequest` |
| `web/src/lib/modelProfileRequest.test.ts`（新） | 跨页请求写入与一次性消费用例 |
| `web/src/lib/attachmentSupport.ts`（新） | `isImageFile` / `partitionImageFiles` / `hasImageEntry` 纯函数 |
| `web/src/lib/attachmentSupport.test.ts`（新） | 扩展名优先、MIME 回退、混合文件拆分、工作区条目识别用例 |
| `web/src/lib/types.ts` | `Bootstrap` 增 `supportsImage?: boolean \| null` |
| `web/src/lib/settings.ts` | 修正 `supportsImage` 注释 |
| `web/src/stores/app.ts` | `refreshProviders` 补能力字段回写 |
| `web/src/pages/Chat.tsx` | ① pill 未选模型跳 `openProfile('provider')`；② 模型菜单固定搜索框 + 行拆 `menu-row`/`menu-row-pick`/`menu-row-gear`（齿轮按 R6 隐藏/显示）+ 齿轮跳转；③ 图片输入拦截与截图禁用 |
| `web/src/pages/settings/ModelTab.tsx` | ① 消费跨页能力请求并自动弹窗；② 搜索框 + 过滤 + 无匹配空态 + 切供应商清空；③ 图片输入复选框、`applyProfile`/`saveProfile` 接线、恢复默认可用条件、保存后 `refreshProviders`；④ 列表按钮与「刷新」加图标（`<Icon name="settings\|check\|pencil\|trash\|refresh" size={14}/>`）；⑤ 外层包裹 `.model-page`、新增块换 `.model-add-block` |
| `web/src/styles.css` | `.menu-search`、`.menu-row*`（含 `.menu-row-gear` 默认隐藏与 hover/active/focus 显示）、`.model-toolbar`、`.model-search`、`.model-list` 限高滚动、`.model-image-check`、`.model-add-block`、`.model-page` 撑满高度规则（`@media (min-width: 761px)`） |
| `I18n/locales/{14 份}.json` | 新增 5 键：`model.searchPlaceholder`、`model.searchEmpty`、`model.imageSection`、`model.imageHint`、`chat.imageUnsupported` |
| `web/src/i18n/keys.generated.ts` | 由 `node LubanAgentWebHost/I18n/tools/gen-keys.mjs` 重新生成 |
| `web/package.json` | `test:unit` 追加 3 个新测试文件（保留现有 `qaBlocks.test.ts`） |
| `model-picker-search-mockup.html`（根目录原型，可选） | 弹窗补「图片输入」复选框演示；`.menu-row-gear` 默认隐藏、hover/active/focus 显示；列表按钮与「刷新」补图标，与落码一致 |

## 6. 验证方案

1. **TDD**：先写 3 个新测试文件并追加到 `test:unit`，运行 `npm run test:unit` 看到新用例失败（RED），再实现到全绿（GREEN）。
2. `cd luban-agent/LubanAgentWebHost/web`：`npm run test:unit` 全绿（基线 23 tests + 新增用例）。
3. `npx tsc --noEmit`：0 错误。
4. `npm run i18n:check`：`apply-err-messages --check` 与 `gen-keys.mjs --check` 通过。
5. `cd luban-agent && dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~I18nCatalogUnitTest"`：14 份词表、占位符顺序、后端源文唯一等通过（未改后端 C#，不跑全量）。
6. 构建校验：`npx vite build --outDir .verify-dist && rm -rf .verify-dist`（不覆盖 `../wwwroot`，避免污染他人未提交产物）。
7. 手动冒烟（需启动宿主，未能运行则如实标注「未运行」）：① 未选模型点 pill → `/profile/provider`；② 菜单搜索框固定、过滤、清空、齿轮跳转自动弹窗；③ `/profile/model` 搜索框固定且列表内部滚动；④ 取消「图片输入」保存 → 对话页选图/粘贴/拖拽/截图被拦截并提示，后端直接传图报 `CanAttach` 错误；⑤ 勾选恢复后可发图；⑥ 恢复内置默认清登记；⑦ 菜单行平时不显示齿轮，hover 任意行或当前选中行时出现齿轮，键盘 Tab 聚焦行内按钮时也可见；⑧ `/profile/model` 各操作按钮与「刷新」均带图标且文字不换行；⑨ `/profile/model` 在桌面高度下页面撑满可视区：模型列表显示行数明显多于限高 260px 时（吃满剩余高度内部滚动），「新增自定义模型」输入框与「添加」按钮贴底；模型仅 1–2 个时新增块仍在页底；窗口压矮后列表不低于约 140px、整页可滚动；窄屏 `<=760px` 仍为堆叠 + 列表限高 260px。

## 7. 风险与后续

- **工作区未提交改动**：`luban-agent` 有多人未提交改动（含 `Chat.tsx`、`styles.css`、`types.ts`、`stores/chat.ts`、`package.json`、`zh-CN.json`/`en.json`、`wwwroot/`）。本次直接在现有工作区按文件小范围编辑，不新建 worktree（避免丢失他人未提交内容），**不覆盖、不整理他人改动**，不执行 `git push`/`reset`/`clean`。
- **`wwwroot` 产物**：不运行默认 `npm run build`（其 `outDir` 为 `../wwwroot` 且 `emptyOutDir: true`），用独立临时输出目录验证构建。
- **草稿会话能力刷新**：依赖 `refreshProviders` 静默回写 `bootstrap`；若失败只影响前端拦截，后端 `CanAttach` 仍会拦。
- **`hasOverride` 语义未改后端**：仅前端放宽「恢复内置默认」按钮条件；若后续 CLI 也需要同样入口，再评估是否把图片登记纳入后端 `hasOverride`。
- **未知态显示**：`null` 在弹窗中显示为勾选，用户不改动直接保存不会把模型固化为 `true`（R1），探针仍可在首次带图调用后回填。
- **历史设计文档**：`docs/实施设计-模型能力登记与上下文档位下拉.md` 中图片三态 radio 等规划未落地，本次以复选框为准。
