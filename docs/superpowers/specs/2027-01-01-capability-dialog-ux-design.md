# 能力资产页签弹窗化与市场搜索收敛（设计）

日期：2027-01-01
状态：方案 A 已选定，待评审问题回收后开工
上游设计依据：无上游 PRD；需求来自用户口述（个人中心「规则 / 技能 / MCP」三页签的交互形态调整）+ 现有实现核对

## 1. 意图与背景

需求原文（用户口述）：`lubanagentwebhost` 的个人中心里「规则」「技能」「mcp」的「新建」「编辑」都以对话框的方式，不要在页面下面显示；三个列表里都默认显示带图标的查看按钮，内容也以对话框的方式显示；「引入第三方技能」界面参考 mcp 的「从 MCP 市场导入」，两者搜索输入框的样式都优化一下，另外为了减少三方请求，都改为点搜索按钮后再请求搜索接口。

现状（已核对）：

- 新建 / 编辑是**页内底部表单**：`RuleTab.tsx:320`、`SkillTab.tsx:399`、`McpTab.tsx:349` 三处 `<Show when={draft()}><div class="inline-form">`，长表单把列表往下顶。
- 表格**没有查看入口**；且 `openEdit` 对内置条目直接返回（`RuleTab.tsx:143`、`SkillTab.tsx:196`、`McpTab.tsx:148`），非 `canWrite` 条目只剩「只读」字样，管理员也看不到内置条目正文。
- 两个市场导入界面的搜索行为不一致：MCP 侧边打字边查（`McpImportDrawer.tsx:18` `SEARCH_DEBOUNCE_MS = 300`、`:98` `onQueryInput`），且 `onMount` 就 `load(null)`（`:87-90`），打开抽屉即打一次上游；技能侧已是点按钮/回车才查（`SkillMarketDrawer.tsx:70` `runSearch`），但两处搜索框的标记与样式各自一套。

## 2. 目标 / 非目标

目标：

- 三个页签的「新建 / 编辑」改为居中弹窗，页内不再出现表单。
- 三个列表动作列首位固定渲染**带图标的查看按钮**（对所有条目：内置、只读、他人公开条目都可见），点击以只读弹窗展示条目内容。
- 技能市场与 MCP 市场共用一套搜索输入框组件与样式。
- MCP 市场改为「点搜索按钮（或回车）才请求」，与技能市场一致；打开抽屉不再自动请求。

非目标（本批不做）：

- 不改后端 `/capability/*` 任何接口与权限判定。
- 不改字段集合、校验规则、提交路径（仍走 `capabilityApi.save`）。
- 不把查看弹窗做成编辑器（不提供「从查看切到编辑」的按钮）。
- 不做技能附件文件清单的浏览（见 §5.3 的决策）。
- 不做 MCP 注册表后端的缓存策略调整（`(q, cursor)` 缓存 10 分钟已在上游设计里，不改）。

反目标（做了就算失败）：

- 查看弹窗对只读/内置条目打不开或显示不完整。
- 搜索行为改成「点按钮才查」后，翻页带上输入框里**尚未提交**的关键词。
- 表单提交失败时错误提示落到弹窗外面，用户看不见。
- 弹窗叠弹窗导致一次 Esc 关掉两层而丢草稿。

## 3. 约束（已核对）

