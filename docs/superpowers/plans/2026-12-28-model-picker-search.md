# 模型选择搜索与图片输入开关实施计划

> 对应设计：`docs/superpowers/specs/2026-12-28-model-picker-search-design.md`（待用户确认 R1/R2/R3）
> 目标目录：`luban-agent/LubanAgentWebHost/`（前端 `web/` + 词表 `I18n/locales/`）；**不改后端 C#**
> 工作约束：现有工作区脏（多人未提交改动），只按下列文件小范围编辑，不碰无关文件、不执行 `git push`/`reset`/`clean`；不跑 `npm run build`（会清空 `../wwwroot`），构建验证用独立输出目录。

## 0. 准备

- 进入 `D:/WorkBench/Walle/luban/luban-agent/LubanAgentWebHost/web`。
- 记录基线：`npm run test:unit` 应为 23 tests 全过；`npm run i18n:check` 应通过。

---

## 任务 1（RED）：先写 `modelSearch` 测试

- 文件：`web/src/lib/modelSearch.test.ts`（新建）
- 内容：

```ts
import test from 'node:test';
import assert from 'node:assert/strict';

import { filterModels, filterModelGroups, matchesModelQuery } from './modelSearch.ts';

const groups = [
  { providerId: 'yswenli', displayName: 'YSWENLI', models: ['deepseek-v4.1-flash', 'glm-5.2'] },
  { providerId: 'openai', displayName: 'OpenAI', models: ['gpt-5.2', 'o4-mini'] },
];

test('空查询命中所有模型', () => {
  assert.equal(matchesModelQuery('gpt-5.2', ''), true);
  assert.equal(matchesModelQuery('gpt-5.2', '   '), true);
});

test('查询大小写不敏感且按子串匹配', () => {
  assert.equal(matchesModelQuery('deepseek-v4.1-flash', 'DEEPSEEK'), true);
  assert.equal(matchesModelQuery('deepseek-v4.1-flash', 'v4.1'), true);
  assert.equal(matchesModelQuery('deepseek-v4.1-flash', 'gpt'), false);
});

test('过滤模型列表保留原顺序', () => {
  assert.deepEqual(
    filterModels([{ modelId: 'gpt-5.2' }, { modelId: 'glm-5.2' }, { modelId: 'o4-mini' }], 'gl'),
    [{ modelId: 'glm-5.2' }],
  );
});

test('分组过滤隐藏无命中的供应商', () => {
  const result = filterModelGroups(groups, 'glm');
  assert.equal(result.length, 1);
  assert.equal(result[0].providerId, 'yswenli');
  assert.deepEqual(result[0].models, ['glm-5.2']);
  assert.deepEqual(filterModelGroups(groups, 'nope'), []);
});
```

- 验证：先加入 `package.json` `test:unit` 列表，运行 `npm run test:unit` 应因找不到 `./modelSearch.ts` 失败（RED，预期失败属正常）。
- 修改 `web/package.json` 第 12 行脚本为：

```
"test:unit": "node --experimental-strip-types --test src/lib/inlineContent.test.ts src/lib/requestTimeout.test.ts src/lib/qaBlocks.test.ts src/lib/modelSearch.test.ts src/lib/modelProfileRequest.test.ts src/lib/attachmentSupport.test.ts",
```

---

## 任务 2（GREEN）：实现 `modelSearch.ts`

- 文件：`web/src/lib/modelSearch.ts`（新建）
- 内容：

```ts
/** 模型搜索：对话页模型菜单与 /profile/model 列表共用同一套匹配口径。 */

export function matchesModelQuery(modelId: string, query: string): boolean {
  const keyword = query.trim().toLowerCase();
  if (!keyword) return true;
  return modelId.toLowerCase().includes(keyword);
}

export function filterModels<T extends { modelId: string }>(models: T[], query: string): T[] {
  return models.filter((model) => matchesModelQuery(model.modelId, query));
}

export function filterModelGroups<T extends { models: string[] }>(
  groups: T[],
  query: string,
): T[] {
  const keyword = query.trim().toLowerCase();
  if (!keyword) return groups;
  const result: T[] = [];
  for (const group of groups) {
    const models = group.models.filter((model) => matchesModelQuery(model, keyword));
    if (models.length > 0) result.push({ ...group, models });
  }
  return result;
}
```

- 验证：`npm run test:unit` 中 `modelSearch.test.ts` 4 条通过（GREEN）。

---

## 任务 3（RED→GREEN）：跨页「打开模型能力」请求槽

- 测试文件：`web/src/lib/modelProfileRequest.test.ts`（新建）

