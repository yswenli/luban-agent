# 会话待办清单右侧面板 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在会话页右侧面板增加只读的「待办」页签与进度徽标，并让系统提示词要求 Agent 对多步骤任务维护 `TodoWrite` 清单。

**Architecture:** 待办仍由前端从 `TodoWrite` 工具参数派生，不新增协议或服务端存储。`Chat` 页把 `todos / running / ready` 作为 props 传给 `WorkspacePanel`；面板用样式显隐切换「文件 / 待办」两个页签（不卸载文件编辑器），默认页签在历史加载完成前按“运行中或清单未完成”计算，之后冻结。

**Tech Stack:** SolidJS + Vite（`LubanAgentWebHost/web`）、C# net10.0（`LubanAgentCore` / MSTest）。

**Spec:** `luban-agent/docs/superpowers/specs/2026-12-04-session-todo-panel-design.md`

## Global Constraints

- 清单只读：无勾选框、无编辑/新增/删除、无右键菜单、无拖拽、不进 Tab 序列。
- 不改传输协议、快照结构，不新增服务端待办实体。
- 14 个语言包（`web/src/i18n/locales/*.ts`）键数量与**键顺序**必须与 `zh-CN.ts` 完全一致（`npm run i18n:check`）。
- 文件区不得卸载：页签切换用内联 `display:none`，不得用 `<Show>` 或 `hidden` 属性。
- 不自动打开右侧面板（默认开合行为不变）。
- 面板最小宽度 280px，此宽度下页签、徽标、操作按钮不得溢出。
- 代码与注释不引用设计文档；提交信息用中文 `feat:` 前缀。
- 构建产物 `LubanAgentWebHost/wwwroot/**` 由 `npm run build` 重建并随提交（仓库跟踪该目录，`vite.config.ts:63` 的 `emptyOutDir` 会先清空）。

## Review Focus

以下五类输入/时序最容易出错，前端没有 TS 测试框架，逐条落到 Task 5 的冒烟步骤：

1. **刷新一个正在跑的会话**：`streaming` 与历史异步恢复，默认页签必须最终落在「待办」，不能停在文件。
2. **用户手动点「文件」后 Agent 开跑**：不得自动抢回「待办」。
3. **编辑文件到一半切页签再切回**：未保存正文、光标与撤销历史必须还在。
4. **会话列表页打开面板**：不得出现待办页签或徽标，布局与改动前一致。
5. **清单为 0 项 / 全部完成**：页签不显示 `0/0`，不渲染空进度条；全部完成时会话页默认仍是「文件」。

---

### Task 1: 系统提示词加入待办规则

**Files:**
- Modify: `luban-agent/LubanAgentCore/Agents/NormalAgentProfile.cs:30-37`
- Test: `luban-agent/LubanAgent.Tests/NormalAgentProfileUnitTest.cs`

**Interfaces:**
- Produces: `NormalAgentProfile.SystemPrompt` 含 `TodoWrite` 与 `in_progress` 字样的规则条目，后续任务不依赖其返回值。

- [ ] **Step 1: 写失败测试**

在 `NormalAgentProfileUnitTest` 类中新增（与现有测试同构，临时目录方式复用）：

```csharp
[TestMethod]
public void BuildFullPrompt_IncludesTodoGuidance()
{
    var root = Path.Combine(
        Path.GetTempPath(), "luban-normal-todo-prompt", Guid.NewGuid().ToString("N"));
    Directory.CreateDirectory(root);
    try
    {
        var prompt = new ExposedNormalAgentProfile().Build(
            new WorkspaceDescriptor("w", "W", root, "normal"));

        StringAssert.Contains(prompt, "TodoWrite");
        StringAssert.Contains(prompt, "in_progress");
    }
    finally
    {
        try { Directory.Delete(root, recursive: true); } catch { }
    }
}
```

