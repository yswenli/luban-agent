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
  listGitBranches,
  listGitRepos,
  pullGit,
  pushGit,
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

import { Icon } from './Icons';
import { SideResizer, type ResizeTarget } from './SideResizer';
import { WorkspaceGitConflict } from './WorkspaceGitConflict';
import { WorkspaceGitDiff } from './WorkspaceGitDiff';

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
  op: 'pull' | 'push' | 'commit' | 'generate' | null;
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
    pruneByRoots(new Set<string>());
  }

  /** 重新扫描仓库并刷新全部状态。 */
  async function reloadAll(): Promise<void> {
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

  /** 按 diff 摘要生成提交信息：结果覆盖输入框内容（仅作草稿，用户可改）。 */
  async function generateMessage(repo: GitRepo): Promise<void> {
    const workspaceId = props.workspaceId;
    if (!workspaceId || stateOf(repo.root).op) return;
    patchState(repo.root, { op: 'generate' });
    try {
      const result = await generateGitCommitMessage(workspaceId, repo.root, checkedPaths(repo.root));
      setMessage(repo.root, result.message);
    } catch (cause) {
      showToast(t('workspaceGit.generateFailed', { message: failureText(cause) }), 'error');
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

  /** 单个变更行：冲突行没有勾选框，其余行共享按路径的勾选态（MM 两行同步）。 */
  function FileRow(row: { repo: string; entry: GitFileEntry; staged: boolean; conflict: boolean }) {
    const isActive = () => {
      const current = selected();
      return (
        !!current &&
        current.repo === row.repo &&
        current.path === row.entry.path &&
        current.staged === row.staged
      );
    };

    return (
      <label
        class="ws-git-file"
        classList={{ active: isActive() }}
        onClick={(event) => {
          // 点勾选框只切换勾选，不改变右栏选中的文件
          if ((event.target as HTMLElement).closest('.ws-git-file-check')) return;
          // label 默认会把点击转发给勾选框：拦掉，否则选中文件时顺带改了勾选
          event.preventDefault();
          setSelected({
            repo: row.repo,
            path: row.entry.path,
            staged: row.staged,
            unmerged: row.conflict || row.entry.unmerged,
          });
        }}
      >
        <Show when={!row.conflict}>
          <input
            type="checkbox"
            class="ws-git-file-check"
            checked={!uncheckedOf(row.repo).has(row.entry.path)}
            onChange={() => toggleChecked(row.repo, row.entry.path)}
          />
        </Show>
        <span class="ws-git-file-state">{row.entry.state}</span>
        <span class="ws-git-file-path" title={row.entry.path}>
          {row.entry.path}
        </span>
        <Show when={row.entry.partial}>
          <span class="ws-git-file-badge">{t('workspaceGit.partial')}</span>
        </Show>
      </label>
    );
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
          <For each={group.entries}>
            {(entry) => (
              <FileRow repo={group.repo} entry={entry} staged={group.staged} conflict={group.conflict} />
            )}
          </For>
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
            class="btn"
            disabled={hasConflict() || busy()}
            title={hasConflict() ? t('workspaceGit.conflictHint') : t('workspaceGit.pull')}
            onClick={() => void pull(repo())}
          >
            <Icon name="arrow-down" size={14} />
            {state().op === 'pull' ? t('workspaceGit.pulling') : t('workspaceGit.pull')}
          </button>
          <button
            class="btn"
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
            <Icon name="arrow-up" size={14} />
            {state().op === 'push' ? t('workspaceGit.pushing') : t('workspaceGit.push')}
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
              class="ws-git-commit-input"
              rows={2}
              placeholder={t('workspaceGit.commitMessagePlaceholder')}
              value={messageOf(repo().root)}
              onInput={(event) => setMessage(repo().root, event.currentTarget.value)}
            />
            <button
              class="icon-btn ws-git-commit-generate"
              title={t('workspaceGit.generateMessage')}
              aria-label={t('workspaceGit.generateMessage')}
              disabled={busy()}
              onClick={() => void generateMessage(repo())}
            >
              <Icon name="sparkles" size={14} />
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
              <Icon name="git" size={14} />
              {t('workspaceGit.commit', { count: checkedCount() })}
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
    <div class="ws-git-panel" style={{ '--ws-git-left-width': listWidthCss() }}>
      <div class="ws-git-left">
        <div class="ws-git-bar">
          <button
            class="icon-btn"
            title={t('workspaceGit.refresh')}
            aria-label={t('workspaceGit.refresh')}
            disabled={scanning()}
            onClick={() => void reloadAll()}
          >
            <Icon name="refresh" size={14} />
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
      <div class="ws-git-right">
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
    </div>
  );
}
