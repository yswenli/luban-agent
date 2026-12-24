import { createEffect, createMemo, createSignal, For, on, onCleanup, onMount, Show, untrack } from 'solid-js';
import { Dynamic } from 'solid-js/web';

import { ApiError } from '../lib/api';
import { beginDragSort } from '../lib/dragSort';
import { filePreviewName, fileReadUrl, isImagePath, loadFilePreview, parseSvgViewBox, type FilePreviewContent } from '../lib/filePreview';
import { formatServerDateTime, formatSizeCompact } from '../lib/format';
import { listGitRepos } from '../lib/gitPanel';
import {
  activateTab,
  activeTabOf,
  closeTabs,
  closeWorkspacePanel,
  expandedDirsOf,
  maxWorkspaceTreeWidth,
  moveTab,
  openTab,
  openTabsOf,
  persistWorkspaceTreeWidth,
  rememberedPanelTab,
  rememberedTreeFilter,
  rememberPanelTab,
  rememberTreeFilter,
  type PanelTab,
  resetWorkspaceTreeWidth,
  retargetTabs,
  setDirExpanded,
  setWorkspaceShowIgnored,
  setWorkspaceTreeDragging,
  setWorkspaceTreeWidth,
  syncWorkspaceTreeWidth,
  tabsUnder,
  treeStateVersion,
  usageRequestVersion,
  WORKSPACE_TREE_MIN_WIDTH,
  workspaceShowIgnored,
  workspaceTreeDragging,
  workspaceTreeWidth,
} from '../lib/workspacePanel';
import {
  createWorkspaceDir,
  createWorkspaceEntry,
  deleteWorkspaceEntry,
  fileGlyph,
  fileKindClass,
  listWorkspaceDir,
  moveWorkspaceEntry,
  parentDirOf,
  readWorkspaceText,
  renameWorkspaceEntry,
  saveWorkspaceText,
  searchWorkspaceFiles,
  type WorkspaceSearchNode,
  type WorkspaceSearchResult,
  workspaceConflictsOf,
  type WorkspaceConflictInfo,
  type WorkspaceEntry,
  type WorkspaceOperationResult,
} from '../lib/workspaceFiles';
import { writeWorkspaceDrag } from '../lib/workspaceDrag';
import { showToast, workspaceName } from '../stores/app';
import type { TodoEntry } from '../stores/chat';
import { openImageViewer, type ImageViewerItem } from '../stores/imageViewer';

import { Icon } from './Icons';
import { CodePreview } from './CodePreview';
import { ConfirmActionDialog, Modal, TextPromptDialog } from './Dialog';
import { FilePreviewActions, previewPlainText } from './FilePreviewActions';
import { Markdown } from './Markdown';
import { menuAt, PopMenu } from './PopMenu';
import { SideResizer, type ResizeTarget } from './SideResizer';
import { UsagePanel } from './UsagePanel';
import { WorkspaceGitPanel } from './WorkspaceGitPanel';
import { t } from '../i18n';

/** 按需加载的编辑器模块：CodeMirror 只在使用「编辑」后下载。 */
type EditorModule = typeof import('./CodeEditor');

/** 一层目录的加载状态；键是相对工作区根的路径（根为空串）。 */
interface DirState {
  loading: boolean;
  error: string | null;
  entries: WorkspaceEntry[];
  truncated: boolean;
}

/**
 * 编辑态：正文与写回所需的编码信息。
 *
 * `saved` 是上次加载或保存成功时的正文，用来判断「有未保存修改」；
 * `hash` 是那次读写时磁盘内容的内容指纹，保存时回传以检测外部修改。
 */
interface EditState {
  text: string;
  saved: string;
  hash: string;
  encoding: string;
  hasBom: boolean;
  eol: string;
  loading: boolean;
  saving: boolean;
  /** 载入失败（编码不支持、超过上限等）：正文不可用，只能退出编辑。 */
  loadError: string | null;
  /** 保存失败：保留编辑内容，只在编辑区上方提示。 */
  saveError: string | null;
  /** 保存时发现磁盘内容已变（409）：等用户选择重新加载或覆盖。 */
  conflict: boolean;
}

/** 一个选项卡独立的预览 / 编辑状态。 */
interface TabView {
  content: FilePreviewContent | null;
  contentError: string | null;
  loading: boolean;
  /** 预览已拉取过：切回该选项卡时不再自动重取。 */
  loaded: boolean;
  showingSource: boolean;
  edit: EditState | null;
  /** 保存撞上 409 时磁盘版本的指纹与修改时间。 */
  conflictDetail: { hash: string; modified: string } | null;
}

const EMPTY_VIEW: TabView = {
  content: null,
  contentError: null,
  loading: false,
  loaded: false,
  showingSource: false,
  edit: null,
  conflictDetail: null,
};

/** 右键菜单：坐标、被点中的条目（空白区为 null）与菜单操作的目标目录。 */
interface MenuState {
  x: number;
  y: number;
  entry: WorkspaceEntry | null;
  dirPath: string;
}

/** 新建 / 重命名的输入弹窗。 */
interface NamePromptState {
  kind: 'file' | 'dir' | 'rename';
  dirPath: string;
  /** 重命名时的源条目。 */
  entry?: WorkspaceEntry;
}

/** 覆盖确认：展示会被替换的条目，确认后带 overwrite 重发。 */
interface ConflictPromptState {
  message: string;
  conflicts: WorkspaceConflictInfo;
  apply: () => void;
}

/** 树内拖拽的来源条目。 */
interface DragPayload {
  path: string;
  type: 'dir' | 'file';
}

/** 待办状态的可读文案键；用于只读清单的读屏提示。 */
function todoStatusLabel(status: TodoEntry['status']) {
  if (status === 'completed') return 'workspacePanel.todoStatusCompleted' as const;
  if (status === 'in_progress') return 'workspacePanel.todoStatusInProgress' as const;
  return 'workspacePanel.todoStatusPending' as const;
}

/**
 * 右侧「工作区」面板：左列目录树 + 右侧多选项卡预览。
 *
 * 目录按需展开（每次只列一层），文件内容复用会话里的 `/file/read` 预览能力：
 * Markdown 排版、源码按扩展名着色并带行号、图片、HTML 沙箱 iframe，音视频直接交给浏览器流式播放。
 * 每个选项卡独立保留预览与编辑状态，文本文件可就地编辑（`/file/readText` + `/file/saveText`），
 * 保存时保留原编码、BOM 与换行。
 */
