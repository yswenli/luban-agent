import { createEffect, createMemo, createSignal, For, on, onCleanup, onMount, Show } from 'solid-js';
import type { JSX } from 'solid-js';

import { Icon } from '../components/Icons';
import { AsyncState } from '../components/LoadingMask';
import { get } from '../lib/api';
import type { SessionSearchResult, SessionSearchSession } from '../lib/types';
import { splitSessionSearchHighlight, type SessionSearchScope } from '../lib/sessionSearch';
import { NewProjectWizard } from '../components/NewProjectWizard';
import { ProjectSidebar } from '../components/ProjectSidebar';
import { createSessionActions } from '../components/SessionActions';
import { SideResizer, type ResizeTarget } from '../components/SideResizer';
import { WorkspacePanel } from '../components/WorkspacePanel';
import { WorkspaceInfoPanel } from '../components/WorkspaceInfoPanel';
import type { DayBucket } from '../lib/format';
import { dayBucket, formatAbsoluteTime, formatNumber, formatSessionTime, formatTokenCompact, localDayKey, truncate } from '../lib/format';
import { openSession } from '../lib/router';
import { sidebarCollapsed, useNarrowViewport } from '../lib/sidebar';
import { workspaceColor, workspaceInitial } from '../lib/workspace';
import {
  WORKSPACE_MIN_WIDTH,
  applyRememberedPanelOpen,
  maxWorkspaceWidth,
  persistWorkspaceWidth,
  resetWorkspaceWidth,
  setWorkspaceDragging,
  setWorkspaceWidth,
  toggleWorkspacePanel,
  workspaceDragging,
  workspaceOpen,
  workspaceWidth,
} from '../lib/workspacePanel';
import {
  UNASSIGNED_PROJECT,
  activeProjectId,
  allSessions,
  bootstrap,
  createWorkspace,
  loadFirstPage,
  loadMorePage,
  pageAppending,
  pageError,
  pageLoading,
  pagedHasNext,
  pagedPage,
  pagedSessions,
  pagedTotal,
  projectName,
  projectWorkspaces,
  refreshSessions,
  revealSessionsToken,
  selectedProject,
  selectedProjectId,
  sessionTitle,
  sessions,
  sessionsOfProject,
  sessionsError,
  sessionsLoading,
  startNewSession,
  workspaceName,
} from '../stores/app';
import { t } from '../i18n';

/** 会话的展示时间：优先更新时间。 */
function sessionTime(session: { updatedAt?: string | null; createdAt: string }): string {
  return session.updatedAt ?? session.createdAt;
}

/** 搜索结果里的项目归属：与列表行同口径，未归属显示“未归属”。 */
function searchOwnerLabel(workspaceId?: string | null): string {
  if (!workspaceId) return t('sidebar.unassigned');
  const project = projectWorkspaces().find((item) => item.workspaceId === workspaceId);
  return (project ? projectName(project) : workspaceName(workspaceId)) || t('sidebar.unassigned');
}

/** 搜索结果片段的角色标签；后端只会下发 user / assistant。 */
function searchRoleLabel(role: string): string {
  return role === 'user' ? t('sessionList.searchRoleUser') : t('sessionList.searchRoleAssistant');
}

/**
 * 首页：左栏「项目 → 会话」树 + 右栏选中项目的详情与会话。
 *
 * `main` 有值时用它替换右栏内容（插件页面借同一套侧栏渲染），侧栏入口与项目树保持一致。
 */