```ts
import test from 'node:test';
import assert from 'node:assert/strict';

import { consumeModelProfileRequest, peekModelProfileRequest, requestModelProfile } from './modelProfileRequest.ts';

test('未请求时消费返回 null', () => {
  consumeModelProfileRequest();
  assert.equal(peekModelProfileRequest(), null);
  assert.equal(consumeModelProfileRequest(), null);
});

test('请求写入后可读且只能消费一次', () => {
  requestModelProfile('yswenli', 'glm-5.2');
  assert.deepEqual(peekModelProfileRequest(), { providerId: 'yswenli', modelId: 'glm-5.2' });
  assert.deepEqual(consumeModelProfileRequest(), { providerId: 'yswenli', modelId: 'glm-5.2' });
  assert.equal(consumeModelProfileRequest(), null);
});
```

- 实现文件：`web/src/lib/modelProfileRequest.ts`（新建）

```ts
/**
 * 对话页模型菜单齿轮 → /profile/model 自动弹出「模型能力」的跨页请求。
 *
 * 页面跳转是 hash 路由，目标页重新挂载后读取并一次性消费；不放进 URL，避免刷新后重复弹窗。
 */
export interface ModelProfileRequest {
  providerId: string;
  modelId: string;
}

let pending: ModelProfileRequest | null = null;

export function requestModelProfile(providerId: string, modelId: string): void {
  if (!providerId || !modelId) return;
  pending = { providerId, modelId };
}

/** 只读窥视（供测试与调试）；正常消费用 `consumeModelProfileRequest`。 */
export function peekModelProfileRequest(): ModelProfileRequest | null {
  return pending;
}

/** 读取并清空待处理请求；无请求返回 null。 */
export function consumeModelProfileRequest(): ModelProfileRequest | null {
  const current = pending;
  pending = null;
  return current;
}
```

- 验证：`npm run test:unit` 全绿。

---

## 任务 4（RED→GREEN）：图片附件能力判定纯函数

- 测试文件：`web/src/lib/attachmentSupport.test.ts`（新建）

```ts
import test from 'node:test';
import assert from 'node:assert/strict';

import { hasImageEntry, isImageFile, partitionImageFiles } from './attachmentSupport.ts';

const policy = {
  imageExtensions: ['.png', '.jpg', '.webp'],
} as { imageExtensions: string[] };

test('按扩展名判定图片优先于 MIME', () => {
  assert.equal(isImageFile(policy, { name: 'a.PNG', type: 'application/octet-stream' }), true);
  assert.equal(isImageFile(policy, { name: 'a.bin', type: 'image/png' }), false);
});

test('缺少扩展名清单时回退 MIME', () => {
  assert.equal(isImageFile({ imageExtensions: [] }, { name: 'a.bin', type: 'image/png' }), true);
  assert.equal(isImageFile({ imageExtensions: [] }, { name: 'a.txt', type: 'text/plain' }), false);
});

test('图文混合时拆出图片与可发送文件', () => {
  const files = [
    { name: 'shot.png', type: 'image/png' },
    { name: 'notes.md', type: 'text/markdown' },
  ];
  const { images, others } = partitionImageFiles(files, policy);
  assert.deepEqual(images.map((f) => f.name), ['shot.png']);
  assert.deepEqual(others.map((f) => f.name), ['notes.md']);
});

test('工作区条目按文件名识别图片', () => {
  assert.equal(hasImageEntry(policy, [{ name: 'pic.jpg', type: 'file' }]), true);
  assert.equal(hasImageEntry(policy, [{ name: 'readme.md', type: 'file' }]), false);
});
```

- 实现文件：`web/src/lib/attachmentSupport.ts`（新建）

```ts
import { extensionOf } from './format';

/** 图片附件判定：与 stores/chat.ts 的 isImageAttachment 同口径（扩展名优先，缺清单回退 MIME）。 */
export interface ImagePolicy {
  imageExtensions?: string[] | undefined;
}

export interface NamedFileLike {
  name: string;
  type?: string;
}

export function isImageFile(policy: ImagePolicy | undefined, file: NamedFileLike): boolean {
  const known = policy?.imageExtensions;
  if (known && known.length > 0) {
    const ext = extensionOf(file.name);
    return known.some((item) => item.toLowerCase() === ext);
  }
  return !!file.type && file.type.startsWith('image/');
}

export function partitionImageFiles<T extends NamedFileLike>(
  files: T[],
  policy: ImagePolicy | undefined,
): { images: T[]; others: T[] } {
  const images: T[] = [];
  const others: T[] = [];
  for (const file of files) {
    if (isImageFile(policy, file)) images.push(file);
    else others.push(file);
  }
  return { images, others };
}

export function hasImageEntry(policy: ImagePolicy | undefined, entries: NamedFileLike[]): boolean {
  return entries.some((entry) => isImageFile(policy, entry));
}
```

- 验证：`npm run test:unit` 全绿。

---

## 任务 5：类型与 API 注释

- 文件：`web/src/lib/types.ts`
  - `Bootstrap`（`:62-79`）在 `contextWindow?: number | null;` 之后增加：

