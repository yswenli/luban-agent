import { createEffect, createMemo, createSignal, For, Show } from 'solid-js';

import { ConfirmActionDialog } from '../../components/Dialog';
import { Icon } from '../../components/Icons';
import { t } from '../../i18n';
import { profileViewUserId } from '../../lib/profileView';
import { settingsApi } from '../../lib/settings';
import type { ConnectorItem, ConnectorProviderOption } from '../../lib/types';
import { showToast } from '../../stores/app';
import { currentUser } from '../../stores/auth';
import { CheckField, FormActions, SelectField, SettingsPane, TextField } from '../settings/Shared';

/** 表单里的键值行；`fixed` 表示已保存条目的凭据键（键不可改，值留空表示保持原值）。 */
interface KvRow {
  id: number;
  key: string;
  value: string;
  fixed?: boolean;
}

let rowSeq = 0;
const makeRow = (key = '', value = '', fixed = false): KvRow => ({ id: ++rowSeq, key, value, fixed });

/**
 * 连接器页：连接器实例的主从管理（列表 + 表单 + 参数 / 凭据 + 保存 / 删除 / 测试）。
 *
 * 普通用户看到本人 + 公开 / 内置条目（他人公开的只读）；管理员按第二栏选中用户视角管理其连接器。
 * 凭据只写不读：已保存的键只展示掩码与键名，输入留空表示不修改。
 */
