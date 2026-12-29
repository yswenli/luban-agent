import { createMemo, createSignal, For, onMount, Show } from 'solid-js';

import { Icon } from '../../components/Icons';
import { listAgents } from '../../lib/agents';
import { ApiError } from '../../lib/api';
import {
  DRAFT_TEMPLATE,
  applyPlusTemplate,
  mergeDraft,
  validateDraft,
  type ScheduleDraftLike,
} from '../../lib/scheduleDraft';
import {
  buildTriggerPayload,
  describeCron,
  formatServerTime,
  utcOffsetLabel,
  type ScheduleTranslate,
} from '../../lib/scheduleTime';
import { parseSchedule, saveSchedule } from '../../lib/schedules';
import type { AgentSummary, ScheduleChatTurn, ScheduleDraft } from '../../lib/types';
import { LLM_WIKI_TYPE, bootstrap, showToast } from '../../stores/app';
import { t, type MessageKey } from '../../i18n';

/** 传入纯函数模块的翻译器：键由 `t` 校验，返回值走当前语言词表。 */
const tr: ScheduleTranslate = (key, params) => t(key as MessageKey, params);

interface DraftMessage {
  role: 'user' | 'assistant';
  text: string;
}

/** 草稿 → 配置卡字段：服务端省略 null 字段，这里统一补空串 / 默认值。 */
function toCard(draft: ScheduleDraft): ScheduleDraftLike {
  return {
    name: draft.name ?? '',
    agentId: draft.agentId ?? '',
    workspaceId: draft.workspaceId ?? '',
    prompt: draft.prompt ?? '',
    triggerType: draft.triggerType ?? '',
    cron: draft.cron ?? '',
    runAt: draft.runAt ?? '',
    newSessionEachRun: draft.newSessionEachRun !== false,
  };
}

/** 配置卡字段 → `/schedule/parse` 的 previous（同构，空串归一为 null）。 */
function toPrevious(card: ScheduleDraftLike): ScheduleDraft {
  const blank = (value: string | null | undefined) => ((value ?? '').trim() ? (value ?? '').trim() : null);
  return {
    name: (card.name ?? '').trim(),
    agentId: blank(card.agentId),
    workspaceId: blank(card.workspaceId),
    prompt: (card.prompt ?? '').trim(),
    triggerType: blank(card.triggerType),
    cron: blank(card.cron),
    runAt: blank(card.runAt),
    newSessionEachRun: card.newSessionEachRun !== false,
  };
}