```ts
  /** 当前（全局）选中模型是否支持图片输入；`null` 表示未知（未登记，乐观放行）。 */
  supportsImage?: boolean | null;
```

- 文件：`web/src/lib/settings.ts`（`:97`）注释改为：

```ts
      /** `null` / 省略 = 不修改现有登记；布尔值 = 登记该能力；清除登记走 `reset: true`。 */
```

- 验证：`npx tsc --noEmit` 通过。

---

## 任务 6：`stores/app.ts` 刷新能力字段

- 文件：`web/src/stores/app.ts`
- 修改 `refreshProviders()`（`:659-669`），回写 bootstrap 的当前模型能力：

```ts
export async function refreshProviders(): Promise<void> {
  try {
    const data = await get<Bootstrap>('/system/bootstrap');
    setBootstrap((current) =>
      current
        ? {
            ...current,
            providers: data.providers ?? [],
            selection: data.selection ?? null,
            reasoningEfforts: data.reasoningEfforts ?? current.reasoningEfforts,
            contextTiers: data.contextTiers ?? current.contextTiers,
            contextWindow: data.contextWindow ?? current.contextWindow,
            supportsImage: data.supportsImage ?? null,
          }
        : current,
    );
    setSelection(data.selection ?? null);
  } catch (error) {
    showToast(t('app.toast.modelsFailed', { message: (error as Error).message }), 'error');
  }
}
```

- 修改 `selectModel()`（`:563-574`）：`setSelection` 之后调用 `await refreshProviders();`（草稿会话切换模型后 `bootstrap.selection` 才与模型一致，`supportsImage` 才对应新模型）。注意 `refreshProviders` 失败会 toast；为免切换模型时双提示，可将其放在 `try` 内、仅 `setSelection` 之后执行即可（既有 `refreshProviders` 自带 toast，可接受）。
- 验证：`npx tsc --noEmit` 通过。

---

## 任务 7：i18n 新增 5 个键（14 份词表）

- 键与中文值（均已核对 zh-CN 无重复）：
  - `model.searchPlaceholder` = `搜索模型`
  - `model.searchEmpty` = `没有匹配的模型`
  - `model.imageSection` = `图片输入`
  - `model.imageHint` = `允许在聊天时向该模型发送图片附件；取消勾选后对话页会拦截图片选择、粘贴、拖拽与截图`
  - `chat.imageUnsupported` = `当前模型不支持图片输入`

- 修改 `I18n/locales/zh-CN.json`：在 `"model.profileSaved"` 行之后追加 4 个 `model.*` 键；在 `"chat.loadingModels"` 行之后追加 `"chat.imageUnsupported"`。
- 其余 13 份语言（en/az/es/id/it/ja/ko/pl/pt/ru/th/tr/zh-TW）用 Node 脚本按各语言词典追加（保持 4 空格缩进与文件现有风格），英文示例：
  - `model.searchPlaceholder`: `Search models`
  - `model.searchEmpty`: `No matching models`
  - `model.imageSection`: `Image input`
  - `model.imageHint`: `Allow sending image attachments to this model in chat; when unchecked, the chat page blocks picking, pasting, dropping and screenshotting images`
  - `chat.imageUnsupported`: `The current model does not support image input`
- 同步 13 份译文（不要求逐字优美，但语义准确、占位符一致——本 5 键无占位符）。
- 运行 `node LubanAgentWebHost/I18n/tools/gen-keys.mjs` 重新生成 `web/src/i18n/keys.generated.ts`。
- 验证：`cd web && npm run i18n:check` 通过；`dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~I18nCatalogUnitTest"` 通过。

---

## 任务 8：对话页 pill 未选模型跳供应商页

- 文件：`web/src/pages/Chat.tsx`
  - 导入行（`:44`）：`import { openProfile, openSessions, openWiki, replaceSession } from '../lib/router';`；删除已不用的 `openSettings`？——**不删**：`:2179-2180` 仍在使用 `openSettings`，故改为 `import { openProfile, openSettings, openSessions, openWiki, replaceSession } from '../lib/router';`。
  - 新增函数（放在 `openModelMenu` 之前）：

```ts
  /** 模型 pill 点击：未选择模型时直接去供应商页配置，已有模型才展开模型菜单。 */
  function onModelPillClick(event: MouseEvent) {
    const current = sessionModel(props.sessionId);
    if (!current?.providerId || !current.modelId) {
      openProfile('provider');
      return;
    }
    openModelMenu(event);
  }
```

  - pill（`:3094-3103`）`onClick={openModelMenu}` 改为 `onClick={onModelPillClick}`。
- 验证：`npx tsc --noEmit` 通过。

---

## 任务 9：对话页模型菜单固定搜索框 + 行内齿轮

