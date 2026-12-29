import { createEffect, createSignal, For, onCleanup, Show } from 'solid-js';

import { formatDuration, formatTokenCompact } from '../../lib/format';
import { openSession } from '../../lib/router';
import { listScheduleRuns } from '../../lib/schedules';
import {
  formatServerTime,
  statusLabel,
  triggerKindLabel,
  type ScheduleTranslate,
} from '../../lib/scheduleTime';
import type { ScheduleRunItem } from '../../lib/types';
import { t, type MessageKey } from '../../i18n';

/** 传入纯函数模块的翻译器：键由 `t` 校验，返回值走当前语言词表。 */
const tr: ScheduleTranslate = (key, params) => t(key as MessageKey, params);

/** 有进行中的执行记录时每 3 秒拉一次时间线，全部进入终态即停。 */
const POLL_INTERVAL_MS = 3000;

type RunTone = 'ok' | 'fail' | 'run' | 'skip';

function runTone(status: string): RunTone {
  if (status === 'Success') return 'ok';
  if (status === 'Failed') return 'fail';
  if (status === 'Running') return 'run';
  return 'skip';
}

/**
 * 任务执行情况：统计条 + 时间线。
 *
 * 时间线自己拉 `/schedule/runs`：`version`（任务保存 / 启停 / 详情刷新）与 `runToken`
 * （点了「立即执行」）变化都会重拉。仅当列表里存在 `Running` 项时才起 3 秒轮询，
 * 全部落终态后停表并回调 `onSettled`，让外层刷新任务状态与统计。
 */
