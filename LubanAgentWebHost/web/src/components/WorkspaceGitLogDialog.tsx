import { createEffect, createMemo, createSignal, For, on, onCleanup, onMount, Show } from 'solid-js';
import type { JSX } from 'solid-js';

import { t } from '../i18n';
import { ApiError } from '../lib/api';
import { formatAbsoluteTime } from '../lib/format';
import {
  listGitCommitFiles,
  listRepoGitLog,
  type GitCommitEntry,
  type GitCommitFile,
} from '../lib/gitPanel';
import { ErrorBlock } from './LoadingMask';
import { Modal } from './Dialog';
import { Icon } from './Icons';
import { SideResizer, type ResizeTarget } from './SideResizer';
import { WorkspaceGitDiff } from './WorkspaceGitDiff';

/** 每页条数：下拉到底再请求下一批，禁止一次性全量拉取。 */
const PAGE_SIZE = 30;
/** 行高（px）：图谱叠加 SVG 与 HTML 行共用同一行高，保证圆点/走线逐行对齐。 */
const ROW_H = 46;
const COL_GAP = 18;
const NODE_R = 5;
const GRAPH_PAD_X = 6;

/** 图谱按车道（分支）配色：主链与各分支依次取色，循环复用。 */
const LANE_COLORS = ['var(--accent)', '#5b9bd5', '#e8a33d', '#b07cc6', '#e06c75', '#48b8a8'];
const laneColor = (lane: number): string => LANE_COLORS[lane % LANE_COLORS.length];

/** 左栏分栏宽度（px）：默认 / 最小 / 最大，仅本次会话内生效。 */
const LEFT_DEFAULT = 320;
const LEFT_MIN = 240;
const LEFT_MAX = 520;

export interface WorkspaceGitLogDialogProps {
  workspaceId: string;
  /** 仓库相对工作区根的路径。 */
  repo: string;
  onClose: () => void;
}

interface GraphEdge {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  lane: number;
}

interface GraphModel {
  col: Map<string, number>;
  width: number;
  edges: GraphEdge[];
}

/**
 * 为每条提交分配图谱车道：新→旧流式处理，子边在“等待的父提交”槽位上竖直下行，
 * 命中父提交时沿用其车道；主父链路占最低车道，合并分支在右侧空闲车道展开。
 * 分页追加后整体重算，前缀车道保持稳定。
 */
function buildGraph(commits: GitCommitEntry[]): GraphModel {
  const col = new Map<string, number>();
  const index = new Map<string, number>();
  commits.forEach((commit, i) => index.set(commit.hash, i));

  // 第一遍：分配车道。pending 为等待命中的父提交 -> 占用车道。
  const pending = new Map<string, number>();
  commits.forEach((commit) => {
    const incoming = pending.get(commit.hash);
    let lane = incoming ?? -1;
    if (lane < 0) {
      const used = new Set(pending.values());
      let k = 0;
      while (used.has(k)) k += 1;
      lane = k;
    }
    pending.delete(commit.hash);
    if (commit.parents.length > 0) pending.set(commit.parents[0], lane);
    col.set(commit.hash, lane);
  });

  // 第二遍：依据已确定的列绘制父子走线。
  const edges: GraphEdge[] = [];
  const x = (lane: number): number => GRAPH_PAD_X + lane * COL_GAP;
  const pushEdge = (edge: GraphEdge): void => {
    if (edge.x1 === edge.x2 && edge.y1 === edge.y2) return;
    edges.push(edge);
  };

  commits.forEach((commit, i) => {
    const yi = i * ROW_H + ROW_H / 2;
    const lane = col.get(commit.hash) ?? 0;
    commit.parents.forEach((parent, k) => {
      const j = index.get(parent);
      // 父提交不在当前已加载窗口内：走线止于本行，待下一批加载后整体重算补全。
      if (j === undefined) return;
      const yj = j * ROW_H + ROW_H / 2;
      const parentLane = col.get(parent) ?? lane;
      const xp = x(parentLane);
      if (k === 0) {
        // 主父：竖脊沿本车道连到父行；父在异列时底部折横线到父列。
        pushEdge({ x1: x(lane), y1: yi, x2: x(lane), y2: yj, lane });
        if (x(lane) !== xp) pushEdge({ x1: x(lane), y1: yj, x2: xp, y2: yj, lane });
      } else {
        // 次父（合并）：本行水平汇入父车道，再沿父车道下延到父提交。
        pushEdge({ x1: x(lane), y1: yi, x2: xp, y2: yi, lane });
        pushEdge({ x1: xp, y1: yi, x2: xp, y2: yj, lane: parentLane });
      }
    });
  });

  const maxCol = Math.max(0, ...col.values());
  const width = (maxCol + 1) * COL_GAP + GRAPH_PAD_X * 2;
  return { col, width, edges };
}

