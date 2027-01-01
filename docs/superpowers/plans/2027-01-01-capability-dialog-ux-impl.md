# 能力资产弹窗化与市场搜索收敛 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把个人中心「规则 / 技能 / MCP」三页签的新建、编辑从页内表单搬进居中弹窗，给三个列表加「带图标的查看按钮 + 只读查看弹窗」，并把两个市场导入抽屉的搜索框收敛成同一套组件、统一为「点搜索才请求上游」。

**Architecture:** 不动任何后端接口与提交逻辑，只换容器：三个页签的 `<Show when={draft()}><div class="inline-form">` 整块换成 `<Modal>`，字段 DOM 原样搬运；新增 `CapabilityViewDialog` 供三页签共用（数据源就是列表接口已返回的 `CapabilityItem`，不发请求）；新增 `MarketSearchBar` 供两个市场抽屉共用，MCP 抽屉去掉防抖与「打开即请求」。

**Tech Stack:** SolidJS + TypeScript + Vite（`luban-agent/LubanAgentWebHost/web`），i18n 词表在后端 `LubanAgentWebHost/I18n/locales/*.json`，单测用 `node --experimental-strip-types --test`。

**Spec:** `docs/superpowers/specs/2027-01-01-capability-dialog-ux-design.md`

## Global Constraints

- 不改后端 `/capability/*` 接口、权限判定与 MCP 注册表缓存；不新增第二写入口。
- 表单字段集合、`onInput` 处理、校验规则、提交路径（仍走 `capabilityApi.save`）一行不改；只换容器并移动「保存 / 取消」按钮。
- 弹窗宽度用 `Modal` 默认（560px）：不传 `wide`、不传 `className`（`Dialog.tsx` 的 `Modal` props 为 `title / subtitle / children / footer? / wide? / className? / busy? / onClose`）。
- 查看弹窗不发 HTTP 请求；不调 `/capability/skill/files`（技能只显示 `extra.fileCount` 数字）。
- 不改 `components/Dialog.tsx` 的 Esc 语义（每个 `Modal` 实例各挂一个 `window` keydown）。
- 新增词条只改 `LubanAgentWebHost/I18n/locales/zh-CN.json` 与 `en.json`，再跑 `node LubanAgentWebHost/I18n/tools/gen-keys.mjs`；`npm run i18n:check` 必须通过。词表改动需重启 WebHost 才经 `/i18n/locale` 下发。
- 前端单测文件必须追加到 `web/package.json` 的 `test:unit` 文件列表，否则不会被执行。
- `web/../wwwroot` 的前端产物被 Git 跟踪：源码改动与 `npm run build` 重建产物分两次提交，不捆在一起。
- `npm run build` 只跑 `vite build`、不做类型检查 —— 每个任务都要单独跑 `npx tsc --noEmit`。
- 命令在 `luban-agent/LubanAgentWebHost/web` 目录执行（`npx tsc --noEmit`、`npm run build`、`npm run test:unit`、`npm run i18n:check`）。

## Review Focus

1. 提交中（保存请求在飞）按 Esc、点遮罩、点右上角 × 都必须无反应，且保存按钮 disabled —— 否则草稿丢失、连点重复提交。
2. 内置条目与 `canWrite=false` 的条目点「查看」必须显示正文全文（`content` / `promptTemplate`），不能是 `—` 或空白。
3. MCP 粘贴导入（`McpImportDrawer` 的 `commit(..., close=false)` 路径）之后编辑弹窗不能被叠在抽屉之上 —— 一次 Esc 会同时关掉两层。
4. 输入框改了关键词但没点搜索时：翻页、重试必须仍用上次提交的关键词，并在结果上方出现「关键词已修改，点搜索刷新结果」。
5. 技能侧搜索按钮在关键词 trim 后不足 2 个字符时必须禁用（含纯空格输入）。
6. 技能表格里来自 skills.sh 的行有 4 个动作（查看 / 更新 / 编辑 / 删除），不能折行。

---

### Task 1: 新增 9 个 i18n 词条并重生成键类型

**Files:**
- Modify: `luban-agent/LubanAgentWebHost/I18n/locales/zh-CN.json`
- Modify: `luban-agent/LubanAgentWebHost/I18n/locales/en.json`
- Regenerate (由脚本写): `luban-agent/LubanAgentWebHost/web/src/i18n/keys.generated.ts`

**Interfaces:**
- Produces: `MessageKey` 联合类型新增 9 个键，后续任务的 `t()` 调用依赖它们存在。

