import { Show } from 'solid-js';

import { t } from '../i18n';
import { sessionStatus, type SessionLiveStatus } from '../stores/sessionStatus';
import { Icon } from './Icons';

/**
 * 左侧会话列表中的实时状态胶囊（方案 A）。
 * 状态来自全局 sessionStatus Map，不直接订阅聊天消息流。
 */
export function SessionStatusPill(props: { sessionId: string }) {
  const labelFor = (status: SessionLiveStatus): string => {
    if (status.kind === 'running') return t('sidebar.session.running');
    if (status.kind === 'waiting_approval') return t('sidebar.session.waitingApproval');
    return t('sidebar.session.waitingQuestion');
  };

  const titleFor = (status: SessionLiveStatus): string => {
    if (status.kind === 'running') return t('sidebar.session.runningTitle');
    if (status.kind === 'waiting_approval') {
      return t('sidebar.session.approvalTitle', { tool: status.toolName ?? 'Bash' });
    }
    return t('sidebar.session.questionTitle', { count: status.questionCount ?? 1 });
  };

  return (
    <Show when={sessionStatus(props.sessionId)} keyed>
      {(status) => (
        <span
          class={`side-session-status ${status.kind}`}
          role="status"
          aria-label={titleFor(status)}
          title={titleFor(status)}
        >
          {status.kind === 'running' ? (
            <span class="side-session-status-spinner" aria-hidden="true" />
          ) : (
            <Icon
              name={status.kind === 'waiting_approval' ? 'shield' : 'help'}
              size={11}
              class="side-session-status-icon"
            />
          )}
          <span class="side-session-status-label">{labelFor(status)}</span>
        </span>
      )}
    </Show>
  );
}
