import { createMemo, createResource, createSignal, For, Show } from 'solid-js';

import { ConfirmActionDialog } from '../../components/Dialog';
import { Icon } from '../../components/Icons';
import { capabilityApi } from '../../lib/capability';
import type { CapabilityItem, CapabilityVisibilityValue } from '../../lib/types';
import { t } from '../../i18n';
import { VisibilityBadge } from './VisibilityBadge';

/** 技能编辑表单的可编辑字段。 */
interface SkillDraft {
  name: string;
  category: string;
  description: string;
  triggerKeywords: string;
  promptTemplate: string;
  examples: string;
  content: string;
  visibility: CapabilityVisibilityValue;
  enabled: boolean;
  ownerUserId: string;
}

const emptyDraft = (): SkillDraft => ({
  name: '',
  category: '',
  description: '',
  triggerKeywords: '',
  promptTemplate: '',
  examples: '',
  content: '',
  visibility: 'private',
  enabled: true,
  ownerUserId: '',
});

/**
 * 技能页。
 *
 * 列：分类 / 附件数 / 归属 / 可见性 / 启用。与规则、MCP 分开成表：
 * 技能是目录树（SKILL.md + scripts + references），规则是匹配式，字段不重叠。
 *
 * 运行期限定：配置型技能只有提示词模板，没有可执行的附件目录；
 * 附件表只服务于 Web 端的查看与下载，运行时读不到（见 SkillToolGroup 的 SourceDirectory 判空）。
 */