- [ ] **Step 2: 运行确认失败**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~BuildFullPrompt_IncludesTodoGuidance"`
Expected: FAIL，`StringAssert.Contains` 找不到 `TodoWrite`。

- [ ] **Step 3: 加提示词条目**

在 `SystemPrompt` 的「工具使用原则」列表末尾（`- 在执行敏感操作前向用户确认` 之前）插入一行：

```
- **多步骤任务先列待办**：预计 3 步以上、或跨多个文件、或需要长时间执行时，先用 TodoWrite 列出完整清单；同一时刻只保留一项 in_progress；每完成一步就整体重发一次清单并把该项标为 completed；任务完成或用户放弃时传空数组清空
```

- [ ] **Step 4: 运行确认通过**

Run: `dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~NormalAgentProfileUnitTest"`
Expected: PASS（2 个测试）。

- [ ] **Step 5: 提交**

```bash
git add LubanAgentCore/Agents/NormalAgentProfile.cs LubanAgent.Tests/NormalAgentProfileUnitTest.cs
git commit -m "feat: 系统提示词要求多步骤任务维护待办清单"
```

---

### Task 2: 新增 9 个 i18n 键（14 个语言包）

**Files:**
- Modify: `luban-agent/LubanAgentWebHost/web/src/i18n/locales/{az,en,es,id,it,ja,ko,pl,pt,ru,th,tr,zh-CN,zh-TW}.ts`

**Interfaces:**
- Produces: 键 `workspacePanel.filesTab`、`workspacePanel.todoTab`、`workspacePanel.todoProgress`、`workspacePanel.todoEmpty`、`workspacePanel.todoEmptyHint`、`workspacePanel.todoAgentOnly`、`workspacePanel.todoStatusPending`、`workspacePanel.todoStatusInProgress`、`workspacePanel.todoStatusCompleted`；`zh-CN` 的 `MessageKey` 联合类型随之扩展。

- [ ] **Step 1: 在 `zh-CN.ts` 插入**

位置：`'workspacePanel.noMatch': '无匹配',`（当前 `zh-CN.ts:270`）之后、空行之前，顺序如下：

```ts
  'workspacePanel.filesTab': '文件',
  'workspacePanel.todoTab': '待办',
  'workspacePanel.todoProgress': '{done}/{total} 已完成',
  'workspacePanel.todoEmpty': '本会话还没有待办',
  'workspacePanel.todoEmptyHint': '多步骤任务时 Agent 会自动列清单',
  'workspacePanel.todoAgentOnly': '由 Agent 自动维护',
  'workspacePanel.todoStatusPending': '待处理',
  'workspacePanel.todoStatusInProgress': '进行中',
  'workspacePanel.todoStatusCompleted': '已完成',
```

- [ ] **Step 2: 其余 13 个语言包在同一锚点（`workspacePanel.noMatch` 之后）插入同顺序的 9 个键**

```ts
// en.ts
  'workspacePanel.filesTab': 'Files',
  'workspacePanel.todoTab': 'Todos',
  'workspacePanel.todoProgress': '{done}/{total} done',
  'workspacePanel.todoEmpty': 'No todos in this session yet',
  'workspacePanel.todoEmptyHint': 'The agent lists steps automatically for multi-step tasks',
  'workspacePanel.todoAgentOnly': 'Maintained by the agent',
  'workspacePanel.todoStatusPending': 'Pending',
  'workspacePanel.todoStatusInProgress': 'In progress',
  'workspacePanel.todoStatusCompleted': 'Completed',
```