> 键数说明（用户决定）：规则查看的正文行标签直接复用现有 `capability.skill.col.content`（「正文（SKILL.md）」），不新增键，共 9 个新键。

- [ ] **Step 1: 给 zh-CN.json 加 9 个键**

在 `messages` 对象里同前缀区块末尾（顺序不强制，两份文件须一致）插入：

| 键 | zh-CN 文案 |
|---|---|
| `common.view` | 查看 |
| `capability.rule.view` | 查看规则 |
| `capability.rule.edit` | 编辑规则 |
| `capability.rule.col.content` | 正文 |
| `capability.skill.view` | 查看技能 |
| `capability.skill.edit` | 编辑技能 |
| `capability.mcp.view` | 查看 MCP |
| `capability.mcp.edit` | 编辑 MCP |
| `capability.mcp.market.search.hint` | 点搜索浏览全部，或输入关键词后搜索 |
| `capability.market.search.stale` | 关键词已修改，点搜索刷新结果 |

- [ ] **Step 2: 给 en.json 加同样 9 个键**

| 键 | en 文案 |
|---|---|
| `common.view` | View |
| `capability.rule.view` | View rule |
| `capability.rule.edit` | Edit rule |
| `capability.rule.col.content` | Content |
| `capability.skill.view` | View skill |
| `capability.skill.edit` | Edit skill |
| `capability.mcp.view` | View MCP |
| `capability.mcp.edit` | Edit MCP |
| `capability.mcp.market.search.hint` | Click Search to browse all, or type a keyword and search |
| `capability.market.search.stale` | Keyword changed; click Search to refresh results |

- [ ] **Step 3: 重生成键类型并校验**

Run: `node LubanAgentWebHost/I18n/tools/gen-keys.mjs`（工作区根执行）
Expected: 打印 `已生成 …keys.generated.ts：<N> 个键`，N 比原先多 9（2872 → 2881）。

Run（在 `luban-agent/LubanAgentWebHost/web`）: `npm run i18n:check`
Expected: 两条脚本均通过，最后一行 `校验通过：<N> 个键`。

- [ ] **Step 4: Commit**

```bash
git -C luban-agent add LubanAgentWebHost/I18n/locales/zh-CN.json LubanAgentWebHost/I18n/locales/en.json LubanAgentWebHost/web/src/i18n/keys.generated.ts
git -C luban-agent commit -m "feat(i18n): 补能力资产查看/编辑与市场搜索提示词条"
```

---

### Task 2: 查看弹窗组件 + 三页签查看入口

**Files:**
- Create: `luban-agent/LubanAgentWebHost/web/src/components/CapabilityViewDialog.tsx`
- Modify: `luban-agent/LubanAgentWebHost/web/src/styles.css`
- Modify: `luban-agent/LubanAgentWebHost/web/src/pages/settings/RuleTab.tsx`
- Modify: `luban-agent/LubanAgentWebHost/web/src/pages/settings/SkillTab.tsx`
- Modify: `luban-agent/LubanAgentWebHost/web/src/pages/settings/McpTab.tsx`

**Interfaces:**
- Consumes: Task 1 的 `common.view` / `capability.{rule,skill,mcp}.view`。
- Produces: `export function CapabilityViewDialog(props: { kind: CapabilityKind; item: CapabilityItem; onClose: () => void }): JSX.Element`（从 `../components/CapabilityViewDialog` 导入；`CapabilityKind` 与 `CapabilityItem` 来自 `../lib/types`）。

- [ ] **Step 1: 写 `CapabilityViewDialog.tsx`**

结构：`Modal`，标题 / 副标题 / onClose 三件，footer 只有「关闭」按钮，标题经映射表取键（`MessageKey` 是字面量联合，不能用模板字符串拼键名）：

```tsx
const TITLE_KEY: Record<CapabilityKind, MessageKey> = {
  rule: 'capability.rule.view',
  skill: 'capability.skill.view',
  mcp: 'capability.mcp.view',
};
```

导入清单（组件在 `components/`，两个徽标组件在 `pages/settings/`）：

```tsx
import { Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { Modal } from './Dialog';
import { t, type MessageKey } from '../i18n';
import type { CapabilityItem, CapabilityKind } from '../lib/types';
import { VisibilityBadge } from '../pages/settings/VisibilityBadge';
```

弹窗标题 = `t(TITLE_KEY[props.kind])`，副标题 = `props.item.name`，footer = 单个 `<button class="btn ghost" onClick={props.onClose}>{t('common.close')}</button>`。