export function ConnectorTab() {
  const admin = () => currentUser()?.isAdmin === true;
  const viewUserId = () => profileViewUserId();
  /** 管理员未选用户：不请求列表，显示统一空态。 */
  const awaitingSelection = () => admin() && viewUserId() === null;

  const [items, setItems] = createSignal<ConnectorItem[]>([]);
  const [providers, setProviders] = createSignal<ConnectorProviderOption[]>([]);
  const [activeKey, setActiveKey] = createSignal<string | null>(null);
  const [editingId, setEditingId] = createSignal(0);
  const [name, setName] = createSignal('');
  const [provider, setProvider] = createSignal('');
  const [description, setDescription] = createSignal('');
  const [visibility, setVisibility] = createSignal<string>('private');
  const [enabled, setEnabled] = createSignal(true);
  const [settingsRows, setSettingsRows] = createSignal<KvRow[]>([]);
  const [credentialRows, setCredentialRows] = createSignal<KvRow[]>([]);
  const [busy, setBusy] = createSignal(false);
  // 连接器列表与可连提供方都走接口，且切换查看用户会重载，需要明确的加载/失败提示
  const [loading, setLoading] = createSignal(true);
  const [loadError, setLoadError] = createSignal<string | null>(null);
  const [testing, setTesting] = createSignal(false);
  const [deleteOpen, setDeleteOpen] = createSignal(false);

  const active = createMemo(() => items().find((item) => String(item.id) === activeKey()) ?? null);
  const readOnly = () => !!active() && !active()!.canWrite;

  const fillForm = (item?: ConnectorItem): void => {
    if (item) {
      setEditingId(item.id);
      setName(item.name);
      setProvider(item.provider);
      setDescription(item.description ?? '');
      setVisibility(item.visibility);
      setEnabled(item.enabled);
      setSettingsRows(Object.entries(item.settings ?? {}).map(([key, value]) => makeRow(key, value ?? '')));
      setCredentialRows(item.credentialKeys.map((entry) => makeRow(entry.key, '', true)));
      return;
    }
    setEditingId(0);
    setName('');
    setProvider('');
    setDescription('');
    setVisibility('private');
    setEnabled(true);
    setSettingsRows([]);
    setCredentialRows([]);
  };

  const loadProviders = async (): Promise<void> => {
    if (providers().length > 0) return;
    try {
      setProviders(await settingsApi.connectorProviders());
    } catch (error) {
      showToast((error as Error).message, 'error');
    }
  };

  // 切换查看用户会并发重载列表：只认最后一次请求，迟到的响应不得覆盖新视角。
  let loadSeq = 0;

  const reload = async (prefer?: string): Promise<void> => {
    const seq = ++loadSeq;
    const owner = viewUserId();
    setLoading(true);
    setLoadError(null);
    try {
      const list = await settingsApi.listConnectors(owner);
      if (seq !== loadSeq) return;
      setItems(list);
      const wanted = prefer ?? activeKey();
      if (wanted === 'new' && !prefer) {
        return;
      }
      const matched = wanted ? list.find((item) => String(item.id) === wanted) : undefined;
      if (matched) {
        setActiveKey(String(matched.id));
        fillForm(matched);
      } else if (list.length > 0) {
        setActiveKey(String(list[0].id));
        fillForm(list[0]);
      } else {
        setActiveKey(null);
        fillForm();
      }
    } catch (error) {
      if (seq !== loadSeq) return;
      setLoadError((error as Error).message || t('common.loadFailed'));
    } finally {
      if (seq === loadSeq) setLoading(false);
    }
  };

  // 进入页面与切换选中用户时按当前视角重载；管理员未选用户时清空并等待选择
  createEffect(() => {
    viewUserId();
    if (awaitingSelection()) {
      loadSeq += 1;
      setItems([]);
      setActiveKey(null);
      fillForm();
      return;
    }
    void loadProviders();
    void reload();
  });

  const entries = () =>
    items().map((item) => {
      const suffix = [
        item.enabled ? '' : t('connector.disabled'),
        item.visibility !== 'private' ? t('connector.shared') : '',
      ]
        .filter(Boolean)
        .join(' · ');
      return {
        key: String(item.id),
        label: item.name,
        sub: suffix ? `${item.providerDisplayName} · ${suffix}` : item.providerDisplayName,
      };
    });

  const providerOptions = () => [
    { value: '', label: t('connector.providerPlaceholder') },
    ...providers().map((item) => ({ value: item.key, label: item.displayName })),
  ];

  const visibilityOptions = () => [
    { value: 'private', label: t('capability.visibility.private') },
    { value: 'public', label: t('capability.visibility.public') },
    ...(admin() ? [{ value: 'system', label: t('capability.visibility.system') }] : []),
  ];

  const selectEntry = (key: string): void => {
    setActiveKey(key);
    fillForm(items().find((item) => String(item.id) === key));
  };

  const startNew = (): void => {
    setActiveKey('new');
    fillForm();
  };

  const patchRow = (
    rows: KvRow[],
    setRows: (next: KvRow[]) => void,
    id: number,
    patch: Partial<KvRow>,
  ): void => {
    setRows(rows.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  };

  const collectSettings = (): Record<string, string | null> => {
    const result: Record<string, string | null> = {};
    for (const row of settingsRows()) {
      const key = row.key.trim();
      if (key) result[key] = row.value;
    }
    return result;
  };

  const collectCredentials = (): Record<string, string | null> => {
    const result: Record<string, string | null> = {};
    const instanceName = name().trim().toLowerCase();
    for (const row of credentialRows()) {
      const rawKey = row.key.trim();
      if (!rawKey || !row.value) continue;
      const key = rawKey.toLowerCase().startsWith('connector:')
        ? rawKey
        : `connector:${instanceName}:${rawKey.replace(/^:+/, '')}`;
      result[key] = row.value;
    }
    return result;
  };

  const save = async (): Promise<void> => {
    const nameValue = name().trim();
    if (!nameValue) {
      showToast(t('connector.requiredName'), 'error');
      return;
    }
    if (!provider()) {
      showToast(t('connector.requiredProvider'), 'error');
      return;
    }

    setBusy(true);
    try {
      const saved = await settingsApi.saveConnector({
        id: editingId(),
        name: nameValue,
        provider: provider(),
        description: description().trim() || null,
        enabled: enabled(),
        visibility: visibility() as ConnectorItem['visibility'],
        ownerUserId: viewUserId(),
        settings: collectSettings(),
        credentials: collectCredentials(),
      });
      await reload(String(saved.id));
      showToast(t('connector.saved'), 'success');
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const testConnection = async (): Promise<void> => {
    setTesting(true);
    try {
      const result = await settingsApi.testConnector({
        id: editingId(),
        name: name().trim() || null,
        provider: provider() || null,
        ownerUserId: viewUserId(),
        settings: collectSettings(),
      });
      if (result.ok) {
        showToast(t('connector.testOk', { count: String(result.mcpCount) }), 'success');
      } else {
        showToast(t('connector.testFail', { message: result.message }), 'error');
      }
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setTesting(false);
    }
  };

  const remove = async (): Promise<void> => {
    const item = active();
    if (!item) return;
    setDeleteOpen(false);
    setBusy(true);
    try {
      await settingsApi.deleteConnector(item.id, viewUserId());
      await reload();
      showToast(t('connector.deleted'), 'success');
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Show
      when={!awaitingSelection()}
      fallback={
        <div class="profile-empty">
          <div class="profile-empty-icon">
            <Icon name="connector" size={26} />
          </div>
          <div class="profile-empty-title">{t('profile.selectUser.title')}</div>
          <div class="profile-empty-sub">{t('profile.selectUser.sub')}</div>
        </div>
      }
    >
      <SettingsPane
        title={t('profile.tab.connector')}
        entries={entries()}
        activeKey={activeKey()}
        emptyText={t('connector.empty')}
        createLabel={t('connector.new')}
        busy={busy()}
        loading={loading()}
      errorText={loadError()}
      onRetry={() => void reload()}
      onSelect={selectEntry}
        onCreate={startNew}
      >
        <Show when={readOnly()}>
          <div class="notice" style={{ 'margin-bottom': '12px' }}>
            <Icon name="shield" size={16} />
            <span>{t('connector.readonly')}</span>
          </div>
        </Show>

        <fieldset
          disabled={readOnly()}
          style={{ border: '0', padding: '0', margin: '0', 'min-width': '0' }}
        >
          <div class="field-grid">
            <TextField
              label={t('connector.name')}
              value={name()}
              readOnly={editingId() > 0}
              autocomplete="off"
              onInput={(value) => setName(value)}
            />
            <SelectField
              label={t('connector.provider')}
              value={provider()}
              options={providerOptions()}
              disabled={readOnly()}
              onChange={(value) => setProvider(value)}
            />
            <TextField
              label={t('connector.description')}
              value={description()}
              autocomplete="off"
              onInput={(value) => setDescription(value)}
            />
            <SelectField
              label={t('connector.visibility')}
              value={visibility()}
              options={visibilityOptions()}
              disabled={readOnly()}
              onChange={(value) => setVisibility(value)}
            />
            <CheckField
              label={t('connector.enabled')}
              checked={enabled()}
              onChange={(value) => setEnabled(value)}
            />
          </div>

          <div class="settings-form-head" style={{ 'margin-top': '18px' }}>
            <span class="field-label">{t('connector.settings')}</span>
            <button
              class="btn ghost"
              type="button"
              disabled={readOnly()}
              onClick={() => setSettingsRows([...settingsRows(), makeRow()])}
            >
              <Icon name="plus" size={14} />
              {t('connector.settingsAdd')}
            </button>
          </div>
          <For each={settingsRows()}>
            {(row) => (
              <div class="connector-kv-row">
                <input
                  class="text-input"
                  type="text"
                  value={row.key}
                  placeholder="key"
                  autocomplete="off"
                  onInput={(event) => patchRow(settingsRows(), setSettingsRows, row.id, { key: event.currentTarget.value })}
                />
                <input
                  class="text-input"
                  type="text"
                  value={row.value}
                  placeholder="value"
                  autocomplete="off"
                  onInput={(event) => patchRow(settingsRows(), setSettingsRows, row.id, { value: event.currentTarget.value })}
                />
                <button
                  class="icon-btn"
                  type="button"
                  title={t('common.delete')}
                  disabled={readOnly()}
                  onClick={() => setSettingsRows(settingsRows().filter((item) => item.id !== row.id))}
                >
                  <Icon name="trash" size={14} />
                </button>
              </div>
            )}
          </For>

          <div class="settings-form-head" style={{ 'margin-top': '18px' }}>
            <span class="field-label">{t('connector.credential')}</span>
            <button
              class="btn ghost"
              type="button"
              disabled={readOnly()}
              onClick={() => setCredentialRows([...credentialRows(), makeRow()])}
            >
              <Icon name="plus" size={14} />
              {t('connector.credentialAdd')}
            </button>
          </div>
          <div class="field-hint" style={{ margin: '0 0 8px' }}>
            {t('connector.credentialKeep')}
          </div>
          <For each={credentialRows()}>
            {(row) => (
              <div class="connector-kv-row">
                <input
                  class="text-input"
                  type="text"
                  value={row.key}
                  placeholder={`connector:${name().trim().toLowerCase() || '<name>'}:token`}
                  autocomplete="off"
                  readOnly={row.fixed === true}
                  onInput={(event) => patchRow(credentialRows(), setCredentialRows, row.id, { key: event.currentTarget.value })}
                />
                <input
                  class="text-input"
                  type="password"
                  value={row.value}
                  placeholder={row.fixed ? '******' : ''}
                  autocomplete="new-password"
                  onInput={(event) => patchRow(credentialRows(), setCredentialRows, row.id, { value: event.currentTarget.value })}
                />
                <button
                  class="icon-btn"
                  type="button"
                  title={t('common.delete')}
                  disabled={readOnly()}
                  onClick={() => setCredentialRows(credentialRows().filter((item) => item.id !== row.id))}
                >
                  <Icon name="trash" size={14} />
                </button>
              </div>
            )}
          </For>
        </fieldset>

        <Show when={!readOnly()}>
          <FormActions>
            <button class="btn primary" disabled={busy() || testing()} onClick={() => void save()}>
              {busy() ? t('common.saving') : t('connector.save')}
            </button>
            <button class="btn" disabled={busy() || testing()} onClick={() => void testConnection()}>
              {testing() ? t('connector.testing') : t('connector.test')}
            </button>
            <Show when={active()}>
              <button class="btn danger" disabled={busy() || testing()} onClick={() => setDeleteOpen(true)}>
                {t('common.delete')}
              </button>
            </Show>
          </FormActions>
        </Show>
      </SettingsPane>

      <Show when={deleteOpen() && active()}>
        <ConfirmActionDialog
          title={t('connector.deleteTitle')}
          message={t('connector.deleteMessage', { name: active()!.name })}
          confirmText={t('common.confirmDelete')}
          onConfirm={() => void remove()}
          onClose={() => setDeleteOpen(false)}
        />
      </Show>
    </Show>
  );
}