export function WorkspacePanel(props: {
  sessionId: string;
  workspaceId: string | null;
  width: number;
  /** 当前会话的待办；undefined = 不提供待办页签（会话列表页）。 */
  todos?: TodoEntry[];
  /** Agent 是否正在本会话运行。 */
  running?: boolean;
  /** 历史是否已加载完成；完成后默认页签冻结。 */
  ready?: boolean;
  /** 用量页签的范围：对话页看当前会话，会话列表页看全部会话。 */
  usageScope?: 'session' | 'all';
}) {
  const hasTodoTab = () => props.todos !== undefined;
  // git 页签由后台探测决定：工作区里一个仓库都没有时不出现。
  // 探测在 workspaceId 变化时静默进行（失败一律视为「没有 git 页签」），
  // 否则页签显隐要等用户切到 git 页才扫描，形成死锁。
  const [gitRepoCount, setGitRepoCount] = createSignal(0);
  const [gitConflicts, setGitConflicts] = createSignal(0);
  const hasGitTab = () => gitRepoCount() > 0;
  // 探测令牌：切工作区后丢弃迟到的响应
  let gitProbeToken = 0;
  createEffect(
    on(
      () => props.workspaceId,
      (id) => {
        const token = ++gitProbeToken;
        setGitConflicts(0);
        if (!id) {
          setGitRepoCount(0);
          return;
        }
        listGitRepos(id)
          .then((repos) => {
            if (token === gitProbeToken) setGitRepoCount(repos.length);
          })
          .catch(() => {
            // git 不存在或不是仓库：静默降级，不打扰用户
            if (token === gitProbeToken) setGitRepoCount(0);
          });
      },
    ),
  );
  onCleanup(() => {
    gitProbeToken += 1;
  });
  // 工作区显示名只在 workspaceId 变化时重算
  const gitWorkspaceName = createMemo(() => workspaceName(props.workspaceId));
  const todoItems = () => props.todos ?? [];
  const todoDone = () => todoItems().filter((item) => item.status === 'completed').length;
  const todoTotal = () => todoItems().length;
  const todoIncomplete = () => todoItems().some((item) => item.status !== 'completed');
  // 运行中或清单未完成 → 待办；历史加载完成前按最新状态算，完成后冻结
  const defaultTab = (): PanelTab =>
    hasTodoTab() && (props.running || todoIncomplete()) ? 'todo' : 'files';

  const rememberedTab = rememberedPanelTab(props.sessionId);
  const initialTab = (): PanelTab => {
    if (!rememberedTab) return defaultTab();
    if (rememberedTab === 'todo' && !hasTodoTab()) return defaultTab();
    // git 页签依赖异步探测：挂载时可能还没探到，先按记住的上，消失兜底 effect 会回收
    return rememberedTab;
  };
  const [panelTab, setPanelTab] = createSignal<PanelTab>(initialTab());
  // 历史与探活落定、用户手动选过页签、或本会话已有记住的选择后就冻结，后续变化不再自动切换
  let tabFrozen = rememberedTab !== null;
  function pickTab(next: PanelTab): void {
    tabFrozen = true;
    setPanelTab(next);
    rememberPanelTab(props.sessionId, next);
  }

  // 顶部 token chip / 工具条图标请求切到用量页：面板后挂载时也能补切
  createEffect(
    on(
      usageRequestVersion,
      (version) => {
        if (version > 0) pickTab('usage');
      },
      { defer: true },
    ),
  );
  createEffect(() => {
    const ready = props.ready === true;
    const next = defaultTab();
    if (tabFrozen) return;
    // 已知本轮在跑，或历史与探活都落定，就冻结：避免任务收尾瞬间被切回文件页
    if (ready || props.running === true) tabFrozen = true;
    setPanelTab(next);
  });
  // 页签消失兜底：切到没有仓库的工作区时，别把用户留在空的 git 页
  createEffect(() => {
    if (panelTab() === 'git' && !hasGitTab()) {
      setPanelTab('files');
      rememberPanelTab(props.sessionId, 'files');
    }
  });

  /** 当前可见的模式页签，键盘导航按它循环（文件页恒在）。 */
  const modeTabs = (): PanelTab[] => [
    'files',
    ...(hasTodoTab() ? (['todo'] as const) : []),
    ...(hasGitTab() ? (['git'] as const) : []),
    'usage',
  ];

  /** 模式页签的键盘切换：ARIA tabs 模式，焦点跟随选中项。 */
  function onModeTabKeyDown(event: KeyboardEvent): void {
    const tabs = modeTabs();
    const current = tabs.indexOf(panelTab());
    let next: PanelTab | null = null;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const delta = event.key === 'ArrowLeft' ? -1 : 1;
      next = tabs[(Math.max(0, current) + delta + tabs.length) % tabs.length];
    } else if (event.key === 'Home') {
      next = tabs[0];
    } else if (event.key === 'End') {
      next = tabs[tabs.length - 1];
    }
    if (!next) return;
    event.preventDefault();
    pickTab(next);
    document.getElementById(`ws-mode-${next}`)?.focus();
  }

  const [dirs, setDirs] = createSignal<Record<string, DirState>>({});
  // 输入文本与已提交查询分离：逐键输入只更新文本框，回车或点搜索才提交并触发请求
  const rememberedTree = rememberedTreeFilter(props.sessionId);
  const [filter, setFilter] = createSignal(rememberedTree);
  const [submittedQuery, setSubmittedQuery] = createSignal(rememberedTree.trim());
  // 搜索结果视图：只在查询非空时渲染，不写入 dirs() 与展开集合
  const [searchResult, setSearchResult] = createSignal<WorkspaceSearchResult | null>(null);
  const [searchLoading, setSearchLoading] = createSignal(false);
  const [searchCollapsed, setSearchCollapsed] = createSignal<ReadonlySet<string>>(new Set<string>());
  const [reloadToken, setReloadToken] = createSignal(0);
  // 每个选项卡独立的预览 / 编辑状态；键是文件路径
  const [views, setViews] = createSignal<Record<string, TabView>>({});
  // 视图代际：切会话清空 views 后靠它强制重取当前选项卡
  const [viewGeneration, setViewGeneration] = createSignal(0);
  // 放弃未保存修改的二次确认：提示文案与确认后要执行的动作
  const [pendingDiscard, setPendingDiscard] = createSignal<{ message: string; run: () => void } | null>(null);
  // 保存前的二次确认：有未保存修改时点确认按钮先弹框
  const [pendingSave, setPendingSave] = createSignal(false);
  const [editorModule, setEditorModule] = createSignal<EditorModule | null>(null);
  // 编辑器分块加载失败：退化成纯文本 textarea，仍然能编辑与保存
  const [editorUnavailable, setEditorUnavailable] = createSignal(false);
  // 文件管理：右键菜单、新建 / 改名弹窗、删除确认、覆盖确认
  const [menu, setMenu] = createSignal<MenuState | null>(null);
  const [namePrompt, setNamePrompt] = createSignal<NamePromptState | null>(null);
  const [pendingDelete, setPendingDelete] = createSignal<WorkspaceEntry | null>(null);
  // 移动确认：拖拽与「移到上级目录」都先过这一步（整次移动只确认一次，不逐项确认目录内容）
  const [pendingMove, setPendingMove] = createSignal<{ source: DragPayload; targetDirPath: string } | null>(null);
  const [conflictPrompt, setConflictPrompt] = createSignal<ConflictPromptState | null>(null);
  // 树内拖拽：来源与当前悬停的节点（空串表示工作区根空白区）
  const [dragSource, setDragSource] = createSignal<DragPayload | null>(null);
  const [dropTarget, setDropTarget] = createSignal<string | null>(null);
  // 选项卡条：拖拽排序、标题右键菜单与最右端「⋯」菜单
  const [draggingTab, setDraggingTab] = createSignal<string | null>(null);
  const [dropSlot, setDropSlot] = createSignal<number | null>(null);
  const [tabMenu, setTabMenu] = createSignal<{ x: number; y: number; path: string } | null>(null);
  const [moreMenu, setMoreMenu] = createSignal<{ x: number; y: number } | null>(null);

  let tabsEl: HTMLDivElement | undefined;
  let directoryToken = 0;
  let editorChunk: Promise<unknown> | null = null;
  // 按路径的在途请求序号：关闭 / 改名 / 重新加载后，迟到的旧响应直接丢弃
  const previewSeq = new Map<string, number>();
  const editSeq = new Map<string, number>();
  let disposed = false;

  const tabs = () => openTabsOf(props.sessionId);
  const selected = () => activeTabOf(props.sessionId);

  /** 文件树与预览之间拖拽接缝的目标：宽度持久化，双击 / Home 回默认。 */
  const treeResizeTarget: ResizeTarget = {
    width: workspaceTreeWidth,
    setWidth: setWorkspaceTreeWidth,
    minWidth: WORKSPACE_TREE_MIN_WIDTH,
    maxWidth: maxWorkspaceTreeWidth,
    dragging: workspaceTreeDragging,
    setDragging: setWorkspaceTreeDragging,
    persist: persistWorkspaceTreeWidth,
    reset: resetWorkspaceTreeWidth,
  };

  // 拖外面板接缝改变面板宽度后，文件树按新容器上限重新夹一次，避免把预览挤没
  createEffect(on(() => props.width, () => syncWorkspaceTreeWidth()));

  const activeView = () => {
    const path = selected();
    return path ? views()[path] : undefined;
  };
  const content = () => activeView()?.content ?? null;
  const contentError = () => activeView()?.contentError ?? null;
  const contentLoading = () => activeView()?.loading ?? false;
  const showingSource = () => activeView()?.showingSource ?? false;
  const edit = () => activeView()?.edit ?? null;
  const conflictDetail = () => activeView()?.conflictDetail ?? null;

  /**
   * 选项卡标题用的文件字节数。
   *
   * 优先取目录树 listing 里的 size（任意文件类型都有，且是磁盘上的真实大小）；
   * 目录尚未展开 / 搜索结果等没有条目时，退回预览内容里的字节数（图片、SVG 有；文本按 UTF-8 编码估算）。
   * 返回 null 表示暂时拿不到大小，标题里不显示尺寸段。
   */
  function tabBytesOf(path: string): number | null {
    // 扫描已加载的目录，找到该路径的文件条目
    for (const state of Object.values(dirs())) {
      const entry = state.entries.find((item) => item.path === path && item.type === 'file');
      if (entry && entry.size != null) return entry.size;
    }
    // 兜底：预览内容自报的字节数
    const value = views()[path]?.content;
    if (!value) return null;
    if ('bytes' in value) return value.bytes;
    if ('text' in value) return new TextEncoder().encode(value.text).length;
    return null;
  }

  /** 写入指定选项卡的视图状态：切换选项卡时各自保留，互不覆盖。 */
  function patchView(path: string, patch: Partial<TabView>): void {
    setViews((previous) => ({
      ...previous,
      [path]: { ...(previous[path] ?? EMPTY_VIEW), ...patch },
    }));
  }

  function updateView(path: string, update: (view: TabView) => Partial<TabView>): void {
    setViews((previous) => {
      const view = previous[path];
      if (!view) return previous;
      return { ...previous, [path]: { ...view, ...update(view) } };
    });
  }

  function updateEdit(path: string, update: (state: EditState) => Partial<EditState>): void {
    setViews((previous) => {
      const view = previous[path];
      if (!view?.edit) return previous;
      return { ...previous, [path]: { ...view, edit: { ...view.edit, ...update(view.edit) } } };
    });
  }

  function revokeContent(value: FilePreviewContent | null | undefined): void {
    // 音视频的 url 是接口地址而不是 blob：只回收自己创建的 blob
    if (value && 'url' in value && value.url.startsWith('blob:')) URL.revokeObjectURL(value.url);
  }

  /** 丢弃若干选项卡的全部内存状态（关闭 / 删除文件时）。 */
  function dropViews(paths: Iterable<string>): void {
    const current = views();
    const next = { ...current };
    let changed = false;
    for (const path of paths) {
      const view = current[path];
      if (!view) continue;
      revokeContent(view.content);
      delete next[path];
      changed = true;
      previewSeq.delete(path);
      editSeq.delete(path);
    }
    if (changed) setViews(next);
  }

  /** 清空全部选项卡视图：切会话 / 换工作区时用，避免串用上一个工作区的内容。 */
  function resetTabViews(): void {
    for (const view of Object.values(views())) revokeContent(view.content);
    previewSeq.clear();
    editSeq.clear();
    setViews({});
    setViewGeneration((value) => value + 1);
    setDraggingTab(null);
    setDropSlot(null);
    setTabMenu(null);
    setMoreMenu(null);
  }

  /** 取某个选项卡的预览内容；`forced` 时不看缓存（手动刷新 / 保存后同步）。 */
  async function loadPreview(path: string, workspaceId: string): Promise<void> {
    const sequence = (previewSeq.get(path) ?? 0) + 1;
    previewSeq.set(path, sequence);

    revokeContent(untrack(() => views()[path]?.content));
    patchView(path, {
      content: null,
      contentError: null,
      loading: true,
      loaded: true,
      showingSource: false,
    });

    try {
      const value = await loadFilePreview({ path, workspaceId });
      if (disposed || previewSeq.get(path) !== sequence) {
        revokeContent(value);
        return;
      }
      patchView(path, { content: value, contentError: null, loading: false });
    } catch (cause) {
      if (disposed || previewSeq.get(path) !== sequence) return;
      patchView(path, {
        loading: false,
        contentError:
          cause instanceof ApiError ? cause.message : t('workspacePanel.readFailed'),
      });
    }
  }

  async function loadDir(path: string, token: number): Promise<void> {
    const workspaceId = props.workspaceId;
    if (!workspaceId) return;

    setDirs((previous) => ({
      ...previous,
      [path]: {
        loading: true,
        error: null,
        entries: previous[path]?.entries ?? [],
        truncated: previous[path]?.truncated ?? false,
      },
    }));

    try {
      const listing = await listWorkspaceDir(workspaceId, path, workspaceShowIgnored());
      if (token !== directoryToken) return;
      setDirs((previous) => ({
        ...previous,
        [path]: { loading: false, error: null, entries: listing.entries, truncated: listing.truncated },
      }));
    } catch (cause) {
      if (token !== directoryToken) return;
      setDirs((previous) => ({
        ...previous,
        [path]: { loading: false, error: (cause as Error).message, entries: [], truncated: false },
      }));
    }
  }

  // 会话 / 工作区 / 「显示忽略项」/ 手动刷新 变化时：清空树，重新拉根目录与已展开目录。
  // 展开集合要 untrack 读取：它随点击自增版本信号，若在此建立依赖，点一个节点就会把整棵树清空重拉
  createEffect(() => {
    const workspaceId = props.workspaceId;
    const sessionId = props.sessionId;
    workspaceShowIgnored();
    reloadToken();

    directoryToken += 1;
    const token = directoryToken;
    setDirs({});
    if (!workspaceId) return;

    void loadDir('', token);
    for (const path of untrack(() => expandedDirsOf(sessionId))) void loadDir(path, token);
  });

  // 搜索：回车/点按钮直接发请求；工作区切换与「显示忽略项」开关是仅有的两个自动触发源。
  // props.workspaceId 是 getter，背后读 session()；搜索期间流式消息会更新 session，
  // 若让 effect 直接追踪它就会重复发请求。用 memo 按值去重，只有工作区标识真的变了才重搜。
  const searchWorkspaceId = createMemo(() => props.workspaceId);
  let searchSeq = 0;
  // 同步锁：搜索在途期间挡住重复提交。不能用 searchLoading() 信号——它在 effect 里才置位
  const searchInFlight = { value: false };

  const runSearch = (keyword: string, workspaceId: string | null, showIgnored: boolean) => {
    const seq = ++searchSeq;
    setSearchResult(null);
    setSearchCollapsed(new Set<string>());
    if (!workspaceId || !keyword) {
      searchInFlight.value = false;
      setSearchLoading(false);
      return;
    }
    searchInFlight.value = true;
    setSearchLoading(true);
    void searchWorkspaceFiles(workspaceId, keyword, showIgnored).then(
      (result) => {
        if (seq !== searchSeq) return;
        setSearchResult(result);
        setSearchLoading(false);
        searchInFlight.value = false;
      },
      () => {
        if (seq !== searchSeq) return;
        setSearchResult(null);
        setSearchLoading(false);
        searchInFlight.value = false;
      },
    );
  };

  const submitSearch = (value: string) => {
    const keyword = value.trim();
    // 清空始终放行，以便立即中断在途搜索、恢复原树
    if (keyword && searchInFlight.value) return;
    setFilter(value);
    setSubmittedQuery(keyword);
    rememberTreeFilter(props.sessionId, value);
    runSearch(keyword, untrack(() => props.workspaceId), untrack(workspaceShowIgnored));
  };

  createEffect(() => {
    const workspaceId = searchWorkspaceId();
    const showIgnored = workspaceShowIgnored();
    runSearch(untrack(submittedQuery), workspaceId, showIgnored);
  });

  let lastReloadToken = reloadToken();

  // 活动选项卡首次打开、或手动刷新时取预览；切回已加载的选项卡直接复用缓存
  createEffect(() => {
    const path = selected();
    const token = reloadToken();
    viewGeneration();
    const workspaceId = props.workspaceId;
    const forced = token !== lastReloadToken;
    lastReloadToken = token;

    if (!path || !workspaceId) return;
    const cached = untrack(() => views()[path]);
    if (cached?.loaded && !forced) return;
    void loadPreview(path, workspaceId);
  });

  // 换会话 / 换工作区：上一个工作区的选项卡视图不能带过来
  createEffect(
    on(
      () => `${props.sessionId}\u0000${props.workspaceId ?? ''}`,
      () => resetTabViews(),
      { defer: true },
    ),
  );

  // 新开的选项卡在最右端：活动项变化时滚进可视区
  createEffect(() => {
    const path = selected();
    if (!path || !tabsEl) return;
    tabsEl
      .querySelector<HTMLElement>(`[data-ws-tab="${CSS.escape(path)}"]`)
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });

  // 关闭面板：回收全部 blob，并让在途响应作废
  onCleanup(() => {
    disposed = true;
    for (const view of Object.values(untrack(views))) revokeContent(view.content);
  });

  // ── 就地编辑 ─────────────────────────────────────────────────────────

  /** 当前文件能否在线编辑：后端只对文本类放行（Markdown、HTML、SVG 都走文本通道）。 */
  const canEdit = () => {
    const value = content();
    return (
      !!value &&
      (value.kind === 'text' || value.kind === 'markdown' || value.kind === 'html' || value.kind === 'svg')
    );
  };

  /** 指定选项卡是否有未保存的修改。 */
  const dirtyOf = (path: string): boolean => {
    const state = views()[path]?.edit;
    return !!state && !state.loading && state.text !== state.saved;
  };

  /** 当前选项卡是否有未保存的修改。 */
  const dirty = () => {
    const path = selected();
    return path ? dirtyOf(path) : false;
  };

  /** 给定选项卡里是否有未保存的修改。 */
  const anyDirty = (paths: Iterable<string>): boolean => {
    for (const path of paths) if (dirtyOf(path)) return true;
    return false;
  };

  /** 当前文件有未保存修改时先弹确认，再执行离开编辑态的动作。 */
  function guardDirty(run: () => void): void {
    if (dirty()) {
      setPendingDiscard({ message: t('workspacePanel.unsaved'), run });
      return;
    }
    run();
  }

  /** 关闭一个或多个选项卡前确认未保存修改。 */
  function guardTabsDirty(paths: Iterable<string>, run: () => void): void {
    if (anyDirty(paths)) {
      setPendingDiscard({ message: t('workspacePanel.unsavedTabs'), run });
      return;
    }
    run();
  }

  // 刷新 / 关闭标签页 / 跳转外链都拦一道：浏览器原生确认框是最后一道防线，面板内的确认覆盖不到这些入口
  onMount(() => {
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (!anyDirty(tabs())) return;
      event.preventDefault();
      // 旧浏览器只认 returnValue；现代浏览器忽略文案但需要它非空才会弹框
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', beforeUnload);
    onCleanup(() => window.removeEventListener('beforeunload', beforeUnload));
  });

  /** 预加载编辑器分块；失败时退化成纯文本 textarea，不影响保存。 */
  async function ensureEditorChunk(): Promise<void> {
    if (editorModule()) return;
    editorChunk ??= import('./CodeEditor').then((module) => setEditorModule(module));
    try {
      await editorChunk;
    } catch {
      editorChunk = null;
      setEditorUnavailable(true);
    }
  }

  /** 从磁盘读取编辑正文；进入编辑态与冲突后「重新加载」共用。 */
  async function loadEditingText(path = selected()): Promise<void> {
    const workspaceId = props.workspaceId;
    if (!path || !workspaceId) return;

    const sequence = (editSeq.get(path) ?? 0) + 1;
    editSeq.set(path, sequence);
    patchView(path, { conflictDetail: null });
    updateEdit(path, () => ({ loading: true, loadError: null, saveError: null, conflict: false }));

    try {
      const file = await readWorkspaceText(workspaceId, path);
      if (disposed || editSeq.get(path) !== sequence) return;
      updateEdit(path, () => ({
        text: file.text,
        saved: file.text,
        hash: file.hash,
        encoding: file.encoding,
        hasBom: file.hasBom,
        eol: file.eol,
        loading: false,
        loadError: null,
        saveError: null,
        conflict: false,
      }));
    } catch (cause) {
      if (disposed || editSeq.get(path) !== sequence) return;
      updateEdit(path, () => ({
        loading: false,
        loadError: cause instanceof ApiError ? cause.message : t('workspacePanel.editFailed'),
      }));
    }
  }

  /** 进入编辑态：先占位再取正文，编辑器分块与正文并行加载。 */
  async function beginEditing(): Promise<void> {
    const path = selected();
    if (!props.workspaceId || !path || edit()) return;
    patchView(path, {
      conflictDetail: null,
      edit: {
        text: '',
        saved: '',
        hash: '',
        encoding: '',
        hasBom: false,
        eol: 'lf',
        loading: true,
        saving: false,
        loadError: null,
        saveError: null,
        conflict: false,
      },
    });
    await ensureEditorChunk();
    if (!views()[path]?.edit) return;
    await loadEditingText(path);
  }

  /** 退出编辑态（调用方负责先确认未保存修改）。 */
  function stopEditing(): void {
    const path = selected();
    if (!path) return;
    editSeq.delete(path);
    patchView(path, { edit: null, conflictDetail: null });
  }

  /**
   * 保存编辑内容。
   *
   * 正常路径回传上次读到的内容指纹；指纹不一致时后端返回 409，界面转为冲突提示，
   * 用户选择「仍然覆盖」后带 `force` 重发。
   */
  async function saveEditing(force = false): Promise<void> {
    const state = edit();
    const path = selected();
    const workspaceId = props.workspaceId;
    if (!state || !path || !workspaceId || state.loading || state.saving) return;
    if (!force && state.text === state.saved) return;

    const sequence = editSeq.get(path) ?? 0;
    patchView(path, { conflictDetail: null });
    updateEdit(path, () => ({ saving: true, saveError: null, conflict: false }));

    try {
      const result = await saveWorkspaceText({
        workspaceId,
        path,
        text: state.text,
        expectedHash: state.hash,
        force,
      });
      if (disposed || !views()[path] || editSeq.get(path) !== sequence) return;
      updateEdit(path, () => ({
        saved: state.text,
        hash: result.hash,
        encoding: result.encoding,
        hasBom: result.hasBom,
        eol: result.eol,
        saving: false,
        saveError: null,
        conflict: false,
      }));
      showToast(t('workspacePanel.saved'), 'success');
      // 让右侧预览与磁盘同步；保存期间切走时只刷新那个选项卡，不打断当前文件
      if (path === selected()) setReloadToken((value) => value + 1);
      else await loadPreview(path, workspaceId);
    } catch (cause) {
      if (disposed || !views()[path] || editSeq.get(path) !== sequence) return;
      const conflict = cause instanceof ApiError && cause.code === 409;
      patchView(path, { conflictDetail: conflict ? conflictDetailOf(cause) : null });
      updateEdit(path, () => ({
        saving: false,
        conflict,
        saveError: conflict ? null : cause instanceof ApiError ? cause.message : t('workspacePanel.saveFailed'),
      }));
    }
  }

  /** 409 的附加数据：磁盘版本的指纹与修改时间；形状不符时返回 null，退回通用提示。 */
  function conflictDetailOf(cause: ApiError): { hash: string; modified: string } | null {
    const data = cause.data as { hash?: unknown; modified?: unknown } | undefined;
    return typeof data?.hash === 'string' && typeof data?.modified === 'string'
      ? { hash: data.hash, modified: data.modified }
      : null;
  }

  const toggleDir = (path: string) => {
    const expanded = expandedDirsOf(props.sessionId).has(path);
    setDirExpanded(props.sessionId, path, !expanded);
    if (!expanded && !dirs()[path]) void loadDir(path, directoryToken);
  };

  // ── 文件管理：新建 / 重命名 / 移动 / 删除 ────────────────────────────

  /** 路径是否是某个条目的本身或其后代。 */
  function isSelfOrInside(path: string, base: string): boolean {
    return path === base || path.startsWith(`${base}/`);
  }

  /** 删除会连带关闭选项卡：受影响选项卡有未保存修改时先确认。 */
  function guardAffected(path: string, run: () => void): void {
    guardTabsDirty(tabsUnder(props.sessionId, path), run);
  }

  /** 操作后同步选项卡：改名 / 移动跟随新路径，删除则关闭受影响的选项卡。 */
  function followSelection(oldPath: string, newPath: string | null): void {
    if (newPath === null) {
      closeTabPaths(tabsUnder(props.sessionId, oldPath));
      return;
    }

    if (!retargetTabs(props.sessionId, oldPath, newPath)) return;
    retargetViews(oldPath, newPath);
  }

  // ── 选项卡：打开 / 关闭 / 排序 ──────────────────────────────────────

  /** 从文件树打开文件：始终放到最右端并激活。 */
  function openFile(path: string): void {
    openTab(props.sessionId, path);
  }

  /** 关闭若干选项卡：先丢弃它们的内存状态，再交给会话级列表处理活动项回退。 */
  function closeTabPaths(paths: readonly string[]): void {
    if (!paths.length) return;
    dropViews(paths);
    closeTabs(props.sessionId, paths);
  }

  /** 关闭单个选项卡：有未保存修改时先确认。 */
  function requestCloseTab(path: string): void {
    setTabMenu(null);
    guardTabsDirty([path], () => closeTabPaths([path]));
  }

  /** 关闭一组选项卡（左侧 / 右侧 / 全部）：其中任一有未保存修改就确认一次。 */
  function requestCloseTabs(paths: readonly string[]): void {
    setTabMenu(null);
    guardTabsDirty(paths, () => closeTabPaths(paths));
  }

  /**
   * 改名 / 移动后把选项卡视图迁到新路径。
   *
   * 预览与编辑状态原样保留；在途请求按旧路径丢弃，加载中的编辑改按新路径重发。
   */
  function retargetViews(oldPath: string, newPath: string): void {
    const mapPath = (path: string): string =>
      path === oldPath
        ? newPath
        : path.startsWith(`${oldPath}/`)
          ? `${newPath}${path.slice(oldPath.length)}`
          : path;

    const current = views();
    const next: Record<string, TabView> = {};
    const reloadEdits: string[] = [];
    let changed = false;
    for (const [path, view] of Object.entries(current)) {
      const mapped = mapPath(path);
      if (mapped === path) {
        next[path] = view;
        continue;
      }

      changed = true;
      previewSeq.delete(path);
      editSeq.delete(path);
      if (view.edit?.loading) reloadEdits.push(mapped);
      // 在途预览按旧路径丢弃：迁过去后按新路径重新拉，避免 loading 永远不结束
      next[mapped] = view.loading ? { ...view, loading: false, loaded: false } : view;
    }

    if (!changed) return;
    setViews(next);
    for (const path of reloadEdits) void loadEditingText(path);
  }

  // 选项卡条溢出时鼠标滚轮横向滚动
  function onTabsWheel(event: WheelEvent): void {
    if (!tabsEl || event.deltaX || !event.deltaY) return;
    if (tabsEl.scrollWidth <= tabsEl.clientWidth) return;
    tabsEl.scrollLeft += event.deltaY;
    event.preventDefault();
  }

  /** 标签左右拖放排序：位移超过阈值才进入拖动，单击仍然是激活。 */
  function onTabPointerDown(event: PointerEvent, path: string, index: number): void {
    // 关闭按钮自己响应点击，不参与排序
    if ((event.target as HTMLElement).closest('.ws-tab-close')) return;
    beginDragSort({
      event,
      item: event.currentTarget as HTMLElement,
      container: tabsEl,
      itemSelector: '.ws-tab',
      axis: 'x',
      index,
      onStart: () => setDraggingTab(path),
      onSlot: setDropSlot,
      onDrop: (toIndex) => moveTab(props.sessionId, path, toIndex),
      onEnd: () => {
        setDraggingTab(null);
        setDropSlot(null);
      },
    });
  }

  /** 标题右键菜单：关闭当前 / 左侧 / 右侧 / 其他 / 全部。 */
  function openTabMenu(event: MouseEvent, path: string): void {
    event.preventDefault();
    event.stopPropagation();
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    setTabMenu({ ...menuAt(rect, { width: 208, height: 208 }), path });
  }

  /** 右键菜单按被点中的选项卡拆出左 / 右两侧的关闭范围。 */
  const tabMenuLists = () => {
    const menu = tabMenu();
    if (!menu) return null;
    const list = tabs();
    const index = list.indexOf(menu.path);
    return {
      left: index > 0 ? list.slice(0, index) : [],
      right: index >= 0 ? list.slice(index + 1) : [],
      other: list.filter((path) => path !== menu.path),
      all: list,
    };
  };

  /**
   * 执行一次写操作。
   *
   * 覆盖已有条目时后端先回 409 与冲突清单，这里换成确认弹窗，用户确认后带 `overwrite` 重发；
   * 成功统一刷新目录树，并按 `done` 同步选中项。
   */
  async function runOperation(
    run: (overwrite: boolean) => Promise<WorkspaceOperationResult>,
    hooks: {
      success: string;
      failure: string;
      done?: (result: WorkspaceOperationResult) => void;
    },
  ): Promise<void> {
    const apply = async (overwrite: boolean): Promise<void> => {
      try {
        const result = await run(overwrite);
        hooks.done?.(result);
        showToast(hooks.success, 'success');
        setReloadToken((value) => value + 1);
      } catch (cause) {
        const conflicts = workspaceConflictsOf(cause);
        if (conflicts && !overwrite) {
          setConflictPrompt({
            message: t('workspacePanel.overwriteMessage', { count: String(conflicts.count) }),
            conflicts,
            apply: () => {
              setConflictPrompt(null);
              void apply(true);
            },
          });
          return;
        }
        showToast(
          cause instanceof ApiError ? cause.message : hooks.failure,
          'error',
        );
      }
    };

    await apply(false);
  }

  /** 打开新建 / 重命名弹窗。 */
  function openNamePrompt(next: NamePromptState): void {
    setMenu(null);
    setNamePrompt(next);
  }

  /** 提交新建 / 重命名输入。 */
  function submitName(value: string): void {
    const prompt = namePrompt();
    const workspaceId = props.workspaceId;
    if (!prompt || !workspaceId) return;
    setNamePrompt(null);

    if (prompt.kind === 'rename') {
      const entry = prompt.entry;
      if (!entry) return;
      // 改名会把选项卡与编辑态整体迁到新路径，不会丢内容，无需放弃确认
      void runOperation(
        (overwrite) => renameWorkspaceEntry({ workspaceId, path: entry.path, newName: value, overwrite }),
        {
          success: t('workspacePanel.renamed'),
          failure: t('workspacePanel.operationFailed'),
          done: (result) => followSelection(entry.path, result.path),
        },
      );
      return;
    }

    if (prompt.kind === 'file') {
      void runOperation(
        () => createWorkspaceEntry({ workspaceId, dirPath: prompt.dirPath, name: value }),
        {
          success: t('workspacePanel.created'),
          failure: t('workspacePanel.operationFailed'),
          done: (result) => openFile(result.path),
        },
      );
      return;
    }

    void runOperation(
      () => createWorkspaceDir({ workspaceId, dirPath: prompt.dirPath, name: value }),
      {
        success: t('workspacePanel.created'),
        failure: t('workspacePanel.operationFailed'),
        // 新目录默认展开：否则「建完看不见」
        done: () => setDirExpanded(props.sessionId, prompt.dirPath, true),
      },
    );
  }

  /** 打开右键菜单；空白区条目为 null，操作落在工作区根。 */
  function openMenu(event: MouseEvent, entry: WorkspaceEntry | null): void {
    if (!props.workspaceId) return;
    event.preventDefault();
    // 节点的右键会冒泡到树容器（容器上挂的是「根目录菜单」），不拦住就会被覆盖成根菜单
    event.stopPropagation();
    setMenu({
      x: Math.min(event.clientX, window.innerWidth - 210),
      y: Math.min(event.clientY, window.innerHeight - 230),
      entry,
      dirPath: entry ? (entry.type === 'dir' ? entry.path : parentDirOf(entry.path)) : '',
    });
  }

  /** 删除：影响当前编辑文件时先确认未保存修改。 */
  function requestDelete(entry: WorkspaceEntry): void {
    setMenu(null);
    guardAffected(entry.path, () => setPendingDelete(entry));
  }

  async function confirmDelete(): Promise<void> {
    const entry = pendingDelete();
    const workspaceId = props.workspaceId;
    if (!entry || !workspaceId) return;

    setPendingDelete(null);
    try {
      await deleteWorkspaceEntry({ workspaceId, path: entry.path });
      followSelection(entry.path, null);
      showToast(t('workspacePanel.deleted'), 'success');
      setReloadToken((value) => value + 1);
    } catch (cause) {
      showToast(cause instanceof ApiError ? cause.message : t('workspacePanel.operationFailed'), 'error');
    }
  }

  /** 拖拽开始：记下来源，同时写入 dataTransfer 让浏览器允许投放；同时写入自定义 MIME 以便外部投放。 */
  function beginDrag(event: DragEvent, entry: WorkspaceEntry): void {
    setDragSource({ path: entry.path, type: entry.type });
    setDropTarget(null);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'copyMove';
      event.dataTransfer.setData('text/plain', entry.path);
      if (props.workspaceId) {
        writeWorkspaceDrag(event.dataTransfer, {
          workspaceId: props.workspaceId,
          path: entry.path,
          name: entry.name,
          type: entry.type,
          size: entry.size,
        });
      }
    }
  }

  function endDrag(): void {
    setDragSource(null);
    setDropTarget(null);
  }

  /** 把拖拽中的条目移入目标目录；空白区传空串表示工作区根。 */
  function dropInto(event: DragEvent, targetDirPath: string): void {
    event.preventDefault();
    event.stopPropagation();
    const source = dragSource();
    setDragSource(null);
    setDropTarget(null);
    if (source) performMove(source, targetDirPath);
  }

  /**
   * 执行移动；目录移进自身 / 目标等于原目录时不发请求。
   *
   * 真正落盘前先弹一次确认：移动是破坏性的位置变更，且目录会连同内容整体移动，
   * 不逐项确认内部条目。
   */
  function performMove(source: DragPayload, targetDirPath: string): void {
    const workspaceId = props.workspaceId;
    if (!workspaceId) return;

    if (source.type === 'dir' && isSelfOrInside(targetDirPath, source.path)) {
      showToast(t('workspacePanel.moveIntoSelf'), 'error');
      return;
    }

    // 目标就是当前所在目录：不做无意义的写请求；
    // 移动同样会把选项卡与编辑态整体迁到新路径，无需放弃确认
    if (parentDirOf(source.path) === targetDirPath) return;

    setPendingMove({ source, targetDirPath });
  }

  /** 移动确认之后真正发请求；同名冲突仍由 `runOperation` 走覆盖确认。 */
  function confirmMove(): void {
    const pending = pendingMove();
    const workspaceId = props.workspaceId;
    if (!pending || !workspaceId) return;

    const { source, targetDirPath } = pending;
    setPendingMove(null);
    void runOperation(
      (overwrite) => moveWorkspaceEntry({ workspaceId, path: source.path, targetDirPath, overwrite }),
      {
        success: t('workspacePanel.moved'),
        failure: t('workspacePanel.operationFailed'),
        done: (result) => followSelection(source.path, result.path),
      },
    );
  }

  /** 右键菜单「移到上级目录」：根下条目没有上级，菜单里已隐藏。 */
  function moveToParent(entry: WorkspaceEntry): void {
    performMove({ path: entry.path, type: entry.type }, parentDirOf(parentDirOf(entry.path)));
  }

  const query = () => filter().trim().toLowerCase();

  /** 已加载节点里是否有名字命中筛选：只过滤已展开的内容，未加载的目录不参与。 */
  function hasLoadedMatch(path: string, keyword: string): boolean {
    const state = dirs()[path];
    if (!state) return false;
    return state.entries.some(
      (entry) =>
        entry.name.toLowerCase().includes(keyword) ||
        (entry.type === 'dir' && hasLoadedMatch(entry.path, keyword)),
    );
  }

  function matchesFilter(entry: WorkspaceEntry): boolean {
    const keyword = query();
    if (!keyword) return true;
    if (entry.name.toLowerCase().includes(keyword)) return true;
    return entry.type === 'dir' && hasLoadedMatch(entry.path, keyword);
  }

  /** 搜索视图树展平为带深度的行；折叠只影响展示，不写回目录展开状态。 */
  function flattenSearchRows(roots: readonly WorkspaceSearchNode[], collapsed: ReadonlySet<string>) {
    const rows: { node: WorkspaceSearchNode; depth: number }[] = [];
    const stack = roots.map((node) => ({ node, depth: 0 }));
    while (stack.length) {
      const item = stack.pop()!;
      rows.push(item);
      if (item.node.type !== 'dir' || collapsed.has(item.node.path)) continue;
      for (let i = item.node.children.length - 1; i >= 0; i--) {
        stack.push({ node: item.node.children[i], depth: item.depth + 1 });
      }
    }
    return rows;
  }

  const searchRows = createMemo(() => flattenSearchRows(searchResult()?.roots ?? [], searchCollapsed()));

  function toggleSearchDir(path: string): void {
    setSearchCollapsed((previous) => {
      const next = new Set(previous);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }

  function SearchTree() {
    return (
      <For each={searchRows()}>
        {({ node, depth }) => (
          <button
            class="ws-node"
            classList={{ 'is-dir': node.type === 'dir', selected: node.path === selected() }}
            style={{ 'padding-left': `${6 + depth * 12}px` }}
            title={node.path}
            onClick={() => {
              if (node.type === 'dir') toggleSearchDir(node.path);
              else openFile(node.path);
            }}
          >
            <Show
              when={node.type === 'dir'}
              fallback={
                <>
                  <span class={`ws-glyph ${fileKindClass(node.name)}`}>{fileGlyph(node.name)}</span>
                  <span class="ws-node-name">{node.name}</span>
                </>
              }
            >
              <span class="ws-caret">
                <Icon name={searchCollapsed().has(node.path) ? 'chevron-right' : 'chevron-down'} size={12} />
              </span>
              <Icon name="folder" size={14} class="ws-folder" />
              <span class="ws-node-name">{node.name}</span>
            </Show>
          </button>
        )}
      </For>
    );
  }

  /** 递归渲染一层目录；Solid 的响应式依赖由读到的信号自动建立。 */
  function TreeLevel(level: { parent: string; depth: number }) {
    treeStateVersion();
    const state = () => dirs()[level.parent];

    return (
      <Show when={state()} fallback={<div class="ws-tree-note">{t('common.loading')}</div>}>
        {(dir) => (
          <>
            <Show when={dir().loading && dir().entries.length === 0}>
              <div class="ws-tree-note">{t('common.loading')}</div>
            </Show>
            <Show when={dir().error}>
              {(message) => <div class="ws-tree-note is-error">{message()}</div>}
            </Show>
            <For each={dir().entries}>
              {(entry) => (
                <Show when={matchesFilter(entry)}>
                  <button
                    class="ws-node"
                    classList={{
                      'is-dir': entry.type === 'dir',
                      selected: entry.path === selected(),
                      'is-dragging': dragSource()?.path === entry.path,
                      'is-drop-target': dropTarget() === entry.path,
                    }}
                    style={{ 'padding-left': `${6 + level.depth * 12}px` }}
                    title={entry.path}
                    draggable={true}
                    onDragStart={(event) => beginDrag(event, entry)}
                    onDragEnd={endDrag}
                    onDragOver={(event) => {
                      if (!dragSource()) return;
                      event.preventDefault();
                      event.stopPropagation();
                      if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
                      setDropTarget(entry.path);
                    }}
                    onDrop={(event) => dropInto(event, entry.type === 'dir' ? entry.path : parentDirOf(entry.path))}
                    onContextMenu={(event) => openMenu(event, entry)}
                    onClick={() => {
                      if (entry.type === 'dir') {
                        toggleDir(entry.path);
                        return;
                      }
                      // 每个文件一个独立选项卡，不再覆盖当前文件
                      openFile(entry.path);
                    }}
                  >
                    <Show
                      when={entry.type === 'dir'}
                      fallback={
                        <>
                          <span class={`ws-glyph ${fileKindClass(entry.name)}`}>{fileGlyph(entry.name)}</span>
                          <span class="ws-node-name">{entry.name}</span>
                        </>
                      }
                    >
                      <span class="ws-caret">
                        <Icon
                          name={expandedDirsOf(props.sessionId).has(entry.path) ? 'chevron-down' : 'chevron-right'}
                          size={12}
                        />
                      </span>
                      <Icon name="folder" size={14} class="ws-folder" />
                      <span class="ws-node-name">{entry.name}</span>
                    </Show>
                  </button>
                  <Show when={entry.type === 'dir' && expandedDirsOf(props.sessionId).has(entry.path)}>
                    <TreeLevel parent={entry.path} depth={level.depth + 1} />
                  </Show>
                </Show>
              )}
            </For>
            <Show when={dir().truncated}>
              <div class="ws-tree-note">{t('workspacePanel.tooMany')}</div>
            </Show>
          </>
        )}
      </Show>
    );
  }

  const previewText = () => previewPlainText(content());

  /** 图片 / 音视频 / HTML 的来源地址；文本类为空串。 */
  const previewUrl = () => {
    const value = content();
    return value && 'url' in value ? value.url : '';
  };

  /**
   * 点击预览图打开全屏查看器：图集取当前打开的图片选项卡（含未激活的），
   * 从当前张开始；已有预览内容的选项卡直接复用其 blob 与体积。
   */
  function openImageViewerFromPanel(): void {
    const workspaceId = props.workspaceId ?? undefined;
    const current = selected();
    const items: ImageViewerItem[] = [];
    let index = 0;
    for (const path of tabs()) {
      const value = views()[path]?.content;
      const image = value && (value.kind === 'image' || value.kind === 'svg') ? value : null;
      // 未加载预览的选项卡按扩展名判定，但 SVG 不进（其 /file/read 直链是文本，不能当图片地址用）
      const isImage = value ? image !== null : isImagePath(path);
      if (!isImage) continue;
      if (path === current) index = items.length;
      items.push({
        name: filePreviewName(path),
        path,
        url: image ? image.url : fileReadUrl({ path, workspaceId }),
        workspaceId,
        bytes: image ? image.bytes : undefined,
        vector: image?.kind === 'svg' ? true : undefined,
        viewBox: image?.kind === 'svg' ? parseSvgViewBox(image.text) ?? undefined : undefined,
      });
    }
    openImageViewer(items, index);
  }

  return (
    <aside
      class="workspace-panel"
      aria-label={t('workspacePanel.title')}
      style={{ '--ws-width': `${props.width}px` }}
    >
      <div class="ws-head">
        <div class="ws-title">
          <span class="ws-title-main">
            <span class="ws-title-text">{t('workspacePanel.title')}</span>
            <Show when={hasTodoTab() && todoTotal() > 0}>
              <span
                class="ws-todo-badge"
                title={t('workspacePanel.todoProgress', { done: todoDone(), total: todoTotal() })}
              >
                {todoDone()}/{todoTotal()}
              </span>
            </Show>
          </span>
          <span class="ws-title-sub" title={workspaceName(props.workspaceId)}>
            {workspaceName(props.workspaceId) || t('workspacePanel.currentSession')}
          </span>
        </div>
        <div class="ws-actions">
          <Show when={panelTab() === 'files'}>
          <button
            class="icon-btn"
            title={t('workspacePanel.newFile')}
            aria-label={t('workspacePanel.newFile')}
            disabled={!props.workspaceId}
            onClick={() => openNamePrompt({ kind: 'file', dirPath: '' })}
          >
            <Icon name="file-plus" size={16} />
          </button>
          <button
            class="icon-btn"
            title={t('workspacePanel.newFolder')}
            aria-label={t('workspacePanel.newFolder')}
            disabled={!props.workspaceId}
            onClick={() => openNamePrompt({ kind: 'dir', dirPath: '' })}
          >
            <Icon name="folder-plus" size={16} />
          </button>
          <button
            class="icon-btn"
            classList={{ active: workspaceShowIgnored() }}
            title={workspaceShowIgnored() ? t('workspacePanel.hideIgnored') : t('workspacePanel.showIgnored')}
            aria-pressed={workspaceShowIgnored()}
            onClick={() => setWorkspaceShowIgnored(!workspaceShowIgnored())}
          >
            <Icon name="shield" size={16} />
          </button>
          <button class="icon-btn" title={t('common.refresh')} onClick={() => setReloadToken((value) => value + 1)}>
            <Icon name="refresh" size={16} />
          </button>
          </Show>
          <button
            class="icon-btn"
            title={t('workspacePanel.close')}
            onClick={() => guardTabsDirty(tabs(), () => closeWorkspacePanel(props.sessionId))}
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      </div>
      <Show when={pendingDiscard()}>
        {(pending) => (
          <ConfirmActionDialog
            title={t('workspacePanel.discard')}
            message={pending().message}
            confirmText={t('workspacePanel.discard')}
            onClose={() => setPendingDiscard(null)}
            onConfirm={() => {
              const action = pending().run;
              setPendingDiscard(null);
              action();
            }}
          />
        )}
      </Show>

      {/* 保存确认：有未保存修改时点确认按钮先弹这一步 */}
      <Show when={pendingSave()}>
        <Modal
          title={t('workspacePanel.saveConfirmTitle')}
          onClose={() => setPendingSave(false)}
          footer={
            <>
              <button class="btn ghost" onClick={() => setPendingSave(false)}>
                {t('common.cancel')}
              </button>
              <button
                class="btn primary"
                onClick={() => {
                  setPendingSave(false);
                  void saveEditing();
                }}
              >
                {t('common.save')}
              </button>
            </>
          }
        >
          <p style={{ margin: '0 0 6px' }}>
            {t('workspacePanel.saveConfirmMessage', { name: filePreviewName(selected() ?? '') })}
          </p>
        </Modal>
      </Show>

      <Show when={namePrompt()}>
        {(prompt) => (
          <TextPromptDialog
            title={
              prompt().kind === 'rename'
                ? t('workspacePanel.rename')
                : prompt().kind === 'dir'
                  ? t('workspacePanel.newFolder')
                  : t('workspacePanel.newFile')
            }
            label={t('workspacePanel.nameLabel')}
            initialValue={prompt().kind === 'rename' ? (prompt().entry?.name ?? '') : ''}
            onConfirm={submitName}
            onClose={() => setNamePrompt(null)}
          />
        )}
      </Show>

      <Show when={pendingDelete()}>
        {(entry) => (
          <ConfirmActionDialog
            title={t('workspacePanel.delete')}
            message={t(
              entry().type === 'dir' ? 'workspacePanel.deleteFolderMessage' : 'workspacePanel.deleteMessage',
              { name: entry().name },
            )}
            confirmText={t('workspacePanel.delete')}
            onClose={() => setPendingDelete(null)}
            onConfirm={() => void confirmDelete()}
          />
        )}
      </Show>

      <Show when={pendingMove()}>
        {(pending) => (
          <Modal
            title={t('workspacePanel.moveConfirmTitle')}
            onClose={() => setPendingMove(null)}
            footer={
              <>
                <button class="btn ghost" onClick={() => setPendingMove(null)}>
                  {t('common.cancel')}
                </button>
                <button class="btn primary" onClick={confirmMove}>
                  {t('common.confirm')}
                </button>
              </>
            }
          >
            <p style={{ margin: '0 0 6px' }}>
              {t('workspacePanel.moveConfirmMessage', {
                name: pending().source.path.split('/').pop() ?? pending().source.path,
                target: pending().targetDirPath || '/',
              })}
            </p>
          </Modal>
        )}
      </Show>

      <Show when={conflictPrompt()}>
        {(state) => (
          <Modal
            title={t('workspacePanel.overwriteTitle')}
            onClose={() => setConflictPrompt(null)}
            footer={
              <>
                <button class="btn ghost" onClick={() => setConflictPrompt(null)}>
                  {t('common.cancel')}
                </button>
                <button class="btn danger" onClick={() => state().apply()}>
                  {t('workspacePanel.overwriteConfirm')}
                </button>
              </>
            }
          >
            <p class="ws-conflict-lead">{state().message}</p>
            <ul class="ws-conflict-list">
              <For each={state().conflicts.conflicts}>
                {(item) => (
                  <li>
                    <code>{item.path}</code>
                  </li>
                )}
              </For>
            </ul>
            <Show when={state().conflicts.count > state().conflicts.conflicts.length}>
              <p class="ws-conflict-more">
                {t('workspacePanel.conflictMore', {
                  count: String(state().conflicts.count - state().conflicts.conflicts.length),
                })}
              </p>
            </Show>
          </Modal>
        )}
      </Show>

      {/* 右键菜单：整层遮罩接住点击，菜单项自己阻止冒泡 */}
      <Show when={menu()}>
        {(state) => (
          <div
            class="ws-menu-layer"
            onPointerDown={() => setMenu(null)}
            onContextMenu={(event) => {
              event.preventDefault();
              setMenu(null);
            }}
          >
            <div
              class="ws-menu"
              role="menu"
              style={{ left: `${state().x}px`, top: `${state().y}px` }}
              onPointerDown={(event) => event.stopPropagation()}
            >
              <Show when={!state().entry || state().entry!.type === 'dir'}>
                <button
                  class="ws-menu-item"
                  role="menuitem"
                  onClick={() => openNamePrompt({ kind: 'file', dirPath: state().dirPath })}
                >
                  <Icon name="file-plus" size={14} />
                  <span>{t('workspacePanel.newFile')}</span>
                </button>
                <button
                  class="ws-menu-item"
                  role="menuitem"
                  onClick={() => openNamePrompt({ kind: 'dir', dirPath: state().dirPath })}
                >
                  <Icon name="folder-plus" size={14} />
                  <span>{t('workspacePanel.newFolder')}</span>
                </button>
                <div class="ws-menu-sep" />
              </Show>
              <Show when={state().entry}>
                {(entry) => (
                  <>
                    <button
                      class="ws-menu-item"
                      role="menuitem"
                      onClick={() =>
                        openNamePrompt({ kind: 'rename', dirPath: state().dirPath, entry: entry() })
                      }
                    >
                      <Icon name="pencil" size={14} />
                      <span>{t('workspacePanel.rename')}</span>
                    </button>
                    <Show when={parentDirOf(entry().path)}>
                      <button
                        class="ws-menu-item"
                        role="menuitem"
                        onClick={() => {
                          setMenu(null);
                          moveToParent(entry());
                        }}
                      >
                        <Icon name="arrow-up" size={14} />
                        <span>{t('workspacePanel.moveUp')}</span>
                      </button>
                    </Show>
                    <div class="ws-menu-sep" />
                    <button
                      class="ws-menu-item danger"
                      role="menuitem"
                      onClick={() => requestDelete(entry())}
                    >
                      <Icon name="trash" size={14} />
                      <span>{t('workspacePanel.delete')}</span>
                    </button>
                  </>
                )}
              </Show>
            </div>
          </div>
        )}
      </Show>

      <div class="ws-mode-tabs" role="tablist" aria-label={t('workspacePanel.title')}>
          <button
            id="ws-mode-files"
            role="tab"
            class="ws-mode-tab"
            classList={{ active: panelTab() === 'files' }}
            aria-selected={panelTab() === 'files'}
            aria-controls="ws-files-pane"
            tabIndex={panelTab() === 'files' ? 0 : -1}
            title={t('workspacePanel.filesTab')}
            aria-label={t('workspacePanel.filesTab')}
            onKeyDown={onModeTabKeyDown}
            onClick={() => pickTab('files')}
          >
            <Icon name="file" size={14} />
          </button>
          <Show when={hasTodoTab()}>
            <button
              id="ws-mode-todo"
              role="tab"
              class="ws-mode-tab"
              classList={{ active: panelTab() === 'todo' }}
              aria-selected={panelTab() === 'todo'}
              aria-controls="ws-todo-pane"
              tabIndex={panelTab() === 'todo' ? 0 : -1}
              title={t('workspacePanel.todoTab')}
              aria-label={t('workspacePanel.todoTab')}
              onKeyDown={onModeTabKeyDown}
              onClick={() => pickTab('todo')}
            >
              <Icon name="todo-list" size={14} />
              <Show when={todoTotal() > 0}>
                <span class="ws-mode-count">
                  {todoDone()}/{todoTotal()}
                </span>
              </Show>
            </button>
          </Show>
          <Show when={hasGitTab()}>
            <button
              id="ws-mode-git"
              role="tab"
              class="ws-mode-tab"
              classList={{ active: panelTab() === 'git' }}
              aria-selected={panelTab() === 'git'}
              aria-controls="ws-git-pane"
              tabIndex={panelTab() === 'git' ? 0 : -1}
              title={t('workspaceGit.tabHint')}
              aria-label={t('workspaceGit.tab')}
              onKeyDown={onModeTabKeyDown}
              onClick={() => pickTab('git')}
            >
              <Icon name="git" size={14} />
              <Show when={gitConflicts() > 0}>
                <span class="ws-mode-count">{gitConflicts()}</span>
              </Show>
            </button>
          </Show>
          <button
            id="ws-mode-usage"
            role="tab"
            class="ws-mode-tab"
            classList={{ active: panelTab() === 'usage' }}
            aria-selected={panelTab() === 'usage'}
            aria-controls="ws-usage-pane"
            tabIndex={panelTab() === 'usage' ? 0 : -1}
            title={t('usage.tab')}
            aria-label={t('usage.tab')}
            onKeyDown={onModeTabKeyDown}
            onClick={() => pickTab('usage')}
          >
            <Icon name="chart" size={14} />
          </button>
        </div>

      <div
        class="ws-files-pane"
        id="ws-files-pane"
        role="tabpanel"
        aria-label={t('workspacePanel.files')}
        style={{ display: panelTab() === 'files' ? undefined : 'none' }}
      >
      <div class="ws-filter">
        <button
          class="ws-filter-search"
          title={t('workspacePanel.filter')}
          aria-label={t('workspacePanel.filter')}
          disabled={searchLoading()}
          onClick={() => submitSearch(filter())}
        >
          <Icon name="search" size={14} />
        </button>
        <input
          value={filter()}
          placeholder={t('workspacePanel.filter')}
          aria-label={t('workspacePanel.filter')}
          disabled={searchLoading()}
          onInput={(event) => {
            setFilter(event.currentTarget.value);
            rememberTreeFilter(props.sessionId, event.currentTarget.value);
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            submitSearch(event.currentTarget.value);
          }}
        />
        <Show when={filter()}>
          <button
            class="ws-filter-clear"
            title={t('workspacePanel.clearFilter')}
            onClick={() => {
              setFilter('');
              rememberTreeFilter(props.sessionId, '');
              submitSearch('');
            }}
          >
            <Icon name="close" size={12} />
          </button>
        </Show>
      </div>

      <div class="ws-body">
        <div
          class="ws-tree"
          classList={{ 'is-drop-root': dropTarget() === '' }}
          style={{ width: `${workspaceTreeWidth()}px` }}
          role="group"
          aria-label={t('workspacePanel.files')}
          onContextMenu={(event) => openMenu(event, null)}
          onDragOver={(event) => {
            if (!dragSource()) return;
            event.preventDefault();
            event.stopPropagation();
            if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
            setDropTarget('');
          }}
          onDrop={(event) => dropInto(event, '')}
        >
          <Show
            when={props.workspaceId}
            fallback={<div class="ws-tree-note">{t('workspacePanel.noWorkspace')}</div>}
          >
            <Show when={submittedQuery()}>
              <Show
                when={searchResult()}
                fallback={
                  <div class="ws-tree-note">
                    {searchLoading() ? t('common.loading') : t('workspacePanel.noMatch')}
                  </div>
                }
              >
                {(result) => (
                  <>
                    <div class="ws-tree-note">
                      {t('workspacePanel.matchCount', { count: result().total })}
                    </div>
                    <SearchTree />
                    <Show when={result().truncated}>
                      <div class="ws-tree-note">{t('workspacePanel.tooMany')}</div>
                    </Show>
                  </>
                )}
              </Show>
            </Show>
            <Show when={!submittedQuery()}>
              <TreeLevel parent="" depth={0} />
            </Show>
          </Show>
        </div>

        {/* 树与预览之间的宽度接缝：拖动 / 方向键调整，双击或 Home 回默认 */}
        <SideResizer label={t('workspacePanel.resizeTree')} target={treeResizeTarget} />

        <div class="ws-preview">
          <Show when={selected()} fallback={<div class="ws-empty">{t('workspacePanel.selectFile')}</div>}>
            {(path) => (
              <>
                {/* 顶部灰色小字：当前选项卡文件的相对路径；右端是通用操作与编辑按钮 */}
                <div class="ws-path-row">
                  <span class="ws-preview-path" title={path()}>{path()}</span>
                  <FilePreviewActions
                    path={path()}
                    workspaceId={props.workspaceId ?? undefined}
                    content={content()}
                    showingSource={showingSource()}
                    editing={!!edit()}
                    onToggleSource={() => {
                      const current = selected();
                      if (current) updateView(current, (view) => ({ showingSource: !view.showingSource }));
                    }}
                  >
                    <Show when={!edit() && canEdit()}>
                      <button
                        class="icon-btn"
                        title={t('workspacePanel.edit')}
                        aria-label={t('workspacePanel.edit')}
                        onClick={() => void beginEditing()}
                      >
                        <Icon name="pencil" size={16} />
                      </button>
                    </Show>
                    <Show when={edit()}>
                      <button
                        class="icon-btn"
                        classList={{ 'is-save': dirty() }}
                        title={t('common.save')}
                        aria-label={t('common.save')}
                        disabled={edit()!.saving || !dirty()}
                        onClick={() => {
                          // 有未保存修改时先弹确认，再真正写盘
                          if (dirty()) {
                            setPendingSave(true);
                            return;
                          }
                          void saveEditing();
                        }}
                      >
                        <Icon name="check" size={16} />
                      </button>
                      <button
                        class="icon-btn"
                        classList={{ 'is-discard': dirty() }}
                        title={t('workspacePanel.discard')}
                        aria-label={t('workspacePanel.discard')}
                        disabled={edit()!.saving}
                        onClick={() => guardDirty(stopEditing)}
                      >
                        <Icon name="close" size={16} />
                      </button>
                    </Show>
                  </FilePreviewActions>
                </div>

                {/* 选项卡条：标题可拖动排序，右侧 × 关闭，最右端固定「⋯」 */}
                <div class="ws-tabs">
                  <div
                    class="ws-tab-scroll"
                    ref={(el) => (tabsEl = el)}
                    role="tablist"
                    aria-label={t('workspacePanel.files')}
                    onWheel={onTabsWheel}
                  >
                    <For each={tabs()}>
                      {(tabPath, index) => (
                        <div
                          class="ws-tab"
                          classList={{
                            active: tabPath === path(),
                            dragging: draggingTab() === tabPath,
                            'drop-before': dropSlot() === index(),
                            'drop-after': dropSlot() === tabs().length && index() === tabs().length - 1,
                          }}
                          data-ws-tab={tabPath}
                          title={tabPath}
                          onPointerDown={(event) => onTabPointerDown(event, tabPath, index())}
                          onContextMenu={(event) => openTabMenu(event, tabPath)}
                        >
                          <button
                            class="ws-tab-main"
                            role="tab"
                            aria-selected={tabPath === path()}
                            onClick={() => activateTab(props.sessionId, tabPath)}
                          >
                            <span class={`ws-glyph ${fileKindClass(filePreviewName(tabPath))}`}>
                              {fileGlyph(filePreviewName(tabPath))}
                            </span>
                            <span class="ws-tab-name">{filePreviewName(tabPath)}</span>
                            <Show when={tabBytesOf(tabPath)}>
                              {(bytes) => <span class="ws-tab-size">{formatSizeCompact(bytes())}</span>}
                            </Show>
                            <Show when={dirtyOf(tabPath)}>
                              <span class="ws-dirty-dot" title={t('workspacePanel.dirty')} aria-hidden="true" />
                            </Show>
                          </button>
                          <button
                            class="ws-tab-close"
                            title={t('workspacePanel.closeTab')}
                            aria-label={t('workspacePanel.closeTab')}
                            onClick={(event) => {
                              event.stopPropagation();
                              requestCloseTab(tabPath);
                            }}
                          >
                            <Icon name="close" size={11} />
                          </button>
                        </div>
                      )}
                    </For>
                  </div>
                  <button
                    class="ws-tab-more"
                    title={t('workspacePanel.closeAllTabs')}
                    aria-label={t('workspacePanel.closeAllTabs')}
                    onClick={(event) => {
                      const rect = event.currentTarget.getBoundingClientRect();
                      setMoreMenu(menuAt(rect, { width: 184, height: 52, align: 'end' }));
                    }}
                  >
                    <Icon name="more" size={15} />
                  </button>
                </div>

                <div class="ws-preview-body">
                  <Show when={edit()}>
                    {(state) => (
                      <div class="ws-edit">
                        <Show when={state().loading}>
                          <div class="ws-preview-state">{t('common.loading')}</div>
                        </Show>

                        <Show when={state().loadError}>
                          {(message) => (
                            <div class="ws-edit-blocked">
                              <div class="ws-preview-state is-error">{message()}</div>
                              <button class="btn ghost" onClick={stopEditing}>
                                {t('workspacePanel.close')}
                              </button>
                            </div>
                          )}
                        </Show>

                        <Show when={state().conflict}>
                          <div class="ws-conflict">
                            <span
                              class="ws-conflict-text"
                              title={conflictDetail() ? `SHA-256: ${conflictDetail()!.hash}` : undefined}
                            >
                              {conflictDetail()
                                ? t('workspacePanel.conflictDetail', {
                                    time: formatServerDateTime(conflictDetail()!.modified),
                                  })
                                : t('workspacePanel.conflict')}
                            </span>
                            <button class="btn ghost" onClick={() => void loadEditingText()}>
                              {t('workspacePanel.reload')}
                            </button>
                            <button class="btn danger" onClick={() => void saveEditing(true)}>
                              {t('workspacePanel.overwrite')}
                            </button>
                          </div>
                        </Show>

                        <Show when={state().saveError}>
                          {(message) => <div class="ws-edit-banner is-error">{message()}</div>}
                        </Show>

                        <Show when={!state().loading && !state().loadError}>
                          <Show
                            when={editorModule()}
                            fallback={
                              <Show
                                when={editorUnavailable()}
                                fallback={<div class="ws-preview-state">{t('common.loading')}</div>}
                              >
                                <textarea
                                  class="ws-edit-fallback"
                                  spellcheck={false}
                                  value={state().text}
                                  onInput={(event) => {
                                    const current = selected();
                                    const value = event.currentTarget.value;
                                    if (current) updateEdit(current, () => ({ text: value }));
                                  }}
                                />
                              </Show>
                            }
                          >
                            {(module) => (
                              // 按路径重建编辑器：两个文件都在编辑态时切换选项卡，
                              // 复用同一个 CodeMirror 实例会把撤销历史混到另一个文件里
                              <Show when={path()} keyed>
                                {(editorPath) => (
                                  <Dynamic
                                    component={module().CodeEditor}
                                    path={editorPath}
                                    text={state().text}
                                    onChange={(text) => updateEdit(editorPath, () => ({ text }))}
                                    onSave={() => void saveEditing()}
                                    active={panelTab() === 'files'}
                                  />
                                )}
                              </Show>
                            )}
                          </Show>
                          <div class="ws-edit-status">
                            <span>{state().encoding.toUpperCase()}</span>
                            <Show when={state().hasBom}>
                              <span>BOM</span>
                            </Show>
                            <span>{state().eol.toUpperCase()}</span>
                            <Show when={state().saving}>
                              <span>{t('common.saving')}</span>
                            </Show>
                          </div>
                        </Show>
                      </div>
                    )}
                  </Show>

                  <Show when={!edit()}>
                    <Show when={contentLoading()}>
                      <div class="ws-preview-state">{t('filePreview.reading')}</div>
                    </Show>

                    <Show when={contentError()}>
                      {(message) => <div class="ws-preview-state is-error">{message()}</div>}
                    </Show>

                    <Show when={content()?.kind === 'markdown'}>
                      <Show
                        when={showingSource()}
                        fallback={
                          <div class="file-preview-md">
                            <Markdown text={previewText()} workspaceId={props.workspaceId ?? undefined} />
                          </div>
                        }
                      >
                        <CodePreview text={previewText()} path={path()} />
                      </Show>
                    </Show>

                    <Show when={content()?.kind === 'text'}>
                      <CodePreview text={previewText()} path={path()} />
                    </Show>

                    <Show when={content()?.kind === 'image' || content()?.kind === 'svg'}>
                      <Show
                        when={content()?.kind === 'svg' && showingSource()}
                        fallback={
                          <img
                            class="ws-preview-image"
                            src={previewUrl()}
                            alt={filePreviewName(path())}
                            title={t('imageViewer.openHint')}
                            onClick={() => openImageViewerFromPanel()}
                          />
                        }
                      >
                        <CodePreview text={previewText()} path={path()} />
                      </Show>
                    </Show>

                    <Show when={content()?.kind === 'video'}>
                      <video
                        class="ws-preview-media"
                        src={previewUrl()}
                        controls
                        onError={() => {
                          const current = selected();
                          if (current) patchView(current, { contentError: t('filePreview.videoUnsupported') });
                        }}
                      />
                    </Show>

                    <Show when={content()?.kind === 'audio'}>
                      <audio
                        class="ws-preview-audio"
                        src={previewUrl()}
                        controls
                        onError={() => {
                          const current = selected();
                          if (current) patchView(current, { contentError: t('filePreview.audioUnsupported') });
                        }}
                      />
                    </Show>

                    <Show when={content()?.kind === 'html'}>
                      <Show
                        when={showingSource()}
                        fallback={
                          <iframe
                            class="ws-preview-html"
                            sandbox=""
                            src={previewUrl()}
                            title={filePreviewName(path())}
                          />
                        }
                      >
                        <CodePreview text={previewText()} path={path()} />
                      </Show>
                    </Show>
                  </Show>
                </div>
              </>
            )}
          </Show>
        </div>
      </div>
      </div>

      <div
        class="ws-usage-pane"
        id="ws-usage-pane"
        role="tabpanel"
        aria-labelledby="ws-mode-usage"
        style={{ display: panelTab() === 'usage' ? 'flex' : 'none' }}
      >
        <UsagePanel
          sessionId={props.sessionId}
          scope={props.usageScope ?? 'session'}
          active={panelTab() === 'usage'}
          running={props.running}
        />
      </div>

      <Show when={hasTodoTab()}>
        <div
          class="ws-todo"
          id="ws-todo-pane"
          role="tabpanel"
          tabIndex={0}
          aria-labelledby="ws-mode-todo"
          style={{ display: panelTab() === 'todo' ? 'flex' : 'none' }}
        >
          <Show
            when={todoTotal() > 0}
            fallback={
              <div class="ws-todo-empty">
                <p>{t('workspacePanel.todoEmpty')}</p>
                <p>{t('workspacePanel.todoEmptyHint')}</p>
              </div>
            }
          >
            <div class="ws-todo-count">
              {t('workspacePanel.todoProgress', { done: todoDone(), total: todoTotal() })}
            </div>
            <ul class="ws-todo-list">
              <For each={todoItems()}>
                {(item) => (
                  <li
                    class="todo-item"
                    classList={{
                      done: item.status === 'completed',
                      active: item.status === 'in_progress',
                    }}
                  >
                    <span class="todo-mark" aria-hidden="true" />
                    <span class="sr-only">{t(todoStatusLabel(item.status))}{' '}</span>
                    <span class="todo-text">
                      {item.status === 'in_progress' && item.activeForm ? item.activeForm : item.content}
                    </span>
                  </li>
                )}
              </For>
            </ul>
          </Show>
        </div>
      </Show>

      <Show when={hasGitTab()}>
        <div
          class="ws-git-pane"
          id="ws-git-pane"
          role="tabpanel"
          tabIndex={0}
          aria-labelledby="ws-mode-git"
          style={{ display: panelTab() === 'git' ? 'flex' : 'none' }}
        >
          <WorkspaceGitPanel
            workspaceId={props.workspaceId}
            workspaceName={gitWorkspaceName()}
            active={panelTab() === 'git'}
            width={props.width}
            onConflictCount={setGitConflicts}
          />
        </div>
      </Show>
      {/* 选项卡标题右键菜单：关闭 / 左侧 / 右侧 / 其他 / 全部 */}
      <Show when={tabMenu()}>
        {(menu) => (
          <PopMenu
            style={{ left: `${menu().x}px`, top: `${menu().y}px`, 'min-width': '208px' }}
            onClose={() => setTabMenu(null)}
          >
            <button class="menu-item" onClick={() => requestCloseTab(menu().path)}>
              <Icon name="close" size={14} />
              <span>{t('workspacePanel.closeTab')}</span>
            </button>
            <button
              class="menu-item"
              disabled={!tabMenuLists()?.left.length}
              onClick={() => requestCloseTabs(tabMenuLists()?.left ?? [])}
            >
              <Icon name="close" size={14} />
              <span>{t('workspacePanel.closeTabsLeft')}</span>
            </button>
            <button
              class="menu-item"
              disabled={!tabMenuLists()?.right.length}
              onClick={() => requestCloseTabs(tabMenuLists()?.right ?? [])}
            >
              <Icon name="close" size={14} />
              <span>{t('workspacePanel.closeTabsRight')}</span>
            </button>
            <button
              class="menu-item"
              disabled={!tabMenuLists()?.other.length}
              onClick={() => requestCloseTabs(tabMenuLists()?.other ?? [])}
            >
              <Icon name="close" size={14} />
              <span>{t('workspacePanel.closeOtherTabs')}</span>
            </button>
            <button class="menu-item" onClick={() => requestCloseTabs(tabs())}>
              <Icon name="close" size={14} />
              <span>{t('workspacePanel.closeAllTabs')}</span>
            </button>
          </PopMenu>
        )}
      </Show>

      {/* 选项卡条最右端「⋯」菜单 */}
      <Show when={moreMenu()}>
        {(position) => (
          <PopMenu
            style={{ left: `${position().x}px`, top: `${position().y}px`, 'min-width': '184px' }}
            onClose={() => setMoreMenu(null)}
          >
            <button class="menu-item" onClick={() => requestCloseTabs(tabs())}>
              <Icon name="close" size={14} />
              <span>{t('workspacePanel.closeAllTabs')}</span>
            </button>
          </PopMenu>
        )}
      </Show>
    </aside>
  );
}