正文用 `<div class="cap-form">` 包一组 `<div class="form-row">`，每行 `<label class="form-label">` + 值容器。取值一律来自 `props.item.extra` 与 `props.item` 本身；空值渲染 `—`；多行文本用 `<pre class="view-pre">`，单行用 `<div class="view-value">`。字段与顺序按下表（与编辑表单人工同步）：

**规则（kind = `rule`）**
| 行 | 标签键 | 取值 | 形态 |
|---|---|---|---|
| 名称 | `capability.col.name` | `item.name` | view-value |
| 触发类型 | `capability.rule.col.trigger` | `extra.actionTypePattern` | view-value |
| 目标 | `capability.rule.col.target` | `extra.targetPattern` | view-value |
| 动作 | `capability.rule.col.action` | `extra.action` | view-value |
| 优先级 | `capability.rule.col.priority` | `extra.priority` | view-value |
| 正文 | `capability.skill.col.content` | `extra.content` | view-pre（空则不渲染该行） |
| 可见性 | `capability.col.visibility` | `<VisibilityBadge value={item.visibility} />` | 徽标 |
| 归属 | `capability.col.owner` | `item.ownerUserName ?? item.ownerUserId` | view-value |
| 启用 | `capability.col.enabled` | `item.enabled ? '✓' : t('common.off')` | view-value |

**技能（kind = `skill`）**：名称、分类（`capability.skill.col.category` ← `extra.category`）、触发词（`capability.skill.col.triggerKeywords` ← `extra.triggerKeywords`）、提示词模板（`capability.skill.col.prompt` ← `extra.promptTemplate`，view-pre）、正文（`capability.skill.col.content` ← `extra.content`，view-pre）、附件数（`capability.skill.col.files` ← `extra.fileCount`）、可见性、归属、启用。两个长文本为空时不渲染该行。

**MCP（kind = `mcp`）**：名称、传输（`capability.mcp.col.transport` ← `extra.transport`）、命令或地址（`extra.transport === 'stdio' ? extra.command : extra.url`，标签在 `capability.mcp.col.command` / `capability.mcp.col.url` 间切换）、参数（`capability.mcp.col.args` ← `extra.args`，view-pre）、请求头（`capability.mcp.col.headers` ← `extra.headers`，view-pre，行尾附 `<div class="form-hint">{t('capability.mcp.maskedHint')}</div>`）、环境变量（`capability.mcp.col.environment` ← `extra.environment`，view-pre）、可见性、归属、启用。

注：词表里**没有** `common.on`（只有 `common.off`，`zh-CN.json:250`），所以启用行按列表已有的呈现口径写：启用渲染 `✓`，关闭渲染 `t('common.off')`。该口径对三个 kind 一致。

**只看列表已有数据，不发请求**：不要引入 `capabilityApi.get`。

- [ ] **Step 2: `styles.css` 加三段样式**

在 `/* ===== 能力资产内联表单 ===== */` 区块（`.inline-form` 定义在 `styles.css:13874` 附近）之后追加：

```css
.cap-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-bottom: 14px;
}

.icon-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.view-value {
  font-size: 12.5px;
  word-break: break-word;
}

.view-pre {
  margin: 0;
  padding: 8px 10px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg-subtle, var(--border));
  font-family: var(--mono, ui-monospace, SFMono-Regular, Menlo, monospace);
  font-size: 11.5px;
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 220px;
  overflow-y: auto;
}
```

`.icon-link` 不自带颜色，颜色沿用同列其他 `.link` 按钮（不新增颜色规则，避免查看按钮与编辑/删除不同色）。

- [ ] **Step 3: 三个页签各加查看按钮与弹窗**

每页签照此改（以 `RuleTab.tsx` 为例，另两页同名同形）：

```tsx
const [viewing, setViewing] = createSignal<CapabilityItem | null>(null);
```

在 `<span class="cell-actions">` 的**最前面**（`<Show when={isBuiltin(item)}>` 之前）插入，使内置 / 只读 / 他人条目也一律可见：

```tsx
<button class="link icon-link" title={t('common.view')} onClick={() => setViewing(item)}>
  <Icon name="eye" size={14} />
  {t('common.view')}
</button>
```

在组件返回的末尾（`pendingDelete` 的 `ConfirmActionDialog` 之后）加：

```tsx
<Show when={viewing()}>
  <CapabilityViewDialog
    kind="rule"          // 技能页写 "skill"，MCP 页写 "mcp"
    item={viewing()!}
    onClose={() => setViewing(null)}
  />
</Show>
```

- [ ] **Step 4: 放宽三处动作列宽度**