export function SkillTab() {
  const [ownerFilter, setOwnerFilter] = createSignal<string | null>(null);
  const [draft, setDraft] = createSignal<SkillDraft | null>(null);
  const [editingId, setEditingId] = createSignal<number>(0);
  const [pendingDelete, setPendingDelete] = createSignal<CapabilityItem | null>(null);
  const [error, setError] = createSignal('');
  const [reloadKey, setReloadKey] = createSignal(0);

  const [list, { refetch }] = createResource(
    () => ({ key: reloadKey(), owner: ownerFilter() }),
    (input) => capabilityApi.list('skill', input.owner),
  );

  const [owners] = createResource(async () => (list()?.isAdmin ? capabilityApi.owners() : []));

  const isAdmin = () => list()?.isAdmin ?? false;

  const items = createMemo(() => list()?.items ?? []);

  const reload = async () => {
    setReloadKey((value) => value + 1);
    await refetch();
  };

  const openCreate = () => {
    setEditingId(0);
    setDraft({ ...emptyDraft(), ownerUserId: ownerFilter() ?? '' });
    setError('');
  };

  const openEdit = (item: CapabilityItem) => {
    setEditingId(item.id);
    setDraft({
      name: item.name,
      category: String(item.extra.category ?? ''),
      description: item.description ?? '',
      triggerKeywords: String(item.extra.triggerKeywords ?? ''),
      promptTemplate: String(item.extra.promptTemplate ?? ''),
      examples: String(item.extra.examples ?? ''),
      content: String(item.extra.content ?? ''),
      visibility: item.visibility,
      enabled: item.enabled,
      ownerUserId: item.ownerUserId,
    });
    setError('');
  };

  const closeDraft = () => {
    setDraft(null);
    setEditingId(0);
  };

  const submit = async () => {
    const current = draft();
    if (!current) return;

    setError('');
    try {
      await capabilityApi.save('skill', {
        id: editingId(),
        name: current.name.trim(),
        description: current.description.trim() || null,
        visibility: current.visibility,
        enabled: current.enabled,
        ownerUserId: current.ownerUserId.trim() || null,
        extra: {
          category: current.category.trim() || null,
          triggerKeywords: current.triggerKeywords.trim() || null,
          promptTemplate: current.promptTemplate || null,
          examples: current.examples || null,
          content: current.content || null,
        },
      });
      closeDraft();
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const remove = async () => {
    const target = pendingDelete();
    if (!target) return;

    setPendingDelete(null);
    try {
      await capabilityApi.remove('skill', target.id);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  /** 附件数由列表接口直接给出，避免每行再发一次请求。 */
  const fileCount = (item: CapabilityItem): number => Number(item.extra.fileCount ?? 0);

  return (
    <div class="settings-section">
      <div class="section-head">
        <div>
          <div class="section-title">{t('capability.skill.title')}</div>
          <div class="section-sub">{t('capability.skill.sub')}</div>
        </div>
        <div class="section-actions">
          <Show when={isAdmin()}>
            <select
              class="input"
              value={ownerFilter() ?? ''}
              onChange={(event) => setOwnerFilter(event.currentTarget.value || null)}
            >
              <option value="">{t('capability.filter.allOwners')}</option>
              <For each={owners() ?? []}>
                {(owner) => <option value={owner.userId}>{owner.displayName || owner.userId}</option>}
              </For>
            </select>
          </Show>
          <button class="btn" onClick={openCreate}>
            <Icon name="plus" size={15} />
            {t('capability.skill.new')}
          </button>
        </div>
      </div>

      <Show when={error()}>
        <div class="notice warn">{error()}</div>
      </Show>

      <div class="table">
        <div class="table-head capability-skill-row">
          <span>{t('capability.col.name')}</span>
          <span>{t('capability.skill.col.category')}</span>
          <span>{t('capability.skill.col.files')}</span>
          <span>{t('capability.col.owner')}</span>
          <span>{t('capability.col.visibility')}</span>
          <span>{t('capability.col.enabled')}</span>
          <span>{t('capability.col.actions')}</span>
        </div>
        <For each={items()} fallback={<div class="empty">{t('capability.skill.empty')}</div>}>
          {(item) => (
            <div class="table-row capability-skill-row">
              <span class="cell-strong" title={item.description ?? ''}>
                {item.name}
              </span>
              <span>{String(item.extra.category ?? '—')}</span>
              <span>{fileCount(item)}</span>
              <span>{item.ownerUserName || item.ownerUserId}</span>
              <span>
                <VisibilityBadge value={item.visibility} />
              </span>
              <span>
                <Show when={item.enabled} fallback={<span class="muted">{t('common.off')}</span>}>
                  <Icon name="check" size={14} />
                </Show>
              </span>
              <span class="cell-actions">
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
              </span>
            </div>
          )}
        </For>
      </div>

      <Show when={draft()}>
        <div class="inline-form">
          <div class="form-row">
            <label class="form-label">{t('capability.col.name')}</label>
            <input
              class="input"
              value={draft()!.name}
              onInput={(event) => setDraft({ ...draft()!, name: event.currentTarget.value })}
            />
          </div>
          <div class="form-row">
            <label class="form-label">{t('capability.skill.col.category')}</label>
            <input
              class="input"
              value={draft()!.category}
              onInput={(event) => setDraft({ ...draft()!, category: event.currentTarget.value })}
            />
          </div>
          <div class="form-row">
            <label class="form-label">{t('capability.skill.col.triggerKeywords')}</label>
            <input
              class="input"
              placeholder='["keyword"]'
              value={draft()!.triggerKeywords}
              onInput={(event) => setDraft({ ...draft()!, triggerKeywords: event.currentTarget.value })}
            />
          </div>
          <div class="form-row">
            <label class="form-label">{t('capability.skill.col.prompt')}</label>
            <textarea
              class="input"
              rows={5}
              value={draft()!.promptTemplate}
              onInput={(event) => setDraft({ ...draft()!, promptTemplate: event.currentTarget.value })}
            />
          </div>
          <div class="form-row">
            <label class="form-label">{t('capability.skill.col.content')}</label>
            <textarea
              class="input"
              rows={5}
              value={draft()!.content}
              onInput={(event) => setDraft({ ...draft()!, content: event.currentTarget.value })}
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
          <div class="form-actions">
            <button class="btn" onClick={submit}>
              {t('common.save')}
            </button>
            <button class="btn ghost" onClick={closeDraft}>
              {t('common.cancel')}
            </button>
          </div>
        </div>
      </Show>

      <Show when={pendingDelete()}>
        <ConfirmActionDialog
          title={t('capability.delete.title')}
          message={t('capability.delete.message', { name: pendingDelete()!.name })}
          onConfirm={remove}
          onClose={() => setPendingDelete(null)}
        />
      </Show>
    </div>
  );
}