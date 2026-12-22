import { createResource, createSignal, Show } from 'solid-js';

import { ConfirmActionDialog, Modal } from '../../components/Dialog';
import { Icon } from '../../components/Icons';
import { AsyncState } from '../../components/LoadingMask';
import { LocaleMenu } from '../../components/LocaleMenu';
import { t } from '../../i18n';
import { copyText } from '../../lib/copyText';
import { formatNumber, formatServerDateTime, parseServerUtc } from '../../lib/format';
import { profileViewUserId, setProfileViewUserId } from '../../lib/profileView';
import { showToast } from '../../stores/app';
import {
  changePassword,
  currentUser,
  deleteAccount,
  deleteUser,
  lockUser,
  resetPassword,
  setUserRole,
  unlockUser,
  updateDisplayName,
  userLabel,
} from '../../stores/auth';
import { Field, FormActions, TextField } from '../settings/Shared';
import { loadProfileSummary, type ProfileSummary } from './account';

/** 管理员未选择查看用户时作为资源键的占位值：不请求概览接口。 */
const NO_SELECTION = '__none__';

/**
 * 账号信息页：账号概览 + 本人资料维护 + 管理员对他人账号的管理操作。
 *
 * 概览数据来自 `/profile/summary`，查看对象由第二栏用户列表选择（profileViewUserId）；
 * 普通用户恒看自己。管理员选中他人时可重置密码、锁定/解锁、设角色与删除该账号；
 * 自己恒走本人改密/注销入口（不渲染管理操作区）。
 */