```ts
// az.ts
  'workspacePanel.filesTab': 'Fayllar',
  'workspacePanel.todoTab': 'Tapşırıqlar',
  'workspacePanel.todoProgress': '{done}/{total} tamamlanıb',
  'workspacePanel.todoEmpty': 'Bu sessiyada hələ tapşırıq yoxdur',
  'workspacePanel.todoEmptyHint': 'Çoxaddımlı tapşırıqlarda Agent addımları avtomatik sadalayır',
  'workspacePanel.todoAgentOnly': 'Agent tərəfindən avtomatik idarə olunur',
  'workspacePanel.todoStatusPending': 'Gözləyir',
  'workspacePanel.todoStatusInProgress': 'İcradadır',
  'workspacePanel.todoStatusCompleted': 'Tamamlanıb',
```

```ts
// es.ts
  'workspacePanel.filesTab': 'Archivos',
  'workspacePanel.todoTab': 'Tareas',
  'workspacePanel.todoProgress': '{done}/{total} completadas',
  'workspacePanel.todoEmpty': 'Esta sesión aún no tiene tareas',
  'workspacePanel.todoEmptyHint': 'El agente enumera los pasos automáticamente en tareas de varios pasos',
  'workspacePanel.todoAgentOnly': 'Mantenido por el agente',
  'workspacePanel.todoStatusPending': 'Pendiente',
  'workspacePanel.todoStatusInProgress': 'En curso',
  'workspacePanel.todoStatusCompleted': 'Completada',
```

```ts
// id.ts
  'workspacePanel.filesTab': 'File',
  'workspacePanel.todoTab': 'Tugas',
  'workspacePanel.todoProgress': '{done}/{total} selesai',
  'workspacePanel.todoEmpty': 'Sesi ini belum memiliki tugas',
  'workspacePanel.todoEmptyHint': 'Agen menyusun langkah secara otomatis untuk tugas bertahap',
  'workspacePanel.todoAgentOnly': 'Dikelola otomatis oleh agen',
  'workspacePanel.todoStatusPending': 'Menunggu',
  'workspacePanel.todoStatusInProgress': 'Sedang berjalan',
  'workspacePanel.todoStatusCompleted': 'Selesai',
```

```ts
// it.ts
  'workspacePanel.filesTab': 'File',
  'workspacePanel.todoTab': 'Attività',
  'workspacePanel.todoProgress': '{done}/{total} completate',
  'workspacePanel.todoEmpty': 'Questa sessione non ha ancora attività',
  'workspacePanel.todoEmptyHint': 'L’agente elenca i passaggi automaticamente per le attività in più fasi',
  'workspacePanel.todoAgentOnly': 'Gestito automaticamente dall’agente',
  'workspacePanel.todoStatusPending': 'In attesa',
  'workspacePanel.todoStatusInProgress': 'In corso',
  'workspacePanel.todoStatusCompleted': 'Completata',
```

```ts
// ja.ts
  'workspacePanel.filesTab': 'ファイル',
  'workspacePanel.todoTab': 'ToDo',
  'workspacePanel.todoProgress': '{done}/{total} 完了',
  'workspacePanel.todoEmpty': 'このセッションにはまだ ToDo がありません',
  'workspacePanel.todoEmptyHint': '多段階のタスクではエージェントが自動で手順を列挙します',
  'workspacePanel.todoAgentOnly': 'エージェントが自動で管理します',
  'workspacePanel.todoStatusPending': '未着手',
  'workspacePanel.todoStatusInProgress': '進行中',
  'workspacePanel.todoStatusCompleted': '完了',
```

```ts
// ko.ts
  'workspacePanel.filesTab': '파일',
  'workspacePanel.todoTab': '할 일',
  'workspacePanel.todoProgress': '{done}/{total} 완료',
  'workspacePanel.todoEmpty': '이 세션에는 아직 할 일이 없습니다',
  'workspacePanel.todoEmptyHint': '여러 단계 작업에서는 에이전트가 단계를 자동으로 나열합니다',
  'workspacePanel.todoAgentOnly': '에이전트가 자동으로 관리합니다',
  'workspacePanel.todoStatusPending': '대기 중',
  'workspacePanel.todoStatusInProgress': '진행 중',
  'workspacePanel.todoStatusCompleted': '완료',
```