- 通用弹窗外壳已有：`components/Dialog.tsx:16` `Modal`（`title` / `subtitle` / `footer` / `wide` / `className` / `busy` / `onClose`），默认 `max-width: 560px`（`styles.css:5379`），`dialog-body` 自带 `overflow-y: auto`（`styles.css:5426`）；`busy=true` 时遮罩、Esc、右上角关闭全部失效；`openModals` 只服务于 `Chat.tsx:747` 的 `hasOpenModal()` 守卫（挡住会话页「Esc 停止本轮」），**不做 Esc 路由**：每个实例各挂一个 `window` keydown（`Dialog.tsx:29-39`，Esc 判断在 `:32`），因此任何两个同时打开的 `Modal` 会被同一次 Esc 各关一次。
- 图标 `eye` 已存在（`components/Icons.tsx:473`），`search`（`:24`）亦是。
- 列表接口已返回查看所需的全部字段：规则 `ListRulesAsync` 给 `actionTypePattern/targetPattern/action/priority/content/source`（`CapabilityStore.cs:172-181`）；技能给 `category/triggerKeywords/promptTemplate/examples/content/fileCount/source/origin*`（`:220-237`，其中 `origin*` 为 `:232-236`）；MCP 给 `transport/command/url/args/headers/environment`，其中 headers/environment 已脱敏为 `******`（`:276-287`，脱敏常量 `SecretMask` 见 `:484`）。
- `capabilityApi.get` 的后端实现是「先 `ListAsync` 全表再筛一条」（`CapabilityStore.cs:52-54`），字段与列表完全一致 → 查看弹窗不需要再请求（决策 A1）。
- MCP 空关键词即「浏览全部」（`capability.mcp.market.search.ph` 文案已如此说明）；技能需 ≥2 字符（`SkillMarketDrawer.tsx:70-72`）。两个上游的约束不同，差异保留。
- i18n：词表真源在后端 `LubanAgentWebHost/I18n/locales/*.json`，共 14 份；zh-CN / en 各 2872 条为全量，其余 12 份各 2675 条，缺键按「目标语言 → 英文 → 简体中文 → 键名」回退（`I18nCatalog.cs:107-127`）。新增键只改 zh-CN + en 即可，其余语言自动回退英文；改完必须跑 `node LubanAgentWebHost/I18n/tools/gen-keys.mjs` 更新 `web/src/i18n/keys.generated.ts`，再 `npm run i18n:check`（`web/package.json` 的 `i18n:check`）。占位符出现顺序各语言须与 zh-CN 一致（测试 `Catalog_PlaceholderOrderMatchesSimplifiedChinese`）。
- `.inline-form` 目前只有这三处使用 + `styles.css:13869` 定义（已全库 Grep 确认）；`.form-row` / `.form-label` / `.form-hint` 仍被弹窗内表单与市场表单复用，**不能动**。

## 4. 方案（已选定 A）

| | A 就地弹窗化（选定） | B 字段清单驱动 | C 右侧抽屉 |
|---|---|---|---|
| 做法 | 三处 `inline-form` 原样搬进 `Modal`；新增只读查看弹窗；市场搜索框抽共享组件 | 另立字段元数据，查看/编辑共用一份清单 | 复用 `market-drawer` 右侧通高骨架 |
| 风险 | 低：提交、校验、权限一行不改 | 中高：内置只读、管理员字段、MCP JSON 校验都要塞进元数据 | 低，但 556px 下要压掉 132px 的标签列 |
| 代价 | 查看与编辑的字段顺序需人工同步 | 逐项回归三页签 | 观感与导入抽屉齐，宽度偏窄 |

选 A：本批要的就是「形态从页内挪到弹窗」，A 对既有逻辑零改动、可直接验证。B 的抽象收益要等第三个消费方才成立，C 会让 10 字段的长表单变窄。

## 5. 怎么做

### 5.1 提交逻辑不动，只换容器（决策 A2）

三个页签各自把 `<Show when={draft()}><div class="inline-form">…</div></Show>` 整块换成：

```
<Show when={draft()}>
  <Modal title={…} subtitle={…} busy={busy()} onClose={closeDraft} footer={…}>
    <div class="cap-form">…原字段 DOM 原样…</div>
  </Modal>
</Show>
```

