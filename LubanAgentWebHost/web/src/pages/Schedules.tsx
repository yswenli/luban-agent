import { createEffect, createMemo, createSignal, For, onMount, Show } from 'solid-js';

import { ConfirmActionDialog } from '../components/Dialog';
import { Icon } from '../components/Icons';
import { ProjectSidebar } from '../components/ProjectSidebar';
import { SideResizer } from '../components/SideResizer';
import { openNewSchedule, openScheduleChat, openSchedules, useRoute } from '../lib/router';
import {
  schedulePanelCollapsed,
  schedulePanelTarget,
  schedulePanelWidth,
  syncSchedulePanelWidth,
  toggleSchedulePanelCollapsed,
} from '../lib/schedulePanel';
import { deleteSchedule, listSchedules, toggleSchedule } from '../lib/schedules';
import { sidebarCollapsed, useNarrowViewport } from '../lib/sidebar';
import type { ScheduleDraft, ScheduleTaskSummary } from '../lib/types';
import { showToast } from '../stores/app';
import { t } from '../i18n';
import { ScheduleDraftView } from './schedules/ScheduleDraftView';
import { TaskDetail } from './schedules/TaskDetail';
import { TaskEditor } from './schedules/TaskEditor';
import { TaskListItem } from './schedules/TaskListItem';

/**
 * 定时任务页：项目栏 + 任务列表栏 + 详情 / 对话创建（三栏）。
 *
 * 骨架与智能体页同构：两条接缝复用 `SideResizer`（项目栏接缝用默认目标，任务栏接缝传 `schedulePanelTarget`），
 * 任务栏宽度与收起态走 `lib/schedulePanel.ts`。列表独立取数（不进首页 store）。
 */
