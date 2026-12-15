import { createSignal, Show } from 'solid-js';

import { ConfirmActionDialog, TextPromptDialog } from './Dialog';
import { Icon } from './Icons';
import { PopMenu, menuAt } from './PopMenu';
import { truncate } from '../lib/format';
import { exportSession } from '../lib/sessionExport';
import { clearSessionMessages, deleteSession, renameSession, showToast } from '../stores/app';
import { dropChat, peekChat } from '../stores/chats';
import { t } from '../i18n';

type RowAction =
  | { kind: 'rename'; sessionId: string; title: string }
  | { kind: 'clear'; sessionId: string; title: string; messageCount: number | null }
  | { kind: 'delete'; sessionId: string; title: string };

/**
 * 清空消息的确认文案：条数与「是否正在生成」都会影响后果，必须写清。
 * 菜单与 /clear 命令共用，单点维护。
 */
export function buildClearWarning(count: number | null | undefined, streaming: boolean): string {
  const head = count != null && count > 0 ? t('chat.clearWarningCount', { count }) : t('chat.clearWarning');
  return streaming ? t('chat.clearWarningStreaming', { head }) : head;
}

/**
 * 会话行的「更多」菜单 + 重命名 / 清空 / 删除对话框。
 *
 * 菜单五项（重命名 / 导出会话 / ─ / 清空消息 / 删除会话）是全部入口的唯一来源：
 * 左栏二级菜单、右栏会话列表、对话页头部「···」共用。浮层由调用方在页面级渲染
 * （`render()`），不要塞进可点击的行里——否则菜单与遮罩的点击会冒泡成「打开会话」。
 */
export function createSessionActions(options?: {
  /** 删除成功后的收尾（如对话页跳回会话列表）；列表侧不传。 */
  onAfterDelete?: (sessionId: string) => void;
}) {
  const [menu, setMenu] = createSignal<{
    x: number;
    y: number;
    sessionId: string;
    title: string;
    messageCount: number | null;
  } | null>(null);
  const [dialog, setDialog] = createSignal<RowAction | null>(null);

  function openMenu(
    event: MouseEvent,
    session: { sessionId: string; title?: string | null; messageCount?: number | null },
  ): void {
    event.stopPropagation();
    event.preventDefault();
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    // 5 个条目 + 1 条分隔线：单条约 37px、外壳约 12px、分隔线约 7px
    const position = menuAt(rect, { width: 172, height: 204, align: 'end' });
    setMenu({
      ...position,
      sessionId: session.sessionId,
      // 保留原始标题（空标题为空串）：重命名框不该预填「未命名会话」这种占位文案，
      // 否则用户直接保存会把占位文案写成真标题。占位只在删除提示里补。
      title: session.title ?? '',
      messageCount: session.messageCount ?? null,
    });
  }

  function render() {
    return (
      <>
        <Show when={menu()}>
          {(item) => (
            <PopMenu
              style={{ left: `${item().x}px`, top: `${item().y}px`, 'min-width': '172px' }}
              onClose={() => setMenu(null)}
            >
              <button
                class="menu-item"
                onClick={() => {
                  const target = item();
                  setMenu(null);
                  setDialog({ kind: 'rename', sessionId: target.sessionId, title: target.title });
                }}
              >
                <Icon name="pencil" size={15} />
                {t('common.rename')}
              </button>
              <button
                class="menu-item"
                onClick={() => {
                  const target = item();
                  setMenu(null);
                  void exportSession(target.sessionId)
                    .then(() => showToast(t('chat.exported'), 'success'))
                    .catch((error: unknown) => showToast((error as Error).message, 'error'));
                }}
              >
                <Icon name="download" size={15} />
                {t('chat.exportSession')}
              </button>
              <div class="ws-menu-sep" />
              <button
                class="menu-item"
                onClick={() => {
                  const target = item();
                  setMenu(null);
                  setDialog({
                    kind: 'clear',
                    sessionId: target.sessionId,
                    title: target.title,
                    messageCount: target.messageCount,
                  });
                }}
              >
                <Icon name="refresh" size={15} />
                {t('chat.clearMessages')}
              </button>
              <button
                class="menu-item"
                onClick={() => {
                  const target = item();
                  setMenu(null);
                  setDialog({ kind: 'delete', sessionId: target.sessionId, title: target.title });
                }}
              >
                <Icon name="trash" size={15} />
                {t('chat.deleteSession')}
              </button>
            </PopMenu>
          )}
        </Show>

        <Show when={dialog()?.kind === 'rename' ? (dialog() as Extract<RowAction, { kind: 'rename' }>) : null}>
          {(action) => (
            <TextPromptDialog
              title={t('sessionList.renameTitle')}
              label={t('sessionList.renameLabel')}
              initialValue={action().title}
              confirmText={t('common.save')}
              onClose={() => setDialog(null)}
              onConfirm={(value) => {
                const target = action().sessionId;
                setDialog(null);
                void renameSession(target, value);
              }}
            />
          )}
        </Show>

        <Show when={dialog()?.kind === 'clear' ? (dialog() as Extract<RowAction, { kind: 'clear' }>) : null}>
          {(action) => (
            <ConfirmActionDialog
              title={t('chat.clearMessages')}
              message={buildClearWarning(action().messageCount, peekChat(action().sessionId)?.streaming() ?? false)}
              confirmText={t('chat.clearMessages')}
              onClose={() => setDialog(null)}
              onConfirm={() => {
                const target = action().sessionId;
                setDialog(null);
                void clearSessionMessages(target);
              }}
            />
          )}
        </Show>

        <Show when={dialog()?.kind === 'delete' ? (dialog() as Extract<RowAction, { kind: 'delete' }>) : null}>
          {(action) => (
            <ConfirmActionDialog
              title={t('sessionList.deleteTitle')}
              message={t('sessionList.deleteMessage', {
                name: truncate(action().title || t('topbar.unnamedSession'), 40),
              })}
              onClose={() => setDialog(null)}
              onConfirm={() => {
                const target = action().sessionId;
                setDialog(null);
                void deleteSession(target).then((ok) => {
                  if (!ok) return;
                  dropChat(target);
                  options?.onAfterDelete?.(target);
                });
              }}
            />
          )}
        </Show>
      </>
    );
  }

  return { openMenu, render };
}