`styles.css` 里三条网格定义末列（`styles.css:13798-13810` 附近）：
`.capability-rule-row` 的 `… 64px 108px` → 末列 `152px`；`.capability-skill-row` 的 `… 58px 132px` → 末列 `196px`（该行最多 4 个动作）；`.capability-mcp-row` 的 `… 64px 108px` → 末列 `152px`。其余列值不变。

- [ ] **Step 5: 验证**

Run: `npx tsc --noEmit` → 无错误。
Run: `npm run build` → 构建成功。
手动（`dev` 起服务或在 WebHost 里打开个人中心）：三个页签每行动作列首位都有「眼睛图标 + 查看」按钮，点内置条目与只读条目都能打开弹窗且正文（规则 content / 技能 promptTemplate 与 content / MCP 三个 JSON）有全文；动作列不折行；`wwwroot` 产物等 Task 8 统一提交。

- [ ] **Step 6: Commit**

```bash
git -C luban-agent add LubanAgentWebHost/web/src/components/CapabilityViewDialog.tsx LubanAgentWebHost/web/src/styles.css LubanAgentWebHost/web/src/pages/settings/RuleTab.tsx LubanAgentWebHost/web/src/pages/settings/SkillTab.tsx LubanAgentWebHost/web/src/pages/settings/McpTab.tsx
git -C luban-agent commit -m "feat(web): 能力资产列表加查看按钮与只读查看弹窗"
```

---

### Task 3: RuleTab 新建 / 编辑改为弹窗，错误信号拆分

**Files:**
- Modify: `luban-agent/LubanAgentWebHost/web/src/pages/settings/RuleTab.tsx`

**Interfaces:**
- Consumes: Task 1 的 `capability.rule.edit`；`Modal`（`../../components/Dialog`）、`JSX` 类型的 `footer`。
- Produces: 无导出。后续 Task 4/5 按同一模式改另两页。

- [ ] **Step 1: 拆分错误信号**

把 `const [error, setError] = createSignal('')` 换成两个：

```tsx
const [listError, setListError] = createSignal('');
const [draftError, setDraftError] = createSignal('');
```

改法：`reportError`（导入 / 导出 / 启停内置共用）与 `remove()` 的 catch 写 `setListError`；`submit()` 的 catch 写 `setDraftError`；页外 `.notice warn` 的 `<Show when={...}>` 读 `listError()`。清空点：`reportError` 之前的 `setError('')` 改 `setListError('')`；`openCreate` / `openEdit` 两处都清；`closeDraft` 清 `draftError`。

- [ ] **Step 2: 加 `submitting` 信号**

```tsx
const [submitting, setSubmitting] = createSignal(false);
```

`submit()` 体改为「开头 `if (submitting()) return;` + `setSubmitting(true)`，结尾 `finally { setSubmitting(false); }`」，其余逻辑不动。

- [ ] **Step 3: 表单块换成 `Modal`**

把 `<Show when={draft()}><div class="inline-form">…</div></Show>` 换成：

```tsx
<Show when={draft()}>
  <Modal
    title={editingId() ? t('capability.rule.edit') : t('capability.rule.new')}
    subtitle={draft()!.name || undefined}
    busy={busy() || submitting()}
    onClose={closeDraft}
    footer={
      <>
        <button class="btn ghost" disabled={submitting()} onClick={closeDraft}>
          {t('common.cancel')}
        </button>
        <button class="btn" disabled={submitting()} onClick={() => void submit()}>
          {t('common.save')}
        </button>
      </>
    }
  >
    <div class="cap-form">
      <Show when={draftError()}>
        <div class="notice warn">{draftError()}</div>
      </Show>
      {/* 原 inline-form 内的全部 .form-row 原样搬运，去掉末尾的 .form-actions 块 */}
    </div>
  </Modal>
</Show>
```

要点：字段顺序、`value` / `onInput` / `onChange` 表达式一行不改；`class="inline-form"` 改 `class="cap-form"`；删掉原 `.form-actions` 块（按钮已在 footer）；导入 `Modal`（`import { ConfirmActionDialog, Modal } from '../../components/Dialog';`）。

- [ ] **Step 4: 验证**

Run: `npx tsc --noEmit`、`npm run build` → 均无错误。
手动：规则页新建弹窗可保存成功并刷新列表；编辑弹窗副标题是条目名；保存失败（断开后端或造非法名）时错误显示在弹窗**内部**顶部而非页外；提交中按 Esc / 点遮罩 / 点 × 无效，保存按钮变灰；页内不再出现表单。

- [ ] **Step 5: Commit**

