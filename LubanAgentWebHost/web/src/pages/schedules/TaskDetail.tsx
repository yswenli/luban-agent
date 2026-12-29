import { createEffect, createSignal, Show } from 'solid-js';

import { Icon } from '../../components/Icons';
import { ApiError } from '../../lib/api';
import {
  describeCron,
  formatServerTime,
  sessionModeLabel,
  taskStatusLabel,
  utcOffsetLabel,
  type ScheduleTranslate,
} from '../../lib/scheduleTime';
import { getSchedule, runScheduleNow } from '../../lib/schedules';
import type { ScheduleTaskDetail } from '../../lib/types';
import { showToast } from '../../stores/app';
import { t, type MessageKey } from '../../i18n';
import { RunHistory } from './RunHistory';

/** 传入纯函数模块的翻译器：键由 `t` 校验，返回值走当前语言词表。 */
const tr: ScheduleTranslate = (key, params) => t(key as MessageKey, params);

/** 状态 pill 色调：已完成 / 停用优先，其次上次失败，否则启用中。 */
function pillTone(task: ScheduleTaskDetail): string {
  if (task.completed) return 'ok';
  if (!task.enabled) return 'off';
  if (task.lastRunStatus === 'Failed') return 'warn';
  return 'ok';
}

/**
 * 任务详情：头部（徽标 + 名称 + 状态 + meta + 操作）+ 三张配置卡 + 执行情况时间线。
 *
 * 详情独立拉 `/schedule/detail`；外层 `version` 变化（保存 / 启停 / 运行收尾）即重拉。
 * 改期或改指令由外层打开 `TaskEditor` 弹窗，这里只抛 `onEdit`。
 */