export function SessionListPage(props: { main?: JSX.Element }) {
  const [newProject, setNewProject] = createSignal(false);
  const sessionActions = createSessionActions();

  let scrollEl: HTMLDivElement | undefined;
  let sentinelEl: HTMLDivElement | undefined;

  // 时间标签含「秒前」，需要定时推进；分组用的日期键只在跨日时推进，避免每 10 秒白重排一次列表。
  const [now, setNow] = createSignal(Date.now());
  const [todayKey, setTodayKey] = createSignal(localDayKey(new Date().toISOString()));

  const narrow = useNarrowViewport();
  // 窄屏左栏变横排 chip（见 styles.css 的 760px 断点），那时栏宽由 CSS 接管，拖拽条要隐掉
  const draggable = () => !narrow() && !sidebarCollapsed();

  const project = () => selectedProject();
  const unassigned = () => selectedProjectId() === UNASSIGNED_PROJECT;
  /** 既没选中项目、也不在「未归属」：右栏展示全部会话（首页默认形态）。 */
  const browsing = () => !project() && !unassigned();
  /** 全部会话视图用服务端分页数据；单项目视图仍取全量 store 的过滤结果。 */
  const items = () => (browsing() ? pagedSessions() : sessionsOfProject(activeProjectId()));
  /** bootstrap 未就绪时 wikiWorkspaceIds() 不完整，全量口径会含知识库会话；此时回退到已加载项。 */
  const fullCountsReady = () => bootstrap() !== null && sessions().length > 0;
  /** 页头合计：bootstrap 就绪后用全量口径（数字稳定），否则用当前已加载项。 */
  const listedTokens = () =>
    (browsing() && fullCountsReady() ? allSessions() : items()).reduce(
      (sum, session) => sum + (session.totalTokens ?? 0),
      0,
    );
  const hasProjects = () => projectWorkspaces().length > 0;

  // ── 会话搜索（全宽模式：名称 + 消息正文） ─────────────────────────────
  const [searchMode, setSearchMode] = createSignal(false);
  const [searchDraft, setSearchDraft] = createSignal('');
  const [searchScope, setSearchScope] = createSignal<SessionSearchScope>('all');
  const [searchResult, setSearchResult] = createSignal<SessionSearchResult | null>(null);
  const [searchLoading, setSearchLoading] = createSignal(false);
  const [searchError, setSearchError] = createSignal('');
  /** 项目分面：null = 全部项目，空串 = 未归属，其余为 workspaceId。 */
  const [searchProject, setSearchProject] = createSignal<string | null>(null);
  const [searchBucket, setSearchBucket] = createSignal<'' | DayBucket>('');
  let searchInputEl!: HTMLInputElement;
  let searchTimer = 0;
  let searchSeq = 0;

  const searchActive = () => searchMode() && searchDraft().trim().length > 0;
  const searchFiltering = () => searchProject() !== null || searchBucket() !== '';

  const searchVisibleSessions = createMemo(() => {
    const data = searchResult();
    if (!data) return [];
    return data.sessions.filter((session) =>
      (searchProject() === null || (session.workspaceId ?? '') === searchProject()) &&
      (!searchBucket() || dayBucket(sessionTime(session)) === searchBucket()));
  });

  const searchSummary = createMemo(() => {
    const data = searchResult();
    if (!data) return { sessions: 0, matches: 0 };
    if (!searchFiltering()) return { sessions: data.totalSessions, matches: data.totalMatches };
    const sessions = searchVisibleSessions();
    return { sessions: sessions.length, matches: sessions.reduce((sum, item) => sum + item.matchCount, 0) };
  });

  const searchProjectFacets = createMemo(() => {
    const facets = new Map<string, { label: string; count: number }>();
    for (const session of searchResult()?.sessions ?? []) {
      const key = session.workspaceId ?? '';
      const current = facets.get(key);
      if (current) current.count += 1;
      else facets.set(key, { label: searchOwnerLabel(session.workspaceId), count: 1 });
    }
    return [...facets.entries()]
      .map(([key, value]) => ({ key, ...value }))
      .sort((left, right) => right.count - left.count || left.label.localeCompare(right.label));
  });

  const searchBucketFacets = createMemo(() => {
    const buckets: Array<{ key: DayBucket; label: string; count: number }> = [
      { key: 'today', label: t('sessionList.today'), count: 0 },
      { key: 'yesterday', label: t('sessionList.yesterday'), count: 0 },
      { key: 'earlier', label: t('sessionList.earlier'), count: 0 },
    ];
    for (const session of searchResult()?.sessions ?? []) {
      const entry = buckets.find((item) => item.key === dayBucket(sessionTime(session)));
      if (entry) entry.count += 1;
    }
    return buckets.filter((item) => item.count > 0);
  });

  const searchScopeLabel = () =>
    searchScope() === 'title'
      ? t('sessionList.searchScopeTitle')
      : searchScope() === 'content'
        ? t('sessionList.searchScopeContent')
        : t('sessionList.searchScopeAll');

  function openSearch(): void {
    setSearchMode(true);
    requestAnimationFrame(() => searchInputEl?.focus());
  }

  function closeSearch(): void {
    window.clearTimeout(searchTimer);
    searchSeq++;
    setSearchMode(false);
    setSearchDraft('');
    setSearchResult(null);
    setSearchLoading(false);
    setSearchError('');
    setSearchProject(null);
    setSearchBucket('');
    setSearchScope('all');
  }

  function clearSearch(): void {
    window.clearTimeout(searchTimer);
    searchSeq++;
    setSearchDraft('');
    setSearchResult(null);
    setSearchLoading(false);
    setSearchError('');
    setSearchProject(null);
    setSearchBucket('');
    searchInputEl?.focus();
  }

  async function runSearch(): Promise<void> {
    const query = searchDraft().trim();
    if (!query) return;

    const seq = ++searchSeq;
    setSearchLoading(true);
    setSearchError('');

    try {
      let data = await get<SessionSearchResult>('/session/search', {
        query,
        workspaceId: project()?.workspaceId ?? undefined,
        scope: searchScope(),
      });
      if (seq !== searchSeq || !searchMode()) return;

      // 未归属视图只能按「没有 workspaceId」收窄；后端没有这个过滤参数
      if (unassigned()) {
        const sessions = data.sessions.filter((session) => !session.workspaceId);
        data = {
          ...data,
          sessions,
          totalSessions: sessions.length,
          totalMatches: sessions.reduce((sum, session) => sum + session.matchCount, 0),
        };
      }

      setSearchResult(data);
      setSearchProject(null);
      setSearchBucket('');
      setSearchLoading(false);
      scrollEl?.scrollTo({ top: 0 });
    } catch (error) {
      if (seq !== searchSeq) return;
      setSearchResult(null);
      setSearchLoading(false);
      setSearchError(error instanceof Error ? error.message : String(error));
    }
  }

  function onSearchInput(event: InputEvent & { currentTarget: HTMLInputElement }): void {
    const value = event.currentTarget.value;
    setSearchDraft(value);
    window.clearTimeout(searchTimer);
    searchSeq++;

    if (!value.trim()) {
      setSearchResult(null);
      setSearchLoading(false);
      setSearchError('');
      return;
    }

    // 新词没有结果前先清旧结果，避免列表标题与新关键词对不上
    setSearchResult(null);
    setSearchLoading(false);
    setSearchError('');
    searchTimer = window.setTimeout(() => void runSearch(), 350);
  }

  function onSearchKeyDown(event: KeyboardEvent & { currentTarget: HTMLInputElement }): void {
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      window.clearTimeout(searchTimer);
      void runSearch();
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      closeSearch();
    }
  }

  function changeSearchScope(scope: SessionSearchScope): void {
    if (searchScope() === scope) return;
    setSearchScope(scope);
    if (searchActive()) {
      window.clearTimeout(searchTimer);
      void runSearch();
    }
  }

  // 换项目后旧搜索的过滤条件已不成立：退出搜索并恢复列表；切回「全部会话」时分页重置。
  createEffect(on(() => selectedProjectId(), () => {
    if (searchMode()) closeSearch();
    // 插件路由用 props.main 顶替右栏，不展示会话列表；项目视图也不消费分页，无需拉取
    if (!props.main && browsing()) void loadFirstPage();
  }, { defer: true }));

  onCleanup(() => {
    window.clearTimeout(searchTimer);
    searchSeq++;
  });

  // 项目文件抽屉：开合与宽度和对话页共用同一份状态；关着时换项目才卸载，避免替新项目预拉目录
  const [workspacePainted, setWorkspacePainted] = createSignal(workspaceOpen());
  // 本页没有真实会话，抽屉开合按项目记一份，键为 project:<id>，与 WorkspacePanel 的 sessionId 对齐
  const projectPanelKey = () => (project() ? `project:${project()!.workspaceId}` : undefined);
  createEffect(() => {
    if (workspaceOpen()) setWorkspacePainted(true);
  });
  createEffect(
    on(
      () => project()?.workspaceId,
      (id) => {
        if (id) applyRememberedPanelOpen(`project:${id}`);
        if (!workspaceOpen()) setWorkspacePainted(false);
      },
    ),
  );

  /** 抽屉的拖拽目标：接缝在面板左边，指针左移才是变宽（`invert`）。 */
  const workspaceResizeTarget: ResizeTarget = {
    width: workspaceWidth,
    setWidth: setWorkspaceWidth,
    minWidth: WORKSPACE_MIN_WIDTH,
    maxWidth: maxWorkspaceWidth,
    dragging: workspaceDragging,
    setDragging: setWorkspaceDragging,
    persist: persistWorkspaceWidth,
    reset: resetWorkspaceWidth,
  };

  onMount(() => {
    void refreshSessions();
    // 右栏「全部会话」首屏走 DB 分页；左栏仍用全量数据，互不覆盖（项目视图 / 插件路由不拉）
    if (!props.main && browsing()) void loadFirstPage();
    const timer = window.setInterval(() => {
      const value = Date.now();
      setNow(value);
      const key = localDayKey(new Date(value).toISOString());
      if (key !== todayKey()) setTodayKey(key);
    }, 10_000);
    onCleanup(() => window.clearInterval(timer));
  });

  // 左栏「查看全部」：右栏滚到会话区顶部
  createEffect(() => {
    if (revealSessionsToken() === 0) return;
    scrollEl?.scrollTo({ top: 0 });
  });

  // 滚动到底自动追加下一页；root 用会话区滚动容器，loading 去重由 store 内的 loadMorePage 负责。
  // 哨兵只在 browsing 视图渲染，故用 createEffect 跟随 browsing 变化重建 observer；
  // 同时读取已加载条数与 hasNext：追加完成后重建观察器，屏幕较高、哨兵始终在视口内时也能继续加载。
  createEffect(() => {
    if (!browsing()) return;
    pagedSessions().length;
    pagedHasNext();
    pagedPage();
    const target = sentinelEl;
    const root = scrollEl;
    if (!target || !root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) void loadMorePage();
      },
      { root, rootMargin: '0px 0px 40px 0px' },
    );
    observer.observe(target);
    onCleanup(() => observer.disconnect());
  });

  const groups = createMemo(() => {
    void todayKey(); // 跨过午夜要重新分组，否则「今天」标题下会挂着标签写着「昨天」的行
    const list = items();
    // 分组头计数用全量口径（分页时数字稳定）；bootstrap 未就绪时回退到已加载项。
    const counts = browsing() && fullCountsReady() ? allSessions() : list;
    const countOf = (bucket: DayBucket): number => counts.filter((s) => dayBucket(sessionTime(s)) === bucket).length;
    return [
      { key: 'today' as const, title: t('sessionList.today'), count: countOf('today'), items: list.filter((s) => dayBucket(sessionTime(s)) === 'today') },
      {
        key: 'yesterday' as const,
        title: t('sessionList.yesterday'),
        count: countOf('yesterday'),
        items: list.filter((s) => dayBucket(sessionTime(s)) === 'yesterday'),
      },
      { key: 'earlier' as const, title: t('sessionList.earlier'), count: countOf('earlier'), items: list.filter((s) => dayBucket(sessionTime(s)) === 'earlier') },
    ].filter((group) => group.items.length > 0);
  });

  function onNewSession() {
    startNewSession();
  }

  return (
    <div class="home-body">
      <ProjectSidebar searchFocus />
      <Show when={draggable()}>
        <SideResizer label={t('sessionList.resizeLabel')} />
      </Show>

      <Show when={!props.main} fallback={props.main}>
        <div class="home-main">
          <Show
            when={project() || unassigned() || hasProjects() || items().length > 0 || pageLoading() || (browsing() && pagedTotal() > 0)}
            fallback={
              <div class="home-empty">
                <div class="empty">
                  <Icon name="new-project" size={30} />
                  <h2>{t('sessionList.noProjectTitle')}</h2>
                  <p>{t('sessionList.noProjectBody')}</p>
                  <button class="btn primary" onClick={() => setNewProject(true)}>
                    <Icon name="new-project" size={16} />
                    {t('sidebar.newProject')}
                  </button>
                </div>
              </div>
            }
          >
            <div class="project-head" classList={{ 'search-mode': searchMode() }}>
              <Show
                when={project()}
                fallback={
                  <Show
                    when={browsing()}
                    fallback={
                      <span class="ws-badge muted">
                        <Icon name="message" size={13} />
                      </span>
                    }
                  >
                    <span class="ws-badge muted">
                      <Icon name="layers" size={13} />
                    </span>
                  </Show>
                }
              >
                {(current) => (
                  <span class="ws-badge" style={{ background: workspaceColor(current().workspaceId) }}>
                    {workspaceInitial(current().name)}
                  </span>
                )}
              </Show>
              <div class="project-head-main">
                <div class="project-head-title">
                  <span class="project-head-name">
                    {project()
                      ? projectName(project()!)
                      : browsing()
                        ? t('sessionList.allSessions')
                        : t('sidebar.unassigned')}
                  </span>
                  <Show when={project()?.hasGit}>
                    <span class="side-git" title={t('sidebar.gitRepo')} role="img" aria-label={t('sidebar.gitRepo')}>
                      <Icon name="git" size={14} />
                    </span>
                  </Show>
                </div>
                <div class="project-head-sub" title={project()?.rootPath}>
                  {project()
                    ? project()!.rootPath
                    : browsing()
                      ? t('sessionList.allSessionsHint')
                      : t('sessionList.unassignedHint')}
                </div>
              </div>
              <div class="session-search" classList={{ open: searchMode() }}>
                <button
                  class="icon-btn session-search-toggle"
                  type="button"
                  title={t('sessionList.search')}
                  aria-label={t('sessionList.search')}
                  onClick={openSearch}
                >
                  <Icon name="search" size={16} />
                </button>
                <div class="session-search-field">
                  <button
                    class="session-search-back"
                    type="button"
                    title={t('common.close')}
                    aria-label={t('common.close')}
                    onClick={closeSearch}
                  >
                    <Icon name="arrow-left" size={15} />
                  </button>
                  <Icon name="search" size={15} class="session-search-icon" />
                  <input
                    ref={searchInputEl}
                    class="session-search-input"
                    type="text"
                    value={searchDraft()}
                    placeholder={t('sessionList.search')}
                    aria-label={t('sessionList.search')}
                    autocomplete="off"
                    spellcheck={false}
                    onInput={onSearchInput}
                    onKeyDown={onSearchKeyDown}
                  />
                  <div class="session-search-scopes" role="group" aria-label={t('sessionList.searchScope')}>
                    <button
                      type="button"
                      classList={{ on: searchScope() === 'all' }}
                      aria-pressed={searchScope() === 'all'}
                      onClick={() => changeSearchScope('all')}
                    >
                      {t('sessionList.searchScopeAll')}
                    </button>
                    <button
                      type="button"
                      classList={{ on: searchScope() === 'title' }}
                      aria-pressed={searchScope() === 'title'}
                      onClick={() => changeSearchScope('title')}
                    >
                      {t('sessionList.searchScopeTitle')}
                    </button>
                    <button
                      type="button"
                      classList={{ on: searchScope() === 'content' }}
                      aria-pressed={searchScope() === 'content'}
                      onClick={() => changeSearchScope('content')}
                    >
                      {t('sessionList.searchScopeContent')}
                    </button>
                  </div>
                  <Show when={searchLoading()}>
                    <span class="session-search-spinner" aria-hidden="true" />
                  </Show>
                  <Show when={searchResult()}>
                    <span class="session-search-count">
                      {t('sessionList.searchResults', {
                        sessions: searchSummary().sessions,
                        matches: searchSummary().matches,
                      })}
                    </span>
                  </Show>
                  <Show when={searchDraft()}>
                    <button
                      class="session-search-clear"
                      type="button"
                      title={t('sessionList.searchClear')}
                      aria-label={t('sessionList.searchClear')}
                      onClick={clearSearch}
                    >
                      <Icon name="close" size={12} />
                    </button>
                  </Show>
                </div>
              </div>
              <span class="tag project-count">
                {t('sessionList.projectSessions', { count: browsing() ? pagedTotal() : items().length })}
              </span>
              <Show when={listedTokens() > 0}>
                <span
                  class="tag project-usage"
                  title={t('sessionList.totalTokens', { tokens: formatNumber(listedTokens()) })}
                >
                  {t('sessionList.totalTokens', { tokens: formatTokenCompact(listedTokens()) })}
                </span>
              </Show>
              <button class="icon-btn" title={t('sessionList.refresh')} onClick={() => void refreshSessions()}>
                <Icon name="refresh" size={16} />
              </button>
              <Show when={project()}>
                <button
                  class="icon-btn"
                  classList={{ active: workspaceOpen() }}
                  title={t('chat.viewWorkspace')}
                  aria-label={t('chat.viewWorkspace')}
                  aria-pressed={workspaceOpen()}
                  onClick={() => toggleWorkspacePanel(projectPanelKey())}
                >
                  <Icon name="panel-right" size={16} />
                </button>
                <button class="btn primary" onClick={onNewSession}>
                  <Icon name="plus" size={15} />
                  {t('topbar.newSession')}
                </button>
              </Show>
            </div>

            <div class="home-scroll" ref={(el) => (scrollEl = el)}>
              <Show when={searchActive() ? null : project()}>
                {(ws) => <WorkspaceInfoPanel workspaceId={ws().workspaceId} />}
              </Show>

              <Show when={searchActive()}>
                <div class="session-search-results" classList={{ loading: searchLoading() }}>
                  <Show when={searchError()}>
                    <div class="notice error" style={{ 'margin-bottom': '12px' }}>
                      <Icon name="alert" size={16} />
                      <span>{t('sessionList.searchFailed', { message: searchError() })}</span>
                    </div>
                  </Show>

                  <Show when={!searchError() && searchResult()}>
                    {(result) => (
                      <>
                        <div class="session-search-facets">
                          <span class="session-search-facet-label">{t('sidebar.projects')}</span>
                          <button
                            type="button"
                            class="session-search-facet"
                            classList={{ on: searchProject() === null }}
                            onClick={() => setSearchProject(null)}
                          >
                            {t('sessionList.searchProjectAll')}
                          </button>
                          <For each={searchProjectFacets()}>
                            {(facet) => (
                              <button
                                type="button"
                                class="session-search-facet"
                                classList={{ on: searchProject() === facet.key }}
                                onClick={() => setSearchProject(facet.key)}
                              >
                                {facet.label} <span>{facet.count}</span>
                              </button>
                            )}
                          </For>

                          <span class="session-search-facet-label time">{t('sessionList.searchTimeLabel')}</span>
                          <button
                            type="button"
                            class="session-search-facet"
                            classList={{ on: searchBucket() === '' }}
                            onClick={() => setSearchBucket('')}
                          >
                            {t('sessionList.searchTimeAll')}
                          </button>
                          <For each={searchBucketFacets()}>
                            {(facet) => (
                              <button
                                type="button"
                                class="session-search-facet"
                                classList={{ on: searchBucket() === facet.key }}
                                onClick={() => setSearchBucket(facet.key)}
                              >
                                {facet.label} <span>{facet.count}</span>
                              </button>
                            )}
                          </For>
                        </div>

                        <div class="session-search-results-head">
                          <div class="session-search-results-title">
                            {t('sessionList.searchResultFor', { query: result().query })}
                            <span>
                              {t('sessionList.searchResults', {
                                sessions: searchSummary().sessions,
                                matches: searchSummary().matches,
                              })}
                            </span>
                          </div>
                          <span class="tag">{searchScopeLabel()}</span>
                        </div>

                        <Show when={result().truncated}>
                          <div class="session-search-truncated">{t('sessionList.searchTruncated')}</div>
                        </Show>

                        <For each={searchVisibleSessions()}>
                          {(hit) => (
                            <SessionSearchCard
                              hit={hit}
                              query={result().query}
                              now={now()}
                              onOpen={() => openSession(hit.sessionId)}
                            />
                          )}
                        </For>

                        <Show when={searchVisibleSessions().length === 0}>
                          <div class="empty session-search-empty">
                            <Icon name="search" size={28} />
                            <h2>
                              {searchFiltering()
                                ? t('sessionList.searchNoFacet')
                                : t('sessionList.searchEmpty', { query: result().query })}
                            </h2>
                            <p>
                              {searchFiltering()
                                ? t('sessionList.searchNoFacetHint')
                                : t('sessionList.searchEmptyHint')}
                            </p>
                          </div>
                        </Show>
                      </>
                    )}
                  </Show>

                  <Show when={!searchError() && !searchResult()}>
                    <div class="loading-line">{t('sessionList.searchLoading')}</div>
                  </Show>
                </div>
              </Show>

              <div class="session-list-body" classList={{ hidden: searchActive() }}>
                <AsyncState
                  error={sessionsError()}
                  onRetry={() => void refreshSessions()}
                  mask={false}
                  variant="press"
                />

                <Show when={!sessionsLoading() && !(browsing() && pageLoading())} fallback={<div class="loading-line">{t('sessionList.loading')}</div>}>
                <Show
                  when={items().length > 0}
                  fallback={
                    <Show when={!(browsing() && pageError())}>
                      <div class="empty">
                        <Icon name="message" size={30} />
                        <Show
                          when={project()}
                          fallback={
                            <Show when={browsing()} fallback={<p>{t('sessionList.unassignedHint')}</p>}>
                              <h2>{t('sessionList.allSessionsEmpty')}</h2>
                              <p>{t('sessionList.allSessionsEmptyHint')}</p>
                            </Show>
                          }
                        >
                          <h2>{t('sessionList.emptyProjectTitle')}</h2>
                          <p>{t('sessionList.emptyProjectBody')}</p>
                          <button class="btn primary" onClick={onNewSession}>
                            <Icon name="plus" size={16} />
                            {t('topbar.newSession')}
                          </button>
                        </Show>
                      </div>
                    </Show>
                  }
                >
                  <For each={groups()}>
                    {(group) => (
                      <div class="group">
                        <div class="group-head">
                          <span class="group-title">{group.title}</span>
                          <span class="group-count">
                            {t('sessionList.projectSessions', { count: group.count })}
                          </span>
                        </div>
                        <For each={group.items}>
                          {(session) =>
                            sessionRow(
                              session,
                              group.key,
                              now,
                              (event, item) =>
                                sessionActions.openMenu(event, item),
                              browsing(),
                            )
                          }
                        </For>
                      </div>
                    )}
                  </For>
                </Show>
              </Show>
                <Show when={browsing()}>
                  <div class="session-list-foot">
                    <Show when={pageError()}>
                      <button
                        type="button"
                        class="more-line error"
                        onClick={() => void (pagedHasNext() ? loadMorePage() : loadFirstPage())}
                      >
                        {t('sessionList.loadFailedRetry')}
                      </button>
                    </Show>
                    <Show when={!pageError() && pagedHasNext() && !pageAppending()}>
                      <button
                        type="button"
                        class="more-line"
                        onClick={() => void loadMorePage()}
                      >
                        {t('sessionList.loadMore')}
                        <Icon name="chevron-down" size={12} />
                      </button>
                    </Show>
                    <Show when={!pageError() && !pagedHasNext() && !pageLoading() && !pageAppending() && items().length > 0}>
                      <span class="end-line">{t('sessionList.allLoaded')}</span>
                    </Show>
                    <Show when={pageAppending() && !pageLoading()}>
                      <span class="busy-line">{t('sessionList.loading')}</span>
                    </Show>
                    <div ref={sentinelEl} class="load-sentinel" aria-hidden="true" />
                  </div>
                </Show>
              </div>
            </div>
          </Show>
        </div>
      </Show>

      {/* 项目文件抽屉：与对话页同一个 WorkspacePanel；本页没有会话，树状态按项目记一份 */}
      <Show when={!props.main && project()}>
        <Show when={workspaceOpen() && !narrow()}>
          <SideResizer label={t('chat.resizeWorkspace')} target={workspaceResizeTarget} invert />
        </Show>
        <div
          class="ws-dock"
          classList={{ 'is-open': workspaceOpen() }}
          style={{ '--ws-width': `${workspaceWidth()}px` }}
          inert={!workspaceOpen()}
          aria-hidden={!workspaceOpen()}
        >
          <Show when={workspacePainted()}>
            <WorkspacePanel
              sessionId={`project:${project()!.workspaceId}`}
              workspaceId={project()!.workspaceId}
              width={workspaceWidth()}
              usageScope="all"
            />
          </Show>
        </div>
      </Show>

      <Show when={newProject()}>
        <NewProjectWizard onClose={() => setNewProject(false)} onCreate={(input) => createWorkspace(input)} />
      </Show>

      {sessionActions.render()}
    </div>
  );
}