- 文件：`web/src/pages/Chat.tsx`
  - 导入新增：
    - `import { filterModelGroups } from '../lib/modelSearch';`
    - `import { requestModelProfile } from '../lib/modelProfileRequest';`
    - `import { setProfileViewUserId } from '../lib/profileView';`
    - `import { currentUser } from '../stores/auth';`
  - 新增信号（`:371` 之后）：

```ts
  const [modelMenu, setModelMenu] = createSignal<{ x: number; y: number } | null>(null);
  const [modelsLoading, setModelsLoading] = createSignal(false);
  const [modelQuery, setModelQuery] = createSignal('');
  let modelSearchEl: HTMLInputElement | undefined;
  /** 模型菜单的过滤结果：按供应商分组裁剪，空分组隐藏。 */
  const filteredModelGroups = createMemo(() =>
    filterModelGroups(bootstrap()?.providers ?? [], modelQuery()),
  );
  const hasAnyModel = createMemo(() =>
    (bootstrap()?.providers ?? []).some((provider) => provider.models.length > 0),
  );
```

  - `openModelMenu(event)`（`:2300-2311`）：开头加 `setModelQuery('');`
  - 新增聚焦效果（放在其它 `createEffect` 附近，如 `:1571` 之后）：

```ts
  // 模型菜单每次打开：搜索框清空并聚焦，直接输入即可过滤
  createEffect(
    on(modelMenu, (menu) => {
      if (!menu) return;
      setModelQuery('');
      queueMicrotask(() => modelSearchEl?.focus());
    }),
  );
```

  - 模型菜单 JSX（`:3627-3685`）整体替换为：

```tsx
      <Show when={modelMenu()}>
        {(menu) => (
          <PopMenu
            style={{
              left: `${menu().x}px`,
              top: `${menu().y}px`,
              width: '320px',
              'max-height': '420px',
              display: 'flex',
              'flex-direction': 'column',
              overflow: 'hidden',
            }}
            onClose={() => setModelMenu(null)}
          >
            <div class="menu-search">
              <Icon name="search" size={14} />
              <input
                ref={modelSearchEl}
                type="search"
                value={modelQuery()}
                placeholder={t('model.searchPlaceholder')}
                aria-label={t('model.searchPlaceholder')}
                autocomplete="off"
                spellcheck={false}
                onInput={(event) => setModelQuery(event.currentTarget.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    event.stopPropagation();
                    setModelMenu(null);
                  }
                }}
              />
              <Show when={modelQuery()}>
                <button
                  class="icon-btn menu-search-clear"
                  title={t('sessionList.searchClear')}
                  onClick={() => {
                    setModelQuery('');
                    modelSearchEl?.focus();
                  }}
                >
                  <Icon name="close" size={13} />
                </button>
              </Show>
            </div>
            <div class="menu-scroll">
              <For each={filteredModelGroups()}>
                {(provider) => (
                  <>
                    <div class="menu-section">{provider.displayName}</div>
                    <For each={provider.models}>
                      {(model) => {
                        const active = () =>
                          sessionModel(props.sessionId)?.providerId === provider.id &&
                          sessionModel(props.sessionId)?.modelId === model;
                        return (
                          <div class="menu-row" classList={{ active: active() }}>
                            <button
                              class="menu-row-pick"
                              onClick={() => {
                                setModelMenu(null);
                                void switchSessionModel(provider.id, model);
                              }}
                            >
                              <span class="mono">{model}</span>
                              <div class="spacer" />
                              <Show when={active()}>
                                <Icon name="check" size={15} />
                              </Show>
                            </button>
                            <button
                              class="menu-row-gear"
                              title={t('model.profileTitle')}
                              aria-label={`${t('model.profileTitle')} ${model}`}
                              onClick={(event) => {
                                event.stopPropagation();
                                setModelMenu(null);
                                // 管理员进个人中心前先锁定本人视角，否则模型页会停在「请选择用户」空态
                                if (currentUser()?.isAdmin) {
                                  setProfileViewUserId(currentUser()!.userId);
                                }
                                requestModelProfile(provider.id, model);
                                openProfile('model');
                              }}
                            >
                              <Icon name="settings" size={14} />
                            </button>
                          </div>
                        );
                      }}
                    </For>
                  </>
                )}
              </For>
              <Show when={(bootstrap()?.providers ?? []).length === 0}>
                <div class="menu-item faint">{t('chat.noProviders')}</div>
              </Show>
              <Show when={modelsLoading()}>
                <div class="menu-item faint">{t('chat.loadingModels')}</div>
              </Show>
              <Show when={!modelsLoading() && hasAnyModel() && filteredModelGroups().length === 0}>
                <div class="menu-item faint">{t('model.searchEmpty')}</div>
              </Show>
            </div>
          </PopMenu>
        )}
      </Show>
```

