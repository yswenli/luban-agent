import { createMemo, createResource, createSignal, For, Show } from 'solid-js';

import { CapabilityViewDialog } from '../../components/CapabilityViewDialog';
import { ConfirmActionDialog, Modal } from '../../components/Dialog';
import { Icon } from '../../components/Icons';
import { AsyncState, LoadingMask } from '../../components/LoadingMask';
import { McpImportDrawer } from '../../components/McpImportDrawer';
import { capabilityApi, downloadText } from '../../lib/capability';
import type { CapabilityItem, CapabilityVisibilityValue } from '../../lib/types';
import { t } from '../../i18n';
import { OwnerBadge } from './OwnerBadge';
import { VisibilityBadge } from './VisibilityBadge';

/** MCP 编辑表单的可编辑字段。 */
interface McpDraft {
  name: string;
  description: string;
  transport: string;
  command: string;
  url: string;
  args: string;
  headers: string;
  environment: string;
  visibility: CapabilityVisibilityValue;
  enabled: boolean;
  ownerUserId: string;
}

const emptyDraft = (): McpDraft => ({
  name: '',
  description: '',
  transport: 'stdio',
  command: '',
  url: '',
  args: '[]',
  headers: '{}',
  environment: '{}',
  visibility: 'private',
  enabled: true,
  ownerUserId: '',
});

/**
 * MCP 页。
 *
 * 列：传输 / 目标 / 归属 / 可见性 / 启用。与规则、技能分开成表：
 * MCP 的核心字段是传输方式与启动目标，规则与技能都没有这组概念。
 *
 * 敏感值：请求头与环境变量含令牌，服务端返回的是逐键脱敏后的 JSON（值为 ******）。
 * 提交时值为占位符的键由服务端沿用库中原值，界面不需要（也不应）缓存明文。
 */
