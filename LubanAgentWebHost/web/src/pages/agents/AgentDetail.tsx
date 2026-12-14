import { createEffect, createSignal, For, onCleanup, Show } from 'solid-js';

import { Icon } from '../../components/Icons';
import { ApiError } from '../../lib/api';
import { getAgent, saveAgent } from '../../lib/agents';
import { formatNumber, formatRelative, formatTokenCompact, truncate } from '../../lib/format';
import { openSession } from '../../lib/router';
import type { AgentDetail as AgentDetailData, AgentSummary } from '../../lib/types';
import { workspaceColor, workspaceInitial } from '../../lib/workspace';
import { bootstrap, showToast, workspaceName } from '../../stores/app';
import { currentUser } from '../../stores/auth';
import { t } from '../../i18n';
import {
  AgentFields,
  agentFieldsEqual,
  capabilityStateLabel,
  fieldsFromDetail,
  saveBodyFromFields,
  type AgentFieldValue,
} from './AgentFields';

type CapabilityKind = 'skills' | 'mcps' | 'connectors';

/** 定义块折叠阈值：超过这个规模才给「展开全部」，短定义直接铺开。 */
const DEFINITION_CLAMP_CHARS = 900;
const DEFINITION_CLAMP_LINES = 12;

/** 只读能力 chips：`author-only` / 停用 / 缺失都标出来，避免读者误以为能力可用。 */
function CapabilityRow(props: { kind: CapabilityKind; label: string; detail: AgentDetailData }) {
  const entries = () => props.detail[props.kind];
  return (
    <div class="agents-cap-row readonly">
      <span class="agents-cap-label">{props.label}</span>
      <div class="agents-chips">
        <For each={entries()}>
          {(entry) => {
            const stateText = () => capabilityStateLabel(entry.state);
            return (
              <span
                class="agents-chip static"
                classList={{
                  'state-disabled': entry.state === 'disabled',
                  'state-missing': entry.state === 'missing',
                  'state-author-only': entry.state === 'author-only',
                }}
                title={stateText() || entry.name}
              >
                {entry.name}
                <Show when={stateText()}>
                  <span class="agents-chip-state">{stateText()}</span>
                </Show>
              </span>
            );
          }}
        </For>
        <Show when={entries().length === 0}>
          <span class="faint agents-cap-empty">{t('agents.cap.none')}</span>
        </Show>
      </div>
    </div>
  );
}

/**
 * Agent 详情与编辑表单。
 *
 * 数据自己按 `agentId` 拉取，写操作完成后通过 `onChanged` 让列表刷新；
 * 「开始对话 / 复制 / 发布 / 删除」的确认与接口调用由页面壳统一处理，这里只发起请求。
 */