- 注意：原 `:370-371` 的两个信号不要重复声明（合并进现有声明区）。
- 按钮嵌套检查：菜单行是 `<div class="menu-row">` 包裹两个并列 `<button>`（`menu-row-pick` / `menu-row-gear`），JSX 里不得出现 button 内再嵌 button。
- 齿轮可见性由 CSS 控制（任务 13）：JSX 无需按 hover 作条件渲染，`classList={{ active: active() }}` 已让当前选中行触发 `.menu-row.active .menu-row-gear`。
- 验证：`npx tsc --noEmit` 通过；浏览器冒烟见任务 13。

---

## 任务 10：`/profile/model` 固定搜索框 + 列表限高 + 消费跨页请求

- 文件：`web/src/pages/settings/ModelTab.tsx`
  - 导入新增：

```ts
import { consumeModelProfileRequest } from '../../lib/modelProfileRequest';
import { filterModels } from '../../lib/modelSearch';
```

  - 新增信号：

```ts
  const [modelQuery, setModelQuery] = createSignal('');
  /** 过滤后的模型行；空查询返回原列表。 */
  const filteredModels = createMemo(() => filterModels(models(), modelQuery()));
```

  （`createMemo` 需加到 solid-js 导入列表。）
  - `select(providerId)`（`:135-142`）改为切供应商时清空关键词：`setModelQuery(''); setActive(providerId);`
  - `resetView()`（`:115-122`）追加 `setModelQuery('');`
  - `reload(keep?)` 增加可选「加载完成后执行的回调」参数，或在 `createEffect(on(owner, ...))` 里消费请求。推荐最小改动：在 `createEffect(on(owner, ...))` 内读取待处理请求并在 `reload` 完成后弹窗：

```ts
  // 管理员切换第二栏用户时按新视角重载；未选用户则清空并等选择
  createEffect(
    on(owner, (value) => {
      if (admin() && !value) {
        resetView();
        return;
      }
      void reloadAndOpenRequested();
    }),
  );

  /** 重载列表后消费对话页模型菜单齿轮留下的「打开模型能力」请求（一次性）。 */
  const reloadAndOpenRequested = async () => {
    const requested = consumeModelProfileRequest();
    await reload(requested?.providerId ?? null);
    if (!requested) return;
    const target =
      models().find((item) => item.modelId === requested.modelId) ?? {
        modelId: requested.modelId,
        isCustom: false,
        isSelected: false,
      };
    await openProfile(target);
  };
```

  注意：`reload(keep)` 现有实现 `const preferred = active() ?? keep ?? null;`（`:98`）——若此前已选过其他供应商，`active()` 优先会盖掉请求的供应商。改为：`const preferred = keep ?? active() ?? null;`（跨页请求优先，其余保持原行为）。切换用户视角时 `resetView()` 未调用 `active` 清空，因此 `keep` 优先是必要修复。
  - 模型区 JSX（`:409-442`）改为搜索框固定在列表上方、列表限高滚动：

```tsx
        <Show when={models().length > 0} fallback={<div class="settings-list-empty">{t('model.noModels')}</div>}>
          <div class="model-toolbar">
            <div class="model-search">
              <Icon name="search" size={14} />
              <input
                type="search"
                value={modelQuery()}
                placeholder={t('model.searchPlaceholder')}
                aria-label={t('model.searchPlaceholder')}
                autocomplete="off"
                spellcheck={false}
                onInput={(event) => setModelQuery(event.currentTarget.value)}
              />
              <Show when={modelQuery()}>
                <button
                  class="icon-btn model-search-clear"
                  title={t('sessionList.searchClear')}
                  onClick={() => setModelQuery('')}
                >
                  <Icon name="close" size={13} />
                </button>
              </Show>
            </div>
          </div>
          <div class="model-list">
            <Show
              when={filteredModels().length > 0}
              fallback={<div class="settings-list-empty">{t('model.searchEmpty')}</div>}
            >
              <For each={filteredModels()}>
                {(model) => (
                  <div class="model-row" classList={{ current: model.isSelected }}>
                    {/* …原行内容保持不变：名称 / 自定义 tag / 能力 / 默认 / 重命名 / 删除… */}
                  </div>
                )}
              </For>
            </Show>
          </div>
        </Show>
```

  （`<For>` 内原有子节点原样保留，仅把外层 `<For each={models()}>` 换为 `filteredModels()` 并在外包裹搜索区与空态。）
- 按钮加图标（改动 7）：`<For>` 内 4 个操作按钮与上方「刷新」按钮改为内嵌 `<Icon />`（`.btn` 已有 `display:inline-flex; gap:6px`，无需改样式）：

```tsx
          <button class="btn ghost" onClick={() => void refresh()} disabled={busy()}>
            <Icon name="refresh" size={14} />
            {t('common.refresh')}
          </button>
```

