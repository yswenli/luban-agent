import { createEffect, createMemo, createSignal, For, on, onCleanup, Show } from 'solid-js';
import type { JSX } from 'solid-js';

import { t } from '../i18n';
import { ApiError } from '../lib/api';
import {
  checkoutGitBranch,
  commitGit,
  generateGitCommitMessage,
  getGitStatus,
  gitRepoLabel,
  ignoreGitFile,
  listGitBranches,
  listGitRepos,
  pullGit,
  pushGit,
  undoGitFile,
  type GitBranch,
  type GitFileEntry,
  type GitRepo,
  type GitStatus,
} from '../lib/gitPanel';
import { showToast } from '../stores/app';
import {
  maxWorkspaceGitListWidth,
  persistWorkspaceGitListWidth,
  resetWorkspaceGitListWidth,
  setWorkspaceGitListDragging,
  setWorkspaceGitListWidth,
  WORKSPACE_GIT_LIST_MIN_WIDTH,
  syncWorkspaceGitListWidth,
  workspaceGitListDragging,
  workspaceGitListPixelWidth,
  workspaceGitListWidth,
} from '../lib/workspacePanel';

import { ConfirmActionDialog, Modal } from './Dialog';
import { Icon } from './Icons';
import { SideResizer, type ResizeTarget } from './SideResizer';
import { WorkspaceGitConflict } from './WorkspaceGitConflict';
import { WorkspaceGitDiff } from './WorkspaceGitDiff';
import { WorkspaceGitFileTree } from './WorkspaceGitFileTree';
import { WorkspaceGitHistoryDialog } from './WorkspaceGitHistoryDialog';
import { WorkspaceGitLogDialog } from './WorkspaceGitLogDialog';

export interface WorkspaceGitPanelProps {
  workspaceId: string | null | undefined;
  /** 工作区显示名：根仓库（`"."`）的组头用它代替相对路径。 */
  workspaceName: string;
  /** 页签是否激活：false 时不发请求，首次激活才懒加载。 */
  active: boolean;
  /** 面板宽度：变化时按新上限重新夹左列，避免把 diff 挤没。 */
  width?: number;
  /** 汇总所有仓库的冲突数，供页签徽标使用。 */
  onConflictCount?: (count: number) => void;
}

/** 单仓库的运行时状态：状态数据、加载 / 失败标记与在途操作。 */
interface RepoState {
  status: GitStatus | null;
  loading: boolean;
  error: string | null;
  /** 在途操作：同一仓库同时只允许一个，按钮据此禁用。 */
  op: 'pull' | 'push' | 'pullPush' | 'commit' | 'generate' | null;
}

const EMPTY_STATE: RepoState = { status: null, loading: false, error: null, op: null };
const EMPTY_PATHS: ReadonlySet<string> = new Set<string>();

/** 左栏选中的变更行（右栏 diff / 冲突视图用）。 */
interface SelectedFile {
  repo: string;
  path: string;
  staged: boolean;
  /** 冲突条目：右栏走冲突解决视图而不是 diff。 */
  unmerged: boolean;
  /** 右栏 diff 的比较基准；菜单「与未修改版本比较」用 head。 */
  base: 'index' | 'head';
}

/** 文件右键菜单：坐标、目标仓库 / 条目与菜单可见性条件。 */
interface GitMenuState {
  x: number;
  y: number;
  repo: string;
  entry: GitFileEntry;
  staged: boolean;
  conflict: boolean;
  /** 未跟踪目录条目（路径以 / 结尾）：只允许忽略。 */
  directoryEntry: boolean;
}

/** 需要二次确认的单文件操作目标。 */
interface GitConfirmTarget {
  repo: string;
  path: string;
}

/** 非冲突条目：已暂存 + 未暂存 + 未跟踪（同一路径可能因复合态出现两次）。 */
function trackedEntries(status: GitStatus): GitFileEntry[] {
  return [...status.staged, ...status.unstaged, ...status.untracked];
}

/** 失败原因文案：后端错误的 message 更具体，其余异常退回自身 message。 */
function failureText(cause: unknown): string {
  if (cause instanceof ApiError) return cause.message;
  return cause instanceof Error ? cause.message : String(cause);
}

/**
 * 右侧「git 管理」面板：左列按仓库分组展示变更，右列展示 diff / 冲突解决视图。
 *
 * 仓库与状态都由后端扫描得出：工作区内可能有多个嵌套仓库，每个仓库独立拉状态，
 * 单个仓库失败只影响它自己的分组。勾选集合按「取消勾选」取反维护，
 * 因此状态刷新后默认全选，用户手动取消的路径不会被刷新冲掉。
 */
