import { Show } from 'solid-js';

import { t } from '../i18n';
import { sessionStatus, type SessionLiveStatus } from '../stores/sessionStatus';
import { Icon } from './Icons';

/**
 * 左侧会话列表中的实时状态胶囊（方案 A）。
 * 状态来自全局 sessionStatus Map，不直接订阅聊天消息流。
 * 行内只展示状态图标（运行中为 spinner 动图），不渲染文字标签；tooltip 保留语义提示。
 */
export function SessionStatusPill(props: { sessionId: string }) {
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
          class={`side-session-status ${status.kind}${status.kind === 'running' ? ' bare' : ''}`}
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
        </span>
      )}
    </Show>
  );
}