```ts
// pl.ts
  'workspacePanel.filesTab': 'Pliki',
  'workspacePanel.todoTab': 'Zadania',
  'workspacePanel.todoProgress': '{done}/{total} ukończonych',
  'workspacePanel.todoEmpty': 'Ta sesja nie ma jeszcze zadań',
  'workspacePanel.todoEmptyHint': 'Przy zadaniach wieloetapowych agent automatycznie wypisuje kroki',
  'workspacePanel.todoAgentOnly': 'Zarządzane automatycznie przez agenta',
  'workspacePanel.todoStatusPending': 'Oczekuje',
  'workspacePanel.todoStatusInProgress': 'W toku',
  'workspacePanel.todoStatusCompleted': 'Ukończone',
```

```ts
// pt.ts
  'workspacePanel.filesTab': 'Arquivos',
  'workspacePanel.todoTab': 'Tarefas',
  'workspacePanel.todoProgress': '{done}/{total} concluídas',
  'workspacePanel.todoEmpty': 'Esta sessão ainda não tem tarefas',
  'workspacePanel.todoEmptyHint': 'O agente lista as etapas automaticamente em tarefas de várias etapas',
  'workspacePanel.todoAgentOnly': 'Mantido automaticamente pelo agente',
  'workspacePanel.todoStatusPending': 'Pendente',
  'workspacePanel.todoStatusInProgress': 'Em andamento',
  'workspacePanel.todoStatusCompleted': 'Concluída',
```

```ts
// ru.ts
  'workspacePanel.filesTab': 'Файлы',
  'workspacePanel.todoTab': 'Задачи',
  'workspacePanel.todoProgress': '{done}/{total} выполнено',
  'workspacePanel.todoEmpty': 'В этом сеансе пока нет задач',
  'workspacePanel.todoEmptyHint': 'Для многошаговых задач агент автоматически перечисляет шаги',
  'workspacePanel.todoAgentOnly': 'Обслуживается агентом автоматически',
  'workspacePanel.todoStatusPending': 'Ожидает',
  'workspacePanel.todoStatusInProgress': 'В работе',
  'workspacePanel.todoStatusCompleted': 'Завершено',
```

```ts
// th.ts
  'workspacePanel.filesTab': 'ไฟล์',
  'workspacePanel.todoTab': 'งานที่ต้องทำ',
  'workspacePanel.todoProgress': 'เสร็จแล้ว {done}/{total}',
  'workspacePanel.todoEmpty': 'เซสชันนี้ยังไม่มีงานที่ต้องทำ',
  'workspacePanel.todoEmptyHint': 'งานที่มีหลายขั้นตอน เอเจนต์จะจัดทำรายการขั้นตอนให้อัตโนมัติ',
  'workspacePanel.todoAgentOnly': 'เอเจนต์ดูแลรายการนี้โดยอัตโนมัติ',
  'workspacePanel.todoStatusPending': 'รอดำเนินการ',
  'workspacePanel.todoStatusInProgress': 'กำลังดำเนินการ',
  'workspacePanel.todoStatusCompleted': 'เสร็จสิ้น',
```

```ts
// tr.ts
  'workspacePanel.filesTab': 'Dosyalar',
  'workspacePanel.todoTab': 'Yapılacaklar',
  'workspacePanel.todoProgress': '{done}/{total} tamamlandı',
  'workspacePanel.todoEmpty': 'Bu oturumda henüz yapılacak iş yok',
  'workspacePanel.todoEmptyHint': 'Çok adımlı görevlerde ajan adımları otomatik olarak listeler',
  'workspacePanel.todoAgentOnly': 'Ajan tarafından otomatik yönetilir',
  'workspacePanel.todoStatusPending': 'Bekliyor',
  'workspacePanel.todoStatusInProgress': 'Devam ediyor',
  'workspacePanel.todoStatusCompleted': 'Tamamlandı',
```

