import { createEffect, createMemo, createSignal, For, onMount, Show } from 'solid-js';

import { ConfirmActionDialog, Modal, TextPromptDialog } from '../components/Dialog';
import { Icon } from '../components/Icons';
import { AsyncState, ErrorBlock, LoadingMask } from '../components/LoadingMask';
import { PopMenu, menuAt } from '../components/PopMenu';
import { ProjectSidebar } from '../components/ProjectSidebar';
import { SideResizer } from '../components/SideResizer';
import { joinWorkspacePath, WorkspaceDirPicker } from '../components/WorkspaceDirPicker';
import { formatRelative } from '../lib/format';
import { openSession } from '../lib/router';
import { sidebarCollapsed, useNarrowViewport } from '../lib/sidebar';
import { settingsApi } from '../lib/settings';
import type {
  IndexReport,
  LintFinding,
  LlmWikiBase,
  WikiFileInfo,
  WikiLintReport,
  WikiPageInfo,
  WikiStatus,
} from '../lib/types';
import { indexSummary, wikiApi } from '../lib/wiki';
import { workspaceColor, workspaceInitial } from '../lib/workspace';
import { openFilePreview } from '../stores/filePreview';
import {
  createSessionInWorkspace,
  refreshSessions,
  sessions,
  setVisibleWikiBases,
  showToast,
} from '../stores/app';
import { currentUser } from '../stores/auth';
import {
  syncWikiPanelWidth,
  toggleWikiPanelCollapsed,
  wikiPanelCollapsed,
  wikiPanelTarget,
  wikiPanelWidth,
} from '../lib/wikiPanel';
import { t, type MessageKey } from '../i18n';

interface WikiGroup {
  key: string;
  name: string;
  raw: string;
  items: LlmWikiBase[];
}

type RowMenu = { base: LlmWikiBase; x: number; y: number };
type GroupMenu = { name: string; count: number; x: number; y: number };

const MENU_ITEM_HEIGHT = 34;

/**
 * LLM Wiki 知识库管理页。
 *
 * 三栏：项目树 | 知识库菜单（我的/公共 + 分组）| 详情。
 * 本人可维护分组与可见性；他人公共知识库只读，可检索、可开会话。
 */
