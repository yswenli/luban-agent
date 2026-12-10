import { createEffect, createSignal, For, onCleanup, onMount, Show } from 'solid-js';

import { writeClipboard } from '../lib/clipboard';
import { beginDragSort } from '../lib/dragSort';
import { truncate } from '../lib/format';
import { openSession, openSessions, openSettings } from '../lib/router';
import { setThemePreference, themePreference, type ThemePreference } from '../lib/theme';
import { workspaceColor, workspaceInitial } from '../lib/workspace';
import { t, type MessageKey } from '../i18n';
import { activeProjectId, createSession, selectProject, sessions, showToast, workspaceName } from '../stores/app';
import { authStatus, currentUser, logout, shareInvite, userLabel } from '../stores/auth';
import { dropChat, getChat } from '../stores/chats';
import { closeSessions, moveSession, openSessionIds } from '../stores/tabs';

import { Icon } from './Icons';
import { LocaleMenu } from './LocaleMenu';
import { menuAt, PopMenu } from './PopMenu';

/** 跑马灯速度（px/s）与两份文本之间的空隙，用于把总位移换成动画时长。 */
const TAB_TITLE_SPEED = 36;
const TAB_TITLE_GAP = 48;

/** 主题菜单项：图标只用于区分选项，按钮本身始终是调色板。 */
const THEME_OPTIONS: { value: ThemePreference; label: MessageKey; icon: string }[] = [
  { value: 'follow', label: 'theme.follow', icon: 'monitor' },
  { value: 'dark', label: 'theme.dark', icon: 'moon' },
  { value: 'light', label: 'theme.light', icon: 'sun' },
];

/**
 * 全局顶栏：会话入口 + 已打开会话标签。
 *
 * 标签与路由解耦——切到首页/设置时标签仍在，点回去继续原会话；
 * 进行中的回合在标签上显示活动点（SSE 由全局会话池持有，不随页面卸载中断）。
 */