```ts
// zh-TW.ts
  'workspacePanel.filesTab': '檔案',
  'workspacePanel.todoTab': '待辦',
  'workspacePanel.todoProgress': '{done}/{total} 已完成',
  'workspacePanel.todoEmpty': '本工作階段還沒有待辦',
  'workspacePanel.todoEmptyHint': '多步驟任務時 Agent 會自動列出清單',
  'workspacePanel.todoAgentOnly': '由 Agent 自動維護',
  'workspacePanel.todoStatusPending': '待處理',
  'workspacePanel.todoStatusInProgress': '進行中',
  'workspacePanel.todoStatusCompleted': '已完成',
```

- [ ] **Step 3: 校验**

Run: `cd luban-agent/LubanAgentWebHost/web && npm run i18n:check`
Expected: 无输出、退出码 0（若报键数量/顺序，按上面的锚点与顺序逐包对齐）。

- [ ] **Step 4: 提交**

```bash
git add LubanAgentWebHost/web/src/i18n/locales
git commit -m "feat(web): 补齐待办面板语言包"
```

---

### Task 3: 面板页签与只读待办视图

**Files:**
- Modify: `luban-agent/LubanAgentWebHost/web/src/components/WorkspacePanel.tsx`
- Modify: `luban-agent/LubanAgentWebHost/web/src/styles.css`

**Interfaces:**
- Consumes: `TodoEntry` 类型（`stores/chat.ts:161`）、Task 2 的 9 个键。
- Produces: `WorkspacePanel` 新 props（会话页在 Task 4 传入）：

```ts
export function WorkspacePanel(props: {
  sessionId: string;
  workspaceId: string | null;
  width: number;
  todos?: import('../stores/chat').TodoEntry[];
  running?: boolean;
  ready?: boolean;
})
```

- Produces（供 Task 4 接线）：`todos === undefined` 时不渲染待办页签；`ready === true` 时默认页签冻结。

- [ ] **Step 1: 加类型导入与 props**

文件头加 `import type { TodoEntry } from '../stores/chat';`，签名按上面的 `Interfaces` 展开（用普通 `TodoEntry` 类型名，不用内联 `import()`）。

- [ ] **Step 2: 加页签状态与默认值逻辑**

组件内（`const [reloadToken, ...]` 附近）加入：

```ts
type PanelTab = 'files' | 'todo';

const hasTodoTab = () => props.todos !== undefined;
const todoItems = () => props.todos ?? [];
const todoDone = () => todoItems().filter((item) => item.status === 'completed').length;
const todoTotal = () => todoItems().length;
const todoIncomplete = () => todoItems().some((item) => item.status !== 'completed');
// 运行中或清单未完成 → 待办；历史加载完成前按最新状态算，完成后冻结
const defaultTab = (): PanelTab =>
  hasTodoTab() && (props.running || todoIncomplete()) ? 'todo' : 'files';

const [panelTab, setPanelTab] = createSignal<PanelTab>(defaultTab());
let tabPicked = false;
function pickTab(next: PanelTab): void {
  tabPicked = true;
  setPanelTab(next);
}
createEffect(() => {
  const ready = props.ready === true;
  const next = defaultTab();
  if (tabPicked || ready) return;
  setPanelTab(next);
});
createEffect(on(() => props.ready === true, (ready) => {
  if (ready && !tabPicked) setPanelTab(defaultTab());
}));
```

- [ ] **Step 3: 标头徽标**

把 `.ws-title-main` 改成一行 flex，标题文字后加徽标（`workspacePanel.todoProgress` 作 `title`）：

```tsx
<span class="ws-title-main">
  <span>{t('workspacePanel.title')}</span>
  <Show when={hasTodoTab() && todoTotal() > 0}>
    <span
      class="ws-todo-badge"
      title={t('workspacePanel.todoProgress', { done: todoDone(), total: todoTotal() })}
    >
      {todoDone()}/{todoTotal()}
    </span>
  </Show>
</span>
```