export function McpTab() {
  const [draft, setDraft] = createSignal<McpDraft | null>(null);
  const [editingId, setEditingId] = createSignal<number>(0);
  const [pendingDelete, setPendingDelete] = createSignal<CapabilityItem | null>(null);
  const [viewing, setViewing] = createSignal<CapabilityItem | null>(null);
  const [listError, setListError] = createSignal('');
  const [draftError, setDraftError] = createSignal('');
  const [submitting, setSubmitting] = createSignal(false);
  const [notice, setNotice] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [reloadKey, setReloadKey] = createSignal(0);
  const [importOpen, setImportOpen] = createSignal(false);
  let importInput!: HTMLInputElement;

  const [list, { refetch }] = createResource(() => reloadKey(), () => capabilityApi.list('mcp'));

  const [owners] = createResource(async () => (list()?.isAdmin ? capabilityApi.owners() : []));

  const isAdmin = () => list()?.isAdmin ?? false;

  const items = createMemo(() => list()?.items ?? []);

  const reload = async () => {
    setReloadKey((value) => value + 1);
    await refetch();
  };

  const isBuiltin = (item: CapabilityItem) => String(item.extra.source ?? '') === 'builtin';

  const reportError = (err: unknown) => setListError(err instanceof Error ? err.message : String(err));

  const importMcp = async (event: Event) => {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    setBusy(true);
    setListError('');
    setNotice('');
    try {
      const result = await capabilityApi.importMcp(await file.text());
      setNotice(t('capability.importMcpDone', {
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

  const exportMcp = async () => {
    setBusy(true);
    setListError('');
    setNotice('');
    try {
      const result = await capabilityApi.exportMcp();
      downloadText(result.fileName, result.content);
      setNotice(t('capability.exportDone'));
    } catch (err) {
      reportError(err);
    } finally {
      setBusy(false);
    }
  };

  /** 内置 MCP（如后续 seed 进表）全局生效：管理员只改启停。 */
  const toggleBuiltin = async (item: CapabilityItem) => {
    setBusy(true);
    setListError('');
    setNotice('');
    try {
      await capabilityApi.save('mcp', {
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
      transport: String(item.extra.transport ?? 'stdio'),
      command: String(item.extra.command ?? ''),
      url: String(item.extra.url ?? ''),
      args: prettyJson(item.extra.args),
      headers: prettyJson(item.extra.headers),
      environment: prettyJson(item.extra.environment),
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

    for (const [label, raw] of [
      [t('capability.mcp.col.args'), current.args],
      [t('capability.mcp.col.headers'), current.headers],
      [t('capability.mcp.col.environment'), current.environment],
    ] as const) {
      if (raw.trim() && !isJson(raw)) {
        setDraftError(t('capability.mcp.invalidJson', { field: label }));
        return;
      }
    }

    setSubmitting(true);
    setDraftError('');
    try {
      await capabilityApi.save('mcp', {
        id: editingId(),
        name: current.name.trim(),
        description: current.description.trim() || null,
        visibility: current.visibility,
        enabled: current.enabled,
        ownerUserId: current.ownerUserId.trim() || null,
        extra: {
          transport: current.transport.trim() || null,
          command: current.command.trim() || null,
          url: current.url.trim() || null,
          args: current.args.trim() || null,
          headers: current.headers.trim() || null,
          environment: current.environment.trim() || null,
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
      await capabilityApi.remove('mcp', target.id);
      await reload();
    } catch (err) {
      setListError(err instanceof Error ? err.message : String(err));
    }
  };

  /** 目标列：stdio 显示命令，http/sse 显示地址。 */
  const target = (item: CapabilityItem): string => {
    const command = String(item.extra.command ?? '');
    const url = String(item.extra.url ?? '');
    return command || url || '—';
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
            onChange={(event) => void importMcp(event)}
          />
          <button class="btn ghost" disabled={busy()} onClick={() => importInput.click()}>
            {t('capability.importMcp')}
          </button>
          <button class="btn ghost" disabled={busy()} onClick={() => void exportMcp()}>
            {t('capability.exportMcp')}
          </button>
          <button class="btn primary" onClick={() => setImportOpen(true)}>
            <Icon name="mcp" size={15} />
            {t('capability.mcp.market.open')}
          </button>
          <button class="btn" onClick={openCreate}>
            <Icon name="plus" size={15} />
            {t('capability.mcp.new')}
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
        <div class="table-head capability-mcp-row">
          <span>{t('capability.col.name')}</span>
          <span>{t('capability.mcp.col.transport')}</span>
          <span>{t('capability.mcp.col.target')}</span>
          <span>{t('capability.col.owner')}</span>
          <span>{t('capability.col.visibility')}</span>
          <span>{t('capability.col.enabled')}</span>
          <span>{t('capability.col.actions')}</span>
        </div>
        <For
          each={items()}
          fallback={
            <Show when={!list.loading}>
              <div class="empty">{t('capability.mcp.empty')}</div>
            </Show>
          }
        >
          {(item) => (
            <div class="table-row capability-mcp-row">
              <span class="cell-strong" title={item.description ?? ''}>
                {item.name}
              </span>
              <span class="cell-mono">{String(item.extra.transport ?? '—')}</span>
              <span class="cell-mono" title={target(item)}>
                {target(item)}
              </span>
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
          title={editingId() ? t('capability.mcp.edit') : t('capability.mcp.new')}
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
              <label class="form-label">{t('capability.mcp.col.transport')}</label>
              <select
                class="input"
                value={draft()!.transport}
                onChange={(event) => setDraft({ ...draft()!, transport: event.currentTarget.value })}
              >
                <option value="stdio">stdio</option>
                <option value="http">http</option>
                <option value="sse">sse</option>
              </select>
            </div>
            <Show when={draft()!.transport === 'stdio'}>
              <div class="form-row">
                <label class="form-label">{t('capability.mcp.col.command')}</label>
                <input
                  class="input cell-mono"
                  value={draft()!.command}
                  onInput={(event) => setDraft({ ...draft()!, command: event.currentTarget.value })}
                />
              </div>
            </Show>
            <Show when={draft()!.transport !== 'stdio'}>
              <div class="form-row">
                <label class="form-label">{t('capability.mcp.col.url')}</label>
                <input
                  class="input cell-mono"
                  value={draft()!.url}
                  onInput={(event) => setDraft({ ...draft()!, url: event.currentTarget.value })}
                />
              </div>
            </Show>
            <div class="form-row">
              <label class="form-label">{t('capability.mcp.col.args')}</label>
              <textarea
                class="input cell-mono"
                rows={3}
                value={draft()!.args}
                onInput={(event) => setDraft({ ...draft()!, args: event.currentTarget.value })}
              />
            </div>
            <div class="form-row">
              <label class="form-label">{t('capability.mcp.col.headers')}</label>
              <textarea
                class="input cell-mono"
                rows={3}
                value={draft()!.headers}
                onInput={(event) => setDraft({ ...draft()!, headers: event.currentTarget.value })}
              />
              <div class="form-hint">{t('capability.mcp.maskedHint')}</div>
            </div>
            <div class="form-row">
              <label class="form-label">{t('capability.mcp.col.environment')}</label>
              <textarea
                class="input cell-mono"
                rows={3}
                value={draft()!.environment}
                onInput={(event) => setDraft({ ...draft()!, environment: event.currentTarget.value })}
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

      <Show when={importOpen()}>
        <McpImportDrawer
          existing={items()}
          onClose={() => setImportOpen(false)}
          onImported={(saved) => {
            // 先关导入抽屉再开编辑弹窗，避免两个 Modal 叠加导致一次 Esc 连关两层
            setImportOpen(false);
            setNotice(t('capability.mcp.market.added', { name: saved.name }));
            void reload().then(() => openEdit(saved));
          }}
        />
      </Show>

      <Show when={viewing()}>
        <CapabilityViewDialog
          kind="mcp"
          item={viewing()!}
          onClose={() => setViewing(null)}
        />
      </Show>
    </div>
  );
}

/**
 * 把服务端返回的 JSON 字符串格式化成缩进文本，便于在文本框里编辑。
 * 非 JSON 或空值原样返回，避免把历史脏数据变成解析异常。
 */
function prettyJson(raw: unknown): string {
  if (raw === null || raw === undefined) return '{}';
  const text = String(raw);
  if (!text.trim()) return '{}';

  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}

/** 判断字符串是否为合法 JSON。 */
function isJson(raw: string): boolean {
  try {
    JSON.parse(raw);
    return true;
  } catch {
    return false;
  }
}