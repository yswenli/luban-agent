import { createSignal } from 'solid-js';

/**
 * 右侧「工作区」面板的宽度、开合与树状态。
 *
 * 宽度与开合是模块级信号：进出会话页会卸载页面组件，状态留在模块里才不会回到默认值。
 * 展开的目录与选中的文件按会话记在内存里（刷新页面即恢复默认），不落 localStorage：
 * 工作区内容本身随时会变，持久化一份旧路径只会让人点到「文件不存在」。
 */

const WIDTH_STORAGE_KEY = 'luban.web.workspaceWidth';
const TREE_WIDTH_STORAGE_KEY = 'luban.web.workspaceTreeWidth';
const GIT_LIST_WIDTH_STORAGE_KEY = 'luban.web.workspaceGitListWidth';
const OPEN_STORAGE_KEY = 'luban.web.workspaceOpen';
const IGNORED_STORAGE_KEY = 'luban.web.workspaceIgnored';

/** 面板宽度区间：再窄放不下文件树与预览两列。 */
export const WORKSPACE_MIN_WIDTH = 280;
export const WORKSPACE_DEFAULT_WIDTH = 420;

/** 面板最宽占对话区容器的 65%，再往左拖不再生效，给对话区留出可读宽度。 */
export const WORKSPACE_MAX_RATIO = 0.65;

/** 文件树宽度区间：再窄放不下文件名；上限按分栏容器比例算，见 {@link WORKSPACE_TREE_MAX_RATIO}。 */
export const WORKSPACE_TREE_MIN_WIDTH = 120;
export const WORKSPACE_TREE_DEFAULT_WIDTH = 176;

/** 文件树最宽占「树 + 预览」分栏的 60%，再往右拖不再生效，给预览留出可读宽度。 */
export const WORKSPACE_TREE_MAX_RATIO = 0.6;

/** git 管理左列（仓库与变更列表）宽度下限：再窄放不下分支选择与变更路径。 */
export const WORKSPACE_GIT_LIST_MIN_WIDTH = 160;

/** 左列未手动拖过时的宽度比例：占「列表 + diff」分栏的 54%，与分栏 CSS 的默认值一致。 */
export const WORKSPACE_GIT_LIST_DEFAULT_RATIO = 0.54;

/** git 左列最宽占「列表 + diff」分栏的 70%，给右栏 diff 留出可读宽度。 */
export const WORKSPACE_GIT_LIST_MAX_RATIO = 0.7;

/** 视口宽度信号：窗口缩放时同步；DOM 未渲染时作兜底分母，并驱动 aria 重算。 */
const [viewportWidth, setViewportWidth] = createSignal(window.innerWidth);
/** 上一次实测到的树/预览分栏宽度：文件区被隐藏（clientWidth=0）时继续沿用。 */
let lastTreeSplitWidth = 0;
/** 上一次实测到的 git 列表/diff 分栏宽度：git 页签未显示时继续沿用。 */
let lastGitSplitWidth = 0;

/** 分栏容器宽度 = 面板的父分栏（对话页 `.chat-body`、会话列表页 `.home-body`）的实际宽度。 */
function splitContainerWidth(fallback: number): number {
  const host = document.querySelector('.chat-body, .home-body');
  return host instanceof HTMLElement && host.clientWidth > 0 ? host.clientWidth : fallback;
}

/** 当前容器下工作区面板可拖到的最大宽度（不低于最小宽度）。 */
export function maxWorkspaceWidth(): number {
  // 无条件读一次信号：窗口变化后 aria-valuemax 才会重算（容器宽度本身不是响应式的）
  const viewport = viewportWidth();
  return Math.max(WORKSPACE_MIN_WIDTH, Math.round(splitContainerWidth(viewport) * WORKSPACE_MAX_RATIO));
}