```tsx
                  <button class="btn ghost" onClick={() => void openProfile(model)} disabled={busy() || profileBusy()}>
                    <Icon name="settings" size={14} />
                    {t('model.capability')}
                  </button>
                  <Show
                    when={!model.isSelected}
                    fallback={<span class="tag current">{t('model.defaultForNew')}</span>}
                  >
                    <button class="btn ghost" onClick={() => void setCurrent(model.modelId)} disabled={busy()}>
                      <Icon name="check" size={14} />
                      {t('model.setDefault')}
                    </button>
                  </Show>
                  <Show when={model.isCustom}>
                    <button class="btn ghost" onClick={() => void rename(model)} disabled={busy()}>
                      <Icon name="pencil" size={14} />
                      {t('common.rename')}
                    </button>
                    <button class="btn ghost" onClick={() => void remove(model)} disabled={busy()}>
                      <Icon name="trash" size={14} />
                      {t('common.delete')}
                    </button>
                  </Show>
```

  - 图标来源：`settings` / `check` / `pencil` / `trash` / `refresh` 均已在 `web/src/components/Icons.tsx`（`settings:35`、`trash:171`、`pencil:179`、`refresh:187`、`check:212`），不改 `Icons.tsx`；`<Icon>` 已在本文件导入。
  - 「新会话默认」是纯文本 `.tag`（状态标记，不是按钮），不加图标。
- 验证：`npx tsc --noEmit` 通过。

---

## 任务 11：模型能力弹窗「图片输入」复选框与 `reset` 语义

- 文件：`web/src/pages/settings/ModelTab.tsx`
  - 信号：`const [profileImage, setProfileImage] = createSignal(true);`
  - `applyProfile(info)`（`:241-261`）追加：`setProfileImage(info.supportsImage !== false);`
  - `openProfile(model)` 重置块（`:267-272`）追加：`setProfileImage(true);`
  - `saveProfile(reset)`（`:326-367`）请求体改造：

```ts
    // 仅当用户改动过开关才提交布尔值：未改动时不传，保留后端「未知（乐观放行）+ 首次带图探测」；
    // 后端 null/省略 = 不修改登记，清除登记只能走「恢复内置默认」（reset=true 会一并 ClearVision）。
    const initialImage = profile()?.supportsImage !== false;
    const changedImage = !reset && profileImage() !== initialImage;
    …
      const info = await settingsApi.saveModelProfile({
        providerId,
        modelId: target.modelId,
        reasoningEfforts: reset ? undefined : effortsForSave(),
        contextWindow: reset ? undefined : window,
        supportsImage: changedImage ? profileImage() : undefined,
        reset,
      }, owner());
      applyProfile(info);
      await resetAgent();
      await reloadSessionGenerations();
      // 草稿会话的图片能力走 bootstrap，保存后静默回写一次
      if (!viewingOther()) {
        await refreshProviders();
      }
```

  （`refreshProviders` 从 `../../stores/app` 导入；失败时其内部已 toast，可接受。）
  - 弹窗 body：在思考档位 `.field` 之后、上下文窗口 `.field` 之前插入：

```tsx
              <div class="field">
                <div class="section-label">{t('model.imageSection')}</div>
                <label class="check-field model-image-check">
                  <input
                    type="checkbox"
                    checked={profileImage()}
                    onChange={(event) => setProfileImage(event.currentTarget.checked)}
                  />
                  <span>{t('model.imageSection')}</span>
                </label>
                <div class="field-hint">{t('model.imageHint')}</div>
              </div>
```

  注：`.check-field` 自带 `padding-top: 18px`（`styles.css:7428`），在 `.model-image-check` 覆盖为 `padding-top: 0`；复选框行文案避免与 section 标题完全重复，改为 `model.imageSection` 标题 + 复选框标签直接用 `chat.imageInputLabel`？——**为控制键数，直接让 section 标题为 `model.imageSection`、复选框标签为 `model.imageHint` 并取消单独 hint**：

```tsx
              <div class="field">
                <div class="section-label">{t('model.imageSection')}</div>
                <label class="check-field model-image-check">
                  <input
                    type="checkbox"
                    checked={profileImage()}
                    onChange={(event) => setProfileImage(event.currentTarget.checked)}
                  />
                  <span>{t('model.imageHint')}</span>
                </label>
              </div>
```

  （最终以此为准：标题「图片输入」，复选标签即说明句，减少一个键 `model.imageHint` 已在上方词表内使用。）
  - 「恢复内置默认」按钮 `disabled`（`:470`）：

```tsx
                  disabled={profileBusy() || (!profile()?.hasOverride && profile()?.supportsImage == null)}
```

- 验证：`npx tsc --noEmit` 通过；冒烟见任务 13。

---

## 任务 12：对话页按 `supportsImage === false` 拦截图片入口

- 文件：`web/src/pages/Chat.tsx`
  - 导入新增：`import { hasImageEntry, partitionImageFiles } from '../lib/attachmentSupport';`
  - 能力判定（放在 `:952-955` 附近，与 `effortOptions` 同区）：