/** 失败原因文案：后端错误的 message 更具体，其余异常退回自身 message。 */
function failureText(cause: unknown): string {
  if (cause instanceof ApiError) return cause.message;
  return cause instanceof Error ? cause.message : String(cause);
}

/** 上溯到首个可滚动容器作为观察根：左栏被长内容撑高时自身不滚动，需落到外层真实滚动盒。 */
function scrollRootOf(el: HTMLElement | null): HTMLElement | null {
  let cur = el;
  while (cur) {
    if (cur.scrollHeight > cur.clientHeight + 2) return cur;
    cur = cur.parentElement;
  }
  return null;
}

/** 状态码 → 文案：A 添加 / M 修改 / D 删除 / R·C 重命名或复制。 */
function statusLabel(status: string): string {
  switch (status) {
    case 'A':
      return t('workspaceGit.statusA');
    case 'M':
      return t('workspaceGit.statusM');
    case 'D':
      return t('workspaceGit.statusD');
    case 'R':
    case 'C':
      return t('workspaceGit.statusR');
    default:
      return status;
  }
}

type FileColKey = 'path' | 'ext' | 'status' | 'added' | 'removed';

const FILE_COLUMNS: FileColKey[] = ['path', 'ext', 'status', 'added', 'removed'];

const COL_DEFAULT_WIDTH: Record<Exclude<FileColKey, 'path'>, number> = {
  ext: 56,
  status: 78,
  added: 56,
  removed: 56,
};

const COL_LABELS: Record<FileColKey, () => string> = {
  path: () => t('workspaceGit.logColPath'),
  ext: () => t('workspaceGit.logColExt'),
  status: () => t('workspaceGit.logColStatus'),
  added: () => t('workspaceGit.logColAdded'),
  removed: () => t('workspaceGit.logColRemoved'),
};

/**
 * 仓库提交历史图谱弹窗：左栏提交列表（分页无限滚动，每页 30 条），
 * 右栏选中提交的文件变更清单，点击文件进入该提交的 diff 视图。
 */