export function TaskDetail(props: {
  taskId: string;
  /** 任务侧变更计数：保存 / 启停 / 运行结束后递增，触发重拉详情。 */
  version: number;
  narrow: boolean;
  /** 服务器时区偏移（分钟）；`0` 表示未取到，文案不显示偏移。 */
  offset: number;
  onBack: () => void;
  /** 启停委托外层调接口、刷新列表并递增 `version`；本组件只负责禁点。 */
  onToggle: (task: ScheduleTaskDetail) => Promise<void>;
  onEdit: (task: ScheduleTaskDetail) => void;
  /** 时间线从「有进行中」落到全部终态时回调，外层刷新列表与详情。 */
  onRunSettled: () => void;
}) {
  const [detail, setDetail] = createSignal<ScheduleTaskDetail | null>(null);
  const [loading, setLoading] = createSignal(true);
  const [notFound, setNotFound] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);
  const [toggling, setToggling] = createSignal(false);
  const [running, setRunning] = createSignal(false);
  /** 「立即执行」计数：交给时间线，发起后立刻重拉以插入运行中的记录。 */
  const [runToken, setRunToken] = createSignal(0);

  /** 请求序号：快速切换任务时慢响应不覆盖新任务。 */
  let seq = 0;

  const load = async (id: string): Promise<void> => {
    const token = ++seq;
    try {
      const data = await getSchedule(id);
      if (token !== seq) return;
      setDetail(data);
      setNotFound(false);
      setError(null);
    } catch (cause) {
      if (token !== seq) return;
      if (cause instanceof ApiError && cause.code === 404) {
        setNotFound(true);
        setDetail(null);
        setError(null);
      } else {
        setError((cause as Error).message);
      }
    } finally {
      if (token === seq) setLoading(false);
    }
  };

  createEffect(() => {
    const id = props.taskId;
    void props.version;
    setLoading(true);
    void load(id);
  });

  const tz = () =>
    props.offset !== 0
      ? t('schedule.tz.withOffset', { tz: utcOffsetLabel(props.offset) })
      : t('schedule.tz.serverOnly');

  const nextText = (): string => {
    const task = detail();
    if (!task) return '';
    if (task.completed) return t('schedule.next.completed');
    if (!task.enabled) return t('schedule.next.paused');
    return t('schedule.next.at', { time: formatServerTime(task.nextRunAt) || '—' });
  };

  /** 执行策略一行：重叠策略 · 超时 · 工具确认 · 会话方式。 */
  const policyText = (task: ScheduleTaskDetail): string => {
    const parts: string[] = [];
    const overlap = (task.overlapPolicy ?? '').trim();
    parts.push(!overlap || overlap === 'skip' ? t('schedule.policy.skipOverlap') : overlap);
    parts.push(t('schedule.policy.timeout', { n: task.timeoutMinutes }));
    const tool = (task.toolPolicy ?? '').trim();
    parts.push(!tool || tool === 'BypassPermissions' ? t('schedule.policy.toolBypass') : tool);
    parts.push(sessionModeLabel(task.newSessionEachRun, tr));
    return parts.join(' · ');
  };

  const toggle = async () => {
    const task = detail();
    if (!task || toggling() || task.completed) return;
    setToggling(true);
    try {
      await props.onToggle(task);
    } finally {
      setToggling(false);
    }
  };

  const runNow = async () => {
    const task = detail();
    if (!task || running() || task.completed) return;
    setRunning(true);
    try {
      await runScheduleNow(task.taskId);
      setRunToken((value) => value + 1);
      showToast(t('schedule.msg.runStarted', { name: task.name }), 'success');
    } catch (cause) {
      showToast((cause as Error).message, 'error');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div class="schedules-pane">
      <Show when={props.narrow}>
        <div class="schedules-pane-top">
          <button
            class="icon-btn"
            title={t('schedule.backToList')}
            aria-label={t('schedule.backToList')}
            onClick={props.onBack}
          >
            <Icon name="arrow-left" size={17} />
          </button>
          <span class="agents-pane-top-title">{detail()?.name ?? t('schedule.title')}</span>
        </div>
      </Show>

      <Show
        when={detail()}
        fallback={
          <div class="empty schedules-pane-state">
            <Show
              when={loading()}
              fallback={
                <>
                  <Icon name="alert" size={28} />
                  <h2>{notFound() ? t('schedule.notFound') : t('schedule.loadFailed')}</h2>
                  <Show when={error()}>
                    <p>{error()}</p>
                  </Show>
                  <div class="schedules-empty-actions">
                    <button class="btn ghost" onClick={props.onBack}>
                      {t('schedule.backToList')}
                    </button>
                    <Show when={!notFound()}>
                      <button class="btn" onClick={() => void load(props.taskId)}>
                        {t('common.retry')}
                      </button>
                    </Show>
                  </div>
                </>
              }
            >
              <span class="agents-spinner lg" aria-hidden="true" />
              <p>{t('common.loading')}</p>
            </Show>
          </div>
        }
      >
        {(task) => (
          <>
            <div class="schedules-detail-top">
              <div class="schedules-head">
                <span
                  class="schedules-big-badge"
                  classList={{ off: !task().enabled || task().completed }}
                >
                  <Icon name="alarm" size={20} />
                </span>
                <div class="schedules-title">
                  <div class="schedules-title-row">
                    <span class="schedules-title-name" title={task().name}>
                      {task().name}
                    </span>
                    <span class="schedules-pill" classList={{ [pillTone(task())]: true }}>
                      {taskStatusLabel(task(), tr)}
                    </span>
                  </div>
                  <div class="schedules-meta">
                    <span>
                      {t('schedule.field.agent')}{' '}
                      <b>{task().agentName?.trim() || '—'}</b>
                    </span>
                    <span>·</span>
                    <span>
                      {t('schedule.field.workspace')}{' '}
                      <b>{task().workspaceName?.trim() || '—'}</b>
                    </span>
                    <span>·</span>
                    <span>{nextText()}</span>
                  </div>
                </div>
                <div class="schedules-actions">
                  <Show when={!task().completed}>
                    <button
                      class="btn primary sm"
                      type="button"
                      disabled={running()}
                      onClick={() => void runNow()}
                    >
                      <Icon name="play" size={13} />
                      {t('schedule.action.runNow')}
                    </button>
                  </Show>
                  <button class="btn sm" type="button" onClick={() => props.onEdit(task())}>
                    <Icon name="pencil" size={13} />
                    {t('schedule.action.edit')}
                  </button>
                  <Show when={!task().completed}>
                    <button
                      class="schedules-switch"
                      classList={{ on: task().enabled }}
                      type="button"
                      role="switch"
                      aria-checked={task().enabled}
                      aria-label={
                        task().enabled ? t('schedule.toggle.disable') : t('schedule.toggle.enable')
                      }
                      title={
                        task().enabled ? t('schedule.toggle.disable') : t('schedule.toggle.enable')
                      }
                      disabled={toggling()}
                      onClick={() => void toggle()}
                    />
                  </Show>
                </div>
              </div>

              <div class="schedules-cards">
                <div class="schedules-card">
                  <div class="schedules-card-head">
                    <Icon name="alarm" size={13} />
                    {t('schedule.card.trigger')}
                  </div>
                  <div class="schedules-card-body">
                    <Show
                      when={task().triggerType === 'Once'}
                      fallback={
                        <>
                          <div class="schedules-kv">
                            <b>{describeCron(task().cron)}</b>
                            <code>{task().cron}</code>
                          </div>
                          <div class="schedules-kv sub">
                            {tz()} · {t('schedule.trigger.cronHint')}
                          </div>
                        </>
                      }
                    >
                      <div class="schedules-kv">
                        <b>{formatServerTime(task().runAt) || '—'}</b>
                        <span class="schedules-pill once">{t('schedule.trigger.once')}</span>
                      </div>
                      <div class="schedules-kv sub">
                        {tz()} · {t('schedule.trigger.onceHint')}
                      </div>
                    </Show>
                  </div>
                </div>

                <div class="schedules-card">
                  <div class="schedules-card-head">
                    <Icon name="bolt" size={13} />
                    {t('schedule.card.policy')}
                  </div>
                  <div class="schedules-card-body">
                    <div class="schedules-kv">{policyText(task())}</div>
                  </div>
                </div>

                <div class="schedules-card wide">
                  <div class="schedules-card-head">
                    <Icon name="terminal" size={13} />
                    {t('schedule.card.prompt')}
                  </div>
                  <div class="schedules-card-body">
                    <div class="schedules-prompt mono">{task().prompt}</div>
                  </div>
                </div>
              </div>
            </div>

            <RunHistory
              taskId={props.taskId}
              version={props.version}
              runToken={runToken()}
              completed={task().completed}
              onSettled={props.onRunSettled}
            />
          </>
        )}
      </Show>
    </div>
  );
}