/** 把搜索结果里的关键词标成 `<mark>`，其余字符原样保留。 */
function HighlightedText(props: { query: string; text: string }) {
  const segments = createMemo(() => splitSessionSearchHighlight(props.text, props.query));
  return (
    <For each={segments()}>
      {(segment) => (segment.hit ? <mark>{segment.text}</mark> : <>{segment.text}</>)}
    </For>
  );
}

/** 搜索结果的一张会话卡片：标题命中 + 内容片段 + 打开入口。 */
function SessionSearchCard(props: {
  hit: SessionSearchSession;
  query: string;
  now: number;
  onOpen: () => void;
}) {
  const title = () => sessionTitle(props.hit);
  const time = () => sessionTime(props.hit);
  const bucket = () => dayBucket(time());
  const contentCount = () => props.hit.matchCount - (props.hit.titleMatched ? 1 : 0);
  const more = () => Math.max(0, contentCount() - props.hit.snippets.length);

  return (
    <div
      class="session-search-card"
      role="button"
      tabIndex={0}
      title={title()}
      onClick={props.onOpen}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          props.onOpen();
        }
      }}
    >
      <div class="session-search-card-top">
        <Show
          when={props.hit.workspaceId}
          fallback={
            <span class="ws-badge sm muted" title={t('sidebar.unassigned')}>
              <Icon name="message" size={12} />
            </span>
          }
        >
          {(workspaceId) => (
            <span
              class="ws-badge sm"
              style={{ background: workspaceColor(workspaceId()) }}
              title={searchOwnerLabel(workspaceId())}
            >
              {workspaceInitial(workspaceName(workspaceId()))}
            </span>
          )}
        </Show>
        <span class="session-search-card-title">
          <HighlightedText text={title()} query={props.query} />
        </span>
        <Show when={props.hit.titleMatched}>
          <span class="session-search-hit title">{t('sessionList.searchTitleHit')}</span>
        </Show>
        <Show when={props.hit.snippets.length > 0}>
          <span class="session-search-hit content">{t('sessionList.searchContentHit')}</span>
        </Show>
        <span class="session-search-card-meta">
          {searchOwnerLabel(props.hit.workspaceId)} · {formatSessionTime(time(), bucket(), props.now)} ·{' '}
          {t('sessionList.searchHitCount', { count: props.hit.matchCount })}
        </span>
      </div>

      <For each={props.hit.snippets}>
        {(snippet) => (
          <div class="session-search-snippet">
            <span class="role">{searchRoleLabel(snippet.role)}</span>
            <span class="text">
              <HighlightedText text={snippet.content} query={props.query} />
            </span>
          </div>
        )}
      </For>

      <div class="session-search-card-foot">
        <span>
          {more() > 0
            ? t('sessionList.searchMoreHits', { count: more() })
            : `${t('sessionList.messages', { count: props.hit.messageCount })}${
                props.hit.totalTokens > 0
                  ? ` · ${t('sessionList.totalTokens', { tokens: formatTokenCompact(props.hit.totalTokens) })}`
                  : ''
              }`}
        </span>
        <button
          type="button"
          class="session-search-open"
          title={t('sessionList.searchOpenSession')}
          onClick={(event) => {
            event.stopPropagation();
            props.onOpen();
          }}
        >
          {t('sessionList.searchOpenSession')} →
        </button>
      </div>
    </div>
  );
}