export function LlmWikiPage() {
  const [bases, setBases] = createSignal<LlmWikiBase[]>([]);
  const [selected, setSelected] = createSignal<string | null>(null);
  const [status, setStatus] = createSignal<WikiStatus | null>(null);
  const [files, setFiles] = createSignal<WikiFileInfo[]>([]);
  const [pages, setPages] = createSignal<WikiPageInfo[]>([]);
  const [fileFilter, setFileFilter] = createSignal('');
  const [lint, setLint] = createSignal<WikiLintReport | null>(null);
  const [report, setReport] = createSignal('');
  const [busy, setBusy] = createSignal<string | null>(null);
  const [glob, setGlob] = createSignal('');

  const [creating, setCreating] = createSignal(false);
  const [roots, setRoots] = createSignal<string[]>([]);
  const [newRoot, setNewRoot] = createSignal('');
  const [newSubPath, setNewSubPath] = createSignal('');
  const [newName, setNewName] = createSignal('');
  const [newGroup, setNewGroup] = createSignal('');
  const [newPublic, setNewPublic] = createSignal(false);
  const [saving, setSaving] = createSignal(false);
  const [chatBusy, setChatBusy] = createSignal(false);

  const [pendingDelete, setPendingDelete] = createSignal<LlmWikiBase | null>(null);
  const [pendingRename, setPendingRename] = createSignal<LlmWikiBase | null>(null);
  const [pendingMove, setPendingMove] = createSignal<LlmWikiBase | null>(null);
  const [pendingGroupRename, setPendingGroupRename] = createSignal<{ name: string; count: number } | null>(null);
  const [pendingGroupDelete, setPendingGroupDelete] = createSignal<{ name: string; count: number } | null>(null);
  const [pendingClear, setPendingClear] = createSignal(false);
  const [rowMenu, setRowMenu] = createSignal<RowMenu | null>(null);
  const [groupMenu, setGroupMenu] = createSignal<GroupMenu | null>(null);

  const [search, setSearch] = createSignal('');
  const [listLoading, setListLoading] = createSignal(true);
  const [listError, setListError] = createSignal<string | null>(null);
  const [detailLoading, setDetailLoading] = createSignal(false);
  const [detailError, setDetailError] = createSignal<string | null>(null);
  const [collapsedSections, setCollapsedSections] = createSignal<string[]>([]);
  const [collapsedGroups, setCollapsedGroups] = createSignal<string[]>([]);

  const narrow = useNarrowViewport();
  const collapsed = () => wikiPanelCollapsed() && !narrow();

  const current = () => bases().find((item) => item.workspaceId === selected()) ?? null;
  const isOwner = () => current()?.isOwner === true;
  const isAdmin = () => currentUser()?.isAdmin === true;

  createEffect(() => syncWikiPanelWidth());

  const reload = async (keep?: string | null) => {
    setListLoading(true);
    setListError(null);
    try {
      const list = await wikiApi.list();
      setBases(list);
      setVisibleWikiBases(list);
      const next = keep ?? selected();
      if (next && list.some((item) => item.workspaceId === next)) {
        await select(next);
      } else if (!narrow() && list.length > 0) {
        await select(list[0].workspaceId);
      } else {
        setSelected(null);
        setStatus(null);
        setFiles([]);
        setPages([]);
        setLint(null);
        setReport('');
      }
    } catch (error) {
      // 保留已加载的知识库列表，仅提示失败
      setListError((error as Error).message || t('common.loadFailed'));
    } finally {
      setListLoading(false);
    }
  };

  const select = async (workspaceId: string) => {
    setSelected(workspaceId);
    setLint(null);
    setReport('');
    setFileFilter('');
    setDetailError(null);
    setDetailLoading(true);
    try {
      await Promise.all([loadStatus(workspaceId), loadFiles(workspaceId), loadPages(workspaceId)]);
    } finally {
      setDetailLoading(false);
    }
  };

  const reportDetailError = (error: unknown) => {
    const message = error instanceof Error ? error.message : t('common.loadFailed');
    setDetailError((current) => current ?? message);
    showToast(message, 'error');
  };

  const loadStatus = async (workspaceId: string) => {
    try {
      setStatus(await wikiApi.status(workspaceId));
    } catch (error) {
      reportDetailError(error);
    }
  };

  const loadFiles = async (workspaceId: string) => {
    try {
      setFiles(await wikiApi.listFiles(workspaceId));
    } catch (error) {
      reportDetailError(error);
    }
  };

  const loadPages = async (workspaceId: string) => {
    try {
      setPages(await wikiApi.listPages(workspaceId));
    } catch (error) {
      reportDetailError(error);
    }
  };

  onMount(() => {
    void reload(null);
  });

  const run = async (key: string, action: () => Promise<void>) => {
    if (busy()) return;
    setBusy(key);
    try {
      await action();
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setBusy(null);
    }
  };

  const summarize = (result: IndexReport, prefix: MessageKey) => {
    setReport(t('wiki.report', { prefix: t(prefix), summary: indexSummary(result) }));
    if (result.errors.length > 0) {
      showToast(t('wiki.doneWithErrors', { prefix: t(prefix), count: result.errors.length }), 'error');
    } else {
      showToast(t('wiki.done', { prefix: t(prefix) }), 'success');
    }
  };

  const doIndex = () =>
    run('index', async () => {
      const id = selected();
      if (!id) return;
      summarize(await wikiApi.index(id, glob()), 'wiki.op.index');
      await loadStatus(id);
      await loadFiles(id);
      await loadPages(id);
    });

  const doRebuild = () =>
    run('rebuild', async () => {
      const id = selected();
      if (!id) return;
      summarize(await wikiApi.rebuild(id), 'wiki.op.rebuild');
      await loadStatus(id);
      await loadPages(id);
    });

  const doLint = () =>
    run('lint', async () => {
      const id = selected();
      if (!id) return;
      const result = await wikiApi.lint(id);
      setLint(result);
      showToast(
        t('wiki.lintDone', { count: result.findings.length }),
        result.findings.length > 0 ? 'error' : 'success',
      );
      await loadStatus(id);
    });

  const openCreate = () => {
    setCreating(true);
    void settingsApi
      .listWorkspaceRoots()
      .then((list) => {
        setRoots(list);
        setNewRoot((prev) => (prev && list.includes(prev) ? prev : list[0] ?? ''));
      })
      .catch((error) => showToast((error as Error).message, 'error'));
  };

  const create = async () => {
    const root = newRoot().trim();
    const subPath = newSubPath().trim();
    if (!root || !subPath || saving()) return;
    setSaving(true);
    try {
      const workspace = await wikiApi.create(joinWorkspacePath(root, subPath), newName(), newGroup(), newPublic());
      setCreating(false);
      setNewRoot('');
      setNewSubPath('');
      setNewName('');
      setNewGroup('');
      setNewPublic(false);
      await reload(workspace?.workspaceId ?? null);
      showToast(t('wiki.created'), 'success');
    } catch (error) {
      showToast((error as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = (base: LlmWikiBase) =>
    run('delete', async () => {
      await wikiApi.remove(base.workspaceId);
      await reload(null);
      showToast(t('wiki.deleted'), 'success');
    });

  const rename = async (base: LlmWikiBase, name: string) => {
    try {
      await wikiApi.patchMeta(base.workspaceId, name, null);
      await reload(base.workspaceId);
      showToast(t('wiki.renamed'), 'success');
    } catch (error) {
      showToast((error as Error).message, 'error');
    }
  };

  const moveGroup = async (base: LlmWikiBase, groupName: string) => {
    try {
      await wikiApi.patchMeta(base.workspaceId, null, groupName);
      await reload(base.workspaceId);
      showToast(t('wiki.group.renamed'), 'success');
    } catch (error) {
      showToast((error as Error).message, 'error');
    }
  };

  const publish = async (base: LlmWikiBase, makePublic: boolean) => {
    try {
      await wikiApi.publish(base.workspaceId, makePublic);
      await reload(base.workspaceId);
      showToast(makePublic ? t('wiki.published') : t('wiki.unpublished'), 'success');
    } catch (error) {
      showToast((error as Error).message, 'error');
    }
  };

  const renameGroup = async (from: string, to: string) => {
    try {
      await wikiApi.renameGroup(from, to);
      await reload(null);
      showToast(to ? t('wiki.group.renamed') : t('wiki.group.deleted'), 'success');
    } catch (error) {
      showToast((error as Error).message, 'error');
    }
  };

  /** 知识库新建时默认未授权：授权后 Agent 才能直接读写该目录。 */
  const authorize = (workspaceId: string) =>
    run('authorize', async () => {
      await settingsApi.authorizeWorkspace(workspaceId);
      await reload(workspaceId);
      showToast(t('wiki.authorized'), 'success');
    });

  const clear = () =>
    run('clear', async () => {
      const id = selected();
      if (!id) return;
      await wikiApi.clear(id);
      await loadStatus(id);
      await loadFiles(id);
      await loadPages(id);
      showToast(t('wiki.cleared'), 'success');
    });

  const indexReady = () =>
    (status()?.indexedFiles ?? 0) > 0 && (status()?.indexedChunks ?? 0) > 0;

  const startChat = async () => {
    const workspace = current();
    if (!workspace || chatBusy() || !indexReady()) return;

    setChatBusy(true);
    try {
      await refreshSessions();
      const existing = sessions()
        .filter((item) => item.workspaceId === workspace.workspaceId)
        .sort((a, b) => (b.updatedAt ?? b.createdAt).localeCompare(a.updatedAt ?? a.createdAt))[0];
      const sessionId = existing?.sessionId
        ?? await createSessionInWorkspace(workspace.workspaceId, t('wiki.chatSessionTitle'));
      if (sessionId) openSession(sessionId);
    } finally {
      setChatBusy(false);
    }
  };

  const findingText = (finding: LintFinding) => `${finding.path} · ${finding.detail}`;

  const grouped = (items: LlmWikiBase[], prefix: string): WikiGroup[] => {
    const named = new Map<string, LlmWikiBase[]>();
    const ungrouped: LlmWikiBase[] = [];
    for (const item of items) {
      const name = (item.groupName ?? '').trim();
      if (!name) {
        ungrouped.push(item);
        continue;
      }
      const bucket = named.get(name) ?? [];
      bucket.push(item);
      named.set(name, bucket);
    }
    const result = [...named.keys()]
      .sort((a, b) => a.localeCompare(b))
      .map((name) => ({ key: `${prefix}:g:${name}`, name, raw: name, items: named.get(name) ?? [] }));
    if (ungrouped.length > 0) {
      result.push({ key: `${prefix}:g:`, name: t('wiki.ungrouped'), raw: '', items: ungrouped });
    }
    return result;
  };

  const matches = (base: LlmWikiBase, keyword: string): boolean =>
    [base.name, base.groupName, base.ownerName].some((text) =>
      (text ?? '').toLowerCase().includes(keyword),
    );

  const mine = createMemo(() => {
    const keyword = search().trim().toLowerCase();
    const list = bases().filter((item) => item.isOwner);
    return grouped(keyword ? list.filter((item) => matches(item, keyword)) : list, 'mine');
  });

  const shared = createMemo(() => {
    const keyword = search().trim().toLowerCase();
    const list = bases().filter((item) => !item.isOwner);
    return grouped(keyword ? list.filter((item) => matches(item, keyword)) : list, 'public');
  });

  const sectionCollapsed = (key: string) => collapsedSections().includes(key);
  const toggleSection = (key: string) =>
    setCollapsedSections((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );
  const groupCollapsed = (key: string) => collapsedGroups().includes(key);
  const toggleGroup = (key: string) =>
    setCollapsedGroups((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );

  const openRowMenu = (event: MouseEvent, base: LlmWikiBase) => {
    event.stopPropagation();
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const rows = base.isOwner ? 4 : isAdmin() && !base.isOwner ? 1 : 0;
    if (rows === 0) return;
    const position = menuAt(rect, { width: 188, height: rows * MENU_ITEM_HEIGHT + 12, align: 'end' });
    setRowMenu({ base, ...position });
  };

  const openGroupMenu = (event: MouseEvent, group: WikiGroup) => {
    event.stopPropagation();
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const position = menuAt(rect, { width: 172, height: 2 * MENU_ITEM_HEIGHT + 12, align: 'end' });
    setGroupMenu({ name: group.raw, count: group.items.length, ...position });
  };

  const row = (base: LlmWikiBase) => (
    <div
      class="wiki-row-item"
      classList={{ selected: base.workspaceId === selected() }}
      role="button"
      tabIndex={0}
      title={base.isOwner ? base.rootPath ?? base.name : `${base.name} · ${base.ownerName ?? ''}`}
      onClick={() => void select(base.workspaceId)}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          void select(base.workspaceId);
        }
      }}
    >
      <span class="ws-badge" style={{ background: workspaceColor(base.workspaceId) }}>
        {workspaceInitial(base.name)}
      </span>
      <span class="side-name">{base.name}</span>
      <Show when={base.visibility === 'public'}>
        <span class="tag wiki-row-tag">{t('wiki.publicTag')}</span>
      </Show>
      <Show when={!base.isOwner}>
        <span class="wiki-row-owner" title={base.ownerName ?? ''}>{base.ownerName ?? ''}</span>
      </Show>
      <Show when={base.isOwner || (isAdmin() && base.visibility === 'public')}>
        <button
          class="icon-btn"
          title={t('common.more')}
          onClick={(event) => openRowMenu(event, base)}
        >
          <Icon name="more" size={15} />
        </button>
      </Show>
    </div>
  );

  const section = (key: string, title: string, groups: WikiGroup[]) => (
    <Show when={groups.length > 0}>
      <div class="wiki-section-item">
        <div
          class="wiki-section-head"
          role="button"
          tabIndex={0}
          onClick={() => toggleSection(key)}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return;
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              toggleSection(key);
            }
          }}
        >
          <button class="side-chevron" aria-expanded={!sectionCollapsed(key)} onClick={(event) => {
            event.stopPropagation();
            toggleSection(key);
          }}>
            <Icon name={sectionCollapsed(key) ? 'chevron-right' : 'chevron-down'} size={13} />
          </button>
          <span class="section-label">{title}</span>
          <span class="side-count">{groups.reduce((sum, group) => sum + group.items.length, 0)}</span>
        </div>
        <Show when={!sectionCollapsed(key)}>
          <For each={groups}>
            {(group) => (
              <div class="wiki-group-item">
                <div
                  class="wiki-group-head"
                  role="button"
                  tabIndex={0}
                  onClick={() => toggleGroup(group.key)}
                  onKeyDown={(event) => {
                    if (event.target !== event.currentTarget) return;
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      toggleGroup(group.key);
                    }
                  }}
                >
                  <button class="side-chevron" aria-expanded={!groupCollapsed(group.key)} onClick={(event) => {
                    event.stopPropagation();
                    toggleGroup(group.key);
                  }}>
                    <Icon name={groupCollapsed(group.key) ? 'chevron-right' : 'chevron-down'} size={12} />
                  </button>
                  <span class="wiki-group-name">{group.name}</span>
                  <span class="side-count">{group.items.length}</span>
                  <Show when={key === 'mine' && group.raw}>
                    <span class="session-actions">
                      <button
                        class="icon-btn"
                        title={t('wiki.group.rename')}
                        onClick={(event) => openGroupMenu(event, group)}
                      >
                        <Icon name="more" size={15} />
                      </button>
                    </span>
                  </Show>
                </div>
                <Show when={!groupCollapsed(group.key)}>
                  <For each={group.items}>{row}</For>
                </Show>
              </div>
            )}
          </For>
        </Show>
      </div>
    </Show>
  );

  /** 页面卡片类型徽标。 */
  const pageTypeKey = (type: string): MessageKey => {
    switch (type) {
      case 'overview': return 'wiki.pageType.overview';
      case 'index': return 'wiki.pageType.index';
      case 'entity': return 'wiki.pageType.entity';
      case 'concept': return 'wiki.pageType.concept';
      case 'query': return 'wiki.pageType.query';
      default: return 'wiki.pageType.source';
    }
  };

  const filteredFiles = createMemo(() => {
    const keyword = fileFilter().trim().toLowerCase();
    if (!keyword) return files();
    return files().filter((file) => file.filePath.toLowerCase().includes(keyword));
  });

  /** 作者可点开页面与已索引文件；公共读者没有该工作区的文件读权限。 */
  const openPage = (page: WikiPageInfo) => {
    const workspace = current();
    if (!workspace?.isOwner) return;
    openFilePreview(`wiki/${page.relativePath}`, workspace.workspaceId);
  };

  /** 已索引文件展示路径：作者拿到的绝对路径压成知识库相对路径。 */
  const fileDisplayPath = (file: WikiFileInfo): string => {
    const root = current()?.rootPath ?? '';
    return root && file.filePath.startsWith(root)
      ? file.filePath.slice(root.length).replace(/^[\\/]+/, '')
      : file.filePath;
  };

  const openIndexedFile = (file: WikiFileInfo) => {
    const workspace = current();
    if (!workspace?.isOwner) return;
    openFilePreview(fileDisplayPath(file), workspace.workspaceId);
  };

  const showList = () => !narrow() || !selected();
  const showDetail = () => !narrow() || !!selected();

  return (
    <div class="home-body wiki-page">
      <ProjectSidebar searchFocus />
      <Show when={!narrow() && !sidebarCollapsed()}>
        <SideResizer label={t('sessionList.resizeLabel')} />
      </Show>

      <Show when={showList()}>
        <aside
          class="home-side wiki-side"
          classList={{ collapsed: collapsed() }}
          style={narrow() || collapsed() ? undefined : { 'flex-basis': `${wikiPanelWidth()}px` }}
        >
          <div class="side-head">
            <Show when={!narrow()}>
              <button
                class="icon-btn side-toggle"
                title={collapsed() ? t('sidebar.expand') : t('sidebar.collapse')}
                onClick={toggleWikiPanelCollapsed}
              >
                <Icon name="panel-left" size={17} />
              </button>
            </Show>
            <Show when={!collapsed()}>
              <span class="section-label">{t('wiki.sectionTitle')}</span>
            </Show>
            <div class="side-actions">
              <button class="icon-btn" title={t('wiki.new')} onClick={openCreate}>
                <Icon name="plus" size={17} />
              </button>
            </div>
          </div>

          <Show when={!collapsed()}>
            <div class="side-search">
              <input
                type="search"
                placeholder={t('wiki.searchPlaceholder')}
                aria-label={t('wiki.searchPlaceholder')}
                value={search()}
                onInput={(event) => setSearch(event.currentTarget.value)}
              />
            </div>
          </Show>

          <Show when={!collapsed()}>
            <div
              class="wiki-tree has-loading-mask"
              classList={{ 'is-first-load': listLoading() && bases().length === 0 }}
            >
              {section('mine', t('wiki.privateSection'), mine())}
              {section('public', t('wiki.publicSection'), shared())}
              <Show when={bases().length === 0 && !listLoading()}>
                <span class="side-hint faint">{t('wiki.emptySide')}</span>
              </Show>
              <Show when={bases().length > 0 && mine().length === 0 && shared().length === 0}>
                <span class="side-hint faint">{t('agents.noMatch')}</span>
              </Show>
              <LoadingMask when={listLoading()} tone={bases().length > 0 ? 'refresh' : 'page'} />
            </div>
            <ErrorBlock
              when={!!listError() && !listLoading()}
              message={listError() ?? undefined}
              onRetry={() => void reload()}
            />
          </Show>
        </aside>
      </Show>

      <Show when={!narrow() && !collapsed()}>
        <SideResizer label={t('wiki.resizeLabel')} target={wikiPanelTarget} />
      </Show>

      <Show when={showDetail()}>
        <div class="home-main wiki-main">
          <Show
            when={current()}
            fallback={
              <div class="empty">
                <Icon name="brain" size={30} />
                <h2>{t('wiki.emptyTitle')}</h2>
                <p>{t('wiki.emptyHint')}</p>
                <button class="btn primary" onClick={openCreate}>
                  <Icon name="plus" size={16} />
                  {t('wiki.new')}
                </button>
              </div>
            }
          >
            {(workspace) => (
              <>
                <div class="home-scroll wiki-main-scroll has-loading-mask" classList={{ 'is-first-load': detailLoading() && files().length === 0 }}>
                  <AsyncState
                    loading={detailLoading() && files().length === 0}
                    error={detailError()}
                    onRetry={() => {
                      const workspaceId = selected();
                      if (workspaceId) void select(workspaceId);
                    }}
                    variant={files().length > 0 ? 'press' : 'inline'}
                  />
                  <div class="wiki-head">
                    <Show when={narrow()}>
                      <button class="btn ghost" onClick={() => setSelected(null)}>
                        <Icon name="arrow-left" size={15} />
                        {t('chat.backToList')}
                      </button>
                    </Show>
                    <div>
                      <div class="dialog-title">{workspace().name}</div>
                      <Show
                        when={workspace().isOwner}
                        fallback={
                          <div class="dialog-sub">
                            {t('wiki.ownerTag', { name: workspace().ownerName ?? '' })} · {t('wiki.publicTag')}
                          </div>
                        }
                      >
                        <div class="dialog-sub mono">{workspace().rootPath}</div>
                      </Show>
                    </div>
                    <div class="spacer" />
                    <Show when={workspace().isOwner && !workspace().isAuthorized}>
                      <button class="btn ghost" disabled={!!busy()} onClick={() => void authorize(workspace().workspaceId)}>
                        {busy() === 'authorize' ? t('wiki.authorizing') : t('wiki.authorize')}
                      </button>
                    </Show>
                    <Show when={workspace().isOwner || (isAdmin() && workspace().visibility === 'public')}>
                      <button
                        class="btn ghost"
                        disabled={!!busy()}
                        onClick={() => void publish(workspace(), workspace().visibility !== 'public')}
                      >
                        <Icon name={workspace().visibility === 'public' ? 'unshare' : 'share'} size={15} />
                        {workspace().visibility === 'public' ? t('wiki.unpublish') : t('wiki.publish')}
                      </button>
                    </Show>
                    <button class="btn ghost" disabled={!!busy()} onClick={() => void reload(selected())}>
                      <Icon name="refresh" size={15} />
                      {t('common.refresh')}
                    </button>
                  </div>

                  <Show when={!workspace().isOwner}>
                    <div class="notice" style={{ 'margin-bottom': '12px' }}>
                      <Icon name="info" size={16} />
                      <span>{t('wiki.publicReadonly')}</span>
                    </div>
                  </Show>

                  <div class="wiki-meta-line">
                    <span><b>{status()?.pageCount ?? 0}</b> {t('wiki.pageCount')}</span>
                    <span class="wiki-meta-sep" />
                    <span><b>{status()?.indexedFiles ?? 0}</b> {t('wiki.indexedFiles')}</span>
                    <span class="wiki-meta-sep" />
                    <span><b>{status()?.indexedChunks ?? 0}</b> {t('wiki.indexedChunks')}</span>
                    <span class="wiki-meta-sep" />
                    <Show
                      when={indexReady()}
                      fallback={<span class="stat-hint">{t('wiki.noIndex')}</span>}
                    >
                      <span class="wiki-meta-ok">
                        <Icon name="check" size={13} />
                        {t('wiki.allIndexed')}
                      </span>
                    </Show>
                    <div class="spacer" />
                  </div>

                  <div class="wiki-browse">
                    <section class="wiki-browse-main">
                      <div class="wiki-sec-head">
                        <span class="section-label">{t('wiki.pagesHeading')}</span>
                        <span class="side-count">{pages().length}</span>
                        <div class="spacer" />
                        <Show when={isOwner() && pages().length > 0}>
                          <span class="stat-hint">{t('wiki.pagesHint')}</span>
                        </Show>
                      </div>

                      <Show
                        when={pages().length > 0}
                        fallback={<div class="wiki-pages-empty">{t('wiki.pagesEmpty')}</div>}
                      >
                        <div class="wiki-page-grid">
                          <For each={pages()}>
                            {(page) => (
                              <article
                                class="wiki-page-card"
                                classList={{ clickable: isOwner() }}
                                title={page.relativePath}
                                onClick={() => openPage(page)}
                              >
                                <span class="wiki-page-type" data-type={page.type}>
                                  {t(pageTypeKey(page.type))}
                                </span>
                                <h3>{page.title}</h3>
                                <p>{page.summary || page.relativePath}</p>
                                <div class="wiki-page-foot">
                                  <Show when={page.chunkCount > 0}>
                                    <span>{t('wiki.chunks', { count: page.chunkCount })}</span>
                                  </Show>
                                  <Show when={page.updated}>
                                    <span>{formatRelative(page.updated)}</span>
                                  </Show>
                                </div>
                              </article>
                            )}
                          </For>
                        </div>
                      </Show>

                      <Show when={lint()}>
                        {(result) => (
                          <div class="wiki-section">
                            <div class="section-label">
                              {t('wiki.lintReport', {
                                pages: result().pageCount,
                                findings: result().findings.length,
                              })}
                            </div>
                            <Show
                              when={result().findings.length > 0}
                              fallback={
                                <div class="notice ok">
                                  <Icon name="check" size={16} />
                                  <span>{t('wiki.lintClean')}</span>
                                </div>
                              }
                            >
                              <For each={result().findings}>
                                {(finding) => (
                                  <div class="wiki-row">
                                    <span class="tag">{finding.kind}</span>
                                    <span class="mono">{findingText(finding)}</span>
                                  </div>
                                )}
                              </For>
                            </Show>
                          </div>
                        )}
                      </Show>
                    </section>

                    <aside class="wiki-browse-side">
                      <div class="wiki-panel wiki-ask">
                        <span class="section-label">{t('wiki.askTitle')}</span>
                        <p>{t('wiki.askHint', { count: status()?.indexedChunks ?? 0 })}</p>
                        <button
                          class="btn primary block"
                          disabled={!indexReady() || !!busy() || chatBusy()}
                          title={indexReady() ? t('wiki.chatTitleReady') : t('wiki.chatTitleNotReady')}
                          onClick={() => void startChat()}
                        >
                          <Icon name="message" size={16} />
                          {chatBusy() ? t('wiki.opening') : t('wiki.chat')}
                        </button>
                        <span class="stat-hint">
                          {indexReady() ? t('wiki.chatTitleReady') : t('wiki.needIndex')}
                        </span>
                      </div>

                      <div class="wiki-panel">
                        <div class="wiki-panel-head">
                          <span class="section-label">{t('wiki.indexedFilesHeading', { count: files().length })}</span>
                        </div>
                        <div class="wiki-filter">
                          <Icon name="search" size={14} />
                          <input
                            type="search"
                            placeholder={t('wiki.filterFiles')}
                            value={fileFilter()}
                            onInput={(event) => setFileFilter(event.currentTarget.value)}
                          />
                        </div>
                        <Show
                          when={filteredFiles().length > 0}
                          fallback={
                            <span class="side-hint faint">
                              {files().length > 0 ? t('agents.noMatch') : t('wiki.noIndex')}
                            </span>
                          }
                        >
                          <div class="wiki-file-list">
                            <For each={filteredFiles()}>
                              {(file) => (
                                <button
                                  class="wiki-file-row"
                                  disabled={!isOwner()}
                                  title={file.filePath}
                                  onClick={() => openIndexedFile(file)}
                                >
                                  <span class="mono wiki-file-path">{fileDisplayPath(file)}</span>
                                  <span class="tag">{t('wiki.chunks', { count: file.chunkCount })}</span>
                                </button>
                              )}
                            </For>
                          </div>
                        </Show>
                      </div>

                      <Show when={isOwner()}>
                        <div class="wiki-panel wiki-maint">
                          <div class="wiki-panel-head">
                            <span class="section-label">{t('wiki.maintenance')}</span>
                            <div class="spacer" />
                            <Show when={indexReady()}>
                              <span class="tag wiki-tag-ok">{t('wiki.healthy')}</span>
                            </Show>
                          </div>
                          <input
                            class="text-input mono"
                            placeholder={t('wiki.globPlaceholder')}
                            value={glob()}
                            onInput={(event) => setGlob(event.currentTarget.value)}
                          />
                          <div class="wiki-maint-actions">
                            <button class="btn sm" disabled={!!busy()} onClick={() => void doIndex()}>
                              {busy() === 'index' ? t('wiki.indexing') : t('wiki.index')}
                            </button>
                            <button class="btn sm ghost" disabled={!!busy()} onClick={() => void doRebuild()}>
                              {busy() === 'rebuild' ? t('wiki.rebuilding') : t('wiki.rebuild')}
                            </button>
                            <button class="btn sm ghost" disabled={!!busy()} onClick={() => void doLint()}>
                              {busy() === 'lint' ? t('wiki.linting') : 'Lint'}
                            </button>
                            <div class="spacer" />
                            <button
                              class="btn sm danger ghost"
                              disabled={!!busy()}
                              onClick={() => setPendingClear(true)}
                            >
                              {t('wiki.clearIndex')}
                            </button>
                          </div>
                          <Show when={report()}>
                            <span class="stat-hint">{report()}</span>
                          </Show>
                          <Show when={status()?.lastRebuildSummary}>
                            <span class="stat-hint">
                              {t('wiki.lastRebuild', { summary: status()!.lastRebuildSummary ?? '' })}
                            </span>
                          </Show>
                        </div>
                      </Show>
                    </aside>
                  </div>
                </div>
              </>
            )}
          </Show>
        </div>
      </Show>

      <Show when={rowMenu()}>
        {(menu) => (
          <PopMenu style={{ left: `${menu().x}px`, top: `${menu().y}px` }} onClose={() => setRowMenu(null)}>
            <Show when={menu().base.isOwner}>
              <button class="menu-item" onClick={() => { setPendingRename(menu().base); setRowMenu(null); }}>
                {t('wiki.renameTitle')}
              </button>
              <button class="menu-item" onClick={() => { setPendingMove(menu().base); setRowMenu(null); }}>
                {t('wiki.moveGroup')}
              </button>
              <button class="menu-item" onClick={() => { void publish(menu().base, menu().base.visibility !== 'public'); setRowMenu(null); }}>
                {menu().base.visibility === 'public' ? t('wiki.unpublish') : t('wiki.publish')}
              </button>
              <button class="menu-item danger" onClick={() => { setPendingDelete(menu().base); setRowMenu(null); }}>
                {t('wiki.deleteTitle')}
              </button>
            </Show>
            <Show when={!menu().base.isOwner && isAdmin() && menu().base.visibility === 'public'}>
              <button class="menu-item danger" onClick={() => { void publish(menu().base, false); setRowMenu(null); }}>
                {t('wiki.unpublish')}
              </button>
            </Show>
          </PopMenu>
        )}
      </Show>

      <Show when={groupMenu()}>
        {(menu) => (
          <PopMenu style={{ left: `${menu().x}px`, top: `${menu().y}px` }} onClose={() => setGroupMenu(null)}>
            <button class="menu-item" onClick={() => { setPendingGroupRename({ name: menu().name, count: menu().count }); setGroupMenu(null); }}>
              {t('wiki.group.rename')}
            </button>
            <button class="menu-item danger" onClick={() => { setPendingGroupDelete({ name: menu().name, count: menu().count }); setGroupMenu(null); }}>
              {t('wiki.group.delete')}
            </button>
          </PopMenu>
        )}
      </Show>

      <Show when={creating()}>
        <Modal
          title={t('wiki.new')}
          subtitle={t('wiki.createSubtitle')}
          onClose={() => setCreating(false)}
          footer={
            <>
              <button class="btn ghost" onClick={() => setCreating(false)}>
                {t('common.cancel')}
              </button>
              <button
                class="btn primary"
                disabled={saving() || !newRoot() || !newSubPath().trim()}
                onClick={() => void create()}
              >
                {saving() ? t('wiki.creating') : t('wiki.create')}
              </button>
            </>
          }
        >
          <div class="form-stack">
            <div class="field">
              <div class="section-label">{t('wiki.nameOptional')}</div>
              <input
                class="text-input"
                placeholder={t('wiki.defaultNamePlaceholder')}
                value={newName()}
                onInput={(event) => setNewName(event.currentTarget.value)}
              />
            </div>
            <WorkspaceDirPicker
              roots={roots()}
              root={newRoot()}
              subPath={newSubPath()}
              disabled={saving()}
              rootLabel={t('workspace.rootPath')}
              subPathHint={t('wiki.subPathHint')}
              emptyRootsText={t('wiki.noRoots')}
              onRootChange={(value) => setNewRoot(value)}
              onSubPathChange={(value) => setNewSubPath(value)}
              onEnter={() => void create()}
            />
            <div class="field">
              <div class="section-label">{t('wiki.createGroup')}</div>
              <input
                class="text-input"
                placeholder={t('wiki.ungrouped')}
                value={newGroup()}
                onInput={(event) => setNewGroup(event.currentTarget.value)}
              />
            </div>
            <label class="field checkbox-row">
              <input
                type="checkbox"
                checked={newPublic()}
                onChange={(event) => setNewPublic(event.currentTarget.checked)}
              />
              <span>{t('wiki.createPublic')}</span>
            </label>
          </div>
        </Modal>
      </Show>

      <Show when={pendingRename()}>
        {(base) => (
          <TextPromptDialog
            title={t('wiki.renameTitle')}
            subtitle={t('wiki.renameSubtitle')}
            label={t('wiki.name')}
            initialValue={base().name}
            confirmText={t('common.save')}
            onClose={() => setPendingRename(null)}
            onConfirm={(value) => {
              const target = base();
              setPendingRename(null);
              void rename(target, value);
            }}
          />
        )}
      </Show>

      <Show when={pendingMove()}>
        {(base) => (
          <TextPromptDialog
            title={t('wiki.moveGroup')}
            subtitle={t('wiki.group.renameHint')}
            label={t('wiki.createGroup')}
            initialValue={base().groupName}
            confirmText={t('common.save')}
            onClose={() => setPendingMove(null)}
            onConfirm={(value) => {
              const target = base();
              setPendingMove(null);
              void moveGroup(target, value);
            }}
          />
        )}
      </Show>

      <Show when={pendingGroupRename()}>
        {(group) => (
          <TextPromptDialog
            title={t('wiki.group.rename')}
            subtitle={t('wiki.group.renameHint')}
            label={t('wiki.createGroup')}
            initialValue={group().name}
            confirmText={t('common.save')}
            onClose={() => setPendingGroupRename(null)}
            onConfirm={(value) => {
              const target = group();
              setPendingGroupRename(null);
              void renameGroup(target.name, value.trim());
            }}
          />
        )}
      </Show>

      <Show when={pendingGroupDelete()}>
        {(group) => (
          <ConfirmActionDialog
            title={t('wiki.group.delete')}
            message={t('wiki.group.deleteMessage', { name: group().name, count: group().count })}
            onClose={() => setPendingGroupDelete(null)}
            onConfirm={() => {
              const target = group();
              setPendingGroupDelete(null);
              void renameGroup(target.name, '');
            }}
          />
        )}
      </Show>

      <Show when={pendingDelete()}>
        {(base) => (
          <ConfirmActionDialog
            title={t('wiki.deleteTitle')}
            message={t('wiki.deleteMessage', { name: base().name })}
            onClose={() => setPendingDelete(null)}
            onConfirm={() => {
              const target = base();
              setPendingDelete(null);
              void remove(target);
            }}
          />
        )}
      </Show>

      <Show when={pendingClear()}>
        <ConfirmActionDialog
          title={t('wiki.clearIndex')}
          message={t('wiki.clearMessage')}
          onClose={() => setPendingClear(false)}
          onConfirm={() => {
            setPendingClear(false);
            void clear();
          }}
        />
      </Show>
    </div>
  );
}