import { createSignal, onMount, Show } from 'solid-js';

import { ConfirmActionDialog } from '../../components/Dialog';
import { settingsApi } from '../../lib/settings';
import { showToast } from '../../stores/app';
import { FormActions, SettingsPane, TextField } from './Shared';
import { t } from '../../i18n';

/**
 * 工作区根目录页（仅管理员）：配置允许创建项目的本机目录白名单。
 *
 * 配置是机器级的，所有用户共用同一份列表：新建项目（含 git 克隆）只能落在这些根目录下。
 * 只约束「在哪里新建」——从列表移除某个根目录后，已经登记的工作区仍可切换与使用。
 */
export function RootsTab() {
  const [roots, setRoots] = createSignal<string[]>([]);
  const [draft, setDraft] = createSignal('');
  // 正在修改的根目录路径；null 表示新增
  const [editing, setEditing] = createSignal<string | null>(null);
  // 删除确认：待删除的根目录路径
  const [pendingDelete, setPendingDelete] = createSignal<string | null>(null);
  const [busy, setBusy] = createSignal(false);
  // 根目录列表首屏需要磁盘访问，大目录下可能可感知；失败要能重试
  const [loading, setLoading] = createSignal(true);
  const [loadError, setLoadError] = createSignal<string | null>(null);

  const reload = async (): Promise<void> => {
    setLoading(true);
    setLoadError(null);
    try {
      setRoots(await settingsApi.listWorkspaceRoots());
    } catch (error) {
      setLoadError((error as Error).message || t('common.loadFailed'));
    } finally {
      setLoading(false);
    }
  };

  onMount(() => void reload());

  /** 保存整份列表；成功返回 true，失败保留原列表并提示原因。 */
  const save = async (next: string[]): Promise<boolean> => {
    setBusy(true);
    try {
      setRoots(await settingsApi.saveWorkspaceRoots(next));
      showToast(t('roots.saved'), 'success');
      return true;
    } catch (error) {
      showToast((error as Error).message, 'error');
      await reload();
      return false;
    } finally {
      setBusy(false);
    }
  };

  /** 新增 / 修改前确认目录存在：不存在、是文件或无权限时服务端直接拒绝。 */
  const ensureDirectory = async (path: string): Promise<boolean> => {
    try {
      await settingsApi.checkWorkspaceRoot(path);
      return true;
    } catch (error) {
      showToast((error as Error).message, 'error');
      return false;
    }
  };

  /** 提交新增或修改：先查重、再确认目录存在，最后保存整份列表。 */
  const submit = async (): Promise<void> => {
    const value = draft().trim();
    if (!value) return;

    const original = editing();
    const others = original === null ? roots() : roots().filter((root) => root !== original);
    if (others.some((root) => root.toLowerCase() === value.toLowerCase())) {
      showToast(t('roots.duplicate'), 'error');
      return;
    }

    if (!(await ensureDirectory(value))) return;

    const next =
      original === null
        ? [...roots(), value]
        : roots().map((root) => (root === original ? value : root));
    if (await save(next)) {
      setDraft('');
      setEditing(null);
    }
  };

  const beginEdit = (root: string): void => {
    setEditing(root);
    setDraft(root);
  };

  const beginCreate = (): void => {
    setEditing(null);
    setDraft('');
  };

  const cancelEdit = (): void => {
    setEditing(null);
    setDraft('');
  };

  const requestRemove = (root: string): void => {
    if (roots().length <= 1) {
      showToast(t('roots.keepOne'), 'error');
      return;
    }
    setPendingDelete(root);
  };

  const confirmRemove = async (): Promise<void> => {
    const root = pendingDelete();
    if (!root) return;
    setPendingDelete(null);

    // 期间列表可能已变化，删除前再兜一次「至少保留一个」
    if (roots().length <= 1) {
      showToast(t('roots.keepOne'), 'error');
      return;
    }

    if (await save(roots().filter((item) => item !== root)) && editing() === root) {
      setEditing(null);
      setDraft('');
    }
  };

  const entries = () => roots().map((root) => ({ key: root, label: root, sub: t('roots.allowedNote') }));

  return (
    <>
      <SettingsPane
        title={t('roots.title')}
        entries={entries()}
        activeKey={editing()}
        emptyText={t('roots.empty')}
        createLabel={t('roots.newRoot')}
        onCreate={beginCreate}
        busy={busy()}
        loading={loading()}
      errorText={loadError()}
      onRetry={() => void reload()}
      onSelect={(key) => beginEdit(key)}
        onEdit={(key) => beginEdit(key)}
        onDelete={(key) => requestRemove(key)}
      >
        <div class="settings-form-head">
          <span class="field-label">{editing() ? t('roots.editRoot') : t('roots.newRoot')}</span>
        </div>
        <div class="field-grid">
          <TextField
            label={t('roots.absolutePath')}
            value={draft()}
            placeholder="D:\WorkBench\projects"
            wide
            hint={t('roots.absolutePathHint')}
            onInput={(value) => setDraft(value)}
          />
        </div>
        <FormActions>
          <button class="btn primary" onClick={() => void submit()} disabled={busy() || draft().trim().length === 0}>
            {editing() ? t('common.save') : t('common.add')}
          </button>
          <Show when={editing()}>
            <button class="btn ghost" onClick={cancelEdit} disabled={busy()}>
              {t('common.cancel')}
            </button>
          </Show>
        </FormActions>

        <Show when={roots().length > 0}>
          <div class="notice" style={{ 'margin-top': '12px' }}>
            <span>{t('roots.globalNote')}</span>
          </div>
        </Show>
      </SettingsPane>

      {/* 删除根目录：弹框确认后才真正保存 */}
      <Show when={pendingDelete()}>
        {(root) => (
          <ConfirmActionDialog
            title={t('common.delete')}
            message={t('roots.removeConfirm', { root: root() })}
            confirmText={t('common.delete')}
            onClose={() => setPendingDelete(null)}
            onConfirm={() => void confirmRemove()}
          />
        )}
      </Show>
    </>
  );
}
