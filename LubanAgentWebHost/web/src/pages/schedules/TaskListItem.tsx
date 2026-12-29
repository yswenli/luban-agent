import { createSignal, Show } from 'solid-js';

import { Icon } from '../../components/Icons';
import { triggerSummary, type ScheduleTranslate } from '../../lib/scheduleTime';
import type { ScheduleTaskSummary } from '../../lib/types';
import { t, type MessageKey } from '../../i18n';

/** 传入纯函数模块的翻译器：键由 `t` 校验，返回值走当前语言词表。 */
const tr: ScheduleTranslate = (key, params) => t(key as MessageKey, params);

/** 副标题状态点：已完成 / 停用优先，其次上次失败 / 运行中，否则正常。 */
function dotTone(task: ScheduleTaskSummary): 'ok' | 'fail' | 'run' | 'off' {
  if (task.completed) return 'ok';
  if (!task.enabled) return 'off';
  if (task.lastRunStatus === 'Failed') return 'fail';
  if (task.lastRunStatus === 'Running') return 'run';
  return 'ok';
}

/**
 * 任务列表一行：闹钟徽标 + 名称 + 副标题（触发摘要 · 智能体），
 * 右侧为「已完成」chip 或启停开关（调用方负责请求与刷新），尾部常显删除图标。
 *
 * 点开关 / 删除不触发整行选中：`stopPropagation` 拦住冒泡。
 */
export function TaskListItem(props: {
  task: ScheduleTaskSummary;
  selected: boolean;
  onSelect: () => void;
  /** 启停请求：由页面壳调用接口、刷新列表并提示；完成后本行解除禁用。 */
  onToggle: (task: ScheduleTaskSummary) => Promise<void>;
  onDelete: (task: ScheduleTaskSummary) => void;
}) {
  const [busy, setBusy] = createSignal(false);

  const toggle = async (event: MouseEvent) => {
    event.stopPropagation();
    if (busy() || props.task.completed) return;
    setBusy(true);
    try {
      await props.onToggle(props.task);
    } finally {
      setBusy(false);
    }
  };

  const remove = (event: MouseEvent) => {
    event.stopPropagation();
    props.onDelete(props.task);
  };

  const active = () => props.task.enabled && !props.task.completed;

  return (
    <div
      class="schedules-row"
      classList={{ selected: props.selected }}
      role="button"
      tabIndex={0}
      title={props.task.name}
      onClick={() => props.onSelect()}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          props.onSelect();
        }
      }}
    >
      <span class="schedules-row-badge" classList={{ off: !active() }}>
        <Icon name="alarm" size={15} />
      </span>
      <span class="schedules-row-main">
        <span class="schedules-row-name">{props.task.name}</span>
        <span class="schedules-row-sub">
          <span class="schedules-dot" classList={{ [dotTone(props.task)]: true }} />
          {triggerSummary(props.task, tr)} · {props.task.agentName?.trim() || '—'}
        </span>
      </span>
      <Show when={props.task.completed} fallback={
        <button
          class="schedules-switch"
          classList={{ on: props.task.enabled }}
          type="button"
          role="switch"
          aria-checked={props.task.enabled}
          aria-label={props.task.enabled ? t('schedule.toggle.disable') : t('schedule.toggle.enable')}
          title={props.task.enabled ? t('schedule.toggle.disable') : t('schedule.toggle.enable')}
          disabled={busy()}
          onClick={(event) => void toggle(event)}
        />
      }>
        <span class="schedules-done-chip">{t('schedule.status.completed')}</span>
      </Show>
      <button
        class="icon-btn schedules-row-del"
        type="button"
        title={t('schedule.row.deleteTitle')}
        aria-label={t('schedule.row.deleteTitle')}
        onClick={remove}
      >
        <Icon name="trash" size={15} />
      </button>
    </div>
  );
}
