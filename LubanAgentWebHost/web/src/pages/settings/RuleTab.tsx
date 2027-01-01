import { createMemo, createResource, createSignal, For, Show } from 'solid-js';

import { CapabilityViewDialog } from '../../components/CapabilityViewDialog';
import { ConfirmActionDialog, Modal } from '../../components/Dialog';
import { Icon } from '../../components/Icons';
import { AsyncState, LoadingMask } from '../../components/LoadingMask';
import { capabilityApi, downloadText } from '../../lib/capability';
import type { CapabilityItem, CapabilityVisibilityValue } from '../../lib/types';
import { t } from '../../i18n';
import { OwnerBadge } from './OwnerBadge';
import { VisibilityBadge } from './VisibilityBadge';

/** 规则编辑表单的可编辑字段。 */
interface RuleDraft {
  name: string;
  description: string;
  actionTypePattern: string;
  targetPattern: string;
  action: string;
  priority: string;
  content: string;
  visibility: CapabilityVisibilityValue;
  enabled: boolean;
  /** 管理员代管时的归属用户；空表示归自己。 */
  ownerUserId: string;
}

const emptyDraft = (): RuleDraft => ({
  name: '',
  description: '',
  actionTypePattern: '',
  targetPattern: '',
  action: '',
  priority: '0',
  content: '',
  visibility: 'private',
  enabled: true,
  ownerUserId: '',
});

/**
 * 规则页。
 *
 * 列：触发类型 / 目标 / 动作 / 优先级 / 归属 / 可见性 / 启用。
 * 与其他两类能力分开成表：规则按 priority 排序、按 pattern 匹配，字段与技能、MCP 不重叠。
 * 能力条目跟着用户走，没有「全局 / 工作区」作用域下拉。
 */