export function TopBar(props: { activeSessionId: string | null }) {
  const [creating, setCreating] = createSignal(false);
  const [themeMenu, setThemeMenu] = createSignal<{ x: number; y: number } | null>(null);
  const [userMenu, setUserMenu] = createSignal<{ x: number; y: number } | null>(null);
  const [tabMenu, setTabMenu] = createSignal<{ x: number; y: number; sessionId: string } | null>(null);
  const [draggingTab, setDraggingTab] = createSignal<string | null>(null);
  const [dropSlot, setDropSlot] = createSignal<number | null>(null);
  // 活动标签标题放不下时开启跑马灯；非活动标签保持截断，短标题不动
  const [titleOverflow, setTitleOverflow] = createSignal(false);
  const [measureTick, setMeasureTick] = createSignal(0);
  let tabsEl: HTMLDivElement | undefined;

  /** 复制个人邀请链接：任意角色可用；链接里的码被用掉后，下次点击自动换新。 */
  const copyInviteLink = async (): Promise<void> => {
    try {
      const invite = await shareInvite();
      const link = `${window.location.origin}/?invite=${encodeURIComponent(invite.code)}`;
      if (!(await writeClipboard(link))) {
        showToast(t('common.copyFailed'), 'error');
        return;
      }
      showToast(t('common.copied'), 'success');
    } catch (error) {
      showToast((error as Error).message, 'error');
    }
  };

  // 标签多到溢出时，把当前标签滚进可视区（新开的会话在末尾，不滚就看不见）
  createEffect(() => {
    const id = props.activeSessionId;
    if (!id || !tabsEl) return;
    tabsEl.querySelector<HTMLElement>(`[data-session-id="${CSS.escape(id)}"]`)
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });

  // 活动标签标题是否放不下：只有一个标签可能滚，所以这里量一次就够
  createEffect(() => {
    const id = props.activeSessionId;
    sessions(); // 会话改名后标称宽度会变，要重新量
    measureTick(); // 窗口尺寸变化后重新量
    if (!id || !tabsEl) return;
    const frame = requestAnimationFrame(() => {
      const tab = tabsEl?.querySelector<HTMLElement>(`[data-session-id="${CSS.escape(id)}"]`);
      const clip = tab?.querySelector<HTMLElement>('.session-tab-title');
      const text = clip?.querySelector<HTMLElement>('.session-tab-title-text');
      if (!clip || !text) {
        setTitleOverflow(false);
        return;
      }
      // 容器有固定 max-width，所以 clientWidth 不受文本长度影响，比较结果稳定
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

  onMount(() => {
    const onResize = () => setMeasureTick((tick) => tick + 1);
    window.addEventListener('resize', onResize);
    onCleanup(() => window.removeEventListener('resize', onResize));
  });

  // 鼠标滚轮只有纵向 delta，横向溢出容器不会自动滚动，这里把纵向滚动转成横向
  function onTabsWheel(event: WheelEvent): void {
    if (!tabsEl || event.deltaX || !event.deltaY) return;
    if (tabsEl.scrollWidth <= tabsEl.clientWidth) return;
    tabsEl.scrollLeft += event.deltaY;
    event.preventDefault();
  }

  async function createTab(): Promise<void> {
    if (creating()) return;
    setCreating(true);
    try {
      const sessionId = await createSession();
      if (sessionId) openSession(sessionId);
    } finally {
      setCreating(false);
    }
  }

  /** 关闭一批标签：一次持久化 + 逐个销毁本地实例；关掉当前标签时回落到相邻标签。 */
  function closeMany(sessionIds: readonly string[]): void {
    const drop = new Set(sessionIds);
    if (!drop.size) return;

    const list = openSessionIds();
    const activeId = props.activeSessionId;
    const activeIndex = activeId ? list.indexOf(activeId) : -1;
    const closingActive = activeIndex >= 0 && drop.has(activeId ?? '');

    closeSessions(drop);
    // 关标签只是本地离开：销毁本地实例并中止这条本地流；服务端轮次由 hub 继续跑，重开时自动续上
    for (const id of drop) dropChat(id);
    if (!closingActive) return;

    // 当前标签被关：优先落到右侧第一个存活标签，没有则往左找，都没有就回首页
    const rest = list.filter((id) => !drop.has(id));
    const right = rest.find((id) => list.indexOf(id) > activeIndex);
    const left = rest.filter((id) => list.indexOf(id) < activeIndex);
    const next = right ?? left[left.length - 1];
    if (next) openSession(next);
    else openSessions();
  }

  function closeTab(sessionId: string): void {
    closeMany([sessionId]);
  }

  /** 标签右键菜单：关闭当前 / 左侧全部 / 右侧全部 / 全部。 */
  function openTabMenu(event: MouseEvent, sessionId: string): void {
    event.preventDefault();
    event.stopPropagation();
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    setTabMenu({ ...menuAt(rect, { width: 208, height: 168 }), sessionId });
  }

  /** 右键菜单按被点中的标签拆出左 / 右两侧的关闭范围。 */
  const tabMenuLists = () => {
    const menu = tabMenu();
    if (!menu) return null;
    const list = openSessionIds();
    const index = list.indexOf(menu.sessionId);
    return {
      left: index > 0 ? list.slice(0, index) : [],
      right: index >= 0 ? list.slice(index + 1) : [],
      all: list,
    };
  };

  function closeFromMenu(sessionIds: readonly string[]): void {
    setTabMenu(null);
    closeMany(sessionIds);
  }

  /** 标签左右拖放排序：位移超过阈值才进入拖动，单击仍然是打开会话。 */
  function onTabPointerDown(event: PointerEvent, sessionId: string, index: number): void {
    // 关闭按钮自己响应点击，不参与排序
    if ((event.target as HTMLElement).closest('.session-tab-close')) return;
    beginDragSort({
      event,
      item: event.currentTarget as HTMLElement,
      container: tabsEl,
      itemSelector: '.session-tab',
      axis: 'x',
      index,
      onStart: () => setDraggingTab(sessionId),
      onSlot: setDropSlot,
      onDrop: (toIndex) => moveSession(sessionId, toIndex),
      onEnd: () => {
        setDraggingTab(null);
        setDropSlot(null);
      },
    });
  }

  return (
    <div class="app-topbar">
      <button
        class="icon-btn"
        title={t('topbar.home')}
        onClick={() => {
          // 回首页 = 回到全部会话：不清选中态的话，首页会继续显示上次那个项目
          selectProject(null);
          openSessions();
        }}
      >
        <Icon name="home" size={17} />
      </button>
      <div class="session-tabs" ref={(el) => (tabsEl = el)} onWheel={onTabsWheel}>
        <For each={openSessionIds()}>
          {(sessionId, index) => {
            const chat = getChat(sessionId);
            const session = () => sessions().find((item) => item.sessionId === sessionId) ?? null;
            const workspaceId = () => session()?.workspaceId ?? null;
            const project = () => workspaceName(workspaceId()) || t('topbar.unnamedProject');
            const title = () => session()?.title || t('topbar.unnamedSession');

            return (
              <div
                class="session-tab"
                classList={{
                  active: props.activeSessionId === sessionId,
                  'is-marquee': props.activeSessionId === sessionId && titleOverflow(),
                  dragging: draggingTab() === sessionId,
                  'drop-before': dropSlot() === index(),
                  'drop-after':
                    dropSlot() === openSessionIds().length && index() === openSessionIds().length - 1,
                }}
                data-session-id={sessionId}
                title={`${project()} / ${title()}`}
                onPointerDown={(event) => onTabPointerDown(event, sessionId, index())}
                onContextMenu={(event) => openTabMenu(event, sessionId)}
              >
                <button class="session-tab-main" onClick={() => openSession(sessionId)}>
                  <span class="ws-badge sm" style={{ background: workspaceColor(workspaceId()) }}>
                    {workspaceInitial(project())}
                  </span>
                  <span class="session-tab-title">
                    <Show
                      when={props.activeSessionId === sessionId}
                      fallback={truncate(title(), 18)}
                    >
                      <span class="session-tab-title-track">
                        <span class="session-tab-title-text">{title()}</span>
                        {/* 第二份文本只在跑马灯开启时渲染，否则短标题尾部会露出重复内容 */}
                        <Show when={titleOverflow()}>
                          <span class="session-tab-title-text" aria-hidden="true">
                            {title()}
                          </span>
                        </Show>
                      </span>
                    </Show>
                  </span>
                  <Show when={chat.streaming()}>
                    <span class="tab-activity" title={t('topbar.running')} />
                  </Show>
                  <Show when={chat.confirmation()}>
                    <span class="tab-attention" title={t('topbar.waitingConfirm')} />
                  </Show>
                </button>
                <button
                  class="session-tab-close"
                  title={t('topbar.closeTab')}
                  onClick={(event) => {
                    event.stopPropagation();
                    closeTab(sessionId);
                  }}
                >
                  <Icon name="close" size={12} />
                </button>
              </div>
            );
          }}
        </For>
      </div>

      {/* 标签右键菜单：关闭 / 左侧全部 / 右侧全部 / 全部 */}
      <Show when={tabMenu()}>
        {(menu) => (
          <PopMenu
            style={{ left: `${menu().x}px`, top: `${menu().y}px`, 'min-width': '208px' }}
            onClose={() => setTabMenu(null)}
          >
            <button class="menu-item" onClick={() => closeFromMenu([menu().sessionId])}>
              <Icon name="close" size={14} />
              <span>{t('workspacePanel.closeTab')}</span>
            </button>
            <button
              class="menu-item"
              disabled={!tabMenuLists()?.left.length}
              onClick={() => closeFromMenu(tabMenuLists()?.left ?? [])}
            >
              <Icon name="close" size={14} />
              <span>{t('workspacePanel.closeTabsLeft')}</span>
            </button>
            <button
              class="menu-item"
              disabled={!tabMenuLists()?.right.length}
              onClick={() => closeFromMenu(tabMenuLists()?.right ?? [])}
            >
              <Icon name="close" size={14} />
              <span>{t('workspacePanel.closeTabsRight')}</span>
            </button>
            <button class="menu-item" onClick={() => closeFromMenu(tabMenuLists()?.all ?? [])}>
              <Icon name="close" size={14} />
              <span>{t('workspacePanel.closeAllTabs')}</span>
            </button>
          </PopMenu>
        )}
      </Show>

      {/* 新建会话必须有归属项目：没选中项目（首页全部会话、知识库、设置等）就不提供入口 */}
      <Show when={activeProjectId()}>
        <button class="icon-btn" title={t('topbar.newSession')} disabled={creating()} onClick={() => void createTab()}>
          <Icon name="plus" size={17} />
        </button>
      </Show>

      <div class="spacer" />

      <Show when={currentUser()}>
        {(user) => (
          <>
            <button
              class="icon-btn user-chip"
              classList={{ active: userMenu() !== null }}
              title={`${userLabel(user())}${user().isAdmin ? t('topbar.adminSuffix') : ''}`}
              aria-label={t('topbar.account')}
              aria-haspopup="menu"
              aria-expanded={userMenu() !== null}
              onClick={(event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                setUserMenu(menuAt(rect, { width: 208, height: 184, align: 'end' }));
              }}
            >
              <span class="user-avatar">{(user().displayName || user().userName).slice(0, 1).toUpperCase()}</span>
            </button>

            <Show when={userMenu()}>
              {(position) => (
                <PopMenu
                  style={{ left: `${position().x}px`, top: `${position().y}px`, 'min-width': '208px' }}
                  onClose={() => setUserMenu(null)}
                >
                  <div class="menu-note" title={user().userName}>
                    <span class="menu-note-name">{userLabel(user())}</span>
                    <span class="menu-note-sub">
                      {user().userName}
                      {user().isAdmin ? t('topbar.adminSuffix') : ''}
                    </span>
                  </div>
                  <button
                    class="menu-item"
                    aria-disabled={!authStatus()?.allowRegistration}
                    onClick={() => {
                      setUserMenu(null);
                      // 不用 disabled：禁用元素收不到点击与悬停，提示出不来；改为点击后说明原因
                      if (!authStatus()?.allowRegistration) {
                        showToast(t('topbar.shareInviteUnavailable'), 'error');
                        return;
                      }
                      void copyInviteLink();
                    }}
                  >
                    <Icon name="copy" size={15} />
                    {t('topbar.shareInvite')}
                  </button>
                  <button
                    class="menu-item"
                    onClick={() => {
                      setUserMenu(null);
                      openSettings('account');
                    }}
                  >
                    <Icon name="key" size={15} />
                    {t('topbar.changePassword')}
                  </button>
                  <button class="menu-item" onClick={() => void logout()}>
                    <Icon name="arrow-left" size={15} />
                    {t('topbar.logout')}
                  </button>
                </PopMenu>
              )}
            </Show>
          </>
        )}
      </Show>

      <LocaleMenu />

      <button
        class="icon-btn"
        classList={{ active: themeMenu() !== null }}
        title={t('theme.title')}
        aria-label={t('theme.title')}
        aria-haspopup="menu"
        aria-expanded={themeMenu() !== null}
        onClick={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          setThemeMenu(menuAt(rect, { width: 176, height: 126, align: 'end' }));
        }}
      >
        <Icon name="palette" size={17} />
      </button>

      <Show when={themeMenu()}>
        {(position) => (
          <PopMenu
            style={{ left: `${position().x}px`, top: `${position().y}px`, 'min-width': '176px' }}
            onClose={() => setThemeMenu(null)}
          >
            <For each={THEME_OPTIONS}>
              {(option) => (
                <button
                  class="menu-item"
                  classList={{ active: themePreference() === option.value }}
                  onClick={() => {
                    setThemePreference(option.value);
                    setThemeMenu(null);
                  }}
                >
                  <Icon name={option.icon} size={15} />
                  {t(option.label)}
                  <Show when={themePreference() === option.value}>
                    <Icon name="check" size={14} class="menu-check" />
                  </Show>
                </button>
              )}
            </For>
          </PopMenu>
        )}
      </Show>
    </div>
  );
}