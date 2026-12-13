import { createEffect, createSignal, For, onMount, Show } from 'solid-js';

import { Modal } from '../../components/Dialog';
import { Icon } from '../../components/Icons';
import { chatAgentDraft, finishAgentDraft, startAgentDraft } from '../../lib/agents';
import type { AgentDraftData } from '../../lib/types';
import { showToast } from '../../stores/app';
import { t } from '../../i18n';
import { AgentFields, emptyAgentFields, type AgentFieldValue } from './AgentFields';

interface DraftMessage {
  role: 'ai' | 'user';
  text: string;
}

/** 草稿数据与表单值同构，直接摊平；缺省字段按空处理。 */
function fieldsFromDraft(data: AgentDraftData): AgentFieldValue {
  return {
    name: data.name ?? '',
    groupName: data.groupName ?? '',
    description: data.description ?? '',
    definition: data.definition ?? '',
    provider: data.provider ?? null,
    modelName: data.modelName ?? null,
    defaultWorkspaceId: data.defaultWorkspaceId ?? null,
    skillKeys: data.skillKeys ?? [],
    mcpKeys: data.mcpKeys ?? [],
    connectorKeys: data.connectorKeys ?? [],
  };
}

/** 表单值 → 结束草稿时的最终字段（与 `AgentDraftData` 同构）。 */
function draftDataFromFields(value: AgentFieldValue): AgentDraftData {
  return {
    name: value.name,
    groupName: value.groupName,
    description: value.description,
    definition: value.definition,
    provider: value.provider,
    modelName: value.modelName,
    defaultWorkspaceId: value.defaultWorkspaceId,
    skillKeys: value.skillKeys,
    mcpKeys: value.mcpKeys,
    connectorKeys: value.connectorKeys,
  };
}

/** 卡片字段是否与最近一次服务端草稿一致；数组按元素顺序比较。 */
function sameFields(left: AgentFieldValue, right: AgentFieldValue): boolean {
  const sameKeys = (a: string[], b: string[]): boolean =>
    a.length === b.length && a.every((key, index) => key === b[index]);
  return left.name === right.name
    && left.groupName === right.groupName
    && left.description === right.description
    && left.definition === right.definition
    && left.provider === right.provider
    && left.modelName === right.modelName
    && left.defaultWorkspaceId === right.defaultWorkspaceId
    && sameKeys(left.skillKeys, right.skillKeys)
    && sameKeys(left.mcpKeys, right.mcpKeys)
    && sameKeys(left.connectorKeys, right.connectorKeys);
}

/**
 * 对话式新建 Agent。
 *
 * 草稿由服务端保存（`/agentDraft/*`），卡片上的本地修改不在服务端草稿里；
 * 保存时把卡片当前字段作为最终值一并提交，避免用户改动被静默丢弃。
 */