export function WorkspaceGitPanel(props: WorkspaceGitPanelProps): JSX.Element {
  const [repos, setRepos] = createSignal<GitRepo[]>([]);
  // 以下四个映射都以仓库相对路径（repo.root）为键
  const [states, setStates] = createSignal<Record<string, RepoState>>({});
  const [branches, setBranches] = createSignal<Record<string, GitBranch[]>>({});
  const [messages, setMessages] = createSignal<Record<string, string>>({});
  const [unchecked, setUnchecked] = createSignal<Record<string, ReadonlySet<string>>>({});
  const [selected, setSelected] = createSignal<SelectedFile | null>(null);
  const [scanning, setScanning] = createSignal(false);
  const [gitMenu, setGitMenu] = createSignal<GitMenuState | null>(null);
  const [discardTarget, setDiscardTarget] = createSignal<GitConfirmTarget | null>(null);
  const [ignoreTarget, setIgnoreTarget] = createSignal<GitConfirmTarget | null>(null);
  const [historyTarget, setHistoryTarget] = createSignal<GitConfirmTarget | null>(null);
  const [logTarget, setLogTarget] = createSignal<string | null>(null);
  const [generateFailure, setGenerateFailure] = createSignal<{ repo: string; message: string } | null>(null);

  /** 左列（仓库与变更列表）的拖拽接缝目标：宽度状态在 lib/workspacePanel 里，与文件树同款。 */
  const listResizeTarget: ResizeTarget = {
    width: workspaceGitListPixelWidth,
    setWidth: setWorkspaceGitListWidth,
    minWidth: WORKSPACE_GIT_LIST_MIN_WIDTH,
    maxWidth: maxWorkspaceGitListWidth,
    dragging: workspaceGitListDragging,
    setDragging: setWorkspaceGitListDragging,
    persist: persistWorkspaceGitListWidth,
    reset: resetWorkspaceGitListWidth,
  };

  /** 左列宽度：拖过写像素值，没拖过交给 CSS 的 54% 比例（窄容器由容器查询改上下排列）。 */
  const listWidthCss = () => {
    const width = workspaceGitListWidth();
    return width === null ? '54%' : `${width}px`;
  };

  // 拖外面板接缝改变面板宽度后，左列按新容器上限重新夹一次，避免把右侧 diff 挤没
  createEffect(on(() => props.width, () => syncWorkspaceGitListWidth()));

  // 代际序号：换工作区 / 重新扫描后，迟到的旧响应直接丢弃
  let generation = 0;
  onCleanup(() => {
    generation += 1;
  });

  function patchState(root: string, patch: Partial<RepoState>): void {
    setStates((previous) => ({
      ...previous,
      [root]: { ...(previous[root] ?? EMPTY_STATE), ...patch },
    }));
  }

  const stateOf = (root: string): RepoState => states()[root] ?? EMPTY_STATE;
  /** 任一仓库的在途操作：整面板遮罩 + 键盘焦点禁用（同一仓库同时只允许一个操作）。 */
  const activeOp = (): Exclude<RepoState['op'], null> | null =>
    repos()
      .map((repo) => stateOf(repo.root).op)
      .find((op) => op !== null) ?? null;
  const panelBusy = (): boolean => activeOp() !== null;
  /** 遮罩文案按在途操作取，与按钮上的 loading 文案一致。 */
  const panelBusyLabel = (): string => {
    switch (activeOp()) {
      case 'pull':
        return t('workspaceGit.pulling');
      case 'push':
        return t('workspaceGit.pushing');
      case 'pullPush':
        return t('workspaceGit.pullPushing');
      case 'commit':
        return t('workspaceGit.committing');
      case 'generate':
        return t('workspaceGit.generating');
      default:
        return t('workspaceGit.loading');
    }
  };
  const messageOf = (root: string): string => messages()[root] ?? '';
  const uncheckedOf = (root: string): ReadonlySet<string> => unchecked()[root] ?? EMPTY_PATHS;
  const branchListOf = (root: string): GitBranch[] => branches()[root] ?? [];

  function setMessage(root: string, value: string): void {
    setMessages((previous) => ({ ...previous, [root]: value }));
  }

  /** 该仓库当前勾选的路径（已去重，冲突条目不在其中）。 */
  function checkedPaths(root: string): string[] {
    const status = states()[root]?.status;
    if (!status) return [];
    const skip = uncheckedOf(root);
    const paths: string[] = [];
    for (const entry of trackedEntries(status)) {
      if (!skip.has(entry.path) && !paths.includes(entry.path)) paths.push(entry.path);
    }
    return paths;
  }

  function toggleChecked(root: string, path: string): void {
    setUnchecked((previous) => {
      const next = new Set(previous[root] ?? []);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return { ...previous, [root]: next };
    });
  }

  /** 状态刷新后丢掉已不存在的路径：文件重新变更时应回到默认勾选。 */
  function pruneUnchecked(root: string, status: GitStatus): void {
    const existing = unchecked()[root];
    if (!existing || existing.size === 0) return;
    const present = new Set(trackedEntries(status).map((entry) => entry.path));
    const next = new Set<string>();
    let changed = false;
    for (const path of existing) {
      if (present.has(path)) next.add(path);
      else changed = true;
    }
    if (changed) setUnchecked((previous) => ({ ...previous, [root]: next }));
  }

  /** 仓库消失后清掉它的本地状态，避免换工作区时带到下一个工作区。 */
  function pruneByRoots(roots: ReadonlySet<string>): void {
    function prune<T>(record: Record<string, T>): Record<string, T> {
      let changed = false;
      const next: Record<string, T> = {};
      for (const [root, value] of Object.entries(record)) {
        if (roots.has(root)) next[root] = value;
        else changed = true;
      }
      return changed ? next : record;
    }
    setStates((previous) => prune(previous));
    setBranches((previous) => prune(previous));
    setMessages((previous) => prune(previous));
    setUnchecked((previous) => prune(previous));
    setSelected((previous) => (previous && !roots.has(previous.repo) ? null : previous));
    setGitMenu((previous) => (previous && !roots.has(previous.repo) ? null : previous));
    setDiscardTarget((previous) => (previous && !roots.has(previous.repo) ? null : previous));
    setIgnoreTarget((previous) => (previous && !roots.has(previous.repo) ? null : previous));
    setHistoryTarget((previous) => (previous && !roots.has(previous.repo) ? null : previous));
    setLogTarget((previous) => (previous && !roots.has(previous) ? null : previous));
  }

  /** 拉单仓库状态；`token` 用于丢弃换工作区后的迟到响应。 */
  async function loadStatus(repo: GitRepo, token: number): Promise<void> {
    const workspaceId = props.workspaceId;
    if (!workspaceId) return;
    patchState(repo.root, { loading: true, error: null });
    try {
      const status = await getGitStatus(workspaceId, repo.root);
      if (token !== generation) return;
      patchState(repo.root, { status, loading: false, error: null });
      pruneUnchecked(repo.root, status);
    } catch (cause) {
      if (token !== generation) return;
      const message = failureText(cause);
      // 单个仓库失败只记在它自己的分组里，不中断其他仓库
      patchState(repo.root, { loading: false, error: message });
      showToast(t('workspaceGit.scanFailed', { message }), 'error');
    }
  }

  /** 上一次扫描时的工作区；变化说明整份本地状态都要作废。 */
  let lastWorkspaceId: string | null | undefined;

  /** 作废全部本地状态：换工作区、或工作区被清空时用。 */
  function resetWorkspaceState(): void {
    generation += 1;
    setRepos([]);
    setScanning(false);
    setGenerateFailure(null);
    pruneByRoots(new Set<string>());
  }

  /** 重新扫描仓库并刷新全部状态。 */
  async function reloadAll(): Promise<void> {
    // 刷新后状态条目会换对象：旧菜单 / 确认目标不能继续指向过期数据
    setGitMenu(null);
    const workspaceId = props.workspaceId;
    if (!workspaceId) {
      lastWorkspaceId = undefined;
      resetWorkspaceState();
      return;
    }
    // 换工作区：旧仓库的勾选、提交信息与分支缓存都不能带过来
    if (workspaceId !== lastWorkspaceId) {
      lastWorkspaceId = workspaceId;
      resetWorkspaceState();
    }
    const token = ++generation;
    setScanning(true);
    try {
      const list = await listGitRepos(workspaceId);
      if (token !== generation) return;
      setRepos(list);
      pruneByRoots(new Set(list.map((repo) => repo.root)));
      setScanning(false);
      // 各仓库状态并行拉取，互不阻塞
      await Promise.all(list.map((repo) => loadStatus(repo, token)));
    } catch (cause) {
      if (token !== generation) return;
      setScanning(false);
      showToast(t('workspaceGit.scanFailed', { message: failureText(cause) }), 'error');
    }
  }

  // 懒加载：页签首次激活才扫描；未激活不发任何请求
  createEffect(
    on(
      () => props.active,
      (active) => {
        if (active) void reloadAll();
      },
      { defer: true },
    ),
  );

  // 换工作区：激活状态下立即重扫（首次挂载也走这里）
  createEffect(
    on(
      () => props.workspaceId,
      () => {
        if (!props.workspaceId) {
          lastWorkspaceId = undefined;
          resetWorkspaceState();
          return;
        }
        if (props.active) void reloadAll();
      },
      { defer: false },
    ),
  );

  // 冲突数汇总上报给页签徽标
  createEffect(() => {
    const total = repos().reduce((sum, repo) => sum + repo.conflictCount, 0);
    props.onConflictCount?.(total);
  });

  /** 分支列表按仓库懒加载并缓存；下拉聚焦或点开时拉一次。 */
  async function ensureBranches(root: string): Promise<void> {
    const workspaceId = props.workspaceId;
    if (!workspaceId || branches()[root]) return;
    try {
      const list = await listGitBranches(workspaceId, root);
      setBranches((previous) => ({ ...previous, [root]: list }));
    } catch (cause) {
      showToast(t('workspaceGit.operationFailed', { message: failureText(cause) }), 'error');
    }
  }

  /** 下拉里的分支：列表未拉到前先只显示当前分支，保证选择框有值。 */
  function branchOptions(repo: GitRepo): GitBranch[] {
    const list = branchListOf(repo.root);
    if (list.length > 0) return list;
    return repo.branch ? [{ name: repo.branch, current: true }] : [];
  }

  /** 切换分支：失败时把下拉值还原，避免界面显示的分支与仓库实际不符。 */
  async function switchBranch(repo: GitRepo, next: string, select: HTMLSelectElement): Promise<void> {
    const workspaceId = props.workspaceId;
    const previous = repo.branch ?? '';
    if (!workspaceId || !next || next === previous) return;
    try {
      await checkoutGitBranch(workspaceId, repo.root, next);
      showToast(t('workspaceGit.switched', { branch: next }), 'success');
      // 分支变了：分支缓存与仓库摘要都要重取
      setBranches((current) => {
        const copy = { ...current };
        delete copy[repo.root];
        return copy;
      });
      await reloadAll();
    } catch (cause) {
      select.value = previous;
      showToast(t('workspaceGit.operationFailed', { message: failureText(cause) }), 'error');
    }
  }

  async function pull(repo: GitRepo): Promise<void> {
    const workspaceId = props.workspaceId;
    if (!workspaceId || stateOf(repo.root).op) return;
    patchState(repo.root, { op: 'pull' });
    try {
      const result = await pullGit(workspaceId, repo.root);
      if (result.conflicts.length > 0) {
        showToast(t('workspaceGit.pullConflicts', { count: result.conflicts.length }), 'error');
      } else {
        showToast(t('workspaceGit.pulled'), 'success');
      }
      await reloadAll();
    } catch (cause) {
      showToast(t('workspaceGit.operationFailed', { message: failureText(cause) }), 'error');
    } finally {
      patchState(repo.root, { op: null });
    }
  }

  async function push(repo: GitRepo): Promise<void> {
    const workspaceId = props.workspaceId;
    if (!workspaceId || stateOf(repo.root).op) return;
    patchState(repo.root, { op: 'push' });
    try {
      await pushGit(workspaceId, repo.root);
      showToast(t('workspaceGit.pushed'), 'success');
      await reloadAll();
    } catch (cause) {
      showToast(t('workspaceGit.operationFailed', { message: failureText(cause) }), 'error');
    } finally {
      patchState(repo.root, { op: null });
    }
  }

  /** 先拉取、成功后再推送；拉取出现冲突则中止推送，避免把本地改动推到脏状态上。 */
  async function pullPush(repo: GitRepo): Promise<void> {
    const workspaceId = props.workspaceId;
    if (!workspaceId || stateOf(repo.root).op) return;
    patchState(repo.root, { op: 'pullPush' });
    try {
      const pulled = await pullGit(workspaceId, repo.root);
      if (pulled.conflicts.length > 0) {
        showToast(t('workspaceGit.pullConflicts', { count: pulled.conflicts.length }), 'error');
        await reloadAll();
        return;
      }
      await pushGit(workspaceId, repo.root);
      showToast(t('workspaceGit.pullPushed'), 'success');
      await reloadAll();
    } catch (cause) {
      showToast(t('workspaceGit.operationFailed', { message: failureText(cause) }), 'error');
    } finally {
      patchState(repo.root, { op: null });
    }
  }

  /** 按 diff 摘要生成提交信息：结果覆盖输入框内容（仅作草稿，用户可改）。 */
  async function generateMessage(repo: GitRepo): Promise<void> {
    const workspaceId = props.workspaceId;
    if (!workspaceId || stateOf(repo.root).op) return;
    setGitMenu(null);
    setGenerateFailure(null);
    patchState(repo.root, { op: 'generate' });
    try {
      const result = await generateGitCommitMessage(workspaceId, repo.root, checkedPaths(repo.root));
      if (props.workspaceId !== workspaceId) return;
      setMessage(repo.root, result.message);
    } catch (cause) {
      if (props.workspaceId !== workspaceId) return;
      setGenerateFailure({
        repo: gitRepoLabel(repo.root, props.workspaceName),
        message: failureText(cause),
      });
    } finally {
      patchState(repo.root, { op: null });
    }
  }

  /** 提交勾选的文件：成功后清空提交信息与该仓库的取消勾选集合。 */
  async function commit(repo: GitRepo): Promise<void> {
    const workspaceId = props.workspaceId;
    const message = messageOf(repo.root).trim();
    const paths = checkedPaths(repo.root);
    if (!workspaceId || paths.length === 0 || !message || stateOf(repo.root).op || repo.conflictCount > 0) return;
    patchState(repo.root, { op: 'commit' });
    try {
      await commitGit(workspaceId, repo.root, message, paths);
      showToast(t('workspaceGit.committed', { count: paths.length }), 'success');
      setMessage(repo.root, '');
      setUnchecked((previous) => ({ ...previous, [repo.root]: new Set<string>() }));
      await reloadAll();
    } catch (cause) {
      showToast(t('workspaceGit.operationFailed', { message: failureText(cause) }), 'error');
    } finally {
      patchState(repo.root, { op: null });
    }
  }

  /** 菜单「暂存」：等价勾选该文件进入本次提交。 */
  function stagePath(root: string, path: string): void {
    setUnchecked((previous) => {
      const next = new Set(previous[root] ?? []);
      next.delete(path);
      return { ...previous, [root]: next };
    });
  }

  /** 撤销单文件更改（是否可撤销已在调用前按冲突 / 目录条件过滤）。 */
  async function discardChange(target: GitConfirmTarget): Promise<void> {
    const workspaceId = props.workspaceId;
    setDiscardTarget(null);
    if (!workspaceId || stateOf(target.repo).op) return;
    try {
      await undoGitFile(workspaceId, target.repo, target.path);
      showToast(t('workspaceGit.discarded'), 'success');
      const current = selected();
      if (current && current.repo === target.repo && current.path === target.path) setSelected(null);
      await reloadAll();
    } catch (cause) {
      showToast(t('workspaceGit.operationFailed', { message: failureText(cause) }), 'error');
    }
  }

  /** 忽略并取消跟踪；已跟踪文件在调用前已二次确认。 */
  async function ignoreFile(target: GitConfirmTarget): Promise<void> {
    const workspaceId = props.workspaceId;
    setIgnoreTarget(null);
    if (!workspaceId || stateOf(target.repo).op) return;
    try {
      await ignoreGitFile(workspaceId, target.repo, target.path);
      showToast(t('workspaceGit.ignored'), 'success');
      const current = selected();
      if (current && current.repo === target.repo && current.path === target.path) setSelected(null);
      await reloadAll();
    } catch (cause) {
      showToast(t('workspaceGit.operationFailed', { message: failureText(cause) }), 'error');
    }
  }

  /** 打开文件右键菜单；坐标按视口夹取，避免贴边溢出。 */
  function openGitMenu(
    event: MouseEvent,
    repo: string,
    entry: GitFileEntry,
    staged: boolean,
    conflict: boolean,
    directoryEntry: boolean,
  ): void {
    event.preventDefault();
    event.stopPropagation();
    setGitMenu({
      x: Math.max(8, Math.min(event.clientX, window.innerWidth - 230)),
      y: Math.max(8, Math.min(event.clientY, window.innerHeight - 270)),
      repo,
      entry,
      staged,
      conflict,
      directoryEntry,
    });
  }

  /** 重命名 / 复制条目：状态条目只保留新路径，撤销与忽略容易留下旧路径，菜单中隐藏这两项。 */
  function isRenameOrCopy(entry: GitFileEntry): boolean {
    return entry.state.startsWith('R') || entry.state.startsWith('C');
  }

  /** 右栏选中：菜单「打开」与左键单击同一条路径。 */
  function selectFile(
    repo: string,
    entry: GitFileEntry,
    staged: boolean,
    conflict: boolean,
    base: 'index' | 'head' = 'index',
  ): void {
    setSelected({ repo, path: entry.path, staged, unmerged: conflict || entry.unmerged, base });
  }

  /** 一个变更分区：无条目时整区不渲染，区头带计数。 */
  function ChangeGroup(group: {
    repo: string;
    entries: GitFileEntry[];
    /** 冲突区：红色、无勾选框、计数写进区头文案。 */
    conflict: boolean;
    label: string;
    /** 该分区的行点击后右栏按暂存区还是工作区取 diff。 */
    staged: boolean;
  }) {
    return (
      <Show when={group.entries.length > 0}>
        <div class="ws-git-group" classList={{ conflict: group.conflict }}>
          <div class="ws-git-group-head">
            <span>{group.label}</span>
            <Show when={!group.conflict}>
              <span class="ws-git-group-count">{group.entries.length}</span>
            </Show>
          </div>
          <WorkspaceGitFileTree
            entries={group.entries}
            staged={group.staged}
            conflict={group.conflict}
            unchecked={uncheckedOf(group.repo)}
            isActive={(entry) => {
              const current = selected();
              return (
                !!current &&
                current.repo === group.repo &&
                current.path === entry.path &&
                current.staged === group.staged
              );
            }}
            onToggle={(path) => toggleChecked(group.repo, path)}
            onSelect={(entry, conflict) => selectFile(group.repo, entry, group.staged, conflict)}
            onContextMenu={(event, entry, conflict, directoryEntry) =>
              openGitMenu(event, group.repo, entry, group.staged, conflict, directoryEntry)
            }
          />
        </div>
      </Show>
    );
  }

  /** 一个仓库分组：组头 + 分支 / 同步工具栏 + 四区变更 + 提交区。 */
  function RepoSection(section: { repo: GitRepo }) {
    const repo = () => section.repo;
    const state = () => stateOf(repo().root);
    const status = () => state().status;
    const busy = () => state().op !== null;
    const hasConflict = () => repo().conflictCount > 0;
    const checkedCount = createMemo(() => checkedPaths(repo().root).length);
    const nothingChanged = () =>
      !!status() &&
      trackedEntries(status()!).length === 0 &&
      status()!.conflicts.length === 0;

    // 提交框随内容自适应增高（CSS max-height 兜底滚动）；生成填入 / 提交清空等编程式变更也要重算
    let messageInput: HTMLTextAreaElement | undefined;
    const autoGrowMessageInput = (): void => {
      const el = messageInput;
      if (!el) return;
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    };
    createEffect(() => {
      messageOf(repo().root);
      autoGrowMessageInput();
    });

    return (
      <section class="ws-git-repo">
        <div class="ws-git-repo-head">
          <span class="ws-git-repo-name" title={repo().root}>
            <Icon name="git" size={14} />
            {gitRepoLabel(repo().root, props.workspaceName)}
          </span>
          <span class="ws-git-branch-badge">{repo().branch ?? t('workspaceGit.detached')}</span>
          <Show
            when={repo().hasUpstream}
            fallback={<span class="ws-git-sync is-muted">{t('workspaceGit.noUpstream')}</span>}
          >
            <span
              class="ws-git-sync"
              title={t('workspaceGit.aheadBehind', {
                ahead: repo().ahead ?? 0,
                behind: repo().behind ?? 0,
              })}
            >
              <Icon name="arrow-up" size={11} />
              {repo().ahead ?? 0}
            </span>
            <span
              class="ws-git-sync"
              title={t('workspaceGit.aheadBehind', {
                ahead: repo().ahead ?? 0,
                behind: repo().behind ?? 0,
              })}
            >
              <Icon name="arrow-down" size={11} />
              {repo().behind ?? 0}
            </span>
          </Show>
          <span class="ws-git-change-count">{repo().changeCount}</span>
        </div>

        <div class="ws-git-toolbar">
          <select
            class="btn ws-git-branch-select"
            value={repo().branch ?? ''}
            disabled={hasConflict() || busy()}
            title={hasConflict() ? t('workspaceGit.conflictHint') : t('workspaceGit.checkout')}
            onFocus={() => void ensureBranches(repo().root)}
            onPointerDown={() => void ensureBranches(repo().root)}
            onChange={(event) => void switchBranch(repo(), event.currentTarget.value, event.currentTarget)}
          >
            <Show when={!repo().branch}>
              <option value="">{t('workspaceGit.detached')}</option>
            </Show>
            <For each={branchOptions(repo())}>
              {(branch) => (
                <option value={branch.name} selected={branch.name === repo().branch}>
                  {branch.name}
                </option>
              )}
            </For>
          </select>
          <button
            class="btn ws-git-icon-btn"
            disabled={hasConflict() || busy()}
            title={hasConflict() ? t('workspaceGit.conflictHint') : t('workspaceGit.pull')}
            onClick={() => void pull(repo())}
          >
            <Show when={state().op === 'pull'} fallback={<Icon name="arrow-down" size={14} />}>
              <span class="spinner ws-git-btn-spinner" aria-hidden="true" />
            </Show>
          </button>
          <button
            class="btn ws-git-icon-btn"
            disabled={hasConflict() || busy() || !repo().hasUpstream}
            title={
              hasConflict()
                ? t('workspaceGit.conflictHint')
                : repo().hasUpstream
                  ? t('workspaceGit.push')
                  : t('workspaceGit.noUpstream')
            }
            onClick={() => void push(repo())}
          >
            <Show when={state().op === 'push'} fallback={<Icon name="arrow-up" size={14} />}>
              <span class="spinner ws-git-btn-spinner" aria-hidden="true" />
            </Show>
          </button>
          <button
            class="btn ws-git-icon-btn"
            disabled={hasConflict() || busy() || !repo().hasUpstream}
            title={hasConflict() ? t('workspaceGit.conflictHint') : t('workspaceGit.pullPush')}
            onClick={() => void pullPush(repo())}
          >
            <Show when={state().op === 'pullPush'} fallback={<Icon name="refresh" size={14} />}>
              <span class="spinner ws-git-btn-spinner" aria-hidden="true" />
            </Show>
          </button>
          <button
            class="btn ws-git-icon-btn"
            title={t('workspaceGit.historyTitle')}
            aria-label={t('workspaceGit.historyTitle')}
            onClick={() => setLogTarget(repo().root)}
          >
            <Icon name="more" size={14} />
          </button>
        </div>

        <div class="ws-git-groups">
          <Show when={state().loading && !status()}>
            <div class="ws-git-note">{t('workspaceGit.loading')}</div>
          </Show>
          <Show when={state().error}>{(message) => <div class="ws-git-note is-error">{message()}</div>}</Show>
          <Show when={status()}>
            {(loaded) => (
              <>
                <ChangeGroup
                  repo={repo().root}
                  entries={loaded().conflicts}
                  conflict
                  label={t('workspaceGit.conflicts', { count: loaded().conflicts.length })}
                  staged={false}
                />
                <ChangeGroup
                  repo={repo().root}
                  entries={loaded().staged}
                  conflict={false}
                  label={t('workspaceGit.staged')}
                  staged
                />
                <ChangeGroup
                  repo={repo().root}
                  entries={loaded().unstaged}
                  conflict={false}
                  label={t('workspaceGit.unstaged')}
                  staged={false}
                />
                <ChangeGroup
                  repo={repo().root}
                  entries={loaded().untracked}
                  conflict={false}
                  label={t('workspaceGit.untracked')}
                  staged={false}
                />
                <Show when={nothingChanged()}>
                  <div class="ws-git-note">{t('workspaceGit.noChanges')}</div>
                </Show>
              </>
            )}
          </Show>
        </div>

        <div class="ws-git-commit">
          <div class="ws-git-commit-input-wrap">
            <textarea
              ref={(el) => {
                messageInput = el;
                autoGrowMessageInput();
              }}
              class="ws-git-commit-input"
              rows={2}
              placeholder={t('workspaceGit.commitMessagePlaceholder')}
              value={messageOf(repo().root)}
              onInput={(event) => {
                setMessage(repo().root, event.currentTarget.value);
                autoGrowMessageInput();
              }}
            />
            <button
              class="icon-btn ws-git-commit-generate"
              title={t('workspaceGit.generateMessage')}
              aria-label={t('workspaceGit.generateMessage')}
              disabled={busy()}
              onClick={() => void generateMessage(repo())}
            >
              <Show when={state().op === 'generate'} fallback={<Icon name="sparkles" size={14} />}>
                <span class="spinner ws-git-btn-spinner" aria-hidden="true" />
              </Show>
            </button>
          </div>
          <div class="ws-git-commit-actions">
            <button
              class="btn primary"
              disabled={
                checkedCount() === 0 ||
                messageOf(repo().root).trim() === '' ||
                hasConflict() ||
                busy()
              }
              onClick={() => void commit(repo())}
            >
              <Show when={state().op === 'commit'} fallback={<Icon name="git" size={14} />}>
                <span class="spinner ws-git-btn-spinner" aria-hidden="true" />
              </Show>
              {state().op === 'commit'
                ? t('workspaceGit.committing')
                : t('workspaceGit.commit', { count: checkedCount() })}
            </button>
          </div>
          <Show when={hasConflict()}>
            <div class="ws-git-note is-error">{t('workspaceGit.conflictHint')}</div>
          </Show>
        </div>
      </section>
    );
  }

  return (
    <>
      <div class="ws-git-panel" style={{ '--ws-git-left-width': listWidthCss() }}>
      <div class="ws-git-left" inert={panelBusy()}>
        <div class="ws-git-bar">
          <button
            class="icon-btn"
            title={t('workspaceGit.refresh')}
            aria-label={t('workspaceGit.refresh')}
            disabled={scanning()}
            onClick={() => void reloadAll()}
          >
            <Show when={scanning()} fallback={<Icon name="refresh" size={14} />}>
              <span class="spinner ws-git-btn-spinner" aria-hidden="true" />
            </Show>
          </button>
          <Show when={scanning()}>
            <span class="ws-git-note">{t('workspaceGit.scanning')}</span>
          </Show>
        </div>
        <div class="ws-git-repos">
          <Show
            when={repos().length > 0}
            fallback={
              <div class="ws-git-empty">
                {scanning() ? t('workspaceGit.loading') : t('workspaceGit.noRepo')}
              </div>
            }
          >
            <For each={repos()}>{(repo) => <RepoSection repo={repo} />}</For>
          </Show>
        </div>
      </div>
      <SideResizer label={t('workspaceGit.resizeList')} target={listResizeTarget} />
      <div class="ws-git-right" inert={panelBusy()}>
        <Show
          when={selected()}
          fallback={<div class="ws-git-empty">{t('workspaceGit.selectFile')}</div>}
        >
          {(file) => (
            <Show
              when={file().unmerged}
              fallback={
                <WorkspaceGitDiff
                  workspaceId={props.workspaceId}
                  repo={file().repo}
                  path={file().path}
                  staged={file().staged}
                  base={file().base}
                />
              }
            >
              <WorkspaceGitConflict
                workspaceId={props.workspaceId}
                repo={file().repo}
                path={file().path}
                onResolved={() => {
                  // 冲突已结束：选中项可能已不在变更里，回到空态并重扫仓库与状态
                  setSelected(null);
                  void reloadAll();
                }}
              />
            </Show>
          )}
        </Show>
      </div>
      <Show when={panelBusy()}>
        <div class="ws-git-busy" role="status" aria-busy="true">
          <div class="ws-git-busy-box">
            <span class="spinner" />
            {panelBusyLabel()}
          </div>
        </div>
      </Show>
      </div>

      <Show when={gitMenu()}>
        {(state) => (
          <div
            class="ws-menu-layer"
            onPointerDown={() => setGitMenu(null)}
            onContextMenu={(event) => {
              event.preventDefault();
              setGitMenu(null);
            }}
          >
            <div
              class="ws-menu"
              role="menu"
              style={{ left: `${state().x}px`, top: `${state().y}px` }}
              onPointerDown={(event) => event.stopPropagation()}
            >
              <Show when={!state().directoryEntry}>
                <button
                  class="ws-menu-item"
                  role="menuitem"
                  onClick={() => {
                    selectFile(state().repo, state().entry, state().staged, state().conflict);
                    setGitMenu(null);
                  }}
                >
                  <Icon name="code" size={14} />
                  <span>{t('workspaceGit.ctxOpen')}</span>
                </button>
              </Show>
              <Show when={!state().conflict && !state().directoryEntry}>
                <button
                  class="ws-menu-item"
                  role="menuitem"
                  disabled={
                    stateOf(state().repo).op !== null ||
                    !uncheckedOf(state().repo).has(state().entry.path)
                  }
                  onClick={() => {
                    stagePath(state().repo, state().entry.path);
                    setGitMenu(null);
                  }}
                >
                  <Icon name="check" size={14} />
                  <span>{t('workspaceGit.ctxStage')}</span>
                </button>
              </Show>
              <Show
                when={!state().conflict && !state().directoryEntry && !isRenameOrCopy(state().entry)}
              >
                <button
                  class="ws-menu-item danger"
                  role="menuitem"
                  disabled={stateOf(state().repo).op !== null}
                  onClick={() => {
                    setDiscardTarget({ repo: state().repo, path: state().entry.path });
                    setGitMenu(null);
                  }}
                >
                  <Icon name="arrow-left" size={14} />
                  <span>{t('workspaceGit.ctxDiscard')}</span>
                </button>
              </Show>
              <Show when={!state().conflict && !state().entry.untracked && !state().directoryEntry}>
                <div class="ws-menu-sep" />
                <button
                  class="ws-menu-item"
                  role="menuitem"
                  disabled={stateOf(state().repo).op !== null}
                  onClick={() => {
                    selectFile(state().repo, state().entry, state().staged, state().conflict, 'head');
                    setGitMenu(null);
                  }}
                >
                  <Icon name="layers" size={14} />
                  <span>{t('workspaceGit.ctxCompareHead')}</span>
                </button>
                <button
                  class="ws-menu-item"
                  role="menuitem"
                  disabled={stateOf(state().repo).op !== null}
                  onClick={() => {
                    setHistoryTarget({ repo: state().repo, path: state().entry.path });
                    setGitMenu(null);
                  }}
                >
                  <Icon name="refresh" size={14} />
                  <span>{t('workspaceGit.ctxHistory')}</span>
                </button>
              </Show>
              <Show when={!state().conflict && !isRenameOrCopy(state().entry)}>
                <div class="ws-menu-sep" />
                <button
                  class="ws-menu-item danger"
                  role="menuitem"
                  disabled={stateOf(state().repo).op !== null}
                  onClick={() => {
                    const target = { repo: state().repo, path: state().entry.path };
                    if (state().entry.untracked || state().directoryEntry) void ignoreFile(target);
                    else setIgnoreTarget(target);
                    setGitMenu(null);
                  }}
                >
                  <Icon name="trash" size={14} />
                  <span>{t('workspaceGit.ctxIgnore')}</span>
                </button>
              </Show>
            </div>
          </div>
        )}
      </Show>

      <Show when={discardTarget()}>
        {(target) => (
          <ConfirmActionDialog
            title={t('workspaceGit.discardTitle')}
            message={t('workspaceGit.discardMessage', { path: target().path })}
            confirmText={t('workspaceGit.ctxDiscard')}
            onConfirm={() => void discardChange(target())}
            onClose={() => setDiscardTarget(null)}
          />
        )}
      </Show>

      <Show when={ignoreTarget()}>
        {(target) => (
          <ConfirmActionDialog
            title={t('workspaceGit.ignoreTitle')}
            message={t('workspaceGit.ignoreMessage', { path: target().path })}
            confirmText={t('workspaceGit.ctxIgnore')}
            onConfirm={() => void ignoreFile(target())}
            onClose={() => setIgnoreTarget(null)}
          />
        )}
      </Show>

      <Show when={historyTarget()}>
        {(target) => (
          <WorkspaceGitHistoryDialog
            workspaceId={props.workspaceId ?? ''}
            repo={target().repo}
            path={target().path}
            onClose={() => setHistoryTarget(null)}
          />
        )}
      </Show>

      <Show when={logTarget()}>
        {(repoRoot) => (
          <WorkspaceGitLogDialog
            workspaceId={props.workspaceId ?? ''}
            repo={repoRoot()}
            onClose={() => setLogTarget(null)}
          />
        )}
      </Show>

      <Show when={generateFailure()}>
        {(failure) => (
          <Modal
            title={t('workspaceGit.generateFailedTitle')}
            subtitle={failure().repo}
            onClose={() => setGenerateFailure(null)}
            footer={
              <button class="btn primary" onClick={() => setGenerateFailure(null)}>
                {t('common.close')}
              </button>
            }
          >
            <p class="ws-git-note is-error" style={{ margin: '0' }}>
              {failure().message}
            </p>
          </Modal>
        )}
      </Show>
    </>
  );
}