- 字段 DOM、`onInput` / `onChange`、`draft()` 的读取方式一行不改。
- 「保存 / 取消」从表单内的 `.form-actions` 移到 `Modal` 的 `footer`（顺序：取消在左、保存在右，与 `TextPromptDialog` 一致）。
- 弹窗标题：新建用现有 `capability.{rule,skill,mcp}.new`；编辑用新增 `capability.{rule,skill,mcp}.edit`。副标题用 `item.name`（新建时无副标题）。
- 宽度用 Modal 默认（560px），不传 `wide`。10 个字段靠 `dialog-body` 自身滚动；`.cap-form` 给 `display:flex; flex-direction:column; gap:10px; padding-bottom:14px`（弹窗已有内边距，不要再加边框与外边距）。
- 搬完后删除 `styles.css:13869` 的 `.inline-form` 规则（无其他使用者）。
- **决策 A9**：三页签的 `submit()` 现状没有 busy 守卫——`setBusy(true)` 只出现在 import / export / toggleBuiltin（`RuleTab.tsx:80/98/114`、`SkillTab.tsx:108/131/150/166`、`McpTab.tsx:85/103/119`）。表单搬进弹窗后，这就意味着「请求还在跑也能按 Esc 关掉弹窗、草稿丢失」，连点保存也会重复提交（现状页内表单同样无守卫，但入口在弹窗 footer 更容易连点）。整改：每页新增 `submitting` 信号，`submit()` 开头置 true、`finally` 置 false，`Modal` 传 `busy={busy() || submitting()}`，footer 的保存按钮 `disabled={submitting()}`。字段、校验与提交路径不变。

### 5.2 错误信号必须拆成两个（决策 A3，方案 A 的唯一真实风险）

三个页签当前共用一个 `error` 信号，既显示页外的 `.notice warn`，又被 `submit()` 的 catch 写入。表单搬进弹窗后，`submit()` 的错误会显示在**弹窗外面**——用户看不见。因此每页拆成：

- `listError`：导入 / 导出 / 删除 / 启停失败 → 页外 `.notice warn`，行为不变。
- `draftError`：`submit()` 的失败与 MCP 的 JSON 校验提示（`McpTab.tsx` 的 `capability.mcp.invalidJson`）→ 弹窗体内顶部 `.notice warn`。

`openCreate` / `openEdit` 时两者都清空；`closeDraft` 清 `draftError`。

**不需要第三个信号**：两个市场抽屉的错误各自封闭在自己的组件里（`McpImportDrawer` 自持 `error` / `notice`，`:48` / `:282-287`；`SkillMarketDrawer` 自持 `searchError` / `detailError` / `installError`，`:38` / `:42` / `:52`），从不上抛到页签，本次不动它们。

### 5.3 查看弹窗（决策 A1、A4）

新建 `components/CapabilityViewDialog.tsx`，一处实现，三个页签各传 `kind` 与 `item`：

- 数据源 = 列表里的 `CapabilityItem`，**不发请求**。依据：后端 `get` 内部就是 `ListAsync` 后筛一条，字段与列表相同（§3）。因此点开即显，也不会出现加载态。
- 标题 `capability.{rule,skill,mcp}.view`，副标题 `item.name`，footer 只有「关闭」。
- 内容用 `.form-row` 复刻表单的字段顺序（与编辑弹窗一一对应，人工同步），值为只读文本：单行用 `.view-value`，多行（规则的 `content`、技能的 `promptTemplate` / `content`、MCP 的三个 JSON）用 `.view-pre`（等宽、`white-space:pre-wrap`、自身 `max-height` + 滚动）。
- MCP 的 headers / environment 显示脱敏值（`******`），并复用现有提示 `capability.mcp.maskedHint`。
- 技能只显示 `extra.fileCount` 这个数字，**不调 `/capability/skill/files`**：该接口的清单从未在界面上展示过，需求也没要，留着不动（决策 A4）。
- 内置条目的正文能否看到：能。`ListRulesAsync` 返回 `content`（`CapabilityStore.cs:172-181`），`ListSkillsAsync` 返回 `promptTemplate` / `examples` / `content` 全文（`:220-237`），列表项本身就带全文，不依赖详情接口。
- 提交中不可取消（`busy=true` 使遮罩 / Esc / 关闭失效）**是有意接受**的：与市场抽屉（`McpImportDrawer` / `SkillMarketDrawer` 同样传 `busy`）一致，不为此给 `Modal` 加 prop。
- 「查看」与「编辑」是两条互不跳转的路径；动作列上的编辑/删除入口保持现有权限判定不变（内置条目、`canWrite=false` 依旧没有编辑按钮），只有查看按钮对所有人、所有条目无条件渲染。