```bash
git -C luban-agent add LubanAgentWebHost/web/src/pages/settings/RuleTab.tsx
git -C luban-agent commit -m "refactor(web): 规则新建编辑改为弹窗并拆分错误信号"
```

---

### Task 4: SkillTab 新建 / 编辑改为弹窗

**Files:**
- Modify: `luban-agent/LubanAgentWebHost/web/src/pages/settings/SkillTab.tsx`

**Interfaces:**
- Consumes: Task 1 的 `capability.skill.edit`；Task 3 建立的同一模式。
- Produces: 无导出。

- [ ] **Step 1: 按 Task 3 Step 1 拆 `listError` / `draftError`**

本页 `reportError` 被 `importSkills` / `exportSkills` / `toggleBuiltin` / `updateFromUpstream` 使用 → 全部走 `listError`；`remove()` 的 catch 也走 `listError`；`submit()` 走 `draftError`。

- [ ] **Step 2: 加 `submitting` 信号**（同 Task 3 Step 2）

- [ ] **Step 3: 表单块换 `Modal`**

与 Task 3 Step 3 相同，仅标题键换 `capability.skill.edit` / `capability.skill.new`；字段（name / category / triggerKeywords / promptTemplate / content / visibility / 管理员 owner）原样搬运，`.form-actions` 删除。

- [ ] **Step 4: 验证**

Run: `npx tsc --noEmit`、`npm run build` → 无错误。
手动：技能页新建与编辑弹窗可保存；提交失败提示在弹窗内；提交中 Esc 无效；从市场装完技能后列表刷新与高亮仍正常（`onInstalled` 未改）。

- [ ] **Step 5: Commit**

```bash
git -C luban-agent add LubanAgentWebHost/web/src/pages/settings/SkillTab.tsx
git -C luban-agent commit -m "refactor(web): 技能新建编辑改为弹窗并拆分错误信号"
```

---

### Task 5: McpTab 弹窗化 + 导入后不叠弹窗 + 删掉 `.inline-form`

**Files:**
- Modify: `luban-agent/LubanAgentWebHost/web/src/pages/settings/McpTab.tsx`
- Modify: `luban-agent/LubanAgentWebHost/web/src/styles.css`

**Interfaces:**
- Consumes: Task 1 的 `capability.mcp.edit`；Task 2 的 `.cap-form`。
- Produces: 无导出。

- [ ] **Step 1: 拆错误信号 + 加 `submitting`**

同 Task 3 Step 1/2。注意本页 `submit()` 里 JSON 校验失败的两条路径（`setError(t('capability.mcp.invalidJson', …))`）也改 `setDraftError`，且必须在弹窗内部可见。

- [ ] **Step 2: 表单块换 `Modal`**

同 Task 3 Step 3，标题键 `capability.mcp.edit` / `capability.mcp.new`；字段（name / transport / command|url / args / headers+maskedHint / environment / visibility / 管理员 owner / enabled）原样搬运。

- [ ] **Step 3: `onImported` 先关抽屉**

`McpImportDrawer` 的 `onImported` 回调由

```tsx
void reload().then(() => openEdit(saved));
```

改为

```tsx
setImportOpen(false);
void reload().then(() => openEdit(saved));
```

（粘贴导入路径抽屉不会自己关，编辑弹窗会叠在它上面，且两个 `Modal` 各自监听 window keydown，一次 Esc 会把两层一起关掉。）

- [ ] **Step 4: 删除 `.inline-form` 规则**

Run: 全库搜索 `inline-form`（`Grep(rootPath="luban-agent/LubanAgentWebHost/web/src", pattern="inline-form")`）→ 除 `styles.css` 的定义外无任何命中后，再删 `styles.css:13874` 起的 `.inline-form { … }` 规则（`.form-row` / `.form-label` / `.form-hint` / `.form-actions` / `.cap-form` 都不能动）。

- [ ] **Step 5: 验证**

Run: `npx tsc --noEmit`、`npm run build` → 无错误。
手动：MCP 页新建/编辑弹窗可保存；填非法 JSON 时提示在弹窗内；市场导入落库后无叠层；**粘贴导入**落库后抽屉关闭、编辑弹窗单独打开、按一次 Esc 只关一层。

- [ ] **Step 6: Commit**

```bash
git -C luban-agent add LubanAgentWebHost/web/src/pages/settings/McpTab.tsx LubanAgentWebHost/web/src/styles.css
git -C luban-agent commit -m "refactor(web): MCP 新建编辑改为弹窗，导入后不再叠层"
```

---