- [ ] **Step 4: 待办页签激活时隐藏文件操作按钮**

把 `.ws-actions` 里“新建文件 / 新建目录 / 忽略开关 / 刷新”四个按钮（`WorkspacePanel.tsx:1063-1092`）包进 `<Show when={panelTab() === 'files'}>`；关闭按钮保持常显。

- [ ] **Step 5: 插入模式页签、包一层文件容器、加待办面板**

插入点在 `menu()` 的 `<Show>` 结束（当前 `:1319`）与 `.ws-filter`（当前 `:1321`）之间：

```tsx
<Show when={hasTodoTab()}>
  <div class="ws-mode-tabs" role="tablist" aria-label={t('workspacePanel.title')}>
    <button
      id="ws-mode-files"
      role="tab"
      class="ws-mode-tab"
      classList={{ active: panelTab() === 'files' }}
      aria-selected={panelTab() === 'files'}
      aria-controls="ws-files-pane"
      onClick={() => pickTab('files')}
    >
      {t('workspacePanel.filesTab')}
    </button>
    <button
      id="ws-mode-todo"
      role="tab"
      class="ws-mode-tab"
      classList={{ active: panelTab() === 'todo' }}
      aria-selected={panelTab() === 'todo'}
      aria-controls="ws-todo-pane"
      onClick={() => pickTab('todo')}
    >
      {t('workspacePanel.todoTab')}
      <Show when={todoTotal() > 0}>
        <span class="ws-mode-count">{todoDone()}/{todoTotal()}</span>
      </Show>
    </button>
  </div>
</Show>
```

把现有 `.ws-filter` 与 `.ws-body` 两个节点整体包进：

```tsx
<div
  class="ws-files-pane"
  id="ws-files-pane"
  role="tabpanel"
  aria-label={t('workspacePanel.files')}
  style={{ display: panelTab() === 'files' ? undefined : 'none' }}
>
  {/* 原有 .ws-filter 与 .ws-body 原样放这里 */}
</div>
```

新待办面板放在文件容器之后：

```tsx
<Show when={hasTodoTab()}>
  <div
    class="ws-todo"
    id="ws-todo-pane"
    role="tabpanel"
    aria-labelledby="ws-mode-todo"
    style={{ display: panelTab() === 'todo' ? 'flex' : 'none' }}
  >
    <Show when={todoTotal() > 0} fallback={
      <div class="ws-todo-empty">
        <p>{t('workspacePanel.todoEmpty')}</p>
        <p>{t('workspacePanel.todoEmptyHint')}</p>
      </div>
    }>
      <div
        class="ws-todo-progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={todoTotal()}
        aria-valuenow={todoDone()}
        aria-label={t('workspacePanel.todoProgress', { done: todoDone(), total: todoTotal() })}
      >
        <span style={{ width: `${Math.round((todoDone() / todoTotal()) * 100)}%` }} />
      </div>
      <div class="ws-todo-count">
        {t('workspacePanel.todoProgress', { done: todoDone(), total: todoTotal() })}
      </div>
      <ul class="ws-todo-list">
        <For each={todoItems()}>
          {(item) => (
            <li
              class="todo-item"
              classList={{ done: item.status === 'completed', active: item.status === 'in_progress' }}
            >
              <span class="todo-mark" aria-hidden="true" />
              <span class="sr-only">{todoStatusLabel(item.status)}：</span>
              <span class="todo-text">
                {item.status === 'in_progress' && item.activeForm ? item.activeForm : item.content}
              </span>
            </li>
          )}
        </For>
      </ul>
    </Show>
    <div class="ws-todo-note">{t('workspacePanel.todoAgentOnly')}</div>
  </div>
</Show>
```

同一文件内加辅助函数（返回 `MessageKey` 联合）：

