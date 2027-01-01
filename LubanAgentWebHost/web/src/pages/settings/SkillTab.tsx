import { createMemo, createResource, createSignal, For, Show } from 'solid-js';

import { CapabilityViewDialog } from '../../components/CapabilityViewDialog';
import { ConfirmActionDialog, Modal } from '../../components/Dialog';
import { Icon } from '../../components/Icons';
import { AsyncState, LoadingMask } from '../../components/LoadingMask';
import { SkillMarketDrawer } from '../../components/SkillMarketDrawer';
import { capabilityApi, downloadBase64, readFileBase64 } from '../../lib/capability';
import { skillMarketApi } from '../../lib/skillMarket';
import type { CapabilityItem, CapabilityVisibilityValue } from '../../lib/types';
import { t } from '../../i18n';
import { OwnerBadge } from './OwnerBadge';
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
  const [draft, setDraft] = createSignal<SkillDraft | null>(null);
  const [editingId, setEditingId] = createSignal<number>(0);
  const [pendingDelete, setPendingDelete] = createSignal<CapabilityItem | null>(null);
  const [pendingUpdate, setPendingUpdate] = createSignal<CapabilityItem | null>(null);
  const [viewing, setViewing] = createSignal<CapabilityItem | null>(null);
  const [marketOpen, setMarketOpen] = createSignal(false);
  /** 刚装/刚更新的行做一次性高亮，让用户看到落到哪。 */
  const [highlightId, setHighlightId] = createSignal(0);
  const [listError, setListError] = createSignal('');
  const [draftError, setDraftError] = createSignal('');
  const [submitting, setSubmitting] = createSignal(false);
  const [notice, setNotice] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [reloadKey, setReloadKey] = createSignal(0);
  let importInput!: HTMLInputElement;

  const [list, { refetch }] = createResource(() => reloadKey(), () => capabilityApi.list('skill'));

  const [owners] = createResource(async () => (list()?.isAdmin ? capabilityApi.owners() : []));

  const isAdmin = () => list()?.isAdmin ?? false;

  const items = createMemo(() => list()?.items ?? []);

  const reload = async () => {
    setReloadKey((value) => value + 1);
    await refetch();
  };

  const isBuiltin = (item: CapabilityItem) => String(item.extra.source ?? '') === 'builtin';

  /** 是否来自 skills.sh（有 upstream 才提供「更新」）。 */
  const isFromMarket = (item: CapabilityItem) => String(item.extra.origin ?? '') === 'skills.sh';

  const flash = (id: number) => {
    setHighlightId(id);
    window.setTimeout(() => {
      if (highlightId() === id) setHighlightId(0);
    }, 2400);
  };

  /** 市场抽屉装完：列一条提示、刷新列表、高亮新行。 */
  const onInstalled = (result: { id: number; name: string; renamed: boolean; overwritten: boolean }) => {
    setListError('');
    setNotice(
      result.overwritten
        ? t('skillMarket.notice.overwritten', { name: result.name })
        : result.renamed
          ? t('skillMarket.notice.renamed', { name: result.name })
          : t('skillMarket.notice.installed', { name: result.name }),
    );
    flash(result.id);
    void reload();
  };

  /** 用上游最新提交覆盖：会整体替换目录，先确认。 */
  const updateFromUpstream = async () => {
    const target = pendingUpdate();
    if (!target) return;
    setPendingUpdate(null);
    setBusy(true);
    setListError('');
    setNotice('');
    try {
      const result = await skillMarketApi.update(target.id);
      setNotice(t('skillMarket.notice.updated', { name: result.name, ref: String(result.ref ?? '').slice(0, 7) }));
      flash(result.id);
      await reload();
    } catch (err) {
      reportError(err);
    } finally {
      setBusy(false);
    }
  };

  const reportError = (err: unknown) => setListError(err instanceof Error ? err.message : String(err));

  const importSkills = async (event: Event) => {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    setBusy(true);
    setListError('');
    setNotice('');
    try {
      const result = await capabilityApi.importSkills(await readFileBase64(file));
      setNotice(t('capability.importSkillsDone', {
        imported: result.imported.length,
        renamed: result.renamed.length,
        skipped: result.skipped?.length ?? 0,
      }));
      await reload();
    } catch (err) {
      reportError(err);
    } finally {
      setBusy(false);
    }
  };

  const exportSkills = async () => {
    setBusy(true);
    setListError('');
    setNotice('');
    try {
      const result = await capabilityApi.exportSkills();
      downloadBase64(result.fileName, result.contentBase64, 'application/zip');
      setNotice(t('capability.exportDone'));
    } catch (err) {
      reportError(err);
    } finally {
      setBusy(false);
    }
  };

  /** 内置条目全局生效：管理员只改启停，内容字段由后端强制保留原值。 */
  const toggleBuiltin = async (item: CapabilityItem) => {
    setBusy(true);
    setListError('');
    setNotice('');
    try {
      await capabilityApi.save('skill', {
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
    // 内置条目只开放启停，不进入完整编辑表单
    if (isBuiltin(item)) return;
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
      await capabilityApi.remove('skill', target.id);
      await reload();
    } catch (err) {
      setListError(err instanceof Error ? err.message : String(err));
    }
  };

  /** 附件数由列表接口直接给出，避免每行再发一次请求。 */
  const fileCount = (item: CapabilityItem): number => Number(item.extra.fileCount ?? 0);

  return (
    <div class="settings-section">
      <div class="section-head">
        <div class="section-actions">
          <input
            ref={importInput}
            type="file"
            accept=".zip,application/zip"
            style={{ display: 'none' }}
            onChange={(event) => void importSkills(event)}
          />
          <button class="btn" disabled={busy()} onClick={() => setMarketOpen(true)}>
            <Icon name="download" size={15} />
            {t('skillMarket.entry')}
          </button>
          <button class="btn ghost" disabled={busy()} onClick={() => importInput.click()}>
            {t('capability.importSkills')}
          </button>
          <button class="btn ghost" disabled={busy()} onClick={() => void exportSkills()}>
            {t('capability.exportSkills')}
          </button>
          <button class="btn ghost" onClick={openCreate}>
            <Icon name="plus" size={15} />
            {t('capability.skill.new')}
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
        <div class="table-head capability-skill-row">
          <span>{t('capability.col.name')}</span>
          <span>{t('capability.skill.col.category')}</span>
          <span>{t('skillMarket.col.origin')}</span>
          <span>{t('capability.skill.col.files')}</span>
          <span>{t('capability.col.owner')}</span>
          <span>{t('capability.col.visibility')}</span>
          <span>{t('capability.col.enabled')}</span>
          <span>{t('capability.col.actions')}</span>
        </div>
        <For
          each={items()}
          fallback={
            <Show when={!list.loading}>
              <div class="empty">{t('capability.skill.empty')}</div>
            </Show>
          }
        >
          {(item) => (
            <div class="table-row capability-skill-row" classList={{ 'row-flash': highlightId() === item.id }}>
              <span class="cell-strong" title={item.description ?? ''}>
                {item.name}
              </span>
              <span>{String(item.extra.category ?? '—')}</span>
              <span>
                <Show
                  when={isFromMarket(item)}
                  fallback={<span class="muted">{t('skillMarket.origin.local')}</span>}
                >
                  <span class="badge badge-accent" title={String(item.extra.originRepo ?? '')}>
                    {t('skillMarket.origin.market')}
                  </span>
                </Show>
              </span>
              <span>{fileCount(item)}</span>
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
                      <Show when={isFromMarket(item)}>
                        <button
                          class="link"
                          disabled={busy()}
                          title={t('skillMarket.update.hint')}
                          onClick={() => setPendingUpdate(item)}
                        >
                          {t('skillMarket.update')}
                        </button>
                      </Show>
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
          title={editingId() ? t('capability.skill.edit') : t('capability.skill.new')}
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

      <Show when={pendingUpdate()}>
        <ConfirmActionDialog
          title={t('skillMarket.update.title')}
          message={t('skillMarket.update.message', {
            name: pendingUpdate()!.name,
            repo: String(pendingUpdate()!.extra.originRepo ?? ''),
          })}
          confirmText={t('skillMarket.update')}
          onConfirm={() => void updateFromUpstream()}
          onClose={() => setPendingUpdate(null)}
        />
      </Show>

      <Show when={marketOpen()}>
        <SkillMarketDrawer
          existing={items()}
          onClose={() => setMarketOpen(false)}
          onInstalled={onInstalled}
        />
      </Show>

      <Show when={viewing()}>
        <CapabilityViewDialog
          kind="skill"
          item={viewing()!}
          onClose={() => setViewing(null)}
        />
      </Show>
    </div>
  );
}