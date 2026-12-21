import { createEffect, createMemo, createSignal, onCleanup, Show } from 'solid-js';

import { t } from '../i18n';
import { workspaceColor, workspaceInitial } from '../lib/workspace';
import { sessions, workspaceName } from '../stores/app';
import { getChat } from '../stores/chats';
import { sessionStatus } from '../stores/sessionStatus';

import { Icon } from './Icons';

/** 跑马灯速度（px/s）与两份文本之间的空隙，用于把总位移换成动画时长。 */
const TAB_TITLE_SPEED = 36;
const TAB_TITLE_GAP = 48;

/**
 * 顶栏单个会话标签。
 *
 * 跑马灯测量按标签独立进行：每个标签自己判断标题是否放不下，自己写位移与时长；
 * 活动标签自动滚，非活动标签只在悬停时滚（由 styles.css 的选择器区分）。
 */
export function SessionTab(props: {
  sessionId: string;
  active: boolean;
  dragging: boolean;
  dropBefore: boolean;
  dropAfter: boolean;
  measureTick: number;
  onOpen: () => void;
  onPointerDown: (event: PointerEvent) => void;
  onContextMenu: (event: MouseEvent) => void;
  onClose: () => void;
}) {
  const chat = getChat(props.sessionId);
  const session = () => sessions().find((item) => item.sessionId === props.sessionId) ?? null;
  const workspaceId = () => session()?.workspaceId ?? null;
  const project = () => workspaceName(workspaceId()) || t('topbar.unnamedProject');
  const title = () => session()?.title || t('topbar.unnamedSession');
  const waitingKind = createMemo(() => {
    const kind = sessionStatus(props.sessionId)?.kind;
    return kind === 'waiting_approval' || kind === 'waiting_question' ? kind : null;
  });
  const waitingTitle = createMemo(() => {
    if (waitingKind() === 'waiting_approval') return t('topbar.waitingConfirm');
    if (waitingKind() === 'waiting_question') return t('topbar.waitingQuestion');
    return '';
  });

  // 每个标签独立测量标题溢出：改名或窗口尺寸变化后重测，写回自己的 CSS 变量
  const [titleOverflow, setTitleOverflow] = createSignal(false);
  let titleEl: HTMLSpanElement | undefined;

  createEffect(() => {
    // 依赖：会话改名（标题宽度会变）与窗口 resize（父组件递增 measureTick）后都要重测
    title();
    void props.measureTick;
    const frame = requestAnimationFrame(() => {
      const clip = titleEl;
      const text = clip?.querySelector<HTMLElement>('.session-tab-title-text');
      if (!clip || !text) {
        setTitleOverflow(false);
        return;
      }
      // 容器宽度由标签决定，与文本长度无关；只量首份文本，比较结果稳定
      const overflow = text.offsetWidth > clip.clientWidth + 1;
      if (overflow) {
        const distance = text.offsetWidth + TAB_TITLE_GAP;
        clip.style.setProperty('--tab-title-marquee-distance', `${distance}px`);
        clip.style.setProperty(
          '--tab-title-marquee-duration',
          `${Math.max(4, Math.round(distance / TAB_TITLE_SPEED))}s`,
        );
      }
      setTitleOverflow(overflow);
    });
    onCleanup(() => cancelAnimationFrame(frame));
  });

  return (
    <div
      class="session-tab"
      classList={{
        active: props.active,
        'is-marquee': titleOverflow(),
        dragging: props.dragging,
        'drop-before': props.dropBefore,
        'drop-after': props.dropAfter,
        'is-waiting-approval': waitingKind() === 'waiting_approval',
        'is-waiting-question': waitingKind() === 'waiting_question',
      }}
      data-session-id={props.sessionId}
      title={`${project()} / ${title()}${waitingTitle() ? ` · ${waitingTitle()}` : ''}`}
      onPointerDown={props.onPointerDown}
      onContextMenu={props.onContextMenu}
    >
      <button class="session-tab-main" onClick={props.onOpen}>
        <span class="ws-badge sm tab-project-badge" style={{ background: workspaceColor(workspaceId()) }}>
          {workspaceInitial(project())}
          <Show when={waitingKind()}>
            <span class={`tab-status-dot ${waitingKind()}`} aria-hidden="true" />
          </Show>
        </span>
        <span class="session-tab-title" ref={titleEl}>
          <span class="session-tab-title-track">
            <span class="session-tab-title-text">{title()}</span>
            {/* 第二份文本只在跑马灯开启时渲染，否则短标题尾部会露出重复内容 */}
            <Show when={titleOverflow()}>
              <span class="session-tab-title-text" aria-hidden="true">
                {title()}
              </span>
            </Show>
          </span>
        </span>
        <Show when={chat.streaming() && !waitingKind()}>
          <span class="tab-activity" title={t('topbar.running')} />
        </Show>
      </button>
      <button
        class="session-tab-close"
        title={t('topbar.closeTab')}
        onClick={(event) => {
          event.stopPropagation();
          props.onClose();
        }}
      >
        <Icon name="close" size={12} />
      </button>
    </div>
  );
}