export function SchedulesPage() {
  const route = useRoute();
  const narrow = useNarrowViewport();

  const [items, setItems] = createSignal<ScheduleTaskSummary[]>([]);
  const [offset, setOffset] = createSignal(0);
  const [loading, setLoading] = createSignal(true);
  const [loadError, setLoadError] = createSignal<string | null>(null);
  const [query, setQuery] = createSignal('');
  /** 详情 / 时间线的刷新计数：保存、启停、执行收尾后递增。 */
  const [version, setVersion] = createSignal(0);
  /** 编辑已有任务的标识；新建弹窗走路由 `#/schedules/new`。 */
  const [editingId, setEditingId] = createSignal<string | null>(null);
  /** 对话创建「在表单中编辑」带来的草稿。 */
  const [formDraft, setFormDraft] = createSignal<ScheduleDraft | null>(null);
  const [pendingDelete, setPendingDelete] = createSignal<ScheduleTaskSummary | null>(null);

  const collapsed = () => schedulePanelCollapsed() && !narrow();

  // 项目栏宽度 / 收起态变化后重算任务栏可用上限：三栏下不能让列表把详情压到不可读
  createEffect(() => syncSchedulePanelWidth());

  const routeSchedules = () => {
    const current = route();
    return current.name === 'schedules' ? current : null;
  };
  const selectedId = () => routeSchedules()?.taskId ?? null;
  const creating = () => routeSchedules()?.creating;
  const hasPane = () => !!selectedId() || creating() === 'form' || creating() === 'chat';

  /** 列表请求序号：只让最新一次响应落到列表，慢请求不覆盖新数据。 */
  let reloadSeq = 0;

  const reload = async (silent = false): Promise<void> => {
    const seq = ++reloadSeq;
    if (!silent) setLoading(true);
    try {
      const response = await listSchedules();
      if (seq !== reloadSeq) return;
      setItems(response.items ?? []);
      setOffset(response.serverUtcOffsetMinutes ?? 0);
      setLoadError(null);
    } catch (cause) {
      if (seq !== reloadSeq) return;
      setLoadError((cause as Error).message);
      if (silent) showToast((cause as Error).message, 'error');
    } finally {
      if (seq === reloadSeq) setLoading(false);
    }
  };

  onMount(() => {
    void reload();
  });

  const filtered = createMemo(() => {
    const keyword = query().trim().toLowerCase();
    if (!keyword) return items();
    return items().filter((task) =>
      // 列表摘要不含执行指令（`/schedule/list` 不返回 prompt），按名称 / 智能体名 / 触发摘要 / 工作目录过滤
      [task.name, task.agentName, task.workspaceName, task.cron, task.runAt].some((text) =>
        (text ?? '').toLowerCase().includes(keyword),
      ),
    );
  });

  // 宽屏下 #/schedules 默认落到第一个任务；窄屏保持列表，避免一进页面就跳详情
  createEffect(() => {
    const current = routeSchedules();
    if (!current || current.creating || current.taskId) return;
    if (narrow() || loading() || loadError()) return;
    const first = filtered()[0];
    if (first) {
      openSchedules(first.taskId);
    }
  });

  const bump = (): void => {
    setVersion((value) => value + 1);
  };

  const toggle = async (task: ScheduleTaskSummary): Promise<void> => {
    try {
      const next = !task.enabled;
      const summary = await toggleSchedule(task.taskId, next);
      await reload(true);
      bump();
      showToast(
        next
          ? t('schedule.msg.enabled', { name: summary?.name ?? task.name })
          : t('schedule.msg.disabled', { name: summary?.name ?? task.name }),
        'success',
      );
    } catch (cause) {
      showToast((cause as Error).message, 'error');
    }
  };

  const remove = async (task: ScheduleTaskSummary): Promise<void> => {
    try {
      await deleteSchedule(task.taskId);
      await reload(true);
      if (selectedId() === task.taskId) openSchedules();
      showToast(t('schedule.msg.deleted'), 'success');
    } catch (cause) {
      showToast((cause as Error).message, 'error');
    }
  };

  const editorOpen = () => creating() === 'form' || editingId() !== null || formDraft() !== null;

  const closeEditor = (): void => {
    const wasFormRoute = creating() === 'form';
    setEditingId(null);
    setFormDraft(null);
    if (wasFormRoute) openSchedules(selectedId() ?? undefined);
  };

  const onSaved = (taskId: string): void => {
    setEditingId(null);
    setFormDraft(null);
    void reload(true);
    bump();
    openSchedules(taskId);
  };

  const leftRail = (
    <div class="agents-rail">
      <For each={filtered()}>
        {(task) => (
          <button
            class="agents-rail-item"
            classList={{ selected: task.taskId === selectedId() }}
            title={task.name}
            aria-label={task.name}
            onClick={() => openSchedules(task.taskId)}
          >
            <span class="schedules-row-badge" classList={{ off: !task.enabled || task.completed }}>
              <Icon name="alarm" size={15} />
            </span>
          </button>
        )}
      </For>
    </div>
  );

  return (
    <div class="home-body schedules-page">
      {/* 左栏保持项目树：定时任务管理不接管项目栏，任务列表放在右侧区域 */}
      <ProjectSidebar searchFocus />
      <Show when={!narrow() && !sidebarCollapsed()}>
        <SideResizer label={t('sessionList.resizeLabel')} />
      </Show>

      <Show when={!narrow() || !hasPane()}>
        <aside
          class="home-side schedules-side"
          classList={{ collapsed: collapsed() }}
          style={narrow() || collapsed() ? undefined : { 'flex-basis': `${schedulePanelWidth()}px` }}
        >
          <div class="side-head">
            <Show when={!narrow()}>
              <button
                class="icon-btn side-toggle"
                title={collapsed() ? t('sidebar.expand') : t('sidebar.collapse')}
                aria-label={collapsed() ? t('sidebar.expand') : t('sidebar.collapse')}
                aria-expanded={!collapsed()}
                onClick={() => toggleSchedulePanelCollapsed()}
              >
                <Icon name="panel-left" size={17} />
              </button>
            </Show>
            <Show when={!collapsed()}>
              <span class="section-label">{t('schedule.title')}</span>
            </Show>
            <Show when={collapsed()}>
              <div class="side-actions">
                <button
                  class="icon-btn"
                  title={t('schedule.new')}
                  aria-label={t('schedule.new')}
                  onClick={() => openNewSchedule()}
                >
                  <Icon name="plus" size={17} />
                </button>
              </div>
            </Show>
          </div>

          <Show when={!collapsed()}>
            <div class="schedules-new-row">
              <button class="btn primary schedules-new" onClick={() => openNewSchedule()}>
                <Icon name="plus" size={16} />
                {t('schedule.new')}
              </button>
              <button
                class="btn schedules-draft-open"
                title={t('schedule.draft.new')}
                onClick={() => openScheduleChat()}
              >
                <Icon name="sparkles" size={15} />
                {t('schedule.draft.new')}
              </button>
            </div>
            <div class="side-search">
              <input
                type="search"
                placeholder={t('schedule.searchPlaceholder')}
                aria-label={t('schedule.searchPlaceholder')}
                value={query()}
                onInput={(event) => setQuery(event.currentTarget.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    setQuery('');
                    event.currentTarget.blur();
                  }
                }}
              />
              <Show when={query()}>
                <button class="icon-btn" title={t('sidebar.clearSearch')} onClick={() => setQuery('')}>
                  <Icon name="close" size={13} />
                </button>
              </Show>
            </div>
          </Show>

          <Show when={collapsed()}>{leftRail}</Show>

          <Show when={!collapsed()}>
            <div class="schedules-tree">
              <Show when={!loading()} fallback={<span class="side-hint faint">{t('common.loading')}</span>}>
                <Show when={!loadError()} fallback={<span class="side-hint faint">{loadError()}</span>}>
                  <For each={filtered()}>
                    {(task) => (
                      <TaskListItem
                        task={task}
                        selected={task.taskId === selectedId()}
                        onSelect={() => {
                          if (task.taskId !== selectedId()) openSchedules(task.taskId);
                        }}
                        onToggle={toggle}
                        onDelete={(target) => setPendingDelete(target)}
                      />
                    )}
                  </For>
                  <Show when={filtered().length === 0}>
                    <span class="side-hint faint">
                      {query().trim() ? t('schedule.noMatch') : t('schedule.emptySide')}
                    </span>
                  </Show>
                </Show>
              </Show>
            </div>
          </Show>
        </aside>
      </Show>

      <Show when={!narrow() && !collapsed()}>
        <SideResizer label={t('schedule.resizeLabel')} target={schedulePanelTarget} />
      </Show>

      <Show when={!narrow() || hasPane()}>
        <div class="home-main schedules-main">
          <Show
            when={creating() === 'chat'}
            fallback={
              <Show
                when={selectedId()}
                keyed
                fallback={
                  <div class="empty schedules-empty">
                    <Show
                      when={!loading() && !loadError()}
                      fallback={
                        <>
                          <Show when={loading()} fallback={<Icon name="alert" size={28} />}>
                            <span class="agents-spinner lg" aria-hidden="true" />
                          </Show>
                          <h2>{loading() ? t('common.loading') : t('schedule.loadFailed')}</h2>
                          <Show when={loadError()}>
                            <p>{loadError()}</p>
                            <button class="btn" onClick={() => void reload()}>
                              {t('common.retry')}
                            </button>
                          </Show>
                        </>
                      }
                    >
                      <span class="schedules-empty-badge">
                        <Icon name="alarm" size={26} />
                      </span>
                      <h2>{items().length > 0 ? t('schedule.noMatchTitle') : t('schedule.emptyTitle')}</h2>
                      <p>{t('schedule.emptyHint')}</p>
                      <div class="schedules-empty-actions">
                        <button class="btn primary" onClick={() => openNewSchedule()}>
                          <Icon name="plus" size={15} />
                          {t('schedule.new')}
                        </button>
                        <button class="btn" onClick={() => openScheduleChat()}>
                          <Icon name="sparkles" size={15} />
                          {t('schedule.draft.new')}
                        </button>
                      </div>
                    </Show>
                  </div>
                }
              >
                {(taskId) => (
                  <TaskDetail
                    taskId={taskId}
                    version={version()}
                    narrow={narrow()}
                    offset={offset()}
                    onBack={() => openSchedules()}
                    onToggle={toggle}
                    onEdit={(task) => setEditingId(task.taskId)}
                    onRunSettled={() => {
                      void reload(true);
                      bump();
                    }}
                  />
                )}
              </Show>
            }
          >
            <ScheduleDraftView
              narrow={narrow()}
              offset={offset()}
              onBack={() => openSchedules()}
              onCreated={(taskId) => {
                void reload(true);
                bump();
                openSchedules(taskId);
              }}
              onEditInForm={(draft) => {
                setFormDraft(draft);
                setEditingId(null);
              }}
            />
          </Show>
        </div>
      </Show>

      <Show when={editorOpen()}>
        <TaskEditor
          taskId={creating() === 'form' ? null : editingId()}
          draft={creating() === 'form' ? null : formDraft()}
          offset={offset()}
          onClose={closeEditor}
          onSaved={onSaved}
        />
      </Show>

      <Show when={pendingDelete()}>
        {(task) => (
          <ConfirmActionDialog
            title={t('schedule.deleteTitle')}
            message={t('schedule.deleteMessage', { name: task().name })}
            onClose={() => setPendingDelete(null)}
            onConfirm={() => {
              const target = task();
              setPendingDelete(null);
              void remove(target);
            }}
          />
        )}
      </Show>
    </div>
  );
}