export function RunHistory(props: {
  taskId: string;
  /** 任务侧变更计数：保存 / 启停后由外层递增，触发重拉。 */
  version: number;
  /** 「立即执行」计数：外层发起执行后递增，立刻把运行中的记录拉进时间线。 */
  runToken: number;
  /** 一次性任务是否已完成：决定空态文案。 */
  completed: boolean;
  /** 从「有进行中」落到全部终态时回调，外层刷新列表与详情。 */
  onSettled: () => void;
}) {
  const [runs, setRuns] = createSignal<ScheduleRunItem[]>([]);
  const [stats, setStats] = createSignal({ total: 0, success: 0, failed: 0, avgDurationMs: 0 });
  const [loaded, setLoaded] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);
  const [expanded, setExpanded] = createSignal<string | null>(null);

  /** 请求序号：慢请求回来时已有更新的一次，直接丢弃。 */
  let seq = 0;
  let timer: number | undefined;
  let hadRunning = false;
  let lastTaskId = '';

  const clearTimer = () => {
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timer = undefined;
    }
  };

  const load = async (id: string): Promise<void> => {
    const token = ++seq;
    try {
      const page = await listScheduleRuns(id);
      if (token !== seq || id !== props.taskId) return;
      const items = page.items ?? [];
      setRuns(items);
      setStats({
        total: page.total ?? 0,
        success: page.success ?? 0,
        failed: page.failed ?? 0,
        avgDurationMs: page.avgDurationMs ?? 0,
      });
      setError(null);
      setLoaded(true);

      const running = items.some((item) => item.status === 'Running');
      clearTimer();
      if (running) {
        timer = window.setTimeout(() => {
          timer = undefined;
          void load(id);
        }, POLL_INTERVAL_MS);
      } else if (hadRunning) {
        // 进行中的记录已全部进入终态：让外层刷新任务状态（一次性任务会变「已完成」）
        props.onSettled();
      }
      hadRunning = running;
    } catch (cause) {
      if (token !== seq || id !== props.taskId) return;
      clearTimer();
      hadRunning = false;
      setError((cause as Error).message);
      setLoaded(true);
    }
  };

  createEffect(() => {
    const id = props.taskId;
    void props.version;
    void props.runToken;
    // 任务切换：清掉上一个任务的时间线与展开态，避免旧记录闪现在新任务下
    if (id !== lastTaskId) {
      lastTaskId = id;
      clearTimer();
      hadRunning = false;
      setRuns([]);
      setExpanded(null);
      setLoaded(false);
      setError(null);
    }
    if (id) void load(id);
  });

  onCleanup(clearTimer);

  const avgText = () => {
    if (stats().total <= 0) return '—';
    return formatDuration(stats().avgDurationMs) || '—';
  };

  return (
    <div class="schedules-runs">
      <div class="schedules-runs-head">
        <h3>{t('schedule.runs.title')}</h3>
        <div class="schedules-run-stats">
          <span class="schedules-stat">{t('schedule.runs.total', { count: stats().total })}</span>
          <span class="schedules-stat">{t('schedule.runs.success', { count: stats().success })}</span>
          <span class="schedules-stat">{t('schedule.runs.failed', { count: stats().failed })}</span>
          <span class="schedules-stat">{t('schedule.runs.avg', { duration: avgText() })}</span>
        </div>
      </div>

      <Show when={!error()} fallback={<div class="schedules-runs-empty">{error()}</div>}>
        <Show
          when={loaded()}
          fallback={<div class="schedules-runs-empty">{t('common.loading')}</div>}
        >
          <Show
            when={runs().length > 0}
            fallback={
              <div class="schedules-runs-empty">
                {props.completed
                  ? t('schedule.runs.emptyCompleted')
                  : t('schedule.runs.empty')}
              </div>
            }
          >
            <div class="schedules-timeline">
              <For each={runs()}>
                {(run) => {
                  const tone = runTone(run.status);
                  const isOpen = () => expanded() === run.runId;
                  const flip = () => setExpanded(isOpen() ? null : run.runId);
                  return (
                    <div
                      class="schedules-tl-item"
                      classList={{
                        ok: tone === 'ok',
                        fail: tone === 'fail',
                        run: tone === 'run',
                        open: isOpen(),
                      }}
                    >
                      <div
                        class="schedules-tl-card"
                        role="button"
                        tabIndex={0}
                        aria-expanded={isOpen()}
                        onClick={flip}
                        onKeyDown={(event) => {
                          if (event.target !== event.currentTarget) return;
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            flip();
                          }
                        }}
                      >
                        <div class="schedules-tl-line">
                          <span class="schedules-pill" classList={{ [tone]: true }}>
                            {statusLabel(run.status, tr)}
                          </span>
                          <Show when={run.triggerKind === 'Manual'}>
                            <span class="schedules-tl-kind">{triggerKindLabel(run.triggerKind, tr)}</span>
                          </Show>
                          <Show
                            when={run.status === 'Running'}
                            fallback={<b>{formatDuration(run.durationMs) || '—'}</b>}
                          >
                            <span class="schedules-tl-spinner" aria-hidden="true" />
                            <b>{t('schedule.status.running')}</b>
                          </Show>
                          <Show when={run.status !== 'Running'} fallback={<span>—</span>}>
                            <span>{formatTokenCompact(run.totalTokens ?? 0)} tok</span>
                          </Show>
                          <span class="schedules-tl-at">{formatServerTime(run.startedAt)}</span>
                        </div>
                        <div class="schedules-tl-detail">
                          <Show when={run.error || run.summary}>
                            <div>{run.error || run.summary}</div>
                          </Show>
                          <Show when={run.sessionId}>
                            {(sessionId) => (
                              <div>
                                {t('schedule.runs.sessionLabel')} <code>{sessionId()}</code> ·{' '}
                                <button
                                  class="schedules-run-link"
                                  type="button"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    openSession(sessionId());
                                  }}
                                >
                                  {t('schedule.runs.openSession')}
                                </button>
                              </div>
                            )}
                          </Show>
                        </div>
                      </div>
                    </div>
                  );
                }}
              </For>
            </div>
          </Show>
        </Show>
      </Show>
    </div>
  );
}