### 5.4 动作列与样式（决策 A5）

三个页签的动作列首位插入查看按钮，带图标 + 文字，与同列文本动作同风格：

```
<button class="link icon-link" title={t('common.view')} onClick={() => setViewing(item)}>
  <Icon name="eye" size={14} />{t('common.view')}
</button>
```

- 用 `icon-btn`（32×32 纯图标）会高出表格行并挤掉同列的编辑/删除，故选 `link + 图标 + 文字`。
- 新增键 `common.view`（与 `common.edit` / `common.delete` 并列）。
- 需要 `.icon-link` 的 `display:inline-flex; align-items:center; gap:4px` 样式；动作列宽（`.capability-rule-row` 末列 108px、技能 132px、MCP 108px，`styles.css:13793-13803`）需各加约 44px，否则换行——具体像素由实现时按实际渲染定，**该列宽度必须跟着放宽**。注意技能行的动作最多有 4 个：市场来源的条目本身已有「更新 / 编辑 / 删除」三个（`SkillTab.tsx:361-372`），加查看后是四个，技能末列要按 4 个动作算。

### 5.5 市场搜索框收敛（决策 A6、A7）

新建 `components/MarketSearchBar.tsx`，两个抽屉共用：

```
props: { value, placeholder, busy, submitText, canSubmit, icon?: 'search', onInput, onSubmit }
```

- 形态：单行容器，输入框左侧内嵌搜索图标（新增 `.market-searchbar` 样式：输入框 `padding-left` 留出图标位、与按钮同高 34px、聚焦时主色边框），右侧按钮沿用现有 `.btn` + `<Icon name="search" size={14} />`。
- 回车提交（`event.isComposing || event.keyCode === 229` 的输入法保护照抄现有写法）。
- 技能侧：`canSubmit = query().trim().length >= 2 && !searching()`。
- MCP 侧：`canSubmit = !loading()`（空关键词允许 → 浏览全部）。
- 技能侧第二行「粘贴仓库/链接」的 `.market-bar` 不动。

**MCP 侧的请求时机改造**（要点，逐条）：

1. 删掉 `SEARCH_DEBOUNCE_MS`、`onQueryInput`（改回 `setQuery`）、`onCleanup` 里对 debounce 的清理。
2. `onMount`（`McpImportDrawer.tsx:87-90`）只保留聚焦，不再 `void load(null)`。抽屉打开时 `searched()` 为假，但 **MCP 侧没有 `!searched()` 分支**（只有 `:445` 的空结果分支 `!loading() && searched() && visible().length === 0`；`!searched()` 提示只在 `SkillMarketDrawer.tsx:257` 有）→ 必须**新增** `<Show when={!searched() && !loading()}>` 提示块 + 新键 `capability.mcp.market.search.hint`（「点搜索浏览全部，或输入关键词后搜索」）。
3. **翻页必须用已提交的关键词**：新增 `submittedQuery` 信号，点搜索 / 回车时 `setSubmittedQuery(query().trim())` 并 `setCursors([null])` 后 `load(null, submitted)`；`goPrev` / `goNext` 用 `submittedQuery()`，不用输入框当前值；`:338` 的重试按钮 `load(cursors()[cursors().length - 1])` 同样改用 `submittedQuery()`。
4. 输入框值已改但未提交时（`query().trim() !== submittedQuery()`），在结果上方给一条提示「关键词已修改，点搜索刷新结果」（新增键 `capability.market.search.stale`）；提示只是文案，不触发请求。**两个抽屉共用这条键**：技能侧没有分页（一次搜索一屏结果，`SkillMarketDrawer` 无 cursor 信号），同样存在「改了词没点搜索、旧结果还挂着」的情况，共用一条提示键即可，但技能侧不需要 `submittedQuery` 与 `load` 改签名——第 3 条只对 MCP 侧生效。
5. 上述改造后 `load` 的签名需要能拿到关键词（当前直接读 `query()`）。