export function AgentDraftView(props: {
  narrow: boolean;
  groups: string[];
  onBack: () => void;
  onSaved: (agentId: string) => void;
}) {
  const [draftId, setDraftId] = createSignal('');
  const [messages, setMessages] = createSignal<DraftMessage[]>([]);
  const [draft, setDraft] = createSignal<AgentFieldValue>(emptyAgentFields());
  /** 最近一次服务端草稿：与卡片不一致说明有本地修改，下一轮回复会覆盖它们。 */
  const [serverDraft, setServerDraft] = createSignal<AgentFieldValue>(emptyAgentFields());
  const [pendingSend, setPendingSend] = createSignal<string | null>(null);
  const [warnings, setWarnings] = createSignal<string[]>([]);
  const [input, setInput] = createSignal('');
  const [starting, setStarting] = createSignal(true);
  const [waiting, setWaiting] = createSignal(false);
  const [saving, setSaving] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);
  const [showErrors, setShowErrors] = createSignal(false);
  let scrollEl: HTMLDivElement | undefined;

  const start = async () => {
    setStarting(true);
    setError(null);
    try {
      const result = await startAgentDraft();
      setDraftId(result.draftId);
      setMessages([{ role: 'ai', text: result.reply }]);
      const value = fieldsFromDraft(result.draft);
      setDraft(value);
      setServerDraft(value);
      setWarnings([]);
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setStarting(false);
    }
  };

  onMount(() => {
    void start();
  });

  // 新消息到达后滚到底：草稿卡会随时变高，不能只在挂载时定位一次
  createEffect(() => {
    void messages().length;
    queueMicrotask(() => {
      if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;
    });
  });

  const patchDraft = (patch: Partial<AgentFieldValue>) => {
    setDraft((current) => ({ ...current, ...patch }));
  };

  const fieldErrors = () => ({
    name: showErrors() && !draft().name.trim(),
    definition: showErrors() && !draft().definition.trim(),
  });

  const busy = () => starting() || waiting() || saving();

  const sendText = async (text: string) => {
    const id = draftId();
    if (!text || !id || busy()) return;
    setInput('');
    setMessages((list) => [...list, { role: 'user', text }]);
    setWaiting(true);
    try {
      const result = await chatAgentDraft(id, text);
      setMessages((list) => [...list, { role: 'ai', text: result.reply }]);
      // 服务端回复整段替换卡片：先在确认弹窗里说明，确认后这里的覆盖才不是静默丢失
      const value = fieldsFromDraft(result.draft);
      setDraft(value);
      setServerDraft(value);
      setWarnings(result.warnings);
    } catch (cause) {
      showToast((cause as Error).message, 'error');
      // 请求失败把输入还回去，用户不必重打
      setInput(text);
    } finally {
      setWaiting(false);
    }
  };

  const send = () => {
    const text = input().trim();
    if (!text || !draftId() || busy()) return;
    // 卡片上有本地修改时，下一轮回复会覆盖它们；先让用户确认，取消则保留输入
    if (!sameFields(draft(), serverDraft())) {
      setPendingSend(text);
      return;
    }
    void sendText(text);
  };

  const save = async () => {
    const id = draftId();
    const value = draft();
    if (!id || saving()) return;
    if (!value.name.trim() || !value.definition.trim()) {
      setShowErrors(true);
      return;
    }
    setSaving(true);
    try {
      // 草稿卡上的字段作为最终值一并提交：模型没回复时用户也能直接填完保存
      const finish = await finishAgentDraft(id, draftDataFromFields(value));
      const warningCount = finish.warnings.length;
      showToast(t('agents.draft.saved'), 'success');
      if (warningCount > 0) {
        showToast(t('agents.draft.warnings', { count: warningCount }), 'info');
      }
      props.onSaved(finish.agentId);
    } catch (cause) {
      showToast((cause as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div class="agents-pane">
      <div class="agents-pane-top">
        <Show when={props.narrow}>
          <button class="icon-btn" title={t('agents.backToList')} aria-label={t('agents.backToList')} onClick={props.onBack}>
            <Icon name="arrow-left" size={17} />
          </button>
        </Show>
        <span class="agents-avatar draft">
          <Icon name="sparkles" size={18} />
        </span>
        <div class="agents-detail-title">
          <div class="agents-detail-name">{t('agents.draft.title')}</div>
          <div class="agents-detail-meta">{t('agents.draft.subtitle')}</div>
        </div>
      </div>

      <div class="home-scroll agents-draft-scroll" ref={(el) => (scrollEl = el)}>
        <Show
          when={!error()}
          fallback={
            <div class="empty agents-pane-state">
              <Icon name="alert" size={28} />
              <h2>{t('agents.draft.startFailed')}</h2>
              <p>{error()}</p>
              <div class="agents-empty-actions">
                <button class="btn ghost" onClick={props.onBack}>
                  {t('agents.backToList')}
                </button>
                <button class="btn" disabled={starting()} onClick={() => void start()}>
                  {t('common.retry')}
                </button>
              </div>
            </div>
          }
        >
          <Show when={!starting()} fallback={
            <div class="empty agents-pane-state">
              <span class="agents-spinner lg" aria-hidden="true" />
              <p>{t('common.loading')}</p>
            </div>
          }>
            <div class="agents-draft-messages">
              <For each={messages()}>
                {(message) => (
                  <div class="agents-msg" classList={{ user: message.role === 'user' }}>
                    <span class="agents-msg-who">
                      {message.role === 'user' ? t('agents.draft.me') : t('agents.draft.ai')}
                    </span>
                    <div class="agents-bubble">{message.text}</div>
                  </div>
                )}
              </For>

              <Show when={waiting()}>
                <div class="agents-msg">
                  <span class="agents-msg-who">{t('agents.draft.ai')}</span>
                  <div class="agents-bubble thinking">
                    <span class="agents-spinner" aria-hidden="true" />
                    {t('agents.draft.thinking')}
                  </div>
                </div>
              </Show>
            </div>

            <Show when={warnings().length > 0}>
              <div class="notice warn agents-draft-warnings">
                <span class="notice-icon">
                  <Icon name="alert" size={15} />
                </span>
                <div>
                  <For each={warnings()}>{(warning) => <div>{warning}</div>}</For>
                </div>
              </div>
            </Show>

            <div class="agents-card agents-draft-card">
              <div class="agents-card-head">
                <Icon name="sparkles" size={15} />
                <span class="section-label">{t('agents.draft.cardTitle')}</span>
                <span class="tag">{t('agents.draft.cardHint')}</span>
              </div>
              <AgentFields
                value={draft()}
                groups={props.groups}
                disabled={busy()}
                errors={fieldErrors()}
                onChange={patchDraft}
              />
              <div class="agents-draft-foot">
                <span class="field-hint">{t('agents.draft.hint')}</span>
                <div class="spacer" />
                <button class="btn primary" disabled={busy() || !draftId()} onClick={() => void save()}>
                  {saving() ? t('agents.draft.saving') : t('agents.draft.save')}
                </button>
              </div>
            </div>
          </Show>
        </Show>
      </div>

      <div class="agents-composer">
        <textarea
          class="text-area agents-composer-input"
          rows={2}
          value={input()}
          disabled={busy() || !draftId()}
          placeholder={t('agents.draft.placeholder')}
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
        <button class="btn primary agents-send" disabled={busy() || !draftId() || !input().trim()} onClick={() => void send()}>
          <Icon name="arrow-up" size={16} />
          {t('agents.draft.send')}
        </button>
      </div>

      <Show when={pendingSend()}>
        {(text) => (
          <Modal
            title={t('agents.draft.overwriteTitle')}
            onClose={() => setPendingSend(null)}
            footer={
              <>
                <button class="btn ghost" onClick={() => setPendingSend(null)}>
                  {t('common.cancel')}
                </button>
                <button
                  class="btn primary"
                  onClick={() => {
                    setPendingSend(null);
                    void sendText(text());
                  }}
                >
                  {t('agents.draft.overwriteConfirm')}
                </button>
              </>
            }
          >
            <p style={{ margin: '0 0 6px' }}>{t('agents.draft.overwriteMessage')}</p>
          </Modal>
        )}
      </Show>
    </div>
  );
}