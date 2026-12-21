import { createSignal, onMount, Show } from 'solid-js';

import { copyText } from '../../lib/copyText';
import { formatDayCount, formatServerDateTime } from '../../lib/format';
import { showToast } from '../../stores/app';
import { createInvite, deleteInvite, listInvites, revokeInvite, type InviteCode } from '../../stores/auth';
import { FormActions, SelectField, SettingsPane, TextField } from './Shared';
import { t } from '../../i18n';

/** 可选有效期：与服务端 1–30 天的限制对齐，只暴露常用档位。 */
const VALID_DAYS = [1, 3, 7, 14, 30];

/**
 * 邀请码页（仅管理员）：生成、查看与作废注册邀请码。
 *
 * 邀请码一次有效（用于注册即失效），过期时间按天计算；作废只对未使用的码有意义，
 * 已使用的码保留在列表里用于追溯是谁注册的。
 */
export function InviteTab() {
  const [items, setItems] = createSignal<InviteCode[]>([]);
  const [activeCode, setActiveCode] = createSignal<string | null>(null);
  const [validDays, setValidDays] = createSignal('7');
  const [busy, setBusy] = createSignal(false);
  // 邀请码列表首屏为空数组，不加加载态会被误认为「一个码都没有」
  const [loading, setLoading] = createSignal(true);
  const [loadError, setLoadError] = createSignal<string | null>(null);

  const active = () => items().find((item) => item.code === activeCode()) ?? null;

  const statusText = (invite: InviteCode): string =>
    invite.usedBy ? t('invite.used') : invite.expired ? t('invite.expired') : t('invite.unused');

  /** 使用者 + 使用时间；时间缺失时只显示标识，避免拖出空的分隔符。 */
  const usedText = (invite: InviteCode): string => {
    if (!invite.usedBy) return '—';
    const at = formatServerDateTime(invite.usedAt);
    return at ? `${invite.usedBy} · ${at}` : invite.usedBy;
  };

  const entries = () =>
    items().map((invite) => ({
      key: invite.code,
      label: invite.code,
      sub: invite.usedBy
        ? `${statusText(invite)} · ${invite.usedBy}`
        : invite.expired
          ? statusText(invite)
          : t('invite.expiresAtSuffix', { status: statusText(invite), time: formatServerDateTime(invite.expiresAt) }),
    }));

  const reload = async (keep?: string | null): Promise<void> => {
    setLoading(true);
    setLoadError(null);
    try {
      const list = await listInvites();
      setItems(list);
      const next = keep ?? activeCode();
      const selected =
        list.find((item) => item.code === next) ??
        list.find((item) => !item.usedBy && !item.expired) ??
        list[0] ??
        null;
      setActiveCode(selected?.code ?? null);
    } catch (error) {
      setLoadError((error as Error).message || t('common.loadFailed'));
    } finally {
      setLoading(false);
    }
  };

  onMount(() => void reload());

  const create = async (): Promise<void> => {
    setBusy(true);
    try {
      const invite = await createInvite(Number(validDays()));
      showToast(t('invite.created', { code: invite.code }), 'success');
      await reload(invite.code);
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const revoke = async (): Promise<void> => {
    const code = activeCode();
    if (!code) return;
    if (!window.confirm(t('invite.revokeConfirm', { code }))) return;

    setBusy(true);
    try {
      await revokeInvite(code);
      showToast(t('invite.revoked'), 'success');
      await reload(null);
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  /**
   * 删除邀请码：与「作废」不同，已使用/已过期的码也能删。
   * 删除后列表不再展示，服务端保留软删除标记；已使用的记录会失去追溯入口，确认框里明确提示。
   */
  const remove = async (code: string): Promise<void> => {
    const invite = items().find((item) => item.code === code);
    if (!invite) return;

    const usedNote = invite.usedBy
      ? t('invite.usedDeleteNote', { user: invite.usedBy })
      : t('invite.deleteNote');
    if (!window.confirm(t('invite.deleteConfirm', { code: invite.code, note: usedNote }))) return;

    setBusy(true);
    try {
      await deleteInvite(invite.code);
      showToast(t('invite.deleted'), 'success');
      await reload(null);
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  /** 邀请链接：域名/IP 与端口取当前页面，邀请码放查询参数，注册页读取后自动回填。 */
  const inviteLink = (code: string): string =>
    `${window.location.origin}/?invite=${encodeURIComponent(code)}`;

  return (
    <SettingsPane
      title={t('invite.title')}
      entries={entries()}
      activeKey={activeCode()}
      emptyText={t('invite.empty')}
      createLabel={t('common.new')}
      busy={busy()}
      loading={loading()}
      errorText={loadError()}
      onRetry={() => void reload()}
      onSelect={(key) => setActiveCode(key)}
      onCreate={() => setActiveCode(null)}
      onDelete={(key) => void remove(key)}
    >
      <Show
        when={active()}
        fallback={
          <>
            <div class="settings-form-head">
              <span class="field-label">{t('invite.generateTitle')}</span>
            </div>
            <div class="field-grid">
              <SelectField
                label={t('invite.validDays')}
                value={validDays()}
                options={VALID_DAYS.map((days) => ({ value: String(days), label: formatDayCount(days) }))}
                hint={t('invite.expireHint')}
                onChange={(value) => setValidDays(value)}
              />
            </div>
            <FormActions>
              <button class="btn primary" onClick={() => void create()} disabled={busy()}>
                {t('invite.generate')}
              </button>
            </FormActions>
          </>
        }
      >
        {(invite) => (
          <>
            <div class="field-grid">
              <TextField
                label={t('invite.code')}
                value={invite().code}
                readOnly
                wide
                hint={t('invite.codeHint')}
                onInput={() => undefined}
              />
              <TextField label={t('common.status')} value={statusText(invite())} readOnly onInput={() => undefined} />
              <TextField
                label={t('invite.expiresAt')}
                value={formatServerDateTime(invite().expiresAt)}
                readOnly
                onInput={() => undefined}
              />
              <TextField
                label={t('invite.creator')}
                value={invite().createdBy || '—'}
                readOnly
                onInput={() => undefined}
              />
              <TextField
                label={t('invite.usedBy')}
                value={usedText(invite())}
                readOnly
                onInput={() => undefined}
              />
            </div>
            <FormActions>
              <button class="btn" onClick={() => void copyText(invite().code)}>
                {t('invite.copyCode')}
              </button>
              <button class="btn" onClick={() => void copyText(inviteLink(invite().code))}>
                {t('invite.copyLink')}
              </button>
              <Show when={!invite().usedBy && !invite().expired}>
                <button class="btn danger" onClick={() => void revoke()} disabled={busy()}>
                  {t('invite.revoke')}
                </button>
              </Show>
            </FormActions>
          </>
        )}
      </Show>
    </SettingsPane>
  );
}