/** 服务器本地当前时间（`yyyy-MM-ddTHH:mm`）：按 `/schedule/list` 的偏移推算，不用浏览器时区。 */
function serverNowInput(offsetMinutes: number): string {
  const shifted = new Date(Date.now() + offsetMinutes * 60_000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}T${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}`;
}

/**
 * 对话创建定时任务。
 *
 * 输入框预填模板；每轮把「本轮输入 + 上一轮配置卡 + 近 10 条历史」发给 `/schedule/parse`，
 * 服务端无状态单轮解析后回填配置卡；卡片可直接修改，最后「创建任务」走 `/schedule/save`。
 */
export function ScheduleDraftView(props: {
  narrow: boolean;
  /** 服务器时区偏移（分钟）；`0` 表示未取到。 */
  offset: number;
  onBack: () => void;
  /** 创建成功：带回落库后的任务标识，由外层刷新列表并选中。 */
  onCreated: (taskId: string) => void;
  /** 配置卡里点「在表单中编辑」：把当前草稿交给表单弹窗。 */
  onEditInForm: (draft: ScheduleDraft) => void;
}) {
  const [messages, setMessages] = createSignal<DraftMessage[]>([]);
  const [card, setCard] = createSignal<ScheduleDraftLike | null>(null);
  const [input, setInput] = createSignal(DRAFT_TEMPLATE);
  const [thinking, setThinking] = createSignal(false);
  const [creating, setCreating] = createSignal(false);
  const [warnings, setWarnings] = createSignal<string[]>([]);
  const [cardErrors, setCardErrors] = createSignal<string[]>([]);
  const [agents, setAgents] = createSignal<AgentSummary[]>([]);
  const [scrollEl, setScrollEl] = createSignal<HTMLDivElement>();

  let inputEl: HTMLTextAreaElement | undefined;
  /** 下一帧把光标放回「+」插入之后的位置。 */
  let pendingCaret: number | null = null;

  const workspaces = createMemo(() =>
    (bootstrap()?.workspaces ?? []).filter((item) => item.type !== LLM_WIKI_TYPE),
  );

  const tz = () =>
    props.offset !== 0
      ? t('schedule.tz.withOffset', { tz: utcOffsetLabel(props.offset) })
      : t('schedule.tz.serverOnly');

  const scrollToBottom = () => {
    queueMicrotask(() => {
      const el = scrollEl();
      if (el) el.scrollTop = el.scrollHeight;
    });
  };

  onMount(() => {
    void (async () => {
      try {
        const list = await listAgents();
        setAgents(list.filter((item) => item.isOwner));
      } catch {
        // 清单拉不到不阻断对话：配置卡里仍可手填，创建时服务端会再校验归属
      }
    })();
  });

  const patchCard = (patch: Partial<ScheduleDraftLike>): void => {
    setCard((current) => ({ ...(current ?? {}), ...patch }));
    setCardErrors([]);
  };

  const busy = () => thinking() || creating();

  /** 历史只带最近 10 条（服务端上限），每条截断到 2000 字。 */
  const history = (): ScheduleChatTurn[] =>
    messages()
      .slice(-10)
      .map((item) => ({ role: item.role, content: item.text.slice(0, 2000) }));

  const send = async (): Promise<void> => {
    const text = input().trim();
    if (!text || busy()) return;
    // 历史先取再追加本轮：本轮原文由 `message` 单独传，重复放进 history 会算两次
    const turns = history();
    setMessages((list) => [...list, { role: 'user', text }]);
    setInput('');
    setThinking(true);
    scrollToBottom();
    try {
      const previousCard = card();
      const response = await parseSchedule({
        message: text,
        previous: previousCard ? toPrevious(previousCard) : null,
        history: turns,
      });
      const reply = (response.reply ?? '').trim();
      if (reply) setMessages((list) => [...list, { role: 'assistant', text: reply }]);
      // 服务端 `null` 字段会被省略：先按「非空才覆盖」合并原始响应，再补齐空字段
      const merged = mergeDraft(
        (previousCard ?? {}) as Record<string, unknown>,
        (response.draft ?? {}) as unknown as Record<string, unknown>,
      ) as ScheduleDraftLike;
      setCard(toCard(merged as ScheduleDraft));      setWarnings(response.warnings ?? []);
      scrollToBottom();
    } catch (cause) {
      // 504 超时 / 503 模型不可用：保留输入，让用户改一句再试
      setInput(text);
      const message =
        cause instanceof ApiError && (cause.code === 503 || cause.code === 504)
          ? cause.message
          : (cause as Error).message;
      showToast(message, 'error');
    } finally {
      setThinking(false);
    }
  };

  const insertPlus = (): void => {
    const el = inputEl;
    const current = input();
    const caret = el ? (el.selectionStart ?? current.length) : current.length;
    const next = applyPlusTemplate(current, caret);
    setInput(next.text);
    pendingCaret = next.caret;
    queueMicrotask(() => {
      if (!el || pendingCaret === null) return;
      el.focus();
      el.setSelectionRange(pendingCaret, pendingCaret);
      pendingCaret = null;
    });
  };

  const triggerText = (value: ScheduleDraftLike): string => {
    if (value.triggerType === 'Once') {
      return `${t('schedule.trigger.once')} ${formatServerTime(value.runAt) || '—'}`;
    }
    if (value.triggerType === 'Cron') return describeCron(value.cron);
    return t('schedule.trigger.unset');
  };

  const create = async (): Promise<void> => {
    const value = card();
    if (!value || creating()) return;
    const errors = validateDraft(value, agents(), workspaces());
    // 触发规则已通过格式校验时，再按服务器时间确认一次性执行时间确实在将来
    const triggerType = value.triggerType === 'Once' ? 'Once' : 'Cron';
    const trigger = buildTriggerPayload(
      triggerType,
      { cron: value.cron, runAt: value.runAt },
      serverNowInput(props.offset),
    );
    if (trigger.error && !errors.includes(trigger.error)) errors.push(trigger.error);
    const unique = Array.from(new Set(errors));
    if (unique.length > 0) {
      setCardErrors(unique);
      showToast(tr(unique[0]), 'error');
      return;
    }
    setCreating(true);
    try {
      const taskId = await saveSchedule({
        taskId: null,
        name: (value.name ?? '').trim(),
        agentId: (value.agentId ?? '').trim(),
        workspaceId: (value.workspaceId ?? '').trim(),
        triggerType,
        cron: trigger.payload?.cron ?? null,
        runAt: trigger.payload?.runAt ?? null,
        prompt: (value.prompt ?? '').trim(),
        enabled: true,
        newSessionEachRun: value.newSessionEachRun !== false,
        timeoutMinutes: null,
      });
      showToast(t('schedule.msg.created'), 'success');
      props.onCreated(taskId);
    } catch (cause) {
      showToast((cause as Error).message, 'error');
    } finally {
      setCreating(false);
    }
  };

  const editInForm = (): void => {
    const value = card();
    if (!value) return;
    props.onEditInForm(toPrevious(value));
  };

  return (
    <div class="schedules-pane">
      <div class="schedules-draft-top">
        <Show when={props.narrow}>
          <button
            class="icon-btn"
            title={t('schedule.backToList')}
            aria-label={t('schedule.backToList')}
            onClick={props.onBack}
          >
            <Icon name="arrow-left" size={17} />
          </button>
        </Show>
        <span class="schedules-big-badge spark">
          <Icon name="sparkles" size={20} />
        </span>
        <div class="schedules-title">
          <div class="schedules-title-row">
            <span class="schedules-title-name">{t('schedule.draft.title')}</span>
          </div>
          <div class="schedules-meta">{t('schedule.draft.subtitle')}</div>
        </div>
        <Show when={!props.narrow}>
          <div class="schedules-actions">
            <button class="btn ghost sm" type="button" onClick={props.onBack}>
              <Icon name="arrow-left" size={13} />
              {t('schedule.backToList')}
            </button>
          </div>
        </Show>
      </div>

      <div
        class="home-scroll schedules-draft-scroll"
        ref={(el) => setScrollEl(el)}
      >
        <div class="schedules-draft-messages">
          <Show when={messages().length > 0}>
            <For each={messages()}>
              {(message) => (
                <div class="schedules-msg" classList={{ user: message.role === 'user' }}>
                  <span class="schedules-msg-who">
                    {message.role === 'user' ? t('schedule.draft.me') : t('schedule.draft.ai')}
                  </span>
                  <div class="schedules-bubble">{message.text}</div>
                </div>
              )}
            </For>
          </Show>

          <Show when={messages().length === 0 && !thinking()}>
            <div class="schedules-msg">
              <span class="schedules-msg-who">{t('schedule.draft.ai')}</span>
              <div class="schedules-bubble">{t('schedule.draft.intro')}</div>
            </div>
          </Show>

          <Show when={thinking()}>
            <div class="schedules-msg">
              <span class="schedules-msg-who">{t('schedule.draft.ai')}</span>
              <div class="schedules-bubble thinking" role="status">
                <span class="agents-spinner" aria-hidden="true" />
                {t('schedule.draft.thinking')}
              </div>
            </div>
          </Show>
        </div>

        <Show when={warnings().length > 0}>
          <div class="notice warn schedules-draft-warnings">
            <span class="notice-icon">
              <Icon name="alert" size={15} />
            </span>
            <div>
              <For each={warnings()}>{(warning) => <div>{warning}</div>}</For>
            </div>
          </div>
        </Show>

        <Show when={card()}>
          {(value) => (
            <div class="schedules-draft-card">
              <div class="schedules-draft-card-head">
                <Icon name="sparkles" size={15} />
                <span class="section-label">{t('schedule.draft.cardTitle')}</span>
                <span class="schedules-tag">{t('schedule.draft.cardTag')}</span>
              </div>

              <div class="schedules-field-row">
                <div class="field">
                  <label class="field-label" for="schedule-draft-name">
                    {t('schedule.field.name')}
                  </label>
                  <input
                    id="schedule-draft-name"
                    class="text-input"
                    value={value().name ?? ''}
                    maxlength={64}
                    disabled={busy()}
                    placeholder={t('schedule.field.namePlaceholder')}
                    onInput={(event) => patchCard({ name: event.currentTarget.value })}
                  />
                </div>
                <div class="field">
                  <label class="field-label" for="schedule-draft-agent">
                    {t('schedule.field.agent')}
                  </label>
                  <select
                    id="schedule-draft-agent"
                    class="schedules-select"
                    value={value().agentId ?? ''}
                    disabled={busy()}
                    onChange={(event) => patchCard({ agentId: event.currentTarget.value })}
                  >
                    <option value="">{t('schedule.field.agentPlaceholder')}</option>
                    <For each={agents()}>
                      {(agent) => <option value={agent.agentId}>{agent.name}</option>}
                    </For>
                  </select>
                </div>
              </div>

              <div class="schedules-field-row">
                <div class="field">
                  <label class="field-label" for="schedule-draft-workspace">
                    {t('schedule.field.workspace')}
                  </label>
                  <select
                    id="schedule-draft-workspace"
                    class="schedules-select"
                    value={value().workspaceId ?? ''}
                    disabled={busy()}
                    onChange={(event) => patchCard({ workspaceId: event.currentTarget.value })}
                  >
                    <option value="">{t('schedule.field.workspacePlaceholder')}</option>
                    <For each={workspaces()}>
                      {(workspace) => <option value={workspace.workspaceId}>{workspace.name}</option>}
                    </For>
                  </select>
                </div>
                <div class="field">
                  <span class="field-label">{t('schedule.field.trigger')}</span>
                  <div class="schedules-trigger-summary">
                    <Show when={value().triggerType === 'Once'}>
                      <span class="schedules-pill once">{t('schedule.trigger.once')}</span>
                    </Show>
                    <Show when={value().triggerType === 'Cron' && value().cron}>
                      <code>{value().cron}</code>
                    </Show>
                    <b>{triggerText(value())}</b>
                    <button
                      class="schedules-run-link"
                      type="button"
                      disabled={busy()}
                      onClick={editInForm}
                    >
                      {t('schedule.draft.editInForm')}
                    </button>
                  </div>
                </div>
              </div>

              <div class="field">
                <label class="field-label" for="schedule-draft-prompt">
                  {t('schedule.field.prompt')}
                </label>
                <textarea
                  id="schedule-draft-prompt"
                  class="text-area"
                  rows={2}
                  value={value().prompt ?? ''}
                  disabled={busy()}
                  placeholder={t('schedule.field.promptPlaceholder')}
                  onInput={(event) => patchCard({ prompt: event.currentTarget.value })}
                />
              </div>

              <label class="schedules-check-row">
                <input
                  type="checkbox"
                  checked={value().newSessionEachRun !== false}
                  disabled={busy()}
                  onChange={(event) => patchCard({ newSessionEachRun: event.currentTarget.checked })}
                />
                {t('schedule.field.newSessionEachRun')}
                <span class="field-hint">{t('schedule.field.newSessionEachRunHint')}</span>
              </label>

              <Show when={cardErrors().length > 0}>
                <div class="notice error" role="alert">
                  <span class="notice-icon">
                    <Icon name="alert" size={15} />
                  </span>
                  <div>
                    <For each={cardErrors()}>{(code) => <div>{tr(code)}</div>}</For>
                  </div>
                </div>
              </Show>

              <div class="schedules-draft-foot">
                <span class="field-hint">{t('schedule.draft.footHint')}</span>
                <div class="spacer" />
                <button
                  class="btn primary"
                  type="button"
                  disabled={busy()}
                  onClick={() => void create()}
                >
                  <Show when={creating()} fallback={<Icon name="plus" size={15} />}>
                    <span class="agents-spinner" aria-hidden="true" />
                  </Show>
                  {creating() ? t('common.creating') : t('schedule.action.create')}
                </button>
              </div>
            </div>
          )}
        </Show>
      </div>

      <div class="schedules-composer">
        <div class="composer">
          <textarea
            ref={inputEl}
            class="schedules-draft-input"
            rows={3}
            value={input()}
            disabled={busy()}
            placeholder={t('schedule.draft.placeholder')}
            aria-label={t('schedule.draft.inputLabel')}
            onInput={(event) => setInput(event.currentTarget.value)}
            onKeyDown={(event) => {
              // 中文输入法组词期间的回车只用于选词，不能当发送提交
              if (event.isComposing || event.keyCode === 229) return;
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                void send();
              }
            }}
          />
          <div class="composer-bar">
            <button
              class="schedules-plus"
              type="button"
              title={t('schedule.draft.plus')}
              aria-label={t('schedule.draft.plus')}
              disabled={busy()}
              onClick={insertPlus}
            >
              +
            </button>
            <div class="spacer" />
            <button
              class="send-btn"
              type="button"
              title={t('schedule.draft.send')}
              aria-label={t('schedule.draft.send')}
              disabled={busy() || !input().trim()}
              onClick={() => void send()}
            >
              <Icon name="arrow-up" size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