```ts
function todoStatusLabel(status: TodoEntry['status']) {
  if (status === 'completed') return 'workspacePanel.todoStatusCompleted' as const;
  if (status === 'in_progress') return 'workspacePanel.todoStatusInProgress' as const;
  return 'workspacePanel.todoStatusPending' as const;
}
```

- [ ] **Step 6: 样式**

在 `styles.css` 的工作区面板段落（`.ws-head` 附近）追加：

```css
.ws-title-main {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.ws-todo-badge {
  flex: none;
  padding: 0 5px;
  border: 1px solid var(--border);
  border-radius: 999px;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: var(--text-faint);
}

.ws-mode-tabs {
  flex: 0 0 auto;
  display: flex;
  gap: 2px;
  padding: 6px 10px 0;
  border-bottom: 1px solid var(--border);
}

.ws-mode-tab {
  display: flex;
  align-items: center;
  padding: 5px 10px;
  border: none;
  border-radius: var(--radius-sm) var(--radius-sm) 0 0;
  background: none;
  color: var(--text-faint);
  font-size: 12.5px;
  cursor: pointer;
}

.ws-mode-tab.active {
  color: var(--text);
  box-shadow: inset 0 -2px 0 var(--accent);
}

.ws-mode-count {
  margin-left: 6px;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: var(--text-faint);
}

.ws-files-pane {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.ws-todo {
  flex: 1;
  min-height: 0;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  overflow: hidden;
}

.ws-todo-progress {
  flex: none;
  height: 2px;
  border-radius: 2px;
  background: var(--surface-3);
  overflow: hidden;
}

.ws-todo-progress span {
  display: block;
  height: 100%;
  background: var(--accent);
  transition: width 0.2s;
}

.ws-todo-count,
.ws-todo-note {
  flex: none;
  font-size: 11.5px;
  color: var(--text-faint);
}

.ws-todo-note {
  border-top: 1px solid var(--border);
  padding-top: 8px;
}

.ws-todo-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ws-todo-empty {
  margin: auto;
  padding: 12px;
  text-align: center;
  font-size: 12px;
  line-height: 1.7;
  color: var(--text-faint);
}

.ws-todo-empty p {
  margin: 0;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}
```

- [ ] **Step 7: 类型与构建**

Run: `cd luban-agent/LubanAgentWebHost/web && npx tsc --noEmit && npm run build`
Expected: 无类型错误；构建成功并重建 `../wwwroot`。

- [ ] **Step 8: 提交**

```bash
git add LubanAgentWebHost/web/src/components/WorkspacePanel.tsx LubanAgentWebHost/web/src/styles.css LubanAgentWebHost/wwwroot
git commit -m "feat(web): 工作区面板增加只读待办页签"
```

---

### Task 4: 会话页接线并移除消息流底部旧条

**Files:**
- Modify: `luban-agent/LubanAgentWebHost/web/src/pages/Chat.tsx:207-208`、`:1881-1885`、`:1305-1340`
- Modify: `luban-agent/LubanAgentWebHost/web/src/styles.css:2263-2295`
- Modify: `luban-agent/LubanAgentWebHost/web/src/i18n/locales/*.ts`（删除 3 个旧键）

**Interfaces:**
- Consumes: Task 3 的 `WorkspacePanel` props。
- Produces: `Chat.tsx` 不再渲染 `.todo-strip`；`.todo-item` / `.todo-mark` / `.todo-text` 样式仅由面板使用。

- [ ] **Step 1: 传 props**

```tsx
<WorkspacePanel
  sessionId={props.sessionId}
  workspaceId={session()?.workspaceId ?? null}
  width={workspaceWidth()}
  todos={chat.todos()}
  running={chat.streaming()}
  ready={!chat.loadingHistory()}
/>
```

- [ ] **Step 2: 删除旧条与状态**