### Task 6: 共用搜索栏组件 `MarketSearchBar`

**Files:**
- Create: `luban-agent/LubanAgentWebHost/web/src/components/MarketSearchBar.tsx`
- Modify: `luban-agent/LubanAgentWebHost/web/src/styles.css`
- Modify: `luban-agent/LubanAgentWebHost/web/src/components/SkillMarketDrawer.tsx`
- Modify: `luban-agent/LubanAgentWebHost/web/src/components/McpImportDrawer.tsx`

**Interfaces:**
- Produces:
  ```tsx
  export function MarketSearchBar(props: {
    value: string;
    placeholder: string;
    submitText: string;
    /** 请求进行中：输入框只读。按钮是否可点由 `canSubmit` 单独决定。 */
    busy: boolean;
    /** 是否允许提交（技能侧：trim 后 ≥ 2 字符且未在搜；MCP 侧：未在加载）。Task 6 先传内联表达式，Task 7 换成 `canRunSkillSearch` / `canRunMcpSearch`。 */
    canSubmit: boolean;
    onInput: (value: string) => void;
    onSubmit: () => void;
    /** 挂载后聚焦输入框（MCP 抽屉打开即聚焦搜索框）。 */
    autoFocus?: boolean;
  }): JSX.Element
  ```

- [ ] **Step 1: 写组件**

形态：`.market-searchbar` 单行网格（输入框 + 按钮），输入框左侧内嵌 `<Icon name="search" size={14} />`；回车提交并保留输入法保护：

```tsx
onKeyDown={(event) => {
  if (event.isComposing || event.keyCode === 229) return;
  if (event.key === 'Enter' && props.canSubmit) props.onSubmit();
}}
```

按钮 `<button class="btn" disabled={props.busy || !props.canSubmit} onClick={props.onSubmit}><Icon name="search" size={14} />{props.submitText}</button>`。`autoFocus` 用 `ref` + `onMount(() => { if (props.autoFocus) input?.focus(); })`。

- [ ] **Step 2: `styles.css` 加 `.market-searchbar`**

`styles.css:14892` 的 `.market-bar` 之后追加（高度沿用 `.input` 既有值，不新增 `height`）：

```css
.market-searchbar {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
  align-items: center;
}

.market-searchbar-field {
  position: relative;
  display: flex;
  align-items: center;
  min-width: 0;
}

.market-searchbar-icon {
  position: absolute;
  left: 10px;
  display: inline-flex;
  color: var(--text-dim);
  pointer-events: none;
}

.market-searchbar-field .input {
  padding-left: 30px;
  width: 100%;
}
```

`.market-bar` 仍被技能抽屉的「粘贴仓库/链接」行使用，不能不删。

- [ ] **Step 3: SkillMarketDrawer 接入**

把 `SkillMarketDrawer.tsx:194` 的搜索 `.market-bar`（含 input + 按钮）整块换成：

```tsx
<MarketSearchBar
  value={query()}
  placeholder={t('skillMarket.search.ph')}
  busy={searching()}
  submitText={t('skillMarket.search')}
  canSubmit={query().trim().length >= 2 && !searching()}
  onInput={setQuery}
  onSubmit={() => void runSearch()}
/>
```

（`canSubmit` 在 Task 7 改为 `canRunSkillSearch(query(), searching())`，行为等价，只是把判定收到 `lib/marketSearch.ts` 以便单测。）

`SkillMarketDrawer.tsx:210` 的粘贴行保持 `.market-bar` 不动。行为不变（本来就只有它走「点按钮 / 回车才请求」）。

- [ ] **Step 4: McpImportDrawer 接入（行为暂不变）**

把 `McpImportDrawer.tsx:290-306` 的搜索 `.market-bar` 换成：

```tsx
<MarketSearchBar
  value={query()}
  placeholder={t('capability.mcp.market.search.ph')}
  busy={loading()}
  submitText={t('capability.mcp.market.search.run')}
  canSubmit={!loading()}
  onInput={onQueryInput}
  onSubmit={resetToFirstPage}
  autoFocus
/>
```

（`canSubmit` 在 Task 7 改为 `canRunMcpSearch(loading())`。）

此时仍是防抖 + 打开即请求，本任务只换外观；请求时机的改造在 Task 7。

- [ ] **Step 5: 验证**

Run: `npx tsc --noEmit`、`npm run build` → 无错误。
手动：两个抽屉的搜索框样式一致（左侧内嵌放大镜、同高、按钮位置一致）；技能侧回车能搜、`p` 时按钮禁用；MCP 侧回车仍触发搜索、空关键词仍可浏览全部（本任务行为不变）。