export function clampWorkspaceWidth(value: number): number {
  if (!Number.isFinite(value)) return WORKSPACE_DEFAULT_WIDTH;
  return Math.min(maxWorkspaceWidth(), Math.max(WORKSPACE_MIN_WIDTH, Math.round(value)));
}

/** 分栏容器宽度 = 树与预览的父容器 `.ws-body` 的实际宽度；未渲染时用视口兜底。 */
function treeSplitWidth(fallback: number): number {
  const host = document.querySelector('.ws-body');
  if (host instanceof HTMLElement && host.clientWidth > 0) {
    lastTreeSplitWidth = host.clientWidth;
    return host.clientWidth;
  }
  // 待办页签把文件区 display:none 后 clientWidth 为 0：沿用上一次实测宽度，
  // 否则窗口 resize 会按视口口径误夹文件树
  return lastTreeSplitWidth > 0 ? lastTreeSplitWidth : fallback;
}

/** 当前容器下文件树可拖到的最大宽度（不低于最小宽度）。 */
export function maxWorkspaceTreeWidth(): number {
  // 无条件读一次信号：窗口变化后 aria-valuemax 才会重算（容器宽度本身不是响应式的）
  const viewport = viewportWidth();
  return Math.max(WORKSPACE_TREE_MIN_WIDTH, Math.round(treeSplitWidth(viewport) * WORKSPACE_TREE_MAX_RATIO));
}

export function clampWorkspaceTreeWidth(value: number): number {
  if (!Number.isFinite(value)) return WORKSPACE_TREE_DEFAULT_WIDTH;
  return Math.min(maxWorkspaceTreeWidth(), Math.max(WORKSPACE_TREE_MIN_WIDTH, Math.round(value)));
}

function readStoredTreeWidth(): number {
  try {
    const raw = window.localStorage.getItem(TREE_WIDTH_STORAGE_KEY);
    return raw === null ? WORKSPACE_TREE_DEFAULT_WIDTH : clampWorkspaceTreeWidth(Number(raw));
  } catch {
    /* 隐私模式读不到 localStorage：退回默认值即可 */
    return WORKSPACE_TREE_DEFAULT_WIDTH;
  }
}

/** 分栏容器宽度 = git 面板 `.ws-git-panel` 的实际宽度；未渲染时用视口兜底。 */
function gitSplitWidth(fallback: number): number {
  const host = document.querySelector('.ws-git-panel');
  if (host instanceof HTMLElement && host.clientWidth > 0) {
    lastGitSplitWidth = host.clientWidth;
    return host.clientWidth;
  }
  // 切到文件 / 待办页签后 git 面板 display:none，clientWidth 为 0：沿用上一次实测宽度，
  // 否则窗口 resize 会按视口口径误夹列表
  return lastGitSplitWidth > 0 ? lastGitSplitWidth : fallback;
}

/** 当前容器下 git 左列可拖到的最大宽度（不低于最小宽度）。 */
export function maxWorkspaceGitListWidth(): number {
  // 无条件读一次信号：窗口变化后 aria-valuemax 才会重算（容器宽度本身不是响应式的）
  const viewport = viewportWidth();
  return Math.max(
    WORKSPACE_GIT_LIST_MIN_WIDTH,
    Math.round(gitSplitWidth(viewport) * WORKSPACE_GIT_LIST_MAX_RATIO),
  );
}

export function clampWorkspaceGitListWidth(value: number): number {
  if (!Number.isFinite(value)) return WORKSPACE_GIT_LIST_MIN_WIDTH;
  return Math.min(maxWorkspaceGitListWidth(), Math.max(WORKSPACE_GIT_LIST_MIN_WIDTH, Math.round(value)));
}

/** 读用户拖过的宽度；返回 null 表示没拖过，宽度跟随分栏比例（54%）。 */
function readStoredGitListWidth(): number | null {
  try {
    const raw = window.localStorage.getItem(GIT_LIST_WIDTH_STORAGE_KEY);
    if (raw === null) return null;
    const value = Number(raw);
    return Number.isFinite(value) ? clampWorkspaceGitListWidth(value) : null;
  } catch {
    /* 隐私模式读不到 localStorage：按未设置处理 */
    return null;
  }
}