/**
 * 一行会话。
 *
 * `showProject` 为真时（全部会话视图）行首补一个项目徽标：跨项目混排时不带归属就分不清来源；
 * 单项目视图里归属已由页头说明，不再重复。
 */
function sessionRow(
  session: {
    sessionId: string;
    title?: string | null;
    createdAt: string;
    updatedAt?: string | null;
    messageCount: number;
    totalTokens: number;
    workspaceId?: string | null;
    compactionCount?: number;
  },
  bucket: DayBucket,
  now: () => number,
  onMenu: (event: MouseEvent, target: { sessionId: string; title?: string | null }) => void,
  showProject = false,
) {
  const time = sessionTime(session);
  const label = sessionTitle(session);
  /** 会话累计 Token；旧数据缺失时按 0 处理，不显示。 */
  const tokens = () => session.totalTokens ?? 0;
  /** 会话所属项目名，口径与左栏一致（项目未命名时显示根路径）。 */
  const owner = (): string => {
    if (!session.workspaceId) return t('sidebar.unassigned');
    const project = projectWorkspaces().find((item) => item.workspaceId === session.workspaceId);
    return (project ? projectName(project) : workspaceName(session.workspaceId)) || t('sidebar.unassigned');
  };
  return (
    <div
      class="session-row"
      role="button"
      tabIndex={0}
      title={showProject ? `${owner()} / ${label}` : undefined}
      onClick={() => openSession(session.sessionId)}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || event.key === ' ') openSession(session.sessionId);
      }}
    >
      <Show when={showProject}>
        <Show
          when={session.workspaceId}
          fallback={
            <span class="ws-badge sm muted" title={t('sidebar.unassigned')}>
              <Icon name="message" size={12} />
            </span>
          }
        >
          {(workspaceId) => (
            <span
              class="ws-badge sm"
              style={{ background: workspaceColor(workspaceId()) }}
              title={owner()}
            >
              {workspaceInitial(workspaceName(workspaceId()))}
            </span>
          )}
        </Show>
      </Show>
      <span class="session-title">{truncate(label, 60)}</span>
      <span class="session-meta">
        <span class="session-time" title={formatAbsoluteTime(time)}>
          {formatSessionTime(time, bucket, now())}
        </span>
        <span class="session-meta-dot" aria-hidden="true">
          ·
        </span>
        <span class="session-count">{t('sessionList.messages', { count: session.messageCount })}</span>
        <Show when={(session.compactionCount ?? 0) > 0}>
          <span class="session-compacted">
            {t('sessionList.compacted', { count: session.compactionCount ?? 0 })}
          </span>
        </Show>
      </span>
      <Show when={tokens() > 0}>
        <span class="session-tokens" title={t('sessionList.totalTokens', { tokens: formatNumber(tokens()) })}>
          {t('sessionList.totalTokens', { tokens: formatTokenCompact(tokens()) })}
        </span>
      </Show>
      <span class="session-actions">
        <button class="icon-btn" title={t('common.more')} onClick={(event) => onMenu(event, session)}>
          <Icon name="more" size={16} />
        </button>
      </span>
    </div>
  );
}