- [ ] **Step 6: Commit**

```bash
git -C luban-agent add LubanAgentWebHost/web/src/components/MarketSearchBar.tsx LubanAgentWebHost/web/src/components/SkillMarketDrawer.tsx LubanAgentWebHost/web/src/components/McpImportDrawer.tsx LubanAgentWebHost/web/src/styles.css
git -C luban-agent commit -m "feat(web): 市场导入抽屉共用搜索栏组件"
```

---

### Task 7: MCP 市场改为「点搜索才请求」

**Files:**
- Create: `luban-agent/LubanAgentWebHost/web/src/lib/marketSearch.ts`
- Create: `luban-agent/LubanAgentWebHost/web/src/lib/marketSearch.test.ts`
- Modify: `luban-agent/LubanAgentWebHost/web/package.json`（`test:unit` 追加文件）
- Modify: `luban-agent/LubanAgentWebHost/web/src/components/McpImportDrawer.tsx`
- Modify: `luban-agent/LubanAgentWebHost/web/src/components/SkillMarketDrawer.tsx`（用共享判定 + stale 提示）

**Interfaces:**
- Produces（`lib/marketSearch.ts`，纯函数、零运行时依赖，可被 `node --experimental-strip-types --test` 直接加载）:
  - `export function canRunSkillSearch(query: string, searching: boolean): boolean`
  - `export function canRunMcpSearch(loading: boolean): boolean`
  - `export function isSearchStale(draft: string, submitted: string): boolean`

- [ ] **Step 1: 写失败用例 `marketSearch.test.ts`**

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { canRunMcpSearch, canRunSkillSearch, isSearchStale } from './marketSearch.ts';

test('canRunSkillSearch 要求 trim 后至少 2 个字符', () => {
  assert.equal(canRunSkillSearch('pdf', false), true);
  assert.equal(canRunSkillSearch('p', false), false);
  assert.equal(canRunSkillSearch(' a ', false), false);
  assert.equal(canRunSkillSearch(' p d ', false), true);
});

test('canRunSkillSearch 请求中不允许重复提交', () => {
  assert.equal(canRunSkillSearch('pdf', true), false);
});

test('canRunMcpSearch 空关键词也允许（浏览全部）', () => {
  assert.equal(canRunMcpSearch(false), true);
  assert.equal(canRunMcpSearch(true), false);
});

test('isSearchStale 比较 trim 后的输入与已提交关键词', () => {
  assert.equal(isSearchStale('pdf', 'pdf'), false);
  assert.equal(isSearchStale(' pdf ', 'pdf'), false);
  assert.equal(isSearchStale('text', 'pdf'), true);
  assert.equal(isSearchStale('', 'pdf'), true);
});
```

- [ ] **Step 2: 跑测试确认失败**

Run: `node --experimental-strip-types --test src/lib/marketSearch.test.ts`
Expected: FAIL（`ERR_MODULE_NOT_FOUND` / 找不到 `./marketSearch.ts`）。

- [ ] **Step 3: 写 `lib/marketSearch.ts`**

三个函数各 1–3 行：`canRunSkillSearch` = `!searching && query.trim().length >= 2`；`canRunMcpSearch` = `!loading`；`isSearchStale` = `draft.trim() !== submitted.trim()`。文件顶部写模块注释（说明这三个判定被两个市场抽屉共用，故不放在组件里）。

- [ ] **Step 4: 跑测试确认通过**

Run: `node --experimental-strip-types --test src/lib/marketSearch.test.ts` → 全部 PASS。
然后把 `src/lib/marketSearch.test.ts` 追加进 `web/package.json` 的 `test:unit` 文件列表末尾，`npm run test:unit` 全绿。

- [ ] **Step 5: 改 `McpImportDrawer` 的请求时机**

1. 删掉 `SEARCH_DEBOUNCE_MS` 常量（`:18`）、`onQueryInput` 函数（`:98`）与 `let debounce` + `onCleanup`（含 `onCleanup` 导入）。
2. 删掉 `onMount` 里的 `void load(null)`（`:89`）；聚焦已由 Task 6 传入 `MarketSearchBar` 的 `autoFocus` 接管，本页的 `searchInput` ref 与 `onMount` 块整个删掉（`onMount` 导入随之去掉）。
3. 新增 `const [submittedQuery, setSubmittedQuery] = createSignal('');`；`load` 改为接关键词参数：`const load = async (cursor: string | null, q: string)`，内部用 `q` 而非 `query().trim()` 调 `searchMcpMarket`。
4. `resetToFirstPage` 改为：先 `setSubmittedQuery(query().trim())`、`setCursors([null])`，再 `void load(null, query().trim())`。
5. `goPrev` / `goNext` 与重试按钮（`:338`）改用 `submittedQuery()`：`void load(stack[stack.length - 1], submittedQuery())` / `void load(cursor, submittedQuery())` / `void load(cursors()[cursors().length - 1], submittedQuery())`。
6. 搜索栏（Task 6 的接入点）改为 `canSubmit={canRunMcpSearch(loading())}`、`onInput={setQuery}`。
7. 新增未搜索提示（本页原先没有 `!searched()` 分支）：

```tsx
<Show when={!searched() && !loading()}>
  <div class="market-hint">{t('capability.mcp.market.search.hint')}</div>