export function RuleTab() {
  const [draft, setDraft] = createSignal<RuleDraft | null>(null);
  const [editingId, setEditingId] = createSignal<number>(0);
  const [pendingDelete, setPendingDelete] = createSignal<CapabilityItem | null>(null);
  const [viewing, setViewing] = createSignal<CapabilityItem | null>(null);
  const [listError, setListError] = createSignal('');
  const [draftError, setDraftError] = createSignal('');
  const [submitting, setSubmitting] = createSignal(false);
  const [notice, setNotice] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [reloadKey, setReloadKey] = createSignal(0);
  let importInput!: HTMLInputElement;

  const [list, { refetch }] = createResource(() => reloadKey(), () => capabilityApi.list('rule'));

  const [owners] = createResource(async () => (list()?.isAdmin ? capabilityApi.owners() : []));

  const isAdmin = () => list()?.isAdmin ?? false;

  const items = createMemo(() => list()?.items ?? []);

  const reload = async () => {
    setReloadKey((value) => value + 1);
    await refetch();
  };

  const isBuiltin = (item: CapabilityItem) => String(item.extra.source ?? '') === 'builtin';

  const reportError = (err: unknown) => setListError(err instanceof Error ? err.message : String(err));

  const importRules = async (event: Event) => {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    setBusy(true);
    setListError('');
    setNotice('');
    try {
      const result = await capabilityApi.importRules(await file.text());
      setNotice(t('capability.importRuleDone', {
        imported: result.imported.length,
        renamed: result.renamed.length,
      }));
      await reload();
    } catch (err) {
      reportError(err);
    } finally {
      setBusy(false);
    }
  };

  const exportRules = async () => {
    setBusy(true);
    setListError('');
    setNotice('');
    try {
      const result = await capabilityApi.exportRules();
      downloadText(result.fileName, result.content);
      setNotice(t('capability.exportDone'));
    } catch (err) {
      reportError(err);
    } finally {
      setBusy(false);
    }
  };

  /** 内置规则全局生效：管理员只改启停。 */
  const toggleBuiltin = async (item: CapabilityItem) => {
    setBusy(true);
    setListError('');
    setNotice('');
    try {
      await capabilityApi.save('rule', {
        id: item.id,
        name: item.name,
        description: item.description ?? null,
        visibility: item.visibility,
        enabled: !item.enabled,
        ownerUserId: item.ownerUserId,
        extra: {},
      });
      await reload();
    } catch (err) {
      reportError(err);
    } finally {
      setBusy(false);
    }
  };

  const openCreate = () => {
    setEditingId(0);
    setDraft(emptyDraft());
    setDraftError('');
    setNotice('');
  };

  const openEdit = (item: CapabilityItem) => {
    if (isBuiltin(item)) return;
    setEditingId(item.id);
    setDraft({
      name: item.name,
      description: item.description ?? '',
      actionTypePattern: String(item.extra.actionTypePattern ?? ''),
      targetPattern: String(item.extra.targetPattern ?? ''),
      action: String(item.extra.action ?? ''),
      priority: String(item.extra.priority ?? '0'),
      content: String(item.extra.content ?? ''),
      visibility: item.visibility,
      enabled: item.enabled,
      ownerUserId: item.ownerUserId,
    });
    setDraftError('');
  };

  const closeDraft = () => {
    setDraft(null);
    setEditingId(0);
    setDraftError('');
  };

  const submit = async () => {
    const current = draft();
    if (!current || submitting()) return;

    setSubmitting(true);
    setDraftError('');
    try {
      await capabilityApi.save('rule', {
        id: editingId(),
        name: current.name.trim(),
        description: current.description.trim() || null,
        visibility: current.visibility,
        enabled: current.enabled,
        ownerUserId: current.ownerUserId.trim() || null,
        extra: {
          actionTypePattern: current.actionTypePattern.trim() || null,
          targetPattern: current.targetPattern.trim() || null,
          action: current.action.trim() || null,
          priority: current.priority.trim() || '0',
          content: current.content || null,
        },
      });
      closeDraft();
      await reload();
    } catch (err) {
      setDraftError(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async () => {
    const target = pendingDelete();
    if (!target) return;

    setPendingDelete(null);
    try {
      await capabilityApi.remove('rule', target.id);
      await reload();
    } catch (err) {
      setListError(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <div class="settings-section">
      <div class="section-head">
        <div class="section-actions">
          <input
            ref={importInput}
            type="file"
            accept=".json,application/json"
            style={{ display: 'none' }}
            onChange={(event) => void importRules(event)}
          />
          <button class="btn ghost" disabled={busy()} onClick={() => importInput.click()}>
            {t('capability.importRules')}
          </button>
          <button class="btn ghost" disabled={busy()} onClick={() => void exportRules()}>
            {t('capability.exportRules')}
          </button>
          <button class="btn" onClick={openCreate}>
            <Icon name="plus" size={15} />
            {t('capability.rule.new')}
          </button>
        </div>
      </div>

      <Show when={listError()}>
        <div class="notice warn">{listError()}</div>
      </Show>

      <Show when={notice()}>
        <div class="notice ok">{notice()}</div>
      </Show>

      <AsyncState
        error={list.error}
        onRetry={() => void reload()}
        mask={false}
      />

      <div class="table has-loading-mask" classList={{ 'is-first-load': list.loading && items().length === 0 }}>
        <div class="table-head capability-rule-row">
          <span>{t('capability.col.name')}</span>
          <span>{t('capability.rule.col.trigger')}</span>
          <span>{t('capability.rule.col.target')}</span>
          <span>{t('capability.rule.col.priority')}</span>
          <span>{t('capability.col.owner')}</span>
          <span>{t('capability.col.visibility')}</span>
          <span>{t('capability.col.enabled')}</span>
          <span>{t('capability.col.actions')}</span>
        </div>
        <For
          each={items()}
          fallback={
            <Show when={!list.loading}>
              <div class="empty">{t('capability.rule.empty')}</div>
            </Show>
          }
        >
          {(item) => (
            <div class="table-row capability-rule-row">
              <span class="cell-strong" title={item.description ?? ''}>
                {item.name}
              </span>
              <span class="cell-mono">{String(item.extra.actionTypePattern ?? '—')}</span>
              <span class="cell-mono">{String(item.extra.targetPattern ?? '—')}</span>
              <span>{String(item.extra.priority ?? 0)}</span>
              <span>
                <OwnerBadge item={item} />
              </span>
              <span>
                <VisibilityBadge value={item.visibility} />
              </span>
              <span>
                <Show when={item.enabled} fallback={<span class="muted">{t('common.off')}</span>}>
                  <Icon name="check" size={14} />
                </Show>
              </span>
              <span class="cell-actions">
                <button class="link icon-link" title={t('common.view')} onClick={() => setViewing(item)}>
                  <Icon name="eye" size={14} />
                  {t('common.view')}
                </button>
                <Show
                  when={isBuiltin(item)}
                  fallback={
                    <Show
                      when={item.canWrite}
                      fallback={<span class="muted">{t('capability.readonly')}</span>}
                    >
                      <button class="link" onClick={() => openEdit(item)}>
                        {t('common.edit')}
                      </button>
                      <button class="link danger" onClick={() => setPendingDelete(item)}>
                        {t('common.delete')}
                      </button>
                    </Show>
                  }
                >
                  <Show
                    when={isAdmin()}
                    fallback={<span class="muted">{t('capability.builtin.readonly')}</span>}
                  >
                    <button
                      class="link"
                      disabled={busy()}
                      title={t('capability.builtin.hint')}
                      onClick={() => void toggleBuiltin(item)}
                    >
                      {item.enabled ? t('capability.builtin.disable') : t('capability.builtin.enable')}
                    </button>
                  </Show>
                </Show>
              </span>
            </div>
          )}
        </For>
        <LoadingMask when={list.loading} tone={items().length > 0 ? 'refresh' : 'page'} />
      </div>

      <Show when={draft()}>
        <Modal
          title={editingId() ? t('capability.rule.edit') : t('capability.rule.new')}
          subtitle={draft()!.name || undefined}
          busy={busy() || submitting()}
          onClose={closeDraft}
          footer={
            <>
              <button class="btn ghost" disabled={submitting()} onClick={closeDraft}>
                {t('common.cancel')}
              </button>
              <button class="btn" disabled={submitting()} onClick={() => void submit()}>
                {t('common.save')}
              </button>
            </>
          }
        >
          <div class="cap-form">
            <Show when={draftError()}>
              <div class="notice warn">{draftError()}</div>
            </Show>
            <div class="form-row">
              <label class="form-label">{t('capability.col.name')}</label>
              <input
                class="input"
                value={draft()!.name}
                onInput={(event) => setDraft({ ...draft()!, name: event.currentTarget.value })}
              />
            </div>
            <div class="form-row">
              <label class="form-label">{t('capability.rule.col.trigger')}</label>
              <input
                class="input cell-mono"
                placeholder="bash:*"
                value={draft()!.actionTypePattern}
                onInput={(event) => setDraft({ ...draft()!, actionTypePattern: event.currentTarget.value })}
              />
            </div>
            <div class="form-row">
              <label class="form-label">{t('capability.rule.col.target')}</label>
              <input
                class="input cell-mono"
                placeholder="git push"
                value={draft()!.targetPattern}
                onInput={(event) => setDraft({ ...draft()!, targetPattern: event.currentTarget.value })}
              />
            </div>
            <div class="form-row">
              <label class="form-label">{t('capability.rule.col.action')}</label>
              <input
                class="input"
                value={draft()!.action}
                onInput={(event) => setDraft({ ...draft()!, action: event.currentTarget.value })}
              />
            </div>
            <div class="form-row">
              <label class="form-label">{t('capability.rule.col.priority')}</label>
              <input
                class="input"
                type="number"
                value={draft()!.priority}
                onInput={(event) => setDraft({ ...draft()!, priority: event.currentTarget.value })}
              />
            </div>
            <div class="form-row">
              <label class="form-label">{t('capability.col.visibility')}</label>
              <select
                class="input"
                value={draft()!.visibility}
                onChange={(event) =>
                  setDraft({ ...draft()!, visibility: event.currentTarget.value as CapabilityVisibilityValue })
                }
              >
                <option value="private">{t('capability.visibility.private')}</option>
                <option value="public">{t('capability.visibility.public')}</option>
                <Show when={isAdmin()}>
                  <option value="system">{t('capability.visibility.system')}</option>
                </Show>
              </select>
            </div>
            <Show when={isAdmin()}>
              <div class="form-row">
                <label class="form-label">{t('capability.col.owner')}</label>
                <select
                  class="input"
                  value={draft()!.ownerUserId}
                  onChange={(event) => setDraft({ ...draft()!, ownerUserId: event.currentTarget.value })}
                >
                  <option value="">{t('capability.owner.self')}</option>
                  <For each={owners() ?? []}>
                    {(owner) => <option value={owner.userId}>{owner.displayName || owner.userId}</option>}
                  </For>
                </select>
              </div>
            </Show>
            <div class="form-row">
              <label class="form-label">{t('capability.col.enabled')}</label>
              <label class="checkbox">
                <input
                  type="checkbox"
                  checked={draft()!.enabled}
                  onChange={(event) => setDraft({ ...draft()!, enabled: event.currentTarget.checked })}
                />
                <span>{t('capability.col.enabled')}</span>
              </label>
            </div>
          </div>
        </Modal>
      </Show>

      <Show when={pendingDelete()}>
        <ConfirmActionDialog
          title={t('capability.delete.title')}
          message={t('capability.delete.message', { name: pendingDelete()!.name })}
          onConfirm={remove}
          onClose={() => setPendingDelete(null)}
        />
      </Show>

      <Show when={viewing()}>
        <CapabilityViewDialog
          kind="rule"
          item={viewing()!}
          onClose={() => setViewing(null)}
        />
      </Show>
    </div>
  );
}
