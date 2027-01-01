import { createEffect, createMemo, createSignal, For, onCleanup, onMount, Show, untrack } from 'solid-js';

import { ConfirmActionDialog, TextPromptDialog } from './Dialog';
import { Icon } from './Icons';
import { LoadingMask } from './LoadingMask';
import { NewProjectWizard } from './NewProjectWizard';
import { PopMenu, menuAt } from './PopMenu';
import { createSessionActions } from './SessionActions';
import { SessionStatusPill } from './SessionStatusPill';
import { beginDragSort } from '../lib/dragSort';
import { formatAbsoluteTime, formatRelative, truncate } from '../lib/format';
import { openAgents, openDraftSession, openPlugin, openPlugins, openSchedules, openSession, openSessions, openProfile, openWiki, useRoute } from '../lib/router';
import { settingsApi } from '../lib/settings';
import { sidebarCollapsed, sideWidth, toggleSidebarCollapsed, useNarrowViewport } from '../lib/sidebar';
import type { SessionSummary, Workspace } from '../lib/types';
import { workspaceColor, workspaceInitial } from '../lib/workspace';
import { currentUser } from '../stores/auth';
import {
  LLM_WIKI_TYPE,
  UNASSIGNED_PROJECT,
  consumeSearchFocus,
  createWorkspace,
  deleteWorkspace,
  expandedProjects,
  expandProject,
  moveProject,
  projectName,
  projectQuery,
  projectWorkspaces,
  refreshWorkspaces,
  renameWorkspace,
  revealProjectSessions,
  selectProject,
  selectedProjectId,
  sessionTitle,
  sessions,
  sessionsOfProject,
  setProjectQuery,
  showToast,
  toggleProjectExpanded,
  visibleProjects,
  visibleUnassigned,
} from '../stores/app';
import { dropChat } from '../stores/chats';
import { ensurePluginsLoaded, pluginPageEntries } from '../stores/plugins';
import { sessionStatus } from '../stores/sessionStatus';
import { t } from '../i18n';

/** 二级菜单里每个项目最多直接列出多少条会话，其余收进「查看全部」。 */
const SESSION_PREVIEW_LIMIT = 5;

/** 单击与双击的判定窗口：浏览器先派发 click 再派发 dblclick，得等过这段时间才能确认是单击。 */
const CLICK_OPEN_DELAY = 220;

type ProjectAction =
  | { kind: 'rename'; workspaceId: string; name: string }
  | { kind: 'share'; workspaceId: string; name: string }
  | { kind: 'unshare'; workspaceId: string; name: string }
  | { kind: 'delete'; workspaceId: string; name: string };

/** 项目行的悬浮说明：收起态没有项目名，得把名字补进 title。 */
function projectTitle(workspace: Workspace, collapsed: boolean): string {
  return collapsed ? projectName(workspace) : workspace.rootPath;
}

/**
 * 左侧项目栏：首页与会话页共用同一份内容与宽度状态（知识库页有自己的左栏）。
 *
 * 项目行：单击只展开/收起它下面的会话菜单，双击才切右栏到该项目的会话列表；
 * 行首 chevron 与双击同义（纯展开/收起）。收起态、窄屏 chip 与搜索态没有可开关的二级菜单，这时单击就直接打开（否则收起侧边栏后无法切项目）。
 * 展开后列出该项目最近 5 条会话，点击会话直接打开。搜索框同时匹配项目名与会话标题。
 *
 * `beforeNavigate` 给宿主页拦截「会离开当前页面」的点击：Agent 详情有未保存改动时先确认，
 * 取消则留在原页；首页 / 会话页不传，行为不变。
 */