### 5.6 弹窗叠弹窗（决策 A8）

`McpTab` 的 `onImported` 现在是 `void reload().then(() => openEdit(saved))`。粘贴导入路径的抽屉**不关闭**（`McpImportDrawer.tsx:220` 的 `commit(..., close=false)`），编辑从页内表单变成弹窗后会叠在抽屉之上；`Modal` 每个实例都监听 window keydown，一次 Esc 会两层同时关（§3）。因此 `onImported` 改为：先 `setImportOpen(false)` 关抽屉，再 `reload()` + `openEdit(saved)`。市场导入路径本来就会关抽屉（`:182` 的 `close=true`），不受影响。

**只有这一处需要补**（已核对）：`SkillMarketDrawer` 的 `onInstalled` 只更新提示 + 刷新列表 + 高亮新行，不打开编辑（`SkillTab.tsx` 的 `onInstalled`）；删除 / 更新确认走 `ConfirmActionDialog`，不接编辑弹窗。

**不动 `Dialog.tsx` 的 Esc 语义**：让 Esc 只由最顶层实例响应需要给 `openModals` 计数配实例 id这是共享外壳、影响所有 29 处 `<Modal>`，属范围外。本批只在调用点保证不叠加；该缺陷作为观察项在报告里提出，不擅自改。

### 5.7 新增 i18n 键（只改 zh-CN + en）

| 键 | zh-CN 建议文案 |
|---|---|
| `common.view` | 查看 |
| `capability.rule.view` / `capability.skill.view` / `capability.mcp.view` | 查看规则 / 查看技能 / 查看 MCP |
| `capability.rule.edit` / `capability.skill.edit` / `capability.mcp.edit` | 编辑规则 / 编辑技能 / 编辑 MCP |
| `capability.mcp.market.search.hint` | 点搜索浏览全部，或输入关键词后搜索 |
| `capability.market.search.stale` | 关键词已修改，点搜索刷新结果 |

技能市场**不需要**新增提示键：已有 `skillMarket.search.hint`（「至少输入 2 个字符…」），`!searched()` 分支原样保留。键命名就现有前缀定：MCP 专属键挂 `capability.mcp.market.*`，技能专属键挂 `skillMarket.*`，两侧共用的那条挂 `capability.market.search.*`（不新造 `market.*` 顶层命名空间）。

改完 → `node LubanAgentWebHost/I18n/tools/gen-keys.mjs` → `npm run i18n:check`。

## 6. 留给 builder 的

- 文件名与目录：`components/CapabilityViewDialog.tsx`、`components/MarketSearchBar.tsx` 为建议名，可另取。
- `.market-searchbar` / `.view-pre` / `.icon-link` 的具体 CSS 数值（图标间距、行高、动作列放宽后的各列宽度）按实际渲染定，只要三页签动作列不折行。
- 是否给查看弹窗的长文本加「复制」按钮：本批不做，未在目标里。
- 是否同步给 `capability.mcp.market.footHint`「保存后……直接展开编辑表单补密钥」改文案：**不改**（编辑仍是表单，只是容器变了）。
- 验证方式：`npx tsc --noEmit`（`web/tsconfig.json` 已是 `noEmit`，但 `npm run build` 只有 `vite build`、**不做类型检查**，键名写错不会被打回）+ `npm run build`（`web`）+ `npm run test:unit` + `npm run i18n:check`；页面手动核对三页签的新建/编辑/查看弹窗、两个市场抽屉的搜索与翻页、粘贴导入后不叠弹窗。