</Show>
```

8. stale 提示，置于结果列表之上：

```tsx
<Show when={searched() && isSearchStale(query(), submittedQuery())}>
  <div class="market-hint">{t('capability.market.search.stale')}</div>
</Show>
```

- [ ] **Step 6: `SkillMarketDrawer` 用共享判定并加 stale 提示**

1. 加 `const [submittedQuery, setSubmittedQuery] = createSignal('');`，在 `runSearch` 成功路径（或开头）`setSubmittedQuery(keyword)`。
2. 搜索栏 `canSubmit` 改用 `canRunSkillSearch(query(), searching())`；`runSearch` 内部守卫保留。
3. 在搜索区结果列表上方加同一条 stale 提示（`<Show when={searched() && isSearchStale(query(), submittedQuery())}>`，文案键 `capability.market.search.stale`）。搜索按钮与命中列表之间不新增其它控件。

- [ ] **Step 7: 验证**

Run: `npx tsc --noEmit`、`npm run build`、`npm run test:unit` → 全部通过。
手动：打开 MCP 市场抽屉**不发任何 `/mcp/market/search` 请求**（Network 面板确认），只显示提示；点搜索按钮（空关键词）→ 发请求、显示第一页；输入 `github` 但**不点搜索** → 结果仍是旧列表且上方出现 stale 提示；此时点下一页 → 请愿 URL 的 `search` 仍是上一次提交的关键词；点搜索 → 第一页刷新。

- [ ] **Step 8: Commit**

```bash
git -C luban-agent add LubanAgentWebHost/web/src/lib/marketSearch.ts LubanAgentWebHost/web/src/lib/marketSearch.test.ts LubanAgentWebHost/web/package.json LubanAgentWebHost/web/src/components/McpImportDrawer.tsx LubanAgentWebHost/web/src/components/SkillMarketDrawer.tsx
git -C luban-agent commit -m "feat(web): MCP 市场改为点搜索才请求上游"
```

---

### Task 8: 全量校验与产物提交

**Files:**
- Modify（构建产物）: `luban-agent/LubanAgentWebHost/wwwroot/**`（由 `npm run build` 生成）

- [ ] **Step 1: 全量跑一遍**

在 `luban-agent/LubanAgentWebHost/web`：
Run: `npx tsc --noEmit` → 无错误。
Run: `npm run test:unit` → 全绿。
Run: `npm run i18n:check` → `校验通过：<N> 个键`。
Run: `npm run build` → 构建成功，产物写入 `../wwwroot`。

（后端 `LubanAgent.Tests` 有词表相关测试 `I18nCatalogUnitTest`，本次只增键、不改占位符，可选在 `luban-agent` 下跑 `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~I18nCatalog"`。）

- [ ] **Step 2: 逐条过 Review Focus 的手动清单**

三页签：新建/编辑弹窗、查看弹窗（含内置条目正文）、提交中 Esc 无效、错误提示在弹窗内、动作列不折行。两个市场抽屉：样式一致、点搜索才请求、翻页用已提交关键词、stale 提示、打开抽屉零请求。MCP 粘贴导入后不叠层。

- [ ] **Step 3: 产物单独提交**

```bash
git -C luban-agent add LubanAgentWebHost/wwwroot
git -C luban-agent commit -m "chore(web): 重建前端产物"
```

---

## 遗留观察项（本次不改）

`components/Dialog.tsx` 每个 `Modal` 实例各挂一个 `window` keydown，任何两个同时打开的弹窗会被同一次 Esc 各关一次；`openModals` 只服务 `Chat.tsx` 的 `hasOpenModal()` 守卫、不做 Esc 路由。修它需要给计数配实例 id 并改动共享外壳，影响全部 `<Modal>` 调用点，属本批范围外。