export function ProjectSidebar(props: { searchFocus?: boolean; beforeNavigate?: (go: () => void) => void }) {
  const [projectMenu, setProjectMenu] = createSignal<{ x: number; y: number; workspaceId: string } | null>(null);
  const [projectDialog, setProjectDialog] = createSignal<ProjectAction | null>(null);
  /** 正在删除的项目：非空时盖全屏遮罩，堵住接口返回前的重复点击。 */
  const [deletingProject, setDeletingProject] = createSignal<string | null>(null);
  const [newProject, setNewProject] = createSignal(false);
  const [draggingProject, setDraggingProject] = createSignal<string | null>(null);
  const [dropSlot, setDropSlot] = createSignal<number | null>(null);
  const sessionActions = createSessionActions();
  let listEl: HTMLDivElement | undefined;
  let searchEl: HTMLInputElement | undefined;

  const narrow = useNarrowViewport();
  // 窄屏强制展开：栏位变成横排 chip，收起态在窄屏没有意义
  const collapsed = () => sidebarCollapsed() && !narrow();

  /** 离开当前页的点击统一过 `beforeNavigate`：宿主页可用它做未保存拦截。 */
  const guarded = (go: () => void): void => {
    if (props.beforeNavigate) props.beforeNavigate(go);
    else go();
  };

  const workspaces = () => projectWorkspaces();
  const selectedId = () => selectedProjectId();
  const searching = () => projectQuery().trim().length > 0;
  const unassigned = createMemo(() => visibleUnassigned());

  /** 搜索框在「项目」当前行内展开；关闭时清空关键词恢复项目树。 */
  const [sideSearching, setSideSearching] = createSignal(projectQuery().trim().length > 0);
  function openSideSearch(): void {
    // 收起态没有输入行，先展开侧栏再进入搜索
    if (!narrow() && sidebarCollapsed()) toggleSidebarCollapsed();
    setSideSearching(true);
    queueMicrotask(() => searchEl?.focus());
  }
  function closeSideSearch(): void {
    setSideSearching(false);
    setProjectQuery('');
    searchEl?.blur();
  }

  // 收起态不保留搜索态：否则展开后只剩被过滤的项目树、看不到搜索框
  createEffect(() => {
    if (collapsed()) closeSideSearch();
  });

  /** 搜索期间所有命中项目临时展开，但不写进用户的展开集合；清空搜索即恢复原状。 */
  const isExpanded = (projectId: string): boolean =>
    !collapsed() && !narrow() && (searching() || expandedProjects().includes(projectId));

  onMount(() => {
    void ensurePluginsLoaded();
  });

  // 顶栏点搜索：回到首页后把焦点交给左栏搜索框（首次加载 token 为 0，不抢焦点）。
  // 只有首页左栏消费这个请求（`searchFocus`）：会话页左栏也挂载着，不该抢走输入焦点。
  // 收起态下搜索框不渲染，先把栏展开再聚焦，否则点了搜索没有任何反馈。
  createEffect(() => {
    if (!props.searchFocus || !consumeSearchFocus()) return;
    if (!narrow() && sidebarCollapsed()) toggleSidebarCollapsed();
    setSideSearching(true);
    queueMicrotask(() => searchEl?.focus());
  });

  /** 当前打开的会话标识：只在会话页有值，返回首页 / 设置等页面即为 null。 */
  const route = useRoute();
  const activeSessionId = (): string | null => {
    const current = route();
    return current.name === 'chat' ? current.sessionId : null;
  };

  /**
   * 项目下要在左栏列出的会话。
   *
   * 预览只保留最近几条，但当前打开的会话可能排在其后（从会话列表点开老会话）；
   * 补进末尾才有行可高亮，否则选中态与滚动都落空。
   */
  const listedSessions = (list: SessionSummary[]): SessionSummary[] => {
    if (searching()) return list;
    const preview = list.slice(0, SESSION_PREVIEW_LIMIT);
    const id = activeSessionId();
    if (!id || preview.some((item) => item.sessionId === id)) return preview;
    const active = list.find((item) => item.sessionId === id);
    return active ? [...preview, active] : preview;
  };

  /** 已经处理过的会话：会话列表刷新时不要一遍遍改写选中态、把用户手动收起的项目又展开。 */
  let appliedSessionId: string | null = null;

  // 会话页：左栏标出当前会话，并保证它所在项目已选中、已展开、行在可视区。
  // 写操作统一放进 untrack：selectProject / expandProject 会读它们自己的信号，
  // 若在当前 effect 里读，用户手动收起项目后会被这里又展开。
  createEffect(() => {
    const id = activeSessionId();
    const all = sessions();
    if (!id) {
      appliedSessionId = null;
      return;
    }
    const session = all.find((item) => item.sessionId === id);
    // 会话列表还没加载完（或会话已被删除）：等下一次 sessions 变化再定位
    if (!session) return;
    // 同一个会话只应用一次：之后列表刷新（改标题、追加消息）都保持用户当前的展开状态
    if (appliedSessionId === id) return;

    const projectId = session.workspaceId || UNASSIGNED_PROJECT;
    untrack(() => {
      // 知识库会话不出现在左栏（知识库有自己的左栏），不跟着改项目选中态
      if (projectId !== UNASSIGNED_PROJECT && !workspaces().some((item) => item.workspaceId === projectId)) return;
      appliedSessionId = id;
      selectProject(projectId);
      // 窄屏是横排 chip，没有二级会话菜单
      if (!narrow()) expandProject(projectId);
      // 展开后行要等这一帧渲染完才存在
      requestAnimationFrame(() => {
        listEl?.querySelector('.side-session.selected')?.scrollIntoView({ block: 'nearest' });
      });
    });
  });

  const activeProject = createMemo(() => {
    const menu = projectMenu();
    if (!menu) return null;
    return workspaces().find((workspace) => workspace.workspaceId === menu.workspaceId) ?? null;
  });

  const isSharedProject = (project: Workspace | null): boolean => project?.visibility === 'public';
  const canToggleProjectShare = (project: Workspace | null): boolean =>
    !!project && project.type !== LLM_WIKI_TYPE && project.isReadOnly !== true;
  const canUnshareSharedProject = (project: Workspace | null): boolean =>
    !!project &&
    project.type !== LLM_WIKI_TYPE &&
    project.isReadOnly === true &&
    currentUser()?.isAdmin === true &&
    isSharedProject(project);
  const canShareProject = (project: Workspace | null): boolean =>
    canToggleProjectShare(project) || canUnshareSharedProject(project);

  async function toggleProjectVisibility(workspaceId: string, isPublic: boolean): Promise<void> {
    try {
      await settingsApi.setWorkspaceVisibility(workspaceId, isPublic);
      await refreshWorkspaces();
      showToast(t(isPublic ? 'workspace.panel.sharedToast' : 'workspace.panel.unsharedToast'), 'success');
    } catch (error) {
      showToast((error as Error).message, 'error');
    }
  }

  /** 单击待定时器：双击到达时得取消它，否则双击会附带抖一次展开态。 */
  let clickTimer: number | undefined;
  const cancelPendingClick = (): void => {
    if (clickTimer === undefined) return;
    window.clearTimeout(clickTimer);
    clickTimer = undefined;
  };
  onCleanup(cancelPendingClick);

  function openProjectMenu(event: MouseEvent, workspaceId: string) {
    event.stopPropagation();
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const position = menuAt(rect, { width: 168, height: 168, align: 'end' });
    setProjectMenu({ ...position, workspaceId });
  }

  /** 打开项目：选中它，并把右栏切到该项目的会话列表（双击 / 单击在无二级菜单时走这里）。 */
  function onProjectOpen(projectId: string): void {
    cancelPendingClick();
    selectProject(projectId);
    if (collapsed() || narrow() || searching()) return;
    expandProject(projectId);
  }

  /** 项目行单击：只切换二级会话菜单，不动右栏；延时是为了给双击让路。 */
  function onProjectClick(projectId: string): void {
    // 收起态、窄屏横排 chip 与搜索态没有可开关的二级菜单，单击直接打开项目
    if (collapsed() || narrow() || searching()) {
      onProjectOpen(projectId);
      return;
    }
    cancelPendingClick();
    clickTimer = window.setTimeout(() => {
      clickTimer = undefined;
      toggleProjectExpanded(projectId);
    }, CLICK_OPEN_DELAY);
  }

  function onSessionClick(projectId: string, sessionId: string): void {
    guarded(() => {
      selectProject(projectId);
      openSession(sessionId);
    });
  }

  /**
   * 项目拖放排序：宽屏竖排按上下算，窄屏横排 chip 按左右算。
   *
   * 收起态只剩图标、没有项目名可对齐，不开放排序；搜索态列出的是过滤后的子集，
   * 下标与完整顺序对不上，也禁用；「未归属」节点不参与排序，由 `itemSelector` 排除。
   * 会话行不绑定拖拽处理器。
   */
  function onProjectPointerDown(event: PointerEvent, workspaceId: string, index: number): void {
    if (collapsed() || searching()) return;
    if ((event.target as HTMLElement).closest('.session-actions, .side-chevron')) return;
    beginDragSort({
      event,
      item: event.currentTarget as HTMLElement,
      container: listEl,
      itemSelector: '.side-item:not(.unassigned)',
      axis: narrow() ? 'x' : 'y',
      index,
      onStart: () => setDraggingProject(workspaceId),
      onSlot: setDropSlot,
      onDrop: (toIndex) => moveProject(workspaceId, toIndex),
      onEnd: () => {
        setDraggingProject(null);
        setDropSlot(null);
      },
    });
  }

  return (
    <>
      <aside
        class="home-side"
        classList={{ collapsed: collapsed() }}
        style={narrow() || collapsed() ? undefined : { 'flex-basis': `${sideWidth()}px` }}
      >
        <div
          class="side-head"
          classList={{ searching: sideSearching() }}
          onClick={(event) => {
            if (sideSearching()) return;
            if ((event.target as HTMLElement).closest('button')) return;
            openSideSearch();
          }}
        >
          <Show when={!collapsed()}>
            <Icon name="projects" size={15} class="side-head-mark" />
            <span class="section-label">{t('sidebar.projects')}</span>
          </Show>
          <input
            ref={searchEl}
            class="side-head-search"
            type="search"
            placeholder={t('sidebar.searchProjects')}
            aria-label={t('sidebar.searchProjects')}
            value={projectQuery()}
            onInput={(event) => setProjectQuery(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                setProjectQuery('');
                closeSideSearch();
              }
            }}
          />
          <button
            class="icon-btn side-search-back"
            type="button"
            title={t('sidebar.searchBack')}
            aria-label={t('sidebar.searchBack')}
            onClick={closeSideSearch}
          >
            <Icon name="arrow-left" size={15} />
          </button>
          <div class="side-actions">
            <button
              class="icon-btn side-search-toggle"
              type="button"
              title={t('sidebar.searchProjects')}
              aria-label={t('sidebar.searchProjects')}
              onClick={openSideSearch}
            >
              <Icon name="search" size={17} />
            </button>
            <button class="icon-btn side-new-project" title={t('sidebar.newProject')} onClick={() => setNewProject(true)}>
              <Icon name="new-project" size={17} />
            </button>
            <Show when={!narrow()}>
              <button
                class="icon-btn side-toggle"
                title={collapsed() ? t('sidebar.expand') : t('sidebar.collapse')}
                aria-label={collapsed() ? t('sidebar.expand') : t('sidebar.collapse')}
                aria-expanded={!collapsed()}
                onClick={() => toggleSidebarCollapsed()}
              >
                <Icon name="panel-left" size={17} />
              </button>
            </Show>
          </div>
        </div>

        <div class="side-list" ref={(el) => (listEl = el)} data-axis={narrow() ? 'x' : 'y'}>
          <For each={visibleProjects()}>
            {(entry, index) => {
              const projectId = entry.project.workspaceId;
              const expanded = () => isExpanded(projectId);
              const shown = () =>
                listedSessions(entry.sessions);

              return (
                <>
                  <div
                    class="side-item"
                    classList={{
                      selected: projectId === selectedId(),
                      dragging: draggingProject() === projectId,
                      'drop-before': dropSlot() === index(),
                      'drop-after': dropSlot() === visibleProjects().length && index() === visibleProjects().length - 1,
                    }}
                    role="button"
                    tabIndex={0}
                    aria-expanded={expanded()}
                    title={projectTitle(entry.project, collapsed())}
                    onPointerDown={(event) => onProjectPointerDown(event, projectId, index())}
                    onClick={() => onProjectClick(projectId)}
                    onDblClick={() => onProjectOpen(projectId)}
                    onKeyDown={(event) => {
                      // 行内按钮 / chevron 的按键不触发行点击；键盘没有双击，Enter/Space 即「打开」
                      if (event.target !== event.currentTarget) return;
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onProjectOpen(projectId);
                      }
                    }}
                  >
                    <Show when={!collapsed()}>
                      <button
                        class="side-chevron"
                        aria-expanded={expanded()}
                        title={expanded() ? t('sidebar.collapseProject') : t('sidebar.expandProject')}
                        onClick={(event) => {
                          event.stopPropagation();
                          if (!searching()) toggleProjectExpanded(projectId);
                        }}
                      >
                        <Icon name={expanded() ? 'chevron-down' : 'chevron-right'} size={13} />
                      </button>
                    </Show>
                    <span class="ws-badge" style={{ background: workspaceColor(projectId) }}>
                      {workspaceInitial(entry.project.name)}
                    </span>
                    <Show when={!collapsed()}>
                      <span class="side-name">{projectName(entry.project)}</span>
                      <Show when={entry.project.hasGit}>
                        <span class="side-git" title={t('sidebar.gitRepo')} role="img" aria-label={t('sidebar.gitRepo')}>
                          <Icon name="git" size={14} />
                        </span>
                      </Show>
                      <span class="side-count" title={t('sessionList.projectSessions', { count: entry.sessions.length })}>
                        {entry.sessions.length}
                      </span>
                      <span class="session-actions">
                        <button
                          class="icon-btn"
                          title={t('common.more')}
                          aria-label={t('sidebar.projectActions')}
                          onClick={(event) => openProjectMenu(event, projectId)}
                        >
                          <Icon name="more" size={16} />
                        </button>
                      </span>
                    </Show>
                  </div>

                  <Show when={expanded()}>
                    <div class="side-sessions">
                      <For each={shown()}>
                        {(session) => {
                          const time = session.updatedAt ?? session.createdAt;
                          const label = sessionTitle(session);
                          const getLiveStatus = () => sessionStatus(session.sessionId);
                          return (
                            <div
                              // 动态 class 与 classList 同用时，class 重写会抹掉 classList 已加的类且差量机制不补回，状态类全部并入 classList
                              class="side-session"
                              classList={{
                                selected: activeSessionId() === session.sessionId,
                                'has-status': !!getLiveStatus(),
                                running: getLiveStatus()?.kind === 'running',
                                waiting_approval: getLiveStatus()?.kind === 'waiting_approval',
                                waiting_question: getLiveStatus()?.kind === 'waiting_question',
                              }}
                              aria-current={activeSessionId() === session.sessionId ? 'page' : undefined}
                              role="button"
                              tabIndex={0}
                              title={label}
                              onClick={() => onSessionClick(projectId, session.sessionId)}
                              onKeyDown={(event) => {
                                if (event.target !== event.currentTarget) return;
                                if (event.key === 'Enter' || event.key === ' ') {
                                  event.preventDefault();
                                  onSessionClick(projectId, session.sessionId);
                                }
                              }}
                            >
                              <span class="side-session-title">{truncate(label, 60)}</span>
                              <SessionStatusPill sessionId={session.sessionId} />
                              <Show when={!getLiveStatus()}>
                                <span class="side-session-time" title={formatAbsoluteTime(time)}>
                                  {formatRelative(time)}
                                </span>
                              </Show>
                              <Show when={!getLiveStatus()}>
                                <span class="session-actions">
                                  <button
                                    class="icon-btn"
                                    title={t('common.more')}
                                    aria-label={t('common.more')}
                                    onClick={(event) => sessionActions.openMenu(event, session)}
                                  >
                                    <Icon name="more" size={15} />
                                  </button>
                                </span>
                              </Show>
                            </div>
                          );
                        }}
                      </For>
                      <Show when={!searching() && entry.sessions.length > SESSION_PREVIEW_LIMIT}>
                        <button
                          class="side-session-more"
                          onClick={() => {
                            guarded(() => {
                              revealProjectSessions(projectId);
                              openSessions();
                            });
                          }}
                        >
                          {t('sidebar.viewAllSessions', { count: entry.sessions.length })}
                        </button>
                      </Show>
                    </div>
                  </Show>
                </>
              );
            }}
          </For>

          {/* 未归属：旧会话没有 workspaceId，单列一个虚拟节点；不可拖拽。 */}
          <Show when={unassigned().visible}>
            <div
              class="side-item unassigned"
              classList={{ selected: selectedId() === UNASSIGNED_PROJECT }}
              role="button"
              tabIndex={0}
              aria-expanded={isExpanded(UNASSIGNED_PROJECT)}
              title={t('sidebar.unassigned')}
              onClick={() => onProjectClick(UNASSIGNED_PROJECT)}
              onDblClick={() => onProjectOpen(UNASSIGNED_PROJECT)}
              onKeyDown={(event) => {
                if (event.target !== event.currentTarget) return;
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onProjectOpen(UNASSIGNED_PROJECT);
                }
              }}
            >
              <Show when={!collapsed()}>
                <button
                  class="side-chevron"
                  aria-expanded={isExpanded(UNASSIGNED_PROJECT)}
                  title={
                    isExpanded(UNASSIGNED_PROJECT) ? t('sidebar.collapseProject') : t('sidebar.expandProject')
                  }
                  onClick={(event) => {
                    event.stopPropagation();
                    if (!searching()) toggleProjectExpanded(UNASSIGNED_PROJECT);
                  }}
                >
                  <Icon name={isExpanded(UNASSIGNED_PROJECT) ? 'chevron-down' : 'chevron-right'} size={13} />
                </button>
              </Show>
              <span class="ws-badge muted">
                <Icon name="message" size={13} />
              </span>
              <Show when={!collapsed()}>
                <span class="side-name">{t('sidebar.unassigned')}</span>
              </Show>
            </div>

            <Show when={isExpanded(UNASSIGNED_PROJECT)}>
              <div class="side-sessions">
                <For each={listedSessions(unassigned().sessions)}>
                  {(session) => {
                    const time = session.updatedAt ?? session.createdAt;
                    const label = sessionTitle(session);
                    const getLiveStatus = () => sessionStatus(session.sessionId);
                    return (
                      <div
                        // 动态 class 与 classList 同用时，class 重写会抹掉 classList 已加的类且差量机制不补回，状态类全部并入 classList
                        class="side-session"
                        classList={{
                          selected: activeSessionId() === session.sessionId,
                          'has-status': !!getLiveStatus(),
                          running: getLiveStatus()?.kind === 'running',
                          waiting_approval: getLiveStatus()?.kind === 'waiting_approval',
                          waiting_question: getLiveStatus()?.kind === 'waiting_question',
                        }}
                        aria-current={activeSessionId() === session.sessionId ? 'page' : undefined}
                        role="button"
                        tabIndex={0}
                        title={label}
                        onClick={() => onSessionClick(UNASSIGNED_PROJECT, session.sessionId)}
                        onKeyDown={(event) => {
                          if (event.target !== event.currentTarget) return;
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            onSessionClick(UNASSIGNED_PROJECT, session.sessionId);
                          }
                        }}
                      >
                        <span class="side-session-title">{truncate(label, 60)}</span>
                        <SessionStatusPill sessionId={session.sessionId} />
                        <Show when={!getLiveStatus()}>
                          <span class="side-session-time" title={formatAbsoluteTime(time)}>
                            {formatRelative(time)}
                          </span>
                        </Show>
                        <Show when={!getLiveStatus()}>
                          <span class="session-actions">
                            <button
                              class="icon-btn"
                              title={t('common.more')}
                              aria-label={t('common.more')}
                              onClick={(event) => sessionActions.openMenu(event, session)}
                            >
                              <Icon name="more" size={15} />
                            </button>
                          </span>
                        </Show>
                      </div>
                    );
                  }}
                </For>
                <Show when={!searching() && unassigned().sessions.length > SESSION_PREVIEW_LIMIT}>
                  <button
                    class="side-session-more"
                    onClick={() => {
                      guarded(() => {
                        revealProjectSessions(UNASSIGNED_PROJECT);
                        openSessions();
                      });
                    }}
                  >
                    {t('sidebar.viewAllSessions', { count: unassigned().sessions.length })}
                  </button>
                </Show>
              </div>
            </Show>
          </Show>

          <Show when={!collapsed() && visibleProjects().length === 0 && !unassigned().visible}>
            <span class="side-hint faint">{searching() ? t('sidebar.noMatch') : t('sidebar.noProjects')}</span>
          </Show>
        </div>

        <div class="side-links">
          <button
            class="side-link"
            classList={{ current: route().name === 'agents' }}
            title={t('agents.manage')}
            onClick={() => guarded(() => openAgents())}
          >
            <Icon name="agents" size={16} />
            <Show when={!collapsed()}>{t('agents.manage')}</Show>
          </button>
          <button
            class="side-link"
            classList={{ current: route().name === 'schedules' }}
            title={t('sidebar.schedules')}
            onClick={() => guarded(() => openSchedules())}
          >
            <Icon name="alarm" size={16} />
            <Show when={!collapsed()}>{t('sidebar.schedules')}</Show>
          </button>
          <button class="side-link" title={t('sidebar.wiki')} onClick={() => guarded(() => openWiki())}>
            <Icon name="landmark" size={16} />
            <Show when={!collapsed()}>{t('sidebar.wiki')}</Show>
          </button>
          <button class="side-link" title={t('sidebar.plugins')} onClick={() => openPlugins()}>
            <Icon name="plug" size={16} />
            <Show when={!collapsed()}>{t('sidebar.plugins')}</Show>
          </button>
          {/* 插件自带页面的入口：只列已启用且镜像可用的条目，放在这一组底部 */}
          <Show when={pluginPageEntries().length > 0}>
            <div class="side-plugin-links">
              <For each={pluginPageEntries()}>
                {(entry) => (
                  <button
                    class="side-link"
                    title={entry.label}
                    onClick={() => guarded(() => openPlugin(entry.pluginId, entry.entryId))}
                  >
                    <Show when={entry.iconUrl} fallback={<Icon name={entry.icon || 'plug'} size={16} />}>
                      {(url) => <img class="side-plugin-logo" src={url()} width={16} height={16} alt="" />}
                    </Show>
                    <Show when={!collapsed()}>
                      <span class="side-plugin-label">
                        {entry.label}
                        <Icon name="plug" size={10} class="side-plugin-badge" />
                      </span>
                    </Show>
                  </button>
                )}
              </For>
            </div>
          </Show>
        </div>
      </aside>

      <Show when={projectMenu()}>
        {(menu) => (
          <PopMenu
            style={{ left: `${menu().x}px`, top: `${menu().y}px`, 'min-width': '168px' }}
            onClose={() => setProjectMenu(null)}
          >
            <button
              class="menu-item"
              onClick={() => {
                const project = activeProject();
                setProjectMenu(null);
                if (!project) return;
                guarded(() => {
                  openDraftSession(project.workspaceId);
                });
              }}
            >
              <Icon name="plus" size={15} />
              {t('topbar.newSession')}
            </button>
            <button
              class="menu-item"
              onClick={() => {
                const project = activeProject();
                setProjectMenu(null);
                if (project) {
                  setProjectDialog({ kind: 'rename', workspaceId: project.workspaceId, name: project.name ?? '' });
                }
              }}
            >
              <Icon name="pencil" size={15} />
              {t('common.rename')}
            </button>
            <Show when={canShareProject(activeProject())}>
              <button
                class="menu-item"
                onClick={() => {
                  const project = activeProject();
                  setProjectMenu(null);
                  if (!project) return;
                  setProjectDialog({
                    kind: isSharedProject(project) ? 'unshare' : 'share',
                    workspaceId: project.workspaceId,
                    name: project.name ?? '',
                  });
                }}
              >
                <Icon name={isSharedProject(activeProject()) ? 'unshare' : 'share'} size={15} />
                {isSharedProject(activeProject()) ? t('workspace.panel.unshare') : t('workspace.panel.share')}
              </button>
            </Show>
            <button
              class="menu-item"
              onClick={() => {
                const project = activeProject();
                setProjectMenu(null);
                if (project) {
                  setProjectDialog({ kind: 'delete', workspaceId: project.workspaceId, name: project.name ?? '' });
                }
              }}
            >
              <Icon name="trash" size={15} />
              {t('common.delete')}
            </button>
          </PopMenu>
        )}
      </Show>

      <Show when={projectDialog()?.kind === 'rename' ? (projectDialog() as Extract<ProjectAction, { kind: 'rename' }>) : null}>
        {(action) => (
          <TextPromptDialog
            title={t('sidebar.renameProject')}
            subtitle={t('sidebar.renameHint')}
            label={t('common.name')}
            initialValue={action().name}
            confirmText={t('common.save')}
            onClose={() => setProjectDialog(null)}
            onConfirm={(value) => {
              const target = action().workspaceId;
              setProjectDialog(null);
              void renameWorkspace(target, value);
            }}
          />
        )}
      </Show>

      <Show when={projectDialog()?.kind === 'share' ? (projectDialog() as Extract<ProjectAction, { kind: 'share' }>) : null}>
        {(action) => (
          <ConfirmActionDialog
            title={t('workspace.panel.share')}
            message={t('workspace.panel.shareConfirm')}
            confirmText={t('workspace.panel.share')}
            onClose={() => setProjectDialog(null)}
            onConfirm={() => {
              const target = action().workspaceId;
              setProjectDialog(null);
              void toggleProjectVisibility(target, true);
            }}
          />
        )}
      </Show>

      <Show when={projectDialog()?.kind === 'unshare' ? (projectDialog() as Extract<ProjectAction, { kind: 'unshare' }>) : null}>
        {(action) => (
          <ConfirmActionDialog
            title={t('workspace.panel.unshare')}
            message={t('workspace.panel.unshareConfirm')}
            confirmText={t('workspace.panel.unshare')}
            onClose={() => setProjectDialog(null)}
            onConfirm={() => {
              const target = action().workspaceId;
              setProjectDialog(null);
              void toggleProjectVisibility(target, false);
            }}
          />
        )}
      </Show>

      <Show when={projectDialog()?.kind === 'delete' ? (projectDialog() as Extract<ProjectAction, { kind: 'delete' }>) : null}>
        {(action) => (
          <ConfirmActionDialog
            title={t('sidebar.deleteProject')}
            message={(() => {
              const count = sessionsOfProject(action().workspaceId).length;
              const cascade = count > 0 ? t('sidebar.deleteSessionsNote', { count }) : '';
              return t('sidebar.deleteConfirm', { name: truncate(action().name || t('topbar.unnamedProject'), 40), cascade });
            })()}
            onClose={() => setProjectDialog(null)}
            onConfirm={() => {
              const target = action().workspaceId;
              const removed = sessionsOfProject(target).map((session) => session.sessionId);
              setProjectDialog(null);
              // 删除要清会话库、内存运行时与 .luban-agent 目录，可能跑几十秒：遮罩期间不再接受第二个删除
              if (deletingProject()) return;
              setDeletingProject(target);
              void deleteWorkspace(target).then((ok) => {
                setDeletingProject(null);
                if (ok) removed.forEach((sessionId) => dropChat(sessionId));
              });
            }}
          />
        )}
      </Show>

      <Show when={newProject()}>
        <NewProjectWizard onClose={() => setNewProject(false)} onCreate={(input) => createWorkspace(input)} />
      </Show>

      <LoadingMask when={deletingProject() !== null} overlay text={t('sidebar.deletingProject')} />

      {sessionActions.render()}
    </>
  );
}