function readStoredWidth(): number {
  try {
    const raw = window.localStorage.getItem(WIDTH_STORAGE_KEY);
    return raw === null ? WORKSPACE_DEFAULT_WIDTH : clampWorkspaceWidth(Number(raw));
  } catch {
    /* 隐私模式读不到 localStorage：退回默认值即可 */
    return WORKSPACE_DEFAULT_WIDTH;
  }
}

function readStoredFlag(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function writeStoredFlag(key: string, value: boolean): void {
  try {
    window.localStorage.setItem(key, value ? '1' : '0');
  } catch {
    /* 只影响刷新后恢复 */
  }
}

/** 用户拖到的宽度：窗口变窄只压缩显示值，放宽后恢复到这一档。 */
let preferredWidth = readStoredWidth();
/** 用户拖到的文件树宽度：同样只在显示时按容器上限压缩。 */
let preferredTreeWidth = readStoredTreeWidth();
/** 用户拖到的 git 左列宽度：null 表示未拖过，宽度按分栏比例跟随。 */
let preferredGitListWidth = readStoredGitListWidth();

const [workspaceWidth, setWorkspaceWidthSignal] = createSignal(clampWorkspaceWidth(preferredWidth));
const [workspaceDragging, setWorkspaceDraggingSignal] = createSignal(false);
const [workspaceTreeWidth, setWorkspaceTreeWidthSignal] = createSignal(clampWorkspaceTreeWidth(preferredTreeWidth));
const [workspaceTreeDragging, setWorkspaceTreeDraggingSignal] = createSignal(false);
const [workspaceGitListWidth, setWorkspaceGitListWidthSignal] = createSignal<number | null>(preferredGitListWidth);
const [workspaceGitListDragging, setWorkspaceGitListDraggingSignal] = createSignal(false);
const [workspaceOpen, setWorkspaceOpenSignal] = createSignal(readStoredFlag(OPEN_STORAGE_KEY));
const [workspaceShowIgnored, setWorkspaceShowIgnoredSignal] = createSignal(readStoredFlag(IGNORED_STORAGE_KEY));
/** 请求面板切到「用量」页签的版本号：顶部 token chip 与右侧面板工具条共用。 */
const [usageRequestVersion, bumpUsageRequest] = createSignal(0);

function syncWidthToViewport(): void {
  setViewportWidth(window.innerWidth);
  // 拖拽中不改写信号：pointermove 按「起始宽度 + 位移」重算，这里夹一次会让下一次移动跳变
  if (!workspaceDragging()) {
    const clamped = clampWorkspaceWidth(preferredWidth);
    if (clamped !== workspaceWidth()) setWorkspaceWidthSignal(clamped);
  }
  syncWorkspaceTreeWidth();
  syncWorkspaceGitListWidth();
}

window.addEventListener('resize', syncWidthToViewport);
// 模块加载时 DOM 还没渲染，上面的初值按视口粗算；首帧后按分栏容器的真实宽度再夹一次
requestAnimationFrame(syncWidthToViewport);
// Vite HMR 重新执行本模块时摘掉旧监听，否则同一 resize 会叠加多个回调
import.meta.hot?.dispose(() => window.removeEventListener('resize', syncWidthToViewport));

export {
  workspaceDragging,
  workspaceGitListDragging,
  workspaceGitListWidth,
  workspaceOpen,
  workspaceShowIgnored,
  workspaceTreeDragging,
  workspaceTreeWidth,
  workspaceWidth,
  usageRequestVersion,
};

/**
 * 打开右侧面板并切到「用量」页签。
 *
 * 面板未渲染时由 WorkspacePanel 在挂载后读取版本号补切；因此「先开面板、后挂载」也能生效。
 */
export function requestUsageTab(): void {
  if (!workspaceOpen()) {
    setWorkspaceOpenSignal(true);
    writeStoredFlag(OPEN_STORAGE_KEY, true);
  }
  bumpUsageRequest((value) => value + 1);
}

/** 拖动 / 键盘调整只改信号，松手才落盘（见 SideResizer），避免每帧写 localStorage。 */
export function setWorkspaceWidth(value: number): void {
  if (!Number.isFinite(value)) return;
  preferredWidth = Math.max(WORKSPACE_MIN_WIDTH, Math.round(value));
  setWorkspaceWidthSignal(clampWorkspaceWidth(preferredWidth));
}

export function setWorkspaceDragging(value: boolean): void {
  setWorkspaceDraggingSignal(value);
}

export function persistWorkspaceWidth(): void {
  try {
    window.localStorage.setItem(WIDTH_STORAGE_KEY, String(workspaceWidth()));
  } catch {
    /* 隐私模式或配额满：只影响刷新后恢复，不影响本次拖拽 */
  }
}

/** 双击或按 Home：宽度回到默认值。 */
export function resetWorkspaceWidth(): void {
  preferredWidth = WORKSPACE_DEFAULT_WIDTH;
  setWorkspaceWidthSignal(clampWorkspaceWidth(preferredWidth));
  persistWorkspaceWidth();
}

/** 拖动 / 键盘调整只改信号，松手才落盘（见 SideResizer），避免每帧写 localStorage。 */
export function setWorkspaceTreeWidth(value: number): void {
  if (!Number.isFinite(value)) return;
  preferredTreeWidth = Math.max(WORKSPACE_TREE_MIN_WIDTH, Math.round(value));
  setWorkspaceTreeWidthSignal(clampWorkspaceTreeWidth(preferredTreeWidth));
}

export function setWorkspaceTreeDragging(value: boolean): void {
  setWorkspaceTreeDraggingSignal(value);
}

/** 容器宽度变化后按当前上限重算显示值：保留用户偏好，面板再放宽时能恢复。 */
export function syncWorkspaceTreeWidth(): void {
  if (workspaceTreeDragging()) return;
  const clamped = clampWorkspaceTreeWidth(preferredTreeWidth);
  if (clamped !== workspaceTreeWidth()) setWorkspaceTreeWidthSignal(clamped);
}

export function persistWorkspaceTreeWidth(): void {
  try {
    window.localStorage.setItem(TREE_WIDTH_STORAGE_KEY, String(workspaceTreeWidth()));
  } catch {
    /* 隐私模式或配额满：只影响刷新后恢复，不影响本次拖拽 */
  }
}

/** 双击或按 Home：文件树宽度回到默认值。 */
export function resetWorkspaceTreeWidth(): void {
  preferredTreeWidth = WORKSPACE_TREE_DEFAULT_WIDTH;
  setWorkspaceTreeWidthSignal(clampWorkspaceTreeWidth(preferredTreeWidth));
  persistWorkspaceTreeWidth();
}

/** 拖动 / 键盘调整只改信号，松手才落盘（见 SideResizer），避免每帧写 localStorage。 */
export function setWorkspaceGitListWidth(value: number): void {
  if (!Number.isFinite(value)) return;
  preferredGitListWidth = Math.max(WORKSPACE_GIT_LIST_MIN_WIDTH, Math.round(value));
  setWorkspaceGitListWidthSignal(clampWorkspaceGitListWidth(preferredGitListWidth));
}

export function setWorkspaceGitListDragging(value: boolean): void {
  setWorkspaceGitListDraggingSignal(value);
}

/** 左列当前像素宽度：未拖过时按分栏比例估算，供接缝取拖拽基准与 aria 值。 */
export function workspaceGitListPixelWidth(): number {
  const value = workspaceGitListWidth();
  if (value !== null) return value;
  return Math.max(
    WORKSPACE_GIT_LIST_MIN_WIDTH,
    Math.round(gitSplitWidth(window.innerWidth) * WORKSPACE_GIT_LIST_DEFAULT_RATIO),
  );
}

/** 容器宽度变化后按当前上限重算显示值：保留用户偏好，面板再放宽时能恢复。 */
export function syncWorkspaceGitListWidth(): void {
  // 未拖过（null）时宽度由分栏比例决定，不需要夹
  if (workspaceGitListDragging() || preferredGitListWidth === null) return;
  const clamped = clampWorkspaceGitListWidth(preferredGitListWidth);
  if (clamped !== workspaceGitListWidth()) setWorkspaceGitListWidthSignal(clamped);
}

export function persistWorkspaceGitListWidth(): void {
  try {
    const value = workspaceGitListWidth();
    if (value === null) window.localStorage.removeItem(GIT_LIST_WIDTH_STORAGE_KEY);
    else window.localStorage.setItem(GIT_LIST_WIDTH_STORAGE_KEY, String(value));
  } catch {
    /* 隐私模式或配额满：只影响刷新后恢复，不影响本次拖拽 */
  }
}

/** 双击或按 Home：宽度回到默认值（跟随分栏的 54%）。 */
export function resetWorkspaceGitListWidth(): void {
  preferredGitListWidth = null;
  setWorkspaceGitListWidthSignal(null);
  persistWorkspaceGitListWidth();
}

export function toggleWorkspacePanel(sessionId?: string): void {
  const next = !workspaceOpen();
  setWorkspaceOpenSignal(next);
  writeStoredFlag(OPEN_STORAGE_KEY, next);
  if (sessionId) panelOpenBySession.set(sessionId, next);
}

export function closeWorkspacePanel(sessionId?: string): void {
  setWorkspaceOpenSignal(false);
  writeStoredFlag(OPEN_STORAGE_KEY, false);
  if (sessionId) panelOpenBySession.set(sessionId, false);
}

/**
 * 进入会话 / 切换项目时，按本会话记住的开合恢复面板；没有记录则沿用全局持久化值。
 * 在页面组件首次渲染前同步调用，避免先按全局值画一帧再回弹。
 */
export function applyRememberedPanelOpen(sessionId: string): void {
  const remembered = panelOpenBySession.get(sessionId);
  setWorkspaceOpenSignal(remembered ?? readStoredFlag(OPEN_STORAGE_KEY));
}

export function setWorkspaceShowIgnored(value: boolean): void {
  setWorkspaceShowIgnoredSignal(value);
  writeStoredFlag(IGNORED_STORAGE_KEY, value);
}

/* ── 按会话记忆的树与选项卡状态 ─────────────────────────────────────── */

/** 面板主页签，与 WorkspacePanel 内 PanelTab 对齐。 */
export type PanelTab = 'files' | 'todo' | 'git' | 'usage';

const EMPTY_PATHS: ReadonlySet<string> = new Set();
const EMPTY_TABS: readonly string[] = [];

const expandedBySession = new Map<string, Set<string>>();
const tabsBySession = new Map<string, string[]>();
const activeTabBySession = new Map<string, string>();

/** 各会话记住的面板开合；无记录时回退全局持久化值。 */
const panelOpenBySession = new Map<string, boolean>();
/** 各会话记住的面板主页签。 */
const panelTabBySession = new Map<string, PanelTab>();
/** 用量页折叠的会话/分组 id 集合（all scope 的会话行）。 */
const usageCollapsedBySession = new Map<string, ReadonlySet<string>>();
/** 用量页搜索词（all scope）。 */
const usageKeywordBySession = new Map<string, string>();
/** 文件树搜索框文本。 */
const treeFilterBySession = new Map<string, string>();
/** 用量输入构成明细卡的展开状态。 */
interface RememberedBreakdown {
  open: 'input' | 'cached' | null;
  userClosed: boolean;
}
const usageBreakdownBySession = new Map<string, RememberedBreakdown>();

/** 展开集合变化时自增，供组件建立响应式依赖。 */
const [treeStateVersion, bumpTreeState] = createSignal(0);
/** 选项卡集合或活动项变化时自增。 */
const [tabStateVersion, bumpTabState] = createSignal(0);

export { tabStateVersion, treeStateVersion };

export function expandedDirsOf(sessionId: string): ReadonlySet<string> {
  // 读一次版本信号：调用点（Show / For / effect）由此建立依赖，展开状态变化才会重渲染
  treeStateVersion();
  return expandedBySession.get(sessionId) ?? EMPTY_PATHS;
}

export function setDirExpanded(sessionId: string, path: string, expanded: boolean): void {
  let set = expandedBySession.get(sessionId);
  if (!set) {
    if (!expanded) return;
    set = new Set();
    expandedBySession.set(sessionId, set);
  }

  if (expanded) set.add(path);
  else set.delete(path);
  bumpTreeState((value) => value + 1);
}

/** 已打开的选项卡，顺序即显示顺序。 */
export function openTabsOf(sessionId: string): readonly string[] {
  tabStateVersion();
  return tabsBySession.get(sessionId) ?? EMPTY_TABS;
}

/** 当前活动选项卡的路径；没有打开的选项卡时为 null。 */
export function activeTabOf(sessionId: string): string | null {
  tabStateVersion();
  return activeTabBySession.get(sessionId) ?? null;
}

/** 从左侧打开文件：已打开时移到最右端，再激活该选项卡。 */
export function openTab(sessionId: string, path: string): void {
  const list = tabsBySession.get(sessionId) ?? [];
  tabsBySession.set(sessionId, [...list.filter((item) => item !== path), path]);
  activeTabBySession.set(sessionId, path);
  bumpTabState((value) => value + 1);
}

/** 点击已有选项卡：只切换活动项，不改变顺序。 */
export function activateTab(sessionId: string, path: string): void {
  if (!tabsBySession.get(sessionId)?.includes(path)) return;
  if (activeTabBySession.get(sessionId) === path) return;
  activeTabBySession.set(sessionId, path);
  bumpTabState((value) => value + 1);
}

/**
 * 关闭若干选项卡，返回实际关闭的路径。
 *
 * 活动项被关闭时优先落到原来位置上的右侧邻居，没有则落到最后一个。
 */
export function closeTabs(sessionId: string, paths: Iterable<string>): string[] {
  const list = tabsBySession.get(sessionId);
  if (!list?.length) return [];

  const closing = new Set(paths);
  const removed = list.filter((path) => closing.has(path));
  if (!removed.length) return [];

  const next = list.filter((path) => !closing.has(path));
  const active = activeTabBySession.get(sessionId) ?? null;
  if (active && closing.has(active)) {
    const index = list.indexOf(active);
    const fallback = next[Math.min(index, next.length - 1)];
    if (fallback) activeTabBySession.set(sessionId, fallback);
    else activeTabBySession.delete(sessionId);
  }

  if (next.length) tabsBySession.set(sessionId, next);
  else tabsBySession.delete(sessionId);
  bumpTabState((value) => value + 1);
  return removed;
}

/** 拖动排序：把选项卡移到移除自身后的 `toIndex`。 */
export function moveTab(sessionId: string, path: string, toIndex: number): void {
  const list = tabsBySession.get(sessionId);
  if (!list) return;

  const from = list.indexOf(path);
  if (from < 0) return;

  const next = list.filter((item) => item !== path);
  const target = Math.max(0, Math.min(toIndex, next.length));
  if (target === from) return;

  next.splice(target, 0, path);
  tabsBySession.set(sessionId, next);
  bumpTabState((value) => value + 1);
}

/** 受影响（自身或后代）的选项卡路径。 */
export function tabsUnder(sessionId: string, path: string): string[] {
  const prefix = `${path}/`;
  return (tabsBySession.get(sessionId) ?? []).filter((item) => item === path || item.startsWith(prefix));
}

/** 改名 / 移动后同步选项卡路径，返回是否有改动。 */
export function retargetTabs(sessionId: string, oldPath: string, newPath: string): boolean {
  const list = tabsBySession.get(sessionId);
  if (!list?.length) return false;

  const mapPath = (path: string): string =>
    path === oldPath
      ? newPath
      : path.startsWith(`${oldPath}/`)
        ? `${newPath}${path.slice(oldPath.length)}`
        : path;

  let changed = false;
  const next: string[] = [];
  for (const path of list) {
    const mapped = mapPath(path);
    if (mapped !== path) changed = true;
    // 改名撞上已打开的路径（覆盖）时只保留一个选项卡
    if (!next.includes(mapped)) next.push(mapped);
  }
  if (!changed) return false;

  tabsBySession.set(sessionId, next);
  const active = activeTabBySession.get(sessionId);
  if (active) activeTabBySession.set(sessionId, mapPath(active));
  bumpTabState((value) => value + 1);
  return true;
}

/* ── 按会话记忆的面板偏好（开合、主页签、用量与树搜索状态） ── */

/** 记住的主页签；无记录返回 null。 */
export function rememberedPanelTab(sessionId: string): PanelTab | null {
  return panelTabBySession.get(sessionId) ?? null;
}

export function rememberPanelTab(sessionId: string, tab: PanelTab): void {
  panelTabBySession.set(sessionId, tab);
}

/** 记住的用量页折叠集合；无记录返回 null。 */
export function rememberedUsageCollapsed(sessionId: string): ReadonlySet<string> | null {
  return usageCollapsedBySession.get(sessionId) ?? null;
}

export function rememberUsageCollapsed(sessionId: string, collapsed: ReadonlySet<string>): void {
  usageCollapsedBySession.set(sessionId, collapsed);
}

/** 记住的用量页搜索词；无记录返回空串。 */
export function rememberedUsageKeyword(sessionId: string): string {
  return usageKeywordBySession.get(sessionId) ?? '';
}

export function rememberUsageKeyword(sessionId: string, keyword: string): void {
  if (keyword) usageKeywordBySession.set(sessionId, keyword);
  else usageKeywordBySession.delete(sessionId);
}

/** 记住的文件树搜索词；无记录返回空串。 */
export function rememberedTreeFilter(sessionId: string): string {
  return treeFilterBySession.get(sessionId) ?? '';
}

export function rememberTreeFilter(sessionId: string, filter: string): void {
  if (filter) treeFilterBySession.set(sessionId, filter);
  else treeFilterBySession.delete(sessionId);
}

/** 记住的用量明细卡展开状态；无记录返回 null。 */
export function rememberedUsageBreakdown(sessionId: string): RememberedBreakdown | null {
  return usageBreakdownBySession.get(sessionId) ?? null;
}

export function rememberUsageBreakdown(sessionId: string, state: RememberedBreakdown): void {
  // 初始默认态（未开且未手动关）不占记忆；手动收起也要记住，切回后不再自动弹出
  if (state.open === null && !state.userClosed) usageBreakdownBySession.delete(sessionId);
  else usageBreakdownBySession.set(sessionId, state);
}

/** 关闭会话标签时释放它的树与选项卡状态，避免长期打开大量会话时 Map 一直增长。 */
export function forgetSessionWorkspaceState(sessionId: string): void {
  expandedBySession.delete(sessionId);
  tabsBySession.delete(sessionId);
  activeTabBySession.delete(sessionId);
  panelOpenBySession.delete(sessionId);
  panelTabBySession.delete(sessionId);
  usageCollapsedBySession.delete(sessionId);
  usageKeywordBySession.delete(sessionId);
  treeFilterBySession.delete(sessionId);
  usageBreakdownBySession.delete(sessionId);
}