export function AgentDetail(props: {
  agentId: string;
  /** 列表写操作后递增，触发详情重新拉取（重命名 / 发布 / 移动分组）。 */
  version: number;
  narrow: boolean;
  starting: boolean;
  groups: string[];
  onBack: () => void;
  onChanged: () => void;
  onStartChat: (detail: AgentDetailData) => void;
  onCopy: (agent: AgentSummary) => void;
  onPublish: (agent: AgentSummary, shared: boolean) => void;
  onDelete: (agent: AgentSummary) => void;
  /** 编辑态下表单是否与最近一次详情不同；页面壳据此拦截会丢改动的离开操作。 */
  onDirtyChange?: (dirty: boolean) => void;
}) {
  const [detail, setDetail] = createSignal<AgentDetailData | null>(null);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  const [notFound, setNotFound] = createSignal(false);
  const [editing, setEditing] = createSignal(false);
  const [form, setForm] = createSignal<AgentFieldValue | null>(null);
  const [saving, setSaving] = createSignal(false);
  const [showErrors, setShowErrors] = createSignal(false);
  const [expandedDefinition, setExpandedDefinition] = createSignal(false);
  let request = 0;
  /** 组件已卸载：keyed 切换 Agent 会重建实例，旧实例的异步回复一律丢弃。 */
  let disposed = false;

  const load = async (agentId: string, resetForm = true) => {
    const seq = ++request;
    // 只刷新数据时不切换 loading，避免正在编辑的表单被整块卸载
    if (resetForm) setLoading(true);
    setError(null);
    setNotFound(false);
    // 请求期间可能已经切到别的 Agent：返回后一律按「当前 props 仍是本次请求的 Agent」复核，
    // 否则慢请求会把上一个 Agent 的数据写进新详情。
    try {
      const data = await getAgent(agentId);
      if (seq !== request || disposed || agentId !== props.agentId) return;
      setDetail(data);
      // 只刷新数据（列表改名 / 发布）时保留正在编辑的输入
      if (resetForm) setForm(fieldsFromDetail(data));
    } catch (cause) {
      if (seq !== request || disposed || agentId !== props.agentId) return;
      setDetail(null);
      setForm(null);
      setError((cause as Error).message);
      setNotFound(cause instanceof ApiError && cause.code === 404);
    } finally {
      if (seq === request && !disposed && agentId === props.agentId) setLoading(false);
    }
  };

  // 切 Agent 时退出编辑态；列表改了同一 Agent（改名 / 发布 / 移动分组）只刷新数据。
  // 两者合一个 effect：分开写会在「改完再切 Agent」时对同一 id 发两次请求。
  let lastAgentId = '';
  let lastVersion = -1;
  createEffect(() => {
    const agentId = props.agentId;
    const version = props.version;
    if (agentId === lastAgentId && version === lastVersion) return;
    const switched = agentId !== lastAgentId;
    lastAgentId = agentId;
    lastVersion = version;
    if (switched) {
      setEditing(false);
      setExpandedDefinition(false);
    }
    void load(agentId, switched);
  });

  // 编辑态且表单与最近一次详情不一致时，通知页面壳「离开会丢改动」
  const dirty = (): boolean => {
    const data = detail();
    const value = form();
    if (!editing() || !data || !value) return false;
    return !agentFieldsEqual(value, fieldsFromDetail(data));
  };
  createEffect(() => props.onDirtyChange?.(dirty()));
  onCleanup(() => {
    disposed = true;
    props.onDirtyChange?.(false);
  });

  const summary = () => detail()?.summary ?? null;
  const canEdit = () => summary()?.isOwner === true;
  /**
   * 管理员对他人共享的 Agent 只有「取消发布 / 删除」两项：他人私有 Agent 管理员看不到，
   * 因此这里只认 `shared`；编辑与发布仍只属于作者。
   */
  const canModerate = () =>
    summary()?.isOwner === false
    && summary()?.visibility === 'shared'
    && currentUser()?.isAdmin === true;
  const usage = () => detail()?.summary.usage;
  const averageTokens = () => {
    const value = usage();
    if (!value || value.turns <= 0) return 0;
    return Math.round(value.tokens / value.turns);
  };

  const definitionLong = () => {
    const text = detail()?.definition ?? '';
    return text.length > DEFINITION_CLAMP_CHARS || text.split('\n').length > DEFINITION_CLAMP_LINES;
  };

  const fieldErrors = () => ({
    name: showErrors() && !(form()?.name.trim() ?? ''),
    definition: showErrors() && !(form()?.definition.trim() ?? ''),
  });

  const patchForm = (patch: Partial<AgentFieldValue>) => {
    setForm((current) => (current ? { ...current, ...patch } : current));
  };

  const enterEdit = () => {
    const data = detail();
    if (!data) return;
    setForm(fieldsFromDetail(data));
    setShowErrors(false);
    setEditing(true);
  };

  const cancelEdit = () => {
    const data = detail();
    setForm(data ? fieldsFromDetail(data) : null);
    setShowErrors(false);
    setEditing(false);
  };

  const save = async () => {
    const value = form();
    const data = detail();
    if (!value || !data || saving()) return;
    if (!value.name.trim() || !value.definition.trim()) {
      setShowErrors(true);
      return;
    }
    const agentId = data.summary.agentId;
    setSaving(true);
    try {
      const result = await saveAgent(saveBodyFromFields(value, agentId));
      setEditing(false);
      setShowErrors(false);
      // 保存期间可能已切到别的 Agent（keyed 会销毁本实例）：只有仍停在同一个 Agent 时才回填详情
      if (!disposed && props.agentId === agentId) await load(agentId);
      props.onChanged();
      showToast(t('agents.saved'), 'success');
      if (result.warnings.length > 0) {
        showToast(result.warnings.slice(0, 2).join(t('common.listSeparator')), 'info');
      }
    } catch (cause) {
      showToast((cause as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const startChat = () => {
    const data = detail();
    if (data) props.onStartChat(data);
  };

  const defaultProject = () => {
    const id = detail()?.defaultWorkspaceId;
    if (!id) return '';
    return workspaceName(id);
  };

  const providerLabel = (providerId: string | null | undefined): string => {
    if (!providerId) return '';
    return bootstrap()?.providers.find((item) => item.id === providerId)?.displayName ?? providerId;
  };

  return (
    <div class="agents-pane">
      <Show when={props.narrow}>
        <div class="agents-pane-top">
          <button class="icon-btn" title={t('agents.backToList')} aria-label={t('agents.backToList')} onClick={props.onBack}>
            <Icon name="arrow-left" size={17} />
          </button>
          <span class="agents-pane-top-title">{summary()?.name ?? t('agents.title')}</span>
        </div>
      </Show>

      <Show
        when={!loading()}
        fallback={
          <div class="empty agents-pane-state">
            <span class="agents-spinner lg" aria-hidden="true" />
            <p>{t('common.loading')}</p>
          </div>
        }
      >
        <Show
          when={detail()}
          fallback={
            <div class="empty agents-pane-state">
              <Icon name="alert" size={28} />
              <h2>{notFound() ? t('agents.notFound') : t('agents.loadFailed')}</h2>
              <Show when={!notFound() && error()}>
                <p>{error()}</p>
              </Show>
              <div class="agents-empty-actions">
                <button class="btn ghost" onClick={props.onBack}>
                  {t('agents.backToList')}
                </button>
                <Show when={!notFound()}>
                  <button class="btn" onClick={() => void load(props.agentId)}>
                    {t('common.retry')}
                  </button>
                </Show>
              </div>
            </div>
          }
        >
          {(data) => (
            <>
              <div class="agents-detail-head">
                <span class="agents-avatar lg" style={{ background: workspaceColor(data().summary.agentId) }}>
                  {workspaceInitial(data().summary.name)}
                </span>
                <div class="agents-detail-title">
                  <div class="agents-detail-name">
                    <span>{data().summary.name}</span>
                    <Show when={data().summary.visibility === 'shared'}>
                      <span class="tag current">{t('agents.sharedGroup')}</span>
                    </Show>
                  </div>
                  <div class="agents-detail-meta">
                    <span class="agents-group-tag">
                      {data().summary.groupName || t('agents.ungrouped')}
                    </span>
                    <Show when={!data().summary.isOwner && data().summary.ownerName}>
                      <span>{t('agents.owner', { name: data().summary.ownerName ?? '' })}</span>
                    </Show>
                    <Show when={data().summary.description}>
                      <span class="agents-detail-desc">{data().summary.description}</span>
                    </Show>
                  </div>
                </div>
                <div class="spacer" />
                <div class="agents-detail-actions">
                  <Show when={canEdit() && !editing()}>
                    <button class="btn ghost" onClick={enterEdit}>
                      <Icon name="pencil" size={15} />
                      {t('common.edit')}
                    </button>
                  </Show>
                  <button
                    class="btn ghost"
                    disabled={editing()}
                    title={editing() ? t('agents.saveFirst') : undefined}
                    onClick={() => props.onCopy(data().summary)}
                  >
                    <Icon name="copy" size={15} />
                    {t('common.copy')}
                  </button>
                  <Show when={canEdit() || canModerate()}>
                    <button
                      class="btn ghost"
                      disabled={editing()}
                      title={editing() ? t('agents.saveFirst') : undefined}
                      onClick={() =>
                        props.onPublish(data().summary, data().summary.visibility !== 'shared')
                      }
                    >
                      <Icon
                        name={data().summary.visibility === 'shared' ? 'unshare' : 'share'}
                        size={15}
                      />
                      {data().summary.visibility === 'shared' ? t('agents.unpublish') : t('agents.publish')}
                    </button>
                    <button
                      class="btn danger"
                      disabled={editing()}
                      title={editing() ? t('agents.saveFirst') : undefined}
                      onClick={() => props.onDelete(data().summary)}
                    >
                      {t('common.delete')}
                    </button>
                  </Show>
                  <button
                    class="btn primary"
                    disabled={props.starting || editing()}
                    title={editing() ? t('agents.saveFirst') : undefined}
                    onClick={startChat}
                  >
                    <Icon name="message" size={15} />
                    {props.starting ? t('agents.starting') : t('agents.startChat')}
                  </button>
                </div>
              </div>

              <div class="home-scroll agents-detail-scroll">
                <Show when={!data().summary.isOwner}>
                  <div class="notice warn agents-readonly-notice">
                    <span class="notice-icon">
                      <Icon name="shield" size={15} />
                    </span>
                    <div>
                      <div>{t('agents.sharedNotice')}</div>
                      <div class="field-hint">{t('agents.readonlyHint')}</div>
                    </div>
                  </div>
                </Show>

                <Show when={editing()} fallback={
                  <>
                    <div class="stat-grid">
                      <div class="stat-card">
                        <span class="stat-value">{formatNumber(usage()?.turns ?? 0)}</span>
                        <span class="stat-label">{t('agents.stat.turns')}</span>
                      </div>
                      <div class="stat-card">
                        <span class="stat-value">{formatNumber(usage()?.sessions ?? 0)}</span>
                        <span class="stat-label">{t('agents.stat.sessions')}</span>
                      </div>
                      <div class="stat-card" title={formatNumber(usage()?.tokens ?? 0)}>
                        <span class="stat-value">{formatTokenCompact(usage()?.tokens ?? 0)}</span>
                        <span class="stat-label">{t('agents.stat.tokens')}</span>
                      </div>
                      <div class="stat-card">
                        <span class="stat-value">{formatTokenCompact(averageTokens())}</span>
                        <span class="stat-label">{t('agents.stat.avg')}</span>
                      </div>
                    </div>

                    <div class="agents-detail-grid">
                      <div class="agents-card">
                        <div class="agents-card-head">
                          <span class="section-label">{t('agents.definition')}</span>
                        </div>
                        <div
                          class="agents-definition"
                          classList={{ clamped: definitionLong() && !expandedDefinition() }}
                        >
                          <pre>{data().definition || '—'}</pre>
                        </div>
                        <Show when={definitionLong()}>
                          <button
                            class="agents-link-btn"
                            onClick={() => setExpandedDefinition((value) => !value)}
                          >
                            {expandedDefinition() ? t('agents.definition.collapse') : t('agents.definition.expand')}
                          </button>
                        </Show>
                      </div>

                      <div class="agents-card">
                        <div class="agents-card-head">
                          <span class="section-label">{t('agents.capability')}</span>
                        </div>
                        <CapabilityRow kind="skills" label={t('agents.cap.skills')} detail={data()} />
                        <CapabilityRow kind="mcps" label={t('agents.cap.mcps')} detail={data()} />
                        <CapabilityRow kind="connectors" label={t('agents.cap.connectors')} detail={data()} />
                        <div class="agents-divider" />
                        <div class="agents-meta-row">
                          <span class="agents-cap-label">{t('agents.defaultProject')}</span>
                          <Show
                            when={data().summary.isOwner}
                            fallback={<span>{t('agents.defaultProjectAuthor')}</span>}
                          >
                            <span classList={{ 'agents-invalid-text': !!data().defaultWorkspaceId && !defaultProject() }}>
                              {data().defaultWorkspaceId
                                ? defaultProject() || t('agents.defaultProjectMissing')
                                : t('agents.defaultProjectNone')}
                            </span>
                          </Show>
                        </div>
                        <div class="agents-meta-row">
                          <span class="agents-cap-label">{t('agents.defaultModel')}</span>
                          <Show
                            when={data().summary.isOwner}
                            fallback={<span>{t('agents.defaultModelAuthor')}</span>}
                          >
                            <span>
                              {data().provider && data().modelName
                                ? `${providerLabel(data().provider)} / ${data().modelName}`
                                : t('agents.defaultModelNone')}
                            </span>
                          </Show>
                        </div>
                      </div>
                    </div>

                    <div class="agents-card">
                      <div class="agents-card-head">
                        <span class="section-label">{t('agents.recent')}</span>
                      </div>
                      <Show
                        when={data().recentSessions.length > 0}
                        fallback={<span class="faint agents-recent-empty">{t('agents.recentEmpty')}</span>}
                      >
                        <For each={data().recentSessions}>
                          {(session) => (
                            <button class="agents-session-row" onClick={() => openSession(session.sessionId)}>
                              <span class="agents-session-title">{truncate(session.title, 70)}</span>
                              <span class="agents-session-meta">
                                <span>{formatRelative(session.updatedAt)}</span>
                                <span>{t('agents.recentTokens', { tokens: formatTokenCompact(session.totalTokens) })}</span>
                              </span>
                            </button>
                          )}
                        </For>
                      </Show>
                    </div>
                  </>
                }>
                  <div class="agents-card agents-form-card">
                    <div class="agents-card-head">
                      <span class="section-label">{t('common.edit')}</span>
                      <div class="spacer" />
                      <button class="btn ghost" disabled={saving()} onClick={cancelEdit}>
                        {t('common.cancel')}
                      </button>
                      <button class="btn primary" disabled={saving()} onClick={() => void save()}>
                        {saving() ? t('common.saving') : t('common.save')}
                      </button>
                    </div>
                    <Show when={form()}>
                      {(value) => (
                        <AgentFields
                          value={value()}
                          fallback={{ skills: data().skills, mcps: data().mcps, connectors: data().connectors }}
                          groups={props.groups}
                          disabled={saving()}
                          errors={fieldErrors()}
                          onChange={patchForm}
                        />
                      )}
                    </Show>
                  </div>
                </Show>
              </div>
            </>
          )}
        </Show>
      </Show>
    </div>
  );
}