```ts
  /** 当前会话模型是否接受图片：仅明确登记为 false 才拦截；未知保持乐观放行（与后端 SupportsVision 一致）。 */
  const supportsImage = () => (generation()?.supportsImage ?? bootstrap()?.supportsImage) !== false;
```

  - `addFiles`（`:2230-2244`）改为：

```ts
  async function addFiles(files: File[], anchor?: ComposerAnchor) {
    // 未归属会话没有工作区根，附件无处落盘：拖放 / 粘贴 / ＋菜单都从这里拦住
    if (unassigned()) {
      showToast(t('chat.unassignedReadonly'), 'info');
      return;
    }
    if (readonlyWikiSession()) {
      showToast(t('wiki.publicNoAttach'), 'info');
      return;
    }
    let accepted = files;
    if (!supportsImage()) {
      const { images, others } = partitionImageFiles(files, bootstrap()?.attachments);
      if (images.length > 0) {
        showToast(t('chat.imageUnsupported'), 'info');
        accepted = others;
      }
      if (accepted.length === 0) return;
    }
    let next = anchor;
    await chat.addFiles(accepted, (item) => {
      next = onPendingAdded(item, next);
    });
  }
```

  - `attachWorkspaceEntries`（`:2260-2271`）开头加：

```ts
    if (!supportsImage() && hasImageEntry(bootstrap()?.attachments, entries)) {
      showToast(t('chat.imageUnsupported'), 'info');
      entries = entries.filter((entry) => !hasImageEntry(bootstrap()?.attachments, [entry]));
      if (entries.length === 0) return;
    }
```

  - 「+」菜单截图项（`:3405-3424`）：`disabled={!captureSupported}` → `disabled={!captureSupported || !supportsImage()}`；`title` 在 `!supportsImage()` 时为 `t('chat.imageUnsupported')`；`onClick` 内先判 `if (!supportsImage()) { setPlusMenu(null); showToast(t('chat.imageUnsupported'), 'info'); return; }`。
  - `onComposerShortcut` `KeyC` 分支（`:1484-1490`）在 `event.preventDefault()` 之后加：

```ts
        if (!supportsImage()) {
          setPlusMenu(null);
          showToast(t('chat.imageUnsupported'), 'info');
          return;
        }
```

  - 文件 input、`onDrop`、`onPaste`、`ScreenshotOverlay onCapture` 均走 `addFiles`，无需另改；「图片和文件」`Ctrl+Shift+F` 保持可用（图片会被 `addFiles` 忽略，文本文件照传）。
- 验证：`npx tsc --noEmit` 通过；冒烟见任务 13。

---

## 任务 13：样式（`styles.css` 末尾追加本节，不动他人已有块）

在 `.menu-ctx` 规则块之后（约 `:4951`）追加：

```css
/* 模型菜单顶部固定搜索框：不随列表滚动 */
.menu-search {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  margin: 2px 2px 6px;
  padding: 0 6px 0 8px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  color: var(--text-faint);
}

.menu-search:focus-within {
  border-color: var(--border-strong);
  background: var(--surface);
  color: var(--text-dim);
}

.menu-search input {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text);
  font-size: 12.5px;
}

.menu-search input::placeholder {
  color: var(--text-faint);
}

.menu-search input::-webkit-search-cancel-button {
  display: none;
}

.menu-search .icon-btn {
  flex: none;
  width: 22px;
  height: 22px;
}

/* 模型行：主选择 + 仅图标设置按钮（避免 button 嵌套） */
.menu-row {
  display: flex;
  align-items: center;
  gap: 2px;
  border-radius: var(--radius-sm);
}

.menu-row:hover,
.menu-row.active {
  background: var(--surface-2);
}

.menu-row-pick {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  text-align: left;
  font-size: 13.5px;
}

.menu-row-gear {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin-right: 2px;
  border-radius: var(--radius-sm);
  color: var(--text-faint);
  /* 平时隐藏，保留占位避免行高跳动；悬浮/选中/键盘聚焦才显示 */
  opacity: 0;
  pointer-events: none;
  transition: background 0.15s ease, color 0.15s ease, opacity 0.15s ease;
}

.menu-row:hover .menu-row-gear,
.menu-row.active .menu-row-gear,
.menu-row:focus-within .menu-row-gear,
.menu-row-gear:focus-visible {
  opacity: 1;
  pointer-events: auto;
}

.menu-row-gear:hover {
  background: var(--surface-3);
  color: var(--text);
}
```

在 `.model-list` 规则块（`:7547-7551`）处修改并追加：

