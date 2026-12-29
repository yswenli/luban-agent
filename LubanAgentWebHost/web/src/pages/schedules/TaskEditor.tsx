import { createMemo, createSignal, For, onMount, Show } from 'solid-js';

import { Modal } from '../../components/Dialog';
import { Icon } from '../../components/Icons';
import { listAgents } from '../../lib/agents';
import { CRON_PRESETS, buildTriggerPayload, describeCron, toLocalInput, type ScheduleTranslate } from '../../lib/scheduleTime';
import { getSchedule, saveSchedule } from '../../lib/schedules';
import type { AgentSummary, ScheduleDraft, ScheduleTaskDetail } from '../../lib/types';
import { LLM_WIKI_TYPE, bootstrap, showToast } from '../../stores/app';
import { t, type MessageKey } from '../../i18n';

/** 传入纯函数模块的翻译器：键由 `t` 校验，返回值走当前语言词表。 */
const tr: ScheduleTranslate = (key, params) => t(key as MessageKey, params);

/**
 * 服务器本地当前时间（`yyyy-MM-ddTHH:mm`）。
 *
 * 服务端只下发时区偏移（分钟），用它把 UTC 时钟移到服务器本地时刻；
 * 不依赖浏览器时区，避免客户端与服务器时区不同导致「一次性时间必须在将来」误判。
 */