删掉 `const [todosOpen, setTodosOpen] = createSignal(true);`（及上方注释），删掉 `Chat.tsx` 中 `<Show when={chat.todos().length > 0}>` 整段（当前 `:1305-1340`）。

- [ ] **Step 3: 删样式**

删除 `styles.css` 中 `.todo-strip`、`.todo-strip-head`、`.todo-strip-head .section-label`、`.todo-counter` 四组规则；保留 `.todo-item` / `.todo-mark` / `.todo-text` 及其 `.active` / `.done` 变体。把上方注释改成“待办清单：只读清单项，供工作区面板使用”。

- [ ] **Step 4: 删 3 个旧 i18n 键**

删除所有 14 个语言包中的 `chat.todos`、`chat.todoProgress`、`chat.todoToggleHint` 三行（`zh-CN.ts` 当前在 `:787-789`）。

- [ ] **Step 5: 校验**

Run: `cd luban-agent/LubanAgentWebHost/web && npx tsc --noEmit && npm run i18n:check && npm run build`
Expected: 全部通过；`wwwroot` 重建。

- [ ] **Step 6: 提交**

```bash
git add LubanAgentWebHost/web/src/pages/Chat.tsx LubanAgentWebHost/web/src/styles.css LubanAgentWebHost/web/src/i18n/locales LubanAgentWebHost/wwwroot
git commit -m "feat(web): 会话页待办改为右侧面板展示"
```

---

### Task 5: 全量验证与冒烟

**Files:**
- 不新增/修改源码；只跑命令与手动验证。

- [ ] **Step 1: 前端静态校验**

Run: `cd luban-agent/LubanAgentWebHost/web && npx tsc --noEmit && npm run i18n:check`
Expected: 无输出、退出码 0。

- [ ] **Step 2: 后端构建与测试**

Run: `cd luban-agent && dotnet build LubanAgent.slnx && dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~NormalAgentProfileUnitTest"`
Expected: 构建成功；测试 2 个通过。

- [ ] **Step 3: 起宿主做冒烟**

Run: `cd luban-agent && dotnet run --project LubanAgentWebHost`
按 Review Focus 逐条核对：

1. 会话里发一个 3 步以上任务，面板打开 → 默认「待办」，页签显示 `n/m`，进行项显示 `activeForm`；运行中刷新页面 → 最终仍停在「待办」。
2. 手动点「文件」，等下一轮运行 → 页签保持「文件」不被抢走。
3. 在有文件打开且进入编辑态时切到「待办」再切回 → 正文、光标位置、撤销（Ctrl+Z）仍在。
4. 回会话列表页 → 面板只有文件，没有待办页签与徽标。
5. 清单全部完成 → 重新打开该会话默认「文件」；`0/0` 不出现；无待办时待办页显示空态两行文案。

- [ ] **Step 4: 记录结论**

把 5 条冒烟的实际结果写进本次会话回复；任一条不符，回到对应 Task 修正后重跑。

---

## Self-Review

- 规格覆盖：§1 面板结构 → Task 3；§1.1 默认页签 → Task 3 Step 2（含 `ready` 冻结）；§2 徽标 → Task 3 Step 3；§3 待办内容 → Task 3 Step 5；§4 只读/无障碍 → Task 3 Step 5-6（`sr-only`、无交互元素）；§5 数据通路 → Task 3 Step 1 + Task 4 Step 1；§6 旧条移除 → Task 4；§7 空态 → Task 3 Step 5；§8 提示词 → Task 1；§9 i18n → Task 2 + Task 4 Step 4。
- 类型一致性：`TodoEntry`、`panelTab`、`pickTab`、`defaultTab` 在 Task 3 内定义并在同任务使用；Task 4 只消费 props，不再定义同名符号。
- Review Focus 5 条均有对应冒烟步骤（前端无单测框架，不虚构测试）。
- 未包含“自动打开面板”——设计文档 §未决，等用户拍板后再加任务。