```css
.model-toolbar {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 0 0 8px;
  background: var(--surface);
}

.model-search {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 6px 0 8px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  color: var(--text-faint);
}

.model-search:focus-within {
  border-color: var(--border-strong);
  background: var(--surface);
  color: var(--text-dim);
}

.model-search input {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text);
  font-size: 13px;
}

.model-search input::placeholder {
  color: var(--text-faint);
}

.model-search input::-webkit-search-cancel-button {
  display: none;
}

.model-search .icon-btn {
  flex: none;
  width: 22px;
  height: 22px;
}

.model-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  /* 搜索框固定在上方，列表限高内部滚动 */
  max-height: 260px;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-right: 2px;
}

.model-image-check {
  padding-top: 0;
}
```

- 验证：`npx vite build --outDir .verify-dist && rm -rf .verify-dist` 成功（不触碰 `../wwwroot`）。

---

## 任务 14：全量验证与收尾

1. `cd web && npm run test:unit`：全绿（3 个新文件 + 基线文件）。
2. `npx tsc --noEmit`：0 错误。
3. `npm run i18n:check`：通过。
4. `cd ../.. && dotnet test LubanAgent.Tests/LubanAgent.Tests.csproj --filter "FullyQualifiedName~I18nCatalogUnitTest"`：通过。
5. `cd LubanAgentWebHost/web && npx vite build --outDir .verify-dist && rm -rf .verify-dist`：成功。
6. 原型同步：`D:/WorkBench/Walle/luban/model-picker-search-mockup.html` 已含「图片输入」复选框、菜单齿轮默认隐藏（hover/active/focus 显示）、列表按钮与「刷新」图标（已完成）。
7. 手动冒烟（需启动宿主；若无法启动如实标注「未运行」）：见设计文档 §6 第 7 条。
8. 输出代码评审要点：逐项对设计文档核对；不提交、不推送（用户决定提交方式）。


---

## 追加任务 15：`/profile/model` 撑满可视高度（改动 8，R8 选 A）

- 文件：`web/src/pages/settings/ModelTab.tsx`
  - `SettingsPane` 外层包 `<div class="model-page"> … </div>`（`awaitingSelection()` 的 `profile-empty` 空态不包）。
  - 新增自定义模型块：`<div class="field-grid" style={{ 'margin-top': '16px' }}>` 改为 `<div class="field-grid model-add-block">`（`margin-top: 16px` 移入 CSS，贴底时由 `margin-top: auto` 覆盖）。
- 文件：`web/src/styles.css`（在 `.model-list` / `.model-image-check` 附近新增，不动他人已有块）：

```css
.model-add-block {
  margin-top: 16px;
}

/*
 * 模型页（.model-page）：撑满可视高度——搜索框固定在列表上方，模型列表吃掉剩余高度并内部滚动，
 * 「新增自定义模型」贴底。窄屏（<=760px）不套用，保持堆叠 + 列表 260px 限高。
 * 公式：.settings-body 改为纵向 flex → .model-page / .settings-pane / .settings-form 逐层拉伸；
 * 列表保底 140px，窗口过矮时整页仍由 .settings-body 滚动兜底。
 */
@media (min-width: 761px) {
  .settings-body:has(> .model-page) {
    display: flex;
    flex-direction: column;
  }

  .settings-body:has(> .model-page) > .settings-head {
    flex: 0 0 auto;
  }

  .model-page {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }

  .model-page > .settings-pane {
    flex: 1 1 auto;
    min-height: 0;
    grid-template-rows: minmax(0, 1fr);
    align-items: stretch;
  }

  .model-page .settings-list-col {
    min-height: 0;
  }

  /* 左栏供应商清单沿用自身限高，再夹一层不超过可视高度 */
  .model-page .settings-list {
    max-height: min(560px, 58vh, 100%);
  }

  .model-page .settings-form {
    display: flex;
    flex-direction: column;
    min-height: 0;
  }

  .model-page .settings-form > .settings-form-head,
  .model-page .settings-form > .field-hint,
  .model-page .settings-form > .model-toolbar,
  .model-page .settings-form > .settings-actions {
    flex: 0 0 auto;
  }

  .model-page .model-list {
    flex: 1 1 auto;
    min-height: 140px;
    max-height: none;
  }

  /* 无模型时空态块兜住剩余高度，新增自定义模型仍贴底 */
  .model-page .settings-form > .settings-list-empty {
    flex: 1 1 auto;
  }

  .model-page .model-add-block {
    flex: 0 0 auto;
    margin-top: auto;
    padding-top: 16px;
  }
}
```

- 原型同步：`model-picker-search-mockup.html` 第 ③ 舞台 `.pf-body` 改为定高纵向 flex 演示——列表吃满剩余高度，底部补「新增自定义模型」输入框 + 添加按钮（带添加/重复提示）。
- 验证：`npx tsc --noEmit` 0 错误；`npm run test:unit` 33/33；`dotnet build LubanAgentWebHost.csproj` 同步 `bin/Debug/net10.0/wwwroot`；手动冒烟见设计文档 §6 ⑨。