function serverNowInput(offsetMinutes: number): string {
  const shifted = new Date(Date.now() + offsetMinutes * 60_000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}T${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}`;
}

/** 本地触发类型：`cron` 对应 `Cron`，`once` 对应 `Once`。 */
type TriggerKind = 'cron' | 'once';

/**
 * 定时任务新建 / 编辑弹窗。
 *
 * 编辑时先拉 `/schedule/detail` 回填；触发规则一行三控件（类型 + 预设/Cron 或 日期 + 时间），
 * 无时区选择，只按服务器时区标注。提交前做与后端一致的本地校验（名称、指令、Cron 5 段、Once 在将来）。
 */
export function TaskEditor(props: {
  /** 编辑的任务标识；为空表示新建。 */
  taskId?: string | null;
  /** 对话创建「在表单中编辑」带过来的草稿值，仅新建时生效。 */
  draft?: ScheduleDraft | null;
  /** 服务器时区偏移（分钟）；`0` 表示未取到。 */
  offset: number;
  onClose: () => void;
  /** 保存成功：带回落库后的任务标识，由外层刷新列表并选中。 */
  onSaved: (taskId: string) => void;
}) {
  const [loading, setLoading] = createSignal(!!props.taskId);
  const [loadError, setLoadError] = createSignal<string | null>(null);
  /** 智能体清单拉取失败只提示、不阻断：编辑已有任务时原关联仍按 id 保留。 */
  const [agentsError, setAgentsError] = createSignal<string | null>(null);
  const [agents, setAgents] = createSignal<AgentSummary[]>([]);
  const [saving, setSaving] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);
  const [existing, setExisting] = createSignal<ScheduleTaskDetail | null>(null);

  const [name, setName] = createSignal('');
  const [agentId, setAgentId] = createSignal('');
  const [workspaceId, setWorkspaceId] = createSignal('');
  const [kind, setKind] = createSignal<TriggerKind>('cron');
  const [preset, setPreset] = createSignal('0');
  const [cron, setCron] = createSignal(CRON_PRESETS[0].cron);
  const [date, setDate] = createSignal('');
  const [time, setTime] = createSignal('09:00');
  const [prompt, setPrompt] = createSignal('');
  const [newSessionEachRun, setNewSessionEachRun] = createSignal(true);
  const [enabled, setEnabled] = createSignal(true);

  const workspaces = createMemo(() =>
    (bootstrap()?.workspaces ?? []).filter((item) => item.type !== LLM_WIKI_TYPE),
  );

  /** 编辑态回填：触发类型与预设按已有 cron 反查，未命中预设落到「自定义」。 */
  const fill = (detail: ScheduleTaskDetail): void => {
    setExisting(detail);
    setName(detail.name ?? '');
    setAgentId(detail.agentId ?? '');
    setWorkspaceId(detail.workspaceId ?? '');
    if (detail.triggerType === 'Once') {
      setKind('once');
      const at = toLocalInput(detail.runAt);
      setDate(at.slice(0, 10));
      setTime(at.slice(11, 16) || '09:00');
    } else {
      setKind('cron');
      const value = (detail.cron ?? '').trim();
      const index = CRON_PRESETS.findIndex((item) => item.cron === value.replace(/\s+/g, ' '));
      setPreset(index >= 0 ? String(index) : 'custom');
      setCron(value);
    }
    setPrompt(detail.prompt ?? '');
    setNewSessionEachRun(detail.newSessionEachRun);
    // 已完成的一次性任务若保持原地不动，服务端会强制停用；默认取消勾选，避免给出「保存后还能启用」的错觉
    setEnabled(!(detail.triggerType === 'Once' && detail.completed) && detail.enabled);
  };

  onMount(() => {
    void (async () => {
      try {
        const list = await listAgents();
        setAgents(list.filter((item) => item.isOwner));
        setAgentsError(null);
      } catch (cause) {
        setAgentsError((cause as Error).message);
      }
      const id = props.taskId;
      if (!id) {
        const draft = props.draft;
        if (draft) {
          setName(draft.name ?? '');
          setAgentId(draft.agentId ?? '');
          setWorkspaceId(draft.workspaceId ?? '');
          setPrompt(draft.prompt ?? '');
          if (draft.newSessionEachRun != null) setNewSessionEachRun(draft.newSessionEachRun);
          if (draft.triggerType === 'Once') {
            setKind('once');
            const at = toLocalInput(draft.runAt);
            setDate(at.slice(0, 10));
            setTime(at.slice(11, 16) || '09:00');
          } else if (draft.triggerType === 'Cron' && draft.cron) {
            setKind('cron');
            setCron(draft.cron);
            const index = CRON_PRESETS.findIndex((item) => item.cron === draft.cron?.trim().replace(/\s+/g, ' '));
            setPreset(index >= 0 ? String(index) : 'custom');
          }
        }
        setLoading(false);
        return;
      }
      try {
        fill(await getSchedule(id));
        setLoadError(null);
      } catch (cause) {
        setLoadError((cause as Error).message);
      } finally {
        setLoading(false);
      }
    })();
  });

  const onPresetChange = (value: string): void => {
    setPreset(value);
    if (value === 'custom') return;
    const presetItem = CRON_PRESETS[Number(value)];
    if (presetItem) setCron(presetItem.cron);
  };

  const submit = async (): Promise<void> => {
    if (saving() || loading()) return;
    setError(null);

    const title = name().trim();
    if (!title) {
      setError(t('schedule.err.nameRequired'));
      return;
    }
    if (title.length > 64) {
      setError(t('schedule.err.nameTooLong'));
      return;
    }
    if (!agentId()) {
      setError(t('schedule.err.agentRequired'));
      return;
    }
    if (!workspaceId()) {
      setError(t('schedule.err.workspaceRequired'));
      return;
    }
    const instruction = prompt().trim();
    if (!instruction) {
      setError(t('schedule.err.promptRequired'));
      return;
    }
    if (instruction.length > 8000) {
      setError(t('schedule.err.promptTooLong'));
      return;
    }

    const triggerType = kind() === 'once' ? 'Once' : 'Cron';
    const runAt = kind() === 'once' ? (date() ? `${date()}T${time() || '09:00'}` : '') : '';
    const trigger = buildTriggerPayload(
      triggerType,
      { cron: cron(), runAt },
      serverNowInput(props.offset),
    );
    if (trigger.error) {
      setError(tr(trigger.error));
      return;
    }

    setSaving(true);
    try {
      const taskId = await saveSchedule({
        taskId: props.taskId ?? existing()?.taskId ?? null,
        name: title,
        agentId: agentId(),
        workspaceId: workspaceId(),
        triggerType,
        cron: trigger.payload?.cron ?? null,
        runAt: trigger.payload?.runAt ?? null,
        prompt: instruction,
        enabled: enabled(),
        newSessionEachRun: newSessionEachRun(),
        // 编辑保持原超时；新建交给服务端默认值
        timeoutMinutes: existing()?.timeoutMinutes ?? null,
      });
      showToast(t('schedule.msg.saved'), 'success');
      props.onSaved(taskId);
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={props.taskId ? t('schedule.editor.editTitle') : t('schedule.editor.newTitle')}
      subtitle={t('schedule.editor.subtitle')}
      className="schedules-dialog"
      busy={saving()}
      onClose={() => {
        if (!saving()) props.onClose();
      }}
      footer={
        <>
          <button class="btn ghost" disabled={saving()} onClick={props.onClose}>
            {t('common.cancel')}
          </button>
          <button
            class="btn primary"
            disabled={saving() || loading() || !!loadError()}
            onClick={() => void submit()}
          >
            {saving()
              ? t('common.saving')
              : props.taskId
                ? t('schedule.action.save')
                : t('schedule.action.create')}
          </button>
        </>
      }
    >
      <Show
        when={!loading()}
        fallback={<div class="schedules-pane-state">{t('common.loading')}</div>}
      >
        <Show
          when={!loadError()}
          fallback={
            <div class="notice error" role="alert">
              <span class="notice-icon">
                <Icon name="alert" size={15} />
              </span>
              <div>{loadError()}</div>
            </div>
          }
        >
          <div class="form-stack">
            <Show when={agentsError()}>
              <div class="notice warn">
                <span class="notice-icon">
                  <Icon name="alert" size={15} />
                </span>
                <div>{t('schedule.editor.agentsLoadFailed', { error: agentsError() ?? '' })}</div>
              </div>
            </Show>
            <div class="field">
              <label class="field-label" for="schedule-form-name">
                {t('schedule.field.name')}
              </label>
              <input
                id="schedule-form-name"
                class="text-input"
                value={name()}
                maxlength={64}
                disabled={saving()}
                placeholder={t('schedule.field.namePlaceholder')}
                onInput={(event) => setName(event.currentTarget.value)}
              />
            </div>

            <div class="schedules-field-row">
              <div class="field">
                <label class="field-label" for="schedule-form-agent">
                  {t('schedule.field.agent')}
                </label>
                <select
                  id="schedule-form-agent"
                  class="schedules-select"
                  value={agentId()}
                  disabled={saving()}
                  onChange={(event) => setAgentId(event.currentTarget.value)}
                >
                  <option value="">{t('schedule.field.agentPlaceholder')}</option>
                  <For each={agents()}>
                    {(agent) => <option value={agent.agentId}>{agent.name}</option>}
                  </For>
                </select>
              </div>
              <div class="field">
                <label class="field-label" for="schedule-form-workspace">
                  {t('schedule.field.workspace')}
                </label>
                <select
                  id="schedule-form-workspace"
                  class="schedules-select"
                  value={workspaceId()}
                  disabled={saving()}
                  onChange={(event) => setWorkspaceId(event.currentTarget.value)}
                >
                  <option value="">{t('schedule.field.workspacePlaceholder')}</option>
                  <For each={workspaces()}>
                    {(workspace) => <option value={workspace.workspaceId}>{workspace.name}</option>}
                  </For>
                </select>
              </div>
            </div>

            <div class="field">
              <label class="field-label" for="schedule-form-type">
                {t('schedule.field.trigger')}
              </label>
              <div class="schedules-trigger-grid">
                <select
                  id="schedule-form-type"
                  class="schedules-select"
                  value={kind()}
                  disabled={saving()}
                  aria-label={t('schedule.field.triggerType')}
                  onChange={(event) => setKind(event.currentTarget.value as TriggerKind)}
                >
                  <option value="cron">{t('schedule.trigger.cronOption')}</option>
                  <option value="once">{t('schedule.trigger.onceOption')}</option>
                </select>
                <Show
                  when={kind() === 'cron'}
                  fallback={
                    <>
                      <input
                        class="text-input"
                        type="date"
                        value={date()}
                        disabled={saving()}
                        aria-label={t('schedule.field.runDate')}
                        onInput={(event) => setDate(event.currentTarget.value)}
                      />
                      <input
                        class="text-input"
                        type="time"
                        value={time()}
                        disabled={saving()}
                        aria-label={t('schedule.field.runTime')}
                        onInput={(event) => setTime(event.currentTarget.value)}
                      />
                    </>
                  }
                >
                  <select
                    class="schedules-select"
                    value={preset()}
                    disabled={saving()}
                    aria-label={t('schedule.field.preset')}
                    onChange={(event) => onPresetChange(event.currentTarget.value)}
                  >
                    <For each={CRON_PRESETS}>
                      {(item, index) => (
                        <option value={String(index())}>
                          {describeCron(item.cron)}（{item.cron}）
                        </option>
                      )}
                    </For>
                    <option value="custom">{t('schedule.field.presetCustom')}</option>
                  </select>
                  <input
                    class="text-input schedules-mono-input"
                    value={cron()}
                    disabled={saving()}
                    placeholder={t('schedule.field.cronPlaceholder')}
                    aria-label={t('schedule.field.cron')}
                    onInput={(event) => {
                      setCron(event.currentTarget.value);
                      setPreset('custom');
                    }}
                  />
                </Show>
              </div>
              <span class="field-hint">
                {kind() === 'cron'
                  ? t('schedule.editor.cronHint')
                  : t('schedule.editor.onceHint')}
              </span>
            </div>

            <div class="field">
              <label class="field-label" for="schedule-form-prompt">
                {t('schedule.field.prompt')}
              </label>
              <textarea
                id="schedule-form-prompt"
                class="text-area"
                rows={4}
                value={prompt()}
                disabled={saving()}
                placeholder={t('schedule.field.promptPlaceholder')}
                onInput={(event) => setPrompt(event.currentTarget.value)}
              />
            </div>

            <label class="schedules-check-row">
              <input
                type="checkbox"
                checked={newSessionEachRun()}
                disabled={saving()}
                onChange={(event) => setNewSessionEachRun(event.currentTarget.checked)}
              />
              {t('schedule.field.newSessionEachRun')}
              <span class="field-hint">{t('schedule.field.newSessionEachRunHint')}</span>
            </label>

            <label class="schedules-check-row">
              <input
                type="checkbox"
                checked={enabled()}
                disabled={saving()}
                onChange={(event) => setEnabled(event.currentTarget.checked)}
              />
              {t('schedule.field.enabledOnSave')}
            </label>

            <Show when={error()}>
              <div class="notice error" role="alert">
                <span class="notice-icon">
                  <Icon name="alert" size={15} />
                </span>
                <div>{error()}</div>
              </div>
            </Show>
          </div>
        </Show>
      </Show>
    </Modal>
  );
}