export function AccountInfoTab(props: { onUsersChanged?: () => void }) {
  const isAdmin = () => currentUser()?.isAdmin ?? false;
  const selectedUserId = () => profileViewUserId();

  /** 管理员在三栏模式下未选择用户时显示空态，等点击第二栏后再加载详情。 */
  const awaitingSelection = () => isAdmin() && selectedUserId() === null;

  /** 当前应展示的用户标识：用于丢弃切换用户瞬间残留的上一份概览数据。 */
  const expectedUserId = () => (isAdmin() ? selectedUserId() ?? '' : currentUser()?.userId ?? '');

  const [summary, { refetch: refetchSummary }] = createResource(
    () => (isAdmin() ? selectedUserId() ?? NO_SELECTION : ''),
    (key) => (key === NO_SELECTION ? Promise.resolve(null) : loadProfileSummary(key === '' ? null : key)),
  );
  const [displayName, setDisplayName] = createSignal(currentUser() ? userLabel(currentUser()!) : '');
  const [oldPassword, setOldPassword] = createSignal('');
  const [newPassword, setNewPassword] = createSignal('');
  const [confirmPassword, setConfirmPassword] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [passwordOpen, setPasswordOpen] = createSignal(false);
  const [deleteOpen, setDeleteOpen] = createSignal(false);
  const [deletePassword, setDeletePassword] = createSignal('');
  const [deleting, setDeleting] = createSignal(false);
  const [resetOpen, setResetOpen] = createSignal(false);
  const [resetResultOpen, setResetResultOpen] = createSignal(false);
  const [resetPasswordValue, setResetPasswordValue] = createSignal('');
  const [lockOpen, setLockOpen] = createSignal(false);
  const [deleteUserOpen, setDeleteUserOpen] = createSignal(false);

  const info = () => {
    const data = summary();
    if (!data || awaitingSelection()) return undefined;
    return data.userId === expectedUserId() ? data : undefined;
  };

  /** 显示名与密码共用一个保存动作：显示名有改动就更新，密码字段填了才校验并改密。 */
  const saveProfile = async (): Promise<void> => {
    const user = currentUser();
    if (!user) return;

    const name = displayName().trim();
    const nameChanged = name !== userLabel(user);
    const wantsPasswordChange = Boolean(oldPassword() || newPassword() || confirmPassword());
    if (!nameChanged && !wantsPasswordChange) {
      showToast(t('account.noChanges'));
      return;
    }
    if (wantsPasswordChange) {
      if (!oldPassword()) {
        showToast(t('account.errorCurrentRequired'), 'error');
        return;
      }
      if (newPassword().length < 8) {
        showToast(t('account.errorNewShort'), 'error');
        return;
      }
      if (newPassword() !== confirmPassword()) {
        showToast(t('account.errorMismatch'), 'error');
        return;
      }
    }

    setBusy(true);
    let error: string | null = null;
    if (nameChanged) {
      error = await updateDisplayName(name);
      if (!error) {
        const updated = currentUser();
        setDisplayName(updated ? userLabel(updated) : name);
      }
    }
    if (!error && wantsPasswordChange) {
      error = await changePassword(oldPassword(), newPassword());
      if (!error) {
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setPasswordOpen(false);
      }
    }
    setBusy(false);
    if (error) {
      showToast(error, 'error');
      return;
    }
    showToast(t(nameChanged && wantsPasswordChange ? 'account.updatedBoth' : nameChanged ? 'account.updatedName' : 'account.updatedPassword'), 'success');
  };

  /** 仅改密码：显示名由概览卡旁的保存动作处理，弹窗里不混两件事。 */
  const savePassword = async (): Promise<void> => {
    if (!oldPassword()) {
      showToast(t('account.errorCurrentRequired'), 'error');
      return;
    }
    if (newPassword().length < 8) {
      showToast(t('account.errorNewShort'), 'error');
      return;
    }
    if (newPassword() !== confirmPassword()) {
      showToast(t('account.errorMismatch'), 'error');
      return;
    }
    setBusy(true);
    const error = await changePassword(oldPassword(), newPassword());
    setBusy(false);
    if (error) {
      showToast(error, 'error');
      return;
    }
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordOpen(false);
    showToast(t('account.updatedPassword'), 'success');
  };

  const removeAccount = async (): Promise<void> => {
    if (!deletePassword()) {
      showToast(t('account.errorCurrentRequired'), 'error');
      return;
    }
    setDeleting(true);
    const error = await deleteAccount(deletePassword());
    setDeleting(false);
    if (error) {
      showToast(error, 'error');
      return;
    }
    window.location.reload();
  };

  const displayLabel = (value: ProfileSummary): string => value.displayName?.trim() || value.userName;
  const initial = (value: ProfileSummary): string => displayLabel(value).slice(0, 1).toUpperCase();

  /** 目标账号是否处于锁定状态（服务端 UTC 时间需按 UTC 解析）。 */
  const isLocked = (value: ProfileSummary): boolean => {
    const until = parseServerUtc(value.lockedUntil)?.getTime() ?? 0;
    return until > Date.now();
  };

  /** 管理操作成功后统一刷新概览与第二栏用户列表。 */
  const afterManaged = async (): Promise<void> => {
    await refetchSummary();
    props.onUsersChanged?.();
  };

  const doResetPassword = async (userId: string): Promise<void> => {
    setResetOpen(false);
    setBusy(true);
    try {
      const password = await resetPassword(userId);
      setResetPasswordValue(password);
      setResetResultOpen(true);
      showToast(t('profile.account.actionDone'), 'success');
      await afterManaged();
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const doLock = async (userId: string): Promise<void> => {
    setLockOpen(false);
    setBusy(true);
    try {
      const error = await lockUser(userId);
      if (error) {
        showToast(error, 'error');
        return;
      }
      showToast(t('profile.account.actionDone'), 'success');
      await afterManaged();
    } finally {
      setBusy(false);
    }
  };

  const doUnlock = async (userId: string): Promise<void> => {
    setBusy(true);
    try {
      await unlockUser(userId);
      showToast(t('profile.account.actionDone'), 'success');
      await afterManaged();
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const doToggleRole = async (userId: string, isAdminUser: boolean): Promise<void> => {
    setBusy(true);
    try {
      await setUserRole(userId, !isAdminUser);
      showToast(t('profile.account.actionDone'), 'success');
      await afterManaged();
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const doDeleteUser = async (userId: string): Promise<void> => {
    setDeleteUserOpen(false);
    setBusy(true);
    try {
      await deleteUser(userId);
      setProfileViewUserId(null);
      showToast(t('profile.account.actionDone'), 'success');
      props.onUsersChanged?.();
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const closeResetResult = (): void => {
    setResetResultOpen(false);
    setResetPasswordValue('');
  };

  return (
    <div class="settings-section">
      <Show when={awaitingSelection()}>
        <div class="profile-empty">
          <div class="profile-empty-icon">
            <Icon name="user" size={26} />
          </div>
          <div class="profile-empty-title">{t('profile.account.emptyTitle')}</div>
          <div class="profile-empty-sub">{t('profile.account.emptySub')}</div>
          <button class="btn" onClick={() => setProfileViewUserId(currentUser()?.userId ?? null)}>
            {t('profile.account.viewSelf')}
          </button>
        </div>
      </Show>

      <Show when={!awaitingSelection()}>
        <AsyncState
          loading={summary.loading}
          error={summary.error}
          onRetry={() => void refetchSummary()}
          mask={false}
        />

        <Show
          when={info()}
          fallback={summary.error || summary.loading ? null : <div class="placeholder-card">{t('common.loading')}</div>}
        >
        {(data) => (
          <>
            <div class="profile-account-card">
              <div class="profile-avatar">{initial(data())}</div>
              <div class="profile-account-main">
                <div class="profile-account-name">
                  {displayLabel(data())}
                  <Show when={data().isAdmin}>
                    <span class="badge badge-admin">{t('account.roleAdmin')}</span>
                  </Show>
                </div>
                <div class="profile-account-kv">
                  <div>
                    <span>{t('account.userName')}</span>
                    <b>{data().userName}</b>
                  </div>
                  <div>
                    <span>{t('profile.account.memberSince')}</span>
                    <b>{formatServerDateTime(data().createdAt) || '—'}</b>
                  </div>
                  <div>
                    <span>{t('profile.account.lastLogin')}</span>
                    <b>{formatServerDateTime(data().lastLoginAt) || t('profile.account.neverLoggedIn')}</b>
                  </div>
                  <div>
                    <span>{t('profile.account.sessionCount')}</span>
                    <b>{formatNumber(data().sessionCount)}</b>
                  </div>
                </div>
              </div>
            </div>

            <div class="stat-row" style={{ 'margin-top': '14px' }}>
              <div class="stat-card">
                <span class="stat-label">{t('settings.tab.workspace')}</span>
                <span class="stat-value">{formatNumber(data().workspaceCount)}</span>
              </div>
              <div class="stat-card">
                <span class="stat-label">{t('settings.tab.rule')}</span>
                <span class="stat-value">{formatNumber(data().ruleCount)}</span>
              </div>
              <div class="stat-card">
                <span class="stat-label">{t('settings.tab.skill')}</span>
                <span class="stat-value">{formatNumber(data().skillCount)}</span>
              </div>
              <div class="stat-card">
                <span class="stat-label">{t('settings.tab.mcp')}</span>
                <span class="stat-value">{formatNumber(data().mcpCount)}</span>
              </div>
              <div class="stat-card">
                <span class="stat-label">{t('settings.tab.gitCredentials')}</span>
                <span class="stat-value">{formatNumber(data().credentialCount)}</span>
              </div>
            </div>

            <Show when={!data().isSelf}>
              <div class="notice warn" style={{ 'margin-top': '14px' }}>
                {t('profile.account.otherReadOnly')}
              </div>
              <div class="settings-form" style={{ 'margin-top': '14px' }}>
                <div class="settings-form-head">
                  <span class="field-label">{t('profile.account.manageTitle')}</span>
                </div>
                <div class="field-hint" style={{ margin: '0 0 12px' }}>
                  {isLocked(data())
                    ? t('users.lockedUntil', { time: formatServerDateTime(data().lockedUntil) })
                    : t('users.normal')}
                </div>
                <div class="settings-actions">
                  <Show when={!data().isBuiltIn}>
                    <button class="btn" disabled={busy()} onClick={() => setResetOpen(true)}>
                      {t('profile.account.resetPassword')}
                    </button>
                    <button
                      class="btn"
                      disabled={busy()}
                      onClick={() => (isLocked(data()) ? void doUnlock(data().userId) : setLockOpen(true))}
                    >
                      {isLocked(data()) ? t('profile.account.unlock') : t('profile.account.lock')}
                    </button>
                    <Show when={currentUser()?.isBuiltIn}>
                      <button
                        class="btn"
                        disabled={busy()}
                        onClick={() => void doToggleRole(data().userId, data().isAdmin)}
                      >
                        {data().isAdmin ? t('profile.account.setNormal') : t('profile.account.setAdmin')}
                      </button>
                    </Show>
                    <button
                      class="btn danger"
                      disabled={busy()}
                      onClick={() => setDeleteUserOpen(true)}
                    >
                      {t('profile.account.delete')}
                    </button>
                  </Show>
                </div>
              </div>
            </Show>

            <div class="settings-form" style={{ 'margin-top': '18px' }}>
              <div class="settings-form-head">
                <span class="field-label">{t('account.title')}</span>
              </div>
              <div class="field-grid">
                <TextField label={t('account.userName')} value={data().userName} readOnly onInput={() => undefined} />
                <Show
                  when={data().isSelf}
                  fallback={
                    <TextField label={t('account.displayName')} value={displayLabel(data())} readOnly onInput={() => undefined} />
                  }
                >
                  <TextField
                    label={t('account.displayName')}
                    value={displayName()}
                    placeholder={data().userName}
                    hint={t('account.displayNameHint')}
                    autocomplete="off"
                    onInput={(value) => setDisplayName(value)}
                  />
                </Show>
                <TextField
                  label={t('account.userId')}
                  value={data().userId}
                  readOnly
                  hint={t('account.userIdHint')}
                  onInput={() => undefined}
                />
                <Field label={t('account.role')}>
                  <input
                    class="text-input"
                    type="text"
                    value={data().isAdmin ? t('account.roleAdmin') : t('account.roleUser')}
                    readOnly
                  />
                </Field>
                <div class="field">
                  <span class="field-label">{t('account.language')}</span>
                  <LocaleMenu variant="text" />
                  <span class="field-hint">{t('account.languageHint')}</span>
                </div>
              </div>

              <Show when={data().isSelf}>
                <FormActions>
                  <button class="btn" onClick={() => void saveProfile()} disabled={busy()}>
                    {t('common.save')}
                  </button>
                  <button
                    class="btn primary"
                    onClick={() => {
                      setOldPassword('');
                      setNewPassword('');
                      setConfirmPassword('');
                      setPasswordOpen(true);
                    }}
                  >
                    {t('account.changePassword')}
                  </button>
                </FormActions>
              </Show>
            </div>

            <Show when={data().isSelf && !data().isBuiltIn}>
              <div class="settings-form-head" style={{ 'margin-top': '26px' }}>
                <span class="field-label">{t('account.dangerZone')}</span>
              </div>
              <p class="field-hint" style={{ margin: '0 0 12px' }}>
                {t('account.deleteAccountHint')}
              </p>
              <div class="settings-actions">
                <button
                  class="btn danger"
                  onClick={() => {
                    setDeletePassword('');
                    setDeleteOpen(true);
                  }}
                >
                  {t('account.deleteAccount')}
                </button>
              </div>
            </Show>
          </>
        )}
        </Show>
      </Show>

      <Show when={passwordOpen()}>
        <Modal
          title={t('account.changePassword')}
          busy={busy()}
          onClose={() => setPasswordOpen(false)}
          footer={
            <>
              <button class="btn ghost" disabled={busy()} onClick={() => setPasswordOpen(false)}>
                {t('common.cancel')}
              </button>
              <button class="btn primary" disabled={busy()} onClick={() => void savePassword()}>
                {t('common.save')}
              </button>
            </>
          }
        >
          <div class="field-grid">
            <TextField
              label={t('account.currentPassword')}
              type="password"
              wide
              value={oldPassword()}
              hint={t('account.currentPasswordHint')}
              onInput={(value) => setOldPassword(value)}
            />
            <TextField
              label={t('account.newPassword')}
              type="password"
              value={newPassword()}
              hint={t('account.newPasswordHint')}
              onInput={(value) => setNewPassword(value)}
            />
            <TextField
              label={t('account.confirmPassword')}
              type="password"
              value={confirmPassword()}
              onInput={(value) => setConfirmPassword(value)}
            />
          </div>
        </Modal>
      </Show>

      <Show when={deleteOpen()}>
        <Modal
          title={t('account.deleteAccount')}
          busy={deleting()}
          onClose={() => setDeleteOpen(false)}
          footer={
            <>
              <button class="btn ghost" disabled={deleting()} onClick={() => setDeleteOpen(false)}>
                {t('common.cancel')}
              </button>
              <button class="btn danger" disabled={deleting()} onClick={() => void removeAccount()}>
                {t('account.deleteAccount')}
              </button>
            </>
          }
        >
          <p style={{ margin: '0 0 12px' }}>{t('account.deleteAccountConfirm')}</p>
          <TextField
            label={t('account.currentPassword')}
            type="password"
            value={deletePassword()}
            hint={t('account.deleteAccountPasswordHint')}
            autocomplete="current-password"
            onInput={(value) => setDeletePassword(value)}
          />
        </Modal>
      </Show>

      <Show when={resetOpen() && info()}>
        <ConfirmActionDialog
          title={t('profile.account.resetPassword')}
          message={t('profile.account.resetConfirm', { name: displayLabel(info()!) })}
          confirmText={t('profile.account.resetPassword')}
          onConfirm={() => void doResetPassword(info()!.userId)}
          onClose={() => setResetOpen(false)}
        />
      </Show>

      <Show when={lockOpen() && info()}>
        <ConfirmActionDialog
          title={t('profile.account.lock')}
          message={t('profile.account.lockConfirm', { name: displayLabel(info()!) })}
          confirmText={t('profile.account.lock')}
          onConfirm={() => void doLock(info()!.userId)}
          onClose={() => setLockOpen(false)}
        />
      </Show>

      <Show when={deleteUserOpen() && info()}>
        <ConfirmActionDialog
          title={t('profile.account.delete')}
          message={t('profile.account.deleteConfirm', { name: displayLabel(info()!) })}
          confirmText={t('common.confirmDelete')}
          onConfirm={() => void doDeleteUser(info()!.userId)}
          onClose={() => setDeleteUserOpen(false)}
        />
      </Show>

      <Show when={resetResultOpen()}>
        <Modal
          title={t('profile.account.resetResultTitle')}
          onClose={closeResetResult}
          footer={
            <>
              <button class="btn" onClick={() => void copyText(resetPasswordValue())}>
                {t('common.copy')}
              </button>
              <button class="btn primary" onClick={closeResetResult}>
                {t('common.close')}
              </button>
            </>
          }
        >
          <p style={{ margin: '0 0 10px' }}>{t('profile.account.resetResultHint')}</p>
          <input class="text-input" type="text" readOnly value={resetPasswordValue()} />
        </Modal>
      </Show>
    </div>
  );
}