export function WorkspaceGitLogDialog(props: WorkspaceGitLogDialogProps): JSX.Element {
  const [commits, setCommits] = createSignal<GitCommitEntry[]>([]);
  const [total, setTotal] = createSignal(0);
  const [loading, setLoading] = createSignal(true);
  const [loadingMore, setLoadingMore] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);

  const [selectedHash, setSelectedHash] = createSignal<string | null>(null);
  const [files, setFiles] = createSignal<GitCommitFile[] | null>(null);
  const [filesLoading, setFilesLoading] = createSignal(false);
  const [filesError, setFilesError] = createSignal<string | null>(null);
  const [selectedFile, setSelectedFile] = createSignal<string | null>(null);

  /** 还有没有下一批：末页返回不足 30 条或已达总数即到底。 */
  const [hasMore, setHasMore] = createSignal(true);

  // 提交信息搜索：输入先防抖，命中后再重置列表重新拉取第一页
  const [rawQuery, setRawQuery] = createSignal('');
  const [search, setSearch] = createSignal('');
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;

  // 左右分栏宽度（仅本次会话内生效），复用 SideResizer 的指针拖拽逻辑
  const [leftWidth, setLeftWidth] = createSignal(LEFT_DEFAULT);
  const [paneResizing, setPaneResizing] = createSignal(false);
  const paneTarget: ResizeTarget = {
    width: leftWidth,
    setWidth: (value) => setLeftWidth(Math.min(LEFT_MAX, Math.max(LEFT_MIN, value))),
    minWidth: LEFT_MIN,
    maxWidth: () => LEFT_MAX,
    dragging: paneResizing,
    setDragging: setPaneResizing,
    persist: () => {},
    reset: () => setLeftWidth(LEFT_DEFAULT),
  };

  // 代际序号：列表 / 文件清单各自独立，换提交 / 卸载后迟到的旧响应直接丢弃
  let listGeneration = 0;
  let filesGeneration = 0;
  onCleanup(() => {
    listGeneration += 1;
    filesGeneration += 1;
    if (debounceTimer) clearTimeout(debounceTimer);
  });

  const graph = createMemo(() => buildGraph(commits()));
  const reachedEnd = () => !hasMore();
  const selectedCommit = () => commits().find((commit) => commit.hash === selectedHash()) ?? null;

  // 文件清单：列序拖拽、列宽拖拽（仅本次会话内生效）
  const [colOrder, setColOrder] = createSignal<FileColKey[]>([...FILE_COLUMNS]);
  const [colWidths, setColWidths] = createSignal<Partial<Record<FileColKey, number>>>({});
  let dragCol: FileColKey | null = null;

  function colWidth(key: FileColKey): number | undefined {
    if (key === 'path') return undefined;
    return colWidths()[key] ?? COL_DEFAULT_WIDTH[key];
  }

  function startColResize(event: MouseEvent, key: FileColKey): void {
    event.preventDefault();
    event.stopPropagation();
    const th = (event.currentTarget as HTMLElement).closest('th');
    if (!th) return;
    const startX = event.clientX;
    const startW = th.getBoundingClientRect().width;
    const onMove = (ev: MouseEvent): void => {
      const w = Math.max(56, Math.round(startW + ev.clientX - startX));
      setColWidths((prev) => ({ ...prev, [key]: w }));
    };
    const onUp = (): void => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }

  function onColDragStart(key: FileColKey): void {
    dragCol = key;
  }

  function onColDragEnd(): void {
    dragCol = null;
  }

  function onColDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  function onColDrop(target: FileColKey): void {
    const from = dragCol;
    dragCol = null;
    if (!from || from === target) return;
    setColOrder((order) => {
      const next = order.filter((key) => key !== from);
      next.splice(next.indexOf(target), 0, from);
      return next;
    });
  }

  function renderFileCell(file: GitCommitFile, key: FileColKey): JSX.Element {
    switch (key) {
      case 'path':
        return (
          <td class="ws-git-log-file-path" title={file.path}>
            {file.path}
          </td>
        );
      case 'ext':
        return <td class="ws-git-log-file-ext">{file.ext || '—'}</td>;
      case 'status':
        return (
          <td>
            <span class="ws-git-log-status" data-status={file.status}>
              {statusLabel(file.status)}
            </span>
          </td>
        );
      case 'added':
        return <td class="num is-add">+{file.added}</td>;
      case 'removed':
        return <td class="num is-del">−{file.removed}</td>;
    }
  }

  async function loadFirst(): Promise<void> {
    const token = ++listGeneration;
    setLoading(true);
    setError(null);
    setSelectedHash(null);
    setSelectedFile(null);
    setFiles(null);
    try {
      const page = await listRepoGitLog(props.workspaceId, props.repo, 0, PAGE_SIZE, search());
      if (token !== listGeneration) return;
      setCommits(page.commits);
      setTotal(page.total);
      setHasMore(page.commits.length === PAGE_SIZE && page.commits.length < page.total);
    } catch (cause) {
      if (token !== listGeneration) return;
      setError(failureText(cause));
    } finally {
      if (token === listGeneration) {
        setLoading(false);
        // 加载态期间观察器回调被拦截；结束后重新观察，让仍在视口内的哨兵触发下一批
        observer?.disconnect();
        if (sentinel) observer?.observe(sentinel);
      }
    }
  }

  async function loadMore(): Promise<void> {
    if (loading() || loadingMore() || !hasMore() || error()) return;
    const token = ++listGeneration;
    setLoadingMore(true);
    setError(null);
    try {
      const page = await listRepoGitLog(props.workspaceId, props.repo, commits().length, PAGE_SIZE, search());
      if (token !== listGeneration) return;
      const next = [...commits(), ...page.commits];
      setCommits(next);
      setTotal(page.total);
      setHasMore(page.commits.length === PAGE_SIZE && next.length < page.total);
    } catch (cause) {
      if (token !== listGeneration) return;
      setError(failureText(cause));
    } finally {
      if (token === listGeneration) setLoadingMore(false);
    }
  }

  async function loadFiles(hash: string): Promise<void> {
    const token = ++filesGeneration;
    setFilesLoading(true);
    setFilesError(null);
    setFiles(null);
    try {
      const list = await listGitCommitFiles(props.workspaceId, props.repo, hash);
      if (token !== filesGeneration) return;
      setFiles(list);
    } catch (cause) {
      if (token !== filesGeneration) return;
      setFilesError(failureText(cause));
    } finally {
      if (token === filesGeneration) setFilesLoading(false);
    }
  }

  function selectCommit(hash: string): void {
    if (selectedHash() === hash) return;
    setSelectedHash(hash);
  }

  // 选中提交变化：拉取该提交的文件清单，并回到文件列表视图
  createEffect(
    on(
      () => selectedHash(),
      (hash) => {
        setSelectedFile(null);
        if (hash) void loadFiles(hash);
      },
    ),
  );

  // 搜索输入防抖：停顿后写入检索词，触发列表重置重拉
  createEffect(
    on(rawQuery, (value) => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => setSearch(value.trim()), 280);
    }),
  );

  // 检索词变化：重新拉取第一页（含初始挂载）
  createEffect(on(search, () => void loadFirst()));

  // 无限滚动：哨兵进入可视区即加载下一批 30 条
  let observer: IntersectionObserver | null = null;
  let sentinel: HTMLDivElement | null = null;
  let listRef: HTMLDivElement | null = null;

  onMount(() => {
    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) void loadMore();
      },
      { root: scrollRootOf(listRef), rootMargin: '160px 0px' },
    );
    if (sentinel) observer.observe(sentinel);
  });

  onCleanup(() => observer?.disconnect());

  return (
    <Modal
      title={t('workspaceGit.historyTitle')}
      className="ws-git-log-dialog-shell"
      onClose={props.onClose}
      footer={
        <button class="btn primary" onClick={props.onClose}>
          {t('common.close')}
        </button>
      }
    >
      <div class="ws-git-log-dialog">
        <div class="ws-git-log-left" style={{ width: `${leftWidth()}px` }}>
          <div class="ws-git-log-search">
            <Icon name="search" size={13} />
            <input
              type="text"
              class="ws-git-log-search-input"
              placeholder={t('workspaceGit.logSearchPlaceholder')}
              value={rawQuery()}
              onInput={(event) => setRawQuery(event.currentTarget.value)}
            />
          </div>
          <div class="ws-git-log-summary">
            <Show when={total() > 0}>{t('workspaceGit.logTotal', { total: total() })}</Show>
          </div>
          <div class="ws-git-log-left-scroll" ref={(el) => { listRef = el; }}>
          <Show when={error()}>
            {(message) => (
              <ErrorBlock
                when
                message={t('workspaceGit.logRepoFailed', { message: message() })}
                onRetry={() => void (commits().length > 0 ? loadMore() : loadFirst())}
                variant="press"
              />
            )}
          </Show>

          <Show when={loading()}>
            <div class="ws-git-note">{t('workspaceGit.loading')}</div>
          </Show>
          <Show when={!loading() && !error() && commits().length === 0}>
            <div class="ws-git-note">
              {search() ? t('workspaceGit.logSearchEmpty') : t('workspaceGit.logRepoEmpty')}
            </div>
          </Show>
          <ul class="ws-git-log-list">
            <svg
              class="ws-git-log-graph-overlay"
              width={graph().width}
              height={commits().length * ROW_H}
              aria-hidden="true"
            >
              <For each={graph().edges}>
                {(edge) => (
                  <line
                    x1={edge.x1}
                    y1={edge.y1}
                    x2={edge.x2}
                    y2={edge.y2}
                    stroke={laneColor(edge.lane)}
                    stroke-width="1"
                  />
                )}
              </For>
              <For each={commits()}>
                {(commit, i) => {
                  const lane = graph().col.get(commit.hash) ?? 0;
                  return (
                    <circle
                      cx={GRAPH_PAD_X + lane * COL_GAP}
                      cy={i() * ROW_H + ROW_H / 2}
                      r={NODE_R}
                      fill={laneColor(lane)}
                      class="ws-git-log-dot"
                    />
                  );
                }}
              </For>
            </svg>
            <For each={commits()}>
              {(commit) => (
                <li
                  class="ws-git-log-row"
                  classList={{ active: selectedHash() === commit.hash }}
                  style={{ 'grid-template-columns': `${graph().width}px minmax(0, 1fr)` }}
                  onClick={() => selectCommit(commit.hash)}
                >
                  <span class="ws-git-log-graph-spacer" />
                  <div class="ws-git-log-main">
                    <div class="ws-git-log-head">
                      <span class="ws-git-log-hash" title={commit.hash}>
                        {commit.shortHash}
                      </span>
                      <span class="ws-git-log-subject" title={commit.subject}>
                        {commit.subject}
                      </span>
                    </div>
                    <div class="ws-git-log-meta">
                      <span>
                        {commit.author} · {formatAbsoluteTime(commit.date)}
                      </span>
                      <For each={commit.refs}>
                        {(ref) => (
                          <span class="ws-git-log-ref" title={ref}>
                            {ref}
                          </span>
                        )}
                      </For>
                    </div>
                  </div>
                </li>
              )}
            </For>
          </ul>
          <div
            ref={(el) => { sentinel = el; }}
            class="ws-git-log-sentinel"
            aria-hidden="true"
          />
          <Show when={loadingMore()}>
            <div class="ws-git-note">{t('workspaceGit.logLoadingMore')}</div>
          </Show>
          <Show when={!loadingMore() && reachedEnd() && commits().length > 0}>
            <div class="ws-git-note">{t('workspaceGit.logAllLoaded')}</div>
          </Show>
          </div>
        </div>

        <SideResizer target={paneTarget} label={t('resizer.sidebarWidth')} />

        <div class="ws-git-log-right">
          <Show when={selectedCommit()} fallback={<div class="ws-git-empty">{t('workspaceGit.logSelectHint')}</div>}>
            {(current) => (
              <Show
                when={selectedFile()}
                fallback={
                  <div class="ws-git-log-detail">
                    <div class="ws-git-log-detail-head">
                      <span class="ws-git-log-hash" title={current().hash}>
                        {current().shortHash}
                      </span>
                      <span class="ws-git-log-subject ws-git-log-subject--wrap" title={current().subject}>
                        {current().subject}
                      </span>
                    </div>
                    <div class="ws-git-log-meta">
                      {current().author} · {formatAbsoluteTime(current().date)}
                    </div>
                    <Show when={current().body?.trim()}>
                      <div class="ws-git-log-body">{current().body}</div>
                    </Show>
                    <ErrorBlock
                      when={!!filesError()}
                      message={t('workspaceGit.logFilesFailed', { message: filesError() ?? '' })}
                      onRetry={() => {
                        const hash = selectedHash();
                        if (hash) void loadFiles(hash);
                      }}
                      variant="press"
                    />
                    <Show when={filesLoading()}>
                      <div class="ws-git-note">{t('workspaceGit.loading')}</div>
                    </Show>
                    <div class="ws-git-log-detail-scroll">
                      <Show when={files()}>
                        {(list) => (
                          <Show
                            when={list().length > 0}
                            fallback={<div class="ws-git-note">{t('workspaceGit.logFilesEmpty')}</div>}
                          >
                          <table class="ws-git-log-files">
                            <colgroup>
                              <For each={colOrder()}>
                                {(key) => (
                                  <col style={{ width: colWidth(key) ? `${colWidth(key)}px` : undefined }} />
                                )}
                              </For>
                            </colgroup>
                            <thead>
                              <tr>
                                <For each={colOrder()}>
                                  {(key) => (
                                    <th
                                      draggable="true"
                                      classList={{ 'ws-git-log-th--fixed': key !== 'path' }}
                                      style={{ width: colWidth(key) ? `${colWidth(key)}px` : undefined }}
                                      onDragStart={() => onColDragStart(key)}
                                      onDragEnd={onColDragEnd}
                                      onDragOver={onColDragOver}
                                      onDrop={() => onColDrop(key)}
                                    >
                                      <span class="ws-git-log-th-label">{COL_LABELS[key]()}</span>
                                      {key !== 'path' && (
                                        <span
                                          class="ws-git-log-resize"
                                          onMouseDown={(event) => startColResize(event, key)}
                                        />
                                      )}
                                    </th>
                                  )}
                                </For>
                              </tr>
                            </thead>
                            <tbody>
                              <For each={list()}>
                                {(file) => (
                                  <tr
                                    onClick={() => setSelectedFile(file.path)}
                                    title={t('workspaceGit.logViewDiff')}
                                  >
                                    <For each={colOrder()}>{(key) => renderFileCell(file, key)}</For>
                                  </tr>
                                )}
                              </For>
                            </tbody>
                          </table>
                          </Show>
                        )}
                      </Show>
                    </div>
                  </div>
                }
              >
                {(path) => (
                  <div class="ws-git-log-diff">
                    <div class="ws-git-log-backbar">
                      <button class="btn ghost ws-git-log-back" onClick={() => setSelectedFile(null)}>
                        <Icon name="arrow-left" size={12} />
                        {t('workspaceGit.logBack')}
                      </button>
                    </div>
                    <WorkspaceGitDiff
                      workspaceId={props.workspaceId}
                      repo={props.repo}
                      path={path()}
                      staged={false}
                      base={`commit:${current().hash}`}
                    />
                  </div>
                )}
              </Show>
            )}
          </Show>
        </div>
      </div>
    </Modal>
  );
}
